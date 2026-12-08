"""Human-readable alarm condition labels for MQTT notifications.

Mirrors AFB frontend ``alarmConditionDescription.ts`` and
``chartIndicatorDisplayLabel.ts`` so backend can pre-render ``display`` fields
before publishing to MQTT.
"""
from __future__ import annotations

from typing import Any, Mapping, Sequence

DATASET_UNAVAILABLE = "Ряд недоступен"


def dataset_label(expr: Mapping[str, Any] | None, dataset_names: Mapping[str, str] | None) -> str:
    """Name of the dataset series a condition refers to (``dataset_id`` -> name).

    The protocol package has no series registry: the caller (AFB) supplies
    ``dataset_names``; an id without a name is shown as unavailable, never as a raw id.
    """
    dataset_id = str((expr or {}).get("dataset_id") or "")
    return (dataset_names or {}).get(dataset_id) or DATASET_UNAVAILABLE

OP_LABELS: dict[str, str] = {
    "crossing": "Пересечение",
    "breakdown": "Пробой вниз",
    "breakout": "Пробой вверх",
    "crosses_above": "Пересечение вверх",
    "crosses_below": "Пересечение вниз",
    "above": "Выше",
    "below": "Ниже",
}

def _indicator_settings(ind: Mapping[str, Any]) -> dict[str, Any]:
    settings = ind.get("settings")
    if isinstance(settings, dict):
        return settings
    return {}


def chart_indicator_display_label(ind: Mapping[str, Any]) -> str:
    """Short indicator label as on chart cards (e.g. ``WMA (5)``)."""
    ind_type = str(ind.get("type") or "")
    settings = _indicator_settings(ind)
    if ind_type == "wma":
        period = settings.get("period")
        return f"WMA ({period if period is not None else '—'})"
    if ind_type == "kama":
        er = settings.get("erPeriod")
        return f"KAMA ({er if er is not None else '—'})"
    if ind_type == "psar":
        start = settings.get("start")
        return f"PSAR ({start if start is not None else '—'})"
    if ind_type == "cot":
        period = settings.get("period")
        return f"WillCo ({period if period is not None else '—'})"
    return ind_type.upper() if ind_type else "—"


def _find_indicator(indicators: Sequence[Mapping[str, Any]], indicator_id: str | None) -> Mapping[str, Any] | None:
    if not indicator_id:
        return None
    for ind in indicators:
        if str(ind.get("id") or "") == indicator_id:
            return ind
    return None


def condition_op_label(op: str | None) -> str:
    """Operator label; missing ``op`` means price touch."""
    if not op:
        return "Касание"
    return OP_LABELS.get(op, op)


def condition_subject(
    condition: Mapping[str, Any] | None,
    indicators: Sequence[Mapping[str, Any]] | None = None,
    dataset_names: Mapping[str, str] | None = None,
) -> str:
    """Left-hand label without the compared value: ``Цена`` / ``WMA (5)`` / dataset series name."""
    c = condition or {}
    left = c.get("left") or {}
    source = left.get("source") or "price"
    inds = indicators or []

    if source == "dataset":
        return dataset_label(left, dataset_names)

    if source == "indicator":
        ind = _find_indicator(inds, str(left.get("id") or "") or None)
        return chart_indicator_display_label(ind) if ind else str(left.get("id") or "—")

    return "Цена"


def condition_rhs(
    condition: Mapping[str, Any] | None,
    indicators: Sequence[Mapping[str, Any]] | None = None,
    dataset_names: Mapping[str, str] | None = None,
) -> str:
    """Right-hand side: constant, indicator label or dataset series name."""
    c = condition or {}
    right = c.get("right") or {}
    inds = indicators or []
    if right.get("source") == "indicator":
        ref_ind = _find_indicator(inds, str(right.get("id") or "") or None)
        return chart_indicator_display_label(ref_ind) if ref_ind else str(right.get("id") or "—")
    if right.get("source") == "dataset":
        return dataset_label(right, dataset_names)
    return right.get("const") if right.get("const") is not None else "—"


def condition_description(
    condition: Mapping[str, Any] | None,
    indicators: Sequence[Mapping[str, Any]] | None = None,
    dataset_names: Mapping[str, str] | None = None,
) -> str:
    """Condition body without op: ``Цена 250.5`` / ``WMA (5) / KAMA (10)`` / ``<ряд> 100``."""
    c = condition or {}
    right = c.get("right") or {}
    subject = condition_subject(c, indicators, dataset_names)
    if right.get("source") in ("indicator", "dataset"):
        return f"{subject} / {condition_rhs(c, indicators, dataset_names)}"
    return f"{subject} {condition_rhs(c, indicators, dataset_names)}"


def condition_text(
    condition: Mapping[str, Any] | None,
    indicators: Sequence[Mapping[str, Any]] | None = None,
    dataset_names: Mapping[str, str] | None = None,
) -> str:
    """Natural phrase: ``<ряд> выше 10000`` / ``Цена касание 250.5``."""
    c = condition or {}
    subject = condition_subject(c, indicators, dataset_names)
    op = c.get("op")
    op_phrase = condition_op_label(op if isinstance(op, str) else None).lower()
    return f"{subject} {op_phrase} {condition_rhs(c, indicators, dataset_names)}"


def instrument_label(shortname: str | None, ticker: str) -> str:
    """``Сбербанк (SBER)`` or ticker alone when shortname is missing."""
    secid = (ticker or "").strip() or "?"
    name = (shortname or "").strip()
    if name:
        return f"{name} ({secid})"
    return secid


def build_display(
    *,
    condition: Mapping[str, Any] | None,
    ticker: str,
    shortname: str | None = None,
    indicators: Sequence[Mapping[str, Any]] | None = None,
    dataset_names: Mapping[str, str] | None = None,
) -> dict[str, str]:
    """Build the ``display`` block for afb.notification.alarm.v1."""
    c = condition or {}
    op = c.get("op")
    op_label = condition_op_label(op if isinstance(op, str) else None)
    desc = condition_description(c, indicators, dataset_names)
    return {
        "instrument_label": instrument_label(shortname, ticker),
        "condition_op": op_label,
        "condition_description": desc,
        "condition_text": condition_text(c, indicators, dataset_names),
    }

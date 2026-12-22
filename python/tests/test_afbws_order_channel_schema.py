"""afbws/order.channel.v1.json (AFB backend<->AFB frontend only)."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

_EXAMPLES = Path(__file__).resolve().parents[2] / "examples" / "order_channel_v1"
_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/afbws/order.channel.v1.json"
_NEW = {"order_id": "order-1", "account_id": "a", "instrument_key": "MISX:TQOB:X", "side": "buy",
        "type": "market", "quantity": 1}
_PAPER = {**_NEW, "filled_quantity": 0, "status": "open", "broker_linked": False, "created_at": "t"}


def _m(op, **kw):
    return {"channel": "order", "schema": f"afbws.order.{op}.v1", **kw}


def _v(def_name, registry):
    from jsonschema import Draft202012Validator

    ref = f"{_ID}#/$defs/{def_name}" if def_name else _ID
    return Draft202012Validator({"$ref": ref}, registry=registry)


def _invalid(validator, message):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        validator.validate(message)


def test_order_v1_examples_validate(registry):
    root = _v(None, registry)
    files = sorted(_EXAMPLES.glob("*.json"))
    assert len(files) == 8
    for path in files:
        root.validate(json.loads(path.read_text(encoding="utf-8")))


def test_order_v1_list(registry):
    v = _v("list", registry)
    v.validate(_m("list", request_id="r"))
    v.validate(_m("list", items=[_PAPER]))  # push
    _invalid(v, _m("list"))
    _invalid(v, _m("list", items=[_PAPER], account_ids=["a"]))
    _invalid(v, _m("list", items=[_NEW]))


def test_order_v1_place(registry):
    v = _v("place", registry)
    v.validate(_m("place", request_id="r", items=[_NEW]))
    v.validate(_m("place", request_id="r", items=[{**_NEW, "type": "limit", "limit_price_pct": "95.5"}]))
    v.validate(_m("place", request_id="r", items=[], rejected=[{"id": "order-1", "code": "no_last_price"}]))
    _invalid(v, _m("place", request_id="r", items=[]))
    _invalid(v, _m("place", request_id="r", items=[{**_NEW, "type": "limit"}]))
    _invalid(v, _m("place", request_id="r", items=[{**_NEW, "limit_price_pct": "95"}]))
    _invalid(v, _m("place", request_id="r", items=[{**_NEW, "quantity": 0}]))
    _invalid(v, _m("place", request_id="r", items=[_PAPER]))  # request with server fields
    _invalid(v, _m("place", request_id="r", items=[_NEW], rejected=[]))
    _invalid(v, _m("place", request_id="r", items=[], rejected=[{"id": "x", "code": "busy"}]))


def test_order_v1_cancel_and_error(registry):
    v = _v("cancel", registry)
    v.validate(_m("cancel", request_id="r", ids=["order-1"]))
    v.validate(_m("cancel", request_id="r", items=[], rejected=[]))
    _invalid(v, _m("cancel", request_id="r", ids=[]))
    _invalid(v, _m("cancel", request_id="r", items=[]))
    _invalid(v, _m("cancel", request_id="r", ids=["order-1"], items=[], rejected=[]))
    _v("error", registry).validate(_m("error", request_id="r", code="forbidden", message="x"))

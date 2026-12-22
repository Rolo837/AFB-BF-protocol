"""afbws/portfolio.channel.v1.json — one schema id per message, push without request_id.
Validated as dict literals against the channel schema."""
from __future__ import annotations

import copy
import json
from pathlib import Path

import pytest

ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/afbws/portfolio.channel.v1.json"
ROOT = Path(__file__).resolve().parents[2]
SCHEMA_PATH = ROOT / "spec" / "schemas" / "afbws" / "portfolio.channel.v1.json"

K1 = "MISX:TQCB:RU000A10A3Z4"
K2 = "MISX:TQOB:SU26238RMFS4"


def _validator(registry, def_name: str | None = None):
    from jsonschema import Draft202012Validator

    ref = ID if def_name is None else f"{ID}#/$defs/{def_name}"
    return Draft202012Validator({"$ref": ref}, registry=registry)


def _msg(op: str, **extra):
    return {"channel": "portfolio", "schema": f"afbws.portfolio.{op}.v1", **extra}


def _bad(v, doc):
    with pytest.raises(Exception):
        v.validate(doc)


_REF = {
    "id": "portfolio-aaaa-bbbb-cccc", "kind": "bond", "scope": "user", "name": "Main",
    "icon_id": None, "icon_color": "blue", "owner": {}, "account_id": "account-aaaa-bbbb-cccc",
    "instrument_keys": [K1, K2], "candidates": {"add": [K2], "remove": []},
}
_REF_GLOBAL = {**_REF, "scope": "global", "owner": {"name": "Ann", "tier": "manager"},
              "instrument_keys": [], "candidates": {"add": [], "remove": []}}
_SEARCH = {"filter": {"price_pct": {"min": 90, "max": 100}, "faceunit": ["SUR"]}, "view": {"x": "duration_days", "y": "ytm"}}
_STATE = {"event_id": 7, "search": _SEARCH, "marks": {"rev": 3, "viewed": [K1], "not_interested": []},
          "review": {"at": "2026-12-11T10:00:00.000Z", "entered": [K2], "left": [{"instrument_key": K1, "reasons": ["ytm", "gone"]}]}}
_MARKS = {"rev": 4, "viewed": [K1], "not_interested": [K2]}
_LIST_BODY = {"portfolios": [_REF, _REF_GLOBAL], "bonds": [], "totals": {}, "emitters": {}}
_OP = {"ts": "2026-12-11T10:00:00.000Z", "kind": "deposit", "amount": "1000"}


def test_capability_id_declared():
    from afb_bf_protocol import PORTFOLIO_CHANNEL_V1

    assert PORTFOLIO_CHANNEL_V1 == "afbws.portfolio.channel.v1"
    assert json.loads(SCHEMA_PATH.read_text())["x-afbws-support-id"] == PORTFOLIO_CHANNEL_V1


def test_no_message_def_declares_a_type_property():
    doc = json.loads(SCHEMA_PATH.read_text())
    for name, d in doc["$defs"].items():
        assert "type" not in d.get("properties", {}) or name == "portfolioEvent", name


def test_one_schema_id_per_message():
    doc = json.loads(SCHEMA_PATH.read_text())
    ids = []
    for ref in doc["oneOf"]:
        d = doc["$defs"][ref["$ref"].split("/")[-1]]
        ids.append(d["properties"]["schema"]["const"])
    assert ids == [f"afbws.portfolio.{o}.v1" for o in
                   ["list", "set", "positions.set", "payments", "performance", "accounts.free", "state", "marks", "event", "journal", "review.values", "error"]]


_PERF = {
    "metrics": {"formed_at": "2026-01-05", "equity": 1050000.5, "xirr_pct": 12.3, "income": 4000, "realized": 0,
                "unrealized": None, "result": None, "forecast_ytm_pct": None},
    "history": {"columns": ["day", "equity", "deposits_cum", "income_cum"], "rows": [["2026-01-05", 1000000, 1000000, 0], ["2026-01-06", None, 1000000, 10]]},
    "forecast": {"months": {"columns": ["month", "coupons", "amortization", "redemption", "cum", "mark"],
                            "rows": [["2027-01", 100, 0, None, None, "assumed"], ["2027-02", 50, 10, 0, 160, None]]},
                 "horizons": [{"years": 1, "equity": 1100000}, {"years": 3, "equity": None}]},
}

VALID = [
    _msg("list", request_id="r1"),
    _msg("list", request_id="r1", **_LIST_BODY),
    _msg("list", **_LIST_BODY),  # push
    _msg("list", request_id="r1", **{**_LIST_BODY, "totals": {"p": {"invested_rub": 1, "market_value_rub": 1, "received_rub": 0, "ytm": None, "current_yield": None,
                                                                     "duration_days": None, "annual_coupons_rub": None, "xirr_pct": 5.5, "result": None}}}),
    _msg("set", request_id="r", portfolios=[{"id": "new-1", "name": "P", "scope": "user", "kind": "bond", "account": {"create": {}}}]),
    _msg("set", request_id="r", portfolios=[{"id": "p", "account": {"create": {"name": "Acc"}}}]),
    _msg("set", request_id="r", portfolios=[{"id": "p", "name": "X", "icon_id": None, "icon_color": None, "account": {"link": "account-1"}}]),
    _msg("set", request_id="r", remove=[{"id": "p", "close_account": True}]),
    _msg("set", request_id="r", rejected=[{"id": "p", "code": "forbidden", "message": "staff only"}], **_LIST_BODY),
    _msg("positions.set", request_id="r", id="p", targets=[{"instrument_key": K1, "quantity": 5}]),
    _msg("payments", request_id="r", id="p"),
    _msg("payments", request_id="r", id="p", payments={"columns": ["date", "amount"], "rows": [["2027-01-01", 10]]}),
    _msg("payments", id="p", payments={"columns": ["date"], "rows": []}),  # push
    _msg("performance", request_id="r", id="p"),
    _msg("performance", request_id="r", id="p", **_PERF),
    _msg("performance", id="p", **_PERF),  # push
    _msg("accounts.free", request_id="r"),
    _msg("accounts.free", request_id="r", accounts=[{"account_id": "account-1", "name": "A", "cash": [{"currency": "RUB", "value": "10"}], "positions_count": 0}]),
    _msg("accounts.free", request_id="r", accounts=[]),
    _msg("state", request_id="r", id="p"),
    _msg("state", request_id="r", id="p", **_STATE),
    _msg("state", id="p", **_STATE),  # push
    _msg("state", id="p", **{**_STATE, "search": None, "review": None}),
    _msg("event", request_id="r", id="p", idempotency_key="k1", event={"type": "candidate.add", "list": "add", "instrument_keys": [K1]}),
    _msg("event", request_id="r", id="p", idempotency_key="k2", event={"type": "candidate.add_filtered"}),
    _msg("event", request_id="r", id="p", idempotency_key="k3", event={"type": "candidate.drop", "instrument_keys": [K1]}),
    _msg("event", request_id="r", id="p", idempotency_key="k4", event={"type": "mark.set", "mark": "not_interested", "instrument_keys": [K1]}),
    _msg("event", request_id="r", id="p", idempotency_key="k5", event={"type": "mark.clear", "instrument_keys": [K1]}),
    _msg("event", request_id="r", id="p", idempotency_key="k6", event={"type": "search.set", **_SEARCH}),
    _msg("event", request_id="r", id="p", idempotency_key="k8",
         event={"type": "search.set", **_SEARCH, "filter": {"has_qualified": None, "redemption_kind": ["call"]}}),
    _msg("event", request_id="r", id="p", idempotency_key="k7", event={"type": "review.done"}),
    _msg("event", request_id="r", id="p", event_id=8, state={**_STATE, "event_id": 8},
         rejected=[{"instrument_key": K1, "reason": "held"}]),
    _msg("event", request_id="r", id="p", event_id=9, portfolio=_REF, rejected=[]),
    _msg("event", request_id="r", id="p", event_id=None, marks=_MARKS, rejected=[]),
    _msg("marks", id="p", marks=_MARKS),  # push
    _msg("journal", request_id="r", id="p"),
    _msg("journal", request_id="r", id="p", before="opaque", limit=200),
    _msg("journal", request_id="r", id="p", next=None, items=[
        {"kind": "portfolio", "event_id": 3, "at": "2026-12-11T10:00:00.000Z", "type": "candidate.add", "source": "user",
         "actor": {"name": "Ann"}, "payload": {"list": "add", "instrument_keys": [K1]}},
        {"kind": "portfolio", "event_id": 2, "at": "2026-12-11T09:00:00.000Z", "type": "candidate.drop", "source": "system",
         "actor": None, "payload": {"instrument_keys": [K1], "cause": "bought"}},
        {"kind": "account", "op": _OP},
    ]),
    _msg("journal", request_id="r", id="p", items=[], next="cur"),
    _msg("review.values", request_id="r", id="p"),
    _msg("review.values", request_id="r", id="p", at=None, view=None, values={}),
    _msg("review.values", request_id="r", id="p", at="2026-12-13T10:00:00.000Z", view={"x": "ytm", "y": "duration"},
         values={K1: [8.5, None], K2: [None, 1.2]}),
    _msg("review.values", request_id="r", id="p", at="2026-12-13T10:00:00.000Z", view=None, values={}),
    _msg("error", code="limit", message="5 bonds over the limit"),
]


@pytest.mark.parametrize("doc", VALID, ids=lambda d: d["schema"].split(".", 2)[2] + ("" if "request_id" in d else "-push"))
def test_valid_messages(registry, doc):
    _validator(registry).validate(doc)


def test_extra_field_rejected(registry):
    v = _validator(registry)
    for doc in VALID:
        bad = {**doc, "extra": 1}
        _bad(v, bad)
    _bad(v, _msg("list", request_id="r", portfolios=[{**_REF, "visibility": "personal"}], bonds=[], totals={}, emitters={}))
    _bad(v, _msg("set", request_id="r", portfolios=[{"id": "p", "instrument_keys": [K1]}]))
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"type": "review.done", "keys": [K1]}))


def test_unknown_event_type_rejected(registry):
    v = _validator(registry)
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"type": "candidate.remove", "instrument_keys": [K1]}))
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"instrument_keys": [K1]}))
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"type": "mark.set", "mark": "hidden", "instrument_keys": [K1]}))
    _bad(v, _msg("event", request_id="r", id="p", event={"type": "review.done"}))  # no idempotency_key


def test_invalid_account_variant_rejected(registry):
    v = _validator(registry)
    for acc in (
        {"create": {}, "link": "a"},          # two variants at once
        {"link": ""},                          # empty id
        {"unlink": {"close": False}},          # no unlinking: the account is set once
        {"attach": "a"},                       # unknown variant
        {},                                    # no variant
        {"create": {"title": "x"}},            # unknown field
    ):
        _bad(v, _msg("set", request_id="r", portfolios=[{"id": "p", "account": acc}]))
    _bad(v, _msg("set", request_id="r", remove=[{"id": "p"}]))  # close_account is required
    _bad(v, _msg("set", request_id="r"))  # nothing to do


def test_other_invalid_forms(registry):
    v = _validator(registry)
    _bad(v, _msg("list"))  # push without a body
    _bad(v, _msg("state", id="p"))  # push without a state
    _bad(v, _msg("journal", request_id="r", id="p", limit=201))
    _bad(v, _msg("performance", id="p"))  # push without a body
    _bad(v, _msg("performance", request_id="r", id="p", **{**_PERF, "history": {"columns": ["day", "equity"], "rows": []}}))  # fixed columns
    _bad(v, _msg("performance", request_id="r", id="p", **{**_PERF, "metrics": {**_PERF["metrics"], "income": None}}))
    _bad(v, _msg("performance", request_id="r", id="p", **{**_PERF, "forecast": {**_PERF["forecast"], "horizons": [{"years": 2, "equity": 1}]}}))
    _bad(v, _msg("review.values", id="p", at=None, view=None, values={}))  # push is not defined
    _bad(v, _msg("review.values", request_id="r", id="p", at=None))  # response without view/values
    _bad(v, _msg("review.values", request_id="r", id="p", view=None, values={}))  # response without at
    _bad(v, _msg("review.values", request_id="r", id="p", at=None, view=None, values={K1: [1]}))
    _bad(v, _msg("review.values", request_id="r", id="p", at=None, view={"x": "a"}, values={}))
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"type": "candidate.add", "list": "both", "instrument_keys": [K1]}))
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"type": "candidate.add", "list": "add", "instrument_keys": []}))
    _bad(v, _msg("event", request_id="r", id="p", event_id=1, portfolio=_REF, state=_STATE, rejected=[]))  # two parts
    _bad(v, _msg("event", request_id="r", id="p", event_id=1, state=_STATE,
                 rejected=[{"instrument_key": K1, "reason": "whatever"}]))
    _bad(v, _msg("event", request_id="r", id="p", event_id=1, rejected=[]))  # no changed part
    _bad(v, _msg("event", request_id="r", id="p", event_id=None, marks=_MARKS, state=_STATE, rejected=[]))
    _bad(v, _msg("event", request_id="r", id="p", event_id=5, marks=_MARKS, rejected=[]))  # marks: event_id is null
    _bad(v, _msg("event", request_id="r", id="p", marks=_MARKS, rejected=[]))  # no event_id
    _bad(v, _msg("event", request_id="r", id="p", event_id=None, portfolio=_REF, rejected=[]))  # null only with marks
    _bad(v, _msg("event", request_id="r", id="p", event_id=None, state=_STATE, rejected=[]))
    _bad(v, _msg("event", request_id="r", id="p", event_id=1, portfolio=_REF))  # no rejected
    _bad(v, _msg("event", request_id="r", id="p", idempotency_key="k", event={"type": "review.done"}, marks=_MARKS))
    _bad(v, _msg("marks", request_id="r", id="p", marks=_MARKS))  # push only
    _bad(v, _msg("marks", id="p"))
    _bad(v, _msg("marks", id="p", marks={"viewed": [], "not_interested": []}))  # no rev
    _bad(v, _msg("marks", id="p", marks={**_MARKS, "rev": -1}))
    _bad(v, _msg("state", id="p", **{**_STATE, "marks": {"viewed": [], "not_interested": []}}))  # state marks need rev
    _bad(v, _msg("positions.set", request_id="r", id="p", targets=[]))
    _bad(v, _msg("error", request_id="r", code="internal_error", message="x"))
    bad_ref = copy.deepcopy(_REF)
    del bad_ref["candidates"]
    _bad(v, _msg("list", request_id="r", portfolios=[bad_ref], bonds=[], totals={}, emitters={}))


def test_no_account_removed_and_account_id_required(registry):
    doc = json.loads(SCHEMA_PATH.read_text())
    assert "no_account" not in SCHEMA_PATH.read_text()
    reasons = doc["$defs"]["msgPositionsSet"]["properties"]["rejected"]["items"]["properties"]["reason"]["enum"]
    assert "no_account" not in reasons
    v = _validator(registry)
    nullable = {**_REF, "account_id": None}
    _bad(v, _msg("list", request_id="r", portfolios=[nullable], bonds=[], totals={}, emitters={}))
    _bad(v, _msg("error", request_id="r", code="no_account", message="x"))

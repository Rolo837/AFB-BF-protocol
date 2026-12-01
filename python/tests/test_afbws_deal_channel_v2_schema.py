"""afbws/deal.channel.v2.json (AFB backend<->AFB frontend only).

Convention (as afbws.alarm/account/tradeplan v2): ONE schema id per message,
the same schema is the request, its response and (record/outcome/event/pnl/
triggered) a server push; a message without `request_id` is a push. The
`event` message is typed per (category, event): every event has exactly one
branch with its own `data` shape.
"""
from __future__ import annotations

import copy
import json
from pathlib import Path

import pytest

_ROOT = Path(__file__).resolve().parents[2]
_SPEC = _ROOT / "spec" / "schemas"
_EXAMPLES = _ROOT / "examples" / "deal_channel_v2"
_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/afbws/deal.channel.v2.json"
_OPS = {"list", "publish", "rebind", "operation", "amend", "ack", "error",
        "record", "outcome", "event", "events", "pnl", "triggered"}
_PUSHES = {"record", "outcome", "event", "pnl", "triggered"}
_EVENTS = {
    ("deal", "created"), ("deal", "amended"), ("deal", "accepted"), ("deal", "rejected"),
    ("deal", "status_changed"), ("deal", "deleted"), ("deal", "report"), ("deal", "orders_synced"),
    ("deal", "positions_synced"), ("order", "created"), ("order", "filled"), ("order", "partially_filled"),
    ("order", "cancelled"), ("order", "rejected"), ("position", "opened"), ("position", "changed"),
    ("position", "closed"), ("condition", "triggered"),
}

_COND = {"node_type": "event", "op": "above", "left": {"source": "price", "field": "last"},
         "right": {"const": "100"}}
_DETAIL = {
    "deal_id": "d1", "revision": 2, "status": "active", "execution_phase": "holding", "bf_id": "bf1",
    "account_id": "ACC-1", "tradeplan_id": "tp1", "instrument_key": "MISX:TQBR:SBER", "direction": "long",
    "created_at": "2026-10-21T10:00:00+03:00", "updated_at": "2026-10-21T10:00:00+03:00",
    "deal": {
        "schema": "afb.deal.v2", "deal_id": "d1", "revision": 2,
        "target": {"bf_id": "bf1", "broker": "finam",
                   "instrument": {"exchange": "MISX", "board": "TQBR", "ticker": "SBER",
                                  "instrument_key": "MISX:TQBR:SBER"}},
        "direction": "long", "entry": [{"condition": _COND}], "sizing": {"mode": "lots", "value": "1"},
        "source": {"tradeplan_id": "tp1"},
    },
    "editable_fields": ["stop_loss"],
}
_DETAIL2 = {**_DETAIL, "deal_id": "d2", "deal": {**_DETAIL["deal"], "deal_id": "d2"}}
_SUMMARY = {k: v for k, v in _DETAIL.items() if k not in ("deal", "editable_fields")}


def _m(op, **kw):
    return {"channel": "deal", "schema": f"afbws.deal.{op}.v2", **kw}


def _ev(category, event, data, **kw):
    return {"deal_id": "d1", "bf_id": "bf1", "category": category, "event": event,
            "logged_at": "2026-10-21T10:00:00+03:00", "data": data, **kw}


def _event(category, event, data, **kw):
    return _m("event", events=[_ev(category, event, data)], **kw)


def _v(def_name, registry):
    from jsonschema import Draft202012Validator

    return Draft202012Validator({"$ref": f"{_ID}#/$defs/{def_name}"}, registry=registry)


def _root(registry):
    from jsonschema import Draft202012Validator

    return Draft202012Validator({"$ref": _ID}, registry=registry)


def _invalid(validator, message):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        validator.validate(message)


def _with(base, **over):
    out = copy.deepcopy(base)
    for k, v in over.items():
        if v is None:
            out.pop(k, None)
        else:
            out[k] = v
    return out


def _schema():
    return json.loads((_SPEC / "afbws" / "deal.channel.v2.json").read_text())


def test_deal_v2_one_id_per_message():
    schema = _schema()
    assert schema["x-afbws-support-id"] == "afbws.deal.channel.v2"
    assert _OPS <= set(schema["$defs"])
    stale = {"get", "getRequest", "getResponse", "listRequest", "listResponse", "publishRequest", "publishResponse",
             "rebindRequest", "rebindResponse", "operationRequest", "operationResponse", "amendRequest",
             "amendResponse", "ackRequest", "ackResponse", "errorResponse", "triggeredPush"}
    assert not stale & set(schema["$defs"])
    # message ids: each message def carries exactly one schema const
    ids = set()
    for name, d in schema["$defs"].items():
        props = d.get("properties", {})
        if props.get("channel") == {"const": "deal"} and name in _OPS:
            ids.add(props["schema"]["const"])
    assert ids == {f"afbws.deal.{op}.v2" for op in _OPS}
    # event items carry no channel/schema: they live inside `events[]`
    for b in schema["$defs"]["eventItem"]["oneOf"]:
        props = schema["$defs"][b["$ref"].split("/")[-1]]["properties"]
        assert "schema" not in props and "channel" not in props
    root = [b["$ref"].split("/")[-1] for b in schema["oneOf"]]
    assert set(root) == _OPS and len(root) == len(_OPS)
    text = json.dumps(schema)
    assert "deal.channel.v1" not in text and "deal.record.v1" not in text
    assert "deal.event.v1" not in text and "deal.pnl.v1" not in text
    assert "details" not in schema["$defs"]["error"]["properties"]
    assert "item" not in schema["$defs"]["error"]["properties"]
    # one convention for $ref: afbws-local files without `../`, spec/schemas files with it
    for ref in _collect_refs(schema):
        file_part = ref.split("#")[0]
        if file_part in ("common.v1.json", "deal.public.v1.json", ""):
            continue
        assert file_part.startswith("../"), ref


def _collect_refs(node):
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "$ref":
                yield v
            else:
                yield from _collect_refs(v)
    elif isinstance(node, list):
        for item in node:
            yield from _collect_refs(item)


def test_deal_v2_closed_objects():
    schema = _schema()
    for name, d in schema["$defs"].items():
        if d.get("type") == "object" and "properties" in d:
            assert d.get("additionalProperties") is False, name


def test_deal_v2_shared_enums_match_deal_state():
    deal_state = json.loads((_SPEC / "deal_state.v2.json").read_text())
    common = json.loads((_SPEC / "common.v1.json").read_text())
    schema = _schema()
    assert common["$defs"]["dealStatus"]["enum"] == deal_state["properties"]["status"]["enum"]
    assert common["$defs"]["executionPhase"]["enum"] == deal_state["properties"]["execution_phase"]["enum"]
    d = schema["$defs"]
    assert d["dealSummary"]["properties"]["status"] == {"$ref": "../common.v1.json#/$defs/dealStatus"}
    assert d["dealDetail"]["properties"]["execution_phase"] == {"$ref": "../common.v1.json#/$defs/executionPhase"}
    assert d["statusChangedData"]["properties"]["status"] == {"$ref": "../common.v1.json#/$defs/dealStatus"}
    assert d["amendResult"]["properties"]["status"] == {"$ref": "../common.v1.json#/$defs/dealStatus"}
    order = deal_state["$defs"]["order"]["properties"]
    assert set(order["role"]["enum"]) <= set(d["orderRole"]["enum"])
    assert set(d["orderRole"]["enum"]) - set(order["role"]["enum"]) == {"external_close"}
    assert set(order["status"]["enum"]) <= set(d["orderEventStatus"]["enum"])
    assert set(d["orderEventStatus"]["enum"]) - set(order["status"]["enum"]) == {"unknown"}
    assert d["orderSide"]["enum"] == order["side"]["enum"]
    tradeplan = json.loads((_SPEC / "afbws" / "tradeplan.channel.v2.json").read_text())
    assert "dealStatus" not in tradeplan["$defs"]


def test_deal_v2_summary_and_detail(registry):
    v = _v("dealSummary", registry)
    v.validate(_SUMMARY)
    v.validate(_with(_SUMMARY, market="stock",
                     broker_sizing={"lots": 1, "required_cash": "100", "resolved_lots": 1},
                     position={"qty": 1, "avg_price": "1", "as_of": "t"},
                     realized_pnl={"value": None, "degraded": "missing_price"}))
    for status in ("draft", "publishing", "published", "active", "paused", "closed", "cancelled", "orphaned"):
        v.validate(_with(_SUMMARY, status=status))
    for status in ("deleted", "new", "weird", ""):
        _invalid(v, _with(_SUMMARY, status=status))
    for phase in ("idle", "awaiting_entry", "entry_working", "holding", "exit_working"):
        v.validate(_with(_SUMMARY, execution_phase=phase))
    _invalid(v, _with(_SUMMARY, execution_phase="running"))
    for field in ("source_refs", "status_history", "event_journal", "orders", "owner_user_id",
                  "broker_instrument", "observed", "deal"):
        _invalid(v, _with(_SUMMARY, **{field: {}}))
    for field in ("deal_id", "revision", "status", "execution_phase", "bf_id", "account_id", "tradeplan_id",
                  "instrument_key", "direction", "created_at", "updated_at"):
        _invalid(v, _with(_SUMMARY, **{field: None}))
    _invalid(v, _with(_SUMMARY, instrument_key=""))
    _invalid(v, _with(_SUMMARY, realized_pnl={"value": "1", "degraded": "missing_price"}))
    d = _v("dealDetail", registry)
    d.validate(_DETAIL)
    _invalid(d, _with(_DETAIL, deal=None))
    _invalid(d, _with(_DETAIL, editable_fields=None))
    _invalid(d, _with(_DETAIL, editable_fields=["instrument"]))
    _invalid(d, _with(_DETAIL, source_refs={}))
    _invalid(d, _with(_DETAIL, instrument_key=None))
    # the projected deal's target.instrument carries the key too (common.v1.json#/$defs/instrument)
    no_key = copy.deepcopy(_DETAIL)
    del no_key["deal"]["target"]["instrument"]["instrument_key"]
    _invalid(d, no_key)


def test_deal_v2_instrument_key_mandatory_no_ticker():
    """Three deal shapes (summary / detail / item): `instrument_key` is the only
    identifier and mandatory; the former deprecated `ticker` field is gone."""
    defs = _schema()["$defs"]
    shapes = [name for name, d in defs.items()
              if isinstance(d, dict) and "instrument_key" in d.get("properties", {})]
    assert sorted(shapes) == ["dealDetail", "dealItem", "dealSummary"], shapes
    for name in shapes:
        d = defs[name]
        assert "instrument_key" in d["required"], name
        assert "ticker" not in d["required"], name
        assert "ticker" not in d["properties"], name
        assert "deprecated" not in d["properties"]["instrument_key"], name


def test_deal_v2_ticker_not_accepted(registry):
    _invalid(_v("dealSummary", registry), _with(_SUMMARY, ticker="SBER"))
    _invalid(_v("dealDetail", registry), _with(_DETAIL, ticker="SBER"))


def test_deal_v2_item(registry):
    v = _v("dealItem", registry)
    v.validate(_SUMMARY)
    v.validate(_DETAIL)
    _invalid(v, _with(_SUMMARY, deal=_DETAIL["deal"]))  # deal and editable_fields come together
    _invalid(v, _with(_SUMMARY, editable_fields=["stop_loss"]))
    _invalid(v, _with(_DETAIL, source_refs={}))
    _invalid(v, _with(_DETAIL, editable_fields=["instrument"]))


def test_deal_v2_list(registry):
    v = _v("list", registry)
    v.validate(_m("list", request_id="r"))
    v.validate(_m("list", request_id="r", ids=["d1", "d2"]))
    v.validate(_m("list", request_id="r", instrument_keys=["MISX:TQBR:SBER"]))
    v.validate(_m("list", request_id="r", tradeplan_ids=["tp1"]))
    v.validate(_m("list", request_id="r", ids=["d1"], instrument_keys=["MISX:TQBR:SBER"], tradeplan_ids=["tp1"],
                  detail=True))
    v.validate(_m("list", request_id="r", detail=False))
    v.validate(_m("list", request_id="r", items=[_SUMMARY, _SUMMARY]))
    v.validate(_m("list", request_id="r", items=[_DETAIL, _DETAIL2]))  # detail rows
    v.validate(_m("list", request_id="r", items=[_SUMMARY, _DETAIL]))
    v.validate(_m("list", request_id="r", items=[]))
    _invalid(v, _m("list"))
    _invalid(v, _m("list", request_id="r", deal_id="d1"))  # no single-id form (there is no get)
    _invalid(v, _m("list", request_id="r", tradeplan_id="tp1"))
    for field in ("ids", "instrument_keys", "tradeplan_ids"):
        _invalid(v, _m("list", request_id="r", **{field: []}))
    _invalid(v, _m("list", request_id="r", ids=["d1", "d1"]))
    _invalid(v, _m("list", request_id="r", tradeplan_ids=[""]))
    _invalid(v, _m("list", request_id="r", detail="yes"))
    _invalid(v, _m("list", request_id="r", ids=["d1"], items=[_SUMMARY]))  # response carries no filter
    _invalid(v, _m("list", request_id="r", detail=True, items=[_DETAIL]))
    _invalid(v, _m("list", request_id="r", items=[_with(_SUMMARY, status="deleted")]))
    _invalid(_root(registry), _m("get", request_id="r", deal_id="d1"))
    _invalid(_root(registry), _m("get", request_id="r", item=_DETAIL))


def test_deal_v2_result(registry):
    v = _v("dealResult", registry)
    v.validate({"deal_id": "d1", "bf_id": "bf1", "status": "published", "accepted": True})
    v.validate({"deal_id": "d1", "bf_id": "bf1", "status": "deleted", "accepted": True})
    v.validate({"deal_id": "d1", "bf_id": "bf1", "status": "active", "accepted": True, "revision": 2,
                "item": _DETAIL})
    v.validate({"deal_id": "d1", "accepted": False, "message": "no"})
    _invalid(v, {"deal_id": "d1", "bf_id": "bf1", "status": "weird", "accepted": True})
    _invalid(v, {"deal_id": "d1", "accepted": True})
    _invalid(v, {"deal_id": "d1", "bf_id": "bf1", "status": "active", "accepted": True, "message": "x"})
    _invalid(v, {"deal_id": "d1", "accepted": False})
    _invalid(v, {"deal_id": "d1", "bf_id": "bf1", "status": "active", "accepted": False, "message": "x"})
    _invalid(v, {"deal_id": "d1", "bf_id": "bf1", "status": "active", "accepted": True, "code": "x"})
    _invalid(v, {"deal_id": "d1", "bf_id": "bf1", "status": "active", "accepted": True, "item": _SUMMARY})


def test_deal_v2_publish_rebind(registry):
    row = {"deal_id": "d1", "bf_id": "bf1", "status": "published", "accepted": True}
    bad = {"deal_id": "d2", "accepted": False, "message": "no"}
    acc = "account-6f2a-41c8-9b0e"
    p1 = {"tradeplan_id": "tp1", "bf_id": "bf1", "account_id": acc}
    p2 = {"tradeplan_id": "tp2", "bf_id": "bf1", "account_id": acc}
    v = _v("publish", registry)
    v.validate(_m("publish", request_id="r", items=[p1]))
    v.validate(_m("publish", request_id="r", items=[p1, p2]))
    v.validate(_m("publish", request_id="r", results=[row, bad], accepted=True))
    _invalid(v, _m("publish", items=[p1]))
    _invalid(v, _m("publish", request_id="r"))
    _invalid(v, _m("publish", request_id="r", items=[]))
    _invalid(v, _m("publish", request_id="r", items=[{"tradeplan_id": "tp1"}]))
    _invalid(v, _m("publish", request_id="r", items=[{"tradeplan_id": "tp1", "bf_id": "bf1"}]))  # account_id is required
    v.validate(_m("publish", request_id="r", items=[p1, {**p2, "account_id": "ACC-1"}]))
    _invalid(v, _m("publish", request_id="r", items=[{**p1, "account_id": ""}]))
    _invalid(v, _m("publish", request_id="r", items=[{**p1, "bf_ids": ["x"]}]))
    _invalid(v, _m("publish", request_id="r", items=[{**p1, "tradeplan_id": ""}]))
    _invalid(v, _m("publish", request_id="r", tradeplan_id="tp1", bf_id="bf1"))  # single form
    _invalid(v, _m("publish", request_id="r", results=[row]))
    _invalid(v, _m("publish", request_id="r", items=[p1], results=[row], accepted=True))
    _invalid(v, _m("publish", request_id="r", items=[p1], accepted=True))
    v = _v("rebind", registry)
    r1 = {"deal_id": "d1", "bf_id": "bf1", "account_id": acc}
    v.validate(_m("rebind", request_id="r", items=[r1]))
    v.validate(_m("rebind", request_id="r", items=[r1, {"deal_id": "d2", "bf_id": "bf2", "account_id": acc}]))
    _invalid(v, _m("rebind", request_id="r", items=[{"deal_id": "d1", "bf_id": "bf1"}]))  # account_id is required
    v.validate(_m("rebind", request_id="r", results=[row, bad], accepted=True))
    _invalid(v, _m("rebind", request_id="r", items=[{**r1, "account_id": ""}]))
    _invalid(v, _m("rebind", request_id="r", items=[]))
    _invalid(v, _m("rebind", request_id="r", items=[{"deal_id": "d1"}]))
    _invalid(v, _m("rebind", request_id="r", deal_id="d1", bf_id="bf1"))  # single form
    _invalid(v, _m("rebind", request_id="r", results=[row]))
    _invalid(v, _m("rebind", request_id="r", items=[r1], results=[row], accepted=True))


def test_deal_v2_operation(registry):
    row = {"deal_id": "d1", "bf_id": "bf1", "status": "paused", "accepted": True}
    v = _v("operation", registry)
    v.validate(_m("operation", request_id="r", items=[{"deal_id": "d1", "action": "pause"}]))
    v.validate(_m("operation", request_id="r", items=[{"deal_id": "d1", "action": "cancel",
                                                       "cancel_open_orders": False}]))
    v.validate(_m("operation", request_id="r", results=[row, {"deal_id": "d2", "accepted": False, "message": "x"}],
                  accepted=True))
    for action in ("activate", "pause", "resume", "cancel", "reconcile", "delete"):
        v.validate(_m("operation", request_id="r", items=[{"deal_id": "d1", "action": action}]))
    _invalid(v, _m("operation", request_id="r", items=[]))
    _invalid(v, _m("operation", request_id="r", items=[{"deal_id": "d1", "action": "archive"}]))
    _invalid(v, _m("operation", request_id="r", items=[{"deal_id": "d1", "action": "pause",
                                                        "cancel_open_orders": True}]))
    _invalid(v, _m("operation", request_id="r", items=[{"deal_id": "d1", "action": "pause", "revision": 1}]))
    _invalid(v, _m("operation", request_id="r"))
    _invalid(v, _m("operation", request_id="r", results=[row]))
    _invalid(v, _m("operation", request_id="r", items=[{"deal_id": "d1", "action": "pause"}], results=[row],
                   accepted=True))


def test_deal_v2_amend(registry):
    edit = {
        "entry": {"edited": [{"index": 0, "condition": _COND, "percent": "50", "logic": "and"}],
                  "removed_indices": [1], "reset_indices": [2], "new_legs": [{"condition": _COND}]},
        "stop_loss": {}, "sizing": {"mode": "lots", "value": "2"}, "execution_policy": {"margin_trading": True},
    }
    ok = {"deal_id": "d1", "accepted": True, "revision": 3, "status": "active", "item": _DETAIL}
    no = {"deal_id": "d2", "accepted": False, "message": "gate"}
    conflict = {"deal_id": "d2", "accepted": False, "code": "conflict", "message": "stale", "item": _DETAIL2}
    v = _v("amend", registry)
    v.validate(_m("amend", request_id="r", items=[{"deal_id": "d1"}]))
    v.validate(_m("amend", request_id="r", items=[{"deal_id": "d1", "base_revision": 2, "deal_edit": edit},
                                                  {"deal_id": "d2", "deal_edit": edit}]))
    v.validate(_m("amend", request_id="r", results=[ok, no, conflict], accepted=True))
    v.validate(_m("amend", request_id="r", results=[no], accepted=False))
    _invalid(v, _m("amend", items=[{"deal_id": "d1"}]))
    _invalid(v, _m("amend", request_id="r"))
    _invalid(v, _m("amend", request_id="r", items=[]))
    _invalid(v, _m("amend", request_id="r", deal_id="d1"))  # single form
    _invalid(v, _m("amend", request_id="r", results=[ok]))
    _invalid(v, _m("amend", request_id="r", items=[{"deal_id": "d1"}], results=[ok], accepted=True))
    _invalid(v, _m("amend", request_id="r", item=_DETAIL, revision=3, status="active", accepted=True))
    _invalid(v, _m("amend", request_id="r", items=[{"base_revision": 2}]))
    _invalid(v, _m("amend", request_id="r", items=[{"deal_id": "d1", "base_revision": 0}]))
    _invalid(v, _m("amend", request_id="r", items=[{"deal_id": "d1", "revision": 2}]))
    _invalid(v, _m("amend", request_id="r", items=[{"deal_id": "d1", "deal_edit": {"instrument": {}}}]))
    _invalid(v, _m("amend", request_id="r", items=[{"deal_id": "d1", "deal_edit": {"entry": {"edited": [
        {"condition": _COND}]}}}]))
    _invalid(v, _m("amend", request_id="r", items=[{"deal_id": "d1", "deal_edit": {"entry": {"new_legs": [
        {"percent": "1"}]}}}]))


def test_deal_v2_amend_result(registry):
    v = _v("amendResult", registry)
    v.validate({"deal_id": "d1", "accepted": True, "revision": 3, "status": "active", "item": _DETAIL})
    v.validate({"deal_id": "d1", "accepted": False, "message": "gate"})
    v.validate({"deal_id": "d1", "accepted": False, "message": "gate", "code": "validation_error"})
    v.validate({"deal_id": "d1", "accepted": False, "message": "stale", "code": "conflict"})
    v.validate({"deal_id": "d1", "accepted": False, "message": "stale", "code": "conflict", "item": _DETAIL})
    base = {"deal_id": "d1", "accepted": True, "revision": 3, "status": "active", "item": _DETAIL}
    for field in ("revision", "status", "item"):
        _invalid(v, {k: x for k, x in base.items() if k != field})
    _invalid(v, {**base, "status": "deleted"})
    _invalid(v, {**base, "item": _SUMMARY})
    _invalid(v, {**base, "message": "x"})
    _invalid(v, {**base, "code": "conflict"})
    _invalid(v, {"deal_id": "d1", "accepted": False})
    _invalid(v, {"deal_id": "d1", "accepted": False, "message": ""})
    _invalid(v, {"deal_id": "d1", "accepted": False, "message": "x", "revision": 1})
    _invalid(v, {"deal_id": "d1", "accepted": False, "message": "x", "status": "active"})
    _invalid(v, {"deal_id": "d1", "accepted": False, "message": "x", "code": "weird"})
    _invalid(v, {"deal_id": "d1", "accepted": False, "message": "x", "item": _DETAIL})  # item only with conflict
    _invalid(v, {"deal_id": "d1", "accepted": False, "message": "x", "code": "conflict", "item": _SUMMARY})
    _invalid(v, {k: x for k, x in {"deal_id": "d1", "accepted": False, "message": "x"}.items() if k != "deal_id"})


def test_deal_v2_ack(registry):
    ev = {"schema": "afb.deal.trigger_ack.v2", "notification_id": "n1"}
    res = {"schema": "afbws.deal.ack_result.v2", "notification_id": "n1", "status": "ok"}
    v = _v("ack", registry)
    v.validate(_m("ack", request_id="r", events=[ev]))
    v.validate(_m("ack", request_id="r", results=[res]))
    v.validate(_m("ack", request_id="r", results=[{**res, "status": "not_found"}]))
    _invalid(v, _m("ack", request_id="r"))
    _invalid(v, _m("ack", request_id="r", events=[]))
    _invalid(v, _m("ack", request_id="r", events=[ev], results=[res]))
    _invalid(v, _m("ack", request_id="r", events=[{**ev, "schema": "afb.deal.trigger_ack.v1"}]))
    _invalid(v, _m("ack", request_id="r", results=[{**res, "status": "late"}]))
    _invalid(v, _m("ack", events=[ev]))


def test_deal_v2_error(registry):
    v = _v("error", registry)
    v.validate(_m("error", request_id="r", code="not_found", message="x"))
    for code in ("invalid_schema", "invalid_channel", "validation_error", "internal_error", "forbidden",
                 "bf_offline", "conflict"):
        v.validate(_m("error", request_id="r", code=code, message="x"))
    _invalid(v, _m("error", code="not_found", message="x"))
    _invalid(v, _m("error", request_id="r", code="nope", message="x"))
    _invalid(v, _m("error", request_id="r", code="not_found", message=""))
    # whole-request only: the conflicting record travels in amend results[].item, no code carries details
    _invalid(v, _m("error", request_id="r", code="conflict", message="x", item=_DETAIL))
    _invalid(v, _m("error", request_id="r", code="conflict", message="x", details={}))
    _invalid(v, _m("error", request_id="r", code="not_found", message="x", details={"deal_ids": ["d1"]}))


def test_deal_v2_record(registry):
    v = _v("record", registry)
    v.validate(_m("record", items=[_DETAIL]))
    v.validate(_m("record", items=[_DETAIL, _DETAIL2]))  # one batch mutation = one push
    _invalid(v, _m("record", request_id="r", items=[_DETAIL]))  # push only
    _invalid(v, _m("record", items=[]))
    _invalid(v, _m("record"))
    _invalid(v, _m("record", items=[_SUMMARY]))
    _invalid(v, _m("record", items=[_DETAIL, _SUMMARY]))
    _invalid(v, _m("record", item=_DETAIL))  # single form
    _invalid(v, _m("record", deal_id="d1", bf_id="bf1", items=[_DETAIL]))
    # the outcome is a separate push
    _invalid(v, _m("record", items=[_DETAIL], outcome={"command": "deal.amend", "result": "accepted"}))


def test_deal_v2_outcome(registry):
    base = {"deal_id": "d1", "bf_id": "bf1"}
    acc = {**base, "command": "deal.amend", "result": "accepted"}
    rej = {**base, "command": "deal.amend", "result": "rejected", "code": "x", "message": "m"}
    v = _v("outcome", registry)
    v.validate(_m("outcome", items=[acc]))
    v.validate(_m("outcome", items=[acc, rej, {**base, "deal_id": "d2", "command": None, "result": "rejected",
                                               "code": "x", "message": None}]))
    v.validate(_m("outcome", items=[{**base, "command": None, "result": "rejected", "code": "x",
                                     "broker_error": {"kind": "insufficient_funds", "native_code": "145",
                                                      "native_message": "m"}}]))
    _invalid(v, _m("outcome", request_id="r", items=[acc]))
    _invalid(v, _m("outcome", items=[]))
    _invalid(v, _m("outcome"))
    _invalid(v, _m("outcome", **acc))  # single form
    # the rules hold for every element of a batch
    for bad in (
        {**base, "result": "accepted"},  # command is mandatory (nullable)
        {**base, "command": "deal.operation", "result": "accepted"},
        {**base, "command": None, "result": "accepted"},
        {**acc, "code": "x"},
        {**acc, "message": None},
        {**base, "command": "deal.amend", "result": "rejected"},  # code required
        {**base, "command": "deal.amend", "result": "rejected", "code": ""},
        {**base, "command": "deal.amend", "result": "pending"},
        {**base, "command": "deal.amend", "result": "rejected", "code": "x", "broker_error": {}},
        {k: x for k, x in acc.items() if k != "deal_id"},
        {k: x for k, x in acc.items() if k != "bf_id"},
    ):
        _invalid(v, _m("outcome", items=[bad]))
        _invalid(v, _m("outcome", items=[acc, bad]))


def test_deal_v2_pnl(registry):
    data = {"unrealized": "1.5", "currency": "RUB", "qty": 2, "avg_price": "10", "last_price": "11",
            "as_of": "t"}
    item = {"deal_id": "d1", "bf_id": "bf1", **data}
    v = _v("pnl", registry)
    v.validate(_m("pnl", items=[item]))
    v.validate(_m("pnl", items=[item, {**item, "deal_id": "d2"}]))  # one tick = one push for all deals
    _invalid(v, _m("pnl", request_id="r", items=[item]))
    _invalid(v, _m("pnl", items=[]))
    _invalid(v, _m("pnl"))
    _invalid(v, _m("pnl", deal_id="d1", bf_id="bf1", data=data))  # single form
    _invalid(v, _m("pnl", items=[{**item, "trend": "up"}]))
    _invalid(v, _m("pnl", items=[{**item, "data": data}]))
    for field in ("deal_id", "bf_id", *data):
        _invalid(v, _m("pnl", items=[item, {k: x for k, x in item.items() if k != field}]))


def test_deal_v2_triggered(registry):
    base = {"schema": "afb.deal.trigger.v2", "notification_id": "n1", "deal_id": "d1", "bf_id": "bf1",
            "created_at": "t"}
    ok = [
        {**base, "event": "status_changed", "data": {"status": "closed", "last_price": "1"}},
        {**base, "event": "rejected", "data": {"code": "x", "broker_error": {"kind": "rejected"}}},
        {**base, "event": "report", "data": {"status": "closed", "close_reason": "take_profit"}},
    ]
    v = _v("triggered", registry)
    v.validate(_m("triggered", events=ok))
    _invalid(v, _m("triggered", events=[]))
    _invalid(v, _m("triggered", request_id="r", events=ok))
    # only MAIL_DEAL_EVENTS, each with its own data shape
    _invalid(v, _m("triggered", events=[{**base, "event": "created", "data": {"revision": 1}}]))
    _invalid(v, _m("triggered", events=[{**base, "event": "status_changed", "data": {"status": "deleted"}}]))
    _invalid(v, _m("triggered", events=[{**base, "event": "status_changed", "data": {"code": "x"}}]))
    _invalid(v, _m("triggered", events=[{**base, "event": "report", "data": {"status": "closed", "fills": []}}]))
    _invalid(v, _m("triggered", events=[{**base, "event": "rejected", "data": {}}]))
    _invalid(v, _m("triggered", events=[{**base, "event": "report", "data": {"status": "closed"}, "extra": 1}]))
    _invalid(v, _m("triggered", events=[{**base, "schema": "afb.deal.trigger.v1", "event": "report",
                                         "data": {"status": "closed"}}]))


def test_deal_v2_event_branches_cover_each_event_once():
    schema = _schema()
    seen = []
    for branch in schema["$defs"]["eventItem"]["oneOf"]:
        d = schema["$defs"][branch["$ref"].split("/")[-1]]
        props = d["properties"]
        assert set(d["required"]) == {"deal_id", "bf_id", "category", "event", "logged_at", "data"}
        assert "$ref" in props["data"]
        seen.append((props["category"]["const"], props["event"]["const"]))
    assert len(seen) == len(set(seen))
    assert set(seen) == _EVENTS
    event = schema["$defs"]["event"]
    assert event["required"] == ["channel", "schema", "events"]
    assert event["properties"]["events"] == {"type": "array", "minItems": 1, "items": {"$ref": "#/$defs/eventItem"}}


def test_deal_v2_events_history(registry):
    v = _v("events", registry)
    ev = json.loads((_EXAMPLES / "event.order.filled.push.json").read_text())["events"][0]
    v.validate(_m("events", request_id="r", deal_id="d1"))
    v.validate(_m("events", request_id="r", deal_id="d1", events=[]))
    v.validate(_m("events", request_id="r", deal_id="d1", events=[ev]))
    _invalid(v, _m("events", deal_id="d1"))
    _invalid(v, _m("events", request_id="r"))
    _invalid(v, _m("events", request_id="r", deal_id="d1", events=[{**ev, "event": "nope"}]))
    for name in ("request", "response"):
        v.validate(json.loads((_EXAMPLES / f"events.{name}.json").read_text()))


def test_deal_v2_event_batch(registry):
    v = _v("event", registry)
    a = _ev("deal", "created", {"revision": 1})
    b = _ev("order", "filled", {"order_id": "o1", "side": "buy", "role": "entry", "quantity": 1, "price": "10",
                                "status": "filled", "filled_quantity": 1, "at": "2026-10-21T10:00:00+03:00"},
            deal_id="d2")
    v.validate(_m("event", events=[a]))
    v.validate(_m("event", events=[a, b]))  # events of different deals/branches in one push
    _invalid(v, _m("event", events=[]))
    _invalid(v, _m("event"))
    _invalid(v, _m("event", events=[a, {**b, "data": {"revision": 1}}]))  # every element is typed
    _invalid(v, _m("event", request_id="r", events=[a]))
    _invalid(v, _m("event", **a))  # single form
    _invalid(v, _m("event", events=[{**a, "channel": "deal", "schema": "afbws.deal.event.v2"}]))
    _invalid(v, _m("event", events=[{k: x for k, x in a.items() if k != "deal_id"}]))


def test_deal_v2_event_data(registry):
    root = _root(registry)
    at = "2026-10-21T10:00:00+03:00"
    order = {"order_id": "o1", "side": "buy", "role": "entry", "quantity": 1, "price": "10", "status": "filled",
             "filled_quantity": 1, "at": at}
    valid = [
        ("deal", "created", {"revision": 1}),
        ("deal", "amended", {"revision": 2}),
        ("deal", "accepted", {"command_type": "deal.amend"}),
        ("deal", "accepted", {"command_type": "deal.publish", "revision": 1, "at": at}),
        ("deal", "rejected", {"code": "x"}),
        ("deal", "rejected", {"code": "x", "message": "m", "command_type": "deal.amend",
                              "broker_error": {"kind": "invalid_order"}, "at": at}),
        ("deal", "status_changed", {"status": "active"}),
        ("deal", "status_changed", {"status": "paused", "execution_phase": "holding", "last_price": "1",
                                    "cancel_reason": "x", "quantity": 3, "at": at}),
        ("deal", "deleted", {}),
        ("deal", "deleted", {"reason": "user_delete", "archived_at": at, "revision": 2}),
        ("deal", "report", {"status": "closed"}),
        ("deal", "report", {"status": "closed", "close_reason": "stop_loss", "fills": [
            {"trade_id": "t", "order_id": "o1", "role": "entry", "side": "buy", "price": None, "quantity": 1,
             "timestamp": None}]}),
        ("deal", "orders_synced", {}),
        ("deal", "positions_synced", {"at": at}),
        ("order", "created", {"order_id": "o1", "broker_order_id": "b1", "side": "buy", "role": "backstop",
                              "quantity": 1, "price": None, "status": "new"}),
        ("order", "filled", order),
        ("order", "partially_filled", {**order, "status": "partially_filled", "leg_index": 0}),
        ("order", "filled", {**order, "amount": "-10", "fee": "0.01", "currency": "RUB"}),
        ("order", "filled", {**order, "amount": "0", "fee": "0", "currency": "RUB"}),  # futures execution
        ("order", "cancelled", {**order, "status": "expired", "role": "external_close"}),
        ("order", "rejected", {"order_id": "o1", "side": "sell", "role": "stop_loss", "status": "rejected"}),
        ("order", "rejected", {"status": "rejected", "condition_id": "entry_1", "code": "insufficient_funds",
                               "message": "not enough cash"}),  # virtual rejection before an order id
        ("order", "cancelled", {**order, "status": "cancelled", "reason": "expired"}),
        ("position", "opened", {"symbol": "SBER@MISX", "quantity": 1, "average_price": "10"}),
        ("position", "changed", {"symbol": "SBER", "quantity": -2, "average_price": None, "at": at}),
        ("position", "closed", {"symbol": "SBER", "quantity": 0}),
        ("position", "closed", {"symbol": "SBER", "quantity": 0, "close_reason": "take_profit"}),
        ("condition", "triggered", {"condition_id": "c1", "phase": "entry"}),
        ("condition", "triggered", {"condition_id": "c1", "price": "10", "phase": "take_profit", "at": at}),
    ]
    for category, event, data in valid:
        root.validate(_event(category, event, data))
    seen = {(c, e) for c, e, _ in valid}
    assert seen == _EVENTS
    invalid = [
        ("deal", "created", {}),
        ("deal", "created", {"revision": 1, "at": at}),  # produced by AFB, no BF time
        ("deal", "created", {"revision": 0}),
        ("deal", "created", {"revision": 1, "status": "draft", "deal_id": "d1"}),  # no snapshot
        ("deal", "amended", {"revision": 2, "deal": {}}),
        ("deal", "accepted", {"revision": 1}),
        ("deal", "accepted", {"command_type": "deal.amend", "broker_instrument": {}}),
        ("deal", "accepted", {"command_type": "deal.amend", "validation": {}}),
        ("deal", "accepted", {"command_type": "deal.amend", "binding": {}}),
        ("deal", "accepted", {"command_type": "deal.amend", "target_instrument_patch": {}}),
        ("deal", "rejected", {"message": "m"}),
        ("deal", "rejected", {"code": "x", "reason": "r"}),
        ("deal", "rejected", {"code": "x", "broker_error": {}}),
        ("deal", "status_changed", {}),
        ("deal", "status_changed", {"status": "deleted"}),  # deleted is its own event
        ("deal", "status_changed", {"status": "waiting"}),
        ("deal", "status_changed", {"status": "active", "execution_phase": "x"}),
        ("deal", "status_changed", {"status": "active", "revision": 1}),
        ("deal", "deleted", {"status": "deleted"}),
        ("deal", "report", {}),
        ("deal", "report", {"status": "closed", "summary": {"realized_pnl": "1"}}),
        ("deal", "report", {"status": "closed", "fills": [{"order_id": "o1", "role": "entry"}]}),
        ("deal", "report", {"status": "closed", "fills": [{"order_id": "o1", "role": "x", "side": "buy"}]}),
        ("deal", "orders_synced", {"changed": []}),
        ("deal", "snapshot", {}),
        ("deal", "archived", {"reason": "user_delete"}),
        ("order", "created", {"order_id": "o1", "side": "buy", "role": "entry"}),
        ("order", "created", {"order_id": "o1", "side": "short", "role": "entry", "status": "new"}),
        ("order", "created", {"order_id": "o1", "side": "buy", "role": "exit", "status": "new"}),
        ("order", "created", {"order_id": "o1", "side": "buy", "role": "entry", "status": "pending"}),
        ("order", "created", {"order_id": "o1", "side": "buy", "role": "entry", "status": "new",
                              "client_order_id": "o1"}),
        ("order", "filled", {**order, "price": 10}),
        ("order", "filled", {**order, "amount": 10}),  # decimal strings only
        ("order", "filled", {**order, "fee": 0.1}),
        ("order", "filled", {k: x for k, x in order.items() if k != "order_id"}),
        ("order", "unknown", order),
        ("order", "rejected", {"status": "rejected", "code": 1}),  # code is a string
        ("position", "opened", {"quantity": 1}),
        ("position", "opened", {"symbol": "S", "quantity": 1, "instrument": {"ticker": "S"}}),
        ("position", "closed", {"symbol": "S", "quantity": 0, "broker_ref": {"symbol": "S"}}),
        ("position", "changed", {"symbol": "S", "quantity": "1"}),
        ("condition", "triggered", {"condition_id": "c1"}),
        ("condition", "triggered", {"condition_id": "c1", "phase": "exit"}),
        ("condition", "triggered", {"phase": "entry"}),
        ("condition", "triggered", {"condition_id": "c1", "phase": "entry", "eval": {}}),
        ("condition", "created", {"revision": 1}),
    ]
    for category, event, data in invalid:
        _invalid(root, _event(category, event, data))
    # category is bound to the event; no push may carry request_id
    _invalid(root, _event("order", "created", {"revision": 1}))
    _invalid(root, _event("deal", "filled", order))
    _invalid(root, _event("order", "report", {"status": "closed"}))
    _invalid(root, _event("deal", "created", {"revision": 1}, request_id="r"))
    _invalid(root, _event("trade", "created", {"revision": 1}))
    for field in ("data", "logged_at"):
        _invalid(root, _m("event", events=[_with(_ev("deal", "created", {"revision": 1}), **{field: None})]))


def test_deal_v2_root_dispatch(registry):
    root = _root(registry)
    root.validate(_m("list", request_id="r", ids=["d1"], detail=True))
    root.validate(_m("record", items=[_DETAIL]))
    root.validate(_m("operation", request_id="r", items=[{"deal_id": "d1", "action": "pause"}]))
    # v1 ids and suffixed ids are rejected
    for schema in ("afbws.deal.get.v2", "afbws.deal.get.request.v1", "afbws.deal.get.response.v1", "afbws.deal.record.push.v1",
                   "afbws.deal.event.push.v1", "afbws.deal.pnl.push.v1", "afbws.deal.triggered.push.v1",
                   "afbws.deal.error.response.v1", "afbws.deal.get.request.v2", "afbws.deal.record.push.v2",
                   "afbws.deal.archive.v2"):
        _invalid(root, {"channel": "deal", "schema": schema, "request_id": "r", "deal_id": "d1"})
    _invalid(root, _m("list", request_id="r", unexpected=1))
    _invalid(root, {**_m("list", request_id="r"), "channel": "alarm"})


def test_deal_v2_examples_validate(registry):
    root = _root(registry)
    files = sorted(_EXAMPLES.glob("*.json"))
    assert len(files) >= 40
    seen = set()
    events = set()
    for path in files:
        message = json.loads(path.read_text(encoding="utf-8"))
        root.validate(message)
        seen.add(message["schema"])
        if message["schema"] == "afbws.deal.event.v2":
            for ev in message["events"]:
                events.add((ev["category"], ev["event"]))
            if len(message["events"]) == 1:
                ev = message["events"][0]
                assert path.name == f"event.{ev['category']}.{ev['event']}.push.json"
        # pushes carry no request_id
        if message["schema"].split(".")[2] in _PUSHES:
            assert "request_id" not in message, path.name
    assert seen == {f"afbws.deal.{op}.v2" for op in _OPS}
    assert events == _EVENTS
    # every example item is a valid deal.public projection (checked through dealDetail's $ref)
    assert not list(_EXAMPLES.glob("get.*")) and not list(_EXAMPLES.glob("error.conflict*"))
    for name in ("list.response.detail", "record.push", "amend.response", "publish.response"):
        message = json.loads((_EXAMPLES / f"{name}.json").read_text())
        assert "source_refs" not in json.dumps(message)
    # batch semantics of the examples
    load = lambda n: json.loads((_EXAMPLES / n).read_text())
    assert len(load("record.push.json")["items"]) >= 2 and len(load("pnl.push.json")["items"]) >= 2
    assert len(load("amend.request.json")["items"]) >= 2 and len(load("publish.request.json")["items"]) >= 2
    results = load("amend.response.json")["results"]
    assert any(r.get("code") == "conflict" and r["item"] for r in results)
    assert len(load("event.batch.push.json")["events"]) >= 2 and len(load("outcome.batch.push.json")["items"]) >= 2

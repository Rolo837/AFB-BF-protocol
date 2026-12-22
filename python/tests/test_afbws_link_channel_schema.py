"""afbws/link.channel.v3.json — schema-first `link` channel v3 (AFB backend<->AFB
frontend only): one schema id per operation = request = response = push."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

BASE = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/afbws/"
LINK_CHANNEL_ID = BASE + "link.channel.v3.json"
LINK_CONNECTOR_ID = BASE + "link.connector.v3.json"
_SPEC = Path(__file__).resolve().parents[2] / "spec" / "schemas" / "afbws"
_EXAMPLES = Path(__file__).resolve().parents[2] / "examples" / "link_channel_v3"

_POLICY = {"max_spread_steps": 5, "execution_mode": "client"}

_ITEM = {
    "schema": "afbws.link.connector.v3",
    "bf_id": "bf-e76c-47bc-9c44",
    "type": "daemon",
    "broker": "finam",
    "name": "MyBF",
    "description": "Demo connector",
    "enabled": True,
    "execution_policy": _POLICY,
    "paired": True,
    "pairing_expires_at": None,
    "commands": ["restart"],
    "accounts": [{"external_id": "1899011"}],
    "readonly": False,
    "accounts_at": "2026-12-19T09:30:00Z",
}

_STATUS_ITEM = {
    "schema": "afbws.link.state.v3",
    "bf_id": "bf-e76c-47bc-9c44",
    "connected": True,
    "heartbeat_stale": False,
    "updated_at": "2026-12-19T10:00:00Z",
    "daemon": None,
    "session": None,
}


def _validator(schema_id: str, def_name: str, registry):
    from jsonschema import Draft202012Validator

    ref = f"{schema_id}#/$defs/{def_name}" if def_name else schema_id
    return Draft202012Validator({"$ref": ref}, registry=registry)


def _root(registry):
    return _validator(LINK_CHANNEL_ID, "", registry)


def _m(op, **kw):
    return {"channel": "link", "schema": f"afbws.link.{op}.v3", **kw}


def _ok(registry, msg):
    _root(registry).validate(msg)


def _bad(registry, msg):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _root(registry).validate(msg)


# --- connector record --------------------------------------------------------

def test_record_valid(registry):
    _validator(LINK_CONNECTOR_ID, "", registry).validate(_ITEM)
    no_descr = {k: v for k, v in _ITEM.items() if k != "description"}
    _validator(LINK_CONNECTOR_ID, "", registry).validate(
        {**no_descr, "type": "session", "enabled": False, "paired": False,
         "pairing_expires_at": "2026-12-19T12:05:00Z", "commands": [], "accounts": [],
         "readonly": None, "accounts_at": None}
    )


@pytest.mark.parametrize("field", [
    "type", "broker", "name", "enabled", "execution_policy", "paired", "pairing_expires_at", "commands", "accounts",
    "readonly", "accounts_at",
])
def test_record_requires_field(field, registry):
    from jsonschema import ValidationError

    bad = {k: v for k, v in _ITEM.items() if k != field}
    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "", registry).validate(bad)


@pytest.mark.parametrize("field,value", [
    ("kind", "connector"), ("editable", True), ("protocol", "afb.execution.v1"),
    ("public_key_id", "x"), ("public_key_file", "x"), ("allowed_users", ["u"]),
    ("dry_run", True), ("margin_trading", True), ("pairing_pending", False),
    ("connected", True), ("daemon", None), ("session", None),
])
def test_record_rejects_removed_and_runtime_fields(field, value, registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "", registry).validate({**_ITEM, field: value})


def test_record_type_and_broker_are_open_strings(registry):
    _validator(LINK_CONNECTOR_ID, "", registry).validate({**_ITEM, "type": "future_type", "broker": "new-broker"})


def test_record_rejects_wrong_schema_const(registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "", registry).validate({**_ITEM, "schema": "afbws.link.user.v1"})


# --- set input ---------------------------------------------------------------

def test_set_input_create_and_update(registry):
    v = _validator(LINK_CONNECTOR_ID, "setInput", registry)
    v.validate({"bf_id": "bf-aaaa-bbbb-cccc", "type": "session", "broker": "alfa", "name": "A"})
    v.validate({"bf_id": "bf-aaaa-bbbb-cccc", "name": "B", "description": "d", "enabled": False, "execution_policy": _POLICY})


@pytest.mark.parametrize("field,value", [
    ("dry_run", True), ("margin_trading", True), ("allowed_users", ["u"]), ("protocol", "x"), ("paired", True),
])
def test_set_input_rejects_unknown_fields(field, value, registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "setInput", registry).validate({"bf_id": "bf-1", field: value})


def test_set_input_requires_bf_id(registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "setInput", registry).validate({"name": "x"})


# --- status record -----------------------------------------------------------

def _status_def(registry, value):
    _validator(LINK_CHANNEL_ID, "statusItem", registry).validate(value)


def test_status_record_valid(registry):
    _status_def(registry, _STATUS_ITEM)
    _status_def(registry, {
        **_STATUS_ITEM,
        "daemon": {"bf_id": "bf-1", "code": "ok", "reason": "connected"},
        "session": {"account_id": "acc-1", "capabilities": {"margin_trading": True}},
    })


@pytest.mark.parametrize("field,value", [
    ("last_heartbeat_at", "2026-12-19T10:00:12Z"), ("name", "x"), ("type", "daemon"), ("paired", True),
])
def test_status_record_rejects_extra_fields(field, value, registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _status_def(registry, {**_STATUS_ITEM, field: value})


@pytest.mark.parametrize("field", ["heartbeat_stale", "updated_at", "connected", "daemon", "session"])
def test_status_record_requires_field(field, registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _status_def(registry, {k: v for k, v in _STATUS_ITEM.items() if k != field})


@pytest.mark.parametrize("extra", [{"dry_run": False}, {"margin_trading": True}])
def test_status_session_rejects_dry_run(extra, registry):
    from jsonschema import ValidationError

    bad = {"account_id": "acc-1", "capabilities": {}, **extra}
    with pytest.raises(ValidationError):
        _validator(LINK_CHANNEL_ID, "session", registry).validate(bad)


# --- list --------------------------------------------------------------------

def test_list(registry):
    _ok(registry, _m("list", request_id="r1"))
    _ok(registry, _m("list", request_id="r1", ids=["bf-1"]))
    _ok(registry, _m("list", request_id="r1", items=[_ITEM], brokers=["finam", "finam-arena"]))
    _ok(registry, _m("list", request_id="r1", items=[], brokers=[]))
    _ok(registry, _m("list", items=[_ITEM]))  # push


def test_list_invalid(registry):
    _bad(registry, _m("list", request_id="r1", scope="usable"))  # v2 scope is gone
    _bad(registry, _m("list", request_id="r1", ids=["bf-1"], items=[_ITEM]))
    _bad(registry, _m("list"))
    _bad(registry, _m("list", items=[]))
    _bad(registry, _m("list", items=[_ITEM], ids=["bf-1"]))
    _bad(registry, _m("list", request_id="r1", items=[_STATUS_ITEM], brokers=["finam"]))
    _bad(registry, _m("list", request_id="r1", items=[_ITEM]))  # response without brokers
    _bad(registry, _m("list", request_id="r1", brokers=["finam"]))  # brokers in a request
    _bad(registry, _m("list", items=[_ITEM], brokers=["finam"]))  # brokers in a push
    _bad(registry, _m("list", request_id="r1", items=[], brokers=["finam", "finam"]))
    _bad(registry, _m("list", request_id="r1", items=[], brokers=[""]))


# --- set ---------------------------------------------------------------------

def test_set(registry):
    _ok(registry, _m("set", request_id="r1", items=[{"bf_id": "bf-1", "type": "session", "broker": "alfa", "name": "A"}]))
    _ok(registry, _m("set", request_id="r1", items=[{"bf_id": "bf-1", "enabled": False}]))
    _ok(registry, _m("set", request_id="r1", items=[_ITEM], rejected=[]))
    _ok(registry, _m("set", request_id="r1", items=[], rejected=[{"id": "bf-1", "code": "limit", "message": "x"}]))
    _ok(registry, _m("set", items=[_ITEM]))  # push


def test_set_invalid(registry):
    _bad(registry, _m("set", request_id="r1", items=[]))
    _bad(registry, _m("set", request_id="r1", item={"bf_id": "bf-1"}))
    _bad(registry, _m("set", items=[]))
    _bad(registry, _m("set", items=[{"bf_id": "bf-1", "enabled": True}]))  # push carries records
    _bad(registry, _m("set", request_id="r1", items=[_ITEM]))  # record w/o rejected is not a response
    _bad(registry, _m("set", items=[_ITEM], rejected=[]))


def test_rejection(registry):
    ok = {"id": "bf-1", "code": "conflict", "message": "x", "item": _ITEM}
    _ok(registry, _m("set", request_id="r1", items=[], rejected=[ok]))
    for code in ["forbidden", "limit", "validation_error", "unsupported_action", "bf_offline", "not_paired", "not_found"]:
        _ok(registry, _m("set", request_id="r1", items=[], rejected=[{"id": "bf-1", "code": code}]))
    _bad(registry, _m("set", request_id="r1", items=[], rejected=[{**ok, "code": "not_found"}]))
    _bad(registry, _m("set", request_id="r1", items=[], rejected=[{"id": "bf-1", "code": "weird"}]))
    _bad(registry, _m("set", request_id="r1", items=[], rejected=[{"id": "bf-1", "code": "not_found", "extra": 1}]))


# --- delete ------------------------------------------------------------------

def test_delete(registry):
    _ok(registry, _m("delete", request_id="r1", ids=["bf-1", "bf-2"]))
    _ok(registry, _m("delete", request_id="r1", ids=[], rejected=[{"id": "bf-1", "code": "conflict", "message": "active deals"}]))
    _ok(registry, _m("delete", ids=["bf-1"]))  # push
    _bad(registry, _m("delete", request_id="r1", ids=[]))
    _bad(registry, _m("delete", request_id="r1", id="bf-1"))
    _bad(registry, _m("delete", ids=[]))
    _bad(registry, _m("delete"))
    _bad(registry, _m("delete", ids=["bf-1"], rejected=[]))


# --- pair --------------------------------------------------------------------

def test_pair(registry):
    _ok(registry, _m("pair", request_id="r1", ids=["bf-1"]))
    _ok(registry, _m("pair", request_id="r1", items=[
        {"id": "bf-1", "item": _ITEM, "pairing_string": "abc.def", "expires_at": "2026-12-19T10:05:00Z"}], rejected=[]))
    _bad(registry, _m("pair", request_id="r1"))
    _bad(registry, _m("pair", request_id="r1", ids=[]))
    _bad(registry, _m("pair", ids=["bf-1"]))  # no push
    _bad(registry, _m("pair", request_id="r1", items=[{"id": "bf-1", "item": _ITEM}], rejected=[]))


# --- command -----------------------------------------------------------------

def test_command(registry):
    _ok(registry, _m("command", request_id="r1", ids=["bf-1"], command="restart"))
    _ok(registry, _m("command", request_id="r1", ids=["bf-1"], command="some_future_command"))  # open string
    _ok(registry, _m("command", request_id="r1", ids=["bf-1"], rejected=[
        {"id": "bf-2", "code": "unsupported_action", "message": "x"}]))
    _ok(registry, _m("command", request_id="r1", ids=[], rejected=[{"id": "bf-2", "code": "bf_offline"}]))


def test_command_invalid(registry):
    _bad(registry, _m("command", request_id="r1", ids=["bf-1"]))  # command required in request
    _bad(registry, _m("command", request_id="r1", command="restart"))  # explicit ids
    _bad(registry, _m("command", request_id="r1", ids=[], command="restart"))
    _bad(registry, _m("command", request_id="r1", ids=["bf-1"], command=""))
    _bad(registry, _m("command", ids=["bf-1"], command="restart"))  # no push
    _bad(registry, _m("command", request_id="r1", ids=["bf-1"], command="restart", rejected=[]))
    _bad(registry, _m("command", request_id="r1", ids=["bf-1"], command="restart", args={}))
    _bad(registry, _m("restart", request_id="r1", ids=["bf-1"]))  # v2 operation is gone


# --- status ------------------------------------------------------------------

def test_status(registry):
    _ok(registry, _m("status", request_id="r1"))
    _ok(registry, _m("status", request_id="r1", ids=["bf-1"]))
    _ok(registry, _m("status", request_id="r1", items=[_STATUS_ITEM]))
    _ok(registry, _m("status", items=[_STATUS_ITEM]))  # push


def test_status_invalid(registry):
    _bad(registry, _m("status", items=[]))
    _bad(registry, _m("status"))
    _bad(registry, _m("status", request_id="r1", ids=["bf-1"], items=[_STATUS_ITEM]))
    _bad(registry, _m("status", items=[_ITEM]))  # config record in status
    _bad(registry, _m("status", items=[_STATUS_ITEM], rejected=[]))


# --- error + generic ---------------------------------------------------------

@pytest.mark.parametrize("code", [
    "not_found", "forbidden", "validation_error", "conflict", "bf_offline", "not_paired",
    "unsupported_action", "invalid_schema", "invalid_channel", "internal_error", "limit",
])
def test_error_accepts_codes(code, registry):
    _ok(registry, _m("error", request_id="r1", code=code, message="x"))


def test_error_invalid(registry):
    _bad(registry, _m("error", request_id="r1", code="totally_unknown", message="x"))
    _bad(registry, _m("error", request_id="r1", code="", message="x"))
    _bad(registry, _m("error", code="forbidden", message="x"))
    _bad(registry, _m("error", request_id="r1", code="conflict", message="x", item=_ITEM))


@pytest.mark.parametrize("schema", [
    "afbws.link.list.v2", "afbws.link.set.v2", "afbws.link.restart.v2", "afbws.link.status.v2",
    "afbws.link.error.v2", "afbws.link.get.v3",
])
def test_old_and_unknown_schema_ids_rejected(schema, registry):
    _bad(registry, {"channel": "link", "schema": schema, "request_id": "r1"})


def test_wrong_channel_rejected(registry):
    _bad(registry, {**_m("list", request_id="r1"), "channel": "alarm"})


def test_examples_validate(registry):
    files = sorted(_EXAMPLES.glob("*.json"))
    assert len(files) >= 15
    for path in files:
        _ok(registry, json.loads(path.read_text(encoding="utf-8")))


def test_no_message_def_declares_a_type_property():
    doc = json.loads((_SPEC / "link.channel.v3.json").read_text())
    for def_name, def_schema in doc["$defs"].items():
        assert "type" not in def_schema.get("properties", {}), f"{def_name} must not declare a 'type' property"


def test_support_id():
    doc = json.loads((_SPEC / "link.channel.v3.json").read_text())
    assert doc["x-afbws-support-id"] == "afbws.link.channel.v3"


@pytest.mark.parametrize("accounts", [
    [{"external_id": "1", "readonly": True}],
    [{"readonly": True}],
    [{}],
    [{"external_id": "1", "x": 1}],
    "1",
])
def test_record_accounts_invalid(accounts, registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "", registry).validate({**_ITEM, "accounts": accounts})


@pytest.mark.parametrize("field,value", [
    ("readonly", "yes"),
    ("accounts_at", 5),
])
def test_record_new_fields_invalid(field, value, registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(LINK_CONNECTOR_ID, "", registry).validate({**_ITEM, field: value})


@pytest.mark.parametrize("readonly", [True, False, None])
def test_record_readonly_nullable(readonly, registry):
    _validator(LINK_CONNECTOR_ID, "", registry).validate({**_ITEM, "readonly": readonly})

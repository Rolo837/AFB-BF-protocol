"""afbws/account.channel.v2.json (AFB backend<->AFB frontend only).

Convention (as afbws.alarm.v2/market): ONE schema id per message, the same
schema is the request, its response and (list/bind/broker) a server push; a message
without `request_id` is a push.
"""
from __future__ import annotations

import json
from pathlib import Path

import pytest

_ROOT = Path(__file__).resolve().parents[2]
_EXAMPLES = _ROOT / "examples" / "account_channel_v2"
_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/afbws/account.channel.v2.json"
_SNAP = {
    "bf_id": "virtual", "account_id": "account-6f2a-41c8-9b0e", "kind": "virtual", "name": "Основной", "external_id": None, "link": None,
    "lifecycle": "active", "tradable": True, "readonly": False, "status": "ok",
    "equity": "100", "cash": [{"currency": "RUB", "value": "60"}, {"currency": "USD", "value": "1"}],
    "positions": [], "as_of": "2026-10-15T09:30:00+00:00",
}


def _m(op, **kw):
    return {"channel": "account", "schema": f"afbws.account.{op}.v2", **kw}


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


def test_account_v2_one_id_per_message():
    schema = json.loads((_ROOT / "spec" / "schemas" / "afbws" / "account.channel.v2.json").read_text())
    ops = {"list", "broker", "cash", "set", "delete", "reconcile", "bind", "ledger", "journal", "error"}
    assert ops <= set(schema["$defs"])
    stale = {"getRequest", "getResponse", "listRequest", "listResponse", "ordersRequest", "ordersResponse",
             "eventsRequest", "eventsResponse", "errorResponse", "snapshotPush", "ordersPush",
             "order", "orders", "events", "eventRecord"}
    assert not stale & set(schema["$defs"])
    ids = {d["properties"]["schema"]["const"] for d in schema["$defs"].values()
           if "schema" in d.get("properties", {}) and "channel" in d["properties"]}
    assert ids == {f"afbws.account.{op}.v2" for op in ops}
    assert "account.channel.v1" not in json.dumps(schema["$defs"])
    assert "equity_by_currency" not in json.dumps(schema)


def test_account_v2_list(registry):
    v = _v("list", registry)
    v.validate(_m("list", request_id="r"))
    v.validate(_m("list", request_id="r", bf_id="virtual", account_id="a", force=True))
    v.validate(_m("list", request_id="r", items=[_SNAP]))  # response
    v.validate(_m("list", request_id="r", items=[]))
    v.validate(_m("list", bf_id="virtual", items=[_SNAP]))  # push
    v.validate(_m("list", bf_id="virtual", items=[]))
    # no default account anywhere
    _invalid(v, _m("list", bf_id="virtual", default_account_id="a", items=[_SNAP]))
    _invalid(v, _m("list", request_id="r", default_account_id="a"))
    # push needs bf_id and items
    _invalid(v, _m("list", items=[_SNAP]))
    _invalid(v, _m("list", bf_id="virtual"))
    _invalid(v, _m("list"))
    # push must not carry request-only fields
    _invalid(v, _m("list", bf_id="b", items=[], force=True))
    _invalid(v, _m("list", bf_id="b", items=[], account_id="a"))
    # response is only request_id + items
    _invalid(v, _m("list", request_id="r", bf_id="b", items=[_SNAP]))
    _invalid(v, _m("list", request_id="r", force=True, items=[_SNAP]))


def test_account_v2_snapshot_strict(registry):
    v = _v("list", registry)
    _invalid(v, _m("list", request_id="r", items=[{**_SNAP, "status": "weird"}]))
    _invalid(v, _m("list", request_id="r", items=[{**_SNAP, "broker_account_id": "1"}]))
    _invalid(v, _m("list", request_id="r", items=[{**_SNAP, "equity_by_currency": {"RUB": "1"}}]))
    bad = dict(_SNAP)
    del bad["cash"]
    _invalid(v, _m("list", request_id="r", items=[bad]))
    for field in ("kind", "name", "external_id", "lifecycle"):  # new mandatory fields
        _invalid(v, _m("list", request_id="r", items=[{k: x for k, x in _SNAP.items() if k != field}]))
    _invalid(v, _m("list", request_id="r", items=[{**_SNAP, "kind": "other"}]))
    for lc in ("suspended", "closed"):
        v.validate(_m("list", request_id="r", items=[{**_SNAP, "lifecycle": lc}]))
    _invalid(v, _m("list", request_id="r", items=[{**_SNAP, "lifecycle": "archived"}]))
    v.validate(_m("list", request_id="r", items=[{**_SNAP, "bf_id": "finam", "kind": "broker", "name": None, "external_id": "1899011", "readonly": True}]))
    no_asof = {k: x for k, x in _SNAP.items() if k != "as_of"}
    v.validate(_m("list", request_id="r", items=[no_asof]))


def test_account_v2_orders_and_events_removed(registry):
    root = _root(registry)
    for op in ("orders", "events"):
        _invalid(root, _m(op, request_id="r", bf_id="bf"))


_FACT = {"fact_id": "1", "kind": "other", "ts": "2026-12-22T09:00:00Z", "amount": "-1", "currency": "RUB"}
_DIFF = {"cash": {"paper": "1", "broker": None}, "positions": []}


def test_account_v2_broker(registry):
    v = _v("broker", registry)
    body = {"account_id": "a", "snapshot": None, "diff": _DIFF, "unmatched": [_FACT], "gaps": [{"from": "a", "to": "b"}]}
    v.validate(_m("broker", request_id="r", account_id="a"))
    v.validate(_m("broker", request_id="r", **body))  # response
    v.validate(_m("broker", **body))  # push
    _invalid(v, _m("broker", account_id="a"))  # request needs request_id
    _invalid(v, _m("broker", request_id="r"))
    _invalid(v, _m("broker", request_id="r", account_id="a", gaps=[]))
    for missing in ("snapshot", "unmatched", "gaps"):
        _invalid(v, _m("broker", **{k: x for k, x in body.items() if k != missing}))
    _invalid(v, _m("broker", **{**body, "unmatched": [{**_FACT, "kind": "gap"}]}))
    for name in ("request", "response", "push"):
        v.validate(json.loads((_EXAMPLES / f"broker.{name}.json").read_text()))


def test_account_v2_cash_reserved(registry):
    v = _v("accountSnapshot", registry)
    v.validate({**_SNAP, "cash_reserved": "10.5"})
    _invalid(v, {**_SNAP, "cash_reserved": 10.5})


def test_account_v2_reconcile_from_broker(registry):
    v = _v("reconcile", registry)
    v.validate(_m("reconcile", request_id="r", account_id="a", source="broker"))
    v.validate(_m("reconcile", request_id="r", account_id="a", source="broker", instrument_keys=["MISX:TQOB:X"]))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", source="broker", cash="1"))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", source="broker", instrument_keys=[]))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", instrument_keys=["MISX:TQOB:X"], cash="1"))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", source="manual", cash="1"))
    v.validate(json.loads((_EXAMPLES / "reconcile.request.broker.json").read_text()))


def test_account_v2_error(registry):
    v = _v("error", registry)
    v.validate(_m("error", request_id="r", code="not_found", message="x"))
    v.validate(_m("error", request_id="r", code="bf_offline", message="x", details={"bf_id": "bf"}))
    _invalid(v, _m("error", code="not_found", message="x"))
    _invalid(v, _m("error", request_id="r", code="nope", message="x"))
    _invalid(v, _m("error", request_id="r", code="not_found", message="x", extra=1))


def test_account_v2_root_dispatch(registry):
    root = _root(registry)
    root.validate(_m("list", request_id="r"))
    root.validate(_m("broker", request_id="r", account_id="a"))
    # v1 ids, the dropped `get` and the old suffixed ids are rejected
    for schema in ("afbws.account.list.request.v1", "afbws.account.list.response.v1", "afbws.account.get.response.v1",
                   "afbws.account.snapshot.push.v1", "afbws.account.orders.push.v1", "afbws.account.error.response.v1",
                   "afbws.account.get.v2", "afbws.account.list.request.v2"):
        _invalid(root, {"channel": "account", "schema": schema, "request_id": "r", "bf_id": "bf"})
    _invalid(root, _m("list", request_id="r", unexpected=1))
    _invalid(root, {**_m("list", request_id="r"), "channel": "alarm"})


def test_account_v2_examples_validate(registry):
    root = _root(registry)
    files = sorted(_EXAMPLES.glob("*.json"))
    assert len(files) >= 10
    for path in files:
        root.validate(json.loads(path.read_text(encoding="utf-8")))
    virtual = json.loads((_EXAMPLES / "list.response.json").read_text())["items"][0]
    assert virtual["bf_id"] == "virtual" and {c["currency"] for c in virtual["cash"]} == {"RUB"}
    assert virtual["as_of"]


_KEY = "MISX:TQOB:SU26238RMFS4"
_BOND_SNAP = {**{k: x for k, x in _SNAP.items() if k != "readonly"}, "owner": {}, "bf_id": "bond", "account_id": "bond:p-1", "kind": "bond", "name": "Облигации", "cash": [{"currency": "RUB", "value": "100"}],
              "positions": [{"quantity": 10, "average_price": "968", "instrument_key": _KEY, "accrued_int": "12.4"}]}
_OP = {"ts": "2026-11-07T09:30:00Z", "kind": "deposit", "amount": "5"}
_BUY_FX = {"ts": "2026-11-07T09:31:00Z", "kind": "buy", "amount": "-9000.00", "instrument_key": "MISX:TQOB:X", "quantity": 10, "price": "95.5", "accrued_int": "1.2", "fx_currency": "USD", "fx_rate": "90.5"}


def test_account_v2_bond_account_snapshot(registry):
    v = _v("list", registry)
    v.validate(_m("list", request_id="r", bf_id="bond", account_id="bond:p-1"))
    v.validate(_m("list", request_id="r", items=[_BOND_SNAP]))
    v.validate(_m("list", bf_id="bond", items=[_BOND_SNAP]))
    v.validate(_m("list", request_id="r", items=[{**_BOND_SNAP, "positions": [{"quantity": 1, "average_price": "1", "accrued_int": None}]}]))
    _invalid(v, _m("list", request_id="r", items=[{**_BOND_SNAP, "positions": [{"quantity": 1, "average_price": "1", "accrued_int": 1.5}]}]))


def test_account_v2_snapshot_branches_by_bf_id(registry):
    v = _v("accountSnapshot", registry)
    v.validate(_BOND_SNAP)
    v.validate({**_BOND_SNAP, "owner": {"name": "Иван Петров", "tier": "manager"}})
    v.validate({**_BOND_SNAP, "owner": {"name": None, "tier": None}})
    _invalid(v, {**_BOND_SNAP, "readonly": False})  # bond: owner, not readonly
    _invalid(v, {**_BOND_SNAP, "readonly": True})
    _invalid(v, {k: x for k, x in _BOND_SNAP.items() if k != "owner"})
    _invalid(v, {**_BOND_SNAP, "owner": {"name": "A", "extra": 1}})
    _invalid(v, {**_BOND_SNAP, "owner": {"name": 1}})
    v.validate(_SNAP)  # broker / virtual: readonly
    v.validate({**_SNAP, "bf_id": "finam", "readonly": True})
    _invalid(v, {**_SNAP, "owner": {}})
    _invalid(v, {k: x for k, x in _SNAP.items() if k != "readonly"})
    pub = json.loads((_EXAMPLES / "list.response.bond_public.json").read_text())["items"][0]
    assert pub["owner"] == {"name": "Иван Петров", "tier": "manager"} and "readonly" not in pub
    own = json.loads((_EXAMPLES / "list.response.bond.json").read_text())["items"][0]
    assert own["owner"] == {} and "readonly" not in own


def test_account_v2_cash(registry):
    v = _v("cash", registry)
    req = _m("cash", request_id="r", account_id="bond:p-1", kind="deposit", currency="RUB", amount="10.5")
    v.validate(req)
    v.validate({**req, "kind": "withdraw"})
    v.validate(_m("cash", request_id="r", item=_BOND_SNAP))
    _invalid(v, {**req, "kind": "open"})
    _invalid(v, {k: x for k, x in req.items() if k != "amount"})
    _invalid(v, {k: x for k, x in req.items() if k != "request_id"})
    _invalid(v, {**req, "item": _BOND_SNAP})  # request fields in a response
    _invalid(v, {**req, "amount": 10})  # money is a string


def test_account_v2_set(registry):
    v = _v("set", registry)
    v.validate(_m("set", request_id="r", name="Основной", amount="1000000"))  # open
    v.validate(_m("set", request_id="r", name="A", amount="0.01"))
    v.validate(_m("set", request_id="r", name="x" * 64, amount="1"))
    v.validate(_m("set", request_id="r", account_id="account-6f2a-41c8-9b0e", name="Новое"))  # rename
    v.validate(_m("set", request_id="r", item=_SNAP))  # response
    v.validate(_m("set", request_id="r", account_id="account-6f2a-41c8-9b0e", lifecycle="active"))  # reopen
    v.validate(_m("set", request_id="r", account_id="account-6f2a-41c8-9b0e", name="Новое", lifecycle="active"))
    _invalid(v, _m("set", request_id="r", account_id="account-6f2a-41c8-9b0e", lifecycle="closed"))  # only active
    _invalid(v, _m("set", request_id="r", name="A", amount="1", lifecycle="active"))  # not when opening
    _invalid(v, _m("set", request_id="r", account_id="account-6f2a-41c8-9b0e", amount="1", lifecycle="active"))
    _invalid(v, _m("set", request_id="r", item=_SNAP, lifecycle="active"))  # request field in a response
    _invalid(v, _m("set", request_id="r", name="A"))  # opening needs amount
    _invalid(v, _m("set", request_id="r", account_id="a", name="A", amount="1"))  # rename forbids amount
    _invalid(v, _m("set", request_id="r", account_id="a"))  # name is required
    _invalid(v, _m("set", request_id="r", name=""))
    _invalid(v, _m("set", request_id="r", name="x" * 65, amount="1"))
    for bad in ("0", "0.00", "-5", "1e5", "abc", "", 100):
        _invalid(v, _m("set", request_id="r", name="A", amount=bad))
    _invalid(v, _m("set", name="A", amount="1"))  # request_id is mandatory
    _invalid(v, _m("set", request_id="r", item=_SNAP, name="A"))  # request field in a response
    _invalid(v, _m("set", request_id="r", name="A", amount="1", targets=[]))  # bond semantics are gone
    for name in ("request", "request.rename", "request.reopen", "request.unblock", "response"):
        v.validate(json.loads((_EXAMPLES / f"set.{name}.json").read_text()))


def test_account_v2_delete(registry):
    v = _v("delete", registry)
    v.validate(_m("delete", request_id="r", account_id="account-6f2a-41c8-9b0e"))
    _invalid(v, _m("delete", request_id="r"))
    _invalid(v, _m("delete", account_id="a"))
    _invalid(v, _m("delete", request_id="r", account_id="a", force=True))
    for name in ("request", "response"):
        v.validate(json.loads((_EXAMPLES / f"delete.{name}.json").read_text()))


def test_account_v2_reconcile(registry):
    v = _v("reconcile", registry)
    pos = {"instrument_key": _KEY, "quantity": 90, "avg_price": "965.50"}
    v.validate(_m("reconcile", request_id="r", account_id="bond:p-1", positions=[pos]))
    v.validate(_m("reconcile", request_id="r", account_id="bond:p-1", cash="100.00"))
    v.validate(_m("reconcile", request_id="r", account_id="bond:p-1", positions=[{"instrument_key": _KEY, "quantity": 0}], cash="0"))
    v.validate(_m("reconcile", request_id="r", account_id="a", positions=[{**pos, "accrued_int": None}]))
    v.validate(_m("reconcile", request_id="r", item=_BOND_SNAP, rejected=[]))
    for reason in ("no_fx", "not_in_set", "not_supported", "invalid_value", "forbidden"):
        v.validate(_m("reconcile", request_id="r", item=_BOND_SNAP, rejected=[{"instrument_key": _KEY, "reason": reason}]))
    _invalid(v, _m("reconcile", request_id="r", item=_BOND_SNAP, rejected=[{"instrument_key": _KEY, "reason": "no_last_price"}]))
    _invalid(v, _m("reconcile", request_id="r", item=_BOND_SNAP))  # response needs rejected
    _invalid(v, _m("reconcile", request_id="r", account_id="a"))  # neither positions nor cash
    _invalid(v, _m("reconcile", request_id="r", account_id="a", positions=[]))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", positions=[{"instrument_key": _KEY, "quantity": -1}]))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", positions=[{**pos, "avg_price": 965.5}]))  # money is a string
    _invalid(v, _m("reconcile", request_id="r", account_id="a", cash=100))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", positions=[{**pos, "x": 1}]))
    _invalid(v, _m("reconcile", request_id="r", account_id="a", positions=[pos] * 201))
    _invalid(v, _m("reconcile", request_id="r", positions=[pos]))
    _invalid(v, _m("reconcile", request_id="r", item=_BOND_SNAP, rejected=[], cash="1"))  # request field in a response
    for name in ("request", "response"):
        v.validate(json.loads((_EXAMPLES / f"reconcile.{name}.json").read_text()))


def test_account_v2_ledger(registry):
    v = _v("ledger", registry)
    v.validate(_m("ledger", request_id="r", account_id="a"))
    v.validate(_m("ledger", request_id="r", account_id="a", before="o9", limit=200))
    v.validate(_m("ledger", request_id="r", account_id="a", items=[_OP], next=None))
    v.validate(_m("ledger", request_id="r", account_id="a", items=[_OP, _BUY_FX], next="42"))
    _invalid(v, _m("ledger", request_id="r", account_id="a", limit=201))
    _invalid(v, _m("ledger", request_id="r", account_id="a", limit=0))
    _invalid(v, _m("ledger", request_id="r", account_id="a", items=[_OP]))  # response needs next
    _invalid(v, _m("ledger", request_id="r", account_id="a", items=[_OP], next=None, limit=5))
    _invalid(v, _m("ledger", request_id="r", account_id="a", items=[{k: x for k, x in _OP.items() if k != "kind"}], next=None))
    _invalid(v, _m("ledger", request_id="r", account_id="a", items=[{**_OP, "kind": "income"}], next=None))  # kind is a closed enum
    for kind in ("deposit", "withdraw", "buy", "sell", "coupon", "amortization", "redemption", "reconcile"):
        v.validate(_m("ledger", request_id="r", account_id="a", items=[{**_OP, "kind": kind}], next=None))
    for legacy in ("op_id", "parent_op_id", "subkind", "reason", "currency", "price_pct", "amount_per_unit", "counter_currency", "counter_amount", "fx_spread_pct", "realized"):
        _invalid(v, _m("ledger", request_id="r", account_id="a", items=[{**_OP, legacy: "x"}], next=None))
    _invalid(v, _m("ledger", request_id="r", account_id="a", items=[{**_OP, "amount": 5}], next=None))
    _invalid(v, _m("ledger", account_id="a"))


_JOP = {"type": "op", "ts": "2026-11-07T09:30:00.000Z", "account_id": "a", "bf_id": "virtual", "op": _OP}
_JDEAL = {"type": "deal", "ts": "2026-11-07T09:30:00.000Z", "account_id": "a", "bf_id": "virtual",
          "event": {"deal_id": "d1", "bf_id": "virtual", "category": "deal", "event": "deleted",
                    "logged_at": "2026-11-07T12:30:00+03:00", "data": {}}}


def test_account_v2_journal(registry):
    v = _v("journal", registry)
    v.validate(_m("journal", request_id="r", **{"from": "2026-11-01", "to": "2026-11-07"}))
    v.validate(_m("journal", request_id="r", items=[_JOP, _JDEAL], **{"from": "2026-11-01", "to": "2026-11-07"}))
    v.validate(_m("journal", items=[_JOP]))  # push: op rows only
    sell = {**_JOP, "op": {"ts": "2026-11-07T09:30:00Z", "kind": "sell", "amount": "100", "instrument_key": "MISX:TQOB:X",
                           "quantity": 1, "price": "100", "source": "expiration"}}
    v.validate(_m("journal", items=[sell]))  # execution without a deal
    _invalid(v, _m("journal", items=[_JDEAL]))  # deal events are not pushed here
    _invalid(v, _m("journal", items=[_JOP], **{"from": "2026-11-01", "to": "2026-11-07"}))
    _invalid(v, _m("journal", request_id="r", **{"from": "2026-11-01"}))
    _invalid(v, _m("journal", request_id="r", **{"from": "01.11.2026", "to": "2026-11-07"}))
    _invalid(v, _m("journal", items=[{**_JOP, "type": "other"}]))
    _invalid(v, _m("journal", request_id="r", items=[{**_JOP, "op": None}], **{"from": "2026-11-01", "to": "2026-11-07"}))
    _invalid(v, _m("journal", request_id="r", items=[{k: x for k, x in _JDEAL.items() if k != "event"}],
                   **{"from": "2026-11-01", "to": "2026-11-07"}))
    for name in ("request", "response", "push"):
        v.validate(json.loads((_EXAMPLES / f"journal.{name}.json").read_text()))


def test_account_v2_settings_removed(registry):
    schema = json.loads((_ROOT / "spec" / "schemas" / "afbws" / "account.channel.v2.json").read_text())
    assert "settings" not in schema["$defs"]
    _invalid(_root(registry), _m("settings", request_id="r"))


def test_account_v2_error_codes(registry):
    v = _v("error", registry)
    for code in ("insufficient_cash", "limit_exceeded", "conflict", "forbidden", "not_supported", "not_found", "validation_error"):
        v.validate(_m("error", request_id="r", code=code, message="x"))
    _invalid(v, _m("error", request_id="r", code="insufficient", message="x"))


def test_account_v2_root_dispatch_new_ops(registry):
    root = _root(registry)
    root.validate(_m("cash", request_id="r", account_id="a", kind="deposit", currency="RUB", amount="1"))
    root.validate(_m("ledger", request_id="r", account_id="a"))
    root.validate(_m("set", request_id="r", name="A", amount="1"))
    root.validate(_m("delete", request_id="r", account_id="a"))
    root.validate(_m("reconcile", request_id="r", item=_BOND_SNAP, rejected=[]))


def test_account_v2_bind(registry):
    v = _v("bind", registry)
    link = {"bf_id": "bf-1111-2222-3333", "external_id": "1234567"}
    v.validate(_m("bind", request_id="r", account_id="account-6f2a-41c8-9b0e", link=link))
    v.validate(_m("bind", request_id="r", account_id="account-6f2a-41c8-9b0e", link=None))  # unlink
    v.validate(_m("bind", request_id="r", item={**_BOND_SNAP, "link": link}))
    _invalid(v, _m("bind", request_id="r", account_id="a"))  # link is required (null = unlink)
    _invalid(v, _m("bind", request_id="r", link=link))  # account_id is required
    _invalid(v, _m("bind", account_id="a", link=link))  # request_id is required
    _invalid(v, _m("bind", request_id="r", account_id="a", link={"bf_id": "bf", "external_id": ""}))
    _invalid(v, _m("bind", request_id="r", account_id="a", link={"bf_id": "bf"}))
    _invalid(v, _m("bind", request_id="r", account_id="a", link={**link, "x": 1}))
    _invalid(v, _m("bind", request_id="r", item={**_BOND_SNAP, "link": link}, link=link))  # request field in a response
    snap = {k: x for k, x in _BOND_SNAP.items() if k != "link"}
    _invalid(v, _m("bind", request_id="r", item=snap))  # snapshot always carries link
    # push: no request_id, item + reason
    push = _m("bind", item={**_BOND_SNAP, "link": link}, reason="lost")
    v.validate(push)
    _invalid(v, _m("bind", item={**_BOND_SNAP, "link": link}))  # push without reason
    _invalid(v, {**push, "account_id": "a"})
    _invalid(v, {**push, "link": link})
    _invalid(v, {**push, "reason": "gone"})  # unknown reason
    _invalid(v, _m("bind", reason="lost"))  # push without item
    _invalid(v, {**push, "request_id": "r"})  # response with reason
    _invalid(v, _m("bind", request_id="r", account_id="a", link=link, reason="lost"))  # request with reason

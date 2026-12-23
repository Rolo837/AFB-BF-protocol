"""payloads/broker.accounts.json, broker.orders.json,
broker.get_accounts.json, broker.resolve_instrument.json
— see the account-channel migration plan, P0.1/P0.6. Fixtures below mirror
belphegor/reporting/broker_snapshots.py::account_snapshot_payload()/
stored_orders_payload() exactly."""
from __future__ import annotations

import pytest

ACCOUNTS_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/payloads/broker.accounts.json"
ORDERS_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/payloads/broker.orders.json"
GET_ACCOUNTS_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/payloads/broker.get_accounts.json"
RESOLVE_INSTRUMENT_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/payloads/broker.resolve_instrument.json"


def _validator(schema_id, registry):
    from jsonschema import Draft202012Validator

    return Draft202012Validator({"$ref": schema_id}, registry=registry)


# --- broker.accounts ------------------------------

def test_accounts_shape_valid(registry):
    msg = {
        "default_account_id": "1899011",
        "as_of": "2026-08-01T06:33:00Z",
        "accounts": [
            {
                "account_id": "1899011", "tradable": True, "readonly": False, "status": "ok",
                "equity": "152340.11", "cash": [{"currency": "RUB", "value": "12000"}],
                "positions": [{"quantity": 10, "average_price": "280.5", "broker_ref": {"broker": "finam", "symbol": "SBER@MISX"}}],
            },
            {
                "account_id": "1899012", "tradable": False, "readonly": True, "status": "stale",
                "equity": None, "cash": [], "positions": [],
            },
        ],
    }
    _validator(ACCOUNTS_ID, registry).validate(msg)  # does not raise


def test_accounts_rejects_broker_account_id():
    """No account_id/broker_account_id duplication: account_id is the only id."""
    import json
    from pathlib import Path

    doc = json.loads(
        (Path(__file__).resolve().parents[2] / "spec" / "schemas" / "payloads" / "broker.accounts.json").read_text()
    )
    account_def = doc["$defs"]["account"]
    assert account_def["additionalProperties"] is False
    assert "broker_account_id" not in account_def["properties"]


def test_accounts_account_rejects_extra_field(registry):
    from jsonschema import ValidationError

    msg = {
        "default_account_id": "1899011",
        "as_of": "2026-08-01T06:33:00Z",
        "accounts": [
            {
                "account_id": "1899011", "tradable": True, "readonly": False, "status": "ok",
                "equity": None, "cash": [], "positions": [],
                "broker_account_id": "1899011",
            }
        ],
    }
    with pytest.raises(ValidationError):
        _validator(ACCOUNTS_ID, registry).validate(msg)


def test_accounts_requires_default_account_id_and_as_of(registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(ACCOUNTS_ID, registry).validate({"accounts": []})


def test_accounts_status_enum(registry):
    from jsonschema import ValidationError

    base = {"default_account_id": "1899011", "as_of": "2026-08-01T06:33:00Z", "accounts": [
        {"account_id": "1899011", "tradable": True, "readonly": False, "status": "not_a_real_status",
         "equity": None, "cash": [], "positions": []}
    ]}
    with pytest.raises(ValidationError):
        _validator(ACCOUNTS_ID, registry).validate(base)


# --- broker.orders -----------------------------------------------------

def test_orders_shape_valid(registry):
    msg = {
        "account_id": "bf-account",
        "orders": [
            {
                "deal_id": "deal-1", "order_id": "ord-1", "side": "buy", "role": "entry",
                "status": "filled", "quantity": 10, "filled_quantity": 10, "leg_index": 0,
                "limit_price": "280.5", "average_price": "280.5", "updated_at": "2026-01-01T00:00:00Z",
                "error_code": None, "error_message": None,
            }
        ],
    }
    _validator(ORDERS_ID, registry).validate(msg)  # does not raise


def test_orders_requires_account_id_and_orders(registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(ORDERS_ID, registry).validate({})


# --- broker.get_accounts ------------------------------------------------

def test_get_accounts_empty_payload_valid(registry):
    _validator(GET_ACCOUNTS_ID, registry).validate({})  # does not raise


def test_get_accounts_with_account_ids_valid(registry):
    _validator(GET_ACCOUNTS_ID, registry).validate({"account_ids": ["1899011", "1899012"]})  # does not raise


# --- broker.accounts positions: broker_ref only, no instrument -----------

def _accounts_with_position(position):
    return {
        "default_account_id": "1899011", "as_of": "2026-08-01T06:33:00Z",
        "accounts": [{
            "account_id": "1899011", "tradable": True, "readonly": False, "status": "ok",
            "equity": None, "cash": [], "positions": [position],
        }],
    }


def test_position_requires_broker_ref(registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(ACCOUNTS_ID, registry).validate(
            _accounts_with_position({"quantity": 1, "average_price": "1"})
        )


def test_position_broker_ref_requires_broker_and_symbol(registry):
    from jsonschema import ValidationError

    for ref in ({"broker": "finam"}, {"symbol": "SBER@MISX"}, {"broker": "finam", "symbol": ""}):
        with pytest.raises(ValidationError):
            _validator(ACCOUNTS_ID, registry).validate(
                _accounts_with_position({"quantity": 1, "average_price": "1", "broker_ref": ref})
            )


def test_position_rejects_instrument_block(registry):
    """BF has no catalog any more: positions carry broker_ref only; AFB restores the instrument."""
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(ACCOUNTS_ID, registry).validate(_accounts_with_position({
            "quantity": 1, "average_price": "1",
            "broker_ref": {"broker": "finam", "symbol": "SBER@MISX"},
            "instrument": {"exchange": "MISX", "board": "TQBR", "ticker": "SBER"},
        }))


# --- broker.accounts skipped_positions ------------------------------------

def _accounts_with_skipped(skipped):
    msg = _accounts_with_position({"quantity": 1, "average_price": "98.5", "broker_ref": {"broker": "alfa", "symbol": "RU000A101N52"}})
    msg["accounts"][0]["skipped_positions"] = skipped
    return msg


def test_accounts_skipped_positions_valid(registry):
    for skipped in ([], [{"symbol": "SU29014RMFS6", "reason": "fractional quantity"}]):
        _validator(ACCOUNTS_ID, registry).validate(_accounts_with_skipped(skipped))  # does not raise


def test_accounts_skipped_positions_invalid(registry):
    from jsonschema import ValidationError

    for item in ({"symbol": "X"}, {"reason": "r"}, {"symbol": "", "reason": "r"}, {"symbol": "X", "reason": ""},
                 {"symbol": "X", "reason": "r", "quantity": 1}, "X"):
        with pytest.raises(ValidationError):
            _validator(ACCOUNTS_ID, registry).validate(_accounts_with_skipped([item]))


# --- broker.resolve_instrument (deal.v2) --------------------------------

def test_resolve_instrument_accepts_v2_deal_with_broker_symbol_and_account_id(registry):
    deal = {
        "schema": "afb.deal.v2", "deal_id": "deal-1", "revision": 1,
        "target": {
            "bf_id": "bf-main", "broker": "finam",
            "instrument": {"exchange": "MISX", "board": "TQBR", "ticker": "SBER", "instrument_key": "MISX:TQBR:SBER",
                           "broker_symbol": "SBER@MISX"},
        },
        "direction": "long",
        "entry": [{"condition": {"node_type": "event", "op": "above", "left": {"source": "price"}, "right": {"const": "100"}}}],
        "sizing": {"mode": "lots", "value": "1"},
    }
    _validator(RESOLVE_INSTRUMENT_ID, registry).validate({"deal": deal, "account_id": "1899011"})  # does not raise


def test_resolve_instrument_rejects_v1_deal(registry):
    from jsonschema import ValidationError

    deal = {
        "schema": "afb.deal.v1", "deal_id": "deal-1", "revision": 1,
        "target": {"bf_id": "bf-main", "broker": "finam", "instrument": {"exchange": "MISX", "board": "TQBR", "ticker": "SBER"}},
        "direction": "long",
        "entry": {"condition": {"node_type": "event", "op": "above", "left": {"source": "price", "field": "last"}, "right": {"const": "100"}}},
        "sizing": {"mode": "lots", "value": "1"},
    }
    with pytest.raises(ValidationError):
        _validator(RESOLVE_INSTRUMENT_ID, registry).validate({"deal": deal})


def test_resolve_instrument_requires_deal(registry):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(RESOLVE_INSTRUMENT_ID, registry).validate({})


# --- broker.facts / broker.get_facts -------------------------------------

FACTS_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/payloads/broker.facts.json"
GET_FACTS_ID = "https://github.com/Rolo837/AFB-BF-protocol/spec/schemas/payloads/broker.get_facts.json"
_FACT = {"fact_id": "1", "kind": "coupon", "ts": "2026-12-22T09:00:00Z", "amount": "354.00", "currency": "RUB"}


def test_facts_shape(registry):
    from jsonschema import ValidationError

    msg = {"account_id": "1", "period": {"from": "a", "to": "b"}, "facts": [_FACT]}
    _validator(FACTS_ID, registry).validate(msg)
    for bad in ({**_FACT, "kind": "gap"}, {**_FACT, "amount": 354}, {**_FACT, "x": 1},
                {k: v for k, v in _FACT.items() if k != "currency"}):
        with pytest.raises(ValidationError):
            _validator(FACTS_ID, registry).validate({**msg, "facts": [bad]})


def test_get_facts_requires_account_id_and_from(registry):
    from jsonschema import ValidationError

    _validator(GET_FACTS_ID, registry).validate({"account_id": "1", "from": "2026-12-01T00:00:00Z"})
    with pytest.raises(ValidationError):
        _validator(GET_FACTS_ID, registry).validate({"account_id": "1"})

"""payloads/dataset.update.json and dataset.subscribe.json — dataset_id is the id of a real dataset series."""
from __future__ import annotations

import copy
import json

import pytest

from conftest import EXAMPLES, SPEC_SCHEMAS

_UPDATE = SPEC_SCHEMAS / "payloads" / "dataset.update.json"
_SUBSCRIBE = SPEC_SCHEMAS / "payloads" / "dataset.subscribe.json"


def _validator(path, registry):
    from jsonschema import Draft202012Validator

    return Draft202012Validator({"$ref": json.loads(path.read_text())["$id"]}, registry=registry)


def _record(dataset_id="dataset-6f7a-8b9c-adbe", current=54000.0):
    return {
        "dataset_id": dataset_id,
        "instrument": {"exchange": "MISX", "board": "TQBR", "ticker": "SBER", "instrument_key": "MISX:TQBR:SBER"},
        "as_of": "2026-07-25T10:35:00+03:00",
        "stale_after_sec": 900,
        "current": current,
    }


def test_dataset_update_record_valid(registry):
    _validator(_UPDATE, registry).validate({"datasets": [_record()]})
    _validator(_UPDATE, registry).validate({"datasets": [{**_record(), "previous": 48000}]})


@pytest.mark.parametrize("dataset_id", ["positions", "depth", "volume", "dataset-1", "Dataset-0a1b-2c3d-4e5f"])
def test_dataset_update_kind_or_bad_id_rejected(registry, dataset_id):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(_UPDATE, registry).validate({"datasets": [_record(dataset_id)]})


@pytest.mark.parametrize("current", [{"delta": 1.0}, "1.5", None])
def test_dataset_update_current_must_be_number(registry, current):
    from jsonschema import ValidationError

    with pytest.raises(ValidationError):
        _validator(_UPDATE, registry).validate({"datasets": [_record(current=current)]})


def test_dataset_update_example_payload(registry):
    payload = json.loads((EXAMPLES / "_payloads" / "dataset.update.json").read_text())
    _validator(_UPDATE, registry).validate(payload)
    assert all(isinstance(r["current"], (int, float)) for r in payload["datasets"])


@pytest.mark.parametrize("dataset_id", ["dataset-6f7a-8b9c-adbe", "dataset-3c4d-5e6f-7a8b"])
def test_dataset_subscribe_new_ids(registry, dataset_id):
    doc = {"subscriptions": [{"dataset_id": dataset_id, "instrument": {"exchange": "MISX", "board": "TQBR", "ticker": "SBER"}}]}
    _validator(_SUBSCRIBE, registry).validate(copy.deepcopy(doc))

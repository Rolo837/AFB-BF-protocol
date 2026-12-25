"""Guard: price units are described only in docs/PROTOCOL.md, never in field descriptions."""

import json
import re
from pathlib import Path

SCHEMAS = Path(__file__).resolve().parents[2] / "spec" / "schemas"

MARKERS = re.compile(
    r"%\s*(of\s+)?(the\s+)?(face|par\b|nominal)"
    r"|percent(age)?\s+of\s+(the\s+)?(face|par\b|nominal)"
    r"|face\s+value"
    r"|money\s+per\b"
    r"|per\s+unit\s+in\b"
    r"|same\s+units\s+as"
    r"|(BF|AFB)\s+(does\s+not|doesn't)\s+convert"
    r"|%\s*(от\s+)?номинал"
    r"|процент\w*\s+(от\s+)?номинал"
    r"|за\s+(одну\s+)?(штуку|бумагу|облигацию)"
    r"|в\s+пунктах",
    re.IGNORECASE,
)


def _descriptions(node, path):
    if isinstance(node, dict):
        for key, value in node.items():
            if key == "description" and isinstance(value, str):
                yield path, value
            else:
                yield from _descriptions(value, f"{path}/{key}")
    elif isinstance(node, list):
        for index, value in enumerate(node):
            yield from _descriptions(value, f"{path}/{index}")


def _load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def test_field_descriptions_have_no_price_units():
    nodes = [(path.name, _load(path)) for path in sorted((SCHEMAS / "payloads").glob("*.json"))]
    assert nodes
    account = _load(SCHEMAS / "afbws" / "account.channel.v2.json")
    nodes += [
        (f"account.channel.v2.json#/$defs/{name}", account["$defs"][name])
        for name in ("broker", "brokerSnapshot")
    ]
    found = [
        f"{name}{path}: {text}"
        for name, node in nodes
        for path, text in _descriptions(node, "")
        if MARKERS.search(text)
    ]
    assert not found, (
        "единицы цены — только в docs/PROTOCOL.md, раздел «Единицы цены»\n" + "\n".join(found)
    )

"""Capability-id constants (python/afb_bf_protocol/capabilities.py,
ts/src/capabilities.ts, ts/src/index.ts) must match what a fresh render of
spec/schemas/afbws/*.json's `x-afbws-support-id` produces."""
from __future__ import annotations

from pathlib import Path

from afb_bf_protocol import (
    ACCESS_CHANNEL_V1,
    ACCOUNT_CHANNEL_V2,
    ALARM_CHANNEL_V2,
    ALL_CAPABILITY_IDS,
    AUTH_V1,
    BONDS_CHANNEL_V1,
    PORTFOLIO_CHANNEL_V1,
    ORDER_CHANNEL_V1,
    CATALOG_CHANNEL_V1,
    CONFIG_CHANNEL_V1,
    DATASET_TREE_V1,
    DEAL_CHANNEL_V2,
    GP_CHANNEL_V2,
    INSTRUMENT_CHANNEL_V2,
    LINK_CHANNEL_V3,
    MARKET_CHANNEL_V1,
    MARKET_CHANNEL_V2,
    SCREENER_CHANNEL_V1,
    TRADEPLAN_CHANNEL_V2,
)
from afb_bf_protocol.capabilities import __file__ as capabilities_file
from afb_bf_protocol.tools.generate import (
    collect_afbws_capability_ids,
    render_capabilities,
    render_capabilities_ts,
    render_ts_index,
)


def _repo_root() -> Path:
    return Path(__file__).resolve().parents[2]


def test_capability_ids_match_schema_declarations():
    assert collect_afbws_capability_ids() == {
        ALARM_CHANNEL_V2: "ALARM_CHANNEL_V2",
        TRADEPLAN_CHANNEL_V2: "TRADEPLAN_CHANNEL_V2",
        LINK_CHANNEL_V3: "LINK_CHANNEL_V3",
        GP_CHANNEL_V2: "GP_CHANNEL_V2",
        DATASET_TREE_V1: "DATASET_TREE_V1",
        DEAL_CHANNEL_V2: "DEAL_CHANNEL_V2",
        INSTRUMENT_CHANNEL_V2: "INSTRUMENT_CHANNEL_V2",
        ACCOUNT_CHANNEL_V2: "ACCOUNT_CHANNEL_V2",
        MARKET_CHANNEL_V1: "MARKET_CHANNEL_V1",
        MARKET_CHANNEL_V2: "MARKET_CHANNEL_V2",
        CONFIG_CHANNEL_V1: "CONFIG_CHANNEL_V1",
        CATALOG_CHANNEL_V1: "CATALOG_CHANNEL_V1",
        SCREENER_CHANNEL_V1: "SCREENER_CHANNEL_V1",
        AUTH_V1: "AUTH_V1",
        ACCESS_CHANNEL_V1: "ACCESS_CHANNEL_V1",
        BONDS_CHANNEL_V1: "BONDS_CHANNEL_V1",
        PORTFOLIO_CHANNEL_V1: "PORTFOLIO_CHANNEL_V1",
        ORDER_CHANNEL_V1: "ORDER_CHANNEL_V1",
    }
    assert ALL_CAPABILITY_IDS == {
        ALARM_CHANNEL_V2,
        TRADEPLAN_CHANNEL_V2,
        LINK_CHANNEL_V3,
        GP_CHANNEL_V2,
        DATASET_TREE_V1,
        DEAL_CHANNEL_V2,
        INSTRUMENT_CHANNEL_V2,
        ACCOUNT_CHANNEL_V2,
        MARKET_CHANNEL_V1,
        MARKET_CHANNEL_V2,
        CATALOG_CHANNEL_V1,
        CONFIG_CHANNEL_V1,
        SCREENER_CHANNEL_V1,
        AUTH_V1,
        ACCESS_CHANNEL_V1,
        BONDS_CHANNEL_V1,
        PORTFOLIO_CHANNEL_V1,
        ORDER_CHANNEL_V1,
    }


def test_capabilities_py_is_up_to_date():
    rendered = render_capabilities(collect_afbws_capability_ids())
    on_disk = open(capabilities_file).read()
    assert rendered == on_disk, "run `afb-bf-protocol-generate` and commit capabilities.py"


def test_capabilities_ts_is_up_to_date():
    rendered = render_capabilities_ts(collect_afbws_capability_ids())
    on_disk = (_repo_root() / "ts" / "src" / "capabilities.ts").read_text()
    assert rendered == on_disk, "run `afb-bf-protocol-generate` and commit ts/src/capabilities.ts"


def test_ts_index_reexports_capabilities():
    rendered = render_ts_index()
    on_disk = (_repo_root() / "ts" / "src" / "index.ts").read_text()
    assert rendered == on_disk, "run `afb-bf-protocol-generate` and commit ts/src/index.ts"

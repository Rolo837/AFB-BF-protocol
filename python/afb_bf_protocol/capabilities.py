"""Capability IDs for schema-first afbws channels (x-afbws-support-id).

DO NOT EDIT BY HAND — regenerated from spec/schemas/afbws/*.json by
``tools/generate.py`` (scans each schema's top-level "x-afbws-support-id").
Edit the schema's x-afbws-support-id, then run ``afb-bf-protocol-generate``.

These ids are negotiated in the AFB WS handshake (auth.support /
auth_ok.support) between AFB backend and AFB frontend — they are NOT part
of the afb.execution.v1 AFB<->BF taxonomy (see taxonomy.py).
"""
from __future__ import annotations

__all__ = [
    "ACCESS_CHANNEL_V1",
    "ACCOUNT_CHANNEL_V2",
    "ALARM_CHANNEL_V2",
    "AUTH_V1",
    "BONDS_CHANNEL_V1",
    "CATALOG_CHANNEL_V1",
    "CONFIG_CHANNEL_V1",
    "DATASET_TREE_V1",
    "DEAL_CHANNEL_V2",
    "GP_CHANNEL_V2",
    "INSTRUMENT_CHANNEL_V2",
    "LINK_CHANNEL_V3",
    "MARKET_CHANNEL_V1",
    "MARKET_CHANNEL_V2",
    "ORDER_CHANNEL_V1",
    "PORTFOLIO_CHANNEL_V1",
    "SCREENER_CHANNEL_V1",
    "TRADEPLAN_CHANNEL_V2",
    "ALL_CAPABILITY_IDS",
]

ACCESS_CHANNEL_V1 = "afbws.access.channel.v1"
ACCOUNT_CHANNEL_V2 = "afbws.account.channel.v2"
ALARM_CHANNEL_V2 = "afbws.alarm.channel.v2"
AUTH_V1 = "afbws.auth.v1"
BONDS_CHANNEL_V1 = "afbws.bonds.channel.v1"
CATALOG_CHANNEL_V1 = "afbws.catalog.channel.v1"
CONFIG_CHANNEL_V1 = "afbws.config.channel.v1"
DATASET_TREE_V1 = "afbws.dataset.tree.v1"
DEAL_CHANNEL_V2 = "afbws.deal.channel.v2"
GP_CHANNEL_V2 = "afbws.gp.channel.v2"
INSTRUMENT_CHANNEL_V2 = "afbws.instrument.channel.v2"
LINK_CHANNEL_V3 = "afbws.link.channel.v3"
MARKET_CHANNEL_V1 = "afbws.market.channel.v1"
MARKET_CHANNEL_V2 = "afbws.market.channel.v2"
ORDER_CHANNEL_V1 = "afbws.order.channel.v1"
PORTFOLIO_CHANNEL_V1 = "afbws.portfolio.channel.v1"
SCREENER_CHANNEL_V1 = "afbws.screener.channel.v1"
TRADEPLAN_CHANNEL_V2 = "afbws.tradeplan.channel.v2"

ALL_CAPABILITY_IDS: frozenset[str] = frozenset({
    ACCESS_CHANNEL_V1,
    ACCOUNT_CHANNEL_V2,
    ALARM_CHANNEL_V2,
    AUTH_V1,
    BONDS_CHANNEL_V1,
    CATALOG_CHANNEL_V1,
    CONFIG_CHANNEL_V1,
    DATASET_TREE_V1,
    DEAL_CHANNEL_V2,
    GP_CHANNEL_V2,
    INSTRUMENT_CHANNEL_V2,
    LINK_CHANNEL_V3,
    MARKET_CHANNEL_V1,
    MARKET_CHANNEL_V2,
    ORDER_CHANNEL_V1,
    PORTFOLIO_CHANNEL_V1,
    SCREENER_CHANNEL_V1,
    TRADEPLAN_CHANNEL_V2,
})

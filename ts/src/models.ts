/**
 * DO NOT EDIT BY HAND — generated from spec/schemas/ (all *.json files) by
 * ts/tools/generate-models.mjs (invoked via `afb-bf-protocol-generate`).
 * source-hash: abefa4b13a8a1f04bb39024c55872dfdaeb96f26c6da72ef01145102c4e6b64d
 */

/**
 * Согласуется через auth.support (capability id afbws.access.channel.v1). Модель доступа freemium: tier (кто) × capabilities (что доступно сейчас — результат политики; фронт определяет функционал только по capabilities и limits; `mode` — deprecated), см. common.v1.json#/$defs/access. Сообщения повторяют таблицы базы доступа бэкенда (`tiers`, `tier_members`, `user_capabilities`, `users`, `subscriptions`); модель не знает конкретного провайдера авторизации — внешние группы адресуются парой (`provider`, `group_id`), пользователи заводятся через адаптер провайдера. Конвенция как у afbws.link/afbws.screener: ОДИН schema id на операцию (`afbws.access.<op>.v1`, без суффиксов .request/.response); одна схема — запрос и ответ (эхо `request_id`); ответные поля в запросе запрещены; `request_id` обязателен в каждом запросе. Персонал — два tier, зарезервированных кодом: `admin` и `manager` (staff = admin + manager). Операции персонала (staff, admin и manager): `users.list`, `users.set` (имя, добавленные capabilities, льготный период — пакетом; поле `tier` — только admin), `users.block` (блокировка и разблокировка пакетом: manager — только не-персонал, admin — не-персонал и manager), `policy.get`/`policy.set`, `stats`. Только admin (admin-only): `users.add` (создать пользователей), `users.delete` (удалить заблокированных пользователей со всеми их данными), `users.transfer` (передать публичные сущности пользователя другому), `tiers.get`/`tiers.set`, `groups.get`/`groups.set` (группы провайдера в составе tier). Любой пользователь: `trial.start`. Чужая операция → error `forbidden`. Даты — YYYY-MM-DD в поясе сервера, действуют до конца указанного дня. Сервер шлёт сам: `afbws.access.denied.v1` — отказ гейта на запрос ЛЮБОГО канала (на канале отказанного запроса, с его `request_id`). Смена собственного доступа соединения приходит пушем afbws.auth.v1. Отказ запроса канала целиком: `afbws.access.error.v1`. См. AFB/docs/ws/access.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessChannelV1Message".
 */
export type AccessChannelV1Message =
  | AccessV1UsersList
  | AccessV1UsersAdd
  | AccessV1UsersSet
  | AccessV1UsersDelete
  | AfbwsAccessChannelV1_UsersBlock
  | AfbwsAccessChannelV1_UsersTransfer
  | AccessV1TrialStart
  | AccessV1PolicyGet
  | AccessV1PolicySet
  | AccessV1TiersGet
  | AccessV1TiersSet
  | AccessV1GroupsGet
  | AccessV1GroupsSet
  | AccessV1Stats
  | AccessV1Denied
  | AccessV1Error;
/**
 * Client-generated correlation id (e.g. uuid4), echoed verbatim in the matching response.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCommonV1_RequestId".
 */
export type AfbwsCommonV1_RequestId = string;
/**
 * Authorization provider (adapter) id: who authenticates the user and supplies its groups, e.g. `getcourse`, `local`. An open set defined by the backend's adapters, not an enum.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Provider".
 */
export type AccessV1Provider = string;
/**
 * Назначаемая capability (набор задаёт код бэкенда): `trade` — брокерские счета коннекторов BF и сделки на них; `virtual` — открывать виртуальные счета и проводить на них сделки (без неё торговый план сохраняется, но сделка не порождается). Объекты рисования и информирования (примитивы, алармы, индикаторы, избранное) — не capability: доступны всем, ограничиваются только `limits`; `screener` — выгрузки скринера и скоуп `futures` в market subscribe; `dataset` — наборы данных в market series, `oi`/`oi_daily` в market snapshot, screener participants; `bonds` — облигации: портфели, журнал сделок, доходности, сигналы (канал afbws.bonds.channel.v1). `local` сюда не входит — бэкенд сам отдаёт её локальным пользователям в access.capabilities.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Capability".
 */
export type AccessV1Capability = 'trade' | 'virtual' | 'screener' | 'dataset' | 'bonds';
/**
 * Дата YYYY-MM-DD в поясе сервера; действует до конца указанного дня (до 00:00 следующего дня пояса сервера).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessDate".
 */
export type AccessDate = string;
/**
 * Tier name (axis 1 of the access model): who the user is. An open set defined by DATA (rows of the backend's `tiers` table: e.g. `admin`, `manager`, `user`, `guest`, a new subscription tier `lite`), NOT an enum: a new tier needs no protocol change. Only the staff tiers `admin` and `manager` are reserved by code (staff functions gated on the tier independently of `mode`; `admin` additionally manages tiers, their members and groups). Состав tier — таблица `tier_members` базы доступа: tier пользователя = личный → иначе по группам провайдера (старший по rank) → иначе tier по умолчанию (минимальный rank).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessTier".
 */
export type AccessTier = string;
/**
 * Элемент запроса users.set: хотя бы одно из `name`, `tier`, `capabilities`, `grace_until`, `reset_password`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersSetItem".
 */
export type AccessV1UsersSetItem = AccessV1UsersSetItem1 & {
  user_id: string;
  /**
   * Имя, заданное персоналом; null — снять (показывается имя от провайдера). У `local` пишется и в реестр локальных пользователей.
   */
  name?: string | null;
  /**
   * Tier name (axis 1 of the access model): who the user is. An open set defined by DATA (rows of the backend's `tiers` table: e.g. `admin`, `manager`, `user`, `guest`, a new subscription tier `lite`), NOT an enum: a new tier needs no protocol change. Only the staff tiers `admin` and `manager` are reserved by code (staff functions gated on the tier independently of `mode`; `admin` additionally manages tiers, their members and groups). Состав tier — таблица `tier_members` базы доступа: tier пользователя = личный → иначе по группам провайдера (старший по rank) → иначе tier по умолчанию (минимальный rank).
   */
  tier?: string;
  /**
   * Capabilities, добавленные пользователю, замена целиком; [] — снять все добавленные (capabilities tier не затрагиваются).
   */
  capabilities?: AccessV1Capability[];
  /**
   * Последний день льготного периода; null — снять.
   */
  grace_until?: null | AccessDate;
  /**
   * Сбросить пароль локального пользователя (staff): пароль становится пустым, при следующем входе клиент обязан потребовать задать новый (`password_required` в `afbws.auth.v1`). Только `provider=local`, иначе `validation_error`. Необратимо: отменить сброс нельзя, можно только задать пароль.
   */
  reset_password?: true;
};
export type AccessV1UsersSetItem1 = {
  [k: string]: unknown;
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.account.channel.v2). Same convention as afbws.alarm.v2/afbws.market: ONE schema id per message (`afbws.account.<op>.v2`, no .request/.response/.push suffixes); the same schema is the request, its response (echoes `request_id`) and, for `list`/`bind`/`broker`, the server push (a message WITHOUT `request_id`). `bind` has a push (`reason: lost` — the linked broker account number is gone from the connector's list); `journal` has a push of account events not tied to a deal; `error` is the single typed error. Operations: list, broker, cash, set, delete, reconcile, bind, ledger, journal, error. `list` takes `bf_id` + `account_id`. ACCOUNT ID. `account_id` is the id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for a `virtual` and a broker account; for a `bond` account (virtual account of a bond portfolio; created together with the portfolio and CLOSED by the system when the portfolio is deleted: `lifecycle: closed`, it stays in `list`, read-only) it is `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced). The backend does not create accounts for broker numbers: the user opens an account (`set`) and links it to a broker account (`bind`). Rows of kind `broker` registered automatically by older backends stay in `list` (their number at the broker is `external_id` of the snapshot); they can only be unlinked. `bf_id` is the account type for AFB-side accounts: `virtual` (trading simulation) and `bond` (portfolio account). The lifecycle of an account is `set` (open / rename / reopen / unblock) and `delete` (a `virtual` account: physical removal without history, otherwise closing; a `closed` or `blocked` account of any kind: physical removal with the whole history); the lifecycle of a `bond` account is bound to its portfolio (afbws.bonds.channel.v1), so there is no `open` for it and a closed one is never reopened; target quantities of a `bond` account are set by afbws.bonds.positions.set.v1. Operations `cash` and `ledger` serve accounts of type `virtual` and `bond`; `reconcile` serves `bond` only (for a `virtual` account the backend answers `not_supported`); each has no server push, so `request_id` is always required. The money of a `bond` account is held ONLY in its base currency: cash[] has at most one element. Every account snapshot carries `lifecycle` (`active | suspended | closed | blocked`): `suspended`, `closed` and `blocked` accounts stay in `list`; `blocked` — the owner was blocked by staff, the account is read-only like a closed one and is unblocked by the owner with `set` + `lifecycle: active`; `closed` is read-only (`cash` / `reconcile` of a closed `virtual` or `bond` account: `conflict`; `ledger` stays available), a closed `virtual` account of the user may be reopened by `set` with `lifecycle: active`. `items` are explicit allow-list projections built by backend/trade/public_views.py (never a verbatim proxy of a BF broker.* payload); $defs accountSnapshot is this file's own strict shape, reusing only the field-level $defs of payloads/broker.accounts.json. A multi-currency broker account is expressed through cash[] (one entry per currency); the virtual account fills `as_of`. `account` means a single account (one bf_id may have more than one), not the connector itself. `bind` links an AFB account (a `virtual` or `bond` one, opened by the user) to a broker account or unlinks it (`afbws.account.bind.v2`): the link is stored ONLY on the account and is reported by the snapshot field `link`. `broker` compares a linked AFB account with the last broker snapshot (`afbws.account.broker.v2`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountChannelV2Message".
 */
export type AccountChannelV2Message =
  | AccountV2List
  | AccountV2Broker
  | AfbwsAccountChannelV2_Cash
  | AfbwsAccountChannelV2_Set
  | AfbwsAccountChannelV2_Delete
  | AfbwsAccountChannelV2_Reconcile
  | AfbwsAccountChannelV2_Bind
  | AfbwsAccountChannelV2_Ledger
  | AfbwsAccountChannelV2_Journal
  | AccountV2Error;
/**
 * Request (`request_id`, no `items`): optional `bf_id` (only that connector's accounts; omitted = every account of every accessible connector), optional `account_id` (a single account; use together with `bf_id`), optional `force` (bypass the cached BfRuntimeState.accounts snapshot and re-fetch from BF). Response (same `request_id`, with `items`): only `request_id` + `items[]` (accountSnapshot, possibly empty; each carries `lifecycle`, closed and suspended accounts included). Push (no `request_id`, server-initiated): the full account list of ONE `bf_id` — `bf_id`, `items[]` (BF's broker.accounts is a full snapshot, never a delta; the virtual accounts are pushed the same way). Only the trading account of a connector is listed. For `bf_id: "bond"` (accounts of bond portfolios, `account_id` = `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced)): a request without `account_id` returns only the caller's own accounts, closed ones included (`lifecycle: closed`); with `account_id` the caller's own (any lifecycle) or a readable public one, only an active one (the account of a public portfolio belongs to the owner of the portfolio; any staff member may write to it, others only read it; the rights follow the portfolio, not the account). A `bond` snapshot carries `owner` instead of `readonly`: `{}` for the caller's own account, `{name, tier}` of the owner (null when unknown) for somebody else's public one; broker and virtual snapshots carry `readonly` and no `owner`. The snapshot is filled from the account log: `cash[]` per currency, `equity` in the base currency (cash + market value), `tradable: true`, `status: ok`, positions carry `instrument_key` and `accrued_int`. The push for `bond` is event-driven (after `cash`, a quantity edit, an income credit, a composition change), like the virtual account. A request carrying `items` or a response/push carrying request-only fields is invalid.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2List".
 */
export type AccountV2List = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.list.v2';
  request_id?: AfbwsCommonV1_RequestId;
  bf_id?: AccountV2BfId;
  account_id?: AccountV2AccountId;
  /**
   * Request only: bypass the cached accounts snapshot and re-fetch from BF.
   */
  force?: boolean;
  items?: AccountV2Snapshot[];
};
/**
 * Connector id (broker `bf_id`) or the type of an AFB-side account: `virtual`, `bond`. Open string: new account types need no schema change.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2BfId".
 */
export type AccountV2BfId = string;
/**
 * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2AccountId".
 */
export type AccountV2AccountId = string;
/**
 * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCommonV1_InstrumentKey".
 */
export type AfbwsCommonV1_InstrumentKey = string;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerFacts_Fact".
 */
export type PayloadsBrokerFacts_Fact = {
  [k: string]: unknown;
} & {
  /**
   * Id of the operation at the broker.
   */
  fact_id: string;
  /**
   * `deposit`: money paid into the account; `withdraw`: money taken out of the account; `other`: any other money movement (transfer etc.).
   */
  kind: 'trade' | 'coupon' | 'amortization' | 'redemption' | 'tax' | 'commission' | 'deposit' | 'withdraw' | 'other';
  /**
   * ISO 8601 time of the operation at the broker.
   */
  ts: string;
  broker_ref?: PayloadsBrokerAccounts_BrokerRef1;
  /**
   * trade.
   */
  side?: 'buy' | 'sell';
  /**
   * Number of units: trade — traded units; redemption — written-off securities, if the broker gives it.
   */
  quantity?: number;
  /**
   * trade: price, decimal string.
   */
  price?: string;
  /**
   * Money with the broker's sign, decimal string: positive — credit, negative — debit. Required for every kind except `trade`; a trade carries it only when the broker gives the trade money (e.g. Alfa `Value`), absent otherwise (Finam `Trades` has no money).
   */
  amount?: string;
  currency: string;
  /**
   * trade: order number at the broker.
   */
  broker_order_id?: string;
  /**
   * Name of the operation at the broker, to show a fact AFB could not match.
   */
  description?: string;
};
/**
 * Request: `account_id`, `kind` (deposit | withdraw), `currency`, `amount` (positive decimal string). Account money is held only in the account base currency: `currency` must equal it, otherwise the error is `validation_error`. The backend writes a `deposit` / `withdraw` operation (amount in the base currency); the starting capital is the first deposit. Response (same `request_id`, with `item`): the updated account snapshot. Errors (`afbws.account.error.v2`): `insufficient_cash` (withdraw above the balance), `validation_error` (`currency` differs from the account base currency), `forbidden` (the portfolio is personal and the caller is not its owner, or it is public and the caller is not staff), `not_found`, `not_supported` (a broker account), `conflict` (a closed account). Serves `virtual` and `bond` accounts. No server push (the owner receives `afbws.account.list.v2`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Cash".
 */
export type AfbwsAccountChannelV2_Cash = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.cash.v2';
  request_id: AfbwsCommonV1_RequestId;
  account_id?: AccountV2AccountId;
  kind?: 'deposit' | 'withdraw';
  /**
   * Request only: must equal the account base currency.
   */
  currency?: string;
  /**
   * Positive decimal string.
   */
  amount?: string;
  item?: AccountV2Snapshot1;
};
/**
 * Lifecycle of a `virtual` account. Request: `name` (1..64 characters, unique among the owner's NOT closed virtual accounts, case-insensitive) and, optionally, `account_id`. WITHOUT `account_id` the request opens a new virtual account: `amount` is required (starting capital in rubles, a positive decimal string, no upper bound); `lifecycle` is forbidden. WITH `account_id` it renames that account: `amount` is forbidden. WITH `account_id` and `lifecycle: active` it REOPENS the caller's own closed account (`closed -> active`); `amount` is forbidden, `name` is then optional (omitted = keep the name; the name must stay unique among the owner's not closed accounts, otherwise `validation_error`). The limit of virtual accounts counts only not closed accounts (reopening over the limit is `limit_exceeded`). Renaming a closed account is not allowed (`conflict`: reopen it first); reopening an account that is not closed is `conflict`. An account closed by the system (a portfolio account) is not reopened by the user: `forbidden`. Opening writes the initial `deposit` of `amount` into the account log (a row of the `ledger`, `source: manual`). The maximum number of virtual accounts is a server setting. WITH `account_id` and `lifecycle: active` for the caller's own `blocked` account of ANY kind (`virtual`, `bond`, broker) it UNBLOCKS it (`blocked -> active`); `name` and `amount` are forbidden; a `bond` account whose portfolio no longer exists: `conflict`; a broker account that the connector's report no longer contains is moved to `suspended` by the next synchronization (as usual); unblocking an account that is not `blocked` is `conflict`. Response (same `request_id`): `item` — the account snapshot after the change. Errors (`afbws.account.error.v2`): `validation_error` (bad or duplicate `name`, bad `amount`), `not_found` (unknown or foreign `account_id`), `conflict` (rename of a closed account / reopen of a not closed one), `forbidden` (reopen of an account closed by the system), `conflict` also for unblocking an account that is not `blocked` or a `bond` account without a portfolio, `limit_exceeded` (the limit of virtual accounts is reached), `not_supported` (the account is not a `virtual` one). No server push (the owner receives `afbws.account.list.v2`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Set".
 */
export type AfbwsAccountChannelV2_Set = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.set.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id?: string;
  /**
   * Request only: account name, unique among the owner's virtual accounts, case-insensitive.
   */
  name?: string;
  /**
   * Request only, opening only: starting capital in rubles, a positive decimal string, no upper bound.
   */
  amount?: string;
  /**
   * Request only: reopen the caller's own closed account (`closed -> active`). Allowed only together with `account_id`; forbidden when opening a new account and together with `amount`. Also unblocks the caller's own `blocked` account (`blocked -> active`, any kind); `name` and `amount` are forbidden.
   */
  lifecycle?: 'active';
  item?: AccountV2Snapshot2;
};
/**
 * Serves `bond` accounts only; for a `virtual` (and broker) account the backend answers `not_supported`; a closed `bond` account: `conflict`. Manual or broker-based correction of positions and free cash. Request: `account_id`, `positions[]` (0..200, TARGET state of each instrument) and/or `cash` (TARGET free-cash balance in the account base currency); at least one of a non-empty `positions` or `cash`. The values are absolute: the backend computes the difference from the current state and skips unchanged rows (idempotent). A position row writes one `reconcile` log row with the NEW quantity / average price (amount 0; quantity 0 closes the position); a `cash` row writes one `reconcile` row with amount = new balance minus the previous one. Each position row is executed separately, partial success is allowed. Response (same `request_id`): `item` — the account snapshot after the edit — and `rejected[]` (refused position rows with `reason`; empty when all went through). A whole-request failure (including a negative `cash`) is `afbws.account.error.v2`. BROKER SOURCE: a request with `source: broker` carries no `positions` / `cash` — the backend takes them from the stored broker snapshot of the linked account (`afbws.account.broker.v2`); optional `instrument_keys[]` limits the correction to these instruments (money is then not changed), without it all positions and money are corrected. No server push.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Reconcile".
 */
export type AfbwsAccountChannelV2_Reconcile = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.reconcile.v2';
  request_id: AfbwsCommonV1_RequestId;
  account_id?: AccountV2AccountId;
  /**
   * Request only.
   *
   * @maxItems 200
   */
  positions?: {
    instrument_key: AfbwsCommonV1_InstrumentKey;
    /**
     * New quantity (not a delta); 0 closes the position.
     */
    quantity: number;
    /**
     * New average clean price per unit in the INSTRUMENT currency (decimal string, like `average_price` of the snapshot). Required when the position does not exist yet and quantity > 0; absent for an existing position — the price is kept.
     */
    avg_price?: string;
    /**
     * New average accrued interest per unit in the INSTRUMENT currency (decimal string); null — unknown; absent — keep the current value.
     */
    accrued_int?: string | null;
  }[];
  /**
   * Request only: new free-cash balance in the account BASE currency (decimal string, >= 0). Absent — cash is not changed.
   */
  cash?: string;
  /**
   * Request only: take the target state from the stored broker snapshot. Absent — the values of the request (`positions` / `cash`).
   */
  source?: 'broker';
  /**
   * Request only, `source: broker` only: correct only these instruments (money is not changed).
   *
   * @minItems 1
   * @maxItems 200
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  item?: AccountV2Snapshot3;
  /**
   * Response only.
   */
  rejected?: {
    instrument_key: AfbwsCommonV1_InstrumentKey;
    /**
     * no_fx: no exchange rate for a new position in a foreign currency; not_in_set: the instrument is not in the portfolio composition; not_supported: instrument class has no provider; invalid_value: a new position without `avg_price` or a malformed number; forbidden: not allowed for the caller.
     */
    reason: 'no_fx' | 'not_in_set' | 'not_supported' | 'invalid_value' | 'forbidden';
  }[];
};
/**
 * Links an AFB account of the user (a `virtual` or `bond` one; the user opens it first — `afbws.account.set.v2` or with a bond portfolio) to a broker account of a connector, or unlinks it. AFB does not create accounts for broker numbers: an account for a number is `set` + `bind` from the client. The link is stored only on the account (the connector record has no link). Request: `account_id` and `link` — an object `{bf_id, external_id}` links the account (the number must be in the `accounts` list of the connector, `afbws.link.connector.v3`), `null` unlinks it. Response (same `request_id`): `item` — the account snapshot after the change (its `link`). After unlinking the account is an ordinary one again (no link), its log is not changed. Refusals are `afbws.account.error.v2`: somebody else's account or connector — `forbidden`; no such connector, or the number is not in its list — `not_found`; the account is already linked (linking) or not linked (unlinking), the number is already taken by another account — `conflict`; linking an account of kind `broker` — `validation_error` (such rows were created by AFB automatically before; they can only be unlinked); a `closed` or `blocked` account — `conflict`. Push (the same message WITHOUT `request_id`, `account_id`, `link`): `item` — the account snapshot (its `link` stays as it was) and `reason` — why it is pushed; the only reason now is `lost` (the list of reasons is extensible). `lost`: the broker account number the AFB account is linked to (`item.link`) is no longer in the `accounts` list of the connector (`afbws.link.connector.v3`) at the next report of BF. Sent to the owner only on the transition «was present -> gone» and is not repeated. The link and the lifecycle of the account do not change, the account is not synchronised with the broker snapshot until the number returns. The client shows a notification offering to unlink (request `bind` with `link: null`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Bind".
 */
export type AfbwsAccountChannelV2_Bind = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.bind.v2';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id?: string;
  /**
   * Request only: `{bf_id, external_id}` — link, null — unlink.
   */
  link?: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  item?: AccountV2Snapshot4;
  /**
   * Push only: why the account is pushed. `lost` — the linked broker account number is gone from the connector's `accounts` list.
   */
  reason?: 'lost';
};
/**
 * Serves `virtual` and `bond` accounts (a broker account: `not_supported`). Request: `account_id`, optional `before` (opaque cursor string taken from a previous response `next`: return entries older than it), optional `limit` (1..200). Entries are returned newest first (new -> old). Response (same `request_id`, with `items`): `account_id`, `items[]` (accountOp), `next` — the opaque cursor to pass as `before` for the next page, or null at the end. The client must not parse or construct cursors. No server push.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Ledger".
 */
export type AfbwsAccountChannelV2_Ledger = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.ledger.v2';
  request_id: AfbwsCommonV1_RequestId;
  account_id?: AccountV2AccountId;
  /**
   * Request only. Opaque cursor from a previous response `next`.
   */
  before?: string;
  /**
   * Request only.
   */
  limit?: number;
  /**
   * Response only.
   */
  items?: AfbwsAccountChannelV2_AccountOp[];
  /**
   * Response only.
   */
  next?: string | null;
};
/**
 * Composition of the journal: every fact once, from three sources: (a) deal process events of `virtual` and `broker` accounts (condition triggered, order created / cancelled / rejected, position opened / changed / closed, deal report, deal status), except `deal.orders_synced` and `deal.positions_synced`; (b) executions: every execution row of the account (a trade) — the executions of deals (a `type: deal` row with an order.filled / order.partially_filled eventItem assembled by AFB from the execution row, not from the deal event journal) and executions without a deal (expiration, redemption, manual; a `type: op` row, an accountOp with `kind: buy | sell` and `source`); (c) money and reconciliations of `virtual` and `bond` accounts: cash movements (`deposit` / `withdraw` / `futures_result` for `virtual`; `deposit` / `withdraw` / `coupon` / `amortization` for `bond`) and reconciliations. Source (b) covers the `bond` accounts of the owner too (redemptions: `source: redemption`). Accounts are the owner's own only: somebody else's public `bond` account is not in the journal. Request: `from`, `to` — market dates YYYY-MM-DD, inclusive, `from <= to` (the order is checked by the server: `validation_error` otherwise); `request_id` is required. Response (same `request_id`): `from`, `to`, `items[]` — journalItem, newest first (new -> old). Push (the same message WITHOUT `request_id`, `from`, `to`): `items[]` — just written account events of the owner NOT tied to a deal (`type: op`); deal events are not pushed here — they come as `afbws.deal.event.v2`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Journal".
 */
export type AfbwsAccountChannelV2_Journal = {
  [k: string]: unknown;
} & {
  channel: 'account';
  schema: 'afbws.account.journal.v2';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Market date YYYY-MM-DD, inclusive. Request and response.
   */
  from?: string;
  /**
   * Market date YYYY-MM-DD, inclusive; not before `from`. Request and response.
   */
  to?: string;
  /**
   * Response and push.
   */
  items?: AfbwsAccountChannelV2_JournalItem[];
};
/**
 * `type: op` — an account event not tied to a deal (an accountOp); `type: deal` — a deal event (an eventItem of the deal channel).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_JournalItem".
 */
export type AfbwsAccountChannelV2_JournalItem =
  | {
      type: 'op';
      /**
       * ISO 8601 UTC time of the event with milliseconds, same format as `ts` of accountOp.
       */
      ts: string;
      account_id: AccountV2AccountId;
      /**
       * Connector id (broker `bf_id`) or the type of an AFB-side account: `virtual`, `bond`. Open string: new account types need no schema change.
       */
      bf_id: string;
      op: AfbwsAccountChannelV2_AccountOp;
    }
  | {
      type: 'deal';
      /**
       * ISO 8601 UTC time of the event with milliseconds, same format as `ts` of accountOp.
       */
      ts: string;
      account_id: AccountV2AccountId;
      /**
       * Connector id (broker `bf_id`) or the type of an AFB-side account: `virtual`, `bond`. Open string: new account types need no schema change.
       */
      bf_id: string;
      /**
       * Instrument of the deal (the deal's `instrument_key`), so the client can show the instrument name without the deal record (e.g. a hidden or not loaded deal). Not for display as is. Absent on rows of older AFB.
       */
      instrument_key?: string;
      event: DealV2EventItem;
    };
/**
 * A thin, allow-listed event for the event feed, the order/position patches and the chart markers — never a state snapshot (state: `afbws.deal.record.v2`) and never a raw BF payload: only the fields a consumer reads or that make up the meaning of the event are listed, everything else BF sends (`broker_instrument`, `validation`, `execution_legs`, `target_instrument_patch`, `binding`, `snapshot`, `observed`, `deal.snapshot` altogether) is dropped. `data` is determined by `event` within `category`; `category` is fixed per event.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventItem".
 */
export type DealV2EventItem =
  | DealV2EventDealCreated
  | DealV2EventDealAmended
  | DealV2EventDealAccepted
  | DealV2EventDealRejected
  | DealV2EventDealStatusChanged
  | DealV2EventDealDeleted
  | DealV2EventDealReport
  | DealV2EventDealOrdersSynced
  | DealV2EventDealPositionsSynced
  | DealV2EventOrderCreated
  | DealV2EventOrderFilled
  | DealV2EventOrderPartiallyFilled
  | DealV2EventOrderCancelled
  | DealV2EventOrderRejected
  | DealV2EventPositionOpened
  | DealV2EventPositionChanged
  | DealV2EventPositionClosed
  | DealV2EventConditionTriggered;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Id".
 */
export type DealV2Id = string;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2BfId".
 */
export type DealV2BfId = string;
/**
 * Deal status — the single vocabulary of deal_state.v2.json `status` (kept equal by a test) used by the afbws deal/tradeplan channels. Deletion is not a status.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealStatus".
 */
export type DealStatus =
  'draft' | 'publishing' | 'published' | 'active' | 'paused' | 'closed' | 'cancelled' | 'orphaned';
/**
 * Execution phase of a deal — the single vocabulary of deal_state.v2.json `execution_phase` (kept equal by a test).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealExecutionPhase".
 */
export type DealExecutionPhase = 'idle' | 'awaiting_entry' | 'entry_working' | 'holding' | 'exit_working';
/**
 * Role of an order / of the leg whose condition fired. Superset of deal_state.v2 order.role: `external_close` is the synthetic order BF records when the position was closed outside the deal (it emits order.* for it too).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OrderRole".
 */
export type DealV2OrderRole = 'entry' | 'stop_loss' | 'take_profit' | 'cancel_close' | 'backstop' | 'external_close';
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OrderSide".
 */
export type DealV2OrderSide = 'buy' | 'sell';
/**
 * Order status carried by an order.* event: deal_state.v2 order.status plus `unknown` (a broker answer BF could not map; BF then verifies the order against the broker).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OrderEventStatus".
 */
export type DealV2OrderEventStatus =
  'new' | 'partially_filled' | 'filled' | 'cancelled' | 'rejected' | 'watching' | 'expired' | 'unknown';
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCommonV1_ErrorCode".
 */
export type AfbwsCommonV1_ErrorCode =
  | 'not_found'
  | 'invalid_schema'
  | 'invalid_channel'
  | 'validation_error'
  | 'conflict'
  | 'internal_error'
  | 'forbidden'
  | 'bf_offline'
  | 'unsupported_action'
  | 'not_paired'
  | 'superseded'
  | 'busy'
  | 'not_supported'
  | 'limit';
/**
 * `{bf_id, external_id}` — the account is linked to the broker account `external_id` of the connector `bf_id`; null — not linked.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_AccountLink".
 */
export type AfbwsAccountChannelV2_AccountLink = {
  /**
   * Id of the connector (BF) whose broker account is linked.
   */
  bf_id: string;
  /**
   * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
   */
  external_id: string;
} | null;
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.alarm.channel.v2). Items are afb.alarm.v2 (`instrument_key` instead of `ticker`). Same convention as afbws.market: ONE schema id per message (`afbws.alarm.<op>.v2`, no .request/.response/.push suffixes); the same schema is the request and its response (a response echoes `request_id`). Collections are arrays (`items[]`, `ids[]`, `instrument_keys[]`), so bulk operations are single messages; partial failures come back in `rejected[]`. `triggered` is the only server push (no `request_id`). See AFB/docs/ENTITY_WS_PROTOCOL.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmChannelV2Message".
 */
export type AlarmChannelV2Message =
  AlarmV2List | AlarmV2Set | AlarmV2Delete | AlarmV2Ack | AlarmV2Triggered | AlarmV2Error;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2_AlarmConditionNode".
 */
export type AlarmV2_AlarmConditionNode =
  | {
      left?: ConditionV1_PriceExpr;
      right?: AlarmV2_AlarmPriceRight;
      op?: 'touch';
    }
  | {
      left?: ConditionV1_PriceExpr;
      right?: AlarmV2_AlarmPriceRight;
      op: 'breakout' | 'breakdown' | 'crossing';
      timeframe: ConditionV1_Timeframe;
    }
  | {
      left?: ConditionV1_PriceExpr;
      right?: AlarmV2_AlarmPriceRight;
      op: ConditionV1_PriceLevelOp;
    }
  | {
      left?: AlarmV2_AlarmIndicatorExpr;
      right?: ConditionV1_RightConst | AlarmV2_AlarmIndicatorExpr;
      op: ConditionV1_ScalarOp;
    }
  | {
      left?: ConditionV1_DatasetExpr;
      right?: ConditionV1_RightConst | ConditionV1_DatasetExpr;
      op: ConditionV1_ScalarOp;
    };
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2_AlarmPriceRight".
 */
export type AlarmV2_AlarmPriceRight = ConditionV1_RightConst | AlarmV2_AlarmPrimitiveRef;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DecimalString".
 */
export type DecimalString = string;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_Timeframe".
 */
export type ConditionV1_Timeframe = '5min' | '10min' | '15min' | '30min' | '1h' | '2h' | '4h' | '1d';
/**
 * Price level check (inclusive): above fires when cur >= level; below when cur <= level.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_PriceLevelOp".
 */
export type ConditionV1_PriceLevelOp = 'above' | 'below';
/**
 * indicator/dataset: above cur > thr, below cur < thr. crosses_above: prev <= prev_thr AND cur > thr. crosses_below: prev >= prev_thr AND cur < thr. crossing: crosses_above OR crosses_below. Price above/below use evaluate_price_level_op (inclusive >= / <=) — see the price level operator branch.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_ScalarOp".
 */
export type ConditionV1_ScalarOp = 'above' | 'below' | 'crosses_above' | 'crosses_below' | 'crossing';
/**
 * Catalog id convention. Every node (series, group, shadow) has its own id.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_DatasetId".
 */
export type GpV2_DatasetId = string;
/**
 * Request (`request_id` present): `items[]` — upsert by `item.id`, batched. Response (same `request_id`): applied `items[]` (authoritative records, possibly empty) + `rejected[]` for items that were not applied. Push (no `request_id`, server-initiated): `items[]` (at least one) are authoritative afb.alarm.v2 records that the server created or changed on its own (e.g. alarms moved to another contract by the expiration replace) — upsert by id on the client, never a snapshot; `rejected` is not allowed. Removal is conveyed by `afbws.alarm.delete.v2` without `request_id`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2Set".
 */
export type AlarmV2Set = {
  [k: string]: unknown;
} & {
  channel: 'alarm';
  schema: 'afbws.alarm.set.v2';
  request_id?: AfbwsCommonV1_RequestId;
  items: AlarmV2[];
  rejected?: AlarmV2Rejection[];
};
/**
 * Request (`request_id` present): `ids[]` and/or `instrument_keys[]` (at least one; `instrument_keys` = every alarm of those instruments). Response (same `request_id`): `ids[]` actually removed (possibly empty) + `rejected[]`. Push (no `request_id`): `ids[]` (at least one) removed by the server on its own (e.g. alarms of an expired contract cleaned by the expiration policy); `instrument_keys`/`rejected` are not allowed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2Delete".
 */
export type AlarmV2Delete = {
  [k: string]: unknown;
} & {
  channel: 'alarm';
  schema: 'afbws.alarm.delete.v2';
  request_id?: AfbwsCommonV1_RequestId;
  ids?: string[];
  /**
   * @minItems 1
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  rejected?: AlarmV2Rejection[];
};
/**
 * Request: `events[]` (afb.alarm.trigger_ack.v2), at least one. Response (same `request_id`): `results[]` — one per event, `status` ok | not_found. A request carrying `results` is invalid.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2Ack".
 */
export type AlarmV2Ack = {
  [k: string]: unknown;
} & {
  channel: 'alarm';
  schema: 'afbws.alarm.ack.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  events?: [AlarmV2AckEvent, ...AlarmV2AckEvent[]];
  results?: AlarmV2AckResultItem[];
};
/**
 * First message of every AFB WebSocket connection, replacing the legacy `{type: "auth"}` / `{type: "auth_ok"}` / `{type: "auth_error"}`. Same convention as the other schema-first afbws channels: routed by `channel` (`auth`) then by a mandatory `schema` id, no `type` field; ONE schema id `afbws.auth.v1` is the request, its response (echoes `request_id`) and the server push (no `request_id`); response-only fields are forbidden in a request. Failure: `afbws.auth.error.v1`. Negotiation caveat: `support` is learned only from the auth response, i.e. AFTER the client has already chosen the form of its first message — so the frontend ALWAYS sends afbws.auth.v1, and the backend accepts BOTH the legacy `type: "auth"` and this schema, answering in the form of the request (legacy request -> legacy auth_ok/auth_error; schema request -> afbws.auth.v1 / afbws.auth.error.v1). The backend still lists `afbws.auth.v1` in `support` so a client can tell that the backend understands the new form. Removal of the legacy form is a separate decision. See AFB/docs/API_REGISTRY.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AuthV1Message".
 */
export type AuthV1Message = AuthV1 | AuthV1Error;
/**
 * DEPRECATED (этап 2е). Совместимость с фронтами до 2е: бэкенд отдаёт `full`, если `dataset` ∈ capabilities, иначе `basic`. Новый фронт не читает; удаление — после окна релизов. Функционал определяется только по `capabilities` и `limits`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessMode".
 */
export type AccessMode = 'full' | 'basic';
/**
 * Пробный период пользователя: null — недоступен и не активен; `available` — можно включить; `active` — идёт.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessTrial".
 */
export type AccessTrial = null | AccessTrialAvailable | AccessTrialActive;
/**
 * Льготный период: null — вне льготного периода (в т.ч. у подписчика).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessGrace".
 */
export type AccessGrace = null | AccessGraceActive;
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.bonds.channel.v1). MOEX bonds: a bond search and cards, bond portfolios, upcoming offer/maturity/amortization events and market-wide price/volume anomaly signals. Same convention as afbws.screener/afbws.instrument.v2: ONE schema id per message (`afbws.bonds.<op>.v1`, no .request/.response suffixes); the same schema is the request, its response and, where documented, the server push; a message WITHOUT `request_id` is a server push; `request_id` is required in every client request. A failed request is answered with `afbws.bonds.error.v1`; a refused item of a batch goes to `rejected[]`. Operations: `search`, `bond`, `screener`, `emitter`, `rates`, `rates.set`, `portfolios`, `portfolio`, `portfolios.set`, `positions.set`, `signals`, `events`. `screener` is the bond screener (columnar, filters are kept per connection and applied to its pushes), `emitter` lists all bonds of an issuer, `rates`/`rates.set` are the base rates (key rate, RUONIA) from which floating coupons are forecast (set by staff only). There is no copy operation: adding a bond, or the composition of somebody else's portfolio, to one's own portfolio is an edit of the own composition via `portfolios.set`. IDENTITY. A bond is identified ONLY by `instrument_key` (the same composite catalog key as any instrument: `MISX:<primary board>:<secid>`, e.g. `MISX:TQCB:RU000A10A3Z4`; case-sensitive, never normalized). `secid`, `isin` and `shortname` are plain display/search attributes (`bondRow.secid`, `position.secid`) and never an identifier in any request, response or push. A board change (e.g. TQCB -> TQRD after a default) is another key, i.e. another bond: nothing is renamed or migrated. PORTFOLIO MODEL (the model changed: the former purchase journal is replaced by the PORTFOLIO ACCOUNT). Every portfolio has a virtual account of type `bond` (`account_id` = `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced), `portfolioRef.account_id`; see afbws.account.channel.v2): the user sets the quantities (`positions.set`), the backend emulates buys/sells at LAST MOEX, keeps money per currency and credits payments by schedule; the analytics of `portfolio` is built from the account. The journal operation `trades.set` is removed; `trades=[]`, `series.rows=[]`, `totals.xirr=null` in `portfolio` are kept for compatibility. The text below about purchases (journal) describes the legacy model. A portfolio is a set (type `bond`) with a COMPOSITION: `instrument_keys[]` — bonds only, in display order, at most 200. A PUBLIC (reference) portfolio is created and edited by staff only (`visibility` guest|user|manager) and is pure structure: it has no purchases. PURCHASES (the trade journal: date, price, quantity) exist only in PERSONAL portfolios and are an attribute of a bond that is in the composition; a bond may be in the composition with no purchases (observation). Removing a bond from a personal portfolio deletes its purchases there. A personal portfolio can be created by anybody with the `bonds` capability; a public visibility needs staff (`forbidden`). The switch of an existing portfolio between personal and public is made by its OWNER only (`forbidden` for anybody else, staff included); the tier of a public portfolio (guest|user|manager) is an ordinary edit of it by any staff member; making a portfolio public is staff-only (`forbidden`) and the composition rules of a public portfolio apply (`validation_error`); the account of the portfolio does not change. A `category=default` bond cannot be in a public portfolio. The bond search is paged by `offset` / `limit` (at most 100 per page); there is no cursor. Dates are `YYYY-MM-DD`, numbers are JSON numbers, never NaN (a missing value is null). Money is in the bond face-value currency (`faceunit`), next to it a `_rub` field in rubles. Yields are computed without personal income tax and commissions. Access requires the `bonds` capability; otherwise `forbidden`; while the backend has the channel disabled it answers `unsupported_action`. Bond portfolios are sets of type `bond` in the catalog; they never appear in afbws.instrument.channel.v2 `sets` or afbws.catalog.channel.v1 snapshots. Reconciliation with the broker account (`reconcile`) is added later, additively, and is gated by the same capability `bonds`. See AFB/docs/ws/bonds.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Root".
 */
export type AfbwsBondsChannelV1_Root =
  | AfbwsBondsChannelV1_Search
  | AfbwsBondsChannelV1_BondMsg
  | AfbwsBondsChannelV1_Portfolios
  | AfbwsBondsChannelV1_Portfolio
  | AfbwsBondsChannelV1_PortfoliosSet
  | AfbwsBondsChannelV1_PositionsSet
  | AfbwsBondsChannelV1_Signals
  | AfbwsBondsChannelV1_Events
  | AfbwsBondsChannelV1_Screener
  | AfbwsBondsChannelV1_Emitter
  | AfbwsBondsChannelV1_Rates
  | AfbwsBondsChannelV1_RatesSet
  | AfbwsBondsChannelV1_Error;
/**
 * Request: optional filters; `query` matches the SECID code (a search attribute, not an identifier), ISIN, short name or name (case-insensitive, at least 2 characters); `categories` / `faceunits` filter by the listed values; `mat_from` / `mat_to` bound the maturity date inclusively; `include_default` (default false) adds `category=default` bonds; `include_matured` (default false) adds redeemed bonds; `sort`: `name` (default), `matdate`, `yield`, with direction `sort_direction` `asc` (default) / `desc`; the order is fully deterministic (see `sort`); `limit` (1..100, default 50) and `offset` (default 0): a window of `limit` rows starting at `offset` of the filtered, sorted list. Response: `total` (rows in the whole filtered list), `offset` (echo of the requested offset), `items[]` (<=100); an offset past the end gives empty `items` and the correct `total`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Search".
 */
export type AfbwsBondsChannelV1_Search = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.search.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request. Free-text search.
   */
  query?: string;
  /**
   * Request. Only these categories.
   */
  categories?: AfbwsBondsChannelV1_Category[];
  /**
   * Request. Only these face-value currencies.
   */
  faceunits?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Request. Maturity not earlier than.
   */
  mat_from?: string;
  /**
   * Request. Maturity not later than.
   */
  mat_to?: string;
  /**
   * Request. Include `category=default` bonds (default false).
   */
  include_default?: boolean;
  /**
   * Request. Include redeemed bonds (default false).
   */
  include_matured?: boolean;
  /**
   * Request. Sort key of the list (default `name`). `name`: the bond name (`name`, or `shortname` when `name` is null), compared case-insensitively with correct Cyrillic ordering; `matdate`: maturity date; `yield`: yield from the market snapshot (fallback: last daily yield). Rows without a value (null `matdate` / `yield`) are always last, in both directions. The secondary key is always the bond's `secid` code ascending, then `instrument_key` (in both directions), so the order is strictly deterministic: consecutive windows of the same request never overlap or skip rows.
   */
  sort?: 'name' | 'matdate' | 'yield';
  /**
   * Request. Direction of `sort` (default `asc`). Does not affect the placement of rows without a value (always last) or the `secid`/`instrument_key` tiebreak (always ascending).
   */
  sort_direction?: 'asc' | 'desc';
  /**
   * Index of the first requested row in the filtered list (0-based, default 0); echoed in the response. The client asks for the window that contains the page it shows; there is no cursor.
   */
  offset?: number;
  /**
   * Request. Page size (1..100, default 50).
   */
  limit?: number;
  /**
   * Response only. Number of rows in the whole filtered list.
   */
  total?: number;
  /**
   * Response only.
   *
   * @maxItems 100
   */
  items?: AfbwsBondsChannelV1_BondRow[];
};
/**
 * Bond category: `ofz` federal government, `subfederal` regions, `municipal` municipalities, `corporate`, `currency` (currency-denominated), `default` — issuers in (technical) default. Replacement bonds are not a separate category.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Category".
 */
export type AfbwsBondsChannelV1_Category = 'ofz' | 'subfederal' | 'municipal' | 'corporate' | 'currency' | 'default';
/**
 * Currency of the bond face value (ISS FACEUNIT, e.g. `SUR`, `USD`, `CNY`). All money fields without the `_rub` suffix are in this currency; fields with `_rub` are the same amount converted to rubles.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Faceunit".
 */
export type AfbwsBondsChannelV1_Faceunit = string;
/**
 * MOEX ISS bond code (SECID): a DISPLAY and search attribute only, never an identifier (the identifier is `instrument_key`). Case-sensitive, never normalized (.lower()/.upper()).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Secid".
 */
export type AfbwsBondsChannelV1_Secid = string;
/**
 * `market` block, or null outside trading / without data.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_MarketOrNull".
 */
export type AfbwsBondsChannelV1_MarketOrNull = AfbwsBondsChannelV1_Market | null;
/**
 * Request: `instrument_key`. Response: the bond (the card carries `instrument_key` and the display `secid`), its payment `schedule` and the daily `history` (columnar). Unknown key — error `not_found`. Coupons of the schedule have `projected`: true when the amount is a FORECAST from the base rate (see `rates`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_BondMsg".
 */
export type AfbwsBondsChannelV1_BondMsg = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.bond.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key?: string;
  bond?: AfbwsBondsChannelV1_Bond;
  schedule?: AfbwsBondsChannelV1_Schedule;
  history?: AfbwsBondsChannelV1_History;
};
/**
 * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RatingGroup".
 */
export type AfbwsBondsChannelV1_RatingGroup =
  | 'AAA'
  | 'AA+'
  | 'AA'
  | 'AA-'
  | 'A+'
  | 'A'
  | 'A-'
  | 'BBB+'
  | 'BBB'
  | 'BBB-'
  | 'BB+'
  | 'BB'
  | 'BB-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'CCC'
  | 'CC'
  | 'C'
  | 'D';
/**
 * Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: served by an adapter over the `portfolio` channel. `instrument_keys` = held positions united with the `add` candidates in a server order; `visibility` is derived from `scope` (`user` -> `personal`, `global` -> `guest`), so every `global` portfolio is visible to everybody with the `bonds` capability whatever tier it had; `account_id` is the linked account (null without one). Pushes of this message go to the connections that requested it through `bonds`, in this form. Request is an empty command. Response and push carry `portfolios` — the caller's own portfolios first, then the public ones visible to their tier, each with its composition `instrument_keys[]` — and `bonds`: the rows of the bonds of ALL listed compositions, without duplicates (`bondRow` as in `search`, with `market`, plus the screener-table fields `current_yield`, `days_to_event`, `value_avg`, `emitter_id` — `portfolioBondRow`) — and `emitters`: the issuers of those bonds by `emitter_id` (title, INN, rating) — so that the client draws the bond tiles and the screener table without extra requests — and `totals`: the portfolio totals (see the property) for the portfolios with an account. No payment list and no per-position analytics is computed for the list. Server push: the same body WITHOUT `request_id` whenever the STRUCTURE changes (a portfolio is created, deleted, renamed, its visibility, composition or order changes) and whenever the totals change (a market snapshot, an account operation) — to the other connections of the owner for a personal portfolio, to every connection with the `bonds` capability that requested the list for a public one; each recipient gets its own list by its tier.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Portfolios".
 */
export type AfbwsBondsChannelV1_Portfolios = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.portfolios.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Response and push. Own and visible public portfolios.
   */
  portfolios?: AfbwsBondsChannelV1_PortfolioRef[];
  /**
   * Response and push. Bond rows of all compositions of `portfolios`, without duplicates: `bondRow` plus the screener-table fields (`current_yield`, `days_to_event`, `value_avg`, `emitter_id`).
   */
  bonds?: AfbwsBondsChannelV1_PortfolioBondRow[];
  /**
   * Response and push. Totals of the portfolios with an account, keyed by portfolio id (the same ids as in `portfolios`): invested amount, market value, payments received, weighted yields, duration, annual coupons. A portfolio without an account, without read access or without held positions has no key (the client shows no figures). No payment list is computed.
   */
  totals?: {
    [k: string]: AfbwsBondsChannelV1_Totals;
  };
  /**
   * Response and push. Issuers of the bonds of `bonds` by issuer id (a string key, as in `screener`): only the issuers of the listed bonds, without duplicates; the issuer of a row is read here by its `emitter_id`. `{}` when no listed bond has a known issuer.
   */
  emitters?: {
    [k: string]: AfbwsBondsChannelV1_BondEmitter;
  };
};
/**
 * Who sees a portfolio; same semantics as afbws.instrument.channel.v2 visibility. `personal` — only its owner (any user with the `bonds` capability may create these). `guest`/`user`/`manager` — a PUBLIC (reference) portfolio visible to callers whose tier is at least that one; creating, changing or deleting a public portfolio and editing its journal is manager-only (`forbidden` otherwise). The switch of an existing portfolio between personal and public is made by its owner only (`forbidden` otherwise); the tier of a public portfolio is changed by any staff member.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Visibility".
 */
export type AfbwsBondsChannelV1_Visibility = 'personal' | 'guest' | 'user' | 'manager';
/**
 * Same list and order as afbws.instrument.channel.v2 favoriteColor (kept in lockstep; no cross-reference on purpose).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_FavoriteColor".
 */
export type AfbwsBondsChannelV1_FavoriteColor =
  'yellow' | 'red' | 'blue' | 'green' | 'gray' | 'orange' | 'cyan' | 'purple' | 'pink' | 'teal';
/**
 * Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: unchanged in form; served over the `portfolio` channel, the push goes to the connections that requested it through `bonds`. Request: `id`. Response: the same `id` and `payments` — the table of the future payments of the portfolio's account positions (see `paymentsTable`); the portfolio itself (`portfolioRef`) and its totals are in `portfolios`, the received payments and the operation journal are in the account log (afbws.account.ledger.v2). A portfolio without an account or without held positions has an empty table. A public portfolio is read-only. Server push: the same body WITHOUT `request_id` once per market snapshot and after each account change (cash, set, income credit) or composition edit — to the connections that requested this id last. Unknown or foreign personal id — error `not_found`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Portfolio".
 */
export type AfbwsBondsChannelV1_Portfolio = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.portfolio.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id (request, response and push).
   */
  id: string;
  payments?: AfbwsBondsChannelV1_PaymentsTable;
};
/**
 * Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: served by an adapter over the `portfolio` channel. Creating a portfolio also creates and links its account, as older clients expect; any public `visibility` on write means `scope: global` (the tier is ignored); the order of bonds in `instrument_keys` and the order of `portfolios[]` are IGNORED (not stored); bonds added to `instrument_keys` without a position become `add` candidates, bonds removed from the candidates are dropped from them, held bonds removed from the list are auto-sold (as before); a bond sold down to zero leaves the composition; deleting a portfolio closes its account. Request: `portfolios[]` — upsert by `id` (an unknown id creates), each with its WHOLE composition `instrument_keys[]` in final order (omit `instrument_keys` to leave a composition untouched); the order of `portfolios[]` is the display order (personal ones and public ones are ordered separately); `remove[]` — ids to delete (their purchases go with them); at least one of `portfolios`/`remove`. Rules: a personal portfolio — for everybody with the `bonds` capability; a public visibility — staff only (`forbidden`); the switch of an existing portfolio between personal and public is made by its owner only (`forbidden` otherwise), the tier of a public one by any staff member, making it public is staff-only (`forbidden`) and the composition rules of a public portfolio apply (`validation_error`), the account does not change and the portfolio moves to the end of the zone of the new visibility; a foreign personal portfolio is `not_found`; an id taken by a set of another type is `validation_error`. Composition: every instrument key must exist (otherwise `validation_error`, the unknown ones are listed in the message), duplicates are dropped, at most 200 bonds (`maxItems`; the backend constant gives `validation_error`), a public portfolio cannot contain a `category=default` bond; bonds removed from the composition of a personal portfolio lose their purchases there. A refused item goes to `rejected[]`, the others are applied. Response: the caller's whole current list in `portfolios` (with `instrument_keys`), the bond rows of all compositions in `bonds` and their issuers in `emitters` (as in `portfolios`) and the refused items in `rejected` (empty when all applied). Other connections receive the changed structure as a `portfolios` push.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PortfoliosSet".
 */
export type AfbwsBondsChannelV1_PortfoliosSet = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.portfolios.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request: upserts (`portfolioEdit`). Response: the resulting list (`portfolioRef`), in display order.
   */
  portfolios?: unknown[];
  /**
   * Request. Ids of portfolios to delete.
   */
  remove?: string[];
  /**
   * Response only.
   */
  rejected?: AfbwsBondsChannelV1_PortfolioRejection[];
  /**
   * Response only. Bond rows of all compositions of `portfolios`, without duplicates (`portfolioBondRow`, as in `portfolios`).
   */
  bonds?: AfbwsBondsChannelV1_PortfolioBondRow[];
  /**
   * Response only. Totals of the portfolios of the resulting list, as in `portfolios`.
   */
  totals?: {
    [k: string]: AfbwsBondsChannelV1_Totals;
  };
  /**
   * Response only. Issuers of the bonds of `bonds` by issuer id, as in `portfolios`.
   */
  emitters?: {
    [k: string]: AfbwsBondsChannelV1_BondEmitter;
  };
};
/**
 * Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: unchanged in form (the reason list of this message is not extended: portfolios created through this channel always have an account); a bond sold down to zero leaves the portfolio and does not return to the candidates. Request: `id` (portfolio id), `targets[]` (1..200, target quantity per instrument key). Each row is executed separately on the account of that portfolio (see afbws.account.channel.v2, `account_id` = `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced)): delta > 0 is an emulated `buy`, delta < 0 a `sell`, both at LAST MOEX; partial success is allowed. Response (same `request_id`): `item` — the account snapshot after the edit — and `rejected[]` (refused rows with `reason`; empty when all went through). A whole-request failure is `afbws.bonds.error.v1` (unknown portfolio: `not_found`; a portfolio of somebody else — personal, or public for a non-staff caller: `forbidden`). After the edit the owner receives the `afbws.account.list.v2` push for `bond`, `portfolios` and `portfolio` pushes. No other server push.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PositionsSet".
 */
export type AfbwsBondsChannelV1_PositionsSet = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.positions.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request only: portfolio id.
   */
  id?: string;
  /**
   * Request only.
   *
   * @minItems 1
   * @maxItems 200
   */
  targets?: [
    {
      instrument_key: AfbwsCommonV1_InstrumentKey;
      /**
       * Target quantity (not a delta); 0 closes the position.
       */
      quantity: number;
    },
    ...{
      instrument_key: AfbwsCommonV1_InstrumentKey;
      /**
       * Target quantity (not a delta); 0 closes the position.
       */
      quantity: number;
    }[]
  ];
  item?: AccountV2Snapshot5;
  /**
   * Response only.
   */
  rejected?: {
    instrument_key: AfbwsCommonV1_InstrumentKey;
    /**
     * no_last_price: no known LAST MOEX (the last known one, not necessarily of today); no_fx: no exchange rate to convert the instrument currency to the base one; insufficient_cash: not enough money for a buy; not_in_set: the instrument is not in the portfolio composition; not_supported: instrument class has no provider; forbidden: not allowed for the caller.
     */
    reason: 'no_last_price' | 'no_fx' | 'insufficient_cash' | 'not_in_set' | 'not_supported' | 'forbidden';
  }[];
};
/**
 * Request: `days` (1..30, default 5) — how far back, `held_only` (default false) — only the caller's bonds. Response: `items`. Server push: new and strengthened signals WITHOUT `request_id` to the connections that requested the feed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Signals".
 */
export type AfbwsBondsChannelV1_Signals = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.signals.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Request. Days back (default 5).
   */
  days?: number;
  /**
   * Request. Only bonds held by the caller (default false).
   */
  held_only?: boolean;
  /**
   * Response only.
   */
  items?: AfbwsBondsChannelV1_Signal[];
};
/**
 * Signal strength; a signal that becomes stronger is pushed again.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Severity".
 */
export type AfbwsBondsChannelV1_Severity = 'low' | 'medium' | 'high';
/**
 * Request is an empty command. Response: `items` — events of the caller's portfolios within the `notice_days` horizon of their settings. Server push: the same body WITHOUT `request_id` at the daily step.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Events".
 */
export type AfbwsBondsChannelV1_Events = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.events.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Response only.
   */
  items?: AfbwsBondsChannelV1_Event[];
};
/**
 * Event kind: `offer` buyback offer, `maturity` redemption, `amortization` partial repayment, `call` issuer's call option.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_EventKind".
 */
export type AfbwsBondsChannelV1_EventKind = 'offer' | 'maturity' | 'amortization' | 'call';
/**
 * Request: required boolean `summary` and optional `filters` (`screenerFilters`). `summary=false` — the server stores the filters as THE filters of this connection (replacing the previous ones, an absent `filters` means no filters) and answers at once with the whole set. `summary=true` — the filters are only counted: the server does NOT store them (the stored filters and the pushes stay as they were), builds no rows and answers with `total` and EMPTY `rows` and `emitters`. Response: the whole filtered set without pages, columnar: `asof` (time of the market snapshot the rows are built from, null before the first snapshot), `liquidity_days` (window of `value_avg`/`numtrades_avg`), `total` (= number of rows; with `summary=true` — the number of bonds that pass the filters while `rows` is empty), `emitters` (dictionary issuer id -> {title, rating_group}, only the issuers present in the rows; JSON keys are strings), `columns` and `rows`. Sorting is the client's job. Server push: the same body WITHOUT `request_id` after every market snapshot (about every 5 minutes) to the connections whose last state is an open screener, built by their stored filters. A filter the schema allows but the backend refuses (e.g. `min` > `max`) — error `validation_error`. Needs the `bonds` capability.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Screener".
 */
export type AfbwsBondsChannelV1_Screener = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.screener.v1';
  request_id?: AfbwsCommonV1_RequestId;
  filters?: AfbwsBondsChannelV1_ScreenerFilters;
  /**
   * Request only, optional, next to `filters` (NOT inside it). Ключи состава портфеля («Карта»): сервер возвращает строки, прошедшие фильтр, и строки этих бумаг той же формы, без дублей; несуществующий ключ пропускается. Соединение запоминает `keys` вместе с фильтрами, пуш считает так же. Со `summary: true` не учитывается. Response and push keep their shape.
   *
   * @maxItems 200
   */
  keys?: string[];
  /**
   * Request only, REQUIRED. `true` — summary: the filters are not stored on the connection, no rows are built; the response carries `total` (the number of bonds that pass the filters), an empty `rows` and an empty `emitters`. `false` — the full request: the filters are stored as THE filters of the connection and the whole filtered set is returned.
   */
  summary?: boolean;
  /**
   * Response and push. Date (YYYY-MM-DD) or time (ISO 8601) of the market snapshot the rows are built from; null before the first snapshot.
   */
  asof?: string | null;
  /**
   * Response and push. Length in trading days of the window behind `value_avg` and `numtrades_avg`.
   */
  liquidity_days?: number;
  /**
   * Response and push. Number of rows.
   */
  total?: number;
  /**
   * Response and push. Issuers of the rows by issuer id (a string key); the rating of a row is read here by its `emitter_id`.
   */
  emitters?: {
    [k: string]: AfbwsBondsChannelV1_ScreenerEmitter;
  };
  columns?: AfbwsBondsChannelV1_ScreenerColumns;
  /**
   * Response and push. Bonds in the order of the reference.
   */
  rows?: AfbwsBondsChannelV1_ScreenerRow[];
};
/**
 * Coupon type of a bond (bond passport). `fixed` — fixed rate; `fixed_unknown` — fixed, but future coupons are not announced yet; `key_rate` — floater on the CBR key rate (+ spread); `ruonia` — floater on RUONIA (+ spread); `cpi` — inflation-linked; `other_float` — another floating coupon; `zero` — zero coupon; `unknown` — not determined. Read by the screener (filter, column, bubble colour), the bond card and the portfolio structure; `key_rate`/`ruonia` are the kinds a coupon forecast is built for.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_CouponKind".
 */
export type AfbwsBondsChannelV1_CouponKind =
  'fixed' | 'fixed_unknown' | 'key_rate' | 'ruonia' | 'cpi' | 'other_float' | 'zero' | 'unknown';
/**
 * How the issue ends (ISS BONDSUBTYPE): `maturity` — redemption at the maturity date; `put` — with a holder put offer; `call` — with an issuer call option; `perpetual` — no maturity. Read by the screener and the bond card.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RedemptionKind".
 */
export type AfbwsBondsChannelV1_RedemptionKind = 'maturity' | 'put' | 'call' | 'perpetual';
/**
 * Response and push.
 *
 * @minItems 31
 * @maxItems 31
 */
export type AfbwsBondsChannelV1_ScreenerColumns = never[];
/**
 * One bond: values in the order of `columns`. Market columns (`price_pct`, `ytm`, `ytm_kind`, `current_yield`, `duration_days`, `accint`, `value_today`) are null without a quote; `value_avg`/`numtrades_avg` are null while the liquidity store is empty; the issuer rating of the row is taken from the `emitters` dictionary by `emitter_id`. `coupon_percent` is a single number: for a floater on the key rate/RUONIA without its own percent it is the base rate + `coupon_spread_pct` (null while the base rate is unknown). `days_to_event` — whole days to the nearest maturity/put/call, null for a perpetual bond with no event.
 *
 * @minItems 31
 * @maxItems 31
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_ScreenerRow".
 */
export type AfbwsBondsChannelV1_ScreenerRow = never[];
/**
 * Rotation by issuer. Request: `emitter_id`. Response: the issuer (`emitterCard`) and ALL its active bonds, qualified-only ones included (the `is_qualified` column tells them), without filters, in the `columns`/`rows` format of `screener`. Comparing with the bond the user came from is done by the client on the rows already received. Unknown issuer — error `not_found`. Needs the `bonds` capability.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Emitter".
 */
export type AfbwsBondsChannelV1_Emitter = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.emitter.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request. Issuer id; the response echoes it.
   */
  emitter_id?: number;
  emitter?: AfbwsBondsChannelV1_EmitterCard;
  columns?: AfbwsBondsChannelV1_ScreenerColumns1;
  /**
   * Response only.
   */
  rows?: AfbwsBondsChannelV1_ScreenerRow[];
};
/**
 * Response only.
 *
 * @minItems 31
 * @maxItems 31
 */
export type AfbwsBondsChannelV1_ScreenerColumns1 = never[];
/**
 * Request is an empty command. Response and push: `items` — every base with its current rate. Read by everyone with the `bonds` capability (the bond card shows which rate a forecast is built with). Server push: the same body WITHOUT `request_id` to every connection with `bonds` after `rates.set` changed a rate.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Rates".
 */
export type AfbwsBondsChannelV1_Rates = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.rates.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Response and push only.
   */
  items?: AfbwsBondsChannelV1_RateItem[];
};
/**
 * Staff only (manager or admin); anybody else gets `forbidden`. Request: `items[{code, value_pct}]`; `value_pct` null clears a rate. An unknown `code` or an invalid value goes to `rejected[]`, the others are applied. Response: the current state of ALL bases in `items` (as in `rates`) and `rejected` (empty when all applied). After a write the server pushes `rates` to every connection with `bonds` and recomputes the `portfolio` pushes of the open portfolios (a forecast coupon changes).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RatesSet".
 */
export type AfbwsBondsChannelV1_RatesSet = {
  [k: string]: unknown;
} & {
  channel: 'bonds';
  schema: 'afbws.bonds.rates.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request: edits (`rateEdit`). Response: all bases (`rateItem`).
   */
  items?: unknown[];
  /**
   * Response only.
   */
  rejected?: AfbwsBondsChannelV1_RateRejection[];
};
/**
 * Column names of `rows`, ALWAYS exactly this list in exactly this order (the order is part of the contract; a column is added only by a new schema version): instrument_key, secid, shortname, category, faceunit, coupon_kind, coupon_percent, coupon_benchmark, coupon_spread_pct, coupon_frequency, matdate, offerdate, call_date, redemption_kind, has_amortization, next_amort_date, is_qualified, high_risk, liquidity_class, list_level, emitter_id, price_pct, ytm, ytm_kind, current_yield, duration_days, accint, value_avg, numtrades_avg, value_today, days_to_event. Shared by `screener` and `emitter`.
 *
 * @minItems 31
 * @maxItems 31
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_ScreenerColumns".
 */
export type AfbwsBondsChannelV1_ScreenerColumns2 = never[];
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.catalog.channel.v1). The asset manager's own channel; replaces the manager half of afbws.instrument (`catalog`, `pool`, `inventory`, `commit`, `refresh`, `sources`), which is left untouched. Same convention as afbws.alarm/afbws.gp/afbws.config: ONE schema id per message (`afbws.catalog.<op>.v1`), the same schema is the request, its response and, for `refresh`, a server push; a message WITHOUT `request_id` is a server push; a failed request is answered with `afbws.catalog.error.v1`. Every non-manager request -> error `forbidden`. Request lists and `symbols` rows are capped at 100 items. Operations: `snapshot`, `symbols`, `support`, `commit`, `refresh`, `sections`, `boards`. See AFB/docs/ws/catalog.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Root".
 */
export type AfbwsCatalogChannelV1_Root =
  | AfbwsCatalogChannelV1_Snapshot
  | AfbwsCatalogChannelV1_Symbols
  | AfbwsCatalogChannelV1_Support
  | AfbwsCatalogChannelV1_Commit
  | AfbwsCatalogChannelV1_Refresh
  | AfbwsCatalogChannelV1_Sections
  | AfbwsCatalogChannelV1_Boards
  | AfbwsCatalogChannelV1_Error;
/**
 * Request: only `request_id`. Response (same `request_id`): the state the asset manager edits — ordered collections, global sets, assets with their members, and ONLY the listings / derivatives referenced by assets and global instrument sets (unassigned listings are found through `symbols`). `revision` is the `base_revision` for `commit`. Manager only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Snapshot".
 */
export type AfbwsCatalogChannelV1_Snapshot = {
  channel: 'catalog';
  schema: 'afbws.catalog.snapshot.v1';
  request_id: AfbwsCommonV1_RequestId;
  revision?: number;
  collections?: AfbwsCatalogChannelV1_Collection[];
  sets?: AfbwsCatalogChannelV1_Set[];
  assets?: AfbwsCatalogChannelV1_SnapshotAsset[];
  listings?: AfbwsCatalogChannelV1_Listing[];
  derivatives?: AfbwsCatalogChannelV1_Derivative[];
  sources?: AfbwsCatalogChannelV1_SourceStatus[];
} & AfbwsCatalogChannelV1_Snapshot1;
/**
 * Same list and order as afbws.instrument.channel.v2 favoriteColor (kept in lockstep; no cross-reference on purpose).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_FavoriteColor".
 */
export type AfbwsCatalogChannelV1_FavoriteColor =
  'yellow' | 'red' | 'blue' | 'green' | 'gray' | 'orange' | 'cyan' | 'purple' | 'pink' | 'teal';
/**
 * Catalog source a symbol list / a new member comes from.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Source".
 */
export type AfbwsCatalogChannelV1_Source = 'moex' | 'finam';
export type AfbwsCatalogChannelV1_Snapshot1 = {
  [k: string]: unknown;
};
/**
 * ONE operation for both sources, answered only from the source's own catalog (Finam: the `finam.db` mirror, MOEX: the pool snapshot) — the broker / exchange is never called. Request: `source`, optional `query` (symbol or name, case-insensitive), `mic`, `kind`, `market`, `include_archived`, `unassigned` (server-side, over the stored state), `limit` (1..100, default 50) and `offset` (default 0): a window of `limit` rows starting at `offset` of the filtered list. Response: `source`, `total` (rows in the whole filtered list), `offset`, `fetched_at`, `items[]` (<=100).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Symbols".
 */
export type AfbwsCatalogChannelV1_Symbols = {
  channel: 'catalog';
  schema: 'afbws.catalog.symbols.v1';
  request_id: AfbwsCommonV1_RequestId;
  source: AfbwsCatalogChannelV1_Source;
  query?: string;
  kind?: 'listing' | 'derivative';
  market?: 'stock' | 'currency' | 'index' | 'futures' | 'other';
  include_archived?: boolean;
  unassigned?: boolean;
  limit?: number;
  total?: number;
  fetched_at?: string | null;
  /**
   * @maxItems 100
   */
  items?: AfbwsCatalogChannelV1_SymbolRow[];
  /**
   * Index of the first requested row in the filtered list (0-based). The client asks for the window that contains the page it shows; there is no cursor.
   */
  offset?: number;
  /**
   * Only rows of this exchange (MIC). Case-sensitive.
   */
  mic?: string;
} & AfbwsCatalogChannelV1_Symbols1;
export type AfbwsCatalogChannelV1_Symbols1 = {
  [k: string]: unknown;
};
/**
 * Request: only `request_id`. Response: `sources` — for each source a dictionary MIC -> categories (`market` values of `symbols`) built from the source's own catalog (Finam: the mirror's active symbols; MOEX: the pool). MOEX is a single exchange (`MISX`). A source that is unavailable is absent. Manager only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Support".
 */
export type AfbwsCatalogChannelV1_Support = {
  channel: 'catalog';
  schema: 'afbws.catalog.support.v1';
  request_id: AfbwsCommonV1_RequestId;
  sources?: {
    [k: string]: {
      [k: string]: ('stock' | 'currency' | 'index' | 'futures' | 'other')[];
    };
  };
} & AfbwsCatalogChannelV1_Support1;
export type AfbwsCatalogChannelV1_Support1 = {
  [k: string]: unknown;
};
/**
 * Request: the delta relative to the last `snapshot` plus `base_revision` for CAS (stale -> error `conflict`, `details.catalog_revision`). Every array is an upsert by id; `assets[].members` and `sets[].asset_ids|instrument_keys` are the WHOLE composition in final order; `collection_order` / `set_order` are the whole final order of ids. New members are `{kind, source, ref}` only: the backend fetches listing data itself (Finam: GetAsset via the detail cache, at most 20 new Finam instruments per commit). If any new member cannot be accepted NOTHING is applied and the error (`unsupported_type`, `no_market_data`, `not_found`, `source_unavailable`) lists the rows in `details.refs[]`. Response: `revision` and `created[]` (what the new members became); the client re-reads `snapshot`. Manager only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Commit".
 */
export type AfbwsCatalogChannelV1_Commit = {
  channel: 'catalog';
  schema: 'afbws.catalog.commit.v1';
  request_id: AfbwsCommonV1_RequestId;
  base_revision?: number;
  collections?: AfbwsCatalogChannelV1_Collection[];
  collection_order?: string[];
  remove_collections?: string[];
  sets?: AfbwsCatalogChannelV1_Set[];
  set_order?: string[];
  remove_sets?: string[];
  assets?: AfbwsCatalogChannelV1_Asset[];
  remove_assets?: string[];
  archive?: AfbwsCatalogChannelV1_ArchiveItem[];
  reason?: string;
  revision?: number;
  created?: AfbwsCatalogChannelV1_Created[];
} & AfbwsCatalogChannelV1_Commit1;
/**
 * Three forms. Existing listing `{kind:'listing', ref:<instrument_key>}`; existing derivative `{kind:'derivative', ref:<code>}`; NEW member `{kind, source, ref}` where `ref` is the `ref` of a `symbols` row. A new member NEVER carries listing data: the backend fetches everything itself from the source at commit time.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Member".
 */
export type AfbwsCatalogChannelV1_Member = AfbwsCatalogChannelV1_MemberExisting | AfbwsCatalogChannelV1_MemberNew;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Created".
 */
export type AfbwsCatalogChannelV1_Created = AfbwsCatalogChannelV1_Created1 & {
  source: AfbwsCatalogChannelV1_Source;
  ref: string;
  instrument_key?: AfbwsCommonV1_InstrumentKey;
  derivative?: string;
};
export type AfbwsCatalogChannelV1_Created1 = {
  [k: string]: unknown;
};
export type AfbwsCatalogChannelV1_Commit1 = {
  [k: string]: unknown;
};
/**
 * Does NOT refresh immediately: puts the source into the daily-cycle queue (the same path for `moex` and `finam`). Request: optional `sources[]` (omitted = every available source). Response (same `request_id`): `queued[]`, `already_queued[]`, `rejected[]`. Push (NO `request_id`, manager connections with the capability): the outcome per source — `source`, `state` (`done`|`failed`), `finished_at`, `received`, `summary`, `error`, `revision`, and `states[]` = fresh source statuses (named `states`, not `sources`, to keep the request field unambiguous).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Refresh".
 */
export type AfbwsCatalogChannelV1_Refresh = {
  channel: 'catalog';
  schema: 'afbws.catalog.refresh.v1';
  request_id?: AfbwsCommonV1_RequestId;
  sources?: AfbwsCatalogChannelV1_Source[];
  queued?: AfbwsCatalogChannelV1_Source[];
  already_queued?: AfbwsCatalogChannelV1_Source[];
  rejected?: AfbwsCatalogChannelV1_Rejection[];
  source?: AfbwsCatalogChannelV1_Source;
  state?: 'done' | 'failed';
  finished_at?: string;
  received?: number | null;
  summary?: string | null;
  error?: string | null;
  revision?: number | null;
  states?: AfbwsCatalogChannelV1_SourceStatus[];
} & AfbwsCatalogChannelV1_Refresh1;
export type AfbwsCatalogChannelV1_Refresh1 = {
  [k: string]: unknown;
};
/**
 * Request with only `request_id`: read. With `base_revision` (the catalog revision): write, at least one of `update`, `add_boards`, `delete_boards`; applied in that order, all or nothing, only what is named in `delete_boards` is deleted. Response (read and write alike): `revision` and `sections[]`. Errors: `conflict` (stale revision, `details.catalog_revision`), `not_found` (no such section or board), `source_unavailable` (ISS did not answer, `details.source`), `validation_error` (a rule is broken, e.g. the board cannot be deleted; the reason is in `message`). Manager only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Sections".
 */
export type AfbwsCatalogChannelV1_Sections = {
  channel: 'catalog';
  schema: 'afbws.catalog.sections.v1';
  request_id: AfbwsCommonV1_RequestId;
  base_revision?: number;
  /**
   * @minItems 1
   * @maxItems 100
   */
  update?: [AfbwsCatalogChannelV1_SectionUpdate, ...AfbwsCatalogChannelV1_SectionUpdate[]];
  /**
   * @minItems 1
   * @maxItems 100
   */
  add_boards?: [AfbwsCatalogChannelV1_BoardAdd, ...AfbwsCatalogChannelV1_BoardAdd[]];
  /**
   * @minItems 1
   * @maxItems 100
   */
  delete_boards?: [AfbwsCatalogChannelV1_BoardRef, ...AfbwsCatalogChannelV1_BoardRef[]];
  revision?: number;
  sections?: AfbwsCatalogChannelV1_SectionRow[];
} & AfbwsCatalogChannelV1_Sections1;
export type AfbwsCatalogChannelV1_Sections1 = {
  [k: string]: unknown;
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.config.channel.v1). Replaces the legacy `settings`, `help` and `setup` channels (no fallback). Same convention as afbws.market/afbws.gp: ONE schema id per message (`afbws.config.<op>.v1`, no .request/.response/.push suffixes); the same schema is the request, its response and, where documented, a server push. A message WITHOUT `request_id` is a server push. A failed request is answered with `afbws.config.error.v1`; a refused mutation of settings/defaults carries the authoritative current state in `error.item` (the client must apply it and show `message`) — there is no `rejected` flag. Operations: `settings` (user settings), `defaults` (platform defaults; write is manager only), `help` (rendered markdown section), `roles` (manager only), `token` (manager only: MOEX / GetCourse API tokens, write-only), `system` (manager only: server settings of the whole installation). After `auth_ok` the server pushes `defaults` and `settings` without `request_id`. See AFB/docs/ws/config.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigChannelV1Message".
 */
export type ConfigChannelV1Message =
  ConfigSettings | ConfigDefaultsMessage | ConfigHelp | ConfigRoles | ConfigToken | ConfigSystem | ConfigError;
/**
 * Request without `settings` = read. Request with `settings` = partial patch: every block is merged field by field, lists are replaced whole, a field the user has not changed is not stored (`profile.notify_system` from a non-manager is ignored). The response (same `request_id`) always carries the full stored `settings`. Push (no `request_id`) carries the full `settings`, sent right after `auth_ok`; `settings` is required there. Refusal: `afbws.config.error.v1` with `item` = current settings.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigSettings".
 */
export type ConfigSettings = {
  [k: string]: unknown;
} & {
  channel: 'config';
  schema: 'afbws.config.settings.v1';
  request_id?: AfbwsCommonV1_RequestId;
  settings?: ConfigSettingsV1;
};
/**
 * DEPRECATED: сервер отдаёт постоянные значения, запись отклоняет. Request without `defaults` = read (any user). Request with `defaults` = write (manager only, else error `forbidden`); `defaults.dataset` is required on write. The response always carries the full stored `defaults`. Push (no `request_id`) is sent right after `auth_ok`; `defaults` is required there.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigDefaultsMessage".
 */
export type ConfigDefaultsMessage = {
  [k: string]: unknown;
} & {
  channel: 'config';
  schema: 'afbws.config.defaults.v1';
  request_id?: AfbwsCommonV1_RequestId;
  defaults?: ConfigDefaults;
};
/**
 * Request carries `kind` and `token`; the server validates the token against the service (MOEX / GetCourse / Finam; a Finam token must be read-only, a trading token is rejected with `validation_error` and never stored), stores it in the plain-text secrets/*.token file and applies it at runtime. The response carries `kind` and `ok: true` and NEVER the token. Failure: error `validation_error` (token rejected by the service) or `internal_error`; non-manager: `forbidden`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigToken".
 */
export type ConfigToken = {
  channel: 'config';
  schema: 'afbws.config.token.v1';
  request_id: AfbwsCommonV1_RequestId;
  kind: 'moex' | 'getcourse' | 'finam';
  token?: string;
  ok?: true;
} & ConfigToken1;
export type ConfigToken1 = {
  [k: string]: unknown;
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.deal.channel.v2). Same convention as afbws.alarm/account/tradeplan v2: ONE schema id per message (`afbws.deal.<op>.v2`, no .request/.response/.push suffixes); the same schema is the request and its response (a response echoes `request_id`); server pushes (`record`, `outcome`, `event`, `pnl`, `triggered`) are the same kind of message without `request_id`. Collections are arrays (`items[]`, `ids[]`, `results[]`, `events[]`), so bulk operations and pushes are single messages (one batch mutation / one tick = one push); a per-deal failure of a batch is a row with accepted=false in `results[]`, `error` is only for a whole request. There is no separate `get`: use `list` with `ids` and `detail: true`. State and facts are split: `record` is the authoritative state of a deal, `outcome` the result of a command, `event` a thin allow-listed fact for the feed (typed per event, see $defs/event), `pnl` the periodic unrealized P&L, `triggered` the guaranteed notifications (acked with `ack`). Strict (additionalProperties:false), no legacy forms: `status`/`execution_phase` are the shared enums (common.v1.json#/$defs/dealStatus, executionPhase), `error.details` does not exist (the server populates none). `item`/`items`/`results[].item` never carry the persisted DealState file shape (source_refs, status_history, event_journal, raw orders/positions, observed) — see $defs/dealSummary and $defs/dealDetail, explicit allow-list projections built by backend/trade/public_views.py. publish/rebind/amend resolve the source tradeplan only via the deal's own link (deal.public.v1.json source.tradeplan_id); they never accept an inline plan-like draft. See AFB/docs/ws/deal.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealChannelV2Message".
 */
export type DealChannelV2Message =
  | DealV2List
  | DealV2Publish
  | DealV2Rebind
  | DealV2Operation
  | DealV2Amend
  | DealV2Ack
  | DealV2Error
  | DealV2Record
  | DealV2Outcome
  | DealV2Event
  | AfbwsDealChannelV2_Events
  | DealV2Pnl
  | DealV2Triggered;
/**
 * Id of an AFB tradeplan (state/tradeplans/<user_id>/<id>.yaml). Opaque, case-sensitive. Shared by tradeplan.v2.json, afbws/tradeplan.channel.v2.json and gp.v2.json (`tradeplan_id`, the owning plan of a primitive).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanId".
 */
export type TradeplanId = string;
/**
 * Stable identity of a tradeplan leg across edits — the key overrides/carry-over (tradeplan/deal separation Фаза B2) use to match a plan leg to its compiled deal leg, never array position. Assigned once when a leg is created and never reused/reassigned. Shared by tradeplan.v2.json (stored/channel legs) and afbws/deal.public.v1.json (the plan-leg identity projected onto deal legs). Legacy synthetic ids (`legacy:{role}:{index}`) are NOT part of the contract: a plan leg without `leg_id` exists only in an input message (the server assigns one on save) or in an old stored file (the server back-fills it on the next write).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LegId".
 */
export type LegId = string;
/**
 * Infix operator joining THIS leg to the PRECEDING leg in the same role's list (entry/stop_loss/take_profit) — not a per-role mode. Omitted (on read) is equivalent to "split", today's behavior, unaffected by this field's existence — old deals/tradeplans persisted without it keep working as-is. The FIRST leg of a role never carries a meaningful `logic` (nothing precedes it) — a producer must omit it there or send `split`; consumers ignore it if present. Grammar, applied left to right over the role's leg list, `and` binding tighter than `or` (`split` always starts a new top-level term, so `a, b:or, c:and` parses as `a OR (b AND c)`): consecutive legs joined by `and` form a GROUP (evaluated as gating sub-conditions of a single order for the group's full volume — the group fires only when every leg in it is true in the same evaluation pass); consecutive groups joined by `or` form a BUCKET (each group remains an independent order, but the whole bucket shares one common volume budget — first fill exhausts the budget, the rest are withdrawn); `split` starts a new bucket, and buckets divide the role's total volume via `percent`. `percent` belongs to the BUCKET and is only meaningful on its first leg (the one whose own `logic` is absent/`split`); it MUST be absent on any leg joined via `and`/`or`. A leg is a bucket of one group of one leg when nothing after it continues it — behaves identically to today regardless of this field's value. NOTE: this schema does not itself enforce leg position (first-leg-has-no-logic) or bucket/role-level homogeneity constraints a consumer may currently apply — those, like other position-dependent rules in this vocabulary, are consumer-side (see BF `protocol/validation.py`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2_LegJoin".
 */
export type DealV2_LegJoin = 'split' | 'and' | 'or';
/**
 * Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2_ConditionNode".
 */
export type DealV2_ConditionNode = ConditionNode & {
  node_type: 'event';
};
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionNode".
 */
export type ConditionNode = {
  node_type?: 'event';
  id?: string;
} & ConditionNode1;
export type ConditionNode1 =
  | {
      left?: ConditionV1_PriceExpr;
      right?: ConditionV1_RightConst;
      op?: 'touch';
    }
  | {
      left?: ConditionV1_PriceExpr;
      right?: ConditionV1_RightConst | ConditionV1_RightTrend;
      op: 'breakout' | 'breakdown' | 'crossing';
      timeframe: ConditionV1_Timeframe;
    }
  | {
      left?: ConditionV1_PriceExpr;
      right?: ConditionV1_RightConst | ConditionV1_RightTrend;
      op: ConditionV1_PriceLevelOp;
      duration?: ConditionV1_Duration;
    }
  | {
      left?: ConditionV1_IndicatorExpr;
      right?: ConditionV1_RightConst | ConditionV1_IndicatorExpr;
      op: ConditionV1_ScalarOp;
      timeframe?: ConditionV1_Timeframe;
    }
  | {
      left?: ConditionV1_DatasetExpr;
      right?: ConditionV1_RightConst | ConditionV1_DatasetExpr;
      op: ConditionV1_ScalarOp;
    }
  | {
      left?: ConditionV1_ImmediateExpr;
      right?: ConditionV1_RightConst;
      op: 'above';
    };
/**
 * Optional protective time in seconds: the condition must remain continuously true for this many real seconds (BF monotonic clock) before firing. False, evaluate gaps, amend/pause/cancel and BF restart reset progress; progress is not persisted. AFB draft emulation and alarms ignore it. Only meaningful with price above/below (producer converts touch to above/below before wire); multi-leg plans may carry duration independently per leg.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_Duration".
 */
export type ConditionV1_Duration = number;
/**
 * AFB-side provenance of this leg's condition — which side last set it: `tradeplan` (still following the linked plan, default when absent) or `deal` (overridden directly on the deal, decoupled from further plan edits to this leg). BF does not interpret this field — round-trip only (persist as received, echo back unchanged); it exists purely for AFB's per-leg amend/override UI (tradeplan/deal separation Фаза B2).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2_LegSource".
 */
export type DealV2_LegSource = 'tradeplan' | 'deal';
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealPublicExitList".
 */
export type DealPublicExitList = {
  leg_id?: LegId;
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
  condition: DealV2_ConditionNode;
  source?: DealV2_LegSource;
}[];
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AmendField".
 */
export type DealV2AmendField = 'entry' | 'sizing' | 'stop_loss' | 'take_profit' | 'execution_policy';
/**
 * Status in an operation/publish result row: the deal status after the command, or `deleted` right after `delete` (the deal is archived and no longer exists as a record).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2ResultStatus".
 */
export type DealV2ResultStatus = DealStatus | 'deleted';
/**
 * Request: `events[]` (afb.deal.trigger_ack.v2), at least one. Response (same `request_id`): `results[]` — one per event, `status` ok | not_found. Exactly one of `events` / `results`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Ack".
 */
export type DealV2Ack = {
  [k: string]: unknown;
} & {
  channel: 'deal';
  schema: 'afbws.deal.ack.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  events?: [DealV2AckEvent, ...DealV2AckEvent[]];
  results?: DealV2AckResultItem[];
};
/**
 * Schema analogue of the legacy TriggeredDealItem — not the MQTT notification.deal.v1 payload (different transport). `notification_id` is the idempotency key the client acks.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2TriggerEvent".
 */
export type DealV2TriggerEvent = DealV2TriggerStatusChanged | DealV2TriggerRejected | DealV2TriggerReport;
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.gp.channel.v2). Additional capability `afbws.dataset.tree.v1` (declared here via `x-afbws-extra-support-ids`; it is not a channel): the connection understands the tree of series (groups, `parent_id`, a shadow as its own row) and the conditions that reference a series by its own `dataset_id`. A connection WITHOUT it receives the flat form: no groups, no `parent_id`, a shadow as a personal row with the id of the shared series, and in conditions of alarms/plans/deals `{source: dataset, dataset_id: <source>, field: <name>}`. Items are afb.gp.v2 (`instrument_key`, kinds trendline/fibonacci; primitive parameters `start`/`stop`/`text` live in the `settings` dictionary, strictly typed by `kind`). Same convention as afbws.market: ONE schema id per message (`afbws.gp.<op>.v2`, no .request/.response/.push suffixes); the same schema is the request, its response and, where documented, a server push. Requests and responses are told apart by direction and fields (a response echoes the request's `request_id`); a message WITHOUT `request_id` is a server push. Collections are always arrays (`items[]`, `ids[]`, `instrument_keys[]`), so bulk operations are single messages; partial failures come back in `rejected[]`. Chart-indicator management (replaces legacy settings/{get,set,get_default,set_default} `indicators`) is `indicator.list|set|delete`; shared indicators are changed by a manager only and pushed to everyone via `indicator.set`/`indicator.delete` without `request_id`. Chart datasets (primary-data series staff made available: a field of the market.v2 registry or the candles, with a name and a default style; `shared` is the common series, `personal` is the caller's personal style of a shared series (a shadow: its own row with `parent_id` = the series) or, for staff, an own series or group; the rows form a tree by `parent_id`, groups have no `field`) are `dataset.list|set|delete`; rights are described per message; changes of shared datasets are pushed to everyone, shadows and own series to the owner only, without `request_id`. Chart presets (snapshots of a layout: datasets on the price/upper/lower panes with `visible`/`scale`, no style) are `preset.list|set|delete`, with the same rules (shared presets are written and deleted by staff only and reference shared datasets only; changes of shared presets are pushed without `request_id`). Primitive display settings: `style`. See AFB/docs/ENTITY_WS_PROTOCOL.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpChannelV2Message".
 */
export type GpChannelV2Message =
  | GpV2List
  | GpV2Set
  | GpV2Delete
  | GpV2IndicatorList
  | GpV2IndicatorSet
  | GpV2IndicatorDelete
  | AfbwsGpChannelV2_DatasetList
  | AfbwsGpChannelV2_DatasetSet
  | AfbwsGpChannelV2_DatasetDelete
  | AfbwsGpChannelV2_PresetList
  | AfbwsGpChannelV2_PresetSet
  | AfbwsGpChannelV2_PresetDelete
  | GpV2Style
  | GpV2Error;
/**
 * The AFB graphic-primitive entity (the only one; afb.gp.v1 was removed). Notable points: (1) the instrument is identified by the full composite `instrument_key` (afbws/common.v1.json#/$defs/instrumentKey) instead of the short `ticker`; (2) new kinds `trendline` and `fibonacci` — both two-anchor primitives; `trendline` is a sloped level: a straight line through start and stop, extended to the right beyond stop; undefined to the left of start; (3) the primitive's own parameters (`start`, `stop`, `text`) live in the `settings` dictionary, not at the root, so a kind can gain parameters without touching the envelope. ROOT = identity and server-side ownership: `schema`, `id`, `instrument_key`, `kind`, `tradeplan_id` (all other parameters go to `settings`). `settings` is REQUIRED and strictly typed by `kind` (enforced by the `allOf` below, each branch is additionalProperties:false): line/line_enter/line_sl/line_tp → `primitiveSettingsLine` {start}; note → `primitiveSettingsNote` {start, text? (≤160)}; rectangle → `primitiveSettingsRect` {start, stop, text? (≤160)}; arrow_up/arrow_down → `primitiveSettingsLine` {start}; zone/ruler/trendline/fibonacci → `primitiveSettingsTwoPoint` {start, stop}. The former v1 (`afb.gp.v1`, flat start/stop/text) has been removed. Promotes the parked settings.primitives[secid][] draft (draft/primitive.v1.json) into a strict canonical entity. Whether a primitive is REFERENCED BY a tradeplan's condition is still derived fresh from the tradeplans themselves on every read, never persisted here. OWNERSHIP is different and is persisted — see `tradeplan_id`. `rectangle` is drawn strictly between its two corners (unlike zone, which extends to the right edge); `arrow_up`/`arrow_down` are single-point arrows with the tip at the price.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2".
 */
export type GpV2 = {
  [k: string]: unknown;
} & {
  schema: 'afb.gp.v2';
  id: string;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  kind:
    | 'line'
    | 'line_enter'
    | 'line_sl'
    | 'line_tp'
    | 'note'
    | 'zone'
    | 'ruler'
    | 'trendline'
    | 'fibonacci'
    | 'arrow_up'
    | 'arrow_down'
    | 'rectangle';
  /**
   * Primitive parameters, strictly typed by `kind` (see root description). Replaced as a whole on `set`.
   */
  settings:
    GpV2PrimitiveSettingsLine | GpV2PrimitiveSettingsNote | GpV2_PrimitiveSettingsRect | GpV2PrimitiveSettingsTwoPoint;
  /**
   * Id of an AFB tradeplan (state/tradeplans/<user_id>/<id>.yaml). Opaque, case-sensitive. Shared by tradeplan.v2.json, afbws/tradeplan.channel.v2.json and gp.v2.json (`tradeplan_id`, the owning plan of a primitive).
   */
  tradeplan_id?: string;
};
/**
 * Request (`request_id` present, `items` = what the client wants stored): upsert by `item.id`, batched (each item carries `settings`; `settings` is replaced as a whole; a client-sent `tradeplan_id` is ignored in favour of the stored one); moving a primitive is the same request as creating or editing one. Response (same `request_id`): `items` = the authoritative stored records that were applied (possibly empty), `rejected[]` = items that were NOT applied, each with a typed reason (partial failure never fails the whole message; the backend alone decides whether a move is safe against linked tradeplans). Push (no `request_id`, server-initiated): ownership delta by id — `items[]` are authoritative afb.gp.v2 records (bind: `tradeplan_id` set on publish/amend; release: `tradeplan_id` cleared on plan physical delete); never a snapshot, `rejected` is not allowed. Primitive removal is conveyed by `afbws.gp.delete.v2` without `request_id`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Set".
 */
export type GpV2Set = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.set.v2';
  request_id?: AfbwsCommonV1_RequestId;
  items: GpV2[];
  rejected?: GpV2Rejection[];
};
/**
 * Request (`request_id` present): `ids[]` and/or `instrument_keys[]` (at least one; `instrument_keys` = every FREE primitive of those instruments in one call). Primitives owned by a tradeplan (`tradeplan_id`) are never removed here — they come back in `rejected[]` with `code: conflict` and `details` (linked plans/deals). Response (same `request_id`): `ids[]` = ids actually removed (possibly empty), `rejected[]`. Push (no `request_id`): `ids[]` removed by the server; `instrument_keys`/`rejected` are not allowed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Delete".
 */
export type GpV2Delete = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.delete.v2';
  request_id?: AfbwsCommonV1_RequestId;
  ids?: string[];
  /**
   * @minItems 1
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  rejected?: GpV2Rejection[];
};
/**
 * Request: upsert by `id`, batched. Personal indicators for everyone; `scope: shared` only for a manager (otherwise that item is rejected with `forbidden`). Response (same `request_id`): applied `items[]` (possibly empty) + `rejected[]`. Push (no `request_id`): changed SHARED indicators to every connection with this capability (full authoritative records); personal ones are never pushed. Whether an indicator is drawn on the chart is NOT part of the protocol — it is a per-device view setting kept in the client's localStorage.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2IndicatorSet".
 */
export type GpV2IndicatorSet = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.indicator.set.v2';
  request_id?: AfbwsCommonV1_RequestId;
  items: GpV2Indicator[];
  rejected?: GpV2IndicatorRejection[];
};
/**
 * Request: `ids[]` (shared ones: manager only, otherwise rejected with `forbidden`; unknown id: `not_found`). Response (same `request_id`): `ids[]` actually removed + `rejected[]`. Push (no `request_id`): shared indicators deleted by a manager (`ids[]`, `rejected` not allowed).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2IndicatorDelete".
 */
export type GpV2IndicatorDelete = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.indicator.delete.v2';
  request_id?: AfbwsCommonV1_RequestId;
  ids: string[];
  rejected?: GpV2IndicatorRejection[];
};
/**
 * `candleStyle` for the `candles` dataset, `seriesStyle` for every other one, `{}` for a group. The schema only requires one of the shapes; that the shape fits the dataset's field is checked by the server (`validation_error`). Used in `$defs/dataset.style`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2DatasetStyle".
 */
export type GpV2DatasetStyle = GpV2CandleStyle | GpV2SeriesStyle | {};
/**
 * Request: upsert by `id`, batched. The row kind is told by the data (see gp.v2.json `$defs/dataset`): series (`field` set), group (no `field`), shadow (no `field`, `scope: personal`, `parent_id` = a shared series). `scope: personal`: any user, but only as a shadow (own `id`, `parent_id` = an EXISTING shared series, a style of the same kind, at most one shadow per series; otherwise `validation_error`); a personal series or group is staff only (`forbidden` for a regular user). `scope: shared`: staff only (`forbidden` otherwise), including publishing a staff series for everyone. Tree rules (`validation_error`): the parent of a series or a group is a group, no cycles, a shared row cannot have a personal group as parent; `field` of an existing series cannot be changed; `name` is required for a series and a group. Validation per item (violation = rejected with `validation_error`): `field` must exist in the registry (and `@window(N)` match the field's `window` flag and 2..`window_max_bars`); `style` must be COMPLETE and its shape must fit the kind of the series (candles: `candleStyle` — `chartType`/`upColor`/`downColor`/`volumeUpColor`/`volumeDownColor`; others: `seriesStyle` — `seriesType`/`color`/`lineWidth`/`lineStyle`) — the schema itself accepts either shape for any field; `unit` in the request is ignored, the server fills it (series only). Response (same `request_id`): applied `items[]` (possibly empty, with `unit` filled) + `rejected[]`. Push (no `request_id`): a changed SHARED dataset to every connection with this capability; a shadow or an own staff series only to the connections of its owner (full authoritative records).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_DatasetSet".
 */
export type AfbwsGpChannelV2_DatasetSet = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.dataset.set.v2';
  request_id?: AfbwsCommonV1_RequestId;
  items: GpV2_Dataset[];
  rejected?: GpV2_DatasetRejection[];
};
/**
 * Request: `ids[]`. Deleting one's own shadow (a reset to the shared style) is allowed to any user; deleting a shared series is staff only (`forbidden` per id otherwise) and removes its shadows too; a non-empty group cannot be deleted (`conflict`); a series referenced by a shared preset or by any alarm/plan/deal condition cannot be deleted (`conflict`, the message carries the number of references); unknown id: `not_found`; a dataset still referenced by a preset may be refused with `conflict`, as decided by the server. Response (same `request_id`): `ids[]` actually removed + `rejected[]`. Push (no `request_id`): a shared dataset deleted by staff to everyone, a deleted shadow to its owner only (`ids[]`, `rejected` not allowed).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_DatasetDelete".
 */
export type AfbwsGpChannelV2_DatasetDelete = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.dataset.delete.v2';
  request_id?: AfbwsCommonV1_RequestId;
  ids: string[];
  rejected?: GpV2_DatasetRejection[];
};
/**
 * Request: upsert by `id`, batched. Personal presets for everyone; `scope: shared` only for staff (otherwise that item is rejected with `forbidden`). Validation per item (violation = rejected with `validation_error`) — the layout rules of `$defs/preset` in gp.v2.json: every referenced dataset (`panes.*[].dataset`) must exist, be a series (not a shadow, not a group) and be visible to the author; a shared preset may reference shared series only; at most 16 items per pane; a dataset must not repeat on one pane; items carry `visible`/`scale` only, no style. Response (same `request_id`): applied `items[]` (possibly empty) + `rejected[]`. Push (no `request_id`): changed SHARED presets to every connection with this capability (full authoritative records); personal ones are never pushed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_PresetSet".
 */
export type AfbwsGpChannelV2_PresetSet = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.preset.set.v2';
  request_id?: AfbwsCommonV1_RequestId;
  items: GpV2_Preset[];
  rejected?: AfbwsGpChannelV2_PresetRejection[];
};
/**
 * Request: `ids[]` (shared ones: staff only, otherwise rejected with `forbidden`; unknown id: `not_found`). Response (same `request_id`): `ids[]` actually removed + `rejected[]`. Push (no `request_id`): shared presets deleted by staff (`ids[]`, `rejected` not allowed).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_PresetDelete".
 */
export type AfbwsGpChannelV2_PresetDelete = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.preset.delete.v2';
  request_id?: AfbwsCommonV1_RequestId;
  ids: string[];
  rejected?: AfbwsGpChannelV2_PresetRejection[];
};
/**
 * Per-user chart styling of primitives by kind (replaces the legacy `settings.interface.primitive_styles`). Request without `styles` = read. Request with `styles` = write: it creates or replaces the caller's PERSONAL rows for the supplied kinds, kinds not supplied are left as they are. Response (same `request_id`) and push always carry the EFFECTIVE set — every seeded kind with the caller's personal style if there is one, otherwise the shared one. Push (no `request_id`) delivers that set to the user's other connections after a write; `styles` is required there. Each style is a complete `lineObjectStyle` (colour `#rrggbbaa`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Style".
 */
export type GpV2Style = {
  [k: string]: unknown;
} & {
  channel: 'gp';
  schema: 'afbws.gp.style.v2';
  request_id?: AfbwsCommonV1_RequestId;
  styles?: GpV2PrimitiveStyles;
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.instrument.channel.v2). Provides only the operations the project uses and that afbws.catalog.channel.v1 does not already cover. Same convention as afbws.catalog/afbws.alarm.v2/afbws.gp.v2: ONE schema id per message (`afbws.instrument.<op>.v2`), the same schema is the request, its response and, for `expiration`, the server push; a message WITHOUT `request_id` is a server push; a failed request is answered with `afbws.instrument.error.v2`. Operations: `catalog`, `sets`, `favorites`, `paint`, `expiration`, `replace`, `detail`, `lookup`. Instruments are addressed ONLY by `instrument_key`; `ticker` appears solely as a display attribute of a card / notice. All operations are open to any authenticated caller; manager rights (global sets) are checked by the backend per `visibility`. See AFB/docs/ws/instrument.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Root".
 */
export type AfbwsInstrumentChannelV2_Root =
  | AfbwsInstrumentChannelV2_Catalog
  | AfbwsInstrumentChannelV2_Sets
  | AfbwsInstrumentChannelV2_Favorites
  | AfbwsInstrumentChannelV2_Paint
  | AfbwsInstrumentChannelV2_Expiration
  | AfbwsInstrumentChannelV2_Replace
  | AfbwsInstrumentChannelV2_Detail
  | AfbwsInstrumentChannelV2_Lookup
  | AfbwsInstrumentChannelV2_Error;
/**
 * Request: only `request_id`. Response (same `request_id`): what the caller may see — ordered `collections`, `sets` (global sets published for the caller's tier plus the caller's own `personal` ones, in display order), `assets` with members, the active `listings` the caller may see and the `derivatives` axis. Completeness is applied by the backend from the caller's role (a manager also sees unassigned assets). `revision` is the global catalog revision (`catalog_revision` of `sets`), `user_revision` the revision of the caller's personal sets aggregate. Any authenticated caller.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Catalog".
 */
export type AfbwsInstrumentChannelV2_Catalog = {
  channel: 'instrument';
  schema: 'afbws.instrument.catalog.v2';
  request_id?: AfbwsCommonV1_RequestId;
  revision?: number;
  user_revision?: number;
  collections?: AfbwsInstrumentChannelV2_Collection[];
  sets?: AfbwsInstrumentChannelV2_Set[];
  assets?: AfbwsInstrumentChannelV2_Asset[];
  listings?: AfbwsInstrumentChannelV2_InstrumentCard[];
  derivatives?: AfbwsInstrumentChannelV2_Derivative[];
} & AfbwsInstrumentChannelV2_Catalog1;
/**
 * Same list and order as afbws.catalog.channel.v1 (kept in lockstep; no cross-reference on purpose).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_FavoriteColor".
 */
export type AfbwsInstrumentChannelV2_FavoriteColor =
  'yellow' | 'red' | 'blue' | 'green' | 'gray' | 'orange' | 'cyan' | 'purple' | 'pink' | 'teal';
/**
 * A named set of assets (`asset_ids[]`) or of instruments (`instrument_keys[]`), by `type`; exactly the list of its own type is present, always the WHOLE composition in display order. `type` is decided on create and cannot change afterwards.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Set".
 */
export type AfbwsInstrumentChannelV2_Set = {
  [k: string]: unknown;
} & {
  id: string;
  name: string;
  type: 'asset' | 'instrument';
  visibility: AfbwsInstrumentChannelV2_Visibility;
  /**
   * Opaque icon key. Omitted in a request: unchanged; null: clears.
   */
  icon_id?: string | null;
  /**
   * Omitted in a request: unchanged; null: clears.
   */
  icon_color?: AfbwsInstrumentChannelV2_FavoriteColor | null;
  asset_ids?: string[];
  instrument_keys?: AfbwsCommonV1_InstrumentKey[];
};
/**
 * Who sees a set. `personal` — only its owner (any authenticated caller may create these, within the tier limit `max_sets`). `guest`/`user`/`manager` — a GLOBAL set published for callers whose tier is at least that one; creating, changing or deleting a global set is manager-only (backend gate, `forbidden` otherwise).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Visibility".
 */
export type AfbwsInstrumentChannelV2_Visibility = 'personal' | 'guest' | 'user' | 'manager';
export type AfbwsInstrumentChannelV2_Catalog1 = {
  [k: string]: unknown;
};
/**
 * ONE command for all authenticated callers; the only difference between a user and a manager is the `visibility` of the set, checked by the backend. Request: `sets[]` — upsert by `id`, each with its WHOLE composition in final order (omit the list to leave a set's composition untouched); the order of `sets[]` is the display order of the sets (personal ones and global ones are ordered separately); `remove_sets[]` — ids to delete. `visibility` `personal` (default for a new set) is open to everybody within the tier limit `max_sets`; `guest|user|manager` (global set) is manager-only (`forbidden`, `details.set_ids`). A set keeps its scope: switching between `personal` and a global visibility is `validation_error`. CAS: `user_revision` guards the personal sets, `catalog_revision` the global ones; each is required when the request touches that area (stale -> `conflict` with the current revisions in `details`). The request is atomic: if anything is rejected nothing is applied. Response (same `request_id`): both revisions and `sets[]` — the caller's visible sets after the change, in display order (same form as `catalog.sets`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Sets".
 */
export type AfbwsInstrumentChannelV2_Sets = {
  channel: 'instrument';
  schema: 'afbws.instrument.sets.v2';
  request_id?: AfbwsCommonV1_RequestId;
  user_revision?: number;
  catalog_revision?: number;
  sets?: AfbwsInstrumentChannelV2_SetEdit[];
  remove_sets?: string[];
  /**
   * Present (true) only in the response.
   */
  applied?: true;
} & AfbwsInstrumentChannelV2_Sets1;
/**
 * A set inside `sets` (request / response). Request: `type` (default `asset` on create; on update must equal the stored one) and `visibility` (default `personal` on create; unchanged on update) are optional; the composition list of the set's own type, when present, is the WHOLE composition in final order. Response: every field of `set` is present.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_SetEdit".
 */
export type AfbwsInstrumentChannelV2_SetEdit = {
  [k: string]: unknown;
} & {
  id: string;
  name: string;
  type?: 'asset' | 'instrument';
  visibility?: AfbwsInstrumentChannelV2_Visibility;
  /**
   * Opaque icon key. Omitted in a request: unchanged; null: clears.
   */
  icon_id?: string | null;
  /**
   * Omitted in a request: unchanged; null: clears.
   */
  icon_color?: AfbwsInstrumentChannelV2_FavoriteColor | null;
  asset_ids?: string[];
  instrument_keys?: AfbwsCommonV1_InstrumentKey[];
};
export type AfbwsInstrumentChannelV2_Sets1 = {
  [k: string]: unknown;
};
/**
 * Request: only `request_id`. Response: `items[]` nearest expiration first. The SAME schema is the server push: a message WITHOUT `request_id` carries the caller's full current list, which REPLACES the client's copy (an empty list clears the card).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Expiration".
 */
export type AfbwsInstrumentChannelV2_Expiration = {
  channel: 'instrument';
  schema: 'afbws.instrument.expiration.v2';
  request_id?: AfbwsCommonV1_RequestId;
  items?: AfbwsInstrumentChannelV2_ExpirationNotice[];
} & AfbwsInstrumentChannelV2_Expiration1;
export type AfbwsInstrumentChannelV2_Expiration1 = {
  [k: string]: unknown;
};
/**
 * Request: `from_key`, `to_key` (an ACTIVE contract of the same derivative) and optional `kinds` (default all four). Prices and levels are never adjusted. Partial results are normal: what could not be moved is in `rejected[]`. Idempotent. Response: the same keys plus `replaced` (counts), `rejected[]` and the refreshed `items[]` (as a fresh `expiration`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Replace".
 */
export type AfbwsInstrumentChannelV2_Replace = {
  channel: 'instrument';
  schema: 'afbws.instrument.replace.v2';
  request_id?: AfbwsCommonV1_RequestId;
  from_key: AfbwsCommonV1_InstrumentKey;
  to_key: AfbwsCommonV1_InstrumentKey;
  /**
   * @minItems 1
   */
  kinds?: [AfbwsInstrumentChannelV2_ReplaceKind, ...AfbwsInstrumentChannelV2_ReplaceKind[]];
  replaced?: AfbwsInstrumentChannelV2_ExpirationUsage;
  rejected?: AfbwsInstrumentChannelV2_ReplaceRejection[];
  items?: AfbwsInstrumentChannelV2_ExpirationNotice[];
} & AfbwsInstrumentChannelV2_Replace1;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_ReplaceKind".
 */
export type AfbwsInstrumentChannelV2_ReplaceKind = 'alarms' | 'primitives' | 'sets' | 'favorites';
export type AfbwsInstrumentChannelV2_Replace1 = {
  [k: string]: unknown;
};
/**
 * Request: `instrument_key` and optionally `accounts[]` to narrow the answer; by default ALL accounts of the caller, the virtual one included. The tradeplan editor asks once when it opens (and when the instrument changes) and picks the selected account from `items[]`. Response (same `request_id`): `items[]` — one entry per account; a failure of one account is that entry's `status`/`error`, the others are unaffected. A whole-request error (`not_found` for an unknown key, `forbidden`, `unavailable` when there are no accounts) is `afbws.instrument.error.v2`. Any authenticated caller.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Detail".
 */
export type AfbwsInstrumentChannelV2_Detail = {
  channel: 'instrument';
  schema: 'afbws.instrument.detail.v2';
  request_id?: AfbwsCommonV1_RequestId;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  /**
   * @minItems 1
   */
  accounts?: [AfbwsInstrumentChannelV2_AccountRef, ...AfbwsInstrumentChannelV2_AccountRef[]];
  items?: AfbwsInstrumentChannelV2_AccountDetail[];
} & AfbwsInstrumentChannelV2_Detail1;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_AccountDetail".
 */
export type AfbwsInstrumentChannelV2_AccountDetail = {
  [k: string]: unknown;
} & {
  bf_id: string;
  account_id: string;
  status: 'ok' | 'unavailable' | 'error';
  /**
   * `account` — the values are those of this very account; `connector` — the connector (BF) answered without account granularity, the values are connector-level.
   */
  scope?: 'account' | 'connector';
  /**
   * Trading parameters (tradable, longable, shortable, initial margins, price_type …) — BF-owned shape for real accounts, computed by AFB for the virtual one. Present when status is `ok`.
   */
  broker_instrument?: {
    [k: string]: unknown;
  };
  error?: {
    code: 'not_found' | 'bf_offline' | 'unsupported_action' | 'internal_error' | 'unavailable';
    message: string;
  };
};
export type AfbwsInstrumentChannelV2_Detail1 = {
  [k: string]: unknown;
};
/**
 * Request: `instrument_keys[]` (1..100, unique). Response (same `request_id`): `items[]` — cards of the keys that were found and are visible to the caller; `missing[]` — a refusal PER KEY (`not_found`: unknown key; `forbidden`: the key exists but the caller may not see it, e.g. a bond without the capability `bonds`), the other keys are still returned. Visibility is the class policy WITHOUT regard to `lifecycle`: an archived instrument (expired contract of a visible asset) is returned with `lifecycle: archived`. Used by the frontend to open an instrument that is not in the `catalog` snapshot. Any authenticated caller.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Lookup".
 */
export type AfbwsInstrumentChannelV2_Lookup = {
  channel: 'instrument';
  schema: 'afbws.instrument.lookup.v2';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   * @maxItems 100
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  items?: AfbwsInstrumentChannelV2_InstrumentCard[];
  missing?: AfbwsInstrumentChannelV2_LookupMissing[];
} & AfbwsInstrumentChannelV2_Lookup1;
export type AfbwsInstrumentChannelV2_Lookup1 = {
  [k: string]: unknown;
};
/**
 * Согласуется через auth.support/auth_ok.support (capability `afbws.link.channel.v3`). Конвенция как у `afbws.alarm.channel.v2`: ОДИН schema id на операцию (`afbws.link.<op>.v3`, без суффиксов .request/.response/.push); одна и та же схема — запрос, ответ (эхо `request_id`) и пуш сервера (без `request_id`). Коллекции — массивы (`items[]`, `ids[]`), массовые операции — одно сообщение; поэлементные отказы — `rejected[]` (только в ответе), отказ запроса целиком — `afbws.link.error.v3`. Запись коннектора — `afbws.link.connector.v3` (одна для всех, пользователь видит только свои), рантайм-статус (`afbws.link.state.v3`, операция `status`) отдельной записью, в конфиг не подмешивается. Операции: list, set (создание и правка), delete, pair, command (административная команда коннектору), status, error. Пуши — дельты: пуш list/set = upsert по `bf_id`, пуш delete = удаление, пуш status = только изменившиеся статусы. Канал заменяет `afbws.link.channel.v2` (удалён без окна поддержки). См. AFB/docs/ws/link.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkChannelV3Message".
 */
export type LinkChannelV3Message =
  LinkV3List | LinkV3Set | LinkV3Delete | LinkV3Pair | LinkV3Command | LinkV3Status | LinkV3Error;
/**
 * Запрос (`request_id`, без `items`): необязательный фильтр `ids[]` (нет — все свои коннекторы). Ответ (тот же `request_id`): `items[]` — записи afbws.link.connector.v3 (только свои) и обязательный `brokers[]` — брокеры для формы создания коннектора (список перенесён из `afbws.auth.v1`); в запросе и в пуше `brokers` запрещён. Пуш (без `request_id`, по инициативе сервера): `items[]` (минимум один) созданных/изменённых коннекторов — upsert по `bf_id`, не снимок; удаление — пуш `afbws.link.delete.v3`. Первый запрос list/status подписывает соединение на пуши link. Отдельного `get` нет: используйте `ids`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3List".
 */
export type LinkV3List = {
  [k: string]: unknown;
} & {
  channel: 'link';
  schema: 'afbws.link.list.v3';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [string, ...string[]];
  items?: LinkConnectorV3[];
  /**
   * Только в ответе (обязательно): брокеры, которых можно выбрать при создании коннектора (`broker` записи); значения задаёт конфигурация бэкенда. Читает форма создания. В запросе и в пуше запрещено.
   */
  brokers?: string[];
};
/**
 * Запрос (`request_id`, без `rejected`): `items[]` входа set (link.connector.v3.json#/$defs/setInput), минимум один. Создание — элемент с новым `bf_id`; правка — существующий `bf_id` и изменяемые поля. Создание требует capability `trade` (иначе отказ `forbidden`) и укладывается в предел `max_connectors` (иначе отказ `limit`); `type`/`broker` в правке — отказ `validation_error`. Ответ (тот же `request_id`, `rejected` есть): применённые `items[]` (авторитетные записи, возможно пусто) + `rejected[]`. Пуш (без `request_id`): `items[]` (минимум один) созданных/изменённых — upsert по `bf_id`; `rejected` запрещён.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Set".
 */
export type LinkV3Set = {
  [k: string]: unknown;
} & {
  channel: 'link';
  schema: 'afbws.link.set.v3';
  request_id?: AfbwsCommonV1_RequestId;
  items: (LinkConnectorV3 | LinkV3SetInput)[];
  rejected?: LinkV3Rejection[];
};
/**
 * Запрос (`request_id`, без `rejected`): `ids[]`, минимум один. Коннектор с активными сделками не удаляется — отказ `conflict`. Ответ (тот же `request_id`, `rejected` есть): `ids[]` реально удалённых (возможно пусто) + `rejected[]`. Пуш (без `request_id`): `ids[]` (минимум один) удалённых коннекторов — убрать по `bf_id`; `rejected` запрещён.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Delete".
 */
export type LinkV3Delete = {
  [k: string]: unknown;
} & {
  channel: 'link';
  schema: 'afbws.link.delete.v3';
  request_id?: AfbwsCommonV1_RequestId;
  ids: string[];
  rejected?: LinkV3Rejection[];
};
/**
 * Запрос: `ids[]`, минимум один (только владелец). Ответ (тот же `request_id`): `items[]` — по одному `{id, item, pairing_string, expires_at}` на начатую привязку + `rejected[]`. Пуша нет (изменение записи — `paired`/`pairing_expires_at` — приходит пушем `afbws.link.set.v3`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Pair".
 */
export type LinkV3Pair = {
  channel: 'link';
  schema: 'afbws.link.pair.v3';
  request_id: AfbwsCommonV1_RequestId;
  ids?: string[];
  items?: LinkV3PairItem[];
  rejected?: LinkV3Rejection[];
} & LinkV3Pair1;
export type LinkV3Pair1 =
  | {
      ids: {
        [k: string]: unknown;
      };
    }
  | {
      [k: string]: unknown;
    };
/**
 * Запрос: `ids[]` (минимум один, явно, неявного «первого доступного» нет) + `command` — строка, НЕ enum. Допустимые команды определяет реестр бэкенда по типу коннектора (`commands` записи): неизвестная команда или не поддерживаемая типом — отказ `unsupported_action`, BF не на связи — `bf_offline`, не привязан — `not_paired`. Сейчас единственная команда — `restart` (у `daemon`). Новая команда — запись реестра, без новой операции канала; параметров у команд пока нет. Ответ (тот же `request_id`, `rejected` есть, `command` в ответе нет): `ids[]`, которым команда отправлена, + `rejected[]`. Пуша нет; результат команды отражается в `status`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Command".
 */
export type LinkV3Command = {
  [k: string]: unknown;
} & {
  channel: 'link';
  schema: 'afbws.link.command.v3';
  request_id: AfbwsCommonV1_RequestId;
  ids: string[];
  command?: string;
  rejected?: LinkV3Rejection[];
};
/**
 * Запрос (`request_id`, без `items`): необязательный `ids[]` (нет — все свои коннекторы). Ответ (тот же `request_id`): `items[]` записей статуса (afbws.link.state.v3). Пуш (без `request_id`): `items[]` (минимум один) ТОЛЬКО изменившихся статусов — повторные heartbeat без изменения состояния пуша не дают. `updated_at` записи — момент её последнего изменения. Первый запрос list/status подписывает соединение на пуши.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Status".
 */
export type LinkV3Status = {
  [k: string]: unknown;
} & {
  channel: 'link';
  schema: 'afbws.link.status.v3';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [string, ...string[]];
  items?: LinkV3StatusItem[];
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.market.channel.v1). Replaces the legacy `candles` channel (klines + background datasets positions/trades/hhi/orders), `stream/favorites`, `stream/positions`, and `securities/marketdata|futures|positions` for clients that negotiated this capability; legacy stays available as fallback for clients that did not — this migration carries no version-gated behaviour, negotiation is purely by `auth.support`/`auth_ok.support`. Every instrument is addressed by the catalog's full `instrument_key` (see common.v1.json#/$defs/instrumentKey), not a bare SECID. Two data templates cover the subscribable/pushable payload shapes: `series` (candles and every background dataset, keyed by `time`) and `snapshot` (a cross-instrument slice, keyed by `instrument_key`), both columnar (`$defs/table`: `columns` + `rows`). The same schema id serves both as the reply to a `get` (carries `request_id`) and as an unsolicited push to a live subscription (no `request_id`) — deliberately no `.request`/`.response`/`.push` suffix on schema ids. Every data message carries `received_at` (when AFB received the data from its source) and `tz` (the trading venue's IANA zone that row-level `time`/day boundaries are aligned to). Two independent subscription mechanisms exist, deliberately not unified: `subscribe` is explicit and replace-all for the `quotes` (favorites) and `futures` (screener) snapshot scopes — the client states its whole desired scope every time, the server does not diff against a previous statement; the series (candles/dataset) subscription has no separate message at all — a connection has at most one, and it is simply whatever `get` (target=series) was last sent with a live `end_date` (see `get`'s description). There is no client-side calendar lookup at all: a live `series` (`$defs/series`) itself carries an optional `future_times` — AFB derives future (whitespace) bar slots for the chart server-side from its own trading-calendar state and includes them directly in the series answer/push, so the frontend never has to ask separately. `NaN` never appears on the wire — sources that produce it are converted to `null`. Two more optional pieces cover degraded external sources (plan стабильности AFB, Этап 3): `series.data_status` (`$defs/dataStatus`) flags a single reply/push as stale/partial when it did not come from a normal fresh fetch, and `source_status` (`$defs/sourceStatus`, unsolicited push) is a channel-wide health snapshot of AFB's external sources (`moex`/`getcourse`), replacing the removed legacy `stream/loop_status`. See AFB/docs/ws/market.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketChannelV1Message".
 */
export type MarketChannelV1Message =
  | MarketSubscribe
  | MarketSubscription
  | MarketGet
  | MarketSeries
  | MarketSnapshot
  | AfbwsMarketChannelV1_SourceStatus
  | MarketErrorResponse;
/**
 * Reply is `series` (target=series) or `snapshot` (target=snapshot) with the same `request_id`, or `error`. For target=series, `get` doubles as the subscription request: a connection has at most one live series subscription (instrument_key, period, kinds), there is no separate subscribe message for it. If `end_date` is absent, or not earlier than "today" in the instrument's market `tz`, this request ALSO becomes that live subscription, replacing whatever the connection was previously subscribed to — the server then pushes `series` (mode:"merge") for it as new data arrives; the reply and subsequent pushes may also carry `future_times` (see `$defs/series`) — there is no separate calendar lookup. A target=series request with `end_date` strictly before today (history paging, e.g. scrolling a chart back) is a pure history fetch and leaves the live subscription untouched.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketGet".
 */
export type MarketGet = {
  [k: string]: unknown;
} & {
  channel: 'market';
  schema: 'afbws.market.get.v1';
  request_id: AfbwsCommonV1_RequestId;
  target: 'series' | 'snapshot';
  instrument_key?: AfbwsCommonV1_InstrumentKey;
  period?: MarketPeriod;
  /**
   * @minItems 1
   */
  kinds?: [string, ...string[]];
  /**
   * target=series only: first date to fetch, YYYY-MM-DD in the instrument's market tz.
   */
  start_date?: string;
  /**
   * target=series only: last date to fetch, YYYY-MM-DD; omitted means up to the latest available. Also decides whether this request becomes the connection's live series subscription — see the parent description.
   */
  end_date?: string;
  /**
   * target=series only: opaque provider/period hint (candle base), passed through unchanged.
   */
  base?: string;
  /**
   * target=snapshot only: instruments to fetch; omitted means every instrument with cached data (used by TickersList).
   *
   * @maxItems 2000
   */
  instrument_keys?: AfbwsCommonV1_InstrumentKey[];
};
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketPeriod".
 */
export type MarketPeriod = '1min' | '5min' | '10min' | '15min' | '30min' | '1h' | '2h' | '4h' | '1d';
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSeriesTable".
 */
export type MarketSeriesTable = MarketTable & {
  kind?: 'candles' | 'positions' | 'trades' | 'hhi' | 'orders';
};
/**
 * `rows` are keyed by their first column: `time` (UTC unix seconds) for the series kinds (candles/positions/trades/hhi/orders), `instrument_key` for the snapshot kinds (quote/oi/oi_daily). Beyond that first column, `columns` may list any subset of the kind's allowed fields in any order — a client reads by column name, never by positional index — so the server can add a field later without a schema bump, as long as it stays inside the per-kind enum below. `rows` elements are `number | string | null`; a source value that is NaN is sent as `null`, never as the string "NaN" or JSON NaN. In a `series` message, non-candle dataset rows (positions/trades/hhi/orders) exist only at the timestamps of that same message's `candles` table — the server aligns them: `positions` is snapped to the bucket `[t, next candle)` and carries the candle's `t`; `trades`/`orders`/`hhi` require an exact `time` match. There are no rows outside trading hours (no forward-filled/stale values).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketTable".
 */
export type MarketTable = {
  [k: string]: unknown;
} & {
  kind: 'candles' | 'positions' | 'trades' | 'hhi' | 'orders' | 'quote' | 'oi' | 'oi_daily';
  /**
   * @minItems 1
   */
  columns: [string, ...string[]];
  /**
   * Each row has the same length and column order as `columns`.
   */
  rows: (number | string | null)[][];
};
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSnapshotTable".
 */
export type MarketSnapshotTable = MarketTable & {
  kind?: 'quote' | 'oi' | 'oi_daily';
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.market.channel.v2). Second generation of the `market` channel; afbws.market.channel.v1 stays available next to it until the frontend has fully migrated, the backend chooses the generation per connection by `auth.support` only (a client may declare both ids during the migration; there is no version-gated behaviour). Every instrument is addressed by the catalog's full `instrument_key` (see common.v1.json#/$defs/instrumentKey), never a bare SECID. ONE schema id per message (`afbws.market.<op>.v2`): the same schema is the reply to a request (carries `request_id`) and an unsolicited push to a live subscription (no `request_id`) — deliberately no `.request`/`.response`/`.push` suffixes. Messages: `subscribe`/`subscription` (replace-all quotes subscription), `get` (one request, `target` = series|quotes|fields), `series` (candles plus requested data fields, columnar), `quotes` (cross-instrument quote rows), `fields` (which data fields exist for an instrument), `source_status` (health push) and `error`. DATA FIELDS. Instead of closed per-kind column lists, a client asks for concrete fields named `<source>.<field>` (e.g. `trades.val_b`), optionally with a rolling-median suffix `@median(N)`. The protocol fixes only the NAME SHAPE (pattern on `get.fields`); which source/field/median combinations are valid is decided by the server's field registry, so a new field of an existing source needs no protocol change. A requested field that the server cannot serve is not an error: it is listed in `series.unavailable` with a reason and the rest is delivered. `get` with target=fields tells a client what the registry offers for one instrument. CHART SLOTS. A chart page has up to two charts; each is a `slot` (0 or 1). `slot` is mandatory in `get` (target=series) and in `series`: there is no default. A connection has at most one live series subscription PER SLOT (so at most two); a live `get` replaces only the subscription of its own slot, `superseded` acts inside the slot only, a history `get` touches no subscription, and there is no explicit unsubscribe — a subscription lives until a live `get` of the same slot replaces it or the connection closes (a client that switched a slot off simply ignores its pushes). Identical (instrument, period, fields) sets in two slots are two independent subscriptions. QUOTES. `subscribe` is explicit and replace-all (the client states its whole desired set every time); `get` (target=quotes) is the one-shot variant. The quote column set is fixed by the schema. `NaN` never appears on the wire — sources that produce it are converted to `null`. See AFB/docs/ws/market.v2.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketChannelV2Message".
 */
export type MarketChannelV2Message =
  | MarketV2Subscribe
  | MarketV2Subscription
  | MarketV2Get
  | MarketV2Series
  | MarketV2Quotes
  | MarketV2Fields
  | MarketV2SourceStatus
  | MarketV2Error;
/**
 * Reply by `target`: series -> `series` (mode:"replace"), quotes -> `quotes` (mode:"full"), fields -> `fields`; or `error` — all with the same `request_id`. Each target allows only its own fields (the others are rejected by the schema). target=series: candles are ALWAYS delivered (they are the grid the data rows live on, there is no flag for it); `fields` asks for additional data fields (see `$defs/fieldRequest`), its validity is decided by the server registry and an unserved field lands in `series.unavailable` instead of failing the request. LIVE RULE: if `end_date` is absent, or not earlier than "today" in the instrument's market timezone, this request ALSO becomes the live series subscription OF ITS `slot` and replaces only that slot's previous subscription (the replaced live `get`, if still pending, is answered with `error` code `superseded`); the server then pushes `series` (mode:"merge") for it. A request with `end_date` strictly before today (history paging) is a pure history fetch and touches no subscription. A connection has at most one live series subscription per slot, so at most two; there is no explicit unsubscribe — it lives until replaced by a live `get` of the same slot or until the connection closes. Identical sets in the two slots are two independent subscriptions. The limit of concurrently running heavy `get`s per connection is unchanged and applies across slots (`busy`). target=quotes: `instrument_keys` omitted means all instruments with cached data. target=fields: the answer lists the registry's sources and fields. With `instrument_key` — those applicable to that instrument and available to the caller; WITHOUT it — the full catalog of sources and fields (no `resolved_key`), used by the datasets dialog; that form is STAFF ONLY, any other caller gets `error` with code `forbidden`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Get".
 */
export type MarketV2Get = {
  [k: string]: unknown;
} & {
  channel: 'market';
  schema: 'afbws.market.get.v2';
  request_id: AfbwsCommonV1_RequestId;
  target: 'series' | 'quotes' | 'fields';
  slot?: MarketV2Slot;
  instrument_key?: AfbwsCommonV1_InstrumentKey;
  period?: MarketV2Period;
  /**
   * target=series only: first date to fetch, YYYY-MM-DD in the instrument's market timezone.
   */
  start_date?: string;
  /**
   * target=series only: last date to fetch, YYYY-MM-DD; omitted means up to the latest available. Also decides whether this request becomes the slot's live subscription — see the parent description.
   */
  end_date?: string;
  /**
   * target=series only: data fields to deliver next to the candles; omitted means candles only. A `@median(N)` request widens the data read backwards by N days on the server; the answer still covers only the requested range.
   *
   * @minItems 1
   */
  fields?: [MarketV2FieldRequest, ...MarketV2FieldRequest[]];
  /**
   * target=quotes only: instruments to fetch; omitted means every instrument with cached data.
   *
   * @maxItems 2000
   */
  instrument_keys?: AfbwsCommonV1_InstrumentKey[];
};
/**
 * Chart slot (two charts on a page). In `get` (target=series) it names the slot whose live subscription this request may replace; in `series` it is the echo of the request's slot (reply) or the slot of the subscription (merge push), by which the client routes a push to the right chart.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Slot".
 */
export type MarketV2Slot = 0 | 1;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Period".
 */
export type MarketV2Period = '1min' | '5min' | '10min' | '15min' | '30min' | '1h' | '2h' | '4h' | '1d';
/**
 * `<source>.<field>` with an optional `@median(N)` suffix, N an integer 1..999 by shape (the real upper bound is `fields.median_max_days`, enforced by the server). `@median(N)`: N is the width in CALENDAR DAYS of a rolling window before the bar's date; for a bar of date D and in-day slot s the value is the median of the same field in the same slot s over the days [D-N, D) — the current day D is excluded, days without a value are skipped, no values means null. Defined for intraday periods and `1d` (for `1d` the slot is the whole day); other periods answer the field as `unavailable` (`not_supported`). `@window(N)`: N is a window of N BARS of the requested period, an integer 2..`fields.window_max_bars` (the pattern checks the shape only, N=0 and N=1 are invalid by shape or by registry); allowed only for fields flagged `window` in `fields.v2` and mandatory for them (computed fields such as `positions.willco@window(180)`); the server widens the read backwards by N bars. Any other combination answers the field as `unavailable` (`not_supported`). The response column is named `<field>@median(N)` or `<field>@window(N)` (without the source prefix).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2FieldRequest".
 */
export type MarketV2FieldRequest = string;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2DataTable".
 */
export type MarketV2DataTable = MarketV2Table & {
  source?: {
    [k: string]: unknown;
  };
};
/**
 * Own enum of this channel (not common.v1.json#/$defs/errorCode, so that v1 does not widen): the common codes plus `provider_error` and `timeout`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2ErrorCode".
 */
export type MarketV2ErrorCode =
  | 'not_found'
  | 'invalid_schema'
  | 'invalid_channel'
  | 'validation_error'
  | 'conflict'
  | 'internal_error'
  | 'forbidden'
  | 'bf_offline'
  | 'unsupported_action'
  | 'not_paired'
  | 'superseded'
  | 'busy'
  | 'not_supported'
  | 'provider_error'
  | 'timeout';
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2CandlesTable".
 */
export type MarketV2CandlesTable = MarketV2Table & {
  source?: 'candles';
  columns?: ['time', 'open', 'high', 'low', 'close', 'volume'];
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.order.channel.v1). Orders of an account: an order is an entity of its own with a client-generated id, not an operation of account management. The channel addresses orders by `account_id` and knows nothing about portfolios (now the `bond` account; paper execution). Same convention as afbws.alarm/tradeplan v2: ONE schema id per message (`afbws.order.<op>.v1`, no .request/.response/.push suffixes); the same schema is the request, its response (echoes `request_id`) and, for `list`, the server push (no `request_id`). Every operation works on a list (`items[]`, `ids[]`), refused items come back in `rejected[]`, `error` is only for a whole request. Orders are never deleted, so there is no deletion push. Account snapshots (cash, `cash_reserved`) come with the usual push of the `account` channel.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderChannelV1Message".
 */
export type OrderChannelV1Message = OrderV1List | OrderV1Place | OrderV1Cancel | OrderV1Error;
/**
 * Generated by the client: `order-<uuid>`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsOrderChannelV1_OrderId".
 */
export type AfbwsOrderChannelV1_OrderId = string;
/**
 * Request: `ids[]` (at least one) of orders. Response (same `request_id`): `items[]` — the cancelled orders — and `rejected[]` (an order that is not `open` is `conflict`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1Cancel".
 */
export type OrderV1Cancel = {
  channel: 'order';
  schema: 'afbws.order.cancel.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request only.
   *
   * @minItems 1
   */
  ids?: [AfbwsOrderChannelV1_OrderId, ...AfbwsOrderChannelV1_OrderId[]];
  /**
   * Response only.
   */
  items?: OrderV1PaperOrder[];
  /**
   * Response only.
   */
  rejected?: OrderV1Rejection[];
} & OrderV1Cancel1;
export type OrderV1Cancel1 = {
  [k: string]: unknown;
};
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.portfolio.channel.v1). Portfolios as an entity of their own: a portfolio is NOT a set of instruments (it has no manual order of bonds); it has attributes, ONE search filter, an always-linked account (chosen at creation, never changed), candidates (bonds to add / to remove), marks (viewed / not interested; a state of the portfolio with a version `rev`, not journal events) and a journal of actions. Replaces the portfolio part of afbws.bonds.channel.v1 (`portfolios`, `portfolios.set`, `portfolio`, `positions.set` are deprecated there and kept for older clients for a release window). Same convention as afbws.bonds.channel.v1: ONE schema id per message (`afbws.portfolio.<op>.v1`); the same schema is the request, its response and, where documented, the server push; a message WITHOUT `request_id` is a server push; `request_id` is required in every client request. A failed request is answered with `afbws.portfolio.error.v1`; a refused item of a batch goes to `rejected[]`. Operations: `list`, `set`, `positions.set`, `payments`, `performance`, `accounts.free`, `state`, `marks` (push only), `event`, `journal`, `review.values`. VIEW (`scope`): `user` is visible to its owner, `global` to every user with the `bonds` capability; there is no visibility tier. A `global` portfolio is written by staff only. ACCOUNT: a portfolio ALWAYS has a linked bond account (`account_id`), chosen when the portfolio is created (`account` of `set`: a new account or a free account of the owner) and never changed afterwards; the account is never detached and every portfolio has one. COMPOSITION: the bonds held on the account united with the candidates of `add` (`instrument_keys`); a bond sold down to zero leaves the portfolio and does not return to the candidates. IDENTITY: a bond is identified only by `instrument_key` (case-sensitive, never normalized). The bond data (rows, issuers, totals, payments, screener filters) have the same shapes as in afbws.bonds.channel.v1 and are referenced from there. Access requires the `bonds` capability (`forbidden`); while the backend has the channel disabled it answers `unsupported_action`. Description: AFB/docs/ws/portfolio.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Root".
 */
export type AfbwsPortfolioChannelV1_Root =
  | AfbwsPortfolioChannelV1_MsgList
  | AfbwsPortfolioChannelV1_MsgListSet
  | AfbwsPortfolioChannelV1_MsgPositionsSet
  | AfbwsPortfolioChannelV1_MsgPayments
  | AfbwsPortfolioChannelV1_MsgPerformance
  | AfbwsPortfolioChannelV1_MsgAccountsFree
  | AfbwsPortfolioChannelV1_MsgState
  | AfbwsPortfolioChannelV1_MsgMarks
  | AfbwsPortfolioChannelV1_MsgEvent
  | AfbwsPortfolioChannelV1_MsgJournal
  | AfbwsPortfolioChannelV1_MsgReviewValues
  | AfbwsPortfolioChannelV1_MsgError;
/**
 * Request is an empty command. Response and push carry `portfolios` (the caller's own, then the visible `global` ones), `bonds` (rows of every bond of every portfolio: positions and both candidate lists), `emitters` and `totals` — the same shape as `afbws.bonds.portfolios.v1`. Server push: the same body WITHOUT `request_id` to every connection that requested the list, whenever the structure changes (a portfolio is created, changed, deleted, a candidate is added or dropped, a position opens or closes) and whenever the totals change (a market snapshot, an account operation); each recipient gets its own list. Access requires the `bonds` capability (`forbidden`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgList".
 */
export type AfbwsPortfolioChannelV1_MsgList = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.list.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Response and push. The caller's own portfolios first, then the `global` ones, each group by name.
   */
  portfolios?: AfbwsPortfolioChannelV1_PortfolioRef[];
  /**
   * Response and push. Rows of the bonds of ALL listed portfolios — compositions and both candidate lists — without duplicates (`bondRow` plus the screener-table fields), so that the client draws tiles and tables without extra requests.
   */
  bonds?: AfbwsBondsChannelV1_PortfolioBondRow[];
  /**
   * Response and push. Totals of the portfolios, by portfolio id. A portfolio without read access or without held positions has no key.
   */
  totals?: {
    [k: string]: AfbwsBondsChannelV1_Totals;
  };
  /**
   * Response and push. Issuers of the bonds of `bonds` by issuer id (a string key); `{}` when no listed bond has a known issuer.
   */
  emitters?: {
    [k: string]: AfbwsBondsChannelV1_BondEmitter;
  };
};
/**
 * What the portfolio holds: which instruments are allowed, the registry of filter fields and the source of the bond data (for `bond` — the `bonds` channel). Open for additive extension.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Kind".
 */
export type AfbwsPortfolioChannelV1_Kind = 'bond';
/**
 * Who sees a portfolio. `user` — the owner only (any user with the `bonds` capability may create these). `global` — every user with the `bonds` capability; created, changed and deleted by staff only (`forbidden` otherwise). The switch of an existing portfolio between `user` and `global` is made by its owner only (`forbidden` for anybody else, staff included). There is no tier: a portfolio is visible to all or to its owner.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Scope".
 */
export type AfbwsPortfolioChannelV1_Scope = 'user' | 'global';
/**
 * Request: `portfolios[]` — upsert by `id` (an unknown id creates a portfolio with this client-generated id; the server validates it), `remove[]` — portfolios to delete; at least one of them. A portfolio has no composition and no order here: bonds come through `event` (candidates) and `positions.set` (positions). Rules: a `user` portfolio — for everybody with the `bonds` capability; `global` — staff only (`forbidden`); the switch of an existing portfolio between `user` and `global` — its owner only; a foreign `user` portfolio is `not_found`. The account is chosen once, when a portfolio is created: `account` of the item is required then — `{create}` makes a new bond account of the portfolio owner and links it, `{link}` links a free account (`accounts.free`) — and forbidden for an existing portfolio (the item goes to `rejected[]` with `validation_error`); the account is never changed or detached. When a portfolio is deleted, `close_account` chooses: close the account or leave it free. Closing an account does not sell its positions. A refused item goes to `rejected[]`, the others are applied. Response (same `request_id`): the whole current list as in `afbws.portfolio.list.v1` plus `rejected` (empty when all applied). The other connections of the owner (and, for a `global` portfolio, of everybody who requested the list) get the `list` push.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgListSet".
 */
export type AfbwsPortfolioChannelV1_MsgListSet = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request: upserts (`portfolioEdit`). Response: the resulting list (`portfolioRef`).
   */
  portfolios?: unknown[];
  /**
   * Request. Portfolios to delete, with the fate of their accounts.
   */
  remove?: AfbwsPortfolioChannelV1_PortfolioRemove[];
  /**
   * Response only; empty when everything was applied.
   */
  rejected?: AfbwsPortfolioChannelV1_PortfolioRejection[];
  /**
   * Response only. Rows of the bonds of ALL listed portfolios — compositions and both candidate lists — without duplicates (`bondRow` plus the screener-table fields), so that the client draws tiles and tables without extra requests.
   */
  bonds?: AfbwsBondsChannelV1_PortfolioBondRow[];
  /**
   * Response only. Totals of the portfolios, by portfolio id. A portfolio without read access or without held positions has no key.
   */
  totals?: {
    [k: string]: AfbwsBondsChannelV1_Totals;
  };
  /**
   * Response only. Issuers of the bonds of `bonds` by issuer id (a string key); `{}` when no listed bond has a known issuer.
   */
  emitters?: {
    [k: string]: AfbwsBondsChannelV1_BondEmitter;
  };
};
/**
 * not_found: unknown portfolio id, or a personal portfolio of somebody else (its existence is not revealed); forbidden: no `bonds` capability, or the caller may not write this portfolio (a `global` one is written by staff only, a `user` one by its owner only); validation_error: the request is well-formed but wrong (no filter for `candidate.add_filtered` / `review.done`, an unknown, busy or foreign account to link, `account` missing on create or given for an existing portfolio, a name missing on create, an invalid filter); limit: the whole mass add would exceed `bonds.max_portfolio_members` (the message says how many bonds are over); invalid_schema: the message does not match the protocol schema.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_ErrorCode".
 */
export type AfbwsPortfolioChannelV1_ErrorCode =
  'not_found' | 'forbidden' | 'validation_error' | 'limit' | 'invalid_schema';
/**
 * Same as `afbws.bonds.positions.set.v1`, now on this channel. Request: `id` (portfolio id), `targets[]` (1..200, target quantity per instrument key). Each row is executed separately on the account linked to the portfolio (see afbws.account.channel.v2): delta > 0 is an emulated `buy`, delta < 0 a `sell`, both at LAST MOEX; partial success. Response (same `request_id`): `item` — the account snapshot after the edit — and `rejected[]` (empty when all went through). A whole-request failure is `afbws.portfolio.error.v1` (unknown portfolio: `not_found`; a portfolio the caller may not write: `forbidden`). Side effects on the journal made by the backend (source `system`): a position that opens on a bond of `add` drops it from the candidates (`candidate.drop`, cause `bought`); a position that closes on a bond of `remove` drops it (cause `sold`); a bond sold down to zero leaves the portfolio. After the edit the owner receives the `afbws.account.list.v2` push for `bond`, and the `list` and `state` pushes of this channel.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgPositionsSet".
 */
export type AfbwsPortfolioChannelV1_MsgPositionsSet = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.positions.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request only: portfolio id.
   */
  id?: string;
  /**
   * Request only.
   *
   * @minItems 1
   * @maxItems 200
   */
  targets?: [
    {
      instrument_key: AfbwsCommonV1_InstrumentKey;
      /**
       * Target quantity (not a delta); 0 closes the position.
       */
      quantity: number;
    },
    ...{
      instrument_key: AfbwsCommonV1_InstrumentKey;
      /**
       * Target quantity (not a delta); 0 closes the position.
       */
      quantity: number;
    }[]
  ];
  item?: AccountV2Snapshot6;
  /**
   * Response only.
   */
  rejected?: {
    instrument_key: AfbwsCommonV1_InstrumentKey;
    /**
     * no_last_price: no known LAST MOEX; no_fx: no exchange rate to the base currency; insufficient_cash: not enough money for a buy; not_in_set: the bond is neither held nor a candidate of `add` of the portfolio; not_supported: instrument class has no provider; forbidden: not allowed for the caller.
     */
    reason: 'no_last_price' | 'no_fx' | 'insufficient_cash' | 'not_in_set' | 'not_supported' | 'forbidden';
  }[];
};
/**
 * Replaces `afbws.bonds.portfolio.v1`. Request: `id`. Response: the same `id` and `payments` — the table of the future payments of the positions of the linked account (`paymentsTable`); the portfolio itself and its totals are in `list`, received payments and the operation journal in `journal` and in the account log. A portfolio without held positions has an empty table. Server push: the same body WITHOUT `request_id` once per market snapshot and after each account change — to the connections that requested a portfolio last (the subscription is to the LAST requested id of the connection). Unknown or foreign `user` id — `not_found`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgPayments".
 */
export type AfbwsPortfolioChannelV1_MsgPayments = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.payments.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id (request, response and push).
   */
  id: string;
  payments?: AfbwsBondsChannelV1_PaymentsTable2;
};
/**
 * Request: `id`. Response and push: `id`, `metrics`, `history`, `forecast`. All money is rubles of the account (the account base currency is RUB), yields are percent per year, a year is 365 days. Metrics come from the account journal replayed in order: income = coupons + accrued interest received on sales - accrued interest paid on purchases (the accrued interest paid on purchase comes back with the first coupon); amortization is a return of the face value, not income; a Reconciliation (`adjustment`) is an external flow (added securities are a deposit, removed ones a withdrawal at cost). IDENTITY: `result` = `equity` - external flows (deposits minus withdrawals, Reconciliations included); `result` = `income` + `realized` + `unrealized`. `xirr_pct` is the XIRR of the account money from `formed_at`: external flows with the sign of an investor (a deposit is minus, a withdrawal plus) and the equity of today as the last positive flow; shown from the first day. `forecast.horizons`: equity after 1/3/5 years = cash now + payments up to the horizon inclusive + bonds not yet redeemed by the horizon at the current price with the current accrued interest (a redeemed bond is not counted twice, no reinvestment). RIGHTS: as `afbws.portfolio.payments.v1` — a reader of the portfolio; without the right to the account the metrics other than `formed_at` are null (`income` and `realized` 0), the tables are empty, `horizons` carry null. Server push: the same body WITHOUT `request_id` after each market snapshot cycle and after each change of the account, only when the body changed; the subscription is to the LAST requested id of the connection and is separate from the one of `payments` (the windows are open independently). Unknown or foreign `user` id — `not_found`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgPerformance".
 */
export type AfbwsPortfolioChannelV1_MsgPerformance = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.performance.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id (request, response and push).
   */
  id: string;
  /**
   * Response and push. Figures of the portfolio as of now.
   */
  metrics?: {
    /**
     * Market date YYYY-MM-DD from which the performance is counted (the formation of the portfolio account); the start of `history` and of the XIRR flows.
     */
    formed_at: string;
    /**
     * Equity now, rubles: cash plus the positions at the current price with accrued interest and the current FX rate. Null when a price or a rate of any position is unknown.
     */
    equity: number | null;
    /**
     * XIRR of the account money from `formed_at`, percent per year (external flows plus the equity of today). Null when there is no `equity`, no flows or no change of sign.
     */
    xirr_pct: number | null;
    /**
     * Income, rubles: coupons + accrued interest received on sales - accrued interest paid on purchases. Amortization is not income.
     */
    income: number;
    /**
     * Realized result of the closed part of positions (sales and redemptions against the cost), rubles, accrued interest excluded.
     */
    realized: number;
    /**
     * Unrealized result of the open positions: value at the current price minus cost, rubles. Null together with `equity`.
     */
    unrealized: number | null;
    /**
     * Total result, rubles: `income` + `realized` + `unrealized`; equals `equity` minus external flows. Null together with `equity`.
     */
    result: number | null;
    /**
     * Yield to maturity of the portfolio (`totals.ytm` of `list`), percent per year; null when it cannot be computed.
     */
    forecast_ytm_pct: number | null;
  };
  history?: AfbwsPortfolioChannelV1_PerformanceHistoryTable;
  /**
   * Response and push. Forecast of the future payments and of the equity.
   */
  forecast?: {
    months: AfbwsPortfolioChannelV1_PerformanceForecastTable;
    /**
     * Equity at the horizons of 1, 3 and 5 years (no reinvestment): cash now + payments up to the horizon inclusive + bonds not redeemed by the horizon at the current price with the current accrued interest.
     */
    horizons: {
      /**
       * Horizon in years.
       */
      years: 1 | 3 | 5;
      /**
       * Equity at the horizon, rubles; null when it cannot be computed (no price or rate).
       */
      equity: number | null;
    }[];
  };
};
/**
 * Request: `id`. Response and push: `id` and the state — `event_id` (the last journal event), `search` (the filter and the axes, null when not set), `marks` (with `rev`) and `review` ('since last time', null when there is no base). The connection is subscribed to the LAST requested `state`. Server push: the same body WITHOUT `request_id` after `search.set` and `review.done` (by any connection or by the backend) and after each market snapshot (the comparison is recomputed); marks changes are pushed by `afbws.portfolio.marks.v1` and candidate changes by `list`, not by `state`. Unknown or foreign `user` id — `not_found`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgState".
 */
export type AfbwsPortfolioChannelV1_MsgState = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.state.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id (request, response and push).
   */
  id: string;
  /**
   * Id of the last journal event of the portfolio (0 — the journal is empty); grows monotonically, the client uses it to drop stale states.
   */
  event_id?: number;
  /**
   * Search filter; null — not set (then `candidate.add_filtered` and `review.done` answer `validation_error`).
   */
  search?: AfbwsPortfolioChannelV1_Search | null;
  marks?: AfbwsPortfolioChannelV1_Marks;
  /**
   * 'Since last time'; null — there is no base yet (`review.done` was never made) or no filter.
   */
  review?: AfbwsPortfolioChannelV1_Review | null;
};
/**
 * Request: `id`, `idempotency_key` and `event` (`portfolioEvent`, one of `candidate.add`, `candidate.add_filtered`, `candidate.drop`, `mark.set`, `mark.clear`, `search.set`, `review.done`). A repeated request with the same `idempotency_key` for the same portfolio returns the result without a new journal entry. Partial success: refused bonds go to `rejected[]` with a `reason`, the others are applied. Whole-request failures: `not_found`, `forbidden` (the caller may not write the portfolio), `validation_error` (no filter for `candidate.add_filtered` / `review.done`; invalid filter), `limit` (a mass add over `bonds.max_portfolio_members` is refused whole; the message says how many bonds are over). Response (same `request_id`): `id`, `rejected` and ONE changed part, by the type of the event. `mark.set` / `mark.clear` (not written to the journal): `event_id` is null and `marks` — the marks of the portfolio with `rev`, the zone and the comparison are not recomputed. `candidate.add` / `candidate.add_filtered` / `candidate.drop`: `event_id` (the journal id of the event; unchanged when nothing was applied) and `portfolio` (`portfolioRef` after the event), no `state`. `search.set` / `review.done`: `event_id` and `state` (the zone and the comparison are recomputed only here). Pushes to the other connections: `afbws.portfolio.marks.v1` on marks, `list` on candidates, `state` on `search.set` / `review.done`. Adding a candidate starts the background preparation of the bond data.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgEvent".
 */
export type AfbwsPortfolioChannelV1_MsgEvent = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.event.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id.
   */
  id: string;
  /**
   * Request only. Client-generated key of the action (e.g. uuid4); a repeat with the same key is not applied twice.
   */
  idempotency_key?: string;
  /**
   * Request only.
   */
  event?:
    | {
        type: 'candidate.add';
        /**
         * Target list.
         */
        list: 'add' | 'remove';
        /**
         * Bonds to add (1..200).
         *
         * @minItems 1
         * @maxItems 200
         */
        instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
      }
    | {
        type: 'candidate.add_filtered';
      }
    | {
        type: 'candidate.drop';
        /**
         * Bonds to drop (1..200).
         *
         * @minItems 1
         * @maxItems 200
         */
        instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
      }
    | {
        type: 'mark.set';
        /**
         * `not_interested` includes `viewed`.
         */
        mark: 'viewed' | 'not_interested';
        /**
         * Bonds to mark (1..200).
         *
         * @minItems 1
         * @maxItems 200
         */
        instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
      }
    | {
        type: 'mark.clear';
        /**
         * Bonds to clear (1..200).
         *
         * @minItems 1
         * @maxItems 200
         */
        instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
      }
    | {
        type: 'search.set';
        filter: AfbwsBondsChannelV1_ScreenerFilters1;
        view: AfbwsPortfolioChannelV1_SearchView;
      }
    | {
        type: 'review.done';
      };
  /**
   * Response only. Id of the journal event written by the request (the last one when nothing was applied); null for `mark.set` / `mark.clear`, which are not written to the journal.
   */
  event_id?: number | null;
  portfolio?: AfbwsPortfolioChannelV1_PortfolioRef1;
  state?: AfbwsPortfolioChannelV1_PortfolioState;
  /**
   * Response only; empty when all bonds were applied.
   */
  rejected?: AfbwsPortfolioChannelV1_ItemRejection[];
  marks?: AfbwsPortfolioChannelV1_Marks1;
};
/**
 * Why one bond of an `event` was refused (the others are applied, partial success). held: `candidate.add` into `add` for a bond that already has a position on the portfolio account (it is in the portfolio already); not_held: `candidate.add` into `remove` for a bond without a position; in_list: the bond is already a candidate in the same list; unknown: the instrument key is not in the bond directory, or `candidate.drop` / `mark.clear` for a bond that has no such candidate / mark; default_in_public: a `category=default` bond cannot be a candidate of a `global` portfolio; limit: the portfolio is full (positions + `add` candidates reached `bonds.max_portfolio_members`) — for a single-item add; a mass add over the limit is refused whole with the error `limit`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Reason".
 */
export type AfbwsPortfolioChannelV1_Reason =
  'held' | 'not_held' | 'in_list' | 'unknown' | 'default_in_public' | 'limit';
/**
 * Request: `id`, `before` (cursor, omitted — from the newest), `limit` (1..200, omitted — the server default). Response: `items` — ONE feed from newer to older, merged by the server from the events of the portfolio (`kind: portfolio`) and the operations of the linked account (`kind: account`, only for the time the account was linked to this portfolio), and `next` — the cursor of the next page (`before` of the next request), null when the feed ends. The cursor is opaque: the client only passes it back. Unknown or foreign `user` id — `not_found`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgJournal".
 */
export type AfbwsPortfolioChannelV1_MsgJournal = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.journal.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id.
   */
  id: string;
  /**
   * Request only. Opaque cursor from `next`; omitted — the first page.
   */
  before?: string;
  /**
   * Request only.
   */
  limit?: number;
  /**
   * Response only. Newest first.
   */
  items?: AfbwsPortfolioChannelV1_JournalItem[];
  /**
   * Response only. Cursor of the next page; null — no more.
   */
  next?: string | null;
};
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_JournalItem".
 */
export type AfbwsPortfolioChannelV1_JournalItem =
  | {
      kind: 'portfolio';
      /**
       * Order of the events: the source of truth (`at` is for display only).
       */
      event_id: number;
      /**
       * Time of the event, ISO 8601 UTC with milliseconds; for display.
       */
      at: string;
      /**
       * Event type: `portfolio.create`, `portfolio.update`, `account.link` (at portfolio creation and at migration), `candidate.add`, `candidate.drop`, `mark.set`, `mark.clear`, `search.set`, `review.done`. Open for additive extension: a client shows an unknown type as a generic row.
       */
      type: string;
      /**
       * user: an action of a user; system: made by the backend (for example `candidate.drop` after a purchase or a sale); migration: made by the upgrade that created the portfolio from a bond set.
       */
      source: 'user' | 'system' | 'migration';
      /**
       * Who made it; null for `system` and `migration`.
       */
      actor: {
        /**
         * Display name of the user; null — unknown (e.g. deleted).
         */
        name: string | null;
      } | null;
      /**
       * Event data by `type` (for example `{list, instrument_keys[]}` for `candidate.add`, `{instrument_keys[], cause: removed|bought|sold}` for `candidate.drop`, `{account_id, created}` for `account.link`). Open object: its form is described in AFB/docs/ws/portfolio.md.
       */
      payload: {};
    }
  | {
      kind: 'account';
      op: AfbwsAccountChannelV2_AccountOp1;
    };
/**
 * Request: `id`. Response (same `request_id`): `at` (time of the base, null — there is no base), `view` (the axes `search.view` at the moment of the base, null — there were none or no base) and `values` — for each bond of the portfolio at that moment (held ∪ candidates of `add`, in the zone or not) the values of the screener fields `view.x` / `view.y` as `[x, y]`; empty when there is no base or no axes. The client draws the 'ghost' of a bond (where it stood last time) only when its current axes equal `view`. No push: the base changes only by `review.done`; the client requests it when it opens the diagram and after its own `review.done`. Unknown or foreign `user` id — `not_found`; no `bonds` capability — `forbidden`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgReviewValues".
 */
export type AfbwsPortfolioChannelV1_MsgReviewValues = {
  [k: string]: unknown;
} & {
  channel: 'portfolio';
  schema: 'afbws.portfolio.review.values.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Portfolio id.
   */
  id: string;
  /**
   * Response only. Time of the base (ISO 8601 UTC with milliseconds); null — there is no base.
   */
  at?: string | null;
  /**
   * Response only. The axes at the moment of the base; null — none.
   */
  view?: AfbwsPortfolioChannelV1_SearchView | null;
  /**
   * Response only. `instrument_key` → `[x, y]`.
   */
  values?: {
    /**
     * [value of the x field, value of the y field] at the moment of the base; null — no value.
     *
     * @minItems 2
     * @maxItems 2
     */
    [k: string]: [number | null, number | null];
  };
};
/**
 * The account of a NEW portfolio in `set`; exactly one of the two forms. `{create}` — create a new bond account of the portfolio owner and link it; `{link}` — link a free account of the owner (see `accounts.free`: a bond account of the portfolio owner, neither linked nor closed; bonds of `add` that are already held on it are dropped from the candidates). Required when the portfolio is created (an unknown `id`); forbidden for an existing portfolio — the account is chosen once and never changed (the item goes to `rejected[]` with `validation_error`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_AccountAction".
 */
export type AfbwsPortfolioChannelV1_AccountAction =
  | {
      /**
       * Create and link a new bond account (base currency RUB).
       */
      create: {
        /**
         * Account name; omitted — the name of the portfolio.
         */
        name?: string;
      };
    }
  | {
      /**
       * Id of the free account to link.
       */
      link: string;
    };
/**
 * One action of the user on a portfolio. Candidates are a projection of the journal and `search.set` / `review.done` change the state of the portfolio, so these events are written to its journal; `mark.set` / `mark.clear` change the marks, which are a state of the portfolio, and are NOT written to the journal.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PortfolioEvent".
 */
export type AfbwsPortfolioChannelV1_PortfolioEvent =
  | {
      type: 'candidate.add';
      /**
       * Target list.
       */
      list: 'add' | 'remove';
      /**
       * Bonds to add (1..200).
       *
       * @minItems 1
       * @maxItems 200
       */
      instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
    }
  | {
      type: 'candidate.add_filtered';
    }
  | {
      type: 'candidate.drop';
      /**
       * Bonds to drop (1..200).
       *
       * @minItems 1
       * @maxItems 200
       */
      instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
    }
  | {
      type: 'mark.set';
      /**
       * `not_interested` includes `viewed`.
       */
      mark: 'viewed' | 'not_interested';
      /**
       * Bonds to mark (1..200).
       *
       * @minItems 1
       * @maxItems 200
       */
      instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
    }
  | {
      type: 'mark.clear';
      /**
       * Bonds to clear (1..200).
       *
       * @minItems 1
       * @maxItems 200
       */
      instrument_keys: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
    }
  | {
      type: 'search.set';
      filter: AfbwsBondsChannelV1_ScreenerFilters1;
      view: AfbwsPortfolioChannelV1_SearchView;
    }
  | {
      type: 'review.done';
    };
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.screener.channel.v1). Read-only access to the screener's published JSON exports (contract v1, see AFB/docs/SCREENER_RESULTS.md); the backend never opens the screener database. Same convention as afbws.market/afbws.config: ONE schema id per message (`afbws.screener.<op>.v1`, no .request/.response suffixes); the same schema is the request and its response. `request_id` is required in every client request. The only server push is `afbws.screener.participants.v1` without `request_id` (see its description); the other operations are answered on demand. A failed request is answered with `afbws.screener.error.v1`. Operations: `list` (available exports, newest first, content not read), `get` (one export by id) and `participants` (market participants snapshot: four lists now/d1/d2/w1 of derivatives with fiz/yur positions, open interest and volume, computed by the backend from market_cache). Export ids: `night:YYYY-MM-DD` (night result of a trading day), `intraday:YYYY-MM-DDTHHMM` (intraday snapshot), or the aliases `latest` (newest night export) and `intraday_latest` (newest intraday snapshot). Access requires the `screener` capability of the user's role; otherwise `forbidden`. The exported document is intentionally an open object: only `contract_version` is relied upon; the screener's fields (signals, reliability, models, errors) evolve and are described in AFB/docs/SCREENER_RESULTS.md. A document with an unsupported `contract_version` is answered with `unsupported_action`. See AFB/docs/ws/screener.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerChannelV1Message".
 */
export type ScreenerChannelV1Message = ScreenerV1List | ScreenerV1Get | ScreenerV1Participants | ScreenerV1Error;
/**
 * Request carries only optional filters. Response carries `items` (newest first) and the ids of the newest exports: `latest` (newest night export) and `intraday_latest` (newest intraday snapshot), each null when there is none. Both are computed from file names, not from the screener's latest*.json copies.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1List".
 */
export type ScreenerV1List = {
  [k: string]: unknown;
} & {
  channel: 'screener';
  schema: 'afbws.screener.list.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request: only exports of this kind.
   */
  kind?: 'night' | 'intraday';
  /**
   * Request: at most this many newest items.
   */
  limit?: number;
  /**
   * Response only.
   */
  items?: AfbwsScreenerChannelV1_ListItem[];
  /**
   * Response only.
   */
  latest?: string | null;
  /**
   * Response only.
   */
  intraday_latest?: string | null;
};
/**
 * Concrete export id: `night:YYYY-MM-DD` or `intraday:YYYY-MM-DDTHHMM` (trading day and MSK moment, no separators in the time).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsScreenerChannelV1_ExportId".
 */
export type AfbwsScreenerChannelV1_ExportId = string;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsScreenerChannelV1_ExportKind".
 */
export type AfbwsScreenerChannelV1_ExportKind = 'night' | 'intraday';
/**
 * Request carries `id` (export id or alias). Response echoes the concrete `id` (aliases resolved) and `kind`, and carries `document`: the export content as is (contract v1), an open object. Unknown export: error `not_found`; malformed id: `invalid_schema`; unreadable file: `internal_error`; unsupported `contract_version`: `unsupported_action`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1Get".
 */
export type ScreenerV1Get = {
  [k: string]: unknown;
} & {
  channel: 'screener';
  schema: 'afbws.screener.get.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Request: export id or alias. Response: concrete export id.
   */
  id: string;
  /**
   * Response only.
   */
  kind?: 'night' | 'intraday';
  /**
   * Response only. Screener export content as is; see AFB/docs/SCREENER_RESULTS.md.
   */
  document?: {
    contract_version?: number;
    [k: string]: unknown;
  };
};
/**
 * Request is an empty command (no parameters in this version; `request_id` is required). Response carries `received_at`, `tz`, `collections`, `derivatives` (reference table) and `lists` (four columnar snapshots: now, d1, d2, w1). Server push: after each refresh of the FORTS positions (about every 5 minutes) the backend sends the same message with the full body and WITHOUT `request_id` to every connection that has requested `participants` at least once; there is no unsubscribe, the subscription ends with the connection. Access: tier `manager` or `user`, otherwise `forbidden`. Non-manager sees only derivatives visible to their tier.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1Participants".
 */
export type ScreenerV1Participants = {
  [k: string]: unknown;
} & {
  channel: 'screener';
  schema: 'afbws.screener.participants.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Response only.
   */
  received_at?: string;
  /**
   * Response only. Time zone of asof, e.g. Europe/Moscow.
   */
  tz?: string;
  /**
   * Response only.
   */
  collections?: ScreenerV1ParticipantsCollection[];
  derivatives?: ScreenerV1ParticipantsDerivatives;
  /**
   * Response only.
   */
  lists?: ScreenerV1ParticipantsList[];
};
/**
 * Same list and order as afbws.instrument.channel.v2 favoriteColor (kept in lockstep; no cross-reference on purpose).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsScreenerChannelV1_FavoriteColor".
 */
export type AfbwsScreenerChannelV1_FavoriteColor =
  'yellow' | 'red' | 'blue' | 'green' | 'gray' | 'orange' | 'cyan' | 'purple' | 'pink' | 'teal';
/**
 * Export id or alias: `latest` (newest night export) / `intraday_latest` (newest intraday snapshot).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsScreenerChannelV1_ExportRef".
 */
export type AfbwsScreenerChannelV1_ExportRef = string;
/**
 * Negotiated via auth.support/auth_ok.support (capability id afbws.tradeplan.channel.v2). Same convention as afbws.alarm/account/market v2: ONE schema id per message (`afbws.tradeplan.<op>.v2`, no .request/.response/.push suffixes); the same schema is the request and its response (a response echoes `request_id`), and the server push `sync` is the same kind of message without `request_id`. Collections are arrays (`items[]`, `ids[]`, `instrument_keys[]`), so bulk operations are single messages; per-plan failures of a batch come back in `rejected[]`, `error` is only for a whole request. There is no separate `get`: use `list` with `ids`. Two plan shapes: `planInput` (what the client sends in `set` — the plan the user edits, NOT server-owned fields) and `planItem` (what the server returns — the stored plan minus `delivery_at`/`archived_components`/`archived_at`/`editor`, plus `instrument_missing`). Both are projections of the AFB-internal storage schema `../tradeplan.v2.json` (afb.tradeplan.v2), which stays the single source for the condition vocabulary; this channel schema is strict (additionalProperties:false) and carries no legacy forms: `leg_id` is never the synthetic `legacy:{role}:{index}`, `op` is mandatory on every condition, `schema` is mandatory, `instrument_key` is mandatory on input and on output. See AFB/docs/ENTITY_WS_PROTOCOL.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanChannelV2Message".
 */
export type TradeplanChannelV2Message =
  | TradeplanV2List
  | TradeplanV2Set
  | TradeplanV2Delete
  | TradeplanV2Archive
  | AfbwsTradeplanChannelV2_Annotate
  | TradeplanV2Sync
  | TradeplanV2Error;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_ConditionOp".
 */
export type TradeplanV2_ConditionOp =
  'touch' | 'above' | 'below' | 'crosses_above' | 'crosses_below' | 'crossing' | 'breakout' | 'breakdown';
/**
 * `condition.v1.json#/$defs/immediateExpr` (market entry) is valid only on an entry leg — enforced after compilation by deal.v2.json/BF, not here, same as the rest of this schema's left/right pairing.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_ConditionLeft".
 */
export type TradeplanV2_ConditionLeft =
  ConditionV1_PriceExpr | ConditionV1_IndicatorExpr | ConditionV1_DatasetExpr | ConditionV1_ImmediateExpr;
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_ConditionRight".
 */
export type TradeplanV2_ConditionRight =
  ConditionV1_RightConst | ConditionV1_IndicatorExpr | ConditionV1_DatasetExpr | TradeplanV2_PrimitiveRef;
/**
 * Free-form text of the student explaining why the plan was built (at most 4000 characters). `null`/absent = no description. Frontend readers: plan editor, plan description window.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_PlanDescription".
 */
export type TradeplanV2_PlanDescription = string | null;
/**
 * Drawn shape. `points`: arrow/line/rect/ellipse - 4 numbers (x1,y1,x2,y2), text - 2 numbers (x,y), freehand - flat x,y list of at most 2000 numbers. `text` is present only for kind=text.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_AnnotationShape".
 */
export type TradeplanV2_AnnotationShape = {
  [k: string]: unknown;
} & {
  id: string;
  kind: 'arrow' | 'line' | 'rect' | 'ellipse' | 'freehand' | 'text';
  /**
   * Same list and order as afbws.catalog.channel.v1 (kept in lockstep; no cross-reference on purpose).
   */
  color: 'yellow' | 'red' | 'blue' | 'green' | 'gray' | 'orange' | 'cyan' | 'purple' | 'pink' | 'teal';
  width: number;
  dash: 'solid' | 'dashed' | 'dotted';
  /**
   * @minItems 2
   * @maxItems 2000
   */
  points: [number, number, ...number[]];
  /**
   * Degrees; omitted when 0.
   */
  rotation?: number;
  text?: string;
};
/**
 * Request: `ids[]` (at least one). Response (same `request_id`): `items[]` — the archived plans (status `archived`) — and `rejected[]` (a plan with a live deal that already entered a position is rejected with `conflict` and its current `item`). Exactly one of `ids` / `items`. Archival is also delivered as a single `sync` push (all archived plans in one message) to the user's other connections.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Archive".
 */
export type TradeplanV2Archive = {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.archive.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [TradeplanId, ...TradeplanId[]];
  items?: TradeplanV2PlanItem[];
  rejected?: TradeplanV2Rejection[];
} & TradeplanV2Archive1;
export type TradeplanV2Archive1 = {
  [k: string]: unknown;
};
/**
 * Request: `id` + `annotation` (annotation or null; null removes it, the client sends null when there are no shapes). Response (same `request_id`): `item` — the updated authoritative `planItem`; the user's other sessions get a `sync`. Distinguished by `item`: present => response, absent => request. Allowed in every non-archived status. Failures come as `afbws.tradeplan.error.v2`: foreign or missing plan - `not_found`, `archived` plan - `conflict`, JSON larger than 128 KB - `validation_error`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsTradeplanChannelV2_Annotate".
 */
export type AfbwsTradeplanChannelV2_Annotate = {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.annotate.v2';
  request_id: AfbwsCommonV1_RequestId;
  id?: TradeplanId;
  annotation?: TradeplanV2_Annotation | null;
  item?: TradeplanV2PlanItem;
} & AfbwsTradeplanChannelV2_Annotate1;
export type AfbwsTradeplanChannelV2_Annotate1 = {
  [k: string]: unknown;
};
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2_ExitList".
 */
export type DealV2_ExitList = {
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
  condition: DealV2_ConditionNode;
  source?: DealV2_LegSource;
}[];
/**
 * The only colour format of the style model: `#rrggbbaa`, lowercase hex, the alpha byte is mandatory (`ff` = opaque). Producers normalise `#rrggbb` to `#rrggbbff` and `rgba(r,g,b,a)` to hex with alpha `round(a*255)`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2StyleColor".
 */
export type GpV2StyleColor = string;
/**
 * Line thickness in pixels, the lightweight-charts `LineWidth` (1..4).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_StyleLineWidth".
 */
export type GpV2_StyleLineWidth = number;
/**
 * lightweight-charts `LineStyle`: 0 Solid, 1 Dotted, 2 Dashed, 3 LargeDashed, 4 SparseDotted.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_StyleLineStyle".
 */
export type GpV2_StyleLineStyle = number;
/**
 * How a non-candle series (dataset field or indicator) is drawn.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_StyleSeriesType".
 */
export type GpV2_StyleSeriesType = 'Line' | 'Area' | 'Baseline' | 'Histogram';
/**
 * Grammar: `candles` (the candle series OHLC pseudo-field; price unit, pane `price` only, at most one per preset) | `<source>.<field>` | `<source>.<field>@median(N)` | `<source>.<field>@window(N)`. `@median(N)` is the rolling median of the field in calendar days (same meaning as in afbws/market.channel.v2.json#/$defs/fieldRequest); `@window(N)` is a window of N bars of the chart period, allowed only for fields flagged `window` in `fields.v2` and mandatory for them, N in 2..`window_max_bars` (e.g. `positions.willco@window(180)`). The pattern checks the shape only; the real bounds of N and the existence of the field are enforced by the server registry.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_DatasetRef".
 */
export type GpV2_DatasetRef = string;
/**
 * AFB-side MQTT notification payload published to <topic_base>/system/<user_id> about an event of a bond the user holds in a portfolio: an offer, a maturity, an amortization, an issuer call, or a price/volume anomaly signal. Consumed by the AFB informer daemon (Telegram/email) exactly like alarm/deal/link/system/expiration notifications — informer never reads AFB settings, the recipient and channels come only from `user`. Event notices are sent at most once per (user, bond, `kind`, `stage`, event date) and not at all when the user's `bonds.notice_days` is 0; anomaly notices are not sent when `bonds.notify_anomaly` is false. NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "NotificationBondV1_Root".
 */
export type NotificationBondV1_Root = {
  [k: string]: unknown;
};
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_TpExitList".
 */
export type TradeplanV2_TpExitList = TradeplanV2_TpLeg[];

/**
 * Request: only `request_id`. Response: `items[]` — every user of the registry (logged in at least once or created by admin; no server-side filtering or paging), `tiers[]`, `capabilities[]` and `providers[]` — labels for the staff UI.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersList".
 */
export interface AccessV1UsersList {
  channel: 'access';
  schema: 'afbws.access.users.list.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Response only.
   */
  items?: AccessV1UserRow[];
  /**
   * Response only: all tiers (incl. staff) with labels.
   */
  tiers?: AccessV1TierLabel[];
  /**
   * Response only: all capabilities with labels.
   */
  capabilities?: AccessV1CapabilityLabel[];
  /**
   * Response only: authorization providers available for creating users (users.add), with labels.
   */
  providers?: AccessV1ProviderLabel[];
}
/**
 * Пользователь реестра (входил хотя бы раз или создан admin через users.add): строка `users` + вычисленные tier/capabilities и статус подписки. Только то, что показывается персоналу; даты пробного периода, первого входа, опоздания и периоды подписки остаются в базе (их использует статистика). Показываемое имя = `name` ?? `display_name` ?? `user_id`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UserRow".
 */
export interface AccessV1UserRow {
  /**
   * Непрозрачный id пользователя: `user-xxxx-xxxx-xxxx` (hex) или логин `local` (1–13 символов `[A-Za-z0-9_-]`); старые `local` `id_*` сохраняются как есть.
   */
  user_id: string;
  /**
   * Id пользователя у провайдера (GetCourse id, XL lead) — показывается персоналу вместо непрозрачного `user_id`; у `local` — null (логин = `user_id`).
   */
  external_id: string | null;
  provider: AccessV1Provider;
  /**
   * Имя, заданное персоналом; приоритетнее `display_name`; у `local` — единственное имя. null — не задано.
   */
  name: string | null;
  /**
   * Имя от провайдера (при создании / при входе); у `local` — null.
   */
  display_name: string | null;
  /**
   * Действующий tier.
   */
  tier: string;
  /**
   * Действующие capabilities: capabilities tier ∪ добавленные пользователю.
   */
  capabilities: AccessV1Capability[];
  /**
   * Capabilities, добавленные пользователю сверх tier (правятся через users.set).
   */
  personal_capabilities: AccessV1Capability[];
  /**
   * Последний вход; null — создан admin и ещё не входил.
   */
  last_seen_at: string | null;
  /**
   * Последний день льготного периода включительно; null — нет.
   */
  grace_until: null | AccessDate;
  /**
   * Статус подписки (вычисляет бэкенд), первое сработавшее в порядке active → grace → trial → ended → trial_ended → null: `active` — открыт период подписки; `grace` — идёт льготный период (`grace_until` ≥ сегодня); `trial` — идёт пробный период (этап 2ж); `ended` — периоды подписки были, открытого нет, льготы нет; `trial_ended` — пробный период был и закончился, подписки не было (этап 2ж); null — ничего из перечисленного. Фронт неизвестный статус не рисует.
   */
  subscription_status: 'active' | 'grace' | 'trial' | 'ended' | 'trial_ended' | null;
  /**
   * Статус учётной записи: `active` — обычная; `blocked` — заблокирована персоналом (`users.block`): вход запрещён, сессии удалены, счета пользователя заблокированы. Показывается бейджем в списке; удалить (`users.delete`) можно только `blocked`. Фронт неизвестный статус не рисует.
   */
  status: 'active' | 'blocked';
  /**
   * Когда статус сменился (подпись к бейджу); null — статус не менялся.
   */
  status_at: string | null;
}
/**
 * A tier and its label (for choosing a tier in the staff UI).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1TierLabel".
 */
export interface AccessV1TierLabel {
  tier: AccessTier;
  title: string;
}
/**
 * A capability and its label; the set and the labels are defined by the backend code (the frontend does not hardcode them).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1CapabilityLabel".
 */
export interface AccessV1CapabilityLabel {
  capability: AccessV1Capability;
  title: string;
}
/**
 * Провайдер авторизации и его подпись (выбор провайдера при создании пользователя); набор и подписи задаёт код бэкенда (адаптеры провайдеров).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1ProviderLabel".
 */
export interface AccessV1ProviderLabel {
  provider: AccessV1Provider;
  title: string;
}
/**
 * Запрос: `items[]` — `{provider, external_id?, name?, tier, capabilities?, password?}`. Ответ: `items[]` — строки userRow созданных пользователей (`last_seen_at` = null до первого входа; при входе пользователь получает назначенный tier). Пакет — всё или ничего: сначала все элементы проверяются у провайдера (нет пользователя у провайдера / ошибка API / нет пароля у `local` → `validation_error` с причиной), затем одна транзакция; ошибка → error с перечнем элементов и причин в `message`; неизвестный провайдер / tier, пользователь уже есть в реестре, повтор в `items` → `validation_error`. `password` в ответе и логах не появляется.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersAdd".
 */
export interface AccessV1UsersAdd {
  channel: 'access';
  schema: 'afbws.access.users.add.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Запрос: элементы usersAddItem; ответ: строки userRow.
   */
  items: [AccessV1UsersAddItem, ...AccessV1UsersAddItem[]] | [AccessV1UserRow, ...AccessV1UserRow[]];
}
/**
 * Элемент запроса users.add: пользователь провайдера `provider` с id `external_id` (`user_id` нового пользователя присваивает бэкенд, не клиент).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersAddItem".
 */
export interface AccessV1UsersAddItem {
  /**
   * Authorization provider (adapter) id: who authenticates the user and supplies its groups, e.g. `getcourse`, `local`. An open set defined by the backend's adapters, not an enum.
   */
  provider: string;
  /**
   * Для `getcourse`/`xl` обязателен (нет → `validation_error` бэкенда): id пользователя у провайдера (`getcourse` — id в GetCourse, проверяется через API, имя берётся оттуда). Для `local` — логин (необязателен): 1–13 символов `[A-Za-z0-9_-]`, регистр значим; занятый `user_id` → `validation_error`; не задан — `user_id` = `user-xxxx-xxxx-xxxx`, он же логин входа.
   */
  external_id?: string;
  /**
   * Имя, заданное персоналом (приоритетнее имени от провайдера); нет ключа — не задано.
   */
  name?: string;
  /**
   * Tier name (axis 1 of the access model): who the user is. An open set defined by DATA (rows of the backend's `tiers` table: e.g. `admin`, `manager`, `user`, `guest`, a new subscription tier `lite`), NOT an enum: a new tier needs no protocol change. Only the staff tiers `admin` and `manager` are reserved by code (staff functions gated on the tier independently of `mode`; `admin` additionally manages tiers, their members and groups). Состав tier — таблица `tier_members` базы доступа: tier пользователя = личный → иначе по группам провайдера (старший по rank) → иначе tier по умолчанию (минимальный rank).
   */
  tier: string;
  /**
   * Capabilities, добавленные пользователю сверх tier; нет ключа — нет.
   */
  capabilities?: AccessV1Capability[];
  /**
   * Пароль входа — только для `local`, для него обязателен (проверяет сервер: не пустой, не длиннее предела). Сохраняется только хэшем; не логируется и никогда не возвращается.
   */
  password?: string;
}
/**
 * Запрос: `items[]` — `{user_id, name?, tier?, capabilities?, grace_until?, reset_password?}` (хотя бы одно поле кроме `user_id`; `reset_password: true` — сброс пароля `local`, staff). Поле `tier` хотя бы в одном элементе от не-admin → error `forbidden`; неизвестный tier / снятие последнего `admin` → `validation_error`. Ответ: `items[]` — обновлённые строки userRow. Пакет — всё или ничего: все элементы проверяются до записи, одна транзакция; ошибка → error с перечнем `user_id` и причин в `message`; повтор `user_id` в `items` → `validation_error`. Понижение персонала до не-персонала (`tier`), у которого есть публичные строки, → `validation_error` «сначала передайте публичные сущности» (см. `users.transfer`). `user_id` — только из реестра пользователей.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersSet".
 */
export interface AccessV1UsersSet {
  channel: 'access';
  schema: 'afbws.access.users.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Запрос: элементы usersSetItem; ответ: строки userRow.
   */
  items: [AccessV1UsersSetItem, ...AccessV1UsersSetItem[]] | [AccessV1UserRow, ...AccessV1UserRow[]];
}
/**
 * Запрос: `items[]` — `{user_id}`. Ответ: `items[]` — `{user_id}` удалённых. Удаляются только пользователи в статусе `blocked` и не персонал, иначе `validation_error` с причиной. Удаляются запись реестра, личное членство в tier, добавленные capabilities и ВСЕ данные пользователя каскадом (счета с журналом, планы, сделки, алармы, примитивы, наборы данных, личные настройки); периоды подписки удаляются вместе с пользователем (статистика конверсии его больше не учитывает); журнал действий (событие `delete`) остаётся; у `local` удаляется и учётная запись входа (вход невозможен). Если у пользователя есть сделки не в терминальном статусе (закрытие при блокировке ещё не исполнено в BF) → error `conflict`, количество сделок в `message`; операцию можно повторить позже. Пользователь внешнего провайдера после удаления может снова войти и появится заново по общим правилам. Нельзя удалить себя и последнего `admin` → `validation_error`. Пакет — всё или ничего; неизвестный `user_id` / повтор в `items` → `validation_error`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersDelete".
 */
export interface AccessV1UsersDelete {
  channel: 'access';
  schema: 'afbws.access.users.delete.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Запрос: кого удалить; ответ: удалённые.
   *
   * @minItems 1
   */
  items: [AccessV1UsersDeleteItem, ...AccessV1UsersDeleteItem[]];
}
/**
 * Элемент запроса и ответа users.delete.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1UsersDeleteItem".
 */
export interface AccessV1UsersDeleteItem {
  user_id: string;
}
/**
 * Запрос: `items[]` — `{user_id, blocked}`. Ответ: `items[]` — обновлённые строки userRow. Права: операция доступна персоналу (admin и manager); manager блокирует и разблокирует только не-персонал, admin — не-персонал и manager; admin не блокирует никто. Нарушение прав (manager → manager) → error `forbidden`; цель admin, повтор `user_id` в `items` или неизвестный `user_id` → `validation_error`. Пакет — всё или ничего: все элементы проверяются до записи, одна транзакция. `blocked: true`: `status = blocked`, счета пользователя (кроме `closed`) переходят в `blocked` (см. afbws.account.channel.v2), записывается событие `block`, сессии пользователя удаляются и его открытые WS закрываются кодом 4001 (`unauthorized`), затем для каждой живой сделки (`published | active | paused`) подаётся та же команда закрытия, что и «Закрыть» пользователя (виртуальная — по последней цене, реальная — команда в BF); ответ не ждёт исполнения в BF. Вход по HTTP (`/auth/login`, `/auth/link`) заблокированному отвечает 403, `afbws.auth.v1` не меняется. `blocked: false`: `status = active`, записывается событие `unblock`; счета остаются `blocked` — пользователь разблокирует их сам (`afbws.account.set.v2`). Повторная блокировка заблокированного и разблокировка активного — без ошибки и без события (идемпотентно).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccessChannelV1_UsersBlock".
 */
export interface AfbwsAccessChannelV1_UsersBlock {
  channel: 'access';
  schema: 'afbws.access.users.block.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Запрос: элементы usersBlockItem; ответ: строки userRow.
   */
  items:
    | [AfbwsAccessChannelV1_UsersBlockItem, ...AfbwsAccessChannelV1_UsersBlockItem[]]
    | [AccessV1UserRow, ...AccessV1UserRow[]];
}
/**
 * Элемент запроса users.block: `blocked: true` — заблокировать, `false` — разблокировать.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccessChannelV1_UsersBlockItem".
 */
export interface AfbwsAccessChannelV1_UsersBlockItem {
  user_id: string;
  blocked: boolean;
}
/**
 * Запрос: `from_user_id`, `to_user_id`. Ответ: те же поля + `count` — число переданных строк. Только admin (иначе error `forbidden`). Получатель — персонал (admin или manager), `status = active`, не тот же пользователь; иначе `validation_error`; неизвестный `user_id` → `validation_error`. Передаются все публичные строки `from_user_id`: подборки (`user_set` global) и публичные портфели (вместе со своим облигационным счётом), общие индикаторы, наборы данных, пресеты и стили примитивов. Одна транзакция. Конфликт имён у получателя (там, где имя уникально в пределах владельца) → error `conflict` с перечнем имён в `message`, ничего не передано. Используется диалогом понижения персонала: сначала `users.transfer`, затем `users.set` с `tier`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccessChannelV1_UsersTransfer".
 */
export interface AfbwsAccessChannelV1_UsersTransfer {
  channel: 'access';
  schema: 'afbws.access.users.transfer.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Чьи публичные сущности передаются.
   */
  from_user_id: string;
  /**
   * Кому передаются.
   */
  to_user_id: string;
  /**
   * Только в ответе: число переданных строк.
   */
  count?: number;
}
/**
 * Запрос: только `request_id`. Ответ: `trial` — новое состояние пробного периода (как access.trial); затем пуш afbws.auth.v1. Пробный период включается один раз: `trial_started_on` = сегодня, `trial_ends_on` = сегодня + `trial_days` − 1. Недоступен → error `validation_error` «Пробный период недоступен».
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1TrialStart".
 */
export interface AccessV1TrialStart {
  channel: 'access';
  schema: 'afbws.access.trial.start.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Только в ответе.
   */
  trial?: null | AccessTrialAvailable | AccessTrialActive;
}
/**
 * Пробный период доступен: пользователь может включить его сам (afbws.access.trial.start.v1).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessTrialAvailable".
 */
export interface AccessTrialAvailable {
  state: 'available';
  /**
   * Срок пробного периода в днях (`trial_days` политики tier).
   */
  days: number;
}
/**
 * Пробный период идёт.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessTrialActive".
 */
export interface AccessTrialActive {
  state: 'active';
  /**
   * Дата YYYY-MM-DD в поясе сервера; действует до конца указанного дня (до 00:00 следующего дня пояса сервера).
   */
  ends_on: string;
  /**
   * `ends_on` − сегодня + 1; меняется в полночь пояса сервера.
   */
  days_left: number;
}
/**
 * Request: only `request_id`. Response: `tiers[]` — every non-staff tier with its policy.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1PolicyGet".
 */
export interface AccessV1PolicyGet {
  channel: 'access';
  schema: 'afbws.access.policy.get.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Response only: every tier except `admin`/`manager`.
   */
  tiers?: AccessV1PolicyRow[];
}
/**
 * Mode policy of one tier (afbws.access.policy.*). Staff tiers (`admin`, `manager`) have no policy and are not listed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1PolicyRow".
 */
export interface AccessV1PolicyRow {
  tier: AccessTier;
  title: string;
  rank: number;
  /**
   * Mode policy; null — always `full` with its own limits.
   */
  policy: null | AccessV1Policy;
}
/**
 * Политика tier (`tiers.policy` базы доступа). Набор ключей зависит от tier (этап 2ж): tier по умолчанию (гость, минимальный rank) — `trial_days`, `trial_tier`, `grace_days` (пробный и льготный периоды); прочие не-персонал — `workday`, `weekend`, `once` (окна доступа этого tier: на время окна все пользователи, кроме персонала, получают capabilities tier в объединение со своими, лимиты — tier с наибольшим rank); персонал — политики нет. Чужой для tier ключ в afbws.access.policy.set.v1 — `validation_error`, кроме `as_tier`/`workday`/`weekend` в политике гостя от фронтов до 2ж — они игнорируются. Льготный период — на tier последней подписки пользователя. `showcase` — витрина (этап 3). Tier без политики (null) — только свои capabilities и лимиты. Capability `trade` никогда не холдится.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Policy".
 */
export interface AccessV1Policy {
  /**
   * @deprecated
   * Tier name (axis 1 of the access model): who the user is. An open set defined by DATA (rows of the backend's `tiers` table: e.g. `admin`, `manager`, `user`, `guest`, a new subscription tier `lite`), NOT an enum: a new tier needs no protocol change. Only the staff tiers `admin` and `manager` are reserved by code (staff functions gated on the tier independently of `mode`; `admin` additionally manages tiers, their members and groups). Состав tier — таблица `tier_members` базы доступа: tier пользователя = личный → иначе по группам провайдера (старший по rank) → иначе tier по умолчанию (минимальный rank).
   */
  as_tier?: string;
  /**
   * Только tier по умолчанию (гость): срок пробного периода в днях (пользователь включает сам, один раз; возможности `trial_tier`); 0 или нет ключа — пробного периода нет.
   */
  trial_days?: number;
  /**
   * Tier name (axis 1 of the access model): who the user is. An open set defined by DATA (rows of the backend's `tiers` table: e.g. `admin`, `manager`, `user`, `guest`, a new subscription tier `lite`), NOT an enum: a new tier needs no protocol change. Only the staff tiers `admin` and `manager` are reserved by code (staff functions gated on the tier independently of `mode`; `admin` additionally manages tiers, their members and groups). Состав tier — таблица `tier_members` базы доступа: tier пользователя = личный → иначе по группам провайдера (старший по rank) → иначе tier по умолчанию (минимальный rank).
   */
  trial_tier?: string;
  /**
   * Только tier по умолчанию (гость): льготный период в днях после окончания подписки — пользователь работает на tier своей последней подписки; 0 или нет ключа — льготного периода нет.
   */
  grace_days?: number;
  /**
   * Только не-гость и не-персонал: окно доступа этого tier в торговый день (календарь MOEX), HH:MM в поясе `timezone` из auth; null или нет ключа — нет окна.
   */
  workday?: null | AccessV1Window;
  /**
   * Только не-гость и не-персонал: окно доступа этого tier в неторговый день (календарь MOEX), HH:MM в поясе `timezone` из auth; null или нет ключа — нет окна.
   */
  weekend?: null | AccessV1Window;
  /**
   * Только не-гость и не-персонал: разовое окно доступа этого tier (дата и время, ISO UTC, `Z`; в UI — в поясе `timezone` из auth); null или нет ключа — нет. Прошедшее окно просто не действует.
   */
  once?: null | AccessV1OnceWindow;
  showcase?: AccessV1Showcase;
}
/**
 * Daily time window, wall time in the `timezone` from auth: `from` — start, `to` — end. `to` < `from` = across midnight (e.g. 22:00-02:00).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Window".
 */
export interface AccessV1Window {
  from: string;
  to: string;
}
/**
 * Разовое окно доступа (этап 2ж): `from` — начало, `to` — конец, ISO 8601 date-time UTC; `to` > `from`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1OnceWindow".
 */
export interface AccessV1OnceWindow {
  from: string;
  to: string;
}
/**
 * Instrument showcase (stage 3): instruments of the global catalog collection `collection` work as in `full`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Showcase".
 */
export interface AccessV1Showcase {
  enabled: boolean;
  /**
   * Id of a global catalog collection; null — not chosen.
   */
  collection: string | null;
}
/**
 * Request (request-only fields): `tier` (not `admin`/`manager`), `policy` (null — no policy: always `full` with own limits). Response: as afbws.access.policy.get.v1. Unknown tier -> `not_found`; staff tier -> `validation_error`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1PolicySet".
 */
export interface AccessV1PolicySet {
  channel: 'access';
  schema: 'afbws.access.policy.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  tier?: AccessTier;
  /**
   * Request only: new policy; null — remove.
   */
  policy?: null | AccessV1Policy;
  /**
   * Response only: every tier except `admin`/`manager`.
   */
  tiers?: AccessV1PolicyRow[];
}
/**
 * Request: only `request_id`. Response: `tiers[]` — every tier incl. `admin`/`manager` (policies — afbws.access.policy.get.v1).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1TiersGet".
 */
export interface AccessV1TiersGet {
  channel: 'access';
  schema: 'afbws.access.tiers.get.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Response only.
   */
  tiers?: AccessV1TierRow[];
}
/**
 * One tier (one row of the `tiers` table without `policy`; the policy is edited by afbws.access.policy.*).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1TierRow".
 */
export interface AccessV1TierRow {
  tier: AccessTier;
  /**
   * Label shown in the staff UI.
   */
  title: string;
  /**
   * Priority when a user's groups match several tiers (higher wins); unique among tiers. `admin` = 999 and `manager` = 100 are fixed by code, other tiers 1..99 (checked by the server). The tier with the minimal rank is the default for users who are not members of any tier (personally or by group).
   */
  rank: number;
  /**
   * Subscription tier: subscription periods are logged on login, the tier counts in conversion; without a policy always `full`. Always false for `admin`/`manager`.
   */
  subscription: boolean;
  /**
   * Capabilities tier — есть у каждого члена tier; правит admin.
   */
  capabilities: AccessV1Capability[];
  limits: AccessLimits;
}
/**
 * Effective per-user limits (enforced only when ADDING objects; existing objects above a limit are never deleted or truncated). Keys mirror AFB backend/users/roles_loader.py LIMIT_KEYS.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessLimits".
 */
export interface AccessLimits {
  max_favorites_tickers: number;
  max_primitives_per_user: number;
  max_sets: number;
  max_favorite_colors: number;
  /**
   * Сколько коннекторов BF (не удалённых) может создать пользователь; создание требует capability trade. По умолчанию 2.
   */
  max_connectors: number;
  /**
   * Сколько незакрытых виртуальных счетов может иметь пользователь. По умолчанию 3.
   */
  max_virtual_accounts: number;
}
/**
 * Request: `tiers[]` — replace-all of the `tiers` table without policies: the policy of a kept tier is preserved, a new tier gets no policy (null). Invariants (checked by the server, `validation_error` with the reason in `message`): `tier` names unique; `admin` and `manager` present with their fixed `rank`/`subscription` (only `title`, `capabilities` and `limits` change); other ranks 1..99, unique; capabilities — из набора кода; a tier cannot be removed while referenced by `tier_members`/`policy.trial_tier` (the message lists the references). Response: the saved tiers, as afbws.access.tiers.get.v1.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1TiersSet".
 */
export interface AccessV1TiersSet {
  channel: 'access';
  schema: 'afbws.access.tiers.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Tier names must be unique (JSON Schema cannot express uniqueness by key — the server rejects duplicates with validation_error).
   *
   * @minItems 1
   */
  tiers: [AccessV1TierRow, ...AccessV1TierRow[]];
}
/**
 * Запрос: только `request_id`. Ответ: `groups[]`, `provider_groups[]`, `provider_groups_error`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1GroupsGet".
 */
export interface AccessV1GroupsGet {
  channel: 'access';
  schema: 'afbws.access.groups.get.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Только в ответе: группы провайдера в составе tier.
   */
  groups?: AccessV1TierGroup[];
  /**
   * Только в ответе: группы провайдеров авторизации (выбор группы во вкладке «Группы» — только из этого списка).
   */
  provider_groups?: AccessV1ProviderGroup[];
  /**
   * Response only: why provider groups could not be fetched (fully or partly); null — fetched.
   */
  provider_groups_error?: string | null;
}
/**
 * Группа провайдера в составе tier (строка `tier_members` kind=group): все члены группы получают этот tier (личный tier пользователя главнее). У группы один tier; только tier не-персонала.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1TierGroup".
 */
export interface AccessV1TierGroup {
  provider: AccessV1Provider;
  /**
   * Group id at the provider, as a string.
   */
  group_id: string;
  tier: AccessTier;
}
/**
 * Группа провайдера авторизации (выбор группы в составе tier).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1ProviderGroup".
 */
export interface AccessV1ProviderGroup {
  provider: AccessV1Provider;
  group_id: string;
  title: string;
}
/**
 * Запрос: `groups[]` — замена целиком всех строк `tier_members` kind=group (неизвестный tier / tier персонала / повтор группы → `validation_error`). Ответ: как afbws.access.groups.get.v1.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1GroupsSet".
 */
export interface AccessV1GroupsSet {
  channel: 'access';
  schema: 'afbws.access.groups.set.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Группы провайдера в составе tier, замена целиком (на (`provider`, `group_id`) — один tier, проверяет сервер).
   */
  groups: AccessV1TierGroup[];
  /**
   * Только в ответе: группы провайдеров авторизации (выбор группы во вкладке «Группы» — только из этого списка).
   */
  provider_groups?: AccessV1ProviderGroup[];
  /**
   * Response only: why provider groups could not be fetched (fully or partly); null — fetched.
   */
  provider_groups_error?: string | null;
}
/**
 * Request: `from`, `to` (dates, inclusive, in the `timezone` from auth). Response echoes `from`/`to` and carries `days[]` (oldest first, every day of the range, staff excluded) with `capabilities[]` — labels of the capabilities counted in `days[].usage` (table columns, in this order). `weeks[]` — deprecated (stage 2e frontends): one per calendar week intersecting the range, counted whole, staff included. `new_users` — users whose `first_seen_at` falls in the period; `trials_started` — users whose `trial_started_on` falls in the period; `converted` — subscription periods started in the period; `active` — `weeks[]`: users whose `last_seen_at` falls in the period; `days[]`: users whose `last_seen_at` falls in the day or who have any `action_usage` row (used or denied) for the day.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Stats".
 */
export interface AccessV1Stats {
  channel: 'access';
  schema: 'afbws.access.stats.v1';
  request_id: AfbwsCommonV1_RequestId;
  from: string;
  to: string;
  /**
   * @deprecated
   * Response only. Deprecated: read `days[]`.
   */
  weeks?: AccessV1StatsWeek[];
  /**
   * Response only (since stage 2zh): one item per day of the range, oldest first.
   */
  days?: AccessV1StatsDay[];
  /**
   * Response only (with `days`): capabilities counted in `days[].usage`, with labels, in column order.
   */
  capabilities?: AccessV1CapabilityLabel[];
}
/**
 * @deprecated
 * One calendar week of conversion statistics. Deprecated (stage 2zh): the frontend reads `days[]`; the backend keeps filling `weeks[]` for frontends of stage 2e until the release window ends.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1StatsWeek".
 */
export interface AccessV1StatsWeek {
  /**
   * Monday of the week.
   */
  week: string;
  new_users: number;
  trials_started: number;
  converted: number;
  active: number;
}
/**
 * One day of statistics; staff (admin/manager) excluded.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1StatsDay".
 */
export interface AccessV1StatsDay {
  /**
   * Day (in the `timezone` from auth).
   */
  day: string;
  /**
   * Users whose `first_seen_at` falls on the day.
   */
  new_users: number;
  /**
   * Users whose `trial_started_on` is the day.
   */
  trials_started: number;
  /**
   * Subscription periods started on the day by users known before the subscription.
   */
  converted: number;
  /**
   * Users whose `last_seen_at` falls on the day.
   */
  active: number;
  /**
   * Per capability listed in the response `capabilities[]` (zeros included): actions and users of the day.
   */
  usage: {
    [k: string]: AccessV1StatsUsage;
  };
}
/**
 * Usage of one capability's services during one day.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1StatsUsage".
 */
export interface AccessV1StatsUsage {
  /**
   * Sum of `action_usage.used` over the actions of this capability (grouping — backend code table `ACTION_CAPABILITY`).
   */
  actions: number;
  /**
   * Distinct users with at least one used action of this capability.
   */
  users: number;
}
/**
 * Answer to a request of any schema-first channel that the connection's current access (capabilities) does not allow. `channel` is the channel of the REFUSED request and `request_id` echoes it, so the per-channel request/response client rejects the pending request. `reason`: `capability` — the required capability is missing from the connection's effective capabilities, `feature` is the capability name (`dataset`, `screener`, `virtual`, ...); `showcase` — the instrument is not in the showcase; `basic` (feature not available in basic mode) and `held` (activation while the owner's objects are held) — legacy, kept for compatibility, no longer sent by the backend since stage 2е. `message` — ready-to-show text (includes when `full` becomes available, if known).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Denied".
 */
export interface AccessV1Denied {
  /**
   * Channel of the refused request.
   */
  channel: string;
  schema: 'afbws.access.denied.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * `capability` — отказ по отсутствию capability в действующих (`feature` — имя capability: `dataset`, `screener`, `virtual`, ...). `showcase` — инструмент вне витрины. `basic`/`held` — устар. (до этапа 2е): остаются в схеме для совместимости, новый бэкенд их не отправляет.
   */
  reason: 'basic' | 'showcase' | 'held' | 'capability';
  /**
   * При `reason: capability` — имя отсутствующей capability; иначе — id фичи гейта.
   */
  feature: string;
  message: string;
}
/**
 * `code` is a closed subset of common errorCode: `forbidden` (the operation is not allowed for the connection's tier: not staff / not admin), `validation_error`, `conflict` (`users.delete`: есть сделки не в терминальном статусе; `users.transfer`: конфликт имён у получателя), `not_found` (unknown user / tier), `invalid_channel`, `invalid_schema`, `internal_error`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessV1Error".
 */
export interface AccessV1Error {
  channel: 'access';
  schema: 'afbws.access.error.v1';
  request_id: AfbwsCommonV1_RequestId;
  code:
    | 'forbidden'
    | 'validation_error'
    | 'conflict'
    | 'not_found'
    | 'invalid_channel'
    | 'invalid_schema'
    | 'internal_error';
  message: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2Snapshot".
 */
export interface AccountV2Snapshot {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_CashBalance".
 */
export interface PayloadsBrokerAccounts_CashBalance {
  currency: string;
  value: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Position".
 */
export interface AfbwsAccountChannelV2_Position {
  quantity: number;
  average_price: string;
  current_price?: string | null;
  unrealized_pnl?: string | null;
  /**
   * Instrument block restored by AFB; optional.
   */
  instrument?: {};
  /**
   * Catalog instrument key (`MISX:<board>:<secid>`, case-sensitive). Filled by AFB-side accounts (`bond`); optional for broker positions.
   */
  instrument_key?: string;
  /**
   * Текущий НКД (накопленный купонный доход) за штуку в валюте инструмента (у облигаций); null/отсутствует, если неприменимо или НКД неизвестен.
   */
  accrued_int?: string | null;
  broker_ref?: {};
}
/**
 * Request (`request_id`, no `diff`): `account_id` of the caller's own account. Response (same `request_id`): `account_id`, `snapshot` (the last stored broker snapshot, with the active broker orders in `orders[]`; null — there was none), `diff` (cash and ONLY the positions that differ), `unmatched[]` (broker facts AFB could not match, same shape as payloads/broker.facts.json#/$defs/fact) and `gaps[]` (periods without broker facts). Push (the same message WITHOUT `request_id`): the same fields, sent on a new snapshot or new facts. Errors: `afbws.account.error.v2`. Bringing the account to the broker state is `afbws.account.reconcile.v2` with `source: broker`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2Broker".
 */
export interface AccountV2Broker {
  channel: 'account';
  schema: 'afbws.account.broker.v2';
  request_id?: AfbwsCommonV1_RequestId;
  account_id: AccountV2AccountId;
  /**
   * Response and push.
   */
  snapshot?: AccountV2BrokerSnapshot | null;
  /**
   * Response and push. `paper` — the AFB account, `broker` — the broker snapshot.
   */
  diff?: {
    /**
     * Money in the account base currency, decimal strings; `broker` is null when there is no snapshot.
     */
    cash: {
      paper: string;
      broker: string | null;
    };
    /**
     * Only the positions that differ.
     */
    positions: {
      instrument_key: AfbwsCommonV1_InstrumentKey;
      paper_quantity: number;
      broker_quantity: number;
      /**
       * Null — no position on this side.
       */
      paper_avg_price: string | null;
      /**
       * Null — no position on this side.
       */
      broker_avg_price: string | null;
    }[];
  };
  /**
   * Response and push.
   */
  unmatched?: PayloadsBrokerFacts_Fact[];
  /**
   * Response and push.
   */
  gaps?: {
    /**
     * ISO 8601 timestamp.
     */
    from: string;
    /**
     * ISO 8601 timestamp.
     */
    to: string;
  }[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2BrokerSnapshot".
 */
export interface AccountV2BrokerSnapshot {
  as_of: string;
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: {
    /**
     * Absent — the broker instrument is not found in the AFB catalog.
     */
    instrument_key?: string;
    broker_ref: PayloadsBrokerAccounts_BrokerRef;
    quantity: number;
    average_price: string;
  }[];
  /**
   * Active orders of the broker account, to compare with the open paper orders (afbws.order.channel.v1). Absent: the snapshot carries no orders (BF does not collect them, or the snapshot was stored before they appeared); an empty array: there are no active orders.
   */
  orders?: {
    /**
     * Absent — the broker instrument is not found in the AFB catalog.
     */
    instrument_key?: string;
    broker_ref: PayloadsBrokerAccounts_BrokerRef;
    side: 'buy' | 'sell';
    type: 'limit' | 'market';
    /**
     * Ordered number of units.
     */
    quantity: number;
    /**
     * Number of units already filled.
     */
    filled_quantity: number;
    /**
     * Order price, decimal string; absent for a market order.
     */
    price?: string;
    /**
     * ISO 8601 timestamp the order was placed at the broker.
     */
    created_at: string;
  }[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_BrokerRef".
 */
export interface PayloadsBrokerAccounts_BrokerRef {
  /**
   * BF connector/broker id (e.g. finam).
   */
  broker: string;
  /**
   * Broker-side instrument locator (e.g. TICKER@MIC); the same value deals carry as target.instrument.broker_symbol.
   */
  symbol: string;
}
/**
 * Instrument of the fact; absent when the broker does not bind the operation to an instrument.
 */
export interface PayloadsBrokerAccounts_BrokerRef1 {
  /**
   * BF connector/broker id (e.g. finam).
   */
  broker: string;
  /**
   * Broker-side instrument locator (e.g. TICKER@MIC); the same value deals carry as target.instrument.broker_symbol.
   */
  symbol: string;
}
/**
 * Response only.
 */
export interface AccountV2Snapshot1 {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * Response only.
 */
export interface AccountV2Snapshot2 {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * Request: `account_id` of the caller's own account. An `active` or `suspended` `virtual` account without history (no deals, trades, cash flows or adjustments; hidden deals count) is deleted physically. An `active` or `suspended` `virtual` account with history is CLOSED instead (`lifecycle: closed`; read-only, the history stays available, the user may reopen it with `account.set`). Closing while the account has live deals (`published | active | paused`) is `conflict`. The last virtual account can be deleted too. A `closed` or `blocked` account (ANY kind) is deleted PHYSICALLY together with its whole history (deals and the account log; plans are not tied to an account and stay); the frontend asks the user to confirm; live deals (`published | active | paused`) of the account: `conflict`; a `bond` account whose portfolio still exists: `conflict` (delete the portfolio instead — that closes its account, which can then be deleted). Response (same `request_id`): `account_id` of the deleted or closed account (the shape does not tell which; a closed account stays in `afbws.account.list.v2` with `lifecycle: closed`). Errors (`afbws.account.error.v2`): `not_found` (unknown or foreign), `not_supported` (an `active` / `suspended` account that is not a `virtual` one), `conflict` (the account has live deals). No server push (the owner receives `afbws.account.list.v2`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_Delete".
 */
export interface AfbwsAccountChannelV2_Delete {
  channel: 'account';
  schema: 'afbws.account.delete.v2';
  request_id: AfbwsCommonV1_RequestId;
  account_id: AccountV2AccountId;
}
/**
 * Response only.
 */
export interface AccountV2Snapshot3 {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * Response and push.
 */
export interface AccountV2Snapshot4 {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * A light journal of facts: rows are independent (no ids, no links between rows). Decimal strings for money and prices. ALL account money is in the account base currency, so `amount` is always in the base currency; the instrument currency appears only in `price` / `accrued_int` and, when it differs from the base one, in `fx_currency` / `fx_rate`. No spread and no fees. `kind`: deposit | withdraw (user cash movement), buy | sell (emulated at LAST MOEX, by a quantity edit or an auto-sale), coupon | amortization | redemption (income credited by the schedule), reconcile (manual or broker-sync correction, written by `afbws.account.reconcile.v2`: a position row has the NEW quantity / average price and amount 0; a cash row has no instrument_key and `amount` = new balance minus the previous one), futures_result (virtual account only: the result of a futures position reduction, see `kind`). Futures `buy` / `sell` of a virtual account move no money (`amount` = 0); the realized result is a separate `futures_result` row. `deal_id` is present on `buy` / `sell` of a deal and on `futures_result` of the execution that closes (reduces) the position; it is absent on `deposit` / `withdraw` / `reconcile`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsAccountChannelV2_AccountOp".
 */
export interface AfbwsAccountChannelV2_AccountOp {
  /**
   * ISO 8601 UTC time of the record; for an income row, the time it was credited.
   */
  ts: string;
  /**
   * Operation kind. `tax` | `commission` (bond account bound to a broker): money written off by a broker fact (negative `amount`, no `instrument_key`). `futures_result` (virtual account): `amount` is the realized result in the account base currency, signed (profit positive, loss negative); `instrument_key` is the futures contract, `quantity` is by how many units the position was reduced, `deal_id` is the deal whose execution reduced it. In the journal (`afbws.account.journal.v2`) `buy` / `sell` also describes an execution WITHOUT a deal of any account (`source`: `expiration`, `redemption`, `manual`, `migration`): `instrument_key`, `quantity`, `price` and `amount` (signed, base currency) come from the execution row.
   */
  kind:
    | 'deposit'
    | 'withdraw'
    | 'buy'
    | 'sell'
    | 'coupon'
    | 'amortization'
    | 'redemption'
    | 'reconcile'
    | 'futures_result'
    | 'tax'
    | 'commission';
  /**
   * Signed cash movement in the account BASE currency, decimal string: negative for buy / withdraw, positive for the rest. For a reconcile cash row it is the correction (new balance minus the previous one); for a reconcile position row it is 0.
   */
  amount: string;
  /**
   * Instrument key. Present for buy / sell / coupon / amortization / redemption / reconcile; absent for deposit / withdraw.
   */
  instrument_key?: string;
  /**
   * Number of units. Present together with instrument_key; for income rows it is the quantity held at the moment of crediting; for a reconcile row it is the NEW quantity of the position (a reference point, not a delta).
   */
  quantity?: number;
  /**
   * buy / sell / reconcile (position row) only: clean price per unit in the INSTRUMENT currency (decimal string); for reconcile it is the new average price.
   */
  price?: string;
  /**
   * buy / sell / reconcile (position row) only: accrued interest per unit in the INSTRUMENT currency (decimal string); for reconcile it is the new average accrued interest.
   */
  accrued_int?: string;
  /**
   * coupon / amortization / redemption only: YYYY-MM-DD payment date by the schedule (used to match the row with the schedule).
   */
  event_date?: string;
  /**
   * Present only if the instrument currency differs from the account base currency: the currency the amount was converted from / to (for a reconcile row that opens a new position — the instrument currency).
   */
  fx_currency?: string;
  /**
   * Present together with fx_currency: base-currency units per 1 unit of fx_currency (CETS LAST, decimal string). The amount in the instrument currency is amount / fx_rate (informational for a reconcile row: its amount is 0).
   */
  fx_rate?: string;
  /**
   * Deal id (`deal-xxxx-xxxx-xxxx`). Present on `buy` / `sell` of a deal and on `futures_result` of the execution that closes (reduces) the position; absent on `deposit` / `withdraw` / `reconcile`. Optional.
   */
  deal_id?: string;
  /**
   * What produced the row: `order` (execution of a paper order, see order.channel.v1; also when a broker fact replaced the paper execution), `manual` (user cash movement or reconcile), `deal` (execution of a deal), `redemption` (bond redemption), `expiration` (expiration policy), `migration` (opening row written by the migration of an old account). Optional.
   */
  source?: 'manual' | 'deal' | 'redemption' | 'expiration' | 'migration' | 'order';
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealCreated".
 */
export interface DealV2EventDealCreated {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'created';
  logged_at: string;
  data: DealV2CreatedData;
}
/**
 * Light, no snapshot: the full state arrives as `afbws.deal.record.v2`. Produced by AFB (no `at`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2CreatedData".
 */
export interface DealV2CreatedData {
  revision: number;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealAmended".
 */
export interface DealV2EventDealAmended {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'amended';
  logged_at: string;
  data: DealV2AmendedData;
}
/**
 * Light, no snapshot (state: `afbws.deal.record.v2`; BF confirmation: `accepted`/`rejected` events and `afbws.deal.outcome.v2`). Produced by AFB (no `at`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AmendedData".
 */
export interface DealV2AmendedData {
  revision: number;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealAccepted".
 */
export interface DealV2EventDealAccepted {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'accepted';
  logged_at: string;
  data: DealV2AcceptedData;
}
/**
 * BF-only fields (`broker_instrument`, `validation`, `broker_sizing`, `binding`, `target_instrument_patch`) are not forwarded.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AcceptedData".
 */
export interface DealV2AcceptedData {
  /**
   * Type of the accepted AFB command (`deal.publish`, `deal.operation`, `deal.amend`, `deal.resync`, ...).
   */
  command_type: string;
  revision?: number;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealRejected".
 */
export interface DealV2EventDealRejected {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'rejected';
  logged_at: string;
  data: DealV2RejectedData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2RejectedData".
 */
export interface DealV2RejectedData {
  /**
   * Machine-readable rejection code (BF `deal.rejected.code`).
   */
  code: string;
  /**
   * Message exactly as received from BF.
   */
  message?: string;
  /**
   * Absent for rejections not caused by an AFB command (the broker rejected the entry order).
   */
  command_type?: string;
  broker_error?: PayloadsDealRejected_BrokerError;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * Structured broker error behind the rejection. BF sends it only for USER-kind errors (those that must reach the user). Dictionary of `kind` is part of the contract: the frontend picks the user text by it. DAEMON-kind errors (unavailable, timeout, rate_limited, session_closed, trading_halted, auction_only, auth_expired) are handled by the BF daemon itself, never become a rejection and are never sent here. `native_code`/`native_message` are exactly as the broker returned them, unprocessed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsDealRejected_BrokerError".
 */
export interface PayloadsDealRejected_BrokerError {
  /**
   * BF error dictionary (USER kinds): `insufficient_funds`, `invalid_order`, `instrument_not_found`, `instrument_not_tradable`, `permission_denied`, `auth_failed`, `rejected` (broker refused for an unknown reason), `unknown`. The set may grow: a consumer MUST tolerate an unknown value (show native_message, fall back to `code`/`message`).
   */
  kind: string;
  /**
   * Broker's own error code as a string (e.g. `145`), null if the broker gave none.
   */
  native_code?: string | null;
  /**
   * Broker's own error text, unprocessed; null if none.
   */
  native_message?: string | null;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealStatusChanged".
 */
export interface DealV2EventDealStatusChanged {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'status_changed';
  logged_at: string;
  data: DealV2StatusChangedData;
}
/**
 * Deletion/archival is NOT a status: it is the `deleted` event.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2StatusChangedData".
 */
export interface DealV2StatusChangedData {
  status: DealStatus;
  execution_phase?: DealExecutionPhase;
  /**
   * Decimal string.
   */
  last_price?: string;
  /**
   * Why the deal was cancelled/paused (BF user-kind or `execution_error`, ...). Only with a cancelling status.
   */
  cancel_reason?: string;
  /**
   * Resolved order quantity (lots), fixed once by BF at entry-trigger time.
   */
  quantity?: number;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealDeleted".
 */
export interface DealV2EventDealDeleted {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'deleted';
  logged_at: string;
  data: DealV2DeletedData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2DeletedData".
 */
export interface DealV2DeletedData {
  /**
   * Archive reason: `user_delete`, `instrument_delisted`, `no_binding`, ...
   */
  reason?: string;
  archived_at?: string;
  revision?: number;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealReport".
 */
export interface DealV2EventDealReport {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'report';
  logged_at: string;
  data: DealV2ReportData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2ReportData".
 */
export interface DealV2ReportData {
  status: DealStatus;
  close_reason?: string;
  /**
   * The chart-marker source (one element per broker trade). The realized P&L is NOT here: it is `realized_pnl` of the deal record (AFB ledger).
   */
  fills?: DealV2ReportFill[];
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2ReportFill".
 */
export interface DealV2ReportFill {
  trade_id?: string;
  order_id: string;
  role: DealV2OrderRole;
  side: DealV2OrderSide;
  /**
   * Decimal string, null when unknown.
   */
  price?: string | null;
  quantity?: number;
  /**
   * ISO-8601 fill time, null for legacy BF versions.
   */
  timestamp?: string | null;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealOrdersSynced".
 */
export interface DealV2EventDealOrdersSynced {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'orders_synced';
  logged_at: string;
  data: DealV2OrdersSyncedData;
}
/**
 * Marker event: the changed orders arrive as separate order.* events and in the record.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OrdersSyncedData".
 */
export interface DealV2OrdersSyncedData {
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventDealPositionsSynced".
 */
export interface DealV2EventDealPositionsSynced {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'deal';
  event: 'positions_synced';
  logged_at: string;
  data: DealV2PositionsSyncedData;
}
/**
 * Marker event (declared by the BF protocol; current BF versions do not emit it).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2PositionsSyncedData".
 */
export interface DealV2PositionsSyncedData {
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventOrderCreated".
 */
export interface DealV2EventOrderCreated {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'order';
  event: 'created';
  logged_at: string;
  data: DealV2OrderCreatedData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OrderCreatedData".
 */
export interface DealV2OrderCreatedData {
  /**
   * BF's own client_order_id — the identity to match orders by.
   */
  order_id: string;
  side: DealV2OrderSide;
  role: DealV2OrderRole;
  quantity?: number;
  /**
   * Limit/stop price, or the average fill price once filled. Decimal string, null when unknown.
   */
  price?: string | null;
  status: DealV2OrderEventStatus;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
  /**
   * The broker's own exchange order id, when known.
   */
  broker_order_id?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventOrderFilled".
 */
export interface DealV2EventOrderFilled {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'order';
  event: 'filled';
  logged_at: string;
  data: DealV2OrderData;
}
/**
 * An order changed its status. For an execution (order.filled / order.partially_filled) AFB builds the item from its execution row (trade), not from the deal event journal: `price` (the execution price) and `filled_quantity` (the order's total executed quantity up to and including this execution) are taken from that row, `quantity` is the order's quantity, and `amount` / `fee` / `currency` are added. `order_id` keeps the earlier form (for a broker account, BF's client_order_id).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OrderData".
 */
export interface DealV2OrderData {
  /**
   * BF's own client_order_id — the identity to match orders by.
   */
  order_id: string;
  side: DealV2OrderSide;
  role: DealV2OrderRole;
  quantity?: number;
  /**
   * Limit/stop price, or the average fill price once filled. Decimal string, null when unknown.
   */
  price?: string | null;
  status: DealV2OrderEventStatus;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
  filled_quantity?: number;
  leg_index?: number;
  /**
   * Executions only (order.filled / order.partially_filled). Cash movement of this execution in the account BASE currency (`currency`), signed decimal string, the fee INCLUDED (a buy: −(cost + fee), a sell: proceeds − fee); for a futures execution it is −fee (the result moves through variation margin). Absent on other order events and on events of older AFB.
   */
  amount?: string;
  /**
   * Executions only. Commission of this execution in the account base currency (`currency`), non-negative decimal string. Absent on other order events and on events of older AFB.
   */
  fee?: string;
  /**
   * Executions only. Base currency of the account (ISO code) in which `amount` and `fee` are expressed. Present together with `amount` / `fee`.
   */
  currency?: string;
  /**
   * order.cancelled only. Why the order was cancelled (free text or a code from the source), when known. Absent on other order events and on events of older AFB.
   */
  reason?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventOrderPartiallyFilled".
 */
export interface DealV2EventOrderPartiallyFilled {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'order';
  event: 'partially_filled';
  logged_at: string;
  data: DealV2OrderData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventOrderCancelled".
 */
export interface DealV2EventOrderCancelled {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'order';
  event: 'cancelled';
  logged_at: string;
  data: DealV2OrderData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventOrderRejected".
 */
export interface DealV2EventOrderRejected {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'order';
  event: 'rejected';
  logged_at: string;
  data: AfbwsDealChannelV2_OrderRejectedData;
}
/**
 * A rejection may come before the order got an id (e.g. a virtual account posting refused for insufficient funds): then `order_id`, `side`, `role`, `quantity` are absent and `condition_id` names the leg. `order_id` keeps the form of the other order events (for a broker account, BF's client_order_id).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsDealChannelV2_OrderRejectedData".
 */
export interface AfbwsDealChannelV2_OrderRejectedData {
  /**
   * Order id, when the order had one.
   */
  order_id?: string;
  side?: DealV2OrderSide;
  role?: DealV2OrderRole;
  quantity?: number;
  /**
   * Limit/stop price of the rejected order, decimal string, when known.
   */
  price?: string | null;
  status: DealV2OrderEventStatus;
  /**
   * ISO-8601 time of the rejection.
   */
  at?: string;
  leg_index?: number;
  /**
   * The leg (condition id of the deal) the rejected order belonged to, when known.
   */
  condition_id?: string;
  /**
   * Rejection code from the source (broker code, or AFB virtual posting code such as insufficient_funds / short_not_allowed / no_fx), when known.
   */
  code?: string;
  /**
   * Human-readable rejection text from the source, when known.
   */
  message?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventPositionOpened".
 */
export interface DealV2EventPositionOpened {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'position';
  event: 'opened';
  logged_at: string;
  data: DealV2PositionData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2PositionData".
 */
export interface DealV2PositionData {
  /**
   * Symbol of the position for display/matching (the key of the client's per-deal position map): the broker symbol (`TICKER@MIC`) for a broker account, the displayed instrument ticker for a virtual account. NOT an instrument identifier — the instrument is identified by the deal's `instrument_key`.
   */
  symbol: string;
  /**
   * Signed net quantity after the change; 0 on closed.
   */
  quantity: number;
  /**
   * Decimal string, null when unknown.
   */
  average_price?: string | null;
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
  /**
   * position.closed only. Why the position was closed (the deal's close reason, e.g. take_profit / stop_loss / manual / external_close), when known. Absent on other position events and on events of older AFB.
   */
  close_reason?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventPositionChanged".
 */
export interface DealV2EventPositionChanged {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'position';
  event: 'changed';
  logged_at: string;
  data: DealV2PositionData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventPositionClosed".
 */
export interface DealV2EventPositionClosed {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'position';
  event: 'closed';
  logged_at: string;
  data: DealV2PositionData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2EventConditionTriggered".
 */
export interface DealV2EventConditionTriggered {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  category: 'condition';
  event: 'triggered';
  logged_at: string;
  data: DealV2ConditionTriggeredData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2ConditionTriggeredData".
 */
export interface DealV2ConditionTriggeredData {
  condition_id: string;
  /**
   * Decimal string, null when unknown.
   */
  price?: string | null;
  /**
   * Role of an order / of the leg whose condition fired. Superset of deal_state.v2 order.role: `external_close` is the synthetic order BF records when the position was closed outside the deal (it emits order.* for it too).
   */
  phase: 'entry' | 'stop_loss' | 'take_profit' | 'cancel_close' | 'backstop' | 'external_close';
  /**
   * ISO-8601 BF event-occurrence time (BF `at`). Absent on events produced by AFB itself.
   */
  at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccountV2Error".
 */
export interface AccountV2Error {
  channel: 'account';
  schema: 'afbws.account.error.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * The common error codes plus `insufficient_cash` (account.cash withdraw above the balance) and `limit_exceeded` (account.set: the limit of virtual accounts is reached). `forbidden`, `not_found`, `conflict` and `not_supported` are common codes.
   */
  code: AfbwsCommonV1_ErrorCode | 'insufficient_cash' | 'limit_exceeded';
  message: string;
  details?: {};
}
/**
 * Request: optional filters `ids[]` and/or `instrument_keys[]` (both = intersection; none = every alarm of the caller). Response (same `request_id`): `items[]` (afb.alarm.v2). There is no separate `get`: use `ids`. A request carrying `items` is invalid.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2List".
 */
export interface AlarmV2List {
  channel: 'alarm';
  schema: 'afbws.alarm.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [string, ...string[]];
  /**
   * @minItems 1
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  items?: AlarmV2[];
}
/**
 * The AFB alarm entity (formerly v2 of the removed afb.alarm.v1): the instrument is identified by the full composite `instrument_key` (<MIC>[:<board|market>]:<ticker>, case-sensitive, never normalized — see afbws/common.v1.json#/$defs/instrumentKey) instead of the short `ticker`. v1 (identified by the short `ticker`) has been removed together with afbws.alarm.channel.v1; this schema is the only alarm entity and also hosts the condition-tree `$defs` (alarmConditionNode, alarmIndicatorExpr) referenced by notification.alarm.v1.json. AFB-side entity, NOT an AsyncAPI wire message, never crosses the AFB<->BF channel. it is documented here (rather than only in AFB) because it shares condition.v1.json's operator vocabulary with deal.v2 and tradeplan.v2. Replaces the legacy YAML shape (condition_type/trigger_type/value_type/value/value_ref flat fields, break_up/break_down operator names) with a conditionNode. Legacy alarms are read via a lazy converter (see docs/PROTOCOL.md 'Алармы' mapping table) and rewritten in this format on next save/reactivation; the API layer only accepts/emits this format going forward. `period` is the alarm's overall computation timeframe (legacy default '10min'); when `condition` is a price candle operator, `condition.timeframe` carries the candle timeframe and by construction equals `period`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2".
 */
export interface AlarmV2 {
  schema: 'afb.alarm.v2';
  id: string;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  condition: AlarmV2_AlarmConditionNode;
  period?: ConditionV1_Timeframe;
  trigger_frequency?: 'once' | 'every_candle' | 'daily';
  status?: 'active' | 'triggered' | 'expired';
  created_at?: string;
  updated_at?: string;
  triggered_at?: string;
  delivery_at?: string;
  trigger_count?: number;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_PriceExpr".
 */
export interface ConditionV1_PriceExpr {
  source: 'price';
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_RightConst".
 */
export interface ConditionV1_RightConst {
  const: DecimalString;
}
/**
 * Right side of an alarm PRICE condition referencing a chart primitive (kinds line_enter, line_sl, line_tp, zone, trendline, plus plain line). AFB resolves it live on every tick: line* -> start.price; zone -> the border chosen by `edge`; trendline -> level_at(now) in trading time (condition_semantics.level_at). `edge` is REQUIRED when the referenced primitive is a zone (an alarm has no leg role to derive it from) and meaningless otherwise; the schema cannot see the primitive's kind, so AFB validates this. Deleting a primitive deletes the alarms that reference it (cascade, done by AFB on gp.delete).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2_AlarmPrimitiveRef".
 */
export interface AlarmV2_AlarmPrimitiveRef {
  primitive_id: string;
  edge?: 'upper' | 'lower';
}
/**
 * Unlike condition.v1.json#/$defs/indicatorExpr, only `source`+`id` are required: AFB resolves `type`/`field`/`params` from the user's saved indicator settings by `id` rather than carrying them inline.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2_AlarmIndicatorExpr".
 */
export interface AlarmV2_AlarmIndicatorExpr {
  source: 'indicator';
  id: string;
  type?: 'wma' | 'kama' | 'psar';
  field?: string;
  params?: {};
}
/**
 * Reference to a dataset series (`user_dataset`, see gp.v2.json `$defs/dataset`) usable in conditions. The series' `field` is `<source>.<name>` WITHOUT `@median`/`@window` modifiers and the pair is in AFB's condition dictionary for the instrument's market. Candles, groups and shadows are not allowed (AFB normalises a shadow to its parent series on write). Consumers other than AFB never see or need the field: BF matches the value by (dataset_id, ticker) from dataset.update.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_DatasetExpr".
 */
export interface ConditionV1_DatasetExpr {
  source: 'dataset';
  dataset_id: GpV2_DatasetId;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2Rejection".
 */
export interface AlarmV2Rejection {
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
  details?: {};
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2AckEvent".
 */
export interface AlarmV2AckEvent {
  schema: 'afb.alarm.trigger_ack.v2';
  alarm_id: string;
  triggered_at: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2AckResultItem".
 */
export interface AlarmV2AckResultItem {
  schema: 'afbws.alarm.ack_result.v2';
  alarm_id: string;
  triggered_at: string;
  status: 'ok' | 'not_found';
}
/**
 * Server-initiated; `events[]` carry the fired alarm with its authoritative afb.alarm.v2 record.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2Triggered".
 */
export interface AlarmV2Triggered {
  channel: 'alarm';
  schema: 'afbws.alarm.triggered.v2';
  /**
   * @minItems 1
   */
  events: [AlarmV2TriggerEvent, ...AlarmV2TriggerEvent[]];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2TriggerEvent".
 */
export interface AlarmV2TriggerEvent {
  schema: 'afb.alarm.trigger.v2';
  alarm_id: string;
  triggered_at: string;
  alarm: AlarmV2;
  current_price?: number;
}
/**
 * Per-item failures of a batched set/delete are reported in that response's `rejected[]`, not here.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AlarmV2Error".
 */
export interface AlarmV2Error {
  channel: 'alarm';
  schema: 'afbws.alarm.error.v2';
  request_id: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  details?: {};
}
/**
 * Request (client -> server, first message; no `user_id`): `request_id`, `support`, `version`, optional `session_id`. The session is taken from the `afb_session` cookie, or from `session_id` when the cookie is absent/invalid (iframe). `version` (frontend build) is logged for monitoring only — never parsed, compared or used to gate behaviour; all behaviour is gated on `support` alone. Response (same `request_id`): `user_id`, `name`, `timezone`, `support`, `access`, optional `password_required`; `support` — the backend's own declared afbws capability ids (not the intersection; the client computes it). Push (no `request_id`): the whole response, sent when the effective `access` of the connection changes; the client replaces its auth state (в т.ч. в полночь пояса сервера, когда меняется `trial.days_left`/`grace.days_left`, и после afbws.access.trial.start.v1).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AuthV1".
 */
export interface AuthV1 {
  channel: 'auth';
  schema: 'afbws.auth.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * afbws capability ids (x-afbws-support-id values): in a request — what the client supports; in a response/push — what the backend supports.
   */
  support: string[];
  /**
   * Request only: frontend build version, logged only.
   */
  version?: string;
  /**
   * Request only: HTTP session id, used when the cookie is unavailable.
   */
  session_id?: string;
  /**
   * Response/push only.
   */
  user_id?: string;
  /**
   * Response/push only, optional (the backend always sends it): the user's shown name — `name` set by staff ?? `display_name` from the provider ?? `user_id` (never empty). Replaces the deprecated read-only `settings.profile.name`; a rename by staff arrives as a push. Optional only for compatibility with older backends.
   */
  name?: string;
  /**
   * Response/push only, optional (absent = false): a `local` user has no password (reset by staff) and signed in with an empty one — the client must require setting a new password (REST `/auth/change-password` with an empty `current_password`) before normal work; the server sends a push without this flag once it is set.
   */
  password_required?: boolean;
  /**
   * Response/push only: IANA timezone name of the platform (market time on the frontend, e.g. `Europe/Moscow`).
   */
  timezone?: string;
  access?: Access;
}
/**
 * Three independent axes. (1) `tier` — WHO the user is (a tier name, open set defined by data; staff functions are gated on the staff tiers `admin`/`manager` only, independently of `mode`, staff is always `full`). (2) `capabilities` — ДЕЙСТВУЮЩИЕ СЕЙЧАС capabilities: готовый результат политики доступа бэкенда (tier, личные, триал/льгота/окно); фронт определяет функционал ТОЛЬКО по `capabilities` и `limits`. Real trading (`trade`) is never held because of a window, a trial or an ended subscription. (3) `mode` — DEPRECATED (этап 2е): совместимость с фронтами до 2е (`full`, если `dataset` ∈ capabilities, иначе `basic`); новый фронт не читает, удаление — после окна релизов. `trial`/`grace` — пробный и льготный периоды (бэдж в строке состояния, модалка триала, тост); `window` (необязательное) — открытое окно доступа (тосты открытия/закрытия, бэдж). When the block changes the server pushes afbws.auth.v1 (no `request_id`) with the whole new block.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "Access".
 */
export interface Access {
  tier: AccessTier;
  /**
   * Действующие сейчас capabilities (строки) — результат политики доступа бэкенда: capabilities tier (или tier, по лимитам которого пользователь работает в триале/льготе/окне) ∪ добавленные пользователю; у персонала — все capabilities кода, кроме `trade`. Значения: `trade`, `virtual`, `screener`, `dataset`, `bonds` (см. access.channel.v1.json#/$defs/capability). Фронт определяет функционал только по `capabilities` и `limits`. `local` — не назначаемая capability: бэкенд сам добавляет её локальным пользователям (provider `local`; фронт по ней показывает смену пароля).
   */
  capabilities: string[];
  limits: AccessLimits;
  mode: AccessMode;
  trial: AccessTrial;
  grace: AccessGrace;
  /**
   * Необязательное (этап 2ж; бэкенды до 2ж не отдают). Открытое сейчас окно доступа пользователя: null — окна нет; объект — открыто (`title` tier, `ends_at` ISO UTC; несколько — tier с наибольшим rank). Смена (null → объект — открыто, объект → null — закрыто) приходит пушем afbws.auth.v1 на границе окна; фронт по ней показывает тосты открытия/закрытия и бэдж в строке состояния. Функционал — по-прежнему только по `capabilities`/`limits`.
   */
  window?: null | AccessWindow;
}
/**
 * Льготный период после окончания подписки.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessGraceActive".
 */
export interface AccessGraceActive {
  /**
   * Дата YYYY-MM-DD в поясе сервера; действует до конца указанного дня (до 00:00 следующего дня пояса сервера).
   */
  ends_on: string;
  /**
   * `ends_on` − сегодня + 1; меняется в полночь пояса сервера.
   */
  days_left: number;
}
/**
 * Открытое окно доступа пользователя (этап 2ж): окно `workday`/`weekend`/`once` в политике tier, capabilities которого сейчас объединены с текущими пользователя. При нескольких открытых окнах — окно tier с наибольшим rank.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AccessWindow".
 */
export interface AccessWindow {
  /**
   * Подпись (`title`) tier открытого окна — для тостов и бэджа «<title> до HH:MM».
   */
  title: string;
  /**
   * Конец окна, ISO 8601 UTC (смежные окна слиты); фронт показывает в МСК.
   */
  ends_at: string;
}
/**
 * `unauthorized` — no valid session (close code 4001); `session_invalid` — the session exists but its access profile could not be resolved (close code 4001); `invalid_request` — the first message is not a valid auth request (close code 4000). `request_id` echoes the request's when it could be read.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AuthV1Error".
 */
export interface AuthV1Error {
  channel: 'auth';
  schema: 'afbws.auth.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code: 'unauthorized' | 'invalid_request' | 'session_invalid';
  message: string;
}
/**
 * One bond in a search result list, a portfolio tile or a favorites plaque. `coupon_kind`/`coupon_spread_pct` let the plaque draw the coupon label (`7.10%`, `key rate`, `key rate + 3.5%`, `RUONIA`) without requesting the card; the base code `coupon_benchmark` is deliberately not in the row (the label follows from `coupon_kind`). The `bond` card repeats every field of this row.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_BondRow".
 */
export interface AfbwsBondsChannelV1_BondRow {
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  secid: AfbwsBondsChannelV1_Secid;
  /**
   * Full bond name (issue title) as given by ISS; null when unknown. Shown in the list plaque; search by ISIN stays a server-side filter (`query`) and does not add it to the row.
   */
  name: string | null;
  /**
   * Short display name.
   */
  shortname: string;
  category: AfbwsBondsChannelV1_Category;
  faceunit: AfbwsBondsChannelV1_Faceunit;
  /**
   * Current face value in `faceunit` (for inflation-indexed OFZ — the daily indexed value).
   */
  facevalue: number;
  /**
   * Maturity date; null for perpetual bonds.
   */
  matdate: string | null;
  /**
   * Nearest future offer date; null when none.
   */
  offerdate: string | null;
  /**
   * Current annual coupon rate, percent of face value; null when unknown.
   */
  coupon_percent: number | null;
  /**
   * Coupon payments per year; null when unknown.
   */
  coupon_frequency: number | null;
  /**
   * Coupon type from the bond passport; `unknown` when the bond has no passport yet.
   */
  coupon_kind: 'fixed' | 'fixed_unknown' | 'key_rate' | 'ruonia' | 'cpi' | 'other_float' | 'zero' | 'unknown';
  /**
   * Spread over the floating base, percentage points; null for fixed coupons, without a passport or without a spread.
   */
  coupon_spread_pct: number | null;
  /**
   * True when only qualified investors may buy the bond.
   */
  is_qualified: boolean;
  /**
   * `active` — traded or awaiting redemption; `matured` — redeemed (returned only with `include_matured`).
   */
  lifecycle: 'active' | 'matured';
  market: AfbwsBondsChannelV1_MarketOrNull;
}
/**
 * Market block of a bond. The whole block is null outside trading and when there is no data.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Market".
 */
export interface AfbwsBondsChannelV1_Market {
  /**
   * Last (or close) price in percent of face value.
   */
  price_pct: number | null;
  /**
   * Yield to maturity or to offer, percent per year.
   */
  yield: number | null;
  /**
   * What `yield` is: `ytm` to maturity, `yto` to the nearest offer; null when there is no yield.
   */
  ytm_kind: 'ytm' | 'yto' | null;
  /**
   * Modified duration, days.
   */
  duration_days: number | null;
  /**
   * Accrued coupon interest per bond, in `faceunit`.
   */
  accint: number | null;
  /**
   * Moment of the quote (ISO 8601 with zone).
   */
  updated_at: string;
}
/**
 * Response only.
 */
export interface AfbwsBondsChannelV1_Bond {
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  secid: AfbwsBondsChannelV1_Secid;
  /**
   * ISIN; null when ISS has none.
   */
  isin: string | null;
  /**
   * Short display name.
   */
  shortname: string;
  category: AfbwsBondsChannelV1_Category;
  faceunit: AfbwsBondsChannelV1_Faceunit;
  /**
   * Current face value in `faceunit` (for inflation-indexed OFZ — the daily indexed value).
   */
  facevalue: number;
  /**
   * Maturity date; null for perpetual bonds.
   */
  matdate: string | null;
  /**
   * Nearest future offer date; null when none.
   */
  offerdate: string | null;
  /**
   * Current annual coupon rate, percent of face value; null when unknown.
   */
  coupon_percent: number | null;
  /**
   * Coupon payments per year; null when unknown.
   */
  coupon_frequency: number | null;
  /**
   * True when only qualified investors may buy the bond.
   */
  is_qualified: boolean;
  /**
   * `active` — traded or awaiting redemption; `matured` — redeemed (returned only with `include_matured`).
   */
  lifecycle: 'active' | 'matured';
  market: AfbwsBondsChannelV1_MarketOrNull;
  /**
   * Full bond name (issue title) as given by ISS; null when unknown.
   */
  name: string | null;
  /**
   * ISS bond type as is (SECTYPE/BONDTYPE text), for display.
   */
  bond_type: string | null;
  /**
   * Lot value in `faceunit` (lot size times face value) — the minimum purchase amount.
   */
  lot_value: number;
  /**
   * Coupon type (passport).
   */
  coupon_kind: 'fixed' | 'fixed_unknown' | 'key_rate' | 'ruonia' | 'cpi' | 'other_float' | 'zero' | 'unknown';
  /**
   * Base of a floating coupon as in the source (`RREFKEYR`, `RUONIA`...), also the code in `rates`; null for fixed coupons.
   */
  coupon_benchmark: string | null;
  /**
   * Spread over the base, percentage points; null when none. The card shows e.g. `key rate + 2.5`.
   */
  coupon_spread_pct: number | null;
  /**
   * How the issue ends.
   */
  redemption_kind: 'maturity' | 'put' | 'call' | 'perpetual';
  /**
   * Nearest future issuer call date; null when none.
   */
  call_date: string | null;
  /**
   * True when a future partial amortization is scheduled.
   */
  has_amortization: boolean;
  /**
   * Nearest future partial amortization date; null when none.
   */
  next_amort_date: string | null;
  /**
   * Issue size, pieces; null when unknown.
   */
  issue_size: number | null;
  /**
   * Placement date; null when unknown.
   */
  issue_date: string | null;
  /**
   * Exchange listing level; null when unknown.
   */
  list_level: number | null;
  /**
   * Exchange liquidity class: 0 low, 1 medium, 2 high; null when unknown.
   */
  liquidity_class: 0 | 1 | 2 | null;
  /**
   * The exchange marks the bond as high-risk.
   */
  high_risk: boolean;
  /**
   * The bond is on the exchange collateral (lombard) list.
   */
  is_collateral: boolean;
  /**
   * Current yield: annual coupon / (clean price + accrued interest), percent; null when there is no price or coupon. The same figure as in the screener and the portfolio position.
   */
  current_yield: number | null;
  /**
   * Liquidity over the last trading days; null while the liquidity data is not calculated.
   */
  liquidity: {
    /**
     * Average daily turnover, rubles.
     */
    value_avg: number;
    /**
     * Average daily number of trades.
     */
    numtrades_avg: number;
    /**
     * Window length in trading days.
     */
    days: number;
  } | null;
  /**
   * The issuer; null when the bond has none in the reference.
   */
  emitter: {
    /**
     * Issuer id (argument of `emitter`).
     */
    emitter_id: number;
    /**
     * Issuer name.
     */
    title: string;
    /**
     * Issuer INN.
     */
    inn: string | null;
    /**
     * Issuer rating group; null — unrated.
     */
    rating_group: AfbwsBondsChannelV1_RatingGroup | null;
    /**
     * When our collection last saw the rating group change (badge `rating changed`); null — never.
     */
    rating_changed_at: string | null;
  } | null;
  /**
   * UTC time of the passport collection step that filled the fields above; null — never (freshness of the card).
   */
  passport_at: string | null;
  /**
   * UTC time of the market-wide schedule scan (amortization, offers); null — never.
   */
  schedule_scan_at: string | null;
}
/**
 * Response only.
 */
export interface AfbwsBondsChannelV1_Schedule {
  /**
   * All known coupons, past and future, by date.
   */
  coupons: AfbwsBondsChannelV1_Coupon[];
  /**
   * All known amortizations by date.
   */
  amortizations: AfbwsBondsChannelV1_Amortization[];
  /**
   * All known offers by date.
   */
  offers: AfbwsBondsChannelV1_Offer[];
}
/**
 * One coupon of the bond schedule.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Coupon".
 */
export interface AfbwsBondsChannelV1_Coupon {
  /**
   * Payment date.
   */
  date: string;
  /**
   * Record date: a holder on this date receives the payment.
   */
  record_date: string | null;
  /**
   * Start of the coupon period.
   */
  start_date: string | null;
  /**
   * Payment per bond, in `faceunit`.
   */
  value: number | null;
  /**
   * Coupon rate for the period, percent of the face value.
   */
  value_pct: number | null;
  /**
   * Face value the coupon is calculated from (current, indexed for OFZ-IN).
   */
  facevalue: number | null;
  /**
   * True when `value`/`value_pct` is a forecast of a floating coupon: base rate set by a manager (`rates`) plus spread. False for announced coupons and for the 'last known' assumption.
   */
  projected: boolean;
}
/**
 * One amortization (partial repayment of the face value).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Amortization".
 */
export interface AfbwsBondsChannelV1_Amortization {
  /**
   * Payment date.
   */
  date: string;
  /**
   * Repaid amount per bond, in `faceunit`.
   */
  value: number | null;
  /**
   * Repaid part, percent of the initial face value.
   */
  value_pct: number | null;
}
/**
 * One offer of the bond schedule.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Offer".
 */
export interface AfbwsBondsChannelV1_Offer {
  /**
   * Offer (buyback) date.
   */
  date: string;
  /**
   * Start of the window for submitting the offer application.
   */
  window_start: string | null;
  /**
   * End of the window for submitting the offer application.
   */
  window_end: string | null;
  /**
   * Offer price, percent of face value.
   */
  price_pct: number | null;
  /**
   * Offer type as given by ISS (put/call etc.), for display.
   */
  kind: string | null;
}
/**
 * Response only.
 */
export interface AfbwsBondsChannelV1_History {
  /**
   * Fixed column order: date, close, yield_close, facevalue, volume.
   *
   * @minItems 5
   * @maxItems 5
   */
  columns: [unknown, unknown, unknown, unknown, unknown];
  /**
   * Each row has the same length and order as `columns`; a missing value is null (never NaN).
   */
  rows: (number | string | null)[][];
}
/**
 * A portfolio in a list: attributes and composition. No analytics.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PortfolioRef".
 */
export interface AfbwsBondsChannelV1_PortfolioRef {
  /**
   * Portfolio id (client-generated on create).
   */
  id: string;
  /**
   * Display name.
   */
  name: string;
  visibility: AfbwsBondsChannelV1_Visibility;
  /**
   * Opaque icon key; null — none.
   */
  icon_id: string | null;
  /**
   * Icon color; null — none.
   */
  icon_color: AfbwsBondsChannelV1_FavoriteColor | null;
  /**
   * Owner of the portfolio. An EMPTY object `{}` means the portfolio is the caller's own (personal, or public of any visibility created by the caller). For a public portfolio of somebody else (read-only for the caller; its composition can be added to one's own portfolio via `portfolios.set`) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own portfolio.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own portfolio.
     */
    tier?: string | null;
  };
  /**
   * Composition: the instrument keys of the bonds of the portfolio in display order (at most 200, no duplicates). Empty for a new portfolio.
   *
   * @maxItems 200
   */
  instrument_keys: AfbwsCommonV1_InstrumentKey[];
  /**
   * Id of the portfolio's virtual account (type `bond`, `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced), see afbws.account.channel.v2); every portfolio, personal or public, has an account once the backend has started (the owner of the account is the owner of the portfolio); null only while it has not been created yet. Not in `required`: older payloads without the field stay valid.
   */
  account_id?: string | null;
}
/**
 * One bond of a portfolio list: every field of `bondRow` (same values as in `search`, with `market`) plus the screener-table fields `current_yield`, `days_to_event`, `value_avg`, `emitter_id`, with the same values as the matching columns of a `screener` row, so that the client draws the screener table for the portfolio without extra requests. The issuer itself (title, rating) is in the `emitters` dictionary of the message by `emitter_id`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PortfolioBondRow".
 */
export interface AfbwsBondsChannelV1_PortfolioBondRow {
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  secid: AfbwsBondsChannelV1_Secid;
  /**
   * Full bond name (issue title) as given by ISS; null when unknown. Shown in the list plaque; search by ISIN stays a server-side filter (`query`) and does not add it to the row.
   */
  name: string | null;
  /**
   * Short display name.
   */
  shortname: string;
  category: AfbwsBondsChannelV1_Category;
  faceunit: AfbwsBondsChannelV1_Faceunit;
  /**
   * Current face value in `faceunit` (for inflation-indexed OFZ — the daily indexed value).
   */
  facevalue: number;
  /**
   * Maturity date; null for perpetual bonds.
   */
  matdate: string | null;
  /**
   * Nearest future offer date; null when none.
   */
  offerdate: string | null;
  /**
   * Current annual coupon rate, percent of face value; null when unknown.
   */
  coupon_percent: number | null;
  /**
   * Coupon payments per year; null when unknown.
   */
  coupon_frequency: number | null;
  /**
   * Coupon type from the bond passport; `unknown` when the bond has no passport yet.
   */
  coupon_kind: 'fixed' | 'fixed_unknown' | 'key_rate' | 'ruonia' | 'cpi' | 'other_float' | 'zero' | 'unknown';
  /**
   * Spread over the floating base, percentage points; null for fixed coupons, without a passport or without a spread.
   */
  coupon_spread_pct: number | null;
  /**
   * True when only qualified investors may buy the bond.
   */
  is_qualified: boolean;
  /**
   * `active` — traded or awaiting redemption; `matured` — redeemed (returned only with `include_matured`).
   */
  lifecycle: 'active' | 'matured';
  market: AfbwsBondsChannelV1_MarketOrNull;
  /**
   * Current yield, percent per year: annual coupon over the clean price (for a floater on the key rate/RUONIA without its own percent the coupon is the base rate + `coupon_spread_pct`). Null without a quote or without a known coupon. Same value as the `current_yield` column of `screener`.
   */
  current_yield: number | null;
  /**
   * Whole days to the nearest maturity, put or call offer; null for a perpetual bond with no event. Same value as the `days_to_event` column of `screener`.
   */
  days_to_event: number | null;
  /**
   * Average daily turnover, rubles, over the liquidity window; null while the liquidity store is empty, 0 for a bond with no trades in the window once the store is filled. Same value as the `value_avg` column of `screener`.
   */
  value_avg: number | null;
  /**
   * Exchange issuer id, the key of the `emitters` dictionary of the message; null when the issuer is unknown (a bond without a passport).
   */
  emitter_id: number | null;
}
/**
 * Portfolio totals; each figure is null when it cannot be computed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Totals".
 */
export interface AfbwsBondsChannelV1_Totals {
  /**
   * Invested amount, rubles.
   */
  invested_rub: number | null;
  /**
   * Market value, rubles.
   */
  market_value_rub: number | null;
  /**
   * Payments received, rubles.
   */
  received_rub: number | null;
  /**
   * Market-value-weighted yield, percent per year.
   */
  ytm: number | null;
  /**
   * Market-value-weighted current yield of the held positions, percent per year (coupon over clean price); null when it cannot be computed.
   */
  current_yield: number | null;
  /**
   * Market-value-weighted duration, days.
   */
  duration_days: number | null;
  /**
   * Annual coupon income at the current balance, rubles.
   */
  annual_coupons_rub: number | null;
  /**
   * Optional (both `bonds` and `portfolio` channels send it for portfolios with positions). XIRR of the portfolio account money from its formation, percent per year (see `afbws.portfolio.performance.v1`); null when it cannot be computed.
   */
  xirr_pct?: number | null;
  /**
   * Optional (both `bonds` and `portfolio` channels send it for portfolios with positions). Total result of the portfolio, rubles: income + realized + unrealized; null when the equity is unknown.
   */
  result?: number | null;
}
/**
 * Issuer entry of the `emitters` dictionary of a portfolio list (only the issuers of the listed bonds). The same fields as the `emitter` block of the bond card.
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^[0-9]+$".
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^[0-9]+$".
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_BondEmitter".
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^[0-9]+$".
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^[0-9]+$".
 */
export interface AfbwsBondsChannelV1_BondEmitter {
  /**
   * Issuer name.
   */
  title: string;
  /**
   * Issuer INN; null when unknown.
   */
  inn: string | null;
  /**
   * Issuer rating group; null — unrated.
   */
  rating_group: AfbwsBondsChannelV1_RatingGroup | null;
  /**
   * When our collection last saw the rating group change; null — never.
   */
  rating_changed_at: string | null;
}
/**
 * Response and push.
 */
export interface AfbwsBondsChannelV1_PaymentsTable {
  /**
   * @minItems 1
   */
  columns: [
    'date' | 'instrument_key' | 'kind' | 'amount' | 'amount_rub' | 'faceunit' | 'mark',
    ...('date' | 'instrument_key' | 'kind' | 'amount' | 'amount_rub' | 'faceunit' | 'mark')[]
  ];
  /**
   * Each row has the same length and column order as `columns`. `date` is YYYY-MM-DD; `kind` is `coupon` | `amortization` | `maturity` | `offer_redemption`; `faceunit` is a currency code of `#/$defs/faceunit`; `mark` is `assumed` | `projected` | null.
   */
  rows: (number | string | null)[][];
}
/**
 * A refused portfolio of `portfolios.set` (`forbidden`, `validation_error`, `not_found`). `reason` (optional, refines `code`): `no_last_price` / `no_fx` — the removal of a bond from the composition is refused because the auto-sale of the position at LAST MOEX is impossible (no known LAST / no exchange rate for the conversion). The deletion of a portfolio is unconditional: positions are not sold and prices are not needed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PortfolioRejection".
 */
export interface AfbwsBondsChannelV1_PortfolioRejection {
  /**
   * Id of the rejected item.
   */
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  /**
   * Human-readable reason.
   */
  message: string;
  /**
   * Machine-readable reason, optional. no_last_price: no known LAST MOEX (the last known one, not necessarily of today) for a position being auto-sold; no_fx: no exchange rate for the conversion. Open for additive extension.
   */
  reason?: 'no_last_price' | 'no_fx';
}
/**
 * Response only.
 */
export interface AccountV2Snapshot5 {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * A market-wide price/volume anomaly of one bond.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Signal".
 */
export interface AfbwsBondsChannelV1_Signal {
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  /**
   * Short display name.
   */
  shortname: string;
  category: AfbwsBondsChannelV1_Category;
  /**
   * Trading day of the signal.
   */
  date: string;
  /**
   * Maximum severity over `rules`.
   */
  severity: 'low' | 'medium' | 'high';
  /**
   * Triggered rules.
   *
   * @minItems 1
   */
  rules: [AfbwsBondsChannelV1_SignalRule, ...AfbwsBondsChannelV1_SignalRule[]];
  /**
   * True when the caller holds the bond in any of their portfolios.
   */
  held: boolean;
}
/**
 * One triggered anomaly rule.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_SignalRule".
 */
export interface AfbwsBondsChannelV1_SignalRule {
  /**
   * Anomaly rule code (price drop, volume spike, yield jump, G-spread jump, price below face, decline streak); an open set defined by the backend.
   */
  rule: string;
  severity: AfbwsBondsChannelV1_Severity;
  /**
   * Values that triggered the rule (observed value, threshold, baseline); keys depend on the rule.
   */
  metrics: {
    [k: string]: number | string | null;
  };
}
/**
 * An upcoming event of a bond held in the caller's portfolios, within the `notice_days` horizon.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Event".
 */
export interface AfbwsBondsChannelV1_Event {
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  /**
   * Short display name.
   */
  shortname: string;
  /**
   * The caller's portfolios holding the bond.
   */
  portfolio_ids: string[];
  kind: AfbwsBondsChannelV1_EventKind;
  /**
   * Event date.
   */
  date: string;
  /**
   * Start of the offer application window (offer only).
   */
  window_start?: string | null;
  /**
   * End of the offer application window (offer only).
   */
  window_end?: string | null;
  /**
   * Amount of the event in `faceunit` for the held quantity.
   */
  amount: number | null;
  /**
   * The same in rubles; null without FX rate.
   */
  amount_rub: number | null;
  faceunit: AfbwsBondsChannelV1_Faceunit;
  /**
   * Calendar days from today to `date`.
   */
  days_left: number;
}
/**
 * Request only.
 */
export interface AfbwsBondsChannelV1_ScreenerFilters {
  /**
   * Case-insensitive text search over secid, ISIN, bond name, issuer name and issuer INN; at least 2 characters.
   */
  query?: string;
  /**
   * Category is one of the listed; empty or absent — all.
   */
  category?: AfbwsBondsChannelV1_Category[];
  /**
   * Face value currency is one of the listed; empty or absent — all.
   */
  faceunit?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Coupon type is one of the listed; empty or absent — all.
   */
  coupon_kind?: AfbwsBondsChannelV1_CouponKind[];
  /**
   * Exchange liquidity class (0 low, 1 medium, 2 high) is one of the listed; empty or absent — all.
   */
  liquidity_class?: (0 | 1 | 2)[];
  /**
   * `true` — only bonds with a future amortization, `false` — only without; absent — any.
   */
  has_amortization?: boolean;
  /**
   * `true` — only issues of kind put or call (`redemption_kind`; the offer date may be unknown) or with an offer/call date ahead, `false` — only the others; absent — any.
   */
  has_offer?: boolean;
  /**
   * `true` — only bonds for qualified investors, `false` — only the others, `null` — any. Absent — the deprecated `include_qualified` applies (absent too — such bonds are excluded).
   */
  has_qualified?: boolean | null;
  /**
   * How the issue ends is one of the listed (`put` / `call` — the kind of the offer); empty or absent — all.
   */
  redemption_kind?: AfbwsBondsChannelV1_RedemptionKind[];
  rating_group?: AfbwsBondsChannelV1_RatingRange;
  value_avg?: AfbwsBondsChannelV1_Range;
  numtrades_avg?: AfbwsBondsChannelV1_Range1;
  price_pct?: AfbwsBondsChannelV1_Range2;
  coupon_frequency?: AfbwsBondsChannelV1_Range3;
  /**
   * Deprecated: use `category` (kept for older clients). Multi-select by category; empty or absent — all.
   */
  categories?: AfbwsBondsChannelV1_Category[];
  /**
   * Deprecated: use `faceunit` (kept for older clients). Multi-select by face value currency; empty or absent — all.
   */
  faceunits?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Deprecated: use `coupon_kind` (kept for older clients). Multi-select by coupon type; empty or absent — all.
   */
  coupon_kinds?: AfbwsBondsChannelV1_CouponKind[];
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  rating_min?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
  /**
   * Used together with `rating_group` (or deprecated `rating_min`): whether bonds of unrated issuers pass. Default true.
   */
  include_unrated?: boolean;
  ytm?: AfbwsBondsChannelV1_Range4;
  current_yield?: AfbwsBondsChannelV1_Range5;
  coupon_percent?: AfbwsBondsChannelV1_Range6;
  days_to_event?: AfbwsBondsChannelV1_Range7;
  duration_days?: AfbwsBondsChannelV1_Range8;
  /**
   * Deprecated: use `has_amortization` (kept for older clients). `with` — only bonds with a future amortization, `without` — only without; default `any`.
   */
  amortization?: 'any' | 'with' | 'without';
  /**
   * Deprecated: use `has_offer` (kept for older clients). `with` — only bonds with a future put/call offer, `without` — only without; default `any`.
   */
  offer?: 'any' | 'with' | 'without';
  /**
   * Deprecated: use `liquidity_class` (kept for older clients). Exchange liquidity classes (0 low, 1 medium, 2 high); empty or absent — all.
   */
  liquidity_classes?: (0 | 1 | 2)[];
  /**
   * Deprecated: use `value_avg` `{min}` (kept for older clients). Minimum average daily turnover, rubles, over `liquidity_days`.
   */
  min_value_avg?: number;
  /**
   * Deprecated: use `numtrades_avg` `{min}` (kept for older clients). Minimum average daily number of trades over `liquidity_days`.
   */
  min_numtrades_avg?: number;
  /**
   * Only the bonds of this issuer.
   */
  emitter_id?: number;
  /**
   * Deprecated: use `has_qualified` (kept for older clients). `true` = `has_qualified: null`; `false` or absent = `has_qualified: false`.
   */
  include_qualified?: boolean;
  /**
   * Include bonds of defaulted issuers. Default false.
   */
  include_default?: boolean;
  /**
   * Include bonds the exchange marks as high-risk. Default false.
   */
  include_high_risk?: boolean;
}
/**
 * Issuer rating group range (AAA highest ... D); bonds of unrated issuers pass only with `include_unrated` (default true).
 */
export interface AfbwsBondsChannelV1_RatingRange {
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  min?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  max?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
}
/**
 * Average daily turnover, rubles, over `liquidity_days`.
 */
export interface AfbwsBondsChannelV1_Range {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Average daily number of trades over `liquidity_days`.
 */
export interface AfbwsBondsChannelV1_Range1 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Price, percent of face value.
 */
export interface AfbwsBondsChannelV1_Range2 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Coupons per year.
 */
export interface AfbwsBondsChannelV1_Range3 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Yield, percent per year.
 */
export interface AfbwsBondsChannelV1_Range4 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Current yield, percent per year.
 */
export interface AfbwsBondsChannelV1_Range5 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Coupon rate, percent per year.
 */
export interface AfbwsBondsChannelV1_Range6 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Days to the nearest event (maturity, put or call offer).
 */
export interface AfbwsBondsChannelV1_Range7 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Modified duration, days.
 */
export interface AfbwsBondsChannelV1_Range8 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Issuer entry of the `emitters` dictionary of a screener response.
 *
 * This interface was referenced by `undefined`'s JSON-Schema definition
 * via the `patternProperty` "^[0-9]+$".
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_ScreenerEmitter".
 */
export interface AfbwsBondsChannelV1_ScreenerEmitter {
  /**
   * Issuer name.
   */
  title: string;
  /**
   * Issuer rating group; null — unrated.
   */
  rating_group: AfbwsBondsChannelV1_RatingGroup | null;
}
/**
 * Response only.
 */
export interface AfbwsBondsChannelV1_EmitterCard {
  /**
   * Exchange issuer id.
   */
  emitter_id: number;
  /**
   * Issuer name.
   */
  title: string;
  /**
   * Issuer INN; null when unknown.
   */
  inn: string | null;
  /**
   * Issuer rating group; null — unrated.
   */
  rating_group: AfbwsBondsChannelV1_RatingGroup | null;
  /**
   * Number of the issuer's active bonds (= rows of the response).
   */
  bonds_count: number;
  /**
   * Outstanding debt in rubles: sum of issue size times face value over the active bonds, currency bonds converted at the current rate. Null when it cannot be computed (a bond without issue size or without an FX rate).
   */
  outstanding_rub: number | null;
}
/**
 * A base rate for the forecast of floating coupons.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RateItem".
 */
export interface AfbwsBondsChannelV1_RateItem {
  /**
   * Base code = the bond's `coupon_benchmark` (e.g. `RREFKEYR` key rate, `RUONIA`). Case-sensitive.
   */
  code: string;
  /**
   * Name for the manager's form and the bond card.
   */
  title: string;
  /**
   * Rate, percent per year (0..100); null — not set, no forecast is built for the bonds of this base.
   */
  value_pct: number | null;
  /**
   * When the rate was last set (ISO 8601); null — never.
   */
  updated_at: string | null;
}
/**
 * A refused item of `rates.set`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RateRejection".
 */
export interface AfbwsBondsChannelV1_RateRejection {
  /**
   * Code of the refused item as sent.
   */
  code: string;
  /**
   * `unknown_code` — no such base; `invalid_value` — not a number in 0..100 (or null).
   */
  reason: 'unknown_code' | 'invalid_value';
  /**
   * Optional human-readable detail.
   */
  message?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Error".
 */
export interface AfbwsBondsChannelV1_Error {
  channel: 'bonds';
  schema: 'afbws.bonds.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
}
/**
 * A bond card: the search row plus lot attributes and the passport (coupon type, redemption kind, amortization, issue, liquidity, issuer).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Bond".
 */
export interface AfbwsBondsChannelV1_Bond1 {
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  secid: AfbwsBondsChannelV1_Secid;
  /**
   * ISIN; null when ISS has none.
   */
  isin: string | null;
  /**
   * Short display name.
   */
  shortname: string;
  category: AfbwsBondsChannelV1_Category;
  faceunit: AfbwsBondsChannelV1_Faceunit;
  /**
   * Current face value in `faceunit` (for inflation-indexed OFZ — the daily indexed value).
   */
  facevalue: number;
  /**
   * Maturity date; null for perpetual bonds.
   */
  matdate: string | null;
  /**
   * Nearest future offer date; null when none.
   */
  offerdate: string | null;
  /**
   * Current annual coupon rate, percent of face value; null when unknown.
   */
  coupon_percent: number | null;
  /**
   * Coupon payments per year; null when unknown.
   */
  coupon_frequency: number | null;
  /**
   * True when only qualified investors may buy the bond.
   */
  is_qualified: boolean;
  /**
   * `active` — traded or awaiting redemption; `matured` — redeemed (returned only with `include_matured`).
   */
  lifecycle: 'active' | 'matured';
  market: AfbwsBondsChannelV1_MarketOrNull;
  /**
   * Full bond name (issue title) as given by ISS; null when unknown.
   */
  name: string | null;
  /**
   * ISS bond type as is (SECTYPE/BONDTYPE text), for display.
   */
  bond_type: string | null;
  /**
   * Lot value in `faceunit` (lot size times face value) — the minimum purchase amount.
   */
  lot_value: number;
  /**
   * Coupon type (passport).
   */
  coupon_kind: 'fixed' | 'fixed_unknown' | 'key_rate' | 'ruonia' | 'cpi' | 'other_float' | 'zero' | 'unknown';
  /**
   * Base of a floating coupon as in the source (`RREFKEYR`, `RUONIA`...), also the code in `rates`; null for fixed coupons.
   */
  coupon_benchmark: string | null;
  /**
   * Spread over the base, percentage points; null when none. The card shows e.g. `key rate + 2.5`.
   */
  coupon_spread_pct: number | null;
  /**
   * How the issue ends.
   */
  redemption_kind: 'maturity' | 'put' | 'call' | 'perpetual';
  /**
   * Nearest future issuer call date; null when none.
   */
  call_date: string | null;
  /**
   * True when a future partial amortization is scheduled.
   */
  has_amortization: boolean;
  /**
   * Nearest future partial amortization date; null when none.
   */
  next_amort_date: string | null;
  /**
   * Issue size, pieces; null when unknown.
   */
  issue_size: number | null;
  /**
   * Placement date; null when unknown.
   */
  issue_date: string | null;
  /**
   * Exchange listing level; null when unknown.
   */
  list_level: number | null;
  /**
   * Exchange liquidity class: 0 low, 1 medium, 2 high; null when unknown.
   */
  liquidity_class: 0 | 1 | 2 | null;
  /**
   * The exchange marks the bond as high-risk.
   */
  high_risk: boolean;
  /**
   * The bond is on the exchange collateral (lombard) list.
   */
  is_collateral: boolean;
  /**
   * Current yield: annual coupon / (clean price + accrued interest), percent; null when there is no price or coupon. The same figure as in the screener and the portfolio position.
   */
  current_yield: number | null;
  /**
   * Liquidity over the last trading days; null while the liquidity data is not calculated.
   */
  liquidity: {
    /**
     * Average daily turnover, rubles.
     */
    value_avg: number;
    /**
     * Average daily number of trades.
     */
    numtrades_avg: number;
    /**
     * Window length in trading days.
     */
    days: number;
  } | null;
  /**
   * The issuer; null when the bond has none in the reference.
   */
  emitter: {
    /**
     * Issuer id (argument of `emitter`).
     */
    emitter_id: number;
    /**
     * Issuer name.
     */
    title: string;
    /**
     * Issuer INN.
     */
    inn: string | null;
    /**
     * Issuer rating group; null — unrated.
     */
    rating_group: AfbwsBondsChannelV1_RatingGroup | null;
    /**
     * When our collection last saw the rating group change (badge `rating changed`); null — never.
     */
    rating_changed_at: string | null;
  } | null;
  /**
   * UTC time of the passport collection step that filled the fields above; null — never (freshness of the card).
   */
  passport_at: string | null;
  /**
   * UTC time of the market-wide schedule scan (amortization, offers); null — never.
   */
  schedule_scan_at: string | null;
}
/**
 * Payment schedule of the bond (ISS bondization).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Schedule".
 */
export interface AfbwsBondsChannelV1_Schedule1 {
  /**
   * All known coupons, past and future, by date.
   */
  coupons: AfbwsBondsChannelV1_Coupon[];
  /**
   * All known amortizations by date.
   */
  amortizations: AfbwsBondsChannelV1_Amortization[];
  /**
   * All known offers by date.
   */
  offers: AfbwsBondsChannelV1_Offer[];
}
/**
 * Daily history of the bond (columnar, like afbws.market.series.v1 tables), oldest first. `close` — percent of face value; `yield_close` — percent per year; `facevalue` — face value of the day in `faceunit`; `volume` — pieces.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_History".
 */
export interface AfbwsBondsChannelV1_History1 {
  /**
   * Fixed column order: date, close, yield_close, facevalue, volume.
   *
   * @minItems 5
   * @maxItems 5
   */
  columns: [unknown, unknown, unknown, unknown, unknown];
  /**
   * Each row has the same length and order as `columns`; a missing value is null (never NaN).
   */
  rows: (number | string | null)[][];
}
/**
 * A portfolio upsert item.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PortfolioEdit".
 */
export interface AfbwsBondsChannelV1_PortfolioEdit {
  /**
   * Portfolio id; unknown id creates the portfolio.
   */
  id: string;
  /**
   * Display name.
   */
  name: string;
  /**
   * Who sees a portfolio; same semantics as afbws.instrument.channel.v2 visibility. `personal` — only its owner (any user with the `bonds` capability may create these). `guest`/`user`/`manager` — a PUBLIC (reference) portfolio visible to callers whose tier is at least that one; creating, changing or deleting a public portfolio and editing its journal is manager-only (`forbidden` otherwise). The switch of an existing portfolio between personal and public is made by its owner only (`forbidden` otherwise); the tier of a public portfolio is changed by any staff member.
   */
  visibility?: 'personal' | 'guest' | 'user' | 'manager';
  /**
   * Omitted: unchanged; null: clears.
   */
  icon_id?: string | null;
  /**
   * Omitted: unchanged; null: clears.
   */
  icon_color?: AfbwsBondsChannelV1_FavoriteColor | null;
  /**
   * The WHOLE composition (instrument keys) in final order (omit the list to leave the composition untouched). Every key must exist in the bond directory; duplicates are dropped by the backend; more than 200 bonds are refused (`maxItems` here; the backend enforces its own limit constant with `validation_error`); a public portfolio cannot contain a `category=default` bond. Bonds removed from the composition lose their purchases in this portfolio.
   *
   * @maxItems 200
   */
  instrument_keys?: AfbwsCommonV1_InstrumentKey[];
}
/**
 * Numeric range filter; both bounds inclusive, each optional. A value of a bond that is null does not pass a range with any bound set.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_Range".
 */
export interface AfbwsBondsChannelV1_Range9 {
  /**
   * Lower bound, inclusive.
   */
  min?: number;
  /**
   * Upper bound, inclusive.
   */
  max?: number;
}
/**
 * Issuer rating group range on the scale AAA (highest) ... D; both bounds inclusive, each optional. `min` = not below this group, `max` = not above it; `min` below `max` on the scale is an error. Bonds of unrated issuers pass only together with `include_unrated` (default true).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RatingRange".
 */
export interface AfbwsBondsChannelV1_RatingRange1 {
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  min?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  max?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
}
/**
 * Screener filters; every field is optional, an absent field does not filter. RULE: a filter key is the name of a screener row column (or a bond attribute) and the SHAPE of the value defines the condition: a scalar — equality; an array `[a, b, c]` — the value is one of them (empty array — no condition); an object `{min?, max?}` — inclusive range (a bond whose value is null fails a set bound). An absent key — any value. By default the screener is for a non-qualified investor: qualified-only bonds are excluded if there is neither `has_qualified` nor `include_qualified: true`; defaulted and high-risk bonds are excluded unless the matching `include_*` is true. A redeemed bond never gets into the screener. The server keeps ONE set of filters per connection (the last `screener` request) and applies it to the pushes. Deprecated keys (`categories`, `faceunits`, `coupon_kinds`, `liquidity_classes`, `amortization`, `offer`, `rating_min`, `min_value_avg`, `min_numtrades_avg`, `include_qualified`) are still accepted for older clients; giving the same condition by a deprecated key and by its new key is an error.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_ScreenerFilters".
 */
export interface AfbwsBondsChannelV1_ScreenerFilters1 {
  /**
   * Case-insensitive text search over secid, ISIN, bond name, issuer name and issuer INN; at least 2 characters.
   */
  query?: string;
  /**
   * Category is one of the listed; empty or absent — all.
   */
  category?: AfbwsBondsChannelV1_Category[];
  /**
   * Face value currency is one of the listed; empty or absent — all.
   */
  faceunit?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Coupon type is one of the listed; empty or absent — all.
   */
  coupon_kind?: AfbwsBondsChannelV1_CouponKind[];
  /**
   * Exchange liquidity class (0 low, 1 medium, 2 high) is one of the listed; empty or absent — all.
   */
  liquidity_class?: (0 | 1 | 2)[];
  /**
   * `true` — only bonds with a future amortization, `false` — only without; absent — any.
   */
  has_amortization?: boolean;
  /**
   * `true` — only issues of kind put or call (`redemption_kind`; the offer date may be unknown) or with an offer/call date ahead, `false` — only the others; absent — any.
   */
  has_offer?: boolean;
  /**
   * `true` — only bonds for qualified investors, `false` — only the others, `null` — any. Absent — the deprecated `include_qualified` applies (absent too — such bonds are excluded).
   */
  has_qualified?: boolean | null;
  /**
   * How the issue ends is one of the listed (`put` / `call` — the kind of the offer); empty or absent — all.
   */
  redemption_kind?: AfbwsBondsChannelV1_RedemptionKind[];
  rating_group?: AfbwsBondsChannelV1_RatingRange;
  value_avg?: AfbwsBondsChannelV1_Range;
  numtrades_avg?: AfbwsBondsChannelV1_Range1;
  price_pct?: AfbwsBondsChannelV1_Range2;
  coupon_frequency?: AfbwsBondsChannelV1_Range3;
  /**
   * Deprecated: use `category` (kept for older clients). Multi-select by category; empty or absent — all.
   */
  categories?: AfbwsBondsChannelV1_Category[];
  /**
   * Deprecated: use `faceunit` (kept for older clients). Multi-select by face value currency; empty or absent — all.
   */
  faceunits?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Deprecated: use `coupon_kind` (kept for older clients). Multi-select by coupon type; empty or absent — all.
   */
  coupon_kinds?: AfbwsBondsChannelV1_CouponKind[];
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  rating_min?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
  /**
   * Used together with `rating_group` (or deprecated `rating_min`): whether bonds of unrated issuers pass. Default true.
   */
  include_unrated?: boolean;
  ytm?: AfbwsBondsChannelV1_Range4;
  current_yield?: AfbwsBondsChannelV1_Range5;
  coupon_percent?: AfbwsBondsChannelV1_Range6;
  days_to_event?: AfbwsBondsChannelV1_Range7;
  duration_days?: AfbwsBondsChannelV1_Range8;
  /**
   * Deprecated: use `has_amortization` (kept for older clients). `with` — only bonds with a future amortization, `without` — only without; default `any`.
   */
  amortization?: 'any' | 'with' | 'without';
  /**
   * Deprecated: use `has_offer` (kept for older clients). `with` — only bonds with a future put/call offer, `without` — only without; default `any`.
   */
  offer?: 'any' | 'with' | 'without';
  /**
   * Deprecated: use `liquidity_class` (kept for older clients). Exchange liquidity classes (0 low, 1 medium, 2 high); empty or absent — all.
   */
  liquidity_classes?: (0 | 1 | 2)[];
  /**
   * Deprecated: use `value_avg` `{min}` (kept for older clients). Minimum average daily turnover, rubles, over `liquidity_days`.
   */
  min_value_avg?: number;
  /**
   * Deprecated: use `numtrades_avg` `{min}` (kept for older clients). Minimum average daily number of trades over `liquidity_days`.
   */
  min_numtrades_avg?: number;
  /**
   * Only the bonds of this issuer.
   */
  emitter_id?: number;
  /**
   * Deprecated: use `has_qualified` (kept for older clients). `true` = `has_qualified: null`; `false` or absent = `has_qualified: false`.
   */
  include_qualified?: boolean;
  /**
   * Include bonds of defaulted issuers. Default false.
   */
  include_default?: boolean;
  /**
   * Include bonds the exchange marks as high-risk. Default false.
   */
  include_high_risk?: boolean;
}
/**
 * An issuer with the size of its debt.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_EmitterCard".
 */
export interface AfbwsBondsChannelV1_EmitterCard1 {
  /**
   * Exchange issuer id.
   */
  emitter_id: number;
  /**
   * Issuer name.
   */
  title: string;
  /**
   * Issuer INN; null when unknown.
   */
  inn: string | null;
  /**
   * Issuer rating group; null — unrated.
   */
  rating_group: AfbwsBondsChannelV1_RatingGroup | null;
  /**
   * Number of the issuer's active bonds (= rows of the response).
   */
  bonds_count: number;
  /**
   * Outstanding debt in rubles: sum of issue size times face value over the active bonds, currency bonds converted at the current rate. Null when it cannot be computed (a bond without issue size or without an FX rate).
   */
  outstanding_rub: number | null;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_RateEdit".
 */
export interface AfbwsBondsChannelV1_RateEdit {
  /**
   * Base code (an existing one; an unknown code goes to `rejected`).
   */
  code: string;
  /**
   * New rate, percent per year (0..100); null clears it.
   */
  value_pct: number | null;
}
/**
 * One row per expected (future) payment of the held positions, ordered by `date`, `instrument_key`, payment kind. `columns` starts with `date` and may list any subset of the allowed fields in any order — a client reads by column name, never by positional index — so the server can add a field later without a schema bump, as long as it stays inside the enum below. `rows` elements are `number | string | null`; a source NaN is sent as `null`. Amounts are for the CURRENT quantity of the position (the balance is not restored to the record date). `amount` is in the bond's `faceunit`, `amount_rub` in rubles (null without an FX rate). `mark` tells how reliable the amount is: null — taken from the schedule; `assumed` — an assumption (floater coupon with the rate not yet known, indexed nominal); `projected` — a forecast from the base rate (such a payment is also an assumption). Payments already received are not here — they are in the account log (afbws.account.ledger.v2).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsBondsChannelV1_PaymentsTable".
 */
export interface AfbwsBondsChannelV1_PaymentsTable1 {
  /**
   * @minItems 1
   */
  columns: [
    'date' | 'instrument_key' | 'kind' | 'amount' | 'amount_rub' | 'faceunit' | 'mark',
    ...('date' | 'instrument_key' | 'kind' | 'amount' | 'amount_rub' | 'faceunit' | 'mark')[]
  ];
  /**
   * Each row has the same length and column order as `columns`. `date` is YYYY-MM-DD; `kind` is `coupon` | `amortization` | `maturity` | `offer_redemption`; `faceunit` is a currency code of `#/$defs/faceunit`; `mark` is `assumed` | `projected` | null.
   */
  rows: (number | string | null)[][];
}
/**
 * `asset_ids`, when present, is the WHOLE ordered composition of the collection (the assets filed into it); an asset lives in at most one collection, so naming it here moves it. In a snapshot `asset_ids` is always present. Omit in a commit to leave the composition untouched.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Collection".
 */
export interface AfbwsCatalogChannelV1_Collection {
  id: string;
  name: string;
  parent_id?: string | null;
  /**
   * Omitted: unchanged. null: clears the icon.
   */
  icon_id?: string | null;
  /**
   * Omitted: unchanged. null: clears the color.
   */
  icon_color?: AfbwsCatalogChannelV1_FavoriteColor | null;
  asset_ids?: string[];
}
/**
 * `type` is decided on create (default `asset`); on update it must equal the stored one. A set of type `asset` carries `asset_ids[]`, of type `instrument` carries `instrument_keys[]`; the list, when present, is the WHOLE composition in its final order.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Set".
 */
export interface AfbwsCatalogChannelV1_Set {
  id: string;
  name: string;
  type?: 'asset' | 'instrument';
  visibility_tier?: 'manager' | 'user' | 'guest';
  /**
   * Omitted: unchanged. null: clears the icon.
   */
  icon_id?: string | null;
  /**
   * Omitted: unchanged. null: clears the color.
   */
  icon_color?: AfbwsCatalogChannelV1_FavoriteColor | null;
  asset_ids?: string[];
  instrument_keys?: AfbwsCommonV1_InstrumentKey[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SnapshotAsset".
 */
export interface AfbwsCatalogChannelV1_SnapshotAsset {
  id: string;
  name: string;
  collection_id: string | null;
  members: AfbwsCatalogChannelV1_MemberExisting[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_MemberExisting".
 */
export interface AfbwsCatalogChannelV1_MemberExisting {
  kind: 'listing' | 'derivative';
  ref: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Listing".
 */
export interface AfbwsCatalogChannelV1_Listing {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  mic: string;
  board?: string | null;
  market: string;
  ticker: string;
  name: string;
  shortname?: string | null;
  currency?: string | null;
  decimals?: number | null;
  lot_size?: number | null;
  /**
   * Decimal string, never a float.
   */
  price_step?: string | null;
  /**
   * Decimal string, never a float.
   */
  step_price?: string | null;
  expiration?: string | null;
  isin?: string | null;
  derivative?: string | null;
  source: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Derivative".
 */
export interface AfbwsCatalogChannelV1_Derivative {
  code: string;
  kind: string;
  name: string;
  underlying_key?: AfbwsCommonV1_InstrumentKey | null;
  source: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SourceStatus".
 */
export interface AfbwsCatalogChannelV1_SourceStatus {
  source: AfbwsCatalogChannelV1_Source;
  title: string;
  available: boolean;
  state: string;
  /**
   * A refresh of this source is already queued for the daily cycle.
   */
  pending: boolean;
  last_refresh_at?: string | null;
  last_error?: string | null;
  symbols?: number | null;
  listings?: number | null;
  unlinked?: number | null;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SymbolRow".
 */
export interface AfbwsCatalogChannelV1_SymbolRow {
  ref: string;
  kind: 'listing' | 'derivative';
  ticker: string;
  name: string;
  market: 'stock' | 'currency' | 'index' | 'futures' | 'other';
  mic?: string | null;
  archived: boolean;
  in_catalog?: AfbwsCommonV1_InstrumentKey | null;
  addable: boolean;
  reason?: 'unsupported_type' | 'archived' | null;
}
/**
 * `members`, when present, is the WHOLE composition in its final order (no add/remove form). Omit to leave it untouched; `[]` empties the asset. In a snapshot `members` and `collection_id` are always present.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Asset".
 */
export interface AfbwsCatalogChannelV1_Asset {
  id: string;
  name: string;
  collection_id?: string | null;
  members?: AfbwsCatalogChannelV1_Member[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_MemberNew".
 */
export interface AfbwsCatalogChannelV1_MemberNew {
  kind: 'listing' | 'derivative';
  source: AfbwsCatalogChannelV1_Source;
  ref: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_ArchiveItem".
 */
export interface AfbwsCatalogChannelV1_ArchiveItem {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  reason?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Rejection".
 */
export interface AfbwsCatalogChannelV1_Rejection {
  source: AfbwsCatalogChannelV1_Source;
  code: 'source_unavailable' | 'forbidden';
  message?: string;
}
/**
 * A list that is sent replaces the stored one; an omitted list is left unchanged.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SectionUpdate".
 */
export interface AfbwsCatalogChannelV1_SectionUpdate {
  section: string;
  /**
   * @maxItems 100
   */
  datasets?: string[];
  /**
   * @maxItems 100
   */
  control_keys?: AfbwsCommonV1_InstrumentKey[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_BoardAdd".
 */
export interface AfbwsCatalogChannelV1_BoardAdd {
  section: string;
  board: string;
  /**
   * `bonds` only: the currency of the face value (not RUB, not taken by another board).
   */
  currency?: string;
  /**
   * `bonds` only.
   */
  distressed?: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_BoardRef".
 */
export interface AfbwsCatalogChannelV1_BoardRef {
  section: string;
  board: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SectionRow".
 */
export interface AfbwsCatalogChannelV1_SectionRow {
  section: string;
  title: string;
  /**
   * Every dataset the section is able to collect, in the backend's order.
   */
  datasets: AfbwsCatalogChannelV1_SectionDataset[];
  /**
   * Instruments of the data freshness control; the order matters.
   */
  control_keys: AfbwsCommonV1_InstrumentKey[];
  /**
   * Ordered by rank; the first one is the default board.
   */
  boards: AfbwsCatalogChannelV1_SectionBoard[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SectionDataset".
 */
export interface AfbwsCatalogChannelV1_SectionDataset {
  dataset: string;
  enabled: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_SectionBoard".
 */
export interface AfbwsCatalogChannelV1_SectionBoard {
  board: string;
  title: string;
  /**
   * Bonds only: the currency of the face value this board is for.
   */
  currency: string | null;
  /**
   * Bonds only: the board of defaulted papers.
   */
  distressed: boolean;
  /**
   * Number of active instruments of the board (for the delete confirmation).
   */
  instruments: number;
}
/**
 * Request: `section`. Response: `section` and `boards[]` in ISS order; boards already added are not excluded. ISS did not answer: error `source_unavailable`. Manager only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Boards".
 */
export interface AfbwsCatalogChannelV1_Boards {
  channel: 'catalog';
  schema: 'afbws.catalog.boards.v1';
  request_id: AfbwsCommonV1_RequestId;
  section: string;
  boards?: {
    board: string;
    title: string;
  }[];
}
/**
 * `details`: `catalog_revision` for `conflict`; `refs[]` (`{source, ref, code, message}`) naming the rejected new members of a commit; `source` for `source_unavailable`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_Error".
 */
export interface AfbwsCatalogChannelV1_Error {
  channel: 'catalog';
  schema: 'afbws.catalog.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code:
    | 'forbidden'
    | 'invalid_schema'
    | 'invalid_channel'
    | 'unsupported_action'
    | 'validation_error'
    | 'not_found'
    | 'conflict'
    | 'internal_error'
    | 'unsupported_type'
    | 'no_market_data'
    | 'source_unavailable';
  message: string;
  details?: {
    [k: string]: unknown;
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCatalogChannelV1_RefreshResult".
 */
export interface AfbwsCatalogChannelV1_RefreshResult {
  source: AfbwsCatalogChannelV1_Source;
  state: 'done' | 'failed';
  finished_at: string;
  received?: number | null;
  summary?: string | null;
  error?: string | null;
  revision?: number | null;
}
/**
 * Shared building blocks for the schema-first afbws channels introduced alongside `deal`/`connector`/`account` (see afbws/README convention in CLAUDE.md): a request/response correlation id and a typed error vocabulary. Unlike the legacy afbws channels (discriminated by a `type` const), schema-first channels are routed by `channel` then by a mandatory top-level `schema` id — no `type` field.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsCommonV1_Root".
 */
export interface AfbwsCommonV1_Root {
  [k: string]: unknown;
}
/**
 * Canon of the user settings carried by `afbws.config.settings.v1` (root = the `settings` object) and of the platform defaults carried by `afbws.config.defaults.v1` (`$defs/defaults`). Replaces the parked `draft/` schemas and the legacy `settings` channel payload. Every property is optional: the on-disk user file stores only what the user overrode and a write is a partial patch: every block is merged field by field, lists (such as `participants.columns`) are replaced whole, and a field the user has not changed is not stored. Not part of the payload any more: `limits` (travels in `auth_ok`), `favorites` (channel `instrument`), `indicators`/`primitives` (channel `gp`), alarms/tradeplans (their own channels). Booleans are real JSON booleans.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigSettingsV1".
 */
export interface ConfigSettingsV1 {
  profile?: ConfigProfile;
  interface?: ConfigInterface;
  dataset?: ConfigDataset;
  dashboard?: ConfigDashboard;
  trade?: ConfigTrade;
  form?: ConfigV1_Form;
  participants?: ConfigV1_Participants;
  bonds?: ConfigV1_Bonds;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigProfile".
 */
export interface ConfigProfile {
  /**
   * @deprecated
   * DEPRECATED: read-only display name (server-side source: access registry, `name ?? display_name`); new clients take the name from `afbws.auth.v1` (`name`). Present in responses/pushes when set; a client write is ignored.
   */
  name?: string;
  email?: string;
  telegram?: string;
  notify_telegram?: boolean;
  notify_email?: boolean;
  /**
   * System stability notifications (afb.notification.system.v1) — manager role only; a write from any other role is ignored by the server.
   */
  notify_system?: boolean;
  /**
   * Notification sound id, e.g. 'game/coin'.
   */
  sound?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigInterface".
 */
export interface ConfigInterface {
  snow_mode?: boolean;
  /**
   * Where the per-service form switches (`settings.form.*`) are stored: `server` — in the user file (default), `local` — in the browser's localStorage under identical `form.*` keys. This value itself is always stored on the server.
   */
  settings_storage?: 'server' | 'local';
  chart_toolbar?: ConfigV1_ChartToolbar;
  /**
   * Days-to-expiration threshold the frontend uses to pick the front futures contract of a derivative: the member with the minimum expiration not earlier than today + N. Default 2, matching `securities.days_to_expiration` in AFB's `config/afb.yaml`. Нет значения у пользователя — сервер подставляет общую настройку `expiration.warning_days`.
   */
  futures_days_to_expiration?: number;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigV1_ChartToolbar".
 */
export interface ConfigV1_ChartToolbar {
  favorite_timeframes?: string[];
  /**
   * Elements are either `dataset-<preset>` keys or indicator ids.
   */
  favorite_datasets?: string[];
  /**
   * Ids of chart presets (gp.v2.json#/$defs/preset) in the favorites of the `/new` chart toolbar; `favorite_datasets` stays for `/`.
   */
  favorite_presets?: string[];
  /**
   * Primitive kind values (gp.v2.json).
   */
  favorite_primitives?: string[];
  [k: string]: unknown;
}
/**
 * @deprecated
 * Не хранится: принимается от старых клиентов и отбрасывается.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigDataset".
 */
export interface ConfigDataset {
  positions?: {
    [k: string]: string | number;
  };
  trades?: {
    [k: string]: string | number;
  };
  hhi?: {
    [k: string]: string | number;
  };
  orders?: {
    [k: string]: string | number;
  };
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigDashboard".
 */
export interface ConfigDashboard {
  layouts?: {
    lg?: ConfigV1_DashboardLayoutItem[];
    [k: string]: unknown;
  };
  widgets?: {
    [k: string]: {
      bf_id?: string;
      order_filter?: string;
      deal_status_filters?: string[];
      exchange?: string;
      market?: string;
      events_date?: string;
      [k: string]: unknown;
    };
  };
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigV1_DashboardLayoutItem".
 */
export interface ConfigV1_DashboardLayoutItem {
  widget?: string;
  /**
   * Accepted wire synonym of `widget`.
   */
  i?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigTrade".
 */
export interface ConfigTrade {
  /**
   * Default risk_factor (%) for a newly created trade plan.
   */
  default_risk_pct?: number;
  notify?: ConfigV1_TradeNotify;
  chart_deal_markers?: boolean;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigV1_TradeNotify".
 */
export interface ConfigV1_TradeNotify {
  trigger?: boolean;
  order_placed?: boolean;
  order_executed?: boolean;
  position?: boolean;
  close?: boolean;
  link?: boolean;
  [k: string]: unknown;
}
/**
 * Stored here when `interface.settings_storage` is `server`; otherwise the same keys (`form.<service>.<name>`) live in localStorage.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigV1_Form".
 */
export interface ConfigV1_Form {
  alarms?: {
    /**
     * Ask for confirmation before deleting an alarm (default true).
     */
    confirm_delete?: boolean;
  };
  primitives?: {
    /**
     * Ask for confirmation before deleting a graphic primitive (default true).
     */
    confirm_delete?: boolean;
  };
  plans?: {
    /**
     * Activate the deal automatically after a plan is published (default false).
     */
    auto_execute?: boolean;
    /**
     * Plan editor is placed beside the list (left) instead of over it (default true).
     */
    editor_left?: boolean;
    /**
     * Hide commercial information when opening the plan description for copying (default false).
     */
    hide_on_share?: boolean;
    /**
     * Include archived plans in the plans panel list (default false).
     */
    show_archived?: boolean;
    /**
     * Show the 'Risk and volume' section first in the plan modal (default true).
     */
    risk_top?: boolean;
  };
  participants?: {
    /**
     * Use the recommended column set and order in the 'Market participants' service (default true); when false the user's `participants.columns` and `participants.widths` apply.
     */
    use_recommended?: boolean;
    /**
     * Bubble chart of the 'Market participants' service: true - bubbles use the colour of their catalog collection; false (default) - each collection gets its own colour from the project palette in order.
     */
    collection_colors?: boolean;
    /**
     * @deprecated
     * Не хранится: принимается от старых клиентов и отбрасывается.
     */
    size_by_volume?: boolean;
  };
}
/**
 * Stored here when `interface.settings_storage` is `server`; otherwise the same structure lives in localStorage. Sort and bubble axes are kept always; `columns` order applies only when `form.participants.use_recommended` is false.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigV1_Participants".
 */
export interface ConfigV1_Participants {
  /**
   * Visible table columns in display order (column ids of `afbws.screener.participants.v1`).
   */
  columns?: string[];
  /**
   * Table column widths in px by column id (deep-merged). Applies only when `form.participants.use_recommended` is false.
   */
  widths?: {
    [k: string]: number;
  };
  /**
   * @deprecated
   * Не хранится: принимается от старых клиентов и отбрасывается.
   */
  sort?: {
    column?: string;
    direction?: 'asc' | 'desc';
  };
  /**
   * Selected axes of the bubble chart.
   */
  bubble?: {
    x?: string;
    y?: string;
    /**
     * What the bubble size shows.
     */
    size?: 'same' | 'volume' | 'openinterest';
  };
}
/**
 * @deprecated
 * Не хранится: принимается от старых клиентов и отбрасывается.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigV1_Bonds".
 */
export interface ConfigV1_Bonds {
  /**
   * Horizon, calendar days: the user is notified about offers, maturities, amortizations and calls of held bonds this many days ahead (also the horizon of `afbws.bonds.events.v1`). 0 — event notifications are off. Default 14.
   */
  notice_days?: number;
  /**
   * Notify about price/volume anomaly signals on held bonds. Default true.
   */
  notify_anomaly?: boolean;
}
/**
 * Merged under every user's own settings. A write (manager only) requires `dataset`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigDefaults".
 */
export interface ConfigDefaults {
  interface?: ConfigInterface;
  dataset?: ConfigDataset;
  dashboard?: ConfigDashboard;
}
/**
 * Available to every connection. Request carries `section` (basename of a markdown file, `[A-Za-z0-9]+`); the response echoes `section` and adds `content` (HTML rendered from the markdown). Unknown section: error `not_found`; bad name: `validation_error`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigHelp".
 */
export interface ConfigHelp {
  channel: 'config';
  schema: 'afbws.config.help.v1';
  request_id: AfbwsCommonV1_RequestId;
  section: string;
  content?: string;
}
/**
 * Request without `tiers`/`capabilities` = read; with both = write (saved into roles.yaml, runtime reloaded). The response always carries the full snapshot. Non-manager: error `forbidden`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigRoles".
 */
export interface ConfigRoles {
  channel: 'config';
  schema: 'afbws.config.roles.v1';
  request_id: AfbwsCommonV1_RequestId;
  tiers?: {
    [k: string]: ConfigRoleTier;
  };
  capabilities?: {
    [k: string]: unknown;
  };
  default_tier?: string;
  /**
   * Response only: `groups` list from groups.yaml.
   */
  groups_yaml?: {
    [k: string]: unknown;
  }[];
  /**
   * Response only: GetCourse groups.
   */
  getcourse_groups?: {
    [k: string]: unknown;
  }[];
  /**
   * Response only: why GetCourse groups could not be fetched.
   */
  getcourse_groups_error?: string | null;
  /**
   * Response only.
   */
  limits_template?: {
    keys: string[];
    defaults: {
      [k: string]: number;
    };
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigRoleTier".
 */
export interface ConfigRoleTier {
  title?: string;
  limits?: {
    [k: string]: number;
  };
  members?: string[];
  [k: string]: unknown;
}
/**
 * Request without `settings` = read; with `settings` = write of the sent fields only (merged field by field; `candles.sources` — period by period, the list of a period is replaced whole). The response always carries all five blocks with every field. Refusal: `afbws.config.error.v1` with `item` = current settings. Non-manager: error `forbidden`. Changes apply without a restart, except `connection.ping_*`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigSystem".
 */
export interface ConfigSystem {
  channel: 'config';
  schema: 'afbws.config.system.v1';
  request_id: AfbwsCommonV1_RequestId;
  settings?: ConfigSystemSettings;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigSystemSettings".
 */
export interface ConfigSystemSettings {
  expiration?: {
    /**
     * За сколько дней до экспирации предупреждать; порог по умолчанию у пользователей без своего значения.
     */
    warning_days?: number;
    /**
     * Выполнять уборку по экспирации деривативов.
     */
    enabled?: boolean;
    /**
     * Уведомлять пользователей о приближающейся экспирации.
     */
    notify?: boolean;
  };
  connection?: {
    /**
     * Сколько дней живёт сессия входа с последнего обращения.
     */
    session_days?: number;
    /**
     * Сколько ждать авторизации нового соединения, секунд.
     */
    auth_timeout_sec?: number;
    /**
     * Сколько ждать отправки сообщения клиенту, секунд.
     */
    send_timeout_sec?: number;
    /**
     * Период ping соединения, секунд; действует после перезапуска сервера.
     */
    ping_interval_sec?: number;
    /**
     * Сколько ждать ответа на ping, секунд; действует после перезапуска сервера.
     */
    ping_timeout_sec?: number;
  };
  candles?: {
    /**
     * Порядок источников свечей по периодам.
     */
    sources?: {
      [k: string]: ('moex' | 'finam')[];
    };
    /**
     * Сколько ждать источник свечей, прежде чем обратиться к следующему, секунд.
     */
    switch_timeout_sec?: {
      /**
       * Ожидание Finam, секунд.
       */
      finam?: number;
      /**
       * Ожидание MOEX, секунд.
       */
      moex?: number;
    };
  };
  freshness?: {
    /**
     * Контролировать свежесть данных.
     */
    enabled?: boolean;
    /**
     * Период проверки свежести, секунд.
     */
    interval_sec?: number;
    /**
     * Отставание свечей, после которого данные считаются устаревшими, минут.
     */
    candles_lag_min?: number;
    /**
     * Отставание позиций, после которого данные считаются устаревшими, минут.
     */
    positions_lag_min?: number;
  };
  notify?: {
    /**
     * Через сколько минут недоступности источника слать уведомление.
     */
    down_after_min?: number;
    /**
     * Через сколько минут устаревших данных слать уведомление.
     */
    stale_after_min?: number;
    /**
     * Сколько минут работы нужно, чтобы считать источник восстановившимся.
     */
    recover_after_min?: number;
    /**
     * Период повтора критического уведомления, минут.
     */
    repeat_critical_min?: number;
  };
}
/**
 * `item` is populated on a refused settings/defaults/system mutation: the authoritative current server state (a `settings` object for afbws.config.settings.v1, a `defaults` object for afbws.config.defaults.v1, a `settings` object of afbws.config.system.v1); the client applies it and shows `message`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConfigError".
 */
export interface ConfigError {
  channel: 'config';
  schema: 'afbws.config.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  item?: {
    [k: string]: unknown;
  };
}
/**
 * Request: optional filters `ids[]`, `instrument_keys[]` and/or `tradeplan_ids[]` (all given = intersection; none = every deal of the caller) and optional `detail` (true = rows carry the full editor payload `deal` + `editable_fields`, i.e. a dealDetail; default false = summary rows). Response (same `request_id`): `items[]` (dealItem). There is no separate `get`: use `ids` with `detail: true`. A request carrying `items` is invalid, as is a response carrying a filter.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2List".
 */
export interface DealV2List {
  channel: 'deal';
  schema: 'afbws.deal.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [DealV2Id, ...DealV2Id[]];
  /**
   * @minItems 1
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  /**
   * @minItems 1
   */
  tradeplan_ids?: [TradeplanId, ...TradeplanId[]];
  detail?: boolean;
  items?: DealV2Item[];
}
/**
 * Same allow-list as dealSummary (see there); with `detail: true` each row additionally carries `deal` (the public afb.deal.v2 projection) and `editable_fields` — together, i.e. a dealDetail. Rows of a list without `detail` never carry them.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Item".
 */
export interface DealV2Item {
  deal_id: DealV2Id;
  revision: number;
  status: DealStatus;
  execution_phase: DealExecutionPhase;
  bf_id: DealV2BfId;
  /**
   * The deal's account — the only source of the plan-to-account binding. Its id is the `account` row id in trading.db (`account-xxxx-xxxx-xxxx`).
   */
  account_id: string;
  tradeplan_id: TradeplanId;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  market?: 'stock' | 'futures' | 'currency';
  direction: 'long' | 'short';
  sizing?: DealSizing;
  execution_policy?: DealExecutionPolicy;
  broker_sizing?: DealV2SizingDisplay;
  realized_pnl?: DealV2RealizedPnl;
  position?: DealV2OpenPosition;
  created_at: string;
  updated_at: string;
  deal?: DealPublicV1;
  editable_fields?: DealV2AmendField[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealSizing".
 */
export interface DealSizing {
  mode: 'lots' | 'margin' | 'risk_currency' | 'risk_factor' | 'balance_pct';
  value: DecimalString;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealExecutionPolicy".
 */
export interface DealExecutionPolicy {
  on_afb_disconnect?: string;
  max_spread_steps?: number;
  margin_trading?: boolean;
  /**
   * How exit protection is executed. Absent means `client` (condition engine only, current behaviour). `hybrid` additionally places a server-side SLTP backstop order once a position opens. `server` is reserved — not yet implemented by any BF, always rejected at publish. See RESILIENCE.md, Фаза 3/5.
   */
  execution_mode?: 'client' | 'hybrid' | 'server';
  /**
   * Per-deal overrides for the hybrid-mode server-side backstop order; unset fields fall back to the executing BF's own config defaults. Meaningful only when execution_mode is `hybrid`.
   */
  backstop?: {
    offset_steps?: number;
    stop_price?: DecimalString;
    max_loss_steps?: number;
    /**
     * Reserved for a future server-side take-profit leg (OCO). Always rejected as true for now — the backstop is protection-only in this phase.
     */
    take_profit?: boolean;
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2SizingDisplay".
 */
export interface DealV2SizingDisplay {
  lots?: number;
  required_cash?: string;
  /**
   * BF-resolved actual order quantity (lots), fixed once at entry-trigger time — distinct from `lots`, which stays the pre-trade publish estimate. Present only once BF has reported it (`status_changed.quantity`).
   */
  resolved_lots?: number;
}
/**
 * Absent entirely means no ledger yet (deal predates it, or has not had an exit fill) — distinct from a present-but-degraded value.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2RealizedPnl".
 */
export interface DealV2RealizedPnl {
  /**
   * Decimal string, rubles. Null exactly when degraded is set — a fill's money multiplier (step_price/price_step or lot_size) could not be resolved.
   */
  value: string | null;
  degraded: null | 'missing_price' | 'missing_step_price';
  /**
   * Market-time ISO timestamp of the deal's LAST exit fill (any non-entry fill: take_profit, stop_loss, cancel_close, ...). Absent when the ledger has no exit fill yet (open deal, or a deal that never entered). The day of the final realization — clients use it to attribute the result to a trading day; a deal's result belongs to the day it was closed, not to the days of partial exits.
   */
  realized_at?: string;
}
/**
 * Absent entirely means flat (no open position) or not yet known — distinct from a present qty of 0, which is never emitted.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OpenPosition".
 */
export interface DealV2OpenPosition {
  /**
   * Signed net quantity (positive long, negative short).
   */
  qty: number;
  /**
   * Decimal string — weighted-average open entry price.
   */
  avg_price: string;
  /**
   * ISO-8601 timestamp this snapshot was computed at.
   */
  as_of: string;
}
/**
 * Explicit allow-list projector output over afb.deal.v2 (../deal.v2.json), built by backend/trade/public_views.py — never a serialization of the persisted DealState file. Deliberately NOT an allOf+$ref extension of the whole wire root: those wire schemas declare `owner`/`archive_reason` in their own `properties` with no `additionalProperties: false`, so those fields would count as already-'evaluated' and survive an outer `unevaluatedProperties: false` — the only way to actually drop them is to define this object's own shape directly and reuse the wire schemas' field-level $defs (target, sizing, conditions, execution policy) rather than their root. `source` is strict and requires `tradeplan_id` — the single public link back to the owning tradeplan; `source.kind`/`draft_id`, compile snapshots and raw phase-B overrides never appear here. The one internal field that IS projected — per-leg, not on `source` — is `leg_id` (v2 legs only), the plan-leg identity the frontend needs to tell which deal leg still tracks which plan leg.
 */
export interface DealPublicV1 {
  schema: 'afb.deal.v2';
  deal_id: string;
  revision: number;
  target: DealTarget;
  direction: 'long' | 'short';
  /**
   * @minItems 1
   */
  entry: [
    {
      leg_id?: LegId;
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    },
    ...{
      leg_id?: LegId;
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    }[]
  ];
  stop_loss?: DealPublicExitList;
  take_profit?: DealPublicExitList;
  sizing: DealSizing;
  execution_policy?: DealExecutionPolicy;
  source: DealPublicSource;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealTarget".
 */
export interface DealTarget {
  bf_id: string;
  broker: string;
  instrument: DealInstrument;
  /**
   * broker-native locator added by BF after publish
   */
  binding?: {};
  /**
   * Broker account this deal is published against. Optional on the wire — absent means BF's own trading account (brokers/port.py::account_id). AFB compiles it from the owning tradeplan's publish.account_id (see tradeplan.v2.json publish), resolving empty/absent to the connector's default account before publish (ExecutionService.resolve_plan_account). BF validates it against its own account (plan_engine/plan_validation.py: wrong_account_id) when present.
   */
  account_id?: string;
}
/**
 * Instrument of an object formed by AFB (deal `target.instrument`, a dataset.update record). IDENTITY is `instrument_key` alone (mandatory). The `exchange/board/ticker` triple is the VENUE ADDRESS, not an identity: BF cross-checks it against the instrument the broker returned for `broker_symbol` (`instrument_mismatch`) and it is part of `definition_hash`; `instrument_key` is NOT part of `definition_hash` and BF does not interpret it (BF code is unaware of the field and carries it through untouched).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealInstrument".
 */
export interface DealInstrument {
  /**
   * Venue address: MIC as in the AFB catalog (e.g. `MISX`).
   */
  exchange: string;
  /**
   * Venue address: board; may be an empty string where the venue has none.
   */
  board: string;
  /**
   * Venue address: ticker. Case-sensitive, never normalized. Not an identifier.
   */
  ticker: string;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  /**
   * Opaque broker locator of the instrument, e.g. `TICKER@MIC`. AFB takes it from its catalog (the instrument's address at the account's broker); BF resolves the instrument ONLY by it (no BF-side catalog). Not part of the instrument identity (that is `instrument_key`), see amend_rules. Absent => BF rejects with instrument_unresolvable unless the deal binding already carries a symbol.
   */
  broker_symbol?: string;
  market?: 'stock' | 'futures' | 'currency';
  price_step?: DecimalString;
  step_price?: DecimalString;
}
/**
 * Right side of a PRICE condition: a trend-line level, valid only with price above/below (+duration) and breakout/breakdown/crossing; NOT valid with touch in deals/tradeplans (touch executes as a LIMIT order at a fixed price) — the touch branch below accepts only rightConst. The level at moment t is L(t) = start.price + (stop.price - start.price) * TT(start.time, t) / TT(start.time, stop.time), where TT(a, b) is the number of TRADING seconds between a and b according to the MOEX calendar of the instrument's section (condition_semantics.trading_seconds_between): only trading phases count (auctions/booking are not trading), nights/weekends/clearings do not; the future is taken from the calendar projection. For t beyond stop.time L(t) extrapolates the same slope. The condition is FALSE when t < start.time, when TT(start.time, stop.time) == 0, or when no calendar is available for the section. Candle operators use L at the candle close time. Reference implementation: condition_semantics.level_at.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_RightTrend".
 */
export interface ConditionV1_RightTrend {
  trend: {
    start: GpV2Point;
    stop: GpV2Point;
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Point".
 */
export interface GpV2Point {
  /**
   * Unix seconds, as in klines.
   */
  time: number;
  price: number;
}
/**
 * AFB resolves alarm indicators by `id`, BF by `type`+`params`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_IndicatorExpr".
 */
export interface ConditionV1_IndicatorExpr {
  source: 'indicator';
  type: 'wma' | 'kama' | 'psar';
  params?: {};
  id?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionV1_ImmediateExpr".
 */
export interface ConditionV1_ImmediateExpr {
  source: 'immediate';
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealPublicSource".
 */
export interface DealPublicSource {
  tradeplan_id: string;
}
/**
 * Request: `items[]` (at least one) of `{tradeplan_id, bf_id, account_id}` (no inline plan draft, 1:1 per row). Response (same `request_id`): `results[]` (one per item; a failed row is accepted=false) and `accepted`. Distinguished by `items` vs `results`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Publish".
 */
export interface DealV2Publish {
  channel: 'deal';
  schema: 'afbws.deal.publish.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  items?: [DealV2PublishItem, ...DealV2PublishItem[]];
  results?: DealV2Result[];
  /**
   * any(result.accepted for result in results)
   */
  accepted?: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2PublishItem".
 */
export interface DealV2PublishItem {
  tradeplan_id: TradeplanId;
  bf_id: DealV2BfId;
  /**
   * Account the deal is published to. Required. The deal is the only source of the plan-to-account binding: the plan does not store it. The account must exist, belong to the user and match `bf_id` of the row (`virtual` for a virtual account, the connector's `bf_id` for its broker account); otherwise the row is rejected (accepted=false).
   */
  account_id: string;
}
/**
 * accepted=true: `bf_id` and `status` are set (status is `deleted` after a delete), `revision` is the deal's revision and `item` the authoritative record when the deal still exists. accepted=false: only `message` (why) — the command did not touch the deal, so there is no status/revision. When a rebind changes the deal id, `deal_id`/`item` carry the NEW id — the client must drop the old cache key.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Result".
 */
export interface DealV2Result {
  deal_id: DealV2Id;
  bf_id?: DealV2BfId;
  status?: DealV2ResultStatus;
  accepted: boolean;
  revision?: number;
  item?: DealV2Detail;
  message?: string;
}
/**
 * Allow-list built by backend/trade/public_views.py::deal_detail. `deal` is the public afb.deal.v2 projection (deal.public.v1.json). `editable_fields` lists what the current status/execution_phase allows to amend.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Detail".
 */
export interface DealV2Detail {
  deal_id: DealV2Id;
  revision: number;
  status: DealStatus;
  execution_phase: DealExecutionPhase;
  bf_id: DealV2BfId;
  /**
   * The deal's account — the only source of the plan-to-account binding. Its id is the `account` row id in trading.db (`account-xxxx-xxxx-xxxx`).
   */
  account_id: string;
  tradeplan_id: TradeplanId;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  market?: 'stock' | 'futures' | 'currency';
  direction: 'long' | 'short';
  sizing?: DealSizing;
  execution_policy?: DealExecutionPolicy;
  broker_sizing?: DealV2SizingDisplay;
  realized_pnl?: DealV2RealizedPnl;
  position?: DealV2OpenPosition;
  created_at: string;
  updated_at: string;
  deal: DealPublicV1;
  editable_fields: DealV2AmendField[];
}
/**
 * Request: `items[]` (at least one) of `{deal_id, bf_id}` (the backend resolves the source tradeplan via the deal's own link). Response (same `request_id`): `results[]` and `accepted`; if the new target changes a deal id, that row's `deal_id`/`item` carry the NEW id. Distinguished by `items` vs `results`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Rebind".
 */
export interface DealV2Rebind {
  channel: 'deal';
  schema: 'afbws.deal.rebind.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  items?: [DealV2RebindItem, ...DealV2RebindItem[]];
  results?: DealV2Result[];
  /**
   * any(result.accepted for result in results)
   */
  accepted?: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2RebindItem".
 */
export interface DealV2RebindItem {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  /**
   * Account on the new `bf_id` connector. Required; the same checks as `publishItem.account_id`. Moving a deal to another virtual account is allowed only for a deal that has not started (no executions).
   */
  account_id: string;
}
/**
 * Request: `items[]` (at least one). Response (same `request_id`): `results[]` (one per item, partial failures are rows with accepted=false) and `accepted`. Distinguished by `items` vs `results`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Operation".
 */
export interface DealV2Operation {
  channel: 'deal';
  schema: 'afbws.deal.operation.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  items?: [DealV2OperationItem, ...DealV2OperationItem[]];
  results?: DealV2Result[];
  /**
   * any(result.accepted for result in results)
   */
  accepted?: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OperationItem".
 */
export interface DealV2OperationItem {
  deal_id: DealV2Id;
  action: 'activate' | 'pause' | 'resume' | 'cancel' | 'reconcile' | 'delete';
  /**
   * Only meaningful for action='cancel'.
   */
  cancel_open_orders?: boolean;
}
/**
 * Request: `items[]` (at least one) of `{deal_id, deal_edit?, base_revision?}`. Response (same `request_id`): `results[]` (amendResult, one per item; a rejected or conflicting row never fails the batch) and `accepted` (any row accepted). Distinguished by `items` vs `results`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Amend".
 */
export interface DealV2Amend {
  channel: 'deal';
  schema: 'afbws.deal.amend.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  items?: [DealV2AmendItem, ...DealV2AmendItem[]];
  results?: DealV2AmendResult[];
  /**
   * any(result.accepted for result in results)
   */
  accepted?: boolean;
}
/**
 * Optional `deal_edit` (only the legs/fields overridden on the deal side; anything omitted keeps following the linked tradeplan) and optional `base_revision` (optimistic concurrency: a mismatch rejects this row with `conflict` and the current `item`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AmendItem".
 */
export interface DealV2AmendItem {
  deal_id: DealV2Id;
  deal_edit?: DealV2Edit;
  base_revision?: number;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Edit".
 */
export interface DealV2Edit {
  entry?: DealV2RoleEdit;
  stop_loss?: DealV2RoleEdit;
  take_profit?: DealV2RoleEdit;
  sizing?: DealSizing;
  execution_policy?: DealExecutionPolicy;
}
/**
 * Indices refer to the CURRENT deal's leg array for that role at base_revision — never a tradeplan's, never leg_id. edited/removed_indices/reset_indices apply to existing legs; new_legs are appended after them. See AFB backend tradeplans/overrides.py::apply_deal_edit for the exact merge order.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2RoleEdit".
 */
export interface DealV2RoleEdit {
  edited?: DealV2LegEdit[];
  removed_indices?: number[];
  /**
   * Drop this leg's deal-level override (source reverts to tradeplan) — the leg re-adopts whatever the linked plan currently holds for the matching leg_id.
   */
  reset_indices?: number[];
  new_legs?: DealV2NewLeg[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2LegEdit".
 */
export interface DealV2LegEdit {
  index: number;
  condition?: DealV2_ConditionNode;
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2NewLeg".
 */
export interface DealV2NewLeg {
  condition: DealV2_ConditionNode;
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
}
/**
 * accepted=true: `revision` (the new revision), `status` and `item` (the authoritative record) are set; no message/code. accepted=false: the deal is unchanged, `message` says why and `code` is the machine-readable reason when there is one; `item` (the authoritative current record) is present only with `conflict` — a stale `base_revision` — so the client can adopt it instead of retrying blind. The outcome of the BF confirmation arrives later as `outcome` and `event` pushes.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AmendResult".
 */
export interface DealV2AmendResult {
  deal_id: DealV2Id;
  accepted: boolean;
  revision?: number;
  status?: DealStatus;
  item?: DealV2Detail;
  message?: string;
  code?: AfbwsCommonV1_ErrorCode;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AckEvent".
 */
export interface DealV2AckEvent {
  schema: 'afb.deal.trigger_ack.v2';
  /**
   * Notification id formed by AFB: `mail-xxxx-xxxx-xxxx`.
   */
  notification_id: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2AckResultItem".
 */
export interface DealV2AckResultItem {
  schema: 'afbws.deal.ack_result.v2';
  /**
   * Notification id formed by AFB: `mail-xxxx-xxxx-xxxx`.
   */
  notification_id: string;
  status: 'ok' | 'not_found';
}
/**
 * Only for a whole request (invalid_schema, invalid_channel, forbidden, internal_error, ...). Per-deal failures of a batched publish/rebind/operation/amend are rows with accepted=false in that response's `results[]` (a stale `base_revision` is `code: conflict` with the current `item` there); no code carries `item` or `details`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Error".
 */
export interface DealV2Error {
  channel: 'deal';
  schema: 'afbws.deal.error.v2';
  request_id: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
}
/**
 * REPLACE per deal: for every item the client overwrites its cached copy identified by `item.deal_id`, never merges. One mutation (one batch command) = ONE push carrying all deals it changed. It carries NO command outcome — that is `afbws.deal.outcome.v2`; and no thin events are merged into it — see `afbws.deal.event.v2`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Record".
 */
export interface DealV2Record {
  channel: 'deal';
  schema: 'afbws.deal.record.v2';
  /**
   * @minItems 1
   */
  items: [DealV2Detail, ...DealV2Detail[]];
}
/**
 * A separate push, so the client does not need the whole record just to show a toast; `items[]` (at least one), each is an independent outcome (see outcomeItem).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Outcome".
 */
export interface DealV2Outcome {
  channel: 'deal';
  schema: 'afbws.deal.outcome.v2';
  /**
   * @minItems 1
   */
  items: [DealV2OutcomeItem, ...DealV2OutcomeItem[]];
}
/**
 * A separate push, so the client does not need the whole record just to show a toast. AFB composes no user-facing texts: it passes through what BF returned, the text is built on the frontend. result=rejected: any BF rejection (`code` required). result=accepted: only the confirmation of `deal.amend` (the one accepted outcome the server reports), without code/message/broker_error.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2OutcomeItem".
 */
export interface DealV2OutcomeItem {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  /**
   * Command type this outcome refers to (`deal.amend`, `deal.publish`, `deal.operation`, `deal.resync`, ...), null for an outcome not caused by a command (an execution rejection).
   */
  command: string | null;
  result: 'accepted' | 'rejected';
  /**
   * Rejection code from BF `deal.rejected.code`. Only with result=rejected.
   */
  code?: string;
  /**
   * Message exactly as received from BF. Only with result=rejected.
   */
  message?: string | null;
  broker_error?: PayloadsDealRejected_BrokerError;
}
/**
 * `events[]` (at least one) in order of occurrence, each a typed eventItem (a thin, allow-listed fact — never a state snapshot or a raw BF payload).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Event".
 */
export interface DealV2Event {
  channel: 'deal';
  schema: 'afbws.deal.event.v2';
  /**
   * @minItems 1
   */
  events: [DealV2EventItem, ...DealV2EventItem[]];
}
/**
 * Request: `deal_id`; `request_id` is required. Response (same `request_id`): `deal_id`, `events[]` in order of occurrence, each an eventItem. An unknown or foreign deal is `afbws.deal.error.v2` with `code: not_found`. Hidden deals of the owner are served too. No server push (live events come as `afbws.deal.event.v2`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsDealChannelV2_Events".
 */
export interface AfbwsDealChannelV2_Events {
  channel: 'deal';
  schema: 'afbws.deal.events.v2';
  request_id: AfbwsCommonV1_RequestId;
  deal_id: DealV2Id;
  /**
   * Response only.
   */
  events?: DealV2EventItem[];
}
/**
 * Not persisted. ONE push per tick for all open deals of the user: `items[]` (at least one).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Pnl".
 */
export interface DealV2Pnl {
  channel: 'deal';
  schema: 'afbws.deal.pnl.v2';
  /**
   * @minItems 1
   */
  items: [DealV2PnlItem, ...DealV2PnlItem[]];
}
/**
 * `trend` is deliberately absent — a frontend-only projection computed from consecutive pushes.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2PnlItem".
 */
export interface DealV2PnlItem {
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  /**
   * Decimal string
   */
  unrealized: string;
  currency: string;
  qty: number;
  /**
   * Decimal string
   */
  avg_price: string;
  /**
   * Decimal string
   */
  last_price: string;
  as_of: string;
}
/**
 * Server-initiated; same ack discipline as alarms: a reconnect redelivers events that were not acked (afbws.deal.ack.v2).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Triggered".
 */
export interface DealV2Triggered {
  channel: 'deal';
  schema: 'afbws.deal.triggered.v2';
  /**
   * @minItems 1
   */
  events: [DealV2TriggerEvent, ...DealV2TriggerEvent[]];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2TriggerStatusChanged".
 */
export interface DealV2TriggerStatusChanged {
  schema: 'afb.deal.trigger.v2';
  /**
   * Notification id formed by AFB: `mail-xxxx-xxxx-xxxx`.
   */
  notification_id: string;
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  event: 'status_changed';
  created_at: string;
  data: DealV2StatusChangedData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2TriggerRejected".
 */
export interface DealV2TriggerRejected {
  schema: 'afb.deal.trigger.v2';
  /**
   * Notification id formed by AFB: `mail-xxxx-xxxx-xxxx`.
   */
  notification_id: string;
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  event: 'rejected';
  created_at: string;
  data: DealV2RejectedData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2TriggerReport".
 */
export interface DealV2TriggerReport {
  schema: 'afb.deal.trigger.v2';
  /**
   * Notification id formed by AFB: `mail-xxxx-xxxx-xxxx`.
   */
  notification_id: string;
  deal_id: DealV2Id;
  bf_id: DealV2BfId;
  event: 'report';
  created_at: string;
  data: DealV2TriggerReportData;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2TriggerReportData".
 */
export interface DealV2TriggerReportData {
  status: DealStatus;
  close_reason?: string;
}
/**
 * Explicit allow-list built by backend/trade/public_views.py::deal_summary, never a serialization of the persisted DealState (source_refs, status_history, event_journal, raw orders/positions, observed, owner_user_id never appear). `sizing` is the user-set {mode,value} from the «Риск и объём» block — NOT the broker_sizing projection, see `broker_sizing`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2Summary".
 */
export interface DealV2Summary {
  deal_id: DealV2Id;
  revision: number;
  status: DealStatus;
  execution_phase: DealExecutionPhase;
  bf_id: DealV2BfId;
  /**
   * The deal's account — the only source of the plan-to-account binding. Its id is the `account` row id in trading.db (`account-xxxx-xxxx-xxxx`).
   */
  account_id: string;
  tradeplan_id: TradeplanId;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  market?: 'stock' | 'futures' | 'currency';
  direction: 'long' | 'short';
  sizing?: DealSizing;
  execution_policy?: DealExecutionPolicy;
  broker_sizing?: DealV2SizingDisplay;
  realized_pnl?: DealV2RealizedPnl;
  position?: DealV2OpenPosition;
  created_at: string;
  updated_at: string;
}
/**
 * Explicit allow-list projector output over afb.deal.v2 (../deal.v2.json), built by backend/trade/public_views.py — never a serialization of the persisted DealState file. Deliberately NOT an allOf+$ref extension of the whole wire root: those wire schemas declare `owner`/`archive_reason` in their own `properties` with no `additionalProperties: false`, so those fields would count as already-'evaluated' and survive an outer `unevaluatedProperties: false` — the only way to actually drop them is to define this object's own shape directly and reuse the wire schemas' field-level $defs (target, sizing, conditions, execution policy) rather than their root. `source` is strict and requires `tradeplan_id` — the single public link back to the owning tradeplan; `source.kind`/`draft_id`, compile snapshots and raw phase-B overrides never appear here. The one internal field that IS projected — per-leg, not on `source` — is `leg_id` (v2 legs only), the plan-leg identity the frontend needs to tell which deal leg still tracks which plan leg.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealPublicV1".
 */
export interface DealPublicDealV2 {
  schema: 'afb.deal.v2';
  deal_id: string;
  revision: number;
  target: DealTarget;
  direction: 'long' | 'short';
  /**
   * @minItems 1
   */
  entry: [
    {
      leg_id?: LegId;
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    },
    ...{
      leg_id?: LegId;
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    }[]
  ];
  stop_loss?: DealPublicExitList;
  take_profit?: DealPublicExitList;
  sizing: DealSizing;
  execution_policy?: DealExecutionPolicy;
  source: DealPublicSource;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealPublicDealV2".
 */
export interface DealPublicDealV21 {
  schema: 'afb.deal.v2';
  deal_id: string;
  revision: number;
  target: DealTarget;
  direction: 'long' | 'short';
  /**
   * @minItems 1
   */
  entry: [
    {
      leg_id?: LegId;
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    },
    ...{
      leg_id?: LegId;
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    }[]
  ];
  stop_loss?: DealPublicExitList;
  take_profit?: DealPublicExitList;
  sizing: DealSizing;
  execution_policy?: DealExecutionPolicy;
  source: DealPublicSource;
}
/**
 * Request: optional filters `ids[]` and/or `instrument_keys[]` (both given = intersection; none = every primitive the caller owns). Response: same `request_id`, `items[]` (afb.gp.v2) — possibly empty, never an error for a missing id. There is no separate `get`: use `ids`. `items` is response-only; a request carrying `items` together with a filter is invalid.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2List".
 */
export interface GpV2List {
  channel: 'gp';
  schema: 'afbws.gp.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [string, ...string[]];
  /**
   * @minItems 1
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  items?: GpV2[];
}
/**
 * line, line_enter, line_sl, line_tp, arrow_up, arrow_down.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2PrimitiveSettingsLine".
 */
export interface GpV2PrimitiveSettingsLine {
  start: GpV2Point;
}
/**
 * note.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2PrimitiveSettingsNote".
 */
export interface GpV2PrimitiveSettingsNote {
  start: GpV2Point;
  text?: string;
}
/**
 * rectangle: box strictly between the two corner points, optional text inside (<=160).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_PrimitiveSettingsRect".
 */
export interface GpV2_PrimitiveSettingsRect {
  start: GpV2Point;
  stop: GpV2Point;
  text?: string;
}
/**
 * zone, ruler, trendline, fibonacci.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2PrimitiveSettingsTwoPoint".
 */
export interface GpV2PrimitiveSettingsTwoPoint {
  start: GpV2Point;
  stop: GpV2Point;
}
/**
 * `item` carries the authoritative current record when the client should see it (a rejected move restores the server's version, not the client's optimistic one). `details` is populated on `conflict` (linked tradeplans/deals, locked scopes).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Rejection".
 */
export interface GpV2Rejection {
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
  item?: GpV2;
  details?: GpV2ErrorDetails;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2ErrorDetails".
 */
export interface GpV2ErrorDetails {
  tradeplan_ids?: string[];
  deal_ids?: string[];
  locked_scopes?: ('entry' | 'stop_loss' | 'take_profit')[];
}
/**
 * Request: only `request_id`. Response (same `request_id`): `items[]` — the caller's merged list (shared + personal).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2IndicatorList".
 */
export interface GpV2IndicatorList {
  channel: 'gp';
  schema: 'afbws.gp.indicator.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  items?: GpV2Indicator[];
}
/**
 * `scope: shared` indicators are common to all users and editable only by a manager; `personal` belong to the caller. `settings` carry the calculation parameters only, `style` the complete look of the series. Whether an indicator is shown on the chart is not part of the protocol (per-device view setting kept in the client's localStorage). `type` is an open string (pattern `^[a-z][a-z0-9_]*$`), not an enum; the server computes only wma/kama/psar (alarm indicator conditions, virtual account), other types are stored and returned as is. Type `cot` is chart-only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Indicator".
 */
export interface GpV2Indicator {
  id: string;
  /**
   * Indicator type, an open set: indicators are computed by the frontend, so a new indicator needs no protocol change. Known: wma, kama, psar, cot.
   */
  type: string;
  settings: GpV2IndicatorSettings;
  style: GpV2SeriesStyle;
  scope: 'shared' | 'personal';
}
/**
 * Calculation parameters of an indicator (not its look: colour, width and dash style are in `indicator.style`). Typed optional keys of the built-in indicators: period (wma, cot); erPeriod/fastPeriod/slowPeriod (kama); start/maximum/increment (psar). Any other key is allowed (value: number, string or boolean), except `enabled` (per-device view flag, never protocol) and `color`/`lineWidth`/`lineStyle` (moved to `style`) — indicators are computed by the frontend, so a new indicator brings its own parameters without a protocol change. Mirrors the parameter part of IndicatorInstance.settings of the frontend chart.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2IndicatorSettings".
 */
export interface GpV2IndicatorSettings {
  enabled?: never;
  color?: never;
  lineWidth?: never;
  lineStyle?: never;
  period?: number;
  erPeriod?: number;
  fastPeriod?: number;
  slowPeriod?: number;
  start?: number;
  maximum?: number;
  increment?: number;
  [k: string]: unknown;
}
/**
 * Complete style: all keys except the optional `bottomColor` are required, unknown keys are rejected. Used for every dataset that is not `candles`, and for chart indicators. `lineWidth`/`lineStyle` are meaningful for Line/Area/Baseline.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2SeriesStyle".
 */
export interface GpV2SeriesStyle {
  /**
   * How the series is drawn.
   */
  seriesType: 'Line' | 'Area' | 'Baseline' | 'Histogram';
  /**
   * Series colour.
   */
  color: string;
  /**
   * Line thickness.
   */
  lineWidth: number;
  /**
   * Dash style.
   */
  lineStyle: number;
  /**
   * Colour below the base (0; 50 for `percent`); read only when `seriesType` is `Baseline`; absent means the frontend draws `#ef5350ff`.
   */
  bottomColor?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2IndicatorRejection".
 */
export interface GpV2IndicatorRejection {
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
}
/**
 * Request: only `request_id`. Response (same `request_id`): `items[]` — a regular user gets the shared nodes (series and groups) plus their own shadows (`scope: personal`, no `field`, `parent_id` = a shared series, own `id`: the personal style, readers take `field`/`unit` — and `name` when the shadow has none — from the parent series); staff additionally get their own series and groups (`scope: personal`, visible to the author only). The tree is built by `parent_id`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_DatasetList".
 */
export interface AfbwsGpChannelV2_DatasetList {
  channel: 'gp';
  schema: 'afbws.gp.dataset.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  items?: GpV2_Dataset[];
}
/**
 * A node of the dataset tree: a series, a group or a shadow. The kind is told by the data, there is no kind column. SERIES: `field` is set; a primary-data field (or the candle series) that staff made available, with a name and a style. GROUP: no `field`, `scope` as the parent allows, the parent is a group or the root; groups only organise the tree, their `style` is always `{}`. SHADOW: no `field`, `scope: personal`, `parent_id` is a SHARED series; it is the caller's personal style of that series and has its OWN `id` (not the id of the series): only `style` (and optionally its own `name`) is meaningful, readers take `field`/`unit` from the parent and `name` from the parent when the shadow has none; any user may create it, at most one per (owner, shared series), it is visible and pushed to its owner only. `scope: shared` is visible to everyone, changed and deleted by staff only; a shared preset may reference shared series only; a shared row cannot have a personal group as parent. `parent_id` is the id of the parent group (series, group) or of the shared series (shadow); absent or null is the root; cycles are forbidden. `field` is immutable after creation: another field is a new series. `name` is required for a series and a group (checked by the server), optional for a shadow. `unit` is filled by the server from the field registry for series only and is ignored in `set`. `style` is the complete style (see `$defs/datasetStyle`); the kind-vs-keys check is done by the server. A series is usable in alarm/plan/deal conditions (`condition.v1.json#/$defs/datasetExpr`) when its `field` is `<source>.<name>` without `@median`/`@window` and the pair is in AFB's condition dictionary for the instrument's market.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_Dataset".
 */
export interface GpV2_Dataset {
  id: GpV2_DatasetId;
  /**
   * Parent node: a group (for a series or a group), a shared series (for a shadow); absent or null = root.
   */
  parent_id?: GpV2_DatasetId | null;
  scope: 'shared' | 'personal';
  /**
   * Label in the UI. Required for a series and a group (checked by the server); a shadow may omit it and then shows the name of its parent series.
   */
  name?: string;
  /**
   * Primary-data field; present only in a series (absent in a group and a shadow). Immutable after creation.
   */
  field?: string;
  /**
   * Unit of the field's values, set by the server from the registry for series only (absent in a group and a shadow); ignored in `set`.
   */
  unit?: 'price' | 'lots' | 'rub' | 'count' | 'contracts' | 'persons' | 'ratio' | 'hhi' | 'percent';
  style: GpV2DatasetStyle;
}
/**
 * Complete style: all keys are required, unknown keys are rejected. The wick is drawn in the body colour. Volume bars under the candles use their own up/down colours.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2CandleStyle".
 */
export interface GpV2CandleStyle {
  /**
   * Which series class draws the price: Japanese candles or OHLC bars.
   */
  chartType: 'candles' | 'bars';
  /**
   * Colour of a rising candle/bar (and its wick).
   */
  upColor: string;
  /**
   * Colour of a falling candle/bar (and its wick).
   */
  downColor: string;
  /**
   * Colour of the volume bar of a rising candle.
   */
  volumeUpColor: string;
  /**
   * Colour of the volume bar of a falling candle.
   */
  volumeDownColor: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_DatasetRejection".
 */
export interface GpV2_DatasetRejection {
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
}
/**
 * Request: only `request_id`. Response (same `request_id`): `items[]` — the caller's merged list (shared + personal).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_PresetList".
 */
export interface AfbwsGpChannelV2_PresetList {
  channel: 'gp';
  schema: 'afbws.gp.preset.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  items?: GpV2_Preset[];
}
/**
 * A snapshot of a chart layout: which datasets are drawn on which pane. `scope: shared` presets are common to all users and editable only by staff; `personal` belong to the caller. `panes` has three panes: `price` (the candle pane), `upper` and `lower` (the two extra panes); each is an array of at most 16 `presetItem`s, the ORDER is the draw and legend order. Rules (checked by the server in `preset.set`, `validation_error` otherwise; the frontend checks them too): at most 16 items per pane; a dataset does not repeat on one pane (it may on different panes); a referenced dataset must exist, be a SERIES (not a shadow, not a group) and be visible to the author; a shared preset may reference shared series only. The candle series is not placed in panes. Applying a preset copies its `panes` into the chart slot; later edits of the slot do not change the preset, and later edits of a shared preset do not reach those who applied it. WMA/KAMA/PSAR indicators are not part of a preset.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_Preset".
 */
export interface GpV2_Preset {
  id: string;
  scope: 'shared' | 'personal';
  name: string;
  panes: {
    /**
     * @maxItems 16
     */
    price:
      | []
      | [GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ];
    /**
     * @maxItems 16
     */
    upper:
      | []
      | [GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ];
    /**
     * @maxItems 16
     */
    lower:
      | []
      | [GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem, GpV2_PresetItem]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ]
      | [
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem,
          GpV2_PresetItem
        ];
  };
}
/**
 * `dataset` is the id of a dataset series (`$defs/dataset.id`). The item carries layout only, no style: `dataset` references a SERIES only (not a shadow and not a group); the style belongs to the series (shared, or the style of the user's shadow of it, applied wherever the series stands).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2_PresetItem".
 */
export interface GpV2_PresetItem {
  dataset: string;
  /**
   * Whether the series is shown; a hidden series stays in the layout. Absent means true.
   */
  visible?: boolean;
  /**
   * Price scale of the series on its pane: `right` = the pane's common right scale, `left` = the pane's common left scale, `own` = the series' own invisible overlay scale (stretched over the pane height). Absent means the default by the dataset's scale class: normalized series (fixed range) on `left`, others on `right`, on the price pane on `own`.
   */
  scale?: 'right' | 'left' | 'own';
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsGpChannelV2_PresetRejection".
 */
export interface AfbwsGpChannelV2_PresetRejection {
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
}
/**
 * Keys are primitive kinds; a kind that is absent has no stored override (the client falls back to its defaults).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2PrimitiveStyles".
 */
export interface GpV2PrimitiveStyles {
  line?: GpV2LineObjectStyle;
  line_enter?: GpV2LineObjectStyle;
  line_sl?: GpV2LineObjectStyle;
  line_tp?: GpV2LineObjectStyle;
  note?: GpV2LineObjectStyle;
  zone?: GpV2LineObjectStyle;
  ruler?: GpV2LineObjectStyle;
  trendline?: GpV2LineObjectStyle;
  fibonacci?: GpV2LineObjectStyle;
  arrow_up?: GpV2LineObjectStyle;
  arrow_down?: GpV2LineObjectStyle;
  rectangle?: GpV2LineObjectStyle;
}
/**
 * Complete style: all keys are required, unknown keys are rejected. Stored per primitive kind (personal row, otherwise the shared one) and read by the primitives plugin, plan levels (`line_enter`/`line_sl`/`line_tp`) and axis labels. For `note` the colour is that of the callout line, frame and text.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2LineObjectStyle".
 */
export interface GpV2LineObjectStyle {
  /**
   * Line colour.
   */
  color: string;
  /**
   * Line thickness.
   */
  lineWidth: number;
  /**
   * Dash style.
   */
  lineStyle: number;
}
/**
 * Used when the request as a whole fails (invalid_schema, forbidden channel, internal_error, ...). Per-item failures of a batched set/delete/indicator.* are reported in that response's `rejected[]`, not here. `details` is populated on `conflict`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "GpV2Error".
 */
export interface GpV2Error {
  channel: 'gp';
  schema: 'afbws.gp.error.v2';
  request_id: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  details?: GpV2ErrorDetails;
}
/**
 * A node of the category tree; its position in `collections[]` is the display order. `asset_ids` is the ordered composition (assets filed into it).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Collection".
 */
export interface AfbwsInstrumentChannelV2_Collection {
  id: string;
  name: string;
  parent_id?: string | null;
  /**
   * Opaque icon key. Omitted in a request: unchanged; null: clears.
   */
  icon_id?: string | null;
  /**
   * Omitted in a request: unchanged; null: clears.
   */
  icon_color?: AfbwsInstrumentChannelV2_FavoriteColor | null;
  asset_ids: string[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Asset".
 */
export interface AfbwsInstrumentChannelV2_Asset {
  id: string;
  name: string;
  collection_id: string | null;
  members: AfbwsInstrumentChannelV2_Member[];
}
/**
 * One ordered member of an asset: `listing` (ref = instrument_key) or `derivative` (ref = derivative code `MIC:CODE`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Member".
 */
export interface AfbwsInstrumentChannelV2_Member {
  kind: 'listing' | 'derivative';
  ref: string;
}
/**
 * A catalog instrument card of ANY class (stock, future, index, currency, bond, option): the single card shape for `catalog` and `lookup`. `instrument_key` is the identity; `ticker` is a display attribute only (for non-MISX it is `MIC:TICKER`) and is never an address in this channel. `class`, `lifecycle`, `archived_reason` and `traits` were added to the former listing (additive for older readers). `catalog` carries only active curated instruments; `lookup` may also return archived ones.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_InstrumentCard".
 */
export interface AfbwsInstrumentChannelV2_InstrumentCard {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  mic: string;
  board?: string | null;
  market: string;
  ticker: string;
  name: string;
  shortname?: string | null;
  currency?: string | null;
  decimals?: number | null;
  lot_size?: number | null;
  /**
   * Decimal string, never a float.
   */
  price_step?: string | null;
  /**
   * Decimal string, never a float.
   */
  step_price?: string | null;
  expiration?: string | null;
  isin?: string | null;
  derivative?: string | null;
  source: string;
  /**
   * Instrument class. Drives the badge and the plaque choice (a bond opens the bond plaque).
   */
  class: 'stock' | 'future' | 'index' | 'currency' | 'bond' | 'option';
  /**
   * `archived`: the instrument is no longer in the source (expired contract, matured bond, delisted), but is still addressable by key (`lookup`).
   */
  lifecycle: 'active' | 'archived';
  /**
   * Why the instrument was archived (`expired`, `missing_from_source`, `matured`, `delisted`); null while `lifecycle` is `active`.
   */
  archived_reason: string | null;
  traits: AfbwsInstrumentChannelV2_Traits;
}
/**
 * Which functions an instrument supports. The frontend enables buttons by traits; a request for a function the traits switch off is answered with `not_supported` (unknown key: `not_found`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Traits".
 */
export interface AfbwsInstrumentChannelV2_Traits {
  /**
   * How the price is quoted: in currency units, or in percent of the face value (bonds). Drives price labels and P&L.
   */
  price_unit: 'money' | 'percent_of_face';
  /**
   * Candle chart is available.
   */
  charts: boolean;
  /**
   * Chart drawing primitives are available.
   */
  primitives: boolean;
  /**
   * Alarms are available.
   */
  alarms: boolean;
  /**
   * Bottom panel and `dataset` conditions are available.
   */
  datasets: boolean;
  /**
   * Trade plans and deals are available.
   */
  plans: boolean;
  /**
   * Deals on the virtual account are available. Real-account trading is per account in `detail` and is not duplicated here.
   */
  virtual_trading: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Derivative".
 */
export interface AfbwsInstrumentChannelV2_Derivative {
  code: string;
  kind: 'perpetual' | 'series' | 'options';
  name: string;
  underlying_key?: AfbwsCommonV1_InstrumentKey | null;
  source: string;
}
/**
 * Request: only `request_id`. Response: `favorites` in display order (array position is the order); entries of both kinds (`instrument`, `asset`) share ONE order; a bond is an `instrument` entry keyed by its `instrument_key`. Entries that are bonds are returned only to connections with the capability `bonds`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Favorites".
 */
export interface AfbwsInstrumentChannelV2_Favorites {
  channel: 'instrument';
  schema: 'afbws.instrument.favorites.v2';
  request_id?: AfbwsCommonV1_RequestId;
  favorites?: AfbwsInstrumentChannelV2_FavoriteEntry[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_FavoriteEntry".
 */
export interface AfbwsInstrumentChannelV2_FavoriteEntry {
  kind: 'instrument' | 'asset';
  key: string;
  color: AfbwsInstrumentChannelV2_FavoriteColor;
}
/**
 * No CAS: `mark` (paint or repaint), `unmark` (idempotent removal) and `order` (REPLACES the whole display order; refs of kind `instrument`/`asset`) are idempotent. A ref that resolves to a bond (kind `instrument`, `key` = the bond's `instrument_key`) requires the capability `bonds`, otherwise the request is refused with `forbidden`; an unknown `instrument_key` in `mark` is a `validation_error`. Request: any of `mark`/`unmark`/`order`. Response: `marked`/`unmarked`/`order` — only the sections that were present in the request; `unmarked` lists only refs that really were favorites. A response is recognised by `marked`/`unmarked`; an `order`-only request and its echo have the same shape.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Paint".
 */
export interface AfbwsInstrumentChannelV2_Paint {
  channel: 'instrument';
  schema: 'afbws.instrument.paint.v2';
  request_id?: AfbwsCommonV1_RequestId;
  mark?: AfbwsInstrumentChannelV2_FavoriteEntry[];
  unmark?: AfbwsInstrumentChannelV2_FavoriteRef[];
  order?: AfbwsInstrumentChannelV2_FavoriteRef[];
  marked?: AfbwsInstrumentChannelV2_FavoriteEntry[];
  unmarked?: AfbwsInstrumentChannelV2_FavoriteRef[];
}
/**
 * `key` is an `instrument_key` for kind `instrument` (any class: a bond is an ordinary instrument, its key is `MISX:<board>:<secid>`) and an `asset_id` for kind `asset`. The capability `bonds` is checked by the instrument's `class`: `paint` (`mark`/`unmark`/`order`) with a ref that resolves to a bond from a connection without it is refused with `forbidden`, and bond entries are returned in `favorites` only to connections with `bonds` (without it they stay stored, just not sent).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_FavoriteRef".
 */
export interface AfbwsInstrumentChannelV2_FavoriteRef {
  kind: 'instrument' | 'asset';
  key: string;
}
/**
 * One expiring contract the caller uses, ready for the replace card (computed by the server). `ticker` is display only.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_ExpirationNotice".
 */
export interface AfbwsInstrumentChannelV2_ExpirationNotice {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  ticker: string;
  shortname?: string;
  expiration: string;
  days_left: number;
  usage: AfbwsInstrumentChannelV2_ExpirationUsage;
  candidates: AfbwsInstrumentChannelV2_ExpirationCandidate[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_ExpirationUsage".
 */
export interface AfbwsInstrumentChannelV2_ExpirationUsage {
  alarms: number;
  primitives: number;
  sets: number;
  favorites: number;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_ExpirationCandidate".
 */
export interface AfbwsInstrumentChannelV2_ExpirationCandidate {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  ticker: string;
  expiration: string;
  shortname?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_ReplaceRejection".
 */
export interface AfbwsInstrumentChannelV2_ReplaceRejection {
  kind: AfbwsInstrumentChannelV2_ReplaceKind;
  id: string;
  code: 'not_found' | 'validation_error' | 'conflict' | 'forbidden' | 'internal_error';
  message?: string;
}
/**
 * A broker account (or the virtual one) of the caller. `account_id` is what the trading parameters depend on; `bf_id` accompanies it while an account id is unique only within a connector.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_AccountRef".
 */
export interface AfbwsInstrumentChannelV2_AccountRef {
  bf_id: string;
  account_id: string;
}
/**
 * A key that `lookup` did not return.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_LookupMissing".
 */
export interface AfbwsInstrumentChannelV2_LookupMissing {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  code: 'not_found' | 'forbidden';
}
/**
 * `details`: `catalog_revision` / `user_revision` for `conflict`; `set_ids` / `asset_ids` / `instrument_keys` naming the rows at fault for `forbidden` / `validation_error`; `limit` for a tier-limit overflow. `not_supported`: the key is known, but the function is switched off by the instrument's traits (e.g. `detail` of a bond).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsInstrumentChannelV2_Error".
 */
export interface AfbwsInstrumentChannelV2_Error {
  channel: 'instrument';
  schema: 'afbws.instrument.error.v2';
  request_id?: AfbwsCommonV1_RequestId;
  code:
    | 'forbidden'
    | 'invalid_schema'
    | 'invalid_channel'
    | 'unsupported_action'
    | 'validation_error'
    | 'not_found'
    | 'conflict'
    | 'bf_offline'
    | 'not_supported'
    | 'internal_error';
  message: string;
  details?: {
    catalog_revision?: number;
    user_revision?: number;
    set_ids?: string[];
    asset_ids?: string[];
    instrument_keys?: string[];
    limit?: {
      key: string;
      allowed: number;
      requested: number;
    };
  };
}
/**
 * Запись коннектора BF (`afbws.link.connector.v3`). Одна для всех, без ролевых видов: пользователь видит только свои коннекторы (владелец — тот, кто создал). Рантайм-состояние (`connected`, `daemon`, `session`) в запись не входит — оно приходит отдельной записью `afbws.link.state.v3` (операция `status`). `type` и `broker` — открытые множества, не enum: допустимые значения задаёт бэкенд (реестр типов коннектора и каталог брокеров), новый тип или брокер не требует правки схемы; оба задаются при создании и не меняются. Что умеет коннектор, фронт определяет по `commands`, а не по `type`. См. AFB/docs/ws/link.md.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkConnectorV3".
 */
export interface LinkConnectorV3 {
  schema: 'afbws.link.connector.v3';
  /**
   * Ключ коннектора. При создании его задаёт клиент в формате `bf-xxxx-xxxx-xxxx`, формат проверяет бэкенд.
   */
  bf_id: string;
  /**
   * Тип коннектора из реестра типов бэкенда (сейчас `daemon`, `session`). Задаётся при создании, не меняется. Не enum: новый тип — запись реестра, без правки схемы. Для `session` отсутствие связи (`connected=false`) — штатное состояние.
   */
  type: string;
  /**
   * Брокер из каталога брокеров бэкенда. Задаётся при создании, не меняется. Не enum.
   */
  broker: string;
  /**
   * Название для пользователя.
   */
  name: string;
  /**
   * Необязательная подсказка, показывается в интерфейсе.
   */
  description?: string;
  /**
   * Выключенный коннектор не принимается в hello, сделки на нём не публикуются. Включить можно только привязанный.
   */
  enabled: boolean;
  execution_policy: LinkConnectorExecutionPolicy;
  /**
   * Есть ключ BF (коннектор привязан).
   */
  paired: boolean;
  /**
   * null или срок действия текущей строки привязки (ISO). Не null — привязка ожидается.
   */
  pairing_expires_at: string | null;
  /**
   * Команды (операция `command`), доступные этому коннектору: реестр команд бэкенда по типу (сейчас `["restart"]` у `daemon`, `[]` у `session`). Действия в интерфейсе строятся по этому списку.
   */
  commands: string[];
  /**
   * Broker accounts available by the connector's token, from the last BF report (`broker.accounts`); stored with the connector. An empty array — no report yet. The record has no link of an AFB account (it is stored on the account, `afbws.account.bind.v2`). Read when choosing a broker account to link.
   */
  accounts: {
    /**
     * Account number at the broker.
     */
    external_id: string;
  }[];
  /**
   * The connector token gives read-only access. Computed by the backend from the last `broker.accounts` report: true if all accounts of the report are readonly. null — no report yet.
   */
  readonly: boolean | null;
  /**
   * Time of the last `broker.accounts` report (ISO). For a session connector — the time of the last connection. null — no report yet.
   */
  accounts_at: string | null;
}
/**
 * База политики исполнения сделок на этом коннекторе.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkConnectorExecutionPolicy".
 */
export interface LinkConnectorExecutionPolicy {
  max_spread_steps?: number;
  execution_mode?: 'client' | 'hybrid';
  backstop?: LinkConnectorBackstop;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkConnectorBackstop".
 */
export interface LinkConnectorBackstop {
  offset_steps?: number;
  max_loss_steps?: number;
}
/**
 * Создание: новый `bf_id` (формат `bf-xxxx-xxxx-xxxx`, клиент задаёт сам), обязательны `type`, `broker`, `name` (проверяет бэкенд: схема допускает любой набор полей, обязательность по виду операции — не её дело). Правка: существующий `bf_id` и любые из `name`, `description`, `enabled`, `execution_policy`. `type` и `broker` в правке бэкенд отклоняет `rejected` с кодом `validation_error` (схема их допускает, решает бэкенд).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3SetInput".
 */
export interface LinkV3SetInput {
  bf_id: string;
  type?: string;
  broker?: string;
  name?: string;
  description?: string;
  enabled?: boolean;
  execution_policy?: LinkConnectorExecutionPolicy;
}
/**
 * `item` (текущая авторитетная запись) допустим только с кодом `conflict`. Коды: forbidden — создание без capability `trade` или чужой коннектор; limit — достигнут предел `max_connectors`; conflict — у коннектора активные сделки (delete); validation_error — неверные данные, в т.ч. `type`/`broker` в правке; unsupported_action — команда неизвестна или не поддерживается типом коннектора; bf_offline — BF не на связи; not_paired — коннектор не привязан; not_found — нет такого коннектора (или он чужой).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Rejection".
 */
export interface LinkV3Rejection {
  id: string;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
  details?: {};
  item?: LinkConnectorV3;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3PairItem".
 */
export interface LinkV3PairItem {
  id: string;
  item: LinkConnectorV3;
  pairing_string: string;
  expires_at: string;
}
/**
 * Только рантайм-состояние BF — никогда не несёт name/broker/type/политику/конфиг (это `afbws.link.connector.v3`). `updated_at` — момент ПОСЛЕДНЕГО ИЗМЕНЕНИЯ состояния (connected, heartbeat_stale, daemon/session), а не последнего heartbeat: повторные heartbeat без изменений не двигают `updated_at` и не дают пуша. Полей времени/интервала heartbeat нет, клиенту нужен только `heartbeat_stale`. `daemon` — null до первого daemon.status после подключения; `session` — null, пока `connected` = false (отключение сбрасывает оба). Для коннектора типа `session` `connected=false` — штатное состояние, не авария. `dry_run` в `session` нет: AFB его не хранит и не показывает.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3StatusItem".
 */
export interface LinkV3StatusItem {
  schema: 'afbws.link.state.v3';
  bf_id: string;
  connected: boolean;
  /**
   * Признак AFB: heartbeat не было дольше 3 согласованных интервалов.
   */
  heartbeat_stale: boolean;
  /**
   * ISO-время последнего изменения этой записи (не последнего heartbeat).
   */
  updated_at: string;
  daemon: null | DaemonStatusPayload;
  session: null | LinkV3Session;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DaemonStatusPayload".
 */
export interface DaemonStatusPayload {
  active?: boolean;
  bf_id: string;
  broker_connected?: boolean;
  code: string;
  reason: string;
  state?: string;
  severity?: 'ok' | 'warning' | 'critical';
  health?: {
    overall?: 'ok' | 'warning' | 'critical';
    points?: {};
    [k: string]: unknown;
  };
  changes?: {
    point?: string;
    from?: string;
    to?: string;
    [k: string]: unknown;
  }[];
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Session".
 */
export interface LinkV3Session {
  account_id: string;
  capabilities: {
    [k: string]: unknown;
  };
}
/**
 * Поэлементные отказы массовой операции приходят в `rejected[]` ответа, не здесь. `code` — закрытое общее множество errorCode.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "LinkV3Error".
 */
export interface LinkV3Error {
  channel: 'link';
  schema: 'afbws.link.error.v3';
  request_id: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  details?: {};
}
/**
 * The client states its whole desired subscription scope every time; the server does not diff against a previous `subscribe`. `quotes` is the favorites price-plaque scope: `instrument_keys` to track. `futures` opts into the futures screener scope: a full quote+oi+oi_daily snapshot of every futures instrument (no per-instrument list — it's all-or-nothing). Neither controls the series (candles/dataset) subscription — that one is driven entirely by `get` (target=series), see its description. An empty body — neither `quotes` nor `futures` present — unsubscribes from both. Reply is `subscription` with the same `request_id`, immediately followed by `snapshot` push(es) with `mode:"full"` for each accepted scope.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSubscribe".
 */
export interface MarketSubscribe {
  channel: 'market';
  schema: 'afbws.market.subscribe.v1';
  request_id: AfbwsCommonV1_RequestId;
  quotes?: MarketSubscriptionQuotesSpec;
  /**
   * True to subscribe to the futures screener scope (all futures instruments); omitted or false leaves/unsubscribes it.
   */
  futures?: boolean;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSubscriptionQuotesSpec".
 */
export interface MarketSubscriptionQuotesSpec {
  /**
   * @maxItems 2000
   */
  instrument_keys: AfbwsCommonV1_InstrumentKey[];
}
/**
 * `quotes` is the accepted subset of what was requested (same shape as subscribe.v1's `quotes`; absent means the quotes scope is empty/unsubscribed). `futures` always reflects the accepted state (true/false), even when the request omitted it. `rejected` lists `quotes.instrument_keys` that could not be resolved/subscribed, with a reason code. Always followed by `snapshot` push(es) with `mode:"full"` for each accepted scope.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSubscription".
 */
export interface MarketSubscription {
  channel: 'market';
  schema: 'afbws.market.subscription.v1';
  request_id: AfbwsCommonV1_RequestId;
  quotes?: MarketSubscriptionQuotesSpec;
  futures: boolean;
  rejected: MarketSubscriptionRejection[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSubscriptionRejection".
 */
export interface MarketSubscriptionRejection {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  code: AfbwsCommonV1_ErrorCode;
  message?: string;
}
/**
 * Reply to `get` (target=series) when `request_id` is present — `mode:"replace"`, the full requested range. Unsolicited push to the connection's live series subscription (see `get`'s description for how a request becomes that subscription) when `request_id` is absent — `mode:"merge"`: `tables` carries rows only at the timestamp(s) of the latest candle(s) (the just-closed bar plus the new one, on a period rollover), for every `kind` of the live subscription, not the whole history.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSeries".
 */
export interface MarketSeries {
  channel: 'market';
  schema: 'afbws.market.series.v1';
  request_id?: AfbwsCommonV1_RequestId;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  period: MarketPeriod;
  /**
   * IANA timezone of the trading venue (e.g. "Europe/Moscow") that bar boundaries and trading-day edges are aligned to. Not the client's local timezone.
   */
  tz: string;
  /**
   * When AFB received this data from its source (broker/cache), ISO-8601 with offset. Distinct from the row-level `time` (UTC unix seconds), which is when the bar/event itself occurred.
   */
  received_at: string;
  /**
   * "replace": this is the full answer to a `get` — the client replaces its local copy of this instrument+period+kind range with `tables`. "merge": this is a live push to the connection's series subscription — `tables` rows are only at the latest candle time(s) (closed bar + new bar on a period rollover); the client upserts them by `time` into its existing copy.
   */
  mode: 'replace' | 'merge';
  /**
   * Start of the range actually covered by `tables`, YYYY-MM-DD in `tz`.
   */
  from?: string;
  /**
   * End of the range actually covered by `tables`, YYYY-MM-DD in `tz`.
   */
  to?: string;
  /**
   * Where this data came from, when known.
   */
  source?: 'broker' | 'cache';
  /**
   * Optional human-readable note (e.g. partial coverage, provider fallback).
   */
  message?: string;
  /**
   * Optional, live series only: UTC unix seconds of the opening tick of each future (not-yet-formed) `period` bar after the last candle in `tables`, per MOEX's trading calendar — strictly increasing, no duplicates. AFB computes this server-side from its own trading-calendar state; there is no client-side calendar lookup. Present on the `mode:"replace"` reply to a live `get` (target=series, see `get`'s description) and re-sent on a `mode:"merge"` push only when the list actually changed (the remaining count ran low or the trading day rolled over) — a `merge` push without `future_times` means it is unchanged, the client keeps what it already has. Never present on a pure history fetch (`end_date` strictly before today). The frontend renders these as whitespace bar slots past the last real candle.
   */
  future_times?: number[];
  data_status?: AfbwsMarketChannelV1_DataStatus;
  tables: MarketSeriesTable[];
}
/**
 * Present on a `series` message only when it is NOT a normal fresh fetch: either the `moex` source's circuit breaker was open when this was built (data served from `market_cache` only — no network at all; a `candles` table may be missing entirely since candles have no persistent cache, see AFB `backend/market/tables.py::build_series_tables_cache_only`) or AFB's freshness detector found this instrument's calendar section/kind lagging behind a live market (`backend/sources/freshness.py`) while the underlying fetch itself still nominally succeeded. Absent on `data_status` means a normal, fresh answer.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsMarketChannelV1_DataStatus".
 */
export interface AfbwsMarketChannelV1_DataStatus {
  /**
   * "partial": at least one requested `kind` could not be served at all (e.g. `candles`, breaker open). "stale": every requested `kind` is present in `tables` but may lag behind the live market.
   */
  state: 'stale' | 'partial';
  /**
   * Which source this is attributed to, e.g. "moex".
   */
  source: string;
  /**
   * Human-readable cause (breaker cooldown, freshness lag, ...).
   */
  reason: string;
  /**
   * When this degraded condition started, ISO-8601 with offset.
   */
  since: string;
}
/**
 * Reply to `get` (target=snapshot) when `request_id` is present; unsolicited push to the `quotes` or `futures` subscription scope when it is absent (see `scope`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketSnapshot".
 */
export interface MarketSnapshot {
  channel: 'market';
  schema: 'afbws.market.snapshot.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Which client-side cache this snapshot replaces/updates. "quotes": the favorites subscription (accepted `subscribe.quotes`) — `mode:"full"` right after `subscribe`, then `mode:"update"` with only the quote rows that changed. "futures": the futures screener scope (accepted `subscribe.futures`) — always `mode:"full"`, `tables` covering quote + oi + oi_daily for every futures instrument; sent right after `subscribe` and again on every futures-positions (futoi) refresh from the broker (~5 min). "get": the reply to a one-shot `get` (target=snapshot) — carries `request_id`.
   */
  scope: 'quotes' | 'futures' | 'get';
  /**
   * IANA timezone of the trading venue, used to align `oi_daily`'s midnight `time` to the trading day.
   */
  tz: string;
  /**
   * When AFB received this data from its source, ISO-8601 with offset.
   */
  received_at: string;
  /**
   * "full": the complete answer to a `get`, or a full refresh of a subscription scope — the client replaces its local snapshot for that `scope`. "update": a live push carrying only the rows that changed since the last full/update — see `scope` for which scopes ever send `update`.
   */
  mode: 'full' | 'update';
  tables: MarketSnapshotTable[];
}
/**
 * Unsolicited push, no `request_id`: sent to every connection that negotiated this channel on each health-state transition of an external source (plan стабильности AFB, Этап 3 — `backend/sources/health.py`'s circuit breaker/degraded-window states) and once as a full snapshot right after this channel's first `subscribe`/`get`. Replaces the removed legacy `stream/loop_status`. `sources` lists every source AFB currently tracks (`moex`/`getcourse`); a source absent from the list has never reported a call yet — treat as "ok".
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsMarketChannelV1_SourceStatus".
 */
export interface AfbwsMarketChannelV1_SourceStatus {
  channel: 'market';
  schema: 'afbws.market.source_status.v1';
  sources: AfbwsMarketChannelV1_SourceStatusEntry[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsMarketChannelV1_SourceStatusEntry".
 */
export interface AfbwsMarketChannelV1_SourceStatusEntry {
  /**
   * e.g. "moex", "getcourse" (backend/sources/health.py source names).
   */
  source: string;
  state: 'ok' | 'degraded' | 'down';
  /**
   * When this source entered its CURRENT state, ISO-8601 with offset.
   */
  since: string;
  /**
   * Human-readable cause (window error rate/p90 for degraded, breaker cooldown for down).
   */
  reason?: string;
}
/**
 * Two client-avalanche-protection codes (plan стабильности AFB, Этап 2), both replying to the superseded/rejected `get`'s own `request_id`, not a push: `superseded` — a live `get target=series` (see `$defs/get`) was cancelled because a newer live `get` on the same connection replaced it before it finished; the client should discard the pending request silently, its chart already moved on. `busy` — the connection's concurrent heavy-`get` limit (history+live `target=series`) was exceeded, or the server is under memory pressure; carries `retry_after_sec`, the client may retry once after that delay.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketErrorResponse".
 */
export interface MarketErrorResponse {
  channel: 'market';
  schema: 'afbws.market.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  details?: {};
  /**
   * code=busy only: seconds the client should wait before retrying the same request once.
   */
  retry_after_sec?: number;
}
/**
 * The client states its whole desired set of instruments every time; the server does not diff against a previous `subscribe`. An empty `instrument_keys` unsubscribes. Reply is `subscription` with the same `request_id`, immediately followed by a `quotes` push with `mode:"full"`. Does not affect the series subscriptions, those are driven by `get` (target=series) alone.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Subscribe".
 */
export interface MarketV2Subscribe {
  channel: 'market';
  schema: 'afbws.market.subscribe.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @maxItems 2000
   */
  instrument_keys: AfbwsCommonV1_InstrumentKey[];
}
/**
 * `instrument_keys` is the accepted subset of what was requested; `rejected` lists the instruments that could not be subscribed with a reason code. Always followed by a `quotes` push with `mode:"full"`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Subscription".
 */
export interface MarketV2Subscription {
  channel: 'market';
  schema: 'afbws.market.subscription.v2';
  request_id: AfbwsCommonV1_RequestId;
  instrument_keys: AfbwsCommonV1_InstrumentKey[];
  rejected: MarketV2SubscriptionRejection[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2SubscriptionRejection".
 */
export interface MarketV2SubscriptionRejection {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  code: 'not_found' | 'forbidden' | 'not_supported';
  message?: string;
}
/**
 * Reply to `get` (target=series) when `request_id` is present — `mode:"replace"`, the full requested range; the client replaces its copy of this slot's instrument+period range with `tables`. Unsolicited push to the slot's live subscription when `request_id` is absent — `mode:"merge"`: rows only at the timestamp(s) of the latest candle(s) (the just-closed bar plus the new one on a period rollover), upserted by `time`. `tables[0]` is ALWAYS the candles table (source `candles`, columns `time, open, high, low, close, volume`) — the grid every other table is aligned to; further tables follow, one per requested source that delivered at least one field. Fields that were requested but not delivered are listed in `unavailable`. A failure to load the candles themselves is NOT answered with a `series` but with `error` (`provider_error`, `timeout` or `not_supported`) and creates no live subscription; a failed merge-push update is simply not sent (freshness is reported by `data_status`). There is no free-text `message` here.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Series".
 */
export interface MarketV2Series {
  channel: 'market';
  schema: 'afbws.market.series.v2';
  request_id?: AfbwsCommonV1_RequestId;
  slot: MarketV2Slot;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  period: MarketV2Period;
  /**
   * "replace": the full answer to a `get`. "merge": a live push — rows only at the latest candle time(s).
   */
  mode: 'replace' | 'merge';
  /**
   * @minItems 1
   */
  tables: [MarketV2DataTable, ...MarketV2DataTable[]];
  /**
   * Optional: requested fields that are not in `tables`, with the reason. Absent when everything requested was delivered.
   */
  unavailable?: MarketV2UnavailableEntry[];
  /**
   * Optional, live series only: UTC unix seconds of the opening tick of each future (not-yet-formed) `period` bar after the last candle in `tables`, per the trading calendar — strictly increasing, no duplicates. Computed server-side; there is no client-side calendar lookup. Present on the `mode:"replace"` reply to a live `get` and re-sent on a `mode:"merge"` push only when the list actually changed — a `merge` push without `future_times` means it is unchanged. Never present on a pure history fetch (`end_date` strictly before today). Rendered as whitespace bar slots past the last real candle.
   */
  future_times?: number[];
  data_status?: MarketV2DataStatus;
}
/**
 * `columns` lists `time` first (UTC unix seconds = the candle's timestamp), then field names WITHOUT the source prefix, with the `@median(N)` suffix where one was requested. A client reads by column name, never by position. `rows` hold only numbers and `null` (NaN is sent as `null`), each row as long as `columns`. Rows exist only at the timestamps of the candles of the SAME message (the `candles` table is the grid): the server aligns every source to it; there are no rows outside trading hours and no forward-filled values.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Table".
 */
export interface MarketV2Table {
  /**
   * `candles` or a source name of the server's field registry (the part of `get.fields` before the dot).
   */
  source: string;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  resolved_key?: string;
  /**
   * @minItems 1
   */
  columns: [string, ...string[]];
  /**
   * Each row has the same length and column order as `columns`.
   */
  rows: (number | null)[][];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2UnavailableEntry".
 */
export interface MarketV2UnavailableEntry {
  /**
   * The requested field exactly as sent in `get.fields`.
   */
  field: string;
  /**
   * `unknown` — no such source/field in the registry. `not_applicable` — the field exists but not for this instrument/market. `no_access` — the caller's access does not include this source. `not_supported` — the field has no median (or no such mode), or the period / N is outside what the registry supports for it.
   */
  reason: 'unknown' | 'not_applicable' | 'no_access' | 'not_supported';
}
/**
 * Present on a `series` message only when it is NOT a normal fresh answer: either the external source's circuit breaker was open when it was built (served from the cache only, no network; the `candles` table may then be shorter or missing) or the freshness detector found the instrument's data lagging behind a live market while the fetch itself nominally succeeded. Absent means a normal, fresh answer.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2DataStatus".
 */
export interface MarketV2DataStatus {
  /**
   * "partial": at least one requested table could not be served at all. "stale": every requested table is present but may lag behind the live market.
   */
  state: 'stale' | 'partial';
  /**
   * Which external source this is attributed to.
   */
  source: string;
  /**
   * Human-readable cause (breaker cooldown, freshness lag, ...).
   */
  reason: string;
  /**
   * When this degraded condition started, ISO-8601 with offset.
   */
  since: string;
}
/**
 * Reply to `get` (target=quotes) when `request_id` is present (always `mode:"full"`); unsolicited push to the connection's quotes subscription when it is absent: `mode:"full"` right after `subscribe`, then `mode:"update"` with only the rows that changed (about every 30 s). `columns` is fixed by the schema (`instrument_key, last, close, percent, volume`); adding a column is a protocol PATCH. Each row is keyed by its first column, `instrument_key`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Quotes".
 */
export interface MarketV2Quotes {
  channel: 'market';
  schema: 'afbws.market.quotes.v2';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * "full": the client replaces its whole quote cache (reply to `get`, first push after `subscribe`). "update": only the changed rows; the client upserts them by `instrument_key`.
   */
  mode: 'full' | 'update';
  columns: ['instrument_key', 'last', 'close', 'percent', 'volume'];
  /**
   * Each row follows `columns`: instrument_key (string), then last, close, percent, volume (number or null).
   */
  rows: [unknown, unknown, unknown, unknown, unknown][];
}
/**
 * Reply to `get` (target=fields); always carries `request_id`. `sources` lists only the sources that are applicable to the instrument AND available to the caller (a source the caller has no access to is omitted, not marked). When the request carried no `instrument_key`, the reply is the full catalog of the registry's sources and fields: `instrument_key` is absent and no source carries `resolved_key`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Fields".
 */
export interface MarketV2Fields {
  channel: 'market';
  schema: 'afbws.market.fields.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key?: string;
  sources: MarketV2FieldSource[];
  /**
   * Upper bound of N in `@median(N)` (calendar days).
   */
  median_max_days: number;
  /**
   * Upper bound of N in `@window(N)` (bars of the chart period); the lower bound is 2.
   */
  window_max_bars: number;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2FieldSource".
 */
export interface MarketV2FieldSource {
  source: string;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  resolved_key?: string;
  /**
   * Native step of the source's data in seconds (currently 300 or 86400). Deliberately not a closed enum: a source with another native step is a registry row on the server, not a protocol change.
   */
  step_sec: number;
  fields: MarketV2FieldEntry[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2FieldEntry".
 */
export interface MarketV2FieldEntry {
  /**
   * Field name; the client requests it as `<source>.<name>`. Stored and computed fields are not distinguished.
   */
  name: string;
  /**
   * True when `@median(N)` is allowed for this field.
   */
  median: boolean;
  /**
   * True when the field is a windowed computed field: `@window(N)` is allowed AND mandatory for it.
   */
  window: boolean;
  /**
   * Unit of the field's values: price (instrument price), lots, rub (money), count (number of trades/orders/levels), contracts, persons (number of participants), ratio (dimensionless share/imbalance), hhi (Herfindahl-Hirschman index), percent (0..100 normalized value, e.g. WillCo). The client uses it to decide which fields may share a chart pane.
   */
  unit: 'price' | 'lots' | 'rub' | 'count' | 'contracts' | 'persons' | 'ratio' | 'hhi' | 'percent';
}
/**
 * Unsolicited push, no `request_id`: sent on each health-state transition of an external source and once as a full snapshot right after this channel's first `subscribe`/`get`. `sources` lists every source the backend currently tracks; a source absent from the list has never reported a call yet — treat as "ok". Same structure as v1.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2SourceStatus".
 */
export interface MarketV2SourceStatus {
  channel: 'market';
  schema: 'afbws.market.source_status.v2';
  sources: MarketV2SourceStatusEntry[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2SourceStatusEntry".
 */
export interface MarketV2SourceStatusEntry {
  /**
   * External source name as tracked by the backend's health registry.
   */
  source: string;
  state: 'ok' | 'degraded' | 'down';
  /**
   * When this source entered its CURRENT state, ISO-8601 with offset.
   */
  since: string;
  /**
   * Human-readable cause (window error rate/p90 for degraded, breaker cooldown for down).
   */
  reason?: string;
}
/**
 * Reply to a failed `get` (same `request_id`) or a channel-level error. Codes are the v1 codes plus the candle-load failures `provider_error` and `timeout`. `superseded` — a live `get` (target=series) was cancelled because a newer live `get` of the SAME slot replaced it before it finished; the client discards the pending request silently. `busy` — the connection's concurrent heavy-`get` limit was exceeded or the server is under memory pressure; carries `retry_after_sec`. `provider_error` — loading the candles failed at the data provider (the reason is in `message`; no live subscription was created). `timeout` — loading the candles timed out (same consequences). `not_supported` — the period or the instrument is not supported by the candle source (also used for an unsupported period of a data source).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "MarketV2Error".
 */
export interface MarketV2Error {
  channel: 'market';
  schema: 'afbws.market.error.v2';
  request_id?: AfbwsCommonV1_RequestId;
  code: MarketV2ErrorCode;
  message: string;
  details?: {};
  /**
   * code=busy only: seconds the client should wait before retrying the same request once.
   */
  retry_after_sec?: number;
}
/**
 * Request (`request_id`, no `items`): optional `account_ids[]` (absent = orders of every account of the caller). Response (same `request_id`): `items[]`. Push (no `request_id`): `items[]` — the orders that changed (created, executed, expired, cancelled, synchronised with the broker — afbws.account.reconcile.v2 source=broker); the client replaces them by `order_id`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1List".
 */
export interface OrderV1List {
  channel: 'order';
  schema: 'afbws.order.list.v1';
  request_id?: AfbwsCommonV1_RequestId;
  /**
   * Request only.
   *
   * @minItems 1
   */
  account_ids?: [AccountV2AccountId, ...AccountV2AccountId[]];
  items?: OrderV1PaperOrder[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1PaperOrder".
 */
export interface OrderV1PaperOrder {
  order_id: AfbwsOrderChannelV1_OrderId;
  account_id: AccountV2AccountId;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  side: 'buy' | 'sell';
  type: 'market' | 'limit';
  quantity: number;
  filled_quantity: number;
  /**
   * `limit` only: price in percent of the nominal, decimal string.
   */
  limit_price_pct?: string;
  status: 'open' | 'filled' | 'cancelled' | 'expired';
  created_at: string;
  /**
   * `limit` only.
   */
  expires_at?: string;
  closed_at?: string;
}
/**
 * Request: `items[]` (at least one) of `newOrder`. Response (same `request_id`): `items[]` — the created `paperOrder`s (possibly empty) — and `rejected[]`. The batch is checked in the order of `items`: the money and units reserved by each accepted order reduce the free rest for the next ones. A repeated `order_id` is `conflict`. Distinguished by `rejected`: present => response, absent => request.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1Place".
 */
export interface OrderV1Place {
  channel: 'order';
  schema: 'afbws.order.place.v1';
  request_id: AfbwsCommonV1_RequestId;
  items: (OrderV1NewOrder | OrderV1PaperOrder)[];
  rejected?: OrderV1Rejection[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1NewOrder".
 */
export interface OrderV1NewOrder {
  order_id: AfbwsOrderChannelV1_OrderId;
  account_id: AccountV2AccountId;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  side: 'buy' | 'sell';
  type: 'market' | 'limit';
  /**
   * Number of units.
   */
  quantity: number;
  /**
   * `limit` only (required there): price in percent of the nominal, positive decimal string.
   */
  limit_price_pct?: string;
}
/**
 * `id` is the order id from the request. `insufficient_cash` / `insufficient_position` — not enough free money / units; `no_last_price` — a market order of an instrument without a last price; `conflict` — the account is not active, the id is already used, or the order is already closed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1Rejection".
 */
export interface OrderV1Rejection {
  id: string;
  code:
    | 'insufficient_cash'
    | 'insufficient_position'
    | 'no_last_price'
    | 'validation_error'
    | 'forbidden'
    | 'not_found'
    | 'conflict';
  message?: string;
}
/**
 * Refusals of single orders are in `rejected[]` of the response, not here.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderV1Error".
 */
export interface OrderV1Error {
  channel: 'order';
  schema: 'afbws.order.error.v1';
  request_id: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  details?: {};
}
/**
 * A portfolio in a list: attributes, linked account and composition. No analytics (totals are next to the list).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PortfolioRef".
 */
export interface AfbwsPortfolioChannelV1_PortfolioRef {
  /**
   * Portfolio id: `portfolio-xxxx-xxxx-xxxx`, generated by the client on create and validated by the server (a portfolio migrated from a bond set keeps the former set id).
   */
  id: string;
  kind: AfbwsPortfolioChannelV1_Kind;
  scope: AfbwsPortfolioChannelV1_Scope;
  /**
   * Display name.
   */
  name: string;
  /**
   * Opaque icon key; null — none.
   */
  icon_id: string | null;
  /**
   * Icon color; null — none.
   */
  icon_color: AfbwsBondsChannelV1_FavoriteColor | null;
  /**
   * Owner of the portfolio. An EMPTY object `{}` means the portfolio is the caller's own (a `user` one, or a `global` one created by the caller). For a `global` portfolio of somebody else (the caller reads it, and writes it only when staff) `name` and `tier` describe the owner.
   */
  owner: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own portfolio.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own portfolio.
     */
    tier?: string | null;
  };
  /**
   * Id of the linked bond account (see afbws.account.channel.v2). Always present; set when the portfolio is created and never changed. One account belongs to at most one portfolio.
   */
  account_id: string;
  /**
   * Composition: the bonds held on the linked account (open positions) united with `candidates.add`; no duplicates. The order carries no meaning (a portfolio has no manual order of bonds). At most `bonds.max_portfolio_members` (200).
   *
   * @maxItems 200
   */
  instrument_keys: AfbwsCommonV1_InstrumentKey[];
  /**
   * Candidates of the portfolio (a projection of its journal). A bond stands in exactly one list. A bond sold down to zero leaves the portfolio and does not return to the candidates.
   */
  candidates: {
    /**
     * Bonds without a position that are intended to be bought; they are part of the composition. Removed automatically (`candidate.drop`, cause `bought`) when a position opens.
     *
     * @maxItems 200
     */
    add: AfbwsCommonV1_InstrumentKey[];
    /**
     * Held bonds intended to be sold. Removed automatically (`candidate.drop`, cause `sold`) when the position closes.
     *
     * @maxItems 200
     */
    remove: AfbwsCommonV1_InstrumentKey[];
  };
}
/**
 * A portfolio to delete. The journal of the portfolio is deleted with it.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PortfolioRemove".
 */
export interface AfbwsPortfolioChannelV1_PortfolioRemove {
  /**
   * Portfolio id.
   */
  id: string;
  /**
   * true — close the linked account (without selling the positions); false — leave it free (it then appears in `accounts.free`).
   */
  close_account: boolean;
}
/**
 * A refused item of `set` (an upsert or a removal); the other items are applied.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PortfolioRejection".
 */
export interface AfbwsPortfolioChannelV1_PortfolioRejection {
  /**
   * Id of the refused item as the client sent it.
   */
  id: string;
  code: AfbwsPortfolioChannelV1_ErrorCode;
  /**
   * Human-readable reason.
   */
  message: string;
}
/**
 * Response only.
 */
export interface AccountV2Snapshot6 {
  bf_id: AccountV2BfId;
  /**
   * Id of the `account` row in trading.db (`account-xxxx-xxxx-xxxx`) for `virtual` and broker accounts; for a `bond` account — `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced).
   */
  account_id: string;
  /**
   * Account kind: `virtual` (trading simulation), `bond` (portfolio account), `broker` (the trading account of a broker connector).
   */
  kind: 'virtual' | 'bond' | 'broker';
  /**
   * Display name: the account name for `virtual`, the portfolio name for `bond` (for a closed `bond` account: the portfolio name at the moment of closing); null for a broker account.
   */
  name: string | null;
  /**
   * Broker accounts only: the account number at the broker (as reported by the connector); null for `virtual` and `bond`.
   */
  external_id: string | null;
  /**
   * Link of this AFB account (a `virtual` or `bond` one) to a broker account: `{bf_id, external_id}` or null (not linked). Always present. For a `broker` account it is null: its number at the broker stays in `external_id`. Existing `bf_id` and `external_id` keep their meaning. Changed by `afbws.account.bind.v2`.
   */
  link: {
    /**
     * Id of the connector (BF) whose broker account is linked.
     */
    bf_id: string;
    /**
     * Account number at the broker; it must be in the `accounts` list of the connector record (afbws.link.connector.v3).
     */
    external_id: string;
  } | null;
  /**
   * Account life state. `active`: normal operation (deals are published to it, money moves, it is offered when choosing an account for a plan). `suspended`: set by the system when the source does not confirm the account (a broker account: the connector's report has no such account, or the connector was removed; a bond account: the portfolio is unavailable); reverts to `active` automatically when the source confirms it again; while suspended, publishing / moving a deal to the account and money operations are forbidden. `closed`: closed by the user (`account.delete` of an account with history) or, for a bond account, by the system when the portfolio is deleted; read-only, the whole history stays available; the user may reopen an account closed by the user (`account.set` with `lifecycle: active`), an account closed by the system is not reopened by the user. `closed`/`suspended` accounts stay in `account.list`. `blocked`: set by the system when the account's owner is blocked by staff (`afbws.access.users.block.v1`) — the account (except a `closed` one) becomes `blocked`; trading commands are rejected, deals are not published to it, money operations and `reconcile` are forbidden (`conflict`), it is not offered when choosing an account for a plan; read-only, the whole history stays available. When the owner is unblocked the account STAYS `blocked`: the owner unblocks it himself with `account.set` (`lifecycle: active`). A `blocked` account stays in `account.list`.
   */
  lifecycle: 'active' | 'suspended' | 'closed' | 'blocked';
  /**
   * True for the account orders are placed on. Only the trading account of a connector is listed, so it is true for every broker account; always true for `virtual` and `bond`.
   */
  tradable: boolean;
  /**
   * Broker / virtual accounts only (every `bf_id` except `bond`; required there, forbidden for `bond`).
   */
  readonly?: boolean;
  /**
   * `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
   */
  owner?: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own account.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own account.
     */
    tier?: string | null;
  };
  status: 'ok' | 'stale' | 'error';
  /**
   * Стоимость счёта в базовой валюте. У облигационного (`bf_id: bond`) счёта: деньги + Σ qty × (чистая цена + текущий НКД) × курс; `null`, если при известной цене неизвестен НКД (или не хватает цены/курса для оценки). Для `virtual` счёта: деньги + оценка позиций; `null`, если у позиции нет цены или нужного курса валюты.
   */
  equity: string | null;
  /**
   * Cash balances, one entry per currency. For `bf_id: bond` account money is held ONLY in the account base currency: at most one element. A `virtual` account is the same: `cash[]` has one element in the base currency; a bought currency is a position of the CETS pair, not a cash element.
   */
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: AfbwsAccountChannelV2_Position[];
  as_of?: string;
  /**
   * Money reserved by open limit buy orders (`afbws.order.place.v1`), in the account base currency, decimal string; free cash = cash − cash_reserved. Absent — nothing is reserved.
   */
  cash_reserved?: string;
}
/**
 * Response and push.
 */
export interface AfbwsBondsChannelV1_PaymentsTable2 {
  /**
   * @minItems 1
   */
  columns: [
    'date' | 'instrument_key' | 'kind' | 'amount' | 'amount_rub' | 'faceunit' | 'mark',
    ...('date' | 'instrument_key' | 'kind' | 'amount' | 'amount_rub' | 'faceunit' | 'mark')[]
  ];
  /**
   * Each row has the same length and column order as `columns`. `date` is YYYY-MM-DD; `kind` is `coupon` | `amortization` | `maturity` | `offer_redemption`; `faceunit` is a currency code of `#/$defs/faceunit`; `mark` is `assumed` | `projected` | null.
   */
  rows: (number | string | null)[][];
}
/**
 * Response and push.
 */
export interface AfbwsPortfolioChannelV1_PerformanceHistoryTable {
  /**
   * Fixed set and order: `day`, `equity`, `deposits_cum`, `income_cum`.
   *
   * @minItems 4
   * @maxItems 4
   */
  columns: never[];
  /**
   * Each row has the column order of `columns`. `day` is YYYY-MM-DD (market date). `equity` — the account equity (cash plus positions with accrued interest) at the end of the day, rubles; null when it could not be valued that day (a gap in the line, the day is NOT skipped). `deposits_cum` — cumulative external flows up to and including the day, rubles: deposits minus withdrawals, a Reconciliation (`adjustment`) counts as an external flow. `income_cum` — cumulative income up to and including the day, rubles (coupons + accrued interest of sales - accrued interest of purchases).
   */
  rows: [number | string | null, number | string | null, number | string | null, number | string | null][];
}
/**
 * Expected payments of the held positions by calendar month, columnar, oldest month first; only payments with status `expected`. Empty without access to the account or without positions.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PerformanceForecastTable".
 */
export interface AfbwsPortfolioChannelV1_PerformanceForecastTable {
  /**
   * Fixed set and order: `month`, `coupons`, `amortization`, `redemption`, `cum`, `mark`.
   *
   * @minItems 6
   * @maxItems 6
   */
  columns: never[];
  /**
   * Each row has the column order of `columns`. `month` is YYYY-MM. `coupons`, `amortization` (return of the face value), `redemption` (redemption at maturity or offer) — the sums of the month in rubles; null when a payment of that kind has no ruble amount (no FX rate). `cum` — the cumulative total of all payments up to and including the month; null from the first month with an unknown amount onwards. `mark` — how reliable the month is, the worst of its payments: `projected` (forecast from the base rate) > `assumed` (an assumption: floater coupon with an unknown rate, indexed nominal) > null (taken from the schedule).
   */
  rows: [
    number | string | null,
    number | string | null,
    number | string | null,
    number | string | null,
    number | string | null,
    number | string | null
  ][];
}
/**
 * Request is an empty command. Response: `accounts` — the bond accounts of the caller that are neither linked to a portfolio nor closed, the candidates for the `{link}` action of `set`. Empty array when there are none. Response only, no push.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgAccountsFree".
 */
export interface AfbwsPortfolioChannelV1_MsgAccountsFree {
  channel: 'portfolio';
  schema: 'afbws.portfolio.accounts.free.v1';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * Response only.
   */
  accounts?: {
    account_id: AccountV2AccountId;
    /**
     * Account name.
     */
    name: string;
    /**
     * Money in the base currency (at most one element, as in the account snapshot); empty — none.
     */
    cash: PayloadsBrokerAccounts_CashBalance[];
    /**
     * Number of open positions.
     */
    positions_count: number;
  }[];
}
/**
 * The search filter of the portfolio: ONE per portfolio. State of the portfolio, written by `search.set`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Search".
 */
export interface AfbwsPortfolioChannelV1_Search {
  filter: AfbwsBondsChannelV1_ScreenerFilters2;
  view: AfbwsPortfolioChannelV1_SearchView;
}
/**
 * Filter in the format of the bond screener (key = column, a range is `{min, max}`); evaluated on the server by the same calculation as the screener.
 */
export interface AfbwsBondsChannelV1_ScreenerFilters2 {
  /**
   * Case-insensitive text search over secid, ISIN, bond name, issuer name and issuer INN; at least 2 characters.
   */
  query?: string;
  /**
   * Category is one of the listed; empty or absent — all.
   */
  category?: AfbwsBondsChannelV1_Category[];
  /**
   * Face value currency is one of the listed; empty or absent — all.
   */
  faceunit?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Coupon type is one of the listed; empty or absent — all.
   */
  coupon_kind?: AfbwsBondsChannelV1_CouponKind[];
  /**
   * Exchange liquidity class (0 low, 1 medium, 2 high) is one of the listed; empty or absent — all.
   */
  liquidity_class?: (0 | 1 | 2)[];
  /**
   * `true` — only bonds with a future amortization, `false` — only without; absent — any.
   */
  has_amortization?: boolean;
  /**
   * `true` — only issues of kind put or call (`redemption_kind`; the offer date may be unknown) or with an offer/call date ahead, `false` — only the others; absent — any.
   */
  has_offer?: boolean;
  /**
   * `true` — only bonds for qualified investors, `false` — only the others, `null` — any. Absent — the deprecated `include_qualified` applies (absent too — such bonds are excluded).
   */
  has_qualified?: boolean | null;
  /**
   * How the issue ends is one of the listed (`put` / `call` — the kind of the offer); empty or absent — all.
   */
  redemption_kind?: AfbwsBondsChannelV1_RedemptionKind[];
  rating_group?: AfbwsBondsChannelV1_RatingRange;
  value_avg?: AfbwsBondsChannelV1_Range;
  numtrades_avg?: AfbwsBondsChannelV1_Range1;
  price_pct?: AfbwsBondsChannelV1_Range2;
  coupon_frequency?: AfbwsBondsChannelV1_Range3;
  /**
   * Deprecated: use `category` (kept for older clients). Multi-select by category; empty or absent — all.
   */
  categories?: AfbwsBondsChannelV1_Category[];
  /**
   * Deprecated: use `faceunit` (kept for older clients). Multi-select by face value currency; empty or absent — all.
   */
  faceunits?: AfbwsBondsChannelV1_Faceunit[];
  /**
   * Deprecated: use `coupon_kind` (kept for older clients). Multi-select by coupon type; empty or absent — all.
   */
  coupon_kinds?: AfbwsBondsChannelV1_CouponKind[];
  /**
   * Rating group of the ISSUER as given by the exchange (no agency, scale or outlook), best first: AAA ... D. An issuer without a rating has `null` where the field is nullable.
   */
  rating_min?:
    | 'AAA'
    | 'AA+'
    | 'AA'
    | 'AA-'
    | 'A+'
    | 'A'
    | 'A-'
    | 'BBB+'
    | 'BBB'
    | 'BBB-'
    | 'BB+'
    | 'BB'
    | 'BB-'
    | 'B+'
    | 'B'
    | 'B-'
    | 'CCC'
    | 'CC'
    | 'C'
    | 'D';
  /**
   * Used together with `rating_group` (or deprecated `rating_min`): whether bonds of unrated issuers pass. Default true.
   */
  include_unrated?: boolean;
  ytm?: AfbwsBondsChannelV1_Range4;
  current_yield?: AfbwsBondsChannelV1_Range5;
  coupon_percent?: AfbwsBondsChannelV1_Range6;
  days_to_event?: AfbwsBondsChannelV1_Range7;
  duration_days?: AfbwsBondsChannelV1_Range8;
  /**
   * Deprecated: use `has_amortization` (kept for older clients). `with` — only bonds with a future amortization, `without` — only without; default `any`.
   */
  amortization?: 'any' | 'with' | 'without';
  /**
   * Deprecated: use `has_offer` (kept for older clients). `with` — only bonds with a future put/call offer, `without` — only without; default `any`.
   */
  offer?: 'any' | 'with' | 'without';
  /**
   * Deprecated: use `liquidity_class` (kept for older clients). Exchange liquidity classes (0 low, 1 medium, 2 high); empty or absent — all.
   */
  liquidity_classes?: (0 | 1 | 2)[];
  /**
   * Deprecated: use `value_avg` `{min}` (kept for older clients). Minimum average daily turnover, rubles, over `liquidity_days`.
   */
  min_value_avg?: number;
  /**
   * Deprecated: use `numtrades_avg` `{min}` (kept for older clients). Minimum average daily number of trades over `liquidity_days`.
   */
  min_numtrades_avg?: number;
  /**
   * Only the bonds of this issuer.
   */
  emitter_id?: number;
  /**
   * Deprecated: use `has_qualified` (kept for older clients). `true` = `has_qualified: null`; `false` or absent = `has_qualified: false`.
   */
  include_qualified?: boolean;
  /**
   * Include bonds of defaulted issuers. Default false.
   */
  include_default?: boolean;
  /**
   * Include bonds the exchange marks as high-risk. Default false.
   */
  include_high_risk?: boolean;
}
/**
 * The axes of the screener diagram on which the area of the portfolio filter is drawn. The area is the ranges of `filter` along these two axes; it is not stored separately.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_SearchView".
 */
export interface AfbwsPortfolioChannelV1_SearchView {
  /**
   * Column key of the horizontal axis (a column of the bond screener).
   */
  x: string;
  /**
   * Column key of the vertical axis.
   */
  y: string;
}
/**
 * Marks of the bonds in this portfolio. A bond has one mark: `not_interested` includes `viewed`, so a bond is in at most one of the lists. `rev` is the version of the marks; the marks are a state of the portfolio, not events of its journal.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Marks".
 */
export interface AfbwsPortfolioChannelV1_Marks {
  /**
   * Version of the marks of the portfolio; grows with every change of the marks. The client applies marks only if `rev` is greater than the one it holds (a response of its own request and a push of another connection may arrive in any order).
   */
  rev: number;
  /**
   * Bonds the user has looked at.
   *
   * @maxItems 100000
   */
  viewed: AfbwsCommonV1_InstrumentKey[];
  /**
   * Bonds the user is not interested in: excluded from `candidate.add_filtered` and drawn as outside the area.
   *
   * @maxItems 100000
   */
  not_interested: AfbwsCommonV1_InstrumentKey[];
}
/**
 * 'Since last time': the current filter result compared with the base fixed by `review.done` (the keys of the base, see `portfolioEvent` `review.done`). Computed by the server; recomputed after each market snapshot. `entered` = the zone minus the base keys; the client shows as new those `entered` that are not marked, not candidates and not held.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_Review".
 */
export interface AfbwsPortfolioChannelV1_Review {
  /**
   * Time of the base (`review.done`), ISO 8601 UTC with milliseconds.
   */
  at: string;
  /**
   * Pass the filter now, were not in the base.
   *
   * @maxItems 100000
   */
  entered: AfbwsCommonV1_InstrumentKey[];
  /**
   * Were in the base, do not pass the filter now.
   */
  left: {
    instrument_key: AfbwsCommonV1_InstrumentKey;
    /**
     * Filter keys the bond does not pass now, or `gone` when the bond has left the market.
     */
    reasons: string[];
  }[];
}
/**
 * Server push only (there is no request and no `request_id`): the marks of the portfolio `id` after a `mark.set` / `mark.clear` of another connection, to the connections subscribed to the portfolio. `marks.rev` is the version of the marks: the client applies the marks only if `rev` is greater than the one it holds. Marks are not written to the journal and do not recompute the zone, so no `state` or `list` is pushed for them.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgMarks".
 */
export interface AfbwsPortfolioChannelV1_MsgMarks {
  channel: 'portfolio';
  schema: 'afbws.portfolio.marks.v1';
  /**
   * Portfolio id.
   */
  id: string;
  marks: AfbwsPortfolioChannelV1_Marks;
}
/**
 * A portfolio in a list: attributes, linked account and composition. No analytics (totals are next to the list).
 */
export interface AfbwsPortfolioChannelV1_PortfolioRef1 {
  /**
   * Portfolio id: `portfolio-xxxx-xxxx-xxxx`, generated by the client on create and validated by the server (a portfolio migrated from a bond set keeps the former set id).
   */
  id: string;
  kind: AfbwsPortfolioChannelV1_Kind;
  scope: AfbwsPortfolioChannelV1_Scope;
  /**
   * Display name.
   */
  name: string;
  /**
   * Opaque icon key; null — none.
   */
  icon_id: string | null;
  /**
   * Icon color; null — none.
   */
  icon_color: AfbwsBondsChannelV1_FavoriteColor | null;
  /**
   * Owner of the portfolio. An EMPTY object `{}` means the portfolio is the caller's own (a `user` one, or a `global` one created by the caller). For a `global` portfolio of somebody else (the caller reads it, and writes it only when staff) `name` and `tier` describe the owner.
   */
  owner: {
    /**
     * Display name of the owner; null — unknown. Absent for the caller's own portfolio.
     */
    name?: string | null;
    /**
     * Tier of the owner (e.g. `admin`, `manager`); null — unknown. Absent for the caller's own portfolio.
     */
    tier?: string | null;
  };
  /**
   * Id of the linked bond account (see afbws.account.channel.v2). Always present; set when the portfolio is created and never changed. One account belongs to at most one portfolio.
   */
  account_id: string;
  /**
   * Composition: the bonds held on the linked account (open positions) united with `candidates.add`; no duplicates. The order carries no meaning (a portfolio has no manual order of bonds). At most `bonds.max_portfolio_members` (200).
   *
   * @maxItems 200
   */
  instrument_keys: AfbwsCommonV1_InstrumentKey[];
  /**
   * Candidates of the portfolio (a projection of its journal). A bond stands in exactly one list. A bond sold down to zero leaves the portfolio and does not return to the candidates.
   */
  candidates: {
    /**
     * Bonds without a position that are intended to be bought; they are part of the composition. Removed automatically (`candidate.drop`, cause `bought`) when a position opens.
     *
     * @maxItems 200
     */
    add: AfbwsCommonV1_InstrumentKey[];
    /**
     * Held bonds intended to be sold. Removed automatically (`candidate.drop`, cause `sold`) when the position closes.
     *
     * @maxItems 200
     */
    remove: AfbwsCommonV1_InstrumentKey[];
  };
}
/**
 * Response only, for `search.set` / `review.done`. The state after the event (its `event_id` equals the top-level one).
 */
export interface AfbwsPortfolioChannelV1_PortfolioState {
  /**
   * Id of the last journal event of the portfolio (0 — the journal is empty); grows monotonically, the client uses it to drop stale states.
   */
  event_id: number;
  /**
   * Search filter; null — not set (then `candidate.add_filtered` and `review.done` answer `validation_error`).
   */
  search: AfbwsPortfolioChannelV1_Search | null;
  marks: AfbwsPortfolioChannelV1_Marks;
  /**
   * 'Since last time'; null — there is no base yet (`review.done` was never made) or no filter.
   */
  review: AfbwsPortfolioChannelV1_Review | null;
}
/**
 * A refused bond of an `event`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_ItemRejection".
 */
export interface AfbwsPortfolioChannelV1_ItemRejection {
  instrument_key: AfbwsCommonV1_InstrumentKey;
  reason: AfbwsPortfolioChannelV1_Reason;
}
/**
 * Marks of the bonds in this portfolio. A bond has one mark: `not_interested` includes `viewed`, so a bond is in at most one of the lists. `rev` is the version of the marks; the marks are a state of the portfolio, not events of its journal.
 */
export interface AfbwsPortfolioChannelV1_Marks1 {
  /**
   * Version of the marks of the portfolio; grows with every change of the marks. The client applies marks only if `rev` is greater than the one it holds (a response of its own request and a push of another connection may arrive in any order).
   */
  rev: number;
  /**
   * Bonds the user has looked at.
   *
   * @maxItems 100000
   */
  viewed: AfbwsCommonV1_InstrumentKey[];
  /**
   * Bonds the user is not interested in: excluded from `candidate.add_filtered` and drawn as outside the area.
   *
   * @maxItems 100000
   */
  not_interested: AfbwsCommonV1_InstrumentKey[];
}
/**
 * A light journal of facts: rows are independent (no ids, no links between rows). Decimal strings for money and prices. ALL account money is in the account base currency, so `amount` is always in the base currency; the instrument currency appears only in `price` / `accrued_int` and, when it differs from the base one, in `fx_currency` / `fx_rate`. No spread and no fees. `kind`: deposit | withdraw (user cash movement), buy | sell (emulated at LAST MOEX, by a quantity edit or an auto-sale), coupon | amortization | redemption (income credited by the schedule), reconcile (manual or broker-sync correction, written by `afbws.account.reconcile.v2`: a position row has the NEW quantity / average price and amount 0; a cash row has no instrument_key and `amount` = new balance minus the previous one), futures_result (virtual account only: the result of a futures position reduction, see `kind`). Futures `buy` / `sell` of a virtual account move no money (`amount` = 0); the realized result is a separate `futures_result` row. `deal_id` is present on `buy` / `sell` of a deal and on `futures_result` of the execution that closes (reduces) the position; it is absent on `deposit` / `withdraw` / `reconcile`.
 */
export interface AfbwsAccountChannelV2_AccountOp1 {
  /**
   * ISO 8601 UTC time of the record; for an income row, the time it was credited.
   */
  ts: string;
  /**
   * Operation kind. `tax` | `commission` (bond account bound to a broker): money written off by a broker fact (negative `amount`, no `instrument_key`). `futures_result` (virtual account): `amount` is the realized result in the account base currency, signed (profit positive, loss negative); `instrument_key` is the futures contract, `quantity` is by how many units the position was reduced, `deal_id` is the deal whose execution reduced it. In the journal (`afbws.account.journal.v2`) `buy` / `sell` also describes an execution WITHOUT a deal of any account (`source`: `expiration`, `redemption`, `manual`, `migration`): `instrument_key`, `quantity`, `price` and `amount` (signed, base currency) come from the execution row.
   */
  kind:
    | 'deposit'
    | 'withdraw'
    | 'buy'
    | 'sell'
    | 'coupon'
    | 'amortization'
    | 'redemption'
    | 'reconcile'
    | 'futures_result'
    | 'tax'
    | 'commission';
  /**
   * Signed cash movement in the account BASE currency, decimal string: negative for buy / withdraw, positive for the rest. For a reconcile cash row it is the correction (new balance minus the previous one); for a reconcile position row it is 0.
   */
  amount: string;
  /**
   * Instrument key. Present for buy / sell / coupon / amortization / redemption / reconcile; absent for deposit / withdraw.
   */
  instrument_key?: string;
  /**
   * Number of units. Present together with instrument_key; for income rows it is the quantity held at the moment of crediting; for a reconcile row it is the NEW quantity of the position (a reference point, not a delta).
   */
  quantity?: number;
  /**
   * buy / sell / reconcile (position row) only: clean price per unit in the INSTRUMENT currency (decimal string); for reconcile it is the new average price.
   */
  price?: string;
  /**
   * buy / sell / reconcile (position row) only: accrued interest per unit in the INSTRUMENT currency (decimal string); for reconcile it is the new average accrued interest.
   */
  accrued_int?: string;
  /**
   * coupon / amortization / redemption only: YYYY-MM-DD payment date by the schedule (used to match the row with the schedule).
   */
  event_date?: string;
  /**
   * Present only if the instrument currency differs from the account base currency: the currency the amount was converted from / to (for a reconcile row that opens a new position — the instrument currency).
   */
  fx_currency?: string;
  /**
   * Present together with fx_currency: base-currency units per 1 unit of fx_currency (CETS LAST, decimal string). The amount in the instrument currency is amount / fx_rate (informational for a reconcile row: its amount is 0).
   */
  fx_rate?: string;
  /**
   * Deal id (`deal-xxxx-xxxx-xxxx`). Present on `buy` / `sell` of a deal and on `futures_result` of the execution that closes (reduces) the position; absent on `deposit` / `withdraw` / `reconcile`. Optional.
   */
  deal_id?: string;
  /**
   * What produced the row: `order` (execution of a paper order, see order.channel.v1; also when a broker fact replaced the paper execution), `manual` (user cash movement or reconcile), `deal` (execution of a deal), `redemption` (bond redemption), `expiration` (expiration policy), `migration` (opening row written by the migration of an old account). Optional.
   */
  source?: 'manual' | 'deal' | 'redemption' | 'expiration' | 'migration' | 'order';
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_MsgError".
 */
export interface AfbwsPortfolioChannelV1_MsgError {
  channel: 'portfolio';
  schema: 'afbws.portfolio.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code: AfbwsPortfolioChannelV1_ErrorCode;
  /**
   * Human-readable reason.
   */
  message: string;
}
/**
 * A portfolio upsert item. There is NO composition and no order: bonds are added through candidates and positions.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PortfolioEdit".
 */
export interface AfbwsPortfolioChannelV1_PortfolioEdit {
  /**
   * Portfolio id, generated by the client; an unknown id creates a portfolio with exactly this id. The server validates it: a malformed id or an id already taken by another entity is `validation_error` in `rejected`.
   */
  id: string;
  /**
   * What the portfolio holds: which instruments are allowed, the registry of filter fields and the source of the bond data (for `bond` — the `bonds` channel). Open for additive extension.
   */
  kind?: 'bond';
  /**
   * Who sees a portfolio. `user` — the owner only (any user with the `bonds` capability may create these). `global` — every user with the `bonds` capability; created, changed and deleted by staff only (`forbidden` otherwise). The switch of an existing portfolio between `user` and `global` is made by its owner only (`forbidden` for anybody else, staff included). There is no tier: a portfolio is visible to all or to its owner.
   */
  scope?: 'user' | 'global';
  /**
   * Display name. Required on create (`validation_error` otherwise); omitted on update — unchanged.
   */
  name?: string;
  /**
   * Omitted: unchanged; null: clears.
   */
  icon_id?: string | null;
  /**
   * Omitted: unchanged; null: clears.
   */
  icon_color?: AfbwsBondsChannelV1_FavoriteColor | null;
  /**
   * Required when a portfolio is created (an unknown `id`); forbidden for an existing portfolio (`rejected[]`, `validation_error`).
   */
  account?:
    | {
        /**
         * Create and link a new bond account (base currency RUB).
         */
        create: {
          /**
           * Account name; omitted — the name of the portfolio.
           */
          name?: string;
        };
      }
    | {
        /**
         * Id of the free account to link.
         */
        link: string;
      };
}
/**
 * State of one portfolio: filter, marks and the comparison with the base (see `state`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PortfolioState".
 */
export interface AfbwsPortfolioChannelV1_PortfolioState1 {
  /**
   * Id of the last journal event of the portfolio (0 — the journal is empty); grows monotonically, the client uses it to drop stale states.
   */
  event_id: number;
  /**
   * Search filter; null — not set (then `candidate.add_filtered` and `review.done` answer `validation_error`).
   */
  search: AfbwsPortfolioChannelV1_Search | null;
  marks: AfbwsPortfolioChannelV1_Marks;
  /**
   * 'Since last time'; null — there is no base yet (`review.done` was never made) or no filter.
   */
  review: AfbwsPortfolioChannelV1_Review | null;
}
/**
 * Daily history of the account of a portfolio, columnar, oldest day first, from `metrics.formed_at`. The series starts with the first day the daily equity was recorded (it is not restored retroactively); empty without access to the account.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsPortfolioChannelV1_PerformanceHistoryTable".
 */
export interface AfbwsPortfolioChannelV1_PerformanceHistoryTable1 {
  /**
   * Fixed set and order: `day`, `equity`, `deposits_cum`, `income_cum`.
   *
   * @minItems 4
   * @maxItems 4
   */
  columns: never[];
  /**
   * Each row has the column order of `columns`. `day` is YYYY-MM-DD (market date). `equity` — the account equity (cash plus positions with accrued interest) at the end of the day, rubles; null when it could not be valued that day (a gap in the line, the day is NOT skipped). `deposits_cum` — cumulative external flows up to and including the day, rubles: deposits minus withdrawals, a Reconciliation (`adjustment`) counts as an external flow. `income_cum` — cumulative income up to and including the day, rubles (coupons + accrued interest of sales - accrued interest of purchases).
   */
  rows: [number | string | null, number | string | null, number | string | null, number | string | null][];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "AfbwsScreenerChannelV1_ListItem".
 */
export interface AfbwsScreenerChannelV1_ListItem {
  id: AfbwsScreenerChannelV1_ExportId;
  kind: AfbwsScreenerChannelV1_ExportKind;
  trading_day: string;
  /**
   * Moment of the export's signals (MSK, no zone), derived from the file name; `night`: 19:00 of trading_day.
   */
  asof: string;
  /**
   * File modification time (ISO 8601 with zone); the content is not read for the list.
   */
  generated_at: string;
  /**
   * File size in bytes.
   */
  size: number;
}
/**
 * Root catalog collection (color source for the bubbles).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1ParticipantsCollection".
 */
export interface ScreenerV1ParticipantsCollection {
  id: string;
  name: string;
  color: AfbwsScreenerChannelV1_FavoriteColor | null;
}
/**
 * Derivative reference table (columnar, like afbws.market.series.v1 tables): `columns` start with `derivative` (e.g. `MISX:Si`) and may list any subset of the other fields; read by column name. `name`; `active_instrument_key` = nearest unexpired contract (to open a chart); `collection_id` references `collections[].id` (null = no collection). Shared by all four lists.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1ParticipantsDerivatives".
 */
export interface ScreenerV1ParticipantsDerivatives {
  /**
   * @minItems 1
   */
  columns: [
    'derivative' | 'name' | 'active_instrument_key' | 'collection_id',
    ...('derivative' | 'name' | 'active_instrument_key' | 'collection_id')[]
  ];
  /**
   * Each row has the same length and order as `columns`; a missing value is null (never NaN).
   */
  rows: (number | string | null)[][];
}
/**
 * One snapshot. `rows` are columnar (`columns` begin with `derivative`; the other columns are a subset of the fiz_/yur_ position fields, openinterest and volume). Only derivatives that have data in this snapshot get a row; the rest are absent (join with `derivatives` by key). `source`: `intraday` if at least one row is the intraday slot of the day, otherwise `daily`. `price` = price of the derivative's active contract (`derivatives.active_instrument_key`): the last quote for `now` when `trading_day` is today, otherwise the close of the last 5-minute slot of `trading_day`; null when there is no price. The same contract is used in all four lists, so price changes between lists are comparable.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1ParticipantsList".
 */
export interface ScreenerV1ParticipantsList {
  /**
   * now = latest trading day that has started (the current session once it has data, otherwise the previous trading day's close); d1 = close of the trading day before `now`; d2 = the one before d1; w1 = last trading day <= (`now` day - 7 calendar days).
   */
  key: 'now' | 'd1' | 'd2' | 'w1';
  trading_day: string;
  /**
   * Moment of the values (MSK, no zone); for `now` the intraday slot.
   */
  asof: string;
  /**
   * `daily`: daily-only derivatives and fallback.
   */
  source: 'intraday' | 'daily';
  /**
   * @minItems 1
   */
  columns: [
    (
      | 'derivative'
      | 'fiz_long'
      | 'fiz_short'
      | 'fiz_net'
      | 'fiz_persons_long'
      | 'fiz_persons_short'
      | 'yur_long'
      | 'yur_short'
      | 'yur_net'
      | 'yur_persons_long'
      | 'yur_persons_short'
      | 'openinterest'
      | 'volume'
      | 'price'
    ),
    ...(
      | 'derivative'
      | 'fiz_long'
      | 'fiz_short'
      | 'fiz_net'
      | 'fiz_persons_long'
      | 'fiz_persons_short'
      | 'yur_long'
      | 'yur_short'
      | 'yur_net'
      | 'yur_persons_long'
      | 'yur_persons_short'
      | 'openinterest'
      | 'volume'
      | 'price'
    )[]
  ];
  /**
   * Each row has the same length and order as `columns`; a missing value is null (never NaN).
   */
  rows: (number | string | null)[][];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ScreenerV1Error".
 */
export interface ScreenerV1Error {
  channel: 'screener';
  schema: 'afbws.screener.error.v1';
  request_id?: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
}
/**
 * Request: optional filters `ids[]` and/or `instrument_keys[]` (both = intersection; none = every non-archived plan of the caller; archived plans are returned only when named in `ids` or when `archived: true`). Response (same `request_id`): `items[]`. There is no separate `get`: use `ids`. A request carrying `items` is invalid, as is a response carrying a filter.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2List".
 */
export interface TradeplanV2List {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.list.v2';
  request_id: AfbwsCommonV1_RequestId;
  /**
   * @minItems 1
   */
  ids?: [TradeplanId, ...TradeplanId[]];
  /**
   * @minItems 1
   */
  instrument_keys?: [AfbwsCommonV1_InstrumentKey, ...AfbwsCommonV1_InstrumentKey[]];
  /**
   * Request only. true = include archived plans in the list; false/absent = non-archived only (default). Ignored when `ids` is given (named plans are returned regardless of status).
   */
  archived?: boolean;
  items?: TradeplanV2PlanItem[];
}
/**
 * An allow-list projection of the stored plan. `status` is the plan lifecycle (draft -> published -> completed, + archived manually). `activated_at`/`closed_at`/`created_at`/`updated_at` are market-time ISO strings, `activated_at`/`closed_at` may be empty. Instrument: `instrument_key` is always present and is the only identifier. `instrument_missing: true` means the key is not found in the instrument catalog (an archived instrument is found, so not missing; a plan stored before the key became mandatory whose old reference the server could not resolve comes with that old reference echoed in `instrument_key` and `instrument_missing: true`). The projection carries no `ticker` field: the instrument is identified by `instrument_key` alone. Optional `description` (string|null, <=4000) and `annotation` (annotation|null, see ../tradeplan.v2.json#/$defs/annotation) are returned when stored. Never returned: `delivery_at`, `archived_components`, `archived_at`, `editor`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2PlanItem".
 */
export interface TradeplanV2PlanItem {
  schema: 'afb.tradeplan.v2';
  id: TradeplanId;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  /**
   * Overlaid on output only (not persisted): the plan's `instrument_key` is not found in the instrument catalog (an archived instrument is found). A reference note, not a lifecycle state. Absent otherwise.
   */
  instrument_missing?: true;
  direction: 'long' | 'short';
  status: 'draft' | 'published' | 'completed' | 'archived';
  /**
   * @minItems 1
   */
  entries: [TradeplanV2LegItem, ...TradeplanV2LegItem[]];
  stop_loss: TradeplanV2LegItem[];
  take_profit: TradeplanV2LegItem[];
  sizing: DealSizing;
  description?: TradeplanV2_PlanDescription;
  annotation?: TradeplanV2_Annotation | null;
  activated_at: string;
  closed_at: string;
  created_at: string;
  updated_at: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2LegItem".
 */
export interface TradeplanV2LegItem {
  leg_id: LegId;
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
  condition: TradeplanV2Condition;
}
/**
 * Same vocabulary as ../tradeplan.v2.json#/$defs/tpConditionNode (price/indicator/dataset/immediate left side, const/indicator/dataset/primitive_id right side, timeframe, duration — the same shared defs) with `op` required: the storage schema tolerates a price leg without `op` (old stored files; means `touch`), the channel does not — the frontend always sends `op`, the server fills `touch` on output for such stored legs.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Condition".
 */
export interface TradeplanV2Condition {
  id?: string;
  op: TradeplanV2_ConditionOp;
  timeframe?: ConditionV1_Timeframe;
  duration?: ConditionV1_Duration;
  left: TradeplanV2_ConditionLeft;
  right: TradeplanV2_ConditionRight;
}
/**
 * Reference to a chart primitive used as a price level. Allowed primitive kinds: line_enter, line_sl, line_tp, zone, trendline (and plain `line`, only for backward compatibility with already stored plans). AFB resolves it at compile time: line* -> const start.price; zone -> const of the border chosen by `edge`; trendline -> a `rightTrend` with the primitive's points (see condition.v1.json#/$defs/rightTrend; not allowed with op touch). `edge` is meaningful only for zone; when omitted the border is derived from the leg role and plan direction: long - entry/take_profit `upper`, stop_loss `lower`; short - entry/take_profit `lower`, stop_loss `upper`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_PrimitiveRef".
 */
export interface TradeplanV2_PrimitiveRef {
  primitive_id: string;
  /**
   * Zone border (max / min of start.price and stop.price). Only for zone primitives.
   */
  edge?: 'upper' | 'lower';
}
/**
 * Single per-plan graphical annotation: the workspace layout to restore when the plan is selected plus the shapes drawn over it. Shape coordinates are normalized 0..1 inside `layout.frame` (the frame of charts + addon at save time), so a different window size only rescales the shapes. An empty `shapes` is not stored: the client sends `annotation: null` instead.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_Annotation".
 */
export interface TradeplanV2_Annotation {
  layout: {
    /**
     * Size in px of the `charts + addon` frame at save time.
     */
    frame: {
      width: number;
      height: number;
    };
    /**
     * The second chart is enabled.
     */
    dual_chart: boolean;
    /**
     * Share of the width taken by the second chart; null when dual_chart=false.
     */
    chart2_ratio: number | null;
    /**
     * Width in px of the addon (the plan editor).
     */
    addon_width: number;
    /**
     * One item per chart, left to right.
     *
     * @minItems 1
     * @maxItems 2
     */
    slots:
      | [
          {
            /**
             * Case-sensitive, never normalized.
             */
            instrument_key: string;
            timeframe: string;
            /**
             * applied_preset of the slot; if the preset no longer exists the current series layout is kept.
             */
            preset_id: string | null;
            /**
             * Visible time range, unix seconds.
             */
            time_range: {
              from: number;
              to: number;
            };
            /**
             * Visible range of the right price scale.
             */
            price_range: {
              min: number;
              max: number;
            };
          }
        ]
      | [
          {
            /**
             * Case-sensitive, never normalized.
             */
            instrument_key: string;
            timeframe: string;
            /**
             * applied_preset of the slot; if the preset no longer exists the current series layout is kept.
             */
            preset_id: string | null;
            /**
             * Visible time range, unix seconds.
             */
            time_range: {
              from: number;
              to: number;
            };
            /**
             * Visible range of the right price scale.
             */
            price_range: {
              min: number;
              max: number;
            };
          },
          {
            /**
             * Case-sensitive, never normalized.
             */
            instrument_key: string;
            timeframe: string;
            /**
             * applied_preset of the slot; if the preset no longer exists the current series layout is kept.
             */
            preset_id: string | null;
            /**
             * Visible time range, unix seconds.
             */
            time_range: {
              from: number;
              to: number;
            };
            /**
             * Visible range of the right price scale.
             */
            price_range: {
              min: number;
              max: number;
            };
          }
        ];
  };
  /**
   * @maxItems 200
   */
  shapes: TradeplanV2_AnnotationShape[];
}
/**
 * Request: `items[]` (at least one) of `planInput` — create or update by `item.id`, batched. Response (same `request_id`): `items[]` the applied authoritative `planItem`s (possibly empty), `rejected[]` for plans that were not applied (a stale/conflicting plan carries its current `planItem` in `rejected[].item`), and `amend_results[]` — the per-deal outcome of re-amending the live deals of every applied plan (empty for creates only; each row names its `tradeplan_id`). Distinguished by `amend_results`: present => response, absent => request. A failing plan never fails the batch. There is no push on set.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Set".
 */
export interface TradeplanV2Set {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.set.v2';
  request_id: AfbwsCommonV1_RequestId;
  items: (TradeplanV2PlanInput | TradeplanV2PlanItem)[];
  rejected?: TradeplanV2Rejection[];
  amend_results?: TradeplanV2AmendResultItem[];
}
/**
 * Deliberately has NO server-owned fields: `status` (lifecycle is driven by the plan's deals), `activated_at`, `closed_at`, `archived_at`, `created_at`, `updated_at`, `delivery_at`, `archived_components`, `instrument_missing`; the server keeps them from its own storage (a create starts as `draft`). `ticker` is not accepted either: `instrument_key` is the only instrument reference (case-sensitive, never normalized). `description` (string|null, <=4000; absent or null clears it, the client always sends the current value) is user-editable. `annotation` is NOT accepted here (it is written only by `afbws.tradeplan.annotate.v2`, so editing a plan never overwrites it). `editor` (frontend editor-mode hint) is not part of the channel: the current frontend neither sends nor reads it. The binding to a connector and account is not part of the plan (it lives in the deal, see `afbws.deal.publish`).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2PlanInput".
 */
export interface TradeplanV2PlanInput {
  schema: 'afb.tradeplan.v2';
  id: TradeplanId;
  instrument_key: AfbwsCommonV1_InstrumentKey;
  direction: 'long' | 'short';
  /**
   * @minItems 1
   */
  entries: [TradeplanV2LegInput, ...TradeplanV2LegInput[]];
  stop_loss: TradeplanV2LegInput[];
  take_profit: TradeplanV2LegInput[];
  sizing: DealSizing;
  description?: TradeplanV2_PlanDescription;
}
/**
 * `leg_id` is optional on input: a new leg has none, the server assigns one on save (existing ids are never reassigned). `percent`/`logic` — see ../deal.v2.json#/$defs/legJoin.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2LegInput".
 */
export interface TradeplanV2LegInput {
  leg_id?: LegId;
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
  condition: TradeplanV2Condition;
}
/**
 * `id` is the plan id from the request, `code` a whole-request error code reused per plan (`not_found`, `validation_error`, `conflict`, ...), `message` the human-readable reason. `item` is the authoritative current plan and is present only with `conflict` (a stale or blocked plan: archive/delete blocked by a live deal that already entered a position, `set` over a primitive owned by another plan), so the client can adopt it without a separate read; a `conflict` may also come without it.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Rejection".
 */
export interface TradeplanV2Rejection {
  id: TradeplanId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
  item?: TradeplanV2PlanItem;
}
/**
 * One row per deal of an applied plan; `tradeplan_id` names that plan, so a batch `set` response can be matched without guessing. accepted=true: the deal was amended, `revision` is its new revision (integer; null only if the deal did not report one) and `status` its status after the amend. accepted=false: the deal is unchanged, `message` says why (a human-readable gate/validation text) and `code` is set only for the one machine-readable case the server distinguishes: `tradeplan_missing` (the deal's own tradeplan no longer exists — an orphaned deal). `revision`/`status` never appear on a rejection.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2AmendResultItem".
 */
export interface TradeplanV2AmendResultItem {
  schema: 'afbws.tradeplan.amend_result.v2';
  tradeplan_id: TradeplanId;
  deal_id: string;
  accepted: boolean;
  revision?: number | null;
  status?: DealStatus;
  message?: string;
  code?: 'tradeplan_missing';
}
/**
 * Request: `ids[]` (at least one). Response (same `request_id`): `ids[]` actually deleted (possibly empty) + `rejected[]`. Allowed only for a plan that never had a deal; otherwise that plan is rejected with `conflict` (use archive). The deletion is NOT pushed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Delete".
 */
export interface TradeplanV2Delete {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.delete.v2';
  request_id: AfbwsCommonV1_RequestId;
  ids: TradeplanId[];
  rejected?: TradeplanV2Rejection[];
}
/**
 * `items[]` (at least one) is a DELTA, not a snapshot: the client upserts plans in its own list by matching id and leaves everything else untouched. The authoritative full list comes only from afbws.tradeplan.list.v2. Sent on plan lifecycle changes (status derived from its deals) and archival (one push per batch). Plan deletion and `set` are NOT conveyed by this push. Never a request: `request_id` is not allowed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Sync".
 */
export interface TradeplanV2Sync {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.sync.v2';
  /**
   * @minItems 1
   */
  items: [TradeplanV2PlanItem, ...TradeplanV2PlanItem[]];
}
/**
 * Per-plan failures of a batched set/delete/archive are reported in that response's `rejected[]`, not here.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2Error".
 */
export interface TradeplanV2Error {
  channel: 'tradeplan';
  schema: 'afbws.tradeplan.error.v2';
  request_id: AfbwsCommonV1_RequestId;
  code: AfbwsCommonV1_ErrorCode;
  message: string;
}
/**
 * Building blocks reused across deal.v2.json/tradeplan.v2.json/condition.v1.json and payloads/dataset.*.json. Extracted from the former deal.v1.json (2026-08-11); deal.v1/tradeplan.v1 have since been removed.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "CommonV1_Root".
 */
export interface CommonV1_Root {
  [k: string]: unknown;
}
/**
 * Provenance of this deal's compiled definition. The AFB compiler writes only `tradeplan_id` — the single source of truth for deal->tradeplan linkage (see the tradeplan/deal separation plan). `kind`/`draft_id` are a deprecated pre-separation pair: new AFB never writes them, they may still appear on persisted records created before the deal-channel-migration offline backfill ran. Left open (no additionalProperties restriction, matching the rest of this wire schema) since AFB may carry extra compile metadata here (e.g. `compiled_at`, `primitive_snapshot`, and — Фаза B2 — `leg_ids` [{entry,stop_loss,take_profit}: [leg_id|null, ...], parallel to the matching deal.v2.json leg array] and `removed_plan_leg_ids` [string[], tombstoned plan leg_ids]) that BF does not interpret; AFB's own public projection reduces this object to `tradeplan_id` alone (afbws/deal.public.v1.json#/$defs/source) — the only piece that survives elsewhere is `leg_ids`, re-projected per leg as `leg_id` on the public v2 legs (afbws/deal.public.v1.json#/$defs/legId), never as part of `source`.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealSource".
 */
export interface DealSource {
  /**
   * Id of the AFB tradeplan (state/tradeplans/<user_id>/<id>.yaml) that compiled this deal.
   */
  tradeplan_id?: string;
  /**
   * @deprecated
   * Deprecated legacy discriminator (always 'tradeplan_draft'). New AFB never writes this.
   */
  kind?: string;
  /**
   * @deprecated
   * Deprecated alias of tradeplan_id predating the tradeplan/deal separation. New AFB never writes this.
   */
  draft_id?: string;
}
/**
 * Venue address of an instrument WITHOUT the catalog key: the `exchange/board/ticker` triple as a party that has no instrument catalog can state it. Used only where the object is formed by BF (BF has no catalog and does not know `instrument_key`) — today payloads/dataset.subscribe.json (bf2afb, reserved). The triple is an address, not an identity; AFB translates it into an `instrument_key` once, at the boundary. Objects formed by AFB use `#/$defs/instrument`, where the key is mandatory.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "CommonV1_InstrumentAddress".
 */
export interface CommonV1_InstrumentAddress {
  /**
   * Venue MIC as in the AFB catalog (e.g. `MISX`).
   */
  exchange: string;
  /**
   * Venue board; may be an empty string where the venue has none.
   */
  board: string;
  /**
   * Venue ticker. Case-sensitive, never normalized.
   */
  ticker: string;
  market?: 'stock' | 'futures' | 'currency';
}
/**
 * Multi-entry / multi-exit deal. entry, stop_loss, take_profit are root-level lists; each element may carry an optional `percent` (decimal string) and an optional `logic` (`#/$defs/legJoin`) joining it to the PRECEDING element in the same list — see `legJoin` for the full grammar (groups/buckets, `and`/`or` precedence, `percent` placement). Sum of percents per bucket resolves to 100. The deal-level `direction` (long/short) is the single source of truth for position bias — entry legs no longer carry a per-leg `side`, which would let 'buy' and 'sell' legs coexist in the same deal with no defined semantics (a deal is one position, not a basket of unrelated orders). The broker-facing buy/sell of each leg is derived from `direction` and its role: long entry / short exit -> buy; short entry / long exit -> sell. Reuses order/sizing/target defs from common.v1.json; conditionNode is condition.v1.json's shared vocabulary (see that schema for the full price/indicator/dataset operator semantics) plus the wire-only `node_type` marker. Unlike afb.deal.v1 (fixed above/below/crosses_* /crossing vocabulary), afb.deal.v2 price conditions use condition.v1.json's full operator vocabulary — touch, above/below (inclusive level, no timeframe) and breakout/breakdown/crossing (closed-candle, requires timeframe) — or compare indicator/dataset expressions against a constant or (for indicator/dataset) against another expression of the same kind.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealV2".
 */
export interface DealV2 {
  schema: 'afb.deal.v2';
  deal_id: string;
  revision: number;
  owner?: {};
  target: DealTarget;
  direction: 'long' | 'short';
  /**
   * @minItems 1
   */
  entry: [
    {
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    },
    ...{
      percent?: DecimalString;
      logic?: DealV2_LegJoin;
      condition: DealV2_ConditionNode;
      source?: DealV2_LegSource;
    }[]
  ];
  stop_loss?: DealV2_ExitList;
  take_profit?: DealV2_ExitList;
  sizing: DealSizing;
  execution_policy?: DealExecutionPolicy;
  archive_reason?: string;
  source?: DealSource;
}
/**
 * Shared per-deal YAML/JSON state, identical on AFB and BF. orders[]/positions[] are the authoritative observed facts; observed{} and execution_phase are derived.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealStateV2".
 */
export interface DealStateV2 {
  deal_id: string;
  revision: number;
  owner_user_id?: string;
  status: 'draft' | 'publishing' | 'published' | 'active' | 'paused' | 'closed' | 'cancelled' | 'orphaned';
  execution_phase?: 'idle' | 'awaiting_entry' | 'entry_working' | 'holding' | 'exit_working';
  deal: {};
  orders?: DealStateV2_Order[];
  positions?: DealStateV2_Position[];
  observed?: {};
  source_refs?: {};
  status_history?: {}[];
  event_journal?: unknown[];
  created_at?: string;
  updated_at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealStateV2_Order".
 */
export interface DealStateV2_Order {
  order_id?: string;
  side?: 'buy' | 'sell';
  role?: 'entry' | 'stop_loss' | 'take_profit' | 'cancel_close' | 'backstop';
  status?: 'new' | 'partially_filled' | 'filled' | 'cancelled' | 'rejected' | 'watching' | 'expired';
  quantity?: number;
  filled_quantity?: number;
  leg_index?: number;
  limit_price?: string | null;
  average_price?: string | null;
  /**
   * Server-side SLTP backstop trigger price (Фаза 3, этап E) — set only for role=backstop orders.
   */
  stop_price?: string | null;
  /**
   * Exchange-assigned order id from the broker's own snapshot, distinct from order_id (BF's client_order_id) — see RESILIENCE.md, этап C.
   */
  broker_order_id?: string;
  updated_at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealStateV2_Position".
 */
export interface DealStateV2_Position {
  instrument?: {};
  symbol?: string;
  quantity?: number;
  average_price?: string | null;
  broker_ref?: {};
}
/**
 * Signed transport envelope for afb.execution.v1. Every wire message is one of these. payload_hash and signature are computed over canonical JSON (sort_keys, separators=(',',':'), UTF-8); signing string is '{protocol}|{type}|{message_id}|{created_at}|{payload_hash}'.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "Envelope".
 */
export interface Envelope {
  protocol: 'afb.execution.v1';
  /**
   * UUID, unique per sender
   */
  message_id: string;
  /**
   * Links a reply to the command message_id
   */
  correlation_id?: string | null;
  /**
   * Prior event that caused this message
   */
  causation_id?: string | null;
  /**
   * 'afb' or a bf_id
   */
  sender: string;
  /**
   * target bf_id or 'afb'
   */
  recipient: string;
  /**
   * category.event (see taxonomy)
   */
  type: string;
  created_at: string;
  expires_at: string;
  /**
   * Stable dedup key; required for commands
   */
  idempotency_key?: string;
  /**
   * SHA-256 hex of canonical payload
   */
  payload_hash: string;
  payload: {};
  signature: Envelope_Signature;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "Envelope_Signature".
 */
export interface Envelope_Signature {
  alg: 'Ed25519';
  key_id: string;
  /**
   * base64url (no padding) signature
   */
  value: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssIssColumnsV1_Root".
 */
export interface IssIssColumnsV1_Root {
  [k: string]: unknown;
}
/**
 * Bonds on the MOEX stock engine. Main-mode boards: TQOB, TQCB, TQRD, TQUD, TQOY, TQOD, TQOE (the primary board of a bond is picked by AFB's bonds/classify.pick_primary_board_row). Deliberately has no x-iss-marketdata: the market stays out of the generic marketdata cycle; bond quotes come from the bonds channel's own refresh and candles are addressed by the explicit market/board of the instrument.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsBonds_Root".
 */
export interface IssMarketsBonds_Root {
  securities: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsCurrency_Root".
 */
export interface IssMarketsCurrency_Root {
  securities: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsFutures_Root".
 */
export interface IssMarketsFutures_Root {
  securities: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * The actual series channel — asset_code groups contracts (e.g. RTS-9.26/RTS-12.26 -> RTS), name and underlying_asset are what plan_refresh writes onto futures_series.name/underlying_key instead of leaving them null. underlying_asset is legitimately blank for part of the universe (e.g. commodity futures with no single spot underlying); series_refresh.py must not treat that as a parse failure.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsFuturesSeries_Root".
 */
export interface IssMarketsFuturesSeries_Root {
  series: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * The only market with more than one enabled board today: IMOEX/IMOEX2/RGBI trade on SNDX, RTSI on RTSI. A listing born from this market therefore carries no single board, and its catalog key omits the venue block entirely (MISX:<ticker>, not MISX:<board>:<ticker>) — see catalog_model.Listing.key and the v9->v10 migration notes in catalog_schema.py.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsIndex_Root".
 */
export interface IssMarketsIndex_Root {
  securities: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * Architecture only — disabled by default (config/market_source.yaml options.enabled=false). ISS returns ~37k rows / ~13MB for this market (one row per strike per expiration), which the daily refresh, the in-memory pool and the frontend cannot absorb without pagination and a strike filter; that is separate follow-up work. Written now so instrument_type='option' and the options_series channel have a real shape to target instead of a guess.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsOptions_Root".
 */
export interface IssMarketsOptions_Root {
  securities: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * Architecture only — disabled until options.json itself is enabled (see its own description). Mirrors futures_series.json's shape; ISS additionally carries strike-range and settlement fields here that the current parser has no target for.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsOptionsSeries_Root".
 */
export interface IssMarketsOptionsSeries_Root {
  series: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "IssMarketsStock_Root".
 */
export interface IssMarketsStock_Root {
  securities: {
    columns: string[];
    data: unknown[];
  };
}
/**
 * AFB-side MQTT notification payload published to <topic_base>/alarms/<user_id> when a user alarm triggers. Consumed by the AFB informer daemon (Telegram/email). NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time. `display` carries human-readable strings pre-rendered by AFB backend (mirrors frontend alarm cards).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "NotificationAlarmV1".
 */
export interface NotificationAlarmV1 {
  schema: 'afb.notification.alarm.v1';
  alarm_id: string;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  /**
   * Display name of the instrument's ticker (e.g. SBER, CL). Not an identifier: the instrument is identified by `instrument_key` only.
   */
  ticker: string;
  instrument?: {
    shortname?: string;
    secname?: string;
  };
  condition: AlarmV2_AlarmConditionNode;
  period?: ConditionV1_Timeframe;
  trigger_frequency?: 'once' | 'every_candle' | 'daily';
  /**
   * Value that met the condition (price, indicator, or dataset field).
   */
  triggered_value?: number | string;
  /**
   * Instrument last price at trigger time (price_data.last).
   */
  instrument_price?: number;
  display: {
    instrument_label: string;
    condition_op: string;
    condition_description: string;
    condition_text: string;
  };
  context?: {};
  user: {
    name: string;
    telegram: string;
    email: string;
    notify_telegram: boolean;
    notify_email: boolean;
  };
  /**
   * ISO-8601 publish time; added by MQTTPublisher, not by build_alarm_notification.
   */
  timestamp?: string;
}
/**
 * AFB-side MQTT notification payload published to <topic_base>/deals/<user_id> for a deal lifecycle event the user opted into (Настройки → Торговля). Consumed by the AFB informer daemon (Telegram/email). NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time; `at` (when present) is the BF event-occurrence time carried through from the underlying order.* /position.* /deal.* payload. `display` carries human-readable strings pre-rendered by AFB backend, mirroring the alarm notification design.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "NotificationDealV1".
 */
export interface NotificationDealV1 {
  schema: 'afb.notification.deal.v1';
  /**
   * Raw BF/AFB wire event type this notification was built from (traceability/debugging).
   */
  event:
    | 'condition.triggered'
    | 'order.created'
    | 'order.filled'
    | 'order.partially_filled'
    | 'position.opened'
    | 'position.changed'
    | 'position.closed'
    | 'deal.report';
  /**
   * Notification category matching the user-facing toggles in Настройки → Торговля.
   */
  category: 'trigger' | 'order_placed' | 'order_executed' | 'position' | 'close';
  deal_id: string;
  bf_id?: string;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  /**
   * Display name of the instrument's ticker (e.g. SBER, GDU6). Not an identifier: the instrument is identified by `instrument_key` only.
   */
  ticker?: string;
  instrument?: {
    shortname?: string;
    secname?: string;
  };
  direction?: 'long' | 'short';
  side?: 'buy' | 'sell';
  /**
   * Order/fill price (decimal string on the wire).
   */
  price?: number | string;
  quantity?: number;
  filled_quantity?: number;
  /**
   * Financial result on deal/position close (decimal string on the wire).
   */
  realized_pnl?: number | string;
  currency?: string;
  close_reason?: string;
  /**
   * ISO-8601 BF event-occurrence time, carried through from the source order.* /position.* /deal.* payload's `at` field, when present.
   */
  at?: string;
  display: {
    instrument_label: string;
    title: string;
    text?: string;
  };
  user: {
    name: string;
    telegram: string;
    email: string;
    notify_telegram: boolean;
    notify_email: boolean;
  };
  /**
   * ISO-8601 publish time; added by MQTTPublisher, not by build_deal_notification.
   */
  timestamp?: string;
}
/**
 * AFB-side MQTT notification payload published to <topic_base>/system/<user_id> when a futures contract the user works with (alarms, free primitives, personal-set memberships, favorites) is about to expire. Consumed by the AFB informer daemon (Telegram/email) exactly like alarm/deal/link/system notifications — informer never reads AFB settings, the recipient and channels come only from `user`. Sent at most once per (user, contract, `stage`). Not sent when the user's `interface.futures_days_to_expiration` is 0. NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "NotificationExpirationV1_Root".
 */
export interface NotificationExpirationV1_Root {
  schema: 'afb.notification.expiration.v1';
  /**
   * Stable per-(user, contract, stage) id for informer-side deduplication (like notification.link.v1).
   */
  notification_id: string;
  /**
   * Full catalog key of the expiring contract, e.g. `MISX:RFUD:SRU6`. Case-sensitive.
   */
  instrument_key: string;
  ticker: string;
  shortname?: string;
  /**
   * `YYYY-MM-DD`.
   */
  expiration: string;
  /**
   * Calendar days from the market date of the notice to `expiration` (0 on the expiration day).
   */
  days_left: number;
  /**
   * `warn` — the user's threshold (`futures_days_to_expiration`) was reached; `d1` — one day left (only when the threshold is above 1); `d0` — the expiration day, the last chance.
   */
  stage: 'warn' | 'd1' | 'd0';
  usage: {
    alarms: number;
    primitives: number;
    sets: number;
    favorites: number;
  };
  /**
   * The default replacement proposal — the nearest ACTIVE contract of the same derivative expiring after this one. Absent when there is none.
   */
  next_contract?: {
    instrument_key: string;
    ticker: string;
    expiration: string;
  };
  user: {
    name: string;
    telegram: string;
    email: string;
    notify_telegram: boolean;
    notify_email: boolean;
  };
  /**
   * ISO-8601 publish time; added by MQTTPublisher, not by the notification builder.
   */
  timestamp?: string;
}
/**
 * AFB-side MQTT notification payload published to <topic_base>/links/<user_id> for a BF connectivity/runtime incident or recovery the user opted into. Consumed by the AFB informer daemon (Telegram/email). NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time; `at` is the AFB-observed transition time. `display` carries human-readable strings pre-rendered by AFB backend.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "NotificationLinkV1".
 */
export interface NotificationLinkV1 {
  schema: 'afb.notification.link.v1';
  /**
   * Stable per-incident event id for informer-side deduplication.
   */
  notification_id: string;
  /**
   * Normalized AFB-side incident/recovery event.
   */
  event:
    | 'link.disconnected'
    | 'link.recovered'
    | 'broker.degraded'
    | 'broker.recovered'
    | 'daemon.suspended'
    | 'daemon.recovered';
  bf_id: string;
  connected: boolean;
  /**
   * Current BF runtime state as normalized by AFB (for example: active, off_hours, degraded, recovering, suspended).
   */
  daemon_state: string;
  previous_state?: string;
  broker_connected: boolean;
  severity: 'ok' | 'warning' | 'critical';
  previous_severity?: 'ok' | 'warning' | 'critical';
  reason?: string;
  code?: string;
  /**
   * ISO-8601 time when AFB observed the transition and emitted this notification payload.
   */
  at?: string;
  /**
   * ISO-8601 time when the tracked incident originally started, useful on recovery notifications.
   */
  incident_started_at?: string;
  /**
   * Optional subset or full copy of the current daemon health payload for richer informer formatting.
   */
  health?: {
    [k: string]: unknown;
  };
  display: {
    connector_label: string;
    title: string;
    text?: string;
  };
  user: {
    name: string;
    telegram: string;
    email: string;
    notify_telegram: boolean;
    notify_email: boolean;
  };
  /**
   * ISO-8601 publish time; added by MQTTPublisher, not by the link notification builder.
   */
  timestamp?: string;
}
/**
 * AFB-side MQTT notification payload published to <topic_base>/system/<user_id> for a backend stability event (source health, data freshness, resource watchdog, startup) that a manager opted into via `me.notify_system`. Consumed by the AFB informer daemon (Telegram/email) exactly like alarm/deal/link notifications — informer never reads AFB settings, the recipient and channels come only from `user`. NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time; `since` is the AFB-observed time the reported state began.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "NotificationSystemV1_Root".
 */
export interface NotificationSystemV1_Root {
  schema: 'afb.notification.system.v1';
  /**
   * Stable per-event id for informer-side deduplication (like notification.link.v1).
   */
  notification_id: string;
  /**
   * Category of backend stability event this notification reports.
   */
  kind: 'source_state' | 'stale_data' | 'resource' | 'startup';
  /**
   * What the event is about, meaning depends on `kind`: source_state -> source id (moex_iss, moex_apim, getcourse); stale_data -> "<section>:<candles|positions>"; resource -> watchdog event (loop_blocked, rss_step, memory_pressure); startup -> "backend".
   */
  source: string;
  /**
   * Current state, meaning depends on `kind`: source_state -> ok|degraded|down; stale_data -> fresh|stale; resource -> event-specific (blocked, step_300mb, on, off); startup -> unclean.
   */
  state: string;
  /**
   * State before this transition, when known (omitted on the very first observation for a key).
   */
  prev_state?: string;
  /**
   * ISO-8601 time AFB observed this state begin (market_iso_from_naive/market_now_naive, same convention as source_health/freshness `since`).
   */
  since: string;
  severity: 'info' | 'warning' | 'critical';
  /**
   * Human-readable extra detail (window stats, lag minutes, RSS, etc.), pre-rendered by AFB backend.
   */
  detail?: string;
  user: {
    name: string;
    telegram: string;
    email: string;
    notify_telegram: boolean;
    notify_email: boolean;
  };
  /**
   * ISO-8601 publish time; added by MQTTPublisher, not by the system notification builder.
   */
  timestamp?: string;
}
/**
 * Response to broker.get_accounts and unsolicited push after every reconcile pass (see belphegor/reporting/account_directory.py::AccountDirectory, engine.py::_publish_broker_snapshots) — full list of accounts visible to BF's broker token. `accounts[].account_id` is the ONLY account identifier — no broker_account_id split, by design. Positions carry only `broker_ref {broker, symbol}`: BF has no instrument catalog, AFB maps the symbol to its own instrument (instrument_key) itself. Only `default_account_id` (BF's own trading account, self._account_id) is tradable in this phase — see brokers/port.py::account_id docstring; the rest are read-only until a later multi-account execution phase.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerAccountsPayload".
 */
export interface BrokerAccountsPayload {
  /**
   * BF's single trading account (brokers/port.py::account_id) — the only account this BF instance executes orders on.
   */
  default_account_id: string;
  /**
   * ISO timestamp this snapshot was assembled at.
   */
  as_of: string;
  accounts: PayloadsBrokerAccounts_Account[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_Account".
 */
export interface PayloadsBrokerAccounts_Account {
  account_id: string;
  /**
   * True only for the account matching default_account_id — see brokers/port.py::account_id docstring. Read-only mode does not change execution; it only reflects the account's own readonly flag (see `readonly`).
   */
  tradable: boolean;
  /**
   * The broker reports this account as read-only for BF (BF: AccountSource.account_access(account_id).readonly; for Finam — TokenDetails.readonly of the token that sees the account).
   */
  readonly: boolean;
  /**
   * 'ok': freshly polled. 'stale': last known snapshot, a more recent poll failed. 'error': never successfully polled — cash/positions/equity are placeholders.
   */
  status: 'ok' | 'stale' | 'error';
  equity: string | null;
  cash: PayloadsBrokerAccounts_CashBalance[];
  positions: PayloadsBrokerAccounts_Position[];
  /**
   * Broker commission booked on this account per trading day, a ROLLING WINDOW of the most recent days (a complete snapshot, not a delta — a lost push is healed by the next one; AFB upserts by (account_id, date) and keeps the older history itself). Absent: BF does not collect it (or the broker has no such data yet). The tariff-dependent broker commission cannot be attributed to a single deal (per contract, % of daily turnover, side-dependent), so it is account-level only; the per-trade exchange fee travels in deal.report `fills[].exchange_fee`.
   */
  broker_fees?: PayloadsBrokerAccounts_BrokerFee[];
  /**
   * Active orders of this account at the broker, including the ones the user placed by hand, not only BF's own. Not to be confused with `broker.orders`, which lists the orders of BF's deals. Absent: BF does not collect orders; an empty array: there are no active orders.
   */
  orders?: PayloadsBrokerAccounts_AccountOrder[];
  /**
   * Positions of this account that BF could not put into `positions` (e.g. the object is not found in the terminal's instrument directory, or the quantity is not an integer). AFB treats them as unrecognized positions and, while there is at least one, does not zero the instruments that have no matching position. Absent: nothing was skipped.
   */
  skipped_positions?: PayloadsBrokerAccounts_SkippedPosition[];
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_Position".
 */
export interface PayloadsBrokerAccounts_Position {
  quantity: number;
  /**
   * Average price, decimal string.
   */
  average_price: string;
  /**
   * Current price, decimal string.
   */
  current_price?: string | null;
  unrealized_pnl?: string | null;
  broker_ref: PayloadsBrokerAccounts_BrokerRef;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_BrokerFee".
 */
export interface PayloadsBrokerAccounts_BrokerFee {
  /**
   * Trading day, YYYY-MM-DD in BF's market.timezone (derived from the broker transaction timestamp).
   */
  date: string;
  /**
   * Decimal string; positive = charged to the client (the broker's COMMISSION transactions are negative changes — BF flips the sign).
   */
  value: string;
  currency: string;
  /**
   * Broker transaction id when the day is a single transaction; omitted when several were summed.
   */
  transaction_id?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_AccountOrder".
 */
export interface PayloadsBrokerAccounts_AccountOrder {
  broker_ref: PayloadsBrokerAccounts_BrokerRef;
  side: 'buy' | 'sell';
  type: 'limit' | 'market';
  /**
   * Ordered number of units.
   */
  quantity: number;
  /**
   * Number of units already filled.
   */
  filled_quantity: number;
  /**
   * Order price, decimal string; absent for a market order.
   */
  price?: string;
  /**
   * ISO 8601 timestamp the order was placed at the broker.
   */
  created_at: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerAccounts_SkippedPosition".
 */
export interface PayloadsBrokerAccounts_SkippedPosition {
  /**
   * Broker-side instrument locator, same as `broker_ref.symbol`.
   */
  symbol: string;
  /**
   * Why the position was skipped; a text for the AFB log.
   */
  reason: string;
}
/**
 * NACK for any broker.* command (get_accounts/get_orders/resolve_instrument). Correlated to the request via correlation_id.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerErrorPayload".
 */
export interface BrokerErrorPayload {
  /**
   * ISO-8601 BF event-occurrence time.
   */
  at?: string;
  /**
   * Machine-readable error code (e.g. broker_disconnected). For broker.resolve_instrument also the instrument-resolution codes: instrument_unresolvable, instrument_mismatch, instrument_delisted, unsupported (same meaning as in deal.rejected.code).
   */
  code: string;
  /**
   * The broker.* command that failed (e.g. broker.get_accounts).
   */
  command_type: string;
  /**
   * Human-readable error detail.
   */
  message?: string;
  [k: string]: unknown;
}
/**
 * Account facts (trades and money movements) of one broker account for a period, as the broker reports them. Response to broker.get_facts and also sent on BF's own initiative (a session BF: at start; a daemon: once a day and after its own trades). The facts of `period` are complete; AFB deduplicates them by (account_id, fact_id).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerFactsPayload".
 */
export interface BrokerFactsPayload {
  /**
   * Account number at the broker (as in broker.accounts).
   */
  account_id: string;
  /**
   * The period the facts are complete for. It may be shorter than requested by broker.get_facts (a broker without history gives only the current day), so that AFB sees the gap.
   */
  period: {
    /**
     * ISO 8601 timestamp.
     */
    from: string;
    /**
     * ISO 8601 timestamp.
     */
    to: string;
  };
  facts: PayloadsBrokerFacts_Fact[];
}
/**
 * Request the full list of accounts visible to BF's broker token (not just its own trading account) — see belphegor/reporting/account_directory.py::AccountDirectory. AFB always sends an empty payload today; account_ids is reserved for a future partial-refresh use and is not currently read by BF.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerGetAccountsPayload".
 */
export interface BrokerGetAccountsPayload {
  /**
   * Reserved: filter to specific account ids. Absent/empty means all accounts.
   */
  account_ids?: string[];
  [k: string]: unknown;
}
/**
 * AFB asks for the facts of one broker account since `from`. BF answers with broker.facts carrying the actual `period` (which may start later than `from`, see daemon.capabilities features.facts_history).
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerGetFactsPayload".
 */
export interface BrokerGetFactsPayload {
  account_id: string;
  /**
   * ISO 8601 timestamp.
   */
  from: string;
}
/**
 * AFB always sends an empty payload; no filters exist today.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerGetOrdersPayload".
 */
export interface BrokerGetOrdersPayload {
  [k: string]: unknown;
}
/**
 * Response to broker.resolve_instrument (deal-instrument pre-flight resolution). Deliberately permissive (additionalProperties: true throughout) — both objects are BF-owned shapes; this is a PATCH-level description of existing wire behavior, not a new constraint on it.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerInstrumentResolvedPayload".
 */
export interface BrokerInstrumentResolvedPayload {
  /**
   * Broker-native locator applied to the deal at publish time (belphegor/plan_engine/deal_binding.py apply_publish_binding) — e.g. account_id, symbol.
   */
  binding: {
    [k: string]: unknown;
  };
  /**
   * BF trading params of the resolved instrument (initial margin, tradable/longable/shortable, lot size, price_step, price_type, ...) — see InstrumentInfo.to_broker_instrument_dict(). With `account_id` in the request the values are the account's own.
   */
  broker_instrument: {
    /**
     * Which order/trigger prices the instrument allows (Finam AssetParams.price_type): POSITIVE = strictly > 0; NON_NEGATIVE = >= 0; ANY = negative prices allowed (e.g. some futures); UNKNOWN = the broker did not say. Optional — absent means UNKNOWN.
     */
    price_type?: 'UNKNOWN' | 'POSITIVE' | 'NON_NEGATIVE' | 'ANY';
    [k: string]: unknown;
  };
  [k: string]: unknown;
}
/**
 * Response to broker.get_orders and unsolicited push after every reconcile pass. Matches belphegor/reporting/broker_snapshots.py::stored_orders_payload()/stored_order_to_dict() exactly — orders BF itself placed and is tracking, always for BF's own trading account (see broker.accounts.json — order history for non-default accounts is not available in this phase). `symbol` and `client_order_id` are NOT part of this wire shape; AFB synthesizes/displays without them.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerOrdersPayload".
 */
export interface BrokerOrdersPayload {
  account_id: string;
  orders: PayloadsBrokerOrders_Order[];
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PayloadsBrokerOrders_Order".
 */
export interface PayloadsBrokerOrders_Order {
  deal_id: string;
  order_id: string;
  side: string;
  role: string;
  status: string;
  quantity: number;
  filled_quantity: number;
  leg_index: number;
  limit_price?: string | null;
  average_price?: string | null;
  updated_at?: string;
  error_code?: string | null;
  error_message?: string | null;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerPositionLedgerPayload".
 */
export interface BrokerPositionLedgerPayload {
  account_id: string;
  entries: {
    entry_id: string;
    account_id?: string;
    symbol: string;
    /**
     * Signed net qty this entry represents: positive = long, negative = short.
     */
    qty: number;
    avg_price?: string | null;
    origin: 'bootstrap' | 'orphan_residual' | 'deal_archived' | 'external_close' | 'entry_only_release';
    source_deal_id?: string | null;
    note?: string;
    created_at?: string;
    updated_at?: string;
    [k: string]: unknown;
  }[];
  /**
   * Sum of entries[].qty per symbol, keyed by symbol — a convenience projection of entries.
   */
  residual_by_symbol: {
    [k: string]: number;
  };
  [k: string]: unknown;
}
/**
 * Deal-instrument pre-flight (AFB's afbws.instrument.channel.v2 `detail`, and the tradeplan publish path) — `deal` is a compiled ExecutionDeal (afb.deal.v2), the same shape deal.publish carries, sent here purely for its target/instrument fields; BF does not persist it from this command.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "BrokerResolveInstrumentPayload".
 */
export interface BrokerResolveInstrumentPayload {
  deal: DealV2;
  /**
   * Optional broker account whose trading parameters (initial margin, tradable/longable/shortable, price_type) are wanted — they depend on the account's tariff. Sent by AFB's afbws.instrument.channel.v2 `detail`. BF answers with the values of THAT account (broker_instrument in broker.instrument_resolved); absent means BF's own trading account (default_account_id). The instrument is located solely by deal.target.instrument.broker_symbol (or binding.symbol).
   */
  account_id?: string;
  [k: string]: unknown;
}
/**
 * AFB-pushed MOEX trading calendar snapshot, so BF can gate execution and background polling on real trading-session boundaries (holidays, weekend sessions, per-board session phases) instead of a fixed off-hours window. SNAPSHOT SEMANTICS: `sections` is the FULL current calendar this AFB wants this BF to hold, never a diff — on receipt BF REPLACES its entire calendar cache for the connection with this array (replace-all, not merge); a section/day/window absent from a later calendar.update is gone, not merely unchanged. Sent only to a BF that has declared `features.market_calendar` in `daemon.capabilities` (see payloads/daemon.capabilities.json) — a BF that has not declared it never receives this message and continues to gate on its own local config.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "CalendarUpdatePayload".
 */
export interface CalendarUpdatePayload {
  /**
   * ISO-8601 time (with offset) this snapshot was assembled by AFB. Not the exchange-side publication time of any one underlying MOEX calendar/session response — those differ per section/endpoint; this is the single freshness anchor for the whole snapshot.
   */
  as_of: string;
  /**
   * TTL in seconds. The snapshot is usable while now <= as_of + stale_after_sec. Once stale, BF MUST fail-safe: stop trusting this snapshot and fall back to its own local config (off-hours window / trading-day rule) for gating and polling decisions, rather than freezing the last-known calendar as if it were still current. AFB re-pushes calendar.update well inside this TTL under normal operation; a stale snapshot on BF signals a lost/degraded AFB<->BF link, not an intentionally frozen calendar.
   */
  stale_after_sec: number;
  /**
   * Last calendar date (YYYY-MM-DD, inclusive) covered by `sections[].days`/`windows` in this snapshot — currently "today + 7 days" on the AFB side, but BF must not hardcode that and should instead read this field. Any date at or before `horizon_until` that is missing from a section's `days` should be treated as unknown/non-trading by BF, not extrapolated; AFB is expected to always cover the horizon it declares.
   */
  horizon_until: string;
  /**
   * Full replacement set of per-exchange-section calendar data for this BF; an empty array is valid and means 'nothing to gate on' (BF falls back to its own config, same as on staleness).
   */
  sections: {
    /**
     * Exchange MIC this section belongs to, e.g. "MISX" (Moscow Exchange — equities/currency board group; futures/derivatives currently share the same MIC on MOEX). Opaque to BF beyond matching it against the deal's own instrument.
     */
    exchange: string;
    /**
     * MOEX trading section this calendar/session data was fetched for — matches the deal-resolution grouping BF/AFB already use elsewhere for market/engine classification (stock includes indices).
     */
    section: 'stock' | 'futures' | 'currency';
    /**
     * Per-calendar-day trading status for this section, one entry per date, typically covering [today - lookback, horizon_until]. Source: MOEX ISS `calendars/{section}.json` off_days block.
     */
    days: {
      /**
       * Calendar date (YYYY-MM-DD) this entry describes.
       */
      date: string;
      /**
       * Whether this section trades at all on this date. False for `kind: H` (holiday); true for `kind: N` (normal day) and `kind: W` (weekend session).
       */
      is_traded: boolean;
      /**
       * N = normal trading day. W = weekend/holiday session (exchange trades on a nominally non-working day; MOEX settles it into a following trading day via `trade_session_date`). H = holiday, not traded.
       */
      kind: 'N' | 'W' | 'H';
      /**
       * The trading-session date this calendar date's activity settles/reports into. For `kind: N` this equals `date` itself. For `kind: W` this is the next trading day (usually the following Monday) whose session this weekend day's trades belong to — this is how BF should bucket a W day's daily bar/session accounting. For `kind: H` (not traded) this is null.
       */
      trade_session_date: string | null;
      [k: string]: unknown;
    }[];
    /**
     * Trading-session and auction time windows for this section (BOTH categories — see `phase`'s own description), resolved to concrete UTC-offset instants. Resolution order when BF looks up a window for a specific instrument is secid -> board -> section: a window carrying `secid` applies only to that instrument; a window carrying `board` (no `secid`) applies to every instrument on that board; a window carrying neither applies to the whole section. AFB may send multiple overlapping windows at different specificity for the same day/phase (e.g. a section-wide default plus a board-specific override) — BF picks the most specific one that matches the instrument it is gating, per that resolution order. Source: MOEX ISS `calendars/{section}/session.json` (today only) for the near term, projected forward via `estimated` for days beyond what the exchange has actually published.
     */
    windows: {
      /**
       * Board this window applies to (e.g. "TQBR"); omitted means the window applies to the whole `section` regardless of board. Ignored when `secid` is present (secid is the more specific match).
       */
      board?: string;
      /**
       * Single instrument (MOEX SECID) this window applies to; omitted means the window applies at the `board` (or, absent that too, `section`) level instead. Never normalized to a different case on either side of the wire — MOEX tickers/secids are case-sensitive.
       */
      secid?: string;
      /**
       * Window start, ISO-8601 with UTC offset (the exchange's local offset, e.g. +03:00 for Moscow).
       */
      start: string;
      /**
       * Window end, ISO-8601 with UTC offset. Inclusive of the last tradable second (e.g. a window ending at 18:59:59 means trading stops at that second, not 19:00:00 sharp).
       */
      end: string;
      /**
       * Session phase label. Two categories: CONTINUOUS TRADING ("morning", "main", "evening", "weekend", "closing_price" — trades actually happen) and AUCTION ("opening_auction", "closing_auction" — an order-collection period: orders can already be booked, but no trades occur until the auction resolves). `closing_price` is synthetic (AFB-side only, not a raw MOEX session type): the few minutes of continuous trading MOEX's session.json leaves unlabeled right after `closing_auction` and before the evening session. A free-form string (not a closed enum) so AFB can introduce a new phase label without a protocol change; an UNRECOGNIZED phase must be treated as ordinary continuous trading (fail-open), not as an auction or as closed — only the two auction labels above should ever gate differently from plain trading. BF's entry gate (order placement) treats both categories as "open" (an auction already accepts orders); a liveness/no-false-reset check (e.g. a stream watchdog, which must not be fooled by an auction moving the book without trades) should treat only the continuous-trading category as "open".
       */
      phase: string;
      /**
       * True when this window was projected from a learned/default template rather than read from MOEX's official same-day session schedule (MOEX's session.json only ever returns today's schedule — everything beyond today is necessarily a projection). BF may use `estimated: true` windows for gating the same way as observed ones, but should not treat them as authoritative for anything requiring exchange confirmation.
       */
      estimated: boolean;
      [k: string]: unknown;
    }[];
    [k: string]: unknown;
  }[];
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "ConditionTriggeredPayload".
 */
export interface ConditionTriggeredPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  condition_id: string;
  deal_id: string;
  phase?: string;
  price?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DaemonCapabilitiesPayload".
 */
export interface DaemonCapabilitiesPayload {
  bf_id: string;
  broker?: string;
  protocol: string;
  software_version?: string;
  markets?: string[];
  order_types?: string[];
  /**
   * Order lifetimes this BF instance can place, ordered by operator preference (first = default pick). `day` = до конца дня, `gtc` = до отмены, `ioc` = исполнить сразу (also used declaratively by brokers whose API has no time_in_force field at all, e.g. market-only REST APIs).
   */
  time_in_force?: ('day' | 'gtc' | 'ioc')[];
  sizing_modes?: string[];
  condition_ops?: string[];
  condition_nodes?: string[];
  /**
   * BF's single trading account (brokers/port.py::account_id) — the account this BF instance executes orders on. The full account list/snapshots are fetched separately via broker.get_accounts (always supported), not from this field.
   */
  account_id?: string;
  account_aliases?: string[];
  /**
   * What market data this BF instance can serve, and on which wire timeframes (see condition.v1.json#/$defs/timeframe) — used by AFB to validate indicator/price-candle condition timeframes before publish.
   */
  market_data?: {
    quotes?: boolean;
    candles?: boolean;
    orderbook?: boolean;
    timeframes?: ConditionV1_Timeframe[];
    [k: string]: unknown;
  };
  features?: {
    dry_run?: boolean;
    /**
     * Alias kept for backward compatibility — equivalent to `hybrid` being present in execution_modes.
     */
    server_sltp?: boolean;
    /**
     * Deal execution modes this BF instance supports (see deal.v2.json#/$defs/executionPolicy/properties/execution_mode). AFB/UI use this to offer only modes the BF can actually run.
     */
    execution_modes?: ('client' | 'hybrid' | 'server')[];
    reports_api?: boolean;
    /**
     * The broker gives account facts (see payloads/broker.facts.json) for past days, so AFB may request them with broker.get_facts from an earlier moment. Absent/false: facts are available for the current day only.
     */
    facts_history?: boolean;
    /**
     * This BF build accepts calendar.update (see payloads/calendar.update.json) — a replace-all MOEX trading calendar snapshot (holidays/weekend sessions, per-board session windows) it uses to gate execution and background broker polling on real trading-session boundaries instead of its own static off-hours config. AFB gates sending calendar.update on this flag being true; absent/false means the BF is never sent a calendar snapshot and keeps gating on its own local config.
     */
    market_calendar?: boolean;
    [k: string]: unknown;
  };
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DaemonCapabilitiesQueryPayload".
 */
export interface DaemonCapabilitiesQueryPayload {
  [k: string]: unknown;
}
/**
 * RESERVED — not implemented: this message lets a BF ask AFB for an additional dataset subscription. AFB today derives the full set of needed (dataset_id, instrument) pairs itself from the dataset conditions on deals published to a given BF (see dataset.update.json) and pushes accordingly, so no BF currently sends dataset.subscribe and AFB is not obligated to act on it if received. The shape is reserved on the wire for a future BF-initiated use case (e.g. a BF wanting a dataset ahead of publishing a deal that needs it). Neither BF nor AFB implement this today.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DatasetSubscribePayload".
 */
export interface DatasetSubscribePayload {
  subscriptions: {
    /**
     * Catalog id convention. Every node (series, group, shadow) has its own id.
     */
    dataset_id: string;
    instrument: CommonV1_InstrumentAddress1;
    [k: string]: unknown;
  }[];
  [k: string]: unknown;
}
/**
 * Venue address (exchange/board/ticker) without the catalog key: this message is formed by BF, which has no instrument catalog and does not know `instrument_key`.
 */
export interface CommonV1_InstrumentAddress1 {
  /**
   * Venue MIC as in the AFB catalog (e.g. `MISX`).
   */
  exchange: string;
  /**
   * Venue board; may be an empty string where the venue has none.
   */
  board: string;
  /**
   * Venue ticker. Case-sensitive, never normalized.
   */
  ticker: string;
  market?: 'stock' | 'futures' | 'currency';
}
/**
 * AFB-pushed feed of dataset series values so BF can evaluate `condition.v1.json`'s dataset operator itself — BF has no exchange/Algopack access of its own and never will (the Algopack token is IP-bound to AFB). `dataset_id` is the id of a real dataset series (`gp.v2.json#/$defs/dataset`, the same id the condition carries); AFB itself translates dataset_id -> series field -> value, BF looks the value up by (dataset_id, ticker) and knows nothing about fields. SNAPSHOT SEMANTICS: `datasets` is the FULL current set of records this AFB wants this BF to hold, never a diff — on receipt BF REPLACES its entire dataset cache for the connection with this array (replace-all, not merge); a record absent from a later dataset.update is gone, not merely unchanged. An empty `datasets` array is valid and means 'nothing needed' (clears the cache). AFB derives which (dataset_id, instrument) pairs are needed from the dataset conditions on deals currently published to this BF (every leg — entry/stop_loss/take_profit, both left and right sides of the comparison) and resolves exchange-side keying itself (e.g. a futures position dataset is keyed by the underlying asset, not the contract code) — BF must not attempt to re-derive or re-key this.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DatasetUpdatePayload".
 */
export interface DatasetUpdatePayload {
  /**
   * Full replacement set of dataset records for this BF; [] means none needed.
   */
  datasets: {
    /**
     * Catalog id convention. Every node (series, group, shadow) has its own id.
     */
    dataset_id: string;
    instrument: DealInstrument1;
    /**
     * ISO-8601 exchange-side snapshot time (when this data was true on MOEX), not the time AFB sent the message.
     */
    as_of: string;
    /**
     * TTL in seconds set by AFB from its knowledge of the source update cadence. The record is usable while now <= as_of + stale_after_sec; once stale, BF must treat it as ABSENT (dataset condition evaluates to false, fail-safe — no entry), not as a frozen last-known value. Not hardcoded on BF: MOEX currently republishes this statistics about every 5 minutes, a move to 1-minute cadence is planned, and stale_after_sec is how AFB communicates the current cadence without a protocol change.
     */
    stale_after_sec: number;
    /**
     * Current value of the series (a number, not a decimal string, unlike price/sizing fields elsewhere in this protocol). A record whose value AFB does not have is not sent, never sent as null.
     */
    current: number;
    /**
     * Value for the prior snapshot. Optional — it may not exist yet (e.g. right after (re)subscription/session start). Needed only for the cross-* operators (crosses_above/crosses_below/crossing) in condition_semantics, which compare a prev/cur pair on both sides; plain above/below only need `current`.
     */
    previous?: number;
    [k: string]: unknown;
  }[];
  [k: string]: unknown;
}
/**
 * Instrument of an object formed by AFB (deal `target.instrument`, a dataset.update record). IDENTITY is `instrument_key` alone (mandatory). The `exchange/board/ticker` triple is the VENUE ADDRESS, not an identity: BF cross-checks it against the instrument the broker returned for `broker_symbol` (`instrument_mismatch`) and it is part of `definition_hash`; `instrument_key` is NOT part of `definition_hash` and BF does not interpret it (BF code is unaware of the field and carries it through untouched).
 */
export interface DealInstrument1 {
  /**
   * Venue address: MIC as in the AFB catalog (e.g. `MISX`).
   */
  exchange: string;
  /**
   * Venue address: board; may be an empty string where the venue has none.
   */
  board: string;
  /**
   * Venue address: ticker. Case-sensitive, never normalized. Not an identifier.
   */
  ticker: string;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  /**
   * Opaque broker locator of the instrument, e.g. `TICKER@MIC`. AFB takes it from its catalog (the instrument's address at the account's broker); BF resolves the instrument ONLY by it (no BF-side catalog). Not part of the instrument identity (that is `instrument_key`), see amend_rules. Absent => BF rejects with instrument_unresolvable unless the deal binding already carries a symbol.
   */
  broker_symbol?: string;
  market?: 'stock' | 'futures' | 'currency';
  price_step?: DecimalString;
  step_price?: DecimalString;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealAcceptedPayload".
 */
export interface DealAcceptedPayload {
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  binding?: {
    account_id?: string;
    symbol?: string;
    [k: string]: unknown;
  };
  broker_instrument?: {
    /**
     * Which order/trigger prices the instrument allows (Finam AssetParams.price_type): POSITIVE = strictly > 0; NON_NEGATIVE = >= 0; ANY = negative prices allowed (e.g. some futures); UNKNOWN = the broker did not say. Optional — absent means UNKNOWN.
     */
    price_type?: 'UNKNOWN' | 'POSITIVE' | 'NON_NEGATIVE' | 'ANY';
    asset_type?: string;
    bond_details?: string | number | boolean | {} | unknown[] | null;
    decimals?: number;
    expiration_date?: string | number | boolean | {} | unknown[] | null;
    future_details?: string | number | boolean | {} | unknown[] | null;
    long_initial_margin?: string;
    long_risk_rate?: string;
    longable?: boolean;
    lot_size?: number;
    market?: string;
    mic?: string;
    min_step_raw?: number;
    name?: string;
    price_step?: string;
    quote_currency?: string;
    short_initial_margin?: string;
    short_risk_rate?: string;
    shortable?: boolean;
    tradable?: boolean;
    updated_at?: string;
    [k: string]: unknown;
  };
  broker_sizing?: {
    account_id?: string;
    deal_notional?: string;
    lots?: number;
    required_cash?: string;
    required_cash_basis?: string;
    sizing_mode?: string;
    /**
     * True when lots/required_cash were computed from estimate-only prices (live last instead of an indicator entry condition's price, and/or an indicator stop condition's current value instead of a fixed stop price) rather than the deal's actual condition prices. The final sizing is recomputed when the entry condition fires.
     */
    estimated?: boolean;
    [k: string]: unknown;
  };
  command_type: string;
  deal_id: string;
  revision: number;
  target_instrument_patch?: {
    [k: string]: unknown;
  };
  validation?: {
    account_id?: string;
    side: string;
    sizing_mode?: string;
    sizing_value?: string;
    symbol?: string;
    quantity_lots?: number;
    entry_price?: string;
    required_cash?: string;
    [k: string]: unknown;
  };
  [k: string]: unknown;
}
/**
 * Re-define an existing deal in place. `deal` is the full new definition (its `revision` must be `base_revision` + 1, same `deal_id`). BF gates the change against the allowed-edit matrix (amend_rules) using the deal's live execution phase, then lets reconcile bring broker orders to the new desired state. Unlike deal.publish, the deal's status and observed execution state (orders/positions/phase) are preserved.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealAmendPayload".
 */
export interface DealAmendPayload {
  deal_id: string;
  base_revision: number;
  deal: DealV2;
  /**
   * SHA-256 (hex) of the canonical JSON of the deal DEFINITION as AFB defined it — computed ONLY by AFB, over an AFB-owned allowlist (see docs/PROTOCOL.md, 'definition_hash'). BF stores the received value verbatim and never recomputes it (BF enriches the deal body — broker_instrument, broker_sizing, binding — so a BF-side hash would differ without any lost message); it echoes it in session.resync_request so AFB can see 'same revision, different content'. Optional: an older AFB omits it.
   */
  definition_hash?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealArchivedPayload".
 */
export interface DealArchivedPayload {
  archived_at?: string;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`; equal to `archived_at` for this event).
   */
  at?: string;
  deal_id: string;
  reason: string;
  revision: number;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealOperationPayload".
 */
export interface DealOperationPayload {
  operations?: {
    deal_id: string;
    revision: number;
    op?: string;
    [k: string]: unknown;
  }[];
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealPositionsSyncedPayload".
 */
export interface DealPositionsSyncedPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  changed?: {
    average_price?: string;
    quantity?: number;
    symbol?: string;
    [k: string]: unknown;
  }[];
  deal_id: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealPublishPayload".
 */
export interface DealPublishPayload {
  deal: DealV2;
  /**
   * SHA-256 (hex) of the canonical JSON of the deal DEFINITION as AFB defined it — computed ONLY by AFB, over an AFB-owned allowlist (see docs/PROTOCOL.md, 'definition_hash'). BF stores the received value verbatim and never recomputes it (BF enriches the deal body — broker_instrument, broker_sizing, binding — so a BF-side hash would differ without any lost message); it echoes it in session.resync_request so AFB can see 'same revision, different content'. Optional: an older AFB omits it.
   */
  definition_hash?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealRejectedPayload".
 */
export interface DealRejectedPayload {
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  /**
   * Machine-readable rejection code. Instrument-resolution codes: `instrument_unresolvable` (no broker symbol in the binding or target.instrument.broker_symbol, or the broker does not know it), `instrument_mismatch` (the broker asset behind broker_symbol disagrees with the deal's exchange/board/ticker), `instrument_delisted` (the instrument was delisted/archived at the broker), `unsupported` (the BF/connector cannot execute this deal, e.g. an unsupported mode/market).
   */
  code: string;
  /**
   * Command type of the AFB command that was rejected. Absent for rejections not caused by an AFB command (e.g. execution: the broker rejected the entry order).
   */
  command_type?: string;
  deal_id?: string | number | boolean | {} | unknown[] | null;
  message?: string;
  broker_error?: PayloadsDealRejected_BrokerError;
  [k: string]: unknown;
}
/**
 * Report attached to deal.status_changed(closed) with the trade-based fill log for the just-closed deal. It may be sent again for the same deal as a PATCH (same fills, enriched with data the broker books later, e.g. `fills[].exchange_fee`; every send gets a new `deal_seq` and idempotency key) — a consumer merges by `trade_id` and must not treat the repeat as a second close. `trade_id` is not required — tolerant of older BF versions that predate it. The `summary` block (entry/exit_avg_price, realized_pnl, total_commission) was removed in v2.0.10: it had no consumers (AFB computes realized PnL itself from fills/order events), was never in `required`, and `additionalProperties: true` keeps old and new payloads mutually valid — a PATCH, not a breaking change. `fills[].commission` was removed in the same step for the same reason; it is replaced by the optional per-trade `fills[].exchange_fee` (a real consumer exists now: realized P&L after exchange fee) — BROKER commission is intentionally not carried per deal.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealReportPayload".
 */
export interface DealReportPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  close_reason?: string;
  deal_id: string;
  revision: number;
  status: string;
  /**
   * Trade-based fill log: one element per broker trade, not per order — an order filled in several trades (e.g. Finam SubscribeTrades) yields one element per trade, all sharing the same order_id. `order_id` remains the reference to the parent order (for role/leg); `summary` and the aggregate commission fields are not part of this payload (removed in v2.0.10, see below); the per-trade exchange fee is the optional `exchange_fee`.
   */
  fills?: {
    /**
     * Broker trade identifier. For brokers without a native trade concept, a synthetic id derived from order_id (e.g. `synth-{order_id}`).
     */
    trade_id?: string;
    order_id: string;
    price?: string | number | boolean | {} | unknown[] | null;
    quantity?: number;
    /**
     * Exchange fee (Finam `AccountTrade.commission`, the BUYSELLFEE part) charged for this very trade. The broker books it after clearing, so it is absent in the closing report and arrives later in a repeated deal.report (same fills, new `deal_seq`) — consumers merge it by `trade_id`. The BROKER commission is deliberately NOT part of this payload: it depends on the tariff (per contract, % of daily turnover, side-dependent) and cannot be attributed to a single deal; it travels per account in broker.accounts `broker_fees`.
     */
    exchange_fee?: {
      /**
       * Decimal string, positive = charged.
       */
      value: string;
      currency: string;
    };
    role: string;
    side: string;
    /**
     * ISO-8601 fill time (order's last status-transition time on BF); may be null for legacy BF versions predating this field.
     */
    timestamp?: string | number | boolean | {} | unknown[] | null;
    [k: string]: unknown;
  }[];
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealSnapshotPayload".
 */
export interface DealSnapshotPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  deal_id: string;
  execution_phase?: string;
  observed?: {};
  positions?: {
    symbol?: string;
    quantity?: number;
    average_price?: string;
    updated_at?: string;
    [k: string]: unknown;
  }[];
  /**
   * Resolved order quantity (lots), fixed once by BF at entry-trigger time (`resolved_quantity`). Present only once known — never present before the entry order is placed, never cleared afterward.
   */
  quantity?: number;
  status?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "DealStatusChangedPayload".
 */
export interface DealStatusChangedPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  deal_id: string;
  execution_phase?: string;
  last_price?: string;
  /**
   * Resolved order quantity (lots), fixed once by BF at entry-trigger time (`resolved_quantity`). Present only once known — never present before the entry order is placed, never cleared afterward.
   */
  quantity?: number;
  revision: number;
  status: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderCreatedPayload".
 */
export interface OrderCreatedPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  deal_id: string;
  /**
   * BF's own client_order_id (cid) — the same identifier every order.* /position.* event for this order carries, and the one to match against StoredOrder.order_id. NOT the broker's exchange order id (see broker_order_id below) — Волна 1/2 (deal-457d-4583-a1f7 follow-up): older BF builds put the broker id here, which never matched a fill's order_id and made this event unusable for AFB to learn a fresh order's resolved quantity.
   */
  order_id: string;
  /**
   * The broker's own exchange order id, when known at emission time — opaque to AFB, useful only for cross-referencing with broker-side records/support. Optional: absent for a dry-run/synthetic order, or when the broker never returned one.
   */
  broker_order_id?: string;
  price?: string | number | boolean | {} | unknown[] | null;
  quantity?: number;
  role: string;
  side: string;
  status: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "OrderFilledPayload".
 */
export interface OrderFilledPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  deal_id: string;
  filled_quantity?: number;
  leg_index?: number;
  order_id: string;
  price?: string | number | boolean | {} | unknown[] | null;
  quantity?: number;
  role: string;
  side: string;
  status: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "PositionOpenedPayload".
 */
export interface PositionOpenedPayload {
  /**
   * Per-deal monotonic event number assigned by BF (persisted with the deal; survives restart). Present on events BF writes to the deal's event journal; a gap seen by AFB means a lost event, healed on the next session.resync (BF replays the journal tail above the `applied_deal_seq` AFB reports). On deal.snapshot it is the last number issued at snapshot time and is not itself consumed. Optional: an older BF omits it, an older AFB ignores it.
   */
  deal_seq?: number;
  /**
   * ISO-8601 BF event-occurrence time (same value as the BF journal entry `at`).
   */
  at?: string;
  average_price?: string;
  deal_id: string;
  quantity?: number;
  realized_pnl?: string | number | boolean | {} | unknown[] | null;
  symbol?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionEnrollRequestPayload".
 */
export interface SessionEnrollRequestPayload {
  bf_id: string;
  client_nonce: string;
  bf_public_key: string;
  mac: string;
  protocol: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionEnrollResponsePayload".
 */
export interface SessionEnrollResponsePayload {
  bf_id: string;
  server_nonce: string;
  afb_public_key: string;
  mac: string;
  protocol: string;
  bf_name?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionHeartbeatPayload".
 */
export interface SessionHeartbeatPayload {
  bf_id: string;
  broker_connected?: boolean;
  uptime_sec?: number;
  health?: {
    overall?: 'ok' | 'warning' | 'critical';
    points?: {};
    [k: string]: unknown;
  };
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionHelloPayload".
 */
export interface SessionHelloPayload {
  bf_id: string;
  /**
   * AFB не читает.
   */
  dry_run?: boolean;
  /**
   * AFB не читает.
   */
  margin_trading?: boolean;
  /**
   * BF-proposed heartbeat period (seconds); AFB may clamp in hello_ack.
   */
  heartbeat_interval_sec?: number;
  nonce: string;
  protocol: string;
  version?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionHelloAckPayload".
 */
export interface SessionHelloAckPayload {
  server_nonce?: string;
  /**
   * Negotiated heartbeat interval (seconds): BF proposal from session.hello, clamped by AFB to connector_defaults.heartbeat_interval_min/max. BF must use this value for session.heartbeat period.
   */
  heartbeat_interval_sec?: number;
  protocol: string;
  accepted_protocol?: string;
  /**
   * AFB не присылает; BF работает на своём значении из конфига.
   */
  dry_run?: boolean;
  /**
   * @deprecated
   * Deprecated: use dry_run (effective session value) instead.
   */
  dry_run_afb?: boolean;
  /**
   * @deprecated
   * Deprecated: use dry_run (effective session value) instead.
   */
  dry_run_bf?: boolean;
  /**
   * AFB не присылает; BF работает на своём значении из конфига.
   */
  margin_trading?: boolean;
  /**
   * @deprecated
   * Deprecated: use margin_trading (effective session value) instead.
   */
  margin_trading_afb?: boolean;
  /**
   * @deprecated
   * Deprecated: use margin_trading (effective session value) instead.
   */
  margin_trading_bf?: boolean;
  /**
   * AFB-side capability flags for this session — read by BF's afb_client (see afb_client/ws_client.py, alongside dry_run/margin_trading above). No flags are currently defined: multi-account (broker.get_accounts/broker.accounts) is the only account path and is always supported by both sides (formerly features.multi_account).
   */
  features?: {
    [k: string]: unknown;
  };
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionReenrollRequestPayload".
 */
export interface SessionReenrollRequestPayload {
  bf_id: string;
  reason?: string;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionResyncRequestPayload".
 */
export interface SessionResyncRequestPayload {
  /**
   * Canonical per-deal inventory: {deal_id: {revision, status, execution_phase, archived}}
   */
  deals?: {
    [k: string]: {
      revision: number;
      status: string;
      execution_phase?: string;
      /**
       * The definition_hash BF last accepted for this deal (verbatim from deal.publish/deal.amend/deal.resync; absent if AFB never sent one).
       */
      definition_hash?: string;
      /**
       * Last deal_seq BF issued for this deal (0/absent: none).
       */
      deal_seq?: number;
      archived: boolean;
    };
  };
  /**
   * Legacy field — use 'deals' instead.
   */
  active_deal_ids?: string[];
  /**
   * Legacy field — archived deals are now in 'deals' with archived=true.
   */
  deal_archived?: {
    [k: string]: string;
  };
  /**
   * Legacy field — use 'deals' instead.
   */
  deal_revisions?: {
    [k: string]: number;
  };
  [k: string]: unknown;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "SessionResyncResponsePayload".
 */
export interface SessionResyncResponsePayload {
  /**
   * Canonical per-deal inventory: {deal_id: {revision, status, execution_phase, archived: false}}
   */
  deals?: {
    [k: string]: {
      revision: number;
      status: string;
      execution_phase?: string;
      /**
       * AFB's current definition_hash of this deal (absent: not computed).
       */
      definition_hash?: string;
      /**
       * Highest deal_seq AFB applied for this deal (0/absent: none). BF replays its journal entries above it.
       */
      applied_deal_seq?: number;
      archived: boolean;
    };
  };
  /**
   * Legacy field — use 'deals' instead.
   */
  deal_revisions?: {
    [k: string]: number;
  };
  /**
   * Legacy field — use 'deals' instead.
   */
  deal_statuses?: {
    [k: string]: string;
  };
  [k: string]: unknown;
}
/**
 * AFB-side multi-entry / multi-exit trade plan template, persisted per-user and compiled by AFB into an afb.deal.v2. This is NOT an AsyncAPI wire message — it never crosses the AFB<->BF channel. `direction` (long/short) is the single source of truth for position bias, at plan level — entry legs do not carry a per-leg side (a list of entries with independent buy/sell sides has no defined execution semantics for one deal). Conditions are deal.v2-compatible nodes — price legs carry an explicit `op` (touch/above/below/breakout/breakdown/crossing), `op` omitted on a price leg means touch (accepted for back-compat with old plans); indicator legs may omit `op`, derived from direction/scope at compile time — with two extensions beyond condition.v1.json's plain vocabulary: (1) the `right` side of a condition may be a `primitiveRef` (`{"primitive_id": "..."}`), a reference to a chart line primitive that AFB resolves to a decimal `const` at compile time; (2) an entry leg's `left` may be `condition.v1.json#/$defs/immediateExpr` (`{"source": "immediate"}`) for a market entry — `right`/`op` are structural placeholders in that case, same convention as the compiled deal (see deal.v2.json's conditionNode, immediate branch of condition.v1.json#/$defs/conditionNode): dispatch on `left.source == "immediate"` alone, never read `right`/`op`. Meaningful only on entries — AFB/BF reject it on stop_loss/take_profit. The full left/right pairing matrix (price/quote const-only, indicator/dataset const-or-same-kind) is enforced after compilation by deal.v2.json and by BF, not here — this schema deliberately stays loose to accommodate primitiveRef and immediateExpr. Each leg additionally carries an optional `logic` (`split`/`and`/`or`, see deal.v2.json#/$defs/legJoin for the full grammar) joining it to the preceding leg; AFB carries the field through compilation unchanged onto the corresponding deal.v2 leg.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradePlanV2".
 */
export interface TradePlanV2 {
  id: TradeplanId;
  /**
   * Full composite key identifying one catalog listing or derivative: `<MIC>[:<board|market>]:<ticker>` (e.g. `MISX:TQBR:SBER`, `MISX:RFUD:IMOEXF`), or the venueless 2-segment derivative form `<MIC>:<code>` (e.g. `MISX:IMOEXF`) where the wire explicitly identifies a derivative rather than a listing. Case-sensitive, never normalized (`.lower()`/`.upper()`) on either side of the AFB backend<->frontend channel.
   */
  instrument_key: string;
  status?: 'draft' | 'published' | 'completed' | 'archived';
  /**
   * AFB frontend hint only — which of the two editor modes owns this plan. Never crosses the AFB<->BF channel and is dropped at compile time (not copied into the deal). Absence means "advanced": a plan written by a frontend older than this field, or by any non-UI producer, opens in the advanced editor. `simple` additionally asserts the plan is expressible in the simple editor (single leg per role, price/market conditions with above/below, no timeframe/percent/logic) — a `simple` plan that violates this is opened in the advanced editor anyway (see AFB frontend/src/utils/planEditorMode.ts).
   */
  editor?: 'simple' | 'advanced';
  direction: 'long' | 'short';
  schema: 'afb.tradeplan.v2';
  activated_at?: string;
  closed_at?: string;
  archived_at?: string;
  /**
   * Only for outgoing messages: the plan's `instrument_key` is not found in the instrument catalog (an archived instrument is found, so not missing). Not persisted — overlaid in plans_for_ws_response on read. Not a lifecycle state.
   */
  instrument_missing?: boolean;
  /**
   * @minItems 1
   */
  entries: [TradeplanV2_TpLeg, ...TradeplanV2_TpLeg[]];
  stop_loss?: TradeplanV2_TpExitList;
  take_profit?: TradeplanV2_TpExitList;
  sizing: DealSizing;
  description?: TradeplanV2_PlanDescription;
  /**
   * Graphical annotation of the plan (workspace layout + drawn shapes), one per plan. `null`/absent = none. Written only by `afbws.tradeplan.annotate.v2`, never by `set`.
   */
  annotation?: TradeplanV2_Annotation | null;
  /**
   * Server-owned storage field: AFB mail/deals read watermark (notifications with created_at <= delivery_at are treated as read on reconnect), advanced by the backend. Never part of the channel contract (afbws/tradeplan.channel.v2.json neither accepts nor returns it).
   */
  delivery_at?: string;
  archived_components?: TradeplanV2_ArchivedComponents;
  created_at?: string;
  updated_at?: string;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_TpLeg".
 */
export interface TradeplanV2_TpLeg {
  /**
   * Stable identity of a tradeplan leg across edits — the key overrides/carry-over (tradeplan/deal separation Фаза B2) use to match a plan leg to its compiled deal leg, never array position. Assigned once when a leg is created and never reused/reassigned. Shared by tradeplan.v2.json (stored/channel legs) and afbws/deal.public.v1.json (the plan-leg identity projected onto deal legs). Legacy synthetic ids (`legacy:{role}:{index}`) are NOT part of the contract: a plan leg without `leg_id` exists only in an input message (the server assigns one on save) or in an old stored file (the server back-fills it on the next write).
   */
  leg_id?: string;
  percent?: DecimalString;
  logic?: DealV2_LegJoin;
  condition: TradeplanV2_TpConditionNode;
}
/**
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_TpConditionNode".
 */
export interface TradeplanV2_TpConditionNode {
  id?: string;
  op?: TradeplanV2_ConditionOp;
  /**
   * Required (enforced after compilation, not here) when op is a price candle operator (breakout/breakdown/crossing).
   */
  timeframe?: '5min' | '10min' | '15min' | '30min' | '1h' | '2h' | '4h' | '1d';
  duration?: ConditionV1_Duration;
  left: TradeplanV2_ConditionLeft;
  right: TradeplanV2_ConditionRight;
}
/**
 * Server-owned storage field, written once when the plan is archived: a self-contained snapshot of the chart components the plan used (the plan's own line primitives — physically removed from the live gp store on archive — and the indicators its conditions reference), so an archived plan keeps its historical drawing without depending on gp. Items are copies of AFB's internal gp/indicator storage records, deliberately not formalized here (they are never sent to clients; the channel drops this field). Re-archiving an archived plan carries the snapshot forward unchanged.
 *
 * This interface was referenced by `_GeneratedRoot`'s JSON-Schema
 * via the `definition` "TradeplanV2_ArchivedComponents".
 */
export interface TradeplanV2_ArchivedComponents {
  primitives: {}[];
  indicators: {}[];
}

# DO NOT EDIT BY HAND — generated from spec/schemas/ (via
# spec/.generated/bundled-schema.json) by datamodel-codegen, invoked from
# tools/generate.py. Run `afb-bf-protocol-generate` to regenerate.
# source-hash: abefa4b13a8a1f04bb39024c55872dfdaeb96f26c6da72ef01145102c4e6b64d

from __future__ import annotations

from typing import Any, Literal, NotRequired, TypeAlias, TypedDict


class Access(TypedDict):
    """
    Three independent axes. (1) `tier` — WHO the user is (a tier name, open set defined by data; staff functions are gated on the staff tiers `admin`/`manager` only, independently of `mode`, staff is always `full`). (2) `capabilities` — ДЕЙСТВУЮЩИЕ СЕЙЧАС capabilities: готовый результат политики доступа бэкенда (tier, личные, триал/льгота/окно); фронт определяет функционал ТОЛЬКО по `capabilities` и `limits`. Real trading (`trade`) is never held because of a window, a trial or an ended subscription. (3) `mode` — DEPRECATED (этап 2е): совместимость с фронтами до 2е (`full`, если `dataset` ∈ capabilities, иначе `basic`); новый фронт не читает, удаление — после окна релизов. `trial`/`grace` — пробный и льготный периоды (бэдж в строке состояния, модалка триала, тост); `window` (необязательное) — открытое окно доступа (тосты открытия/закрытия, бэдж). When the block changes the server pushes afbws.auth.v1 (no `request_id`) with the whole new block.
    """

    tier: AccessTier
    capabilities: list[Capability]
    limits: AccessLimits
    mode: AccessMode
    trial: AccessTrial
    grace: AccessGrace
    window: NotRequired[AccessWindow | None]


AccessDate: TypeAlias = str


class AccessGraceActive(TypedDict):
    """
    Льготный период после окончания подписки.
    """

    ends_on: AccessDate
    days_left: int


AccessGrace: TypeAlias = AccessGraceActive | None


class AccessLimits(TypedDict):
    """
    Effective per-user limits (enforced only when ADDING objects; existing objects above a limit are never deleted or truncated). Keys mirror AFB backend/users/roles_loader.py LIMIT_KEYS.
    """

    max_favorites_tickers: int
    max_primitives_per_user: int
    max_sets: int
    max_favorite_colors: int
    max_connectors: int
    max_virtual_accounts: int


AccessMode: TypeAlias = Literal["full", "basic"]


AccessTier: TypeAlias = str


class AccessTrialActive(TypedDict):
    """
    Пробный период идёт.
    """

    state: Literal["active"]
    ends_on: AccessDate
    days_left: int


class AccessTrialAvailable(TypedDict):
    """
    Пробный период доступен: пользователь может включить его сам (afbws.access.trial.start.v1).
    """

    state: Literal["available"]
    days: int


AccessTrial: TypeAlias = AccessTrialAvailable | AccessTrialActive | None


AccessV1Capability: TypeAlias = Literal[
    "trade", "virtual", "screener", "dataset", "bonds"
]


class AccessV1CapabilityLabel(TypedDict):
    """
    A capability and its label; the set and the labels are defined by the backend code (the frontend does not hardcode them).
    """

    capability: AccessV1Capability
    title: str


class AccessV1Denied(TypedDict):
    """
    Answer to a request of any schema-first channel that the connection's current access (capabilities) does not allow. `channel` is the channel of the REFUSED request and `request_id` echoes it, so the per-channel request/response client rejects the pending request. `reason`: `capability` — the required capability is missing from the connection's effective capabilities, `feature` is the capability name (`dataset`, `screener`, `virtual`, ...); `showcase` — the instrument is not in the showcase; `basic` (feature not available in basic mode) and `held` (activation while the owner's objects are held) — legacy, kept for compatibility, no longer sent by the backend since stage 2е. `message` — ready-to-show text (includes when `full` becomes available, if known).
    """

    channel: str
    schema: Literal["afbws.access.denied.v1"]
    request_id: AfbwsCommonV1RequestId
    reason: Literal["basic", "showcase", "held", "capability"]
    feature: str
    message: str


class AccessV1Error(TypedDict):
    """
    `code` is a closed subset of common errorCode: `forbidden` (the operation is not allowed for the connection's tier: not staff / not admin), `validation_error`, `conflict` (`users.delete`: есть сделки не в терминальном статусе; `users.transfer`: конфликт имён у получателя), `not_found` (unknown user / tier), `invalid_channel`, `invalid_schema`, `internal_error`.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.error.v1"]
    request_id: AfbwsCommonV1RequestId
    code: Literal[
        "forbidden",
        "validation_error",
        "conflict",
        "not_found",
        "invalid_channel",
        "invalid_schema",
        "internal_error",
    ]
    message: str


class AccessV1GroupsGet(TypedDict):
    """
    Запрос: только `request_id`. Ответ: `groups[]`, `provider_groups[]`, `provider_groups_error`.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.groups.get.v1"]
    request_id: AfbwsCommonV1RequestId
    groups: NotRequired[list[AccessV1TierGroup]]
    provider_groups: NotRequired[list[AccessV1ProviderGroup]]
    provider_groups_error: NotRequired[str | None]


class AccessV1GroupsSet(TypedDict):
    """
    Запрос: `groups[]` — замена целиком всех строк `tier_members` kind=group (неизвестный tier / tier персонала / повтор группы → `validation_error`). Ответ: как afbws.access.groups.get.v1.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.groups.set.v1"]
    request_id: AfbwsCommonV1RequestId
    groups: list[AccessV1TierGroup]
    provider_groups: NotRequired[list[AccessV1ProviderGroup]]
    provider_groups_error: NotRequired[str | None]


AccessV1OnceWindow = TypedDict(
    "AccessV1OnceWindow",
    {
        "from": str,
        "to": str,
    },
)


class AccessV1Policy(TypedDict):
    """
    Политика tier (`tiers.policy` базы доступа). Набор ключей зависит от tier (этап 2ж): tier по умолчанию (гость, минимальный rank) — `trial_days`, `trial_tier`, `grace_days` (пробный и льготный периоды); прочие не-персонал — `workday`, `weekend`, `once` (окна доступа этого tier: на время окна все пользователи, кроме персонала, получают capabilities tier в объединение со своими, лимиты — tier с наибольшим rank); персонал — политики нет. Чужой для tier ключ в afbws.access.policy.set.v1 — `validation_error`, кроме `as_tier`/`workday`/`weekend` в политике гостя от фронтов до 2ж — они игнорируются. Льготный период — на tier последней подписки пользователя. `showcase` — витрина (этап 3). Tier без политики (null) — только свои capabilities и лимиты. Capability `trade` никогда не холдится.
    """

    as_tier: NotRequired[AccessTier]
    trial_days: NotRequired[int]
    trial_tier: NotRequired[AccessTier]
    grace_days: NotRequired[int]
    workday: NotRequired[AccessV1Window | None]
    weekend: NotRequired[AccessV1Window | None]
    once: NotRequired[AccessV1OnceWindow | None]
    showcase: NotRequired[AccessV1Showcase]


class AccessV1PolicyGet(TypedDict):
    """
    Request: only `request_id`. Response: `tiers[]` — every non-staff tier with its policy.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.policy.get.v1"]
    request_id: AfbwsCommonV1RequestId
    tiers: NotRequired[list[AccessV1PolicyRow]]


class AccessV1PolicyRow(TypedDict):
    """
    Mode policy of one tier (afbws.access.policy.*). Staff tiers (`admin`, `manager`) have no policy and are not listed.
    """

    tier: AccessTier
    title: str
    rank: int
    policy: AccessV1Policy | None


class AccessV1PolicySet(TypedDict):
    """
    Request (request-only fields): `tier` (not `admin`/`manager`), `policy` (null — no policy: always `full` with own limits). Response: as afbws.access.policy.get.v1. Unknown tier -> `not_found`; staff tier -> `validation_error`.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.policy.set.v1"]
    request_id: AfbwsCommonV1RequestId
    tier: NotRequired[AccessTier]
    policy: NotRequired[AccessV1Policy | None]
    tiers: NotRequired[list[AccessV1PolicyRow]]


AccessV1Provider: TypeAlias = str


class AccessV1ProviderGroup(TypedDict):
    """
    Группа провайдера авторизации (выбор группы в составе tier).
    """

    provider: AccessV1Provider
    group_id: str
    title: str


class AccessV1ProviderLabel(TypedDict):
    """
    Провайдер авторизации и его подпись (выбор провайдера при создании пользователя); набор и подписи задаёт код бэкенда (адаптеры провайдеров).
    """

    provider: AccessV1Provider
    title: str


class AccessV1Showcase(TypedDict):
    """
    Instrument showcase (stage 3): instruments of the global catalog collection `collection` work as in `full`.
    """

    enabled: bool
    collection: str | None


class AccessV1StatsDay(TypedDict):
    """
    One day of statistics; staff (admin/manager) excluded.
    """

    day: str
    new_users: int
    trials_started: int
    converted: int
    active: int
    usage: dict[AccessV1Capability, AccessV1StatsUsage]


class AccessV1StatsUsage(TypedDict):
    """
    Usage of one capability's services during one day.
    """

    actions: int
    users: int


class AccessV1StatsWeek(TypedDict):
    """
    One calendar week of conversion statistics. Deprecated (stage 2zh): the frontend reads `days[]`; the backend keeps filling `weeks[]` for frontends of stage 2e until the release window ends.
    """

    week: str
    new_users: int
    trials_started: int
    converted: int
    active: int


class AccessV1TierGroup(TypedDict):
    """
    Группа провайдера в составе tier (строка `tier_members` kind=group): все члены группы получают этот tier (личный tier пользователя главнее). У группы один tier; только tier не-персонала.
    """

    provider: AccessV1Provider
    group_id: str
    tier: AccessTier


class AccessV1TierLabel(TypedDict):
    """
    A tier and its label (for choosing a tier in the staff UI).
    """

    tier: AccessTier
    title: str


class AccessV1TierRow(TypedDict):
    """
    One tier (one row of the `tiers` table without `policy`; the policy is edited by afbws.access.policy.*).
    """

    tier: AccessTier
    title: str
    rank: int
    subscription: bool
    capabilities: list[AccessV1Capability]
    limits: AccessLimits


class AccessV1TiersGet(TypedDict):
    """
    Request: only `request_id`. Response: `tiers[]` — every tier incl. `admin`/`manager` (policies — afbws.access.policy.get.v1).
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.tiers.get.v1"]
    request_id: AfbwsCommonV1RequestId
    tiers: NotRequired[list[AccessV1TierRow]]


class AccessV1TiersSet(TypedDict):
    """
    Request: `tiers[]` — replace-all of the `tiers` table without policies: the policy of a kept tier is preserved, a new tier gets no policy (null). Invariants (checked by the server, `validation_error` with the reason in `message`): `tier` names unique; `admin` and `manager` present with their fixed `rank`/`subscription` (only `title`, `capabilities` and `limits` change); other ranks 1..99, unique; capabilities — из набора кода; a tier cannot be removed while referenced by `tier_members`/`policy.trial_tier` (the message lists the references). Response: the saved tiers, as afbws.access.tiers.get.v1.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.tiers.set.v1"]
    request_id: AfbwsCommonV1RequestId
    tiers: list[AccessV1TierRow]


class AccessV1TrialStart(TypedDict):
    """
    Запрос: только `request_id`. Ответ: `trial` — новое состояние пробного периода (как access.trial); затем пуш afbws.auth.v1. Пробный период включается один раз: `trial_started_on` = сегодня, `trial_ends_on` = сегодня + `trial_days` − 1. Недоступен → error `validation_error` «Пробный период недоступен».
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.trial.start.v1"]
    request_id: AfbwsCommonV1RequestId
    trial: NotRequired[AccessTrial]


class AccessV1UserRow(TypedDict):
    """
    Пользователь реестра (входил хотя бы раз или создан admin через users.add): строка `users` + вычисленные tier/capabilities и статус подписки. Только то, что показывается персоналу; даты пробного периода, первого входа, опоздания и периоды подписки остаются в базе (их использует статистика). Показываемое имя = `name` ?? `display_name` ?? `user_id`.
    """

    user_id: str
    external_id: str | None
    provider: AccessV1Provider
    name: str | None
    display_name: str | None
    tier: AccessTier
    capabilities: list[AccessV1Capability]
    personal_capabilities: list[AccessV1Capability]
    last_seen_at: str | None
    grace_until: AccessDate | None
    subscription_status: (
        Literal["active", "grace", "trial", "ended", "trial_ended"] | None
    )
    status: Literal["active", "blocked"]
    status_at: str | None


class AccessV1UsersAdd(TypedDict):
    """
    Запрос: `items[]` — `{provider, external_id?, name?, tier, capabilities?, password?}`. Ответ: `items[]` — строки userRow созданных пользователей (`last_seen_at` = null до первого входа; при входе пользователь получает назначенный tier). Пакет — всё или ничего: сначала все элементы проверяются у провайдера (нет пользователя у провайдера / ошибка API / нет пароля у `local` → `validation_error` с причиной), затем одна транзакция; ошибка → error с перечнем элементов и причин в `message`; неизвестный провайдер / tier, пользователь уже есть в реестре, повтор в `items` → `validation_error`. `password` в ответе и логах не появляется.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.users.add.v1"]
    request_id: AfbwsCommonV1RequestId
    items: list[AccessV1UsersAddItem] | list[AccessV1UserRow]


class AccessV1UsersAddItem(TypedDict):
    """
    Элемент запроса users.add: пользователь провайдера `provider` с id `external_id` (`user_id` нового пользователя присваивает бэкенд, не клиент).
    """

    provider: AccessV1Provider
    external_id: NotRequired[str]
    name: NotRequired[str]
    tier: AccessTier
    capabilities: NotRequired[list[AccessV1Capability]]
    password: NotRequired[str]


class AccessV1UsersDelete(TypedDict):
    """
    Запрос: `items[]` — `{user_id}`. Ответ: `items[]` — `{user_id}` удалённых. Удаляются только пользователи в статусе `blocked` и не персонал, иначе `validation_error` с причиной. Удаляются запись реестра, личное членство в tier, добавленные capabilities и ВСЕ данные пользователя каскадом (счета с журналом, планы, сделки, алармы, примитивы, наборы данных, личные настройки); периоды подписки удаляются вместе с пользователем (статистика конверсии его больше не учитывает); журнал действий (событие `delete`) остаётся; у `local` удаляется и учётная запись входа (вход невозможен). Если у пользователя есть сделки не в терминальном статусе (закрытие при блокировке ещё не исполнено в BF) → error `conflict`, количество сделок в `message`; операцию можно повторить позже. Пользователь внешнего провайдера после удаления может снова войти и появится заново по общим правилам. Нельзя удалить себя и последнего `admin` → `validation_error`. Пакет — всё или ничего; неизвестный `user_id` / повтор в `items` → `validation_error`.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.users.delete.v1"]
    request_id: AfbwsCommonV1RequestId
    items: list[AccessV1UsersDeleteItem]


class AccessV1UsersDeleteItem(TypedDict):
    """
    Элемент запроса и ответа users.delete.
    """

    user_id: str


class AccessV1UsersList(TypedDict):
    """
    Request: only `request_id`. Response: `items[]` — every user of the registry (logged in at least once or created by admin; no server-side filtering or paging), `tiers[]`, `capabilities[]` and `providers[]` — labels for the staff UI.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.users.list.v1"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[AccessV1UserRow]]
    tiers: NotRequired[list[AccessV1TierLabel]]
    capabilities: NotRequired[list[AccessV1CapabilityLabel]]
    providers: NotRequired[list[AccessV1ProviderLabel]]


class AccessV1UsersSet(TypedDict):
    """
    Запрос: `items[]` — `{user_id, name?, tier?, capabilities?, grace_until?, reset_password?}` (хотя бы одно поле кроме `user_id`; `reset_password: true` — сброс пароля `local`, staff). Поле `tier` хотя бы в одном элементе от не-admin → error `forbidden`; неизвестный tier / снятие последнего `admin` → `validation_error`. Ответ: `items[]` — обновлённые строки userRow. Пакет — всё или ничего: все элементы проверяются до записи, одна транзакция; ошибка → error с перечнем `user_id` и причин в `message`; повтор `user_id` в `items` → `validation_error`. Понижение персонала до не-персонала (`tier`), у которого есть публичные строки, → `validation_error` «сначала передайте публичные сущности» (см. `users.transfer`). `user_id` — только из реестра пользователей.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.users.set.v1"]
    request_id: AfbwsCommonV1RequestId
    items: list[AccessV1UsersSetItem] | list[AccessV1UserRow]


class AccessV1UsersSetItem1(TypedDict):
    """
    Элемент запроса users.set: хотя бы одно из `name`, `tier`, `capabilities`, `grace_until`, `reset_password`.
    """

    user_id: str
    name: NotRequired[str | None]
    tier: NotRequired[AccessTier]
    capabilities: NotRequired[list[AccessV1Capability]]
    grace_until: NotRequired[AccessDate | None]
    reset_password: Literal[True]


class AccessV1UsersSetItem2(TypedDict):
    """
    Элемент запроса users.set: хотя бы одно из `name`, `tier`, `capabilities`, `grace_until`, `reset_password`.
    """

    user_id: str
    name: str | None
    tier: NotRequired[AccessTier]
    capabilities: NotRequired[list[AccessV1Capability]]
    grace_until: NotRequired[AccessDate | None]
    reset_password: NotRequired[Literal[True]]


class AccessV1UsersSetItem3(TypedDict):
    """
    Элемент запроса users.set: хотя бы одно из `name`, `tier`, `capabilities`, `grace_until`, `reset_password`.
    """

    user_id: str
    name: NotRequired[str | None]
    tier: AccessTier
    capabilities: NotRequired[list[AccessV1Capability]]
    grace_until: NotRequired[AccessDate | None]
    reset_password: NotRequired[Literal[True]]


class AccessV1UsersSetItem4(TypedDict):
    """
    Элемент запроса users.set: хотя бы одно из `name`, `tier`, `capabilities`, `grace_until`, `reset_password`.
    """

    user_id: str
    name: NotRequired[str | None]
    tier: NotRequired[AccessTier]
    capabilities: list[AccessV1Capability]
    grace_until: NotRequired[AccessDate | None]
    reset_password: NotRequired[Literal[True]]


class AccessV1UsersSetItem5(TypedDict):
    """
    Элемент запроса users.set: хотя бы одно из `name`, `tier`, `capabilities`, `grace_until`, `reset_password`.
    """

    user_id: str
    name: NotRequired[str | None]
    tier: NotRequired[AccessTier]
    capabilities: NotRequired[list[AccessV1Capability]]
    grace_until: AccessDate | None
    reset_password: NotRequired[Literal[True]]


AccessV1UsersSetItem: TypeAlias = (
    AccessV1UsersSetItem1
    | AccessV1UsersSetItem2
    | AccessV1UsersSetItem3
    | AccessV1UsersSetItem4
    | AccessV1UsersSetItem5
)


AccessV1Window = TypedDict(
    "AccessV1Window",
    {
        "from": str,
        "to": str,
    },
)


class AccessWindow(TypedDict):
    """
    Открытое окно доступа пользователя (этап 2ж): окно `workday`/`weekend`/`once` в политике tier, capabilities которого сейчас объединены с текущими пользователя. При нескольких открытых окнах — окно tier с наибольшим rank.
    """

    title: str
    ends_at: str


class Account(TypedDict):
    external_id: str


class Account1(TypedDict):
    """
    A free bond account.
    """

    account_id: AccountV2AccountId
    name: str
    cash: list[PayloadsBrokerAccountsCashBalance]
    positions_count: int


AccountV2AccountId: TypeAlias = str


AccountV2BfId: TypeAlias = str


class AccountV2Broker(TypedDict):
    """
    Request (`request_id`, no `diff`): `account_id` of the caller's own account. Response (same `request_id`): `account_id`, `snapshot` (the last stored broker snapshot, with the active broker orders in `orders[]`; null — there was none), `diff` (cash and ONLY the positions that differ), `unmatched[]` (broker facts AFB could not match, same shape as payloads/broker.facts.json#/$defs/fact) and `gaps[]` (periods without broker facts). Push (the same message WITHOUT `request_id`): the same fields, sent on a new snapshot or new facts. Errors: `afbws.account.error.v2`. Bringing the account to the broker state is `afbws.account.reconcile.v2` with `source: broker`.
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.broker.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    account_id: AccountV2AccountId
    snapshot: NotRequired[AccountV2BrokerSnapshot | None]
    diff: NotRequired[Diff]
    unmatched: NotRequired[list[PayloadsBrokerFactsFact]]
    gaps: NotRequired[list[Gap]]


class AccountV2BrokerSnapshot(TypedDict):
    as_of: str
    cash: list[PayloadsBrokerAccountsCashBalance]
    positions: list[Position1]
    orders: NotRequired[list[Order]]


class AccountV2Error(TypedDict):
    channel: Literal["account"]
    schema: Literal["afbws.account.error.v2"]
    request_id: AfbwsCommonV1RequestId
    code: (
        AfbwsCommonV1ErrorCode
        | Literal["insufficient_cash"]
        | Literal["limit_exceeded"]
    )
    message: str
    details: NotRequired[dict[str, Any]]


class AccountV2List(TypedDict):
    """
    Request (`request_id`, no `items`): optional `bf_id` (only that connector's accounts; omitted = every account of every accessible connector), optional `account_id` (a single account; use together with `bf_id`), optional `force` (bypass the cached BfRuntimeState.accounts snapshot and re-fetch from BF). Response (same `request_id`, with `items`): only `request_id` + `items[]` (accountSnapshot, possibly empty; each carries `lifecycle`, closed and suspended accounts included). Push (no `request_id`, server-initiated): the full account list of ONE `bf_id` — `bf_id`, `items[]` (BF's broker.accounts is a full snapshot, never a delta; the virtual accounts are pushed the same way). Only the trading account of a connector is listed. For `bf_id: "bond"` (accounts of bond portfolios, `account_id` = `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced)): a request without `account_id` returns only the caller's own accounts, closed ones included (`lifecycle: closed`); with `account_id` the caller's own (any lifecycle) or a readable public one, only an active one (the account of a public portfolio belongs to the owner of the portfolio; any staff member may write to it, others only read it; the rights follow the portfolio, not the account). A `bond` snapshot carries `owner` instead of `readonly`: `{}` for the caller's own account, `{name, tier}` of the owner (null when unknown) for somebody else's public one; broker and virtual snapshots carry `readonly` and no `owner`. The snapshot is filled from the account log: `cash[]` per currency, `equity` in the base currency (cash + market value), `tradable: true`, `status: ok`, positions carry `instrument_key` and `accrued_int`. The push for `bond` is event-driven (after `cash`, a quantity edit, an income credit, a composition change), like the virtual account. A request carrying `items` or a response/push carrying request-only fields is invalid.
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.list.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    bf_id: NotRequired[AccountV2BfId]
    account_id: NotRequired[AccountV2AccountId]
    force: NotRequired[bool]
    items: NotRequired[list[AccountV2Snapshot]]


class AccountV2Snapshot(TypedDict):
    bf_id: AccountV2BfId
    account_id: AccountV2AccountId
    kind: Literal["virtual", "bond", "broker"]
    name: str | None
    external_id: str | None
    link: AfbwsAccountChannelV2AccountLink
    lifecycle: Literal["active", "suspended", "closed", "blocked"]
    tradable: bool
    readonly: NotRequired[bool]
    owner: NotRequired[Owner]
    status: Literal["ok", "stale", "error"]
    equity: str | None
    cash: list[PayloadsBrokerAccountsCashBalance]
    positions: list[AfbwsAccountChannelV2Position]
    as_of: NotRequired[str]
    cash_reserved: NotRequired[str]


class Actor(TypedDict):
    """
    Who made it; null for `system` and `migration`.
    """

    name: str | None


class AfbwsAccessChannelV1UsersBlock(TypedDict):
    """
    Запрос: `items[]` — `{user_id, blocked}`. Ответ: `items[]` — обновлённые строки userRow. Права: операция доступна персоналу (admin и manager); manager блокирует и разблокирует только не-персонал, admin — не-персонал и manager; admin не блокирует никто. Нарушение прав (manager → manager) → error `forbidden`; цель admin, повтор `user_id` в `items` или неизвестный `user_id` → `validation_error`. Пакет — всё или ничего: все элементы проверяются до записи, одна транзакция. `blocked: true`: `status = blocked`, счета пользователя (кроме `closed`) переходят в `blocked` (см. afbws.account.channel.v2), записывается событие `block`, сессии пользователя удаляются и его открытые WS закрываются кодом 4001 (`unauthorized`), затем для каждой живой сделки (`published | active | paused`) подаётся та же команда закрытия, что и «Закрыть» пользователя (виртуальная — по последней цене, реальная — команда в BF); ответ не ждёт исполнения в BF. Вход по HTTP (`/auth/login`, `/auth/link`) заблокированному отвечает 403, `afbws.auth.v1` не меняется. `blocked: false`: `status = active`, записывается событие `unblock`; счета остаются `blocked` — пользователь разблокирует их сам (`afbws.account.set.v2`). Повторная блокировка заблокированного и разблокировка активного — без ошибки и без события (идемпотентно).
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.users.block.v1"]
    request_id: AfbwsCommonV1RequestId
    items: list[AfbwsAccessChannelV1UsersBlockItem] | list[AccessV1UserRow]


class AfbwsAccessChannelV1UsersBlockItem(TypedDict):
    """
    Элемент запроса users.block: `blocked: true` — заблокировать, `false` — разблокировать.
    """

    user_id: str
    blocked: bool


class AfbwsAccessChannelV1UsersTransfer(TypedDict):
    """
    Запрос: `from_user_id`, `to_user_id`. Ответ: те же поля + `count` — число переданных строк. Только admin (иначе error `forbidden`). Получатель — персонал (admin или manager), `status = active`, не тот же пользователь; иначе `validation_error`; неизвестный `user_id` → `validation_error`. Передаются все публичные строки `from_user_id`: подборки (`user_set` global) и публичные портфели (вместе со своим облигационным счётом), общие индикаторы, наборы данных, пресеты и стили примитивов. Одна транзакция. Конфликт имён у получателя (там, где имя уникально в пределах владельца) → error `conflict` с перечнем имён в `message`, ничего не передано. Используется диалогом понижения персонала: сначала `users.transfer`, затем `users.set` с `tier`.
    """

    channel: Literal["access"]
    schema: Literal["afbws.access.users.transfer.v1"]
    request_id: AfbwsCommonV1RequestId
    from_user_id: str
    to_user_id: str
    count: NotRequired[int]


class AfbwsAccountChannelV2AccountLink1(TypedDict):
    """
    `{bf_id, external_id}` — the account is linked to the broker account `external_id` of the connector `bf_id`; null — not linked.
    """

    bf_id: str
    external_id: str


AfbwsAccountChannelV2AccountLink: TypeAlias = AfbwsAccountChannelV2AccountLink1 | None


class AfbwsAccountChannelV2AccountOp(TypedDict):
    """
    A light journal of facts: rows are independent (no ids, no links between rows). Decimal strings for money and prices. ALL account money is in the account base currency, so `amount` is always in the base currency; the instrument currency appears only in `price` / `accrued_int` and, when it differs from the base one, in `fx_currency` / `fx_rate`. No spread and no fees. `kind`: deposit | withdraw (user cash movement), buy | sell (emulated at LAST MOEX, by a quantity edit or an auto-sale), coupon | amortization | redemption (income credited by the schedule), reconcile (manual or broker-sync correction, written by `afbws.account.reconcile.v2`: a position row has the NEW quantity / average price and amount 0; a cash row has no instrument_key and `amount` = new balance minus the previous one), futures_result (virtual account only: the result of a futures position reduction, see `kind`). Futures `buy` / `sell` of a virtual account move no money (`amount` = 0); the realized result is a separate `futures_result` row. `deal_id` is present on `buy` / `sell` of a deal and on `futures_result` of the execution that closes (reduces) the position; it is absent on `deposit` / `withdraw` / `reconcile`.
    """

    ts: str
    kind: Literal[
        "deposit",
        "withdraw",
        "buy",
        "sell",
        "coupon",
        "amortization",
        "redemption",
        "reconcile",
        "futures_result",
        "tax",
        "commission",
    ]
    amount: str
    instrument_key: NotRequired[str]
    quantity: NotRequired[int]
    price: NotRequired[str]
    accrued_int: NotRequired[str]
    event_date: NotRequired[str]
    fx_currency: NotRequired[str]
    fx_rate: NotRequired[str]
    deal_id: NotRequired[str]
    source: NotRequired[
        Literal["manual", "deal", "redemption", "expiration", "migration", "order"]
    ]


class AfbwsAccountChannelV2Bind(TypedDict):
    """
    Links an AFB account of the user (a `virtual` or `bond` one; the user opens it first — `afbws.account.set.v2` or with a bond portfolio) to a broker account of a connector, or unlinks it. AFB does not create accounts for broker numbers: an account for a number is `set` + `bind` from the client. The link is stored only on the account (the connector record has no link). Request: `account_id` and `link` — an object `{bf_id, external_id}` links the account (the number must be in the `accounts` list of the connector, `afbws.link.connector.v3`), `null` unlinks it. Response (same `request_id`): `item` — the account snapshot after the change (its `link`). After unlinking the account is an ordinary one again (no link), its log is not changed. Refusals are `afbws.account.error.v2`: somebody else's account or connector — `forbidden`; no such connector, or the number is not in its list — `not_found`; the account is already linked (linking) or not linked (unlinking), the number is already taken by another account — `conflict`; linking an account of kind `broker` — `validation_error` (such rows were created by AFB automatically before; they can only be unlinked); a `closed` or `blocked` account — `conflict`. Push (the same message WITHOUT `request_id`, `account_id`, `link`): `item` — the account snapshot (its `link` stays as it was) and `reason` — why it is pushed; the only reason now is `lost` (the list of reasons is extensible). `lost`: the broker account number the AFB account is linked to (`item.link`) is no longer in the `accounts` list of the connector (`afbws.link.connector.v3`) at the next report of BF. Sent to the owner only on the transition «was present -> gone» and is not repeated. The link and the lifecycle of the account do not change, the account is not synchronised with the broker snapshot until the number returns. The client shows a notification offering to unlink (request `bind` with `link: null`).
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.bind.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    account_id: NotRequired[AccountV2AccountId]
    link: NotRequired[AfbwsAccountChannelV2AccountLink]
    item: NotRequired[AccountV2Snapshot]
    reason: NotRequired[Literal["lost"]]


class AfbwsAccountChannelV2Cash(TypedDict):
    """
    Request: `account_id`, `kind` (deposit | withdraw), `currency`, `amount` (positive decimal string). Account money is held only in the account base currency: `currency` must equal it, otherwise the error is `validation_error`. The backend writes a `deposit` / `withdraw` operation (amount in the base currency); the starting capital is the first deposit. Response (same `request_id`, with `item`): the updated account snapshot. Errors (`afbws.account.error.v2`): `insufficient_cash` (withdraw above the balance), `validation_error` (`currency` differs from the account base currency), `forbidden` (the portfolio is personal and the caller is not its owner, or it is public and the caller is not staff), `not_found`, `not_supported` (a broker account), `conflict` (a closed account). Serves `virtual` and `bond` accounts. No server push (the owner receives `afbws.account.list.v2`).
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.cash.v2"]
    request_id: AfbwsCommonV1RequestId
    account_id: NotRequired[AccountV2AccountId]
    kind: NotRequired[Literal["deposit", "withdraw"]]
    currency: NotRequired[str]
    amount: NotRequired[str]
    item: NotRequired[AccountV2Snapshot]


class AfbwsAccountChannelV2Delete(TypedDict):
    """
    Request: `account_id` of the caller's own account. An `active` or `suspended` `virtual` account without history (no deals, trades, cash flows or adjustments; hidden deals count) is deleted physically. An `active` or `suspended` `virtual` account with history is CLOSED instead (`lifecycle: closed`; read-only, the history stays available, the user may reopen it with `account.set`). Closing while the account has live deals (`published | active | paused`) is `conflict`. The last virtual account can be deleted too. A `closed` or `blocked` account (ANY kind) is deleted PHYSICALLY together with its whole history (deals and the account log; plans are not tied to an account and stay); the frontend asks the user to confirm; live deals (`published | active | paused`) of the account: `conflict`; a `bond` account whose portfolio still exists: `conflict` (delete the portfolio instead — that closes its account, which can then be deleted). Response (same `request_id`): `account_id` of the deleted or closed account (the shape does not tell which; a closed account stays in `afbws.account.list.v2` with `lifecycle: closed`). Errors (`afbws.account.error.v2`): `not_found` (unknown or foreign), `not_supported` (an `active` / `suspended` account that is not a `virtual` one), `conflict` (the account has live deals). No server push (the owner receives `afbws.account.list.v2`).
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.delete.v2"]
    request_id: AfbwsCommonV1RequestId
    account_id: AccountV2AccountId


class AfbwsAccountChannelV2JournalItemDeal(TypedDict):
    """
    `type: op` — an account event not tied to a deal (an accountOp); `type: deal` — a deal event (an eventItem of the deal channel).
    """

    type: Literal["deal"]
    ts: str
    account_id: AccountV2AccountId
    bf_id: AccountV2BfId
    instrument_key: NotRequired[str]
    event: DealV2EventItem


class AfbwsAccountChannelV2JournalItemOp(TypedDict):
    """
    `type: op` — an account event not tied to a deal (an accountOp); `type: deal` — a deal event (an eventItem of the deal channel).
    """

    type: Literal["op"]
    ts: str
    account_id: AccountV2AccountId
    bf_id: AccountV2BfId
    op: AfbwsAccountChannelV2AccountOp


AfbwsAccountChannelV2JournalItem: TypeAlias = (
    AfbwsAccountChannelV2JournalItemOp | AfbwsAccountChannelV2JournalItemDeal
)


class AfbwsAccountChannelV2Ledger(TypedDict):
    """
    Serves `virtual` and `bond` accounts (a broker account: `not_supported`). Request: `account_id`, optional `before` (opaque cursor string taken from a previous response `next`: return entries older than it), optional `limit` (1..200). Entries are returned newest first (new -> old). Response (same `request_id`, with `items`): `account_id`, `items[]` (accountOp), `next` — the opaque cursor to pass as `before` for the next page, or null at the end. The client must not parse or construct cursors. No server push.
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.ledger.v2"]
    request_id: AfbwsCommonV1RequestId
    account_id: NotRequired[AccountV2AccountId]
    before: NotRequired[str]
    limit: NotRequired[int]
    items: NotRequired[list[AfbwsAccountChannelV2AccountOp]]
    next: NotRequired[str | None]


class AfbwsAccountChannelV2Position(TypedDict):
    quantity: int
    average_price: str
    current_price: NotRequired[str | None]
    unrealized_pnl: NotRequired[str | None]
    instrument: NotRequired[dict[str, Any]]
    instrument_key: NotRequired[str]
    accrued_int: NotRequired[str | None]
    broker_ref: NotRequired[dict[str, Any]]


class AfbwsAccountChannelV2Reconcile(TypedDict):
    """
    Serves `bond` accounts only; for a `virtual` (and broker) account the backend answers `not_supported`; a closed `bond` account: `conflict`. Manual or broker-based correction of positions and free cash. Request: `account_id`, `positions[]` (0..200, TARGET state of each instrument) and/or `cash` (TARGET free-cash balance in the account base currency); at least one of a non-empty `positions` or `cash`. The values are absolute: the backend computes the difference from the current state and skips unchanged rows (idempotent). A position row writes one `reconcile` log row with the NEW quantity / average price (amount 0; quantity 0 closes the position); a `cash` row writes one `reconcile` row with amount = new balance minus the previous one. Each position row is executed separately, partial success is allowed. Response (same `request_id`): `item` — the account snapshot after the edit — and `rejected[]` (refused position rows with `reason`; empty when all went through). A whole-request failure (including a negative `cash`) is `afbws.account.error.v2`. BROKER SOURCE: a request with `source: broker` carries no `positions` / `cash` — the backend takes them from the stored broker snapshot of the linked account (`afbws.account.broker.v2`); optional `instrument_keys[]` limits the correction to these instruments (money is then not changed), without it all positions and money are corrected. No server push.
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.reconcile.v2"]
    request_id: AfbwsCommonV1RequestId
    account_id: NotRequired[AccountV2AccountId]
    positions: NotRequired[list[Position2]]
    cash: NotRequired[str]
    source: NotRequired[Literal["broker"]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    item: NotRequired[AccountV2Snapshot]
    rejected: NotRequired[list[RejectedItem]]


class AfbwsAccountChannelV2Set(TypedDict):
    """
    Lifecycle of a `virtual` account. Request: `name` (1..64 characters, unique among the owner's NOT closed virtual accounts, case-insensitive) and, optionally, `account_id`. WITHOUT `account_id` the request opens a new virtual account: `amount` is required (starting capital in rubles, a positive decimal string, no upper bound); `lifecycle` is forbidden. WITH `account_id` it renames that account: `amount` is forbidden. WITH `account_id` and `lifecycle: active` it REOPENS the caller's own closed account (`closed -> active`); `amount` is forbidden, `name` is then optional (omitted = keep the name; the name must stay unique among the owner's not closed accounts, otherwise `validation_error`). The limit of virtual accounts counts only not closed accounts (reopening over the limit is `limit_exceeded`). Renaming a closed account is not allowed (`conflict`: reopen it first); reopening an account that is not closed is `conflict`. An account closed by the system (a portfolio account) is not reopened by the user: `forbidden`. Opening writes the initial `deposit` of `amount` into the account log (a row of the `ledger`, `source: manual`). The maximum number of virtual accounts is a server setting. WITH `account_id` and `lifecycle: active` for the caller's own `blocked` account of ANY kind (`virtual`, `bond`, broker) it UNBLOCKS it (`blocked -> active`); `name` and `amount` are forbidden; a `bond` account whose portfolio no longer exists: `conflict`; a broker account that the connector's report no longer contains is moved to `suspended` by the next synchronization (as usual); unblocking an account that is not `blocked` is `conflict`. Response (same `request_id`): `item` — the account snapshot after the change. Errors (`afbws.account.error.v2`): `validation_error` (bad or duplicate `name`, bad `amount`), `not_found` (unknown or foreign `account_id`), `conflict` (rename of a closed account / reopen of a not closed one), `forbidden` (reopen of an account closed by the system), `conflict` also for unblocking an account that is not `blocked` or a `bond` account without a portfolio, `limit_exceeded` (the limit of virtual accounts is reached), `not_supported` (the account is not a `virtual` one). No server push (the owner receives `afbws.account.list.v2`).
    """

    channel: Literal["account"]
    schema: Literal["afbws.account.set.v2"]
    request_id: AfbwsCommonV1RequestId
    account_id: NotRequired[AccountV2AccountId]
    name: NotRequired[str]
    amount: NotRequired[str]
    lifecycle: NotRequired[Literal["active"]]
    item: NotRequired[AccountV2Snapshot]


class AfbwsBondsChannelV1Amortization(TypedDict):
    """
    One amortization (partial repayment of the face value).
    """

    date: str
    value: float | None
    value_pct: float | None


class AfbwsBondsChannelV1Bond(TypedDict):
    """
    A bond card: the search row plus lot attributes and the passport (coupon type, redemption kind, amortization, issue, liquidity, issuer).
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    secid: AfbwsBondsChannelV1Secid
    isin: str | None
    shortname: str
    category: AfbwsBondsChannelV1Category
    faceunit: AfbwsBondsChannelV1Faceunit
    facevalue: float
    matdate: str | None
    offerdate: str | None
    coupon_percent: float | None
    coupon_frequency: int | None
    is_qualified: bool
    lifecycle: Literal["active", "matured"]
    market: AfbwsBondsChannelV1MarketOrNull
    name: str | None
    bond_type: str | None
    lot_value: float
    coupon_kind: AfbwsBondsChannelV1CouponKind
    coupon_benchmark: str | None
    coupon_spread_pct: float | None
    redemption_kind: AfbwsBondsChannelV1RedemptionKind
    call_date: str | None
    has_amortization: bool
    next_amort_date: str | None
    issue_size: int | None
    issue_date: str | None
    list_level: int | None
    liquidity_class: Literal[0, 1, 2] | None
    high_risk: bool
    is_collateral: bool
    current_yield: float | None
    liquidity: Liquidity | None
    emitter: Emitter | None
    passport_at: str | None
    schedule_scan_at: str | None


class AfbwsBondsChannelV1BondEmitter(TypedDict):
    """
    Issuer entry of the `emitters` dictionary of a portfolio list (only the issuers of the listed bonds). The same fields as the `emitter` block of the bond card.
    """

    title: str
    inn: str | None
    rating_group: AfbwsBondsChannelV1RatingGroup | None
    rating_changed_at: str | None


class AfbwsBondsChannelV1BondMsg(TypedDict):
    """
    Request: `instrument_key`. Response: the bond (the card carries `instrument_key` and the display `secid`), its payment `schedule` and the daily `history` (columnar). Unknown key — error `not_found`. Coupons of the schedule have `projected`: true when the amount is a FORECAST from the base rate (see `rates`).
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.bond.v1"]
    request_id: AfbwsCommonV1RequestId
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    bond: NotRequired[AfbwsBondsChannelV1Bond]
    schedule: NotRequired[AfbwsBondsChannelV1Schedule]
    history: NotRequired[AfbwsBondsChannelV1History]


class AfbwsBondsChannelV1BondRow(TypedDict):
    """
    One bond in a search result list, a portfolio tile or a favorites plaque. `coupon_kind`/`coupon_spread_pct` let the plaque draw the coupon label (`7.10%`, `key rate`, `key rate + 3.5%`, `RUONIA`) without requesting the card; the base code `coupon_benchmark` is deliberately not in the row (the label follows from `coupon_kind`). The `bond` card repeats every field of this row.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    secid: AfbwsBondsChannelV1Secid
    name: str | None
    shortname: str
    category: AfbwsBondsChannelV1Category
    faceunit: AfbwsBondsChannelV1Faceunit
    facevalue: float
    matdate: str | None
    offerdate: str | None
    coupon_percent: float | None
    coupon_frequency: int | None
    coupon_kind: AfbwsBondsChannelV1CouponKind
    coupon_spread_pct: float | None
    is_qualified: bool
    lifecycle: Literal["active", "matured"]
    market: AfbwsBondsChannelV1MarketOrNull


AfbwsBondsChannelV1Category: TypeAlias = Literal[
    "ofz", "subfederal", "municipal", "corporate", "currency", "default"
]


class AfbwsBondsChannelV1Coupon(TypedDict):
    """
    One coupon of the bond schedule.
    """

    date: str
    record_date: str | None
    start_date: str | None
    value: float | None
    value_pct: float | None
    facevalue: float | None
    projected: bool


AfbwsBondsChannelV1CouponKind: TypeAlias = Literal[
    "fixed",
    "fixed_unknown",
    "key_rate",
    "ruonia",
    "cpi",
    "other_float",
    "zero",
    "unknown",
]


class AfbwsBondsChannelV1Emitter(TypedDict):
    """
    Rotation by issuer. Request: `emitter_id`. Response: the issuer (`emitterCard`) and ALL its active bonds, qualified-only ones included (the `is_qualified` column tells them), without filters, in the `columns`/`rows` format of `screener`. Comparing with the bond the user came from is done by the client on the rows already received. Unknown issuer — error `not_found`. Needs the `bonds` capability.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.emitter.v1"]
    request_id: AfbwsCommonV1RequestId
    emitter_id: NotRequired[int]
    emitter: NotRequired[AfbwsBondsChannelV1EmitterCard]
    columns: NotRequired[AfbwsBondsChannelV1ScreenerColumns]
    rows: NotRequired[list[AfbwsBondsChannelV1ScreenerRow]]


class AfbwsBondsChannelV1EmitterCard(TypedDict):
    """
    An issuer with the size of its debt.
    """

    emitter_id: int
    title: str
    inn: str | None
    rating_group: AfbwsBondsChannelV1RatingGroup | None
    bonds_count: int
    outstanding_rub: float | None


class AfbwsBondsChannelV1Error(TypedDict):
    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: AfbwsCommonV1ErrorCode
    message: str


class AfbwsBondsChannelV1Event(TypedDict):
    """
    An upcoming event of a bond held in the caller's portfolios, within the `notice_days` horizon.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    shortname: str
    portfolio_ids: list[str]
    kind: AfbwsBondsChannelV1EventKind
    date: str
    window_start: NotRequired[str | None]
    window_end: NotRequired[str | None]
    amount: float | None
    amount_rub: float | None
    faceunit: AfbwsBondsChannelV1Faceunit
    days_left: int


AfbwsBondsChannelV1EventKind: TypeAlias = Literal[
    "offer", "maturity", "amortization", "call"
]


class AfbwsBondsChannelV1Events(TypedDict):
    """
    Request is an empty command. Response: `items` — events of the caller's portfolios within the `notice_days` horizon of their settings. Server push: the same body WITHOUT `request_id` at the daily step.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.events.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: NotRequired[list[AfbwsBondsChannelV1Event]]


AfbwsBondsChannelV1Faceunit: TypeAlias = str


AfbwsBondsChannelV1FavoriteColor: TypeAlias = Literal[
    "yellow", "red", "blue", "green", "gray", "orange", "cyan", "purple", "pink", "teal"
]


class AfbwsBondsChannelV1History(TypedDict):
    """
    Daily history of the bond (columnar, like afbws.market.series.v1 tables), oldest first. `close` — percent of face value; `yield_close` — percent per year; `facevalue` — face value of the day in `faceunit`; `volume` — pieces.
    """

    columns: tuple[
        Literal["date"],
        Literal["close"],
        Literal["yield_close"],
        Literal["facevalue"],
        Literal["volume"],
    ]
    rows: list[list[float | str | None]]


AfbwsBondsChannelV1Market = TypedDict(
    "AfbwsBondsChannelV1Market",
    {
        "price_pct": float | None,
        "yield": float | None,
        "ytm_kind": Literal["ytm", "yto"] | None,
        "duration_days": int | None,
        "accint": float | None,
        "updated_at": str,
    },
)


AfbwsBondsChannelV1MarketOrNull: TypeAlias = AfbwsBondsChannelV1Market | None


class AfbwsBondsChannelV1Offer(TypedDict):
    """
    One offer of the bond schedule.
    """

    date: str
    window_start: str | None
    window_end: str | None
    price_pct: float | None
    kind: str | None


class AfbwsBondsChannelV1PaymentsTable(TypedDict):
    """
    One row per expected (future) payment of the held positions, ordered by `date`, `instrument_key`, payment kind. `columns` starts with `date` and may list any subset of the allowed fields in any order — a client reads by column name, never by positional index — so the server can add a field later without a schema bump, as long as it stays inside the enum below. `rows` elements are `number | string | null`; a source NaN is sent as `null`. Amounts are for the CURRENT quantity of the position (the balance is not restored to the record date). `amount` is in the bond's `faceunit`, `amount_rub` in rubles (null without an FX rate). `mark` tells how reliable the amount is: null — taken from the schedule; `assumed` — an assumption (floater coupon with the rate not yet known, indexed nominal); `projected` — a forecast from the base rate (such a payment is also an assumption). Payments already received are not here — they are in the account log (afbws.account.ledger.v2).
    """

    columns: list[
        Literal["date"]
        | Literal[
            "date", "instrument_key", "kind", "amount", "amount_rub", "faceunit", "mark"
        ]
    ]
    rows: list[list[float | str | None]]


class AfbwsBondsChannelV1Portfolio(TypedDict):
    """
    Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: unchanged in form; served over the `portfolio` channel, the push goes to the connections that requested it through `bonds`. Request: `id`. Response: the same `id` and `payments` — the table of the future payments of the portfolio's account positions (see `paymentsTable`); the portfolio itself (`portfolioRef`) and its totals are in `portfolios`, the received payments and the operation journal are in the account log (afbws.account.ledger.v2). A portfolio without an account or without held positions has an empty table. A public portfolio is read-only. Server push: the same body WITHOUT `request_id` once per market snapshot and after each account change (cash, set, income credit) or composition edit — to the connections that requested this id last. Unknown or foreign personal id — error `not_found`.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.portfolio.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    id: str
    payments: NotRequired[AfbwsBondsChannelV1PaymentsTable]


class AfbwsBondsChannelV1PortfolioBondRow(TypedDict):
    """
    One bond of a portfolio list: every field of `bondRow` (same values as in `search`, with `market`) plus the screener-table fields `current_yield`, `days_to_event`, `value_avg`, `emitter_id`, with the same values as the matching columns of a `screener` row, so that the client draws the screener table for the portfolio without extra requests. The issuer itself (title, rating) is in the `emitters` dictionary of the message by `emitter_id`.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    secid: AfbwsBondsChannelV1Secid
    name: str | None
    shortname: str
    category: AfbwsBondsChannelV1Category
    faceunit: AfbwsBondsChannelV1Faceunit
    facevalue: float
    matdate: str | None
    offerdate: str | None
    coupon_percent: float | None
    coupon_frequency: int | None
    coupon_kind: AfbwsBondsChannelV1CouponKind
    coupon_spread_pct: float | None
    is_qualified: bool
    lifecycle: Literal["active", "matured"]
    market: AfbwsBondsChannelV1MarketOrNull
    current_yield: float | None
    days_to_event: int | None
    value_avg: float | None
    emitter_id: int | None


class AfbwsBondsChannelV1PortfolioEdit(TypedDict):
    """
    A portfolio upsert item.
    """

    id: str
    name: str
    visibility: NotRequired[AfbwsBondsChannelV1Visibility]
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsBondsChannelV1FavoriteColor | None]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


class AfbwsBondsChannelV1PortfolioRef(TypedDict):
    """
    A portfolio in a list: attributes and composition. No analytics.
    """

    id: str
    name: str
    visibility: AfbwsBondsChannelV1Visibility
    icon_id: str | None
    icon_color: AfbwsBondsChannelV1FavoriteColor | None
    owner: Owner1
    instrument_keys: list[AfbwsCommonV1InstrumentKey]
    account_id: NotRequired[str | None]


class AfbwsBondsChannelV1PortfolioRejection(TypedDict):
    """
    A refused portfolio of `portfolios.set` (`forbidden`, `validation_error`, `not_found`). `reason` (optional, refines `code`): `no_last_price` / `no_fx` — the removal of a bond from the composition is refused because the auto-sale of the position at LAST MOEX is impossible (no known LAST / no exchange rate for the conversion). The deletion of a portfolio is unconditional: positions are not sold and prices are not needed.
    """

    id: str
    code: AfbwsCommonV1ErrorCode
    message: str
    reason: NotRequired[Literal["no_last_price", "no_fx"]]


class AfbwsBondsChannelV1Portfolios(TypedDict):
    """
    Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: served by an adapter over the `portfolio` channel. `instrument_keys` = held positions united with the `add` candidates in a server order; `visibility` is derived from `scope` (`user` -> `personal`, `global` -> `guest`), so every `global` portfolio is visible to everybody with the `bonds` capability whatever tier it had; `account_id` is the linked account (null without one). Pushes of this message go to the connections that requested it through `bonds`, in this form. Request is an empty command. Response and push carry `portfolios` — the caller's own portfolios first, then the public ones visible to their tier, each with its composition `instrument_keys[]` — and `bonds`: the rows of the bonds of ALL listed compositions, without duplicates (`bondRow` as in `search`, with `market`, plus the screener-table fields `current_yield`, `days_to_event`, `value_avg`, `emitter_id` — `portfolioBondRow`) — and `emitters`: the issuers of those bonds by `emitter_id` (title, INN, rating) — so that the client draws the bond tiles and the screener table without extra requests — and `totals`: the portfolio totals (see the property) for the portfolios with an account. No payment list and no per-position analytics is computed for the list. Server push: the same body WITHOUT `request_id` whenever the STRUCTURE changes (a portfolio is created, deleted, renamed, its visibility, composition or order changes) and whenever the totals change (a market snapshot, an account operation) — to the other connections of the owner for a personal portfolio, to every connection with the `bonds` capability that requested the list for a public one; each recipient gets its own list by its tier.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.portfolios.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    portfolios: NotRequired[list[AfbwsBondsChannelV1PortfolioRef]]
    bonds: NotRequired[list[AfbwsBondsChannelV1PortfolioBondRow]]
    totals: NotRequired[dict[str, AfbwsBondsChannelV1Totals]]
    emitters: NotRequired[dict[str, AfbwsBondsChannelV1BondEmitter]]


class AfbwsBondsChannelV1PortfoliosSet(TypedDict):
    """
    Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: served by an adapter over the `portfolio` channel. Creating a portfolio also creates and links its account, as older clients expect; any public `visibility` on write means `scope: global` (the tier is ignored); the order of bonds in `instrument_keys` and the order of `portfolios[]` are IGNORED (not stored); bonds added to `instrument_keys` without a position become `add` candidates, bonds removed from the candidates are dropped from them, held bonds removed from the list are auto-sold (as before); a bond sold down to zero leaves the composition; deleting a portfolio closes its account. Request: `portfolios[]` — upsert by `id` (an unknown id creates), each with its WHOLE composition `instrument_keys[]` in final order (omit `instrument_keys` to leave a composition untouched); the order of `portfolios[]` is the display order (personal ones and public ones are ordered separately); `remove[]` — ids to delete (their purchases go with them); at least one of `portfolios`/`remove`. Rules: a personal portfolio — for everybody with the `bonds` capability; a public visibility — staff only (`forbidden`); the switch of an existing portfolio between personal and public is made by its owner only (`forbidden` otherwise), the tier of a public one by any staff member, making it public is staff-only (`forbidden`) and the composition rules of a public portfolio apply (`validation_error`), the account does not change and the portfolio moves to the end of the zone of the new visibility; a foreign personal portfolio is `not_found`; an id taken by a set of another type is `validation_error`. Composition: every instrument key must exist (otherwise `validation_error`, the unknown ones are listed in the message), duplicates are dropped, at most 200 bonds (`maxItems`; the backend constant gives `validation_error`), a public portfolio cannot contain a `category=default` bond; bonds removed from the composition of a personal portfolio lose their purchases there. A refused item goes to `rejected[]`, the others are applied. Response: the caller's whole current list in `portfolios` (with `instrument_keys`), the bond rows of all compositions in `bonds` and their issuers in `emitters` (as in `portfolios`) and the refused items in `rejected` (empty when all applied). Other connections receive the changed structure as a `portfolios` push.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.portfolios.set.v1"]
    request_id: AfbwsCommonV1RequestId
    portfolios: NotRequired[list[Any]]
    remove: NotRequired[list[RemoveItem]]
    rejected: NotRequired[list[AfbwsBondsChannelV1PortfolioRejection]]
    bonds: NotRequired[list[AfbwsBondsChannelV1PortfolioBondRow]]
    totals: NotRequired[dict[str, AfbwsBondsChannelV1Totals]]
    emitters: NotRequired[dict[str, AfbwsBondsChannelV1BondEmitter]]


class AfbwsBondsChannelV1PositionsSet(TypedDict):
    """
    Deprecated: see afbws.portfolio.channel.v1 (kept for older clients for a release window; removal only by an explicit decision). OLD-CLIENT BEHAVIOUR: unchanged in form (the reason list of this message is not extended: portfolios created through this channel always have an account); a bond sold down to zero leaves the portfolio and does not return to the candidates. Request: `id` (portfolio id), `targets[]` (1..200, target quantity per instrument key). Each row is executed separately on the account of that portfolio (see afbws.account.channel.v2, `account_id` = `account-<suffix>` (the portfolio id `portfolio-<suffix>` with the prefix replaced)): delta > 0 is an emulated `buy`, delta < 0 a `sell`, both at LAST MOEX; partial success is allowed. Response (same `request_id`): `item` — the account snapshot after the edit — and `rejected[]` (refused rows with `reason`; empty when all went through). A whole-request failure is `afbws.bonds.error.v1` (unknown portfolio: `not_found`; a portfolio of somebody else — personal, or public for a non-staff caller: `forbidden`). After the edit the owner receives the `afbws.account.list.v2` push for `bond`, `portfolios` and `portfolio` pushes. No other server push.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.positions.set.v1"]
    request_id: AfbwsCommonV1RequestId
    id: NotRequired[str]
    targets: NotRequired[list[Target]]
    item: NotRequired[AccountV2Snapshot]
    rejected: NotRequired[list[RejectedItem1]]


class AfbwsBondsChannelV1Range(TypedDict):
    """
    Numeric range filter; both bounds inclusive, each optional. A value of a bond that is null does not pass a range with any bound set.
    """

    min: NotRequired[float]
    max: NotRequired[float]


class AfbwsBondsChannelV1RateEdit(TypedDict):
    code: str
    value_pct: float | None


class AfbwsBondsChannelV1RateItem(TypedDict):
    """
    A base rate for the forecast of floating coupons.
    """

    code: str
    title: str
    value_pct: float | None
    updated_at: str | None


class AfbwsBondsChannelV1RateRejection(TypedDict):
    """
    A refused item of `rates.set`.
    """

    code: str
    reason: Literal["unknown_code", "invalid_value"]
    message: NotRequired[str]


class AfbwsBondsChannelV1Rates(TypedDict):
    """
    Request is an empty command. Response and push: `items` — every base with its current rate. Read by everyone with the `bonds` capability (the bond card shows which rate a forecast is built with). Server push: the same body WITHOUT `request_id` to every connection with `bonds` after `rates.set` changed a rate.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.rates.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: NotRequired[list[AfbwsBondsChannelV1RateItem]]


class AfbwsBondsChannelV1RatesSet(TypedDict):
    """
    Staff only (manager or admin); anybody else gets `forbidden`. Request: `items[{code, value_pct}]`; `value_pct` null clears a rate. An unknown `code` or an invalid value goes to `rejected[]`, the others are applied. Response: the current state of ALL bases in `items` (as in `rates`) and `rejected` (empty when all applied). After a write the server pushes `rates` to every connection with `bonds` and recomputes the `portfolio` pushes of the open portfolios (a forecast coupon changes).
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.rates.set.v1"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[Any]]
    rejected: NotRequired[list[AfbwsBondsChannelV1RateRejection]]


AfbwsBondsChannelV1RatingGroup: TypeAlias = Literal[
    "AAA",
    "AA+",
    "AA",
    "AA-",
    "A+",
    "A",
    "A-",
    "BBB+",
    "BBB",
    "BBB-",
    "BB+",
    "BB",
    "BB-",
    "B+",
    "B",
    "B-",
    "CCC",
    "CC",
    "C",
    "D",
]


class AfbwsBondsChannelV1RatingRange(TypedDict):
    """
    Issuer rating group range on the scale AAA (highest) ... D; both bounds inclusive, each optional. `min` = not below this group, `max` = not above it; `min` below `max` on the scale is an error. Bonds of unrated issuers pass only together with `include_unrated` (default true).
    """

    min: NotRequired[AfbwsBondsChannelV1RatingGroup]
    max: NotRequired[AfbwsBondsChannelV1RatingGroup]


AfbwsBondsChannelV1RedemptionKind: TypeAlias = Literal[
    "maturity", "put", "call", "perpetual"
]


class AfbwsBondsChannelV1Schedule(TypedDict):
    """
    Payment schedule of the bond (ISS bondization).
    """

    coupons: list[AfbwsBondsChannelV1Coupon]
    amortizations: list[AfbwsBondsChannelV1Amortization]
    offers: list[AfbwsBondsChannelV1Offer]


class AfbwsBondsChannelV1Screener(TypedDict):
    """
    Request: required boolean `summary` and optional `filters` (`screenerFilters`). `summary=false` — the server stores the filters as THE filters of this connection (replacing the previous ones, an absent `filters` means no filters) and answers at once with the whole set. `summary=true` — the filters are only counted: the server does NOT store them (the stored filters and the pushes stay as they were), builds no rows and answers with `total` and EMPTY `rows` and `emitters`. Response: the whole filtered set without pages, columnar: `asof` (time of the market snapshot the rows are built from, null before the first snapshot), `liquidity_days` (window of `value_avg`/`numtrades_avg`), `total` (= number of rows; with `summary=true` — the number of bonds that pass the filters while `rows` is empty), `emitters` (dictionary issuer id -> {title, rating_group}, only the issuers present in the rows; JSON keys are strings), `columns` and `rows`. Sorting is the client's job. Server push: the same body WITHOUT `request_id` after every market snapshot (about every 5 minutes) to the connections whose last state is an open screener, built by their stored filters. A filter the schema allows but the backend refuses (e.g. `min` > `max`) — error `validation_error`. Needs the `bonds` capability.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.screener.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    filters: NotRequired[AfbwsBondsChannelV1ScreenerFilters]
    keys: NotRequired[list[str]]
    summary: NotRequired[bool]
    asof: NotRequired[str | None]
    liquidity_days: NotRequired[int]
    total: NotRequired[int]
    emitters: NotRequired[dict[str, AfbwsBondsChannelV1ScreenerEmitter]]
    columns: NotRequired[AfbwsBondsChannelV1ScreenerColumns]
    rows: NotRequired[list[AfbwsBondsChannelV1ScreenerRow]]


AfbwsBondsChannelV1ScreenerColumns: TypeAlias = tuple[
    Literal["instrument_key"],
    Literal["secid"],
    Literal["shortname"],
    Literal["category"],
    Literal["faceunit"],
    Literal["coupon_kind"],
    Literal["coupon_percent"],
    Literal["coupon_benchmark"],
    Literal["coupon_spread_pct"],
    Literal["coupon_frequency"],
    Literal["matdate"],
    Literal["offerdate"],
    Literal["call_date"],
    Literal["redemption_kind"],
    Literal["has_amortization"],
    Literal["next_amort_date"],
    Literal["is_qualified"],
    Literal["high_risk"],
    Literal["liquidity_class"],
    Literal["list_level"],
    Literal["emitter_id"],
    Literal["price_pct"],
    Literal["ytm"],
    Literal["ytm_kind"],
    Literal["current_yield"],
    Literal["duration_days"],
    Literal["accint"],
    Literal["value_avg"],
    Literal["numtrades_avg"],
    Literal["value_today"],
    Literal["days_to_event"],
]


"""
Column names of `rows`, ALWAYS exactly this list in exactly this order (the order is part of the contract; a column is added only by a new schema version): instrument_key, secid, shortname, category, faceunit, coupon_kind, coupon_percent, coupon_benchmark, coupon_spread_pct, coupon_frequency, matdate, offerdate, call_date, redemption_kind, has_amortization, next_amort_date, is_qualified, high_risk, liquidity_class, list_level, emitter_id, price_pct, ytm, ytm_kind, current_yield, duration_days, accint, value_avg, numtrades_avg, value_today, days_to_event. Shared by `screener` and `emitter`.
"""


class AfbwsBondsChannelV1ScreenerEmitter(TypedDict):
    """
    Issuer entry of the `emitters` dictionary of a screener response.
    """

    title: str
    rating_group: AfbwsBondsChannelV1RatingGroup | None


class AfbwsBondsChannelV1ScreenerFilters(TypedDict):
    """
    Screener filters; every field is optional, an absent field does not filter. RULE: a filter key is the name of a screener row column (or a bond attribute) and the SHAPE of the value defines the condition: a scalar — equality; an array `[a, b, c]` — the value is one of them (empty array — no condition); an object `{min?, max?}` — inclusive range (a bond whose value is null fails a set bound). An absent key — any value. By default the screener is for a non-qualified investor: qualified-only bonds are excluded if there is neither `has_qualified` nor `include_qualified: true`; defaulted and high-risk bonds are excluded unless the matching `include_*` is true. A redeemed bond never gets into the screener. The server keeps ONE set of filters per connection (the last `screener` request) and applies it to the pushes. Deprecated keys (`categories`, `faceunits`, `coupon_kinds`, `liquidity_classes`, `amortization`, `offer`, `rating_min`, `min_value_avg`, `min_numtrades_avg`, `include_qualified`) are still accepted for older clients; giving the same condition by a deprecated key and by its new key is an error.
    """

    query: NotRequired[str]
    category: NotRequired[list[AfbwsBondsChannelV1Category]]
    faceunit: NotRequired[list[AfbwsBondsChannelV1Faceunit]]
    coupon_kind: NotRequired[list[AfbwsBondsChannelV1CouponKind]]
    liquidity_class: NotRequired[list[Literal[0, 1, 2]]]
    has_amortization: NotRequired[bool]
    has_offer: NotRequired[bool]
    has_qualified: NotRequired[bool | None]
    redemption_kind: NotRequired[list[AfbwsBondsChannelV1RedemptionKind]]
    rating_group: NotRequired[AfbwsBondsChannelV1RatingRange]
    value_avg: NotRequired[AfbwsBondsChannelV1Range]
    numtrades_avg: NotRequired[AfbwsBondsChannelV1Range]
    price_pct: NotRequired[AfbwsBondsChannelV1Range]
    coupon_frequency: NotRequired[AfbwsBondsChannelV1Range]
    categories: NotRequired[list[AfbwsBondsChannelV1Category]]
    faceunits: NotRequired[list[AfbwsBondsChannelV1Faceunit]]
    coupon_kinds: NotRequired[list[AfbwsBondsChannelV1CouponKind]]
    rating_min: NotRequired[AfbwsBondsChannelV1RatingGroup]
    include_unrated: NotRequired[bool]
    ytm: NotRequired[AfbwsBondsChannelV1Range]
    current_yield: NotRequired[AfbwsBondsChannelV1Range]
    coupon_percent: NotRequired[AfbwsBondsChannelV1Range]
    days_to_event: NotRequired[AfbwsBondsChannelV1Range]
    duration_days: NotRequired[AfbwsBondsChannelV1Range]
    amortization: NotRequired[Literal["any", "with", "without"]]
    offer: NotRequired[Literal["any", "with", "without"]]
    liquidity_classes: NotRequired[list[Literal[0, 1, 2]]]
    min_value_avg: NotRequired[float]
    min_numtrades_avg: NotRequired[float]
    emitter_id: NotRequired[int]
    include_qualified: NotRequired[bool]
    include_default: NotRequired[bool]
    include_high_risk: NotRequired[bool]


AfbwsBondsChannelV1ScreenerRowItem: TypeAlias = int | None


AfbwsBondsChannelV1ScreenerRowItem1: TypeAlias = str | None


class AfbwsBondsChannelV1Search(TypedDict):
    """
    Request: optional filters; `query` matches the SECID code (a search attribute, not an identifier), ISIN, short name or name (case-insensitive, at least 2 characters); `categories` / `faceunits` filter by the listed values; `mat_from` / `mat_to` bound the maturity date inclusively; `include_default` (default false) adds `category=default` bonds; `include_matured` (default false) adds redeemed bonds; `sort`: `name` (default), `matdate`, `yield`, with direction `sort_direction` `asc` (default) / `desc`; the order is fully deterministic (see `sort`); `limit` (1..100, default 50) and `offset` (default 0): a window of `limit` rows starting at `offset` of the filtered, sorted list. Response: `total` (rows in the whole filtered list), `offset` (echo of the requested offset), `items[]` (<=100); an offset past the end gives empty `items` and the correct `total`.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.search.v1"]
    request_id: AfbwsCommonV1RequestId
    query: NotRequired[str]
    categories: NotRequired[list[AfbwsBondsChannelV1Category]]
    faceunits: NotRequired[list[AfbwsBondsChannelV1Faceunit]]
    mat_from: NotRequired[str]
    mat_to: NotRequired[str]
    include_default: NotRequired[bool]
    include_matured: NotRequired[bool]
    sort: NotRequired[Literal["name", "matdate", "yield"]]
    sort_direction: NotRequired[Literal["asc", "desc"]]
    offset: NotRequired[int]
    limit: NotRequired[int]
    total: NotRequired[int]
    items: NotRequired[list[AfbwsBondsChannelV1BondRow]]


AfbwsBondsChannelV1Secid: TypeAlias = str


AfbwsBondsChannelV1Severity: TypeAlias = Literal["low", "medium", "high"]


class AfbwsBondsChannelV1Signal(TypedDict):
    """
    A market-wide price/volume anomaly of one bond.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    shortname: str
    category: AfbwsBondsChannelV1Category
    date: str
    severity: AfbwsBondsChannelV1Severity
    rules: list[AfbwsBondsChannelV1SignalRule]
    held: bool


class AfbwsBondsChannelV1SignalRule(TypedDict):
    """
    One triggered anomaly rule.
    """

    rule: str
    severity: AfbwsBondsChannelV1Severity
    metrics: dict[str, float | str | None]


class AfbwsBondsChannelV1Signals(TypedDict):
    """
    Request: `days` (1..30, default 5) — how far back, `held_only` (default false) — only the caller's bonds. Response: `items`. Server push: new and strengthened signals WITHOUT `request_id` to the connections that requested the feed.
    """

    channel: Literal["bonds"]
    schema: Literal["afbws.bonds.signals.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    days: NotRequired[int]
    held_only: NotRequired[bool]
    items: NotRequired[list[AfbwsBondsChannelV1Signal]]


AfbwsBondsChannelV1Root: TypeAlias = (
    AfbwsBondsChannelV1Search
    | AfbwsBondsChannelV1BondMsg
    | AfbwsBondsChannelV1Portfolios
    | AfbwsBondsChannelV1Portfolio
    | AfbwsBondsChannelV1PortfoliosSet
    | AfbwsBondsChannelV1PositionsSet
    | AfbwsBondsChannelV1Signals
    | AfbwsBondsChannelV1Events
    | AfbwsBondsChannelV1Screener
    | AfbwsBondsChannelV1Emitter
    | AfbwsBondsChannelV1Rates
    | AfbwsBondsChannelV1RatesSet
    | AfbwsBondsChannelV1Error
)


class AfbwsBondsChannelV1Totals(TypedDict):
    """
    Portfolio totals; each figure is null when it cannot be computed.
    """

    invested_rub: float | None
    market_value_rub: float | None
    received_rub: float | None
    ytm: float | None
    current_yield: float | None
    duration_days: int | None
    annual_coupons_rub: float | None
    xirr_pct: NotRequired[float | None]
    result: NotRequired[float | None]


AfbwsBondsChannelV1Visibility: TypeAlias = Literal[
    "personal", "guest", "user", "manager"
]


class AfbwsCatalogChannelV1ArchiveItem(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    reason: NotRequired[str]


class AfbwsCatalogChannelV1Asset(TypedDict):
    """
    `members`, when present, is the WHOLE composition in its final order (no add/remove form). Omit to leave it untouched; `[]` empties the asset. In a snapshot `members` and `collection_id` are always present.
    """

    id: str
    name: str
    collection_id: NotRequired[str | None]
    members: NotRequired[list[AfbwsCatalogChannelV1Member]]


class AfbwsCatalogChannelV1BoardAdd(TypedDict):
    section: str
    board: str
    currency: NotRequired[str]
    distressed: NotRequired[bool]


class AfbwsCatalogChannelV1BoardRef(TypedDict):
    section: str
    board: str


class AfbwsCatalogChannelV1Boards(TypedDict):
    """
    Request: `section`. Response: `section` and `boards[]` in ISS order; boards already added are not excluded. ISS did not answer: error `source_unavailable`. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.boards.v1"]
    request_id: AfbwsCommonV1RequestId
    section: str
    boards: NotRequired[list[Board]]


class AfbwsCatalogChannelV1Collection(TypedDict):
    """
    `asset_ids`, when present, is the WHOLE ordered composition of the collection (the assets filed into it); an asset lives in at most one collection, so naming it here moves it. In a snapshot `asset_ids` is always present. Omit in a commit to leave the composition untouched.
    """

    id: str
    name: str
    parent_id: NotRequired[str | None]
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsCatalogChannelV1FavoriteColor | None]
    asset_ids: NotRequired[list[str]]


class AfbwsCatalogChannelV1Commit1(TypedDict):
    """
    Request: the delta relative to the last `snapshot` plus `base_revision` for CAS (stale -> error `conflict`, `details.catalog_revision`). Every array is an upsert by id; `assets[].members` and `sets[].asset_ids|instrument_keys` are the WHOLE composition in final order; `collection_order` / `set_order` are the whole final order of ids. New members are `{kind, source, ref}` only: the backend fetches listing data itself (Finam: GetAsset via the detail cache, at most 20 new Finam instruments per commit). If any new member cannot be accepted NOTHING is applied and the error (`unsupported_type`, `no_market_data`, `not_found`, `source_unavailable`) lists the rows in `details.refs[]`. Response: `revision` and `created[]` (what the new members became); the client re-reads `snapshot`. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.commit.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: int
    collections: NotRequired[list[AfbwsCatalogChannelV1Collection]]
    collection_order: NotRequired[list[str]]
    remove_collections: NotRequired[list[str]]
    sets: NotRequired[list[AfbwsCatalogChannelV1Set]]
    set_order: NotRequired[list[str]]
    remove_sets: NotRequired[list[str]]
    assets: NotRequired[list[AfbwsCatalogChannelV1Asset]]
    remove_assets: NotRequired[list[str]]
    archive: NotRequired[list[AfbwsCatalogChannelV1ArchiveItem]]
    reason: NotRequired[str]
    revision: NotRequired[int]
    created: NotRequired[list[AfbwsCatalogChannelV1Created]]


class AfbwsCatalogChannelV1Commit2(TypedDict):
    """
    Request: the delta relative to the last `snapshot` plus `base_revision` for CAS (stale -> error `conflict`, `details.catalog_revision`). Every array is an upsert by id; `assets[].members` and `sets[].asset_ids|instrument_keys` are the WHOLE composition in final order; `collection_order` / `set_order` are the whole final order of ids. New members are `{kind, source, ref}` only: the backend fetches listing data itself (Finam: GetAsset via the detail cache, at most 20 new Finam instruments per commit). If any new member cannot be accepted NOTHING is applied and the error (`unsupported_type`, `no_market_data`, `not_found`, `source_unavailable`) lists the rows in `details.refs[]`. Response: `revision` and `created[]` (what the new members became); the client re-reads `snapshot`. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.commit.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: NotRequired[int]
    collections: NotRequired[list[AfbwsCatalogChannelV1Collection]]
    collection_order: NotRequired[list[str]]
    remove_collections: NotRequired[list[str]]
    sets: NotRequired[list[AfbwsCatalogChannelV1Set]]
    set_order: NotRequired[list[str]]
    remove_sets: NotRequired[list[str]]
    assets: NotRequired[list[AfbwsCatalogChannelV1Asset]]
    remove_assets: NotRequired[list[str]]
    archive: NotRequired[list[AfbwsCatalogChannelV1ArchiveItem]]
    reason: NotRequired[str]
    revision: int
    created: list[AfbwsCatalogChannelV1Created]


AfbwsCatalogChannelV1Commit: TypeAlias = (
    AfbwsCatalogChannelV1Commit1 | AfbwsCatalogChannelV1Commit2
)


class AfbwsCatalogChannelV1Created1(TypedDict):
    source: AfbwsCatalogChannelV1Source
    ref: str
    instrument_key: AfbwsCommonV1InstrumentKey
    derivative: NotRequired[str]


class AfbwsCatalogChannelV1Created2(TypedDict):
    source: AfbwsCatalogChannelV1Source
    ref: str
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    derivative: str


AfbwsCatalogChannelV1Created: TypeAlias = (
    AfbwsCatalogChannelV1Created1 | AfbwsCatalogChannelV1Created2
)


class AfbwsCatalogChannelV1Derivative(TypedDict):
    code: str
    kind: str
    name: str
    underlying_key: NotRequired[AfbwsCommonV1InstrumentKey | None]
    source: str


class AfbwsCatalogChannelV1Error(TypedDict):
    """
    `details`: `catalog_revision` for `conflict`; `refs[]` (`{source, ref, code, message}`) naming the rejected new members of a commit; `source` for `source_unavailable`.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: Literal[
        "forbidden",
        "invalid_schema",
        "invalid_channel",
        "unsupported_action",
        "validation_error",
        "not_found",
        "conflict",
        "internal_error",
        "unsupported_type",
        "no_market_data",
        "source_unavailable",
    ]
    message: str
    details: NotRequired[dict[str, Any]]


AfbwsCatalogChannelV1FavoriteColor: TypeAlias = Literal[
    "yellow", "red", "blue", "green", "gray", "orange", "cyan", "purple", "pink", "teal"
]


class AfbwsCatalogChannelV1Listing(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    mic: str
    board: NotRequired[str | None]
    market: str
    ticker: str
    name: str
    shortname: NotRequired[str | None]
    currency: NotRequired[str | None]
    decimals: NotRequired[int | None]
    lot_size: NotRequired[int | None]
    price_step: NotRequired[str | None]
    step_price: NotRequired[str | None]
    expiration: NotRequired[str | None]
    isin: NotRequired[str | None]
    derivative: NotRequired[str | None]
    source: str


class AfbwsCatalogChannelV1MemberExisting(TypedDict):
    kind: Literal["listing", "derivative"]
    ref: str


class AfbwsCatalogChannelV1MemberNew(TypedDict):
    kind: Literal["listing", "derivative"]
    source: AfbwsCatalogChannelV1Source
    ref: str


AfbwsCatalogChannelV1Member: TypeAlias = (
    AfbwsCatalogChannelV1MemberExisting | AfbwsCatalogChannelV1MemberNew
)


class AfbwsCatalogChannelV1Refresh1(TypedDict):
    """
    Does NOT refresh immediately: puts the source into the daily-cycle queue (the same path for `moex` and `finam`). Request: optional `sources[]` (omitted = every available source). Response (same `request_id`): `queued[]`, `already_queued[]`, `rejected[]`. Push (NO `request_id`, manager connections with the capability): the outcome per source — `source`, `state` (`done`|`failed`), `finished_at`, `received`, `summary`, `error`, `revision`, and `states[]` = fresh source statuses (named `states`, not `sources`, to keep the request field unambiguous).
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.refresh.v1"]
    request_id: AfbwsCommonV1RequestId
    sources: NotRequired[list[AfbwsCatalogChannelV1Source]]
    queued: NotRequired[list[AfbwsCatalogChannelV1Source]]
    already_queued: NotRequired[list[AfbwsCatalogChannelV1Source]]
    rejected: NotRequired[list[AfbwsCatalogChannelV1Rejection]]
    source: NotRequired[AfbwsCatalogChannelV1Source]
    state: NotRequired[Literal["done", "failed"]]
    finished_at: NotRequired[str]
    received: NotRequired[int | None]
    summary: NotRequired[str | None]
    error: NotRequired[str | None]
    revision: NotRequired[int | None]
    states: NotRequired[list[AfbwsCatalogChannelV1SourceStatus]]


class AfbwsCatalogChannelV1Refresh2(TypedDict):
    """
    Does NOT refresh immediately: puts the source into the daily-cycle queue (the same path for `moex` and `finam`). Request: optional `sources[]` (omitted = every available source). Response (same `request_id`): `queued[]`, `already_queued[]`, `rejected[]`. Push (NO `request_id`, manager connections with the capability): the outcome per source — `source`, `state` (`done`|`failed`), `finished_at`, `received`, `summary`, `error`, `revision`, and `states[]` = fresh source statuses (named `states`, not `sources`, to keep the request field unambiguous).
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.refresh.v1"]
    request_id: AfbwsCommonV1RequestId
    sources: NotRequired[list[AfbwsCatalogChannelV1Source]]
    queued: list[AfbwsCatalogChannelV1Source]
    already_queued: list[AfbwsCatalogChannelV1Source]
    rejected: list[AfbwsCatalogChannelV1Rejection]
    source: NotRequired[AfbwsCatalogChannelV1Source]
    state: NotRequired[Literal["done", "failed"]]
    finished_at: NotRequired[str]
    received: NotRequired[int | None]
    summary: NotRequired[str | None]
    error: NotRequired[str | None]
    revision: NotRequired[int | None]
    states: NotRequired[list[AfbwsCatalogChannelV1SourceStatus]]


class AfbwsCatalogChannelV1Refresh3(TypedDict):
    """
    Does NOT refresh immediately: puts the source into the daily-cycle queue (the same path for `moex` and `finam`). Request: optional `sources[]` (omitted = every available source). Response (same `request_id`): `queued[]`, `already_queued[]`, `rejected[]`. Push (NO `request_id`, manager connections with the capability): the outcome per source — `source`, `state` (`done`|`failed`), `finished_at`, `received`, `summary`, `error`, `revision`, and `states[]` = fresh source statuses (named `states`, not `sources`, to keep the request field unambiguous).
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.refresh.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    sources: NotRequired[list[AfbwsCatalogChannelV1Source]]
    queued: NotRequired[list[AfbwsCatalogChannelV1Source]]
    already_queued: NotRequired[list[AfbwsCatalogChannelV1Source]]
    rejected: NotRequired[list[AfbwsCatalogChannelV1Rejection]]
    source: AfbwsCatalogChannelV1Source
    state: Literal["done", "failed"]
    finished_at: str
    received: NotRequired[int | None]
    summary: NotRequired[str | None]
    error: NotRequired[str | None]
    revision: NotRequired[int | None]
    states: NotRequired[list[AfbwsCatalogChannelV1SourceStatus]]


AfbwsCatalogChannelV1Refresh: TypeAlias = (
    AfbwsCatalogChannelV1Refresh1
    | AfbwsCatalogChannelV1Refresh2
    | AfbwsCatalogChannelV1Refresh3
)


class AfbwsCatalogChannelV1RefreshResult(TypedDict):
    source: AfbwsCatalogChannelV1Source
    state: Literal["done", "failed"]
    finished_at: str
    received: NotRequired[int | None]
    summary: NotRequired[str | None]
    error: NotRequired[str | None]
    revision: NotRequired[int | None]


class AfbwsCatalogChannelV1Rejection(TypedDict):
    source: AfbwsCatalogChannelV1Source
    code: Literal["source_unavailable", "forbidden"]
    message: NotRequired[str]


class AfbwsCatalogChannelV1SectionBoard(TypedDict):
    board: str
    title: str
    currency: str | None
    distressed: bool
    instruments: int


class AfbwsCatalogChannelV1SectionDataset(TypedDict):
    dataset: str
    enabled: bool


class AfbwsCatalogChannelV1SectionRow(TypedDict):
    section: str
    title: str
    datasets: list[AfbwsCatalogChannelV1SectionDataset]
    control_keys: list[AfbwsCommonV1InstrumentKey]
    boards: list[AfbwsCatalogChannelV1SectionBoard]


class AfbwsCatalogChannelV1SectionUpdate(TypedDict):
    """
    A list that is sent replaces the stored one; an omitted list is left unchanged.
    """

    section: str
    datasets: NotRequired[list[Dataset]]
    control_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


class AfbwsCatalogChannelV1Sections1(TypedDict):
    """
    Request with only `request_id`: read. With `base_revision` (the catalog revision): write, at least one of `update`, `add_boards`, `delete_boards`; applied in that order, all or nothing, only what is named in `delete_boards` is deleted. Response (read and write alike): `revision` and `sections[]`. Errors: `conflict` (stale revision, `details.catalog_revision`), `not_found` (no such section or board), `source_unavailable` (ISS did not answer, `details.source`), `validation_error` (a rule is broken, e.g. the board cannot be deleted; the reason is in `message`). Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.sections.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: NotRequired[int]
    update: NotRequired[list[AfbwsCatalogChannelV1SectionUpdate]]
    add_boards: NotRequired[list[AfbwsCatalogChannelV1BoardAdd]]
    delete_boards: NotRequired[list[AfbwsCatalogChannelV1BoardRef]]
    revision: NotRequired[int]
    sections: NotRequired[list[AfbwsCatalogChannelV1SectionRow]]


class AfbwsCatalogChannelV1Sections2(TypedDict):
    """
    Request with only `request_id`: read. With `base_revision` (the catalog revision): write, at least one of `update`, `add_boards`, `delete_boards`; applied in that order, all or nothing, only what is named in `delete_boards` is deleted. Response (read and write alike): `revision` and `sections[]`. Errors: `conflict` (stale revision, `details.catalog_revision`), `not_found` (no such section or board), `source_unavailable` (ISS did not answer, `details.source`), `validation_error` (a rule is broken, e.g. the board cannot be deleted; the reason is in `message`). Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.sections.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: int
    update: list[AfbwsCatalogChannelV1SectionUpdate]
    add_boards: NotRequired[list[AfbwsCatalogChannelV1BoardAdd]]
    delete_boards: NotRequired[list[AfbwsCatalogChannelV1BoardRef]]
    revision: NotRequired[int]
    sections: NotRequired[list[AfbwsCatalogChannelV1SectionRow]]


class AfbwsCatalogChannelV1Sections3(TypedDict):
    """
    Request with only `request_id`: read. With `base_revision` (the catalog revision): write, at least one of `update`, `add_boards`, `delete_boards`; applied in that order, all or nothing, only what is named in `delete_boards` is deleted. Response (read and write alike): `revision` and `sections[]`. Errors: `conflict` (stale revision, `details.catalog_revision`), `not_found` (no such section or board), `source_unavailable` (ISS did not answer, `details.source`), `validation_error` (a rule is broken, e.g. the board cannot be deleted; the reason is in `message`). Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.sections.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: int
    update: NotRequired[list[AfbwsCatalogChannelV1SectionUpdate]]
    add_boards: list[AfbwsCatalogChannelV1BoardAdd]
    delete_boards: NotRequired[list[AfbwsCatalogChannelV1BoardRef]]
    revision: NotRequired[int]
    sections: NotRequired[list[AfbwsCatalogChannelV1SectionRow]]


class AfbwsCatalogChannelV1Sections4(TypedDict):
    """
    Request with only `request_id`: read. With `base_revision` (the catalog revision): write, at least one of `update`, `add_boards`, `delete_boards`; applied in that order, all or nothing, only what is named in `delete_boards` is deleted. Response (read and write alike): `revision` and `sections[]`. Errors: `conflict` (stale revision, `details.catalog_revision`), `not_found` (no such section or board), `source_unavailable` (ISS did not answer, `details.source`), `validation_error` (a rule is broken, e.g. the board cannot be deleted; the reason is in `message`). Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.sections.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: int
    update: NotRequired[list[AfbwsCatalogChannelV1SectionUpdate]]
    add_boards: NotRequired[list[AfbwsCatalogChannelV1BoardAdd]]
    delete_boards: list[AfbwsCatalogChannelV1BoardRef]
    revision: NotRequired[int]
    sections: NotRequired[list[AfbwsCatalogChannelV1SectionRow]]


class AfbwsCatalogChannelV1Sections5(TypedDict):
    """
    Request with only `request_id`: read. With `base_revision` (the catalog revision): write, at least one of `update`, `add_boards`, `delete_boards`; applied in that order, all or nothing, only what is named in `delete_boards` is deleted. Response (read and write alike): `revision` and `sections[]`. Errors: `conflict` (stale revision, `details.catalog_revision`), `not_found` (no such section or board), `source_unavailable` (ISS did not answer, `details.source`), `validation_error` (a rule is broken, e.g. the board cannot be deleted; the reason is in `message`). Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.sections.v1"]
    request_id: AfbwsCommonV1RequestId
    base_revision: NotRequired[int]
    update: NotRequired[list[AfbwsCatalogChannelV1SectionUpdate]]
    add_boards: NotRequired[list[AfbwsCatalogChannelV1BoardAdd]]
    delete_boards: NotRequired[list[AfbwsCatalogChannelV1BoardRef]]
    revision: int
    sections: list[AfbwsCatalogChannelV1SectionRow]


AfbwsCatalogChannelV1Sections: TypeAlias = (
    AfbwsCatalogChannelV1Sections1
    | AfbwsCatalogChannelV1Sections2
    | AfbwsCatalogChannelV1Sections3
    | AfbwsCatalogChannelV1Sections4
    | AfbwsCatalogChannelV1Sections5
)


class AfbwsCatalogChannelV1Set(TypedDict):
    """
    `type` is decided on create (default `asset`); on update it must equal the stored one. A set of type `asset` carries `asset_ids[]`, of type `instrument` carries `instrument_keys[]`; the list, when present, is the WHOLE composition in its final order.
    """

    id: str
    name: str
    type: NotRequired[Literal["asset", "instrument"]]
    visibility_tier: NotRequired[Literal["manager", "user", "guest"]]
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsCatalogChannelV1FavoriteColor | None]
    asset_ids: NotRequired[list[str]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


class AfbwsCatalogChannelV1Snapshot1(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): the state the asset manager edits — ordered collections, global sets, assets with their members, and ONLY the listings / derivatives referenced by assets and global instrument sets (unassigned listings are found through `symbols`). `revision` is the `base_revision` for `commit`. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.snapshot.v1"]
    request_id: AfbwsCommonV1RequestId
    revision: NotRequired[int]
    collections: NotRequired[list[AfbwsCatalogChannelV1Collection]]
    sets: NotRequired[list[AfbwsCatalogChannelV1Set]]
    assets: NotRequired[list[AfbwsCatalogChannelV1SnapshotAsset]]
    listings: NotRequired[list[AfbwsCatalogChannelV1Listing]]
    derivatives: NotRequired[list[AfbwsCatalogChannelV1Derivative]]
    sources: NotRequired[list[AfbwsCatalogChannelV1SourceStatus]]


class AfbwsCatalogChannelV1Snapshot2(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): the state the asset manager edits — ordered collections, global sets, assets with their members, and ONLY the listings / derivatives referenced by assets and global instrument sets (unassigned listings are found through `symbols`). `revision` is the `base_revision` for `commit`. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.snapshot.v1"]
    request_id: AfbwsCommonV1RequestId
    revision: int
    collections: list[AfbwsCatalogChannelV1Collection]
    sets: list[AfbwsCatalogChannelV1Set]
    assets: list[AfbwsCatalogChannelV1SnapshotAsset]
    listings: list[AfbwsCatalogChannelV1Listing]
    derivatives: list[AfbwsCatalogChannelV1Derivative]
    sources: list[AfbwsCatalogChannelV1SourceStatus]


AfbwsCatalogChannelV1Snapshot: TypeAlias = (
    AfbwsCatalogChannelV1Snapshot1 | AfbwsCatalogChannelV1Snapshot2
)


class AfbwsCatalogChannelV1SnapshotAsset(TypedDict):
    id: str
    name: str
    collection_id: str | None
    members: list[AfbwsCatalogChannelV1MemberExisting]


AfbwsCatalogChannelV1Source: TypeAlias = Literal["moex", "finam"]


class AfbwsCatalogChannelV1SourceStatus(TypedDict):
    source: AfbwsCatalogChannelV1Source
    title: str
    available: bool
    state: str
    pending: bool
    last_refresh_at: NotRequired[str | None]
    last_error: NotRequired[str | None]
    symbols: NotRequired[int | None]
    listings: NotRequired[int | None]
    unlinked: NotRequired[int | None]


class AfbwsCatalogChannelV1Support1(TypedDict):
    """
    Request: only `request_id`. Response: `sources` — for each source a dictionary MIC -> categories (`market` values of `symbols`) built from the source's own catalog (Finam: the mirror's active symbols; MOEX: the pool). MOEX is a single exchange (`MISX`). A source that is unavailable is absent. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.support.v1"]
    request_id: AfbwsCommonV1RequestId
    sources: NotRequired[
        dict[
            Literal["moex", "finam"],
            dict[str, list[Literal["stock", "currency", "index", "futures", "other"]]],
        ]
    ]


class AfbwsCatalogChannelV1Support2(TypedDict):
    """
    Request: only `request_id`. Response: `sources` — for each source a dictionary MIC -> categories (`market` values of `symbols`) built from the source's own catalog (Finam: the mirror's active symbols; MOEX: the pool). MOEX is a single exchange (`MISX`). A source that is unavailable is absent. Manager only.
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.support.v1"]
    request_id: AfbwsCommonV1RequestId
    sources: dict[
        Literal["moex", "finam"],
        dict[str, list[Literal["stock", "currency", "index", "futures", "other"]]],
    ]


AfbwsCatalogChannelV1Support: TypeAlias = (
    AfbwsCatalogChannelV1Support1 | AfbwsCatalogChannelV1Support2
)


class AfbwsCatalogChannelV1SymbolRow(TypedDict):
    ref: str
    kind: Literal["listing", "derivative"]
    ticker: str
    name: str
    market: Literal["stock", "currency", "index", "futures", "other"]
    mic: NotRequired[str | None]
    archived: bool
    in_catalog: NotRequired[AfbwsCommonV1InstrumentKey | None]
    addable: bool
    reason: NotRequired[Literal["unsupported_type", "archived"] | None]


class AfbwsCatalogChannelV1Symbols1(TypedDict):
    """
    ONE operation for both sources, answered only from the source's own catalog (Finam: the `finam.db` mirror, MOEX: the pool snapshot) — the broker / exchange is never called. Request: `source`, optional `query` (symbol or name, case-insensitive), `mic`, `kind`, `market`, `include_archived`, `unassigned` (server-side, over the stored state), `limit` (1..100, default 50) and `offset` (default 0): a window of `limit` rows starting at `offset` of the filtered list. Response: `source`, `total` (rows in the whole filtered list), `offset`, `fetched_at`, `items[]` (<=100).
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.symbols.v1"]
    request_id: AfbwsCommonV1RequestId
    source: AfbwsCatalogChannelV1Source
    query: NotRequired[str]
    kind: NotRequired[Literal["listing", "derivative"]]
    market: NotRequired[Literal["stock", "currency", "index", "futures", "other"]]
    include_archived: NotRequired[bool]
    unassigned: NotRequired[bool]
    limit: NotRequired[int]
    total: NotRequired[int]
    fetched_at: NotRequired[str | None]
    items: NotRequired[list[AfbwsCatalogChannelV1SymbolRow]]
    offset: NotRequired[int]
    mic: NotRequired[str]


class AfbwsCatalogChannelV1Symbols2(TypedDict):
    """
    ONE operation for both sources, answered only from the source's own catalog (Finam: the `finam.db` mirror, MOEX: the pool snapshot) — the broker / exchange is never called. Request: `source`, optional `query` (symbol or name, case-insensitive), `mic`, `kind`, `market`, `include_archived`, `unassigned` (server-side, over the stored state), `limit` (1..100, default 50) and `offset` (default 0): a window of `limit` rows starting at `offset` of the filtered list. Response: `source`, `total` (rows in the whole filtered list), `offset`, `fetched_at`, `items[]` (<=100).
    """

    channel: Literal["catalog"]
    schema: Literal["afbws.catalog.symbols.v1"]
    request_id: AfbwsCommonV1RequestId
    source: AfbwsCatalogChannelV1Source
    query: NotRequired[str]
    kind: NotRequired[Literal["listing", "derivative"]]
    market: NotRequired[Literal["stock", "currency", "index", "futures", "other"]]
    include_archived: NotRequired[bool]
    unassigned: NotRequired[bool]
    limit: NotRequired[int]
    total: int
    fetched_at: str | None
    items: list[AfbwsCatalogChannelV1SymbolRow]
    offset: int
    mic: NotRequired[str]


AfbwsCatalogChannelV1Symbols: TypeAlias = (
    AfbwsCatalogChannelV1Symbols1 | AfbwsCatalogChannelV1Symbols2
)


AfbwsCatalogChannelV1Root: TypeAlias = (
    AfbwsCatalogChannelV1Snapshot
    | AfbwsCatalogChannelV1Symbols
    | AfbwsCatalogChannelV1Support
    | AfbwsCatalogChannelV1Commit
    | AfbwsCatalogChannelV1Refresh
    | AfbwsCatalogChannelV1Sections
    | AfbwsCatalogChannelV1Boards
    | AfbwsCatalogChannelV1Error
)


AfbwsCommonV1ErrorCode: TypeAlias = Literal[
    "not_found",
    "invalid_schema",
    "invalid_channel",
    "validation_error",
    "conflict",
    "internal_error",
    "forbidden",
    "bf_offline",
    "unsupported_action",
    "not_paired",
    "superseded",
    "busy",
    "not_supported",
    "limit",
]


AfbwsCommonV1InstrumentKey: TypeAlias = str


AfbwsBondsChannelV1ScreenerRow: TypeAlias = tuple[
    AfbwsCommonV1InstrumentKey,
    AfbwsBondsChannelV1Secid,
    str,
    AfbwsBondsChannelV1Category,
    AfbwsBondsChannelV1Faceunit,
    AfbwsBondsChannelV1CouponKind,
    float | None,
    str | None,
    float | None,
    AfbwsBondsChannelV1ScreenerRowItem,
    AfbwsBondsChannelV1ScreenerRowItem1,
    AfbwsBondsChannelV1ScreenerRowItem1,
    AfbwsBondsChannelV1ScreenerRowItem1,
    AfbwsBondsChannelV1RedemptionKind,
    bool,
    AfbwsBondsChannelV1ScreenerRowItem1,
    bool,
    bool,
    Literal[0, 1, 2] | None,
    int | None,
    int | None,
    float | None,
    float | None,
    Literal["ytm", "yto"] | None,
    float | None,
    int | None,
    float | None,
    float | None,
    float | None,
    float | None,
    int | None,
]


"""
One bond: values in the order of `columns`. Market columns (`price_pct`, `ytm`, `ytm_kind`, `current_yield`, `duration_days`, `accint`, `value_today`) are null without a quote; `value_avg`/`numtrades_avg` are null while the liquidity store is empty; the issuer rating of the row is taken from the `emitters` dictionary by `emitter_id`. `coupon_percent` is a single number: for a floater on the key rate/RUONIA without its own percent it is the base rate + `coupon_spread_pct` (null while the base rate is unknown). `days_to_event` — whole days to the nearest maturity/put/call, null for a perpetual bond with no event.
"""


AfbwsCommonV1RequestId: TypeAlias = str


AccessV1Stats = TypedDict(
    "AccessV1Stats",
    {
        "channel": Literal["access"],
        "schema": Literal["afbws.access.stats.v1"],
        "request_id": AfbwsCommonV1RequestId,
        "from": str,
        "to": str,
        "weeks": NotRequired[list[AccessV1StatsWeek]],
        "days": NotRequired[list[AccessV1StatsDay]],
        "capabilities": NotRequired[list[AccessV1CapabilityLabel]],
    },
)


AccessChannelV1Message: TypeAlias = (
    AccessV1UsersList
    | AccessV1UsersAdd
    | AccessV1UsersSet
    | AccessV1UsersDelete
    | AfbwsAccessChannelV1UsersBlock
    | AfbwsAccessChannelV1UsersTransfer
    | AccessV1TrialStart
    | AccessV1PolicyGet
    | AccessV1PolicySet
    | AccessV1TiersGet
    | AccessV1TiersSet
    | AccessV1GroupsGet
    | AccessV1GroupsSet
    | AccessV1Stats
    | AccessV1Denied
    | AccessV1Error
)


AfbwsAccountChannelV2Journal = TypedDict(
    "AfbwsAccountChannelV2Journal",
    {
        "channel": Literal["account"],
        "schema": Literal["afbws.account.journal.v2"],
        "request_id": NotRequired[AfbwsCommonV1RequestId],
        "from": NotRequired[str],
        "to": NotRequired[str],
        "items": NotRequired[list[AfbwsAccountChannelV2JournalItem]],
    },
)


AccountChannelV2Message: TypeAlias = (
    AccountV2List
    | AccountV2Broker
    | AfbwsAccountChannelV2Cash
    | AfbwsAccountChannelV2Set
    | AfbwsAccountChannelV2Delete
    | AfbwsAccountChannelV2Reconcile
    | AfbwsAccountChannelV2Bind
    | AfbwsAccountChannelV2Ledger
    | AfbwsAccountChannelV2Journal
    | AccountV2Error
)


AfbwsCommonV1Root: TypeAlias = Any


class AfbwsDealChannelV2Events(TypedDict):
    """
    Request: `deal_id`; `request_id` is required. Response (same `request_id`): `deal_id`, `events[]` in order of occurrence, each an eventItem. An unknown or foreign deal is `afbws.deal.error.v2` with `code: not_found`. Hidden deals of the owner are served too. No server push (live events come as `afbws.deal.event.v2`).
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.events.v2"]
    request_id: AfbwsCommonV1RequestId
    deal_id: DealV2Id
    events: NotRequired[list[DealV2EventItem]]


class AfbwsDealChannelV2OrderRejectedData(TypedDict):
    """
    A rejection may come before the order got an id (e.g. a virtual account posting refused for insufficient funds): then `order_id`, `side`, `role`, `quantity` are absent and `condition_id` names the leg. `order_id` keeps the form of the other order events (for a broker account, BF's client_order_id).
    """

    order_id: NotRequired[str]
    side: NotRequired[DealV2OrderSide]
    role: NotRequired[DealV2OrderRole]
    quantity: NotRequired[int]
    price: NotRequired[str | None]
    status: DealV2OrderEventStatus
    at: NotRequired[str]
    leg_index: NotRequired[int]
    condition_id: NotRequired[str]
    code: NotRequired[str]
    message: NotRequired[str]


class AfbwsGpChannelV2DatasetDelete(TypedDict):
    """
    Request: `ids[]`. Deleting one's own shadow (a reset to the shared style) is allowed to any user; deleting a shared series is staff only (`forbidden` per id otherwise) and removes its shadows too; a non-empty group cannot be deleted (`conflict`); a series referenced by a shared preset or by any alarm/plan/deal condition cannot be deleted (`conflict`, the message carries the number of references); unknown id: `not_found`; a dataset still referenced by a preset may be refused with `conflict`, as decided by the server. Response (same `request_id`): `ids[]` actually removed + `rejected[]`. Push (no `request_id`): a shared dataset deleted by staff to everyone, a deleted shadow to its owner only (`ids[]`, `rejected` not allowed).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.dataset.delete.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: list[Id]
    rejected: NotRequired[list[GpV2DatasetRejection]]


class AfbwsGpChannelV2DatasetList(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): `items[]` — a regular user gets the shared nodes (series and groups) plus their own shadows (`scope: personal`, no `field`, `parent_id` = a shared series, own `id`: the personal style, readers take `field`/`unit` — and `name` when the shadow has none — from the parent series); staff additionally get their own series and groups (`scope: personal`, visible to the author only). The tree is built by `parent_id`.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.dataset.list.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[GpV2Dataset]]


class AfbwsGpChannelV2DatasetSet(TypedDict):
    """
    Request: upsert by `id`, batched. The row kind is told by the data (see gp.v2.json `$defs/dataset`): series (`field` set), group (no `field`), shadow (no `field`, `scope: personal`, `parent_id` = a shared series). `scope: personal`: any user, but only as a shadow (own `id`, `parent_id` = an EXISTING shared series, a style of the same kind, at most one shadow per series; otherwise `validation_error`); a personal series or group is staff only (`forbidden` for a regular user). `scope: shared`: staff only (`forbidden` otherwise), including publishing a staff series for everyone. Tree rules (`validation_error`): the parent of a series or a group is a group, no cycles, a shared row cannot have a personal group as parent; `field` of an existing series cannot be changed; `name` is required for a series and a group. Validation per item (violation = rejected with `validation_error`): `field` must exist in the registry (and `@window(N)` match the field's `window` flag and 2..`window_max_bars`); `style` must be COMPLETE and its shape must fit the kind of the series (candles: `candleStyle` — `chartType`/`upColor`/`downColor`/`volumeUpColor`/`volumeDownColor`; others: `seriesStyle` — `seriesType`/`color`/`lineWidth`/`lineStyle`) — the schema itself accepts either shape for any field; `unit` in the request is ignored, the server fills it (series only). Response (same `request_id`): applied `items[]` (possibly empty, with `unit` filled) + `rejected[]`. Push (no `request_id`): a changed SHARED dataset to every connection with this capability; a shadow or an own staff series only to the connections of its owner (full authoritative records).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.dataset.set.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[GpV2Dataset]
    rejected: NotRequired[list[GpV2DatasetRejection]]


class AfbwsGpChannelV2PresetDelete(TypedDict):
    """
    Request: `ids[]` (shared ones: staff only, otherwise rejected with `forbidden`; unknown id: `not_found`). Response (same `request_id`): `ids[]` actually removed + `rejected[]`. Push (no `request_id`): shared presets deleted by staff (`ids[]`, `rejected` not allowed).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.preset.delete.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: list[Id]
    rejected: NotRequired[list[AfbwsGpChannelV2PresetRejection]]


class AfbwsGpChannelV2PresetList(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): `items[]` — the caller's merged list (shared + personal).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.preset.list.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[GpV2Preset]]


class AfbwsGpChannelV2PresetRejection(TypedDict):
    id: str
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]


class AfbwsGpChannelV2PresetSet(TypedDict):
    """
    Request: upsert by `id`, batched. Personal presets for everyone; `scope: shared` only for staff (otherwise that item is rejected with `forbidden`). Validation per item (violation = rejected with `validation_error`) — the layout rules of `$defs/preset` in gp.v2.json: every referenced dataset (`panes.*[].dataset`) must exist, be a series (not a shadow, not a group) and be visible to the author; a shared preset may reference shared series only; at most 16 items per pane; a dataset must not repeat on one pane; items carry `visible`/`scale` only, no style. Response (same `request_id`): applied `items[]` (possibly empty) + `rejected[]`. Push (no `request_id`): changed SHARED presets to every connection with this capability (full authoritative records); personal ones are never pushed.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.preset.set.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[GpV2Preset]
    rejected: NotRequired[list[AfbwsGpChannelV2PresetRejection]]


class AfbwsInstrumentChannelV2AccountDetail(TypedDict):
    bf_id: str
    account_id: str
    status: Literal["ok", "unavailable", "error"]
    scope: NotRequired[Literal["account", "connector"]]
    broker_instrument: NotRequired[dict[str, Any]]
    error: NotRequired[Error]


class AfbwsInstrumentChannelV2AccountRef(TypedDict):
    """
    A broker account (or the virtual one) of the caller. `account_id` is what the trading parameters depend on; `bf_id` accompanies it while an account id is unique only within a connector.
    """

    bf_id: str
    account_id: str


class AfbwsInstrumentChannelV2Asset(TypedDict):
    id: str
    name: str
    collection_id: str | None
    members: list[AfbwsInstrumentChannelV2Member]


class AfbwsInstrumentChannelV2Catalog1(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): what the caller may see — ordered `collections`, `sets` (global sets published for the caller's tier plus the caller's own `personal` ones, in display order), `assets` with members, the active `listings` the caller may see and the `derivatives` axis. Completeness is applied by the backend from the caller's role (a manager also sees unassigned assets). `revision` is the global catalog revision (`catalog_revision` of `sets`), `user_revision` the revision of the caller's personal sets aggregate. Any authenticated caller.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.catalog.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    revision: NotRequired[int]
    user_revision: NotRequired[int]
    collections: NotRequired[list[AfbwsInstrumentChannelV2Collection]]
    sets: NotRequired[list[AfbwsInstrumentChannelV2Set]]
    assets: NotRequired[list[AfbwsInstrumentChannelV2Asset]]
    listings: NotRequired[list[AfbwsInstrumentChannelV2InstrumentCard]]
    derivatives: NotRequired[list[AfbwsInstrumentChannelV2Derivative]]


class AfbwsInstrumentChannelV2Catalog2(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): what the caller may see — ordered `collections`, `sets` (global sets published for the caller's tier plus the caller's own `personal` ones, in display order), `assets` with members, the active `listings` the caller may see and the `derivatives` axis. Completeness is applied by the backend from the caller's role (a manager also sees unassigned assets). `revision` is the global catalog revision (`catalog_revision` of `sets`), `user_revision` the revision of the caller's personal sets aggregate. Any authenticated caller.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.catalog.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    revision: int
    user_revision: int
    collections: list[AfbwsInstrumentChannelV2Collection]
    sets: list[AfbwsInstrumentChannelV2Set]
    assets: list[AfbwsInstrumentChannelV2Asset]
    listings: list[AfbwsInstrumentChannelV2InstrumentCard]
    derivatives: list[AfbwsInstrumentChannelV2Derivative]


AfbwsInstrumentChannelV2Catalog: TypeAlias = (
    AfbwsInstrumentChannelV2Catalog1 | AfbwsInstrumentChannelV2Catalog2
)


class AfbwsInstrumentChannelV2Collection(TypedDict):
    """
    A node of the category tree; its position in `collections[]` is the display order. `asset_ids` is the ordered composition (assets filed into it).
    """

    id: str
    name: str
    parent_id: NotRequired[str | None]
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsInstrumentChannelV2FavoriteColor | None]
    asset_ids: list[str]


class AfbwsInstrumentChannelV2Derivative(TypedDict):
    code: str
    kind: Literal["perpetual", "series", "options"]
    name: str
    underlying_key: NotRequired[AfbwsCommonV1InstrumentKey | None]
    source: str


class AfbwsInstrumentChannelV2Detail1(TypedDict):
    """
    Request: `instrument_key` and optionally `accounts[]` to narrow the answer; by default ALL accounts of the caller, the virtual one included. The tradeplan editor asks once when it opens (and when the instrument changes) and picks the selected account from `items[]`. Response (same `request_id`): `items[]` — one entry per account; a failure of one account is that entry's `status`/`error`, the others are unaffected. A whole-request error (`not_found` for an unknown key, `forbidden`, `unavailable` when there are no accounts) is `afbws.instrument.error.v2`. Any authenticated caller.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.detail.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_key: AfbwsCommonV1InstrumentKey
    accounts: NotRequired[list[AfbwsInstrumentChannelV2AccountRef]]
    items: NotRequired[list[AfbwsInstrumentChannelV2AccountDetail]]


class AfbwsInstrumentChannelV2Detail2(TypedDict):
    """
    Request: `instrument_key` and optionally `accounts[]` to narrow the answer; by default ALL accounts of the caller, the virtual one included. The tradeplan editor asks once when it opens (and when the instrument changes) and picks the selected account from `items[]`. Response (same `request_id`): `items[]` — one entry per account; a failure of one account is that entry's `status`/`error`, the others are unaffected. A whole-request error (`not_found` for an unknown key, `forbidden`, `unavailable` when there are no accounts) is `afbws.instrument.error.v2`. Any authenticated caller.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.detail.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_key: AfbwsCommonV1InstrumentKey
    accounts: NotRequired[list[AfbwsInstrumentChannelV2AccountRef]]
    items: list[AfbwsInstrumentChannelV2AccountDetail]


AfbwsInstrumentChannelV2Detail: TypeAlias = (
    AfbwsInstrumentChannelV2Detail1 | AfbwsInstrumentChannelV2Detail2
)


class AfbwsInstrumentChannelV2Error(TypedDict):
    """
    `details`: `catalog_revision` / `user_revision` for `conflict`; `set_ids` / `asset_ids` / `instrument_keys` naming the rows at fault for `forbidden` / `validation_error`; `limit` for a tier-limit overflow. `not_supported`: the key is known, but the function is switched off by the instrument's traits (e.g. `detail` of a bond).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.error.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: Literal[
        "forbidden",
        "invalid_schema",
        "invalid_channel",
        "unsupported_action",
        "validation_error",
        "not_found",
        "conflict",
        "bf_offline",
        "not_supported",
        "internal_error",
    ]
    message: str
    details: NotRequired[Details]


class AfbwsInstrumentChannelV2Expiration1(TypedDict):
    """
    Request: only `request_id`. Response: `items[]` nearest expiration first. The SAME schema is the server push: a message WITHOUT `request_id` carries the caller's full current list, which REPLACES the client's copy (an empty list clears the card).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.expiration.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[AfbwsInstrumentChannelV2ExpirationNotice]]


class AfbwsInstrumentChannelV2Expiration2(TypedDict):
    """
    Request: only `request_id`. Response: `items[]` nearest expiration first. The SAME schema is the server push: a message WITHOUT `request_id` carries the caller's full current list, which REPLACES the client's copy (an empty list clears the card).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.expiration.v2"]
    request_id: AfbwsCommonV1RequestId
    items: list[AfbwsInstrumentChannelV2ExpirationNotice]


class AfbwsInstrumentChannelV2Expiration3(TypedDict):
    """
    Request: only `request_id`. Response: `items[]` nearest expiration first. The SAME schema is the server push: a message WITHOUT `request_id` carries the caller's full current list, which REPLACES the client's copy (an empty list clears the card).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.expiration.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[AfbwsInstrumentChannelV2ExpirationNotice]


AfbwsInstrumentChannelV2Expiration: TypeAlias = (
    AfbwsInstrumentChannelV2Expiration1
    | AfbwsInstrumentChannelV2Expiration2
    | AfbwsInstrumentChannelV2Expiration3
)


class AfbwsInstrumentChannelV2ExpirationCandidate(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    ticker: str
    expiration: str
    shortname: NotRequired[str]


class AfbwsInstrumentChannelV2ExpirationNotice(TypedDict):
    """
    One expiring contract the caller uses, ready for the replace card (computed by the server). `ticker` is display only.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    ticker: str
    shortname: NotRequired[str]
    expiration: str
    days_left: int
    usage: AfbwsInstrumentChannelV2ExpirationUsage
    candidates: list[AfbwsInstrumentChannelV2ExpirationCandidate]


class AfbwsInstrumentChannelV2ExpirationUsage(TypedDict):
    alarms: int
    primitives: int
    sets: int
    favorites: int


AfbwsInstrumentChannelV2FavoriteColor: TypeAlias = Literal[
    "yellow", "red", "blue", "green", "gray", "orange", "cyan", "purple", "pink", "teal"
]


class AfbwsInstrumentChannelV2FavoriteEntry(TypedDict):
    kind: Literal["instrument", "asset"]
    key: str
    color: AfbwsInstrumentChannelV2FavoriteColor


class AfbwsInstrumentChannelV2FavoriteRef(TypedDict):
    """
    `key` is an `instrument_key` for kind `instrument` (any class: a bond is an ordinary instrument, its key is `MISX:<board>:<secid>`) and an `asset_id` for kind `asset`. The capability `bonds` is checked by the instrument's `class`: `paint` (`mark`/`unmark`/`order`) with a ref that resolves to a bond from a connection without it is refused with `forbidden`, and bond entries are returned in `favorites` only to connections with `bonds` (without it they stay stored, just not sent).
    """

    kind: Literal["instrument", "asset"]
    key: str


class AfbwsInstrumentChannelV2Favorites(TypedDict):
    """
    Request: only `request_id`. Response: `favorites` in display order (array position is the order); entries of both kinds (`instrument`, `asset`) share ONE order; a bond is an `instrument` entry keyed by its `instrument_key`. Entries that are bonds are returned only to connections with the capability `bonds`.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.favorites.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    favorites: NotRequired[list[AfbwsInstrumentChannelV2FavoriteEntry]]


class AfbwsInstrumentChannelV2Lookup1(TypedDict):
    """
    Request: `instrument_keys[]` (1..100, unique). Response (same `request_id`): `items[]` — cards of the keys that were found and are visible to the caller; `missing[]` — a refusal PER KEY (`not_found`: unknown key; `forbidden`: the key exists but the caller may not see it, e.g. a bond without the capability `bonds`), the other keys are still returned. Visibility is the class policy WITHOUT regard to `lifecycle`: an archived instrument (expired contract of a visible asset) is returned with `lifecycle: archived`. Used by the frontend to open an instrument that is not in the `catalog` snapshot. Any authenticated caller.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.lookup.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_keys: list[AfbwsCommonV1InstrumentKey]
    items: NotRequired[list[AfbwsInstrumentChannelV2InstrumentCard]]
    missing: NotRequired[list[AfbwsInstrumentChannelV2LookupMissing]]


class AfbwsInstrumentChannelV2Lookup2(TypedDict):
    """
    Request: `instrument_keys[]` (1..100, unique). Response (same `request_id`): `items[]` — cards of the keys that were found and are visible to the caller; `missing[]` — a refusal PER KEY (`not_found`: unknown key; `forbidden`: the key exists but the caller may not see it, e.g. a bond without the capability `bonds`), the other keys are still returned. Visibility is the class policy WITHOUT regard to `lifecycle`: an archived instrument (expired contract of a visible asset) is returned with `lifecycle: archived`. Used by the frontend to open an instrument that is not in the `catalog` snapshot. Any authenticated caller.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.lookup.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    items: list[AfbwsInstrumentChannelV2InstrumentCard]
    missing: list[AfbwsInstrumentChannelV2LookupMissing]


AfbwsInstrumentChannelV2Lookup: TypeAlias = (
    AfbwsInstrumentChannelV2Lookup1 | AfbwsInstrumentChannelV2Lookup2
)


class AfbwsInstrumentChannelV2LookupMissing(TypedDict):
    """
    A key that `lookup` did not return.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    code: Literal["not_found", "forbidden"]


class AfbwsInstrumentChannelV2Member(TypedDict):
    """
    One ordered member of an asset: `listing` (ref = instrument_key) or `derivative` (ref = derivative code `MIC:CODE`).
    """

    kind: Literal["listing", "derivative"]
    ref: str


class AfbwsInstrumentChannelV2Paint(TypedDict):
    """
    No CAS: `mark` (paint or repaint), `unmark` (idempotent removal) and `order` (REPLACES the whole display order; refs of kind `instrument`/`asset`) are idempotent. A ref that resolves to a bond (kind `instrument`, `key` = the bond's `instrument_key`) requires the capability `bonds`, otherwise the request is refused with `forbidden`; an unknown `instrument_key` in `mark` is a `validation_error`. Request: any of `mark`/`unmark`/`order`. Response: `marked`/`unmarked`/`order` — only the sections that were present in the request; `unmarked` lists only refs that really were favorites. A response is recognised by `marked`/`unmarked`; an `order`-only request and its echo have the same shape.
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.paint.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    mark: NotRequired[list[AfbwsInstrumentChannelV2FavoriteEntry]]
    unmark: NotRequired[list[AfbwsInstrumentChannelV2FavoriteRef]]
    order: NotRequired[list[AfbwsInstrumentChannelV2FavoriteRef]]
    marked: NotRequired[list[AfbwsInstrumentChannelV2FavoriteEntry]]
    unmarked: NotRequired[list[AfbwsInstrumentChannelV2FavoriteRef]]


class AfbwsInstrumentChannelV2Replace1(TypedDict):
    """
    Request: `from_key`, `to_key` (an ACTIVE contract of the same derivative) and optional `kinds` (default all four). Prices and levels are never adjusted. Partial results are normal: what could not be moved is in `rejected[]`. Idempotent. Response: the same keys plus `replaced` (counts), `rejected[]` and the refreshed `items[]` (as a fresh `expiration`).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.replace.v2"]
    request_id: AfbwsCommonV1RequestId
    from_key: AfbwsCommonV1InstrumentKey
    to_key: AfbwsCommonV1InstrumentKey
    kinds: NotRequired[list[AfbwsInstrumentChannelV2ReplaceKind]]
    replaced: NotRequired[AfbwsInstrumentChannelV2ExpirationUsage]
    rejected: NotRequired[list[AfbwsInstrumentChannelV2ReplaceRejection]]
    items: NotRequired[list[AfbwsInstrumentChannelV2ExpirationNotice]]


class AfbwsInstrumentChannelV2Replace2(TypedDict):
    """
    Request: `from_key`, `to_key` (an ACTIVE contract of the same derivative) and optional `kinds` (default all four). Prices and levels are never adjusted. Partial results are normal: what could not be moved is in `rejected[]`. Idempotent. Response: the same keys plus `replaced` (counts), `rejected[]` and the refreshed `items[]` (as a fresh `expiration`).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.replace.v2"]
    request_id: AfbwsCommonV1RequestId
    from_key: AfbwsCommonV1InstrumentKey
    to_key: AfbwsCommonV1InstrumentKey
    kinds: NotRequired[list[AfbwsInstrumentChannelV2ReplaceKind]]
    replaced: AfbwsInstrumentChannelV2ExpirationUsage
    rejected: list[AfbwsInstrumentChannelV2ReplaceRejection]
    items: list[AfbwsInstrumentChannelV2ExpirationNotice]


AfbwsInstrumentChannelV2Replace: TypeAlias = (
    AfbwsInstrumentChannelV2Replace1 | AfbwsInstrumentChannelV2Replace2
)


AfbwsInstrumentChannelV2ReplaceKind: TypeAlias = Literal[
    "alarms", "primitives", "sets", "favorites"
]


class AfbwsInstrumentChannelV2ReplaceRejection(TypedDict):
    kind: AfbwsInstrumentChannelV2ReplaceKind
    id: str
    code: Literal[
        "not_found", "validation_error", "conflict", "forbidden", "internal_error"
    ]
    message: NotRequired[str]


class AfbwsInstrumentChannelV2Set(TypedDict):
    """
    A named set of assets (`asset_ids[]`) or of instruments (`instrument_keys[]`), by `type`; exactly the list of its own type is present, always the WHOLE composition in display order. `type` is decided on create and cannot change afterwards.
    """

    id: str
    name: str
    type: Literal["asset", "instrument"]
    visibility: AfbwsInstrumentChannelV2Visibility
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsInstrumentChannelV2FavoriteColor | None]
    asset_ids: NotRequired[list[str]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


class AfbwsInstrumentChannelV2SetEdit(TypedDict):
    """
    A set inside `sets` (request / response). Request: `type` (default `asset` on create; on update must equal the stored one) and `visibility` (default `personal` on create; unchanged on update) are optional; the composition list of the set's own type, when present, is the WHOLE composition in final order. Response: every field of `set` is present.
    """

    id: str
    name: str
    type: NotRequired[Literal["asset", "instrument"]]
    visibility: NotRequired[AfbwsInstrumentChannelV2Visibility]
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsInstrumentChannelV2FavoriteColor | None]
    asset_ids: NotRequired[list[str]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


class AfbwsInstrumentChannelV2Sets1(TypedDict):
    """
    ONE command for all authenticated callers; the only difference between a user and a manager is the `visibility` of the set, checked by the backend. Request: `sets[]` — upsert by `id`, each with its WHOLE composition in final order (omit the list to leave a set's composition untouched); the order of `sets[]` is the display order of the sets (personal ones and global ones are ordered separately); `remove_sets[]` — ids to delete. `visibility` `personal` (default for a new set) is open to everybody within the tier limit `max_sets`; `guest|user|manager` (global set) is manager-only (`forbidden`, `details.set_ids`). A set keeps its scope: switching between `personal` and a global visibility is `validation_error`. CAS: `user_revision` guards the personal sets, `catalog_revision` the global ones; each is required when the request touches that area (stale -> `conflict` with the current revisions in `details`). The request is atomic: if anything is rejected nothing is applied. Response (same `request_id`): both revisions and `sets[]` — the caller's visible sets after the change, in display order (same form as `catalog.sets`).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.sets.v2"]
    request_id: AfbwsCommonV1RequestId
    user_revision: NotRequired[int]
    catalog_revision: NotRequired[int]
    sets: NotRequired[list[AfbwsInstrumentChannelV2SetEdit]]
    remove_sets: NotRequired[list[str]]
    applied: NotRequired[Literal[True]]


class AfbwsInstrumentChannelV2Sets2(TypedDict):
    """
    ONE command for all authenticated callers; the only difference between a user and a manager is the `visibility` of the set, checked by the backend. Request: `sets[]` — upsert by `id`, each with its WHOLE composition in final order (omit the list to leave a set's composition untouched); the order of `sets[]` is the display order of the sets (personal ones and global ones are ordered separately); `remove_sets[]` — ids to delete. `visibility` `personal` (default for a new set) is open to everybody within the tier limit `max_sets`; `guest|user|manager` (global set) is manager-only (`forbidden`, `details.set_ids`). A set keeps its scope: switching between `personal` and a global visibility is `validation_error`. CAS: `user_revision` guards the personal sets, `catalog_revision` the global ones; each is required when the request touches that area (stale -> `conflict` with the current revisions in `details`). The request is atomic: if anything is rejected nothing is applied. Response (same `request_id`): both revisions and `sets[]` — the caller's visible sets after the change, in display order (same form as `catalog.sets`).
    """

    channel: Literal["instrument"]
    schema: Literal["afbws.instrument.sets.v2"]
    request_id: AfbwsCommonV1RequestId
    user_revision: int
    catalog_revision: int
    sets: list[AfbwsInstrumentChannelV2SetEdit]
    remove_sets: NotRequired[list[str]]
    applied: Literal[True]


AfbwsInstrumentChannelV2Sets: TypeAlias = (
    AfbwsInstrumentChannelV2Sets1 | AfbwsInstrumentChannelV2Sets2
)


AfbwsInstrumentChannelV2Root: TypeAlias = (
    AfbwsInstrumentChannelV2Catalog
    | AfbwsInstrumentChannelV2Sets
    | AfbwsInstrumentChannelV2Favorites
    | AfbwsInstrumentChannelV2Paint
    | AfbwsInstrumentChannelV2Expiration
    | AfbwsInstrumentChannelV2Replace
    | AfbwsInstrumentChannelV2Detail
    | AfbwsInstrumentChannelV2Lookup
    | AfbwsInstrumentChannelV2Error
)


class AfbwsInstrumentChannelV2Traits(TypedDict):
    """
    Which functions an instrument supports. The frontend enables buttons by traits; a request for a function the traits switch off is answered with `not_supported` (unknown key: `not_found`).
    """

    price_unit: Literal["money", "percent_of_face"]
    charts: bool
    primitives: bool
    alarms: bool
    datasets: bool
    plans: bool
    virtual_trading: bool


AfbwsInstrumentChannelV2InstrumentCard = TypedDict(
    "AfbwsInstrumentChannelV2InstrumentCard",
    {
        "instrument_key": AfbwsCommonV1InstrumentKey,
        "mic": str,
        "board": NotRequired[str | None],
        "market": str,
        "ticker": str,
        "name": str,
        "shortname": NotRequired[str | None],
        "currency": NotRequired[str | None],
        "decimals": NotRequired[int | None],
        "lot_size": NotRequired[int | None],
        "price_step": NotRequired[str | None],
        "step_price": NotRequired[str | None],
        "expiration": NotRequired[str | None],
        "isin": NotRequired[str | None],
        "derivative": NotRequired[str | None],
        "source": str,
        "class": Literal["stock", "future", "index", "currency", "bond", "option"],
        "lifecycle": Literal["active", "archived"],
        "archived_reason": str | None,
        "traits": AfbwsInstrumentChannelV2Traits,
    },
)


AfbwsInstrumentChannelV2Visibility: TypeAlias = Literal[
    "personal", "guest", "user", "manager"
]


class AfbwsMarketChannelV1DataStatus(TypedDict):
    """
    Present on a `series` message only when it is NOT a normal fresh fetch: either the `moex` source's circuit breaker was open when this was built (data served from `market_cache` only — no network at all; a `candles` table may be missing entirely since candles have no persistent cache, see AFB `backend/market/tables.py::build_series_tables_cache_only`) or AFB's freshness detector found this instrument's calendar section/kind lagging behind a live market (`backend/sources/freshness.py`) while the underlying fetch itself still nominally succeeded. Absent on `data_status` means a normal, fresh answer.
    """

    state: Literal["stale", "partial"]
    source: str
    reason: str
    since: str


class AfbwsMarketChannelV1SourceStatus(TypedDict):
    """
    Unsolicited push, no `request_id`: sent to every connection that negotiated this channel on each health-state transition of an external source (plan стабильности AFB, Этап 3 — `backend/sources/health.py`'s circuit breaker/degraded-window states) and once as a full snapshot right after this channel's first `subscribe`/`get`. Replaces the removed legacy `stream/loop_status`. `sources` lists every source AFB currently tracks (`moex`/`getcourse`); a source absent from the list has never reported a call yet — treat as "ok".
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.source_status.v1"]
    sources: list[AfbwsMarketChannelV1SourceStatusEntry]


class AfbwsMarketChannelV1SourceStatusEntry(TypedDict):
    source: str
    state: Literal["ok", "degraded", "down"]
    since: str
    reason: NotRequired[str]


AfbwsOrderChannelV1OrderId: TypeAlias = str


class AfbwsPortfolioChannelV1AccountAction1(TypedDict):
    """
    The account of a NEW portfolio in `set`; exactly one of the two forms. `{create}` — create a new bond account of the portfolio owner and link it; `{link}` — link a free account of the owner (see `accounts.free`: a bond account of the portfolio owner, neither linked nor closed; bonds of `add` that are already held on it are dropped from the candidates). Required when the portfolio is created (an unknown `id`); forbidden for an existing portfolio — the account is chosen once and never changed (the item goes to `rejected[]` with `validation_error`).
    """

    create: Create


class AfbwsPortfolioChannelV1AccountAction2(TypedDict):
    """
    The account of a NEW portfolio in `set`; exactly one of the two forms. `{create}` — create a new bond account of the portfolio owner and link it; `{link}` — link a free account of the owner (see `accounts.free`: a bond account of the portfolio owner, neither linked nor closed; bonds of `add` that are already held on it are dropped from the candidates). Required when the portfolio is created (an unknown `id`); forbidden for an existing portfolio — the account is chosen once and never changed (the item goes to `rejected[]` with `validation_error`).
    """

    link: str


AfbwsPortfolioChannelV1AccountAction: TypeAlias = (
    AfbwsPortfolioChannelV1AccountAction1 | AfbwsPortfolioChannelV1AccountAction2
)


AfbwsPortfolioChannelV1ErrorCode: TypeAlias = Literal[
    "not_found", "forbidden", "validation_error", "limit", "invalid_schema"
]


class AfbwsPortfolioChannelV1ItemRejection(TypedDict):
    """
    A refused bond of an `event`.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    reason: AfbwsPortfolioChannelV1Reason


class AfbwsPortfolioChannelV1JournalItemAccount(TypedDict):
    kind: Literal["account"]
    op: AfbwsAccountChannelV2AccountOp


class AfbwsPortfolioChannelV1JournalItemPortfolio(TypedDict):
    kind: Literal["portfolio"]
    event_id: int
    at: str
    type: str
    source: Literal["user", "system", "migration"]
    actor: Actor | None
    payload: dict[str, Any]


AfbwsPortfolioChannelV1JournalItem: TypeAlias = (
    AfbwsPortfolioChannelV1JournalItemPortfolio
    | AfbwsPortfolioChannelV1JournalItemAccount
)


AfbwsPortfolioChannelV1Kind: TypeAlias = Literal["bond"]


class AfbwsPortfolioChannelV1Marks(TypedDict):
    """
    Marks of the bonds in this portfolio. A bond has one mark: `not_interested` includes `viewed`, so a bond is in at most one of the lists. `rev` is the version of the marks; the marks are a state of the portfolio, not events of its journal.
    """

    rev: int
    viewed: list[AfbwsCommonV1InstrumentKey]
    not_interested: list[AfbwsCommonV1InstrumentKey]


class AfbwsPortfolioChannelV1MsgAccountsFree(TypedDict):
    """
    Request is an empty command. Response: `accounts` — the bond accounts of the caller that are neither linked to a portfolio nor closed, the candidates for the `{link}` action of `set`. Empty array when there are none. Response only, no push.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.accounts.free.v1"]
    request_id: AfbwsCommonV1RequestId
    accounts: NotRequired[list[Account1]]


class AfbwsPortfolioChannelV1MsgError(TypedDict):
    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: AfbwsPortfolioChannelV1ErrorCode
    message: str


class AfbwsPortfolioChannelV1MsgEvent(TypedDict):
    """
    Request: `id`, `idempotency_key` and `event` (`portfolioEvent`, one of `candidate.add`, `candidate.add_filtered`, `candidate.drop`, `mark.set`, `mark.clear`, `search.set`, `review.done`). A repeated request with the same `idempotency_key` for the same portfolio returns the result without a new journal entry. Partial success: refused bonds go to `rejected[]` with a `reason`, the others are applied. Whole-request failures: `not_found`, `forbidden` (the caller may not write the portfolio), `validation_error` (no filter for `candidate.add_filtered` / `review.done`; invalid filter), `limit` (a mass add over `bonds.max_portfolio_members` is refused whole; the message says how many bonds are over). Response (same `request_id`): `id`, `rejected` and ONE changed part, by the type of the event. `mark.set` / `mark.clear` (not written to the journal): `event_id` is null and `marks` — the marks of the portfolio with `rev`, the zone and the comparison are not recomputed. `candidate.add` / `candidate.add_filtered` / `candidate.drop`: `event_id` (the journal id of the event; unchanged when nothing was applied) and `portfolio` (`portfolioRef` after the event), no `state`. `search.set` / `review.done`: `event_id` and `state` (the zone and the comparison are recomputed only here). Pushes to the other connections: `afbws.portfolio.marks.v1` on marks, `list` on candidates, `state` on `search.set` / `review.done`. Adding a candidate starts the background preparation of the bond data.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.event.v1"]
    request_id: AfbwsCommonV1RequestId
    id: str
    idempotency_key: NotRequired[str]
    event: NotRequired[AfbwsPortfolioChannelV1PortfolioEvent]
    event_id: NotRequired[int | None]
    portfolio: NotRequired[AfbwsPortfolioChannelV1PortfolioRef]
    state: NotRequired[AfbwsPortfolioChannelV1PortfolioState]
    rejected: NotRequired[list[AfbwsPortfolioChannelV1ItemRejection]]
    marks: NotRequired[AfbwsPortfolioChannelV1Marks]


class AfbwsPortfolioChannelV1MsgJournal(TypedDict):
    """
    Request: `id`, `before` (cursor, omitted — from the newest), `limit` (1..200, omitted — the server default). Response: `items` — ONE feed from newer to older, merged by the server from the events of the portfolio (`kind: portfolio`) and the operations of the linked account (`kind: account`, only for the time the account was linked to this portfolio), and `next` — the cursor of the next page (`before` of the next request), null when the feed ends. The cursor is opaque: the client only passes it back. Unknown or foreign `user` id — `not_found`.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.journal.v1"]
    request_id: AfbwsCommonV1RequestId
    id: str
    before: NotRequired[str]
    limit: NotRequired[int]
    items: NotRequired[list[AfbwsPortfolioChannelV1JournalItem]]
    next: NotRequired[str | None]


class AfbwsPortfolioChannelV1MsgList(TypedDict):
    """
    Request is an empty command. Response and push carry `portfolios` (the caller's own, then the visible `global` ones), `bonds` (rows of every bond of every portfolio: positions and both candidate lists), `emitters` and `totals` — the same shape as `afbws.bonds.portfolios.v1`. Server push: the same body WITHOUT `request_id` to every connection that requested the list, whenever the structure changes (a portfolio is created, changed, deleted, a candidate is added or dropped, a position opens or closes) and whenever the totals change (a market snapshot, an account operation); each recipient gets its own list. Access requires the `bonds` capability (`forbidden`).
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.list.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    portfolios: NotRequired[list[AfbwsPortfolioChannelV1PortfolioRef]]
    bonds: NotRequired[list[AfbwsBondsChannelV1PortfolioBondRow]]
    totals: NotRequired[dict[str, AfbwsBondsChannelV1Totals]]
    emitters: NotRequired[dict[str, AfbwsBondsChannelV1BondEmitter]]


class AfbwsPortfolioChannelV1MsgListSet(TypedDict):
    """
    Request: `portfolios[]` — upsert by `id` (an unknown id creates a portfolio with this client-generated id; the server validates it), `remove[]` — portfolios to delete; at least one of them. A portfolio has no composition and no order here: bonds come through `event` (candidates) and `positions.set` (positions). Rules: a `user` portfolio — for everybody with the `bonds` capability; `global` — staff only (`forbidden`); the switch of an existing portfolio between `user` and `global` — its owner only; a foreign `user` portfolio is `not_found`. The account is chosen once, when a portfolio is created: `account` of the item is required then — `{create}` makes a new bond account of the portfolio owner and links it, `{link}` links a free account (`accounts.free`) — and forbidden for an existing portfolio (the item goes to `rejected[]` with `validation_error`); the account is never changed or detached. When a portfolio is deleted, `close_account` chooses: close the account or leave it free. Closing an account does not sell its positions. A refused item goes to `rejected[]`, the others are applied. Response (same `request_id`): the whole current list as in `afbws.portfolio.list.v1` plus `rejected` (empty when all applied). The other connections of the owner (and, for a `global` portfolio, of everybody who requested the list) get the `list` push.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.set.v1"]
    request_id: AfbwsCommonV1RequestId
    portfolios: NotRequired[list[Any]]
    remove: NotRequired[list[AfbwsPortfolioChannelV1PortfolioRemove]]
    rejected: NotRequired[list[AfbwsPortfolioChannelV1PortfolioRejection]]
    bonds: NotRequired[list[AfbwsBondsChannelV1PortfolioBondRow]]
    totals: NotRequired[dict[str, AfbwsBondsChannelV1Totals]]
    emitters: NotRequired[dict[str, AfbwsBondsChannelV1BondEmitter]]


class AfbwsPortfolioChannelV1MsgMarks(TypedDict):
    """
    Server push only (there is no request and no `request_id`): the marks of the portfolio `id` after a `mark.set` / `mark.clear` of another connection, to the connections subscribed to the portfolio. `marks.rev` is the version of the marks: the client applies the marks only if `rev` is greater than the one it holds. Marks are not written to the journal and do not recompute the zone, so no `state` or `list` is pushed for them.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.marks.v1"]
    id: str
    marks: AfbwsPortfolioChannelV1Marks


class AfbwsPortfolioChannelV1MsgPayments(TypedDict):
    """
    Replaces `afbws.bonds.portfolio.v1`. Request: `id`. Response: the same `id` and `payments` — the table of the future payments of the positions of the linked account (`paymentsTable`); the portfolio itself and its totals are in `list`, received payments and the operation journal in `journal` and in the account log. A portfolio without held positions has an empty table. Server push: the same body WITHOUT `request_id` once per market snapshot and after each account change — to the connections that requested a portfolio last (the subscription is to the LAST requested id of the connection). Unknown or foreign `user` id — `not_found`.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.payments.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    id: str
    payments: NotRequired[AfbwsBondsChannelV1PaymentsTable]


class AfbwsPortfolioChannelV1MsgPerformance(TypedDict):
    """
    Request: `id`. Response and push: `id`, `metrics`, `history`, `forecast`. All money is rubles of the account (the account base currency is RUB), yields are percent per year, a year is 365 days. Metrics come from the account journal replayed in order: income = coupons + accrued interest received on sales - accrued interest paid on purchases (the accrued interest paid on purchase comes back with the first coupon); amortization is a return of the face value, not income; a Reconciliation (`adjustment`) is an external flow (added securities are a deposit, removed ones a withdrawal at cost). IDENTITY: `result` = `equity` - external flows (deposits minus withdrawals, Reconciliations included); `result` = `income` + `realized` + `unrealized`. `xirr_pct` is the XIRR of the account money from `formed_at`: external flows with the sign of an investor (a deposit is minus, a withdrawal plus) and the equity of today as the last positive flow; shown from the first day. `forecast.horizons`: equity after 1/3/5 years = cash now + payments up to the horizon inclusive + bonds not yet redeemed by the horizon at the current price with the current accrued interest (a redeemed bond is not counted twice, no reinvestment). RIGHTS: as `afbws.portfolio.payments.v1` — a reader of the portfolio; without the right to the account the metrics other than `formed_at` are null (`income` and `realized` 0), the tables are empty, `horizons` carry null. Server push: the same body WITHOUT `request_id` after each market snapshot cycle and after each change of the account, only when the body changed; the subscription is to the LAST requested id of the connection and is separate from the one of `payments` (the windows are open independently). Unknown or foreign `user` id — `not_found`.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.performance.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    id: str
    metrics: NotRequired[Metrics]
    history: NotRequired[AfbwsPortfolioChannelV1PerformanceHistoryTable]
    forecast: NotRequired[Forecast]


class AfbwsPortfolioChannelV1MsgPositionsSet(TypedDict):
    """
    Same as `afbws.bonds.positions.set.v1`, now on this channel. Request: `id` (portfolio id), `targets[]` (1..200, target quantity per instrument key). Each row is executed separately on the account linked to the portfolio (see afbws.account.channel.v2): delta > 0 is an emulated `buy`, delta < 0 a `sell`, both at LAST MOEX; partial success. Response (same `request_id`): `item` — the account snapshot after the edit — and `rejected[]` (empty when all went through). A whole-request failure is `afbws.portfolio.error.v1` (unknown portfolio: `not_found`; a portfolio the caller may not write: `forbidden`). Side effects on the journal made by the backend (source `system`): a position that opens on a bond of `add` drops it from the candidates (`candidate.drop`, cause `bought`); a position that closes on a bond of `remove` drops it (cause `sold`); a bond sold down to zero leaves the portfolio. After the edit the owner receives the `afbws.account.list.v2` push for `bond`, and the `list` and `state` pushes of this channel.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.positions.set.v1"]
    request_id: AfbwsCommonV1RequestId
    id: NotRequired[str]
    targets: NotRequired[list[Target]]
    item: NotRequired[AccountV2Snapshot]
    rejected: NotRequired[list[RejectedItem2]]


class AfbwsPortfolioChannelV1MsgReviewValues(TypedDict):
    """
    Request: `id`. Response (same `request_id`): `at` (time of the base, null — there is no base), `view` (the axes `search.view` at the moment of the base, null — there were none or no base) and `values` — for each bond of the portfolio at that moment (held ∪ candidates of `add`, in the zone or not) the values of the screener fields `view.x` / `view.y` as `[x, y]`; empty when there is no base or no axes. The client draws the 'ghost' of a bond (where it stood last time) only when its current axes equal `view`. No push: the base changes only by `review.done`; the client requests it when it opens the diagram and after its own `review.done`. Unknown or foreign `user` id — `not_found`; no `bonds` capability — `forbidden`.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.review.values.v1"]
    request_id: AfbwsCommonV1RequestId
    id: str
    at: NotRequired[str | None]
    view: NotRequired[AfbwsPortfolioChannelV1SearchView | None]
    values: NotRequired[dict[AfbwsCommonV1InstrumentKey, list[float | None]]]


class AfbwsPortfolioChannelV1MsgState(TypedDict):
    """
    Request: `id`. Response and push: `id` and the state — `event_id` (the last journal event), `search` (the filter and the axes, null when not set), `marks` (with `rev`) and `review` ('since last time', null when there is no base). The connection is subscribed to the LAST requested `state`. Server push: the same body WITHOUT `request_id` after `search.set` and `review.done` (by any connection or by the backend) and after each market snapshot (the comparison is recomputed); marks changes are pushed by `afbws.portfolio.marks.v1` and candidate changes by `list`, not by `state`. Unknown or foreign `user` id — `not_found`.
    """

    channel: Literal["portfolio"]
    schema: Literal["afbws.portfolio.state.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    id: str
    event_id: NotRequired[int]
    search: NotRequired[AfbwsPortfolioChannelV1Search | None]
    marks: NotRequired[AfbwsPortfolioChannelV1Marks]
    review: NotRequired[AfbwsPortfolioChannelV1Review | None]


class AfbwsPortfolioChannelV1PerformanceForecastTable(TypedDict):
    """
    Expected payments of the held positions by calendar month, columnar, oldest month first; only payments with status `expected`. Empty without access to the account or without positions.
    """

    columns: tuple[
        Literal["month"],
        Literal["coupons"],
        Literal["amortization"],
        Literal["redemption"],
        Literal["cum"],
        Literal["mark"],
    ]
    rows: list[list[float | str | None]]


class AfbwsPortfolioChannelV1PerformanceHistoryTable(TypedDict):
    """
    Daily history of the account of a portfolio, columnar, oldest day first, from `metrics.formed_at`. The series starts with the first day the daily equity was recorded (it is not restored retroactively); empty without access to the account.
    """

    columns: tuple[
        Literal["day"],
        Literal["equity"],
        Literal["deposits_cum"],
        Literal["income_cum"],
    ]
    rows: list[list[float | str | None]]


class AfbwsPortfolioChannelV1PortfolioEdit(TypedDict):
    """
    A portfolio upsert item. There is NO composition and no order: bonds are added through candidates and positions.
    """

    id: str
    kind: NotRequired[AfbwsPortfolioChannelV1Kind]
    scope: NotRequired[AfbwsPortfolioChannelV1Scope]
    name: NotRequired[str]
    icon_id: NotRequired[str | None]
    icon_color: NotRequired[AfbwsBondsChannelV1FavoriteColor | None]
    account: NotRequired[AfbwsPortfolioChannelV1AccountAction]


class AfbwsPortfolioChannelV1PortfolioEventCandidateAdd(TypedDict):
    """
    Add bonds to a candidate list. `add`: bonds without a position (forbidden for held bonds: `held`); `remove`: held bonds (`not_held` otherwise). A bond already in a list is `in_list`; a bond in the other list is moved there.
    """

    type: Literal["candidate.add"]
    list: Literal["add", "remove"]
    instrument_keys: list[AfbwsCommonV1InstrumentKey]


class AfbwsPortfolioChannelV1PortfolioEventCandidateAddFiltered(TypedDict):
    """
    Add to `add` ALL the bonds that pass the filter of the portfolio, except those marked `not_interested` and those already in the portfolio (held or candidates). The server evaluates the filter; the journal gets an ordinary `candidate.add` with the computed keys. No filter: `validation_error`. Over `bonds.max_portfolio_members`: the whole add is refused with `limit`.
    """

    type: Literal["candidate.add_filtered"]


class AfbwsPortfolioChannelV1PortfolioEventCandidateDrop(TypedDict):
    """
    Remove bonds from the candidate lists (either list); the bonds themselves are not touched. A bond that is not a candidate is `unknown`.
    """

    type: Literal["candidate.drop"]
    instrument_keys: list[AfbwsCommonV1InstrumentKey]


class AfbwsPortfolioChannelV1PortfolioEventMarkClear(TypedDict):
    """
    Clear marks of bonds. A bond without a mark is `unknown`. Not written to the journal.
    """

    type: Literal["mark.clear"]
    instrument_keys: list[AfbwsCommonV1InstrumentKey]


class AfbwsPortfolioChannelV1PortfolioEventMarkSet(TypedDict):
    """
    Mark bonds; replaces a previous mark of a bond. Not written to the journal.
    """

    type: Literal["mark.set"]
    mark: Literal["viewed", "not_interested"]
    instrument_keys: list[AfbwsCommonV1InstrumentKey]


class AfbwsPortfolioChannelV1PortfolioEventReviewDone(TypedDict):
    """
    Mark everything viewed: fix a new base of 'since last time' with the current time. The server computes the base keys from the zone (the bonds that pass the filter of the portfolio): no base yet — the zone; a base exists — (zone ∩ previous base keys) ∪ (zone ∩ (bonds marked `viewed` or `not_interested` ∪ candidates of `add` and `remove` ∪ held bonds)); so a new bond that was not touched stays outside the base and is `entered` again. Together with the keys the server stores the axes (`search.view`) and, for the bonds of the portfolio only (held ∪ candidates of `add`, in the zone or not), their values of the screener fields of these axes; no `search.view` — no axes and no values. The base is read with `afbws.portfolio.review.values.v1`. No filter: `validation_error`.
    """

    type: Literal["review.done"]


class AfbwsPortfolioChannelV1PortfolioEventSearchSet(TypedDict):
    """
    Set the search filter and the axes of the portfolio (replaces the previous ones).
    """

    type: Literal["search.set"]
    filter: AfbwsBondsChannelV1ScreenerFilters
    view: AfbwsPortfolioChannelV1SearchView


AfbwsPortfolioChannelV1PortfolioEvent: TypeAlias = (
    AfbwsPortfolioChannelV1PortfolioEventCandidateAdd
    | AfbwsPortfolioChannelV1PortfolioEventCandidateAddFiltered
    | AfbwsPortfolioChannelV1PortfolioEventCandidateDrop
    | AfbwsPortfolioChannelV1PortfolioEventMarkSet
    | AfbwsPortfolioChannelV1PortfolioEventMarkClear
    | AfbwsPortfolioChannelV1PortfolioEventSearchSet
    | AfbwsPortfolioChannelV1PortfolioEventReviewDone
)


class AfbwsPortfolioChannelV1PortfolioRef(TypedDict):
    """
    A portfolio in a list: attributes, linked account and composition. No analytics (totals are next to the list).
    """

    id: str
    kind: AfbwsPortfolioChannelV1Kind
    scope: AfbwsPortfolioChannelV1Scope
    name: str
    icon_id: str | None
    icon_color: AfbwsBondsChannelV1FavoriteColor | None
    owner: Owner2
    account_id: str
    instrument_keys: list[AfbwsCommonV1InstrumentKey]
    candidates: Candidates


class AfbwsPortfolioChannelV1PortfolioRejection(TypedDict):
    """
    A refused item of `set` (an upsert or a removal); the other items are applied.
    """

    id: str
    code: AfbwsPortfolioChannelV1ErrorCode
    message: str


class AfbwsPortfolioChannelV1PortfolioRemove(TypedDict):
    """
    A portfolio to delete. The journal of the portfolio is deleted with it.
    """

    id: str
    close_account: bool


class AfbwsPortfolioChannelV1PortfolioState(TypedDict):
    """
    State of one portfolio: filter, marks and the comparison with the base (see `state`).
    """

    event_id: int
    search: AfbwsPortfolioChannelV1Search | None
    marks: AfbwsPortfolioChannelV1Marks
    review: AfbwsPortfolioChannelV1Review | None


AfbwsPortfolioChannelV1Reason: TypeAlias = Literal[
    "held", "not_held", "in_list", "unknown", "default_in_public", "limit"
]


class AfbwsPortfolioChannelV1Review(TypedDict):
    """
    'Since last time': the current filter result compared with the base fixed by `review.done` (the keys of the base, see `portfolioEvent` `review.done`). Computed by the server; recomputed after each market snapshot. `entered` = the zone minus the base keys; the client shows as new those `entered` that are not marked, not candidates and not held.
    """

    at: str
    entered: list[AfbwsCommonV1InstrumentKey]
    left: list[LeftItem]


AfbwsPortfolioChannelV1Root: TypeAlias = (
    AfbwsPortfolioChannelV1MsgList
    | AfbwsPortfolioChannelV1MsgListSet
    | AfbwsPortfolioChannelV1MsgPositionsSet
    | AfbwsPortfolioChannelV1MsgPayments
    | AfbwsPortfolioChannelV1MsgPerformance
    | AfbwsPortfolioChannelV1MsgAccountsFree
    | AfbwsPortfolioChannelV1MsgState
    | AfbwsPortfolioChannelV1MsgMarks
    | AfbwsPortfolioChannelV1MsgEvent
    | AfbwsPortfolioChannelV1MsgJournal
    | AfbwsPortfolioChannelV1MsgReviewValues
    | AfbwsPortfolioChannelV1MsgError
)


AfbwsPortfolioChannelV1Scope: TypeAlias = Literal["user", "global"]


class AfbwsPortfolioChannelV1Search(TypedDict):
    """
    The search filter of the portfolio: ONE per portfolio. State of the portfolio, written by `search.set`.
    """

    filter: AfbwsBondsChannelV1ScreenerFilters
    view: AfbwsPortfolioChannelV1SearchView


class AfbwsPortfolioChannelV1SearchView(TypedDict):
    """
    The axes of the screener diagram on which the area of the portfolio filter is drawn. The area is the ranges of `filter` along these two axes; it is not stored separately.
    """

    x: str
    y: str


AfbwsScreenerChannelV1ExportId: TypeAlias = str


AfbwsScreenerChannelV1ExportKind: TypeAlias = Literal["night", "intraday"]


AfbwsScreenerChannelV1ExportRef: TypeAlias = str


AfbwsScreenerChannelV1FavoriteColor: TypeAlias = Literal[
    "yellow", "red", "blue", "green", "gray", "orange", "cyan", "purple", "pink", "teal"
]


class AfbwsScreenerChannelV1ListItem(TypedDict):
    id: AfbwsScreenerChannelV1ExportId
    kind: AfbwsScreenerChannelV1ExportKind
    trading_day: str
    asof: str
    generated_at: str
    size: int


class AfbwsTradeplanChannelV2Annotate1(TypedDict):
    """
    Request: `id` + `annotation` (annotation or null; null removes it, the client sends null when there are no shapes). Response (same `request_id`): `item` — the updated authoritative `planItem`; the user's other sessions get a `sync`. Distinguished by `item`: present => response, absent => request. Allowed in every non-archived status. Failures come as `afbws.tradeplan.error.v2`: foreign or missing plan - `not_found`, `archived` plan - `conflict`, JSON larger than 128 KB - `validation_error`.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.annotate.v2"]
    request_id: AfbwsCommonV1RequestId
    id: TradeplanId
    annotation: TradeplanV2Annotation | None
    item: NotRequired[TradeplanV2PlanItem]


class AfbwsTradeplanChannelV2Annotate2(TypedDict):
    """
    Request: `id` + `annotation` (annotation or null; null removes it, the client sends null when there are no shapes). Response (same `request_id`): `item` — the updated authoritative `planItem`; the user's other sessions get a `sync`. Distinguished by `item`: present => response, absent => request. Allowed in every non-archived status. Failures come as `afbws.tradeplan.error.v2`: foreign or missing plan - `not_found`, `archived` plan - `conflict`, JSON larger than 128 KB - `validation_error`.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.annotate.v2"]
    request_id: AfbwsCommonV1RequestId
    id: NotRequired[TradeplanId]
    annotation: NotRequired[TradeplanV2Annotation | None]
    item: TradeplanV2PlanItem


AfbwsTradeplanChannelV2Annotate: TypeAlias = (
    AfbwsTradeplanChannelV2Annotate1 | AfbwsTradeplanChannelV2Annotate2
)


class AlarmV2(TypedDict):
    """
    The AFB alarm entity (formerly v2 of the removed afb.alarm.v1): the instrument is identified by the full composite `instrument_key` (<MIC>[:<board|market>]:<ticker>, case-sensitive, never normalized — see afbws/common.v1.json#/$defs/instrumentKey) instead of the short `ticker`. v1 (identified by the short `ticker`) has been removed together with afbws.alarm.channel.v1; this schema is the only alarm entity and also hosts the condition-tree `$defs` (alarmConditionNode, alarmIndicatorExpr) referenced by notification.alarm.v1.json. AFB-side entity, NOT an AsyncAPI wire message, never crosses the AFB<->BF channel. it is documented here (rather than only in AFB) because it shares condition.v1.json's operator vocabulary with deal.v2 and tradeplan.v2. Replaces the legacy YAML shape (condition_type/trigger_type/value_type/value/value_ref flat fields, break_up/break_down operator names) with a conditionNode. Legacy alarms are read via a lazy converter (see docs/PROTOCOL.md 'Алармы' mapping table) and rewritten in this format on next save/reactivation; the API layer only accepts/emits this format going forward. `period` is the alarm's overall computation timeframe (legacy default '10min'); when `condition` is a price candle operator, `condition.timeframe` carries the candle timeframe and by construction equals `period`.
    """

    schema: Literal["afb.alarm.v2"]
    id: str
    instrument_key: AfbwsCommonV1InstrumentKey
    condition: AlarmV2AlarmConditionNode
    period: NotRequired[ConditionV1Timeframe]
    trigger_frequency: NotRequired[Literal["once", "every_candle", "daily"]]
    status: NotRequired[Literal["active", "triggered", "expired"]]
    created_at: NotRequired[str]
    updated_at: NotRequired[str]
    triggered_at: NotRequired[str]
    delivery_at: NotRequired[str]
    trigger_count: NotRequired[int]


class AlarmV2Ack(TypedDict):
    """
    Request: `events[]` (afb.alarm.trigger_ack.v2), at least one. Response (same `request_id`): `results[]` — one per event, `status` ok | not_found. A request carrying `results` is invalid.
    """

    channel: Literal["alarm"]
    schema: Literal["afbws.alarm.ack.v2"]
    request_id: AfbwsCommonV1RequestId
    events: NotRequired[list[AlarmV2AckEvent]]
    results: NotRequired[list[AlarmV2AckResultItem]]


class AlarmV2AckEvent(TypedDict):
    schema: Literal["afb.alarm.trigger_ack.v2"]
    alarm_id: str
    triggered_at: str


class AlarmV2AckResultItem(TypedDict):
    schema: Literal["afbws.alarm.ack_result.v2"]
    alarm_id: str
    triggered_at: str
    status: Literal["ok", "not_found"]


class AlarmV2AlarmConditionNode1(TypedDict):
    left: ConditionV1PriceExpr
    right: AlarmV2AlarmPriceRight
    op: NotRequired[Literal["touch"]]


class AlarmV2AlarmConditionNode2(TypedDict):
    left: ConditionV1PriceExpr
    right: AlarmV2AlarmPriceRight
    op: Literal["breakout", "breakdown", "crossing"]
    timeframe: ConditionV1Timeframe


class AlarmV2AlarmConditionNode3(TypedDict):
    left: ConditionV1PriceExpr
    right: AlarmV2AlarmPriceRight
    op: ConditionV1PriceLevelOp


class AlarmV2AlarmConditionNode4(TypedDict):
    left: AlarmV2AlarmIndicatorExpr
    right: ConditionV1RightConst | AlarmV2AlarmIndicatorExpr
    op: ConditionV1ScalarOp


class AlarmV2AlarmConditionNode5(TypedDict):
    left: ConditionV1DatasetExpr
    right: ConditionV1RightConst | ConditionV1DatasetExpr
    op: ConditionV1ScalarOp


AlarmV2AlarmConditionNode: TypeAlias = (
    AlarmV2AlarmConditionNode1
    | AlarmV2AlarmConditionNode2
    | AlarmV2AlarmConditionNode3
    | AlarmV2AlarmConditionNode4
    | AlarmV2AlarmConditionNode5
)


class AlarmV2AlarmIndicatorExpr(TypedDict):
    """
    Unlike condition.v1.json#/$defs/indicatorExpr, only `source`+`id` are required: AFB resolves `type`/`field`/`params` from the user's saved indicator settings by `id` rather than carrying them inline.
    """

    source: Literal["indicator"]
    id: str
    type: NotRequired[Literal["wma", "kama", "psar"]]
    field: NotRequired[str]
    params: NotRequired[dict[str, Any]]


class AlarmV2AlarmPrimitiveRef(TypedDict):
    """
    Right side of an alarm PRICE condition referencing a chart primitive (kinds line_enter, line_sl, line_tp, zone, trendline, plus plain line). AFB resolves it live on every tick: line* -> start.price; zone -> the border chosen by `edge`; trendline -> level_at(now) in trading time (condition_semantics.level_at). `edge` is REQUIRED when the referenced primitive is a zone (an alarm has no leg role to derive it from) and meaningless otherwise; the schema cannot see the primitive's kind, so AFB validates this. Deleting a primitive deletes the alarms that reference it (cascade, done by AFB on gp.delete).
    """

    primitive_id: str
    edge: NotRequired[Literal["upper", "lower"]]


class AlarmV2Delete(TypedDict):
    """
    Request (`request_id` present): `ids[]` and/or `instrument_keys[]` (at least one; `instrument_keys` = every alarm of those instruments). Response (same `request_id`): `ids[]` actually removed (possibly empty) + `rejected[]`. Push (no `request_id`): `ids[]` (at least one) removed by the server on its own (e.g. alarms of an expired contract cleaned by the expiration policy); `instrument_keys`/`rejected` are not allowed.
    """

    channel: Literal["alarm"]
    schema: Literal["afbws.alarm.delete.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: NotRequired[list[Id]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    rejected: NotRequired[list[AlarmV2Rejection]]


class AlarmV2Error(TypedDict):
    """
    Per-item failures of a batched set/delete are reported in that response's `rejected[]`, not here.
    """

    channel: Literal["alarm"]
    schema: Literal["afbws.alarm.error.v2"]
    request_id: AfbwsCommonV1RequestId
    code: AfbwsCommonV1ErrorCode
    message: str
    details: NotRequired[dict[str, Any]]


class AlarmV2List(TypedDict):
    """
    Request: optional filters `ids[]` and/or `instrument_keys[]` (both = intersection; none = every alarm of the caller). Response (same `request_id`): `items[]` (afb.alarm.v2). There is no separate `get`: use `ids`. A request carrying `items` is invalid.
    """

    channel: Literal["alarm"]
    schema: Literal["afbws.alarm.list.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[Id]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    items: NotRequired[list[AlarmV2]]


class AlarmV2Rejection(TypedDict):
    id: str
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]
    details: NotRequired[dict[str, Any]]


class AlarmV2Set(TypedDict):
    """
    Request (`request_id` present): `items[]` — upsert by `item.id`, batched. Response (same `request_id`): applied `items[]` (authoritative records, possibly empty) + `rejected[]` for items that were not applied. Push (no `request_id`, server-initiated): `items[]` (at least one) are authoritative afb.alarm.v2 records that the server created or changed on its own (e.g. alarms moved to another contract by the expiration replace) — upsert by id on the client, never a snapshot; `rejected` is not allowed. Removal is conveyed by `afbws.alarm.delete.v2` without `request_id`.
    """

    channel: Literal["alarm"]
    schema: Literal["afbws.alarm.set.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[AlarmV2]
    rejected: NotRequired[list[AlarmV2Rejection]]


class AlarmV2TriggerEvent(TypedDict):
    schema: Literal["afb.alarm.trigger.v2"]
    alarm_id: str
    triggered_at: str
    alarm: AlarmV2
    current_price: NotRequired[float]


class AlarmV2Triggered(TypedDict):
    """
    Server-initiated; `events[]` carry the fired alarm with its authoritative afb.alarm.v2 record.
    """

    channel: Literal["alarm"]
    schema: Literal["afbws.alarm.triggered.v2"]
    events: list[AlarmV2TriggerEvent]


AlarmChannelV2Message: TypeAlias = (
    AlarmV2List
    | AlarmV2Set
    | AlarmV2Delete
    | AlarmV2Ack
    | AlarmV2Triggered
    | AlarmV2Error
)


class Alarms(TypedDict):
    confirm_delete: NotRequired[bool]


class Amount(TypedDict):
    """
    Amount of the event for the held quantity.
    """

    value: float
    currency: str


class AuthV1(TypedDict):
    """
    Request (client -> server, first message; no `user_id`): `request_id`, `support`, `version`, optional `session_id`. The session is taken from the `afb_session` cookie, or from `session_id` when the cookie is absent/invalid (iframe). `version` (frontend build) is logged for monitoring only — never parsed, compared or used to gate behaviour; all behaviour is gated on `support` alone. Response (same `request_id`): `user_id`, `name`, `timezone`, `support`, `access`, optional `password_required`; `support` — the backend's own declared afbws capability ids (not the intersection; the client computes it). Push (no `request_id`): the whole response, sent when the effective `access` of the connection changes; the client replaces its auth state (в т.ч. в полночь пояса сервера, когда меняется `trial.days_left`/`grace.days_left`, и после afbws.access.trial.start.v1).
    """

    channel: Literal["auth"]
    schema: Literal["afbws.auth.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    support: list[SupportItem]
    version: NotRequired[str]
    session_id: NotRequired[str]
    user_id: NotRequired[str]
    name: NotRequired[str]
    password_required: NotRequired[bool]
    timezone: NotRequired[str]
    access: NotRequired[Access]


class AuthV1Error(TypedDict):
    """
    `unauthorized` — no valid session (close code 4001); `session_invalid` — the session exists but its access profile could not be resolved (close code 4001); `invalid_request` — the first message is not a valid auth request (close code 4000). `request_id` echoes the request's when it could be read.
    """

    channel: Literal["auth"]
    schema: Literal["afbws.auth.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: Literal["unauthorized", "invalid_request", "session_invalid"]
    message: str


AuthV1Message: TypeAlias = AuthV1 | AuthV1Error


class Backstop(TypedDict):
    """
    Per-deal overrides for the hybrid-mode server-side backstop order; unset fields fall back to the executing BF's own config defaults. Meaningful only when execution_mode is `hybrid`.
    """

    offset_steps: NotRequired[int]
    stop_price: NotRequired[DecimalString]
    max_loss_steps: NotRequired[int]
    take_profit: NotRequired[bool]


class Binding(TypedDict):
    account_id: NotRequired[str]
    symbol: NotRequired[str]


class Board(TypedDict):
    board: str
    title: str


Broker: TypeAlias = str


class BrokerAccountsPayload(TypedDict):
    """
    Response to broker.get_accounts and unsolicited push after every reconcile pass (see belphegor/reporting/account_directory.py::AccountDirectory, engine.py::_publish_broker_snapshots) — full list of accounts visible to BF's broker token. `accounts[].account_id` is the ONLY account identifier — no broker_account_id split, by design. Positions carry only `broker_ref {broker, symbol}`: BF has no instrument catalog, AFB maps the symbol to its own instrument (instrument_key) itself. Only `default_account_id` (BF's own trading account, self._account_id) is tradable in this phase — see brokers/port.py::account_id docstring; the rest are read-only until a later multi-account execution phase.
    """

    default_account_id: str
    as_of: str
    accounts: list[PayloadsBrokerAccountsAccount]


class BrokerErrorPayload(TypedDict):
    """
    NACK for any broker.* command (get_accounts/get_orders/resolve_instrument). Correlated to the request via correlation_id.
    """

    at: NotRequired[str]
    code: str
    command_type: str
    message: NotRequired[str]


class BrokerFactsPayload(TypedDict):
    """
    Account facts (trades and money movements) of one broker account for a period, as the broker reports them. Response to broker.get_facts and also sent on BF's own initiative (a session BF: at start; a daemon: once a day and after its own trades). The facts of `period` are complete; AFB deduplicates them by (account_id, fact_id).
    """

    account_id: str
    period: Period
    facts: list[PayloadsBrokerFactsFact]


class BrokerGetAccountsPayload(TypedDict):
    """
    Request the full list of accounts visible to BF's broker token (not just its own trading account) — see belphegor/reporting/account_directory.py::AccountDirectory. AFB always sends an empty payload today; account_ids is reserved for a future partial-refresh use and is not currently read by BF.
    """

    account_ids: NotRequired[list[str]]


BrokerGetFactsPayload = TypedDict(
    "BrokerGetFactsPayload",
    {
        "account_id": str,
        "from": str,
    },
)


class BrokerGetOrdersPayload(TypedDict):
    """
    AFB always sends an empty payload; no filters exist today.
    """


class BrokerInstrument(TypedDict):
    """
    BF trading params of the resolved instrument (initial margin, tradable/longable/shortable, lot size, price_step, price_type, ...) — see InstrumentInfo.to_broker_instrument_dict(). With `account_id` in the request the values are the account's own.
    """

    price_type: NotRequired[Literal["UNKNOWN", "POSITIVE", "NON_NEGATIVE", "ANY"]]


class BrokerInstrument1(TypedDict):
    price_type: NotRequired[Literal["UNKNOWN", "POSITIVE", "NON_NEGATIVE", "ANY"]]
    asset_type: NotRequired[str]
    bond_details: NotRequired[
        str | float | int | bool | dict[str, Any] | list[Any] | None
    ]
    decimals: NotRequired[int]
    expiration_date: NotRequired[
        str | float | int | bool | dict[str, Any] | list[Any] | None
    ]
    future_details: NotRequired[
        str | float | int | bool | dict[str, Any] | list[Any] | None
    ]
    long_initial_margin: NotRequired[str]
    long_risk_rate: NotRequired[str]
    longable: NotRequired[bool]
    lot_size: NotRequired[int]
    market: NotRequired[str]
    mic: NotRequired[str]
    min_step_raw: NotRequired[int]
    name: NotRequired[str]
    price_step: NotRequired[str]
    quote_currency: NotRequired[str]
    short_initial_margin: NotRequired[str]
    short_risk_rate: NotRequired[str]
    shortable: NotRequired[bool]
    tradable: NotRequired[bool]
    updated_at: NotRequired[str]


class BrokerInstrumentResolvedPayload(TypedDict):
    """
    Response to broker.resolve_instrument (deal-instrument pre-flight resolution). Deliberately permissive (additionalProperties: true throughout) — both objects are BF-owned shapes; this is a PATCH-level description of existing wire behavior, not a new constraint on it.
    """

    binding: dict[str, Any]
    broker_instrument: BrokerInstrument


class BrokerOrdersPayload(TypedDict):
    """
    Response to broker.get_orders and unsolicited push after every reconcile pass. Matches belphegor/reporting/broker_snapshots.py::stored_orders_payload()/stored_order_to_dict() exactly — orders BF itself placed and is tracking, always for BF's own trading account (see broker.accounts.json — order history for non-default accounts is not available in this phase). `symbol` and `client_order_id` are NOT part of this wire shape; AFB synthesizes/displays without them.
    """

    account_id: str
    orders: list[PayloadsBrokerOrdersOrder]


class BrokerPositionLedgerPayload(TypedDict):
    account_id: str
    entries: list[Entry]
    residual_by_symbol: dict[str, int]


class BrokerResolveInstrumentPayload(TypedDict):
    """
    Deal-instrument pre-flight (AFB's afbws.instrument.channel.v2 `detail`, and the tradeplan publish path) — `deal` is a compiled ExecutionDeal (afb.deal.v2), the same shape deal.publish carries, sent here purely for its target/instrument fields; BF does not persist it from this command.
    """

    deal: DealV2
    account_id: NotRequired[str]


class BrokerSizing(TypedDict):
    account_id: NotRequired[str]
    deal_notional: NotRequired[str]
    lots: NotRequired[int]
    required_cash: NotRequired[str]
    required_cash_basis: NotRequired[str]
    sizing_mode: NotRequired[str]
    estimated: NotRequired[bool]


class Bubble(TypedDict):
    """
    Selected axes of the bubble chart.
    """

    x: NotRequired[str]
    y: NotRequired[str]
    size: NotRequired[Literal["same", "volume", "openinterest"]]


class CalendarUpdatePayload(TypedDict):
    """
    AFB-pushed MOEX trading calendar snapshot, so BF can gate execution and background polling on real trading-session boundaries (holidays, weekend sessions, per-board session phases) instead of a fixed off-hours window. SNAPSHOT SEMANTICS: `sections` is the FULL current calendar this AFB wants this BF to hold, never a diff — on receipt BF REPLACES its entire calendar cache for the connection with this array (replace-all, not merge); a section/day/window absent from a later calendar.update is gone, not merely unchanged. Sent only to a BF that has declared `features.market_calendar` in `daemon.capabilities` (see payloads/daemon.capabilities.json) — a BF that has not declared it never receives this message and continues to gate on its own local config.
    """

    as_of: str
    stale_after_sec: int
    horizon_until: str
    sections: list[Section]


class Candidates(TypedDict):
    """
    Candidates of the portfolio (a projection of its journal). A bond stands in exactly one list. A bond sold down to zero leaves the portfolio and does not return to the candidates.
    """

    add: list[AfbwsCommonV1InstrumentKey]
    remove: list[AfbwsCommonV1InstrumentKey]


class Candles(TypedDict):
    sources: NotRequired[dict[str, list[Literal["moex", "finam"]]]]
    switch_timeout_sec: NotRequired[SwitchTimeoutSec]


Capability: TypeAlias = str


class Cash(TypedDict):
    """
    Money in the account base currency, decimal strings; `broker` is null when there is no snapshot.
    """

    paper: str
    broker: str | None


Change = TypedDict(
    "Change",
    {
        "point": NotRequired[str],
        "from": NotRequired[str],
        "to": NotRequired[str],
    },
)


class ChangedItem(TypedDict):
    average_price: NotRequired[str]
    quantity: NotRequired[int]
    symbol: NotRequired[str]


Column: TypeAlias = str


Command: TypeAlias = str


class CommonV1InstrumentAddress(TypedDict):
    """
    Venue address of an instrument WITHOUT the catalog key: the `exchange/board/ticker` triple as a party that has no instrument catalog can state it. Used only where the object is formed by BF (BF has no catalog and does not know `instrument_key`) — today payloads/dataset.subscribe.json (bf2afb, reserved). The triple is an address, not an identity; AFB translates it into an `instrument_key` once, at the boundary. Objects formed by AFB use `#/$defs/instrument`, where the key is mandatory.
    """

    exchange: str
    board: str
    ticker: str
    market: NotRequired[Literal["stock", "futures", "currency"]]


CommonV1Root: TypeAlias = Any


class ConditionNode1(TypedDict):
    """
    Level touched when min(prev, cur) <= level <= max(prev, cur). `op` may be omitted (accepted on read for wire back-compat with pre-touch-op deals/plans) or given explicitly as "touch" (what AFB now always sends). Executed by BF as a LIMIT order.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1PriceExpr
    right: ConditionV1RightConst
    op: NotRequired[Literal["touch"]]


class ConditionNode2(TypedDict):
    """
    breakout: last CLOSED candle of `timeframe` has open < level AND close > level. breakdown: open > level AND close < level. crossing: breakout OR breakdown. Evaluated only on candle close, never intra-bar. Executed by BF as a MARKET order.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1PriceExpr
    right: ConditionV1RightConst | ConditionV1RightTrend
    op: Literal["breakout", "breakdown", "crossing"]
    timeframe: ConditionV1Timeframe


class ConditionNode3(TypedDict):
    """
    Inclusive price level: above = cur >= level, below = cur <= level. Optional `duration` (real continuous seconds on BF's monotonic clock) for protective-time debounce. Executed by BF as a MARKET order.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1PriceExpr
    right: ConditionV1RightConst | ConditionV1RightTrend
    op: ConditionV1PriceLevelOp
    duration: NotRequired[ConditionV1Duration]


class ConditionNode4(TypedDict):
    """
    Scalar comparison (see #/$defs/scalarOp) of an indicator against a constant or another indicator expression. `timeframe` is optional at the schema level (this same conditionNode is reused by afb.alarm.v2, where the timeframe lives on the alarm itself, not the node) but is REQUIRED by the BF executor for afb.deal.v2/afb.tradeplan.v2 indicator conditions — see condition_semantics module docstring. When present, it applies to BOTH sides of the comparison: left and right are evaluated on the same bar series. Indicator values are a (previous CLOSED bar, current FORMING bar) pair, matching evaluate_scalar_op's cur/prev semantics.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1IndicatorExpr
    right: ConditionV1RightConst | ConditionV1IndicatorExpr
    op: ConditionV1ScalarOp
    timeframe: NotRequired[ConditionV1Timeframe]


class ConditionNode5(TypedDict):
    """
    Scalar comparison (see #/$defs/scalarOp) of a dataset series value against a constant or another dataset series of the same `source` (the first part of the series' `field`, e.g. `positions`, `trades`: the same snapshot and time; checked by AFB, not by this schema).
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1DatasetExpr
    right: ConditionV1RightConst | ConditionV1DatasetExpr
    op: ConditionV1ScalarOp


class ConditionNode6(TypedDict):
    """
    Fires as soon as a live price exists — no price level of its own. Replaces the pre-2.0.9 sentinel of a price/touch-or-above condition against a zero const (still accepted on read indefinitely for deals/tradeplans already persisted in that shape — see condition_semantics module docstring). `op` and `right` are placeholders required only for structural symmetry with the other branches; their VALUE carries no meaning and must never be read by any consumer — dispatch on `left.source == "immediate"` alone. Meaningful only on an entry leg (BF/AFB reject it on stop_loss/take_profit — a condition that is always true would close a position instantly); `duration` is inapplicable and rejected by consumers, not by this schema (matching this vocabulary's existing convention: role/field applicability that depends on where the node sits, not on the node's own shape, is enforced by consumers, e.g. protocol/validation.py).
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1ImmediateExpr
    right: ConditionV1RightConst
    op: Literal["above"]


ConditionNode: TypeAlias = (
    ConditionNode1
    | ConditionNode2
    | ConditionNode3
    | ConditionNode4
    | ConditionNode5
    | ConditionNode6
)


class ConditionTriggeredPayload(TypedDict):
    deal_seq: NotRequired[int]
    at: NotRequired[str]
    condition_id: str
    deal_id: str
    phase: NotRequired[str]
    price: NotRequired[str]


class ConditionV1DatasetExpr(TypedDict):
    """
    Reference to a dataset series (`user_dataset`, see gp.v2.json `$defs/dataset`) usable in conditions. The series' `field` is `<source>.<name>` WITHOUT `@median`/`@window` modifiers and the pair is in AFB's condition dictionary for the instrument's market. Candles, groups and shadows are not allowed (AFB normalises a shadow to its parent series on write). Consumers other than AFB never see or need the field: BF matches the value by (dataset_id, ticker) from dataset.update.
    """

    source: Literal["dataset"]
    dataset_id: GpV2DatasetId


ConditionV1Duration: TypeAlias = int


class ConditionV1ImmediateExpr(TypedDict):
    source: Literal["immediate"]


class ConditionV1IndicatorExpr(TypedDict):
    """
    AFB resolves alarm indicators by `id`, BF by `type`+`params`.
    """

    source: Literal["indicator"]
    type: Literal["wma", "kama", "psar"]
    params: NotRequired[dict[str, Any]]
    id: NotRequired[str]


class ConditionV1PriceExpr(TypedDict):
    source: Literal["price"]


ConditionV1PriceLevelOp: TypeAlias = Literal["above", "below"]


class ConditionV1RightConst(TypedDict):
    const: DecimalString


AlarmV2AlarmPriceRight: TypeAlias = ConditionV1RightConst | AlarmV2AlarmPrimitiveRef


class ConditionV1RightTrend(TypedDict):
    """
    Right side of a PRICE condition: a trend-line level, valid only with price above/below (+duration) and breakout/breakdown/crossing; NOT valid with touch in deals/tradeplans (touch executes as a LIMIT order at a fixed price) — the touch branch below accepts only rightConst. The level at moment t is L(t) = start.price + (stop.price - start.price) * TT(start.time, t) / TT(start.time, stop.time), where TT(a, b) is the number of TRADING seconds between a and b according to the MOEX calendar of the instrument's section (condition_semantics.trading_seconds_between): only trading phases count (auctions/booking are not trading), nights/weekends/clearings do not; the future is taken from the calendar projection. For t beyond stop.time L(t) extrapolates the same slope. The condition is FALSE when t < start.time, when TT(start.time, stop.time) == 0, or when no calendar is available for the section. Candle operators use L at the candle close time. Reference implementation: condition_semantics.level_at.
    """

    trend: Trend


ConditionV1ScalarOp: TypeAlias = Literal[
    "above", "below", "crosses_above", "crosses_below", "crossing"
]


ConditionV1Timeframe: TypeAlias = Literal[
    "5min", "10min", "15min", "30min", "1h", "2h", "4h", "1d"
]


class ConfigDashboard(TypedDict):
    layouts: NotRequired[Layouts]
    widgets: NotRequired[dict[str, Widgets]]


class ConfigDataset(TypedDict):
    """
    Не хранится: принимается от старых клиентов и отбрасывается.
    """

    positions: NotRequired[dict[str, str | float]]
    trades: NotRequired[dict[str, str | float]]
    hhi: NotRequired[dict[str, str | float]]
    orders: NotRequired[dict[str, str | float]]


class ConfigDefaults(TypedDict):
    """
    Merged under every user's own settings. A write (manager only) requires `dataset`.
    """

    interface: NotRequired[ConfigInterface]
    dataset: NotRequired[ConfigDataset]
    dashboard: NotRequired[ConfigDashboard]


class ConfigDefaultsMessage(TypedDict):
    """
    DEPRECATED: сервер отдаёт постоянные значения, запись отклоняет. Request without `defaults` = read (any user). Request with `defaults` = write (manager only, else error `forbidden`); `defaults.dataset` is required on write. The response always carries the full stored `defaults`. Push (no `request_id`) is sent right after `auth_ok`; `defaults` is required there.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.defaults.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    defaults: NotRequired[ConfigDefaults]


class ConfigError(TypedDict):
    """
    `item` is populated on a refused settings/defaults/system mutation: the authoritative current server state (a `settings` object for afbws.config.settings.v1, a `defaults` object for afbws.config.defaults.v1, a `settings` object of afbws.config.system.v1); the client applies it and shows `message`.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: AfbwsCommonV1ErrorCode
    message: str
    item: NotRequired[dict[str, Any]]


class ConfigHelp(TypedDict):
    """
    Available to every connection. Request carries `section` (basename of a markdown file, `[A-Za-z0-9]+`); the response echoes `section` and adds `content` (HTML rendered from the markdown). Unknown section: error `not_found`; bad name: `validation_error`.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.help.v1"]
    request_id: AfbwsCommonV1RequestId
    section: str
    content: NotRequired[str]


class ConfigInterface(TypedDict):
    snow_mode: NotRequired[bool]
    settings_storage: NotRequired[Literal["server", "local"]]
    chart_toolbar: NotRequired[ConfigV1ChartToolbar]
    futures_days_to_expiration: NotRequired[int]


class ConfigProfile(TypedDict):
    name: NotRequired[str]
    email: NotRequired[str]
    telegram: NotRequired[str]
    notify_telegram: NotRequired[bool]
    notify_email: NotRequired[bool]
    notify_system: NotRequired[bool]
    sound: NotRequired[str]


class ConfigRoleTier(TypedDict):
    title: NotRequired[str]
    limits: NotRequired[dict[str, int]]
    members: NotRequired[list[str]]


class ConfigRoles(TypedDict):
    """
    Request without `tiers`/`capabilities` = read; with both = write (saved into roles.yaml, runtime reloaded). The response always carries the full snapshot. Non-manager: error `forbidden`.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.roles.v1"]
    request_id: AfbwsCommonV1RequestId
    tiers: NotRequired[dict[str, ConfigRoleTier]]
    capabilities: NotRequired[dict[str, Any]]
    default_tier: NotRequired[str]
    groups_yaml: NotRequired[list[dict[str, Any]]]
    getcourse_groups: NotRequired[list[dict[str, Any]]]
    getcourse_groups_error: NotRequired[str | None]
    limits_template: NotRequired[LimitsTemplate]


class ConfigSettings(TypedDict):
    """
    Request without `settings` = read. Request with `settings` = partial patch: every block is merged field by field, lists are replaced whole, a field the user has not changed is not stored (`profile.notify_system` from a non-manager is ignored). The response (same `request_id`) always carries the full stored `settings`. Push (no `request_id`) carries the full `settings`, sent right after `auth_ok`; `settings` is required there. Refusal: `afbws.config.error.v1` with `item` = current settings.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.settings.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    settings: NotRequired[ConfigSettingsV1]


class ConfigSettingsV1(TypedDict):
    """
    Canon of the user settings carried by `afbws.config.settings.v1` (root = the `settings` object) and of the platform defaults carried by `afbws.config.defaults.v1` (`$defs/defaults`). Replaces the parked `draft/` schemas and the legacy `settings` channel payload. Every property is optional: the on-disk user file stores only what the user overrode and a write is a partial patch: every block is merged field by field, lists (such as `participants.columns`) are replaced whole, and a field the user has not changed is not stored. Not part of the payload any more: `limits` (travels in `auth_ok`), `favorites` (channel `instrument`), `indicators`/`primitives` (channel `gp`), alarms/tradeplans (their own channels). Booleans are real JSON booleans.
    """

    profile: NotRequired[ConfigProfile]
    interface: NotRequired[ConfigInterface]
    dataset: NotRequired[ConfigDataset]
    dashboard: NotRequired[ConfigDashboard]
    trade: NotRequired[ConfigTrade]
    form: NotRequired[ConfigV1Form]
    participants: NotRequired[ConfigV1Participants]
    bonds: NotRequired[ConfigV1Bonds]


class ConfigSystem(TypedDict):
    """
    Request without `settings` = read; with `settings` = write of the sent fields only (merged field by field; `candles.sources` — period by period, the list of a period is replaced whole). The response always carries all five blocks with every field. Refusal: `afbws.config.error.v1` with `item` = current settings. Non-manager: error `forbidden`. Changes apply without a restart, except `connection.ping_*`.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.system.v1"]
    request_id: AfbwsCommonV1RequestId
    settings: NotRequired[ConfigSystemSettings]


class ConfigSystemSettings(TypedDict):
    expiration: NotRequired[Expiration]
    connection: NotRequired[Connection]
    candles: NotRequired[Candles]
    freshness: NotRequired[Freshness]
    notify: NotRequired[Notify]


class ConfigToken1(TypedDict):
    """
    Request carries `kind` and `token`; the server validates the token against the service (MOEX / GetCourse / Finam; a Finam token must be read-only, a trading token is rejected with `validation_error` and never stored), stores it in the plain-text secrets/*.token file and applies it at runtime. The response carries `kind` and `ok: true` and NEVER the token. Failure: error `validation_error` (token rejected by the service) or `internal_error`; non-manager: `forbidden`.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.token.v1"]
    request_id: AfbwsCommonV1RequestId
    kind: Literal["moex", "getcourse", "finam"]
    token: str
    ok: NotRequired[Literal[True]]


class ConfigToken2(TypedDict):
    """
    Request carries `kind` and `token`; the server validates the token against the service (MOEX / GetCourse / Finam; a Finam token must be read-only, a trading token is rejected with `validation_error` and never stored), stores it in the plain-text secrets/*.token file and applies it at runtime. The response carries `kind` and `ok: true` and NEVER the token. Failure: error `validation_error` (token rejected by the service) or `internal_error`; non-manager: `forbidden`.
    """

    channel: Literal["config"]
    schema: Literal["afbws.config.token.v1"]
    request_id: AfbwsCommonV1RequestId
    kind: Literal["moex", "getcourse", "finam"]
    token: NotRequired[str]
    ok: Literal[True]


ConfigToken: TypeAlias = ConfigToken1 | ConfigToken2


ConfigChannelV1Message: TypeAlias = (
    ConfigSettings
    | ConfigDefaultsMessage
    | ConfigHelp
    | ConfigRoles
    | ConfigToken
    | ConfigSystem
    | ConfigError
)


class ConfigTrade(TypedDict):
    default_risk_pct: NotRequired[float]
    notify: NotRequired[ConfigV1TradeNotify]
    chart_deal_markers: NotRequired[bool]


class ConfigV1Bonds(TypedDict):
    """
    Не хранится: принимается от старых клиентов и отбрасывается.
    """

    notice_days: NotRequired[int]
    notify_anomaly: NotRequired[bool]


class ConfigV1ChartToolbar(TypedDict):
    favorite_timeframes: NotRequired[list[str]]
    favorite_datasets: NotRequired[list[str]]
    favorite_presets: NotRequired[list[FavoritePreset]]
    favorite_primitives: NotRequired[list[str]]


class ConfigV1DashboardLayoutItem(TypedDict):
    widget: NotRequired[str]
    i: NotRequired[str]
    x: NotRequired[int]
    y: NotRequired[int]
    w: NotRequired[int]
    h: NotRequired[int]


class ConfigV1Form(TypedDict):
    """
    Stored here when `interface.settings_storage` is `server`; otherwise the same keys (`form.<service>.<name>`) live in localStorage.
    """

    alarms: NotRequired[Alarms]
    primitives: NotRequired[Primitives]
    plans: NotRequired[Plans]
    participants: NotRequired[Participants]


class ConfigV1Participants(TypedDict):
    """
    Stored here when `interface.settings_storage` is `server`; otherwise the same structure lives in localStorage. Sort and bubble axes are kept always; `columns` order applies only when `form.participants.use_recommended` is false.
    """

    columns: NotRequired[list[Column]]
    widths: NotRequired[dict[str, int]]
    sort: NotRequired[Sort]
    bubble: NotRequired[Bubble]


class ConfigV1TradeNotify(TypedDict):
    trigger: NotRequired[bool]
    order_placed: NotRequired[bool]
    order_executed: NotRequired[bool]
    position: NotRequired[bool]
    close: NotRequired[bool]
    link: NotRequired[bool]


class Connection(TypedDict):
    session_days: NotRequired[int]
    auth_timeout_sec: NotRequired[float]
    send_timeout_sec: NotRequired[float]
    ping_interval_sec: NotRequired[float]
    ping_timeout_sec: NotRequired[float]


class Create(TypedDict):
    """
    Create and link a new bond account (base currency RUB).
    """

    name: NotRequired[str]


class DaemonCapabilitiesPayload(TypedDict):
    bf_id: str
    broker: NotRequired[str]
    protocol: str
    software_version: NotRequired[str]
    markets: NotRequired[list[str]]
    order_types: NotRequired[list[str]]
    time_in_force: NotRequired[list[Literal["day", "gtc", "ioc"]]]
    sizing_modes: NotRequired[list[str]]
    condition_ops: NotRequired[list[str]]
    condition_nodes: NotRequired[list[str]]
    account_id: NotRequired[str]
    account_aliases: NotRequired[list[str]]
    market_data: NotRequired[MarketData]
    features: NotRequired[Features]


class DaemonCapabilitiesQueryPayload(TypedDict):
    pass


class DaemonStatusPayload(TypedDict):
    active: NotRequired[bool]
    bf_id: str
    broker_connected: NotRequired[bool]
    code: str
    reason: str
    state: NotRequired[str]
    severity: NotRequired[Literal["ok", "warning", "critical"]]
    health: NotRequired[Health]
    changes: NotRequired[list[Change]]


Dataset: TypeAlias = str


class Dataset1(TypedDict):
    dataset_id: GpV2DatasetId
    instrument: DealInstrument
    as_of: str
    stale_after_sec: float
    current: float
    previous: NotRequired[float]


class DatasetSubscribePayload(TypedDict):
    """
    RESERVED — not implemented: this message lets a BF ask AFB for an additional dataset subscription. AFB today derives the full set of needed (dataset_id, instrument) pairs itself from the dataset conditions on deals published to a given BF (see dataset.update.json) and pushes accordingly, so no BF currently sends dataset.subscribe and AFB is not obligated to act on it if received. The shape is reserved on the wire for a future BF-initiated use case (e.g. a BF wanting a dataset ahead of publishing a deal that needs it). Neither BF nor AFB implement this today.
    """

    subscriptions: list[Subscription]


class DatasetUpdatePayload(TypedDict):
    """
    AFB-pushed feed of dataset series values so BF can evaluate `condition.v1.json`'s dataset operator itself — BF has no exchange/Algopack access of its own and never will (the Algopack token is IP-bound to AFB). `dataset_id` is the id of a real dataset series (`gp.v2.json#/$defs/dataset`, the same id the condition carries); AFB itself translates dataset_id -> series field -> value, BF looks the value up by (dataset_id, ticker) and knows nothing about fields. SNAPSHOT SEMANTICS: `datasets` is the FULL current set of records this AFB wants this BF to hold, never a diff — on receipt BF REPLACES its entire dataset cache for the connection with this array (replace-all, not merge); a record absent from a later dataset.update is gone, not merely unchanged. An empty `datasets` array is valid and means 'nothing needed' (clears the cache). AFB derives which (dataset_id, instrument) pairs are needed from the dataset conditions on deals currently published to this BF (every leg — entry/stop_loss/take_profit, both left and right sides of the comparison) and resolves exchange-side keying itself (e.g. a futures position dataset is keyed by the underlying asset, not the contract code) — BF must not attempt to re-derive or re-key this.
    """

    datasets: list[Dataset1]


class Day(TypedDict):
    date: str
    is_traded: bool
    kind: Literal["N", "W", "H"]
    trade_session_date: str | None


class DealAcceptedPayload(TypedDict):
    at: NotRequired[str]
    binding: NotRequired[Binding]
    broker_instrument: NotRequired[BrokerInstrument1]
    broker_sizing: NotRequired[BrokerSizing]
    command_type: str
    deal_id: str
    revision: int
    target_instrument_patch: NotRequired[dict[str, Any]]
    validation: NotRequired[Validation]


class DealAmendPayload(TypedDict):
    """
    Re-define an existing deal in place. `deal` is the full new definition (its `revision` must be `base_revision` + 1, same `deal_id`). BF gates the change against the allowed-edit matrix (amend_rules) using the deal's live execution phase, then lets reconcile bring broker orders to the new desired state. Unlike deal.publish, the deal's status and observed execution state (orders/positions/phase) are preserved.
    """

    deal_id: str
    base_revision: int
    deal: DealV2
    definition_hash: NotRequired[str]


class DealArchivedPayload(TypedDict):
    archived_at: NotRequired[str]
    at: NotRequired[str]
    deal_id: str
    reason: str
    revision: int


DealExecutionPhase: TypeAlias = Literal[
    "idle", "awaiting_entry", "entry_working", "holding", "exit_working"
]


class DealExecutionPolicy(TypedDict):
    on_afb_disconnect: NotRequired[str]
    max_spread_steps: NotRequired[int]
    margin_trading: NotRequired[bool]
    execution_mode: NotRequired[Literal["client", "hybrid", "server"]]
    backstop: NotRequired[Backstop]


class DealInstrument(TypedDict):
    """
    Instrument of an object formed by AFB (deal `target.instrument`, a dataset.update record). IDENTITY is `instrument_key` alone (mandatory). The `exchange/board/ticker` triple is the VENUE ADDRESS, not an identity: BF cross-checks it against the instrument the broker returned for `broker_symbol` (`instrument_mismatch`) and it is part of `definition_hash`; `instrument_key` is NOT part of `definition_hash` and BF does not interpret it (BF code is unaware of the field and carries it through untouched).
    """

    exchange: str
    board: str
    ticker: str
    instrument_key: AfbwsCommonV1InstrumentKey
    broker_symbol: NotRequired[str]
    market: NotRequired[Literal["stock", "futures", "currency"]]
    price_step: NotRequired[DecimalString]
    step_price: NotRequired[DecimalString]


class DealOperationPayload(TypedDict):
    operations: NotRequired[list[Operation]]


class DealPositionsSyncedPayload(TypedDict):
    deal_seq: NotRequired[int]
    at: NotRequired[str]
    changed: NotRequired[list[ChangedItem]]
    deal_id: str


class DealPublicDealV2(TypedDict):
    schema: Literal["afb.deal.v2"]
    deal_id: str
    revision: int
    target: DealTarget
    direction: Literal["long", "short"]
    entry: list[EntryItem]
    stop_loss: NotRequired[DealPublicExitList]
    take_profit: NotRequired[DealPublicExitList]
    sizing: DealSizing
    execution_policy: NotRequired[DealExecutionPolicy]
    source: DealPublicSource


class DealPublicExitListItem(TypedDict):
    leg_id: NotRequired[LegId]
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: DealV2ConditionNode
    source: NotRequired[DealV2LegSource]


DealPublicExitList: TypeAlias = list[DealPublicExitListItem]


class DealPublicSource(TypedDict):
    tradeplan_id: str


DealPublicV1: TypeAlias = DealPublicDealV2


class DealPublishPayload(TypedDict):
    deal: DealV2
    definition_hash: NotRequired[str]


class DealRejectedPayload(TypedDict):
    at: NotRequired[str]
    code: str
    command_type: NotRequired[str]
    deal_id: NotRequired[str | float | int | bool | dict[str, Any] | list[Any] | None]
    message: NotRequired[str]
    broker_error: NotRequired[PayloadsDealRejectedBrokerError]


class DealReportPayload(TypedDict):
    """
    Report attached to deal.status_changed(closed) with the trade-based fill log for the just-closed deal. It may be sent again for the same deal as a PATCH (same fills, enriched with data the broker books later, e.g. `fills[].exchange_fee`; every send gets a new `deal_seq` and idempotency key) — a consumer merges by `trade_id` and must not treat the repeat as a second close. `trade_id` is not required — tolerant of older BF versions that predate it. The `summary` block (entry/exit_avg_price, realized_pnl, total_commission) was removed in v2.0.10: it had no consumers (AFB computes realized PnL itself from fills/order events), was never in `required`, and `additionalProperties: true` keeps old and new payloads mutually valid — a PATCH, not a breaking change. `fills[].commission` was removed in the same step for the same reason; it is replaced by the optional per-trade `fills[].exchange_fee` (a real consumer exists now: realized P&L after exchange fee) — BROKER commission is intentionally not carried per deal.
    """

    deal_seq: NotRequired[int]
    at: NotRequired[str]
    close_reason: NotRequired[str]
    deal_id: str
    revision: int
    status: str
    fills: NotRequired[list[Fill]]


class DealSizing(TypedDict):
    mode: Literal["lots", "margin", "risk_currency", "risk_factor", "balance_pct"]
    value: DecimalString


class DealSnapshotPayload(TypedDict):
    deal_seq: NotRequired[int]
    deal_id: str
    execution_phase: NotRequired[str]
    observed: NotRequired[dict[str, Any]]
    positions: NotRequired[list[Position3]]
    quantity: NotRequired[int]
    status: NotRequired[str]


class DealSource(TypedDict):
    """
    Provenance of this deal's compiled definition. The AFB compiler writes only `tradeplan_id` — the single source of truth for deal->tradeplan linkage (see the tradeplan/deal separation plan). `kind`/`draft_id` are a deprecated pre-separation pair: new AFB never writes them, they may still appear on persisted records created before the deal-channel-migration offline backfill ran. Left open (no additionalProperties restriction, matching the rest of this wire schema) since AFB may carry extra compile metadata here (e.g. `compiled_at`, `primitive_snapshot`, and — Фаза B2 — `leg_ids` [{entry,stop_loss,take_profit}: [leg_id|null, ...], parallel to the matching deal.v2.json leg array] and `removed_plan_leg_ids` [string[], tombstoned plan leg_ids]) that BF does not interpret; AFB's own public projection reduces this object to `tradeplan_id` alone (afbws/deal.public.v1.json#/$defs/source) — the only piece that survives elsewhere is `leg_ids`, re-projected per leg as `leg_id` on the public v2 legs (afbws/deal.public.v1.json#/$defs/legId), never as part of `source`.
    """

    tradeplan_id: NotRequired[str]
    kind: NotRequired[str]
    draft_id: NotRequired[str]


class DealStateV2(TypedDict):
    """
    Shared per-deal YAML/JSON state, identical on AFB and BF. orders[]/positions[] are the authoritative observed facts; observed{} and execution_phase are derived.
    """

    deal_id: str
    revision: int
    owner_user_id: NotRequired[str]
    status: Literal[
        "draft",
        "publishing",
        "published",
        "active",
        "paused",
        "closed",
        "cancelled",
        "orphaned",
    ]
    execution_phase: NotRequired[
        Literal["idle", "awaiting_entry", "entry_working", "holding", "exit_working"]
    ]
    deal: dict[str, Any]
    orders: NotRequired[list[DealStateV2Order]]
    positions: NotRequired[list[DealStateV2Position]]
    observed: NotRequired[dict[str, Any]]
    source_refs: NotRequired[dict[str, Any]]
    status_history: NotRequired[list[dict[str, Any]]]
    event_journal: NotRequired[list[Any]]
    created_at: NotRequired[str]
    updated_at: NotRequired[str]


class DealStateV2Order(TypedDict):
    order_id: NotRequired[str]
    side: NotRequired[Literal["buy", "sell"]]
    role: NotRequired[
        Literal["entry", "stop_loss", "take_profit", "cancel_close", "backstop"]
    ]
    status: NotRequired[
        Literal[
            "new",
            "partially_filled",
            "filled",
            "cancelled",
            "rejected",
            "watching",
            "expired",
        ]
    ]
    quantity: NotRequired[int]
    filled_quantity: NotRequired[int]
    leg_index: NotRequired[int]
    limit_price: NotRequired[str | None]
    average_price: NotRequired[str | None]
    stop_price: NotRequired[str | None]
    broker_order_id: NotRequired[str]
    updated_at: NotRequired[str]


class DealStateV2Position(TypedDict):
    instrument: NotRequired[dict[str, Any]]
    symbol: NotRequired[str]
    quantity: NotRequired[int]
    average_price: NotRequired[str | None]
    broker_ref: NotRequired[dict[str, Any]]


DealStatus: TypeAlias = Literal[
    "draft",
    "publishing",
    "published",
    "active",
    "paused",
    "closed",
    "cancelled",
    "orphaned",
]


class DealStatusChangedPayload(TypedDict):
    deal_seq: NotRequired[int]
    at: NotRequired[str]
    deal_id: str
    execution_phase: NotRequired[str]
    last_price: NotRequired[str]
    quantity: NotRequired[int]
    revision: int
    status: str


class DealTarget(TypedDict):
    bf_id: str
    broker: str
    instrument: DealInstrument
    binding: NotRequired[dict[str, Any]]
    account_id: NotRequired[str]


class DealV2(TypedDict):
    """
    Multi-entry / multi-exit deal. entry, stop_loss, take_profit are root-level lists; each element may carry an optional `percent` (decimal string) and an optional `logic` (`#/$defs/legJoin`) joining it to the PRECEDING element in the same list — see `legJoin` for the full grammar (groups/buckets, `and`/`or` precedence, `percent` placement). Sum of percents per bucket resolves to 100. The deal-level `direction` (long/short) is the single source of truth for position bias — entry legs no longer carry a per-leg `side`, which would let 'buy' and 'sell' legs coexist in the same deal with no defined semantics (a deal is one position, not a basket of unrelated orders). The broker-facing buy/sell of each leg is derived from `direction` and its role: long entry / short exit -> buy; short entry / long exit -> sell. Reuses order/sizing/target defs from common.v1.json; conditionNode is condition.v1.json's shared vocabulary (see that schema for the full price/indicator/dataset operator semantics) plus the wire-only `node_type` marker. Unlike afb.deal.v1 (fixed above/below/crosses_*/crossing vocabulary), afb.deal.v2 price conditions use condition.v1.json's full operator vocabulary — touch, above/below (inclusive level, no timeframe) and breakout/breakdown/crossing (closed-candle, requires timeframe) — or compare indicator/dataset expressions against a constant or (for indicator/dataset) against another expression of the same kind.
    """

    schema: Literal["afb.deal.v2"]
    deal_id: str
    revision: int
    owner: NotRequired[dict[str, Any]]
    target: DealTarget
    direction: Literal["long", "short"]
    entry: list[EntryItem1]
    stop_loss: NotRequired[DealV2ExitList]
    take_profit: NotRequired[DealV2ExitList]
    sizing: DealSizing
    execution_policy: NotRequired[DealExecutionPolicy]
    archive_reason: NotRequired[str]
    source: NotRequired[DealSource]


class DealV2AcceptedData(TypedDict):
    """
    BF-only fields (`broker_instrument`, `validation`, `broker_sizing`, `binding`, `target_instrument_patch`) are not forwarded.
    """

    command_type: str
    revision: NotRequired[int]
    at: NotRequired[str]


class DealV2Ack(TypedDict):
    """
    Request: `events[]` (afb.deal.trigger_ack.v2), at least one. Response (same `request_id`): `results[]` — one per event, `status` ok | not_found. Exactly one of `events` / `results`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.ack.v2"]
    request_id: AfbwsCommonV1RequestId
    events: NotRequired[list[DealV2AckEvent]]
    results: NotRequired[list[DealV2AckResultItem]]


class DealV2AckEvent(TypedDict):
    schema: Literal["afb.deal.trigger_ack.v2"]
    notification_id: str


class DealV2AckResultItem(TypedDict):
    schema: Literal["afbws.deal.ack_result.v2"]
    notification_id: str
    status: Literal["ok", "not_found"]


class DealV2Amend(TypedDict):
    """
    Request: `items[]` (at least one) of `{deal_id, deal_edit?, base_revision?}`. Response (same `request_id`): `results[]` (amendResult, one per item; a rejected or conflicting row never fails the batch) and `accepted` (any row accepted). Distinguished by `items` vs `results`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.amend.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[DealV2AmendItem]]
    results: NotRequired[list[DealV2AmendResult]]
    accepted: NotRequired[bool]


DealV2AmendField: TypeAlias = Literal[
    "entry", "sizing", "stop_loss", "take_profit", "execution_policy"
]


class DealV2AmendItem(TypedDict):
    """
    Optional `deal_edit` (only the legs/fields overridden on the deal side; anything omitted keeps following the linked tradeplan) and optional `base_revision` (optimistic concurrency: a mismatch rejects this row with `conflict` and the current `item`).
    """

    deal_id: DealV2Id
    deal_edit: NotRequired[DealV2Edit]
    base_revision: NotRequired[int]


class DealV2AmendResult(TypedDict):
    """
    accepted=true: `revision` (the new revision), `status` and `item` (the authoritative record) are set; no message/code. accepted=false: the deal is unchanged, `message` says why and `code` is the machine-readable reason when there is one; `item` (the authoritative current record) is present only with `conflict` — a stale `base_revision` — so the client can adopt it instead of retrying blind. The outcome of the BF confirmation arrives later as `outcome` and `event` pushes.
    """

    deal_id: DealV2Id
    accepted: bool
    revision: NotRequired[int]
    status: NotRequired[DealStatus]
    item: NotRequired[DealV2Detail]
    message: NotRequired[str]
    code: NotRequired[AfbwsCommonV1ErrorCode]


class DealV2AmendedData(TypedDict):
    """
    Light, no snapshot (state: `afbws.deal.record.v2`; BF confirmation: `accepted`/`rejected` events and `afbws.deal.outcome.v2`). Produced by AFB (no `at`).
    """

    revision: int


DealV2BfId: TypeAlias = str


class DealV2ConditionNode1(TypedDict):
    """
    Level touched when min(prev, cur) <= level <= max(prev, cur). `op` may be omitted (accepted on read for wire back-compat with pre-touch-op deals/plans) or given explicitly as "touch" (what AFB now always sends). Executed by BF as a LIMIT order.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1PriceExpr
    right: ConditionV1RightConst
    op: NotRequired[Literal["touch"]]


class DealV2ConditionNode2(TypedDict):
    """
    breakout: last CLOSED candle of `timeframe` has open < level AND close > level. breakdown: open > level AND close < level. crossing: breakout OR breakdown. Evaluated only on candle close, never intra-bar. Executed by BF as a MARKET order.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1PriceExpr
    right: ConditionV1RightConst | ConditionV1RightTrend
    op: Literal["breakout", "breakdown", "crossing"]
    timeframe: ConditionV1Timeframe


class DealV2ConditionNode3(TypedDict):
    """
    Inclusive price level: above = cur >= level, below = cur <= level. Optional `duration` (real continuous seconds on BF's monotonic clock) for protective-time debounce. Executed by BF as a MARKET order.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1PriceExpr
    right: ConditionV1RightConst | ConditionV1RightTrend
    op: ConditionV1PriceLevelOp
    duration: NotRequired[ConditionV1Duration]


class DealV2ConditionNode4(TypedDict):
    """
    Scalar comparison (see #/$defs/scalarOp) of an indicator against a constant or another indicator expression. `timeframe` is optional at the schema level (this same conditionNode is reused by afb.alarm.v2, where the timeframe lives on the alarm itself, not the node) but is REQUIRED by the BF executor for afb.deal.v2/afb.tradeplan.v2 indicator conditions — see condition_semantics module docstring. When present, it applies to BOTH sides of the comparison: left and right are evaluated on the same bar series. Indicator values are a (previous CLOSED bar, current FORMING bar) pair, matching evaluate_scalar_op's cur/prev semantics.
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1IndicatorExpr
    right: ConditionV1RightConst | ConditionV1IndicatorExpr
    op: ConditionV1ScalarOp
    timeframe: NotRequired[ConditionV1Timeframe]


class DealV2ConditionNode5(TypedDict):
    """
    Scalar comparison (see #/$defs/scalarOp) of a dataset series value against a constant or another dataset series of the same `source` (the first part of the series' `field`, e.g. `positions`, `trades`: the same snapshot and time; checked by AFB, not by this schema).
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1DatasetExpr
    right: ConditionV1RightConst | ConditionV1DatasetExpr
    op: ConditionV1ScalarOp


class DealV2ConditionNode6(TypedDict):
    """
    Fires as soon as a live price exists — no price level of its own. Replaces the pre-2.0.9 sentinel of a price/touch-or-above condition against a zero const (still accepted on read indefinitely for deals/tradeplans already persisted in that shape — see condition_semantics module docstring). `op` and `right` are placeholders required only for structural symmetry with the other branches; their VALUE carries no meaning and must never be read by any consumer — dispatch on `left.source == "immediate"` alone. Meaningful only on an entry leg (BF/AFB reject it on stop_loss/take_profit — a condition that is always true would close a position instantly); `duration` is inapplicable and rejected by consumers, not by this schema (matching this vocabulary's existing convention: role/field applicability that depends on where the node sits, not on the node's own shape, is enforced by consumers, e.g. protocol/validation.py).
    """

    node_type: NotRequired[Literal["event"]]
    id: NotRequired[str]
    left: ConditionV1ImmediateExpr
    right: ConditionV1RightConst
    op: Literal["above"]


class DealV2ConditionNode7(TypedDict):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """

    node_type: Literal["event"]


class DealV2ConditionNode10(DealV2ConditionNode3, DealV2ConditionNode7):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """


class DealV2ConditionNode11(DealV2ConditionNode4, DealV2ConditionNode7):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """


class DealV2ConditionNode12(DealV2ConditionNode5, DealV2ConditionNode7):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """


class DealV2ConditionNode13(DealV2ConditionNode6, DealV2ConditionNode7):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """


class DealV2ConditionNode8(DealV2ConditionNode1, DealV2ConditionNode7):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """


class DealV2ConditionNode9(DealV2ConditionNode2, DealV2ConditionNode7):
    """
    Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
    """


DealV2ConditionNode: TypeAlias = (
    DealV2ConditionNode8
    | DealV2ConditionNode9
    | DealV2ConditionNode10
    | DealV2ConditionNode11
    | DealV2ConditionNode12
    | DealV2ConditionNode13
)


"""
Wire-level condition node: same vocabulary as condition.v1.json#/$defs/conditionNode, plus the mandatory `node_type` envelope marker used on the AFB<->BF wire (trade-plan conditions, which never cross the wire, don't carry it).
"""


class DealV2ConditionTriggeredData(TypedDict):
    condition_id: str
    price: NotRequired[str | None]
    phase: DealV2OrderRole
    at: NotRequired[str]


class DealV2CreatedData(TypedDict):
    """
    Light, no snapshot: the full state arrives as `afbws.deal.record.v2`. Produced by AFB (no `at`).
    """

    revision: int


class DealV2DeletedData(TypedDict):
    reason: NotRequired[str]
    archived_at: NotRequired[str]
    revision: NotRequired[int]
    at: NotRequired[str]


class DealV2Detail(TypedDict):
    """
    Allow-list built by backend/trade/public_views.py::deal_detail. `deal` is the public afb.deal.v2 projection (deal.public.v1.json). `editable_fields` lists what the current status/execution_phase allows to amend.
    """

    deal_id: DealV2Id
    revision: int
    status: DealStatus
    execution_phase: DealExecutionPhase
    bf_id: DealV2BfId
    account_id: str
    tradeplan_id: TradeplanId
    instrument_key: AfbwsCommonV1InstrumentKey
    market: NotRequired[Literal["stock", "futures", "currency"]]
    direction: Literal["long", "short"]
    sizing: NotRequired[DealSizing]
    execution_policy: NotRequired[DealExecutionPolicy]
    broker_sizing: NotRequired[DealV2SizingDisplay]
    realized_pnl: NotRequired[DealV2RealizedPnl]
    position: NotRequired[DealV2OpenPosition]
    created_at: str
    updated_at: str
    deal: DealPublicV1
    editable_fields: list[DealV2AmendField]


class DealV2Edit(TypedDict):
    entry: NotRequired[DealV2RoleEdit]
    stop_loss: NotRequired[DealV2RoleEdit]
    take_profit: NotRequired[DealV2RoleEdit]
    sizing: NotRequired[DealSizing]
    execution_policy: NotRequired[DealExecutionPolicy]


class DealV2Error(TypedDict):
    """
    Only for a whole request (invalid_schema, invalid_channel, forbidden, internal_error, ...). Per-deal failures of a batched publish/rebind/operation/amend are rows with accepted=false in that response's `results[]` (a stale `base_revision` is `code: conflict` with the current `item` there); no code carries `item` or `details`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.error.v2"]
    request_id: AfbwsCommonV1RequestId
    code: AfbwsCommonV1ErrorCode
    message: str


class DealV2Event(TypedDict):
    """
    `events[]` (at least one) in order of occurrence, each a typed eventItem (a thin, allow-listed fact — never a state snapshot or a raw BF payload).
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.event.v2"]
    events: list[DealV2EventItem]


class DealV2EventConditionTriggered(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["condition"]
    event: Literal["triggered"]
    logged_at: str
    data: DealV2ConditionTriggeredData


class DealV2EventDealAccepted(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["accepted"]
    logged_at: str
    data: DealV2AcceptedData


class DealV2EventDealAmended(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["amended"]
    logged_at: str
    data: DealV2AmendedData


class DealV2EventDealCreated(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["created"]
    logged_at: str
    data: DealV2CreatedData


class DealV2EventDealDeleted(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["deleted"]
    logged_at: str
    data: DealV2DeletedData


class DealV2EventDealOrdersSynced(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["orders_synced"]
    logged_at: str
    data: DealV2OrdersSyncedData


class DealV2EventDealPositionsSynced(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["positions_synced"]
    logged_at: str
    data: DealV2PositionsSyncedData


class DealV2EventDealRejected(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["rejected"]
    logged_at: str
    data: DealV2RejectedData


class DealV2EventDealReport(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["report"]
    logged_at: str
    data: DealV2ReportData


class DealV2EventDealStatusChanged(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["deal"]
    event: Literal["status_changed"]
    logged_at: str
    data: DealV2StatusChangedData


class DealV2EventOrderCancelled(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["order"]
    event: Literal["cancelled"]
    logged_at: str
    data: DealV2OrderData


class DealV2EventOrderCreated(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["order"]
    event: Literal["created"]
    logged_at: str
    data: DealV2OrderCreatedData


class DealV2EventOrderFilled(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["order"]
    event: Literal["filled"]
    logged_at: str
    data: DealV2OrderData


class DealV2EventOrderPartiallyFilled(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["order"]
    event: Literal["partially_filled"]
    logged_at: str
    data: DealV2OrderData


class DealV2EventOrderRejected(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["order"]
    event: Literal["rejected"]
    logged_at: str
    data: AfbwsDealChannelV2OrderRejectedData


class DealV2EventPositionChanged(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["position"]
    event: Literal["changed"]
    logged_at: str
    data: DealV2PositionData


class DealV2EventPositionClosed(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["position"]
    event: Literal["closed"]
    logged_at: str
    data: DealV2PositionData


class DealV2EventPositionOpened(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    category: Literal["position"]
    event: Literal["opened"]
    logged_at: str
    data: DealV2PositionData


DealV2EventItem: TypeAlias = (
    DealV2EventDealCreated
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
    | DealV2EventConditionTriggered
)


class DealV2ExitListItem(TypedDict):
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: DealV2ConditionNode
    source: NotRequired[DealV2LegSource]


DealV2ExitList: TypeAlias = list[DealV2ExitListItem]


DealV2Id: TypeAlias = str


class DealV2Item(TypedDict):
    """
    Same allow-list as dealSummary (see there); with `detail: true` each row additionally carries `deal` (the public afb.deal.v2 projection) and `editable_fields` — together, i.e. a dealDetail. Rows of a list without `detail` never carry them.
    """

    deal_id: DealV2Id
    revision: int
    status: DealStatus
    execution_phase: DealExecutionPhase
    bf_id: DealV2BfId
    account_id: str
    tradeplan_id: TradeplanId
    instrument_key: AfbwsCommonV1InstrumentKey
    market: NotRequired[Literal["stock", "futures", "currency"]]
    direction: Literal["long", "short"]
    sizing: NotRequired[DealSizing]
    execution_policy: NotRequired[DealExecutionPolicy]
    broker_sizing: NotRequired[DealV2SizingDisplay]
    realized_pnl: NotRequired[DealV2RealizedPnl]
    position: NotRequired[DealV2OpenPosition]
    created_at: str
    updated_at: str
    deal: NotRequired[DealPublicV1]
    editable_fields: NotRequired[list[DealV2AmendField]]


class DealV2LegEdit(TypedDict):
    index: int
    condition: NotRequired[DealV2ConditionNode]
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]


DealV2LegJoin: TypeAlias = Literal["split", "and", "or"]


DealV2LegSource: TypeAlias = Literal["tradeplan", "deal"]


class DealV2List(TypedDict):
    """
    Request: optional filters `ids[]`, `instrument_keys[]` and/or `tradeplan_ids[]` (all given = intersection; none = every deal of the caller) and optional `detail` (true = rows carry the full editor payload `deal` + `editable_fields`, i.e. a dealDetail; default false = summary rows). Response (same `request_id`): `items[]` (dealItem). There is no separate `get`: use `ids` with `detail: true`. A request carrying `items` is invalid, as is a response carrying a filter.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.list.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[DealV2Id]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    tradeplan_ids: NotRequired[list[TradeplanId]]
    detail: NotRequired[bool]
    items: NotRequired[list[DealV2Item]]


class DealV2NewLeg(TypedDict):
    condition: DealV2ConditionNode
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]


class DealV2OpenPosition(TypedDict):
    """
    Absent entirely means flat (no open position) or not yet known — distinct from a present qty of 0, which is never emitted.
    """

    qty: int
    avg_price: str
    as_of: str


class DealV2Operation(TypedDict):
    """
    Request: `items[]` (at least one). Response (same `request_id`): `results[]` (one per item, partial failures are rows with accepted=false) and `accepted`. Distinguished by `items` vs `results`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.operation.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[DealV2OperationItem]]
    results: NotRequired[list[DealV2Result]]
    accepted: NotRequired[bool]


class DealV2OperationItem(TypedDict):
    deal_id: DealV2Id
    action: Literal["activate", "pause", "resume", "cancel", "reconcile", "delete"]
    cancel_open_orders: NotRequired[bool]


class DealV2OrderCreatedData(TypedDict):
    order_id: str
    side: DealV2OrderSide
    role: DealV2OrderRole
    quantity: NotRequired[int]
    price: NotRequired[str | None]
    status: DealV2OrderEventStatus
    at: NotRequired[str]
    broker_order_id: NotRequired[str]


class DealV2OrderData(TypedDict):
    """
    An order changed its status. For an execution (order.filled / order.partially_filled) AFB builds the item from its execution row (trade), not from the deal event journal: `price` (the execution price) and `filled_quantity` (the order's total executed quantity up to and including this execution) are taken from that row, `quantity` is the order's quantity, and `amount` / `fee` / `currency` are added. `order_id` keeps the earlier form (for a broker account, BF's client_order_id).
    """

    order_id: str
    side: DealV2OrderSide
    role: DealV2OrderRole
    quantity: NotRequired[int]
    price: NotRequired[str | None]
    status: DealV2OrderEventStatus
    at: NotRequired[str]
    filled_quantity: NotRequired[int]
    leg_index: NotRequired[int]
    amount: NotRequired[str]
    fee: NotRequired[str]
    currency: NotRequired[str]
    reason: NotRequired[str]


DealV2OrderEventStatus: TypeAlias = Literal[
    "new",
    "partially_filled",
    "filled",
    "cancelled",
    "rejected",
    "watching",
    "expired",
    "unknown",
]


DealV2OrderRole: TypeAlias = Literal[
    "entry", "stop_loss", "take_profit", "cancel_close", "backstop", "external_close"
]


DealV2OrderSide: TypeAlias = Literal["buy", "sell"]


class DealV2OrdersSyncedData(TypedDict):
    """
    Marker event: the changed orders arrive as separate order.* events and in the record.
    """

    at: NotRequired[str]


class DealV2Outcome(TypedDict):
    """
    A separate push, so the client does not need the whole record just to show a toast; `items[]` (at least one), each is an independent outcome (see outcomeItem).
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.outcome.v2"]
    items: list[DealV2OutcomeItem]


class DealV2OutcomeItem(TypedDict):
    """
    A separate push, so the client does not need the whole record just to show a toast. AFB composes no user-facing texts: it passes through what BF returned, the text is built on the frontend. result=rejected: any BF rejection (`code` required). result=accepted: only the confirmation of `deal.amend` (the one accepted outcome the server reports), without code/message/broker_error.
    """

    deal_id: DealV2Id
    bf_id: DealV2BfId
    command: str | None
    result: Literal["accepted", "rejected"]
    code: NotRequired[str]
    message: NotRequired[str | None]
    broker_error: NotRequired[PayloadsDealRejectedBrokerError]


class DealV2Pnl(TypedDict):
    """
    Not persisted. ONE push per tick for all open deals of the user: `items[]` (at least one).
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.pnl.v2"]
    items: list[DealV2PnlItem]


class DealV2PnlItem(TypedDict):
    """
    `trend` is deliberately absent — a frontend-only projection computed from consecutive pushes.
    """

    deal_id: DealV2Id
    bf_id: DealV2BfId
    unrealized: str
    currency: str
    qty: int
    avg_price: str
    last_price: str
    as_of: str


class DealV2PositionData(TypedDict):
    symbol: str
    quantity: int
    average_price: NotRequired[str | None]
    at: NotRequired[str]
    close_reason: NotRequired[str]


class DealV2PositionsSyncedData(TypedDict):
    """
    Marker event (declared by the BF protocol; current BF versions do not emit it).
    """

    at: NotRequired[str]


class DealV2Publish(TypedDict):
    """
    Request: `items[]` (at least one) of `{tradeplan_id, bf_id, account_id}` (no inline plan draft, 1:1 per row). Response (same `request_id`): `results[]` (one per item; a failed row is accepted=false) and `accepted`. Distinguished by `items` vs `results`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.publish.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[DealV2PublishItem]]
    results: NotRequired[list[DealV2Result]]
    accepted: NotRequired[bool]


class DealV2PublishItem(TypedDict):
    tradeplan_id: TradeplanId
    bf_id: DealV2BfId
    account_id: str


class DealV2RealizedPnl(TypedDict):
    """
    Absent entirely means no ledger yet (deal predates it, or has not had an exit fill) — distinct from a present-but-degraded value.
    """

    value: str | None
    degraded: Literal["missing_price", "missing_step_price"] | None
    realized_at: NotRequired[str]


class DealV2Rebind(TypedDict):
    """
    Request: `items[]` (at least one) of `{deal_id, bf_id}` (the backend resolves the source tradeplan via the deal's own link). Response (same `request_id`): `results[]` and `accepted`; if the new target changes a deal id, that row's `deal_id`/`item` carry the NEW id. Distinguished by `items` vs `results`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.rebind.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[DealV2RebindItem]]
    results: NotRequired[list[DealV2Result]]
    accepted: NotRequired[bool]


class DealV2RebindItem(TypedDict):
    deal_id: DealV2Id
    bf_id: DealV2BfId
    account_id: str


class DealV2Record(TypedDict):
    """
    REPLACE per deal: for every item the client overwrites its cached copy identified by `item.deal_id`, never merges. One mutation (one batch command) = ONE push carrying all deals it changed. It carries NO command outcome — that is `afbws.deal.outcome.v2`; and no thin events are merged into it — see `afbws.deal.event.v2`.
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.record.v2"]
    items: list[DealV2Detail]


class DealV2RejectedData(TypedDict):
    code: str
    message: NotRequired[str]
    command_type: NotRequired[str]
    broker_error: NotRequired[PayloadsDealRejectedBrokerError]
    at: NotRequired[str]


class DealV2ReportData(TypedDict):
    status: DealStatus
    close_reason: NotRequired[str]
    fills: NotRequired[list[DealV2ReportFill]]
    at: NotRequired[str]


class DealV2ReportFill(TypedDict):
    trade_id: NotRequired[str]
    order_id: str
    role: DealV2OrderRole
    side: DealV2OrderSide
    price: NotRequired[str | None]
    quantity: NotRequired[int]
    timestamp: NotRequired[str | None]


class DealV2Result(TypedDict):
    """
    accepted=true: `bf_id` and `status` are set (status is `deleted` after a delete), `revision` is the deal's revision and `item` the authoritative record when the deal still exists. accepted=false: only `message` (why) — the command did not touch the deal, so there is no status/revision. When a rebind changes the deal id, `deal_id`/`item` carry the NEW id — the client must drop the old cache key.
    """

    deal_id: DealV2Id
    bf_id: NotRequired[DealV2BfId]
    status: NotRequired[DealV2ResultStatus]
    accepted: bool
    revision: NotRequired[int]
    item: NotRequired[DealV2Detail]
    message: NotRequired[str]


DealV2ResultStatus: TypeAlias = DealStatus | Literal["deleted"]


class DealV2RoleEdit(TypedDict):
    """
    Indices refer to the CURRENT deal's leg array for that role at base_revision — never a tradeplan's, never leg_id. edited/removed_indices/reset_indices apply to existing legs; new_legs are appended after them. See AFB backend tradeplans/overrides.py::apply_deal_edit for the exact merge order.
    """

    edited: NotRequired[list[DealV2LegEdit]]
    removed_indices: NotRequired[list[int]]
    reset_indices: NotRequired[list[int]]
    new_legs: NotRequired[list[DealV2NewLeg]]


class DealV2SizingDisplay(TypedDict):
    lots: NotRequired[int]
    required_cash: NotRequired[str]
    resolved_lots: NotRequired[int]


class DealV2StatusChangedData(TypedDict):
    """
    Deletion/archival is NOT a status: it is the `deleted` event.
    """

    status: DealStatus
    execution_phase: NotRequired[DealExecutionPhase]
    last_price: NotRequired[str]
    cancel_reason: NotRequired[str]
    quantity: NotRequired[int]
    at: NotRequired[str]


class DealV2Summary(TypedDict):
    """
    Explicit allow-list built by backend/trade/public_views.py::deal_summary, never a serialization of the persisted DealState (source_refs, status_history, event_journal, raw orders/positions, observed, owner_user_id never appear). `sizing` is the user-set {mode,value} from the «Риск и объём» block — NOT the broker_sizing projection, see `broker_sizing`.
    """

    deal_id: DealV2Id
    revision: int
    status: DealStatus
    execution_phase: DealExecutionPhase
    bf_id: DealV2BfId
    account_id: str
    tradeplan_id: TradeplanId
    instrument_key: AfbwsCommonV1InstrumentKey
    market: NotRequired[Literal["stock", "futures", "currency"]]
    direction: Literal["long", "short"]
    sizing: NotRequired[DealSizing]
    execution_policy: NotRequired[DealExecutionPolicy]
    broker_sizing: NotRequired[DealV2SizingDisplay]
    realized_pnl: NotRequired[DealV2RealizedPnl]
    position: NotRequired[DealV2OpenPosition]
    created_at: str
    updated_at: str


class DealV2TriggerRejected(TypedDict):
    schema: Literal["afb.deal.trigger.v2"]
    notification_id: str
    deal_id: DealV2Id
    bf_id: DealV2BfId
    event: Literal["rejected"]
    created_at: str
    data: DealV2RejectedData


class DealV2TriggerReport(TypedDict):
    schema: Literal["afb.deal.trigger.v2"]
    notification_id: str
    deal_id: DealV2Id
    bf_id: DealV2BfId
    event: Literal["report"]
    created_at: str
    data: DealV2TriggerReportData


class DealV2TriggerReportData(TypedDict):
    status: DealStatus
    close_reason: NotRequired[str]


class DealV2TriggerStatusChanged(TypedDict):
    schema: Literal["afb.deal.trigger.v2"]
    notification_id: str
    deal_id: DealV2Id
    bf_id: DealV2BfId
    event: Literal["status_changed"]
    created_at: str
    data: DealV2StatusChangedData


DealV2TriggerEvent: TypeAlias = (
    DealV2TriggerStatusChanged | DealV2TriggerRejected | DealV2TriggerReport
)


class DealV2Triggered(TypedDict):
    """
    Server-initiated; same ack discipline as alarms: a reconnect redelivers events that were not acked (afbws.deal.ack.v2).
    """

    channel: Literal["deal"]
    schema: Literal["afbws.deal.triggered.v2"]
    events: list[DealV2TriggerEvent]


DealChannelV2Message: TypeAlias = (
    DealV2List
    | DealV2Publish
    | DealV2Rebind
    | DealV2Operation
    | DealV2Amend
    | DealV2Ack
    | DealV2Error
    | DealV2Record
    | DealV2Outcome
    | DealV2Event
    | AfbwsDealChannelV2Events
    | DealV2Pnl
    | DealV2Triggered
)


class Deals(TypedDict):
    revision: int
    status: str
    execution_phase: NotRequired[str]
    definition_hash: NotRequired[str]
    deal_seq: NotRequired[int]
    archived: bool


class Deals1(TypedDict):
    revision: int
    status: str
    execution_phase: NotRequired[str]
    definition_hash: NotRequired[str]
    applied_deal_seq: NotRequired[int]
    archived: bool


DecimalString: TypeAlias = str


class Details(TypedDict):
    catalog_revision: NotRequired[int]
    user_revision: NotRequired[int]
    set_ids: NotRequired[list[str]]
    asset_ids: NotRequired[list[str]]
    instrument_keys: NotRequired[list[str]]
    limit: NotRequired[Limit]


class Diff(TypedDict):
    """
    Response and push. `paper` — the AFB account, `broker` — the broker snapshot.
    """

    cash: Cash
    positions: list[Position]


class Display(TypedDict):
    instrument_label: str
    condition_op: str
    condition_description: str
    condition_text: str


class Display1(TypedDict):
    instrument_label: str
    title: str
    text: NotRequired[str]


class Display2(TypedDict):
    connector_label: str
    title: str
    text: NotRequired[str]


class Document(TypedDict):
    """
    Response only. Screener export content as is; see AFB/docs/SCREENER_RESULTS.md.
    """

    contract_version: NotRequired[int]


class Emitter(TypedDict):
    """
    The issuer; null when the bond has none in the reference.
    """

    emitter_id: int
    title: str
    inn: str | None
    rating_group: AfbwsBondsChannelV1RatingGroup | None
    rating_changed_at: str | None


class Entry(TypedDict):
    entry_id: str
    account_id: NotRequired[str]
    symbol: str
    qty: int
    avg_price: NotRequired[str | None]
    origin: Literal[
        "bootstrap",
        "orphan_residual",
        "deal_archived",
        "external_close",
        "entry_only_release",
    ]
    source_deal_id: NotRequired[str | None]
    note: NotRequired[str]
    created_at: NotRequired[str]
    updated_at: NotRequired[str]


class EntryItem(TypedDict):
    leg_id: NotRequired[LegId]
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: DealV2ConditionNode
    source: NotRequired[DealV2LegSource]


class EntryItem1(TypedDict):
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: DealV2ConditionNode
    source: NotRequired[DealV2LegSource]


class Envelope(TypedDict):
    """
    Signed transport envelope for afb.execution.v1. Every wire message is one of these. payload_hash and signature are computed over canonical JSON (sort_keys, separators=(',',':'), UTF-8); signing string is '{protocol}|{type}|{message_id}|{created_at}|{payload_hash}'.
    """

    protocol: Literal["afb.execution.v1"]
    message_id: str
    correlation_id: NotRequired[str | None]
    causation_id: NotRequired[str | None]
    sender: str
    recipient: str
    type: str
    created_at: str
    expires_at: str
    idempotency_key: NotRequired[str]
    payload_hash: str
    payload: dict[str, Any]
    signature: EnvelopeSignature


class EnvelopeSignature(TypedDict):
    alg: Literal["Ed25519"]
    key_id: str
    value: str


class Error(TypedDict):
    code: Literal[
        "not_found", "bf_offline", "unsupported_action", "internal_error", "unavailable"
    ]
    message: str


class ExchangeFee(TypedDict):
    """
    Exchange fee (Finam `AccountTrade.commission`, the BUYSELLFEE part) charged for this very trade. The broker books it after clearing, so it is absent in the closing report and arrives later in a repeated deal.report (same fills, new `deal_seq`) — consumers merge it by `trade_id`. The BROKER commission is deliberately NOT part of this payload: it depends on the tariff (per contract, % of daily turnover, side-dependent) and cannot be attributed to a single deal; it travels per account in broker.accounts `broker_fees`.
    """

    value: str
    currency: str


class Expiration(TypedDict):
    warning_days: NotRequired[int]
    enabled: NotRequired[bool]
    notify: NotRequired[bool]


FavoritePreset: TypeAlias = str


class Features(TypedDict):
    dry_run: NotRequired[bool]
    server_sltp: NotRequired[bool]
    execution_modes: NotRequired[list[Literal["client", "hybrid", "server"]]]
    reports_api: NotRequired[bool]
    facts_history: NotRequired[bool]
    market_calendar: NotRequired[bool]


class Fill(TypedDict):
    trade_id: NotRequired[str]
    order_id: str
    price: NotRequired[str | float | int | bool | dict[str, Any] | list[Any] | None]
    quantity: NotRequired[int]
    exchange_fee: NotRequired[ExchangeFee]
    role: str
    side: str
    timestamp: NotRequired[str | float | int | bool | dict[str, Any] | list[Any] | None]


class Forecast(TypedDict):
    """
    Response and push. Forecast of the future payments and of the equity.
    """

    months: AfbwsPortfolioChannelV1PerformanceForecastTable
    horizons: list[Horizon]


class Frame(TypedDict):
    """
    Size in px of the `charts + addon` frame at save time.
    """

    width: int
    height: int


class Freshness(TypedDict):
    enabled: NotRequired[bool]
    interval_sec: NotRequired[float]
    candles_lag_min: NotRequired[float]
    positions_lag_min: NotRequired[float]


Gap = TypedDict(
    "Gap",
    {
        "from": str,
        "to": str,
    },
)


class GpV2(TypedDict):
    """
    The AFB graphic-primitive entity (the only one; afb.gp.v1 was removed). Notable points: (1) the instrument is identified by the full composite `instrument_key` (afbws/common.v1.json#/$defs/instrumentKey) instead of the short `ticker`; (2) new kinds `trendline` and `fibonacci` — both two-anchor primitives; `trendline` is a sloped level: a straight line through start and stop, extended to the right beyond stop; undefined to the left of start; (3) the primitive's own parameters (`start`, `stop`, `text`) live in the `settings` dictionary, not at the root, so a kind can gain parameters without touching the envelope. ROOT = identity and server-side ownership: `schema`, `id`, `instrument_key`, `kind`, `tradeplan_id` (all other parameters go to `settings`). `settings` is REQUIRED and strictly typed by `kind` (enforced by the `allOf` below, each branch is additionalProperties:false): line/line_enter/line_sl/line_tp → `primitiveSettingsLine` {start}; note → `primitiveSettingsNote` {start, text? (≤160)}; rectangle → `primitiveSettingsRect` {start, stop, text? (≤160)}; arrow_up/arrow_down → `primitiveSettingsLine` {start}; zone/ruler/trendline/fibonacci → `primitiveSettingsTwoPoint` {start, stop}. The former v1 (`afb.gp.v1`, flat start/stop/text) has been removed. Promotes the parked settings.primitives[secid][] draft (draft/primitive.v1.json) into a strict canonical entity. Whether a primitive is REFERENCED BY a tradeplan's condition is still derived fresh from the tradeplans themselves on every read, never persisted here. OWNERSHIP is different and is persisted — see `tradeplan_id`. `rectangle` is drawn strictly between its two corners (unlike zone, which extends to the right edge); `arrow_up`/`arrow_down` are single-point arrows with the tip at the price.
    """

    schema: Literal["afb.gp.v2"]
    id: str
    instrument_key: AfbwsCommonV1InstrumentKey
    kind: Literal[
        "line",
        "line_enter",
        "line_sl",
        "line_tp",
        "note",
        "zone",
        "ruler",
        "trendline",
        "fibonacci",
        "arrow_up",
        "arrow_down",
        "rectangle",
    ]
    settings: (
        GpV2PrimitiveSettingsLine
        | GpV2PrimitiveSettingsNote
        | GpV2PrimitiveSettingsRect
        | GpV2PrimitiveSettingsTwoPoint
    )
    tradeplan_id: NotRequired[TradeplanId]


class GpV2CandleStyle(TypedDict):
    """
    Complete style: all keys are required, unknown keys are rejected. The wick is drawn in the body colour. Volume bars under the candles use their own up/down colours.
    """

    chartType: Literal["candles", "bars"]
    upColor: GpV2StyleColor
    downColor: GpV2StyleColor
    volumeUpColor: GpV2StyleColor
    volumeDownColor: GpV2StyleColor


class GpV2Dataset(TypedDict):
    """
    A node of the dataset tree: a series, a group or a shadow. The kind is told by the data, there is no kind column. SERIES: `field` is set; a primary-data field (or the candle series) that staff made available, with a name and a style. GROUP: no `field`, `scope` as the parent allows, the parent is a group or the root; groups only organise the tree, their `style` is always `{}`. SHADOW: no `field`, `scope: personal`, `parent_id` is a SHARED series; it is the caller's personal style of that series and has its OWN `id` (not the id of the series): only `style` (and optionally its own `name`) is meaningful, readers take `field`/`unit` from the parent and `name` from the parent when the shadow has none; any user may create it, at most one per (owner, shared series), it is visible and pushed to its owner only. `scope: shared` is visible to everyone, changed and deleted by staff only; a shared preset may reference shared series only; a shared row cannot have a personal group as parent. `parent_id` is the id of the parent group (series, group) or of the shared series (shadow); absent or null is the root; cycles are forbidden. `field` is immutable after creation: another field is a new series. `name` is required for a series and a group (checked by the server), optional for a shadow. `unit` is filled by the server from the field registry for series only and is ignored in `set`. `style` is the complete style (see `$defs/datasetStyle`); the kind-vs-keys check is done by the server. A series is usable in alarm/plan/deal conditions (`condition.v1.json#/$defs/datasetExpr`) when its `field` is `<source>.<name>` without `@median`/`@window` and the pair is in AFB's condition dictionary for the instrument's market.
    """

    id: GpV2DatasetId
    parent_id: NotRequired[GpV2DatasetId | None]
    scope: Literal["shared", "personal"]
    name: NotRequired[str]
    field: NotRequired[GpV2DatasetRef]
    unit: NotRequired[
        Literal[
            "price",
            "lots",
            "rub",
            "count",
            "contracts",
            "persons",
            "ratio",
            "hhi",
            "percent",
        ]
    ]
    style: GpV2DatasetStyle


GpV2DatasetId: TypeAlias = str


GpV2DatasetRef: TypeAlias = str


class GpV2DatasetRejection(TypedDict):
    id: str
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]


class GpV2Delete(TypedDict):
    """
    Request (`request_id` present): `ids[]` and/or `instrument_keys[]` (at least one; `instrument_keys` = every FREE primitive of those instruments in one call). Primitives owned by a tradeplan (`tradeplan_id`) are never removed here — they come back in `rejected[]` with `code: conflict` and `details` (linked plans/deals). Response (same `request_id`): `ids[]` = ids actually removed (possibly empty), `rejected[]`. Push (no `request_id`): `ids[]` removed by the server; `instrument_keys`/`rejected` are not allowed.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.delete.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: NotRequired[list[Id]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    rejected: NotRequired[list[GpV2Rejection]]


class GpV2Error(TypedDict):
    """
    Used when the request as a whole fails (invalid_schema, forbidden channel, internal_error, ...). Per-item failures of a batched set/delete/indicator.* are reported in that response's `rejected[]`, not here. `details` is populated on `conflict`.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.error.v2"]
    request_id: AfbwsCommonV1RequestId
    code: AfbwsCommonV1ErrorCode
    message: str
    details: NotRequired[GpV2ErrorDetails]


class GpV2ErrorDetails(TypedDict):
    tradeplan_ids: NotRequired[list[str]]
    deal_ids: NotRequired[list[str]]
    locked_scopes: NotRequired[list[Literal["entry", "stop_loss", "take_profit"]]]


class GpV2Indicator(TypedDict):
    """
    `scope: shared` indicators are common to all users and editable only by a manager; `personal` belong to the caller. `settings` carry the calculation parameters only, `style` the complete look of the series. Whether an indicator is shown on the chart is not part of the protocol (per-device view setting kept in the client's localStorage). `type` is an open string (pattern `^[a-z][a-z0-9_]*$`), not an enum; the server computes only wma/kama/psar (alarm indicator conditions, virtual account), other types are stored and returned as is. Type `cot` is chart-only.
    """

    id: str
    type: str
    settings: GpV2IndicatorSettings
    style: GpV2SeriesStyle
    scope: Literal["shared", "personal"]


class GpV2IndicatorDelete(TypedDict):
    """
    Request: `ids[]` (shared ones: manager only, otherwise rejected with `forbidden`; unknown id: `not_found`). Response (same `request_id`): `ids[]` actually removed + `rejected[]`. Push (no `request_id`): shared indicators deleted by a manager (`ids[]`, `rejected` not allowed).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.indicator.delete.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: list[Id]
    rejected: NotRequired[list[GpV2IndicatorRejection]]


class GpV2IndicatorList(TypedDict):
    """
    Request: only `request_id`. Response (same `request_id`): `items[]` — the caller's merged list (shared + personal).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.indicator.list.v2"]
    request_id: AfbwsCommonV1RequestId
    items: NotRequired[list[GpV2Indicator]]


class GpV2IndicatorRejection(TypedDict):
    id: str
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]


class GpV2IndicatorSet(TypedDict):
    """
    Request: upsert by `id`, batched. Personal indicators for everyone; `scope: shared` only for a manager (otherwise that item is rejected with `forbidden`). Response (same `request_id`): applied `items[]` (possibly empty) + `rejected[]`. Push (no `request_id`): changed SHARED indicators to every connection with this capability (full authoritative records); personal ones are never pushed. Whether an indicator is drawn on the chart is NOT part of the protocol — it is a per-device view setting kept in the client's localStorage.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.indicator.set.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[GpV2Indicator]
    rejected: NotRequired[list[GpV2IndicatorRejection]]


class GpV2IndicatorSettings(TypedDict):
    """
    Calculation parameters of an indicator (not its look: colour, width and dash style are in `indicator.style`). Typed optional keys of the built-in indicators: period (wma, cot); erPeriod/fastPeriod/slowPeriod (kama); start/maximum/increment (psar). Any other key is allowed (value: number, string or boolean), except `enabled` (per-device view flag, never protocol) and `color`/`lineWidth`/`lineStyle` (moved to `style`) — indicators are computed by the frontend, so a new indicator brings its own parameters without a protocol change. Mirrors the parameter part of IndicatorInstance.settings of the frontend chart.
    """

    enabled: NotRequired[Any]
    color: NotRequired[Any]
    lineWidth: NotRequired[Any]
    lineStyle: NotRequired[Any]
    period: NotRequired[int]
    erPeriod: NotRequired[int]
    fastPeriod: NotRequired[int]
    slowPeriod: NotRequired[int]
    start: NotRequired[float]
    maximum: NotRequired[float]
    increment: NotRequired[float]


class GpV2LineObjectStyle(TypedDict):
    """
    Complete style: all keys are required, unknown keys are rejected. Stored per primitive kind (personal row, otherwise the shared one) and read by the primitives plugin, plan levels (`line_enter`/`line_sl`/`line_tp`) and axis labels. For `note` the colour is that of the callout line, frame and text.
    """

    color: GpV2StyleColor
    lineWidth: GpV2StyleLineWidth
    lineStyle: GpV2StyleLineStyle


class GpV2List(TypedDict):
    """
    Request: optional filters `ids[]` and/or `instrument_keys[]` (both given = intersection; none = every primitive the caller owns). Response: same `request_id`, `items[]` (afb.gp.v2) — possibly empty, never an error for a missing id. There is no separate `get`: use `ids`. `items` is response-only; a request carrying `items` together with a filter is invalid.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.list.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[Id]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    items: NotRequired[list[GpV2]]


class GpV2Point(TypedDict):
    time: int
    price: float


class GpV2Preset(TypedDict):
    """
    A snapshot of a chart layout: which datasets are drawn on which pane. `scope: shared` presets are common to all users and editable only by staff; `personal` belong to the caller. `panes` has three panes: `price` (the candle pane), `upper` and `lower` (the two extra panes); each is an array of at most 16 `presetItem`s, the ORDER is the draw and legend order. Rules (checked by the server in `preset.set`, `validation_error` otherwise; the frontend checks them too): at most 16 items per pane; a dataset does not repeat on one pane (it may on different panes); a referenced dataset must exist, be a SERIES (not a shadow, not a group) and be visible to the author; a shared preset may reference shared series only. The candle series is not placed in panes. Applying a preset copies its `panes` into the chart slot; later edits of the slot do not change the preset, and later edits of a shared preset do not reach those who applied it. WMA/KAMA/PSAR indicators are not part of a preset.
    """

    id: str
    scope: Literal["shared", "personal"]
    name: str
    panes: Panes


class GpV2PresetItem(TypedDict):
    """
    `dataset` is the id of a dataset series (`$defs/dataset.id`). The item carries layout only, no style: `dataset` references a SERIES only (not a shadow and not a group); the style belongs to the series (shared, or the style of the user's shadow of it, applied wherever the series stands).
    """

    dataset: str
    visible: NotRequired[bool]
    scale: NotRequired[Literal["right", "left", "own"]]


class GpV2PrimitiveSettingsLine(TypedDict):
    """
    line, line_enter, line_sl, line_tp, arrow_up, arrow_down.
    """

    start: GpV2Point


class GpV2PrimitiveSettingsNote(TypedDict):
    """
    note.
    """

    start: GpV2Point
    text: NotRequired[str]


class GpV2PrimitiveSettingsRect(TypedDict):
    """
    rectangle: box strictly between the two corner points, optional text inside (<=160).
    """

    start: GpV2Point
    stop: GpV2Point
    text: NotRequired[str]


class GpV2PrimitiveSettingsTwoPoint(TypedDict):
    """
    zone, ruler, trendline, fibonacci.
    """

    start: GpV2Point
    stop: GpV2Point


class GpV2PrimitiveStyles(TypedDict):
    """
    Keys are primitive kinds; a kind that is absent has no stored override (the client falls back to its defaults).
    """

    line: NotRequired[GpV2LineObjectStyle]
    line_enter: NotRequired[GpV2LineObjectStyle]
    line_sl: NotRequired[GpV2LineObjectStyle]
    line_tp: NotRequired[GpV2LineObjectStyle]
    note: NotRequired[GpV2LineObjectStyle]
    zone: NotRequired[GpV2LineObjectStyle]
    ruler: NotRequired[GpV2LineObjectStyle]
    trendline: NotRequired[GpV2LineObjectStyle]
    fibonacci: NotRequired[GpV2LineObjectStyle]
    arrow_up: NotRequired[GpV2LineObjectStyle]
    arrow_down: NotRequired[GpV2LineObjectStyle]
    rectangle: NotRequired[GpV2LineObjectStyle]


class GpV2Rejection(TypedDict):
    """
    `item` carries the authoritative current record when the client should see it (a rejected move restores the server's version, not the client's optimistic one). `details` is populated on `conflict` (linked tradeplans/deals, locked scopes).
    """

    id: str
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]
    item: NotRequired[GpV2]
    details: NotRequired[GpV2ErrorDetails]


class GpV2SeriesStyle(TypedDict):
    """
    Complete style: all keys except the optional `bottomColor` are required, unknown keys are rejected. Used for every dataset that is not `candles`, and for chart indicators. `lineWidth`/`lineStyle` are meaningful for Line/Area/Baseline.
    """

    seriesType: GpV2StyleSeriesType
    color: GpV2StyleColor
    lineWidth: GpV2StyleLineWidth
    lineStyle: GpV2StyleLineStyle
    bottomColor: NotRequired[GpV2StyleColor]


GpV2DatasetStyle: TypeAlias = GpV2CandleStyle | GpV2SeriesStyle | dict[str, Any]


class GpV2Set(TypedDict):
    """
    Request (`request_id` present, `items` = what the client wants stored): upsert by `item.id`, batched (each item carries `settings`; `settings` is replaced as a whole; a client-sent `tradeplan_id` is ignored in favour of the stored one); moving a primitive is the same request as creating or editing one. Response (same `request_id`): `items` = the authoritative stored records that were applied (possibly empty), `rejected[]` = items that were NOT applied, each with a typed reason (partial failure never fails the whole message; the backend alone decides whether a move is safe against linked tradeplans). Push (no `request_id`, server-initiated): ownership delta by id — `items[]` are authoritative afb.gp.v2 records (bind: `tradeplan_id` set on publish/amend; release: `tradeplan_id` cleared on plan physical delete); never a snapshot, `rejected` is not allowed. Primitive removal is conveyed by `afbws.gp.delete.v2` without `request_id`.
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.set.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[GpV2]
    rejected: NotRequired[list[GpV2Rejection]]


class GpV2Style(TypedDict):
    """
    Per-user chart styling of primitives by kind (replaces the legacy `settings.interface.primitive_styles`). Request without `styles` = read. Request with `styles` = write: it creates or replaces the caller's PERSONAL rows for the supplied kinds, kinds not supplied are left as they are. Response (same `request_id`) and push always carry the EFFECTIVE set — every seeded kind with the caller's personal style if there is one, otherwise the shared one. Push (no `request_id`) delivers that set to the user's other connections after a write; `styles` is required there. Each style is a complete `lineObjectStyle` (colour `#rrggbbaa`).
    """

    channel: Literal["gp"]
    schema: Literal["afbws.gp.style.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    styles: NotRequired[GpV2PrimitiveStyles]


GpChannelV2Message: TypeAlias = (
    GpV2List
    | GpV2Set
    | GpV2Delete
    | GpV2IndicatorList
    | GpV2IndicatorSet
    | GpV2IndicatorDelete
    | AfbwsGpChannelV2DatasetList
    | AfbwsGpChannelV2DatasetSet
    | AfbwsGpChannelV2DatasetDelete
    | AfbwsGpChannelV2PresetList
    | AfbwsGpChannelV2PresetSet
    | AfbwsGpChannelV2PresetDelete
    | GpV2Style
    | GpV2Error
)


GpV2StyleColor: TypeAlias = str


GpV2StyleLineStyle: TypeAlias = int


GpV2StyleLineWidth: TypeAlias = int


GpV2StyleSeriesType: TypeAlias = Literal["Line", "Area", "Baseline", "Histogram"]


class Health(TypedDict):
    overall: NotRequired[Literal["ok", "warning", "critical"]]
    points: NotRequired[dict[str, Any]]


class Horizon(TypedDict):
    years: Literal[1, 3, 5]
    equity: float | None


Id: TypeAlias = str


class Instrument(TypedDict):
    shortname: NotRequired[str]
    secname: NotRequired[str]


IssIssColumnsV1Root: TypeAlias = Any


class IssMarketsBondsRoot(TypedDict):
    """
    Bonds on the MOEX stock engine. Main-mode boards: TQOB, TQCB, TQRD, TQUD, TQOY, TQOD, TQOE (the primary board of a bond is picked by AFB's bonds/classify.pick_primary_board_row). Deliberately has no x-iss-marketdata: the market stays out of the generic marketdata cycle; bond quotes come from the bonds channel's own refresh and candles are addressed by the explicit market/board of the instrument.
    """

    securities: Securities


class IssMarketsCurrencyRoot(TypedDict):
    securities: Securities


class IssMarketsFuturesRoot(TypedDict):
    securities: Securities


class IssMarketsFuturesSeriesRoot(TypedDict):
    """
    The actual series channel — asset_code groups contracts (e.g. RTS-9.26/RTS-12.26 -> RTS), name and underlying_asset are what plan_refresh writes onto futures_series.name/underlying_key instead of leaving them null. underlying_asset is legitimately blank for part of the universe (e.g. commodity futures with no single spot underlying); series_refresh.py must not treat that as a parse failure.
    """

    series: Series


class IssMarketsIndexRoot(TypedDict):
    """
    The only market with more than one enabled board today: IMOEX/IMOEX2/RGBI trade on SNDX, RTSI on RTSI. A listing born from this market therefore carries no single board, and its catalog key omits the venue block entirely (MISX:<ticker>, not MISX:<board>:<ticker>) — see catalog_model.Listing.key and the v9->v10 migration notes in catalog_schema.py.
    """

    securities: Securities


class IssMarketsOptionsRoot(TypedDict):
    """
    Architecture only — disabled by default (config/market_source.yaml options.enabled=false). ISS returns ~37k rows / ~13MB for this market (one row per strike per expiration), which the daily refresh, the in-memory pool and the frontend cannot absorb without pagination and a strike filter; that is separate follow-up work. Written now so instrument_type='option' and the options_series channel have a real shape to target instead of a guess.
    """

    securities: Securities


class IssMarketsOptionsSeriesRoot(TypedDict):
    """
    Architecture only — disabled until options.json itself is enabled (see its own description). Mirrors futures_series.json's shape; ISS additionally carries strike-range and settlement fields here that the current parser has no target for.
    """

    series: Series


class IssMarketsStockRoot(TypedDict):
    securities: Securities


class Layout(TypedDict):
    frame: Frame
    dual_chart: bool
    chart2_ratio: float | None
    addon_width: int
    slots: list[Slot]


class Layouts(TypedDict):
    lg: NotRequired[list[ConfigV1DashboardLayoutItem]]


class LeftItem(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    reasons: list[str]


LegId: TypeAlias = str


class Limit(TypedDict):
    key: str
    allowed: int
    requested: int


class LimitsTemplate(TypedDict):
    """
    Response only.
    """

    keys: list[str]
    defaults: dict[str, int]


class LinkConnectorBackstop(TypedDict):
    offset_steps: NotRequired[int]
    max_loss_steps: NotRequired[int]


class LinkConnectorExecutionPolicy(TypedDict):
    """
    База политики исполнения сделок на этом коннекторе.
    """

    max_spread_steps: NotRequired[int]
    execution_mode: NotRequired[Literal["client", "hybrid"]]
    backstop: NotRequired[LinkConnectorBackstop]


class LinkConnectorV3(TypedDict):
    """
    Запись коннектора BF (`afbws.link.connector.v3`). Одна для всех, без ролевых видов: пользователь видит только свои коннекторы (владелец — тот, кто создал). Рантайм-состояние (`connected`, `daemon`, `session`) в запись не входит — оно приходит отдельной записью `afbws.link.state.v3` (операция `status`). `type` и `broker` — открытые множества, не enum: допустимые значения задаёт бэкенд (реестр типов коннектора и каталог брокеров), новый тип или брокер не требует правки схемы; оба задаются при создании и не меняются. Что умеет коннектор, фронт определяет по `commands`, а не по `type`. См. AFB/docs/ws/link.md.
    """

    schema: Literal["afbws.link.connector.v3"]
    bf_id: str
    type: str
    broker: str
    name: str
    description: NotRequired[str]
    enabled: bool
    execution_policy: LinkConnectorExecutionPolicy
    paired: bool
    pairing_expires_at: str | None
    commands: list[Command]
    accounts: list[Account]
    readonly: bool | None
    accounts_at: str | None


class LinkV3Command(TypedDict):
    """
    Запрос: `ids[]` (минимум один, явно, неявного «первого доступного» нет) + `command` — строка, НЕ enum. Допустимые команды определяет реестр бэкенда по типу коннектора (`commands` записи): неизвестная команда или не поддерживаемая типом — отказ `unsupported_action`, BF не на связи — `bf_offline`, не привязан — `not_paired`. Сейчас единственная команда — `restart` (у `daemon`). Новая команда — запись реестра, без новой операции канала; параметров у команд пока нет. Ответ (тот же `request_id`, `rejected` есть, `command` в ответе нет): `ids[]`, которым команда отправлена, + `rejected[]`. Пуша нет; результат команды отражается в `status`.
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.command.v3"]
    request_id: AfbwsCommonV1RequestId
    ids: list[Id]
    command: NotRequired[str]
    rejected: NotRequired[list[LinkV3Rejection]]


class LinkV3Delete(TypedDict):
    """
    Запрос (`request_id`, без `rejected`): `ids[]`, минимум один. Коннектор с активными сделками не удаляется — отказ `conflict`. Ответ (тот же `request_id`, `rejected` есть): `ids[]` реально удалённых (возможно пусто) + `rejected[]`. Пуш (без `request_id`): `ids[]` (минимум один) удалённых коннекторов — убрать по `bf_id`; `rejected` запрещён.
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.delete.v3"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: list[Id]
    rejected: NotRequired[list[LinkV3Rejection]]


class LinkV3Error(TypedDict):
    """
    Поэлементные отказы массовой операции приходят в `rejected[]` ответа, не здесь. `code` — закрытое общее множество errorCode.
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.error.v3"]
    request_id: AfbwsCommonV1RequestId
    code: AfbwsCommonV1ErrorCode
    message: str
    details: NotRequired[dict[str, Any]]


class LinkV3List(TypedDict):
    """
    Запрос (`request_id`, без `items`): необязательный фильтр `ids[]` (нет — все свои коннекторы). Ответ (тот же `request_id`): `items[]` — записи afbws.link.connector.v3 (только свои) и обязательный `brokers[]` — брокеры для формы создания коннектора (список перенесён из `afbws.auth.v1`); в запросе и в пуше `brokers` запрещён. Пуш (без `request_id`, по инициативе сервера): `items[]` (минимум один) созданных/изменённых коннекторов — upsert по `bf_id`, не снимок; удаление — пуш `afbws.link.delete.v3`. Первый запрос list/status подписывает соединение на пуши link. Отдельного `get` нет: используйте `ids`.
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.list.v3"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: NotRequired[list[Id]]
    items: NotRequired[list[LinkConnectorV3]]
    brokers: NotRequired[list[Broker]]


class LinkV3Pair1(TypedDict):
    """
    Запрос: `ids[]`, минимум один (только владелец). Ответ (тот же `request_id`): `items[]` — по одному `{id, item, pairing_string, expires_at}` на начатую привязку + `rejected[]`. Пуша нет (изменение записи — `paired`/`pairing_expires_at` — приходит пушем `afbws.link.set.v3`).
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.pair.v3"]
    request_id: AfbwsCommonV1RequestId
    ids: list[Id]
    items: NotRequired[list[LinkV3PairItem]]
    rejected: NotRequired[list[LinkV3Rejection]]


class LinkV3Pair2(TypedDict):
    """
    Запрос: `ids[]`, минимум один (только владелец). Ответ (тот же `request_id`): `items[]` — по одному `{id, item, pairing_string, expires_at}` на начатую привязку + `rejected[]`. Пуша нет (изменение записи — `paired`/`pairing_expires_at` — приходит пушем `afbws.link.set.v3`).
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.pair.v3"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[Id]]
    items: list[LinkV3PairItem]
    rejected: list[LinkV3Rejection]


LinkV3Pair: TypeAlias = LinkV3Pair1 | LinkV3Pair2


class LinkV3PairItem(TypedDict):
    id: str
    item: LinkConnectorV3
    pairing_string: str
    expires_at: str


class LinkV3Rejection(TypedDict):
    """
    `item` (текущая авторитетная запись) допустим только с кодом `conflict`. Коды: forbidden — создание без capability `trade` или чужой коннектор; limit — достигнут предел `max_connectors`; conflict — у коннектора активные сделки (delete); validation_error — неверные данные, в т.ч. `type`/`broker` в правке; unsupported_action — команда неизвестна или не поддерживается типом коннектора; bf_offline — BF не на связи; not_paired — коннектор не привязан; not_found — нет такого коннектора (или он чужой).
    """

    id: str
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]
    details: NotRequired[dict[str, Any]]
    item: NotRequired[LinkConnectorV3]


class LinkV3Session(TypedDict):
    account_id: str
    capabilities: dict[str, Any]


class LinkV3Set(TypedDict):
    """
    Запрос (`request_id`, без `rejected`): `items[]` входа set (link.connector.v3.json#/$defs/setInput), минимум один. Создание — элемент с новым `bf_id`; правка — существующий `bf_id` и изменяемые поля. Создание требует capability `trade` (иначе отказ `forbidden`) и укладывается в предел `max_connectors` (иначе отказ `limit`); `type`/`broker` в правке — отказ `validation_error`. Ответ (тот же `request_id`, `rejected` есть): применённые `items[]` (авторитетные записи, возможно пусто) + `rejected[]`. Пуш (без `request_id`): `items[]` (минимум один) созданных/изменённых — upsert по `bf_id`; `rejected` запрещён.
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.set.v3"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    items: list[LinkConnectorV3 | LinkV3SetInput]
    rejected: NotRequired[list[LinkV3Rejection]]


class LinkV3SetInput(TypedDict):
    """
    Создание: новый `bf_id` (формат `bf-xxxx-xxxx-xxxx`, клиент задаёт сам), обязательны `type`, `broker`, `name` (проверяет бэкенд: схема допускает любой набор полей, обязательность по виду операции — не её дело). Правка: существующий `bf_id` и любые из `name`, `description`, `enabled`, `execution_policy`. `type` и `broker` в правке бэкенд отклоняет `rejected` с кодом `validation_error` (схема их допускает, решает бэкенд).
    """

    bf_id: str
    type: NotRequired[str]
    broker: NotRequired[str]
    name: NotRequired[str]
    description: NotRequired[str]
    enabled: NotRequired[bool]
    execution_policy: NotRequired[LinkConnectorExecutionPolicy]


class LinkV3Status(TypedDict):
    """
    Запрос (`request_id`, без `items`): необязательный `ids[]` (нет — все свои коннекторы). Ответ (тот же `request_id`): `items[]` записей статуса (afbws.link.state.v3). Пуш (без `request_id`): `items[]` (минимум один) ТОЛЬКО изменившихся статусов — повторные heartbeat без изменения состояния пуша не дают. `updated_at` записи — момент её последнего изменения. Первый запрос list/status подписывает соединение на пуши.
    """

    channel: Literal["link"]
    schema: Literal["afbws.link.status.v3"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    ids: NotRequired[list[Id]]
    items: NotRequired[list[LinkV3StatusItem]]


LinkChannelV3Message: TypeAlias = (
    LinkV3List
    | LinkV3Set
    | LinkV3Delete
    | LinkV3Pair
    | LinkV3Command
    | LinkV3Status
    | LinkV3Error
)


class LinkV3StatusItem(TypedDict):
    """
    Только рантайм-состояние BF — никогда не несёт name/broker/type/политику/конфиг (это `afbws.link.connector.v3`). `updated_at` — момент ПОСЛЕДНЕГО ИЗМЕНЕНИЯ состояния (connected, heartbeat_stale, daemon/session), а не последнего heartbeat: повторные heartbeat без изменений не двигают `updated_at` и не дают пуша. Полей времени/интервала heartbeat нет, клиенту нужен только `heartbeat_stale`. `daemon` — null до первого daemon.status после подключения; `session` — null, пока `connected` = false (отключение сбрасывает оба). Для коннектора типа `session` `connected=false` — штатное состояние, не авария. `dry_run` в `session` нет: AFB его не хранит и не показывает.
    """

    schema: Literal["afbws.link.state.v3"]
    bf_id: str
    connected: bool
    heartbeat_stale: bool
    updated_at: str
    daemon: DaemonStatusPayload | None
    session: LinkV3Session | None


class Liquidity(TypedDict):
    """
    Liquidity over the last trading days; null while the liquidity data is not calculated.
    """

    value_avg: float
    numtrades_avg: float
    days: int


class MarketData(TypedDict):
    """
    What market data this BF instance can serve, and on which wire timeframes (see condition.v1.json#/$defs/timeframe) — used by AFB to validate indicator/price-candle condition timeframes before publish.
    """

    quotes: NotRequired[bool]
    candles: NotRequired[bool]
    orderbook: NotRequired[bool]
    timeframes: NotRequired[list[ConditionV1Timeframe]]


class MarketErrorResponse(TypedDict):
    """
    Two client-avalanche-protection codes (plan стабильности AFB, Этап 2), both replying to the superseded/rejected `get`'s own `request_id`, not a push: `superseded` — a live `get target=series` (see `$defs/get`) was cancelled because a newer live `get` on the same connection replaced it before it finished; the client should discard the pending request silently, its chart already moved on. `busy` — the connection's concurrent heavy-`get` limit (history+live `target=series`) was exceeded, or the server is under memory pressure; carries `retry_after_sec`, the client may retry once after that delay.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: AfbwsCommonV1ErrorCode
    message: str
    details: NotRequired[dict[str, Any]]
    retry_after_sec: NotRequired[float]


class MarketGet(TypedDict):
    """
    Reply is `series` (target=series) or `snapshot` (target=snapshot) with the same `request_id`, or `error`. For target=series, `get` doubles as the subscription request: a connection has at most one live series subscription (instrument_key, period, kinds), there is no separate subscribe message for it. If `end_date` is absent, or not earlier than "today" in the instrument's market `tz`, this request ALSO becomes that live subscription, replacing whatever the connection was previously subscribed to — the server then pushes `series` (mode:"merge") for it as new data arrives; the reply and subsequent pushes may also carry `future_times` (see `$defs/series`) — there is no separate calendar lookup. A target=series request with `end_date` strictly before today (history paging, e.g. scrolling a chart back) is a pure history fetch and leaves the live subscription untouched.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.get.v1"]
    request_id: AfbwsCommonV1RequestId
    target: Literal["series", "snapshot"]
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    period: NotRequired[MarketPeriod]
    kinds: NotRequired[list[str]]
    start_date: NotRequired[str]
    end_date: NotRequired[str]
    base: NotRequired[str]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


MarketPeriod: TypeAlias = Literal[
    "1min", "5min", "10min", "15min", "30min", "1h", "2h", "4h", "1d"
]


class MarketSnapshot(TypedDict):
    """
    Reply to `get` (target=snapshot) when `request_id` is present; unsolicited push to the `quotes` or `futures` subscription scope when it is absent (see `scope`).
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.snapshot.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    scope: Literal["quotes", "futures", "get"]
    tz: str
    received_at: str
    mode: Literal["full", "update"]
    tables: list[MarketSnapshotTable]


class MarketSubscribe(TypedDict):
    """
    The client states its whole desired subscription scope every time; the server does not diff against a previous `subscribe`. `quotes` is the favorites price-plaque scope: `instrument_keys` to track. `futures` opts into the futures screener scope: a full quote+oi+oi_daily snapshot of every futures instrument (no per-instrument list — it's all-or-nothing). Neither controls the series (candles/dataset) subscription — that one is driven entirely by `get` (target=series), see its description. An empty body — neither `quotes` nor `futures` present — unsubscribes from both. Reply is `subscription` with the same `request_id`, immediately followed by `snapshot` push(es) with `mode:"full"` for each accepted scope.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.subscribe.v1"]
    request_id: AfbwsCommonV1RequestId
    quotes: NotRequired[MarketSubscriptionQuotesSpec]
    futures: NotRequired[bool]


class MarketSubscription(TypedDict):
    """
    `quotes` is the accepted subset of what was requested (same shape as subscribe.v1's `quotes`; absent means the quotes scope is empty/unsubscribed). `futures` always reflects the accepted state (true/false), even when the request omitted it. `rejected` lists `quotes.instrument_keys` that could not be resolved/subscribed, with a reason code. Always followed by `snapshot` push(es) with `mode:"full"` for each accepted scope.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.subscription.v1"]
    request_id: AfbwsCommonV1RequestId
    quotes: NotRequired[MarketSubscriptionQuotesSpec]
    futures: bool
    rejected: list[MarketSubscriptionRejection]


class MarketSubscriptionQuotesSpec(TypedDict):
    instrument_keys: list[AfbwsCommonV1InstrumentKey]


class MarketSubscriptionRejection(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    code: AfbwsCommonV1ErrorCode
    message: NotRequired[str]


class MarketTable(TypedDict):
    """
    `rows` are keyed by their first column: `time` (UTC unix seconds) for the series kinds (candles/positions/trades/hhi/orders), `instrument_key` for the snapshot kinds (quote/oi/oi_daily). Beyond that first column, `columns` may list any subset of the kind's allowed fields in any order — a client reads by column name, never by positional index — so the server can add a field later without a schema bump, as long as it stays inside the per-kind enum below. `rows` elements are `number | string | null`; a source value that is NaN is sent as `null`, never as the string "NaN" or JSON NaN. In a `series` message, non-candle dataset rows (positions/trades/hhi/orders) exist only at the timestamps of that same message's `candles` table — the server aligns them: `positions` is snapped to the bucket `[t, next candle)` and carries the candle's `t`; `trades`/`orders`/`hhi` require an exact `time` match. There are no rows outside trading hours (no forward-filled/stale values).
    """

    kind: Literal[
        "candles", "positions", "trades", "hhi", "orders", "quote", "oi", "oi_daily"
    ]
    columns: list[Column]
    rows: list[list[float | str | None]]


class MarketSeriesTable(MarketTable):
    kind: NotRequired[Literal["candles", "positions", "trades", "hhi", "orders"]]


MarketSeries = TypedDict(
    "MarketSeries",
    {
        "channel": Literal["market"],
        "schema": Literal["afbws.market.series.v1"],
        "request_id": NotRequired[AfbwsCommonV1RequestId],
        "instrument_key": AfbwsCommonV1InstrumentKey,
        "period": MarketPeriod,
        "tz": str,
        "received_at": str,
        "mode": Literal["replace", "merge"],
        "from": NotRequired[str],
        "to": NotRequired[str],
        "source": NotRequired[Literal["broker", "cache"]],
        "message": NotRequired[str],
        "future_times": NotRequired[list[int]],
        "data_status": NotRequired[AfbwsMarketChannelV1DataStatus],
        "tables": list[MarketSeriesTable],
    },
)


MarketChannelV1Message: TypeAlias = (
    MarketSubscribe
    | MarketSubscription
    | MarketGet
    | MarketSeries
    | MarketSnapshot
    | AfbwsMarketChannelV1SourceStatus
    | MarketErrorResponse
)


class MarketSnapshotTable(MarketTable):
    kind: NotRequired[Literal["quote", "oi", "oi_daily"]]


class MarketV2DataStatus(TypedDict):
    """
    Present on a `series` message only when it is NOT a normal fresh answer: either the external source's circuit breaker was open when it was built (served from the cache only, no network; the `candles` table may then be shorter or missing) or the freshness detector found the instrument's data lagging behind a live market while the fetch itself nominally succeeded. Absent means a normal, fresh answer.
    """

    state: Literal["stale", "partial"]
    source: str
    reason: str
    since: str


class MarketV2Error(TypedDict):
    """
    Reply to a failed `get` (same `request_id`) or a channel-level error. Codes are the v1 codes plus the candle-load failures `provider_error` and `timeout`. `superseded` — a live `get` (target=series) was cancelled because a newer live `get` of the SAME slot replaced it before it finished; the client discards the pending request silently. `busy` — the connection's concurrent heavy-`get` limit was exceeded or the server is under memory pressure; carries `retry_after_sec`. `provider_error` — loading the candles failed at the data provider (the reason is in `message`; no live subscription was created). `timeout` — loading the candles timed out (same consequences). `not_supported` — the period or the instrument is not supported by the candle source (also used for an unsupported period of a data source).
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.error.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: MarketV2ErrorCode
    message: str
    details: NotRequired[dict[str, Any]]
    retry_after_sec: NotRequired[float]


MarketV2ErrorCode: TypeAlias = Literal[
    "not_found",
    "invalid_schema",
    "invalid_channel",
    "validation_error",
    "conflict",
    "internal_error",
    "forbidden",
    "bf_offline",
    "unsupported_action",
    "not_paired",
    "superseded",
    "busy",
    "not_supported",
    "provider_error",
    "timeout",
]


class MarketV2FieldEntry(TypedDict):
    name: str
    median: bool
    window: bool
    unit: Literal[
        "price",
        "lots",
        "rub",
        "count",
        "contracts",
        "persons",
        "ratio",
        "hhi",
        "percent",
    ]


MarketV2FieldRequest: TypeAlias = str


class MarketV2FieldSource(TypedDict):
    source: str
    resolved_key: NotRequired[AfbwsCommonV1InstrumentKey]
    step_sec: int
    fields: list[MarketV2FieldEntry]


class MarketV2Fields(TypedDict):
    """
    Reply to `get` (target=fields); always carries `request_id`. `sources` lists only the sources that are applicable to the instrument AND available to the caller (a source the caller has no access to is omitted, not marked). When the request carried no `instrument_key`, the reply is the full catalog of the registry's sources and fields: `instrument_key` is absent and no source carries `resolved_key`.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.fields.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    sources: list[MarketV2FieldSource]
    median_max_days: int
    window_max_bars: int


class MarketV2Get(TypedDict):
    """
    Reply by `target`: series -> `series` (mode:"replace"), quotes -> `quotes` (mode:"full"), fields -> `fields`; or `error` — all with the same `request_id`. Each target allows only its own fields (the others are rejected by the schema). target=series: candles are ALWAYS delivered (they are the grid the data rows live on, there is no flag for it); `fields` asks for additional data fields (see `$defs/fieldRequest`), its validity is decided by the server registry and an unserved field lands in `series.unavailable` instead of failing the request. LIVE RULE: if `end_date` is absent, or not earlier than "today" in the instrument's market timezone, this request ALSO becomes the live series subscription OF ITS `slot` and replaces only that slot's previous subscription (the replaced live `get`, if still pending, is answered with `error` code `superseded`); the server then pushes `series` (mode:"merge") for it. A request with `end_date` strictly before today (history paging) is a pure history fetch and touches no subscription. A connection has at most one live series subscription per slot, so at most two; there is no explicit unsubscribe — it lives until replaced by a live `get` of the same slot or until the connection closes. Identical sets in the two slots are two independent subscriptions. The limit of concurrently running heavy `get`s per connection is unchanged and applies across slots (`busy`). target=quotes: `instrument_keys` omitted means all instruments with cached data. target=fields: the answer lists the registry's sources and fields. With `instrument_key` — those applicable to that instrument and available to the caller; WITHOUT it — the full catalog of sources and fields (no `resolved_key`), used by the datasets dialog; that form is STAFF ONLY, any other caller gets `error` with code `forbidden`.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.get.v2"]
    request_id: AfbwsCommonV1RequestId
    target: Literal["series", "quotes", "fields"]
    slot: NotRequired[MarketV2Slot]
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    period: NotRequired[MarketV2Period]
    start_date: NotRequired[str]
    end_date: NotRequired[str]
    fields: NotRequired[list[MarketV2FieldRequest]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]


MarketV2Period: TypeAlias = Literal[
    "1min", "5min", "10min", "15min", "30min", "1h", "2h", "4h", "1d"
]


class MarketV2Quotes(TypedDict):
    """
    Reply to `get` (target=quotes) when `request_id` is present (always `mode:"full"`); unsolicited push to the connection's quotes subscription when it is absent: `mode:"full"` right after `subscribe`, then `mode:"update"` with only the rows that changed (about every 30 s). `columns` is fixed by the schema (`instrument_key, last, close, percent, volume`); adding a column is a protocol PATCH. Each row is keyed by its first column, `instrument_key`.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.quotes.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    mode: Literal["full", "update"]
    columns: list[str]
    rows: list[
        tuple[
            AfbwsCommonV1InstrumentKey,
            float | None,
            float | None,
            float | None,
            float | None,
        ]
    ]


class MarketV2Series(TypedDict):
    """
    Reply to `get` (target=series) when `request_id` is present — `mode:"replace"`, the full requested range; the client replaces its copy of this slot's instrument+period range with `tables`. Unsolicited push to the slot's live subscription when `request_id` is absent — `mode:"merge"`: rows only at the timestamp(s) of the latest candle(s) (the just-closed bar plus the new one on a period rollover), upserted by `time`. `tables[0]` is ALWAYS the candles table (source `candles`, columns `time, open, high, low, close, volume`) — the grid every other table is aligned to; further tables follow, one per requested source that delivered at least one field. Fields that were requested but not delivered are listed in `unavailable`. A failure to load the candles themselves is NOT answered with a `series` but with `error` (`provider_error`, `timeout` or `not_supported`) and creates no live subscription; a failed merge-push update is simply not sent (freshness is reported by `data_status`). There is no free-text `message` here.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.series.v2"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    slot: MarketV2Slot
    instrument_key: AfbwsCommonV1InstrumentKey
    period: MarketV2Period
    mode: Literal["replace", "merge"]
    tables: list[MarketV2CandlesTable | MarketV2DataTable]
    unavailable: NotRequired[list[MarketV2UnavailableEntry]]
    future_times: NotRequired[list[int]]
    data_status: NotRequired[MarketV2DataStatus]


MarketV2Slot: TypeAlias = Literal[0, 1]


class MarketV2SourceStatus(TypedDict):
    """
    Unsolicited push, no `request_id`: sent on each health-state transition of an external source and once as a full snapshot right after this channel's first `subscribe`/`get`. `sources` lists every source the backend currently tracks; a source absent from the list has never reported a call yet — treat as "ok". Same structure as v1.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.source_status.v2"]
    sources: list[MarketV2SourceStatusEntry]


class MarketV2SourceStatusEntry(TypedDict):
    source: str
    state: Literal["ok", "degraded", "down"]
    since: str
    reason: NotRequired[str]


class MarketV2Subscribe(TypedDict):
    """
    The client states its whole desired set of instruments every time; the server does not diff against a previous `subscribe`. An empty `instrument_keys` unsubscribes. Reply is `subscription` with the same `request_id`, immediately followed by a `quotes` push with `mode:"full"`. Does not affect the series subscriptions, those are driven by `get` (target=series) alone.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.subscribe.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_keys: list[AfbwsCommonV1InstrumentKey]


class MarketV2Subscription(TypedDict):
    """
    `instrument_keys` is the accepted subset of what was requested; `rejected` lists the instruments that could not be subscribed with a reason code. Always followed by a `quotes` push with `mode:"full"`.
    """

    channel: Literal["market"]
    schema: Literal["afbws.market.subscription.v2"]
    request_id: AfbwsCommonV1RequestId
    instrument_keys: list[AfbwsCommonV1InstrumentKey]
    rejected: list[MarketV2SubscriptionRejection]


MarketChannelV2Message: TypeAlias = (
    MarketV2Subscribe
    | MarketV2Subscription
    | MarketV2Get
    | MarketV2Series
    | MarketV2Quotes
    | MarketV2Fields
    | MarketV2SourceStatus
    | MarketV2Error
)


class MarketV2SubscriptionRejection(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    code: Literal["not_found", "forbidden", "not_supported"]
    message: NotRequired[str]


class MarketV2Table(TypedDict):
    """
    `columns` lists `time` first (UTC unix seconds = the candle's timestamp), then field names WITHOUT the source prefix, with the `@median(N)` suffix where one was requested. A client reads by column name, never by position. `rows` hold only numbers and `null` (NaN is sent as `null`), each row as long as `columns`. Rows exist only at the timestamps of the candles of the SAME message (the `candles` table is the grid): the server aligns every source to it; there are no rows outside trading hours and no forward-filled values.
    """

    source: str
    resolved_key: NotRequired[AfbwsCommonV1InstrumentKey]
    columns: list[Literal["time"] | Column]
    rows: list[list[float | None]]


class MarketV2CandlesTable(MarketV2Table):
    source: NotRequired[Literal["candles"]]
    columns: NotRequired[list[Literal["time"] | Column]]


class MarketV2DataTable(MarketV2Table):
    source: NotRequired[str]


class MarketV2UnavailableEntry(TypedDict):
    field: str
    reason: Literal["unknown", "not_applicable", "no_access", "not_supported"]


class Metrics(TypedDict):
    """
    Response and push. Figures of the portfolio as of now.
    """

    formed_at: str
    equity: float | None
    xirr_pct: float | None
    income: float
    realized: float
    unrealized: float | None
    result: float | None
    forecast_ytm_pct: float | None


Model: TypeAlias = Any


class NextContract(TypedDict):
    """
    The default replacement proposal — the nearest ACTIVE contract of the same derivative expiring after this one. Absent when there is none.
    """

    instrument_key: str
    ticker: str
    expiration: str


class NotificationAlarmV1(TypedDict):
    """
    AFB-side MQTT notification payload published to <topic_base>/alarms/<user_id> when a user alarm triggers. Consumed by the AFB informer daemon (Telegram/email). NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time. `display` carries human-readable strings pre-rendered by AFB backend (mirrors frontend alarm cards).
    """

    schema: Literal["afb.notification.alarm.v1"]
    alarm_id: str
    instrument_key: AfbwsCommonV1InstrumentKey
    ticker: str
    instrument: NotRequired[Instrument]
    condition: AlarmV2AlarmConditionNode
    period: NotRequired[ConditionV1Timeframe]
    trigger_frequency: NotRequired[Literal["once", "every_candle", "daily"]]
    triggered_value: NotRequired[float | str]
    instrument_price: NotRequired[float]
    display: Display
    context: NotRequired[dict[str, Any]]
    user: User
    timestamp: NotRequired[str]


class NotificationBondV1Root(TypedDict):
    """
    AFB-side MQTT notification payload published to <topic_base>/system/<user_id> about an event of a bond the user holds in a portfolio: an offer, a maturity, an amortization, an issuer call, or a price/volume anomaly signal. Consumed by the AFB informer daemon (Telegram/email) exactly like alarm/deal/link/system/expiration notifications — informer never reads AFB settings, the recipient and channels come only from `user`. Event notices are sent at most once per (user, bond, `kind`, `stage`, event date) and not at all when the user's `bonds.notice_days` is 0; anomaly notices are not sent when `bonds.notify_anomaly` is false. NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time.
    """

    schema: Literal["afb.notification.bond.v1"]
    notification_id: str
    kind: Literal["offer", "maturity", "amortization", "call", "anomaly"]
    stage: Literal["warn", "window_open", "window_last_day", "d0", "signal"]
    instrument_key: AfbwsCommonV1InstrumentKey
    ticker: str
    isin: NotRequired[str]
    shortname: NotRequired[str]
    event_date: NotRequired[str]
    window_start: NotRequired[str]
    window_end: NotRequired[str]
    days_left: NotRequired[int]
    amount: NotRequired[Amount]
    portfolios: list[Portfolio]
    severity: NotRequired[Literal["low", "medium", "high"]]
    rules: NotRequired[list[str]]
    user: User
    timestamp: NotRequired[str]


class NotificationDealV1(TypedDict):
    """
    AFB-side MQTT notification payload published to <topic_base>/deals/<user_id> for a deal lifecycle event the user opted into (Настройки → Торговля). Consumed by the AFB informer daemon (Telegram/email). NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time; `at` (when present) is the BF event-occurrence time carried through from the underlying order.*/position.*/deal.* payload. `display` carries human-readable strings pre-rendered by AFB backend, mirroring the alarm notification design.
    """

    schema: Literal["afb.notification.deal.v1"]
    event: Literal[
        "condition.triggered",
        "order.created",
        "order.filled",
        "order.partially_filled",
        "position.opened",
        "position.changed",
        "position.closed",
        "deal.report",
    ]
    category: Literal["trigger", "order_placed", "order_executed", "position", "close"]
    deal_id: str
    bf_id: NotRequired[str]
    instrument_key: AfbwsCommonV1InstrumentKey
    ticker: NotRequired[str]
    instrument: NotRequired[Instrument]
    direction: NotRequired[Literal["long", "short"]]
    side: NotRequired[Literal["buy", "sell"]]
    price: NotRequired[float | str]
    quantity: NotRequired[int]
    filled_quantity: NotRequired[int]
    realized_pnl: NotRequired[float | str]
    currency: NotRequired[str]
    close_reason: NotRequired[str]
    at: NotRequired[str]
    display: Display1
    user: User
    timestamp: NotRequired[str]


class NotificationExpirationV1Root(TypedDict):
    """
    AFB-side MQTT notification payload published to <topic_base>/system/<user_id> when a futures contract the user works with (alarms, free primitives, personal-set memberships, favorites) is about to expire. Consumed by the AFB informer daemon (Telegram/email) exactly like alarm/deal/link/system notifications — informer never reads AFB settings, the recipient and channels come only from `user`. Sent at most once per (user, contract, `stage`). Not sent when the user's `interface.futures_days_to_expiration` is 0. NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time.
    """

    schema: Literal["afb.notification.expiration.v1"]
    notification_id: str
    instrument_key: str
    ticker: str
    shortname: NotRequired[str]
    expiration: str
    days_left: int
    stage: Literal["warn", "d1", "d0"]
    usage: Usage
    next_contract: NotRequired[NextContract]
    user: User
    timestamp: NotRequired[str]


class NotificationLinkV1(TypedDict):
    """
    AFB-side MQTT notification payload published to <topic_base>/links/<user_id> for a BF connectivity/runtime incident or recovery the user opted into. Consumed by the AFB informer daemon (Telegram/email). NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time; `at` is the AFB-observed transition time. `display` carries human-readable strings pre-rendered by AFB backend.
    """

    schema: Literal["afb.notification.link.v1"]
    notification_id: str
    event: Literal[
        "link.disconnected",
        "link.recovered",
        "broker.degraded",
        "broker.recovered",
        "daemon.suspended",
        "daemon.recovered",
    ]
    bf_id: str
    connected: bool
    daemon_state: str
    previous_state: NotRequired[str]
    broker_connected: bool
    severity: Literal["ok", "warning", "critical"]
    previous_severity: NotRequired[Literal["ok", "warning", "critical"]]
    reason: NotRequired[str]
    code: NotRequired[str]
    at: NotRequired[str]
    incident_started_at: NotRequired[str]
    health: NotRequired[dict[str, Any]]
    display: Display2
    user: User
    timestamp: NotRequired[str]


class NotificationSystemV1Root(TypedDict):
    """
    AFB-side MQTT notification payload published to <topic_base>/system/<user_id> for a backend stability event (source health, data freshness, resource watchdog, startup) that a manager opted into via `me.notify_system`. Consumed by the AFB informer daemon (Telegram/email) exactly like alarm/deal/link notifications — informer never reads AFB settings, the recipient and channels come only from `user`. NOT an AsyncAPI wire message — never crosses the AFB<->BF channel, not signed. `timestamp` is added by MQTTPublisher at publish time; `since` is the AFB-observed time the reported state began.
    """

    schema: Literal["afb.notification.system.v1"]
    notification_id: str
    kind: Literal["source_state", "stale_data", "resource", "startup"]
    source: str
    state: str
    prev_state: NotRequired[str]
    since: str
    severity: Literal["info", "warning", "critical"]
    detail: NotRequired[str]
    user: User
    timestamp: NotRequired[str]


class Notify(TypedDict):
    down_after_min: NotRequired[float]
    stale_after_min: NotRequired[float]
    recover_after_min: NotRequired[float]
    repeat_critical_min: NotRequired[float]


class Operation(TypedDict):
    deal_id: str
    revision: int
    op: NotRequired[str]


class Order(TypedDict):
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    broker_ref: PayloadsBrokerAccountsBrokerRef
    side: Literal["buy", "sell"]
    type: Literal["limit", "market"]
    quantity: int
    filled_quantity: int
    price: NotRequired[str]
    created_at: str


class OrderCreatedPayload(TypedDict):
    deal_seq: NotRequired[int]
    at: NotRequired[str]
    deal_id: str
    order_id: str
    broker_order_id: NotRequired[str]
    price: NotRequired[str | float | int | bool | dict[str, Any] | list[Any] | None]
    quantity: NotRequired[int]
    role: str
    side: str
    status: str


class OrderFilledPayload(TypedDict):
    deal_seq: NotRequired[int]
    at: NotRequired[str]
    deal_id: str
    filled_quantity: NotRequired[int]
    leg_index: NotRequired[int]
    order_id: str
    price: NotRequired[str | float | int | bool | dict[str, Any] | list[Any] | None]
    quantity: NotRequired[int]
    role: str
    side: str
    status: str


class OrderV1Cancel1(TypedDict):
    """
    Request: `ids[]` (at least one) of orders. Response (same `request_id`): `items[]` — the cancelled orders — and `rejected[]` (an order that is not `open` is `conflict`).
    """

    channel: Literal["order"]
    schema: Literal["afbws.order.cancel.v1"]
    request_id: AfbwsCommonV1RequestId
    ids: list[AfbwsOrderChannelV1OrderId]
    items: NotRequired[list[OrderV1PaperOrder]]
    rejected: NotRequired[list[OrderV1Rejection]]


class OrderV1Cancel2(TypedDict):
    """
    Request: `ids[]` (at least one) of orders. Response (same `request_id`): `items[]` — the cancelled orders — and `rejected[]` (an order that is not `open` is `conflict`).
    """

    channel: Literal["order"]
    schema: Literal["afbws.order.cancel.v1"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[AfbwsOrderChannelV1OrderId]]
    items: list[OrderV1PaperOrder]
    rejected: list[OrderV1Rejection]


OrderV1Cancel: TypeAlias = OrderV1Cancel1 | OrderV1Cancel2


class OrderV1Error(TypedDict):
    """
    Refusals of single orders are in `rejected[]` of the response, not here.
    """

    channel: Literal["order"]
    schema: Literal["afbws.order.error.v1"]
    request_id: AfbwsCommonV1RequestId
    code: AfbwsCommonV1ErrorCode
    message: str
    details: NotRequired[dict[str, Any]]


class OrderV1List(TypedDict):
    """
    Request (`request_id`, no `items`): optional `account_ids[]` (absent = orders of every account of the caller). Response (same `request_id`): `items[]`. Push (no `request_id`): `items[]` — the orders that changed (created, executed, expired, cancelled, synchronised with the broker — afbws.account.reconcile.v2 source=broker); the client replaces them by `order_id`.
    """

    channel: Literal["order"]
    schema: Literal["afbws.order.list.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    account_ids: NotRequired[list[AccountV2AccountId]]
    items: NotRequired[list[OrderV1PaperOrder]]


class OrderV1NewOrder(TypedDict):
    order_id: AfbwsOrderChannelV1OrderId
    account_id: AccountV2AccountId
    instrument_key: AfbwsCommonV1InstrumentKey
    side: Literal["buy", "sell"]
    type: Literal["market", "limit"]
    quantity: int
    limit_price_pct: NotRequired[str]


class OrderV1PaperOrder(TypedDict):
    order_id: AfbwsOrderChannelV1OrderId
    account_id: AccountV2AccountId
    instrument_key: AfbwsCommonV1InstrumentKey
    side: Literal["buy", "sell"]
    type: Literal["market", "limit"]
    quantity: int
    filled_quantity: int
    limit_price_pct: NotRequired[str]
    status: Literal["open", "filled", "cancelled", "expired"]
    created_at: str
    expires_at: NotRequired[str]
    closed_at: NotRequired[str]


class OrderV1Place(TypedDict):
    """
    Request: `items[]` (at least one) of `newOrder`. Response (same `request_id`): `items[]` — the created `paperOrder`s (possibly empty) — and `rejected[]`. The batch is checked in the order of `items`: the money and units reserved by each accepted order reduce the free rest for the next ones. A repeated `order_id` is `conflict`. Distinguished by `rejected`: present => response, absent => request.
    """

    channel: Literal["order"]
    schema: Literal["afbws.order.place.v1"]
    request_id: AfbwsCommonV1RequestId
    items: list[OrderV1NewOrder | OrderV1PaperOrder]
    rejected: NotRequired[list[OrderV1Rejection]]


OrderChannelV1Message: TypeAlias = (
    OrderV1List | OrderV1Place | OrderV1Cancel | OrderV1Error
)


class OrderV1Rejection(TypedDict):
    """
    `id` is the order id from the request. `insufficient_cash` / `insufficient_position` — not enough free money / units; `no_last_price` — a market order of an instrument without a last price; `conflict` — the account is not active, the id is already used, or the order is already closed.
    """

    id: str
    code: Literal[
        "insufficient_cash",
        "insufficient_position",
        "no_last_price",
        "validation_error",
        "forbidden",
        "not_found",
        "conflict",
    ]
    message: NotRequired[str]


class Owner(TypedDict):
    """
    `bf_id: bond` only (required there, forbidden for other accounts). Owner of the portfolio account. An EMPTY object `{}` means the account is the caller's own. For a public account of somebody else (read-only for the caller) `name` and `tier` describe the owner; `null` means the owner is unknown.
    """

    name: NotRequired[str | None]
    tier: NotRequired[str | None]


class Owner1(TypedDict):
    """
    Owner of the portfolio. An EMPTY object `{}` means the portfolio is the caller's own (personal, or public of any visibility created by the caller). For a public portfolio of somebody else (read-only for the caller; its composition can be added to one's own portfolio via `portfolios.set`) `name` and `tier` describe the owner; `null` means the owner is unknown.
    """

    name: NotRequired[str | None]
    tier: NotRequired[str | None]


class Owner2(TypedDict):
    """
    Owner of the portfolio. An EMPTY object `{}` means the portfolio is the caller's own (a `user` one, or a `global` one created by the caller). For a `global` portfolio of somebody else (the caller reads it, and writes it only when staff) `name` and `tier` describe the owner.
    """

    name: NotRequired[str | None]
    tier: NotRequired[str | None]


class Panes(TypedDict):
    price: list[GpV2PresetItem]
    upper: list[GpV2PresetItem]
    lower: list[GpV2PresetItem]


class Participants(TypedDict):
    use_recommended: NotRequired[bool]
    collection_colors: NotRequired[bool]
    size_by_volume: NotRequired[bool]


class PayloadsBrokerAccountsAccount(TypedDict):
    account_id: str
    tradable: bool
    readonly: bool
    status: Literal["ok", "stale", "error"]
    equity: str | None
    cash: list[PayloadsBrokerAccountsCashBalance]
    positions: list[PayloadsBrokerAccountsPosition]
    broker_fees: NotRequired[list[PayloadsBrokerAccountsBrokerFee]]
    orders: NotRequired[list[PayloadsBrokerAccountsAccountOrder]]
    skipped_positions: NotRequired[list[PayloadsBrokerAccountsSkippedPosition]]


class PayloadsBrokerAccountsAccountOrder(TypedDict):
    broker_ref: PayloadsBrokerAccountsBrokerRef
    side: Literal["buy", "sell"]
    type: Literal["limit", "market"]
    quantity: int
    filled_quantity: int
    price: NotRequired[str]
    created_at: str


class PayloadsBrokerAccountsBrokerFee(TypedDict):
    date: str
    value: str
    currency: str
    transaction_id: NotRequired[str]


class PayloadsBrokerAccountsBrokerRef(TypedDict):
    broker: str
    symbol: str


class PayloadsBrokerAccountsCashBalance(TypedDict):
    currency: str
    value: str


class PayloadsBrokerAccountsPosition(TypedDict):
    quantity: int
    average_price: str
    current_price: NotRequired[str | None]
    unrealized_pnl: NotRequired[str | None]
    broker_ref: PayloadsBrokerAccountsBrokerRef


class PayloadsBrokerAccountsSkippedPosition(TypedDict):
    symbol: str
    reason: str


class PayloadsBrokerFactsFact(TypedDict):
    fact_id: str
    kind: Literal[
        "trade",
        "coupon",
        "amortization",
        "redemption",
        "tax",
        "commission",
        "deposit",
        "withdraw",
        "other",
    ]
    ts: str
    broker_ref: NotRequired[PayloadsBrokerAccountsBrokerRef]
    side: NotRequired[Literal["buy", "sell"]]
    quantity: NotRequired[int]
    price: NotRequired[str]
    amount: NotRequired[str]
    currency: str
    broker_order_id: NotRequired[str]
    description: NotRequired[str]


class PayloadsBrokerOrdersOrder(TypedDict):
    deal_id: str
    order_id: str
    side: str
    role: str
    status: str
    quantity: int
    filled_quantity: int
    leg_index: int
    limit_price: NotRequired[str | None]
    average_price: NotRequired[str | None]
    updated_at: NotRequired[str]
    error_code: NotRequired[str | None]
    error_message: NotRequired[str | None]


class PayloadsDealRejectedBrokerError(TypedDict):
    """
    Structured broker error behind the rejection. BF sends it only for USER-kind errors (those that must reach the user). Dictionary of `kind` is part of the contract: the frontend picks the user text by it. DAEMON-kind errors (unavailable, timeout, rate_limited, session_closed, trading_halted, auction_only, auth_expired) are handled by the BF daemon itself, never become a rejection and are never sent here. `native_code`/`native_message` are exactly as the broker returned them, unprocessed.
    """

    kind: str
    native_code: NotRequired[str | None]
    native_message: NotRequired[str | None]


Period = TypedDict(
    "Period",
    {
        "from": str,
        "to": str,
    },
)


class Plans(TypedDict):
    auto_execute: NotRequired[bool]
    editor_left: NotRequired[bool]
    hide_on_share: NotRequired[bool]
    show_archived: NotRequired[bool]
    risk_top: NotRequired[bool]


class Portfolio(TypedDict):
    id: str
    name: str


class Position(TypedDict):
    instrument_key: AfbwsCommonV1InstrumentKey
    paper_quantity: int
    broker_quantity: int
    paper_avg_price: str | None
    broker_avg_price: str | None


class Position1(TypedDict):
    instrument_key: NotRequired[AfbwsCommonV1InstrumentKey]
    broker_ref: PayloadsBrokerAccountsBrokerRef
    quantity: int
    average_price: str


class Position2(TypedDict):
    """
    Target state of one instrument.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    quantity: int
    avg_price: NotRequired[str]
    accrued_int: NotRequired[str | None]


class Position3(TypedDict):
    symbol: NotRequired[str]
    quantity: NotRequired[int]
    average_price: NotRequired[str]
    updated_at: NotRequired[str]


class PositionOpenedPayload(TypedDict):
    deal_seq: NotRequired[int]
    at: NotRequired[str]
    average_price: NotRequired[str]
    deal_id: str
    quantity: NotRequired[int]
    realized_pnl: NotRequired[
        str | float | int | bool | dict[str, Any] | list[Any] | None
    ]
    symbol: NotRequired[str]


class PriceRange(TypedDict):
    """
    Visible range of the right price scale.
    """

    min: float
    max: float


class Primitives(TypedDict):
    confirm_delete: NotRequired[bool]


class RejectedItem(TypedDict):
    """
    A refused position row of `reconcile`.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    reason: Literal[
        "no_fx", "not_in_set", "not_supported", "invalid_value", "forbidden"
    ]


class RejectedItem1(TypedDict):
    """
    A refused row of `positions.set`.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    reason: Literal[
        "no_last_price",
        "no_fx",
        "insufficient_cash",
        "not_in_set",
        "not_supported",
        "forbidden",
    ]


class RejectedItem2(TypedDict):
    """
    A refused row of `positions.set`.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    reason: Literal[
        "no_last_price",
        "no_fx",
        "insufficient_cash",
        "not_in_set",
        "not_supported",
        "forbidden",
    ]


RemoveItem: TypeAlias = str


class ScreenerV1Error(TypedDict):
    channel: Literal["screener"]
    schema: Literal["afbws.screener.error.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    code: AfbwsCommonV1ErrorCode
    message: str


class ScreenerV1Get(TypedDict):
    """
    Request carries `id` (export id or alias). Response echoes the concrete `id` (aliases resolved) and `kind`, and carries `document`: the export content as is (contract v1), an open object. Unknown export: error `not_found`; malformed id: `invalid_schema`; unreadable file: `internal_error`; unsupported `contract_version`: `unsupported_action`.
    """

    channel: Literal["screener"]
    schema: Literal["afbws.screener.get.v1"]
    request_id: AfbwsCommonV1RequestId
    id: AfbwsScreenerChannelV1ExportRef
    kind: NotRequired[AfbwsScreenerChannelV1ExportKind]
    document: NotRequired[Document]


class ScreenerV1List(TypedDict):
    """
    Request carries only optional filters. Response carries `items` (newest first) and the ids of the newest exports: `latest` (newest night export) and `intraday_latest` (newest intraday snapshot), each null when there is none. Both are computed from file names, not from the screener's latest*.json copies.
    """

    channel: Literal["screener"]
    schema: Literal["afbws.screener.list.v1"]
    request_id: AfbwsCommonV1RequestId
    kind: NotRequired[AfbwsScreenerChannelV1ExportKind]
    limit: NotRequired[int]
    items: NotRequired[list[AfbwsScreenerChannelV1ListItem]]
    latest: NotRequired[str | None]
    intraday_latest: NotRequired[str | None]


class ScreenerV1Participants(TypedDict):
    """
    Request is an empty command (no parameters in this version; `request_id` is required). Response carries `received_at`, `tz`, `collections`, `derivatives` (reference table) and `lists` (four columnar snapshots: now, d1, d2, w1). Server push: after each refresh of the FORTS positions (about every 5 minutes) the backend sends the same message with the full body and WITHOUT `request_id` to every connection that has requested `participants` at least once; there is no unsubscribe, the subscription ends with the connection. Access: tier `manager` or `user`, otherwise `forbidden`. Non-manager sees only derivatives visible to their tier.
    """

    channel: Literal["screener"]
    schema: Literal["afbws.screener.participants.v1"]
    request_id: NotRequired[AfbwsCommonV1RequestId]
    received_at: NotRequired[str]
    tz: NotRequired[str]
    collections: NotRequired[list[ScreenerV1ParticipantsCollection]]
    derivatives: NotRequired[ScreenerV1ParticipantsDerivatives]
    lists: NotRequired[list[ScreenerV1ParticipantsList]]


ScreenerChannelV1Message: TypeAlias = (
    ScreenerV1List | ScreenerV1Get | ScreenerV1Participants | ScreenerV1Error
)


class ScreenerV1ParticipantsCollection(TypedDict):
    """
    Root catalog collection (color source for the bubbles).
    """

    id: str
    name: str
    color: AfbwsScreenerChannelV1FavoriteColor | None


class ScreenerV1ParticipantsDerivatives(TypedDict):
    """
    Derivative reference table (columnar, like afbws.market.series.v1 tables): `columns` start with `derivative` (e.g. `MISX:Si`) and may list any subset of the other fields; read by column name. `name`; `active_instrument_key` = nearest unexpired contract (to open a chart); `collection_id` references `collections[].id` (null = no collection). Shared by all four lists.
    """

    columns: list[
        Literal["derivative"]
        | Literal["derivative", "name", "active_instrument_key", "collection_id"]
    ]
    rows: list[list[float | str | None]]


class ScreenerV1ParticipantsList(TypedDict):
    """
    One snapshot. `rows` are columnar (`columns` begin with `derivative`; the other columns are a subset of the fiz_/yur_ position fields, openinterest and volume). Only derivatives that have data in this snapshot get a row; the rest are absent (join with `derivatives` by key). `source`: `intraday` if at least one row is the intraday slot of the day, otherwise `daily`. `price` = price of the derivative's active contract (`derivatives.active_instrument_key`): the last quote for `now` when `trading_day` is today, otherwise the close of the last 5-minute slot of `trading_day`; null when there is no price. The same contract is used in all four lists, so price changes between lists are comparable.
    """

    key: Literal["now", "d1", "d2", "w1"]
    trading_day: str
    asof: str
    source: Literal["intraday", "daily"]
    columns: list[
        Literal["derivative"]
        | Literal[
            "derivative",
            "fiz_long",
            "fiz_short",
            "fiz_net",
            "fiz_persons_long",
            "fiz_persons_short",
            "yur_long",
            "yur_short",
            "yur_net",
            "yur_persons_long",
            "yur_persons_short",
            "openinterest",
            "volume",
            "price",
        ]
    ]
    rows: list[list[float | str | None]]


class Section(TypedDict):
    exchange: str
    section: Literal["stock", "futures", "currency"]
    days: list[Day]
    windows: list[Window]


class Securities(TypedDict):
    columns: list[str]
    data: list[Any]


class Series(TypedDict):
    columns: list[str]
    data: list[Any]


class SessionEnrollRequestPayload(TypedDict):
    bf_id: str
    client_nonce: str
    bf_public_key: str
    mac: str
    protocol: str


class SessionEnrollResponsePayload(TypedDict):
    bf_id: str
    server_nonce: str
    afb_public_key: str
    mac: str
    protocol: str
    bf_name: NotRequired[str]


class SessionHeartbeatPayload(TypedDict):
    bf_id: str
    broker_connected: NotRequired[bool]
    uptime_sec: NotRequired[int]
    health: NotRequired[Health]


class SessionHelloAckPayload(TypedDict):
    server_nonce: NotRequired[str]
    heartbeat_interval_sec: NotRequired[int]
    protocol: str
    accepted_protocol: NotRequired[str]
    dry_run: NotRequired[bool]
    dry_run_afb: NotRequired[bool]
    dry_run_bf: NotRequired[bool]
    margin_trading: NotRequired[bool]
    margin_trading_afb: NotRequired[bool]
    margin_trading_bf: NotRequired[bool]
    features: NotRequired[dict[str, Any]]


class SessionHelloPayload(TypedDict):
    bf_id: str
    dry_run: NotRequired[bool]
    margin_trading: NotRequired[bool]
    heartbeat_interval_sec: NotRequired[int]
    nonce: str
    protocol: str
    version: NotRequired[str]


class SessionReenrollRequestPayload(TypedDict):
    bf_id: str
    reason: NotRequired[str]


class SessionResyncRequestPayload(TypedDict):
    deals: NotRequired[dict[str, Deals]]
    active_deal_ids: NotRequired[list[str]]
    deal_archived: NotRequired[dict[str, str]]
    deal_revisions: NotRequired[dict[str, int]]


class SessionResyncResponsePayload(TypedDict):
    deals: NotRequired[dict[str, Deals1]]
    deal_revisions: NotRequired[dict[str, int]]
    deal_statuses: NotRequired[dict[str, str]]


class Slot(TypedDict):
    instrument_key: str
    timeframe: str
    preset_id: str | None
    time_range: TimeRange
    price_range: PriceRange


class Sort(TypedDict):
    """
    Не хранится: принимается от старых клиентов и отбрасывается.
    """

    column: NotRequired[str]
    direction: NotRequired[Literal["asc", "desc"]]


class Subscription(TypedDict):
    dataset_id: GpV2DatasetId
    instrument: CommonV1InstrumentAddress


SupportItem: TypeAlias = str


class SwitchTimeoutSec(TypedDict):
    """
    Сколько ждать источник свечей, прежде чем обратиться к следующему, секунд.
    """

    finam: NotRequired[float]
    moex: NotRequired[float]


class Target(TypedDict):
    """
    Target quantity of one instrument.
    """

    instrument_key: AfbwsCommonV1InstrumentKey
    quantity: int


TimeRange = TypedDict(
    "TimeRange",
    {
        "from": int,
        "to": int,
    },
)


class TradePlanV2(TypedDict):
    """
    AFB-side multi-entry / multi-exit trade plan template, persisted per-user and compiled by AFB into an afb.deal.v2. This is NOT an AsyncAPI wire message — it never crosses the AFB<->BF channel. `direction` (long/short) is the single source of truth for position bias, at plan level — entry legs do not carry a per-leg side (a list of entries with independent buy/sell sides has no defined execution semantics for one deal). Conditions are deal.v2-compatible nodes — price legs carry an explicit `op` (touch/above/below/breakout/breakdown/crossing), `op` omitted on a price leg means touch (accepted for back-compat with old plans); indicator legs may omit `op`, derived from direction/scope at compile time — with two extensions beyond condition.v1.json's plain vocabulary: (1) the `right` side of a condition may be a `primitiveRef` (`{"primitive_id": "..."}`), a reference to a chart line primitive that AFB resolves to a decimal `const` at compile time; (2) an entry leg's `left` may be `condition.v1.json#/$defs/immediateExpr` (`{"source": "immediate"}`) for a market entry — `right`/`op` are structural placeholders in that case, same convention as the compiled deal (see deal.v2.json's conditionNode, immediate branch of condition.v1.json#/$defs/conditionNode): dispatch on `left.source == "immediate"` alone, never read `right`/`op`. Meaningful only on entries — AFB/BF reject it on stop_loss/take_profit. The full left/right pairing matrix (price/quote const-only, indicator/dataset const-or-same-kind) is enforced after compilation by deal.v2.json and by BF, not here — this schema deliberately stays loose to accommodate primitiveRef and immediateExpr. Each leg additionally carries an optional `logic` (`split`/`and`/`or`, see deal.v2.json#/$defs/legJoin for the full grammar) joining it to the preceding leg; AFB carries the field through compilation unchanged onto the corresponding deal.v2 leg.
    """

    id: TradeplanId
    instrument_key: AfbwsCommonV1InstrumentKey
    status: NotRequired[Literal["draft", "published", "completed", "archived"]]
    editor: NotRequired[Literal["simple", "advanced"]]
    direction: Literal["long", "short"]
    schema: Literal["afb.tradeplan.v2"]
    activated_at: NotRequired[str]
    closed_at: NotRequired[str]
    archived_at: NotRequired[str]
    instrument_missing: NotRequired[bool]
    entries: list[TradeplanV2TpLeg]
    stop_loss: NotRequired[TradeplanV2TpExitList]
    take_profit: NotRequired[TradeplanV2TpExitList]
    sizing: DealSizing
    description: NotRequired[TradeplanV2PlanDescription]
    annotation: NotRequired[TradeplanV2Annotation | None]
    delivery_at: NotRequired[str]
    archived_components: NotRequired[TradeplanV2ArchivedComponents]
    created_at: NotRequired[str]
    updated_at: NotRequired[str]


TradeplanId: TypeAlias = str


class TradeplanV2AmendResultItem(TypedDict):
    """
    One row per deal of an applied plan; `tradeplan_id` names that plan, so a batch `set` response can be matched without guessing. accepted=true: the deal was amended, `revision` is its new revision (integer; null only if the deal did not report one) and `status` its status after the amend. accepted=false: the deal is unchanged, `message` says why (a human-readable gate/validation text) and `code` is set only for the one machine-readable case the server distinguishes: `tradeplan_missing` (the deal's own tradeplan no longer exists — an orphaned deal). `revision`/`status` never appear on a rejection.
    """

    schema: Literal["afbws.tradeplan.amend_result.v2"]
    tradeplan_id: TradeplanId
    deal_id: str
    accepted: bool
    revision: NotRequired[int | None]
    status: NotRequired[DealStatus]
    message: NotRequired[str]
    code: NotRequired[Literal["tradeplan_missing"]]


class TradeplanV2Annotation(TypedDict):
    """
    Single per-plan graphical annotation: the workspace layout to restore when the plan is selected plus the shapes drawn over it. Shape coordinates are normalized 0..1 inside `layout.frame` (the frame of charts + addon at save time), so a different window size only rescales the shapes. An empty `shapes` is not stored: the client sends `annotation: null` instead.
    """

    layout: Layout
    shapes: list[TradeplanV2AnnotationShape]


class TradeplanV2AnnotationShape(TypedDict):
    """
    Drawn shape. `points`: arrow/line/rect/ellipse - 4 numbers (x1,y1,x2,y2), text - 2 numbers (x,y), freehand - flat x,y list of at most 2000 numbers. `text` is present only for kind=text.
    """

    id: str
    kind: Literal["arrow", "line", "rect", "ellipse", "freehand", "text"]
    color: AfbwsInstrumentChannelV2FavoriteColor
    width: int
    dash: Literal["solid", "dashed", "dotted"]
    points: list[float]
    rotation: NotRequired[float]
    text: NotRequired[str]


class TradeplanV2Archive1(TypedDict):
    """
    Request: `ids[]` (at least one). Response (same `request_id`): `items[]` — the archived plans (status `archived`) — and `rejected[]` (a plan with a live deal that already entered a position is rejected with `conflict` and its current `item`). Exactly one of `ids` / `items`. Archival is also delivered as a single `sync` push (all archived plans in one message) to the user's other connections.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.archive.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: list[TradeplanId]
    items: NotRequired[list[TradeplanV2PlanItem]]
    rejected: NotRequired[list[TradeplanV2Rejection]]


class TradeplanV2Archive2(TypedDict):
    """
    Request: `ids[]` (at least one). Response (same `request_id`): `items[]` — the archived plans (status `archived`) — and `rejected[]` (a plan with a live deal that already entered a position is rejected with `conflict` and its current `item`). Exactly one of `ids` / `items`. Archival is also delivered as a single `sync` push (all archived plans in one message) to the user's other connections.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.archive.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[TradeplanId]]
    items: list[TradeplanV2PlanItem]
    rejected: NotRequired[list[TradeplanV2Rejection]]


TradeplanV2Archive: TypeAlias = TradeplanV2Archive1 | TradeplanV2Archive2


class TradeplanV2ArchivedComponents(TypedDict):
    """
    Server-owned storage field, written once when the plan is archived: a self-contained snapshot of the chart components the plan used (the plan's own line primitives — physically removed from the live gp store on archive — and the indicators its conditions reference), so an archived plan keeps its historical drawing without depending on gp. Items are copies of AFB's internal gp/indicator storage records, deliberately not formalized here (they are never sent to clients; the channel drops this field). Re-archiving an archived plan carries the snapshot forward unchanged.
    """

    primitives: list[dict[str, Any]]
    indicators: list[dict[str, Any]]


class TradeplanV2Condition(TypedDict):
    """
    Same vocabulary as ../tradeplan.v2.json#/$defs/tpConditionNode (price/indicator/dataset/immediate left side, const/indicator/dataset/primitive_id right side, timeframe, duration — the same shared defs) with `op` required: the storage schema tolerates a price leg without `op` (old stored files; means `touch`), the channel does not — the frontend always sends `op`, the server fills `touch` on output for such stored legs.
    """

    id: NotRequired[str]
    op: TradeplanV2ConditionOp
    timeframe: NotRequired[ConditionV1Timeframe]
    duration: NotRequired[ConditionV1Duration]
    left: TradeplanV2ConditionLeft
    right: TradeplanV2ConditionRight


TradeplanV2ConditionLeft: TypeAlias = (
    ConditionV1PriceExpr
    | ConditionV1IndicatorExpr
    | ConditionV1DatasetExpr
    | ConditionV1ImmediateExpr
)


TradeplanV2ConditionOp: TypeAlias = Literal[
    "touch",
    "above",
    "below",
    "crosses_above",
    "crosses_below",
    "crossing",
    "breakout",
    "breakdown",
]


class TradeplanV2Delete(TypedDict):
    """
    Request: `ids[]` (at least one). Response (same `request_id`): `ids[]` actually deleted (possibly empty) + `rejected[]`. Allowed only for a plan that never had a deal; otherwise that plan is rejected with `conflict` (use archive). The deletion is NOT pushed.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.delete.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: list[TradeplanId]
    rejected: NotRequired[list[TradeplanV2Rejection]]


class TradeplanV2Error(TypedDict):
    """
    Per-plan failures of a batched set/delete/archive are reported in that response's `rejected[]`, not here.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.error.v2"]
    request_id: AfbwsCommonV1RequestId
    code: AfbwsCommonV1ErrorCode
    message: str


class TradeplanV2LegInput(TypedDict):
    """
    `leg_id` is optional on input: a new leg has none, the server assigns one on save (existing ids are never reassigned). `percent`/`logic` — see ../deal.v2.json#/$defs/legJoin.
    """

    leg_id: NotRequired[LegId]
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: TradeplanV2Condition


class TradeplanV2LegItem(TypedDict):
    leg_id: LegId
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: TradeplanV2Condition


class TradeplanV2List(TypedDict):
    """
    Request: optional filters `ids[]` and/or `instrument_keys[]` (both = intersection; none = every non-archived plan of the caller; archived plans are returned only when named in `ids` or when `archived: true`). Response (same `request_id`): `items[]`. There is no separate `get`: use `ids`. A request carrying `items` is invalid, as is a response carrying a filter.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.list.v2"]
    request_id: AfbwsCommonV1RequestId
    ids: NotRequired[list[TradeplanId]]
    instrument_keys: NotRequired[list[AfbwsCommonV1InstrumentKey]]
    archived: NotRequired[bool]
    items: NotRequired[list[TradeplanV2PlanItem]]


TradeplanV2PlanDescription: TypeAlias = str | None


class TradeplanV2PlanInput(TypedDict):
    """
    Deliberately has NO server-owned fields: `status` (lifecycle is driven by the plan's deals), `activated_at`, `closed_at`, `archived_at`, `created_at`, `updated_at`, `delivery_at`, `archived_components`, `instrument_missing`; the server keeps them from its own storage (a create starts as `draft`). `ticker` is not accepted either: `instrument_key` is the only instrument reference (case-sensitive, never normalized). `description` (string|null, <=4000; absent or null clears it, the client always sends the current value) is user-editable. `annotation` is NOT accepted here (it is written only by `afbws.tradeplan.annotate.v2`, so editing a plan never overwrites it). `editor` (frontend editor-mode hint) is not part of the channel: the current frontend neither sends nor reads it. The binding to a connector and account is not part of the plan (it lives in the deal, see `afbws.deal.publish`).
    """

    schema: Literal["afb.tradeplan.v2"]
    id: TradeplanId
    instrument_key: AfbwsCommonV1InstrumentKey
    direction: Literal["long", "short"]
    entries: list[TradeplanV2LegInput]
    stop_loss: list[TradeplanV2LegInput]
    take_profit: list[TradeplanV2LegInput]
    sizing: DealSizing
    description: NotRequired[TradeplanV2PlanDescription]


class TradeplanV2PlanItem(TypedDict):
    """
    An allow-list projection of the stored plan. `status` is the plan lifecycle (draft -> published -> completed, + archived manually). `activated_at`/`closed_at`/`created_at`/`updated_at` are market-time ISO strings, `activated_at`/`closed_at` may be empty. Instrument: `instrument_key` is always present and is the only identifier. `instrument_missing: true` means the key is not found in the instrument catalog (an archived instrument is found, so not missing; a plan stored before the key became mandatory whose old reference the server could not resolve comes with that old reference echoed in `instrument_key` and `instrument_missing: true`). The projection carries no `ticker` field: the instrument is identified by `instrument_key` alone. Optional `description` (string|null, <=4000) and `annotation` (annotation|null, see ../tradeplan.v2.json#/$defs/annotation) are returned when stored. Never returned: `delivery_at`, `archived_components`, `archived_at`, `editor`.
    """

    schema: Literal["afb.tradeplan.v2"]
    id: TradeplanId
    instrument_key: AfbwsCommonV1InstrumentKey
    instrument_missing: NotRequired[Literal[True]]
    direction: Literal["long", "short"]
    status: Literal["draft", "published", "completed", "archived"]
    entries: list[TradeplanV2LegItem]
    stop_loss: list[TradeplanV2LegItem]
    take_profit: list[TradeplanV2LegItem]
    sizing: DealSizing
    description: NotRequired[TradeplanV2PlanDescription]
    annotation: NotRequired[TradeplanV2Annotation | None]
    activated_at: str
    closed_at: str
    created_at: str
    updated_at: str


class TradeplanV2PrimitiveRef(TypedDict):
    """
    Reference to a chart primitive used as a price level. Allowed primitive kinds: line_enter, line_sl, line_tp, zone, trendline (and plain `line`, only for backward compatibility with already stored plans). AFB resolves it at compile time: line* -> const start.price; zone -> const of the border chosen by `edge`; trendline -> a `rightTrend` with the primitive's points (see condition.v1.json#/$defs/rightTrend; not allowed with op touch). `edge` is meaningful only for zone; when omitted the border is derived from the leg role and plan direction: long - entry/take_profit `upper`, stop_loss `lower`; short - entry/take_profit `lower`, stop_loss `upper`.
    """

    primitive_id: str
    edge: NotRequired[Literal["upper", "lower"]]


TradeplanV2ConditionRight: TypeAlias = (
    ConditionV1RightConst
    | ConditionV1IndicatorExpr
    | ConditionV1DatasetExpr
    | TradeplanV2PrimitiveRef
)


class TradeplanV2Rejection(TypedDict):
    """
    `id` is the plan id from the request, `code` a whole-request error code reused per plan (`not_found`, `validation_error`, `conflict`, ...), `message` the human-readable reason. `item` is the authoritative current plan and is present only with `conflict` (a stale or blocked plan: archive/delete blocked by a live deal that already entered a position, `set` over a primitive owned by another plan), so the client can adopt it without a separate read; a `conflict` may also come without it.
    """

    id: TradeplanId
    code: AfbwsCommonV1ErrorCode
    message: str
    item: NotRequired[TradeplanV2PlanItem]


class TradeplanV2Set(TypedDict):
    """
    Request: `items[]` (at least one) of `planInput` — create or update by `item.id`, batched. Response (same `request_id`): `items[]` the applied authoritative `planItem`s (possibly empty), `rejected[]` for plans that were not applied (a stale/conflicting plan carries its current `planItem` in `rejected[].item`), and `amend_results[]` — the per-deal outcome of re-amending the live deals of every applied plan (empty for creates only; each row names its `tradeplan_id`). Distinguished by `amend_results`: present => response, absent => request. A failing plan never fails the batch. There is no push on set.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.set.v2"]
    request_id: AfbwsCommonV1RequestId
    items: list[TradeplanV2PlanInput | TradeplanV2PlanItem]
    rejected: NotRequired[list[TradeplanV2Rejection]]
    amend_results: NotRequired[list[TradeplanV2AmendResultItem]]


class TradeplanV2Sync(TypedDict):
    """
    `items[]` (at least one) is a DELTA, not a snapshot: the client upserts plans in its own list by matching id and leaves everything else untouched. The authoritative full list comes only from afbws.tradeplan.list.v2. Sent on plan lifecycle changes (status derived from its deals) and archival (one push per batch). Plan deletion and `set` are NOT conveyed by this push. Never a request: `request_id` is not allowed.
    """

    channel: Literal["tradeplan"]
    schema: Literal["afbws.tradeplan.sync.v2"]
    items: list[TradeplanV2PlanItem]


TradeplanChannelV2Message: TypeAlias = (
    TradeplanV2List
    | TradeplanV2Set
    | TradeplanV2Delete
    | TradeplanV2Archive
    | AfbwsTradeplanChannelV2Annotate
    | TradeplanV2Sync
    | TradeplanV2Error
)


class TradeplanV2TpConditionNode(TypedDict):
    id: NotRequired[str]
    op: NotRequired[TradeplanV2ConditionOp]
    timeframe: NotRequired[ConditionV1Timeframe]
    duration: NotRequired[ConditionV1Duration]
    left: TradeplanV2ConditionLeft
    right: TradeplanV2ConditionRight


class TradeplanV2TpLeg(TypedDict):
    leg_id: NotRequired[LegId]
    percent: NotRequired[DecimalString]
    logic: NotRequired[DealV2LegJoin]
    condition: TradeplanV2TpConditionNode


TradeplanV2TpExitList: TypeAlias = list[TradeplanV2TpLeg]


class Trend(TypedDict):
    start: GpV2Point
    stop: GpV2Point


class Usage(TypedDict):
    alarms: int
    primitives: int
    sets: int
    favorites: int


class User(TypedDict):
    name: str
    telegram: str
    email: str
    notify_telegram: bool
    notify_email: bool


class Validation(TypedDict):
    account_id: NotRequired[str]
    side: str
    sizing_mode: NotRequired[str]
    sizing_value: NotRequired[str]
    symbol: NotRequired[str]
    quantity_lots: NotRequired[int]
    entry_price: NotRequired[str]
    required_cash: NotRequired[str]


class Widgets(TypedDict):
    bf_id: NotRequired[str]
    order_filter: NotRequired[str]
    deal_status_filters: NotRequired[list[str]]
    exchange: NotRequired[str]
    market: NotRequired[str]
    events_date: NotRequired[str]


class Window(TypedDict):
    board: NotRequired[str]
    secid: NotRequired[str]
    start: str
    end: str
    phase: str
    estimated: bool


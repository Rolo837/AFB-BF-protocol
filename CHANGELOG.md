# Changelog

История версий протокола `afb-bf-protocol` (semver-теги пакета/спеки). Версия провода (`protocol` в конверте, поле `PROTOCOL_VERSION`) на всём этом диапазоне остаётся `afb.execution.v1` — ни один из релизов ниже не был проводным breaking change. Формат уровней версий — см. `VERSIONING.md`.

Новые записи дописываются в секцию Unreleased (первый заголовок версии ниже) **без версии и даты**, в один из её готовых подразделов Added / Changed / Fixed / Removed — они в Unreleased есть всегда, новые подразделы и версии вручную не заводить. Добавлять запись — скриптом: `python3 scripts/changelog_add.py <Added|Changed|Fixed|Removed> "текст"`.

`run/version.sh {patch|minor}` переносит непустые подразделы под заголовок новой версии с датой и восстанавливает пустой скелет Unreleased.

## Unreleased

### Added

### Changed

### Fixed

### Removed

## v2.13.8 — 2027-01-02

### Changed
- Операции `catalog.sections`, `catalog.boards` и `config.system` — только администратору (описания схем)

### Removed
- afbws.catalog.sections.v1: наборы данных секций (`sectionDataset`, `datasets` в строке секции и в `update`)
- afbws.config.system.v1: выключатели `expiration.enabled`, `expiration.notify` и `freshness.enabled`; предупреждения об экспирации выключает `warning_days = 0`

## v2.13.7 — 2026-12-29

### Added
- Канал catalog: операции sections (секции рынка и борды: чтение и правка) и boards (борды секции по данным ISS).
- Канал config: операция system — настройки сервера, только персонал.
- accessLimits: max_virtual_accounts — предел незакрытых виртуальных счетов.
- config.v1: participants.bubble.size.

### Changed
- config.v1: убраны поля, которые никто не читает; запись настроек сливается по полям во всех блоках.
- config.channel: операция defaults устарела — сервер отдаёт постоянные значения, запись отклоняет.

## v2.13.6 — 2026-12-25

### Added
- `broker.accounts`: у счёта необязательное `orders[]` — активные заявки счёта у брокера (в том числе выставленные вручную): `broker_ref`, `side`, `type`, `quantity`, `filled_quantity`, `price?` (единицы как `average_price`), `created_at`.
- `broker.facts`: виды `deposit` (ввод денег) и `withdraw` (вывод денег), `amount` обязателен; в `other` они больше не входят.
- `afbws.account.broker.v2`: в снимке необязательное `orders[]` — активные заявки брокера для сравнения с открытыми бумажными; `price` — как у брокера (облигации — % номинала, как `limit_price_pct`).

### Changed
- **`broker.facts`**: `amount` обязателен у всех видов, кроме `trade` — у сделки только если брокер отдаёт деньги (Альфа `Value`; у Finam `Accounts.Trades` их нет); `price_unit` удалён — `price` в единицах брокера, как `average_price` в `broker.accounts` (облигации — % номинала), BF не пересчитывает.
- **`afbws.account.bind.v2`** (только описание): привязывается счёт пользователя — виртуальный или bond; счета под номера брокера бэкенд больше не заводит (счёт для номера — `set` + `bind` с клиента), строки `broker`, заведённые раньше автоматически, можно только отвязать.
- Единицы цены описаны один раз — в разделе «Единицы цены» docs/PROTOCOL.md; из описаний полей схем слова о единицах убраны, за этим следит тест-сторож.

## v2.13.5 — 2026-12-23

### Added
- broker.accounts: у счёта необязательное skipped_positions [{symbol, reason}] — позиции, которые BF не смог отдать в positions

### Changed
- broker.accounts: в описании average_price и current_price позиции записаны единицы цены — облигации в % номинала, прочие инструменты в деньгах за штуку; в деньги переводит AFB

## v2.13.4 — 2026-12-23

### Added
- Канал bonds: ключи фильтра скринера has_qualified (true/false/null) и redemption_kind (список видов выпуска, в т.ч. put/call)

### Changed
- Канал bonds: has_offer учитывает вид выпуска put/call, даже если дата оферты неизвестна; include_qualified устарел — использовать has_qualified

### Removed
- Канал order: поле paperOrder.broker_linked (решение Ф1: факты брокера не меняют заявку до синхронизации)

## v2.13.3 — 2026-12-22

### Added
- Канал account v2: серверный пуш операции bind (afbws.account.bind.v2, сообщение без request_id: item + reason) с причиной lost — привязанный номер счёта брокера пропал из списка accounts коннектора
- BF↔AFB: типы broker.facts (факты счёта за период) и broker.get_facts (запрос фактов с момента); daemon.capabilities features.facts_history
- Канал order (afbws.order.channel.v1): заявки счёта — list (с пушем), place, cancel, error; все операции над списком
- Канал account v2: операция broker (сравнение счёта с брокером, с пушем), accountSnapshot.cash_reserved, reconcile source=broker с instrument_keys
- Канал account v2: accountOp kind tax|commission (списание по факту брокера) и source order (исполнение бумажной заявки)

### Changed
- link.connector.v3: новые обязательные поля коннектора readonly (boolean|null — токен даёт только чтение, null — отчёта broker.accounts не было) и accounts_at (date-time|null — время последнего отчёта); элемент accounts[] теряет readonly и становится {external_id}

### Removed
- Канал account v2: операции orders и events (afbws.account.orders.v2 / events.v2) и их формы order, eventRecord

## v2.13.2 — 2026-12-20

### Added
- **`afbws/common.v1.json`** `$defs.accessLimits`: новый обязательный ключ лимита `max_connectors` (integer, ≥0, по умолчанию 2) — сколько коннекторов BF (не удалённых) может создать пользователь; создание требует capability `trade`. Обновлены примеры auth/access и `docs/PROTOCOL.md`. Сгенерировано: `models.ts`, `models_generated.py`.
- Канал account v2: операция bind (afbws.account.bind.v2) — привязка/отвязка счёта AFB к счёту брокера; accountSnapshot получает обязательное поле link {bf_id, external_id} | null
- link.connector.v3: обязательное поле accounts [{external_id, readonly}] — счета под токеном коннектора из последнего отчёта BF (пустой массив — отчёта не было)

### Changed
- brokers перенесён из auth.v1 в ответ afbws.link.list.v3

### Removed
- Удалён устаревший канал bfs (bfs.registry.v1, bf_registry_entry.v1) — заменён link v3

## v2.13.1 — 2026-12-19

### Added
- Канал link v3 (`afbws.link.channel.v3`, схемы `link.channel.v3.json` и `link.connector.v3.json`): одна запись коннектора `afbws.link.connector.v3` для всех (поля `type` и `broker` — открытые строки, `commands` — команды, доступные коннектору), операции list/set/delete/pair/status/error и универсальная `command` (ids[] + command-строка; допустимые команды — реестр бэкенда по типу, сейчас `restart`), статус `afbws.link.state.v3` без `dry_run`; примеры `examples/link_channel_v3/`.
- Код отказа `limit` в `common.v1.json#/$defs/errorCode` (предел числа коннекторов `max_connectors`).

### Changed
- Описания `dry_run`/`margin_trading` в `session.hello_ack` («AFB не присылает; BF работает на своём значении из конфига») и `session.hello` («AFB не читает»); поля на проводе AFB↔BF не менялись.

### Removed
- Канал link v2 целиком, без окна поддержки: `link.channel.v2.json`, `link.user.v1.json`, `link.admin.v1.json`, `connector.record.v1.json`, `connector.list.v1.json`, примеры `examples/link_channel_v2/`; capability `LINK_CHANNEL_V2` заменена на `LINK_CHANNEL_V3`.

## v2.13.0 — 2026-12-18

### Added
- Запрос afbws.bonds.screener.v1: необязательное поле keys — ключи состава портфеля; сервер добавляет к строкам, прошедшим фильтр, строки этих бумаг (для «Карты»)
- Канал portfolio: сообщение afbws.portfolio.performance.v1 (доходность портфеля: metrics, history, forecast) и необязательные xirr_pct/result_rub в totals

### Changed
- portfolio.performance.v1 и totals: поля без суффикса _rub (equity, income, realized, unrealized, result, deposits_cum, income_cum, coupons, amortization, redemption, cum; totals.result)

## v2.12.18 — 2026-12-14

### Changed
- afbws.portfolio: отметки — состояние портфеля с версией rev (mark.set/mark.clear не пишутся в журнал); ответ event несёт только изменившуюся часть (marks / portfolio / state); новый пуш afbws.portfolio.marks.v1; state пушится только при search.set, review.done и снимке рынка (A7)

## v2.12.17 — 2026-12-14

### Added
- afbws.portfolio: операция review.values (база «с прошлого раза» — время, оси и значения бумаг портфеля для призрака); review.done — новое правило базы, считает сервер

## v2.12.16 — 2026-12-12

### Changed
- Схема канала afbws.portfolio.channel.v1 (правка на месте, клиентов у канала ещё нет): у портфеля всегда есть счёт — он задаётся только при создании (`account` = `{create}` | `{link}`, обязателен для нового портфеля, запрещён для существующего), форма `{unlink}` и тип события `account.unlink` удалены, `account_id` обязателен (не nullable), ошибка/причина `no_account` удалена; пересозданы models_generated.py и ts/src/models.ts

## v2.12.15 — 2026-12-12

### Added
- Канал `portfolio` (аддитивно, только AFB backend<->frontend): схема `spec/schemas/afbws/portfolio.channel.v1.json`, capability `afbws.portfolio.channel.v1` (`PORTFOLIO_CHANNEL_V1`). Портфель как самостоятельная сущность (`scope` user/global, привязка счёта, кандидаты, отметки, поисковый фильтр, журнал): сообщения `afbws.portfolio.{list,set,positions.set,payments,accounts.free,state,event,journal,error}.v1`. В `afbws.bonds.{portfolios,portfolios.set,portfolio,positions.set}.v1` в описаниях — пометка deprecated и поведение для старых клиентов; формы не менялись.

## v2.12.14 — 2026-12-09

### Added
- `afbws.bonds.screener.v1`: ключи фильтра по именам колонок — category, faceunit, coupon_kind, liquidity_class ([…]), has_amortization, has_offer (bool), rating_group ({min,max}), value_avg, numtrades_avg, price_pct, coupon_frequency ({min,max}); старые categories, faceunits, coupon_kinds, liquidity_classes, amortization, offer, rating_min, min_value_avg, min_numtrades_avg — deprecated, принимаются для старых клиентов.

## v2.12.13 — 2026-12-09

### Added
- gp.v2 `$defs/dataset`: `parent_id` (дерево рядов), группы (без `field`, `style: {}`), тень — своя строка со своим `id` и `parent_id` на общий ряд; `field` необязателен и неизменяем после создания; `$defs/datasetId`. Пресет ссылается только на ряд.
- Сквозная возможность `afbws.dataset.tree.v1` (константа `DATASET_TREE_V1`): подключение понимает дерево рядов и условия по `dataset_id` ряда; объявляется в `gp.channel.v2.json` через `x-afbws-extra-support-ids`, генератор возвращает её в `capabilities.py/ts`.

### Changed
- Ряды данных: условие dataset теперь `{source:"dataset", dataset_id}` по id реального ряда (без `field`/`params`, не enum видов); правая часть — константа или годный ряд того же source. `dataset.update`: запись по реальному `dataset_id`, `current`/`previous` — числа, а не словари полей. `alarm_display`: имя ряда берётся из `dataset_names`, без `DATASET_LABELS`.

## v2.12.12 — 2026-12-07

### Added
- tradeplan.channel.v2: поле description (string|null, ≤4000) в planInput/planItem, графическая аннотация плана annotation ($defs/annotation в tradeplan.v2.json: layout + shapes, только в planItem) и операция afbws.tradeplan.annotate.v2 (запрос и ответ одной схемой, ответ — обновлённый planItem); цвет фигур — enum палитры favoriteColor

## v2.12.11 — 2026-12-06

### Changed
- access.channel.v1: `usersAddItem.external_id` необязателен (обязателен по смыслу для getcourse/xl, у local — логин); в `userRow` новое обязательное поле `external_id` (id у провайдера, у local null); `user_id` непрозрачен (`user-xxxx-xxxx-xxxx` или логин local)

## v2.12.10 — 2026-12-06

### Added
- Канал access: операции users.block (блокировка/разблокировка пакетом, staff) и users.transfer (передача публичных сущностей, admin); userRow получил status и status_at; код ошибки conflict в error канала; описания users.delete (только blocked, каскад всех данных) и users.set (понижение персонала с публичными сущностями)

### Changed
- Канал account v2: lifecycle получил значение blocked (блокировка владельца), account.set разблокирует свой blocked-счёт, account.delete физически удаляет closed/blocked счёт любого вида со всей историей (conflict при живых сделках)

## v2.12.9 — 2026-12-04

### Changed
- Описания канала account v2: облигационный счёт закрывается системой при удалении портфеля (остаётся в list, только чтение; cash/reconcile → conflict), name закрытого bond, list для bond, облигационные счета владельца в account.journal
- Описания bonds.channel.v1 и account.channel.v2: переход существующего портфеля между личным и публичным видом делает только его владелец, перевод в публичный — только персонал с проверкой состава; счёт есть у каждого портфеля, права на него определяет портфель; схемы и версия не менялись

## v2.12.8 — 2026-12-02

### Added
- Условие: правая часть rightTrend (уровень тренда в торговом времени) для price above/below/breakout/breakdown/crossing; primitiveRef.edge (граница зоны) в tradeplan.v2; alarm.v2 right = const | ссылка на примитив; condition_semantics.trading_seconds_between и level_at

## v2.12.7 — 2026-12-02

### Added
- gp.v2: новые виды примитивов arrow_up, arrow_down (стрелки), rectangle (прямоугольник с необязательным текстом, ветка primitiveSettingsRect), ключи стилей для них; уточнено описание trendline (наклонный уровень с продолжением вправо)

## v2.12.6 — 2026-12-02

### Added
- account.journal: строка type: deal несёт необязательный instrument_key сделки (название инструмента без записи сделки); position.closed — необязательный close_reason (этап 3c.4)

## v2.12.5 — 2026-12-02

### Added
- deal: eventItem исполнения (order.filled / order.partially_filled) получает необязательные amount, fee, currency (деньги и комиссия исполнения в базовой валюте счёта); account.journal: источники журнала (события сделок, исполнения, деньги и сверки), строка op описывает и исполнение без сделки (accountOp buy/sell), упоминание bond убрано (этап 3c.0)
- deal: order.rejected — своя схема данных orderRejectedData (order_id/side/role необязательны для отказа до выдачи id; condition_id, code, message), order.cancelled — необязательный reason (этап 3c.3)

## v2.12.4 — 2026-12-01

### Added
- afbws.account.journal.v2 (account channel): the owner's event journal over all accounts (request/response by market dates, push of account events not tied to a deal) and afbws.deal.events.v2 (deal channel): the whole event history of one deal

## v2.12.3 — 2026-11-28

### Added
- account v2: операция ledger `futures_result`, поля `deal_id` и `source` строки журнала; `cash`/`ledger` разрешены для virtual; уточнены описания snapshot/set (этап 3.0)

## v2.12.2 — 2026-11-28

### Changed
- account (afbws.account.channel.v2): снимок счёта получил обязательное поле `lifecycle` (active | suspended | closed); `account.set` — необязательное `lifecycle: active` (переоткрытие своего закрытого счёта, только с `account_id`); `account.delete` закрывает счёт с историей; описан формат `notification_id` (`mail-xxxx-xxxx-xxxx`) — этап 3b.0

## v2.12.1 — 2026-11-27

### Added
- `scripts/changelog_add.py` — добавление записи в секцию Unreleased этого файла (точный поиск заголовка по строкам, только внутрь Unreleased, печать diff, тесты `python/tests/test_changelog_add.py`); шапка файла переписана без подстрок заголовков.

### Changed
- Описания `access.channel.v1` (`capability`, `denied.feature`) и docs/PROTOCOL.md: границы capabilities — `virtual` = виртуальные счета и сделки на них, `trade` = брокерские счета и сделки на них; алармы, примитивы, индикаторы, избранное — не capability (только `limits`). Только описания, форма сообщений не меняется.

## v2.12.0 — 2026-11-26

### Added
- НЕСОВМЕСТИМОЕ ИЗМЕНЕНИЕ (этап П, счета без счёта по умолчанию; бэкенд и фронт выкатываются одновременно, старые фронты не поддерживаются; версии схем `.v2`/`.v1` не менялись).
- `account.channel.v2.json`: `accountSnapshot.kind` (`virtual|bond|broker`), `name` (string|null), `external_id` (string|null — номер счёта у брокера), все три обязательны. Новая операция `afbws.account.delete.v2` (`{account_id}` → `{account_id}`; ошибки `not_found`, `not_supported`, `conflict` — у счёта есть сделки). `afbws.account.events.v2`: необязательный `account_id` (фильтр одного счёта). `afbws.account.error.v2`: код `limit_exceeded`.
- `bonds.channel.v1.json`: новая операция `afbws.bonds.positions.set.v1` (`$defs.positionsSet`) — целевые количества счёта портфеля, перенос прежнего `account.set` один в один (исполнение по LAST, частичный успех, те же `reason`), адресация по `id` портфеля. Примеры `examples/bonds_channel_v1/positions_set.*`, `account_channel_v2/{set.request.rename,delete.*,error.conflict,list.response.broker}.json`.

### Changed
- `account.channel.v2.json`: `afbws.account.set.v2` получил новый смысл — жизненный цикл виртуального счёта: запрос `{account_id?, name, amount?}` (без `account_id` — открыть: `name` 1..64 без учёта регистра уникально, `amount` > 0 в рублях обязателен; с `account_id` — переименовать, `amount` запрещён), ответ `item`; ошибки `validation_error`, `not_found`, `limit_exceeded`, `not_supported`. Прежняя облигационная семантика (`targets[]`/`rejected[]`) переехала в `bonds.positions.set`.
- `account_id` в протоколе — id строки `account` в `trading.db` (`account-xxxx-xxxx-xxxx`) для virtual и broker; для bond до отдельного этапа остаётся `bond:<portfolio_id>`. В списке отдаётся только торговый счёт коннектора. `afbws.account.reconcile.v2` для виртуального счёта — `not_supported`.
- `deal.channel.v2.json`: в `publishItem` и `rebindItem` `account_id` обязателен; счёт должен существовать, принадлежать пользователю и соответствовать `bf_id` строки. Описания `dealSummary`/`dealDetail`/`dealItem.account_id` без алиаса `virtual:<user_id>`.

### Removed
- `account.channel.v2.json`: `default_account_id` в пуше `afbws.account.list.v2` (удалён без deprecated); операция `afbws.account.settings.v2` целиком; алиас `virtual:<user_id>`, «счёт по умолчанию» и пустой `account_id` в описаниях.
- `tradeplan.channel.v2.json`: `planInput.publish` и `planItem.publish`; `tradeplan.v2.json`: `$defs/publish`.
- `config.v1.json`: `settings.trade.default_capital`.

## v2.11.4 — 2026-11-25

### Added
- `deal.channel.v2.json`: `publishItem.account_id?` и `rebindItem.account_id?` — счёт на коннекторе `bf_id` (нет — счёт коннектора по умолчанию, сервер резолвит при публикации; для `virtual` — основной виртуальный счёт пользователя). `dealSummary.account_id` (а также `dealDetail`/`dealItem`, зеркалящие summary) — обязательное поле ответа: счёт сделки — единственный источник привязки плана к счёту. Примеры `examples/deal_channel_v2` обновлены.

### Changed
- `tradeplan.channel.v2.json`: `planInput.publish` и `planItem.publish` помечены `deprecated` (сервер игнорирует входное; в ответе — read-only проекция последней нескрытой сделки для старых клиентов). Описание `planInput`: привязка к коннектору и счёту не часть плана. Из `examples/tradeplan_channel_v2/set.request.json` убран `publish`.

### Removed
- `tradeplan.v2.json` (внутренняя схема плана AFB): свойства верхнего уровня `publish`, `connector`, `account_id`, `deal_id` — план их больше не несёт; `$defs/publish` остаётся как форма устаревшего поля канала. Из `examples/tradeplans/tradeplan.v2.json` убран `publish`.

## v2.11.3 — 2026-11-22

### Added
- `gp.v2.json`: `seriesStyle.bottomColor?` (`styleColor`) — цвет ниже базы при `seriesType = Baseline`; `presetItem` получил `visible?` (по умолчанию `true`) и `scale?` (`right|left|own`). `dataset` с `scope: personal` и id общего ряда — личный стиль («тень»); права `dataset.list/set/delete` и пуш (тени и собственные ряды сотрудника — только владельцу) описаны в `gp.channel.v2`. Пример `examples/gp_v2/dataset.set.shadow.request.json`.

### Changed
- `gp.v2.json`: `presetItem` без `style` (`additionalProperties: false`), пресет — снимок раскладки; правила классов шкал и `candles` в панелях убраны (остались ≤16 в панели, без повтора ряда на панели, ряд существует и виден владельцу). Правка gp v2 на месте, совместимость с 2.11.x не требуется.

### Removed
- `gp.v2.json`: `$defs/datasetStyleOverride` и `presetItem.style`.

## v2.11.2 — 2026-11-21

### Added
- `gp.v2.json`: канон стилей объектов графика — атомы `styleColor` (только `#rrggbbaa` строчными), `styleLineWidth`, `styleLineStyle`, `styleSeriesType` и полные закрытые стили `lineObjectStyle`, `seriesStyle`, `candleStyle` (`chartType` `candles|bars`, `volumeUpColor`/`volumeDownColor`); `datasetStyleOverride` для переопределений в `presetItem.style`.

### Changed
- `gp.v2.json`: `datasetStyle` теперь `oneOf [candleStyle, seriesStyle]` (полный стиль), `presetItem.style` -> `datasetStyleOverride`; `indicator` получил обязательное поле `style: seriesStyle` (сообщения `indicator.list|set` и push наследуют); `indicatorSettings` — только параметры расчёта, `color`/`lineWidth`/`lineStyle` запрещены наравне с `enabled`, `lineStyle` числом LWC вместо `'Solid'|'Dots'`. `primitiveStyles` ссылается на `lineObjectStyle`.
- `afbws.gp.style.v2`: форма прежняя; ответ/push несут итоговый набор (личный стиль вида, иначе общий), запись создаёт/заменяет личные строки переданных видов. Схемы gp v2 правятся на месте (2.27.x на прод не выкатывались).

### Removed
- `gp.v2.json`: `primitiveKindStyle` (заменён `lineObjectStyle`), `wickUpColor`/`wickDownColor` в стиле свечей, форматы цвета `#rrggbb` и `rgba(...)`.

## v2.11.1 — 2026-11-20

### Added
- `gp.v2.json`: ряды данных — `$defs/dataset` (`id` `dataset-xxxx-xxxx-xxxx`, `scope`, `name`, `field`, `unit`, `style`), `datasetRef` (`candles` | `<source>.<field>` | `@median(N)` | `@window(N)`), `datasetStyle`, `datasetRejection`, `presetItem`. `gp.channel.v2`: `afbws.gp.dataset.list|set|delete.v2` (запись только у персонала, черновики `personal` не рассылаются). `market.channel.v2`: `@window(N)` в `fields` (колонка `<field>@window(N)`), у поля `fields.v2` флаг `window`, в ответе `window_max_bars`, единица `percent`. Примеры `examples/gp_v2/dataset.*`, `series.window.*`.

### Changed
- `gp.v2.json` `$defs/preset.panes`: вместо id индикаторов — `presetItem[] = {dataset, style?}` (≤16 в панели, стиль — переопределения). `market.channel.v2`: `fields.v2` поле `window` и `window_max_bars` обязательны; `get fields` без `instrument_key` — только персоналу (иначе `forbidden`).

### Removed
- `gp.v2.json`: у индикатора убраны `inputs`, `$defs/fieldRef` и `settings.seriesType` (добавлены в 2.11.0, заменены рядами данных); удалены примеры `indicator.field/with_inputs/median_input`.

## v2.11.0 — 2026-11-19

### Added
- Индикаторы и пресеты графика: `gp.v2.json` — `indicator.inputs` (`{слот: fieldRef}`, `$defs/fieldRef`), `indicatorSettings.seriesType` (`Line|Histogram|Area|Baseline`), `$defs/preset` (`panes` price/upper/lower, ≤16 id, без повторов) и канал `gp.channel.v2` — `preset.list|set|delete` (+ `presetRejection`), по семантике копия `indicator.*`. `config.v1.json`: `chart_toolbar.favorite_presets`. Примеры `gp_v2/`, тесты.
- `market.channel.v2`: `get target=fields` без `instrument_key` отдаёт полный каталог источников и полей (в `fields` `instrument_key` необязателен); у поля обязательная `unit` (`price|lots|rub|count|contracts|persons|ratio|hhi`). Примеры `fields.catalog.response.json`, `get.fields.catalog.request.json`; имена `hhi.*` в примерах без префикса `hhi_`.
- `dataset.update` / `dataset.subscribe`: `dataset_id` += `depth`, `obstats`; словарь условий = реестр `market.v2` (`docs/PROTOCOL.md` §16). `alarm_display`: подписи источников `depth`/`obstats`.
- Канал `afbws.market.channel.v2` (`spec/schemas/afbws/market.channel.v2.json`, capability `afbws.market.channel.v2`; v1 остаётся до полного переезда фронтенда): `subscribe`/`subscription`, `get` (`target` series|quotes|fields), `series` (свечи в `tables[0]` + поля реестра `<источник>.<поле>[@median(N)]`, `unavailable[{field, reason}]`, обязательный `slot` 0|1 — по одной живой подписке на слот), `quotes` (фиксированные колонки), `fields`, `source_status`, `error` (коды v1 + `provider_error`, `timeout`). Примеры `market_channel_v2/`, тесты, модели и `MARKET_CHANNEL_V2` перегенерированы.

### Changed
- `gp.v2.json`: `indicator.type` — открытая строка (`^[a-z][a-z0-9_]*$`) вместо enum `wma|kama|psar|cot`; `indicatorSettings` допускает произвольные дополнительные ключи (number|string|boolean), кроме `enabled`. Новый индикатор не требует правки протокола.

## v2.10.14 — 2026-11-16

### Added
- `afbws.auth.v1` (ответ/пуш): необязательные поля `name` (показываемое имя: `name` персонала ?? `display_name` провайдера ?? `user_id`; заменяет deprecated `settings.profile.name`) и `password_required` (у `local`-пользователя нет пароля после сброса — клиент обязан потребовать задать новый). В запросе запрещены. `afbws.access.users.set.v1`: элемент `reset_password: true` — сброс пароля `local` (staff). Примеры `auth_v1/push.password_required.json`, `access_channel_v1/users.set.request.reset_password.json`; модели перегенерированы.

### Changed
- `config.v1.json` `profile.name` помечено `deprecated` (поле остаётся для старых фронтов; новые берут имя из `afbws.auth.v1`).

## v2.10.13 — 2026-11-12

### Added
- `afbws.bonds.portfolios.v1` и `afbws.bonds.portfolios.set.v1` (ответ/пуш): строки `bonds[]` — новый `$defs/portfolioBondRow` (всё из `bondRow` + `current_yield`, `days_to_event`, `value_avg`, `emitter_id`; значения те же, что в колонках `screener`) и словарь `emitters` (ключ — `emitter_id` строкой, значение — `$defs/bondEmitter`: `title`, `inn`, `rating_group`, `rating_changed_at`; только эмитенты перечисленных бумаг). `emitters` обязателен вместе с `portfolios`/`bonds`/`totals`. `bondRow` для `search` не менялся. Блок облигаций вне прода — без совместимости со старыми клиентами. Модели, примеры и тесты обновлены.

### Changed
- `alarm.v2.json`: описание исправлено (прежний текст про «поддержку v1 для фронтендов без alarm.channel.v2» давно неверен, `alarm.channel.v1` удалён); схема теперь единственная версия аларма и держит `$defs` дерева условий (`alarmConditionNode`, `alarmIndicatorExpr` — побайтно те же, что были в `alarm.v1`). `notification.alarm.v1.json#/condition` ссылается на `alarm.v2.json#/$defs/alarmConditionNode`; валидация примеров уведомлений не изменилась. `gp.v2.json`, `condition.v1.json`, `common.v1.json`: из описаний убраны ссылки на удалённые схемы.
- `payload_validation.validate_alarm` принимает только `afb.alarm.v2`, `validate_gp` — только `afb.gp.v2`.
- Примеры алармов: `examples/alarms/` (v1) удалён, его примеры (`breakout`, `dataset_position`, `indicator_crossing`) переведены в `examples/alarms_v2/` (`instrument_key` вместо `ticker`); тесты алармов — `test_alarm_v2_schema.py`.

### Removed
- Этап 12 программы единого каталога: снята тикерная идентичность из протокола. Удалено поле `ticker` (было `deprecated`) из `tradeplan.v2.json` (схема закрыта: файл плана со старым `ticker` теперь не проходит валидацию), из `planItem` канала `afbws.tradeplan.*.v2` (выход; `instrument_key` по-прежнему обязателен, `instrument_missing` — «ключ не найден в справочнике») и из всех трёх форм сделки канала `afbws.deal.*.v2` (`dealSummary`, `dealDetail`, `dealItem` — и из `required`, и из `properties`). НЕ тронуто: `position.symbol`, `target.instrument.{exchange,board,ticker}` (адрес площадки для сверки BF и `definition_hash`), `notification.*` (`ticker` — поле отображения).
- Схемы `alarm.v1.json` (`afb.alarm.v1`), `gp.v1.json` (`afb.gp.v1`), `instrument.v1.json` (`afb.instrument.v1`), их примеры, тесты и сгенерированные типы `AlarmV1*`, `GpV1*` (Python `models_generated`, TS `models`). Это AFB-сторонние сущности вне AsyncAPI — удаление по `VERSIONING.md` §2 без цикла депрекейта.

## v2.10.12 — 2026-11-11

### Changed
- `afbws.bonds.screener.v1`: `coupon_percent` строки — единое число: у флоатера на ключевой ставке/RUONIA это ставка базы + `coupon_spread_pct` (описание схемы; формат не менялся).

## v2.10.11 — 2026-11-11

### Changed
- `afbws.bonds.screener.v1` / `afbws.bonds.emitter.v1`: последняя колонка строки `years_to_event` (годы) заменена на `days_to_event` (целые дни до ближайшего погашения/оферты/call, `null` для бессрочной без события; `integer|null`). Фильтр `filters.years_to_event` (годы) переименован в `filters.days_to_event` (дни, тот же `range`). Потребителей строк скринера пока нет — без совместимости; схема, модели, примеры обновлены.

## v2.10.10 — 2026-11-11

### Added
- `afbws.bonds.portfolios.v1` и `afbws.bonds.portfolios.set.v1` (ответ): поле `totals` — итоги портфелей со счётом (объект по id портфеля, общий `$defs/totals`), чтобы список давал блок стоимости без запроса `portfolio`. Присутствует в ответе и пуше целиком (может быть `{}`); пуш также при смене итогов (снимок рынка, операция со счётом). Блок облигаций вне прода — без совместимости со старыми клиентами.

### Changed
- `afbws.bonds.screener.v1` (запрос): обязательный булев флаг `summary`. `true` — сводка: фильтры не сохраняются на соединении, строки не строятся, ответ несёт `total` (число бумаг, прошедших фильтры), пустые `rows` и `emitters`; `false` — прежнее поведение (фильтры сохраняются как фильтры соединения, приходит весь набор). Потребителей `bonds.screener` пока нет — без совместимости.
- `afbws.bonds.portfolio.v1` переделан без совместимости: тело — `id` и `payments`, колоночная таблица будущих выплат `paymentsTable` (`columns`/`rows`, ключ `date`, столбцы `instrument_key`/`kind`/`amount`/`amount_rub`/`faceunit`/`mark`; `assumed`+`projected` → `mark`, `status` убран: полученные выплаты — в `afbws.account.ledger.v2`). Сам портфель и итоги — в `portfolios`.

### Removed
- `afbws.bonds.portfolio.v1`: `portfolio`, `positions`, `trades`, `series`, `totals`, `flags`, `breakdown`, `calendar` (`calendar` дублировал `payments`; остальное — мертвяки или без читателя). Из `$defs` удалены `position`, `trade`, `payment`, `series`, `flag`, `breakdown`, `breakdownItem`, `calendarMonth`, `nextCoupon`, `nextEvent`.
- `afbws.bonds.*` `totals.xirr` (всегда `null`) удалено из `$defs/totals`.

## v2.10.9 — 2026-11-10

### Changed
- Этап 9 (сделки и виртуальный счёт): `instrument_key` — единственный идентификатор инструмента сделки.
  - `common.v1.json#/$defs/instrument` (`target.instrument` сделки в `deal.publish`/`deal.amend`/`broker.resolve_instrument`, запись `dataset.update`): `instrument_key` добавлен в `required` рядом с `exchange`/`board`/`ticker`; тройка описана как адрес площадки (сверка BF `instrument_mismatch`, `definition_hash`), а не идентичность. `definition_hash` по-прежнему не включает `instrument_key`. Для канала AFB↔BF это изменение класса MINOR по `VERSIONING.md`: BF `instrument_key` не знает и не интерпретирует, принимает сделку с новым полем без правок кода; обязательность соблюдает AFB. Версия, теги и пины не менялись.
  - Новый `common.v1.json#/$defs/instrumentAddress` (тройка без ключа) — для `payloads/dataset.subscribe.json` (BF→AFB, зарезервировано): объект формирует BF, у которого нет каталога и нет ключа.
  - Примеры: `exchange: MOEX` → `MISX` в инструментах сделок и `dataset.update`; в примеры добавлен `instrument_key`.
  - `notification.deal.v1`: добавлено обязательное `instrument_key`; `ticker` — поле отображения, не идентификатор.
  - `afbws/deal.channel.v2`: в трёх формах сделки (summary, detail, record) `instrument_key` стал обязательным; `ticker` остаётся в `required` (его читает выпущенный фронт), помечен `deprecated: true` (производное значение, будет удалено, Этап 12); `position.symbol` — только уточнено описание (символ для отображения/сопоставления: символ брокера для брокерского счёта, отображаемый тикер для виртуального; не идентификатор), проводное значение и `required` не менялись.

## v2.10.8 — 2026-11-09

### Added
- `afbws.account.reconcile.v2` (канал `account`, счёт `bond`): сверка с реальным состоянием — запрос с абсолютными `positions[] {instrument_key, quantity, avg_price?, accrued_int?}` и/или `cash` (остаток денег в базовой валюте), ответ `item` + `rejected[]` (причины `no_fx`, `not_in_set`, `not_supported`, `invalid_value`, `forbidden`); в журнале `accountOp` kind `reconcile` описан (позиция: новое количество и средняя цена при `amount=0`; деньги: `amount` = новый остаток − прежний). Примеры `reconcile.request.json`/`reconcile.response.json`.

## v2.10.7 — 2026-11-09

### Changed
- `afbws/account.channel.v2.json`: `$defs.accountOp` переписан как лёгкий журнал фактов. Обязательные `ts`, `kind` (закрытый enum: `deposit | withdraw | buy | sell | coupon | amortization | redemption | reconcile`), `amount` (строка, знаковая сумма в БАЗОВОЙ валюте счёта); необязательные `instrument_key`, `quantity` (у выплат — количество на момент зачисления), `price`, `accrued_int` (в валюте бумаги), `event_date` (дата выплаты по расписанию), `fx_currency` + `fx_rate` (только если валюта бумаги ≠ базовой; `fx_rate` — базовая за 1 единицу `fx_currency`). Убраны `op_id`, `parent_op_id`, `subkind`, `reason`, `currency`, `price_pct`, `amount_per_unit`, `counter_currency`, `counter_amount`, `fx_spread_pct`, `realized`; строк `fx` нет.
- `afbws.account.ledger.v2`: `before`/`next` — непрозрачная строка-курсор (клиент её не разбирает), порядок «новые → старые».
- `afbws.account.cash.v2` / `accountSnapshot.cash[]`: деньги счёта только в базовой валюте (`cash[]` у `bond`-счёта — не более одного элемента); `currency` запроса обязан совпадать с базовой, иначе `validation_error`.
- Примеры `examples/account_channel_v2/ledger.response.json` приведены к новой форме.

### Removed
- `afbws.account.settings.v2` помечен `deprecated: true` (схема не удалена): спред автоконвертации убран, сервер не обрабатывает операцию и отвечает `unsupported_action`. Удалены примеры `settings.response.json` и `settings.set.request.json` (с `fx_spread_pct`).

## v2.10.6 — 2026-11-09

### Added
- `afbws.bonds.v1`: `totals.current_yield` (средневзвешенная по рыночной стоимости текущая доходность позиций, % годовых; обязательное, `number|null`).

### Changed
- `afbws.bonds.v1`: `portfolioRef.own` заменён обязательным `owner` (`{name?, tier?}`; `{}` — собственный портфель вызывающего, у чужого публичного — имя и tier владельца, `null` — владелец неизвестен).
- `afbws.account.list.v2`: `accountSnapshot` ветвится по `bf_id`: для `bond` — обязательное `owner` и без `readonly`; для остальных — `readonly` как раньше и без `owner`.

### Removed
- `afbws.bonds.v1`: операция `trades.set` (схема `afbws.bonds.trades.set.v1`, `tradesSet`, `tradeRejection`, примеры `trades_set.*`); запрос такой схемы теперь невалиден.

## v2.10.5 — 2026-11-09

### Added
- `afbws/bonds.channel.v1.json#/$defs/bondRow`: `coupon_kind` (`$ref couponKind`; без паспорта `unknown`) и `coupon_spread_pct` (number|null) — плашка в списках («Портфели», «Инструменты → Облигации», «Избранное») рисует метку купона без запроса карточки. `coupon_benchmark` в строку не входит. `bond` (плоская карточка) уже содержит оба поля. Примеры `search.response`, `portfolios.response/push`, `portfolios_set.response` дополнены.
- `spec/schemas/iss/markets/bonds.json`: канон ISS-рынка облигаций (`engine: stock`, `market: bonds`, `x-iss-instrument-type: bond`, без `x-iss-marketdata`: рынок не входит в общий цикл marketdata); в мета-схеме `iss.market.v1.json` `x-iss-instrument-type` += `bond`.
- `afbws/account.channel.v2.json`: виртуальный счёт портфеля облигаций (`bf_id: "bond"`, `account_id = "bond:" + portfolio_id`). Новые операции `afbws.account.cash.v2` (пополнение/вывод), `afbws.account.set.v2` (целевое количество, `rejected[]` с причинами `no_last_price | no_fx | insufficient_cash | not_in_set | not_supported | forbidden`), `afbws.account.ledger.v2` (страница лога операций), `afbws.account.settings.v2` (`fx_spread_pct`). Новый `$defs.accountOp` (`kind`/`reason`/`subkind` — строки без enum); `position` += `instrument_key`, `accrued_int`; `error.code` += `insufficient_cash`. Операции `open` нет. Деньги — строками.
- `afbws/bonds.channel.v1.json`: `portfolioRef.account_id` (string|null, необязательное); `portfolioRejection.reason` (`no_last_price | no_fx`), `tradeRejection.reason` (`deprecated`).
- Примеры `examples/account_channel_v2/` (`cash.*`, `set.*`, `ledger.*`, `settings.*`, `list.*.bond`, `error.insufficient_cash`) и `examples/bonds_channel_v1/` (`portfolio.response.account`, `trades_set.response.deprecated`, `portfolios_set.response.rejected_no_last_price`).

### Changed
- `afbws.bonds.trades.set.v1` помечена deprecated (бэкенд отклоняет все строки с `reason: deprecated`); `portfolio` у портфеля со счётом строится из счёта: `trades = []`, `series.rows = []`, `totals.xirr = null` (поля сохранены для совместимости). Описание канала: модель «журнал покупок» заменена на «счёт портфеля». Схемы и старые примеры остаются валидными.

## v2.10.4 — 2026-11-07

### Added
- `afbws/bonds.channel.v1.json`: операции `afbws.bonds.screener.v1` (скринер: `filters`, колоночный ответ `columns`/`rows` фиксированного порядка, словарь `emitters`, пуш без `request_id`), `afbws.bonds.emitter.v1` (все активные бумаги эмитента + `outstanding_rub`), `afbws.bonds.rates.v1` и `afbws.bonds.rates.set.v1` (ставки баз плавающих купонов, запись только персоналу; `rejected[]`). Новые `$defs`: `couponKind`, `redemptionKind`, `ratingGroup`, `range`, `screenerFilters`, `breakdown`, `calendarMonth`; флаг `float_projected`.
- `bond.v1`: паспорт бумаги (`coupon_kind`, `coupon_benchmark`, `coupon_spread_pct`, `redemption_kind`, `call_date`, `has_amortization`, `next_amort_date`, `issue_size`, `issue_date`, `list_level`, `liquidity_class`, `high_risk`, `is_collateral`, `current_yield`, `liquidity`, `emitter`, `passport_at`, `schedule_scan_at`); `schedule.coupons[].projected`.
- `portfolio.v1`: `breakdown` (структура по категории, типу купона, валюте, рейтингу, сроку, эмитенту), `calendar` (выплаты по месяцам), `payments[].projected`.
- Примеры `examples/bonds_channel_v1/`: `screener.*`, `emitter.*`, `rates.*`, `rates_set.*`, `bond_floater.response`; обновлены `bond.response`, `portfolio.response/push`.

### Changed
- `tradeplan.v2.json` (хранимая схема плана): `instrument_key` обязателен (вместо `anyOf [ticker] | [instrument_key]`); `ticker` помечен `deprecated` — производная подпись для отображения, не идентификатор, будет удалена; остаётся объявленным, пока закрытая схема должна принимать старые файлы с ним. `afbws/tradeplan.channel.v2.json` (исход, `planItem`): `instrument_key` обязателен (убраны `if/then` про `instrument_missing`), `ticker` необязателен и `deprecated`; `instrument_missing` теперь означает «ключ не найден в справочнике» (архивный инструмент найден). Вход `set` не менялся (ключ уже обязателен, `ticker` не принимается). Примеры `examples/tradeplans/tradeplan.v2*.json` — с `instrument_key` вместо `ticker`.
- `notification.alarm.v1.json`: `instrument_key` стал обязательным; `ticker` остаётся полем отображения (в description явно: не идентификатор). Примеры `examples/notifications/alarm.*.json` дополнены ключом.

## v2.10.3 — 2026-11-04

### Added
- **`afbws.instrument.lookup.v2`** (канал `instrument`): карточки инструментов по `instrument_keys[]` (1..100, уникальные) — для открытия инструмента, которого нет в снимке `catalog`. Ответ: `items[]` (`instrumentCard`) и `missing[]` (`{instrument_key, code: not_found|forbidden}`) — отказ по каждому ключу, остальные отдаются. Видимость — по политике класса без учёта `lifecycle` (архивный контракт видимого актива открывается; облигация — при capability `bonds`).
- **`$defs/traits`** в `instrument.channel.v2`: `price_unit` (`money|percent_of_face`), `charts`, `primitives`, `alarms`, `datasets`, `plans`, `virtual_trading` — функции, поддерживаемые инструментом.
- **`not_supported`** в `error.code` канала `instrument` и в общем `afbws/common.v1#errorCode` (его используют `market.channel.v1`, `gp.channel.v2`, `bonds.channel.v1`): ключ известен, функция выключена трейтами.

### Changed
- **`instrument.channel.v2`: `$defs/listing` → `$defs/instrumentCard`** — единая карточка инструмента любого класса для `catalog` и `lookup` (имя массива на проводе `catalog.listings` прежнее). Новые обязательные поля карточки: `class` (`stock|future|index|currency|bond|option`), `lifecycle` (`active|archived`), `archived_reason` (string|null), `traits`. Для читателей снимка это добавочные поля; `ticker` — только отображение.
- **`favoriteRef`**: описание больше не выделяет отдельную ветку облигаций — облигация обычный `instrument`, гейт `bonds` проверяется по классу инструмента.

## v2.10.2 — 2026-11-03

### Added
- **`afbws.tradeplan.list.v2`: булев ключ запроса `archived`** — `true` добавляет в список архивные планы (по умолчанию только неархивные; при заданных `ids` игнорируется).
- **`config.v1`: `plans.show_archived`** — пользовательский параметр панели планов «Отображать архивные» (по умолчанию `false`).
- **`afbws.deal.*.v2`, `dealRealizedPnl.realized_at`** — необязательное время последнего выходного fill сделки (день итога реализованной P&L); отсутствует, пока выходного fill нет.

## v2.10.1 — 2026-11-02

### Changed
- **`bonds.channel.v1` и `notification.bond.v1`: бумага идентифицируется ТОЛЬКО `instrument_key`** (`MISX:<основной борд>:<secid>`, например `MISX:TQCB:RU000A10A3Z4`; общий `common.v1#instrumentKey`, регистр не нормализуется; смена борда = другой ключ = другая бумага). `bondRow`, `bond` (карточка) и `position` получают обязательный `instrument_key` и СОХРАНЯЮТ `secid` как поле показа; `trade`, `payment`, `signal`, `event`: `secid` → `instrument_key`; `portfolioRef.secids[]` → `instrument_keys[]`; `portfolioEdit.secids` → `instrument_keys` (maxItems 200); `trades.set`: ответ `secids[]` → `instrument_keys[]`; операция `bond`: запрос `instrument_key`; `search.query` ищет по secid/ISIN/короткому и полному названию. `notification.bond.v1`: `secid` → `instrument_key` + `ticker` (как `notification.expiration.v1`; `notification_id` строится по ключу). `instrument.channel.v2` не менялся. Примеры и тесты переписаны.

### Removed
- **`bonds.channel.v1`, карточка `bond`: убраны поля `emitter_id`, `emitter_title`, `emitter_inn`** (из обязательных и из `properties`; эмитент бумаги в каталоге облигаций больше не хранится). `search.query` ищет по secid/ISIN/`shortname`/`name`, совпадения по эмитенту нет. Пример `bond.response.json` и тест схемы обновлены.
- **`instrument.channel.v2`: `favoriteRef.kind` / `favoriteEntry.kind` = `bond` удалён** (откат вида из `v2.10.0`): облигация в избранном — обычная запись `instrument` с `key` = `instrument_key` облигации (`MISX:<board>:<secid>`), общий список и сквозной порядок. Записи и операции, разрешающиеся в облигацию, по-прежнему только с capability `bonds` (`forbidden` на `paint`, в `favorites` не отдаются). Примеры избранного приведены к этому виду.

## v2.10.0 — 2026-11-01

### Added
- **Канал `afbws.bonds.channel.v1`** (`afbws/bonds.channel.v1.json`, capability `BONDS_CHANNEL_V1`; облигации MOEX и портфели облигаций): `search`, `bond`, `portfolios`, `portfolio`, `portfolios.set`, `trades.set`, `signals`, `events`, `error`; один schema id на сообщение, пуши без `request_id` (`portfolios`, `portfolio`, `signals`, `events`), деньги в `faceunit` + `_rub`. Модель портфеля: портфель = набор (`set_type=bond`) + СОСТАВ `secids[]` (бумаги в порядке показа, не более 200); публичный (эталонный) портфель создаёт только персонал и это чистая структура без покупок; покупки (`trades`) — только в личных портфелях, атрибут бумаги в составе (бумага может быть в составе без покупок, флаг `no_trades`); удаление бумаги из личного портфеля удаляет её покупки; операции `copy` нет — «добавить бумагу/состав чужого портфеля» это правка состава своего портфеля через `portfolios.set`. `portfolioRef` = `{id, name, visibility, icon_id, icon_color, own, secids[]}` без аналитики; `portfolios` — ответ/пуш `portfolios[portfolioRef]` + `bonds[bondRow]` (строки бумаг всех составов без дублей), пуш без `request_id` при изменении структуры, каждому получателю свой список по его tier; `portfolios.set` — upsert `portfolios[]` с ПОЛНЫМ составом `secids[]` в итоговом порядке (как `instrument.sets.v2`; без `secids` состав не меняется), `remove[]`, порядок элементов = порядок показа (личные и публичные раздельно), ответ — `portfolios` + `bonds` + `rejected[]`; `trades.set` — только личный портфель, ответ дополнен `secids[]` (покупка вне состава добавляет бумагу в состав); `portfolio` — `portfolio` с `secids`, поля позиции, зависящие от покупок (`quantity`, `avg_price_pct`, `invested`, `market_value`, `market_value_rub`, `ytm_purchase`, `received`), допускают null, флаг `no_trades`; `current_yield` от покупок не зависит (по рыночной цене, заполнен и у бумаги без покупок), null только если неопределима — нет цены или купона. `search` — окно по смещению как `catalog.symbols` (запрос `offset`/`limit`, ответ `total`/`offset`/`items`, без курсора); сортировка — `sort` `name` (по умолчанию) | `matdate` | `yield` и `sort_direction` `asc` (по умолчанию) | `desc`, пропуски (null `matdate`/`yield`) всегда в конце, вторичный ключ `secid` по возрастанию — порядок детерминирован между окнами; `reconcile` — позже, под той же capability `bonds`. Примеры `examples/bonds_channel_v1/`; PROTOCOL.md.
- **`instrument.channel.v2`: `favoriteRef.kind` += `bond`** (избранное облигаций; `key` = `secid` облигации, регистрозависимый, не `instrument_key`; цвет, сквозной порядок и лимит цветов — как у остальных видов). Гейт описан в схеме: операции `paint` со ссылкой `bond` требуют capability `bonds` (иначе `forbidden`), записи `bond` в `favorites` отдаются только соединениям с `bonds`. Примеры `examples/instrument_channel_v2/`, тест схемы; PROTOCOL.md.
- **`notification.bond.v1.json`** (`afb.notification.bond.v1`): уведомление держателю облигации о событии (оферта, погашение, амортизация, call) или аномалии; в allow-list `validate_notification`. Примеры `examples/notifications/bond.*.json`.
- **`access.channel.v1#/$defs/capability` += `bonds`**; обновлены описания (`common.v1#access.capabilities`).
- **`config.v1`: настройки пользователя += `bonds {notice_days 0..90, notify_anomaly}`** (аддитивно, deep-merge).

### Changed
- **`bonds.channel.v1#/$defs/bondRow`: + `name` (полное наименование выпуска, string|null; читатель — плашка списка), − `isin`, − `emitter_title`** (читателя на проводе нет; поиск по ISIN/эмитенту остаётся серверным фильтром `query`; в карточке `bond` ISIN, эмитент и `emitter_id`/`emitter_inn` сохранены, `bond.name` стал nullable). Пример `search.response.json`, тест схемы.

## v2.9.13 — 2026-10-30

### Added
- **`afbws.access.stats.v1`: + `days[]`, + `capabilities[]`** (аддитивно, этап 2ж): `days[]` (`$defs/statsDay`, модель `AccessV1StatsDay`) — каждый день диапазона без персонала: `new_users`, `trials_started`, `converted`, `active` + `usage` `{capability: {actions, users}}` (`$defs/statsUsage`, `AccessV1StatsUsage`) — действия и пользователи сервисов capability за день; `capabilities[]` — подписи колонок `usage` (только вместе с `days`). Пример `stats.response.json`; PROTOCOL.md §20.

### Changed
- **`afbws.access.stats.v1.weeks[]` / `$defs/statsWeek` — deprecated**: бэкенд продолжает заполнять для фронтов 2е; новый фронт читает `days[]`.

## v2.9.12 — 2026-10-30

### Added
- **`common.v1#access.window`** (необязательное, этап 2ж): `null` | `{title, ends_at}` (`$defs/accessWindow`) — открытое окно доступа пользователя (`title` — подпись tier, `ends_at` — ISO 8601 UTC; несколько — tier с наибольшим rank). Смена приходит пушем `afbws.auth.v1` на границе окна. Модель `AccessWindow`; пример `examples/auth_v1/push.guest_window.json`.
- **Политика tier: `trial_tier`, `once`** (`access.channel.v1.json#/$defs/policy`): `trial_tier` — tier на время пробного периода (только политика tier по умолчанию); `once` — `null` | `{from, to}` date-time UTC (`$defs/onceWindow`, модель `AccessV1OnceWindow`) — разовое окно доступа tier, прошедшее не действует.
- **`userRow.subscription_status`: + `trial`, + `trial_ended`** — порядок: `active` → `grace` → `trial` → `ended` → `trial_ended` → `null`.

### Changed
- **Политика tier — набор ключей по tier** (этап 2ж): tier по умолчанию — `trial_days`, `trial_tier`, `grace_days` (`grace_days` — только у гостя; льгота — на tier последней подписки); прочие не-персонал — окна `workday`, `weekend`, `once`. `as_tier` — deprecated и необязательный (бэкенд игнорирует при записи и не отдаёт); `as_tier`/`workday`/`weekend` в политике гостя от старого фронта игнорируются. Инвариант `tiers.set`: tier нельзя удалить, пока на него ссылается `policy.trial_tier`. Примеры `policy.*` в новой форме; PROTOCOL.md §20.

## v2.9.11 — 2026-10-30

### Added
- **Capability `dataset`** (`access.channel.v1.json#/$defs/capability`, enum `trade|virtual|screener|dataset`): наборы данных в `market series`, `oi`/`oi_daily` в `market snapshot`, `screener participants`. Описание `virtual` уточнено: виртуальный счёт и активация/оценка алармов и торговых планов. Модель `AccessV1Capability`.
- **`afbws.access.denied.v1.reason`: + `capability`** — отказ по отсутствию capability в действующих (`feature` — имя capability). `basic`/`held` остаются в схеме для совместимости, новый бэкенд их не отправляет. Пример `examples/access_channel_v1/denied.capability.json`.

### Changed
- **`common.v1#access.mode` — deprecated** (поле остаётся обязательным): совместимость с фронтами до этапа 2е — бэкенд отдаёт `full`, если `dataset` ∈ `capabilities`, иначе `basic`; новый фронт не читает, удаление — после окна релизов. `access.capabilities` — действующие сейчас capabilities (результат политики доступа), фронт определяет функционал только по `capabilities` и `limits`. Примеры `auth_v1`, `tiers.*`, `users.list` дополнены `dataset`.

## v2.9.10 — 2026-10-29

### Added
- **Рукопожатие `afbws.auth.v1` (`afbws/auth.v1.json`, capability `afbws.auth.v1`):** одна схема `afbws.auth.v1` — запрос, ответ и пуш (конвенция каналов). Запрос: `request_id`, `support[]`, `version` (только лог), `session_id?`; ответ (эхо `request_id`): + `user_id`, `timezone`, `brokers[]`, `support[]`, `access`; ответные поля в запросе и `version`/`session_id` в ответе запрещены; пуш (без `request_id`) — тот же ответ целиком при смене `access`. Ошибка `afbws.auth.error.v1` (`code` ∈ `unauthorized|invalid_request|session_invalid`, `message`, `request_id?`). Фронт шлёт новую форму всегда (`support` известен только из ответа), бэкенд понимает обе и отвечает в форме запроса; легаси `type: "auth"` не удалён. Модели `AuthV1Message`, `AuthV1`, `AuthV1Error`; примеры `examples/auth_v1/`.
- **Блок доступа `afbws/common.v1.json#/$defs/access`** (+ `accessTier`, `accessMode`, `accessLimits`, `accessDate`, `accessTrial`, `accessGrace`): три оси — `tier` (строка `^[a-z][a-z0-9_]*$`, не enum: новый tier — данными; кодом зарезервированы только tier персонала `admin` и `manager`, персонал всегда `full`), `capabilities` (строки: capabilities tier ∪ добавленные пользователю; `local` не назначается — бэкенд сам добавляет её локальным пользователям; `trade` ⇒ всегда `mode: full`), `mode` (`full|basic`, единственное основание логики); `limits` (4 ключа, целые ≥0); `trial` — `null` | `{state:"available", days≥1}` | `{state:"active", ends_on, days_left≥1}`; `grace` — `null` | `{ends_on, days_left≥1}` (даты `YYYY-MM-DD` в поясе сервера, действуют до конца дня; `days_left` меняется в полночь → пуш `afbws.auth.v1`); все поля обязательны. Модели `Access`, `AccessTier`, `AccessMode`, `AccessLimits`, `AccessDate`, `AccessTrial`, `AccessTrialAvailable`, `AccessTrialActive`, `AccessGrace`, `AccessGraceActive`.
- **Канал `access` (`afbws/access.channel.v1.json`, capability `afbws.access.channel.v1`):** сообщения повторяют таблицы базы доступа (`tiers`, `tier_members`, `user_capabilities`, `users`, `subscriptions`); модель не знает конкретного провайдера авторизации — внешние группы адресуются парой (`provider`, `group_id`). В состав tier входят группы провайдера и пользователи лично (личный tier главнее групп). Один schema id на операцию `afbws.access.<op>.v1` = запрос = ответ, ответные поля в запросе запрещены, `request_id` обязателен. Операции разделены по обязанностям персонала (staff = `admin` + `manager`, чужая операция → `forbidden`): staff — `users.list` (`items[]` строк `userRow` — только показываемое: `user_id`, `provider`, `name|null` (задано персоналом, приоритетнее), `display_name|null` (от провайдера), действующие `tier`/`capabilities`, добавленные `personal_capabilities`, `last_seen_at|null` (`null` — создан admin, ещё не входил), `grace_until|null`, `subscription_status` ∈ `active|grace|ended|null`; + `tiers[]` `{tier, title}`, `capabilities[]` `{capability, title}` и `providers[]` `{provider, title}` — подписи из кода бэкенда), `users.set` (пакет `items[]` `{user_id, name?, tier?, capabilities?, grace_until?}` — имя / `null` снять, tier (только admin, иначе `forbidden`; tier, совпадающий с tier по группам/умолчанию, снимает личное членство), добавленные capabilities замена целиком, льготный период до даты / `null` снять; ответ `items[]` `userRow`), `policy.get`/`policy.set` (`tiers[]` `{tier, title, rank, policy|null}` без персонала; запрос `tier`, `policy|null`), `stats` (`weeks[]`: `new_users`, `trials_started`, `converted`, `active`); только admin — `users.add` (пакет `items[]` `{provider, external_id, name?, tier, capabilities?, password?}` — создание через адаптер провайдера; `password` только `local`, обязателен, не логируется и не возвращается; ответ `items[]` `userRow`), `users.delete` (пакет `items[]` `{user_id}`, ответ `items[]` `{user_id}`; подписки и журнал остаются, нельзя удалить себя и последнего admin), `tiers.get`/`tiers.set` (`tiers[]` `{tier, title, rank, subscription, capabilities, limits}` — replace-all без политики), `groups.get`/`groups.set` (`groups[]` `{provider, group_id, tier}` — replace-all; в ответе ещё `provider_groups[]` `{provider, group_id, title}`, `provider_groups_error`); любой пользователь — `trial.start` (ответ `trial`, затем пуш `afbws.auth.v1`; недоступен → `validation_error`). Пакеты `users.add`/`users.set`/`users.delete` — всё или ничего. Capability — enum `trade|virtual|screener`. Политика tier `policy` (`as_tier`, `trial_days?`, `grace_days?`, окна `workday?`/`weekend?` `{from,to}` МСК, `showcase?`); отказ гейта `afbws.access.denied.v1` (на канале отказанного запроса, `reason` ∈ `basic|showcase|held`, `feature`, `message`); `afbws.access.error.v1` (`forbidden|validation_error|not_found|invalid_channel|invalid_schema|internal_error`). Смена собственного доступа соединения приходит пушем `afbws.auth.v1`. Модели `AccessChannelV1Message`, `AccessV1*`; примеры `examples/access_channel_v1/`.
- **Capability-константы `AUTH_V1`, `ACCESS_CHANNEL_V1`** (python и ts).

### Fixed
- **Генератор моделей (`ts/tools/generate-models.mjs`):** при бандлинге выкидывался не только ключевое слово `title`, но и СВОЙСТВО с именем `title` (`properties.title`), поэтому сгенерированные типы теряли поле `title`. Теперь отбрасывается только строковый `title`; поле появилось в `AfbwsCatalogChannelV1_SourceStatus`, `ConfigRoleTier`, `NotificationDealV1`, `NotificationLinkV1` (TS и Python). Имена `Access*` блока доступа привязаны к `afbws/common.v1.json` (раньше ошибочно к `common.v1.json` — типы выходили как `AfbwsCommonV1_Access*`).

## v2.9.9 — 2026-10-27

### Added
- **Канал `link` v2 (`afbws/link.channel.v2.json`, capability `afbws.link.channel.v2`):** в стиле `alarm`/`gp` v2 — один `schema`-id на операцию (`afbws.link.{list,set,delete,pair,restart,status,error}.v2`) = запрос = ответ (эхо `request_id`) = пуш (без `request_id`); коллекции массивами (`items[]`, `ids[]`), отказ по элементу — `rejected[]` `{id, code, message?, details?, item?}` (только с `request_id`; `item` — только при `conflict`), отказ запроса целиком — `link.error.v2`. Пуши — дельты: `list`/`set` — upsert `items[]`, `delete` — `ids[]` удалённых, `status` — только изменившиеся статусы (повторные heartbeat без смены состояния не пушатся). Статус-запись `afbws.link.state.v2` (`$defs/statusItem`): `bf_id`, `connected`, `heartbeat_stale`, `updated_at` (момент последней СМЕНЫ состояния), `daemon`, `session` — без `last_heartbeat_at` и `heartbeat_interval_sec`. Записи `link.user.v1`/`link.admin.v1` переиспользованы без изменений. Модели `LinkChannelV2Message`, `LinkV2*`; примеры `examples/link_channel_v2/`.
- **`common.v1.json#/$defs/errorCode`:** добавлен `not_paired` (его отдаёт AFB для непарных коннекторов).

### Removed
- **Снесён `link.channel.v1`:** схемы `afbws/link.channel.v1.json` и `link.status.v1.json` (и копии в пакете), capability-константа `LINK_CHANNEL_V1` (python и ts), их записи в генераторе моделей; заменены `link.channel.v2` (`LINK_CHANNEL_V2`).
- **Снесён v1 каналов `tradeplan` и `deal`:** схемы `afbws/tradeplan.channel.v1.json`, `deal.channel.v1.json`, `deal.event.v1.json`, `deal.pnl.v1.json`, `deal.record.v1.json` (и копии в пакете), capability-константы `DEAL_CHANNEL_V1` / `TRADEPLAN_CHANNEL_V1` (python и ts), их записи в генераторе моделей и тесты схем. Остались `deal.channel.v2`, `tradeplan.channel.v2`, `deal.public.v1`. Модели перегенерированы.

## v2.9.8 — 2026-10-26

### Added
- **`screener.channel.v1`, операция `participants` (аддитивно):** колонка `price` в списках (цена активного контракта дериватива: котировка для `now` текущего дня, иначе закрытие дня; `null` — нет цены) и серверный пуш того же сообщения без `request_id` после каждого обновления позиций FORTS (~5 мин) соединениям, запросившим `participants`; `request_id` обязателен только у запроса клиента. Модели перегенерированы.

## v2.9.7 — 2026-10-25

### Added
- **Настройки интерфейса: `interface.chart_type` (`config.v1.json`, аддитивно, wire `afb.execution.v1` не меняется):** `candles` | `bars` — тип основного биржевого графика (свечи или OHLC-бары), по умолчанию `candles`; пользовательский файл может ключа не содержать. Модели перегенерированы.

## v2.9.6 — 2026-10-23

- **«Участники рынка»: цвета коллекций, размер пузыря, ширины колонок (`config.v1.json`, аддитивно):** `form.participants.collection_colors` (boolean, цвет по коллекции или по порядку палитры) и `size_by_volume` (boolean, размер пузыря = объём); `participants.widths` — карта «id колонки → ширина px» (30..2000, глубоко сливается). Тест — `test_afbws_config_channel_schema.py`; модели перегенерированы.

## v2.9.5 — 2026-10-23

- **Настройки сервиса «Участники рынка» (`config.v1.json`, аддитивно, wire `afb.execution.v1` не меняется):** `form.participants.use_recommended` (boolean) и новая секция настроек `participants` — `columns` (уникальные непустые строки), `sort {column, direction: asc|desc}`, `bubble {x, y}` (оси пузырьковой диаграммы); все части необязательны, `additionalProperties:false`; новый `$defs/participants`, секция глубоко сливается при записи (массив `columns` заменяется целиком). Тест — `test_afbws_config_channel_schema.py`; модели перегенерированы.

## v2.9.4 — 2026-10-22

- **Канал `screener`: операция `afbws.screener.participants.v1` (аддитивно, capability прежняя `afbws.screener.channel.v1`, wire `afb.execution.v1` не меняется):** запрос `{}` (+`request_id`), ответ — `received_at`, `tz`, `collections[]` (корневые коллекции: `id`, `name`, `color`), `derivatives` (колоночная таблица `columns`/`rows`: `derivative`, `name`, `active_instrument_key`, `collection_id`) и `lists[]` с `key` ∈ `now|d1|d2|w1`, `trading_day`, `asof`, `source` ∈ `intraday|daily` и колоночными `columns`/`rows` (первая колонка `derivative`, далее подмножество fiz/yur long/short/net и числа участников, `openinterest`, `volume`; ячейки `number|string|null`) — как таблицы `afbws.market.series.v1`, без повторения имён полей в каждой строке. Новые `$defs`: `participants`, `participantsList`, `participantsDerivatives`, `participantsCollection`, `favoriteColor`. Модели `ScreenerV1Participants*`, тесты, `PROTOCOL.md`.
- **Канал `screener` (аддитивно, wire `afb.execution.v1` не меняется; только AFB backend<->frontend):** схема `spec/schemas/afbws/screener.channel.v1.json`, capability `afbws.screener.channel.v1` (`SCREENER_CHANNEL_V1`). Операции `afbws.screener.list.v1` (список выгрузок скринера, `latest`/`intraday_latest`) и `afbws.screener.get.v1` (содержимое выгрузки по id `night:YYYY-MM-DD` / `intraday:YYYY-MM-DDTHHMM` или алиасу; `document` — открытый объект контракта v1), ошибка `afbws.screener.error.v1`. Модели TS/Python и `docs/PROTOCOL.md` обновлены.

## v2.9.3 — 2026-10-22

- **Поля для сверки при resync и комиссий (аддитивно, wire `afb.execution.v1` не меняется; версию и пины делает релизный скрипт):** `deal_seq` (целое ≥ 1, необязательное) в payload'ах событий сделки — `condition.triggered`, `deal.status_changed`, `deal.report`, `order.created`, `order.filled`, `position.opened`, `deal.positions_synced`, `deal.snapshot`; `definition_hash` (SHA-256 hex, считает только AFB) в `deal.publish` и `deal.amend` (и в элементе `deal.resync` — по документации); в `session.resync_request.deals[id]` — `definition_hash`, `deal_seq`; в `session.resync_response.deals[id]` — `definition_hash`, `applied_deal_seq`; `deal.report.fills[].exchange_fee {value, currency}` (биржевой сбор по трейду; отчёт может уходить повторно как PATCH); `broker.accounts.accounts[].broker_fees[] {date, value, currency, transaction_id?}` (новый `$defs/brokerFee`, скользящее окно брокерской комиссии по дням). Терминальный статус сделки принадлежит BF и не выравнивается статусом AFB. Описание — `PROTOCOL.md` §2, §19. Тесты — `test_deal_seq_hash_fees_schema.py`; TS/Python-модели перегенерированы.

## v2.9.2 — 2026-10-22

- **Переделка ещё не выпущенных каналов `tradeplan.channel.v2` и `deal.channel.v2` на списки** (правка тех же файлов схем и примеров, v1 не тронут; потребитель — только новый фронтенд): в образцах `alarm`/`account` v2 везде массивы, одиночные формы убраны. `tradeplan`: `get.v2` удалён (читать — `list` с `ids[]`); `list` фильтрует по `ids[]` и/или `instrument_keys[]` (пересечение); `set` — запрос `items[]` (`planInput`, ≥1), ответ `items[]` + `rejected[]` + `amend_results[]` (каждая строка несёт `tradeplan_id`); `delete` — `ids[]` → `ids[]` + `rejected[]`; `archive` — `ids[]` → `items[]` + `rejected[]`; новый `$defs/rejection` `{id, code, message, item?}` (`item` — актуальный `planItem`, только при `conflict`); `error.v2` — только отказ всего запроса, `details`/`errorDetails` удалены. `deal`: `get.v2` удалён; `list` — `ids[]`/`instrument_keys[]`/`tradeplan_ids[]` + `detail?`, ответ `items[]` (`dealItem` = `dealSummary` + при `detail` `deal`/`editable_fields`); `publish`/`rebind`/`amend` — запрос `items[]` (≥1), ответ `results[]` + `accepted`, у `amend` строка `amendResult` (`revision`/`status`/`item` при accepted, `message`/`code?` при отказе, `item` при `conflict`); пуши списками: `record.items[]`, `outcome.items[]` (элемент `outcomeItem`), `event.events[]` (элемент `eventItem` — прежние 18 типизированных веток без `channel`/`schema`), `pnl.items[]` (`pnlItem`); `error.v2` без `item`. Типизация событий, enum статусов и запреты утечек сохранены. TS/Python: удалены `TradeplanV2Get`, `TradeplanV2ErrorDetails`, `DealV2Get`; добавлены `TradeplanV2Rejection`, `DealV2{Item,PublishItem,RebindItem,AmendItem,AmendResult,OutcomeItem,PnlItem,EventItem}`; `DealV2{List,Publish,Rebind,Amend,Record,Outcome,Event,Pnl}`, `TradeplanV2{List,Set,Delete,Archive,AmendResultItem,Error}` изменили форму. Примеры `examples/tradeplan_channel_v2/`, `examples/deal_channel_v2/` пересобраны (пакеты, `rejected[]`, фильтры `list`, `event.batch`/`outcome.batch`), тесты обновлены, `PROTOCOL.md` §11.
- **Новый канал `afbws/tradeplan.channel.v2.json`** (capability `afbws.tradeplan.channel.v2`, константа `TRADEPLAN_CHANNEL_V2`; v1 остаётся рядом): по образцу `account`/`alarm` v2 — один schema id на сообщение (`afbws.tradeplan.{get,list,set,delete,archive,sync,error}.v2`), запрос/ответ/пуш одной схемой, пуш `sync` без `request_id`. Строгие `$defs/planInput` (что принимает `set`: без серверных полей, `instrument_key` обязателен, `ticker` выводит сервер) и `$defs/planItem` (что отдаёт сервер: без `delivery_at`/`archived_components`/`archived_at`/`editor`, либо `instrument_key`, либо `instrument_missing: true`, `leg_id` у каждой ноги). Без legacy: `op` обязателен, `leg_id` без `legacy:{role}:{index}`, `schema` обязателен. `error.v2.details` типизирован (`conflict` → `current_item`), `amendResultItem`: `status` — enum статусов сделки, `code` — `tradeplan_missing`, `revision` — integer|null; `list` фильтрует только по `instrument_keys[]` (без `ticker`). TS: `TradeplanChannelV2Message`, `TradeplanV2{Get,List,Set,Delete,Archive,Sync,Error,PlanInput,PlanItem,LegInput,LegItem,Condition,AmendResultItem,ErrorDetails,DealStatus}`; примеры `examples/tradeplan_channel_v2/`.
- **`tradeplan.v2.json` (хранилище) закрыта**: `additionalProperties: false` на корне, ногах (`$defs/tpLeg`, общая для `entries[]`/`stop_loss[]`/`take_profit[]`) и узле условия; явно описаны реально существующие поля `delivery_at`, `archived_components` (`$defs/archivedComponents`), `duration` в условии, `publish` вынесен в `$defs/publish`, а остатки старых форматов `connector`/`account_id`/`deal_id` объявлены `deprecated` (их ещё читает парсер AFB). Общие части условия вынесены в `$defs/conditionOp|conditionLeft|conditionRight`.
- **`common.v1.json`: общие `$defs/legId` и `$defs/tradeplanId`**; на них перенаправлены `tradeplan.v2.json`, `afbws/deal.public.v1.json` и `gp.v2.json` (`tradeplan_id` теперь `minLength: 1`, v1-канал не затронут). TS: `TradeplanV2_LegId` заменён общим `LegId`, добавлен `TradeplanId`.
- Тест `test_tradeplan_v2_stored_plans.py` валидирует все реально хранимые планы локального `AFB/state` по внутренней схеме (пропускается, если каталога нет; `AFB_STATE_DIR` переопределяет путь).
- **Новый канал `afbws/deal.channel.v2.json`** (capability `afbws.deal.channel.v2`, константа `DEAL_CHANNEL_V2`; v1 и его файлы `deal.channel/record/event/pnl.v1.json` не менялись — бэкенд временно держит обе версии, v2 их не использует): один schema id на сообщение (`afbws.deal.{get,list,publish,rebind,operation,amend,ack,error}.v2` — запрос/ответ одной схемой; пуши без `request_id`: `record`, `outcome`, `event`, `pnl`, `triggered`). `record.v2` — только состояние (`item` = `dealDetail`), исход команды вынесен в отдельный `outcome.v2` (`command` nullable, `result` accepted|rejected, при rejected обязателен `code`, `broker_error` — `brokerError` из `payloads/deal.rejected.json`; accepted только для `deal.amend`). `event.v2` типизирован: `oneOf` из 18 веток по `(category, event)` — `deal.{created,amended,accepted,rejected,status_changed,deleted,report,orders_synced,positions_synced}`, `order.{created,filled,partially_filled,cancelled,rejected}`, `position.{opened,changed,closed}`, `condition.triggered`, у каждой своя форма `data` (только то, что читает фронтенд или составляет смысл события; `created`/`amended` — лёгкие `{revision}` без снимка, `deleted` вместо `status_changed{deleted}`, `broker_instrument`/`validation`/`execution_legs`/`binding`/`snapshot`/`observed` не входят). `triggered.v2.events[]` типизированы по `event` (`status_changed`, `rejected`, `report`), `ack.v2` — `events[]`/`results[]`, `error.v2` без `details` (бэкенд их для deal не заполняет; `item` только при `conflict`). `dealSummary`/`dealDetail`/`dealResult` — строгие enum `status`/`execution_phase`; `dealResult` — `bf_id`/`status` при accepted, `message` при отказе (поле `code` убрано — никто не заполняет). TS: `DealChannelV2Message`, `DealV2{Get,List,Publish,Rebind,Operation,Amend,Ack,Error,Record,Outcome,Event,Pnl,Triggered,Summary,Detail,Result,Edit,...}`, события `DealV2Event<Category><Event>`, данные `DealV2<...>Data`; примеры `examples/deal_channel_v2/`.
- **`common.v1.json`: общие `$defs/dealStatus` и `$defs/executionPhase`** (enum из `deal_state.v2.json`, равенство проверяют тесты); `tradeplan.channel.v2.json` вместо локального `dealStatus` ссылается на общий (TS: `TradeplanV2DealStatus` заменён на `DealStatus`, добавлен `DealExecutionPhase`).

## v2.9.1 — 2026-10-21

- **`deal.rejected.broker_error`** (необязательный объект `{kind, native_code, native_message}`, `$defs/brokerError` в `payloads/deal.rejected.json`): структурированная ошибка брокера для USER-ошибок (`insufficient_funds`, `invalid_order`, `instrument_not_found`, `instrument_not_tradable`, `permission_denied`, `auth_failed`, `rejected`, `unknown`). Словарь `kind` — часть контракта (по нему фронтенд подбирает текст); `native_code`/`native_message` — как отдал брокер. DAEMON-ошибки (`unavailable`, `timeout`, `rate_limited`, `session_closed`, `trading_halted`, `auction_only`, `auth_expired`) отказом не становятся и сюда не попадают. `kind` намеренно `string` (перечень в description + examples), а не `enum`: словарь будет расти, а старый AFB не должен отбрасывать отказ из-за нового значения; потребитель обязан терпимо относиться к неизвестному `kind` (показать `native_message`). AFB payload `deal.rejected` по схеме не валидирует (только форму конверта), но тот же принцип сохранён для любых валидаторов.
- **`deal.rejected.command_type` больше не обязателен**: у отказов исполнения (брокер отклонил входной ордер) команды AFB нет.
- **`afbws/deal.record.v1.json`: необязательное `outcome`** `{command, result: accepted|rejected, code, message, broker_error}` (заменяет внесхемное `notify`; `broker_error` — `$ref` на `brokerError`). AFB не формирует пользовательских текстов, только пробрасывает; текст — на фронтенде.

## v2.9.0 — 2026-10-19

**Ломающие изменения (MAJOR по `VERSIONING.md` §2; разрешены владельцем, окна совместимости со старым BF нет — AFB и BF выкатываются парой). Версию, тег и пины ставит пользователь.**

- **Удалены `deal.v1` и `tradeplan.v1`.** Файлы `spec/schemas/deal.v1.json` и `tradeplan.v1.json` (и копии в `python/afb_bf_protocol/schemas/`), примеры `examples/deal.publish*` v1 и `examples/tradeplans/tradeplan.v1*.json`. `payloads/deal.publish.json`, `deal.amend.json`, `broker.resolve_instrument.json` принимают только `afb.deal.v2`; `afbws/deal.public.v1.json` — только v2-проекцию (def `v1` убран); `afbws/tradeplan.channel.v1.json` — `entity` = `tradeplan.v2` (def `entityV1` убран). `payload_validation`: `validate_deal` — только `afb.deal.v2`, `validate_tradeplan`/`resolve_tradeplan_schema` — только `afb.tradeplan.v2` (отсутствующее `schema` = v2). `amend_rules`: убраны v1-экстракторы (`_is_v2`, одно-объектные `entry`/`risk.*`). `condition.v1.json` остаётся. TS: убраны `DealV1`, `TradePlanV1`, `TradeplanEntityV1`, `DealPublicDealV1`.
- **Удалены команды `broker.get_catalog`/`broker.catalog`, `broker.get_instrument`/`broker.instrument`, `broker.get_account`/`broker.account`** (схемы payload, asyncapi, таксономия `COMMAND_TYPES`/`BF_EVENT_TYPES`, тесты). Остаются `broker.get_accounts`/`accounts`, `get_orders`/`orders`, `resolve_instrument`/`instrument_resolved`, `position_ledger`, `error`.
- **Флаги `features.multi_account` (`daemon.capabilities`, `session.hello_ack`) и `features.catalog` (`daemon.capabilities`) удалены**: мульти-счёт — константа (единственный путь счетов), каталога у BF нет.
- **`broker.accounts`: позиция без `instrument`, `broker_ref {broker, symbol}` обязателен** (`additionalProperties: false`). `afbws/account.channel.v1/v2.json` больше не ссылаются на эту позицию: в их `$defs.position` собственное определение с необязательным `instrument` (его восстанавливает AFB).

Removed (PATCH по `VERSIONING.md` §4: схемы `afbws/*` не входят в `asyncapi`, цикл депрекейта не нужен):

- **Удалены схемы `afbws/instrument.channel.v1.json`, `account.channel.v1.json`, `alarm.channel.v1.json`, `gp.channel.v1.json`** (и копии в `python/afb_bf_protocol/schemas/afbws/`), их тесты, типы TS (`InstrumentChannelV1Message`, `AccountChannelV1Message`, `AlarmChannelV1Message`, `GpChannelV1Message` и вложенные) и константы `INSTRUMENT_CHANNEL_V1`, `ACCOUNT_CHANNEL_V1`, `ALARM_CHANNEL_V1`, `GP_CHANNEL_V1` (из `capabilities.py`/`capabilities.ts`, `ALL_CAPABILITY_IDS`, `afb_bf_protocol.__init__`). Остаются v2-каналы; из их описаний убраны упоминания v1. Фронтенды и бэкенды, согласовавшие только v1-каналы, перестают работать.
- **Тип `InstrumentV1` убран из генерации моделей** (`ts/tools/generate-models.mjs`: корень `instrument.v1.json` в `SKIPPED_ROOTS`; из `models.ts`/`models_generated.py` исчез пустой `{[k: string]: unknown}`). Схема `instrument.v1.json` и её `$defs` остаются.

Добавлено (additive):

- **`common.v1.json#/$defs/instrument.broker_symbol`** (string, `minLength` 1): непрозрачный локатор брокера (`TICKER@MIC`); AFB берёт из `listing_link`, BF резолвит инструмент только по нему (или `binding.symbol`). В идентичность инструмента для `amend_rules` **не входит** (решает `instrument_key`, иначе `exchange/board/ticker/market`); тесты добавлены.
- **`price_type`** (`UNKNOWN|POSITIVE|NON_NEGATIVE|ANY`) в `broker_instrument` у `broker.instrument_resolved` и `deal.accepted`.
- `broker.resolve_instrument.account_id`: описание уточнено (BF отвечает значениями этого счёта; без него — торгового счёта).
- Коды отказа `instrument_mismatch`, `instrument_unresolvable`, `instrument_delisted`, `unsupported` описаны в `deal.rejected.code`, `broker.error.code` и `docs/PROTOCOL.md` §4.1.
- Пример `examples/deal.publish.json` теперь v2 с `instrument_key`/`broker_symbol`; `examples/broker.accounts.json` — позиция с `broker_ref` без `instrument`.

## v2.8.2 — 2026-10-16

- **`config.v1.json`: блок `form` и `interface.settings_storage`** (настройки сервисов в шапке панелей). Корневой блок `form` (`alarms.confirm_delete`, `primitives.confirm_delete`, `plans.{auto_execute,editor_left,hide_on_share,risk_top}`, все boolean, `additionalProperties: false`, deep-merge при записи) и `interface.settings_storage` (`server|local`, где хранить `form.*`: в пользовательском файле или в localStorage браузера). Убраны `interface.confirm_delete`, `trade.auto_execute`, `trade.plan_editor_placement` (значения не мигрируются; `interface`/`trade` остаются `additionalProperties: true`, старый ключ от старого клиента не даёт `validation_error`).

## v2.8.1 — 2026-10-16

- **Новый канал `account` v2** (`afbws/account.channel.v2.json`, capability `afbws.account.channel.v2`; AFB-сторонняя схема вне `asyncapi.yaml`, канал AFB↔BF не затрагивается — PATCH). Один schema id на сообщение (`afbws.account.<op>.v2`), тот же id — запрос, ответ и пуш (пуш без `request_id`). Операции: `list` (запрос `bf_id?`/`account_id?`/`force?`, ответ `items[]`, пуш — полный список счетов одного `bf_id` с `default_account_id`), `orders` (запрос `bf_id` + `account_id?`, пуш для счёта по умолчанию), `events` (без пуша), `error`. Операции `get` нет: её заменяет `list` с `bf_id` и `account_id`. Формы снимка/ордера/события — как в v1, определены в самом файле; мультивалютный счёт выражается `cash[]`, виртуальный заполняет `as_of`. `account.channel.v1.json` не менялся. Типы: `AccountChannelV2Message`, `AccountV2List`, `AccountV2Orders`, `AccountV2Events`, `AccountV2Error`, `AccountV2Snapshot`, `AccountV2Order`, `AccountV2EventRecord`.
- **`iss/markets/currency.json`: колонка `MINSTEP` в `x-iss-columns`** (необязательная; PATCH). Каталог AFB брал шаг цены только у рынков, где колонка запрошена; для валют CETS (`USD000UTSTOM` и др.) `price_step` оставался пустым и компиляция плана на паре отказывала. Колонка уже есть в `iss.columns.v1.json` (`MINSTEP` -> `step`).

## v2.8.0 — 2026-10-05

**`afbws.config.token.v1`: вид токена `finam`.** `kind` получает значение `finam` (read-only токен Finam Trade API для источника каталога AFB). Сервер проверяет кандидата до записи на диск: токен должен проходить аутентификацию и быть read-only (`TokenDetails.readonly`), торговый токен отклоняется `validation_error` и не сохраняется. Схема сообщения не менялась, только enum `kind`. PATCH (afbws).

- **Новый канал `instrument` v2** (`afbws/instrument.channel.v2.json`, capability `afbws.instrument.channel.v2`; AFB-сторонняя схема вне `asyncapi.yaml`): один schema id на сообщение (`afbws.instrument.<op>.v2`, тот же id — запрос, ответ и пуш; пуш без `request_id`), тикеров как адреса нет — инструмент только по `instrument_key`. Операции: `catalog` (рабочий снимок: коллекции, наборы с `visibility`, активы, листинги, деривативы), `sets` (единая команда создания/изменения/порядка/удаления наборов для всех авторизованных; `visibility` `personal` или глобальная `guest|user|manager` — глобальные только менеджеру, CAS по `user_revision`/`catalog_revision`), `favorites`, `paint`, `expiration` (запрос/ответ/пуш), `replace`, `detail` (параметры инструмента по `instrument_key` сразу по всем счетам пользователя, `scope: account|connector`), `error`. Остальные операции v1 (`get`, `pool`, `inventory`, `sources`, `refresh`, `resolve`, `commit`, `user`) не переносятся. Схема `instrument.channel.v1.json` помечена `deprecated`. `payloads/broker.resolve_instrument.json` получил необязательный `account_id`.
- **`instrument_key` в планах и сделках v2** (additive; v1 не меняется): `tradeplan.v2.json` — `instrument_key` (достаточно `ticker` или `instrument_key`); `common.v1.json#/$defs/instrument` (блок `target.instrument` сделки) — необязательный `instrument_key`; `afbws/deal.channel.v1.json` — `instrument_key` в `dealSummary`/`dealDetail`; `afbws/tradeplan.channel.v1.json` — фильтр `list.request.instrument_keys[]`. `amend_rules`: если ключ есть с обеих сторон, инструмент «изменился» только при разных ключах, иначе сравнивается прежний кортеж `exchange/board/ticker/market` (сделка без ключа и её свежескомпилированный двойник не дают ложного «instrument changed»). Нового канала и capability нет: v2-сущности ходят по `tradeplan.channel.v1`.
- **Новый канал `catalog`** (`afbws/catalog.channel.v1.json`, capability `afbws.catalog.channel.v1`; AFB-сторонняя схема вне `asyncapi.yaml`, канал AFB↔BF не затрагивается — PATCH). Только менеджер, для модалки «Управление активами». Операции: `snapshot` (редактируемое состояние: коллекции, группы, активы, только используемые листинги/деривативы, состояние источников), `symbols` (список источника `moex`|`finam` только из каталога источника: окно `limit` ≤ 100 строк с `offset`, фильтр `mic`; без курсора), `support` (словарь MIC → категории по источникам), `commit` (CAS по `base_revision`; новые члены — `{kind, source, ref}` без данных листинга), `refresh` (постановка в очередь суточного цикла; итог — пуш без `request_id`). Ошибки — `afbws.catalog.error.v1`.
- **Новый канал `config`** (`afbws/config.channel.v1.json`, capability `afbws.config.channel.v1`; AFB-сторонняя схема вне `asyncapi.yaml`, канал AFB↔BF не затрагивается — PATCH). Заменяет legacy-каналы `settings`, `help`, `setup` без периода совместимости. Одна схема на сообщение, push — сообщение без `request_id`: `afbws.config.{settings,defaults,help,roles,token,error}.v1`. `settings`/`defaults`: запрос без тела = чтение, с телом = запись, ответ и push всегда несут полное состояние; отказ мутации — `afbws.config.error.v1` с `item` (авторитетное состояние) вместо флага `rejected`. `roles` и `token` (`kind: moex|getcourse`, токен только в запросе, в ответе `ok: true`) — только manager.
- **`config.v1.json`** — канон payload настроек: `profile` (бывший `me`), `interface` (с `layout` вместо отдельного `service`), `dataset`, `dashboard`, `trade` (+ `notify.link`, `plan_editor_placement`) и `$defs/defaults`. Из payload убраны `limits` (идут в `auth_ok`), `favorites`, `indicators`; `name` отдаётся как read-only `profile.name`; булевы — только boolean. Типы: `ConfigSettingsV1`, `ConfigProfile`, `ConfigInterface`, `ConfigLayout`, `ConfigDataset`, `ConfigDashboard`, `ConfigTrade`, `ConfigDefaults`, `ConfigChannelV1Message`, `ConfigSettings`, `ConfigDefaultsMessage`, `ConfigHelp`, `ConfigRoles`, `ConfigToken`, `ConfigError`.
- Каталог `spec/schemas/draft/` (запаркованные схемы настроек) удалён вместе с исключениями `draft` в генераторах и тестах; нужное перенесено в `config.v1.json`.
- `afbws.config.roles.v1`: `groups_yaml` — массив объектов (список `groups` из groups.yaml), а не объект. `profile.name` — read-only отображаемое имя в payload настроек (запись клиентом игнорируется).
- `config.v1.json`: из `trade` убрано мёртвое поле `real_trade` (фронтенд его не читал и всегда слал `false`; цель публикации определяют `default_connector`/`tradeplan.publish.bf_id`). `trade` по-прежнему `additionalProperties: true`, лишний ключ от старого клиента не даёт `validation_error`.

## v2.7.5 — 2026-10-02

- **alarm.channel.v2: серверные push `set`/`delete`.** `afbws.alarm.set.v2` и `afbws.alarm.delete.v2` теперь, как `gp`, служат и серверным push-ом: `request_id` стал необязательным; без него `set` несёт `items[]` (минимум один, upsert по id, `rejected` запрещён), `delete` — только `ids[]` (минимум один; `instrument_keys`/`rejected` запрещены). Нужны для чистки алармов экспирированных контрактов и их переноса при замене контракта. TS/Python-типы перегенерированы.
- **Предэкспирационный блок (AFB-сторонние схемы, вне `asyncapi.yaml`, канал AFB↔BF не затрагивается — PATCH).**
  - Канал `instrument` (`afbws/instrument.channel.v1.json`): новые сообщения `afbws.instrument.expiration.list.{request,response}.v1` (очередь уведомлений об экспирации пользователя — `expirationNotice`: контракт, `days_left`, `usage` {alarms, primitives, sets, favorites}, `candidates[]` — ближайшие по экспирации активные контракты того же деривата, первый — предложение по умолчанию), серверный push `afbws.instrument.expiration.push.v1` (без `request_id`, полный снимок списка, заменяет клиентский) и `afbws.instrument.replace.{request,response}.v1` (перенос алармов, свободных примитивов, членства в личных наборах и избранного с экспирирующегося контракта на другой контракт того же деривата; цены/уровни не пересчитываются; частичный результат в `rejected[]`; в ответе — обновлённый список). Планы и сделки в замене не участвуют. TS/Python-типы сгенерированы.
  - Новая схема `notification.expiration.v1` (`afb.notification.expiration.v1`, MQTT `<topic_base>/system/<user_id>`, как `notification.system.v1`): уведомление о приближающейся экспирации контракта, которым пользуется пользователь (`stage` warn|d1|d0, `usage`, `next_contract?`); не шлётся при пороге 0. `validate_notification` принимает её; примеры `examples/notifications/expiration.*.json`.

## v2.7.4 — 2026-10-01

- **gp/alarm channel v2 — без дублей, батчи, без `enabled`** (переработка схем, выпущенных в v2.7.3; AFB-сторонние каналы вне `asyncapi.yaml`, канал AFB↔BF не затрагивается — PATCH). Старые id сообщений из v2.7.3 удаляются без периода совместимости (потребители — AFB backend/frontend, обновляются вместе):
  - `afbws/gp.channel.v2.json` и `afbws/alarm.channel.v2.json`: вместо пар `*.request.v2`/`*.response.v2` (+ `sync`/`indicator.sync` push) — **одна схема на сообщение** по соглашению `afbws.market`: `afbws.gp.{list,set,delete,style,error}.v2`, `afbws.gp.indicator.{list,set,delete}.v2`, `afbws.alarm.{list,set,delete,ack,triggered,error}.v2`; запрос, ответ и серверный push — одна схема (push = сообщение без `request_id`). `get` убран (`list` с `ids[]`). `item`/`id` → массивы `items[]`/`ids[]`, добавлен `instrument_keys[]` (например, `gp.delete{instrument_keys}` удаляет все свободные примитивы инструмента одним сообщением); частичные отказы — `rejected[]`.
  - `gp.v2.json`: из `$defs/indicator` и `$defs/indicatorSettings` убран `enabled` (показ индикатора — настройка вида в localStorage клиента), `indicatorSettings` стал строгим (`additionalProperties: false`); новые `$defs/primitiveKindStyle`, `$defs/primitiveStyles` и сообщение `afbws.gp.style.v2` (стили отображения примитивов, замена `settings.interface.primitive_styles`).
  - `gp.v2.json`: параметры примитива `start`/`stop`/`text` перенесены с корня в обязательный словарь `settings`; корень — `schema`, `id`, `instrument_key`, `kind`, `tradeplan_id`. `settings` строго по `kind` (`$defs/primitiveSettingsLine` `{start}` для `line*`, `primitiveSettingsNote` `{start, text?}` для `note`, `primitiveSettingsTwoPoint` `{start, stop}` для `zone`/`ruler`/`trendline`/`fibonacci`; `additionalProperties: false`), ветка выбирается `allOf`+`if/then` по `kind`. `gp.v1.json` и `gp.channel.v1` не менялись. Новые типы: `GpV2PrimitiveSettingsLine`, `GpV2PrimitiveSettingsNote`, `GpV2PrimitiveSettingsTwoPoint`, `GpV2Point`.
  - TS/Python-типы переименованы: `GpV2{List,Set,Delete,Rejection,IndicatorList,IndicatorSet,IndicatorDelete,IndicatorRejection,Style,Error,ErrorDetails,PrimitiveKindStyle,PrimitiveStyles}`, `AlarmV2{List,Set,Delete,Rejection,Ack,Triggered,Error,TriggerEvent,AckEvent,AckResultItem}`; старые `GpV2*Request/*Response/*SyncPush`, `AlarmV2*Request/*Response/*Push` удалены.

## v2.7.3 — 2026-10-01

- **alarm/gp v2** (AFB-сторонние схемы и каналы AFB backend↔frontend, вне `asyncapi.yaml`, канал AFB↔BF не затрагивается — PATCH):
  - `spec/schemas/alarm.v2.json`, `gp.v2.json` — полные копии v1, но `ticker` → обязательный `instrument_key` (`afbws/common.v1.json#/$defs/instrumentKey`). `gp.v2`: новые `kind` `trendline` и `fibonacci` (оба `start`+`stop` в `settings`, без `text`; вид не специфицирован), `$defs/indicator`, `$defs/indicatorSettings`.
  - Новые каналы `afbws/alarm.channel.v2.json` (capability `afbws.alarm.channel.v2`) и `afbws/gp.channel.v2.json` (`afbws.gp.channel.v2`): сообщения `afbws.{alarm,gp}.*.v2`; в gp — команды индикаторов `indicator.list|set|delete` и push `indicator.sync`. v1-схемы и каналы не менялись.
  - `notification.alarm.v1.json`: опциональное `instrument_key`.
  - Python: `validate_alarm` принимает v1/v2, новый `validate_gp`; константы `ALARM_CHANNEL_V2`, `GP_CHANNEL_V2`. TS-модели: `AlarmV2*`, `GpV2*` (`GpV2Indicator`, `GpV2IndicatorSyncPush` и др.).

## v2.7.2 — 2026-09-29

- **Канал `instrument`** (`spec/schemas/afbws/instrument.channel.v1.json`): наборы (Sets) могут состоять из **инструментов**, а не только из активов. Не входит в `spec/asyncapi.yaml`, канал AFB↔BF не затрагивается. Все правки обратно совместимы для фронтенда, не знающего про типы наборов:
  - Новый `$defs/setType` (`asset` | `instrument`) — тип набора задаётся при создании и не меняется, пока в наборе есть члены; члены инструментального набора — отдельные листинги (`instrument_key`), не деривативы.
  - `assetSetUpsert` переименован в **`setUpsert`** (форма на проводе та же) + опциональное `set_type` (на создании по умолчанию `asset`; на обновлении, если передано, должно совпадать с хранимым).
  - Новый **`setView`** (`set_type` обязателен; `asset_ids` — только у типа `asset`, `instrument_keys` — только у типа `instrument`); прежний `assetSetView` помечен `deprecated`.
  - «Унисекс»-секции в `commitRequest` и `userRequest`: `modify_sets`, `remove_sets`, `set_members`, `set_order`; старые `asset_sets`, `remove_asset_sets`, `asset_set_members`, `asset_set_order` — `deprecated` (совместное присутствие пары старое/новое в одном запросе — `validation_error`; старые поля создают/правят только наборы типа `asset`). Удаляются отдельной доработкой после обновления фронтендов.
  - Ответы `catalogResponse`, `commitResponse`, `userState`: новое `sets[]` (`setView`, оба типа); `asset_sets[]` — deprecated, содержит только наборы типа `asset`.
  - `membersEdit`: значения — `asset_id` или `instrument_key` по типу набора; `add` без `order` дописывает элемент в конец набора.
  - `draft/limits.v1.json`: описаны `max_sets` (новый лимит личных наборов обоих типов), `max_asset_sets` (deprecated, всегда равен `max_sets`), `max_favorite_colors`.
  - `errorDetails`: `limit.key` теперь называет `max_sets`; `instrument_keys` описывает и члены инструментальных наборов.
  - Сгенерировано: `models.ts`/`models_generated.py` (`InstrumentSetView`, `InstrumentSetUpsert`, `InstrumentSetType`; `InstrumentAssetSetUpsert` удалён — потребителям переименовать импорт), синхронизирована копия схем в `python/afb_bf_protocol/schemas`.

## v2.7.1 — 2026-09-28

- **`draft/me.v1.json`**: новое опциональное `notify_system` (boolean) — Switch «Системные уведомления» в настройках пользователя (только роль manager, план стабильности AFB, Этап 5). Doc-only (`additionalProperties: true`), не пересекает канал AFB↔BF.
- **Новая схема `notification.system.v1`** (`spec/schemas/notification.system.v1.json`, план стабильности AFB, Этап 5): MQTT-уведомления о состоянии бэкенда (`kind: source_state|stale_data|resource|startup`, `source`/`state`/`prev_state?`/`since`/`severity: info|warning|critical`/`detail?`) для менеджеров, включивших `me.notify_system`, публикуются AFB в `<topic_base>/system/<user_id>` и доставляются informer'ом (Telegram/e-mail) — тот же паттерн `user`-блока и дедупа по `notification_id`, что у `notification.link.v1`. Примеры — `examples/notifications/system.source_down.json`, `system.startup_unclean.json`. Не входит в `spec/asyncapi.yaml`, канал AFB↔BF не затрагивается.
- **Канал `market`** (`spec/schemas/afbws/market.channel.v1.json`, `afbws/common.v1.json`, план стабильности AFB, Этап 2 — защита от лавины запросов клиента): два новых кода в общем `$defs.errorCode` — `superseded` (живой `get target=series` отменён более новым живым `get` на том же соединении — latest-wins, клиент молча отбрасывает ожидание) и `busy` (превышен лимит одновременных тяжёлых `get` на соединение, или сервер под нехваткой памяти). Новое опциональное `error.retry_after_sec` (только для `busy`) — сколько секунд клиенту подождать перед одним повторным запросом. Не входит в `spec/asyncapi.yaml`, канал AFB↔BF не затрагивается.
- **Канал `market`** (`spec/schemas/afbws/market.channel.v1.json`, план стабильности AFB, Этап 3): новое опциональное `series.data_status` (`$defs/dataStatus`: `state: "stale"|"partial"`, `source`, `reason`, `since`) — флаг деградированного ответа/пуша, когда источник (`moex`) недоступен (circuit breaker) или AFB детектировал отставание данных от живого рынка, но сам ответ строится из `market_cache`, а не из ошибки. Новый push `afbws.market.source_status.v1` (`$defs/sourceStatus`: снапшот `sources[]` — `source`/`state: "ok"|"degraded"|"down"`/`since`/`reason?`) — health-состояние внешних источников AFB (`moex`/`getcourse`), заменяет удаляемый legacy `stream/loop_status`. Оба поля опциональны/не пересекают канал AFB↔BF (не входит в `spec/asyncapi.yaml`).

## v2.7.0 — 2026-09-25

- **Новый afb2bf-тип `calendar.update`** (`spec/schemas/payloads/calendar.update.json`, пример `examples/calendar.update.json`): replace-all снимок торгового календаря MOEX (`as_of`/`stale_after_sec`/`horizon_until` + `sections[]` по `stock`/`futures`/`currency` — `days[]` статус торгового дня (`N`/`W`/`H`, `trade_session_date`) и `windows[]` фазы сессии (`board?`/`secid?`, `start`/`end` с оффсетом, `phase`, `estimated`), разрешение окна по инструменту — board → section (уровень `secid` в схеме остался для обратной совместимости, AFB его не заполняет). `phase` — две категории: непрерывная торговля (`morning`/`main`/`evening`/`weekend`/`closing_price`) и аукцион (`opening_auction`/`closing_auction`, заявки принимаются, сделок нет) — описание поля `phase` разъясняет, кто на какую категорию гейтится (BF: вход в сделку — обе категории, watchdog/опрос брокера вне рынка — только торговля). Отправляется только BF, объявившему новый флаг `features.market_calendar` (`payloads/daemon.capabilities.json`); при устаревании снимка (старше `stale_after_sec`) BF обязан fail-safe откатиться на свой локальный конфиг. Этап 0 плана «Торговый календарь MOEX» — фундамент для последующего гейта торговли и будущих баров на графике (Этапы 1–5, отдельно).
- **Канал `market`** (`spec/schemas/afbws/market.channel.v1.json`): будущие (whitespace) метки баров графика теперь считает AFB на бэкенде и отдаёт прямо в `$defs/series` — новое опциональное `future_times[]` (UTC unix секунды открытия ещё не сформированных баров текущего `period` после последней свечи, по торговому календарю MOEX, строго возрастающие) на `mode:"replace"`-ответе живого `get` (target=series) и на `mode:"merge"`-пуше, когда список изменился; отсутствие поля — не менять/нет данных. Отдельного `get`-таргета `calendar` для этого больше нет — фронту он не нужен, календарь на клиент не уходит вовсе. Не входит в `spec/asyncapi.yaml`, канал AFB↔BF не затрагивается. Сгенерировано: `models.ts`/`models_generated.py` (`MarketSeries.future_times`).

## v2.6.1 — 2026-09-23

- **Новый канал `market`** (`spec/schemas/afbws/market.channel.v1.json`, capability `afbws.market.channel.v1`): единый schema-first канал рыночных данных взамен legacy `candles`, `stream/favorites`, `stream/positions`, `securities/marketdata|futures|positions`. Два шаблона данных — `afbws.market.series.v1` (свечи + датасеты positions/trades/hhi/orders, ключ строки `time`) и `afbws.market.snapshot.v1` (срез quote/oi/oi_daily, ключ строки `instrument_key`) — колоночные (`$defs/table`: `columns`+`rows`), без суффиксов `.request`/`.response`/`.push`: один и тот же schema id служит и ответом на `get` (есть `request_id`), и пушем по подписке (`request_id` отсутствует). Допустимые колонки и обязательная первая колонка заданы per-kind через `if`/`then`+`prefixItems`; в `series` строки датасетов существуют только на метках `candles` того же сообщения (позиции — по корзине `[t, следующая свеча)`, остальные — точным совпадением), вне торгов строк нет. Ошибки — `afbws.market.error.v1`.
  Два независимых механизма подписки, сознательно не унифицированы:
  - **series** (свечи + датасет) подписки как отдельного сообщения нет: соединение хранит не больше одной, и это последний `afbws.market.get.v1` (`target: series`) с «живым» `end_date` (отсутствует или не раньше сегодня в `tz` инструмента) — такой `get` заменяет предыдущую подписку и получает `series`-пуши (`mode:"merge"`, строки только на метках последних свечей — закрытый бар + новый при смене периода). `get` с `end_date` в прошлом (подгрузка истории) подписку не трогает;
  - **`afbws.market.subscribe.v1`/`afbws.market.subscription.v1`** — явные, replace-all, только для снапшот-скоупов: `quotes?: {instrument_keys}` (Избранное, maxItems 2000) и `futures?: boolean` (скринер — все фьючерсы, без списка ключей); пустое тело — отписка от обоих. `subscription` эхо принятого + `futures` (обязательное, отражает принятое состояние) + `rejected`.
  `afbws.market.snapshot.v1` несёт обязательное `scope: "quotes" | "futures" | "get"` — какой клиентский кэш заменять/обновлять: `quotes` — `full` после subscribe, затем `update` по изменившимся строкам; `futures` — всегда `full` (quote+oi+oi_daily по всем фьючерсам), после subscribe и на каждое обновление futoi (~5 мин); `get` — ответ на разовый запрос (`request_id` есть).
  Инструменты адресуются полным `instrument_key` каталога. Время получения (`received_at`) и часовой пояс рынка (`tz`) — в корне каждого сообщения с данными; `NaN` на проводе не отправляется (`null`). Не входит в `spec/asyncapi.yaml`, канал AFB↔BF не затрагивается.
- **`afbws/common.v1.json`**: новый `$defs.instrumentKey` (строка, `minLength: 1`, грамматика `<MIC>[:<board|market>]:<ticker>`, регистрозависимая); три инлайновых копии в `afbws/instrument.channel.v1.json` (`catalogAssetMember`, `inventoryListingEntry`, `assetMemberInput`) заменены на `$ref` без изменения формы на проводе.
- **`draft/interface.v1.json`**: новое опциональное `futures_days_to_expiration` (integer ≥ 0, по умолчанию 2 на фронте — как `securities.days_to_expiration` в `config/afb.yaml`) — фронт выбирает по нему основной фьючерсный контракт деривативa.
- **`market.channel.v1.json`**: `series.tables[]`/`snapshot.tables[]` теперь ссылаются на именованные `$defs.seriesTableEntry`/`$defs.snapshotTableEntry` (были анонимный inline `allOf`) — семантика валидации не изменилась, но кодогенерация теперь даёт им осмысленные имена (`MarketSeriesTable`/`MarketSnapshotTable`) вместо синтетических `Table`/`Table1`.
- **`tools/generate.py`**: новый постпроцессинг `_reorder_eager_top_level_deps()` для `models_generated.py` — датамодель-кодогенератор (`--keep-model-order`) не гарантирует, что зависимость именованного `$def`-а всегда оказывается раньше места использования; для функциональных `TypedDict("Name", {...})` (используются, когда имя поля — зарезервированное слово Python, например `from` у `MarketSeries`) это раньше приводило к `NameError` при импорте `afb_bf_protocol.models_generated` (ломало импорт всего пакета в AFB). Постпроцессинг топологически переупорядочивает верхнеуровневые операторы модуля по фактическим eager-зависимостям (базовые классы, значения присваиваний) — детерминированно и без ручной правки сгенерированного файла.
- Сгенерировано: `models.ts` (`MarketChannelV1Message` + пер-def типы, включая переименованные `MarketSeriesTable`/`MarketSnapshotTable`), `models_generated.py`, `capabilities.py`/`capabilities.ts` (`MARKET_CHANNEL_V1`).

- **`afbws/instrument.channel.v1.json`** `$defs.favoriteColor`: enum переупорядочен `yellow, red, blue, green, gray, orange, cyan, purple, pink, teal` (было `yellow, orange, cyan, purple, pink, teal, blue, green, red, gray`). Набор значений не изменился — на проводе это не breaking (enum-валидация не зависит от порядка); порядок здесь документирует, как `max_favorite_colors: N` отрезает первые N (это предпочтение UI AFB). Описание уточнено. Схема не входит в `spec/asyncapi.yaml`, канал AFB↔BF не затрагивается. Сгенерировано: `models.ts`, `models_generated.py` (`AfbwsInstrumentChannelV1FavoriteColor`).

## v2.6.0 — 2026-09-02

- `run/version.sh` сам коммитит bump (`release vX.Y.Z see CHANGELOG`) и пушит `origin HEAD`. `--no-commit` — только файлы.

— самоисцеление позиции сделки и факт исполнения в публичной проекции. Все поля новые/опциональные, провод не ломается.

- **`payloads/order.created.json`**: `order_id` теперь документирован как BF-собственный `client_order_id` (cid), а не брокерский биржевой id — старые сборки BF путали их местами, и `order.created` никогда не мэтчился с филами того же ордера. Новое опциональное поле `broker_order_id` — биржевой id отдельно, когда известен.
- **`deal_snapshot`**: описание обновлено — теперь отправляется не только по запросу `deal.operation op="reconcile"`, но и проактивно (после каждого `position.*`, в периодическом broker-reconcile проходе, после `deal.resync` при реконнекте), с дебаунсом по фингерпринту последнего отправленного снапшота. Формат сообщения не менялся.
- **`deal_positions_synced`**: помечено `deprecated` — в BF никогда не было реализовано (`grep positions_synced belphegor/` → 0 совпадений), `deal.snapshot` покрывает ту же задачу и несёт больше (`quantity`, `observed`). Оставлено в спеке только ради обратной wire-совместимости уже существующих потребителей.
- **`afbws/deal.channel.v1.json`**: новый блок `$defs/dealOpenPosition` (`qty`, `avg_price`, `as_of`), опциональное поле `position` в `dealSummary`/`dealDetail` — факт исполнения сделки (тот же источник, что у `deal.pnl.push.v1`), которого раньше не было вообще ни в одной публичной проекции сделки.

## v2.5.18 — 2026-08-31

- `settings.trade` (`spec/schemas/draft/trade.v1.json`): опциональное `default_risk_pct` — риск (%) для нового торгового плана (дефолт фронта 0.5). Не входит в AsyncAPI, провод AFB↔BF не затрагивается.
- `run/release.sh`: убраны `--afb` / `--bf` / `pin` — скрипт больше не правит пины AFB/BF. AFB остаётся на `@develop`; источник протокола при сборке AFB задаёт `build` (диск) / `push` (GitHub main).

Чистка канала `instrument` под дериватив как единицу модели (Этап 6 плана `linear-singing-snowglobe`; парная схемная часть Этапа 5 в AFB). Формально breaking для канала AFB-бэкенд↔AFB-фронтенд — снятые поля и переименованные значения enum; оба файла НЕ входят в `spec/asyncapi.yaml`, провод AFB↔BF не затрагивается. Выкат — единым релизом с AFB.

- **`instrument.v1.json`**: описание `derivative` переписано — код стабилен между снапшотами (`kind` деривативa врождённый, перехода «один контракт ↔ серия» не бывает), поэтому кэшировать можно; убран текст про несуществующий переход `1->2`.
- **`afbws/instrument.channel.v1.json`**:
  - **удалены** `$defs.catalogSeries`, `$defs.catalogSeriesMap`; `catalogResponse.series`, `commitResponse.series`; `catalogAsset.reference_series_code`, `assetUpsert.reference_series_code`; `catalogDerivative.series_code`; `catalogAssetMember.series_code`, `assetMemberInput.series_code`, `assetMemberInput.code`.
  - `catalogDerivative.kind`: enum `["futures","series","options"]` → `["perpetual","series","options"]` (`futures` было плохим словом — серия ведь тоже фьючерсы).
  - `catalogAssetMember` / `assetMemberInput`: `kind` → `["listing","derivative"]`; идентичность — `instrument_key` (для `listing`) XOR `derivative` (для `derivative`), закреплено `allOf`/`if`/`then` с `required` и взаимным запретом; `catalogAssetMember` вернулся к `additionalProperties: false`.
  - `catalogAssetMember.code` теряет `deprecated` и переописан: короткий токен бейджа, никогда не идентичность и не join-ключ; сервер формирует, клиент только рисует. В `assetMemberInput` его нет — на запись клиент шлёт только ключ.
  - описания: `series{}` больше не читается (только пишется через `commitRequest.series[]`/`seriesUpsert`); join члена состава к деривативу стал одношаговым (`member.derivative -> catalogDerivative.derivative`).
  - `poolSeriesEntry`: добавлено опциональное `derivative` — `MIC:CODE` код, которым строка коммитится (`MISX:<code>` для серии, `MISX:<ticker>` для вечного, у которого ASSETCODE `code` ≠ тикер: `IMOEX`/`IMOEXF`). Клиент шлёт его как есть, не синтезируя `MISX:<code>` — иначе для вечного не сходится join к составу актива.
- **Сгенерировано** (`afb-bf-protocol-generate`): зеркало схем, `models.ts`/`models_generated.py`, `taxonomy.py`/`docs/MESSAGES.md`, `capabilities.*`.

## v2.5.17 — 2026-08-29

Аддитивное расширение канала `instrument` под переезд `series{}` → `derivatives[]` и подготовку фронтенда к работе с полными `instrument_key` вместо «обрезанных» до тикера. Всё опционально, ничего не снято — существующие продюсеры и потребители остаются валидными. Оба файла не входят в `spec/asyncapi.yaml` (канал AFB-бэкенд↔AFB-фронтенд), провод AFB↔BF не затрагивается.

- **`instrument.v1.json`**:
  - новое опциональное `instrument_key` — полный композитный ключ `<MIC>[:<board|market>]:<ticker>` (та же грамматика и пространство имён, что у `inventoryListingEntry.instrument_key` и `favoriteRef.key` для kind `instrument`);
  - новое опциональное `derivative` — обратная ссылка контракта на `catalogDerivative.derivative` (код `MIC:CODE`); в `allOf`/`if` разрешено только при `market` ∈ {`futures`, `options`};
  - `asset`/`group`/`futoi_code` остаются `deprecated`.
- **`afbws/instrument.channel.v1.json`**:
  - `catalogDerivative` переопределён: `required` = `derivative`/`kind`/`underlying` (было `derivative_id`/`kind`/`underlying`); `derivative` — код `MIC:CODE`; `underlying` → `["string", "null"]` (у большинства серий нет спота в каталоге); добавлены `series_code` (join-ключ для `catalogAssetMember.series_code`, nullable) и nullable `name`. `contracts`/`cardinality_state` не заводятся — связь серия↔контракты несёт `items[].derivative`, различие фьючерс/серия/опцион несёт `kind`;
  - `catalogAssetMember`: добавлены типизированные `instrument_key` (для `kind=listing`) и `series_code` (для `kind=series`), поле `code` помечено `deprecated` (переходный период);
  - `assetMemberInput`: то же — добавлены `instrument_key`/`series_code`, `code` → `deprecated`, `required` ослаблено до `["kind"]`;
  - описания: слово `series` теперь в трёх независимых пространствах (`poolEntry.kind`, `catalogAssetMember.kind`, `catalogDerivative.kind`); зафиксирована асимметрия «читаю `derivatives[]`, пишу `series[]`» (`commitRequest.derivatives` не будет).
- **Сгенерировано** (`afb-bf-protocol-generate`): зеркало схем, `models.ts`/`models_generated.py`, `taxonomy.py`/`docs/MESSAGES.md`, `capabilities.*`.

## v2.5.16 — 2026-08-27

PATCH. Подготовка канала `afb-bf-protocol` к переезду с `series{}` на `derivatives[]` (следующий план); плюс расслабление `catalogAssetMember`. Ни `instrument.v1.json`, ни `afbws/instrument.channel.v1.json` не входят в `spec/asyncapi.yaml` (канал AFB-бэкенд↔AFB-фронтенд), ни один пункт не пересекает провод AFB↔BF.

- **`instrument.v1.json`**: `asset`, `group`, `futoi_code` помечены `deprecated: true` (уже были опциональны).
- **`afbws/instrument.channel.v1.json`**:
  - `catalogResponse` и `commitResponse` (симметрично): `series` убран из `required`, помечен `deprecated: true`; добавлено новое опциональное поле `derivatives[]` (новый `$defs.catalogDerivative`: обязательные `derivative_id`, `kind` (`futures`/`series`/`options`), `underlying` — полный instrument_key; опциональное `name`) — замена keyed-by-code `series{}` на плоский список.
  - `catalogAsset.reference_series_code` помечен `deprecated: true` (уже был опционален).
  - `catalogAssetMember`: `required` сужен до `["kind"]` (было `kind`/`code`/`label`/`market`), `additionalProperties: true` (было `false`), инвариант `kind=series -> market=futures` (`allOf`/`if`/`then`) снят.
- **Сгенерировано** (`afb-bf-protocol-generate`): зеркало схем, `models.ts`/`models_generated.py`, `taxonomy.py`/`docs/MESSAGES.md`.
- **Версии**: bump до `2.5.16` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.15 — 2026-08-27

PATCH. Донастройка ISS-канона (`v2.5.14`): исправление реального расхождения с живым ISS, и два расширения enum, ни одно из которых не пересекает провод AFB↔BF.

**Почему это PATCH.** `spec/schemas/iss/` не входит в `spec/asyncapi.yaml` (см. `v2.5.14`); `instrument.channel.v1.json` и `instrument.v1.json` — канал AFB-бэкенд↔AFB-фронтенд, туда же не входят (см. `v2.5.6`–`v2.5.13`).

- **`spec/schemas/iss/markets/index.json`**: `SECNAME` убран из `x-iss-columns` — колонки не существует в живом ответе `engines/stocks/markets/index/securities` (индексы называются через `NAME`), обнаружено `iss_schema_sync.py`.
- **`spec/schemas/iss/iss.columns.v1.json`**: `iss_type` трёх колонок приведён к тому, что реально отдаёт ISS сейчас — `LOTSIZE`/`LOTVOLUME`: `double` → `int32`; `option_on_spot`: `int32` → `int64`.
- **`afbws/instrument.channel.v1.json`**: `option` добавлен в `enum` полей `instrument_type` у `inventoryRequest` и `inventoryListingEntry`; новый `$defs.refreshMarketReport` (per-market статус/диагностика колонок) и опциональное поле `refreshReport.markets[]` — оба чисто аддитивны.
- **`instrument.v1.json`**: `options` добавлен в `enum` поля `market` — файл не участвует в `spec/asyncapi.yaml` и ни в одном payload-схеме AFB↔BF (проверено grep'ом).
- **Сгенерировано** (`afb-bf-protocol-generate`): зеркало схем, `models.ts`/`models_generated.py`, `taxonomy.py`/`docs/MESSAGES.md`.
- **Версии**: bump до `2.5.15` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.14 — 2026-08-27

PATCH (`spec/schemas/iss/` — только AFB backend, не провод AFB↔BF). Канон MOEX ISS: дескрипторы рынков/серий и словарь колонок для `iss_registry.py`.

**Почему это PATCH.** ISS-схемы не входят в `spec/asyncapi.yaml`, не пересекают канал AFB↔BF (тот же standing, что у `notification.*.vN.json`).

- **`spec/schemas/iss/`** — новый каталог: `iss.columns.v1.json` (словарь колонок ISS с `iss_type`/`target`), `meta/iss.market.v1.json` (meta-schema дескрипторов), `markets/*.json` (`stock`, `currency`, `index`, `futures`, `futures_series`, `options`, `options_series` — последние два architecture-only). Схемы зеркалируются в установленный пакет (`python/afb_bf_protocol/schemas/iss/`).
- **Генераторы моделей** (`generate.py`, `generate-models.mjs`): каталоги `meta/` (и `draft/`) исключены из хеша и из TypeScript/Python TypedDict-генерации — meta-schema валидирует другие схемы, а не data instance.
- **`python/tests/test_iss_schemas.py`**: консистентность канона (meta-validation, `$id`, колонки в словаре).
- **Сгенерировано** (`afb-bf-protocol-generate`): зеркало схем; `models.ts`/`models_generated.py` — без ISS/meta.
- **Версии**: bump до `2.5.14` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.13 — 2026-08-25

PATCH (`afbws/instrument.channel.v1.json` + `instrument.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд). Коллекция актива — 0..1 вместо обязательной `_unclassified`; `items[].group` снят с обязательного поля.

**Почему это PATCH.** Тот же довод, что у `v2.5.6`–`v2.5.12`: оба файла не входят в `spec/asyncapi.yaml`, не пересекают провод AFB↔BF.

- **`catalogAsset.collection_id` / `assetUpsert.collection_id` / `acceptSuggestion.collection_id`** — `string` → `["string", "null"]`. Актив входит в коллекцию 0..1, как инструмент входит в актив; `null` — актив не подшит ни в одну коллекцию. Никакой отдельной «нераспределённой» коллекции-приёмника на проводе больше нет — это обычная, никак не выделенная коллекция.
- **`collectionMembersEdit`/`commitRequest.remove_collections`** — описания переписаны с «ровно одна коллекция … уезжает в `_unclassified`» на «максимум одна … остаётся без коллекции (`collection_id: null`)».
- **`instrument.v1.json`: `group`** снято с `required` — легаси-редукция `items[].group`, backend AFB её больше не заполняет (поле оставлено в схеме только на случай кэширующих старых клиентов).
- **`afbws/instrument.channel.v1.json`**: устаревшая фраза шапки файла про «legacy stays available as fallback» и докстрока `collection.pending` про `_unclassified` — приведены в соответствие с уже свершившимся фактом (легаси-путь `securities/list`/`setup/markets`+`get_assign`+`set_assign`/`account/get_catalog`+`get_instrument`+`resolve_instrument` снят из диспетчера AFB раньше, в отдельной чистке).
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем `python/afb_bf_protocol/schemas/`.
- **Версии**: bump до `2.5.13` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.12 — 2026-08-24

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд). Стык D6: singleton-фьючерс на проводе — `kind=listing` с `market=futures`.

**Почему это PATCH.** Канал не входит в `spec/asyncapi.yaml` и не пересекает провод AFB↔BF. Снимается `allOf`-запрет `listing`+`futures` у `catalogAssetMember` — описание `catalogSeries.cardinality_state` (v2.5.11) уже говорило, что singleton виден как listing; схема члена актива этому противоречила и опустошала `assets[].members` после v8-переноса ребра на контракт.

- **`catalogAssetMember`**: `kind=listing` может нести `market=futures` (единственный активный контракт singleton-серии). `kind=series` по-прежнему только `futures`. Контракт рядом с собственной серией в том же активе по-прежнему отвергается сервером.
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем `python/afb_bf_protocol/schemas/`.
- **Версии**: bump до `2.5.12` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.11 — 2026-08-23

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд). Задача «Инструменты, активы, иконки», Шаг 1 (cardinality) и начало Шага 2 (иконки).

**Почему это PATCH.** Тот же довод, что у `v2.5.6`–`v2.5.10`: канал не входит в `spec/asyncapi.yaml`, не пересекает провод AFB↔BF.

- **`refreshReport.new_series.description`** больше не обещает asset — backend AFB перестал автоматически создавать актив на новый `series_code` (AUDIT.md I4/G2): новая серия остаётся неприсвоенной до `commit` менеджера, ровно как некурированный spot-листинг уже сегодня.
- **`catalogSeries.cardinality_state`** — новое опциональное поле (`true_series` / `singleton` / `dormant` / `null`), проекция инварианта I2/D4/D6: серия — реальный узел дерева только при `>1` активных контрактов; singleton виден как обычный listing (актив достижим через членство контракта, не через серию); dormant не отвязывается от актива автоматически. `null` — база ещё не на schema v8 либо строка ещё не пересчитана.
- **`icon_id`/`icon_color` на `collection`/`collectionUpsert` и `assetSetView`/`assetSetUpsert`** — начало Шага 2. `icon_id` — непрозрачный ключ, который резолвит только фронтенд (сервер хранит и возвращает как есть); `icon_color` — тот же 10-значный `favoriteColor`, что и у избранного, через `anyOf` с `null` (favoriteColor сам по себе не тронут — им продолжает пользоваться `favoriteEntry` без изменений). В upsert-вариантах отсутствие поля — «не менять», `null` — «очистить».
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем `python/afb_bf_protocol/schemas/`.
- **Версии**: bump до `2.5.11` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

**Не в этом релизе.** Иконки коллекций/наборов на стороне backend AFB (колонки `icon_id`/`icon_color`, миграция schema v7→v8) и frontend (замена эфемерного `iconOverrides` на persisted-поля) — отдельные части того же Шага, backend уже реализован в AFB (`catalog_schema.py` v8), frontend ещё нет. `cardinality_state` в backend AFB реализован (`catalog_schema.py`/`catalog_refresh.py`) и уже отдаётся в проекции; M:N-коллекции (Фаза 3 AUDIT.md) и BF/`broker.get_catalog` — сознательно вне объёма этой задачи.

## v2.5.10 — 2026-08-21

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд). Два независимых хвоста в одном релизе: дочистка `user`/`userState`, оставшаяся неровной после `v2.5.9`, и новый протокол цветного избранного (`favorites`/`paint`).

**Почему это PATCH.** Тот же довод, что у `v2.5.6`–`v2.5.9`: канал не входит в `spec/asyncapi.yaml`, не пересекает провод AFB↔BF, обе стороны (backend и фронтенд AFB) релизятся одним артефактом.

- **`userRequest`/`userState` досогласованы с `commit`.** `sets` → `asset_sets` в обоих — `commit` и `remove_asset_sets`/`asset_set_members` уже говорили на этом языке, только само поле `sets` осталось от `v2.5.8`. `userState.required` соответственно тоже.
- **Личный оверлей скрытия/порядка (`hidden_set_ids`, `order`) убран целиком** — из `userRequest` и из `userState` — а не только с записи. Ревизия задачи с автором протокола показала: скрытие набора у себя никогда не было реальной задачей, а хранившая оба поля таблица не добавляла ничего поверх уже существующих `instrument_set.sort_order` (порядок наборов) и `set_membership.sort_order` (порядок активов внутри набора). Единственная часть функциональности, которую стоило сохранить — переставить СВОИ ЛИЧНЫЕ наборы между собой — получила отдельную секцию.
- **Новая секция `userRequest.asset_set_order: string[]`** — полный финальный порядок set_id личных наборов вызывающего, та же идиома, что и `commit.asset_set_order`. Наборы, не названные в списке, идут после названных в прежнем относительном порядке.
- **`commitRequest.remove_asset_sets.description`** — снята ссылка на удалённый `userState.hidden_set_ids`.
- **Новые операции `favorites` (чтение) и `paint` (запись) — цветное избранное.** Отдельные от `user` намеренно: `mark`/`unmark` идемпотентны и коммутативны, а CAS через `user.base_revision` выдавал бы спурьозный `conflict` открытой модалке личных наборов при каждом клике по звезде.
  - `favoritesRequest` не несёт данных сверх конверта (`additionalProperties: false`, ноль полей кроме `channel`/`schema`/`request_id`) — структурно невозможно использовать эту операцию для установки/замены списка, только для чтения. `favoritesResponse.favorites: favoriteEntry[]` — в порядке отображения.
  - `paintRequest` — три необязательные секции, **все списки**: `mark: favoriteEntry[]` (повтор `key` внутри списка — последний цвет побеждает), `unmark: favoriteRef[]` (снятие отметки с не-фаворита — no-op), `order: favoriteRef[]` (полная замена порядка, та же идиома full-order). Пустой запрос — легален и no-op. `paintResponse` эмитирует ровно те секции, что пришли в запросе, никогда не все три пустыми.
  - `$defs favoriteRef` — `{kind: "instrument" | "asset", key}`. `key` — не `code`: для `kind="instrument"` это `instrument_key`, для `kind="asset"` — `asset_id`, разные пространства идентификаторов.
  - `$defs favoriteColor` — enum из десяти: `yellow, orange, cyan, purple, pink, teal, blue, green, red, gray`, канонический порядок (`max_favorite_colors: N` берёт первые N). Значения совпадают с `theme/accentPalettes.ts` AFB.
  - `errorDetails` — новые `instrument_keys` (нерезолвящиеся ссылки `kind="instrument"`) и `limit: {key, allowed, requested}` (отказ по лимиту тира — отклоняется вся дельта, не обрезается).
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем `python/afb_bf_protocol/schemas/`.
- **`python/tests/test_afbws_instrument_channel_schema.py`**: фикстуры и ассерты `userState`/`userRequest` переведены на `asset_sets`/`asset_set_order`; новые стражи `test_user_state_has_no_hide_or_order_overlay`, `test_favorites_request_is_read_only`, `test_paint_request_sections_are_all_lists`, `test_favorite_ref_kind_is_instrument_or_asset`, `test_favorites_and_paint_request_schema_consts_do_not_collide`, плюс valid/invalid-тесты на обе новые операции.
- **Версии**: bump до `2.5.10` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

**Не в этом релизе.** Реализация избранного на стороне AFB (`favorites.py`, миграция схемы `catalog.db` v6→v7 под `user_favorite_listing`/`user_favorite_asset`, фронтенд `TickersFavorites`/`FavoriteStar`/цвета) остаётся задачей следующей фазы — этот тег только фиксирует протокол, которым она будет пользоваться. Физический `DROP TABLE user_catalog_view` (backend AFB, схема `catalog.db`) тоже отложен — бьётся в ту же будущую миграцию v6→v7, что и добавление favorite-таблиц, чтобы не делать два схемных релиза подряд по одному и тому же поводу.

## v2.5.9 — 2026-08-20

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд). Чистка накопленных хвостов схемы: удалены мёртвые операции `list` v1/v2 и `apply`, удалены теневые deprecated-поля, дублировавшие `asset_sets`, и **порядок ушёл с провода** — его несёт позиция элемента в массиве, а запись задаёт полный порядок отдельными секциями. Версия провода `afb.execution.v1` не менялась, BF не затронут.

**Почему это PATCH, а не MAJOR, при удалении типов и полей.** `afbws/instrument.channel.v1.json` не входит в `spec/asyncapi.yaml`, не подписывается и никогда не пересекает канал AFB↔BF; обе его стороны — backend AFB и фронтенд AFB — релизятся одним артефактом и обновляются одновременно, поэтому «согласованное обновление обеих сторон» здесь не событие, а норма деплоя. Прецеденты той же квалификации: `v2.5.6` (пересборка формы `catalog`/`pool` с удалением `poolMetaResponse`/`poolSliceResponse`) и `v2.5.7` (удаление `key`/`archived` из snapshot- и upsert-форм). Коллизия в `VERSIONING.md` (§2 квалифицирует такую правку как PATCH, а строка MAJOR и §4 объявляли удаление поля MAJOR) снята — см. ниже.

**Снят прежний страж.** Тест `test_legacy_list_and_apply_are_kept_but_marked_deprecated` намеренно фиксировал решение v2.5.3 «`list`/`apply` не удалять, только пометить `DEPRECATED`». Он удалён сознательно: это обращение прежнего решения, а не подгонка под зелёное. Ту же роль теперь играет обратный страж `test_the_dead_operations_are_gone` — он следит, чтобы удалённые `$defs` не вернулись.

- **Удалены мёртвые операции**: `$defs` `listRequest`, `listResponse`, `listRequestV2`, `listResponseV2`, `listSetV2`, `listAssetV2`, `publicListing`, `applyRequest`, `applyResponse` и их ветки в корневом `oneOf`; вместе с ними — `group`, `asset`, `assets`, `catalogSet` (их читал только `list` v1 и `apply`) и `assetMember` (ни одной `$ref`). Единственный снимок каталога для любого авторизованного вызывающего — `catalog`.
- **Удалены теневые deprecated-поля**: `catalogResponse.sets` и `commitResponse.sets` (вместе с `$defs catalogSetView`), `commitRequest.sets`/`remove_sets`/`members` (вместе с `$defs setUpsert`), `$defs catalogSetEntry`. Остаются `asset_sets`/`remove_asset_sets`/`asset_set_members` и `assetSetView`/`assetSetUpsert` — по одной форме на факт. Порядок применения секций в `commitRequest.description` переписан на актуальные имена.
- **`sort_order` / `collection_sort_order` убраны с провода**. На чтении порядок несёт позиция в массиве: `collection` — позицией в `collections[]`, `assetSetView` — в `asset_sets[]`, активы внутри коллекции — порядком `assets[]` (активы одной коллекции идут подряд, коллекции — в порядке `collections[]`). У `catalogSeries` поле было мёртвым: `series` — JSON-объект (`catalogSeriesMap`), порядок членов объекта не семантичен; если порядок серий понадобится, правильный ход — перевести `series` в массив, а не возвращать поле.
- **На записи порядок переехал в секции полного порядка** — идиома уже существовавшего `membersEdit.order`: новые `commitRequest.asset_set_order` (полный порядок `set_id`) и `commitRequest.collection_order` (полный порядок `collection_id`; список плоский — в хранилище у коллекции один глобальный ключ порядка, а не позиция внутри родителя). Позиция актива внутри коллекции задаётся новой секцией `commitRequest.collection_members` (новый `$defs collectionMembersEdit`: `collection_id` + `add`/`remove`/`order` в `asset_id`; актив принадлежит ровно одной коллекции, поэтому `add` там же и переносит его из прежней, а выпавшие активы попадают в системный `_unclassified`). `sort_order` убран из `assetSetUpsert`, `collectionUpsert`, `seriesUpsert`, `collection_sort_order` — из `assetUpsert`.
- **`user`/`userState` синхронизированы с `catalog`/`commit`**: `userRequest.sets` — `assetSetUpsert` (в этой операции `visibility_tier` запрещён и отвергается `validation_error`: личные наборы имеют scope `user`); `remove_sets` → `remove_asset_sets`, `members` → `asset_set_members`. `userState.sets` — `assetSetView` с вложенным упорядоченным `asset_ids`; параллельный `userState.memberships` и `$defs setMembership` удалены. Из описаний убрано устаревшее утверждение, что операция «PHASE 3» и что backend отвечает на неё `unsupported_action` — она обслуживается.
- **Описания** (`title`/`description`) вычищены от упоминаний удалённых сущностей (`list`, `apply`, `catalogSetEntry`, `catalogSetView`, `setMembership`, `memberships`, `asset_members`, `sort_order`) — они часть контракта, из них генерится `docs/MESSAGES.md`.
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем `python/afb_bf_protocol/schemas/` (по нему валидирует backend AFB).
- **`python/tests/test_afbws_instrument_channel_schema.py`**: удалены тесты `list`/`apply`/`setUpsert`/`setMembership`/`assetMember`/`catalogSetEntry`/`catalogSetView` и хардкод-хэш `test_list_v2_defs_are_byte_stable_against_v2_5_5` (перехэширование удалённой проекции бессмысленно). Новые стражи: `test_every_local_ref_resolves` (ни один локальный `#/$defs/...` не ведёт на несуществующее имя — лучшая защита от полу-удаления), `test_the_dead_operations_are_gone`, `test_no_wire_entity_carries_an_order_field`, `test_commit_request_order_sections_are_full_orders`, `test_collection_members_edit_shape`, `test_user_request_speaks_the_asset_set_vocabulary`, `test_commit_request_rejects_the_removed_shadow_sections`.
- **`VERSIONING.md`**: снята коллизия уровней. В строку **PATCH** добавлена явная оговорка, что для afbws-схем, не входящих в `spec/asyncapi.yaml`, удаление и переименование — тоже PATCH; строка **MAJOR** и §4 явно ограничены типами провода `afb.execution.v1`.
- **Версии**: bump до `2.5.9` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.8 — 2026-08-18

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд, additive). Каталог реорганизован на три оси: `collections` (дерево Каталога), `asset_sets` (Наборы активов), `inventory` (полный биржевой инвентарь). `catalog`/`commit` дополнены опциональными `collections`, `asset_sets`, `suggestions`; `commit` — секции `collections`, `asset_sets`, `accept_suggestions`/`reject_suggestions`. Legacy `sets`/`catalogSetView` помечены deprecated compatibility projection. Версия провода `afb.execution.v1` не менялась, BF не затронут.

- **`spec/schemas/afbws/instrument.channel.v1.json`**: новые `$defs` `collection`, `collectionUpsert`, `assetSetView`, `assetSetUpsert`, `inventoryRequest`/`inventoryResponse`, `assetSuggestion`, `acceptSuggestion`; опциональные поля `collection_id`/`collection_sort_order` на активах.
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем.
- **Версии**: bump до `2.5.8` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.7 — 2026-08-17

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд, не входит в `spec/asyncapi.yaml` и не пересекает провод AFB↔BF). Клиентские opaque `set_id`/`asset_id` заменяют серверный slug: поля `key` и `archived` убраны из `catalogSetEntry` / `catalogSetView` / `catalogAsset` и из write-форм `setUpsert` / `assetUpsert`. `set_id` и `asset_id` обязательны и минтятся клиентом (тот же `generateId`, что у сделок и примитивов); сервер их не переписывает — id нет в снимке → INSERT, есть → UPDATE. Legacy `list` v1 `groups[].key` теперь несёт opaque `set_id`. Видимость, которую раньше давал `archived: true`, выражается отсутствием членства (`remove_sets` / `remove_assets`), а не флагом. Версия провода `afb.execution.v1` не менялась, BF не затронут.

- **`spec/schemas/afbws/instrument.channel.v1.json`**: `set_id`/`asset_id` — единственный стабильный handle; `key`/`archived` удалены из snapshot- и upsert-форм.
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем.
- **Версии**: bump до `2.5.7` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.6 — 2026-08-16

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд, не входит в `spec/asyncapi.yaml` и не пересекает провод AFB↔BF). **Breaking только для не-production операций `instrument.catalog` / `instrument.pool` (и согласованной формы `commit` snapshot/members input).** Рабочие проекции `list.v1` / `list.v2`, support-id `afbws.instrument.channel.v1`, schema const `*.v1` и провод AFB↔BF `afb.execution.v1` не менялись. Кураторских клиентов catalog/pool в production нет — форма пересобрана под модалку «Активы».

- **`catalog.response.v1`**: UI-снимок одной формы для user и manager (полноту режет backend). Поля: `catalog_revision`; упорядоченные `sets[]` (`catalogSetView`: metadata + вложенный `asset_ids`); `assets[]` с упорядоченными `members[]` вида `{kind: listing|series, code, label, market}` (`kind=listing` не бывает `market=futures`); `items` (`afb.instrument.v1`); `series`. Параллельные массивы `memberships` / `asset_members` с провода catalog/commit убраны. Phase-3 `userState.sets` остаётся `catalogSetEntry` без `asset_ids`; членство там только через `memberships`.
- **`pool.request.v1`**: больше не meta/slice и не `exchange`+`market` required. Опциональные `query` / `kind` / `market` / `limit` (1–200, default 50) / `cursor`. `source` опционален и совместим только с const `"moex"` — bf_id невалиден, импорт каталога BF не обслуживается. `cursor` привязан к тому же `query`/`kind`/`market` и к конкретному pool snapshot; несовпадение или устаревание — `validation_error`/`conflict`. `total` — число совпадений после фильтров и до paging.
- **`pool.response.v1`**: `source`, `fetched_at`, `total`, `next_cursor`, discriminated `entries` `listing|series`. Listing — обёртка `{kind: listing, listing: InstrumentV1}` (карточка + commit-upsert as-is, `market` не `futures`). Series — `{kind, code, name, source: moex, market: futures, underlying}`. Фьючерсы в pool — строки series, не экспирации.
- **`commit`**: CAS `base_revision` обязателен как раньше. `listings` по-прежнему `instrument.v1` (копия `poolListingEntry.listing`); `seriesUpsert` сохранён (`code`→`series_code`, `underlying`→`underlying_ticker`). `assetMemberInput` согласован с catalog/pool identity: `{kind, code}` вместо `{member_type, member_ref}`. Ответ commit — та же nested-форма, что catalog.
- **`ts/tools/generate-models.mjs`** — имена `InstrumentCatalogAssetMember`, `InstrumentCatalogSetView`, `InstrumentPoolListingEntry`, `InstrumentPoolSeriesEntry`, `InstrumentPoolEntry`; удалены `InstrumentPoolMetaResponse` / `InstrumentPoolSliceResponse`.
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем.
- **Версии**: bump до `2.5.6` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.5 — 2026-08-16

PATCH (`afbws/instrument.channel.v1.json` — только канал AFB-бэкенд↔AFB-фронтенд, не входит в `spec/asyncapi.yaml` и не пересекает провод AFB↔BF): разделены ежедневный рабочий снимок и менеджерская курирующая форма каталога. `catalog` сохраняет имя, но теперь явно доступен только менеджеру (тот же gate, что у `commit`); для любого авторизованного пользователя добавлен `list` v2. Legacy-`list` v1 не удалён: он остаётся в схеме, обслуживается и помечен `DEPRECATED`. Это PATCH, не MAJOR; версия провода остаётся `afb.execution.v1`.

- **`spec/schemas/afbws/instrument.channel.v1.json`**:
  - `list` v2 (`afbws.instrument.list.request.v2` / `afbws.instrument.list.response.v2`) — полный рабочий снимок без фильтров: `sets[]` (`set_id`, `name`, упорядоченный `asset_ids`), `assets[]` (`asset_id`, `name`) и плоские `items[]`.
  - `publicListing` — уже развёрнутая публичная торговая проекция листинга для панели тикеров и расчётов торгового плана: канонические venue/market-поля, `asset_id`, торговые параметры и прежний class-gating (`expiration`/`step_price`/`margin` только для futures, `isin` только для stock). Менеджерские и внутренние поля (`schema`, `group`, `source`, `futoi_code`, `key`, `scope`, `archived`, `sort_order`, `reference_series_code`, ISS-`asset`) отсутствуют.
  - Рабочий ответ не отдаёт `catalog_revision`, `memberships`, `asset_members`, `series`, архивные и нераспределённые сущности. Одна строка актива переиспользуется несколькими подборками; карточки листингов не дублируются. Внутри актива менеджерского порядка нет: futures клиент сортирует по экспирации, остальные инструменты — по имени/тикеру.
  - `catalog` (`afbws.instrument.catalog.request/response.v1`) остаётся полной курирующей формой со всеми внутренними секциями и `sort_order`, но документирован как manager-only. `commit`/`pool`/`sources`/`refresh` также manager-only; `apply` и Phase 3 `user` по-прежнему отвечают `unsupported_action`; `get`/`resolve`/`detail` не менялись.
- **`ts/tools/generate-models.mjs`** — явные имена TS-типов `InstrumentPublicListing`, `InstrumentListSetV2`, `InstrumentListAssetV2`, `InstrumentListRequestV2`, `InstrumentListResponseV2`.
- **Сгенерировано** (`afb-bf-protocol-generate`): TypeScript/Python-модели и зеркало схем.
- **Версии**: bump до `2.5.5` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`; `PROTOCOL_VERSION = "afb.execution.v1"` не менялся.

## v2.5.4 — 2026-08-15

PATCH (`afbws/instrument.channel.v1.json` — канал AFB-бэкенд↔AFB-фронтенд, не входит в `spec/asyncapi.yaml` и не пересекает провод AFB↔BF, `VERSIONING.md §2`): в модель каталога добавлен пропущенный уровень — **актив**, а канал `instrument` получил операции источников каталога. Актив — небольшой набор инструментов с общим источником ценообразования («Нефть Brent» = серии `BR-*` + `BRM-*`): он, а не тикер, лежит в подборке и он же несёт справочные данные (позиции, HHI). Серия входит в актив **целиком**, поэтому контракт, приехавший с суточным обновлением, принадлежит подборкам по определению, а не по эвристике совпадения. Актив всегда глобальный — личные подборки Фазы 3 собираются из тех же менеджерских активов. Пустая подборка, актив вне подборок и листинг вне активов — нормальные состояния, они остаются в снимке и видны менеджеру.

**Смена формы `setMembership` (`ticker` → `asset_id`) — коррекция неотгруженной операции, а не breaking change.** Операции `catalog`/`commit` выпущены в v2.5.3 несколькими часами ранее и не имеют ни одного клиента: фронтенд по-прежнему работает на legacy-`list`, единственный потребитель новой формы — бэкенд того же релиза. Поэтому required-поле правится на месте, без параллельной формы и без MAJOR. `x-afbws-support-id` (`afbws.instrument.channel.v1`) не менялся; версия провода (`afb.execution.v1`) не менялась, BF не затронут.

- **`spec/schemas/afbws/instrument.channel.v1.json`**:
  - `catalogAsset` — курируемый актив: `asset_id` (стабильный, генерирует сервер), `key` (читаемый слаг), `name`, `reference_series_code` (от какой серии брать справочные данные, если серий несколько; `null` — выбора нет), `archived`. Ни `scope`, ни владельца: активы всегда глобальные.
  - `assetMember` — ребро «актив → его член»: `asset_id`, `member_type` (`listing`|`series`), `member_ref` (канонический тикер либо `series_code`), `sort_order`. Порядок сквозной по обоим типам. Инвариант, который сервер проверяет: контракт не может входить в актив напрямую, если его серия уже член того же актива — «выдернуть» контракт из серии нечем.
  - `setMembership` — `ticker` → `asset_id`: подборка содержит активы, а инструменты следуют из актива. Это и есть то, что делает членство устойчивым к экспирациям.
  - `catalogResponse`/`commitResponse` — обязательные `assets[]` (`catalogAsset`) и `asset_members[]` (`assetMember`); `memberships` остаётся, но теперь это рёбра «подборка → актив». `items`/`series` не менялись. Обратите внимание: `assets` в новой форме — массив курируемых активов, а не legacy-словарь `series_code → {name}` из `list`.
  - `commitRequest` — секции `assets[]` (`assetUpsert`) и `remove_assets[]` (`asset_id`). `assetUpsert`: скаляры — патч, а `members` (`assetMemberInput`: `{member_type, member_ref}`) — **полный состав актива в нужном порядке**, как `membersEdit.order`, а не частичная правка. Удаление актива снимает его членство в подборках и его состав, но не трогает ни листинги, ни серии — они остаются как нераспределённые. Порядок применения секций зафиксирован в описании: `sets` → `remove_sets` → `assets` → `remove_assets` → `members` → `listings`/`archive_listings` → `series` (поэтому созданный в том же коммите актив можно тут же положить в созданную рядом подборку).
  - `membersEdit` — `add`/`remove`/`order` оперируют `asset_id`, а не тикерами.
  - `sources` (`afbws.instrument.sources.request/response.v1`, только менеджеру) — реестр источников каталога: `source_id`, `kind` (`moex`|`broker`), `title`, `available`, `last_refresh_at` (ISO-8601 UTC, `null` — ни разу), `listing_count` (сколько листингов сегодня числят этот источник владельцем торговых параметров). Недоступный источник тоже перечисляется: смысл операции — показать, **почему** ничего не обновляется.
  - `refresh` (`afbws.instrument.refresh.request/response.v1`, только менеджеру) — обновление каталога из выбранного источника по требованию, а не только суточным циклом. Запрос: `source_id` + `dry_run` (по умолчанию `false`). Ответ: `source_id`/`dry_run` эхом + `report` (`refreshReport`) — `applied`, `revision_before`/`revision_after` и списки `added`/`updated`/`resurrected`/`archived` (`{key, reason}`)/`new_series`/`absent_from_catalog`/`rows_without_series` плюс опциональные счётчики `changes`. Форма отчёта повторяет серверный `RefreshResult` по именам и смыслу; элементы списков — составные ключи каталога (`MIC:BOARD:TICKER`), потому что проводной `ticker` для MOEX схлопывается до голого символа и не различает доски. Предпросмотр (`dry_run: true`) строит тот же план и возвращает тот же отчёт, только не пишет: `applied: false`, `revision_after == revision_before`.
  - `errorResponse.details` (`errorDetails`) — новое опциональное поле `asset_ids` рядом с `set_ids`/`tickers`: у отклонённой правки теперь три уровня, и `validation_error` должен уметь назвать виновным именно актив. Enum кодов не менялся.
- **`ts/tools/generate-models.mjs`** — явные имена TS-типов для новых `$defs` (`InstrumentCatalogAsset`, `InstrumentAssetMember`, `InstrumentAssetMemberInput`, `InstrumentAssetUpsert`, `InstrumentCatalogSource`, `InstrumentSourcesRequest`/`Response`, `InstrumentRefreshRequest`/`Response`, `InstrumentRefreshReport`, `InstrumentRefreshArchivedEntry`) вместо автоимён вида `AfbwsInstrumentChannelV1_CatalogAsset`.
- **Сгенерировано** (`afb-bf-protocol-generate`): `ts/src/models.ts`, `python/afb_bf_protocol/models_generated.py`, зеркало `python/afb_bf_protocol/schemas/`.
- **`python/tests/test_afbws_instrument_channel_schema.py`** — позитив/негатив на каждый новый `$def` и на обе новые пары схем; отдельно зафиксировано, что `setMembership` больше не знает поля `ticker`, что `member_type` вне enum отклоняется и что `refresh` без `source_id` невалиден.
- **Версии**: bump до `2.5.4` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.5.3 — 2026-08-14

PATCH (`afbws/instrument.channel.v1.json` — канал AFB-бэкенд↔AFB-фронтенд, не входит в `spec/asyncapi.yaml` и не пересекает провод AFB↔BF): канал `instrument` получил операции федеративного каталога Фазы 2 — `catalog`/`commit`/`user`. Новая форма описывает каталог как произвольные пересекающиеся **подборки** (`catalogSetEntry` + `setMembership`) вместо дерева `group` с единственным родителем, плюс независимую ось серий фьючерсов (`catalogSeries`, вместо `asset`). Деления на «системные» и «глобальные» подборки нет: `scope` — только `global` (курирует менеджер) или `user` (личные подборки Фазы 3). Правка полностью аддитивна: ни один существующий `$def` не удалён и не переименован, ни одно опциональное поле не стало обязательным, `x-afbws-support-id` (`afbws.instrument.channel.v1`) не менялся.

- **`spec/schemas/afbws/instrument.channel.v1.json`**:
  - `catalog` (`afbws.instrument.catalog.request/response.v1`) — полный снимок каталога в новой форме для любого авторизованного вызывающего: `items` + `sets` + `memberships` + `series`, со штампом `catalog_revision`. Авторитетное членство несёт только `memberships`; поле `group` внутри `items[]` — legacy-остаток для клиентов, оставшихся на `list`, и в этой форме не читается. Листинг без единого членства нормален и виден менеджеру.
  - `commit` (`afbws.instrument.commit.request/response.v1`) — единственная запись глобального каталога, только для менеджера: дельта (`sets`/`remove_sets`/`members`/`listings`/`archive_listings`/`series`/`reason`) поверх обязательного `base_revision` (CAS). Расхождение ревизии — `conflict`, актуальная ревизия приезжает в `errorResponse.details.catalog_revision`. Ответ — полный новый снимок (та же форма, что у `catalog`) плюс опциональные счётчики `applied` (как в `catalog_audit.summary`). В `listings` переиспользуется `instrument.v1.json` ради его class-gating (`futures`-only поля, `isin` только для `stock`); поле `group` элемента при этом игнорируется — членство задаётся только через `members`.
  - `user` (`afbws.instrument.user.request/response.v1`) — личные подборки и overlay (`userState`: `revision`/`sets`/`memberships`/`hidden_set_ids`/`order`) с собственным `base_revision` личного агрегата, независимым от `catalog_revision`. Объявлено сейчас, чтобы клиенты писались против финальной формы; бэкенд Фазы 2 отвечает `unsupported_action`.
  - `errorResponse` — новое опциональное поле `details` (`errorDetails`: `catalog_revision`/`user_revision`/`set_ids`/`tickers`). Enum кодов не менялся.
  - `list`/`apply` **не удалены**, только помечены `DEPRECATED` в `description`: `list` бэкенд продолжает обслуживать для фронтендов старше `catalog`, `apply` перестаёт (`unsupported_action`), схема оставлена, чтобы запрос старого фронтенда разбирался в типизированную ошибку, а не в `invalid_schema`. `get`/`pool`/`resolve`/`detail` не менялись.
- **`ts/tools/generate-models.mjs`** — явные имена TS-типов для всех новых `$defs` (`InstrumentCatalogSetEntry`, `InstrumentSetMembership`, `InstrumentCatalogSeries`, `InstrumentCatalogSeriesMap`, `InstrumentUserState`, `InstrumentErrorDetails`, `InstrumentCatalogRequest`/`Response`, `InstrumentCommitRequest`/`Response`, `InstrumentSetUpsert`, `InstrumentMembersEdit`, `InstrumentListingArchival`, `InstrumentSeriesUpsert`, `InstrumentUserRequest`/`Response`) вместо автоимён вида `AfbwsInstrumentChannelV1_CommitRequest`.
- **Сгенерировано** (`afb-bf-protocol-generate`): `ts/src/models.ts`, `python/afb_bf_protocol/models_generated.py`, зеркало `python/afb_bf_protocol/schemas/`.
- **`python/tests/test_afbws_instrument_channel_schema.py`** — позитив/негатив на каждый новый `$def`.
- **Версии**: bump до `2.5.3` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.4.6 — 2026-08-07

PATCH (не пересекает канал AFB↔BF — правка ручного core-кода `python/afb_bf_protocol/`, не схем): `amend_rules.py::_entry_triggers` каноникализирует ногу входа перед сравнением, когда `left.source == "immediate"` — приводит к `{"left": {"source": "immediate"}}`, отбрасывая `right`/`op`/`id`/`duration`. Раньше сравнение было сырым структурным `!=` по всему `condition`-словарю, включая `right`/`op` immediate-ноги — а они по конвенции протокола (`condition.v1.json`'s `immediateExpr`, `condition_semantics.py`) структурные плейсхолдеры без смысла, которые никогда не должны читаться. Как только формат этого плейсхолдера у AFB-компилятора стал зависеть от того, как рыночный вход попал на вход компиляции (легаси zero-const сентинел vs прямой `immediate` в плане, protocol v2.4.5), одна и та же по смыслу нога входа при перекомпиляции стала давать разные строки (`right.const`: `"0"` vs `"0.0"`/`"0.00"`), и `evaluate_amend` ложно фиксировал «entry изменился» — блокируя amend/перемещение примитива для СЛ/ТП, holding-сделок с рыночным входом, даже когда entry никто не трогал.

- **`python/afb_bf_protocol/amend_rules.py`** — новая функция `_canonical_entry_condition`, применена в обеих ветках `_entry_triggers` (v2-список и v1-объект).
- **Версии**: bump до `2.4.6` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.4.5 — 2026-08-07

PATCH: `tradeplan.v2.json` (AFB-only, не пересекает канал AFB↔BF) — `tpConditionNode.left` теперь допускает `condition.v1.json#/$defs/immediateExpr` (`{"source": "immediate"}`) на ноге входа, в дополнение к price/indicator/dataset-выражениям. Раньше рыночный вход в плане мог кодироваться только устаревшим сентинелом (price-условие с нулевой константой), а `immediate` появлялся лишь в скомпилированной сделке — эта запись отражает реальную семантику AFB напрямую в плане, а не только в её производной. `right`/`op` на такой ноге — структурные плейсхолдеры без смысла (как и в `deal.v2.json`), значимо только на входе — AFB/BF отклоняют это на стоп-лоссе/тейк-профите. Полная матрица допустимости по-прежнему проверяется после компиляции `deal.v2.json`+BF, не здесь.

- **`spec/schemas/tradeplan.v2.json`** — `immediateExpr` добавлен в `oneOf` поля `left`; уточнено описание схемы и `tpConditionNode.left`.
- **Версии**: bump до `2.4.5` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.4.4 — 2026-08-07

PATCH: `tradeplan.v2.json` (AFB-only, не пересекает канал AFB↔BF) получил опциональное поле `editor` (`simple`/`advanced`) — какой из двух режимов редактора AFB-фронтенда владеет планом. Никогда не копируется в скомпилированную сделку. Отсутствие поля означает `advanced` (планы, сохранённые фронтендом старше этого поля, открываются расширенным редактором). Часть отказа от формата торговых планов v1 — оба режима редактора AFB работают теперь только с `afb.tradeplan.v2`, а `editor` заменяет прежний дискриминатор «версия схемы» как признак режима UI.

- **`spec/schemas/tradeplan.v2.json`** — новое опциональное поле `editor`.
- **Версии**: bump до `2.4.4` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.4.3 — 2026-08-06

PATCH: `gp.v1.json` (AFB-only) — уточнён `description` поля `tradeplan_id`: архивация плана больше НЕ переписывает его условия в числовые значения. Уровни плана по-прежнему физически удаляются из живого хранилища примитивов при архивации, но сам план сохраняет исходные ссылки на примитив (`condition_type: 'primitive'` / `right.primitive_id`) — историческую отрисовку несёт полная копия каждого уровня в `archived_components` плана (AFB-side, вне протокола), а не переписанные числа в условии. Чисто описательное уточнение — форма самой схемы не менялась.

## v2.4.2 — 2026-08-06

PATCH: `gp.channel.v1.json` (AFB-only, не пересекает канал AFB↔BF) получил первый push-тип — `afbws.gp.sync.push.v1`. Server-initiated, без `request_id`, `items[]` — авторитетный апсерт `afb.gp.v1` по `id`, никогда снимок. Закрывает разрыв, из-за которого владение примитивом (`tradeplan_id`, добавлено в `v2.4.1`), меняющееся при публикации/amend сделки или физическом удалении плана, не доходило до фронтенда без перезагрузки — эти операции идут через каналы `deal`/`tradeplan`, а не `gp`. Удаление примитива при заморозке архивируемого плана этим пушем сознательно не передаётся: такой примитив всегда был привязан к плану и виден только при выбранном плане, а сам план в этот момент уже получает свой `afbws.tradeplan.sync.push.v1` со статусом `archived`.

- **`spec/schemas/afbws/gp.channel.v1.json`** — новый `$defs/syncPush`, добавлен в `oneOf` канала.
- **Версии**: bump до `2.4.2` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.4.1 — 2026-08-05

PATCH: `gp.v1.json` (AFB-only, не пересекает канал AFB↔BF) получил опциональное поле `tradeplan_id` — владеющий торговый план примитива. Проставляется сервером при компиляции плана в сделку (публикация/amend), снимается только при физическом удалении плана; клиент это поле не задаёт. Пустое/отсутствующее значение — свободный примитив, доступный любому плану. Отдельно от уже существующего вычисляемого «упомянут ли примитив в условии плана» (по-прежнему не персистится) — это новое поле про физическое владение.

- **`spec/schemas/gp.v1.json`** — новое опциональное поле `tradeplan_id`; уточнён `description` (владение персистится, ссылка из условия — по-прежнему вычисляется на лету).
- afbws-схема канала `gp` (`spec/schemas/afbws/gp.channel.v1.json`) не менялась — все её `get`/`list`/`set`-формы уже ссылаются на `gp.v1.json` через `$ref`, поле подхватывается автоматически.
- **Версии**: bump до `2.4.1` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.4.0 — 2026-08-05

MINOR: новое опциональное поле `quantity` в `deal.snapshot`/`deal.status_changed` — финальный (resolved) размер сделки, который BF фиксирует один раз в момент триггера входа (`resolved_quantity`), в отличие от предварительной publish-оценки `broker_sizing.lots`.

- **`spec/schemas/payloads/deal.snapshot.json`** (новый файл) — payload `deal.snapshot` вынесен из инлайновой схемы `asyncapi.yaml` в отдельный файл (был пустым стабом без примера, `additionalProperties: true`, в отличие от соседних сообщений) — те же поля (`deal_id`, `status`, `execution_phase`, `observed`, `positions[]`) плюс новый опциональный `quantity` (integer).
- **`spec/schemas/payloads/deal.status_changed.json`** — новый опциональный `quantity` (integer) — тот же смысл, реальный проактивный канал доставки (сообщение шлётся на каждом переходе состояния сделки, в т.ч. сразу после фиксации `resolved_quantity`), в отличие от `deal.snapshot`, который сегодня шлётся только по явному on-demand `deal.operation{op:"reconcile"}`.
- **`spec/schemas/afbws/deal.channel.v1.json`** — `$defs.dealSizingDisplay` (AFB frontend↔backend, не пересекает канал AFB↔BF) получил опциональный `resolved_lots` (integer) рядом с `lots`/`required_cash` — публичная проекция того же `quantity`, отдаваемая `deal_summary`/`deal_detail`.
- **`examples/_payloads/deal.snapshot.json`** (новый) — первый пример для `deal.snapshot`.
- **Перегенерировано**: `taxonomy.py`/`MESSAGES.md`/`ts/src/taxonomy.ts`/`index.ts`/`models_generated.py`/`ts/src/models.ts`/schemas mirror, `examples/deal.snapshot.json`.
- **Версии**: bump до `2.4.0` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.3.1 — 2026-08-03

PATCH: согласование интервала heartbeat при handshake и deprecation split-полей `dry_run_*`/`margin_trading_*`.

- **`spec/schemas/payloads/session.hello.json`** — опциональный `heartbeat_interval_sec` (предложение BF; AFB может clamp в `hello_ack`).
- **`spec/schemas/payloads/session.hello_ack.json`** — уточнён description `heartbeat_interval_sec` (нормализованный интервал); `dry_run_afb`/`dry_run_bf`/`margin_trading_afb`/`margin_trading_bf` помечены `deprecated` (использовать эффективные `dry_run`/`margin_trading`).
- **`spec/schemas/afbws/bfs.registry.v1.json`** — `dry_run_afb`/`dry_run_bf` deprecated.
- **`spec/schemas/afbws/link.status.v1.json`** — description `heartbeat_interval_sec`: negotiated interval для stale (3×) и UI.
- **`docs/PROTOCOL.md`** — handshake: предложение/нормализация heartbeat; split-поля deprecated.
- **Версии**: bump до `2.3.1` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.3.0 — 2026-08-02

MINOR: часть 1 (протокол) миграции канала `account` для AFB frontend↔backend — новый schema-first `afbws.account.channel.v1`, мультисчётность на проводе AFB↔BF (read-only: коннектор видит все счета брокерского токена, но исполняет по-прежнему только на своём торговом) и закрытие семейства `broker.*` payload-схемами: у каждого типа теперь есть `spec/schemas/payloads/<type>.json`, ранее было только у пяти из двенадцати.

- **`spec/schemas/payloads/broker.get_accounts.json`, `broker.accounts.json`** (новые) — `broker.get_accounts`/`broker.accounts` (afb2bf/bf2afb): `broker.accounts` несёт `default_account_id` (единственный торговый счёт BF), `as_of` и полный `accounts[]` (`account_id`, `tradable`, `readonly`, `status`, `equity`, `cash[]`, `positions[]`). В отличие от `broker.account`, здесь **нет** `broker_account_id` — дублирование двух идентификаторов одного счёта в старом типе признано путаницей и сознательно не перенесено. `additionalProperties: false` — инвариант проверяется тестом (`test_broker_account_payload_schema.py::test_accounts_rejects_broker_account_id`).
- **`spec/schemas/payloads/broker.get_account.json`, `broker.account.json`, `broker.get_orders.json`, `broker.orders.json`, `broker.get_catalog.json`, `broker.get_instrument.json`, `broker.resolve_instrument.json`** (новые) — недостающие payload-схемы для уже существующих типов, описывающие фактическую форму `belphegor/reporting/broker_snapshots.py` (`account_snapshot_payload`/`stored_orders_payload`) без изменения поведения на проводе.
- **Deprecated** (тег в спеке + описание замены, тип остаётся в таксономии — удаление запрещено без отдельного MAJOR): `broker.get_account`/`broker.account` (заменены `broker.get_accounts`/`broker.accounts`), `broker.get_instrument`/`broker.instrument` (заменены уже существующей парой `broker.resolve_instrument`/`broker.instrument_resolved`, которую `afbws.instrument.channel.v1` использует для detail-запросов и раньше).
- **`spec/schemas/payloads/daemon.capabilities.json`** — `features.multi_account` (BF реализует `broker.get_accounts`/`broker.accounts`) и документированный `account_id` (был не объявлен, хотя всегда присылался).
- **`spec/schemas/payloads/session.hello_ack.json`** — `features.multi_account` (AFB согласилось принимать `broker.accounts`). Обязательный двусторонний хендшейк: BF шлёт `broker.accounts` только сессии, объявившей `features.multi_account` в `hello_ack`, и не шлёт ей одновременно устаревший `broker.account` — иначе `broker.accounts`, отправленный старому AFB, обрывает BF-линк (`verify_incoming` в `AFB/backend/trade/service.py` бросает на неизвестном типе, `bf_ws.py` закрывает соединение).
- **`spec/schemas/deal.v1.json`** — опциональный `target.account_id` (переиспользуется `deal.v2.json` через существующий `$ref`); BF уже читает это поле (`plan_validation.py`: `binding.account_id or target.account_id`), но оно не было задекларировано.
- **`spec/schemas/tradeplan.v1.json`, `tradeplan.v2.json`** — опциональный `account_id` рядом с `connector`; пусто/отсутствует = дефолтный (торговый) счёт коннектора, резолвится на лету при публикации, офлайн-миграция сохранённых планов не проводится.
- **`spec/schemas/afbws/account.channel.v1.json`** (новый, capability `afbws.account.channel.v1`) — `list`/`get`/`orders`/`events` + typed `error`, push `snapshot`/`orders`. Полностью типизированные AFB-проекции (`accountSnapshot`, `order`, `eventRecord`), не проброс BF-формы — по аналогии с `deal.public.v1.json`. Заменяет для negotiated-клиентов legacy `channel=account, type=get_account|get_orders|get_events`; `get_catalog`/`get_instrument`/`resolve_instrument` в миграцию не входят — уже перекрыты `afbws.instrument.channel.v1`.
- **Удалены черновики** `spec/schemas/afbws/account.snapshot.v1.json`, `account.orders.v1.json`, `account.catalog.v1.json`, `account.instrument.v1.json`, `account.events.v1.json` — не были описаны в `ENTITY_WS_PROTOCOL.md`/использовались как непрозрачный proxy BF-формы (`data: additionalProperties: true`). `$defs/record` из `account.events.v1.json` перенесён в `account.channel.v1.json` под тем же экспортным именем `AccountEventRecord`.
- **Перегенерировано**: `taxonomy.py`/`taxonomy.ts`/`MESSAGES.md`/`capabilities.py`/`capabilities.ts`/`index.ts`/`models_generated.py`/`ts/src/models.ts`/schemas mirror. Новая константа `ACCOUNT_CHANNEL_V1`.
- **Версии**: bump до `2.3.0` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

Бэкенд/фронтенд AFB и read-only мультисчётность в BF — отдельными фазами того же плана, вне этого тега; capability `afbws.account.channel.v1` пока нигде не рекламируется.

## v2.2.0 — 2026-07-31

MINOR: новое опциональное поле `logic` на каждом элементе многоуровневых списков `entry`/`stop_loss`/`take_profit` в `afb.deal.v2` и `afb.tradeplan.v2` — инфиксный оператор (`split`/`and`/`or`) связи ноги с предыдущей в том же списке. Обратно совместимое расширение протокола AFB↔BF: поле опционально, отсутствие ≡ `split` ≡ сегодняшнее поведение (доли объёма по `percent`), старые сделки и планы не мигрируют.

- **`spec/schemas/deal.v2.json`** — новый `$defs.legJoin` (`enum: [split, and, or]`) и опциональное `logic` на элементах `entry`/`stop_loss`/`take_profit`. Грамматика (описана в `legJoin.description` и `docs/PROTOCOL.md` §17): подряд идущие ноги, связанные `and`, образуют **группу** — гейтующие подусловия одной заявки на весь объём группы, срабатывает только когда все истинны одновременно; подряд идущие группы, связанные `or`, образуют **корзину** — независимые заявки, делящие общий бюджет объёма (первый филл гасит остальные); `split` начинает новую корзину, корзины делят объём роли по `percent` (текущее поведение). `percent` осмыслен только на первой ноге корзины, на присоединённых `and`/`or` — не допускается. Первая нога списка `logic` не несёт. Позиционные правила (первая нога, однородность значения в пределах роли — временное ограничение BF) схемой не проверяются, как и остальные зависящие от места правила этого вокабуляра — это ответственность потребителя. Логика не влияет на тип заявки (LIMIT/MARKET) — тот по-прежнему решает только оператор условия.
- **`spec/schemas/tradeplan.v2.json`** — то же поле, `$ref` на `deal.v2.json#/$defs/legJoin`; AFB переносит его через компиляцию без изменений на соответствующую ногу `deal.v2`.
- **`docs/PROTOCOL.md`** — §17 переписан под инфиксную семантику: разбор списка ног в группы/корзины, приоритет `and` > `or` > `split`, пример `a ИЛИ (b И c)`, явная фиксация того, что поле не меняет вокабуляр условий (`condition.v1.json` не тронут) и не вводит групповые узлы условия на проводе — группировка для `and` остаётся деталью исполнения BF.
- **`python/afb_bf_protocol/amend_rules.py`** — `_entry_triggers` включает `logic` в проекцию каждой ноги (наравне с `percent`/`condition`), чтобы смена связи между ногами считалась изменением поля `entry` и подпадала под тот же фазовый гейт amend, что и смена условий; `_stops`/`_takes` уже сравнивают ноги целиком (включая `logic`), правки не потребовалось.
- **`examples/_payloads/deal.publish__v2_any_entry.json`** (новый) — сделка с двумя touch-уровнями входа, вторая нога `logic: "or"`, без `percent`. **`examples/tradeplans/tradeplan.v2.leg-logic.json`** (новый) — план с `entry` из двух ног (`or`) и `stop_loss` из ценового уровня и индикаторного пересечения (`and`).
- **Перегенерировано**: `python/afb_bf_protocol/models_generated.py` (`DealV2LegJoin`, поле `logic` на элементах списков `DealV2`/`TradePlanV2`), `ts/src/models.ts` (`DealV2_LegJoin`). `taxonomy.py`/`docs/MESSAGES.md`/`capabilities.py` не изменились — набор типов сообщений не тронут.
- **Версии**: bump до `2.2.0` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.1.3 — 2026-07-30

PATCH (по явному решению релиза): часть 1 (протокол) плана `deal-channel-migration_97a53aa5` — schema-first канал `deal` для AFB frontend↔backend (AFB-only, никогда не пересекает канал AFB↔BF) и типизация `source` в `afb.deal.v1/v2`. `source` и раньше принимался на проводе как открытый нетипизированный объект (схема не ограничивала его `additionalProperties`) — `tradeplan_id` формализует уже фактически передаваемое поле, а не добавляет новое обязательство для BF; расширение остаётся необязательным и не меняет поведение существующих BF.

- **`spec/schemas/deal.v1.json`, `spec/schemas/deal.v2.json`** — новый опциональный `source` (`tradeplan_id` — единственный источник истины связи сделка→план; legacy `kind`/`draft_id` описаны как deprecated, для старых непромигрированных записей). Не в корневом `required` — старые AFB продолжают публиковать сделки без `source` или с legacy-полями.
- **`spec/schemas/afbws/deal.public.v1.json`** (новый) — строгая public-проекция `ExecutionDeal` (v1/v2): обязательный `source.tradeplan_id`, без `owner`/`archive_reason`/compile-метаданных/`source.kind`/`draft_id`.
- **`spec/schemas/afbws/deal.channel.v1.json`** (новый, capability `afbws.deal.channel.v1`) — `get`/`list` (публичные `dealSummary`/`dealDetail`, без `source_refs`/`status_history`/`event_journal`/`orders`/`positions`/`observed`), `publish`/`rebind` (только ссылка на сохранённый план, без inline draft), `operation` (enum `action`, `archive` зарезервирован как `unsupported_action`), `amend` (уже в форме фазы B: `deal_edit`/`drop_overrides`/`base_revision`), typed `error`, гарантированные `triggered`/`ack` (аналог alarm). `dealSummary`/`dealDetail` несут публичный `realized_pnl` (проекция внутреннего `source_refs.afb_pnl`) и `dealDetail.overrides` — карту override-значений **в форме плана** (не только имена полей — см. `plans/gentle-spinning-wigderson.md` §B.0, чтобы редактору не понадобился decompiler deal→plan).
- **`spec/schemas/afbws/deal.record/pnl/event.v1.json`** — переведены на `channel`+`schema`; `deal.record` теперь несёт публичную проекцию `dealDetail`, а не `deal_state.v2.json`.
- **`spec/schemas/afbws/common.v1.json`** — добавлены коды ошибок `forbidden`, `bf_offline`, `unsupported_action`.
- **`python/afb_bf_protocol/amend_rules.py`** — новая `editable_fields_for(ctx, fields=...)`: какие поля матрицы редактируемы в текущей фазе/статусе без пробного сравнения — нужна public-проектору AFB для `dealDetail.editable_fields`.
- Исправлен баг `ts/tools/generate-models.mjs`: `$defs`-алиас на корень другого файла целиком (без фрагмента) собирал битый ключ типа — обойдено прямым `$ref`.
- **Перегенерировано**: `taxonomy.py` / `MESSAGES.md` / `ts/src/*` / `models_generated.py` / schemas mirror.
- **Версии**: bump до `2.1.3` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

Бэкенд/фронтенд AFB для этой миграции — отдельно, вне тегов протокола; capability `afbws.deal.channel.v1` пока нигде не рекламируется (backend `BACKEND_SUPPORTED_CAPABILITIES` её не содержит) — включение отложено до завершения фронтенд-части и офлайн-миграции `state/deals/**/*.yaml`.

## v2.1.2 — 2026-07-27

PATCH (по явному решению релиза; формально новый тип сообщения — MINOR): канонический NACK на `broker.*` команды — `broker.error`. Обратно совместимо: старые BF могут по-прежнему слать `deal.rejected` на broker-команды; потребители принимают оба типа на переходный период.

- **`spec/schemas/payloads/broker.error.json`** (новый) — required `code`, `command_type`; optional `message`, `at`. Без `deal_id`.
- **`spec/asyncapi.yaml`** — сообщение `broker.error` (user/bf2afb), канал + `receiveFromBf`.
- **`docs/PROTOCOL.md` §4.5** — ошибка любой `broker.*` → `broker.error`.
- **`examples/broker.error.json`** — подписанный пример (`broker_disconnected` / `broker.get_account`).
- **Перегенерировано**: `taxonomy.py` / `MESSAGES.md` / `ts/src/*` / `models_generated.py` / schemas mirror.
- **Версии**: bump до `2.1.2` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.1.1 — 2026-07-26

PATCH: часть фазы A1 сепарации торгового плана и сделки (AFB) — новая статусная модель `afb.tradeplan.v1/v2` и переопределение семантики `tradeplan/sync`-пуша. Эти схемы AFB-стороннего фронтенд↔бэкенд взаимодействия (`tradeplan.*` никогда не пересекают канал AFB↔BF), поэтому изменение не затрагивает провод и BF не обновляет пин.

- **`spec/schemas/tradeplan.v1.json`, `spec/schemas/tradeplan.v2.json`** — `status.enum`: `["new","active","published","closed","expired"]` → `["draft","published","completed","archived"]` (несовместимое сужение набора значений поля, которое никогда не пересекает AFB↔BF — по правилам версионирования расширения, специфичные для связки фронтенд↔бэкенд AFB, это PATCH). Добавлены `archived_at` (метка ручной архивации) и `instrument_missing` (не персистится; накладывается AFB при выдаче списка планов, если тикер отсутствует в справочнике securities — раньше для этого перегружался статус `expired`, которого больше нет).
- **`spec/schemas/afbws/tradeplan.channel.v1.json`** — добавлена пара `afbws.tradeplan.archive.request.v1`/`afbws.tradeplan.archive.response.v1` (ручная архивация плана, гейтуется живыми сделками). Переопределена семантика `syncPush` (`afbws.tradeplan.sync.push.v1`): `items[]` теперь ДЕЛЬТА (upsert по `id`), а не снимок всего списка — синтаксис сообщения не изменился, обновлены только `title`/`description`. Полный список планов выдаёт только `afbws.tradeplan.list.request.v1`; удаление плана этим пушем не передаётся.
- **Перегенерировано**: `python/afb_bf_protocol/schemas/` (мирроринг), `ts/src/models.ts`.
- **Версии**: bump до `2.1.1` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.1.0 — 2026-07-25

MINOR: новый AFB-пушный фид датасетов MOEX/Algopack (`dataset.update`), резервный `dataset.subscribe`, `deal.signal` помечен deprecated. Обратно совместимое расширение протокола AFB↔BF — новые опциональные типы сообщений, ни один существующий формат не тронут.

Мотивация: у BF нет и не будет доступа к бирже/Algopack (токен привязан к IP AFB), поэтому dataset-ветка `condition.v1.json` не могла вычисляться на стороне BF. Прежняя схема — `deal.signal`, где AFB сам оценивал dataset-условие и слал разовый сигнал по факту срабатывания, — заменяется фидом снапшотов: AFB толкает демону актуальные срезы нужных датасетов, а BF вычисляет условие сам через общую `condition_semantics`, как и все прочие источники (price/indicator).

- **`spec/schemas/payloads/dataset.update.json`** (новый, `system`/`afb2bf`) — `datasets[]`: `dataset_id` (`positions`/`orders`/`hhi`/`trades` — без `volume`, он объявлен в `condition.v1.json`, но не вычисляется ни AFB, ни BF), `instrument` (`$ref` на `deal.v1.json#/$defs/instrument`, не дублируется), `as_of` (ISO-время среза на бирже), `stale_after_sec` (TTL, задаёт AFB), `current`/`previous` (словари «поле датасета → число»; `previous` опционален, нужен только cross-операторам). Snapshot-семантика: каждый `dataset.update` несёт **полный** набор записей для данного BF, получатель **замещает** кэш целиком (replace-all, не merge); пустой массив — валиден, означает «ничего не нужно».
- **`spec/schemas/payloads/dataset.subscribe.json`** (новый, `system`/`bf2afb`) — **RESERVED, не реализовано**: зарезервированная возможность BF запросить у AFB дополнительную подписку на датасет; сейчас AFB сам выводит потребность из условий опубликованных сделок, BF ничего не отправляет, AFB не обязан обрабатывать. Фикстура не создавалась.
- **`spec/asyncapi.yaml`** — добавлены каналы/операции/`components.messages` для `dataset_update` (`sendToBf`) и `dataset_subscribe` (`receiveFromBf`); `deal_signal` помечен тегом `deprecated`, описание обновлено: «DEPRECATED: superseded by the dataset.update feed (BF evaluates dataset conditions itself); kept for wire compatibility, no longer sent by AFB» (тип не удалён — удаление типа является MAJOR и запрещено по умолчанию).
- **`docs/PROTOCOL.md`** — новый §16 «Dataset feed (`dataset.update` / `dataset.subscribe`)»: назначение, кто определяет потребность (AFB — из условий опубликованных сделок, все ноги entry/stop_loss/take_profit, обе стороны сравнения), snapshot-семантика, staleness (`now <= as_of + stale_after_sec`, иначе данные считаются отсутствующими и условие даёт `false`; сделка при этом не ставится на паузу, оценка возобновляется автоматически при свежих данных), `current`/`previous` и cross-операторы, ключевание по `instrument` (AFB сам резолвит биржевую номенклатуру, например futures-позиции ключуются базовым активом, а не кодом контракта), текущая/планируемая частота обновления биржи (без хардкода на BF — TTL приходит в сообщении), `dataset.subscribe`. §4.4 и таблица в §12 приведены в соответствие (deprecated `deal.signal`; dataset-условия вычисляет BF по данным фида, `volume` по-прежнему не поддержан).
- **`examples/_payloads/dataset.update.json`** — новый пример (позиции по фьючерсу с `previous`, `hhi` без `previous`); `python -m afb_bf_protocol.tools.make_fixtures` пересобрал подписанный `examples/dataset.update.json`.
- **Перегенерировано**: `python/afb_bf_protocol/taxonomy.py`, `docs/MESSAGES.md`, `python/afb_bf_protocol/schemas/` (мирроринг), `ts/src/taxonomy.ts`/`ts/src/index.ts`, `ts/src/models.ts`, `python/afb_bf_protocol/models_generated.py`.
- **Версии**: bump до `2.1.0` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`. Версия провода (`afb.execution.v1`) не менялась.

## v2.0.10 — 2026-07-23

PATCH: `deal.report` — `fills[]` переведены на trade-based формат (один элемент на брокерский трейд, а не на ордер), удалены `fills[].commission` и блок `summary` целиком. Wire AFB↔BF не тронут семантически — только сужение формата уже нетребуемых полей.

Мотивация: у Финама `SubscribeTrades` даёт по несколько трейдов на один ордер (BF раньше агрегировал только первый); `summary` (`entry/exit_avg_price`, `realized_pnl`, `total_commission`) почти всегда приходил `null`-ами — расчёт реализованной прибыли переносится на AFB (леджер по фактам исполнения, средневзвешенная цена входа), справочное сверочное значение теперь берётся из `position.closed.realized_pnl`. Комиссии — вне скоупа.

- **`spec/schemas/payloads/deal.report.json`** — в `fills[]` item добавлено опциональное `trade_id` (**не** в `required`: старые BF, ещё не персистящие трейды, продолжают присылать payload без него — толерантность к разнородному парку); удалено `fills[].commission`; удалён блок `summary` из `properties` целиком; обновлены описания (`fills` — trade-based, у Финама N трейдов на ордер → N элементов; top-level `description` фиксирует, что `summary` удалён как не имевший потребителей).
- **Обоснование PATCH, а не MAJOR**: `summary` никогда не входил в `required`, схема несёт `additionalProperties: true` — старый payload (с `summary`/`commission`) валиден против новой схемы, новый payload (с `trade_id`, без них) валиден против старой. Двусторонняя валидность подтверждена явной формальной проверкой (`test_fixtures_schema.py`, `test_equivalence.py`), реальных потребителей `summary`/`commission` не найдено (правятся в AFB тем же релизным шагом: ридер `service.py` и фронтовый `dealReportCommission`).
- **`examples/_payloads/deal.report.json`** — фикстура приведена к новому формату: `fills[]` несёт `trade_id` (синтетический `synth-{order_id}`, у примера цена ещё `null` — до-B1-фолбэк арена-сделка), `commission`/`summary` убраны.
- **Перегенерировано**: `python/afb_bf_protocol/schemas/` (мирроринг), `python/afb_bf_protocol/models_generated.py` (`Fill.trade_id`, тип `Summary` исчез), `ts/src/models.ts` (аналогично), `examples/deal.report.json` (пересобранный подписанный конверт). `taxonomy.py`/`docs/MESSAGES.md`/`capabilities.py` не изменились — набор типов сообщений не тронут.
- **Версии**: bump до `2.0.10` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`.

## v2.0.9 — 2026-07-23

PATCH: новый `conditionNode` источник `immediate` — явный вход/условие «по рыночной цене», без ценового уровня. Обратно совместимое расширение вокабуляра (условие AFB↔BF). Прежний sentinel (`price`/`touch`-или-`above` против нулевой константы, `TradeService._normalize_market_entry_event`) по-прежнему принимается на чтение бессрочно — уже сохранённые сделки/тредплены в этом виде не мигрируют.

Мотивация: `right.const == 0` — не цена, а маркер отсутствия уровня; читать его как цену молча ломало риск-сайзинг (`deal-d90e-4c2d-be3d`: BF трактовал 0 как ценовой уровень, `resolve_lots` падал с `SizingError`, вход не размещался часами без единого сигнала). Новый источник убирает необходимость угадывать интент по нулю — `left.source == "immediate"` читается напрямую, `op`/`right` остаются пустыми заглушками ради структурной совместимости `oneOf`, их значение не имеет смысла и не должно читаться.

- **`spec/schemas/condition.v1.json`** — новый `$defs.immediateExpr` (`{source: "immediate"}`) и шестая ветка `oneOf` в `conditionNode`: `left` — `immediateExpr`, `op` зафиксирован как `"above"` (заглушка), `right` — `rightConst` (заглушка), `timeframe` запрещён. Существующие пять веток не тронуты — `oneOf` остаётся однозначным по `left.source`. Роль (только `entry`, не `stop_loss`/`take_profit`) и запрет `duration` — на уровне потребителей (`protocol/validation.py` на стороне BF), не схемы, как и для прочих условий, зависящих от того, где узел расположен.
- **`spec/schemas/deal.v1.json`** — собственный (замороженный) `conditionNode.left.source` расширен с `const: "price"` до `enum: ["price", "immediate"]`. `op`/`required` не менялись.
- **`python/afb_bf_protocol/condition_semantics.py`** — новая `IMMEDIATE_OPS = {"above"}`, `OPS_BY_SOURCE["immediate"]`, функция `evaluate_immediate(cur) -> bool` (`cur is not None and cur > 0`) — единая точка истины для BF (`plan_engine.conditions`) и AFB (виртуальный/бумажный движок, `trade/virtual/conditions.py`), как и у остальных операторов.
- **Перегенерировано**: `python/afb_bf_protocol/schemas/` (мирроринг), `python/afb_bf_protocol/models_generated.py`, `ts/src/models.ts` (новый `ConditionNode6`/`DealV2ConditionNode6` и т.п.). `taxonomy.py`/`docs/MESSAGES.md`/`capabilities.py` не изменились — набор типов сообщений не тронут.
- **Версии**: bump до `2.0.9` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`.

## v2.0.8 — 2026-07-21

PATCH: `link.list` optional `scope` (`usable`|`admin`) to separate widget working accounts from manager admin inventory; drop `allowed_roles` from link admin / connector record. Wire AFB↔BF не затронут.

- **`link.channel.v1.json` `listRequest`** — optional `scope` (default `usable`): working ACL set vs full manager inventory.
- **`link.admin.v1.json` / `connector.record.v1.json`** — removed `allowed_roles`; ACL is `allowed_users` only.
- **Версии**: bump до `2.0.8`.

## v2.0.7 — 2026-07-21

PATCH: cleanup link connector fields — drop `display_name`, shared `setInputShared` for user/admin, optional `description`. Wire AFB↔BF не затронут.

- **`spec/schemas/afbws/bf_registry_entry.v1.json`** — убран `display_name` (больше не required).
- **`spec/schemas/afbws/link.user.v1.json`** — опциональный `description` в `sharedFields`; новый `$defs/setInputShared` (`bf_id`, `name`, `enabled`, `description`, `dry_run`, `execution_policy`); user `setInput` = `allOf` shared + `required: [bf_id]` + `unevaluatedProperties: false`.
- **`spec/schemas/afbws/link.admin.v1.json`** — admin `setInput` = `allOf` `setInputShared` + admin-extras (`broker`, `protocol`, `margin_trading`, ACL); без `display_name`.
- **Генератор**: `setInputShared` → `LinkSetInputShared` в TS/Python models.
- **Версии**: bump до `2.0.7`.

## v2.0.6 — 2026-07-21

PATCH: link health metadata (heartbeat freshness) + AFB-only informer-safe `notification.link.v1` for BF connectivity/runtime incidents/recoveries. Wire AFB↔BF не затронут.

- **`spec/schemas/afbws/link.status.v1.json`** — добавлены AFB-only поля `last_heartbeat_at`, `heartbeat_interval_sec`, `heartbeat_stale` для корректного badge/tooltip рендеринга и stale-детектации в AFB.
- **Новая схема** `spec/schemas/notification.link.v1.json` (`afb.notification.link.v1`) — MQTT-уведомление информера (Telegram/email) для событий: `link.disconnected`, `link.recovered`, `broker.degraded`/`broker.recovered`, `daemon.suspended`/`daemon.recovered`.
- **Examples**: `examples/notifications/link.degrade.json`, `link.disconnect.json`, `link.recover.json`.
- **Валидация/генерация**:
  - `python/afb_bf_protocol/payload_validation.py` + unit tests: поддержка `afb.notification.link.v1`.
  - `ts/tools/generate-models.mjs`: добавлен мэппинг `notification.link.v1.json` → `NotificationLinkV1`.
  - Перегенерированы `python/afb_bf_protocol/models_generated.py` и `ts/src/models.ts`.
- **Версии**: bump до `2.0.6` в `package.json`, `python/pyproject.toml`, `python/afb_bf_protocol/version.py`, `spec/asyncapi.yaml`.

## v2.0.5 — 2026-07-20

PATCH: план `gp-channel-migration`, протокол-часть — строгий канонический `afb.gp.v1` (графические примитивы графика) и schema-first канал `afbws.gp.channel.v1`, замена legacy bulk `settings/get_primitives`+`set_primitives`. AFB-only расширение вне `spec/asyncapi.yaml`, wire `afb.execution.v1` не тронут, BF не затронут. Backend/frontend-реализация — отдельные этапы плана, ещё не начаты.

- **`spec/schemas/gp.v1.json`** — продвигает запаркованный `spec/schemas/draft/primitive.v1.json` (удалён) в строгую сущность: обязательные `schema`/`id`/`ticker`/`kind`/`start`, `additionalProperties: false`. `ticker` — явное поле (раньше был ключом словаря `settings.primitives[secid][]`, у самого примитива его не было) — нужен для плоских `get(id)`/`list(ticker)`. Условные правила через `allOf`+`if/then/else`: `stop` обязателен для `zone`/`ruler`, запрещён для остальных; `text` (≤160 симв.) допустим только для `note`, для всех прочих — запрещён. `used_in_tradeplans` отсутствует и отвергается `additionalProperties: false` — это вычисляемые backend-данные, никогда не часть wire-сущности.
- **`spec/schemas/afbws/gp.channel.v1.json`** (`x-afbws-support-id: afbws.gp.channel.v1`) — тот же CRUD-набор, что у `alarm`: `get(id)`, `list()`/`list(ticker)`, `set(item)` (upsert по глобально уникальному `id` — перемещение примитива это обычный `set`, отдельной `move`-команды нет), `delete(id)`. Никаких bulk-set/usage/confirm команд — backend сам решает допустимость delete/move и отвечает типизированной ошибкой. `afbws.gp.error.response.v1.code` — закрытый `common.v1.json#/$defs/errorCode` (как у alarm/tradeplan, в отличие от открытого `link`-кода — существующий словарь `not_found`/`validation_error`/`conflict`/... уже покрывает нужды gp, расширять не потребовалось); `details` — новый `$defs/errorDetails` (`tradeplan_ids`, `deal_ids`, `locked_scopes`), заполняется только при `conflict`.
- `ts/tools/generate-models.mjs`: `namedRootSchemas()`/`NAMED_DEF_SCHEMAS` расширены именами новых типов (`GpV1`, `GpChannelV1Message`, `GpGetRequest`/`Response`, `GpListRequest`/`Response`, `GpSetRequest`/`Response`, `GpDeleteRequest`/`Response`, `GpErrorResponse`, `GpErrorDetails`); capability-константа `GP_CHANNEL_V1` — из `x-afbws-support-id`, экспортирована из `afb_bf_protocol/__init__.py` и TS `index.ts`. Известное ограничение генератора: `allOf`+`if/then/else` в `gp.v1.json` даёт TS-типу `GpV1` защитную `[k: string]: unknown` (json-schema-to-typescript не умеет точно вывести условные ветки в тип) — Python `TypedDict` (`models_generated.py`) сгенерирован точно, без этой особенности; фактическая строгая валидация на обеих сторонах не зависит от точности TS-типа.
- Legacy `settings/primitive.v1.json`/`settings/messages.v1.json` (запаркованы в `draft/`, шаблонизация settings заморожена) не трогали и не восстанавливали.
- PATCH: только новая `gp.v1.json` + `afbws/gp.channel.v1.json` и генератор; `spec/asyncapi.yaml` (кроме версии) и существующие канонические схемы не менялись. Тег не поставлен, пины потребителей (AFB/BF) не обновлены — по решению пользователя это отдельный шаг после ревью протокольной части.

## v2.0.4 — 2026-07-20

PATCH: план `link-channel-migration`, Фаза 1 (протокол) — schema-first канал `link` для управления и мониторинга BF-коннекторов, заменяющий legacy `connector`/`bfs`. AFB-only расширение вне `spec/asyncapi.yaml`, wire `afb.execution.v1` не тронут, BF не затронут.

- **`spec/schemas/afbws/link.user.v1.json`** — non-manager view конфигурации коннектора на общей базе `bf_registry_entry.v1.json` (как и `connector.record.v1.json`). Общие поля (`dry_run`, `margin_trading`, `execution_policy`, `paired`, `pairing_pending`, `pairing_expires_at`, `kind`, `editable`) объявлены один раз в `$defs/sharedFields` и переиспользуются `link.admin.v1.json` через `$ref`, а не дублируются — так две view-схемы не могут «разъехаться» независимо. `unevaluatedProperties: false` поверх `allOf`, а не дублирование `additionalProperties` по каждой ветке. Синтетический `virtual` — обычный экземпляр этой схемы с `kind: "virtual"`. Отдельный `$defs/setInput` — только `bf_id`/`dry_run`/`execution_policy`.
- **`spec/schemas/afbws/link.admin.v1.json`** — manager view: `$ref` на `link.user.v1.json#/$defs/sharedFields` + `allowed_roles`/`allowed_users`/`public_key_id`/`public_key_file`. Свой `$defs/setInput` — create/update набор (`bf_id` опущен → create). Ни один из view не несёт `connected`/`daemon`/session runtime — это отдельная `link.status.v1.json`. Никакого отдельного `link.common.v1.json` — общих `$defs`, которые требовали бы жёсткого перечисления, не заводили: `kind` — обычный inline-enum в `sharedFields`, коды ошибок ниже.
- **`spec/schemas/afbws/link.status.v1.json`** — runtime-only статус: `bf_id`, `connected`, `updated_at`, `daemon` (`null` либо `$ref` на `payloads/daemon.status.json`), `session` (`null` либо `account_id`+эффективный `dry_run`+`capabilities` — только то, что уже реально отдаёт `ExecutionService.accessible_bfs_map` сегодня; без надуманной `dry_run_afb`/`dry_run_bf`/`margin_trading*`-детализации — ни один из вариантов не используется и не планируется).
- **`spec/schemas/afbws/link.channel.v1.json`** (`x-afbws-support-id: afbws.link.channel.v1`) — `get`/`list` (без фильтров)/`set`/`delete` плюс отдельные `pair`/`restart` (оба требуют явный `id`, `restart` никогда не выбирает первый BF неявно); `setRequest.item` — `anyOf` (не `oneOf`: user- и admin-формы `setInput` не эксклюзивны структурно — ни одна не несёт дискриминирующего `schema`, `oneOf` ошибочно отклонял бы валидный минимальный payload как неоднозначный); типизированные ошибки `afbws.link.error.response.v1` — `code` открытая строка (`minLength: 1`), без строгого enum: жёсткая проверка вокабуляра не нужна, её обеспечивает бэкенд, а не схема; отдельные push `afbws.link.sync.push.v1` (конфиг), `afbws.link.status.sync.push.v1` (начальный снимок статусов) и `afbws.link.status.push.v1` (один изменившийся статус) — конфиг и статус никогда не смешиваются в одном push.
- Никаких полей `pairable`/`restartable` в user/admin view — избыточны рядом с явными `pair`/`restart` RPC, убраны на этапе ревью.
- Legacy `connector.*`/`bfs.registry.v1.json` не изменены и не удалены — deprecated-fallback до отдельной задачи по факту эксплуатации.
- `ts/tools/generate-models.mjs`: `namedRootSchemas()`/`NAMED_DEF_SCHEMAS` расширены именами новых типов (`LinkUserV1`, `LinkAdminV1`, `LinkStatusV1`, `LinkSharedFields`, `LinkEntity`, `LinkSetInput`, `LinkGetRequest`, `LinkSyncPush`, `LinkStatusPush` и т.д.); capability-константа `LINK_CHANNEL_V1` — из `x-afbws-support-id`, экспортирована из `afb_bf_protocol/__init__.py` и TS `index.ts`.
- PATCH: только новые `afbws/`-схемы и генератор; `spec/asyncapi.yaml` (кроме версии) и существующие канонические схемы не менялись.

## v2.0.3 — 2026-07-20

PATCH: Фаза 1 плана `entity-ws-migration` — канон и capability handshake для новых schema-first каналов `alarm`/`tradeplan` (frontend↔AFB-бэкенд, не пересекает AFB↔BF; BF не затронут и не обновляется).

- **`spec/schemas/afbws/common.v1.json`** — общие $defs: `requestId`, `errorCode`.
- **`spec/schemas/afbws/alarm.channel.v1.json`** (`x-afbws-support-id: afbws.alarm.channel.v1`) — get/list/set/delete request/response, typed `error.response`, `triggered.push` (замена `mail/alarms`) и `ack.request`/`ack.response` (замена `mail/ack`). Домен — существующий `afb.alarm.v1`, без изменений.
- **`spec/schemas/afbws/tradeplan.channel.v1.json`** (`x-afbws-support-id: afbws.tradeplan.channel.v1`) — get/list/set/delete, typed `error.response` (несёт `item` при конфликте delete), `sync.push` (замена `mail/plans`). `entity` — union `afb.tradeplan.v1`/`afb.tradeplan.v2`; v1 обёрнут `allOf` с обязательным `schema` (в каноне `tradeplan.v1.json` он опционален ради legacy-совместимости — здесь ужесточён только для нового канала). `amend_results[]` — новый `afbws.tradeplan.amend_result.v1`.
- Все сообщения новых каналов: обязательные `channel`+`schema` (`type` запрещён — маршрутизация только по ним), `additionalProperties: false`, request/response дополнительно требуют `request_id`; push-сообщения (`triggered.push`, `sync.push`) его не несут.
- **Capability-id константы**: новый генератор `collect_afbws_capability_ids()`/`render_capabilities()`/`render_capabilities_ts()` в `tools/generate.py` — сканирует `x-afbws-support-id` во всех `spec/schemas/afbws/*.json` и пишет `python/afb_bf_protocol/capabilities.py` + `ts/src/capabilities.ts` (реэкспортирован из `ts/src/index.ts`). Не смешивается с AsyncAPI `taxonomy.py`/`taxonomy.ts` (AFB↔BF).
- `ts/tools/generate-models.mjs`: `namedRootSchemas()`/`NAMED_DEF_SCHEMAS` расширены именами новых message-типов (`AlarmGetRequest`, `AlarmTriggeredPush`, `TradeplanEntity`, `TradeplanSyncPush` и т.д.).
- PATCH: только новые `afbws/`-схемы и генераторы; `spec/asyncapi.yaml` (кроме версии) и существующие `spec/schemas/*.json` канон не менялись.

## v2.0.1 — 2026-07-19

> **Note:** тег `v2.0.2` (типизация канала `settings`) отозван: схемы перенесены в
> `spec/schemas/draft/` и не входят в пакет/генерацию моделей. Актуальная версия
> пакета снова `2.0.1`.


PATCH: типизация четырёх каналов исполнения AFB↔фронтенд (`deal`, `connector`, `bfs`, `account`) — расширение вне `asyncapi.yaml`, wire `afb.execution.v1` не тронут, BF не затронут.

- **Python-типы**: новый генератор `models_generated.py` (TypedDict, `datamodel-code-generator`) — Python-зеркало `models.ts`, из того же сбандленного `spec/.generated/bundled-schema.json` (эфемерный, не коммитится), который пишет `ts/tools/generate-models.mjs`. Общие имена $defs совпадают между TS и Python. Гейтится наличием `datamodel-code-generator` (dev-dep) — при отсутствии тулзы или Node генерация тихо пропускается.
- **`spec/schemas/afbws/`** — новая конвенция (как `notification.*.v1.json`): схемы AFB-бэкенд↔AFB-фронтенд, никогда не пересекающие AFB↔BF:
  - `deal.event.v1.json`, `deal.pnl.v1.json`, `deal.record.v1.json` — три push-формата канала `deal`.
  - `bf_registry_entry.v1.json` — общий публичный минимум записи BF-коннектора (основа для `connector`/`bfs`).
  - `connector.record.v1.json`, `connector.list.v1.json` — записи канала `connector` (owner/manager-поля — опциональные, различаются по фактическому наполнению, не по дискриминанту).
  - `bfs.registry.v1.json` — push `registry` канала `bfs` (расширяет `bf_registry_entry.v1.json` рантайм-полями).
  - `account.snapshot.v1.json`, `account.orders.v1.json`, `account.catalog.v1.json`, `account.instrument.v1.json`, `account.events.v1.json` — фронтенд-вид канала `account`; `data` в первых четырёх намеренно оставлен как открытый объект (`additionalProperties: true`) — BF-payload там не схематизирован ни в одном другом месте, конвертировать в строгую форму значило бы придумывать несуществующий контракт.
- `ts/tools/generate-models.mjs`: `namedRootSchemas()`/`NAMED_DEF_SCHEMAS` расширены записями `afbws/*` для чистых имён экспортов (`DealEventPush`, `ConnectorRecord`, `BfsRegistryEntry`, `AccountSnapshotPush` и т.д.).
- `AFB/docs/API_TYPES_REGISTRY.md` — реестр типизации обновлён, все 4 канала помечены ✅/🚧 по факту миграции.
- PATCH: только новые `afbws/`-схемы и генератор, ничего в `spec/asyncapi.yaml`/`spec/schemas/*.json` (канон) не менялось.

## v2.0.0 — 2026-07-18

MAJOR (разрешение пользователя получено): репозиторий начинает поставлять сгенерированный TypeScript-пакет наравне с Python — `npm i github:Rolo837/AFB-BF-protocol#v2.0.0`, никакой публикации в npm registry. Версия провода `afb.execution.v1` не меняется — AFB и BF обновляются согласованно (правило «одна MAJOR»).

- **`ts/`** — новый TS-пакет: корневой `package.json` (`exports: ".", "./taxonomy", "./models"`), сгенерированные `ts/src/taxonomy.ts` (зеркало `taxonomy.py`) и `ts/src/models.ts` (домейн-модели из `spec/schemas/**/*.json` — `ts/tools/generate-models.mjs` бандлит все схемы в один граф `$defs` с детерминированными именами, так что общий поддефайн вроде `condition.v1.json`'s `priceExpr` объявляется один раз и переиспользуется во всех потребителях, а не дублируется). Всё генерируется через `afb-bf-protocol-generate` (Node — опциональная зависимость только для `models.ts`).
- MAJOR-содержимое — breaking-чистка из v1.16.0 (см. ниже): удалены `quoteExpr`, deprecated tick-операторы, `entry.order`, legacy `entry.side`, расширенный словарь `tradeplan.v1.direction`.
- Версия в **четырёх** файлах репозитория: `python/pyproject.toml`, `version.py`, `spec/asyncapi.yaml`, `package.json`. Пины потребителей — **пять** мест (+ `AFB/frontend/package.json`).

## v1.16.0 — 2026-07-18

Подготовительная чистка перед v2.0.0 (TypeScript-пакет): удаление deprecated-словаря условий и legacy-полей, исполняющее пометки «removal planned for v2.0.0», проставленные с v1.4.0/v1.11.0.

- **`condition.v1.json`**: удалены `quoteExpr` (`source: "quote"`) и `deprecatedTickScalarOp` (тиковые `crosses_above`/`crosses_below`/`crossing` на price без `timeframe`). Price-условия теперь поддерживают четыре оператора: `touch`, `above`/`below` (уровень), `breakout`/`breakdown`/`crossing` (свеча, требует `timeframe`). Indicator/dataset `scalarOp` (включая `crosses_above`/`crosses_below`/`crossing`) не затронут.
- **`deal.v1.json` / `deal.v2.json` / `tradeplan.v2.json`**: удалено `entry.order` (deprecated с v1.11.0, BF всегда игнорировал) и связанный `$defs.order`.
- **`deal.v1.json`**: удалены legacy `entry.side` (buy/sell) и корневой `anyOf`, допускавший `direction` опциональным — `direction` (long/short) теперь обязателен, единственный источник истины позиции.
- **`tradeplan.v1.json`**: `direction` сужен с переходного `["buy","long","sell","short"]` до `["long","short"]`.
- **`payloads/deal.accepted.json`**: удалено `entry_order_type` (deprecated с v1.11.0).
- `condition_semantics.py`, `amend_rules.py` — синхронизированы с канoном; убраны константы `DEPRECATED_PRICE_TICK_OPS`, `DEPRECATED_PRICE_OPS`, `DEPRECATED_QUOTE_OPS`.
- PATCH: только удаление уже помеченных deprecated-веток на согласованных с BF/AFB потребителях; версия провода не меняется. Формально удаление принимаемых полей несовместимо, но релиз выпускается как промежуточный шаг перед v2.0.0 осознанно (решение пользователя) — AFB и BF деплоятся согласованно.

## v1.14.1 — 2026-07-17

Опциональное поле `connector` на шаблонах торгового плана (AFB-side, не пересекает канал AFB↔BF).

- `tradeplan.v1.json` / `tradeplan.v2.json`: `connector` — непустая строка `bf_id` (реальный коннектор или `virtual`); отсутствует, если у пользователя нет capability `trade`/`virtual`.
- PATCH: расширение схем, не входящих в AsyncAPI wire.

## v1.14.0 — 2026-07-16

Уведомления о сделках в информер (MQTT `afb/deals/<user_id>`) + прокидывание времени события BF на провод.

- **Новая схема** `notification.deal.v1.json` (`afb.notification.deal.v1`) — MQTT-уведомление о сделке (триггер условия, выставление/исполнение ордера, изменение позиции, закрытие с фин. результатом) для демона informer. Не входит в AsyncAPI, не пересекает канал AFB↔BF — как и alarm-уведомления.
- **Переименование** `notification.alarm_triggered.v1.json` → `notification.alarm.v1.json` (`afb.notification.alarm_triggered.v1` → `afb.notification.alarm.v1`); состав полей не изменился. Это внутреннее переименование notification-схемы AFB (не пересекает канал AFB↔BF) — по новым правилам версионирования (см. `VERSIONING.md §2`) такие изменения относятся к PATCH-уровню.
- **MINOR-часть релиза**: опциональное поле `at` (ISO-время события, из журнала BF) добавлено в wire-схемы `spec/schemas/payloads/` (`condition.triggered`, `order.created`, `order.filled`, `deal.accepted`, `deal.rejected`, `deal.status_changed`, `deal.archived`, `deal.positions_synced`, `position.opened`, `deal.report`) — обратносовместимое добавление для существующих BF.
- **Правила версионирования ужесточены**: MAJOR запрещён без специальной команды пользователя; см. `CLAUDE.md`/`VERSIONING.md §2`.
- Примеры `examples/notifications/alarm_triggered.*.json` переименованы в `alarm.*.json`; добавлены `deal.order_executed.json`, `deal.close.json`.

## v1.13.3 — 2026-07-15

Уточнение семантики защитного времени (`duration`) для price `above`/`below`: BF измеряет реальные непрерывные секунды по monotonic clock (не счётчик monitor-тиков). Прогресс сбрасывается при `false`, gap'ах оценки, amend/pause/cancel и рестарте BF; не персистится. На проводе producer обязан отправлять `above`/`below` (UI `touch` преобразуется до компиляции); multi-leg с независимым `duration` на каждый leg разрешён протоколом.

- `condition.v1.json`: описание `$defs/duration` и ветки price level.
- `PROTOCOL.md` §12: формулировка «реальные непрерывные секунды».
- Регрессионные fixtures/тесты с `duration` на stop/entry.
- PATCH: только доки/описание/тесты существующего поля; версия провода не меняется.

## v1.13.2 — 2026-07-15

Фикс отображения условия аларма в MQTT `display.condition_text`: вместо «Выше, Ордера/delta 10000» — естественная фраза «Ордера/delta выше 10000» (субъект + оператор + правая часть).

- `alarm_display.condition_text` / `build_display`: шаблон `{subject} {op.lower()} {rhs}` для price / dataset / indicator.
- Примеры `examples/notifications/alarm_triggered.*.json` обновлены.
- PATCH: только текст `display`, схема и версия провода не меняются.

## v1.13.1 — 2026-07-14

Фикс: `tradeplan.v2.json` — черновая схема торгового плана — не была обновлена вместе с v1.13.0 и держала собственный локальный enum оператора `op` (не через `condition.v1.json`), из-за чего `op: "touch"` отклонялся с `deal_id`/`entries/0/condition/op` ошибкой при сохранении плана с явным касанием.

- `tradeplan.v2.json`: `"touch"` добавлен в enum `op` общего `$defs/tpConditionNode` (используется и для входа, и для стоп/тейк-легов через `$defs/tpExitList`); уточнено описание — цена всегда несёт явный `op`, `op` опущен принимается только для старых планов.
- Новый тест `test_v2_condition_op_accepts_all_six_price_ops_and_omitted` в `test_tradeplan_schema.py`.
- PATCH: довершает обратно совместимое изменение v1.13.0, версия провода не меняется.

## v1.13.0 — 2026-07-14

Явный оператор `touch` для price-условий — шестой полноценный оператор словаря `condition.v1.json`, наравне с `above`/`below`/`breakout`/`breakdown`/`crossing`. Раньше касание кодировалось только отсутствием `op`; теперь AFB всегда шлёт `op: "touch"` явно, а чтение без `op` остаётся валидным ради обратной совместимости со старыми сделками/планами.

- `condition.v1.json`: ветка «price touch» переименована из «price touch (legacy)», принимает `op` отсутствующим или равным `"touch"`; `alarm.v1.json` получил ту же правку и заодно отделил `price level operator` (`above`/`below`) от `price tick operator (deprecated)` (только `crosses_*`/тиковый `crossing`) — раньше они были ошибочно объединены под одним deprecated-заголовком.
- `condition_semantics.py`: новая константа `PRICE_TOUCH_OPS = {"touch"}`, добавлена в `OPS_BY_SOURCE["price"]`; docstring'и операторов дополнены исполнительной семантикой на стороне BF — `touch` исполняется лимитной заявкой, остальные пять price-операторов (`above`/`below`/`breakout`/`breakdown`/`crossing`) — рыночной.
- Никакой из шести price-операторов не считается deprecated/legacy — деприкейт остаётся только у тиковых `crosses_*`/`crossing` без `timeframe` и у `quote`-условий (`bid`/`ask`), как и раньше.
- MINOR: обратно совместимо (новое опциональное явное значение `op`), версия провода не меняется.

## v1.12.0 — 2026-07-14

Enrollment: пользовательская привязка ключей BF ↔ AFB поверх `ws://` без TLS (одноразовый пейринг-токен + HMAC-подтверждение обеих сторон), взамен ручного копирования ключей админом.

- Новые сообщения: `session.enroll_request` (bf2afb, self-signed proof-of-possession), `session.enroll_response` (afb2bf, подписан боевым ключом AFB), `session.reenroll_request` (afb2bf, инициирует перепривязку/ротацию).
- Новый модуль `afb_bf_protocol.enrollment`: генерация/парсинг пейринг-токена и строки привязки (`afbpair1_…`), вывод MAC-ключа, MAC для запроса/ответа, сравнение через `hmac.compare_digest`.
- `afb_bf_protocol.signing.key_fingerprint(pub)` — отпечаток ключа (первые 12 hex `sha256(SPKI DER)`), новый источник истины для `signature.key_id`; поля `keys.public_key_id` (BF) и `afb.key_id` (AFB) деприкируются в пользу вычисляемого отпечатка.
- MINOR: обратно совместимо, версия провода не меняется.

## v1.11.0 — 2026-07-13

Устранение диктата параметров ордера со стороны AFB — тип ордера, `time_in_force` и офсет лимитника теперь целиком решает BF, исходя из возможностей своего брокерского адаптера, а не из того, что прислала сделка.

- `deal.v1`/`deal.v2` `entry.order` и одноимённый леговый `order` в `tradeplan.v2` помечены `deprecated: true` (не удалены — старые сохранённые сделки и планы продолжают проходить валидацию).
- `deal.accepted.validation.entry_order_type` помечен `deprecated: true` — BF больше не эхо́ит запрошенный тип ордера.
- `daemon.capabilities.time_in_force` теперь строгий enum `["day", "gtc", "ioc"]` (домен вместо произвольной строки); `ioc` добавлен для брокеров без поля time_in_force в API (например, REST-API Finam Arena — исключительно рыночные заявки).
- `amend_rules._entry_triggers`: семантическое поле `entry` в матрице допустимости правок сузилось до `condition` — устаревший `order`-блок в сторедже больше не может вызвать ложное «entry изменилось» при amend.
- MINOR: обратно совместимо, физическое удаление поля — в будущем MAJOR-релизе.

## v1.10.0 — 2026-07-12

- `session.hello` получил опциональный `margin_trading`; `session.hello_ack` — `margin_trading`/`margin_trading_afb`/`margin_trading_bf`, по аналогии с уже существующей тройкой `dry_run`-полей. Позволяет AFB переопределять режим маржинальной торговли BF-коннектора на сессию, не переписывая YAML-конфиг BF.
- Задокументировано фактическое поле `accepted_protocol` в `hello_ack` (схема раньше перечисляла только `protocol`).

## v1.9.0 — 2026-07-10

- Новое событие `broker.position_ledger` (bf→afb, unsolicited push, по аналогии с `broker.account`/`broker.orders`): экспонирует AFB долгоживущий леджер объёма на уровне символа, не привязанного ни к одной конкретной сделке (излишек/внешнее закрытие). Заменяет прежний подход BF с пометкой отдельных сделок как orphaned при position_mismatch — теперь это symbol-level reconcile.

## v1.8.0 — 2026-07-09 *(коммит есть в истории, git-тег не создавался)*

- Опциональные поля в `execution_policy` (общий `executionPolicy`-def `deal.v1`/`deal.v2`): `execution_mode` (`client`/`hybrid`/`server`, `server` зарезервирован) и `backstop`-оверрайды (`offset_steps`, `stop_price`, `max_loss_steps`, `take_profit` зарезервирован).
- `deal_state.v2` `order` получил роль `backstop`, статусы `watching`/`expired`, поля `stop_price`/`broker_order_id`.
- `daemon.capabilities` получил `features.execution_modes`.
- Основа для гибридной серверной SLTP-защиты (см. `BF/docs/RESILIENCE.md`, Фаза 3). Все изменения опциональны/аддитивны — MINOR.

## v1.7.2 — 2026-07-07

- Новая схема `afb.notification.alarm_triggered.v1` для MQTT-уведомлений информера — payload с уже отрендеренными строками отображения, `validate_notification()`, примеры.

## v1.7.1 — 2026-07-07

Технический повторный тег на тот же коммит, что и `v1.7.0` — изменений в содержимом нет.

## v1.7.0 — 2026-07-07

- BF Фаза 2 (эскалация/алертинг): `session.heartbeat` получил опциональный `health` (overall + points), `daemon.status` — опциональные `severity`/`health`/`changes`; `daemon_status` помечен как persisted, чтобы переходы автоматически попадали в event journal BF.

## v1.6.0 — 2026-07-07

- Формализованы включающие (inclusive) операторы цены above/below, опциональная BF-only `duration` для условий, обязательное поле `field` для dataset-условий; убрано поле `price` из wire-формы условия.

## v1.5.0 — 2026-07-06

- Задокументирован `timeframe`, который AFB уже отправлял на indicator-ветках `conditionNode.op` (раньше проходил только через открытые `additionalProperties`).
- `deal.accepted.broker_sizing` получил `estimated: boolean` для превью indicator-based sizing.
- `daemon.capabilities.market_data.timeframes` — чтобы AFB мог валидировать таймфреймы условий против того, что реально поддерживает конкретный экземпляр BF.

## v1.4.0 — 2026-07-05

- Общий словарь условий вынесен в отдельную схему `condition.v1.json` (price/quote/indicator/dataset expressions, 5 операторов сравнения) — теперь на неё ссылаются `deal.v2`, `tradeplan.v2` и новая `afb.alarm.v1`.
- Цена получила `touch` (без `op` — уровень пересечён между prev/cur) и свечные операторы (`breakout`/`breakdown`/`crossing`, оцениваются только на последней закрытой свече нужного таймфрейма); legacy тиковые price/quote операторы оставлены, но помечены deprecated (удаление планировалось на v2.0.0).
- `condition_semantics.py` стал единственным эталонным вычислителем условий (`evaluate_touch`/`evaluate_scalar_op`/`evaluate_candle_op`) для всех трёх потребителей (алармы, торговые планы, сделки); заодно исправлен подтверждённый пограничный баг пропуска crossing, начинающегося ровно с `prev == ref`.
- Новая `afb.alarm.v1.json` заменяет плоскую legacy-форму алармов AFB (`condition_type`/`trigger_type`/`value_type`/`value`/`value_ref`, `break_up`/`break_down`) тем же `conditionNode`; маппинг legacy→v1 — `docs/PROTOCOL.md` §11.

## v1.3.1 — 2026-07-02

- Косметическая перестановка полей в `afb.tradeplan.v1`/`v2` (id, ticker, status, direction, schema, ...) для читаемости — без изменений валидации или wire-поведения.

## v1.3.0 — 2026-07-02

База для торговых планов и сделок схемы v2:

- `deal.v1`: `conditionNode.left` ограничен `price/last` (было `price/quote/indicator/dataset`).
- `deal.v2`: собственный `conditionNode` (больше не `$ref` на v1) — матрица пар left/right (price/quote — только const, indicator/dataset — const или выражение того же рода).
- `deal.v2`/`tradeplan.v2`: убрано поле `side` у элементов `entry`/`entries` (список независимых buy/sell-плечей не имеет смысла для одной сделки); добавлено обязательное деал-уровневое `direction: long|short`.
- `deal.v1`/`tradeplan.v1`: переходная поддержка обоих словарей направления — `entry.side` (buy/sell) опционален при наличии корневого `direction` (long/short); `tradeplan.v1.direction` принимает `buy`/`long`/`sell`/`short`.
- Новые схемы `afb.tradeplan.v1`/`v2` (AFB-сторонние, не сообщения протокола) — формализация текущего формата торгового плана и целевого формата v2.
- Схемы упакованы в `afb_bf_protocol/schemas/` (генерируются из `spec/schemas/`) и валидируются в рантайме новым модулем `payload_validation` (`validate_deal`, `validate_tradeplan`) под extra `[validation]`.

## v1.2.0 — 2026-07-01

- `deal.snapshot` (reconcile-снимок bf→afb) теперь несёт не только агрегат `observed.position.{qty,avg_price}`, но и полный список набранных позиций `positions[]` (`{symbol, quantity, average_price, updated_at}`) по каждому символу — без этого AFB после reconcile оставлял позиции пустыми, и фоновый расчёт нереализованного P&L не имел данных.
- Заодно сведены рассинхронизировавшиеся версии (asyncapi/`__version__`/pyproject) к единой `1.2.0`.

## v1.1.4 — 2026-07-01

- `session.resync_request`/`session.resync_response` задокументированы в каноническом формате `{deals: {deal_id: {revision, status, execution_phase, archived}}}`; старые поля (`deal_revisions`, `deal_statuses`, `active_deal_ids`, `deal_archived`) помечены legacy.

## v1.1.3 — 2026-07-01

- Новый тип сообщения `deal.snapshot` (bf→afb, не хранится) — снимок состояния сделки по запросу (`status`, `execution_phase`, `observed`); BF отправляет его в ответ на `deal.operation op=reconcile`.

## v1.1.2 — 2026-06-30

- Исправление: `DealState.from_dict` теперь при пустом корневом `owner_user_id` подставляет значение из вложенной структуры сделки (backfill), а не оставляет поле пустым.

## v1.1.1 — 2026-06-29

- Уточнение матрицы допустимых правок сделки: sizing больше нельзя менять после входа в позицию вообще (было — «храповик», можно только вверх). Теперь `sizing` редактируется лишь до входа (`awaiting_entry`/`entry_working`), в `holding`/`exit_working` запрещено (`reason: size_immutable_after_entry`).

## v1.1.0 — 2026-06-29

- Механизм правки уже опубликованной/активной сделки (`deal.amend`) с жёстким гейтом по фазе исполнения: `amend_rules.evaluate_amend(old, new, ctx)` — матрица «поле × фаза», единая для AFB и BF. Вход меняется только до входа в позицию; SL/TP двигаются почти всю жизнь сделки.

## v1.0.2 — 2026-06-27

- Только подъём версии пакета (PATCH); формат провода не менялся.

## v1.0.1 — 2026-06-26

- `envelope.signing_string_parts(...)` — единый источник формата строки для подписи.
- `DealState` — каноничное супермножество состояния сделки (`observed`, `to_resync_payload`) с настраиваемым провайдером времени `set_now_iso()`.

## v1.0.0 — 2026-06-26

Первый релиз: AsyncAPI-спека (`spec/asyncapi.yaml` + `spec/schemas/`), Python-пакет `afb_bf_protocol` (конверт, подпись Ed25519, таксономия сообщений), подписанные fixtures.

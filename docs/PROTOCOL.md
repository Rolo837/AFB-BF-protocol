# Протокол взаимодействия AFB ↔ BF (afb.execution.v1)

## Обзор

**AFB** (OMS, сервер) — хранит сделки, принимает WS-подключения от BF.  
**BF** (Belphegor, исполнитель) — подключается к AFB, исполняет сделки через брокерский API.

Каждое сообщение — подписанный JSON-конверт (`spec/schemas/envelope.json`, подпись Ed25519).
Транспорт: WebSocket, BF подключается к AFB на `ws://<host>/bf/v1`.

Единицы цены во всех сообщениях — см. [«Единицы цены»](#единицы-цены).

---

## Единицы цены

Это единственное описание единиц цены протокола: в описаниях полей схем единицы не пишутся.

- Во всех сообщениях BF↔AFB цена облигации — в % номинала (как котирует биржа), прочих бумаг — в деньгах за штуку в валюте инструмента; цена фьючерса — как котирует биржа (в пунктах, в деньги не пересчитывается).
- Ни BF, ни AFB при передаче и хранении цену не пересчитывают.
- AFB переводит цену облигации в деньги только при записи в журнал счёта.
- Правило распространяется и на данные брокера, которые AFB передаёт фронту в `afbws.account.broker.v2`: `snapshot.positions`, `snapshot.orders`, `diff.positions[].paper_avg_price` / `broker_avg_price` (по облигации — в %) и факты `unmatched[]`.

Журнальные поля канала `account` v2 (`accountOp.price`, `reconcile.positions[].avg_price`, позиции снимка счёта) — это журнал, он в деньгах, и правило их не касается.

## 1. Начальное рукопожатие (Handshake)

```mermaid
sequenceDiagram
    participant BF
    participant AFB

    BF->>AFB: WS connect → /bf/v1
    BF->>AFB: session.hello
    note right of BF: bf_id, protocol, nonce,<br/>version, dry_run, margin_trading,<br/>heartbeat_interval_sec

    AFB->>BF: session.hello_ack
    note left of AFB: server_nonce, heartbeat_interval_sec<br/>(clamped), protocol, dry_run,<br/>margin_trading

    BF->>AFB: session.resync_request
    note right of BF: deal_revisions {deal_id: revision},<br/>deal_statuses {deal_id: status},<br/>deal_archived {deal_id: reason}

    AFB->>BF: session.resync_response
    note left of AFB: deal_revisions {deal_id: revision},<br/>deal_statuses {deal_id: status}<br/>(только активные сделки)

    alt Есть сделки для отправки BF
        AFB->>BF: deal.publish  (для каждой новой/изменённой сделки)
        BF->>AFB: deal.accepted {command_type: "deal.publish", binding, broker_instrument, broker_sizing}
    end

    alt Есть сделки для синхронизации статуса
        AFB->>BF: deal.operation {operations: [{deal_id, status, revision}]}
        BF->>AFB: deal.accepted {command_type: "deal.operation"}
    end

    alt BF сообщил об архивных сделках (deal_archived)
        AFB-->>AFB: асинхронно архивирует сделки из deal_archived
    end

    loop Heartbeat (каждые heartbeat_interval_sec секунд)
        BF->>AFB: session.heartbeat {bf_id, broker_connected}
    end
```

### Детали шагов

| Шаг | Отправитель | Тип | Ключевые поля payload |
|-----|-------------|-----|-----------------------|
| 1 | BF | `session.hello` | `bf_id`, `protocol`, `nonce`, `dry_run`, `margin_trading`, `heartbeat_interval_sec` |
| 2 | AFB | `session.hello_ack` | `server_nonce`, `heartbeat_interval_sec` (нормализованный), `dry_run`, `margin_trading` |
| 3 | BF | `session.resync_request` | `deal_revisions`, `deal_statuses`, `deal_archived` |
| 4 | AFB | `session.resync_response` | `deal_revisions`, `deal_statuses` (только активные) |
| 5+ | AFB | `deal.publish` / `deal.operation` | при необходимости досинхронизации |

`dry_run`/`margin_trading` в `session.hello` — собственные (конфигурационные) значения BF. AFB-реестр (`trading_bf.yaml`) хранит для каждого коннектора `Optional[bool]` override: если задан — AFB замещает значение BF на всю сессию (уходит в соответствующее поле `hello_ack`); если не задан (`null`) — действует значение BF из `hello`. Ни dry_run, ни margin_trading никогда не перезаписывают yaml-конфиг BF — override живёт только в рамках текущей сессии AFB↔BF. (Начиная с v1.10.0; до этого `dry_run` в `hello_ack` был `dry_run_afb OR dry_run_bf`, а `margin_trading` на проводе отсутствовал.)

`heartbeat_interval_sec` в `session.hello` — предложение BF (обычно `afb.heartbeat_sec` из конфига демона). AFB нормализует значение в диапазон `connector_defaults.heartbeat_interval_min`/`heartbeat_interval_max` (`trading.yaml`, по умолчанию 15–300) и возвращает нормализованный интервал в `session.hello_ack.heartbeat_interval_sec`. BF обязан использовать это значение для периода `session.heartbeat`. Если поле отсутствует в `hello` (старый BF), AFB подставляет fallback `trading.yaml: heartbeat_interval_sec`. Поля `dry_run_afb`/`dry_run_bf`/`margin_trading_afb`/`margin_trading_bf` в `hello_ack` помечены `deprecated` — потребители должны читать только эффективные `dry_run`/`margin_trading`.

### Отказ рукопожатия: close-коды

`session.hello_ack` — только «успешный» ответ, отдельного payload-сообщения
для отказа в протоколе нет. Отказ на шаге 1-2 AFB сигнализирует голым
WebSocket close (без прикладного конверта, до `hello_ack`) — BF обязан
разбирать код закрытия в основном цикле переподключения, а не считать любой
обрыв транзиентной сетевой ошибкой:

| Код | Причина | Ожидаемая реакция BF |
|-----|---------|----------------------|
| `4000` | Неверный первый фрейм (не `session.hello`) или `bf_id` mismatch | Штатный reconnect (`afb.reconnect_sec`) — вероятно баг клиента, но не обязательно постоянный |
| `4003` | `bf_id` неизвестен реестру AFB **или** коннектор выключен (`enabled: false`) | Не ретраить в штатном темпе — это осознанное административное действие. Уйти в длинный backoff (`afb.disabled_reconnect_sec`, по умолчанию 300s) и не спамить лог на каждой попытке |
| `4004` | Отказ на `session.enroll_request` (см. §14.5, шаг 5) | Не относится к `session.hello` — обрабатывается отдельно в enrollment-flow |
| `4008` | AFB не дождался первого сообщения (`HANDSHAKE_TIMEOUT_SEC=15`) | Штатный reconnect |

Код 4003 передаётся транспортно (WS close code), а не полем payload — при
разборе в `websockets`-клиенте это `ConnectionClosed.rcvd.code`. AFB также
пишет причину (`"not_registered"`/`"disabled"`) в свой локальный
аудит-лог (`storage.append_event`) — это диагностика для AFB, не часть
контракта с BF.

---

## 2. Resync: алгоритм выравнивания инвентаря

BF посылает `session.resync_request` после каждого переподключения.

```
deal_revisions  — {deal_id: revision}  все активные сделки на BF
deal_statuses   — {deal_id: status}    статусы активных сделок на BF
deal_archived   — {deal_id: reason}    сделки, заархивированные на BF
                                        пока не было связи с AFB
```

AFB сравнивает инвентарь BF с хранилищем и принимает решение для каждой сделки:

| Условие | Действие AFB |
|---------|--------------|
| Сделка есть на BF, нет в AFB | `none` — BF ведёт её самостоятельно |
| Ревизия и статус совпадают | `none` — синхронизировано |
| Статус отличается, ревизия совпадает | `status_sync` → `deal.operation` |
| Ревизия отличается, BF-статус `published`/`cancelled` | `publish` → `deal.publish` |
| Ревизия отличается, BF-статус активный/паузированный | `ignore_unsafe_revision` — не трогаем |
| deal_id присутствует в `deal_archived` | исключается из resync_response, архивируется на AFB |

**Терминальный статус принадлежит BF.** Если у BF сделка `closed`/`cancelled`/`orphaned`, а у AFB статус другой (AFB пропустил закрытие при разрыве связи), AFB **не** выравнивает BF своим статусом (`deal.operation{status}`/`deal.resync`/`deal.publish` не отправляются), а BF отвечает на такую команду настоящим `deal.status_changed`. Исключение — перевыпуск (`publishing`/`draft` у AFB). Содержимое определения и пропущенные события исполнения выравниваются полями `definition_hash`/`deal_seq` — см. §19.

---

## 3. Жизненный цикл сделки

```mermaid
stateDiagram-v2
    [*] --> publishing : AFB создаёт сделку
    publishing --> published : deal.accepted (deal.publish)
    publishing --> cancelled : deal.rejected

    published --> active : deal.operation activate
    published --> waiting_external_signal : deal.operation activate (внешний сигнал)
    waiting_external_signal --> active : deal.signal

    active --> paused : deal.operation pause
    paused --> active : deal.operation resume
    active --> closed : закрытие позиции
    active --> cancelled : deal.operation cancel
    paused --> cancelled : deal.operation cancel
    active --> orphaned : потеря привязки
    paused --> orphaned : потеря привязки

    closed --> [*]
    cancelled --> [*]
    orphaned --> [*]
    published --> [*] : deal.archived (no_binding)
    active --> [*] : deal.archived (instrument_delisted)
```

### Статусы

| Статус | Где | Значение |
|--------|-----|----------|
| `publishing` | AFB | сделка создана, ожидаем принятия BF |
| `published` | BF/AFB | BF принял, ждёт активации |
| `waiting_external_signal` | BF/AFB | ждёт внешнего сигнала на вход |
| `active` | BF/AFB | сделка активна, BF исполняет |
| `paused` | BF/AFB | исполнение приостановлено |
| `closed` | BF/AFB | позиция закрыта штатно |
| `cancelled` | BF/AFB | сделка отменена |
| `orphaned` | BF/AFB | потеряна брокерская привязка |

---

## 4. Команды AFB → BF и ответы BF

### 4.1 `deal.publish` — публикация сделки

**AFB → BF:**
```json
{ "deal": { /* afb.deal.v2 */ } }
```

**Инструмент и `broker_symbol`.** BF не держит собственного каталога инструментов: он находит инструмент у брокера **только** по непрозрачному локатору — `binding.symbol` либо `target.instrument.broker_symbol` (например `SBER@MISX`; AFB берёт его из своей связи листинга `listing_link`). `exchange`/`board`/`ticker` сделки используются лишь для сверки с найденным активом (пустой `board` у брокера — штатно, сравниваются только непустые части). `broker_symbol` — необязательное поле, но без него и без `binding.symbol` публикация отклоняется (`instrument_unresolvable`). В идентичность инструмента для `deal.amend` `broker_symbol` **не входит** (её определяет `instrument_key`, а без него — `exchange`/`board`/`ticker`/`market`).

**`target.instrument`: идентичность и адрес площадки.** Идентичность инструмента — `instrument_key` (`common.v1.json#/$defs/instrument`, обязателен в объекте, который формирует AFB: `deal.publish`/`deal.amend`/`broker.resolve_instrument` через `deal.v2 target` и записи `dataset.update`). Тройка `exchange`/`board`/`ticker` — **адрес площадки**: по ней BF сверяет найденный по `broker_symbol` актив (`instrument_mismatch`), она входит в `definition_hash`; тикер — не идентификатор, регистр не нормализуется. Идентификаторы площадки — как в каталоге AFB (`exchange: MISX`, не `MOEX`). BF `instrument_key` не интерпретирует и не требует: код BF его не знает и принимает сделку с этим полем как есть. Сообщения, которые формирует сам BF (`dataset.subscribe`), ссылаются на отдельный `common.v1.json#/$defs/instrumentAddress` — тройка без ключа.

**BF → AFB (успех):** `deal.accepted`
```json
{
  "command_type": "deal.publish",
  "deal_id": "deal-xxx:bf-id",
  "revision": 1,
  "binding": { "account_id": "...", "symbol": "ALRS@MISX" },
  "broker_instrument": { /* параметры инструмента от брокера; в т.ч. price_type: UNKNOWN|POSITIVE|NON_NEGATIVE|ANY — какие цены допустимы (POSITIVE: строго > 0) */ },
  "broker_sizing": { "lots": 185, "required_cash": "4713.8", ... }
}
```

**BF → AFB (ошибка):** `deal.rejected`
```json
{
  "command_type": "deal.publish",
  "deal_id": "deal-xxx:bf-id",
  "code": "broker_grpc",
  "message": "Security not found"
}
```

**Коды отказа, связанные с инструментом** (`deal.rejected.code`, а для `broker.resolve_instrument` — `broker.error.code`):

| Код | Когда |
|-----|-------|
| `instrument_unresolvable` | нет ни `binding.symbol`, ни `target.instrument.broker_symbol`, либо брокер не знает такой локатор |
| `instrument_mismatch` | актив брокера по `broker_symbol` не совпадает с `exchange`/`board`/`ticker` сделки |
| `instrument_delisted` | инструмент снят с торгов/архивирован у брокера (в т.ч. при проверке активных сделок на смене торгового дня) |
| `unsupported` | коннектор/BF не умеет исполнять эту сделку (режим, рынок и т.п.) |

---

### 4.2 `deal.operation` — операции над сделкой

**AFB → BF:**
```json
{
  "operations": [
    { "deal_id": "deal-xxx:bf-id", "op": "activate", "revision": 1 }
  ]
}
```

Допустимые `op`:

| op | Требуемый статус | Результат | Примечание |
|----|-----------------|-----------|------------|
| `activate` | `published` | `active` / `waiting_external_signal` | запускает исполнение |
| `pause` | `active` | `paused` | приостанавливает новые ордера |
| `resume` | `paused` | `active` | возобновляет |
| `cancel` | `active`, `paused` | `cancelled` | отменяет ордера и позицию |
| `reconcile` | `published`, `active`, `paused`, `orphaned` | — | пересверка с брокером |
| `delete` | `published`, `cancelled`, `closed`, `orphaned` | — | удаление с BF |
| `status` | любой | — | принудительная установка статуса (resync) |

**BF → AFB (успех):** `deal.accepted`
```json
{ "command_type": "deal.operation", "deal_id": "deal-xxx:bf-id" }
```

**BF → AFB (ошибка):** `deal.rejected`

---

### 4.3 `deal.resync` — полная пересинхронизация сделок

**AFB → BF:** массив сделок с актуальными данными и статусами.

```json
{
  "deals": [
    {
      "deal_id": "deal-xxx:bf-id",
      "revision": 3,
      "status": "active",
      "deal": { /* afb.deal.v2 */ },
      "status_history": [...],
      "source_refs": {}
    }
  ]
}
```

**BF → AFB:** `deal.accepted` с `command_type: "deal.resync"`.

---

### 4.4 `deal.signal` — внешний сигнал на вход (DEPRECATED)

**DEPRECATED**: заменён фидом `dataset.update` (§16) — BF теперь сам
вычисляет dataset-условия по присланным AFB срезам, а не ждёт от AFB
разового сигнала о том, что условие уже выполнено. Тип **не удалён**
(удаление типа — MAJOR, см. `VERSIONING.md §4`) и по-прежнему принимается
на проводе ради обратной совместимости, но AFB его больше не отправляет.

**AFB → BF (легаси, не отправляется):**
```json
{ "deal_id": "deal-xxx:bf-id" }
```

Переводил сделку из `waiting_external_signal` → `active`.
**BF → AFB:** `deal.accepted` с `command_type: "deal.signal"`.

---

### 4.5 Broker-запросы (парные команды)

| Команда AFB → BF | Успех BF → AFB | Описание |
|------------------|----------------|----------|
| `broker.get_accounts` | `broker.accounts` | полный список счетов брокерского токена (не только торговый) — `default_account_id`, `as_of`, `accounts[]` с `equity`/`cash`/`positions` по каждому. Только `default_account_id` — `tradable`; остальные счета read-only в этой фазе. Позиции несут только `broker_ref {broker, symbol}` (блока `instrument` нет — инструмент по `symbol` восстанавливает AFB) |
| `broker.get_orders` | `broker.orders` | список активных ордеров (счёта, на котором BF торгует) |
| `broker.get_facts` | `broker.facts` | факты счёта (сделки и движения денег) с заданного момента, см. «Факты счёта» ниже |
| `broker.resolve_instrument` | `broker.instrument_resolved` | резолюция инструмента для сделки (по `broker_symbol`) и его торговые параметры (`broker_instrument`, в т.ч. `price_type`); с `account_id` — значения этого счёта, без него — торгового счёта BF |

Ошибка любой `broker.*` команды → **`broker.error`** с `code`, `command_type` (тип исходной команды), опционально `message`/`at`. Сопоставление с запросом — через `correlation_id` (и `idempotency_key` на запросе).

Все запросы используют `idempotency_key` и `correlation_id` для сопоставления ответа с запросом.

**Мультисчётность.** Один коннектор BF может видеть несколько счетов брокерского токена, но исполняет заявки только на одном — своём торговом (`daemon.capabilities.account_id` / `default_account_id` в `broker.accounts`). Видимость остальных read-only и не меняет исполнение. Это единственный путь получения счетов: `broker.get_accounts` в ответ и `broker.accounts` как ответ и как незапрошенный push после каждого reconcile. Согласования нет — флаг `features.multi_account` удалён (стал константой), как и устаревшая одно-счётная пара `broker.get_account`/`broker.account`. Каталог инструментов BF тоже удалён (`broker.get_catalog`/`broker.catalog`, `features.catalog`), как и `broker.get_instrument`/`broker.instrument` (заменены `broker.resolve_instrument`/`broker.instrument_resolved`). Получение любого из удалённых типов обрывает BF-линк (`verify_incoming` отклоняет тип вне `BF_EVENT_TYPES`).

**Позиции счёта (`broker.accounts`).** Единицы `average_price`, `current_price` и `orders[].price` — см. [«Единицы цены»](#единицы-цены).

`accounts[].orders?` — активные заявки счёта у брокера, в том числе выставленные пользователем вручную, а не только BF (это не `broker.orders` — список заявок сделок BF): `[{broker_ref, side, type, quantity, filled_quantity, price?, created_at}]`. `side` — `buy`/`sell`, `type` — `limit`/`market`, количества — в штуках, `created_at` — ISO; `price` у рыночной нет. Номера заявки нет. Поля нет — BF заявки не собирает; пустой массив — активных заявок нет.

`accounts[].skipped_positions?` — позиции, которые BF не смог отдать в `positions` (например, объект не найден в справочнике терминала или количество нецелое): `[{symbol, reason}]`, `symbol` — локатор брокера, как `broker_ref.symbol`, `reason` — текст для лога AFB. AFB считает такие позиции неопознанными и при их наличии не обнуляет бумаги без пары.

#### Факты счёта (`broker.facts` / `broker.get_facts`)

Факты — сделки и движения денег по счёту, как их сообщает брокер.

**`broker.facts`** (BF → AFB): `{account_id, period: {from, to}, facts: [fact]}`. Ответ на `broker.get_facts` и самостоятельная отправка (сеансовый BF — при запуске; демон — раз в день и после собственных сделок). Факты за `period` полные; повторы AFB отсеивает по `fact_id`.

| Поле `fact` | Смысл |
|---|---|
| `fact_id` | id операции у брокера |
| `kind` | `trade`, `coupon`, `amortization`, `redemption`, `tax`, `commission`, `deposit` (ввод денег), `withdraw` (вывод денег), `other` (прочие движения денег: перевод и т.п.) |
| `ts` | время операции у брокера (ISO) |
| `broker_ref?` | бумага `{broker, symbol}`, как в `broker.accounts`; нет, если брокер не привязывает операцию к бумаге |
| `side?` | `buy` / `sell` (сделка) |
| `quantity?` | штуки (сделка; погашение — списанные бумаги, если брокер отдаёт) |
| `price?` | цена сделки |
| `amount`, `currency` | деньги со знаком брокера: `+` зачисление, `−` списание; у `trade` — только если брокер их отдаёт (Альфа `Value`; у Finam `Trades` денег нет) |
| `broker_order_id?` | номер заявки у брокера (сделка) |
| `description?` | название операции у брокера — для показа несопоставленного факта |

Обязательны `fact_id`, `kind`, `ts`, `currency`; `amount` — у всех видов, кроме `trade`.

**`broker.get_facts`** (AFB → BF): `{account_id, from}`. BF отвечает `broker.facts` с фактическим `period`: он может начинаться позже запрошенного `from`. `daemon.capabilities.features.facts_history: true` — брокер отдаёт факты за прошлые дни; без флага доступен только текущий день.

---

### 4.6 `daemon.capabilities_query` / `daemon.restart`

| Команда | Ответ | Описание |
|---------|-------|----------|
| `daemon.capabilities_query` | `daemon.capabilities` | возможности брокерского адаптера |
| `daemon.restart` | — (BF перезапускается) | перезапуск BF-демона |

---

## 5. События BF → AFB (без запроса)

### 5.1 Торговые события сделки

Все торговые события несут `deal_id`, `revision` и записываются в `trading_events` журнал BF.

| Событие | Payload | Когда |
|---------|---------|-------|
| `deal.status_changed` | `deal_id`, `status`, `revision`, `execution_phase`, `last_price` | смена статуса сделки |
| `deal.archived` | `deal_id`, `revision`, `reason`, `archived_at` | сделка удалена с BF |
| `deal.orders_synced` | `deal_id`, ордера | синхронизация списка ордеров |
| `deal.positions_synced` | `deal_id`, позиции | синхронизация позиций |
| `deal.report` | `deal_id`, итоговые данные | закрытие сделки |

Причины архивации (`deal.archived.reason`):

| reason | Что произошло |
|--------|---------------|
| `no_binding` | сделка принята BF, но брокерская привязка не установлена |
| `instrument_delisted` | инструмент исчез из брокерского каталога |
| `user_delete` | пользователь удалил сделку через AFB |

### 5.2 Торговые события ордеров и позиций

| Событие | Когда |
|---------|-------|
| `condition.triggered` | условие входа/выхода сработало |
| `order.created` | ордер выставлен брокеру |
| `order.partially_filled` | частичное исполнение |
| `order.filled` | полное исполнение |
| `order.cancelled` | ордер отменён |
| `order.rejected` | ордер отклонён брокером |
| `position.opened` | позиция открыта |
| `position.changed` | размер позиции изменился |
| `position.closed` | позиция закрыта |

### 5.3 Системные события

| Событие | Когда |
|---------|-------|
| `session.heartbeat` | каждые `heartbeat_interval_sec` секунд |
| `daemon.status` | изменение состояния BF-демона |
| `daemon.capabilities` | ответ на `daemon.capabilities_query` |
| `daemon.error` | критическая ошибка в BF |

---

## 6. Конверт и подпись

Каждое сообщение обёрнуто в стандартный конверт (`spec/schemas/envelope.json`):

```json
{
  "protocol": "afb.execution.v1",
  "message_id": "<uuid4>",
  "correlation_id": "<uuid4 | null>",
  "causation_id": "<uuid4 | null>",
  "sender": "<bf_id | afb>",
  "recipient": "<bf_id | afb>",
  "type": "<message type>",
  "created_at": "<ISO 8601>",
  "expires_at": "<ISO 8601>",
  "idempotency_key": "<string>",
  "payload_hash": "<sha256 hex>",
  "payload": { /* тип-специфичный объект */ },
  "signature": { "alg": "Ed25519", "key_id": "...", "value": "<base64url>" }
}
```

- `correlation_id` — заполняется ответчиком: берётся `message_id` запроса, к которому относится ответ.
- `idempotency_key` — гарантия at-most-once обработки на принимающей стороне.
- `payload_hash` — SHA-256 от канонической строки подписи (отдельно от конверта).

Подпись покрывает: `message_id`, `sender`, `recipient`, `type`, `created_at`, `expires_at`, `idempotency_key`, `payload_hash`.

---

## 7. Схема correlation_id для парных сообщений

```
BF           correlation_id = null
  → AFB:  session.resync_request (message_id = "AAA")

AFB          correlation_id = "AAA"  (ссылается на запрос BF)
  → BF:   session.resync_response

AFB          correlation_id = null
  → BF:   deal.publish (message_id = "BBB")

BF           correlation_id = "BBB"  (ссылается на команду AFB)
  → AFB:  deal.accepted / deal.rejected
```

---

## 8. Идемпотентность

`idempotency_key` формируется по правилу `<sender>:<type>:<uuid>`. BF дедуплицирует входящие команды и при повторной доставке отвечает кешированным ответом, не выполняя операцию снова. TTL кеша настраивается (по умолчанию 600 сек).

---

## 9. Связанные файлы

| Файл | Содержимое |
|------|-----------|
| `spec/asyncapi.yaml` | Полная AsyncAPI-спека всех сообщений |
| `docs/MESSAGES.md` | Каталог сообщений (генерируется из asyncapi.yaml) |
| `spec/schemas/envelope.json` | JSON Schema конверта |
| `spec/schemas/deal.v2.json` | Схема сделки v2 (множество точек входа/выхода) |
| `spec/schemas/tradeplan.v2.json` | Шаблон торгового плана v2 (AFB-сторонний, см. §10) |
| `spec/schemas/condition.v1.json` | Единый словарь операторов условия (см. §12) |
| `spec/schemas/alarm.v2.json` | Аларм AFB (AFB-сторонний, единственная версия; `instrument_key`; здесь же `$defs` дерева условий аларма, см. §11) |
| `spec/schemas/gp.v2.json` | Графический примитив AFB (единственная версия, см. §11.1) |
| `spec/schemas/afbws/{alarm,gp}.channel.v2.json` | Каналы alarm/gp v2 (capability `afbws.alarm.channel.v2`, `afbws.gp.channel.v2`) |
| `spec/schemas/afbws/market.channel.v2.json` | Канал `market` v2 (capability `afbws.market.channel.v2`; v1 живёт рядом до полного переезда фронтенда): один schema id на сообщение (`afbws.market.<op>.v2`). `get` с `target` = `series` / `quotes` / `fields` (каждый target допускает только свои поля); `series` — свечи (`tables[0]` всегда `candles`) плюс запрошенные поля реестра сервера `<источник>.<поле>[@median(N)]` (`get.fields`, имя проверяется только по форме, допустимость решает реестр; недоступные — в `unavailable` с причиной `unknown`/`not_applicable`/`no_access`/`not_supported`); `@median(N)` — медиана поля в том же слоте дня за N календарных дней до даты бара, текущий день не входит; `slot` (0/1, обязателен в `get series` и `series`) — у соединения не больше одной живой series-подписки на слот, живой `get` заменяет только подписку своего слота, явной отписки нет; `quotes` (колонки `instrument_key, last, close, percent, volume` зафиксированы схемой), `subscribe`/`subscription` (replace-all подписка на котировки), `fields` (источники и поля инструмента, `median_max_days`), `source_status`, `error` (коды v1 плюс `provider_error`/`timeout` — сбой загрузки свечей; `series.message` в v2 нет) |
| `spec/schemas/config.v1.json` | Настройки пользователя AFB (`settings`: `profile`/`interface`/`dataset`/`dashboard`/`trade`) и платформенные дефолты (`$defs/defaults`), AFB↔фронтенд |
| `spec/schemas/afbws/tradeplan.channel.v2.json` | Канал `tradeplan` v2 (capability `afbws.tradeplan.channel.v2`): `list`/`set`/`delete`/`archive`/`annotate`/`sync`/`error` — всё списками (`items[]`/`ids[]`/`rejected[]`), без `get`; один schema id на сообщение (`afbws.tradeplan.<op>.v2`), пуш `sync` без `request_id`; `planInput` (что принимает `set`) и `planItem` (что отдаёт сервер), строгие, без legacy-форм (см. §11.1) |
| `spec/schemas/afbws/deal.channel.v2.json` | Канал `deal` v2 (capability `afbws.deal.channel.v2`): `list`/`publish`/`rebind`/`operation`/`amend`/`ack`/`error` (запрос/ответ одной схемой, всё пакетами, без `get`) и пуши без `request_id`, тоже списками — `record` (`items[]` состояний), `outcome` (`items[]` исходов), `event` (`events[]`, каждый типизирован по `(category, event)`: 18 событий, у каждого своя форма `data`), `pnl` (`items[]`), `triggered`; `status`/`execution_phase` — общие enum `common.v1.json#/$defs/dealStatus`/`executionPhase`, `error.v2` без `details`/`item` (см. §11.2) |
| `spec/schemas/afbws/account.channel.v2.json` | Канал `account` v2 (capability `afbws.account.channel.v2`): `list`/`broker`/`cash`/`set`/`delete`/`reconcile`/`bind`/`ledger`/`journal`/`error`, один schema id на сообщение (`afbws.account.<op>.v2`), пуш без `request_id` у `list` (полный список счетов одного `bf_id`), `bind` и `broker`; одиночный счёт — `list` с `bf_id`+`account_id` ; `account_id` — id строки `account` в `trading.db` (`account-xxxx-xxxx-xxxx`; у счёта портфеля облигаций `account-<хвост>` от id портфеля `portfolio-<хвост>`), в снимке есть `kind` (`virtual|bond|broker`), `name`, `external_id` (номер у брокера); в списке — только торговый счёт коннектора, «счёта по умолчанию» нет; `set` — открыть (`name`+`amount`) или переименовать (`account_id`+`name`) виртуальный счёт, `delete` — удалить виртуальный счёт без сделок; счёт портфеля облигаций (`bf_id: bond`) — также `cash`/`reconcile`/`ledger` (целевые количества — `afbws.bonds.positions.set.v1`; `reconcile` — сверка с реальным состоянием: абсолютные количество/средняя цена позиций и остаток денег, строки журнала `kind=reconcile`). Журнал `accountOp` — лёгкий лог фактов (`ts`/`kind`/`amount` + опциональные инструмент, количество, цена, НКД, `event_date`, `fx_currency`/`fx_rate`); деньги счёта только в базовой валюте; курсор `ledger` непрозрачный, порядок новые → старые; `reconcile` для виртуального счёта — `not_supported`; операции `settings` нет |
| `spec/schemas/afbws/order.channel.v1.json` | Канал `order` (capability `afbws.order.channel.v1`): заявки счёта, см. §11.1 |
| `spec/schemas/afbws/config.channel.v1.json` | Канал `config` (capability `afbws.config.channel.v1`): `settings`/`defaults` (устарела: постоянные значения, запись отклоняется)/`help`/`roles`/`token`/`system` (Admin only: настройки сервера блоками `expiration`/`connection`/`candles`/`freshness`/`notify`; без `settings` — чтение, с ним — запись присланных полей, ответ всегда полный), один schema id на сообщение, `afbws.config.error.v1` с `item` вместо флага `rejected`; заменяет legacy-каналы `settings`/`help`/`setup` |
| `spec/schemas/afbws/catalog.channel.v1.json` | Канал `catalog` (capability `afbws.catalog.channel.v1`), только менеджер: `snapshot`/`symbols`/`support`/`commit`/`refresh`/`sections` (секции рынка и борды: чтение и правка по `base_revision`; Admin only)/`boards` (борды секции по ISS; Admin only), один schema id на сообщение, списки запроса и строки `symbols` ≤100, пуш итога обновления `refresh` без `request_id`; заменяет менеджерскую половину `afbws.instrument` (`catalog`/`pool`/`inventory`/`commit`/`refresh`) |
| `spec/schemas/afbws/screener.channel.v1.json` | Канал `screener` (capability `afbws.screener.channel.v1`), доступ по capability `screener` роли: `list` (выгрузки скринера, новые первыми, `latest`/`intraday_latest`) и `get` (выгрузка по id `night:YYYY-MM-DD` / `intraday:YYYY-MM-DDTHHMM` или алиасу `latest`/`intraday_latest`; `document` — открытый объект контракта `AFB/docs/SCREENER_RESULTS.md`) `participants` (снимок участников рынка: колоночный формат `columns`/`rows`, как у таблиц `market.series`: справочник деривативов + коллекции и четыре списка `now`/`d1`/`d2`/`w1` — fiz/yur long/short/net, число участников, ОИ, объём; запрос пустой) и `error`; один schema id на сообщение (`afbws.screener.<op>.v1`), `request_id` обязателен в запросах клиента; единственный серверный пуш — `participants` без `request_id` (после каждого обновления позиций FORTS, ~5 мин, подписанным запросом соединениям); в списках `participants` есть колонка `price` (цена активного контракта); `list`/`get` читают только JSON-файлы, не БД скринера |
| `spec/schemas/afbws/bonds.channel.v1.json` | Канал `bonds` (capability `afbws.bonds.channel.v1`), доступ по capability `bonds`: облигации MOEX и портфели облигаций. `search` (поиск облигаций, фильтры, окно `offset`/`limit` ≤100, ответ `total`/`offset`/`items`, без курсора; сортировка `sort` = `name` (по умолчанию, `name` либо `shortname`, без учёта регистра) | `matdate` | `yield` + `sort_direction` = `asc` (по умолчанию) | `desc`, пропуски всегда в конце, вторичные ключи `secid` (код для показа), затем `instrument_key` по возрастанию; строка списка `bondRow` несёт идентификатор `instrument_key` (`MISX:<основной борд>:<secid>`, единственный идентификатор облигации на всём канале; `secid` — только поле показа/поиска), `name`, без `isin` — он в карточке `bond`, поиск по нему и по `secid`/`shortname`/`name` — серверный фильтр `query`), `bond` (запрос `instrument_key`; карточка: график выплат `schedule` и колоночная история `history`), `portfolios` (список портфелей `portfolioRef` с составом `instrument_keys[]` и строками бумаг всех составов `bonds[bondRow]` без дублей, и `totals` — итоги портфелей со счётом (объект по id портфеля, общий `$defs/totals`: вложено, стоимость, полученное, YTM, текущая доходность, дюрация, годовые купоны; у портфеля без счёта, прав или позиций ключа нет), без выплат и разбора позиций; пуш без `request_id` при изменении структуры и итогов (снимок рынка, операция со счётом), каждому получателю свой список по tier) / `portfolio` (один портфель: `id` и `payments` — колоночная таблица `paymentsTable` будущих выплат по позициям счёта (`columns`/`rows` как в `afbws.market.series.v1`: ключевой столбец `date`, остальные — подмножество `instrument_key`, `kind`, `amount`, `amount_rub`, `faceunit`, `mark`; `mark` = `null`/`assumed`/`projected`); сам портфель и итоги — в `portfolios`, полученные выплаты и журнал — в логе счёта `afbws.account.ledger.v2`; пуш без `request_id`), `portfolios.set` (upsert с полным составом `instrument_keys[]` в итоговом порядке — без `instrument_keys` состав не меняется, `remove[]`, порядок = порядок показа, лимит состава 200; публичные портфели — только персонал и только структура; ответ — `portfolios` + `bonds` + `rejected[]`), `positions.set` (целевые количества по `id` портфеля `targets[]` ≤200: покупка/продажа по LAST MOEX построчно, частичный успех; ответ — `item` снимок счёта + `rejected[]`; перенесено из `account.set`), операции `trades.set` (удалена) и `copy` нет — состав чужого портфеля добавляется правкой своего через `portfolios.set`), `signals` (аномалии цены и объёма по рынку, пуш), `events` (оферты, погашения, амортизации в горизонте `bonds.notice_days`, пуш) и `error`; один schema id на сообщение (`afbws.bonds.<op>.v1`), `request_id` обязателен в запросах клиента; деньги — в валюте номинала (`faceunit`) и рядом `_rub`; сверка со счётом брокера (`reconcile`, под той же capability `bonds`) добавляется позже аддитивно. Уведомления держателям — `notification.bond.v1.json` (`afb.notification.bond.v1`: kind `offer`/`maturity`/`amortization`/`call`/`anomaly`, stage `warn`/`window_open`/`window_last_day`/`d0`/`signal`) |
| `spec/schemas/afbws/portfolio.channel.v1.json` | Канал `portfolio` (capability `afbws.portfolio.channel.v1`), доступ по capability `bonds`: портфель как самостоятельная сущность (не набор, порядка бумаг нет), заменяет портфельную часть канала `bonds` (там `portfolios`/`portfolios.set`/`portfolio`/`positions.set` — deprecated на окно релизов). Операции: `list` (портфели `portfolioRef` — `id`, `kind`, `scope`, `name`, `icon_id`, `icon_color`, `owner`, `account_id`, состав `instrument_keys[]` = позиции счёта ∪ `candidates.add`, `candidates{add[], remove[]}` — плюс строки бумаг `bonds`, `emitters`, `totals`; пуш без `request_id`), `set` (upsert/удаление: `scope` `user`/`global` вместо visibility+tier, без состава и порядка; счёт задаётся только при создании портфеля — `account` = `{create}` / `{link}` (обязателен для нового, запрещён для существующего: `rejected[]` с `validation_error`), смены и отвязки нет, у `remove[]` — `close_account`; ответ — список + `rejected[]`), `positions.set` (как в `bonds`), `payments` (выплаты одного портфеля, подписка на последний запрошенный `id`), `performance` (доходность портфеля: `metrics` — капитал, XIRR, доход, реализованный/нереализованный результат, итог, YTM; `history` и `forecast.months` — колоночные таблицы фиксированного состава, `forecast.horizons` — капитал через 1/3/5 лет; права как у `payments`, своя подписка на последний запрошенный `id`, пуш после снимка рынка и изменения счёта при изменении тела; `totals` списка дополнены необязательными `xirr_pct` и `result`), `accounts.free` (свободные счета облигаций вызывающего для привязки), `state` (поисковый фильтр с осями, отметки `marks` с версией `rev`, сравнение «с прошлого раза» `review`; пуш при `search.set`, `review.done` и снимке рынка), `marks` (только пуш `{id, marks}`: отметки `viewed`/`not_interested` с `rev` после `mark.set`/`mark.clear` другого соединения; клиент применяет их, если `rev` больше имеющегося), `event` (действие над портфелем с `idempotency_key`: `candidate.add`/`candidate.add_filtered`/`candidate.drop`/`mark.set`/`mark.clear` (отметки — состояние портфеля, в журнал не пишутся)/`search.set`/`review.done` (сервер сам считает ключи базы: первый раз — зона фильтра, дальше — зона ∩ прежняя база плюс зона ∩ (отмеченные, кандидаты, позиции); вместе с ключами сохраняет оси и значения по бумагам портфеля); частичный успех, `rejected[]` с `reason` `held`/`not_held`/`in_list`/`unknown`/`default_in_public`/`limit`; ответ несёт только изменившуюся часть: `mark.*` — `event_id: null` и `marks`, `candidate.*` — `event_id` и `portfolio`, `search.set`/`review.done` — `event_id` и `state`; другим соединениям: `marks`, `list`, `state` соответственно), `journal` (одна лента событий портфеля и операций привязанного счёта, курсор `before`/`next`, `limit` ≤ 200), `review.values` (база «с прошлого раза»: `at`, оси `view` и значения `[x, y]` полей скринера по бумагам портфеля на момент базы; запрос `id`, без пуша; база меняется только `review.done`) и `error` (`not_found`/`forbidden`/`validation_error`/`limit`/`no_account`/`invalid_schema`); один schema id на сообщение (`afbws.portfolio.<op>.v1`), `request_id` обязателен в запросах клиента; общие определения (`bondRow`, `totals`, `paymentsTable`, `screenerFilters`) — `$ref` на `bonds.channel.v1.json`, `accountOp`/`accountSnapshot` — на `account.channel.v2.json` |
| `spec/schemas/afbws/instrument.channel.v2.json` | Канал `instrument` v2 (capability `afbws.instrument.channel.v2`), любой авторизованный: `catalog`/`sets`/`favorites`/`paint`/`expiration`/`replace`/`detail`/`lookup`, один schema id на сообщение, пуш без `request_id`, инструмент только по `instrument_key`; карточка `instrumentCard` (`class`, `lifecycle`, `traits`); `lookup` — карточки по ключам с отказом `missing[]` по каждому ключу; `sets` — единая команда наборов (личные и глобальные по `visibility`), `detail` — параметры по всем счетам; избранное `favoriteRef.kind` = `instrument`/`asset` (облигация — обычная запись `instrument` с `key` = `instrument_key` облигации; операции с такой ссылкой и её записи в списке — только с capability `bonds`) |
| `spec/schemas/afbws/auth.v1.json` | Рукопожатие WS AFB (capability `afbws.auth.v1`): одна схема `afbws.auth.v1` — запрос / ответ (с блоком `access`) / пуш при смене доступа, и `afbws.auth.error.v1`; заменяет легаси `type: "auth"`/`auth_ok`/`auth_error` (бэкенд понимает обе формы, см. §20) |
| `spec/schemas/afbws/access.channel.v1.json` | Канал `access` (capability `afbws.access.channel.v1`): модель доступа tier × capabilities (`mode` — deprecated); операции персонала `users.list`, `users.set` (поле `tier` — только admin), `policy.get/set`, `stats`, только admin `users.add`, `users.delete`, `tiers.get/set`, `groups.get/set`, любого пользователя `trial.start`; отказ гейта `denied`, `error` (см. §20) |
| `spec/schemas/payloads/` | JSON Schema каждого payload |
| `examples/` | Подписанные примеры конвертов |
| `examples/tradeplans/` | Примеры шаблонов ТП (не конверты, не подписываются) |
| `examples/alarms_v2/` | Примеры алармов `afb.alarm.v2` (не конверты, не подписываются) |
| `examples/deal_channel_v2/` | Примеры сообщений канала `deal` v2 (пакетные запросы/ответы, пуши списками, по одному примеру на каждое событие `event` и пакетные `event.batch`/`outcome.batch`) |
| `examples/tradeplan_channel_v2/` | Примеры сообщений канала `tradeplan` v2 (запрос/ответ/пуш по сообщению) |
| `python/afb_bf_protocol/` | Python-пакет: модели, подпись, валидация |
| `python/afb_bf_protocol/payload_validation.py` | Рантайм-валидация deal/tradeplan/alarm payload'ов (extra `[validation]`) |
| `python/afb_bf_protocol/condition_semantics.py` | Эталонный evaluator операторов условия (см. §12) |

---

## 10. Шаблоны торговых планов (afb.tradeplan.v2)

Шаблон торгового плана (ТП) — **не сообщение протокола**: он не описан в
`asyncapi.yaml`, не оборачивается в конверт и никогда не идёт по каналу
AFB↔BF. Это AFB-сторонняя сущность — черновик, который пользователь
редактирует на фронтенде и хранит в своих настройках (`tradeplans` в
пользовательском YAML). Схема `spec/schemas/tradeplan.v2.json` живёт в этом репозитории (а не в AFB) по одной причине:
шаблон ТП напрямую и однозначно связан со схемой сделки, которую AFB из него
компилирует — контракт `compile(tradeplan.v2) → deal.v2` проверяется тестами
в обоих репозиториях.

ТП несёт опциональные `connector` (bf_id коннектора публикации) и
`account_id` (счёт брокера у этого коннектора; пусто/отсутствует — дефолтный
торговый счёт коннектора, резолвится AFB на лету при публикации, не
персистится задним числом для старых планов). При компиляции AFB копирует
`account_id` в `target.account_id` компилируемой сделки (см. §4.5 про
`broker.get_accounts`/`broker.accounts` и `common.v1.json#/$defs/target`); BF
сверяет его со своим торговым счётом, если поле присутствует.

Версия шаблона определяется полем `schema` внутри самого объекта ТП
(`"afb.tradeplan.v2"`), а **не** полем протокола нигде на проводе. Схемы
`afb.tradeplan.v1` и `afb.deal.v1` удалены (одно-точечные сделка/план):
валидатор (`payload_validation`) принимает только v2, отсутствующее поле
`schema` трактуется как `afb.tradeplan.v2`.

- **`afb.tradeplan.v2`** — списки `entries[]` (вход) и `stop_loss[]`/
  `take_profit[]` (выход) с `percent`, компилируется в `afb.deal.v2`. Условия
  — узлы, совместимые по форме с `conditionNode` из `deal.v2.json` (`op`
  необязателен — выводится AFB из направления/роли при компиляции), плюс
  расширение: сторона `right` может быть `primitiveRef`
  (`{"primitive_id": "..."}`) — ссылка на горизонтальную линию, которую AFB
  разрешает в decimal-константу при компиляции по тому же механизму
  снапшотов, что и в v1. `sizing` в шаблоне v2 уже в deal-формате
  (`{mode, value}` с decimal-строками), а не в старом `quantity_mode`/
  `quantity_value` — учитывать при переводе фронтенда на v2.

**`direction` (long/short) в v2 — обязательное поле верхнего уровня**, единый
источник направления позиции для всей сделки/плана. У элементов списка
`entries[]` (как и `deal.v2.json`) **нет поля `side`** — список из независимых
buy/sell-плечей не имеет определённой семантики для одной сделки («50% buy,
50% sell» — это не одна позиция). Брокерская сторона (buy/sell) каждого плеча
выводится AFB/BF из `direction` и роли плеча: `long`-вход и `short`-выход —
buy; `short`-вход и `long`-выход — sell.

Важно: `tradeplan.v2.json` **намеренно не enforce-ит** полную матрицу
допустимых пар `left`/`right` (price/quote — только `const`; indicator/
dataset — `const` или выражение того же вида), которую определяет
`deal.v2.json` — из-за `primitiveRef` в `right` комбинаторика взорвалась бы.
Эту матрицу проверяют уже после компиляции: JSON Schema `deal.v2.json`
(структурно) и BF (по сути, `validate_condition_node`).

Валидация обеих схем на рантайме — `afb_bf_protocol.payload_validation`
(`validate_tradeplan`, `validate_deal`; extra `pip install
afb-bf-protocol[validation]`). BF эту зависимость не ставит — шаблоны ТП его
не касаются.

## 11. Алармы (afb.alarm.v2)

Аларм, как и шаблон ТП, — **не сообщение протокола**: не описан в
`asyncapi.yaml`, не оборачивается в конверт, никогда не идёт по каналу
AFB↔BF. Это AFB-сторонняя сущность (пользовательские оповещения),
`spec/schemas/alarm.v2.json` (`afb.alarm.v1` удалён) живёт в этом репозитории по той же причине, что и
`tradeplan.v2.json` — общий словарь операторов условий с `deal.v2`/
`tradeplan.v2` (см. §12).

`afb.alarm.v2` заменяет легаси-формат YAML-аларма AFB (плоские поля
`condition_type`/`trigger_type`/`value_type`/`value`/`value_ref`, имена
операторов `break_up`/`break_down`) на `conditionNode`, совместимый по форме с
`condition.v1.json`, с одним отличием: индикаторное выражение (`left`/`right`
с `source: indicator`) требует только `source`+`id` — тип/параметры индикатора
AFB резолвит из сохранённых настроек пользователя по `id`, они не едут в самом
условии аларма (`deal.v2`/`tradeplan.v2`, наоборот, несут `type`/`params`
инлайн).

Top-level `period` — общий таймфрейм вычисления аларма (легаси-дефолт
`10min`); когда `condition` — свечной ценовой оператор, `condition.timeframe`
несёт таймфрейм свечи и по построению равен `period`.

Легаси-алармы читаются конвертером (ленивая миграция: конверсия при чтении,
перезапись в новом формате при сохранении/переактивации — инициируется
фронтендом AFB). Таблица маппинга легаси → v2:

| Легаси (`condition_type` + `trigger_type`/`value_type`) | `afb.alarm.v2` |
|---|---|
| `price` без `trigger_type` | `left: {source: price, field: last}`, `right: {const: value}`, **без `op`** (касание) |
| `price` + `above`/`below` | `op: above`/`below` — deprecated-тиковая ветка **без переименования**: сохраняет легаси-семантику уровня (аларм с ценой уже за уровнем срабатывает сразу; касание при создании «за уровнем» не сработало бы). Из UI не предлагается; при редактировании пересохраняется как касание |
| `price` + `break_up`/`break_down` | `op: breakout`/`breakdown`, `timeframe = period` аларма |
| `price` + `crossing` | `op: crossing`, `timeframe = period` аларма (свечной; у легаси-аларма `period` есть всегда, дефолт `10min`) |
| `indicator` + `break_up`/`break_down` | `op: crosses_above`/`crosses_below` |
| `indicator` + `above`/`below`/`crossing` | без переименования |
| поле dataset (`positions`/`trades`/…) | `left: {source: dataset, dataset_id: <id ряда>}` (миграция legacy-пары (вид, field) → id ряда делает AFB) |
| `value_type=indicator`, `value_ref` | `right: {source: indicator, id: value_ref}` |
| `value_type=value`, `value` | `right: {const: value}` |

Валидация на рантайме — `afb_bf_protocol.payload_validation.validate_alarm`
(тот же extra `[validation]`, что и `validate_tradeplan`/`validate_deal`).

### 11.1 v2: `instrument_key` вместо `ticker`, примитивы и индикаторы

`afb.alarm.v2` и `afb.gp.v2` — единственные версии сущностей (`afb.alarm.v1`, `afb.gp.v1`
и `afb.instrument.v1` удалены); инструмент задаётся полным составным `instrument_key` (`<MIC>[:<board|market>]:<ticker>`,
регистрозависимый, см. `afbws/common.v1.json#/$defs/instrumentKey`), а не коротким
`ticker`. Это AFB-сторонние сущности (не AsyncAPI, канал AFB↔BF не пересекают).

- Версия клиента определяется только по `auth.support`: `afbws.alarm.channel.v2` /
  `afbws.gp.channel.v2` (каналы со своими схемами сообщений `*.v2`). Бэкенд хранит v2.
- Соглашение каналов v2 — как у `afbws.market`: **одна схема на сообщение**
  (`afbws.<канал>.<op>.v2`, без суффиксов `.request/.response/.push`); та же схема
  служит запросом, ответом (эхо `request_id`) и — где указано — серверным push-ом
  (сообщение без `request_id`). Коллекции — всегда массивы (`items[]`, `ids[]`,
  `instrument_keys[]`), поэтому массовые операции — одно сообщение; частичные отказы
  возвращаются в `rejected[]` (`{id, code, message?, details?}`), а не ошибкой всего
  запроса. Ошибка запроса целиком — `afbws.<канал>.error.v2`.
  - `alarm.channel.v2`: `list` (фильтры `ids[]`/`instrument_keys[]`, ответ `items[]`;
    отдельного `get` нет), `set` (`items[]`; без `request_id` — push: сервер сам
    создал/изменил аларм, например перенёс на другой контракт при замене
    экспирирующегося), `delete` (`ids[]` и/или `instrument_keys[]`; без
    `request_id` — push удаления: только `ids[]`, например чистка алармов
    экспирированного контракта), `ack` (`events[]` → `results[]`), `triggered`
    (push), `error`.
  - `account.channel.v2`: `list` (запрос `bf_id?`/`account_id?`/`force?`; ответ — только
    `request_id` + `items[]`; без `request_id` — push полного списка счетов **одного**
    `bf_id`: `bf_id`, `items[]`; `accountSnapshot.cash_reserved?` — резерв открытых лимитных покупок,
    свободные деньги = `cash − cash_reserved`), `broker` (сравнение с брокером: запрос `account_id`; ответ и push без
    `request_id` — `account_id`, `snapshot` (`as_of`, `cash[]`, `positions[]`, `orders[]?` — активные заявки брокера
    для сравнения с открытыми бумажными: `instrument_key?`, `broker_ref`, `side`, `type`, `quantity`, `filled_quantity`,
    `price?`, `created_at`; единицы цен — см. [«Единицы цены»](#единицы-цены)) или `null`, `diff` (`cash{paper, broker}`
    и только расходящиеся `positions[]`), `unmatched[]` (факты `broker.facts`, не сопоставленные), `gaps[]` (`{from, to}` —
    периоды без данных брокера)), `reconcile` с `source: broker` (без `positions`/`cash` — значения берутся из хранимого
    снимка брокера; `instrument_keys[]` — только эти бумаги, деньги тогда не меняются), `set` (открыть виртуальный счёт: `name` 1..64 без учёта регистра уникально, `amount` > 0 в рублях;
    с `account_id` — переименование, `amount` запрещён; ответ `item`; ошибки `validation_error`, `not_found`, `limit_exceeded`, `not_supported`), `delete` (`account_id` →
    `account_id`; ошибки `not_found`, `not_supported`, `conflict` — у счёта есть сделки), `bind` (привязка счёта AFB — виртуального или bond, его открывает пользователь; AFB счета под номера не заводит — к счёту брокера: `account_id` + `link` = `{bf_id, external_id}` — номер из `accounts` записи коннектора `link` v3 — или `null` — отвязать; ответ `item`; связь хранится только у счёта и видна в `accountSnapshot.link`; ошибки `forbidden`, `not_found`, `conflict`, `validation_error`; пуш — то же сообщение без `request_id`: `item` (снимок счёта) + `reason` — сейчас только `lost`: привязанный номер пропал из `accounts` коннектора при очередном отчёте BF; владельцу, один раз на переходе «был → пропал», привязка и lifecycle не меняются, клиент предлагает отвязать — `bind` с `link: null`), `error`. Операции `get` нет: счёт — `list` с
    `bf_id` и `account_id`. Форма `accountSnapshot` определена в самом файле; мультивалютность — через `cash[]`, у виртуального
    счёта заполняется `as_of`. Запрос не несёт `items`; ответ не несёт полей запроса.
  - `order.channel.v1`: заявки счёта (id клиента `order-<uuid>`), все операции над списком. `list`
    (запрос `account_ids?`; ответ `items[]`; push без `request_id` — `items[]` изменившихся заявок,
    клиент заменяет по `order_id`; заявки не удаляются), `place` (`items[]` из `newOrder`: `order_id`,
    `account_id`, `instrument_key`, `side`, `type` market|limit, `quantity`, `limit_price_pct` — только
    у limit; ответ `items[]` `paperOrder` + `rejected[]`; пачка проверяется по порядку,
    резерв принятой заявки уменьшает остаток для следующих), `cancel` (`ids[]` → `items[]` +
    `rejected[]`), `error`. Коды `rejected[]`: `insufficient_cash`, `insufficient_position`,
    `no_last_price`, `validation_error`, `forbidden`, `not_found`, `conflict` (счёт не активен,
    повтор id, заявка уже закрыта).
  - `tradeplan.channel.v2`: все коллекции — массивы (как в `alarm`/`account` v2), `get` нет.
    `list` (запрос — фильтры `ids[]` и/или `instrument_keys[]`, оба = пересечение, пусто = все
    неархивные планы пользователя, архивный план отдаётся, только если назван в `ids`; ответ —
    `items[]`), `set` (запрос — `items[]` из `planInput`, ≥1; ответ — `items[]` применённых
    `planItem` + `rejected[]` не применённых + `amend_results[]` с итогом переамендинга живых
    сделок всех применённых планов, каждая строка несёт `tradeplan_id`; ответ отличается от
    запроса наличием `amend_results`; пуша на `set` нет), `delete` (`ids[]`, ≥1 → `ids[]`
    удалённых + `rejected[]`; только для ни разу не публиковавшегося черновика, удаление не
    пушится), `archive` (`ids[]`, ≥1 → `items[]` архивированных + `rejected[]`; архивация пакета
    уходит остальным соединениям ОДНИМ `sync`), `annotate` (`id` + `annotation` — объект или `null`
    (снять аннотацию) → `item`: обновлённый `planItem`; запрос и ответ — одна схема, ответ
    отличается наличием `item`; остальным сессиям уходит `sync`; разрешено во всех неархивных
    статусах; отказы — `error`: чужой/несуществующий план `not_found`, архивный `conflict`, JSON
    больше 128 КБ `validation_error`), `sync` (push без `request_id`: `items[]`, ≥1 —
    дельта планов по `id`, не снимок), `error` (только отказ всего запроса: `invalid_schema`,
    `forbidden`, `internal_error`, ...; `details` нет). Поштучный отказ пакета — элемент
    `rejected[]`: `{id, code, message, item?}`, где `code` — тот же enum кодов ошибок, а `item`
    (актуальный `planItem`) бывает только при `conflict` (ревизия/блокировка архива и удаления
    живой сделкой/примитив чужого плана). Отказ плана пакет не роняет. Состав:
    - `planInput` — только редактируемая часть плана: `schema` (`afb.tradeplan.v2`), `id`,
      `instrument_key` (обязателен; `ticker` не принимается), `direction`, `entries[]`,
      `stop_loss[]`, `take_profit[]`, `sizing`, `publish?`. Серверных полей (`status`,
      `activated_at`/`closed_at`/`created_at`/`updated_at`, `delivery_at`, `archived_*`,
      `instrument_missing`) во входе нет — сервер хранит их у себя (создание начинается с `draft`).
    - `description` (`string|null`, ≤4000) — свободный текст ученика о плане; есть в `planInput` и
      `planItem` (нет поля или `null` — описание очищается, клиент всегда шлёт текущее значение).
      `annotation` (`annotation|null`) — графическая аннотация плана (одна на план): `layout`
      (рамка `frame`, `dual_chart`, `chart2_ratio`, `addon_width`, `slots[1..2]` с инструментом,
      ТФ, пресетом и видимыми диапазонами времени и цены) и `shapes[≤200]` (`kind`
      `arrow|line|rect|ellipse|freehand|text`, `color` — палитра избранного, `width` 1..4, `dash`,
      `points` в долях 0..1 рамки: 4 числа для линии/стрелки/прямоугольника/эллипса, 2 для текста,
      до 2000 для `freehand`, `rotation?`, `text?` ≤200 только у `text`). Определение —
      `tradeplan.v2.json#/$defs/annotation`. Поле есть только в `planItem` и хранимой модели; в
      `planInput` его нет — пишет его только `annotate`, поэтому `set` аннотацию не затирает.
    - `planItem` — то, что отдаёт сервер: `planInput` + `status`, `activated_at`,
      `closed_at`, `created_at`, `updated_at`, `instrument_missing?`; у каждой ноги есть `leg_id`.
      `delivery_at`, `archived_components`, `archived_at`, `editor` наружу не уходят. Инструмент:
      `instrument_key` есть всегда (единственный идентификатор); `instrument_missing: true` — ключа нет в
      справочнике (архивный инструмент найден, значит не missing). Поля `ticker` в `planItem` нет (удалено
      в этапе 12). То же в хранимой схеме `tradeplan.v2.json`: `instrument_key` обязателен, `ticker` удалён
      (схема закрыта, файл плана со старым `ticker` не проходит валидацию).
    - Условие ноги — `op` обязателен всегда; `leg_id` — только настоящий (синтетического
      `legacy:{role}:{index}` в канале нет). Общие `legId`/`tradeplanId` живут в
      `common.v1.json`. Внутренняя схема хранилища `tradeplan.v2.json` закрыта
      (`additionalProperties: false`) и содержит серверные поля (`delivery_at`,
      `archived_components`) и помеченные `deprecated` остатки старых форматов
      (`connector`, `account_id`, `deal_id`), которые канал не пропускает.
  - `deal.channel.v2` (capability `afbws.deal.channel.v2`; v1 удалён):
    один schema id на сообщение `afbws.deal.<op>.v2`, запрос/ответ одной
    схемой, пуши — те же сообщения без `request_id`. Везде списки, `get` нет (полное тело —
    `list` с `ids` и `detail: true`). Запросы: `list` (фильтры `ids[]`, `instrument_keys[]`,
    `tradeplan_ids[]` — пересечение, пусто = все сделки пользователя; `detail?` → `items[]`
    `dealItem` = сводка `dealSummary`, при `detail: true` вместе с `deal` и `editable_fields`),
    `publish` (`items[{tradeplan_id, bf_id}]`, ≥1 → `results[]`, `accepted`), `rebind`
    (`items[{deal_id, bf_id}]` → `results[]`, `accepted`), `operation` (`items[]` с `action`
    `activate|pause|resume|cancel|reconcile|delete` → `results[]`, `accepted`), `amend`
    (`items[{deal_id, deal_edit?, base_revision?}]`, ≥1 → `results[]` (`amendResult`:
    `deal_id`, `accepted`; при accepted — `revision`, `status`, `item`; при отказе — `message`,
    `code?`, при `conflict` ещё актуальный `item`), `accepted`), `ack` (`events[]` → `results[]`),
    `error` (только отказ всего запроса; `item`/`details` в канале нет). Отказ строки пакета —
    строка `accepted: false`, пакет не падает. Состояние и факты разделены:
    - `record` — авторитетные состояния (`items[]` = `dealDetail`, замена кэша по `deal_id`, без
      `outcome`; одна мутация, в т.ч. пакетная команда, = один push); `outcome` — `items[]` исходов
      команд или шагов исполнения (элемент: `deal_id`, `bf_id`, `command` (nullable), `result`
      `accepted|rejected`; при `rejected` обязателен `code`, возможны `message`, `broker_error`;
      `accepted` бывает только для `deal.amend`); `pnl` — `items[]` нереализованного P&L
      (`deal_id`, `bf_id`, `unrealized`, `currency`, `qty`, `avg_price`, `last_price`, `as_of`;
      один push на тик для всех открытых сделок); `triggered` — гарантированные уведомления
      (`events[]`, типизированы по `event`: `status_changed`, `rejected`, `report`; подтверждаются
      `ack`).
    - `event` — `events[]` (≥1): тонкие факты для ленты событий, патча ордеров/позиций и маркеров графика;
      элемент (`deal_id`, `bf_id`, `category`, `event`, `logged_at`, `data`) типизирован
      парой `(category, event)`: у каждого из 18 событий своя форма `data` и фиксированная
      `category`. `deal`: `created {revision}`, `amended {revision}` (оба лёгкие, без снимка),
      `accepted {command_type, revision?}`, `rejected {code, message?, command_type?, broker_error?}`,
      `status_changed {status, execution_phase?, last_price?, cancel_reason?, quantity?}`,
      `deleted {reason?, archived_at?, revision?}` (вместо `status_changed{status:deleted}`),
      `report {status, close_reason?, fills[]}`, `orders_synced`, `positions_synced`; `order`:
      `created`, `filled`, `partially_filled`, `cancelled`, `rejected` (`order_id`, `side`, `role`,
      `status` + `quantity`, `price`, `filled_quantity`, ...); `position`: `opened`, `changed`,
      `closed` (`symbol`, `quantity`, `average_price`); `condition`: `triggered {condition_id,
      price?, phase}`. Сырые payload'ы BF (`broker_instrument`, `validation`, `execution_legs`,
      `target_instrument_patch`, `binding`, `snapshot`, `observed`) в канал не попадают; BF-события
      несут `at` (время события BF), события, рождённые в AFB (`created`, `amended`), — нет.
    - `status` и `execution_phase` везде — общие enum `common.v1.json#/$defs/dealStatus` и
      `executionPhase` (совпадают с `deal_state.v2.json`, это проверяет тест); удаление — не статус:
      в строке результата `operation` после `delete` статус `deleted`, в событии — `deleted`.
    - `dealSummary`/`dealDetail` — allow-list `backend/trade/public_views.py` (без `source_refs`,
      `event_journal`, `status_history`, `orders`, `owner_user_id`, `broker_instrument`);
      `dealDetail.deal` — `deal.public.v1.json`.
  - `gp.channel.v2`: `list`, `set` (`items[]`; без `request_id` — push владения),
    `delete` (`ids[]` и/или `instrument_keys[]` — «удалить все свободные примитивы
    инструмента» одним сообщением; примитивы плана в `rejected[]` с `conflict`;
    без `request_id` — push удаления), `indicator.list|set|delete`, `style`, `error`.
  - Ряды данных графика: `dataset.list|set|delete` (та же схема, что у `indicator.*`:
    запрос/ответ/push без `request_id` для общих, `rejected[]`). `$defs/dataset` в
    `gp.v2.json`: `id` (`dataset-xxxx-xxxx-xxxx`, `$defs/datasetId`), `parent_id` (родитель: группа — для ряда и
    группы, общий ряд — для тени; нет или `null` = корень; циклы запрещены), `scope` (`shared|personal`), `name`
    (1..64; обязателен у ряда и группы, у тени необязателен), `field`
    (`$defs/datasetRef`: `candles` | `<source>.<field>` | `…@median(N)` | `…@window(N)`; неизменяем после
    создания), `unit` (заполняет сервер только у рядов, в `set` игнорируется), `style` (`$defs/datasetStyle` =
    `candleStyle` | `seriesStyle`, у группы `{}`; полный стиль по умолчанию; см. «Канон стилей» ниже). Вид строки определяют данные: ряд — есть `field`; группа — `field` нет; тень — `field` нет, `scope=personal`, `parent_id` — общий ряд, свой `id`. `dataset.list`: пользователю — общие ряды и группы и его тени, персоналу ещё свои
    ряды и группы. `set` со `scope=personal` — любой пользователь, но только как тень существующего
    общего ряда (`parent_id`) со стилем того же вида, не больше одной на ряд (`validation_error`); собственный ряд или группа — только
    персонал (`forbidden`); `set` со `scope=shared` — только персонал. `delete` своей тени
    («сбросить») — любой пользователь; общего ряда — только персонал, вместе с тенями; непустую группу и ряд, на который ссылается общий пресет или условие, удалить нельзя (`conflict`). Пуш общего
    ряда — всем, тени и собственного ряда — только владельцу. Соответствие формы стиля виду ряда (`candleStyle` у
    `candles`, `seriesStyle` у остальных) схема не проверяет — это делает сервер
    (`validation_error`).
  - Пресеты графика: `preset.list|set|delete`. `$defs/preset`: `id`, `scope`
    (`shared|personal`), `name` (1..64), `panes` `{price, upper, lower}` — массивы
    `presetItem = {dataset, visible?, scale?}` (≤16 в панели; порядок = порядок отрисовки и
    легенды; без `style`: стиль принадлежит ряду; `visible` по умолчанию `true`; `scale` —
    `right` общая правая шкала панели, `left` общая левая, `own` своя невидимая шкала ряда;
    нет — по умолчанию по классу шкалы ряда). Пресет — снимок раскладки: применение копирует
    его в слот графика. Правила проверяет сервер (`validation_error`): ≤16 в панели, ряд не
    повторяется на одной панели, ряд существует, это именно ряд (не тень и не группа) и виден владельцу. Общие пресеты пишет и
    удаляет только персонал (иначе `forbidden`) и ссылаются только на общие ряды. Свечной ряд в
    панели не кладётся. Индикаторы WMA/KAMA/PSAR
    рисуются на `price` поверх свечей вне пресета; `$defs/indicator` — `{id, type,
    settings, style, scope}` (`inputs`, `fieldRef` и `settings.seriesType` убраны).
  - `market.fields.v2`: `get fields` без `instrument_key` отдаёт полный каталог источников
    и полей, только персоналу (остальным `error` `forbidden`); у каждого поля обязательные
    `unit` (`price|lots|rub|count|contracts|persons|ratio|hhi|percent`) и флаг `window`
    (допустим и обязателен `@window(N)`); в ответе `window_max_bars`. В `get fields`
    допустим суффикс `@window(N)` — окно N баров периода графика, N в 2..`window_max_bars`
    (например `positions.willco@window(180)`); колонка ответа — `<field>@window(N)`.
- `afb.gp.v2` добавляет категории `trendline` и `fibonacci`: обе двухточечные
  (`start` и `stop` обязательны, `text` запрещён). `trendline` — наклонный уровень: прямая
  через `start` и `stop`, продлевается вправо за `stop`; левее `start` не определён.
  Также добавлены `arrow_up`/`arrow_down` (одна точка, остриё на цене) и `rectangle`
  (прямоугольник строго между двумя углами, необязательный `text` ≤160).
- Параметры самого примитива (`start`, `stop`, `text`) в `afb.gp.v2` лежат не на корне,
  а в словаре `settings` (обязателен). Корень — только идентичность и серверное
  владение: `schema`, `id`, `instrument_key`, `kind`, `tradeplan_id`. `settings` строго
  типизирован по `kind` (каждая ветка `additionalProperties: false`):
  `line`/`line_enter`/`line_sl`/`line_tp` → `{start}` (`$defs/primitiveSettingsLine`),
  `arrow_up`/`arrow_down` → `{start}` (`primitiveSettingsLine`),
  `note` → `{start, text?}` (`primitiveSettingsNote`, `text` ≤160),
  `rectangle` → `{start, stop, text?}` (`primitiveSettingsRect`, `text` ≤160),
  `zone`/`ruler`/`trendline`/`fibonacci` → `{start, stop}`
  (`primitiveSettingsTwoPoint`). Новые параметры вида добавляются в `settings`, не
  затрагивая конверт. `set` заменяет `settings` целиком; `tradeplan_id` от клиента
  по-прежнему игнорируется.
- Управление индикаторами (замена легаси `settings/*` `indicators`) живёт в
  `gp.channel.v2`: `indicator.list` / `indicator.set` (upsert массива по `id`) /
  `indicator.delete`; дельта **общих** индикаторов приходит теми же `indicator.set`
  / `indicator.delete` без `request_id`. `$defs/indicator` в `gp.v2.json`: `id`,
  `type` (`wma|kama|psar|cot`), `scope` (`shared|personal`), `settings` (только параметры
  расчёта; `color`/`lineWidth`/`lineStyle`/`enabled` запрещены), `style` (обязательный
  `seriesStyle` — вид серии). Общие
  индикаторы создаёт/правит/удаляет только manager (иначе элемент в `rejected[]` с
  `forbidden`). Флага `enabled` в протоколе **нет**: показан ли индикатор на графике —
  настройка вида на устройстве (localStorage клиента).
- Стили отображения примитивов (замена `settings.interface.primitive_styles`):
  `afbws.gp.style.v2` — `styles` по видам примитивов (`$defs/primitiveStyles` в
  `gp.v2.json`, значение — `lineObjectStyle`). Запрос без `styles` — чтение, с `styles` —
  запись: создаёт/заменяет **личные** строки переданных видов; ответ и push на
  остальные соединения несут **итоговый** набор (личный стиль вида, иначе общий).
- Канон стилей (`gp.v2.json#/$defs`, единый для объектов графика). Атомы: `styleColor`
  (`^#[0-9a-f]{8}$` — только `#rrggbbaa` строчными, альфа обязательна, `ff` = непрозрачный),
  `styleLineWidth` (1–4), `styleLineStyle` (0–4, `LineStyle` lightweight-charts: 0 сплошная,
  1 точки, 2 штрих, 3 редкий штрих, 4 редкие точки), `styleSeriesType`
  (`Line|Area|Baseline|Histogram`). Стили (все ключи обязательны, лишних нет):
  `lineObjectStyle` `{color, lineWidth, lineStyle}` (виды примитивов, заменил
  `primitiveKindStyle`), `seriesStyle` `{seriesType, color, lineWidth, lineStyle, bottomColor?}` (`bottomColor` —
  цвет ниже базы, только при `Baseline`; нет — фронт рисует `#ef5350ff`; ряды не-свечи
  и индикаторы), `candleStyle` `{chartType: candles|bars, upColor, downColor, volumeUpColor,
  volumeDownColor}` (фитили рисуются цветом тела; `wickUpColor`/`wickDownColor` удалены).
  `datasetStyle` = `candleStyle` | `seriesStyle`.
- `notification.alarm.v1.json`: `instrument_key` (изначально опциональное; с Этапа 6
  программы единого каталога — обязательное, `ticker` — только отображение).
- Валидация: `payload_validation.validate_alarm` (только v2), `validate_gp` (только v2).

## 12. Семантика операторов условий (condition.v1.json)

`spec/schemas/condition.v1.json` — единый источник истины словаря операторов
условия, на который ссылаются `deal.v2.json`, `tradeplan.v2.json` (частично —
без строгой матрицы пар, см. §10) и `alarm.v2.json`. Одна и та же семантика
применяется одинаково к алармам, торговым планам и сделкам. Эталонная
реализация (не только описание) — `afb_bf_protocol.condition_semantics`
(stdlib `decimal`, без побочных эффектов); BF и AFB обязаны вычислять условия
через эту библиотеку, а не переизобретать сравнения на месте.

**Источники (`left.source`) и допустимые операторы:**

Для `price` полностью поддерживаются шесть операторов — ни один не
устаревший: `touch`, `above`/`below`, `breakout`/`breakdown`/`crossing`. Они
различаются и типом исполняемой BF заявки: `touch` → **лимитная** (цена от
best bid/ask ± `limit_offset_steps`), остальные пять → **рыночная**
(исполняется безусловно, без ограничения проскальзывания) — решение
принимает исключительно `belphegor.plan_engine.order_policy`, на проводе
никакого поля типа заявки не передаётся (deprecated с v1.11.0 блок `order`
в `deal.v2.json`/`tradeplan.v2.json` больше не читается BF).

| `left.source` | `right` | Операторы | Семантика | Исполнение BF |
|---|---|---|---|---|
| `price` | `const` | **`touch`** (или `op` опущен — совместимость со старыми сделками/планами) | уровень пройден между prev и cur: `min(prev, cur) <= level <= max(prev, cur)` | лимитная |
| `price` | `const` (или `primitiveRef` в ТП) | **`above`**, **`below`** | inclusive level: `above` = `cur >= level`, `below` = `cur <= level`; опциональный `duration` (реальные непрерывные секунды на monotonic clock BF; только BF) | рыночная |
| `price` | `const` | **`breakout`**, **`breakdown`**, **`crossing`** + обязательный `timeframe` | по последней **закрытой** свече `timeframe`: `breakout` = `open < level AND close > level`; `breakdown` = `open > level AND close < level`; `crossing` = любое из двух. Никогда не вычисляется внутри бара. | рыночная |
| `indicator` | `const` или `indicator` | `above`, `below`, `crosses_above`, `crosses_below`, `crossing` | скалярное сравнение (см. ниже) | — (не создаёт заявку напрямую) |
| `dataset` (ряд данных по `dataset_id`) | `const` или `dataset` того же `source` | те же 5 скалярных | `field` в условии нет (ряд определяет `dataset_id`); как индикаторы. Значения BF получает не с биржи (доступа нет), а из фида `dataset.update`, который толкает AFB (см. §16) — `current`/`previous` из последнего актуального (не stale) снапшота играют роль `cur`/`prev` | — (не создаёт заявку напрямую) |
| *deprecated*: `price` + `crosses_above`/`crosses_below`/тиковый `crossing` (без `timeframe`) | `const` | принимается | удаление в v2.0.0 | лимитная (как touch) |
| *deprecated*: `quote` (`bid`/`ask`) | `const` | принимается как раньше | из UI AFB убран; удаление в v2.0.0 | — |

**Скалярная семантика (5 операторов, `indicator`/`dataset` и deprecated
тиковые `price`/`quote`)** — с `cur`/`prev` слева и `ref_cur`/`ref_prev`
справа (для константы `ref_prev == ref_cur`):

- `above`: `cur > ref_cur` (на `price` с `op: above`/`below` — отдельная inclusive-семантика, см. `evaluate_price_level_op`)
- `below`: `cur < ref_cur`
- `crosses_above`: `prev <= ref_prev AND cur > ref_cur`
- `crosses_below`: `prev >= ref_prev AND cur < ref_cur`
- `crossing`: `crosses_above OR crosses_below`

Касание без ухода за уровень (`cur == ref_cur`) пересечением никогда не
считается. Граничная семантика **нестрогая** на стороне `prev`
(`<=`/`>=`, не `<`/`>`) — это специально фиксирует подтверждённый баг
пересечения (кейс 3.248 из логов аларма `alarm-5a01-4480-ba65`): при
`prev == ref` пересечение раньше не засчитывалось (использовалось строгое
`prev < ref`), хотя `cur` уже ушёл за уровень. И в AFB
(`_check_condition_two_series`), и в BF (`evaluate_event`) была одна и та же
дыра — фикс в общей библиотеке закрывает обе стороны разом.

**Защитное время (`duration`).** Опциональное целое ≥ 1 на price-условии с
`op: above|below` (после компиляции; UI может начать с `touch` и обязан
перевести оператор до публикации). BF держит условие истинным непрерывно
указанное число **реальных секунд** (monotonic clock): `false`, отсутствие
живых котировок для оценки, amend/pause/cancel условия и рестарт процесса BF
сбрасывают прогресс; прогресс **не** пишется в deal state. AFB-эмуляция
черновых планов и алармы поле игнорируют. Протокол **не** запрещает
`duration` одновременно на нескольких legs одной сделки — UI может
ограничивать «время или доли» отдельно.

**Уровень тренда (`rightTrend`).** Правая часть price-условия может быть
`{"trend": {"start": {"time", "price"}, "stop": {"time", "price"}}}` (точки как
в `gp.v2`, `time` — unix-секунды). Допустима только для `price` с операторами
`above`/`below` (+`duration`) и `breakout`/`breakdown`/`crossing`; `touch` с
трендом в сделках и планах запрещён (он исполняется лимитной заявкой по
фиксированной цене) — схема это выражает (ветка `touch` принимает только
`const`). Уровень в момент `t`:
`L(t) = start.price + (stop.price - start.price) * TT(start.time, t) / TT(start.time, stop.time)`,
где `TT(a, b)` — **торговые** секунды между `a` и `b` по календарю MOEX
секции инструмента (`condition_semantics.trading_seconds_between`): считаются
только торговые фазы (аукционы — не торговля), ночи, выходные и клиринги не
считаются; будущее берётся из проекции календаря. За `stop.time` линия
продолжается с тем же наклоном. Условие **ложно**, если `t < start.time`,
`TT(start, stop) == 0` или календаря секции нет (как протухший датасет).
Свечные операторы берут `L` на время закрытия свечи. Эталон —
`condition_semantics.level_at(right, t, sessions)` (`None` = условие ложно);
интервалы торговых фаз подают AFB (`TradingCalendar`) и BF (`CalendarStore`).

**Ссылка на примитив-уровень (планы и алармы).** `primitiveRef` =
`{"primitive_id", "edge"?}`; допустимые kind: `line_enter`, `line_sl`,
`line_tp`, `zone`, `trendline` (и `line` — только для совместимости со
сохранёнными планами). В торговом плане AFB разрешает ссылку при компиляции:
`line*` → `const` = `start.price`; `zone` → `const` границы по `edge`
(`upper` = max, `lower` = min из `start.price`/`stop.price`); `trendline` →
`rightTrend` с точками примитива. Без `edge` граница выбирается по роли ноги и
направлению плана: лонг — вход/тейк `upper`, стоп `lower`; шорт — вход/тейк
`lower`, стоп `upper`. `edge` имеет смысл только для зоны. В аларме
(`alarm.v2`, `right` = `{const}` или `primitiveRef`) AFB разрешает ссылку на
каждом тике: `line*` → `start.price`, `zone` → граница (для зоны `edge`
**обязателен** — роли нет; схема kind примитива не видит, проверяет AFB),
`trendline` → `level_at(now)` в торговом времени. Удаление примитива
каскадно удаляет алармы, ссылающиеся на него (делает AFB при `gp.delete`).

Отсутствие данных (значение `None`/недоступно) в любой точке вычисления →
`False`, никогда исключение — инвариант BF сохраняется во всех трёх
компонентах.

## 13. Enrollment (пользовательская привязка ключей BF ↔ AFB)

Первичный обмен Ed25519-ключами и повторная привязка (ротация) идут не как
ручное копирование файлов, а как отдельный protocol-flow поверх того же
`ws://` (без TLS): одноразовый токен высокой энтропии + HMAC-подтверждение
публичных ключей обеими сторонами — активный MITM без токена не может
подменить ключ ни одной из сторон. Реализация — единая для обеих сторон
библиотека `afb_bf_protocol.enrollment` (не переизобретать на месте).

### 14.1 Пейринг-токен и строка привязки

**Токен**: `bf1_` + lowercase-base32-без-паддинга от `secrets.token_bytes(20)`
→ 36 символов, 160 бит энтропии. Никогда не логируется; наружу — только
внутри строки привязки. `PAIRING_TOKEN_PREFIX = "bf1_"`.

**Строка привязки** (то, что пользователь копирует из UI AFB и вставляет в
setup-мастер BF): `afbpair1_` + b64url-без-паддинга от
`canonical_json({"v": 1, "afb": "<afb_ws_url>", "bf": "<bf_id>", "tok": "bf1_…"})`.
`PAIRING_STRING_PREFIX = "afbpair1_"`. Секретность строки равна секретности
токена внутри неё; версия `v` даёт форвард-совместимость формата.

### 14.2 MAC-ключ и нонсы

```
K = HMAC-SHA256(key=UTF-8(token), msg=b"afb-bf-enroll.v1|kdf")
```

`ENROLL_CONTEXT = "afb-bf-enroll.v1"`. BF выводит `K` локально из токена,
полученного из строки привязки. AFB вычисляет `K` в момент выдачи токена и
хранит **только** `mac_key` (hex) + `token_sha256` + `expires_at` +
`attempts_left` — сам токен на AFB нигде не персистится.

`client_nonce`/`server_nonce` = `base64url(16 случайных байт)`.

### 14.3 Точные строки под HMAC-SHA256(K, ...)

```
MAC_request  = "afb-bf-enroll.v1|bf2afb|" + bf_id + "|" + client_nonce + "|" + sha256_hex(bf_public_key_pem)
MAC_response = "afb-bf-enroll.v1|afb2bf|" + bf_id + "|" + client_nonce + "|" + server_nonce + "|" + sha256_hex(afb_public_key_pem)
```

`bf_public_key_pem`/`afb_public_key_pem` — PEM-строка ровно как в JSON-поле
конверта (не перепарсенная); `sha256_hex` считается ДО парсинга ключа, чтобы
не парсить недоверенный ввод раньше MAC-проверки. `bf_id` ограничен
`^[A-Za-z0-9_-]{1,64}$`, нонсы — base64url, хэши — hex, так что разделитель
`|` не создаёт неоднозначности. Директиональные метки `bf2afb`/`afb2bf`
исключают отражение запроса как ответа; `bf_id` в MAC не даёт перенести
токен на другой коннектор; `client_nonce` в ответе даёт свежесть. Сравнение
MAC — только `hmac.compare_digest` (`afb_bf_protocol.enrollment.macs_equal`).

### 14.4 key_id как отпечаток ключа

`signature.key_id` конверта (и `public_key_id` в реестре AFB) — это
**отпечаток ключа**, не произвольная метка:

```
key_fingerprint(pub) = sha256(DER(SubjectPublicKeyInfo(pub))).hexdigest()[:12]
```

(`afb_bf_protocol.signing.key_fingerprint`). DER, а не PEM-строка — не зависит
от переносов строк. Обе стороны вычисляют его из самого ключа; поле не
валидируется как условие доверия (это делает MAC/подпись), а служит дешёвой
диагностической сверкой целостности при enrollment.

### 14.5 Обмен (один round-trip по тому же `/bf/v1`)

```mermaid
sequenceDiagram
    participant BF
    participant AFB

    BF->>BF: генерирует Ed25519-пару в памяти
    BF->>AFB: session.enroll_request (self-signed новым ключом)
    note right of BF: bf_id, client_nonce, bf_public_key (PEM),<br/>mac = MAC_request, protocol

    AFB->>AFB: shape-валидация → replay-дедуп →<br/>pending pairing (TTL/attempts) →<br/>timing-safe проверка MAC_request →<br/>парсинг ключа → сверка key_fingerprint
    AFB->>AFB: атомарно пишет PEM в secrets/bf_keys/{bf_id}.pem,<br/>мутирует реестр, рвёт живую сессию bf_id
    AFB->>BF: session.enroll_response (подписан боевым ключом AFB)
    note left of AFB: server_nonce, afb_public_key (PEM),<br/>mac = MAC_response, bf_name, protocol
    AFB->>BF: close 1000

    BF->>BF: проверяет MAC_response → парсит ключ AFB →<br/>проверяет им подпись конверта
    BF->>BF: только теперь атомарно персистит файлы<br/>(private key 0600)
    BF->>AFB: переподключение обычным session.hello (новым ключом)
```

1. **BF** генерирует Ed25519-пару в памяти, шлёт `session.enroll_request` —
   обычный конверт протокола, **self-signed** новым ключом (proof-of-possession;
   никакого `alg: "none"`), `signature.key_id` = отпечаток нового ключа.
2. **AFB**: shape-валидация → replay-дедуп (`message_id`) → находит запись
   реестра по `bf_id` → pending `pairing` (TTL, `attempts_left`) →
   timing-safe проверка `MAC_request` → парсинг присланного ключа →
   self-подпись собственным продовым ключом → сверка
   `key_fingerprint(bf_public_key) == envelope.signature.key_id`.
3. **AFB**: атомарно пишет PEM в `secrets/bf_keys/{bf_id}.pem` (tmp+`os.replace`),
   мутирует запись реестра (`public_key_file`, `public_key_id` = отпечаток,
   удаляет `pairing`), рвёт **живую** сессию этого `bf_id`, если была, отвечает
   `session.enroll_response` (подписан боевым ключом AFB): `server_nonce`,
   `afb_public_key` (PEM), `mac = MAC_response`, плюс `bf_name`/`protocol` —
   идентичность для конфига BF (эти два поля не под MAC; их целостность даёт
   Ed25519-подпись конверта уже доверенным ключом AFB). Закрывает сокет кодом
   **1000**.
4. **BF**: проверяет `MAC_response` timing-safe → парсит ключ AFB → проверяет
   им подпись конверта → **только теперь** атомарно персистит файлы (приватный
   ключ с правами 0600) → переподключается обычным подписанным
   `session.hello` новым ключом.
5. Любой отказ AFB на шаге 2 → close **4004 "enroll rejected"** без
   уточнения причины (нет оракула для подбора); при валидном pending pairing
   и неверном MAC — `attempts_left -= 1`, при достижении 0 — блок `pairing`
   удаляется целиком (нужен новый код от AFB).

Крах в середине не оставляет полусостояния: BF не пишет на диск до
верифицированного `MAC_response`. Гонка «AFB потребил токен, BF потерял
ответ» решается выдачей нового пейринг-кода — старый токен на AFB уже нельзя
использовать повторно (запись `pairing` заменяется/удаляется).

`enabled` коннектора **не** авто-включается по факту успешного enrollment —
это отдельное риск-решение менеджера; enrollment работает и при
`enabled: false`.

### 14.6 Перепривязка (ротация)

Тот же механизм используется для перевыпуска ключа BF, но инициируется
**только со стороны AFB**: `session.reenroll_request` (payload: `bf_id`,
опционально `reason`), подписанный боевым ключом AFB — команда «подними
setup-страницу для перепривязки». BF, получив её на живой сессии, поднимает
setup-мастер заново (торговля на старых ключах продолжается, пока новый
enrollment не завершится успехом). Старый ключ AFB заменяет только по факту
успешного `session.enroll_request` — до этого момента текущая сессия BF
остаётся рабочей.

### 14.7 Известный остаточный риск

Setup-страница свежей (ещё не привязанной) облачной BF на `ws://` открыта и
примет **любую** валидную строку привязки, в том числе не ту, что
предназначалась этому экземпляру — окно между разворачиванием BF и тем,
когда настоящий пользователь успевает вставить свой код. Приняли осознанно:
окно мало, есть rate-limit на попытки, а второй шаг (ввод брокерского токена)
чужой строкой у настоящего владельца аккаунта не пройдёт (брокер вернёт 403).
Рекомендация — привязывать сразу после запуска BF.

## 14. MQTT-уведомления информера (`afb.notification.alarm.v1`)

Схема: `spec/schemas/notification.alarm.v1.json`. Это **не**
wire-сообщение AFB↔BF и **не** подписанный конверт — AFB публикует JSON в MQTT
топик `<topic_base>/alarms/<user_id>` при срабатывании пользовательского
аларма; демон **informer** (`AFB/informer/`) подписывается и рассылает
Telegram/e-mail.

Поле `condition` повторяет `alarm.v2.json#/$defs/alarmConditionNode` (тот же
`conditionNode`, что в `afb.alarm.v2`). Блок `display` **обязателен** и
заполняется бэкендом AFB до публикации — человекочитаемые строки для
информера (зеркало карточек аларма во фронтенде). Информер **не** читает
`config/users` и securities — только MQTT.

| Поле | Смысл |
|---|---|
| `instrument_key` | **обязательное**; идентичность инструмента. `ticker` — только отображаемое имя, не идентификатор |
| `triggered_value` | значение, по которому сработало условие (цена, индикатор, поле dataset) |
| `instrument_price` | цена инструмента (`price_data.last`) в момент срабатывания |
| `timestamp` | добавляется `MQTTPublisher` при публикации (ISO-8601) |

Форматирование `display` — `afb_bf_protocol.alarm_display` (порт
`alarmConditionDescription.ts`). Валидация на рантайме —
`afb_bf_protocol.payload_validation.validate_notification` (extra
`[validation]`). Примеры: `examples/notifications/alarm.*.json`.

## 15. MQTT-уведомления о сделках (`afb.notification.deal.v1`)

Схема: `spec/schemas/notification.deal.v1.json`. Как и alarm-уведомления —
**не** wire-сообщение AFB↔BF, **не** подписанный конверт. AFB публикует JSON в
MQTT топик `<topic_base>/deals/<user_id>` при событиях жизненного цикла
сделки, на которые подписан пользователь (Настройки → Торговля); демон
**informer** рассылает Telegram/e-mail.

Поле `category` — одна из пяти категорий, которыми управляют пользовательские
тумблеры: `trigger` (триггер условия входа/выхода), `order_placed`
(выставление ордера), `order_executed` (исполнение ордера, полное или
частичное), `position` (изменение позиции на счёте), `close` (закрытие сделки
с финансовым результатом). Поле `event` хранит исходный wire-тип события
(`condition.triggered`, `order.filled` и т.п.) — только для трассируемости.

| Поле | Смысл |
|---|---|
| `instrument_key` | **обязательное**; идентичность инструмента сделки. `ticker` — только отображаемое имя, не идентификатор |
| `at` | время события BF (`market_now_iso()`), прокинутое из payload исходного события `order.*`/`position.*`/`deal.*` — опционально, может отсутствовать у старых BF |
| `realized_pnl` | финансовый результат, заполняется для `category: close` |
| `timestamp` | добавляется `MQTTPublisher` при публикации (ISO-8601) |

Валидация — тот же `afb_bf_protocol.payload_validation.validate_notification`,
диспетчеризация по `obj["schema"]`. Примеры: `examples/notifications/deal.*.json`.

## 16. Dataset feed (`dataset.update` / `dataset.subscribe`)

### Зачем

У AFB есть платная подписка на биржевую статистику MOEX/Algopack (наборы
данных `positions`, `trades`, `hhi`, `depth`, `obstats` — см. §12; в условии — ряд данных по `dataset_id`), которую использует
`dataset`-ветка `condition.v1.json`. У BF доступа к бирже/Algopack **нет и не
будет** — токен Algopack привязан к IP AFB и не может быть роздан демонам.
Поэтому единственный способ дать BF вычислять dataset-условия самому —
AFB **пушит** демону последние срезы нужных датасетов сообщением
`dataset.update` (`system`/`afb2bf`, схема
`spec/schemas/payloads/dataset.update.json`, пример
`examples/dataset.update.json`).

Это заменяет прежнюю схему `deal.signal` (§4.4, deprecated), где AFB сам
оценивал dataset-условие и слал разовый сигнал по факту срабатывания. Теперь
условие целиком вычисляет BF (`afb_bf_protocol.condition_semantics`, как и
все прочие источники), а AFB лишь поставляет сырые данные.

### Кто определяет потребность

AFB, а не BF. Потребность в датасетах AFB выводит из условий **опубликованных
на данный BF сделок** — обходит все ноги (`entry`, `stop_loss`, `take_profit`)
и обе стороны сравнения (`left` и `right`, поскольку `right` тоже может быть
`datasetExpr` того же `source` — см. `condition.v1.json`, ветка «dataset
operator»). BF ничего не запрашивает и не подписывается сам — см.
`dataset.subscribe` ниже.

### Snapshot-семантика

`dataset.update.payload.datasets` — **полный** актуальный набор записей,
которые нужны данному BF, а не дельта. При получении сообщения BF **целиком
замещает** свой кэш этим массивом (replace-all); запись, отсутствующая в
очередном `dataset.update`, считается удалённой, а не «неизменной». Пустой
массив `datasets` — валидное сообщение, означающее «сейчас ничего не нужно»
(например, если на BF не осталось опубликованных сделок с dataset-условиями).

### Staleness

Каждая запись несёт `as_of` (ISO-время среза **на бирже**, не время отправки
AFB) и `stale_after_sec` (TTL в секундах, задаёт AFB). Запись действительна,
пока `now <= as_of + stale_after_sec`; как только это условие перестаёт
выполняться, BF обязан считать данные **отсутствующими** — dataset-условие
вычисляется в `false` (fail-safe-инвариант протокола: отсутствие данных в
любой точке вычисления → `false`, никогда исключение, см. §12). Вход по
такому условию просто не происходит; сама сделка при этом **не ставится на
паузу** и никак иначе не пенализируется — как только придёт свежий
`dataset.update` (запись снова не stale), оценка условия возобновляется
автоматически на следующем цикле, без какого-либо ручного вмешательства или
отдельного сообщения на возобновление.

### `current` / `previous` и cross-операторы

`current` — **число**: значение ряда данных для текущего среза; `previous` —
значение предыдущего среза, **опционально** (может не быть, например сразу
после подключения BF, пока AFB не накопил вторую точку). Оба нужны, чтобы BF
мог сыграть роль `cur`/`prev` из скалярной семантики операторов (§12): для
`above`/`below` достаточно `current`, а для
`crosses_above`/`crosses_below`/`crossing` обязательно нужен и `previous` —
без него BF не может вычислить пересечение и, по тому же fail-safe-инварианту,
условие остаётся `false`.

### Ключевание записей

Каждая запись `dataset.update` ключуется по паре (`dataset_id`, инструмент).
`dataset_id` — id реального ряда данных (`gp.v2.json#/$defs/dataset`,
`dataset-xxxx-xxxx-xxxx`), тот же, что в условии. Инструмент — `instrument`
(`common.v1.json#/$defs/instrument`), тот же, что фигурирует в условии сделки;
BF сопоставляет записи с условиями по (`dataset_id`, `ticker`). AFB сам
резолвит биржевые особенности нейминга **до** отправки: например, статистика по
`positions` для фьючерса на MOEX ключуется базовым активом контракта, а не
кодом самого фьючерсного контракта. BF об этой логике ничего не знает и не
должен.

### Ряд данных в условии

`datasetExpr` = `{source: "dataset", dataset_id}`; `field` и `params` в условии
нет. `dataset_id` — id ряда (`user_dataset`, `gp.v2.json#/$defs/dataset`),
годного для условий: `field` ряда — `<source>.<name>` без модификаторов
`@median`/`@window`, и такая пара есть в словаре условий AFB для рынка
инструмента. Свечи, группы и тени не допускаются (тень AFB при записи
нормализует к родительскому ряду). Правая часть узла — константа или другой
годный ряд **того же `source`** (первая часть `field`: тот же срез и то же
время); это проверяет AFB, не схема. AFB сам переводит `dataset_id` → поле →
значение при формировании фида; BF полей не знает и ничего не переводит.
Устаревшие виды условий (`dataset_id` = `positions`/`orders`/`hhi`/`trades`/
`depth`/`obstats`/`volume` + `field`) в протоколе больше не допускаются.

### Частота обновления

Сейчас MOEX republish-ит эту статистику примерно раз в 5 минут; в будущем
планируется переход на раз в минуту. BF не хардкодит никакой конкретный
период — фактический TTL каждой записи AFB сообщает через `stale_after_sec`,
так что смена биржевой частоты обновления не требует изменения протокола.

### `dataset.subscribe` — зарезервировано, не реализовано

`spec/schemas/payloads/dataset.subscribe.json` (`system`/`bf2afb`) резервирует
на будущее возможность BF запросить у AFB дополнительную подписку на датасет.
**Сейчас это НЕ реализовано ни в BF, ни в AFB**: AFB и так сам вычисляет
полный набор нужных датасетов из условий опубликованных сделок (см. выше), а
BF ничего не отправляет и не обязан уметь это делать. Фикстуры-примера для
этого типа в `examples/` намеренно нет.

## 17. Связывание ног внутри роли (`leg.logic`)

### Зачем

До этого поля единственная трактовка нескольких ног (`entry[]`, `stop_loss[]`,
`take_profit[]`) в `afb.deal.v2`/`afb.tradeplan.v2` — это **доли объёма**:
`percent` каждой ноги режет общий объём роли. Не было способа выразить «войти,
когда выполнятся **все** условия сразу» (логическое И) или «войти по **любому**
из уровней на полный объём, а не по доле» (логическое ИЛИ).

### Поле — на ноге, не на роли

Каждый элемент списка `entry`/`stop_loss`/`take_profit` (в обеих схемах —
`deal.v2.json` и `tradeplan.v2.json`) может нести опциональное поле `logic`
(`$defs.legJoin` в `deal.v2.json`, значения `split`/`and`/`or`). Это —
**инфиксный оператор связи с предыдущей ногой в том же списке**, а не режим
роли целиком. **Отсутствие поля ≡ `split`** — сегодняшнее поведение, без
исключений; старые сделки и планы, сохранённые до появления этого поля,
не мигрируют. У **первой ноги** списка `logic` не имеет смысла (связывать не
с чем) — производитель обязан её опускать или слать `split`; читатель её
игнорирует, если она всё же пришла.

### Грамматика: группы и корзины

Разбор списка ног — в две ступени, слева направо, с приоритетом **`and` выше
`or`** (`split` всегда начинает новый термин верхнего уровня):

1. **Группа** — подряд идущие ноги, связанные `and`. Оценивается как единая
   заявка на весь объём группы: гейтующие подусловия должны быть истинны
   **одновременно**, в один и тот же проход оценки условий.
2. **Корзина** — подряд идущие группы, связанные `or`. Каждая группа корзины
   остаётся независимой заявкой на рынке, но все они делят **один общий
   бюджет объёма**: как только суммарное исполнение по корзине достигает
   бюджета, оставшиеся заявки корзины снимаются с рынка.
3. `split` начинает новую корзину. Корзины делят общий объём роли между собой
   по `percent` — ровно как сегодня для одиночных ног.

```yaml
entry:
  - {condition: a}                 # начало (logic отсутствует)
  - {condition: b, logic: or}      # ИЛИ — новая группа в той же корзине
  - {condition: c, logic: and}     # И — вяжет крепче, продолжает группу b
# ⇒  a ИЛИ (b И c)
```

`percent` относится к **корзине** и осмыслен только на её первой ноге (той,
чей собственный `logic` отсутствует/`split`); на ногах, присоединённых через
`and`/`or`, `percent` **не допускается**.

Нога, за которой ничего не следует (или следующая нога снова `split`),
образует корзину из одной группы из одной ноги — поведение при этом
неотличимо от сегодняшнего, независимо от значения `logic`.

Схема **не проверяет** ни положение поля (что оно бессмысленно на первой
ноге), ни то, что производитель прислал — эти зависящие от места правила, как
и остальные позиционные ограничения этого вокабуляра, остаются на стороне
потребителя (см. BF `belphegor/protocol/validation.py`); в частности BF
сейчас дополнительно требует **однородности** значения `logic` у ног со
второй и далее в пределах одной роли (все `and`, либо все `or`, либо все
`split`/отсутствуют) — так что произвольная вложенность вида
`a ИЛИ (b И c)` протоколом уже выразима, а вот `a ИЛИ b И c` (смешение)
BF сегодня отклоняет; снятие этого ограничения не потребует изменения схемы.

### Что это НЕ меняет

Связывание ног **не влияет** на тип исполняемой заявки (LIMIT vs MARKET) —
это по-прежнему решает только оператор условия (`touch`/`above`/`below` →
лимитная, остальные → рыночная, см. §12,
`belphegor.plan_engine.order_policy`). Для группы (`and`) тип заявки
выбирается по тому же правилу применительно к единственному ценовому
подусловию группы, если оно ровно одно и несёт ненулевой уровень; при
нескольких ценовых подусловиях или их отсутствии заявка рыночная.

Это не меняет вокабуляр условий (`condition.v1.json` не тронут) и не
вводит групповые узлы условия на проводе: `entry`/`stop_loss`/`take_profit`
остаются плоскими списками ног с одиночными `event`-условиями, ровно как
сегодня. Группировка подусловий группы в единое условие оценки — деталь
исполнения на стороне BF (пакет `afb-bf-protocol` не занимается
исполнением, только описывает формат); протокол лишь передаёт список ног
и оператор связи между соседними.

### Обратная совместимость и MINOR

Поле новое, опциональное, на элементах списков в обеих схемах (`deal.v2.json`,
`tradeplan.v2.json`) — обратносовместимое расширение протокола AFB↔BF,
поэтому релиз — **MINOR**. `condition.v1.json` не меняется вообще.

## 18. Trading calendar feed (`calendar.update`)

### Зачем

BF исторически гейтит торговлю фиксированным окном времени суток и
`weekday() < 5`, поэтому дёргает брокера (свечи, tradable-check, observed
poll, watchdog) и в выходные, и ночью, и в праздники — данных о
биржевом календаре (выходные/праздничные сессии MOEX, границы фаз
торгов) у него нет и не будет: MOEX-специфичные календарные источники
(`calendars/{section}.json`, `calendars/{section}/session.json`) требуют
токена, который есть только у AFB. Поэтому, как и с dataset-фидом (§16),
AFB сам собирает календарь и **пушит** его BF сообщением `calendar.update`
(`system`/`afb2bf`, схема `spec/schemas/payloads/calendar.update.json`,
пример `examples/calendar.update.json`).

### Согласование (`features.market_calendar`)

Отправляется только BF, объявившему `daemon.capabilities.features.market_calendar: true`
(`payloads/daemon.capabilities.json`). BF, не объявивший этот флаг, никогда
не получает `calendar.update` и продолжает гейтить торговлю по своему
локальному конфигу (off-hours окно) — обратная совместимость со старыми
сборками BF не ломается.

### Snapshot-семантика

`calendar.update.payload.sections` — **полный** актуальный календарь, а не
дельта. При получении сообщения BF **целиком замещает** свой кэш календаря
этим массивом (replace-all); секция/день/окно, отсутствующие в очередном
`calendar.update`, считаются удалёнными, а не «неизменными». Горизонт
снимка (`horizon_until`) сейчас — «сегодня + 7 дней» на стороне AFB, но
задан полем, а не захардкожен на стороне BF.

### Структура снимка

- `sections[]` — по одной записи на пару (`exchange`, `section` ∈
  `stock`/`futures`/`currency`):
  - `days[]` — статус каждого календарного дня: `is_traded`, `kind`
    (`N` — обычный торговый день, `W` — сессия выходного дня, `H` —
    праздник, не торгуется), `trade_session_date` — торговая дата, в
    которую засчитывается активность этого дня (для `N` совпадает с
    `date`, для `W` — обычно следующий понедельник, для `H` — `null`);
  - `windows[]` — временные окна фаз торгов, ДВУХ категорий:
    - **непрерывная торговля** (`phase` ∈ `morning`/`main`/`evening`/
      `weekend`/`closing_price` — сделки реально идут; `closing_price` —
      синтетическая фаза, которую AFB сама достраивает на несколько минут
      после `closing_auction` до вечерней сессии, MOEX её в `session.json`
      отдельно не называет);
    - **аукцион** (`phase` ∈ `opening_auction`/`closing_auction` — период
      сбора заявок: заявки уже принимаются, но сделок ещё/уже нет).

    Неизвестная строка `phase` трактуется BF как обычная торговля
    (fail-open) — гейтить по категории имеет смысл только для двух
    перечисленных аукционных имён. `start`/`end` — ISO-время с оффсетом
    биржи. Разрешение окна по конкретному инструменту — **board → section**
    (уровень `secid` в windows остался в схеме для обратной совместимости,
    но AFB его больше не заполняет — см. `properties/windows/items/
    properties/secid`): окно с `board` действует на весь борд, окно без
    него — на всю секцию. `estimated: true` — окно спроецировано из
    выученного/дефолтного шаблона, а не взято из официального расписания
    дня биржи (MOEX отдаёт расписание сессии только на сегодня — всё, что
    дальше, обязательно проекция).

    BF использует категорию так: гейт ВХОДА в сделку (`reconcile_deal`)
    считает открытым и торговлю, и аукцион (заявку уже можно выставить в
    стакан); "тихие" проверки, которые не должна вводить в заблуждение
    неподвижная (или движущаяся без сделок) книга заявок аукциона —
    watchdog стрима, решения об опросах брокера вне рынка (`any_open`) —
    учитывают ТОЛЬКО непрерывную торговлю. AFB-сторона (`market_state`/
    `is_market_open`, будущие (whitespace) метки баров графика — `series.
    future_times`, см. `afbws/market.channel.v1.json#/$defs/series`)
    считает открытым ТОЛЬКО непрерывную торговлю — аукцион для AFB не
    торговое время.

### Staleness

Как и у dataset-фида: `as_of` + `stale_after_sec` задают TTL всего снимка
целиком (не по секциям/окнам отдельно). Пока `now <= as_of + stale_after_sec`,
снимок действителен; как только это перестаёт выполняться, BF обязан
**fail-safe** откатиться на свой локальный конфиг (off-hours окно и правило
торгового дня), а не замораживать последний известный календарь как
актуальный. Устаревший на BF снимок сигнализирует о потерянной/деградировавшей
связи AFB↔BF, а не о намеренно зафиксированном календаре.

### Дальнейшее использование (вне объёма Этапа 0)

Гейт исполнения по этому календарю в BF (`MarketHours`, приостановка опроса
брокера вне торговых окон) и вычисление `backend.is_market_open()`/
`backend.market_phase` на стороне AFB — отдельные этапы плана «Торговый
календарь MOEX» (см. `.claude/plans/`), не входят в это изменение.

---

## 19. Сверка при resync: `definition_hash`, `deal_seq`, комиссии

Resync по ревизии и статусу не показывает, что могло произойти со сделкой, пока не было связи. Добавлены необязательные поля (аддитивно: старая сторона их игнорирует, новая без поля собеседника работает по прежней сверке ревизия+статус).

### `definition_hash` — определение сделки (владелец AFB)

- Считает **только AFB**: SHA-256 (hex, 64 символа) от канонического JSON (`afb_bf_protocol.envelope.canonical_json`, десятичные строки в нормальной форме) allowlist-подмножества определения сделки. Передаётся в payload `deal.publish`, `deal.amend` и в элемент `deal.resync` (рядом с `deal`).
- **В хэш входит:** `revision`, `direction`, `target.bf_id`, `target.broker`, `target.instrument.{exchange, board, ticker, market}` (адрес площадки; `instrument_key` **не входит**), для `entry`/`stop_loss`/`take_profit` у каждой ноги `condition`, `percent`, `logic`; `sizing`; `execution_policy` в том виде, как его задал AFB (без дефолтов BF).
- **Не входит (AFB-only или BF-обогащение):** `owner`, `source` сделки и `source` ноги, `archive_reason`, `schema`; вся «обвязка» состояния AFB (`source_refs` с почтовыми уведомлениями, `afb_pnl`, `status_history`, `event_journal`, `orders`, `positions`, `observed`); всё, что пишет BF (`broker_instrument`, `broker_sizing`, `binding`, `conditions`, `validation`, `execution_legs`, цена/шаг/`broker_symbol`/`instrument_key` в `target.instrument`).
- BF **хранит присланное значение как есть и не пересчитывает**: он обогащает тело сделки, и свой хэш расходился бы с AFB без потери сообщений. В `session.resync_request` BF возвращает последнее принятое значение; расхождение при равных ревизиях — «потеряна/откатана правка», лечится существующими правилами (`resync_deal`, AFB авторитетен).
- Состав списка нормативен для AFB; BF его не использует.

### `deal_seq` — события исполнения (владелец BF)

- BF присваивает каждому событию сделки, которое пишет в журнал сделки (`order.*`, `position.*`, `condition.triggered`, `deal.status_changed`, `deal.report`, ...), монотонный номер и пишет его в **payload** (не в конверт: конверт закрыт схемой, а подпись покрывает только `payload_hash`). Номер хранится вместе со сделкой и переживает рестарт; на `deal.snapshot` — последний выданный, сам снимок номер не расходует.
- AFB хранит `applied_deal_seq`. Пропуск (пришёл 14 после 12) — потерянное событие. `session.resync_request.deals[id]` несёт `deal_seq` и `definition_hash` BF; `session.resync_response.deals[id]` — `applied_deal_seq` и `definition_hash` AFB.
- Если `deal_seq` BF больше `applied_deal_seq`, BF после `resync_response` повторно отправляет хвост журнала (номера выше применённого) с исходными ключами идемпотентности; повторы безопасны (AFB дедуплицирует по ключам и `trade_id`). Если хвост журнала обрезан — запасной путь: `deal.snapshot` + `deal.status_changed` + `deal.report`.

### Комиссии

- **Биржевой сбор** (Finam `AccountTrade.commission`, `BUYSELLFEE`) привязан к трейду → необязательное `deal.report.fills[].exchange_fee {value, currency}`. Брокер начисляет его после клиринга, поэтому закрывающий отчёт идёт без него, а позже BF отправляет **повторный `deal.report`** (те же fills, новый `deal_seq`/ключ идемпотентности) — получатель сливает по `trade_id` и не считает повтор вторым закрытием.
- **Брокерская комиссия** зависит от тарифа (за контракт, % от оборота за день, разные ставки по сторонам) и не делится по сделкам → только по счёту: `broker.accounts.accounts[].broker_fees[] {date, value, currency, transaction_id?}`, **скользящее окно последних дней** (полный снимок, а не дельта — потерянный пуш лечится следующим; AFB делает upsert по `(account_id, date)` и копит историю сам). `date` — торговый день в `market.timezone` BF; `value` положительное число = удержано.

---

## 20. Доступ: рукопожатие `auth` и канал `access` (AFB-сторонние)

Не AsyncAPI, канал AFB↔BF не пересекают — связка фронтенд↔бэкенд AFB.

### Модель доступа: три независимые оси (`common.v1.json#/$defs/access`)

| Ось | Значения | Что определяет |
|---|---|---|
| `tier` — кто | строка `^[a-z][a-z0-9_]*$` (`admin`, `manager`, `user`, `guest`, новый tier — данными, без правки протокола) | функции персонала (только tier `admin`/`manager`, независимо от `mode`; персонал всегда `full`); лимиты tier |
| `capabilities` — что доступно сейчас | `trade`, `virtual`, `screener`, `dataset`, `bonds` (набор задаёт код бэкенда) | **действующие сейчас** capabilities — готовый результат политики бэкенда: capabilities своего tier (в триале — `trial_tier` политики гостя, в льготе — tier последней подписки) ∪ capabilities tier с открытым окном доступа ∪ добавленные пользователю (только добавление — урезать функционал tier нельзя); персонал — все capabilities кода, кроме `trade`. Фронт определяет функционал **только** по `capabilities` и `limits`. `local` — не назначаемая: бэкенд сам добавляет её локальным пользователям (смена пароля на фронте); реальная торговля (`trade`) не холдится |
| `mode` — **deprecated** (этап 2е) | `full` / `basic` | только совместимость с фронтами до 2е: `full`, если `dataset` ∈ `capabilities`, иначе `basic`. Поле остаётся обязательным; новый фронт его не читает; удаление — после окна релизов |

Capabilities (`access.channel.v1.json#/$defs/capability`): `trade` — брокерские счета коннекторов BF и сделки на них; `virtual` — открывать виртуальные счета и проводить на них сделки (без неё торговый план сохраняется, сделка не порождается); объекты рисования и информирования (примитивы, алармы, индикаторы, избранное) — не capability, доступны всем и ограничиваются только `limits`; `screener` — выгрузки скринера, скоуп `futures` в `market subscribe`; `dataset` — наборы данных в `market series`, `oi`/`oi_daily` в `market snapshot`, `screener participants`; `bonds` — портфели облигаций (канал `bonds`).

`limits` — шесть ключей (`max_favorites_tickers`,
`max_primitives_per_user`, `max_sets`, `max_favorite_colors`, `max_connectors`, `max_virtual_accounts`), целые ≥0,
проверяются только при добавлении объектов (`max_virtual_accounts` — при открытии и переоткрытии виртуального счёта).

`trial` — пробный период: `null` (недоступен и не активен) | `{state: "available", days}` (можно
включить самому — `trial.start`) | `{state: "active", ends_on, days_left}`. `grace` — льготный
период после окончания подписки: `null` | `{ends_on, days_left}`. Даты — `YYYY-MM-DD` в поясе
сервера, действуют до конца указанного дня; `days_left = ends_on − сегодня + 1` (≥1) меняется в
полночь пояса сервера — блок меняется, приходит пуш `afbws.auth.v1`. Читатели — бэдж в строке
состояния, модалка триала, тост льготного периода. Все поля блока обязательны, кроме `window`.

`window` (необязательное, этап 2ж; бэкенды до 2ж не отдают) — открытое сейчас окно доступа: `null` |
`{title, ends_at}` (`title` — подпись tier окна, `ends_at` — конец окна ISO 8601 UTC, смежные окна
слиты; несколько открытых — окно tier с наибольшим rank). На границе окна приходит пуш
`afbws.auth.v1`: `null → объект` — окно открыто, `объект → null` — закрыто (тосты, бэдж
«<title> до HH:MM» в строке состояния). Функционал — по-прежнему только по `capabilities`/`limits`.

### `afbws.auth.v1` (capability `afbws.auth.v1`)

Первое сообщение соединения, `channel: "auth"`. Одна схема `afbws.auth.v1` — запрос, ответ и
пуш (конвенция каналов: ответные поля в запросе запрещены):

- запрос — `request_id`, `support[]`, `version` (сборка фронта, только логируется), `session_id?`
  (iframe без cookie);
- ответ (эхо `request_id`) — `user_id`, `timezone` (рыночное время на фронте),
  `support[]` (собственные capability бэкенда), `access`; `version`/`session_id`
  в ответе запрещены. Плоских `tier`/`capabilities`/`limits` легаси-`auth_ok` в типизированной
  форме нет — они в `access`;
- пуш (без `request_id`) — тот же ответ целиком при смене `access` соединения (наступила смена
  режима, персонал изменил tier/политику/capabilities/льготный период, пользователь включил пробный период,
  в полночь сменился `days_left`); клиент заменяет состояние auth.

`afbws.auth.error.v1` — `code` ∈ `unauthorized` (нет сессии, close 4001) | `session_invalid` (профиль не определён, 4001) | `invalid_request` (первое сообщение — не auth, 4000), `message`, `request_id?` (эхо, если запрос удалось прочитать); сервер сразу закрывает сокет.

Согласование: `support` клиент узнаёт только из ответа, то есть **после** выбора формы первого
сообщения. Поэтому фронт всегда шлёт `afbws.auth.v1`, а бэкенд принимает обе формы
(легаси `type: "auth"` и схему) и отвечает в форме запроса. `afbws.auth.v1` в `support` лишь
сообщает клиенту, что бэкенд понимает новую форму. Удаление легаси — отдельным решением.

### `afbws.access.channel.v1` (capability `afbws.access.channel.v1`)

Сообщения повторяют таблицы базы доступа бэкенда (`tiers`, `tier_members`, `user_capabilities`,
`users`, `subscriptions`). В состав tier входят группы провайдера и пользователи лично; tier
пользователя = личный → иначе по группам (старший по rank) → иначе tier по умолчанию (минимальный
rank). Capabilities пользователя = capabilities tier ∪ добавленные ему. Модель не знает конкретного провайдера авторизации: внешние группы адресуются
парой (`provider`, `group_id`), `provider` — id адаптера (`getcourse`, `local`; строка, не enum).
Один schema id на операцию (`afbws.access.<op>.v1`) = запрос = ответ (эхо `request_id`);
`request_id` обязателен в каждом запросе; запрос и ответ различаются наличием ответных полей,
ответные поля в запросе запрещены.

Персонал — два зарезервированных кодом tier: `admin` (rank 999) и `manager` (rank 100);
staff = admin + manager. Операции разделены по обязанностям; чужая операция → `error` с `forbidden`.

| Операция | Кто | Запрос | Ответ |
|---|---|---|---|
| `users.list` | staff | — | `items[]` (`userRow`) — все пользователи реестра (входившие и созданные admin), без фильтров и пагинации; `tiers[]` (`tierLabel` `{tier, title}`, все tier), `capabilities[]` (`capabilityLabel` `{capability, title}`) и `providers[]` (`providerLabel` `{provider, title}` — провайдеры для `users.add`) — подписи из кода бэкенда, фронт их не хардкодит |
| `users.add` | admin | `items[]` `{provider, external_id, name?, tier, capabilities?, password?}`: `external_id` — id у провайдера (`getcourse` — id в GetCourse, проверяется через API, имя берётся оттуда; `local` — логин), `user_id` строит адаптер провайдера; `password` — только `local`, для него обязателен; хранится хэшем, не логируется и не возвращается | `items[]` (`userRow`; `last_seen_at = null` до первого входа) |
| `users.set` | staff; поле `tier` — только admin (иначе `forbidden`) | `items[]` `{user_id, name?, tier?, capabilities?, grace_until?}` — хотя бы одно поле кроме `user_id`: `name` (строка \| `null` — снять, показывается имя от провайдера; у `local` пишется и в реестр локальных пользователей), `tier`, `capabilities` (добавленные пользователю, замена целиком, `[]` — снять все), `grace_until` (дата \| `null` — снять льготный период) | `items[]` (`userRow`) |
| `users.delete` | admin | `items[]` `{user_id}` | `items[]` `{user_id}` |
| `trial.start` | любой пользователь | — | `trial` (как `access.trial`); затем пуш `afbws.auth.v1`. Недоступен → `validation_error` «Пробный период недоступен» |
| `policy.get` | staff | — | `tiers[]` (`policyRow` `{tier, title, rank, policy\|null}`) — все tier, кроме `admin`/`manager` |
| `policy.set` | staff | `tier` (не персонал), `policy` \| `null` | как `policy.get` |
| `stats` | staff | `from`, `to` (даты, включительно, МСК) | эхо `from`/`to` + `days[]` `{day, new_users, trials_started, converted, active, usage}` + `capabilities[]` (подписи колонок `usage`); `weeks[]` `{week, …}` — deprecated |
| `tiers.get` | admin | — | `tiers[]` (`tierRow`) — все tier, включая персонал |
| `tiers.set` | admin | `tiers[]` (≥1; имена уникальны — проверяет сервер) — замена таблицы целиком **без** `policy`: политика оставшегося tier сохраняется, у нового — `null` | как `tiers.get` |
| `groups.get` | admin | — | `groups[]` (`tierGroup`), `provider_groups[]` (`providerGroup`) + `provider_groups_error` (`string\|null`) — список групп провайдера для выбора |
| `groups.set` | admin | `groups[]` — замена целиком (у группы один tier, только не-персонал) | как `groups.get` |

Пакеты `users.add`/`users.set`/`users.delete` — **всё или ничего**: все элементы проверяются до записи
(у `users.add` — сначала у провайдера: нет пользователя / ошибка API / нет пароля у `local` →
`validation_error`), одна транзакция; ошибка → `error` с перечнем элементов и причин в `message`;
повтор в `items` — `validation_error`. `user_id` в `users.set`/`users.delete` — только из реестра;
в `users.add` пользователь ещё не должен быть в реестре. В `users.set`/`users.add` запрос и ответ
различаются формой элементов `items[]`: в запросе — `usersSetItem`/`usersAddItem`, в ответе — `userRow`.

**tier** (`users.add`, `users.set`): выбранный tier совпадает с тем, что пользователь получил бы без
личного членства (по группам / по умолчанию), — личное членство снимается / не пишется; иначе
пользователь включается в tier лично (любой, в т.ч. `admin`/`manager`). «Вернуть по группам» —
просто выбрать этот tier, отдельного значения нет.

**users.delete** удаляет запись реестра, личное членство в tier и добавленные capabilities; периоды
подписки и журнал действий персонала остаются; у `local` удаляется учётная запись входа. Пользователь
внешнего провайдера после удаления может снова войти и появится заново по общим правилам. Объекты
пользователя (настройки, алармы, планы) не трогаются. Нельзя удалить себя и последнего `admin`.

Инварианты (проверяет сервер, `validation_error` с причиной в `message`): `admin` и `manager`
всегда есть, их `rank`/`subscription = false`/политика не меняются (только `title`, `capabilities`
и `limits`); прочие tier — rank 1..99, уникальный; capabilities — из набора кода; tier нельзя
удалить, пока на него ссылаются состав tier или `policy.trial_tier` (`message` перечисляет ссылки);
нельзя снять tier `admin` у последнего admin.

Записи (`$defs`):

- `tierRow` — `tier`, `title` (подпись в интерфейсе персонала), `rank` (приоритет при попадании
  групп пользователя в несколько tier; tier с минимальным `rank` — по умолчанию), `subscription`
  (tier подписки: ведутся периоды, участвует в конверсии; без политики всегда `full`),
  `capabilities[]` (capabilities tier — есть у каждого его члена), `limits`. Политики в строке нет —
  она в `policyRow`.
- `policyRow` — `tier`, `title`, `rank`, `policy` (`policy|null`; `null` — всегда `full` со своими лимитами).
- `policy` — набор ключей зависит от tier (этап 2ж; все необязательные):
  - tier по умолчанию (гость, минимальный rank) — `trial_days?` (≥0; 0/нет — пробного периода нет;
    включает сам пользователь, один раз), `trial_tier?` (tier, возможности и лимиты которого действуют
    в пробном периоде; любой не-персонал; tier нельзя удалить, пока на него ссылается `trial_tier`),
    `grace_days?` (≥0; 0/нет — льготного периода нет; в льготе пользователь работает на tier своей
    последней подписки);
  - прочие не-персонал — окна доступа этого tier: `workday?`/`weekend?` (`window|null`: окно
    торгового / неторгового по календарю MOEX дня), `once?` (`onceWindow|null`: разовое окно; прошедшее
    просто не действует). На время окна все пользователи, кроме персонала, получают capabilities tier
    в объединение со своими, лимиты — tier с наибольшим rank;
  - персонал — политики нет;
  - `showcase?` `{enabled, collection|null}` (витрина, этап 3);
  - `as_tier` — **deprecated**: бэкенд игнорирует при записи и не отдаёт.

  Чужой для tier ключ в `policy.set` — `validation_error`, кроме `as_tier`/`workday`/`weekend` в
  политике гостя от фронтов до 2ж — они игнорируются (сохранение из старой формы не ломает настройку).
- `window` — `{from, to}` в `HH:MM` МСК; `to < from` — через полночь.
- `onceWindow` — `{from, to}` ISO 8601 date-time UTC (в интерфейсе — МСК).
- `capability` — `trade` | `virtual` | `screener` | `dataset` | `bonds` (назначаемые; `local` сюда не входит).
- `tierLabel` — `{tier, title}`; `capabilityLabel` — `{capability, title}`; `providerLabel` — `{provider, title}`.
- `tierGroup` — `provider`, `group_id` (id группы у провайдера, строкой), `tier` — группа провайдера
  в составе tier (строка `tier_members` kind=group).
- `providerGroup` — `provider`, `group_id`, `title` — группа провайдера (выбор группы — только из
  этого списка).
- `userRow` — только то, что показывается: `user_id`, `provider` (кто аутентифицирует и отдаёт
  группы), `name|null` (имя, заданное персоналом; приоритетнее `display_name`; у `local` —
  единственное), `display_name|null` (имя от провайдера), `tier` (действующий), `capabilities[]`
  (действующие: tier ∪ добавленные), `personal_capabilities[]` (добавленные, правятся `users.set`),
  `last_seen_at|null` (`null` — создан admin, ещё не входил), `grace_until|null` (последний день
  льготного периода), `subscription_status` — первое сработавшее: `active` (открыт период подписки) →
  `grace` (`grace_until` ≥ сегодня) → `trial` (идёт пробный период, этап 2ж) → `ended` (периоды были,
  открытого нет, льготы нет) → `trial_ended` (пробный период был и закончился, подписки не было,
  этап 2ж) → `null`. Фронт неизвестный статус не рисует. Показываемое имя = `name` ?? `display_name` ?? `user_id`. Даты пробного
  периода, первого входа, опоздания и периоды подписки остаются в базе (их использует статистика).
- `usersAddItem` — `{provider, external_id, name?, tier, capabilities?, password?}`;
  `usersSetItem` — `{user_id, name?, tier?, capabilities?, grace_until?}`; `usersDeleteItem` — `{user_id}`.

Статистика `stats` по дням (этап 2ж): `days[]` — каждый день диапазона (МСК), от старых к новым,
без персонала (admin/manager): `new_users` — `first_seen_at` в этот день; `trials_started` —
`trial_started_on` = день; `converted` — периоды подписки, начатые в этот день (пользователем,
известным до подписки); `active` — `last_seen_at` в этот день; `usage` — по каждой capability из
`capabilities[]` (нули включены): `actions` — сумма выполненных действий этой capability
(`action_usage.used`, группировка действий — таблица кода бэкенда), `users` — сколько разных
пользователей выполнили хотя бы одно. `capabilities[]` — подписи и порядок колонок `usage`,
приходят вместе с `days`. `weeks[]` (deprecated, для фронтов 2е) — по календарным неделям
(`week` — понедельник), пересекающим диапазон, каждая целиком, персонал включён; те же метрики
без `usage`.

Серверные сообщения:

- `afbws.access.denied.v1` — отказ гейта на запрос **любого** канала. `channel` — канал
  отказанного запроса, `request_id` — его id: клиент запрос/ответ этого канала отклоняет
  pending-запрос. Поля: `reason` (`capability` — нет нужной capability в действующих, `feature` — имя
  capability: `dataset`, `screener`, `virtual`; `showcase` — инструмент не в витрине; `basic` —
  недоступно в базовом режиме и `held` — активация аларма/плана на холде — остаются в схеме для
  совместимости, бэкенд с этапа 2е их не отправляет), `feature`, `message` (готовый текст; время,
  когда станет доступно, — в нём).
- `afbws.access.error.v1` — отказ запроса канала целиком: `request_id`, `code` ∈ `forbidden`,
  `validation_error`, `not_found`, `invalid_channel`, `invalid_schema`, `internal_error`, `message`.

Смена собственного доступа соединения приходит не в этом канале, а пушем `afbws.auth.v1`.

Примеры: `examples/auth_v1/`, `examples/access_channel_v1/`.

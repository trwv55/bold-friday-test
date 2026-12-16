# FRONTEND-SPEC — первый экран «Сбор»

Продукт «Кусок»: коллективная пицца, бронируют куски (8 кусков, порог 6/8), не целые пиццы. Без бэкенда, без оплаты, состояние в localStorage.

## Стек
Vite + React 18 + TypeScript + Material UI (`@mui/material` + `@emotion/react` + `@emotion/styled`). Без сервера, без авторизации, без стейт-библиотек (чистый core-модуль + React).

## Структура проекта (в `kusok/`)
```
package.json, vite.config.ts, tsconfig.json, index.html
data/menu.json, data/people.json   (уже есть)
src/core/   — чистая логика БЕЗ React:
  types.ts       — типы
  store.ts       — состояние + действия + подписка (useSyncExternalStore)
  pricing.ts     — расчёт денег (чистые функции)
  persistence.ts — localStorage + версия схемы
  seed.ts        — стартовый демо-набор
src/ui/
  theme.ts       — MUI-тема из токенов
  App.tsx        — layout, адаптив desktop/mobile
  components/    — Header, DemoStrip, PizzaCard, PizzaDiagram, Stepper, Sidebar, MoneyTable
```

## Дизайн-токены (MUI theme)
- Палитра:
  - brand.primary `#EC6935`, brand.hover `#D85B26`, brand.soft `#FBE7DD`
  - bg.page `#FDFDFD`, bg.surface `#FFFFFF`, bg.hover `#F7F7F7`
  - text.primary `#292929`, text.secondary `#606060`, text.muted `#A2A2A2`, text.onAccent `#FFFFFF`
  - border `#E5E5E5`, divider `#EFEFEF`
  - status.success `#2E9E5B`, warning `#E0A32E`, danger `#E53935`, successBg `#E6F4EC`, warningBg `#FCF2DD`, dangerBg `#FDEBEC`
  - демо-полоса: bg `#EEF3FF`, border `#4C6EF5`, text `#364FC7`
- Типографика (Inter, fallback system-ui):
  - display 32/700/1.2/-0.5; heading 20/600/1.25/-0.2; body 15/400/1.5/0; caption 13/500/1.4/0; label 15/600/1.2/0
- radius: xs 4, sm 8, md 12, lg 16, full 999
- spacing: xs 4, sm 8, md 12, lg 16, xl 24
- shadows: card `0 2 8 0 #000000@0.06`, button `0 2 6 0 #EC6935@0.24`

## Типы (core/types.ts)
```ts
type Slice = { ownerId: string | null }        // 8 на пиццу
type Pizza = {
  id: string; menuId: string;                 // ссылка на menu.json
  name: string; price: number;                 // копейки
  slices: Slice[];                             // length 8
  halfAllowed: boolean; vegetarian: boolean;
}
type Participant = { id: string; name: string; isHost: boolean; left: boolean }
type Collection = {
  status: 'open' | 'closed';
  hostId: string;
  deadline: number;        // epoch ms
  demoClock: number;       // виртуальное «сейчас», epoch ms
  participants: Participant[];
  pizzas: Pizza[];
}
type State = { collection: Collection; currentUserId: string }
```

## Логика (core)

### store.ts — действия
- `claimSlices(userId, pizzaId, count)` — занять `count` свободных кусков (авто-выбор первых свободных). Только когда `status==='open'`. Суммарно у участника ≤ число свободных.
- `releaseSlices(userId, pizzaId)` — освободить все куски участника на этой пицце.
- `addPizza(menuId)`, `addParticipant(name)`, `removeParticipant(id)` (освобождает его куски), `setDeadline(ts)` — только хост, только `open`.
- `advanceTime(minutes)` — `demoClock += minutes*60_000`. Если `demoClock >= deadline` → `closeCollection()`.
- `closeCollection()` — финализация: пиццы <6 кусков → отменены (их куски остаются, но в заказ не входят), ≥6 → заказаны; цены фиксируются; `status='closed'`.
- `resetScenario()` — вернуть стартовый демо-набор.
- `setCurrentUser(id)` — переключатель «я — …».

### pricing.ts — чистые функции
- `sliceBasePrice(menuItem) = round(price / 8)` (копейки; price в копейках).
- `orderedCount(pizza) = занятых кусков`; пицца `ordered` если ≥6.
- Недобор (занято 6..7, свободно 2..1): собиратели платят пропорционально стоимости своих кусков: `доля = своиКуски × (ценаПиццы / стоимостьЗанятыхКусков)`.
- Скидка: по числу `ordered`-пицц берём макс. ступень из `volume_discounts` (3→5%, 5→10%); применяется ТОЛЬКО к сумме пицц, не к доставке.
- Доставка `delivery_fee` (290 ₽) — поровну между всеми, у кого ≥1 куска в `ordered`-пицце.
- Округление: все деньги в копейках (целые); итог по участнику округляем до копейки, остаток копеек отдаём хосту, чтобы сумма по всем == сумма заказа.
- `computeTotals(state)` → `{ perParticipant: [{id, slices, owed}], orderTotal, discountPercent, delivery }`. Всё `provisional` пока `open`.

### Демо-контролы
- Переключатель «я — …» (все 12 участников), по умолчанию хост Аня.
- Перемотка времени: только вперёд (+15/30/60 мин). Назад нельзя.
- Сброс сценария: полный reset на стартовый набор.
- Демо-полоса — синяя (`#EEF3FF`/`#4C6EF5`/`#364FC7`), свёрнута в тонкую полоску на мобильном.

### persistence.ts
- localStorage ключ `kusok-state-v1`. Сохранять на каждое изменение (debounce не обязателен). На загрузке: если схема битая/старая — сброс на seed.

### seed.ts (стартовый демо-набор)
- 12 участников из people.json (хост — Аня).
- 6 пицц: Маргарита, Пепперони, Грибная, Цыплёнок барбекю, Четыре сыра, Гавайская.
- Занято кусков: 8, 7, 8, 6, 4, 5 (раздать по участникам round-robin).
- deadline = demoClock + 2 часа.

## UI — первый экран «Сбор»

### Desktop (хост, ≥1280px)
- Header (72): слева «Пятничная пицца» + «Сбор кусков · пятница 13:00»; справа отсчёт «До дедлайна 02:14:35» + «12 участников».
- Демо-полоса (64, синяя, пунктир): «▾ ДЕМО-РЕЖИМ» + дропдаун «я — Аня ▾» + перемотка (+15/30/1ч) + «сейчас: …» + «Сброс сценария».
- Сетка пицц (3 колонки): карточка 320×280 — диаграмма 8 кусков (занято=`#EC6935`, свободно=пунктир), название, цена + «кусок N ₽», бейдж «X из 8 · набрана/нужно N», степпер [− N +] (потолок = свободные) + кнопка «Заказать» (или «нет мест» по центру).
- Сайдбар (360): таблица «Кто сколько должен» (Участник/Кусков/Сумма + итого) + кнопки хоста («Добавить пиццу», «Добавить участника», «Изменить дедлайн»).

### Mobile (участник, ≤390px)
- Header (64) + свёрнутая демо-полоса (44) + карточки в 1 колонку (скролл) + липкая нижняя панель «Ты должен · прогноз · N ₽» (сумма активного участника).
- Участник видит свою сумму, не полную таблицу.

### Пицца-диаграмма (PizzaDiagram)
SVG: 8 секторов по 45°, две половины по 4 (разделитель — вертикальная линия `#E0E0E0`). Занятый сектор — `#EC6935` + обводка `#FFFFFF` 1px; свободный — `#F2F2F2` + пунктир `#C9C9C9`. Кусок активного участника — обводка 2px `#292929` (подсветка «чей кусок»).

## Объём (что делать / не делать)
- ДЕЛАТЬ: первый экран «Сбор» (desktop + mobile), логика core (состояния, claim/release, pricing, скидка, доставка, округление), демо-контролы, localStorage, адаптив.
- НЕ делать: поп-ап «половинка-на-половинку» (defer), экраны «Создание сбора»/«Итог»/«Пустое состояние» (позже), реальную оплату/регистрацию, бэкенд.
- Проверить: `npm install` + `tsc`/`npm run build` без ошибок (если окружение позволяет).

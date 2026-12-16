# Language toggle (ID/EN) — design

## Intent / why

CleanEat (this meal-plan app) currently only exists in Bahasa Indonesia —
every screen label, button, error message, AI-generated tip, and the
meal-plan prompt sent to the AI are hardcoded Indonesian strings. The user
wants an English version available *in the same app*, toggleable, not a
separate build or a one-time translation. Currency must stay in Rupiah in
both languages — only text (UI copy + AI-generated content) switches.

## Goals

- A visible toggle (ID/EN) somewhere in the app shell that switches all
  user-facing text instantly, across all 7 screens
  (ProfileScreen/ProfileViewScreen, ProfileStep, PreferencesScreen,
  PlannerScreen, ChallengeScreen, StockScreen, TipsScreen) and the bottom
  nav.
- The chosen language persists across reloads (localStorage), default
  Indonesian (matches current behavior / `<html lang="id">`).
- AI-generated meal content (`nama`, `deskripsi` in generate-meal API) is
  produced in the selected language.
- Personalized tips (`lib/tipsEngine.ts`) and budget-hack strings
  (TipsScreen) read naturally in either language — not literal/mechanical
  translations.
- Food/meal/day labels (FOOD_OPTIONS, CAT_LABELS, MEAL_CONFIGS, DAYS in
  `lib/constants.ts`) display in the selected language.

## Non-goals

- No support for languages beyond ID/EN.
- No change to currency formatting — prices stay `Rp X.000` / `toLocaleString("id-ID")` regardless of language.
- No routing-based locale (`/en/...` URLs) — this is a client SPA with a
  single route; the toggle is in-memory + localStorage, not URL-driven.
- No automatic browser-language detection on first load — default is
  always Indonesian unless the user has toggled before.
- No change to `<html lang>` in `app/layout.tsx` (server component,
  static) — it stays `"id"`. Not worth making it dynamic for a pure SPA
  with no SEO/accessibility consumer that depends on it changing.

## Anti-goals (would make this a failure even if "working")

- Breaking existing stored profile data: values saved in the DB for
  `profile.likes`/`profile.dislikes`/meal keys etc. must stay the exact
  Indonesian canonical strings they are today. Only *display* labels may
  change with language — never the stored/submitted values. A profile
  saved before this change must still work after it.
- Drifting duplicate copies of components/strings that silently go stale
  when one language is edited and the other isn't.
- Prompt changes that alter the AI response JSON schema (field names) —
  `generate-meal` must keep returning the same keys
  (`nama`, `deskripsi`, `estimasi_harga`, `kalori`, `nama_en`, `image`)
  regardless of language.

## Constraints

- No new npm dependencies (project currently has zero i18n libraries;
  adding one is unjustified for 2 languages in a single-page client app).
- Keep the existing visual style/CSS (`styles/appStyle`) untouched —
  this is a text-only change, not a redesign.
- `lib/utils.ts: generateMealPlan` and `app/api/generate-meal/route.ts`
  must keep working for existing callers' shape (add `lang` as an
  additive, optional-with-default param — don't break the signature
  in a way that requires every call site to change blindly).

## Approaches considered

1. **Custom lightweight Context + typed dictionary (chosen)** — a
   `LanguageProvider`/`useLang()` hook backed by a plain TypeScript
   object (`{ id: Dict, en: Dict }`), consumed as `t.screen.key` (direct
   property access, not a `t("screen.key")` string-keyed function) so
   typos are TypeScript errors, not silent runtime fallbacks. Zero new
   dependencies, matches the project's existing plain-React style.
2. **`react-i18next` / `next-intl`** — rejected. `next-intl` is built
   around routing-based locales (expects `/en/`, `/id/` segments or a
   locale-aware middleware), which doesn't fit this single-route client
   SPA without real restructuring. `react-i18next` would work but adds a
   dependency and string-keyed lookups (`t("screen.key")`) with no
   compile-time typo safety, for no real benefit over option 1 at this
   scale (2 languages, ~1 app).
3. **Duplicate every component into `*_EN.tsx` variants** — rejected.
   Doubles ~1900 lines of JSX, guarantees the two copies drift the next
   time either is edited, and duplicates all the logic (not just text)
   for no reason.

## Decided design

### Language state & dictionary

- New `lib/i18n/dict.ts`: exports `type Lang = "id" | "en"` and a typed
  `dict: Record<Lang, Dict>` object, namespaced per screen: `common`,
  `nav`, `profile`, `profileStep`, `preferences`, `planner`, `challenge`,
  `stock`, `tips`, `mealLabels`, `days`, `foodLabels`, `catLabels`.
  `Dict` is inferred from the `id` object's shape (`typeof dict.id`) so
  the `en` object is type-checked to have exactly the same keys — a
  missing English string is a compile error, not a silent fallback to
  Indonesian or `undefined`.
- New `lib/i18n/LanguageContext.tsx`: a React context + `LanguageProvider`
  component + `useLang()` hook returning `{ lang, setLang, t }` where
  `t = dict[lang]`. On mount, reads `localStorage.getItem("cleaneat_lang")`;
  defaults to `"id"` if absent/invalid. `setLang` writes through to
  localStorage.
- `app/page.tsx` wraps its existing returned JSX in `<LanguageProvider>`
  (it's already a client component, so this is a non-invasive wrap, not a
  new client boundary).

### Toggle UI

- A small "ID / EN" pill control in the existing `.status-bar` div in
  `app/page.tsx`, next to the "CleanEat" title. Clicking it flips `lang`
  via `setLang`. This is a UI-placement call made to keep the change
  additive and visible everywhere without touching per-screen headers.

### Decoupling stored values from display labels

Today `lib/constants.ts` conflates the two — e.g. `FOOD_OPTIONS` lists
`"Ayam"` as both the chip's rendered label *and* the value saved into
`profile.likes`/sent to the AI prompt. To satisfy the anti-goal (never
change stored values), the stored/canonical value stays the Indonesian
string exactly as today; only the label shown in the UI is looked up
per-language:

- `lib/constants.ts` keeps `FOOD_OPTIONS`, `CAT_TABS`'s `key`s, and
  `MEAL_CONFIGS`'s `key`s unchanged (canonical Indonesian values, used
  for storage and for the AI prompt's `likes`/`dislikes`/meal-key text).
- Display labels for these move into `dict.foodLabels` / `dict.catLabels`
  / `dict.mealLabels` / `dict.days`, keyed by the existing canonical
  Indonesian string (e.g. `dict.en.foodLabels["Ayam"] === "Chicken"`).
  Components look up `t.foodLabels[value] ?? value` (falls back to the
  Indonesian string itself if a food item is ever added without an
  English label, rather than rendering blank).
- `MEAL_CONFIGS`'s `time` strings (e.g. `"07.00 - 08.00"`) are left as-is
  in both languages except the handful of non-numeric ones ("Bebas" →
  "Flexible"), which move into `dict.mealLabels` alongside the slot name.

### AI prompt (generate-meal)

- `lib/utils.ts: generateMealPlan(profile, day, lang: Lang = "id")` adds
  `lang` to the POST body.
- `app/api/generate-meal/route.ts` accepts `lang` (default `"id"` if
  missing, so existing/cached clients don't break). The Indonesian
  prompt scaffold, `FOOD_PRICE_REF`, and `getTujuanLabel` text are **not**
  duplicated/translated — the Groq model is multilingual and reliably
  follows an explicit output-language instruction regardless of the
  surrounding prompt's language. When `lang === "en"`, one additional
  instruction line is appended to the prompt: write `nama` and
  `deskripsi` fully in natural English; keep `estimasi_harga` in the same
  `"Rp X.000"` format. The day name inserted into the prompt
  (`DAYS[day]`) uses an English day-name array when `lang === "en"`
  (cosmetic, feeds the model, not the JSON schema). No other prompt text
  changes, and the response JSON shape is unchanged.

### Tips engine

- `lib/tipsEngine.ts: getRandomPersonalTip(profile, lang: Lang)` — each
  of the existing tip entries gets an English counterpart written
  alongside the Indonesian one (both are template literals closing over
  the same computed values like `proteinTarget`, `profile.bb`), e.g.:
  ```ts
  tips.push({
    title: lang === "en" ? "💡 A Healthy Calorie Deficit" : "💡 Defisit Kalori yang Sehat",
    body: lang === "en"
      ? `Cut 300–500 kcal/day. At ${profile.bb} kg, focus on trimming excess carbs and eating more vegetables. Don't go extreme!`
      : `Kurangi 300–500 kcal/hari. Dengan BB ${profile.bb} kg, fokus kurangi porsi karbohidrat berlebih dan perbanyak sayur. Jangan ekstrem!`,
  });
  ```
  (Emoji prefixes stay identical in both languages.) `PlannerScreen`
  passes `lang` from `useLang()` into the existing
  `getRandomPersonalTip(profile)` call.
- TipsScreen's budget-hack strings (the `hacks.push(...)` calls building
  on `budget.toLocaleString("id-ID")`) follow the same inline
  `lang === "en" ? ... : ...` pattern, keeping the Rupiah-formatted
  number embedded in either sentence.

### Enum/value label maps already duplicated in components

A builder-check pass found that the same canonical-value-vs-display-label
problem the "Decoupling" section solves for `constants.ts` already exists,
independently drifted, inside three components:

- `tujuan` (`turun`/`naik`/`maintain`/`sehat`), `aktivitas`
  (`sedentary`/`ringan`/`sedang`/`berat`), and `frekuensiMakan`
  (`"2"`/`"3"`/`"4"`/`"5"`) each have their own hardcoded Indonesian label
  map in `ProfileStep.tsx`, in `ProfileScreen.tsx`'s `ProfileViewScreen`
  (`aktivitasLabels`/`tujuanLabels`/`frekuensiLabels`), and in
  `TipsScreen.tsx` (`tujuanLabel`) — already slightly different wording
  between the three. These are consolidated into one
  `dict.enumLabels.{tujuan,aktivitas,frekuensiMakan}` namespace, keyed by
  the canonical value, used by all three call sites (fixes the existing
  drift as a side effect — one wording per value instead of three).
- `profile.gender` (`"laki-laki"`/`"perempuan"`) is shown via
  `.charAt(0).toUpperCase()` in `ProfileScreen.tsx`, not a label lookup —
  capitalizing the Indonesian word doesn't produce English. Replaced with
  a `dict.enumLabels.gender` lookup.
- `PreferencesScreen.tsx` has its own `CATEGORIES` vocabulary
  (`protein`/`sayur`/`karbo`/`buah`/`snack`/`minuman`/`lainnya`), distinct
  from `constants.ts`'s `CAT_TABS` keys, rendered via the same
  capitalize-transform. Gets its own `dict.preferencesCategories`
  namespace (can't reuse `catLabels` — the key spellings don't match).
- `bmi.cat` (`"Underweight"`/`"Normal"`/`"Overweight"`/`"Obesitas"`) is
  rendered directly as a badge. Three of four values are already English
  words shown as-is even in Indonesian mode today (existing behavior,
  left unchanged — not this change's problem to fix). Only `"Obesitas"`
  needs an English counterpart ("Obese") for EN mode; a single
  `dict.enumLabels.bmiObese` entry (or equivalent) covers it without
  touching how the other three render in either language.

### Screens

Each of the 7 components adds `const { t, lang } = useLang();` and
replaces its literal Indonesian JSX text, placeholders, `alert()`/
`confirm()` strings, and error messages with `t.<namespace>.<key>`
lookups. No logic, state shape, or styling changes — this is a
mechanical text-extraction pass per component, using the namespaces
above. `app/page.tsx`'s `navItems` labels move to `t.nav.*`.

## What's left to the builder

- Exact key names inside each namespace (e.g. `t.stock.addButton` vs
  `t.stock.add`) — pick sensible, consistent names per existing project
  conventions; not load-bearing.
- The visual styling of the ID/EN toggle pill (reuse existing
  `.status-bar` / nav styling conventions already in `styles/appStyle`
  rather than inventing new CSS).
- Order of extraction across the 7 files — any order works since they're
  independent; no shared state between them besides the dictionary file
  itself.

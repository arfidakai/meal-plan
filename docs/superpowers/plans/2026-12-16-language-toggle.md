# ID/EN Language Toggle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a persistent ID/EN language toggle to the CleanEat meal-plan app that switches all UI text, AI-generated meal content, and personalized tips — while currency stays in Rupiah and no stored data values change.

**Architecture:** A typed dictionary (`lib/i18n/dict.ts`) + React context (`lib/i18n/LanguageContext.tsx`) expose `useLang()` → `{ lang, setLang, t }`. Every screen swaps literal Indonesian JSX text for `t.<namespace>.<key>` lookups. Canonical values stored in the DB or sent to the AI prompt (food names, enum values like `aktivitas`/`tujuan`) never change — only their displayed label does, via lookup tables keyed by the existing Indonesian canonical string. The `generate-meal` API gets one additive `lang` field; the Indonesian prompt scaffold is untouched except for one appended instruction line.

**Tech Stack:** Next.js (App Router, client components), React 19, TypeScript (strict). No new dependencies. **No test framework exists in this repo** (confirmed: `package.json` has no test runner, no `*.test.*`/`*.spec.*` files anywhere) and the spec forbids adding one. Verification per task therefore uses:
- `npx tsc --noEmit` as the automated check — the dictionary's `type Dict = typeof id` pattern makes a missing/extra key in the `en` object a genuine compile error, which gives real red/green signal without a test runner.
- Manual QA against `npm run dev` for anything that only shows up at runtime (toggle persistence, actual rendered text, the live AI call).

**Spec:** `docs/superpowers/specs/2026-12-16-language-toggle-design.md`

## Global Constraints

- No new npm dependencies.
- Currency/number formatting is unchanged in both languages — `Rp X.000` / `toLocaleString("id-ID")` stays exactly as today; never swap to USD or `en-US` formatting.
- No value ever stored in the DB or sent to the AI prompt may change based on language — `profile.likes`/`dislikes`, `aktivitas`, `tujuan`, `frekuensiMakan`, `gender`, food names, and meal/day keys stay the exact Indonesian canonical strings they are today in both languages. Only the displayed label changes.
- `generate-meal`'s response JSON schema (`nama`, `deskripsi`, `estimasi_harga`, `kalori`, `nama_en`, `image`) is unchanged regardless of `lang`.
- `lang` is always an additive, optional, default-`"id"` parameter on every signature that gains one (`generateMealPlan`, the `generate-meal` POST body, `getRandomPersonalTip`) — a caller that omits it must keep working exactly as today.
- Default language on first visit (no `localStorage` key yet) is `"id"` — matches current behavior and `<html lang="id">`.
- `<html lang>` in `app/layout.tsx` is explicitly out of scope — leave it as the static `"id"` it is today.
- Lookup tables keyed by free-form values the user can type (custom food names added via "+ Lainnya") use an open `Record<string, string>` index with a `?? value` runtime fallback — these are intentionally **not** tsc-enforced for completeness (a missing entry degrades to showing the Indonesian string, not a crash or a blank). Every other namespace (`common`, `nav`, `enumLabels`, `catLabels`, `mealLabels`, `foodCategories`, `units`, `foodSubcatLabels`, and every screen's own namespace) has exact, closed keys and **is** tsc-enforced via `Dict`.

## Review Focus

- A food/preference string with no entry in `foodLabels` (e.g. a custom item typed into "+ Lainnya") must still render in EN mode via the `?? value` fallback, not blank or `undefined`. (Task 2, Task 3)
- `generate-meal`'s POST handler must not throw when `lang` is absent from the request body (an older cached client bundle, or a direct API call) — it must behave exactly as it does today, defaulting to Indonesian. (Task 6)
- Toggling language must never mutate `profile.likes`/`dislikes`/`aktivitas`/`tujuan`/`frekuensiMakan`/`gender` — saving the profile after switching to EN and back must round-trip the exact same values. (Task 3, Task 4)
- First visit with no `cleaneat_lang` key in `localStorage` must default to `"id"` without throwing (don't call `JSON.parse` on `null`, don't assume the key exists). (Task 1)
- The toggle control must stay visible and functional across all four top-level screens (`profile`/`planner`/`challenge`/`stock`), since it lives in the always-rendered `.status-bar`, not inside any per-screen conditional. (Task 1)

---

## File Structure

**Create:**
- `lib/i18n/dict.ts` — `Lang` type, the full bilingual dictionary, `Dict` type (`typeof id`).
- `lib/i18n/LanguageContext.tsx` — `LanguageProvider`, `useLang()` hook, `localStorage` persistence.

**Modify:**
- `app/page.tsx` — wrap in `LanguageProvider`, add toggle pill, `navItems` → `t.nav.*`.
- `lib/constants.ts` — strip the `label` field from `CAT_TABS` and `MEAL_CONFIGS`; delete the now-unused `DAYS` export.
- `components/ProfileStep.tsx` — `StepDataDiri`/`StepGayaHidup`/`FoodCategoryChips` text extraction; options pull from `dict.enumLabels`.
- `components/ProfileScreen.tsx` — `ProfileScreen` + `ProfileViewScreen` text extraction; consolidates the three drifted label maps into `dict.enumLabels`.
- `components/PreferencesScreen.tsx` — text extraction; `CATEGORIES` → `dict.foodCategories`.
- `components/StockScreen.tsx` — text extraction; reuses `dict.foodCategories`; adds `dict.units`.
- `lib/constants.ts`, `components/PlannerScreen.tsx` — meal/day label lookups.
- `lib/utils.ts`, `app/api/generate-meal/route.ts` — thread `lang` through the AI call.
- `lib/tipsEngine.ts`, `components/PlannerScreen.tsx` — bilingual tip content.
- `components/ChallengeScreen.tsx` — text extraction.
- `components/TipsScreen.tsx` — text extraction; bilingual `GENERIC_TIPS`/`getTips`/`GENERIC_HACKS`/`getHacks`; drop local `tujuanLabel` in favor of `dict.enumLabels.tujuan`.

---

### Task 1: i18n foundation — dictionary, context, app shell toggle

**Files:**
- Create: `lib/i18n/dict.ts`
- Create: `lib/i18n/LanguageContext.tsx`
- Modify: `app/page.tsx:1-20` (imports, wrap), `app/page.tsx:73-78` (`navItems`), `app/page.tsx:84-87` (status-bar)

**Interfaces:**
- Produces: `type Lang = "id" | "en"`; `dict: Record<Lang, Dict>` with (at minimum, this task) `common: { loading: string; cancel: string; delete: string; close: string }` and `nav: { profile: string; planner: string; challenge: string; stock: string }`; `type Dict = typeof dict.id`.
- Produces: `LanguageProvider({ children }: { children: React.ReactNode })`; `useLang(): { lang: Lang; setLang: (l: Lang) => void; t: Dict }`. `localStorage` key: `"cleaneat_lang"`.

- [ ] **Step 1: Create `lib/i18n/dict.ts` with the `id` object's `common` and `nav` namespaces only (Indonesian values: `common.loading = "Memuat..."`, `common.cancel = "Batal"`, `common.delete = "Hapus"`, `common.close = "✕"`; `nav` values copied from `app/page.tsx`'s current `navItems` labels), plus `export type Lang = "id" | "en"` and `export type Dict = typeof id`. Do not create the `en` object yet.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: no errors yet (nothing references `Dict` as a required shape for `en` until Step 3 adds the export).

- [ ] **Step 3: Add `export const dict: Record<Lang, Dict> = { id, en: { ... } }` to `lib/i18n/dict.ts`, deliberately leaving `en.nav` empty (`{} as any` or omitted).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: FAIL — `en` does not satisfy `Dict` (missing `nav` keys). This is the red step.

- [ ] **Step 5: Fill in `en.common` and `en.nav` with the English text (`"Loading..."`, `"Cancel"`, `"Delete"`, `"✕"`; `"Profile"`, `"Meal Plan"`, `"Challenge"`, `"Stock"`).**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 7: Create `lib/i18n/LanguageContext.tsx`: a `React.createContext`, `LanguageProvider` that on mount reads `localStorage.getItem("cleaneat_lang")`, falls back to `"id"` if the value isn't exactly `"id"` or `"en"`, and a `setLang` that updates state and writes through to `localStorage`. `useLang()` throws (or returns a safe default) if called outside the provider — implementer's choice, document whichever is picked.**

- [ ] **Step 8: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 9: In `app/page.tsx`, wrap the existing returned JSX in `<LanguageProvider>`, call `const { lang, setLang, t } = useLang();` at the top of `App()`, replace the four `navItems` labels with `t.nav.profile`/`t.nav.planner`/`t.nav.challenge`/`t.nav.stock`, and add a toggle pill button in `.status-bar` next to the "CleanEat" title that calls `setLang(lang === "id" ? "en" : "id")` and displays the current/other language (implementer's call on exact wording/styling — reuse existing status-bar/nav visual conventions from `styles/appStyle`, no new CSS file).**

- [ ] **Step 10: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 11: Manual QA — run `npm run dev`, open the app. Confirm: (a) nav labels show Indonesian by default; (b) clicking the toggle flips nav labels to English instantly; (c) reloading the page keeps the toggled language; (d) opening dev tools and clearing `localStorage.cleaneat_lang` then reloading resets to Indonesian without a console error; (e) the toggle is visible and clickable on all four screens (profile/planner/challenge/stock).**

- [ ] **Step 12: Commit.**

```bash
git add lib/i18n/dict.ts lib/i18n/LanguageContext.tsx app/page.tsx
git commit -m "feat: add ID/EN language toggle foundation"
```

---

### Task 2: ProfileStep.tsx — enum labels + onboarding steps 1 & 2 + food chips

**Files:**
- Modify: `lib/i18n/dict.ts` (add namespaces below)
- Modify: `components/ProfileStep.tsx:1-159` (whole file)
- Test: manual QA only (no new runtime logic beyond text/lookup swaps)

**Interfaces:**
- Consumes: `useLang()` → `{ t }` from Task 1.
- Produces (added to `dict`, consumed by Task 3 and Task 10): `enumLabels.aktivitas: Record<"sedentary"|"ringan"|"sedang"|"berat", { label: string; desc: string }>`; `enumLabels.tujuan: Record<"turun"|"naik"|"maintain"|"sehat", { label: string; emoji: string }>`; `enumLabels.frekuensiMakan: Record<"2"|"3"|"4"|"5", { label: string; desc: string }>`.
- Produces (this task only): `profileStep: { namaLabel, namaPlaceholder, bbLabel, tbLabel, usiaLabel, genderLabel, genderPlaceholder, activityCardLabel, goalCardLabel, budgetCardLabel, budgetCustomLabel, budgetCustomPlaceholder, frequencyCardLabel, addOther, addOtherLabel }` (exact key names are the implementer's call; this is the full set of strings currently hardcoded in `StepDataDiri`/`StepGayaHidup`/`FoodCategoryChips`). `foodSubcatLabels: Record<"Hewani"|"Nabati"|"Kompleks"|"Sederhana"|"Hijau"|"Lainnya", string>` (the `FOOD_OPTIONS` subcategory group headers — note this is a distinct namespace from `foodCategories` in Task 4, different vocabulary). `foodLabels: Record<string, string>` — open index, pre-populated with an English entry for every leaf string currently in `FOOD_OPTIONS` in `lib/constants.ts` (Ayam, Telur, Ikan, Udang, Daging sapi, Tuna kaleng, Tahu, Tempe, Kacang merah, Kacang hijau, Nasi merah, Oat, Kentang, Singkong, Jagung, Roti gandum, Nasi putih, Mie, Roti putih, Bayam, Kangkung, Brokoli, Sawi, Wortel, Timun, Tomat, Kol, Pisang, Pepaya, Apel, Jeruk, Semangka, Melon, Mangga, Alpukat).

- [ ] **Step 1: In `lib/i18n/dict.ts`, add the Indonesian values for `enumLabels.aktivitas`/`tujuan`/`frekuensiMakan` to `id` (copy the four `label`/`desc` pairs for `aktivitas` and `frekuensiMakan`, and the four `label`/`emoji` pairs for `tujuan`, straight out of `StepGayaHidup`'s current inline arrays at `components/ProfileStep.tsx:102-106`, `:116-121`, `:147-150`), plus `id.profileStep.*` and `id.foodSubcatLabels.*` (copy the six subcat strings, which for Indonesian are identical to their keys) and `id.foodLabels.*` (identity mapping — every value equals its key) to `id`. Leave `en` untouched.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: FAIL — `en` missing the new keys (except `foodLabels`, which is an open index and won't fail; that one has no automated red/green step, just the manual QA in Step 6).

- [ ] **Step 3: Add the matching `en` values: English `label`/`desc`/`emoji` text for each enum option, English `profileStep.*` strings, English `foodSubcatLabels.*` (e.g. "Animal-based", "Plant-based", "Complex", "Simple", "Green", "Other" — implementer's call on exact wording), and an English translation for every `foodLabels` entry (e.g. `Ayam: "Chicken"`, `"Nasi merah": "Brown rice"` — natural, common English food names, not literal word-for-word translations).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: In `components/ProfileStep.tsx`, add `const { t } = useLang();` inside `StepDataDiri`, `StepGayaHidup`, and `FoodCategoryChips`. Replace every literal Indonesian label/placeholder with the matching `t.profileStep.*` key. Replace the inline `aktivitas`/`tujuan`/`frekuensiMakan` option arrays' `label`/`desc`/`emoji` with `t.enumLabels.aktivitas[opt.val].label` etc. (keep `val` as the canonical Indonesian value, unchanged). In `FoodCategoryChips`, replace the `{subcat}` header with `t.foodSubcatLabels[subcat] ?? subcat`, replace each food chip's rendered text `{f}` with `t.foodLabels[f] ?? f` (keep `f` as the `onClick`/`key` value — the chip's click handler still toggles the canonical Indonesian string), and replace "+ Lainnya" with `t.profileStep.addOther`.**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 7: Manual QA — in the running app, go to Profile → step 1 and 2, toggle EN/ID and confirm every label/placeholder switches, the BMI category badge still shows (untouched this task), and the activity/goal/frequency tag text and sub-descriptions switch language while clicking them still sets the same underlying value (confirm via step 3's chip highlighting still working after a toggle). Go to step 3, toggle language, confirm food chip names switch (e.g. "Ayam" → "Chicken") and the subcategory headers switch; add a custom food via "+ Lainnya" and confirm its name still displays correctly in both languages (fallback path).**

- [ ] **Step 8: Commit.**

```bash
git add lib/i18n/dict.ts components/ProfileStep.tsx
git commit -m "feat: bilingual-ize profile onboarding steps and food chips"
```

---

### Task 3: ProfileScreen.tsx — main onboarding shell + profile view screen

**Files:**
- Modify: `lib/i18n/dict.ts` (add namespaces below)
- Modify: `lib/constants.ts` (strip `label` from `CAT_TABS`)
- Modify: `components/ProfileScreen.tsx:1-410` (whole file)

**Interfaces:**
- Consumes: `useLang()` from Task 1; `t.enumLabels.aktivitas`/`tujuan`/`frekuensiMakan` from Task 2.
- Produces: `enumLabels.gender: Record<"laki-laki"|"perempuan", string>`; `enumLabels.bmiObese: string` (the one BMI category word that isn't already English — `"Underweight"`/`"Normal"`/`"Overweight"` stay as-is in both languages, unchanged from today). `catLabels: Record<"protein"|"carbs"|"veggies"|"fruits", string>`. `profile: { stepperLabels: string[], stepTitles: string[], stepSubs: string[], likeBtn, dislikeBtn, likesTag, dislikesTag, continueBtn, saveBtn, startBtn, skipBtn, modalAddToCategory, modalNameLabel, modalNamePlaceholder, modalCalLabel, modalPriceLabel, modalSaveBtn, viewGreeting, viewSubtitle, dropdownPreferences, dropdownTips, dataDiriCard, nameRow, weightRow, heightRow, ageRow, genderRow, bmiRow, lifestyleCard, activityRow, goalRow, budgetRow, frequencyRow, foodCard, likesLabel, dislikesLabel, noPreferences, editBtn }` (exact names implementer's call — this is the full set of hardcoded strings in `ProfileScreen` + `ProfileViewScreen`).

- [ ] **Step 1: In `lib/constants.ts`, remove the `label` field from each `CAT_TABS` entry (keep `key`/`emoji` only) and update any local type annotation accordingly.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: FAIL — `components/ProfileScreen.tsx:146` (`{tab.label}`) now references a property that doesn't exist.

- [ ] **Step 3: In `lib/i18n/dict.ts`, add `id.enumLabels.gender` (copy from `ProfileStep.tsx:80-81`'s option text: `"laki-laki": "Laki-laki"`, `"perempuan": "Perempuan"`), `id.enumLabels.bmiObese = "Obesitas"`, `id.catLabels` (copy the four current `CAT_TABS` label values before they were removed: Protein/Karbo/Sayur/Buah), and `id.profile.*` (the full strings list above, copied verbatim from `components/ProfileScreen.tsx`'s current JSX).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: FAIL — `en` missing the new keys; `components/ProfileScreen.tsx:146` still broken.

- [ ] **Step 5: Add the matching `en` values (`"Male"`, `"Female"`; `"Obese"`; `"Protein"`, `"Carbs"`, `"Vegetables"`, `"Fruits"`; English text for every `profile.*` string).**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: still FAIL — `components/ProfileScreen.tsx:146` not fixed yet.

- [ ] **Step 7: In `components/ProfileScreen.tsx`, add `const { t } = useLang();` in both `ProfileScreen` and `ProfileViewScreen`. Replace `{tab.label}` at line 146 with `{t.catLabels[tab.key as keyof typeof t.catLabels]}`. Replace every other literal Indonesian string (stepper, step titles/subs, food-mode buttons, tag counts, nav buttons, modal, dropdown menu items, greeting) with the matching `t.profile.*` key. Delete the local `aktivitasLabels`/`tujuanLabels`/`frekuensiLabels` objects (lines 223-240) and replace their three usages (lines 367-370) with `t.enumLabels.aktivitas[profile.aktivitas]?.label`, `t.enumLabels.tujuan[profile.tujuan]?.label` + `.emoji`, `t.enumLabels.frekuensiMakan[profile.frekuensiMakan]?.label` + `.desc`. Replace the gender capitalize-transform at line 344 with `t.enumLabels.gender[profile.gender as "laki-laki"|"perempuan"] ?? "-"`. Replace the bare `{bmi.cat}` renders (lines 88 via `StepDataDiri` is Task 2's file, not here — only lines 356 and any other `bmi.cat` usage in this file) with `bmi.cat === "Obesitas" ? t.enumLabels.bmiObese : bmi.cat`.**

- [ ] **Step 8: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 9: Manual QA — complete onboarding in Indonesian, toggle to English mid-flow, confirm every screen-2/3 label, the gender dropdown's selected value display, and the final "Profile View" screen (data diri card, gaya hidup card including activity/goal/frequency/BMI rows, food preferences card, dropdown menu) all switch language. Set BMI into the "Obesitas" range (e.g. high weight/low height) and confirm it shows "Obese" in English, "Obesitas" in Indonesian, while "Underweight"/"Normal"/"Overweight" stay as literal English words in both languages (today's existing behavior, unchanged). Save the profile in English mode, reload, switch to Indonesian, confirm the saved `aktivitas`/`tujuan`/`frekuensiMakan`/`gender`/likes/dislikes values are intact (check via the `/api/profile` response or the displayed labels resolving correctly in Indonesian too — proves the stored canonical values never changed).**

- [ ] **Step 10: Commit.**

```bash
git add lib/i18n/dict.ts lib/constants.ts components/ProfileScreen.tsx
git commit -m "feat: bilingual-ize profile screen and consolidate enum labels"
```

---

### Task 4: PreferencesScreen.tsx

**Files:**
- Modify: `lib/i18n/dict.ts` (add namespaces below)
- Modify: `components/PreferencesScreen.tsx:1-203` (whole file)

**Interfaces:**
- Consumes: `useLang()` from Task 1.
- Produces (consumed by Task 9/StockScreen): `foodCategories: Record<"protein"|"sayur"|"karbo"|"buah"|"snack"|"minuman"|"lainnya", string>`.
- Produces (this task only): `preferences: { title, addSectionLabel, nameLabel, namePlaceholder, categoryLabel, calorieLabel, calorieNamePlaceholder, priceLabel, pricePlaceholder, addBtn, listTitle(count), loadingText, emptyText, deleteBtn, errorEmptyName, errorLoad, errorAdd, errorDelete, successAdd, successDelete }` (exact names implementer's call; `listTitle` needs to interpolate `preferences.length` — keep as a function or a template the component builds, implementer's choice).

- [ ] **Step 1: In `lib/i18n/dict.ts`, add `id.foodCategories` (copy the 7 values from `PreferencesScreen.tsx`'s current `CATEGORIES` array, capitalized the same way `cat.charAt(0).toUpperCase() + cat.slice(1)` currently produces them: Protein/Sayur/Karbo/Buah/Snack/Minuman/Lainnya) and `id.preferences.*` (every hardcoded string currently in the file).**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: FAIL — `en` missing the new keys.

- [ ] **Step 3: Add the matching `en` values (`Protein`/`Vegetables`/`Carbs`/`Fruits`/`Snacks`/`Beverages`/`Other`; English text for every `preferences.*` string).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: In `components/PreferencesScreen.tsx`, add `const { t } = useLang();`. Replace the `CATEGORIES.map` option render at line 134-138 (`{cat.charAt(0).toUpperCase() + cat.slice(1)}`) with `{t.foodCategories[cat as keyof typeof t.foodCategories]}` while keeping `value={cat}` (the submitted/stored value) unchanged. Replace every other literal string (header, close button, form labels/placeholders, success/error messages, list header with count, loading/empty states, delete button) with the matching `t.preferences.*` key. In the preference list item render (line 185, `{pref.kategori}`), also display the translated category via `t.foodCategories[pref.kategori as keyof typeof t.foodCategories] ?? pref.kategori`.**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 7: Manual QA — open Preferences (via the Profile dropdown), toggle language, confirm header/form/list/buttons all switch, the category `<select>` options show translated text while still submitting the lowercase Indonesian value (check network tab or just confirm a newly added item with category "Sayur"/"Vegetables" selected round-trips correctly after reload), add and delete an item in both languages confirming success/error messages switch too.**

- [ ] **Step 8: Commit.**

```bash
git add lib/i18n/dict.ts components/PreferencesScreen.tsx
git commit -m "feat: bilingual-ize preferences screen"
```

---

### Task 5: lib/constants.ts meal/day labels + PlannerScreen.tsx display text

**Files:**
- Modify: `lib/i18n/dict.ts` (add namespaces below)
- Modify: `lib/constants.ts` (strip `label` from `MEAL_CONFIGS`, delete `DAYS` export)
- Modify: `components/PlannerScreen.tsx:1-208` (whole file, display text only — AI `lang` threading is Task 6, tip `lang` threading is Task 7)

**Interfaces:**
- Consumes: `useLang()` from Task 1.
- Produces (consumed by Task 6, Task 7): nothing new — `lang`/`t` are already available via `useLang()`.
- Produces: `days: [string,string,string,string,string,string,string]` (Mon-Sun order, matching the existing `DAYS` index order). `mealLabels: Record<"sarapan"|"siang"|"malam"|"snack"|"snack_pagi"|"snack_sore", string> & { flexibleTime: string }`. `planner: { title, greeting, dailyTipFallback?, errorGenerate, loadingText, cleanTag, regenerateBtn, modalCleanTag }` (exact names implementer's call).

- [ ] **Step 1: In `lib/constants.ts`, remove the `label` field from every entry across all four `MEAL_CONFIGS` arrays (keep `key`/`time`), and delete the `export const DAYS = [...]` line entirely.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: FAIL — `components/PlannerScreen.tsx:5` (`import { DAYS, MEAL_CONFIGS }`) and `:45`/`:78` now reference removed exports/fields.

- [ ] **Step 3: In `lib/i18n/dict.ts`, add `id.days = ["Sen","Sel","Rab","Kam","Jum","Sab","Min"]`, `id.mealLabels` (copy the six current `label` values being removed from `MEAL_CONFIGS`, plus `flexibleTime: "Bebas"`), and `id.planner.*` (every hardcoded string currently in `PlannerScreen.tsx`'s JSX, e.g. the "Hi {nama}! Ini jadwal" greeting, "Gagal generate. Coba lagi ya!", "Loading...", "Generate Ulang Hari Ini", the "Clean" pill text).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: still FAIL (both the `en` gap and the unfixed `PlannerScreen.tsx` imports).

- [ ] **Step 5: Add the matching `en` values (`["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]`; `"Breakfast"`/`"Lunch"`/`"Dinner"`/`"Snack"`/`"Morning Snack"`/`"Afternoon Snack"`/`"Flexible"`; English text for every `planner.*` string).**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: still FAIL — `PlannerScreen.tsx` not updated yet.

- [ ] **Step 7: In `components/PlannerScreen.tsx`, drop the `DAYS`/`MEAL_CONFIGS` import's `DAYS` half (keep `MEAL_CONFIGS`), add `const { t } = useLang();`. Replace `{DAYS.map((d, i) => ...)}` at line 45 with `{t.days.map((d, i) => ...)}`. Replace `{meal.label}` at line 78 with `{t.mealLabels[meal.key as keyof typeof t.mealLabels]}`. Replace `{meal.time}` at line 79 with `{meal.time === "Bebas" ? t.mealLabels.flexibleTime : meal.time}`. Replace every other literal Indonesian string (greeting, error message, "Loading...", "Clean" pills ×2, regenerate button) with the matching `t.planner.*` key.**

- [ ] **Step 8: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 9: Manual QA — open Meal Plan, toggle language, confirm day tabs (Mon/Tue/...), meal slot names (Breakfast/Lunch/Dinner/Snack), the greeting, "Clean" pills, and regenerate button all switch. If your test profile has `frekuensiMakan: "4"`, confirm the snack slot's time shows "Flexible" in English and "Bebas" in Indonesian.**

- [ ] **Step 10: Commit.**

```bash
git add lib/i18n/dict.ts lib/constants.ts components/PlannerScreen.tsx
git commit -m "feat: bilingual-ize meal plan day/slot labels"
```

---

### Task 6: AI prompt language — generate-meal API + generateMealPlan

**Files:**
- Modify: `lib/utils.ts:17-25` (`generateMealPlan`)
- Modify: `app/api/generate-meal/route.ts:1-139` (whole file)
- Modify: `components/PlannerScreen.tsx` (pass `lang` into the existing `generateMealPlan` call)

**Interfaces:**
- Consumes: `lang: Lang` from `useLang()` (Task 1), already available in `PlannerScreen` via Task 5.
- Produces: `generateMealPlan(profile: Profile, day: number, lang: Lang = "id"): Promise<DayPlan>` — same return type as today, `lang` is new and optional-with-default.

- [ ] **Step 1: In `lib/utils.ts`, change `generateMealPlan`'s signature to `generateMealPlan(profile: Profile, day: number, lang: Lang = "id")` (import `Lang` from `@/lib/i18n/dict`) and add `lang` to the `JSON.stringify({ profile, day, lang })` body.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: PASS (additive optional param, existing call sites still compile).

- [ ] **Step 3: In `app/api/generate-meal/route.ts`, destructure `const { profile, day, lang } = await req.json();` and compute `const isEnglish = lang === "en";`. Add a second day-name array `const DAYS_EN = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];` alongside the existing `DAYS` and use `(isEnglish ? DAYS_EN : DAYS)[day]` where `DAYS[day]` is used today (line 68). Append one line to the `prompt` string when `isEnglish`: an instruction that the `nama` and `deskripsi` fields must be written in natural English, while `estimasi_harga` keeps the existing `"Rp X.000"` format and everything else about the prompt/response is untouched.**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: In `components/PlannerScreen.tsx`'s `loadDay`, change `generateMealPlan(profile, day)` to `generateMealPlan(profile, day, lang)` (using the `lang` already destructured from `useLang()` in Task 5).**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 7: Manual QA (requires `GROQ_API_KEY` set in `.env.local`, which is already present in this repo) — run `npm run dev`, go to Meal Plan in Indonesian, confirm meal names/descriptions are Indonesian as today. Toggle to English and hit "Generate Ulang Hari Ini": confirm the returned `nama`/`deskripsi` are natural English while `estimasi_harga` still reads `"Rp X.000"` and `kalori` is unchanged format. Separately, send a raw POST to `/api/generate-meal` with a body that omits `lang` entirely (e.g. via `curl`) and confirm it still returns a normal Indonesian response with a 200, not a 500 — proves the back-compat default.**

- [ ] **Step 8: Commit.**

```bash
git add lib/utils.ts app/api/generate-meal/route.ts components/PlannerScreen.tsx
git commit -m "feat: thread language into AI meal-plan generation"
```

---

### Task 7: lib/tipsEngine.ts — bilingual personalized tips

**Files:**
- Modify: `lib/tipsEngine.ts:1-207` (whole file)
- Modify: `components/PlannerScreen.tsx:15` (pass `lang` into `getRandomPersonalTip`)

**Interfaces:**
- Consumes: `lang: Lang` already available in `PlannerScreen` via Task 1/5.
- Produces: `getRandomPersonalTip(profile: Profile, lang: Lang): Tip` — `lang` becomes a required second parameter (not defaulted, since its only caller, `PlannerScreen`, always has `lang` on hand via `useLang()`).

- [ ] **Step 1: In `lib/tipsEngine.ts`, change `getRandomPersonalTip`'s signature to accept `lang: Lang` (import `Lang` from `@/lib/i18n/dict`). For every `tips.push({ title: "...", body: "..." })` call in the function (there are ~20, covering goal-based, BMI-based, goal+BMI combination, activity-based, meal-frequency, budget-based, budget+goal combination, likes/dislikes, personalized protein, motivation, and the final empty-profile fallback `return { title, body }`), change `title`/`body` to `lang === "en" ? "<English title/body, same emoji prefix, same interpolated values>" : "<existing Indonesian title/body>"`. Keep every interpolated value (`profile.bb`, `proteinTarget`, `proteinNeed`, etc.) identical in both branches — only the surrounding sentence changes language. Keep the emoji prefix identical in both branches.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: PASS (no dict shape to break; this is pure inline-ternary content, so there's no automated red/green here beyond normal type-checking).

- [ ] **Step 3: In `components/PlannerScreen.tsx`, change `useMemo(() => getRandomPersonalTip(profile), [profile])` to `useMemo(() => getRandomPersonalTip(profile, lang), [profile, lang])` so the tip re-picks in the new language when the user toggles (it may land on a different random tip — acceptable, since tips are random each time already).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: Manual QA — load Meal Plan with a complete profile several times (refresh) in Indonesian, confirm tip banner text reads naturally. Toggle to English, confirm the tip banner is in natural English with the same emoji and that any numbers (BB, protein targets) match what they'd show in Indonesian for the same profile. Toggle back and forth a few times to sample different random tips in both languages.**

- [ ] **Step 6: Commit.**

```bash
git add lib/tipsEngine.ts components/PlannerScreen.tsx
git commit -m "feat: bilingual-ize personalized meal-plan tips"
```

---

### Task 8: ChallengeScreen.tsx

**Files:**
- Modify: `lib/i18n/dict.ts` (add namespace below)
- Modify: `components/ChallengeScreen.tsx:1-271` (whole file)

**Interfaces:**
- Consumes: `useLang()` from Task 1.
- Produces: `challenge: { title, subtitle, emptyTitle, emptySubtitle, avoidTarget(target), completedBadge, avoidBadge, streakBadge, deleteBtn, streakCount(n), daysProgress(done,duration), percentDone(pct), completedBanner, todayLabel, dayLabel(n), newChallengeTitle, avoidTypeBtn, streakTypeBtn, nameLabel, namePlaceholderAvoid, namePlaceholderStreak, targetLabel, targetPlaceholder, durationLabel, startBtn, cancelBtn, addBtn }` (exact names implementer's call; the `(...)`-suffixed ones take the same interpolated values as today — implementer builds them as template strings or small functions, whichever fits the component's existing style).

- [ ] **Step 1: In `lib/i18n/dict.ts`, add `id.challenge.*` — every hardcoded string currently in `ChallengeScreen.tsx` (header, empty state, badges, streak banner, progress text, completed banner, day-dot labels "Hari ini"/"H{n}", new-challenge form title/buttons/labels/placeholders, "Batal"/"+ Tambah Challenge").**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: FAIL — `en` missing the new keys.

- [ ] **Step 3: Add the matching `en` values (English text for every `challenge.*` string, keeping the same interpolation points for the count/percent/day-number variants).**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: In `components/ChallengeScreen.tsx`, add `const { t } = useLang();`. Replace every literal Indonesian string with the matching `t.challenge.*` lookup, including the dynamic ones (streak count, "X / Y hari", "Z% selesai", "Hindari: {target}", day-dot labels, placeholder text that currently branches on `form.type`).**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 7: Manual QA — open Challenge, toggle language, confirm header/empty-state/badges switch. Create a challenge of each type (avoid/streak), confirm the form labels/placeholders/buttons switch per type. Check an existing challenge in both languages: badge, streak banner, progress text, day-dot labels, and the completed-state banner (if any challenge is far enough along, or temporarily check in all days to trigger it).**

- [ ] **Step 8: Commit.**

```bash
git add lib/i18n/dict.ts components/ChallengeScreen.tsx
git commit -m "feat: bilingual-ize challenge screen"
```

---

### Task 9: StockScreen.tsx

**Files:**
- Modify: `lib/i18n/dict.ts` (add namespace below)
- Modify: `components/StockScreen.tsx:1-219` (whole file)

**Interfaces:**
- Consumes: `useLang()` from Task 1; `t.foodCategories` from Task 4.
- Produces: `units: Record<"pcs"|"kg"|"gram"|"liter"|"ml"|"bungkus"|"kaleng"|"botol", string>`. `stock: { title, subtitle, addBtn, modalTitle, nameLabel, namePlaceholder, categoryLabel, quantityLabel, saveBtn, errorLoad, errorNameQty, errorAdd, errorDelete, errorUpdate, deleteConfirm }` (exact names implementer's call).

- [ ] **Step 1: In `lib/i18n/dict.ts`, add `id.units` (copy the 8 current `UNITS` values: pcs/kg/gram/liter/ml/bungkus/kaleng/botol — translate only the ones that are actual Indonesian words: bungkus→pack, kaleng→can, botol→bottle; pcs/kg/gram/liter/ml stay identical) and `id.stock.*` (every hardcoded string currently in `StockScreen.tsx`: header, subtitle, add button, modal title/labels/placeholders, save button, all `setError(...)` messages, the `confirm(...)` delete-confirmation text).**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: FAIL — `en` missing the new keys.

- [ ] **Step 3: Add the matching `en` values.**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: In `components/StockScreen.tsx`, add `const { t } = useLang();`. Replace the `CATEGORIES.map` option render at line 196 (`{cat.charAt(0).toUpperCase() + cat.slice(1)}`) with `{t.foodCategories[cat as keyof typeof t.foodCategories]}` while keeping `value={cat}` unchanged. Replace the `UNITS.map` option render at line 204 (`{unit}`) with `{t.units[unit as keyof typeof t.units]}` while keeping `value={unit}` unchanged. Replace every other literal Indonesian string (header, subtitle, add button, modal title/labels/placeholders, save button, every `setError(...)` call, the `confirm(...)` string at line 90) with the matching `t.stock.*` key.**

- [ ] **Step 6: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 7: Manual QA — open Stock, toggle language, confirm header/subtitle/add-button switch. Open the add-item modal, confirm labels/placeholders/category dropdown/unit dropdown all switch while still submitting the lowercase Indonesian `kategori`/`satuan` values (check by adding an item with "Vegetables"/"Sayur" selected and confirming it round-trips). Trigger each error state (empty submit, delete confirm dialog) in both languages.**

- [ ] **Step 8: Commit.**

```bash
git add lib/i18n/dict.ts components/StockScreen.tsx
git commit -m "feat: bilingual-ize stock screen"
```

---

### Task 10: TipsScreen.tsx — static chrome + bilingual generic tips/hacks

**Files:**
- Modify: `components/TipsScreen.tsx:1-295` (whole file)

**Interfaces:**
- Consumes: `useLang()` from Task 1; `t.enumLabels.tujuan`/`t.enumLabels.bmiObese` from Task 2/3.
- Produces: none new outside this file (this screen's static chrome strings are kept as inline `lang === "en" ? ... : ...` ternaries next to the existing JSX, matching the pattern used for `GENERIC_TIPS`/`getTips`/`GENERIC_HACKS`/`getHacks` below, rather than a new dict namespace — there are only a handful of chrome strings and they're tightly coupled to this file's own tip/hack content, so a dict namespace would add indirection without reuse elsewhere).

- [ ] **Step 1: Change `getMissingFields`, `GENERIC_TIPS`, `GENERIC_HACKS`, `getTips`, and `getHacks` to each accept a `lang: Lang` parameter (import `Lang` from `@/lib/i18n/dict`). For every string/array entry currently hardcoded in Indonesian (the 3 missing-field labels, the 5 `GENERIC_TIPS` title/body pairs, the 5 `GENERIC_HACKS` strings, every `tips.push`/`hacks.push` call inside `getTips`/`getHacks` — roughly 9 tips and 12 hacks including the two `likes.includes`/`dislikes.includes` branches), wrap it in `lang === "en" ? "<English>" : "<existing Indonesian>"`, keeping every interpolated value (`budget.toLocaleString("id-ID")`, etc.) identical in both branches — the Rupiah-formatted number itself never changes, only the sentence around it.**

- [ ] **Step 2: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 3: In `TipsScreen`, add `const { lang, t } = useLang();`, pass `lang` into the `getMissingFields(profile, lang)` / `getTips(profile, bmi, lang)` / `getHacks(profile, lang)` / `GENERIC_TIPS(lang)` / `GENERIC_HACKS(lang)` calls (adjust call shape to match whatever Step 1 produced — if `GENERIC_TIPS`/`GENERIC_HACKS` become functions instead of constants, update the two call sites at lines 189-190 accordingly). Delete the local `tujuanLabel` map (lines 192-197) and replace its one usage (line 254) with `t.enumLabels.tujuan[profile.tujuan]?.label`. Replace the BMI-category sentence ternary (lines 250-253) and the bare `{bmi.val} — {bmi.cat}` heading (line 248) so `"Obesitas"` renders as `t.enumLabels.bmiObese` in English (the other three categories stay as literal English words in both languages, unchanged — same rule as Task 3). Replace every remaining static chrome string (screen header + subtitle, soft-nudge banner text, "BMI ideal!"/"Yuk mulai clean eating!" card, card labels "Tips Personal"/"Tips Clean Eating"/"Budget Hack · ...") with an inline `lang === "en" ? ... : ...` next to its existing JSX.**

- [ ] **Step 4: Run `npx tsc --noEmit`.**

Expected: PASS.

- [ ] **Step 5: Manual QA — if `TipsScreen` isn't currently reachable through the UI (the dropdown's "Tips Sehat" render branch in `ProfileScreen.tsx` is commented out as of this plan — pre-existing, out of scope to fix here), temporarily render `<TipsScreen profile={profile} />` directly in `app/page.tsx` for this check only (revert before committing), or mount it via a quick ad-hoc route. Confirm: with an incomplete profile, the generic tips/hacks and missing-field chips switch language; with a complete profile, the BMI heading/sentence, personalized tips, and budget hacks all switch language while every Rupiah amount and interpolated number stays identical across languages.**

- [ ] **Step 6: Commit.**

```bash
git add components/TipsScreen.tsx
git commit -m "feat: bilingual-ize tips screen content"
```

---

## Self-Review Notes

- **Spec coverage:** every section of the design doc maps to a task — foundation/toggle (Task 1), FOOD_OPTIONS/CAT_TABS/MEAL_CONFIGS/DAYS decoupling (Tasks 2, 3, 5), the four drifted enum-label copies (Tasks 2, 3, 10 — `tujuan`/`aktivitas`/`frekuensiMakan` consolidated in Task 2, `gender`/`bmiObese` in Task 3, `tujuanLabel` dedup in Task 10), AI prompt lang (Task 6), tips engine bilingual content (Task 7), the mechanical per-screen pass (Tasks 2-5, 8-10). The builder-check's extra finding of `StockScreen.tsx` duplicating `PreferencesScreen.tsx`'s `CATEGORIES` list (not called out in the original spec) is folded into Task 4/9 by sharing `dict.foodCategories` instead of creating a near-duplicate namespace.
- **Type consistency:** `useLang()` → `{ lang, setLang, t }` is the one signature every later task depends on; it's fixed in Task 1 and never changes shape. `Lang`/`Dict` are imported from `lib/i18n/dict.ts` everywhere they're needed (`lib/utils.ts`, `app/api/generate-meal/route.ts`, `lib/tipsEngine.ts`), not redeclared.
- **Review Focus coverage:** all five items have an owning task and an explicit manual-QA check (see per-task Step lists and the Review Focus section above).
- **No test framework:** confirmed repo-wide before writing this plan (no runner in `package.json`, no `*.test.*`/`*.spec.*` files). Every task substitutes `npx tsc --noEmit` for an automated test where the dictionary's closed-key namespaces make that check meaningful, and specifies exactly what manual QA proves the rest.

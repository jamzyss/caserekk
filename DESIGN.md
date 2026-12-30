# caserek — system projektowy (DESIGN.md)

Dokument opisuje warstwę wizualną, tokeny i bibliotekę komponentów serwisu **casersim.eu**
(marka produktu: **caserek**). Jest źródłem prawdy dla kolejnych zmian — nowe komponenty
powstają z tokenów i elementów z `components/ui`, a nie z jednorazowych stylów.

---

## 1. Marka i zasady

| Pojęcie          | Znaczenie                                                              |
| ----------------- | ---------------------------------------------------------------------- |
| **caserek**       | nazwa produktu / symulatora (logo, nagłówek, treści)                   |
| **casersim.eu**   | domena i adres kanoniczny (`SITE_URL = https://casersim.eu`)           |
| Relacja           | wyjaśniona w stopce i w sekcji „O nas” (`/faq#o-nas`)                  |
| Kontakt           | `kontakt@casersim.eu` (jedyny kanał — nie ma realnych profili social) |
| Charakter         | symulator bez prawdziwych pieniędzy, 18+, wyłącznie rozrywka           |

**Zasady twarde (czego nie robimy):**

- żadnych gradientowych plam/meshów, świecących orbów, neonowych poświat i `box-shadow` wszędzie,
- żadnego dekoracyjnego glassmorphismu (`backdrop-filter`),
- żadnych emoji ani ikon „sparkle/magic” jako ikon UI,
- żadnych gradientowych nagłówków, kart 24 px+ z cieniem, wycentrowanych hero „wielki nagłówek + 2 przyciski + 3 karty”,
- żadnych stockowych ilustracji, placeholderów i lorem ipsum,
- żadnych wymyślonych linków do social mediów ani przycisków logowania, które nic nie robią.

**Kierunek wizualny:** klasyczny, ciemny interfejs „narzędziowy” — czarne tło z fioletowym
akcentem, 1 px linie zamiast cieni, ciasne promienie (4/8 px), liczby w monospace z
`tabular-nums`, dużo powietrza i wyraźna hierarchia. Niebieski (`--accent-2`) występuje
tylko jako drobny akcent (eyebrow, focus, cienka linia zwycięzcy, kropka statusu).

---

## 2. Tokeny (`app/globals.css`, wyłącznie `:root`)

Wszystkie wartości żyją w `:root`. Tailwind (`tailwind.config.ts`) mapuje je przez
kanały RGB (`rgb(var(--x-rgb) / <alpha-value>)`), żeby działały modyfikatory przezroczystości
typu `bg-surface-2/60`. Hex i `-rgb` muszą być zgodne — zmieniasz oba albo żaden.

### 2.1 Kolory

| Token                              | Wartość                      | Użycie                                           |
| ---------------------------------- | ---------------------------- | ------------------------------------------------ |
| `--bg-base`                        | `#08080b`                    | tło strony                                       |
| `--bg-surface-1`                   | `#0e0e14`                    | karty, panele                                    |
| `--bg-surface-2`                   | `#14141d`                    | pola formularzy, hover powierzchni, nagłówki tabel |
| `--bg-surface-3`                   | `#1a1a26`                    | aktywny segment, zagnieżdżone powierzchnie       |
| `--border-line`                    | `#232333`                    | linie 1 px, obramowania                          |
| `--border-strong`                  | `#2f2f44`                    | hover obramowania, obramowanie aktywnego segmentu |
| `--text-primary`                   | `#ededf4`                    | tekst główny (≥ 7:1)                             |
| `--text-secondary`                 | `#a4a4b8`                    | tekst pomocniczy (≥ 4.5:1)                       |
| `--text-meta`                      | `#8b8ba3`                    | metadane tekstowe (≥ 4.5:1 na surface-1)         |
| `--text-muted`                     | `#6e6e85`                    | tylko ikony dekoracyjne / nieaktywne elementy    |
| `--accent`                         | `#7b4dff`                    | akcja główna, aktywna nawigacja                  |
| `--accent-hover`                   | `#8f68ff`                    | hover akcji głównej                              |
| `--accent-pressed`                 | `#6a3eea`                    | wciśnięcie                                       |
| `--accent-soft` / `--accent-border`| `rgba(123,77,255,.12)` / `rgba(123,77,255,.4)` | tło badge, delikatne podświetlenia |
| `--accent-2`                       | `#38bdf8`                    | wyłącznie małe akcenty (eyebrow, focus, linia zwycięzcy) |
| `--rarity-milspec`                 | `#5b7cfa`                    | rzadkość: Mil-Spec                               |
| `--rarity-restricted`              | `#9b6bff`                    | rzadkość: Ograniczony                            |
| `--rarity-classified`              | `#c857db`                    | rzadkość: Klasyfikowany                          |
| `--rarity-covert`                  | `#e25c5c`                    | rzadkość: Utajniony                              |
| `--rarity-gold`                    | `#d9a441`                    | rzadkość: Specjalny                              |
| `--success` / `--warning` / `--danger` | `#3ecf8e` / `#e3b341` / `#f06a6a` | statusy, komunikaty, akcje destrukcyjne |

`color-scheme: dark` jest ustawione globalnie; tryb jasny nie istnieje.

### 2.2 Typografia

| Token          | Wartość                                              | Rola                        |
| -------------- | ---------------------------------------------------- | --------------------------- |
| `--font-sans`  | `var(--font-manrope)` (Manrope, `next/font/google`)  | cały interfejs              |
| `--font-mono`  | `var(--font-jetbrains)` (JetBrains Mono)             | liczby, ceny, float, kody   |

- Manrope: czytelny geometryczny krój o otwartych licznikach, dobrze znosi polskie diakrytyki
  (`latin-ext`), w kursywach i wagach 400–800; jeden krój dla całego UI.
- JetBrains Mono: jednoznaczne cyfry (0/O, 1/l), `font-variant-numeric: tabular-nums` klasą
  `.tabular` — kolumny liczb nie „skaczą” przy animacjach liczników.
- Skala: **12 / 14 / 16 / 20 / 28 / 40 px** (`.meta`, `.btn`, `.body-copy`, `.h3`, `.h2`, `.h1`).
- Nagłówki: ujemny tracking (`-0.015em`), `text-wrap: balance`; akapity `text-wrap: pretty`,
  długość wiersza 60–75 znaków (`.prose-caserek` → `max-w-[70ch]`).
- Ładowanie: `display: swap`, `preload`, zmienne CSS bez `font-weight` (fonty zmienne).

### 2.3 Przestrzeń, promienie, cienie, warstwy

- Rytm **4 px** (skala Tailwinda 1 = 4 px). Kontener: `.container-page` = `max-w-1280px`,
  padding `16 / 24 / 32 px` (mobile / sm / lg). Siatka 12-kolumnowa (`grid-cols-12`).
- Promienie: `--radius-sm: 4px`, `--radius-md: 8px` (domyślne), `--radius-lg: 12px` (rzadko —
  tylko duże panele/hero). Karty i przyciski: 8 px.
- Cienie: prawie nie występują. `--shadow-pop` tylko dla warstw unoszących się (toast, modal,
  dropdown, tooltip). Karty oddziela 1 px linia, nie cień.
- `z-index`: sticky 20, header 40, dropdown 50, drawer 60, toast 70, modal 80, skip link 100.

### 2.4 Motion

| Token            | Wartość                            | Zastosowanie                         |
| ---------------- | ---------------------------------- | ------------------------------------ |
| `--ease-out`     | `cubic-bezier(.2,.7,.2,1)`         | wejścia, hover, reveal               |
| `--ease-in`      | `cubic-bezier(.4,0,1,1)`           | wyjścia, zanikanie                   |
| `--dur-fast`     | `120ms`                            | hover, wciśnięcie przycisku          |
| `--dur-med`      | `180ms`                            | przełączniki, kolory                 |
| `--dur-slow`     | `240ms`                            | akordeon, drawer, reveal zwycięzcy   |
| `--dur-reveal`   | `600ms`                            | sekcje przy przewijaniu, wejście widoku |

Zasady: animujemy **wyłącznie `transform` i `opacity`** (wyjątek: `grid-template-rows`
0fr→1fr w akordeonie oraz `background-color`/`border-color` w stanach hover).
`prefers-reduced-motion: reduce` skraca wszystkie animacje do 0.01 ms i wyłącza View Transitions.
Szczegóły w sekcji 6.

### 2.5 Breakpointy

`375` (mobile) → `640` (`sm`) → `768` (`md`) → `1024` (`lg`) → `1280` (`xl`) → `1440` (desktop).
Katalog skrzynek: **2 → 3 → 4 → 5 kolumn** (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5`).
Brak poziomego przewijania na 375 px (weryfikowane audytem).

---

## 3. Ikony i obrazki

- Jeden zestaw **liniowych ikon 1.5 px** (`components/icons.tsx`, ścieżki w stylu Lucide,
  `stroke="currentColor"`, `aria-hidden="true"`). Ikona to zawsze `<Icon name="..." />`;
  emoji i ASCII‑art są zabronione. Jeśli ikona jest jedyną treścią przycisku — ma `aria-label`.
- Grafiki skrzynek i skinów: `next/image` z jawnym `width`/`height` (512×384, `skin-1.png`
  256×198), `sizes`, `loading="lazy"` poza pierwszym ekranem, formaty AVIF/WebP
  (`next.config.js` → `images.formats`). `alt` opisuje przedmiot („AK-47 | Redline — Utajniony”).
- Logo: `components/Logo.tsx` (SVG inline, teczka z fioletowym zamkiem) + `app/icon.svg`.
- OG: statyczny `public/og.png` 1200×630 w palecie strony (generowany skryptem
  `tests/e2e/og-shot.mjs` ze źródłowego HTML).

---

## 4. Biblioteka komponentów (`components/ui`)

Eksport zbiorczy: `components/ui/index.ts`. Klasy bazowe żyją w `app/globals.css`
(`@layer components`), komponenty dokładają wyłącznie warianty i zachowanie.

### Button (`Button.tsx`, klasy `.btn*`)

| Wariant     | Klasa           | Wygląd                                              |
| ----------- | --------------- | --------------------------------------------------- |
| `primary`   | `.btn-primary`  | fiolet `accent`, biały tekst, hover `accent-hover`  |
| `secondary` | `.btn-secondary`| `surface-2` + 1 px linia, hover `surface-3`         |
| `ghost`     | `.btn-ghost`    | bez tła, tekst `secondary`, hover `white/6%`        |
| `danger`    | `.btn-danger`   | delikatny czerwony tint + linia, tekst `--danger`   |

Rozmiary: `sm` (36 px — tylko miejsca o większym kontekście, nie jako główny target mobilny),
`md` (44 px, domyślny), `lg` (48 px), `icon` (44×44). Stany: hover, `active:scale-[.98]`,
`focus-visible` (globalny outline 2 px `--accent-2`), `disabled` (`opacity .45`, brak zdarzeń),
`loading` (spinner + `aria-busy`, blokuje klik). `forwardRef`, domyślnie `type="button"`.

### Card (`Card.tsx`, `.card`)

Powierzchnia `surface-1` + 1 px `border-line`, promień 8 px, **bez cienia**.
`padding`: `none` / `sm` (16 px) / `md` (24 px na sm+). `interactive` dodaje hover
`border-strong` + `surface-2` (przejście kolorów 180 ms). Warianty specjalne:
`.card-pad`, `.panel`.

### Badge (`Badge.tsx`, `.badge*`)

Monospace 11 px, uppercase, wysokość 24 px, promień 4 px. Tony: `neutral` (linia +
`surface-2`), `accent` (fioletowe tło 12% + tekst `#b9a2ff`), `info` (niebieski tint —
kropka statusu/„demo”), `success`, `warn`. `dot` dodaje niebieską kropkę. Zawsze tekst —
kolor nigdy nie jest jedynym nośnikiem znaczenia.

### Segmented (`Segmented.tsx`, `.seg*`)

Segmentowany przełącznik (język PL/EN, waluta USD/PLN, widok). `role="group"` +
`aria-label`, przyciski `aria-pressed`, przesuwane tło (`.seg-thumb`, `translateX`,
180 ms, `--ease-out`). Klawiatura: Tab + Enter/Spacja (natywne `button`), 44 px wysokości
w nagłówku (`className="h-11"`). Wariant `block` rozciąga na całą szerokość.
Nigdy nie łączy języka z walutą w jeden przełącznik.

### Select (`Select.tsx`, `.select`)

Natywny `<select>` w stylu `.input` (44 px, `surface-2`, chevron SVG w tle).
Props: `id`, `label`, `hint`, `required` + `requiredLabel` (widoczna `*` z `aria-hidden`
i ukryty opis „(wymagane)”, `aria-required`, `aria-describedby` wskazujące hint).
Gwiazdka `*` jest wyjaśniona pod formularzem („* pole wymagane”).

### Accordion (`Accordion.tsx`, `.faq-item`)

Natywne `<details>/<summary>` — działa bez JS, dostępne z klawiatury, indeksowalne.
`AccordionItemDef = { q, a }`, `defaultOpen` (indeks lub `null`). Animacja:
`.faq-body` `grid-template-rows: 0fr → 1fr` (240 ms), chevron obraca się 180°.
`summary` ma min. 56 px wysokości. Używany w FAQ (strona główna, `/faq`, `/case/[slug]`).

### Table (`Table.tsx`, `.table-base`)

Owinięcie `.card` + `overflow-x-auto` dla wąskich ekranów, `caption` tylko dla czytników
(`sr-only`), `minWidth` (domyślnie 640). Nagłówki `th`: `surface-2/60`, mono uppercase 12 px,
`text-meta`. Liczby: **prawy układ** (`text-right`) + klasa `.tabular`. Wiersz sumy w
`<tfoot>` z wyróżnionym tłem. Przykłady: `/odds` (tabela rzadkości z paskami + suma 100%
i tabela per przedmiot), `/leaderboard`.

### Toast (`Toast.tsx` + `ToastViewport`)

Stos w prawym dolnym rogu (`w-[min(360px,calc(100vw-2rem))]`, nad paskiem mobilnym).
Kontener `role="region" aria-live="polite"`; pojedyncze toasty `anim-toast` (opacity +
translateY, 240 ms). Tony: `default` (info, niebieski), `success` (check, zielony),
`danger` (alert, czerwony). Zamknięcie przyciskiem 32 px z `aria-label`.
Stan i `pushToast` żyją w `Providers` (`useApp()`).

### Modal (`Modal.tsx`)

`role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby`, `data-autofocus`
na preferowanym elemencie. Pułapka fokusu (Tab/Shift+Tab), Esc zamyka, klik w tło zamyka,
fokus wraca do elementu otwierającego, blokada przewijania `body`. Wejście: `anim-fade`
na tle + `anim-pop` na panelu (opacity + scale .97 → 1). Używany przy potwierdzeniu resetu
ekwipunku.

### Skeleton (`Skeleton.tsx`, `.skeleton`)

Dokładne wymiary docelowe (brak CLS), shimmer wyłącznie `opacity` 0.45 ↔ 0.9, 1.6 s,
`prefers-reduced-motion` zatrzymuje animację. `Skeleton`, `SkeletonCards`,
`SkeletonPage`, a w App Routerze `components/RouteSkeleton.tsx` + `loading.tsx` dla każdej
trasy (16 plików). Każda podstrona ma stan ładowania, pusty i błędu (PL + EN).

### Tooltip (`Tooltip.tsx`, `.tip`)

CSS-owy (`data-tip`), pojawia się na `:hover` i `:focus-visible`, `max-w-[240px]`,
`surface-3` + `--shadow-pop`. Nigdy nie jest jedynym nośnikiem informacji — element
ma też `aria-label` lub widoczny tekst.

### Komponenty domenowe (poza `ui/`)

| Komponent                        | Rola                                                                 |
| -------------------------------- | -------------------------------------------------------------------- |
| `CaseCard`                       | karta skrzynki: obrazek (hover: uniesienie 2–4 px + rozjaśnienie krawędzi), cena, link do skrzynki i `/odds` |
| `OddsTable`                      | tabela szans z paskami proporcjonalnymi do % + wiersz RAZEM 100,00%  |
| `CaseRoller`                     | rolka CS2 (rAF, Web Crypto, 5,4 s / tryb szybki 1,3 s, skip, dźwięk) |
| `CountUp`                        | licznik ease-out (500 ms), formatowanie `Intl.NumberFormat`          |
| `Reveal`                         | jednorazowe wejście sekcji (IntersectionObserver, opacity + 8 px, stagger 40 ms, max 8) |
| `Header` / `Footer`              | nawigacja, mega-menu „Więcej” (`role="menu"`), drawer mobilny, stopka |
| `Providers`                      | język, waluta, ekwipunek, toasty, `useApp()`                         |
| `TransitionLink`, `viewTransition.ts` | View Transitions API z fallbackiem (React 18)                  |
| `PageShell`, `Breadcrumbs`, `JsonLd`, `SkipLink`, `RouteSkeleton` | szkielet strony, okruszki, dane strukturalne, skip link, skeleton trasy |

---

## 5. Wzorce dostępności

- Skip link (`SkipLink`) → `#tresc` (`<main id="tresc">`), widoczny po focusie.
- `:focus-visible`: outline 2 px `--accent-2`, offset 2 px, promień 4 px (globalnie).
- Kontrast: tekst główny ≥ 7:1, pomocniczy i metadane ≥ 4.5:1 (dlatego `--text-meta` istnieje
  obok dekoracyjnego `--text-muted`). Kolor rzadkości nigdy nie jest jedynym oznaczeniem — jest też nazwa.
- Cele dotykowe ≥ 44 px (`.btn`, `.btn-icon`, inputy, linki nawigacji, przycisk menu).
- Drawer mobilny i menu „Więcej”: pułapka fokusu, Esc, zwrot fokusu na przycisk otwierający,
  `aria-expanded`/`aria-controls`, blokada przewijania tła.
- Aktywna pozycja nawigacji: `aria-current="page"`.
- Otwieranie skrzynki z klawiatury: przycisk otwiera, Spacja/„Pomiń animację” pomija rolkę,
  wynik jest ogłaszany przez `aria-live="polite"`, fokus przechodzi na panel wyniku.
- `lang` dokumentu zmienia się razem z językiem (PL/EN), ceny formatuje `Intl.NumberFormat`
  (`pl-PL` / `en-US`) z osobnym wyborem waluty (USD/PLN, kurs orientacyjny w stopce).
- Formularze: widoczne etykiety, `*` + ukryte „(wymagane)”, komunikaty błędów przy polu,
  `aria-describedby` dla podpowiedzi.

---

## 6. Animacje i mikrointerakcje

| Moment                         | Realizacja                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| Rolka skrzynki                 | rAF + `translate3d`, szybki start i długi ogon (TAIL_POWER 3.2), 5,4 s; ostatnie 1,5 s wyraźnie wolniejsze; losowe przesunięcie ±0.32 kafelka; zwycięzca na cienkiej niebieskiej linii |
| Reveal zwycięzcy               | zwycięzca `opacity 1`, `scale(1.04)`; pozostałe `opacity .4` (240 ms); pasek rzadkości wjeżdża od dołu (360 ms); wartość liczona `CountUp` 500 ms |
| Pomiń / tryb szybki            | przycisk „Pomiń animację” lub Spacja; tryb szybki 1,3 s; zapamiętywane w `localStorage`; dźwięk domyślnie wyłączony (WebAudio, zapamiętywany) |
| Wejście widoku (nawigacja)     | View Transitions API (`view-transition-name: site-header` / `page-content`), fallback: zwykłe przejście; wyłączone przy `prefers-reduced-motion` |
| Reveal sekcji                  | IntersectionObserver raz, `opacity 0→1` + `translateY(8px→0)` 600 ms, stagger `delay × 40 ms`, maks. 8 elementów |
| Hover karty skrzynki           | obrazek unosi się 2–4 px (`transform`), krawędź jaśnieje; bez cienia i skalowania całej karty |
| Przycisk                       | `active:scale(.98)`, zmiana tła 120 ms                                                       |
| Aktywna nawigacja              | podkreślenie przesuwające się (`transform: scaleX`, 180 ms)                                  |
| FAQ                            | `grid-template-rows: 0fr→1fr` + obrót chevrona                                               |
| Segmentowany przełącznik       | przesuwane tło `translateX`, 180 ms                                                          |
| Trade Up                       | FLIP do slotu (WAAPI, 250 ms), łączenie 400 ms, reveal wyniku, blokada „Wykonaj kontrakt” z widoczną przyczyną |
| Kalkulator                     | pasek postępu (chunks po 500 z 10 000) + licznik wyników, `role="progressbar"`, `aria-live="polite"` |
| Leaderboard                    | stagger wierszy (max 8), wiersz „Ty” z fioletowym tłem                                       |
| Skeleton                       | opacity 0.45↔0.9, 1.6 s, dokładne wymiary                                                    |
| Toast                          | `toast-in` (opacity + translateY + scale .98), 240 ms                                        |

Wszystkie animacje przechodzą przez tokeny czasu i easingów. `prefers-reduced-motion: reduce`
wyłącza reveal, View Transitions i skraca czasy do 0.01 ms (rolka od razu pokazuje wynik).

---

## 7. Treść, i18n, dane

- Języki: **PL** (domyślny, bez prefiksu) i **EN** (`?lang=en`); wybór w `localStorage`
  (`caserek_lang`), pierwszyństwo ma parametr URL. Wszystkie napisy w `lib/i18n.ts`
  (`messages.pl` / `messages.en`, te same klucze), treści statyczne w `lib/content.ts`.
  `hreflang`: `pl` → adres bez parametru, `en` → `?lang=en`, `x-default` → `pl`.
- Waluta: osobny przełącznik USD/PLN; przeliczenie orientacyjne, kurs w stopce.
  Wszystkie liczby przez `Intl.NumberFormat` z locale języka.
- Nazwy skrzynek i przedmiotów są fikcyjne (choć wzorowane na CS2) — wyjaśnione w treści.
- Ekwipunek: `localStorage` (`caserek_state`, `version: 2`), odczyt w `try/catch`,
  walidacja każdego przedmiotu, migracja z kluczy v1, reset z potwierdzeniem (Modal).
- Losowość: `crypto.getRandomValues` (`lib/draw.ts` → `secureRandom()`), z możliwością
  wstrzyknięcia `rng` w testach. **Szanse i logika losowania są niezmienne:**
  Mil-Spec 79,92% · Ograniczony 15,98% · Klasyfikowany 3,2% · Utajniony 0,64% ·
  Specjalny 0,26% · StatTrak™ 10% (poza Specjalnymi).
- SEO: `lib/seo.ts` (`pageMetadata`), unikalne `title`/`description`, canonical, `og:url`,
  `og:image` 1200×630, `hreflang`, JSON-LD `WebSite`, `BreadcrumbList`, `FAQPage`;
  `app/robots.ts`, `app/sitemap.ts` (15 tras statycznych + 8 skrzynek), `app/not-found.tsx`.

---

## 8. Struktura projektu

```
app/                 trasy App Router (page.tsx = metadata + JSON-LD, *View.tsx = widok)
  globals.css        tokeny + klasy bazowe komponentów
  case/[slug]/       strona skrzynki (CaseOpener, CaseView)
  calculator/ trade-up/ leaderboard/ inventory/ odds/ faq/ ...  podstrony
components/          komponenty domenowe + components/ui (biblioteka)
data/cases.json      8 skrzynek × 14 przedmiotów (nazwy, ceny, szanse)
lib/                 logika: draw, calc, tradeup, inventory, cases, i18n, content, seo, format
public/              obrazki, og.png, ikony
tests/unit/          testy jednostkowe (bun:test)
tests/e2e/           testy e2e i audyt (playwright-core + Edge/Chrome)
```

---

## 9. Uruchamianie i weryfikacja

```bash
bun install
bun run dev            # tryb deweloperski
bun run build          # produkcyjny build (wymaga sieci dla next/font/google)
bun run start          # serwer produkcyjny (port 3000)

bun run typecheck      # tsc --noEmit
bun run lint           # next lint (ESLint)
bun run format:check   # Prettier
bun run test           # testy jednostkowe (losowanie, kalkulator, trade-up, ekwipunek)

# e2e (wymaga działającego serwera, np. na porcie 3100):
E2E_BASE_URL=http://localhost:3100 node tests/e2e/flow.mjs     # otwarcie → ekwipunek → trade up
E2E_BASE_URL=http://localhost:3100 node tests/e2e/audit.mjs --screenshots   # 27 tras × 2 viewporty
node tests/e2e/og-shot.mjs                                     # regeneracja public/og.png
```

Testy e2e korzystają z `playwright-core` i systemowej przeglądarki (Edge/Chrome); ścieżkę
można nadpisać zmienną `E2E_EDGE_PATH`. Testy jednostkowe używają deterministycznego
generatora (`tests/unit/helpers.ts`, mulberry32).

---

## 10. Ograniczenia, o których warto wiedzieć

- `next/font/google` pobiera fonty przy buildzie — build offline nie przejdzie.
- Produkcyjna optymalizacja obrazków Next.js zaleca `sharp`; bez niego działa wbudowany
  optymalizator (w logu `next start` pojawia się ostrzeżenie, nie błąd).
- Kurs PLN/USD jest orientacyjny i zaszyty w `lib/format.ts` (brak zewnętrznego API).
- Fonty w `og.png` zależą od lokalnie zainstalowanego Manrope (fallback: Segoe UI).
- Brak backendu: ranking jest w całości demonstracyjny (oznaczony plakietką „Demo”),
  a ekwipunek i statystyki żyją tylko w `localStorage` przeglądarki.

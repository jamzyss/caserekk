# caserek — Symulator skrzynek CS2

Darmowy, responsywny symulator otwierania skrzynek (case opening) do Counter-Strike 2. Projekt edukacyjno-rozrywkowy — **bez prawdziwych skinów, bez płatności, bez wypłat**.

> Simulator only — no real items awarded. Not affiliated with Valve Corporation.

## Funkcje

- Otwieranie wirtualnych skrzynek z animacją rolki (roller)
- Szanse rzadkości: Mil-Spec 79,92%, Restricted 15,98%, Classified 3,20%, Covert 0,64%, Specjalny/Złoty 0,26%
- 10% szans na StatTrak™ (poza itemami złotymi)
- Losowy float i stan zużycia (FN / MW / FT / WW / BS)
- Ekwipunek zapisywany w `localStorage` (działa bez logowania)
- Sprzedaż wirtualnych przedmiotów z ekwipunku
- Trade Up Contract (10 → 1 wyższej rzadkości)
- Kalkulator szans / kosztu złotego dropu + symulacja 10 000 otwarć
- Ranking (lokalny + demo społeczności)
- Strony: Case Odds, Guides, News, FAQ, Methodology, Glossary, Terms, Privacy, Contact, Changelog
- SEO: metadata, Open Graph, `sitemap.xml`, `robots.txt`
- UI: ciemny motyw gamingowy, responsywny (mobile first), PL/EN

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- Dane skrzynek w `data/cases.json`

## Struktura projektu

```text
.
├── app/
│   ├── layout.tsx                 # Root layout, metadata, fonty, providery
│   ├── globals.css                # Style globalne + Tailwind
│   ├── page.tsx                   # Strona główna (hero, karuzele, FAQ)
│   ├── case/[slug]/
│   │   ├── page.tsx               # Strona skrzynki (routing/metadata)
│   │   └── CaseOpener.tsx         # Klient: otwieranie + animacja + wynik
│   ├── inventory/page.tsx         # Ekwipunek (filtry, sort, sprzedaż)
│   ├── trade-up/page.tsx          # Trade Up simulator
│   ├── calculator/page.tsx         # Kalkulator szans/kosztu
│   ├── leaderboard/page.tsx       # Ranking
│   ├── odds/page.tsx              # Szanse dropów
│   ├── faq/page.tsx
│   ├── guides/page.tsx
│   ├── news/page.tsx
│   ├── methodology/page.tsx
│   ├── glossary/page.tsx
│   ├── terms/page.tsx
│   ├── privacy/page.tsx
│   ├── contact/page.tsx
│   ├── changelog/page.tsx
│   ├── sitemap.ts
│   ├── robots.ts
│   └── not-found.tsx
├── components/
│   ├── Providers.tsx              # Kontekst: język, ekwipunek, cash mode
│   ├── Header.tsx                 # Nawigacja, wyszukiwarka, przełączniki
│   ├── Footer.tsx                 # Stopka + disclaimer
│   ├── Logo.tsx                   # Logo SVG (własny branding)
│   ├── CaseCard.tsx               # Karta skrzynki
│   ├── CaseRoller.tsx             # Animacja rolki otwierania
│   └── SimplePage.tsx
├── lib/
│   ├── types.ts                   # Typy (Skin, CaseDef, InventoryItem...)
│   ├── cases.ts                   # Loader danych skrzynek
│   ├── draw.ts                    # Logika losowania (szanse, float, roller)
│   ├── inventory.ts               # localStorage helpers
│   ├── i18n.ts                    # Teksty PL/EN
│   └── format.ts                  # Formatowanie cen/floatów
├── data/
│   └── cases.json                 # Dane skrzynek i przedmiotów
├── public/
│   └── images/                    # Lokalne grafiki (demo)
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## Uruchomienie lokalnie

### Wymagania
- Node.js 18+ (zalecane 20+)
- npm

### Instalacja i start

```bash
# 1. Zainstaluj zależności
npm install

# 2. Uruchom tryb deweloperski
npm run dev
```

Aplikacja będzie dostępna pod adresem: [http://localhost:3000](http://localhost:3000)

### Build produkcyjny

```bash
npm run build
npm run start
```

## Jak działa symulator

1. Użytkownik wybiera skrzynkę (`/case/[slug]`).
2. Kliknięcie **Otwórz skrzynkę** wywołuje `openCase()` (`lib/draw.ts`).
3. Losowana jest rzadkość według stałych szans.
4. Losowany jest przedmiot z danej rzadkości, float (wear) i ewentualny StatTrak™.
5. Animacja `CaseRoller` przesuwa pasek przedmiotów i zatrzymuje się na wylosowanym itemie.
6. Wynik trafia do ekwipunku (`localStorage`).

## Dane i ceny

- Skrzynki i przedmioty: `data/cases.json`
- Ceny są przykładowe/referencyjne (demo). W produkcji można podpiąć API cen i odświeżać je np. raz dziennie (cron / route handler).

## Zastrzeżenia

- Projekt jest **symulatorem** — nie przyznaje prawdziwych przedmiotów CS2.
- Brak płatności, brak wypłat, brak hazardu na prawdziwe stawki.
- Brak powiązania z Valve Corporation. Counter-Strike / CS2 są znakami ich właścicieli.
- Używaj własnych assetów/placeholderów lub legalnych publicznych źródeł grafik. Nie kopiuj znaków towarowych Valve.

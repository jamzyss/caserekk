import type { Lang } from "./i18n";

/**
 * Treści stron informacyjnych w dwóch językach (osobne wersje, bez mieszania).
 * Wartości liczbowe są zgodne z lib/draw.ts (szanse) i danymi w data/cases.json.
 */

export interface DocSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Guide {
  id: string;
  title: string;
  lead: string;
  readMins: number;
  sections: DocSection[];
}

export const GUIDES: Record<Lang, Guide[]> = {
  pl: [
    {
      id: "odds",
      title: "Jak działają szanse w skrzynkach?",
      lead: "Szanse zależą wyłącznie od poziomu rzadkości. Każde otwarcie jest niezależne od poprzednich.",
      readMins: 4,
      sections: [
        {
          title: "Najpierw rzadkość, potem przedmiot",
          paragraphs: [
            "Losowanie w caserek odbywa się w dwóch krokach. Najpierw losowany jest poziom rzadkości według stałych wag: Mil-Spec 79,92%, Ograniczony 15,98%, Klasyfikowany 3,20%, Utajniony 0,64% i Specjalny 0,26%. Dopiero potem wybierany jest konkretny przedmiot z tej rzadkości w danej skrzynce.",
            "Oznacza to, że szansa na konkretny nóż zależy od tego, ile noży znajduje się w skrzynce. Przy dwóch przedmiotach Specjalnych każdy z nich ma 0,13% szansy na otwarcie.",
          ],
        },
        {
          title: "Brak pity timera i historii",
          paragraphs: [
            "Symulator nie pamięta poprzednich otwarć w celu zmiany szans. Pechowa passa nie zwiększa szansy na rzadki przedmiot, a wcześniejszy dobry drop nie zmniejsza szansy na kolejny. Każde otwarcie to nowe, niezależne losowanie.",
          ],
        },
      ],
    },
    {
      id: "float",
      title: "Float i stan zużycia (wear)",
      lead: "Float to liczba od 0,00 do 1,00 opisująca zużycie skina. Na jej podstawie wyznaczany jest stan zużycia i mnożnik ceny.",
      readMins: 4,
      sections: [
        {
          title: "Progi stanu zużycia",
          paragraphs: [
            "Float jest losowany w zakresie przypisanym do przedmiotu, a następnie mapowany na jeden z pięciu stanów:",
          ],
          bullets: [
            "Factory New (FN): 0,00–0,07",
            "Minimal Wear (MW): 0,07–0,15",
            "Field-Tested (FT): 0,15–0,38",
            "Well-Worn (WW): 0,38–0,45",
            "Battle-Scarred (BS): 0,45–1,00",
          ],
        },
        {
          title: "Wpływ na cenę",
          paragraphs: [
            "Cena referencyjna przedmiotu zależy od stanu zużycia: FN ×1,8, MW ×1,25, FT ×1,0, WW ×0,85, BS ×0,7. Wariant StatTrak mnoży wynik przez 2,2. Wartość jest zaokrąglana do dwóch miejsc po przecinku.",
          ],
        },
      ],
    },
    {
      id: "stattrak",
      title: "Czym jest StatTrak™?",
      lead: "Wariant z licznikiem trafień. W symulatorze pojawia się z szansą 10% dla przedmiotów innych niż Specjalne.",
      readMins: 3,
      sections: [
        {
          title: "Zasada losowania",
          paragraphs: [
            "Po wylosowaniu przedmiotu i floata symulator losuje, czy przedmiot otrzyma wariant StatTrak. Szansa wynosi 10% i jest niezależna od rzadkości oraz pozostałych losowań.",
            "Przedmioty Specjalne (noże i rękawice, poziom złoty) nigdy nie otrzymują wariantu StatTrak w tym symulatorze. Wynik kontraktu Trade Up również nie może być StatTrak.",
          ],
        },
        {
          title: "Cena",
          paragraphs: [
            "Wariant StatTrak ma mnożnik ceny ×2,2 względem tej samej kombinacji przedmiotu, floatu i stanu zużycia. W ekwipunku i na liście wyników jest oznaczony prefiksem StatTrak™.",
          ],
        },
      ],
    },
    {
      id: "trade-up",
      title: "Jak działa kontrakt Trade Up?",
      lead: "Dziesięć przedmiotów tej samej rzadkości zamieniasz na jeden przedmiot z następnego poziomu.",
      readMins: 4,
      sections: [
        {
          title: "Zasady",
          paragraphs: [
            "Kontrakt przyjmuje dokładnie 10 przedmiotów o tej samej rzadkości. Wynik jest losowany z puli wszystkich przedmiotów z następnego poziomu, zebranych ze wszystkich skrzynek w symulatorze.",
          ],
          bullets: [
            "Mil-Spec → Ograniczony",
            "Ograniczony → Klasyfikowany",
            "Klasyfikowany → Utajniony",
            "Utajniony → Specjalny",
            "Przedmioty Specjalne nie mogą być użyte w kontrakcie.",
          ],
        },
        {
          title: "Float i cena wyniku",
          paragraphs: [
            "Wynik otrzymuje losowy float w zakresie danego przedmiotu oraz stan zużycia wyznaczony z floata. Cena jest liczona tym samym mnożnikiem co przy otwieraniu skrzynki, ale bez StatTrak. Użyte przedmioty są trwale usuwane z ekwipunku.",
          ],
        },
      ],
    },
    {
      id: "calculator",
      title: "Kalkulator i wartość oczekiwana",
      lead: "Kalkulator pokazuje, ile średnio kosztuje trafienie w wybrany cel przy stałych szansach.",
      readMins: 3,
      sections: [
        {
          title: "Wzór",
          paragraphs: [
            "Dla celu o prawdopodobieństwie p oczekiwana liczba otwarć wynosi 1/p. Dla przedmiotu Specjalnego p = 0,26%, czyli średnio 1 : 0,0026 ≈ 385 otwarć. Dla Utajnionego p = 0,64%, czyli około 156 otwarć.",
            "Średni koszt to iloczyn oczekiwanej liczby otwarć i ceny skrzynki. Dla Neon Drift (2,49 USD) i celu Specjalnego daje to około 957,69 USD.",
          ],
        },
        {
          title: "Symulacja 10 000 otwarć",
          paragraphs: [
            "Symulacja losuje 10 000 niezależnych wyników i pokazuje trafienia, wydaną kwotę, najlepszy drop oraz rozkład rzadkości. Wynik jest losowy — może różnić się od wartości oczekiwanej, zwłaszcza dla rzadkich celów.",
          ],
        },
      ],
    },
  ],
  en: [
    {
      id: "odds",
      title: "How case odds work",
      lead: "Odds depend only on the rarity tier. Every opening is independent of previous ones.",
      readMins: 4,
      sections: [
        {
          title: "Rarity first, item second",
          paragraphs: [
            "Rolling in caserek happens in two steps. First a rarity tier is drawn with fixed weights: Mil-Spec 79.92%, Restricted 15.98%, Classified 3.20%, Covert 0.64% and Special 0.26%. Only then is a specific item picked from that tier inside the case.",
            "This means the chance for a particular knife depends on how many knives the case contains. With two Special items, each one has a 0.13% chance per opening.",
          ],
        },
        {
          title: "No pity timer, no history",
          paragraphs: [
            "The simulator does not remember previous openings to alter the odds. A losing streak does not increase your chance for a rare item, and an earlier lucky drop does not reduce the next one. Every opening is a fresh, independent roll.",
          ],
        },
      ],
    },
    {
      id: "float",
      title: "Float and wear",
      lead: "Float is a number from 0.00 to 1.00 describing skin wear. It decides the wear bucket and the price multiplier.",
      readMins: 4,
      sections: [
        {
          title: "Wear thresholds",
          paragraphs: [
            "Float is drawn within the item's range and then mapped to one of five wear buckets:",
          ],
          bullets: [
            "Factory New (FN): 0.00–0.07",
            "Minimal Wear (MW): 0.07–0.15",
            "Field-Tested (FT): 0.15–0.38",
            "Well-Worn (WW): 0.38–0.45",
            "Battle-Scarred (BS): 0.45–1.00",
          ],
        },
        {
          title: "Price impact",
          paragraphs: [
            "The reference price depends on wear: FN ×1.8, MW ×1.25, FT ×1.0, WW ×0.85, BS ×0.7. A StatTrak variant multiplies the result by 2.2. The value is rounded to two decimal places.",
          ],
        },
      ],
    },
    {
      id: "stattrak",
      title: "What is StatTrak™?",
      lead: "A variant with a kill counter. In the simulator it appears with a 10% chance for items other than Special.",
      readMins: 3,
      sections: [
        {
          title: "How it is rolled",
          paragraphs: [
            "After the item and its float are rolled, the simulator draws whether the item gets a StatTrak variant. The chance is 10% and is independent of rarity and other rolls.",
            "Special items (knives and gloves, the gold tier) never receive StatTrak in this simulator. A Trade Up contract outcome cannot be StatTrak either.",
          ],
        },
        {
          title: "Price",
          paragraphs: [
            "A StatTrak variant uses a ×2.2 price multiplier on top of the item, float and wear combination. It is marked with the StatTrak™ prefix in the inventory and result list.",
          ],
        },
      ],
    },
    {
      id: "trade-up",
      title: "How Trade Up contracts work",
      lead: "Ten items of the same rarity are exchanged for one item from the next rarity tier.",
      readMins: 4,
      sections: [
        {
          title: "Rules",
          paragraphs: [
            "A contract takes exactly 10 items of the same rarity. The outcome is drawn from the pool of all items of the next tier across every case in the simulator.",
          ],
          bullets: [
            "Mil-Spec → Restricted",
            "Restricted → Classified",
            "Classified → Covert",
            "Covert → Special",
            "Special items cannot be used in a contract.",
          ],
        },
        {
          title: "Outcome float and price",
          paragraphs: [
            "The outcome receives a random float within the item's range and a wear bucket derived from it. The price uses the same multiplier as case openings, but without StatTrak. Used items are permanently removed from your inventory.",
          ],
        },
      ],
    },
    {
      id: "calculator",
      title: "Calculator and expected value",
      lead: "The calculator shows the average cost of hitting a chosen target under fixed odds.",
      readMins: 3,
      sections: [
        {
          title: "The formula",
          paragraphs: [
            "For a target with probability p, the expected number of openings is 1/p. For a Special item p = 0.26%, which is about 1 / 0.0026 ≈ 385 openings on average. For a Covert item p = 0.64%, roughly 156 openings.",
            "The average cost is the expected number of openings multiplied by the case price. For Neon Drift ($2.49) and a Special target this comes to about $957.69.",
          ],
        },
        {
          title: "10,000-opening simulation",
          paragraphs: [
            "The simulation draws 10,000 independent outcomes and reports hits, money spent, the best drop and the rarity distribution. The result is random and can differ from the expected value, especially for rare targets.",
          ],
        },
      ],
    },
  ],
};

export interface NewsItem {
  date: string;
  tag: string;
  title: string;
  body: string;
}

export const NEWS: Record<Lang, NewsItem[]> = {
  pl: [
    {
      date: "2026-12-30",
      tag: "Wydanie 2.0",
      title: "Nowa warstwa wizualna i dostępność",
      body: "Serwis przeszedł gruntowną przebudowę: nowy ciemny motyw z fioletowym akcentem, spójne komponenty, obsługa klawiatury w menu i akordeonach, animacja rolki sterowana przez requestAnimationFrame oraz strony informacyjne w polskiej i angielskiej wersji językowej.",
    },
    {
      date: "2026-12-30",
      tag: "Dane",
      title: "Losowanie z Web Crypto",
      body: "Losowanie korzysta teraz z kryptograficznego generatora przeglądarki (crypto.getRandomValues). Szanse i logika losowania pozostały bez zmian: 79,92% / 15,98% / 3,20% / 0,64% / 0,26% oraz 10% na StatTrak.",
    },
    {
      date: "2026-12-30",
      tag: "Narzędzia",
      title: "Kalkulator z symulacją 10 000 otwarć",
      body: "Kalkulator pokazuje najpierw pole wyboru i cel, a wynik dopiero po obliczeniu. Symulacja 10 000 otwarć ma pasek postępu i podsumowanie z trafieniami, kosztem, saldem i rozkładem rzadkości.",
    },
    {
      date: "2026-04-10",
      tag: "Aktualizacja",
      title: "Ósma skrzynka: Royal Guard",
      body: "Do katalogu dołączyła fikcyjna skrzynka Royal Guard z 14 przedmiotami. Wszystkie skrzynki korzystają z tego samego zestawu szans i mają po dwa przedmioty Specjalne.",
    },
    {
      date: "2026-04-01",
      tag: "Premiera",
      title: "Start caserek",
      body: "Uruchomiliśmy darmowy symulator otwierania skrzynek CS2 z ośmioma fikcyjnymi skrzynkami, ekwipunkiem w localStorage, kalkulatorem, kontraktami Trade Up i rankingiem demonstracyjnym.",
    },
  ],
  en: [
    {
      date: "2026-12-30",
      tag: "Release 2.0",
      title: "New visual layer and accessibility",
      body: "The site has been rebuilt: a new dark theme with a violet accent, consistent components, keyboard support in menus and accordions, a requestAnimationFrame-driven roller and informational pages in both Polish and English.",
    },
    {
      date: "2026-12-30",
      tag: "Data",
      title: "Web Crypto rolls",
      body: "Rolling now uses the browser's cryptographically secure generator (crypto.getRandomValues). The odds and draw logic are unchanged: 79.92% / 15.98% / 3.20% / 0.64% / 0.26% plus a 10% StatTrak chance.",
    },
    {
      date: "2026-12-30",
      tag: "Tools",
      title: "Calculator with a 10,000-opening simulation",
      body: "The calculator starts with an empty selection state and shows results only after you run it. The 10,000-opening simulation includes a progress bar and a summary with hits, cost, balance and rarity distribution.",
    },
    {
      date: "2026-04-10",
      tag: "Update",
      title: "Eighth case: Royal Guard",
      body: "A fictional Royal Guard case with 14 items joined the catalogue. Every case uses the same odds and contains two Special items.",
    },
    {
      date: "2026-04-01",
      tag: "Launch",
      title: "caserek goes live",
      body: "We launched a free CS2 case opening simulator with eight fictional cases, localStorage inventory, a calculator, Trade Up contracts and a demo leaderboard.",
    },
  ],
};

export const METHODOLOGY: Record<Lang, DocSection[]> = {
  pl: [
    {
      title: "1. Losowanie rzadkości",
      paragraphs: [
        "Każde otwarcie rozpoczyna się od wylosowania poziomu rzadkości. Funkcja rollRarity() pobiera liczbę z przedziału [0, 1) z crypto.getRandomValues, mnoży ją przez 100 i sprawdza skumulowane przedziały: Mil-Spec 79,92%, Ograniczony 15,98%, Klasyfikowany 3,20%, Utajniony 0,64%, Specjalny 0,26%.",
        "Suma wag wynosi dokładnie 100%. Wartości są stałe i zdefiniowane w jednym miejscu w kodzie (lib/draw.ts).",
      ],
    },
    {
      title: "2. Wybór przedmiotu",
      paragraphs: [
        "Po ustaleniu rzadkości wybierany jest losowy przedmiot z tej rzadkości w danej skrzynce. Każdy przedmiot w ramach tej samej rzadkości ma takie samo prawdopodobieństwo. Skrzynka ma 14 przedmiotów: 5 Mil-Spec, 3 Ograniczone, 2 Klasyfikowane, 2 Utajnione i 2 Specjalne.",
      ],
    },
    {
      title: "3. Float i stan zużycia",
      paragraphs: [
        "Float powstaje ze wzoru minFloat + rng × (maxFloat − minFloat), gdzie rng to kolejna liczba z generatora kryptograficznego. Wartość jest zaokrąglana do 5 miejsc po przecinku. Progi stanu zużycia: FN < 0,07, MW < 0,15, FT < 0,38, WW < 0,45, BS ≤ 1,00.",
      ],
    },
    {
      title: "4. StatTrak",
      paragraphs: [
        "Dla przedmiotu, który może mieć wariant StatTrak i nie jest przedmiotem Specjalnym, wykonywane jest dodatkowe losowanie: rng < 0,10 daje wariant StatTrak. Prawdopodobieństwo wynosi 10% i jest niezależne od rzadkości.",
      ],
    },
    {
      title: "5. Wycena",
      paragraphs: [
        "Cena referencyjna to cena bazowa × mnożnik stanu zużycia (FN 1,8; MW 1,25; FT 1,0; WW 0,85; BS 0,7) × mnożnik StatTrak (2,2 lub 1,0), zaokrąglona do dwóch miejsc po przecinku. Ceny bazowe są przykładowe i zapisane w data/cases.json.",
      ],
    },
    {
      title: "6. Kontrakty Trade Up",
      paragraphs: [
        "Kontrakt wymaga 10 przedmiotów tej samej rzadkości (bez poziomu Specjalnego). Wynik jest losowany z puli wszystkich przedmiotów następnego poziomu ze wszystkich skrzynek. Float i stan zużycia są losowane tak samo jak przy otwieraniu skrzynki, a wynik nigdy nie jest StatTrak.",
      ],
    },
    {
      title: "7. Generator liczb losowych",
      paragraphs: [
        "W przeglądarce liczby pochodzą z Web Crypto API (crypto.getRandomValues) — kryptograficznego generatora dostępnego w każdej współczesnej przeglądarce. Nie używamy ziarna, przewidywalnych sekwencji ani modyfikatorów zależnych od historii. W środowiskach bez Web Crypto (np. testy jednostkowe) używany jest Math.random, a testy mogą wstrzyknąć własny generator.",
      ],
    },
    {
      title: "8. Czego symulator nie robi",
      paragraphs: [
        "Nie przyjmuje płatności, nie wypłaca przedmiotów ani środków, nie łączy się z kontem Steam i nie korzysta z zewnętrznego API cen. Wyniki symulacji nie przekładają się na rzeczywiste otwieranie skrzynek w grze.",
      ],
    },
  ],
  en: [
    {
      title: "1. Rolling rarity",
      paragraphs: [
        "Every opening starts with a rarity roll. rollRarity() takes a number in [0, 1) from crypto.getRandomValues, multiplies it by 100 and checks cumulative intervals: Mil-Spec 79.92%, Restricted 15.98%, Classified 3.20%, Covert 0.64%, Special 0.26%.",
        "The weights sum to exactly 100%. They are fixed and defined in one place in the code (lib/draw.ts).",
      ],
    },
    {
      title: "2. Picking the item",
      paragraphs: [
        "Once the rarity is known, a random item of that rarity is picked from the case. Every item within the same tier has the same probability. Each case holds 14 items: 5 Mil-Spec, 3 Restricted, 2 Classified, 2 Covert and 2 Special.",
      ],
    },
    {
      title: "3. Float and wear",
      paragraphs: [
        "Float is computed as minFloat + rng × (maxFloat − minFloat), where rng is the next number from the cryptographic generator. The value is rounded to 5 decimal places. Wear thresholds: FN < 0.07, MW < 0.15, FT < 0.38, WW < 0.45, BS ≤ 1.00.",
      ],
    },
    {
      title: "4. StatTrak",
      paragraphs: [
        "For items that can have a StatTrak variant and are not Special, one more roll is made: rng < 0.10 grants StatTrak. The probability is 10% and does not depend on rarity.",
      ],
    },
    {
      title: "5. Pricing",
      paragraphs: [
        "The reference price is the base price × wear multiplier (FN 1.8; MW 1.25; FT 1.0; WW 0.85; BS 0.7) × StatTrak multiplier (2.2 or 1.0), rounded to two decimals. Base prices are sample values stored in data/cases.json.",
      ],
    },
    {
      title: "6. Trade Up contracts",
      paragraphs: [
        "A contract requires 10 items of the same rarity (Special excluded). The outcome is drawn from the pool of all items of the next tier across every case. Float and wear are rolled exactly like in a case opening, and the outcome is never StatTrak.",
      ],
    },
    {
      title: "7. Random number generator",
      paragraphs: [
        "In the browser, numbers come from the Web Crypto API (crypto.getRandomValues), a cryptographically secure generator available in every modern browser. There is no seed, no predictable sequence and no history-dependent modifier. Environments without Web Crypto (e.g. unit tests) fall back to Math.random, and tests can inject their own generator.",
      ],
    },
    {
      title: "8. What the simulator does not do",
      paragraphs: [
        "It takes no payments, pays out no items or funds, does not connect to a Steam account and uses no external price API. Simulation results do not translate into opening real cases in the game.",
      ],
    },
  ],
};

export interface GlossaryTerm {
  term: string;
  def: string;
}

export const GLOSSARY: Record<Lang, GlossaryTerm[]> = {
  pl: [
    { term: "Skrzynka (case)", def: "Fikcyjny pojemnik z 14 przedmiotami. Otwarcie kosztuje wirtualną cenę i losuje jeden przedmiot." },
    { term: "Drop", def: "Przedmiot wylosowany w wyniku otwarcia skrzynki lub kontraktu Trade Up." },
    { term: "Rzadkość (rarity)", def: "Poziom przedmiotu: Mil-Spec, Ograniczony, Klasyfikowany, Utajniony lub Specjalny. Decyduje o szansie na drop." },
    { term: "Float", def: "Liczba od 0,00 do 1,00 opisująca zużycie skina. Im niższa, tym lepszy stan." },
    { term: "Wear", def: "Stan zużycia wyznaczony z floatu: Factory New, Minimal Wear, Field-Tested, Well-Worn, Battle-Scarred." },
    { term: "StatTrak™", def: "Wariant przedmiotu z licznikiem trafień. W symulatorze 10% szans dla przedmiotów innych niż Specjalne; mnożnik ceny ×2,2." },
    { term: "Przedmiot Specjalny", def: "Najrzadszy poziom (0,26%) oznaczony kolorem złotym. W symulatorze reprezentują go noże i rękawice." },
    { term: "Trade Up", def: "Kontrakt wymieniający 10 przedmiotów tej samej rzadkości na 1 przedmiot z następnego poziomu." },
    { term: "RNG", def: "Generator liczb losowych. W symulatorze jest to crypto.getRandomValues (Web Crypto)." },
    { term: "Wartość oczekiwana", def: "Średni wynik przy wielu powtórzeniach. Dla celu o szansie p wynosi 1/p otwarć." },
    { term: "Ekwipunek", def: "Lokalna lista przedmiotów zapisana w localStorage przeglądarki, bez konta i serwera." },
    { term: "Pity timer", def: "Mechanizm gwarantujący nagrodę po serii niepowodzeń. W caserek nie występuje." },
  ],
  en: [
    { term: "Case", def: "A fictional container with 14 items. Opening it costs a virtual price and rolls one item." },
    { term: "Drop", def: "An item obtained from opening a case or completing a Trade Up contract." },
    { term: "Rarity", def: "The item tier: Mil-Spec, Restricted, Classified, Covert or Special. It determines the drop chance." },
    { term: "Float", def: "A number from 0.00 to 1.00 describing skin wear. The lower, the better the condition." },
    { term: "Wear", def: "The wear bucket derived from float: Factory New, Minimal Wear, Field-Tested, Well-Worn, Battle-Scarred." },
    { term: "StatTrak™", def: "A variant with a kill counter. In the simulator a 10% chance for non-Special items; ×2.2 price multiplier." },
    { term: "Special item", def: "The rarest tier (0.26%) marked in gold. In the simulator it is represented by knives and gloves." },
    { term: "Trade Up", def: "A contract exchanging 10 items of the same rarity for 1 item of the next tier." },
    { term: "RNG", def: "Random number generator. The simulator uses crypto.getRandomValues (Web Crypto)." },
    { term: "Expected value", def: "The average result over many repetitions. For a target with chance p it equals 1/p openings." },
    { term: "Inventory", def: "A local list of items stored in browser localStorage, with no account and no server." },
    { term: "Pity timer", def: "A mechanism that guarantees a reward after a streak of misses. It does not exist in caserek." },
  ],
};

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  items: string[];
}

export const CHANGELOG: Record<Lang, ChangelogEntry[]> = {
  pl: [
    {
      version: "2.0.0",
      date: "2026-12-30",
      title: "Przebudowa wizualna, dostępność i narzędzia",
      items: [
        "Nowy system wizualny: czarne tło, powierzchnie i fioletowy akcent jako tokeny CSS; koniec z gradientowymi poświatami i glassmorphism.",
        "Strona główna renderowana po stronie serwera z listą skrzynek, jednym H1 i działająca bez JavaScriptu.",
        "Unikalne metadane dla każdej trasy, canonical, hreflang pl/en, obraz OG 1200×630, sitemap i robots dla casersim.eu.",
        "Nowa animacja rolki (requestAnimationFrame, długi ogon, precyzyjne lądowanie), przycisk pomijania, szybkie otwarcie i opcjonalny dźwięk.",
        "Kalkulator: stan początkowy bez wyniku, osobne pola wyboru, pasek postępu i podsumowanie symulacji 10 000 otwarć.",
        "Trade Up: 10 widocznych slotów, animacja FLIP, blokada przycisku z wyjaśnieniem, informacja o puli wyniku.",
        "Ranking z wyraźnym oznaczeniem danych demonstracyjnych, wierszem „Ty” i stanem pustym.",
        "Ekwipunek: wersjonowany schemat localStorage, migracja danych, reset z potwierdzeniem i toasty.",
        "Tabela szans z paskiem proporcjonalnym do szansy, wierszem sumy 100% i poprawnym zapisem StatTrak™ 10%.",
        "Dostępność: Skip link, focus-visible, pułapka fokusu w menu mobilnym, zamykanie Escape, 44 px cele dotyku, aria-current.",
        "Pełne wersje PL/EN treści stron informacyjnych, formatowanie liczb i walut przez Intl.NumberFormat, osobny przełącznik waluty i języka.",
        "Testy jednostkowe losowania, kalkulatora i kontraktów Trade Up oraz test e2e przepływu otwarcie → ekwipunek → Trade Up.",
      ],
    },
    {
      version: "1.1.0",
      date: "2026-04-10",
      title: "UI, języki i strony informacyjne",
      items: [
        "Poprawki responsywności na telefonach.",
        "Przełącznik języka polski/angielski.",
        "Sekcja FAQ oraz strony informacyjne: poradniki, aktualności, metodologia, słownik, regulamin i prywatność.",
      ],
    },
    {
      version: "1.0.0",
      date: "2026-04-01",
      title: "Start caserek",
      items: [
        "Uruchomienie symulatora skrzynek CS2 z ośmioma fikcyjnymi skrzynkami.",
        "Animacja otwierania, ekwipunek w localStorage, kalkulator, Trade Up i ranking.",
      ],
    },
  ],
  en: [
    {
      version: "2.0.0",
      date: "2026-12-30",
      title: "Visual rebuild, accessibility and tools",
      items: [
        "New design system: black background, surfaces and a violet accent as CSS tokens; no gradient glows or glassmorphism.",
        "Home page rendered on the server with the case list, a single H1 and full functionality without JavaScript content loss.",
        "Unique metadata per route, canonical URLs, pl/en hreflang, a 1200×630 OG image, sitemap and robots for casersim.eu.",
        "New roller animation (requestAnimationFrame, long tail, precise landing), skip button, fast mode and optional sound.",
        "Calculator: empty initial state, separate form controls, progress bar and a 10,000-opening simulation summary.",
        "Trade Up: 10 visible slots, FLIP animation, a disabled button with a reason and outcome pool info.",
        "Leaderboard with a clear demo data badge, a highlighted “You” row and an empty state.",
        "Inventory: versioned localStorage schema, legacy migration, reset with confirmation and toasts.",
        "Odds table with bars proportional to chance, a 100% total row and a correctly spaced StatTrak™ 10% label.",
        "Accessibility: skip link, focus-visible, mobile menu focus trap, Escape to close, 44 px touch targets, aria-current.",
        "Complete PL/EN content, Intl.NumberFormat for numbers and money, independent currency and language switches.",
        "Unit tests for rolling, calculator and Trade Up plus an e2e test of open → inventory → Trade Up.",
      ],
    },
    {
      version: "1.1.0",
      date: "2026-04-10",
      title: "UI, languages and info pages",
      items: [
        "Mobile responsiveness fixes.",
        "Polish/English language switch.",
        "FAQ section and informational pages: guides, news, methodology, glossary, terms and privacy.",
      ],
    },
    {
      version: "1.0.0",
      date: "2026-04-01",
      title: "caserek launch",
      items: [
        "Launch of the CS2 case simulator with eight fictional cases.",
        "Opening animation, localStorage inventory, calculator, Trade Up and leaderboard.",
      ],
    },
  ],
};

export const TERMS: Record<Lang, DocSection[]> = {
  pl: [
    { title: "1. Charakter usługi", paragraphs: ["caserek (casersim.eu) to darmowy symulator otwierania skrzynek Counter-Strike 2. Serwis ma charakter wyłącznie rozrywkowy i edukacyjny. Nie oferujemy prawdziwych skinów, przedmiotów, walut ani wypłat."] },
    { title: "2. Wirtualne przedmioty", paragraphs: ["Wszystkie przedmioty, ceny, saldo i statystyki są wirtualne i nie mają wartości pieniężnej. Nie można ich wymienić na prawdziwe przedmioty ani pieniądze."] },
    { title: "3. Brak powiązania z Valve", paragraphs: ["caserek nie jest powiązany, sponsorowany ani zatwierdzony przez Valve Corporation. Counter-Strike, CS2 i powiązane nazwy są własnością ich odpowiednich właścicieli."] },
    { title: "4. Brak płatności i hazardu", paragraphs: ["Serwis nie przyjmuje płatności i nie umożliwia gry na prawdziwe stawki. Symulator nie stanowi gry losowej w rozumieniu przepisów o grach hazardowych."] },
    { title: "5. Konto i dane", paragraphs: ["Ekwipunek, statystyki i ustawienia przechowujemy wyłącznie lokalnie w Twojej przeglądarce (localStorage). Nie ma konta ani logowania. Odpowiadasz za bezpieczeństwo swojego urządzenia i przeglądarki."] },
    { title: "6. Treści i skrzynki", paragraphs: ["Nazwy skrzynek (np. Neon Drift, Crimson Howl, Royal Guard) oraz ceny są fikcyjne i stworzone na potrzeby symulatora. Nie odpowiadają skrzynkom ani cenom rynkowym z Counter-Strike 2."] },
    { title: "7. Wiek", paragraphs: ["Serwis jest przeznaczony dla osób pełnoletnich (18+). Symulacja hazardu może być nieodpowiednia dla osób z problemem hazardowym."] },
    { title: "8. Zmiany", paragraphs: ["Zastrzegamy prawo do zmiany działania serwisu oraz regulaminu. Aktualna wersja jest zawsze dostępna na tej stronie."] },
  ],
  en: [
    { title: "1. Nature of the service", paragraphs: ["caserek (casersim.eu) is a free Counter-Strike 2 case opening simulator. The service is for entertainment and education only. We do not offer real skins, items, currencies or withdrawals."] },
    { title: "2. Virtual items", paragraphs: ["All items, prices, balances and statistics are virtual and carry no monetary value. They cannot be exchanged for real items or money."] },
    { title: "3. No affiliation with Valve", paragraphs: ["caserek is not affiliated with, sponsored or endorsed by Valve Corporation. Counter-Strike, CS2 and related names are trademarks of their respective owners."] },
    { title: "4. No payments or gambling", paragraphs: ["The service accepts no payments and does not allow playing for real stakes. The simulator is not a game of chance within the meaning of gambling regulations."] },
    { title: "5. Account and data", paragraphs: ["Your inventory, statistics and settings are stored only locally in your browser (localStorage). There is no account or sign-in. You are responsible for the security of your device and browser."] },
    { title: "6. Content and cases", paragraphs: ["Case names (e.g. Neon Drift, Crimson Howl, Royal Guard) and prices are fictional and created for the simulator. They do not correspond to Counter-Strike 2 cases or market prices."] },
    { title: "7. Age", paragraphs: ["The service is intended for adults (18+). A gambling simulation may be unsuitable for people with a gambling problem."] },
    { title: "8. Changes", paragraphs: ["We reserve the right to change the service and these terms. The current version is always available on this page."] },
  ],
};

export const PRIVACY: Record<Lang, DocSection[]> = {
  pl: [
    { title: "Jakie dane przechowujemy", paragraphs: ["caserek zapisuje w Twojej przeglądarce (localStorage) ekwipunek, statystyki otwarć, wybrany język, walutę oraz ustawienia dźwięku i szybkiego otwierania. Dane te nie są wysyłane na nasze serwery."] },
    { title: "Dane techniczne", paragraphs: ["Jak każda strona internetowa, serwer hostujący może przetwarzać podstawowe dane techniczne potrzebne do dostarczenia odpowiedzi (adres IP, nagłówki żądania, znacznik czasu). Nie łączymy ich z ekwipunkiem."] },
    { title: "Brak płatności i kont", paragraphs: ["Nie zbieramy danych płatniczych ani danych logowania, ponieważ serwis nie oferuje płatności ani kont."] },
    { title: "Pliki cookies i analityka", paragraphs: ["Nie używamy plików cookies reklamowych ani zewnętrznych narzędzi analitycznych. Ustawienia zapisujemy wyłącznie w localStorage, który nie jest wysyłany z każdym żądaniem."] },
    { title: "Twoja kontrola", paragraphs: ["Możesz w każdej chwili usunąć wszystkie dane przyciskiem „Resetuj ekwipunek” w zakładce Ekwipunek lub czyszcząc dane witryny w przeglądarce."] },
    { title: "Kontakt", paragraphs: ["W sprawach dotyczących prywatności napisz na adres kontakt@casersim.eu."] },
  ],
  en: [
    { title: "What data we store", paragraphs: ["caserek saves your inventory, opening statistics, chosen language, currency, sound and fast-opening settings in your browser (localStorage). This data is not sent to our servers."] },
    { title: "Technical data", paragraphs: ["Like any website, the hosting server may process basic technical data required to deliver a response (IP address, request headers, timestamp). We do not link it to your inventory."] },
    { title: "No payments or accounts", paragraphs: ["We collect no payment or login data, because the service offers no payments and no accounts."] },
    { title: "Cookies and analytics", paragraphs: ["We use no advertising cookies and no third-party analytics. Settings are stored only in localStorage, which is not sent with every request."] },
    { title: "Your control", paragraphs: ["You can delete all data at any time with the “Reset inventory” button in the Inventory tab or by clearing site data in your browser."] },
    { title: "Contact", paragraphs: ["For privacy questions, write to kontakt@casersim.eu."] },
  ],
};

export const CONTACT_EMAIL = "kontakt@casersim.eu";

export const CONTACT: Record<
  Lang,
  {
    intro: string;
    topics: { title: string; body: string }[];
    note: string;
  }
> = {
  pl: {
    intro:
      "Masz pytanie o działanie symulatora, znalazłeś błąd albo chcesz zaproponować zmianę? Napisz wiadomość e-mail. Nie prowadzimy czatu ani serwera Discord — cały kontakt odbywa się przez pocztę.",
    topics: [
      { title: "Błędy i problemy techniczne", body: "Dołącz nazwę przeglądarki, adres podstrony i krótki opis kroków, które prowadzą do problemu. Jeśli to możliwe, dopisz wynik, jakiego się spodziewałeś." },
      { title: "Sugestie i poprawki treści", body: "Opisz, czego brakuje lub co jest niejasne. Chętnie przyjmujemy uwagi do opisów szans, kalkulatora i stron informacyjnych." },
      { title: "Prywatność i dane", body: "Pytania o dane zapisane w localStorage i ich usuwanie kieruj na ten sam adres. Nie potrzebujemy Twoich danych osobowych, aby odpowiedzieć." },
    ],
    note: "Nie obsługujemy wypłat, wymiany ani sprzedaży prawdziwych przedmiotów — caserek jest symulatorem. Odpowiadamy zwykle w ciągu kilku dni roboczych.",
  },
  en: {
    intro:
      "Have a question about how the simulator works, found a bug or want to suggest a change? Send an email. We do not run a chat or a Discord server — all contact happens by email.",
    topics: [
      { title: "Bugs and technical issues", body: "Include your browser name, the page address and a short description of the steps that lead to the problem. If possible, add the result you expected." },
      { title: "Suggestions and content fixes", body: "Describe what is missing or unclear. We welcome feedback on the odds descriptions, the calculator and the informational pages." },
      { title: "Privacy and data", body: "Questions about data stored in localStorage and how to remove it go to the same address. We do not need any personal data to reply." },
    ],
    note: "We do not handle withdrawals, trades or sales of real items — caserek is a simulator. We usually reply within a few business days.",
  },
};

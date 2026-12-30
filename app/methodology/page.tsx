export default function MethodologyPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-4xl">
        <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">Metodologia / Methodology</h1>
        <div className="panel p-6 sm:p-8 text-gray-300 leading-relaxed space-y-4">
          <p><strong className="text-white">Losowanie rzadkości.</strong> Każde otwarcie losuje rzadkość według stałych wag: Mil-Spec 79,92%, Restricted 15,98%, Classified 3,20%, Covert 0,64%, Specjalny (złoty) 0,26%.</p>
          <p><strong className="text-white">Wybór przedmiotu.</strong> Po wylosowaniu rzadkości wybieramy losowo jeden przedmiot z tej rzadkości w danej skrzynce.</p>
          <p><strong className="text-white">StatTrak™.</strong> Dla przedmiotów innych niż złote istnieje 10% szansa na wariant StatTrak™. Przedmioty złote w tym symulatorze nie otrzymują StatTrak.</p>
          <p><strong className="text-white">Float i wear.</strong> Float jest losowany w zakresie [minFloat, maxFloat] przedmiotu. Na jego podstawie wyznaczamy stan zużycia: FN (0.00–0.07), MW (0.07–0.15), FT (0.15–0.38), WW (0.38–0.45), BS (0.45–1.00).</p>
          <p><strong className="text-white">Ceny.</strong> Ceny są przykładowymi wartościami referencyjnymi zapisanymi w pliku JSON. Mnożnik zależy od stanu zużycia i StatTrak. W produkcji można podpiąć zewnętrzne API cen (aktualizacja raz dziennie).</p>
          <p><strong className="text-white">Uczciwość.</strong> Symulator nie używa „pity timerów” ani ukrytych modyfikatorów. Każde otwarcie jest niezależne.</p>
        </div>
      </div>
    </div>
  );
}

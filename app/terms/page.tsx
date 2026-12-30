export default function TermsPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-4xl">
        <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">Regulamin / Terms</h1>
        <div className="panel p-6 sm:p-8 text-gray-300 leading-relaxed space-y-4">
          <p><strong className="text-white">1. Charakter usługi.</strong> caserek to darmowy symulator otwierania skrzynek CS2. Serwis ma charakter wyłącznie rozrywkowy. Nie oferujemy prawdziwych skinów, przedmiotów, walut ani wypłat.</p>
          <p><strong className="text-white">2. Wirtualne przedmioty.</strong> Wszystkie przedmioty, ceny, saldo i statystyki w serwisie są wirtualne i nie mają wartości pieniężnej. Nie można ich wymienić na prawdziwe przedmioty ani pieniądze.</p>
          <p><strong className="text-white">3. Brak powiązania z Valve.</strong> caserek nie jest powiązany, sponsorowany ani zatwierdzony przez Valve Corporation. Counter-Strike, CS2 i powiązane nazwy są własnością ich odpowiednich właścicieli.</p>
          <p><strong className="text-white">4. Brak płatności.</strong> Serwis nie przyjmuje płatności i nie umożliwia hazardu. Symulator nie stanowi gry losowej o prawdziwe stawki.</p>
          <p><strong className="text-white">5. Konto i dane.</strong> Ekwipunek może być przechowywany lokalnie w przeglądarce (localStorage). Użytkownik odpowiada za bezpieczeństwo swojego urządzenia.</p>
          <p><strong className="text-white">6. Zmiany.</strong> Zastrzegamy prawo do zmian w serwisie i regulaminie.</p>
          <p className="text-sm text-gray-500 pt-2">Ostatnia aktualizacja: 2026.</p>
        </div>
      </div>
    </div>
  );
}

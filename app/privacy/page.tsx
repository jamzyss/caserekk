export default function PrivacyPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-4xl">
        <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">Polityka prywatności / Privacy Policy</h1>
        <div className="panel p-6 sm:p-8 text-gray-300 leading-relaxed space-y-4">
          <p><strong className="text-white">Jakie dane przechowujemy.</strong> caserek przechowuje dane ekwipunku i ustawień (język, tryb wyświetlania) lokalnie w Twojej przeglądarce za pomocą localStorage. Dane te nie są wysyłane na nasze serwery w podstawowej wersji serwisu.</p>
          <p><strong className="text-white">Brak płatności.</strong> Nie zbieramy danych płatniczych, ponieważ serwis nie oferuje płatności.</p>
          <p><strong className="text-white">Pliki cookies / analityka.</strong> W podstawowej wersji możemy używać wyłącznie technicznych mechanizmów niezbędnych do działania strony. W przypadku dodania analityki lub logowania polityka zostanie zaktualizowana.</p>
          <p><strong className="text-white">Kontakt.</strong> W sprawach prywatności skontaktuj się z nami przez stronę Kontakt.</p>
          <p className="text-sm text-gray-500 pt-2">Ostatnia aktualizacja: 2026.</p>
        </div>
      </div>
    </div>
  );
}

export default function ChangelogPage() {
  const entries = [
    { date: "2026-04-01", title: "Start caserek", items: ["Uruchomienie symulatora skrzynek CS2.", "Dodano 8 skrzynek, animację otwierania i ekwipunek localStorage.", "Dodano kalkulator, trade up i ranking."] },
    { date: "2026-04-10", title: "Ulepszenia UI", items: ["Poprawiono responsywność na mobile.", "Dodano tryb języka PL/EN.", "Dodano sekcję FAQ i strony informacyjne."] },
  ];
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-4xl">
        <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">Changelog</h1>
        <div className="space-y-4">
          {entries.map((e) => (
            <div key={e.date} className="panel p-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs text-accent font-mono bg-accent/10 px-2 py-1 rounded">{e.date}</span>
                <h2 className="text-lg font-semibold text-white">{e.title}</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                {e.items.map((it) => <li key={it}>{it}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

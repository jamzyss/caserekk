export default function NewsPage() {
  const news = [
    { date: "2026-04-10", title: "Nowa skrzynka: Royal Guard", body: "Dodaliśmy Royal Guard Case z nowym zestawem wirtualnych skinów. Sprawdź ją na stronie głównej." },
    { date: "2026-04-05", title: "Aktualizacja cen referencyjnych", body: "Odświeżyliśmy przykładowe ceny rynkowe w pliku danych. Pamiętaj: to tylko symulator." },
    { date: "2026-04-01", title: "Premiera caserek", body: "Ruszył caserek — darmowy symulator otwierania skrzynek CS2. Miłego otwierania!" },
  ];
  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-8">Aktualności / News</h1>
      <div className="space-y-4 max-w-4xl">
        {news.map((n) => (
          <article key={n.title} className="panel p-6">
            <div className="text-xs text-gray-500 mb-2">{n.date}</div>
            <h2 className="text-xl font-semibold text-white mb-2">{n.title}</h2>
            <p className="text-gray-400 leading-relaxed">{n.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

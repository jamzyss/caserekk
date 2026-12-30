export default function GuidesPage() {
  const guides = [
    { title: "Jak działają szanse w skrzynkach CS2?", desc: "Wyjaśniamy rzadkości, procenty i czym różni się symulator od prawdziwej gry." },
    { title: "Co to jest float i wear?", desc: "Poznaj stany zużycia: Factory New, Minimal Wear, Field-Tested, Well-Worn, Battle-Scarred." },
    { title: "Czym jest StatTrak™?", desc: "W symulatorze 10% przedmiotów (poza złotymi) może wypaść w wersji StatTrak." },
    { title: "Jak działa Trade Up Contract?", desc: "Wymień 10 przedmiotów tej samej rzadkości na 1 przedmiot wyższej rzadkości." },
  ];
  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-8">Poradniki / Guides</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {guides.map((g) => (
          <article key={g.title} className="panel p-6 panel-hover">
            <div className="text-xs text-accent font-semibold mb-2">GUIDE</div>
            <h2 className="text-xl font-semibold text-white mb-2">{g.title}</h2>
            <p className="text-gray-400 text-sm leading-relaxed">{g.desc}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

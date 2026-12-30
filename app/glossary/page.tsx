export default function GlossaryPage() {
  const terms = [
    ["Case / Skrzynka", "Wirtualna skrzynka zawierająca losowy przedmiot kosmetyczny."],
    ["Drop", "Wylosowany przedmiot ze skrzynki."],
    ["Float", "Liczba określająca stopień zużycia skina (0.00–1.00)."],
    ["Wear", "Kategoria zużycia: FN, MW, FT, WW, BS."],
    ["StatTrak™", "Wariant przedmiotu z licznikiem (w symulatorze: 10% szans)."],
    ["Rarity / Rzadkość", "Poziom rzadkości: Mil-Spec, Restricted, Classified, Covert, Special/Gold."],
    ["Trade Up", "Kontrakt wymiany 10 przedmiotów tej samej rzadkości na 1 wyższej."],
    ["RNG", "Generator liczb losowych używany do losowania wyniku."],
  ];
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-4xl">
        <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-8">Słownik / Glossary</h1>
        <div className="panel divide-y divide-white/5">
          {terms.map(([k, v]) => (
            <div key={k} className="p-5 sm:p-6 grid sm:grid-cols-3 gap-2">
              <div className="font-semibold text-white">{k}</div>
              <div className="sm:col-span-2 text-gray-300">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

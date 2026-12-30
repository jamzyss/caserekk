export default function ContactPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">Kontakt / Contact</h1>
        <div className="panel p-6 sm:p-8 text-gray-300 leading-relaxed space-y-4">
          <p>Masz pytanie, sugestię lub chcesz zgłosić błąd? Napisz do nas.</p>
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="text-sm text-gray-400">E-mail</div>
            <div className="text-white font-medium">contact@caserek.app</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="text-sm text-gray-400">Discord</div>
            <div className="text-white font-medium">discord.gg/caserek (przykładowy link)</div>
          </div>
          <p className="text-sm text-gray-500">Pamiętaj: caserek to symulator. Nie obsługujemy wypłat prawdziwych przedmiotów.</p>
        </div>
      </div>
    </div>
  );
}

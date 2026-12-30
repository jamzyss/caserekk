import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <div className="text-6xl font-extrabold text-accent mb-4">404</div>
      <h1 className="text-2xl font-bold text-white mb-3">Nie znaleziono strony</h1>
      <p className="text-gray-400 mb-6">Ta strona nie istnieje lub została przeniesiona.</p>
      <Link href="/" className="btn-primary">Wróć na stronę główną</Link>
    </div>
  );
}

import Link from "next/link";
import type { CaseDef } from "@/lib/types";
import { formatMoney } from "@/lib/format";

export function CaseCard({ c, label }: { c: CaseDef; label?: string }) {
  return (
    <Link
      href={`/case/${c.slug}`}
      className="group panel panel-hover relative flex flex-col items-center p-4 sm:p-5 overflow-hidden"
    >
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition" />
      {label && (
        <span className="absolute left-3 top-3 z-10 rounded-md bg-accent/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
          {label}
        </span>
      )}
      <div className="relative h-36 sm:h-44 w-full flex items-center justify-center">
        <img
          src={c.image}
          alt={c.name}
          className="max-h-full w-auto object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.6)] transition duration-300 group-hover:scale-105 group-hover:-translate-y-1"
          loading="lazy"
        />
      </div>
      <div className="mt-3 text-center w-full">
        <h3 className="font-semibold text-white text-sm sm:text-base leading-tight line-clamp-2 min-h-[2.5rem] flex items-center justify-center">
          {c.name}
        </h3>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#0a1022] border border-white/5 px-3 py-1.5">
          <span className="text-xs text-gray-400">Key</span>
          <span className="text-sm font-bold text-green-400">{formatMoney(c.price)}</span>
        </div>
      </div>
    </Link>
  );
}

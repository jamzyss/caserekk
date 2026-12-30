export function Logo({ className = "h-9 w-auto" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg width="38" height="38" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
        <defs>
          <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7cc4ff" />
            <stop offset="100%" stopColor="#4ea1ff" />
          </linearGradient>
          <linearGradient id="lg2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#163a8a" />
            <stop offset="100%" stopColor="#092067" />
          </linearGradient>
        </defs>
        <rect x="6" y="18" width="52" height="36" rx="8" fill="url(#lg2)" stroke="url(#lg1)" strokeWidth="2" />
        <path d="M6 30h52" stroke="#7cc4ff" strokeWidth="2" strokeOpacity="0.7" />
        <path d="M32 18v36" stroke="#7cc4ff" strokeWidth="2" strokeOpacity="0.35" />
        <rect x="26" y="26" width="12" height="10" rx="3" fill="#0a0f1e" stroke="#7cc4ff" strokeWidth="1.5" />
        <circle cx="32" cy="31" r="1.8" fill="#7cc4ff" />
        <path d="M32 6l3 7 7 1-5.5 5 1.5 7L32 22l-6 4 1.5-7L22 14l7-1 3-7z" fill="url(#lg1)" />
      </svg>
      <span className="text-2xl font-extrabold tracking-tight text-white">
        case<span className="text-accent">rek</span>
      </span>
    </div>
  );
}

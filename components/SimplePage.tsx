export function SimplePage({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-4xl">
        {eyebrow && <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">{eyebrow}</p>}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">{title}</h1>
        <div className="panel p-6 sm:p-8 text-gray-300 leading-relaxed space-y-4">{children}</div>
      </div>
    </div>
  );
}

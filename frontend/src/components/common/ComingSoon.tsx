interface ComingSoonProps {
  title: string;
  description: string;
  icon?: string;
  badge?: string;
}

export function ComingSoon({
  title,
  description,
  icon = 'construction',
  badge = 'Coming Soon',
}: ComingSoonProps) {
  return (
    <section className="max-w-2xl mx-auto my-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 flex flex-col items-center text-center gap-4">
      <div className="w-14 h-14 rounded-xl bg-light-surface-variant text-light-primary flex items-center justify-center">
        <span
          className="material-symbols-outlined text-[30px]"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>

      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-body text-[12px] font-semibold">
        <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
        {badge}
      </span>

      <div className="flex flex-col gap-1.5">
        <h2 className="font-headline font-bold text-[22px] leading-tight text-light-on-surface">
          {title}
        </h2>
        <p className="font-body text-[14px] leading-relaxed text-light-on-surface-variant max-w-md">
          {description}
        </p>
      </div>
    </section>
  );
}

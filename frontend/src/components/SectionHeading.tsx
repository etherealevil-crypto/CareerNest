type Props = {
  eyebrow: string;
  title: string;
  description: string;
};

export const SectionHeading = ({ eyebrow, title, description }: Props) => (
  <div className="max-w-2xl">
    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
    <h2 className="font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">{title}</h2>
    <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{description}</p>
  </div>
);

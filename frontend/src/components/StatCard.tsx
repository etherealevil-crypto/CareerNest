type Props = {
  label: string;
  value: string | number;
  hint: string;
};

export const StatCard = ({ label, value, hint }: Props) => (
  <div className="panel p-5">
    <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
    <div className="mt-3 text-3xl font-extrabold">{value}</div>
    <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">{hint}</div>
  </div>
);

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const chartData = [
  { month: "Янв", value: 30 },
  { month: "Фев", value: 42 },
  { month: "Мар", value: 50 },
  { month: "Апр", value: 61 },
  { month: "Май", value: 74 },
  { month: "Июн", value: 86 }
];

export const DashboardChart = () => (
  <div className="panel p-5">
    <div className="mb-5">
      <h3 className="text-lg font-bold">Динамика откликов</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Аналитика активности кандидатов и откликов по вакансиям.
      </p>
    </div>
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#d97757" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
);

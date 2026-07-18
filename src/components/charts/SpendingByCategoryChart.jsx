import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "./ChartCard";

function SpendingByCategoryChart({ data }) {
  return (
    <ChartCard
      description="Shows expense totals grouped by category."
      title="Spending by category"
    >
      {data.length > 0 ? (
        <div className="h-72">
          <ResponsiveContainer height="100%" width="100%">
            <BarChart data={data}>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="category" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "16px",
                  color: "#e2e8f0",
                }}
              />
              <Bar dataKey="amount" fill="#34d399" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="rounded-2xl bg-slate-900/70 p-6 text-center text-slate-400">
          Add expense transactions to see category spending.
        </p>
      )}
    </ChartCard>
  );
}

export default SpendingByCategoryChart;

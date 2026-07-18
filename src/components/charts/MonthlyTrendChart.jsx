import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "./ChartCard";

function MonthlyTrendChart({ data }) {
  return (
    <ChartCard
      description="Shows net daily balance changes from transactions."
      title="Monthly spending trend"
    >
      {data.length > 0 ? (
        <div className="h-72">
          <ResponsiveContainer height="100%" width="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "16px",
                  color: "#e2e8f0",
                }}
                cursor={{ stroke: "rgba(167, 139, 250, 0.45)", strokeWidth: 2 }}
                itemStyle={{ color: "#a78bfa" }}
                labelStyle={{ color: "#f8fafc" }}
              />
              <Line
                dataKey="balanceChange"
                dot={{ fill: "#a78bfa" }}
                stroke="#a78bfa"
                strokeWidth={3}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="rounded-2xl bg-slate-900/70 p-6 text-center text-slate-400">
          Add transactions to see a trend.
        </p>
      )}
    </ChartCard>
  );
}

export default MonthlyTrendChart;

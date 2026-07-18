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
              <defs>
                <filter
                  height="180%"
                  id="spending-category-glow"
                  width="180%"
                  x="-40%"
                  y="-40%"
                >
                  <feDropShadow
                    dx="0"
                    dy="0"
                    floodColor="#34d399"
                    floodOpacity="0.85"
                    stdDeviation="5"
                  />
                </filter>
              </defs>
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
                cursor={false}
                itemStyle={{ color: "#34d399" }}
                labelStyle={{ color: "#f8fafc" }}
              />
              <Bar
                activeBar={{
                  filter: "url(#spending-category-glow)",
                  fill: "#34d399",
                  stroke: "#bbf7d0",
                  strokeWidth: 2,
                }}
                dataKey="amount"
                fill="#34d399"
                radius={[10, 10, 0, 0]}
              />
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

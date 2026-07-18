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

function IncomeExpenseChart({ data }) {
  return (
    <ChartCard
      description="Compares total income against total expenses."
      title="Income vs expenses"
    >
      <div className="h-72">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data}>
            <defs>
              <filter
                height="180%"
                id="income-expense-glow"
                width="180%"
                x="-40%"
                y="-40%"
              >
                <feDropShadow
                  dx="0"
                  dy="0"
                  floodColor="#38bdf8"
                  floodOpacity="0.85"
                  stdDeviation="5"
                />
              </filter>
            </defs>
            <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "16px",
                color: "#e2e8f0",
              }}
              cursor={false}
              itemStyle={{ color: "#38bdf8" }}
              labelStyle={{ color: "#f8fafc" }}
            />
            <Bar
              activeBar={{
                filter: "url(#income-expense-glow)",
                fill: "#38bdf8",
                stroke: "#bae6fd",
                strokeWidth: 2,
              }}
              dataKey="amount"
              fill="#38bdf8"
              radius={[10, 10, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default IncomeExpenseChart;

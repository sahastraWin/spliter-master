"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="figure font-display text-2xl font-bold">
        {formatMoney(value)}
      </p>
    </div>
  );
}

export function ExpenseSummary({ monthlySpending, totalSpent }) {
  const chartData =
    monthlySpending?.map((item) => ({
      name: MONTHS[new Date(item.month).getUTCMonth()],
      amount: item.total,
    })) ?? [];

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const axis = { fill: "var(--muted-foreground)", fontSize: 12 };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Your share of spending</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <div className="flex gap-10">
          <Stat
            label="This month"
            value={monthlySpending?.[currentMonth]?.total ?? 0}
          />
          <Stat label={`In ${currentYear}`} value={totalSpent ?? 0} />
        </div>

        <div className="mt-6 min-h-64 flex-1">
          <ResponsiveContainer width="100%" height="100%" minHeight={256}>
            <BarChart data={chartData} margin={{ left: -12, right: 4 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="name"
                tick={axis}
                tickLine={false}
                axisLine={false}
              />
              <YAxis tick={axis} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: "var(--accent)" }}
                formatter={(value) => [formatMoney(value), "Your share"]}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--popover-foreground)",
                }}
                itemStyle={{ color: "var(--popover-foreground)" }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={36}>
                {chartData.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill="var(--primary)"
                    fillOpacity={index === currentMonth ? 1 : 0.45}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

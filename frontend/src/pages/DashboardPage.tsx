import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { getExpenses } from "../api/client";
import { CategoryChart } from "../components/CategoryChart";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function DashboardPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["expenses", year, month],
    queryFn: () => getExpenses(year, month),
  });

  const categorySummary = useMemo(() => {
    const summary: Record<string, Array<{ category: string; amount: number; count: number }>> = {};

    for (const expense of data?.expenses ?? []) {
      summary[expense.currency] ??= [];
      const existing = summary[expense.currency].find((item) => item.category === expense.category);
      if (existing) {
        existing.amount += Number(expense.amount);
        existing.count += 1;
      } else {
        summary[expense.currency].push({
          category: expense.category,
          amount: Number(expense.amount),
          count: 1,
        });
      }
    }

    for (const currency of Object.keys(summary)) {
      summary[currency].sort((a, b) => b.amount - a.amount);
    }

    return summary;
  }, [data?.expenses]);

  const currencies = Object.keys(data?.summary ?? {});

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">Monthly dashboard</h2>
          <p className="mt-2 text-slate-400">Category-wise spending split for the selected month.</p>
        </div>
        <div className="flex gap-3">
          <label className="space-y-2">
            <span className="block text-xs uppercase tracking-wide text-slate-400">Month</span>
            <select
              value={month}
              onChange={(event) => setMonth(Number(event.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-white"
            >
              {MONTHS.map((label, index) => (
                <option key={label} value={index + 1}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="block text-xs uppercase tracking-wide text-slate-400">Year</span>
            <input
              type="number"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              className="w-28 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-white"
            />
          </label>
        </div>
      </section>

      {isLoading && <p className="text-slate-400">Loading expenses...</p>}
      {error instanceof Error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error.message}
        </div>
      )}

      {!isLoading && !error && currencies.length === 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-slate-400">
          No expenses found for {MONTHS[month - 1]} {year}.
        </div>
      )}

      {currencies.map((currency) => (
        <div key={currency} className="space-y-4">
          <CategoryChart currency={currency} summary={data!.summary[currency]} />
          <section className="overflow-hidden rounded-2xl border border-slate-800">
            <div className="border-b border-slate-800 bg-slate-900/80 px-6 py-4">
              <h3 className="text-lg font-medium text-white">{currency} summary</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-900/60 text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Amount</th>
                    <th className="px-6 py-3 font-medium">Expenses</th>
                  </tr>
                </thead>
                <tbody>
                  {(categorySummary[currency] ?? []).map((row) => (
                    <tr key={row.category} className="border-t border-slate-800">
                      <td className="px-6 py-3 text-slate-300">{row.category}</td>
                      <td className="px-6 py-3 text-white">
                        {row.amount.toFixed(2)} {currency}
                      </td>
                      <td className="px-6 py-3 text-slate-400">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ))}

      {!!data?.expenses.length && (
        <section className="overflow-hidden rounded-2xl border border-slate-800">
          <div className="border-b border-slate-800 bg-slate-900/80 px-6 py-4">
            <h3 className="text-lg font-medium text-white">All expenses</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-900/60 text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Merchant</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.expenses.map((expense) => (
                  <tr key={expense.id} className="border-t border-slate-800">
                    <td className="px-6 py-3 text-slate-300">{expense.expense_date}</td>
                    <td className="px-6 py-3 text-slate-300">{expense.merchant ?? "—"}</td>
                    <td className="px-6 py-3 text-slate-300">{expense.category}</td>
                    <td className="px-6 py-3 text-white">
                      {Number(expense.amount).toFixed(2)} {expense.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

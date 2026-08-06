import { FormEvent, useState } from "react";
import { CATEGORIES } from "../config/categories";
import type { ReceiptScanResponse } from "../types";

interface ReceiptReviewFormProps {
  draft: ReceiptScanResponse;
  onSubmit: (payload: {
    amount: number;
    currency: string;
    category: string;
    merchant: string | null;
    expense_date: string;
    notes: string | null;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export function ReceiptReviewForm({ draft, onSubmit, isSubmitting }: ReceiptReviewFormProps) {
  const [amount, setAmount] = useState(draft.amount ?? "");
  const [currency, setCurrency] = useState(draft.currency ?? "USD");
  const [category, setCategory] = useState(
    CATEGORIES.includes(draft.suggested_category) ? draft.suggested_category : "Misc",
  );
  const [merchant, setMerchant] = useState(draft.merchant ?? "");
  const [expenseDate, setExpenseDate] = useState(
    draft.expense_date ?? new Date().toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    if (!currency.trim()) {
      setError("Currency is required.");
      return;
    }

    try {
      await onSubmit({
        amount: parsedAmount,
        currency: currency.trim().toUpperCase(),
        category,
        merchant: merchant.trim() || null,
        expense_date: expenseDate,
        notes: notes.trim() || null,
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to save expense.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!draft.total_found && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Could not confidently detect the total. Please review and enter the amount manually.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Amount</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-emerald-400 focus:ring-2"
            required
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Currency</span>
          <input
            type="text"
            maxLength={3}
            value={currency}
            onChange={(event) => setCurrency(event.target.value.toUpperCase())}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 uppercase text-white outline-none ring-emerald-400 focus:ring-2"
            required
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-emerald-400 focus:ring-2"
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-2">
          <span className="text-sm text-slate-300">Date</span>
          <input
            type="date"
            value={expenseDate}
            onChange={(event) => setExpenseDate(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-emerald-400 focus:ring-2"
            required
          />
        </label>

        <label className="block space-y-2 md:col-span-2">
          <span className="text-sm text-slate-300">Merchant</span>
          <input
            type="text"
            value={merchant}
            onChange={(event) => setMerchant(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-emerald-400 focus:ring-2"
            placeholder="Store or vendor name"
          />
        </label>

        <label className="block space-y-2 md:col-span-2">
          <span className="text-sm text-slate-300">Notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="min-h-24 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none ring-emerald-400 focus:ring-2"
            placeholder="Optional notes"
          />
        </label>
      </div>

      <details className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
        <summary className="cursor-pointer text-sm text-slate-300">View extracted OCR text</summary>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs text-slate-400">
          {draft.raw_text || "No text extracted."}
        </pre>
      </details>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : "Save Expense"}
      </button>
    </form>
  );
}

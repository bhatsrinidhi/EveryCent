import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { createExpense, scanReceipt } from "../api/client";
import { ReceiptReviewForm } from "../components/ReceiptReviewForm";
import type { ReceiptScanResponse } from "../types";

export function UploadPage() {
  const [draft, setDraft] = useState<ReceiptScanResponse | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const scanMutation = useMutation({
    mutationFn: scanReceipt,
    onSuccess: (result) => {
      setDraft(result);
      setScanError(null);
      setSuccessMessage(null);
    },
    onError: (error: Error) => {
      setScanError(error.message);
    },
  });

  const saveMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: () => {
      setDraft(null);
      setSuccessMessage("Expense saved successfully.");
    },
  });

  async function handleFile(file: File | null) {
    if (!file) {
      return;
    }
    setScanError(null);
    setSuccessMessage(null);
    await scanMutation.mutateAsync(file);
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-white">Upload a receipt</h2>
        <p className="max-w-2xl text-slate-400">
          Everycent reads your receipt, suggests a category, and lets you review everything before
          saving.
        </p>
      </section>

      <section
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void handleFile(event.dataTransfer.files?.[0] ?? null);
        }}
        className={`rounded-3xl border border-dashed p-10 text-center transition ${
          isDragging
            ? "border-emerald-400 bg-emerald-500/10"
            : "border-slate-700 bg-slate-900/40 hover:border-slate-500"
        }`}
      >
        <p className="text-lg font-medium text-white">Drop a receipt image here</p>
        <p className="mt-2 text-sm text-slate-400">JPEG or PNG. The image is discarded after scanning.</p>
        <label className="mt-6 inline-block cursor-pointer rounded-full bg-slate-800 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700">
          Choose file
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => void handleFile(event.target.files?.[0] ?? null)}
          />
        </label>
        {scanMutation.isPending && <p className="mt-4 text-sm text-emerald-300">Scanning receipt...</p>}
      </section>

      {scanError && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {scanError}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {successMessage}
        </div>
      )}

      {draft && (
        <section className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6">
          <h3 className="mb-6 text-xl font-semibold text-white">Review expense</h3>
          <ReceiptReviewForm
            draft={draft}
            isSubmitting={saveMutation.isPending}
            onSubmit={async (payload) => {
              await saveMutation.mutateAsync(payload);
            }}
          />
        </section>
      )}
    </div>
  );
}

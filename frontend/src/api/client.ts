import type {
  Expense,
  ExpenseCreatePayload,
  ExpenseListResponse,
  ReceiptScanResponse,
} from "../types";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ detail: response.statusText }));
    const message =
      typeof errorBody.detail === "string"
        ? errorBody.detail
        : JSON.stringify(errorBody.detail ?? errorBody);
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function scanReceipt(file: File): Promise<ReceiptScanResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/api/receipts/scan`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<ReceiptScanResponse>(response);
}

export async function createExpense(payload: ExpenseCreatePayload): Promise<Expense> {
  const response = await fetch(`${API_BASE}/api/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return handleResponse<Expense>(response);
}

export async function getExpenses(year: number, month?: number): Promise<ExpenseListResponse> {
  const params = new URLSearchParams({ year: String(year) });
  if (month !== undefined) {
    params.set("month", String(month));
  }

  const response = await fetch(`${API_BASE}/api/expenses?${params.toString()}`);
  return handleResponse<ExpenseListResponse>(response);
}

export interface Expense {
  id: number;
  amount: string;
  currency: string;
  category: string;
  merchant: string | null;
  expense_date: string;
  notes: string | null;
}

export interface ExpenseListResponse {
  expenses: Expense[];
  summary: Record<string, Record<string, string>>;
}

export interface ReceiptScanResponse {
  amount: string | null;
  currency: string | null;
  merchant: string | null;
  expense_date: string | null;
  suggested_category: string;
  raw_text: string;
  total_found: boolean;
}

export interface ExpenseCreatePayload {
  amount: number;
  currency: string;
  category: string;
  merchant?: string | null;
  expense_date: string;
  notes?: string | null;
}

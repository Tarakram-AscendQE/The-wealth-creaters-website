export interface SavingPlan {
  /** Rupees saved at the start of each month. */
  readonly monthly: number;
  readonly years: number;
  /** Assumed yearly growth, in percent. */
  readonly rate: number;
}

export interface SavingResult {
  readonly total: number;
  readonly deposited: number;
  readonly growth: number;
}

/** A deposit at the start of each month, compounded monthly. */
export function projectSavings({ monthly, years, rate }: SavingPlan): SavingResult {
  const i = rate / 100 / 12;
  const months = years * 12;
  const total = monthly * (((1 + i) ** months - 1) / i) * (1 + i);
  const deposited = monthly * months;
  return { total, deposited, growth: total - deposited };
}

export interface RupeeAmount {
  readonly value: string;
  readonly unit: "lakh" | "crore" | null;
}

/** Splits an amount the way it is said in India: crore, lakh, or the full figure. */
export function inRupees(amount: number): RupeeAmount {
  if (amount >= 1e7) return { value: (amount / 1e7).toFixed(2), unit: "crore" };
  if (amount >= 1e5) return { value: (amount / 1e5).toFixed(2), unit: "lakh" };
  return { value: Math.round(amount).toLocaleString("en-IN"), unit: null };
}

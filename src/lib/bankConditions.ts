export interface BankCondition {
  bankName: string;
  interestRate: number;
  minMonthlyIncome: number;
  minAnnualTaxPaid: number;
}

export const PARTNER_BANKS = ["Equity Bank", "BPR", "Unguka MFI"] as const;

export const DEFAULT_BANK_CONDITIONS: BankCondition[] = [
  {
    bankName: "Equity Bank",
    interestRate: 15,
    minMonthlyIncome: 700_000,
    minAnnualTaxPaid: 250_000,
  },
  {
    bankName: "BPR",
    interestRate: 14.5,
    minMonthlyIncome: 500_000,
    minAnnualTaxPaid: 180_000,
  },
  {
    bankName: "Unguka MFI",
    interestRate: 17,
    minMonthlyIncome: 250_000,
    minAnnualTaxPaid: 75_000,
  },
];

const BANK_CONDITIONS_KEY = "reach_bank_conditions";

export function getBankConditions(): BankCondition[] {
  if (typeof window === "undefined") return DEFAULT_BANK_CONDITIONS;

  const raw = localStorage.getItem(BANK_CONDITIONS_KEY);
  if (!raw) return DEFAULT_BANK_CONDITIONS;

  const saved = JSON.parse(raw) as BankCondition[];
  return DEFAULT_BANK_CONDITIONS.map((defaultCondition) => {
    const override = saved.find((condition) => condition.bankName === defaultCondition.bankName);
    return override ? { ...defaultCondition, ...override } : defaultCondition;
  });
}

export function getBankCondition(bankName: string): BankCondition {
  return (
    getBankConditions().find((condition) => condition.bankName === bankName) ??
    DEFAULT_BANK_CONDITIONS[0]
  );
}

export function saveBankCondition(condition: BankCondition): void {
  if (typeof window === "undefined") return;

  const conditions = getBankConditions().map((existing) =>
    existing.bankName === condition.bankName ? condition : existing
  );
  localStorage.setItem(BANK_CONDITIONS_KEY, JSON.stringify(conditions));
}

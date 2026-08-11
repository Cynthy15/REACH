'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SettingsView } from '@/components/settings/SettingsView';
import { useTheme } from '@/hooks/useTheme';
import { getBankCondition, saveBankCondition, type BankCondition } from '@/lib/bankConditions';

export default function ApproverSettingsPage() {
  const router = useRouter();
  const { theme, setTheme, isLoaded } = useTheme();
  const [condition, setCondition] = useState<BankCondition | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Check authentication and access
    const authData = localStorage.getItem('loanApproverAuth');
    if (!authData) {
      router.push('/approver/login');
      return;
    }

    const accessRequests = JSON.parse(localStorage.getItem('accessRequests') || '[]');
    const userData = JSON.parse(authData);
    const userRequest = accessRequests.find((req: any) => req.email === userData.email);

    if (!userRequest || userRequest.status !== 'granted') {
      router.push('/approver/request-access');
      return;
    }

    const conditionForBank = getBankCondition(userRequest.businessName || userData.bankName || 'Equity Bank');
    setCondition(conditionForBank);

    localStorage.setItem('loanApproverAuth', JSON.stringify({
      ...userData,
      bankName: conditionForBank.bankName,
    }));
  }, [router]);

  if (!isLoaded) return null;

  const bgClass = theme === 'dark' ? 'bg-zinc-950' : theme === 'system' ? 'bg-gray-100' : 'bg-gray-50';

  return (
    <div className={`min-h-screen ${bgClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {condition && (
          <div className="mb-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600">Bank loan conditions</p>
              <h1 className="mt-2 text-2xl font-bold text-gray-900">{condition.bankName}</h1>
              <p className="mt-2 text-sm text-gray-600">
                These rules apply to every applicant who chooses {condition.bankName} before eligibility is calculated.
              </p>
            </div>

            <form
              className="grid gap-4 md:grid-cols-3"
              onSubmit={(event) => {
                event.preventDefault();
                saveBankCondition(condition);
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2000);
              }}
            >
              <label className="space-y-2">
                <span className="text-sm font-semibold text-gray-700">Interest rate (% per year)</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={condition.interestRate}
                  onChange={(event) => setCondition({ ...condition, interestRate: Number(event.target.value) })}
                  className="h-12 w-full rounded-xl border border-gray-200 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-semibold text-gray-700">Minimum monthly income (RWF)</span>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={condition.minMonthlyIncome}
                  onChange={(event) => setCondition({ ...condition, minMonthlyIncome: Number(event.target.value) })}
                  className="h-12 w-full rounded-xl border border-gray-200 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-semibold text-gray-700">Minimum annual tax paid (RWF)</span>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={condition.minAnnualTaxPaid}
                  onChange={(event) => setCondition({ ...condition, minAnnualTaxPaid: Number(event.target.value) })}
                  className="h-12 w-full rounded-xl border border-gray-200 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>

              <div className="md:col-span-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  Save Conditions
                </button>
                {saved && <span className="text-sm font-semibold text-emerald-600">Conditions saved for {condition.bankName}.</span>}
              </div>
            </form>
          </div>
        )}
        <SettingsView theme={theme} setTheme={setTheme} />
      </div>
    </div>
  );
}



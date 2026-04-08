"use client";

import { useEffect, useState } from "react";
import { PlusCircle, Wallet } from "lucide-react";

import { addFunds, getWalletDocument, getWalletTransactions } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { WalletDocument, WalletTransaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export function EmployerWalletClient() {
  const { firebaseUser } = useAuth();
  const [wallet, setWallet] = useState<WalletDocument | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [amount, setAmount] = useState("100");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!firebaseUser || !isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    void Promise.all([getWalletDocument(firebaseUser.uid), getWalletTransactions(firebaseUser.uid)])
      .then(([walletDocument, transactionItems]) => {
        setWallet(walletDocument);
        setTransactions(transactionItems);
      })
      .catch((nextError) => {
        setError(nextError instanceof Error ? nextError.message : "Unable to load wallet.");
      })
      .finally(() => setLoading(false));
  }, [firebaseUser]);

  async function handleAddFunds() {
    if (!firebaseUser) {
      return;
    }

    setSaving(true);
    setError("");
    setStatus("");

    try {
      await addFunds(firebaseUser.uid, Number(amount));
      const [walletDocument, transactionItems] = await Promise.all([
        getWalletDocument(firebaseUser.uid),
        getWalletTransactions(firebaseUser.uid)
      ]);
      setWallet(walletDocument);
      setTransactions(transactionItems);
      setStatus("Funds added successfully.");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to add funds.");
    } finally {
      setSaving(false);
    }
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 text-sm text-amber-700">
        Firebase must be configured before the employer wallet can be used.
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Employer Wallet</p>
          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Current balance</p>
              <h2 className="text-4xl font-semibold tracking-tight text-slate-950">
                {wallet ? formatCurrency(wallet.balance, wallet.currency) : "$0"}
              </h2>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Add funds</span>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                min="1"
                onChange={(event) => setAmount(event.target.value)}
                type="number"
                value={amount}
              />
            </label>

            <button
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
              disabled={saving || loading}
              onClick={() => void handleAddFunds()}
              type="button"
            >
              <PlusCircle className="h-4 w-4" />
              {saving ? "Adding funds..." : "Add funds"}
            </button>
          </div>

          {status ? (
            <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {status}
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
        </div>

        <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Transactions</p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-950">Recent activity</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
              {transactions.length} records
            </span>
          </div>

          <div className="mt-6 space-y-3">
            {loading ? (
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
                Loading wallet data...
              </div>
            ) : transactions.length ? (
              transactions.map((transaction) => (
                <article
                  className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
                  key={transaction.id}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{transaction.note}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatDate(transaction.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-700">
                      {formatCurrency(transaction.amount, transaction.currency)}
                    </p>
                    <p className="text-xs text-slate-500">{transaction.currency}</p>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
                No transactions yet. Add funds to start the employer wallet history.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

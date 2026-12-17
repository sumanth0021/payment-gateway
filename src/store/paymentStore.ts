import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PaymentStatus, Transaction } from "../types/payment";

interface PaymentStore {
  status: PaymentStatus;
  transactionId: string;
  attempts: number;
  errorMessage: string;
  transactions: Transaction[];

  setStatus: (status: PaymentStatus) => void;
  setTransactionId: (id: string) => void;
  incrementAttempts: () => void;
  setErrorMessage: (message: string) => void;
  resetPayment: () => void;
  addTransaction: (transaction: Transaction) => void;
}

export const usePaymentStore = create<PaymentStore>()(
  persist(
    (set) => ({
      status: "idle",
      transactionId: "",
      attempts: 0,
      errorMessage: "",
      transactions: [],

      setStatus: (status) => set({ status }),

      setTransactionId: (id) => set({ transactionId: id }),

      incrementAttempts: () =>
        set((state) => ({
          attempts: state.attempts + 1,
        })),

      setErrorMessage: (message) => set({ errorMessage: message }),

      resetPayment: () =>
        set({
          status: "idle",
          transactionId: "",
          attempts: 0,
          errorMessage: "",
        }),

      addTransaction: (transaction) =>
        set((state) => {
          const existing = state.transactions.find(
            (t) => t.transactionId === transaction.transactionId,
          );

          // A retry gets the same ID, so keep it on one line in the history.
          if (existing) {
            return {
              transactions: state.transactions.map((t) =>
                t.transactionId === transaction.transactionId ? transaction : t,
              ),
            };
          }

          return {
            transactions: [transaction, ...state.transactions],
          };
        }),
    }),
    {
      name: "payment-history",

      // After a refresh, start fresh but keep the payment history.
      partialize: (state) => ({
        transactions: state.transactions,
      }),
    },
  ),
);

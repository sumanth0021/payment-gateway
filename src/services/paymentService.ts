import type { PaymentPayload } from "../types/payment";

export class PaymentDeclinedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentDeclinedError";
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkError";
  }
}



export function processPayment(
  payload: PaymentPayload,
  signal: AbortSignal,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Request cancelled", "AbortError"));
      return;
    }

    const random = Math.random();

    // The slow response gives the form's six-second timeout a chance to kick in.
    const delay = random >= 0.85 ? 8000 : 2000;

    const timer = setTimeout(() => {
      signal.removeEventListener("abort", handleAbort);

      if (random < 0.6) {
        resolve(payload.transactionId);
      } else if (random < 0.85) {
        reject(new PaymentDeclinedError("Insufficient funds"));
      } else {
        resolve(payload.transactionId);
      }
    }, delay);

    function handleAbort() {
      clearTimeout(timer);

      signal.removeEventListener("abort", handleAbort);

      reject(new DOMException("Request cancelled", "AbortError"));
    }

    signal.addEventListener("abort", handleAbort);
    if (!navigator.onLine) {
      reject(new NetworkError("Check your internet connection"));
      return;
    }
  });
}

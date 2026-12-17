import { detectCardType } from "./cardUtils";


// Cardholder name validation
export function validateCardHolder(value: string): string {
  if (value.trim() === "") {
    return "Cardholder name is required";
  }

  return "";
}

// Card number validation
export function validateCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  const cardType = detectCardType(digits);

  if (digits.length === 0) {
    return "Card number is required";
  }

  if (cardType === "unknown") {
    return "Unsupported card type";
  }

  if (
    (cardType === "visa" || cardType === "mastercard") &&
    digits.length !== 16
  ) {
    return "Card number must be 16 digits";
  }

  if (cardType === "amex" && digits.length !== 15) {
    return "Card number must be 15 digits";
  }

  return "";
}

// Expiry date validation
export function validateExpiry(value: string): string {
  if (value.trim() === "") {
    return "Expiry date is required";
  }

  if (!/^\d{2}\/\d{2}$/.test(value)) {
    return "Enter expiry in MM/YY format";
  }

  const now = new Date();

  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear() % 100;

  const month = Number(value.slice(0, 2));
  const year = Number(value.slice(3, 5));

  if (month < 1 || month > 12) {
    return "Invalid expiry month";
  }

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return "Card has expired";
  }

  return "";
}

// CVV validation
export function validateCvv(value: string, cardNumber: string): string {
  const cardType = detectCardType(cardNumber);

  if (value.trim() === "") {
    return "CVV is required";
  }

  if (!/^\d+$/.test(value)) {
    return "CVV must contain only digits";
  }

  if (cardType === "unknown") {
    return "Enter a supported card number first";
  }

  if (cardType === "amex" && value.length !== 4) {
    return "CVV must be 4 digits for American Express";
  }

  if (
    (cardType === "visa" || cardType === "mastercard") &&
    value.length !== 3
  ) {
    return "CVV must be 3 digits";
  }

  return "";
}

// Amount validation
export function validateAmount(value: string): string {
  if (value.trim() === "") {
    return "Amount is required";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0.01) {
    return "Amount must be at least 0.01";
  }

  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return "Enter a valid amount with up to 2 decimal places";
  }

  return "";
}

// Currency validation
export function validateCurrency(value: string): string {
  if (value !== "INR" && value !== "USD") {
    return "Unsupported currency";
  }

  return "";
}

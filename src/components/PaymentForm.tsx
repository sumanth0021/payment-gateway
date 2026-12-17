import { useState , useRef, useEffect } from "react";
import "./PaymentForm.css";
import { usePaymentStore } from "../store/paymentStore";
import type { PaymentPayload } from "../types/payment";
import {
    processPayment,
    PaymentDeclinedError,
    NetworkError
} from "../services/paymentService"; 
import StatusScreen from "./StatusScreen";


import {
    formatCardNumber,
    formatExpiryDate,
    formatCvv
} from "../utils/formatters";

import {
    validateCardHolder,
    validateCardNumber,
    validateExpiry,
    validateCvv,
    validateAmount,
    validateCurrency
} from "../utils/validators";

interface PaymentFormProps {
    cardHolder: string;
    setcardHolder: (value: string) => void;

    cardNumber: string;
    setcardNumber: (value: string) => void;

    expiry: string;
    setExpiry: (value: string) => void;

    cvv: string;
    setCvv: (value: string) => void;

    amount: string;
    setAmount: (value: string) => void;

    currency: string;
    setCurrency: (value: string) => void;
}

function PaymentForm({
    cardHolder,
    setcardHolder,
    cardNumber,
    setcardNumber,
    expiry,
    setExpiry,
    cvv,
    setCvv,
    amount,
    setAmount,
    currency,
    setCurrency
}: PaymentFormProps) {

    // Zustand state and actions
    const status = usePaymentStore(state => state.status);
    const attempts = usePaymentStore(state => state.attempts);

    const setStatus = usePaymentStore(state => state.setStatus);

    const setTransactionId = usePaymentStore(
        state => state.setTransactionId
    );

    const incrementAttempts = usePaymentStore(
        state => state.incrementAttempts
    );

    const resetPayment = usePaymentStore(
        state => state.resetPayment
    );

    // Field validation
    const errors = {
        cardHolder: validateCardHolder(cardHolder),
        cardNumber: validateCardNumber(cardNumber),
        expiry: validateExpiry(expiry),
        cvv: validateCvv(cvv, cardNumber),
        amount: validateAmount(amount),
        currency: validateCurrency(currency)
    };

    // Overall form validity
    const isFormValid = Object.values(errors).every(
        error => error === ""
    );

    // Track user interaction
    const [touched, setTouched] = useState({
        cardHolder: false,
        cardNumber: false,
        expiry: false,
        cvv: false,
        amount: false,
        currency: false
    });

    const setErrorMessage = usePaymentStore(
        state => state.setErrorMessage
    );

    const addTransaction = usePaymentStore(
        state => state.addTransaction
    );

    function markTouched(field: keyof typeof touched) {
        setTouched(prev => ({
            ...prev,
            [field]: true
        }));
    }

    // Give people a chance to fill in a field before showing its error.
    function hasError(field: keyof typeof errors): boolean {
        return touched[field] && !!errors[field];
    }

    const cardHolderRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (status === "idle") {
            cardHolderRef.current?.focus();
        }
    }, [status]);

    // Process payment
    async function handlePayment() {

        // A second click can land before React updates the button.
        const current = usePaymentStore.getState();

        // Prevent invalid or duplicate submissions
        if (
            !isFormValid ||
            current.status === "processing" ||
            current.status === "success" ||
            current.attempts >= 3
        ) {
            return;
        }

        // Generate or reuse transaction ID
        const id = current.transactionId || crypto.randomUUID();

        setTransactionId(id);
        incrementAttempts();

        // Prepare payment payload
        const payload: PaymentPayload = {
            transactionId: id,
            cardHolder: cardHolder.trim(),
            cardNumber: cardNumber.replace(/\D/g, ""),
            expiry: expiry,
            cvv: cvv,
            amount: Number(amount),
            currency: currency === "USD" ? "USD" : "INR"
        };

        // Create cancellation controller
        const controller = new AbortController();

        // Cancel request after six seconds
        const timeoutId = setTimeout(() => {
            controller.abort();
        }, 6000);

        setErrorMessage("");
        setStatus("processing");

        try {
            const result = await processPayment(
                payload,
                controller.signal
            );

            setStatus("success");

            console.log("Transaction ID:", result);
        }
        catch (error) {

            if (controller.signal.aborted) {
                setErrorMessage(
                    "The gateway took too long to respond."
                );
                setStatus("timeout");
            }

            else if (error instanceof PaymentDeclinedError) {
                setErrorMessage(error.message);
                setStatus("failed");
            }

            else if (error instanceof NetworkError) {
                setErrorMessage(
                    "Network error. Please check your connection."
                );
                setStatus("failed");
            }

            else {
                setErrorMessage(
                    "Something went wrong. Please try again."
                );
                setStatus("failed");
            }
        }
        finally {
            clearTimeout(timeoutId);

            // Read the final status and attempt count for the history entry.
            const latest = usePaymentStore.getState();

            addTransaction({
                transactionId: id,
                amount: payload.amount,
                currency: payload.currency,
                status: latest.status,
                timestamp: new Date().toISOString(),
                attempts: latest.attempts,
                errorMessage: latest.errorMessage
            });
        }
    }

    // Start a new transaction
    function handleNewPayment() {

        resetPayment();

        setcardHolder("");
        setcardNumber("");
        setExpiry("");
        setCvv("");
        setAmount("");

        setTouched({
            cardHolder: false,
            cardNumber: false,
            expiry: false,
            cvv: false,
            amount: false,
            currency: false
        });
    }

    // Determine payment button state
    const isPaymentDisabled =
        !isFormValid ||
        status === "processing" ||
        status === "success" ||
        attempts >= 3;

    // Check whether the transaction has failed permanently
    const isFinalFailure =
        attempts >= 3 &&
        (status === "failed" || status === "timeout");

    // Determine whether to display the payment button
    const showPaymentButton =
        status === "processing" ||
        (status !== "success" && attempts < 3);

    // Determine whether to display the new payment button
    const showNewPaymentButton =
        status === "success" || isFinalFailure;

    // Determine payment button label
    function getButtonLabel(): string {

        if (status === "processing") {
            return "Processing...";
        }

        if (status === "failed" || status === "timeout") {
            return "Retry payment";
        }

        return "Pay now";
    }

    return (
        <form
            className="payment-form"
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                handlePayment();
            }}
        >

            {status === "idle" ? (
                <>
                    <h2>Payment details</h2>

                    {/* Cardholder name */}
                    <div className="form-group">
                        <label htmlFor="cardholder">
                            Cardholder name
                        </label>

                        <input
                            ref={cardHolderRef}
                            type="text"
                            id="cardholder"
                            placeholder="Enter your full name"
                            value={cardHolder}
                            onChange={(e) => {
                                setcardHolder(e.target.value);
                                markTouched("cardHolder");
                            }}
                            onBlur={() => markTouched("cardHolder")}
                            aria-invalid={hasError("cardHolder")}
                            aria-describedby={
                                hasError("cardHolder")
                                    ? "cardholder-error"
                                    : undefined
                            }
                        />

                        {hasError("cardHolder") && (
                            <span
                                className="error-message"
                                id="cardholder-error"
                            >
                                {errors.cardHolder}
                            </span>
                        )}
                    </div>

                    {/* Card number */}
                    <div className="form-group">
                        <label htmlFor="cardnumber">
                            Card number
                        </label>

                        <input
                            type="text"
                            inputMode="numeric"
                            id="cardnumber"
                            placeholder="Enter your card number"
                            value={cardNumber}
                            onChange={(e) => {
                                setcardNumber(
                                    formatCardNumber(e.target.value)
                                );

                                markTouched("cardNumber");
                            }}
                            onBlur={() => markTouched("cardNumber")}
                            aria-invalid={hasError("cardNumber")}
                            aria-describedby={
                                hasError("cardNumber")
                                    ? "cardnumber-error"
                                    : undefined
                            }
                        />

                        {hasError("cardNumber") && (
                            <span
                                className="error-message"
                                id="cardnumber-error"
                            >
                                {errors.cardNumber}
                            </span>
                        )}
                    </div>

                    {/* Expiry date */}
                    <div className="form-group">
                        <label htmlFor="ExpiryDuration">
                            Expiry date
                        </label>

                        <input
                            type="text"
                            inputMode="numeric"
                            id="ExpiryDuration"
                            placeholder="MM/YY"
                            value={expiry}
                            onChange={(e) => {
                                setExpiry(
                                    formatExpiryDate(e.target.value)
                                );

                                markTouched("expiry");
                            }}
                            onBlur={() => markTouched("expiry")}
                            aria-invalid={hasError("expiry")}
                            aria-describedby={
                                hasError("expiry")
                                    ? "expiry-error"
                                    : undefined
                            }
                        />

                        {hasError("expiry") && (
                            <span
                                className="error-message"
                                id="expiry-error"
                            >
                                {errors.expiry}
                            </span>
                        )}
                    </div>

                    {/* CVV */}
                    <div className="form-group">
                        <label htmlFor="CVV">
                            CVV
                        </label>

                        <input
                            type="password"
                            inputMode="numeric"
                            id="CVV"
                            placeholder="123"
                            maxLength={4}
                            value={cvv}
                            onChange={(e) => {
                                setCvv(formatCvv(e.target.value));
                                markTouched("cvv");
                            }}
                            onBlur={() => markTouched("cvv")}
                            aria-invalid={hasError("cvv")}
                            aria-describedby={
                                hasError("cvv")
                                    ? "cvv-error"
                                    : undefined
                            }
                        />

                        {hasError("cvv") && (
                            <span
                                className="error-message"
                                id="cvv-error"
                            >
                                {errors.cvv}
                            </span>
                        )}
                    </div>

                    {/* Currency */}
                    <div className="form-group">
                        <label htmlFor="currency">
                            Currency
                        </label>

                        <select
                            id="currency"
                            value={currency}
                            onChange={(e) => {
                                setCurrency(e.target.value);
                                markTouched("currency");
                            }}
                            onBlur={() => markTouched("currency")}
                            aria-invalid={hasError("currency")}
                            aria-describedby={
                                hasError("currency")
                                    ? "currency-error"
                                    : undefined
                            }
                        >
                            <option value="INR">INR</option>
                            <option value="USD">USD</option>
                        </select>

                        {hasError("currency") && (
                            <span
                                className="error-message"
                                id="currency-error"
                            >
                                {errors.currency}
                            </span>
                        )}
                    </div>

                    {/* Amount */}
                    <div className="form-group">
                        <label htmlFor="amount">
                            Amount
                        </label>

                        <input
                            type="number"
                            id="amount"
                            placeholder="0.00"
                            min="0.01"
                            step="0.01"
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                markTouched("amount");
                            }}
                            onBlur={() => markTouched("amount")}
                            aria-invalid={hasError("amount")}
                            aria-describedby={
                                hasError("amount")
                                    ? "amount-error"
                                    : undefined
                            }
                        />

                        {hasError("amount") && (
                            <span
                                className="error-message"
                                id="amount-error"
                            >
                                {errors.amount}
                            </span>
                        )}
                    </div>
                </>
            ) : (
                <StatusScreen />
            )}

            {/* Payment and retry button */}
            {showPaymentButton && (
                <button
                    type="submit"
                    className="pay-button"
                    disabled={isPaymentDisabled}
                >
                    {getButtonLabel()}
                </button>
            )}

            {/* Final failure message */}
            {isFinalFailure && (
                <p className="error-message" role="alert">
                    Payment could not be completed after
                    three attempts. Please start a new payment.
                </p>
            )}

            {/* New payment button */}
            {showNewPaymentButton && (
                <button
                    type="button"
                    className="pay-button"
                    onClick={handleNewPayment}
                >
                    New Payment
                </button>
            )}

        </form>
    );
}

export default PaymentForm;

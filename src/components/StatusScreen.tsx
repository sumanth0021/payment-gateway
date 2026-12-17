import { useRef, useEffect } from "react";
import { usePaymentStore } from "../store/paymentStore";
import "./StatusScreen.css";

function StatusScreen() {

    const status = usePaymentStore(state => state.status);
    const attempts = usePaymentStore(state => state.attempts);
    const errorMessage = usePaymentStore(
        state => state.errorMessage
    );

    const screenRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (status !== "idle") {
            screenRef.current?.focus();
        }
    }, [status]);

    if (status === "idle") {
        return null;
    }

    return (
        <div
            className={`status-screen ${status}`}
            ref={screenRef}
            tabIndex={-1}
            role="region"
            aria-label={`Payment status: ${status}`}
        >

            {status === "processing" && (
                <>
                    <div
                        className="payment-spinner"
                        aria-hidden="true"
                    />
                    <h2>Processing payment</h2>
                    <p>Please wait while we process your payment.</p>
                </>
            )}

            {status === "success" && (
                <>
                    <div className="status-icon" aria-hidden="true">
                        ✓
                    </div>
                    <h2>Payment successful</h2>
                    <p>Your simulated payment has been completed.</p>
                </>
            )}

            {status === "failed" && (
                <>
                    <div className="status-icon" aria-hidden="true">
                        ×
                    </div>
                    <h2>Payment failed</h2>
                    <p>{errorMessage}</p>
                </>
            )}

            {status === "timeout" && (
                <>
                    <div className="status-icon" aria-hidden="true">
                        !
                    </div>
                    <h2>Request timed out</h2>
                    <p>{errorMessage}</p>
                </>
            )}

            <p className="attempt-count">
                Attempt {attempts} of 3
            </p>

        </div>
    );
}

export default StatusScreen;
import { useState } from "react";
import CardPreview from "./components/CardPreview";
import PaymentForm from "./components/PaymentForm";
import TransactionHistory from "./components/TransactionHistory";
import "./App.css";

function App() {
    const[cardHolder, setcardHolder] = useState("");
    const[cardNumber, setcardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvv , setCvv] = useState("");
    const [amount, setAmount] = useState("");
    const [currency,setCurrency] = useState("INR");

    return (
        <main className="payment-page">
            <h1>Payment Gateway</h1>
            <p className="demo-notice">
                Demo only. Please use test card details.
            </p>

            <div className="payment-container">
                <CardPreview cardHolder={cardHolder} cardNumber={cardNumber}
                expiry={expiry}
                />
                <PaymentForm cardHolder={cardHolder} setcardHolder={setcardHolder}
                cardNumber={cardNumber}
                setcardNumber={setcardNumber}
                expiry={expiry}
                setExpiry={setExpiry}
                cvv={cvv}
                setCvv={setCvv}
                amount={amount}
                setAmount={setAmount}
                currency={currency}
                setCurrency={setCurrency}
                />
            </div>
            <TransactionHistory />
        </main>
    );
}

export default App; 
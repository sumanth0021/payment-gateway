import { useState } from "react";
import { usePaymentStore } from "../store/paymentStore";
import "./TransactionHistory.css";

function TransactionHistory() {

    const transactions = usePaymentStore(
        state => state.transactions
    );

    const [expandedId, setExpandedId] =
        useState<string | null>(null);

    function toggleTransaction(id: string) {
        setExpandedId(prev => prev === id ? null : id);
    }

    return (
        <section className="transaction-history">

            <h2>Transaction History</h2>
            <p className="history-subtitle">
                Your recent payment activity
            </p>

            {transactions.length === 0 && (
                <div className="history-empty">
                    <p>No transactions yet</p>
                    <span>
                        Your payment history will appear here.
                    </span>
                </div>
            )}

            <div className="transaction-list">

                {transactions.map(transaction => {

                    const expanded =
                        expandedId === transaction.transactionId;

                    const amount = new Intl.NumberFormat(
                        "en-IN",
                        {
                            style: "currency",
                            currency: transaction.currency
                        }
                    ).format(transaction.amount);

                    const date = new Date(
                        transaction.timestamp
                    ).toLocaleString();

                    return (
                        <article
                            className="transaction-item"
                            key={transaction.transactionId}
                        >
                            <button
                                type="button"
                                className="transaction-summary"
                                aria-expanded={expanded}
                                aria-controls={`details-${transaction.transactionId}`}
                                onClick={() =>
                                    toggleTransaction(
                                        transaction.transactionId
                                    )
                                }
                            >
                                <div className="transaction-info">
                                    <strong>{amount}</strong>
                                    <span>{date}</span>
                                </div>

                                <span className={`transaction-status ${transaction.status}`}>
                                    {transaction.status}
                                </span>

                                <span aria-hidden="true">
                                    {expanded ? "−" : "+"}
                                </span>
                            </button>

                            <div
                                className="transaction-details"
                                id={`details-${transaction.transactionId}`}
                                hidden={!expanded}
                            >
                                <dl>
                                    <dt>Transaction ID</dt>
                                    <dd>{transaction.transactionId}</dd>

                                    <dt>Amount</dt>
                                    <dd>{amount}</dd>

                                    <dt>Status</dt>
                                    <dd>{transaction.status}</dd>

                                    <dt>Timestamp</dt>
                                    <dd>{date}</dd>

                                    <dt>Attempts</dt>
                                    <dd>{transaction.attempts} of 3</dd>

                                    {transaction.errorMessage && (
                                        <>
                                            <dt>Failure reason</dt>
                                            <dd>
                                                {transaction.errorMessage}
                                            </dd>
                                        </>
                                    )}
                                </dl>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

export default TransactionHistory;
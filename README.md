# Payment Gateway

A responsive payment gateway simulation built with React, TypeScript and Zustand. This project demonstrates a complete frontend payment lifecycle without integrating third-party payment SDKs or processing real payments.

## Features

- Real-time payment form validation
- Automatic card number and expiry date formatting
- Visa, Mastercard and American Express detection
- Dynamic card preview
- INR and USD currency support
- Simulated payment gateway
- Payment success, failure, processing and timeout screens
- Network error handling
- Request cancellation using AbortController
- Maximum three attempts per transaction
- Transaction ID reuse for retries
- Persistent transaction history
- Expandable transaction details
- Responsive layout and keyboard accessibility

## Tech Stack

- React
- TypeScript
- Vite
- Zustand
- CSS
- LocalStorage

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
├── services/
├── store/
├── types/
├── utils/
├── App.tsx
└── main.tsx
```

## Payment Simulation

The mock payment service simulates three possible gateway outcomes:

| Outcome | Probability | Response time |
|---|---:|---:|
| Success | 60% | 2 seconds |
| Failure | 25% | 2 seconds |
| Delayed response | 15% | 8 seconds |

Requests exceeding six seconds are cancelled using AbortController.

Failed or timed-out payments can be retried up to three total attempts. Each retry reuses the original transaction ID and updates the corresponding history entry.

## State Management

Zustand was selected because of its lightweight architecture, simple API and minimal boilerplate.

Global state manages the payment lifecycle, transaction ID, retry attempts, error messages and transaction history. React local state manages form inputs and validation interactions.

Zustand persistence middleware stores only transaction history in LocalStorage.

## Test Card Details

- Cardholder: Test User
- Card number: 4242 4242 4242 4242
- Expiry: 12/29
- CVV: 123
- Amount: 500
- Currency: INR

## Assumptions and Limitations

- This is a frontend-only payment simulation.
- No real financial transactions are processed.
- No external payment SDK or backend is required.
- Card validation is based on supported card prefixes, lengths and field validation.
- Network errors are simulated using browser connectivity status.
- Transaction history is stored locally in the user's browser.
- Full card numbers and CVV are not persisted.
- Transaction ID reuse demonstrates client-side idempotency; production-grade idempotency requires server-side enforcement.

## Author

Sumanth K G

Developed as part of the DScribe React.js Intern frontend assignment.
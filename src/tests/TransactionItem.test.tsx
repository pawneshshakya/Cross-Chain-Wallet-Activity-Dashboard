import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { TransactionItem } from "@/components/TransactionItem";
import { Transaction } from "@/types/transaction";

const mockSentTransaction: Transaction = {
  hash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  from: "0xUserAddress1234567890abcdef1234567890abcdef",
  to: "0xRecipientAddress1234567890abcdef1234567890ab",
  value: "1.5",
  valueInUsd: 3000,
  timestamp: Math.floor(Date.now() / 1000) - 3600,
  blockNumber: 12345678,
  status: "confirmed",
  type: "sent",
  chainId: 1,
  chainName: "Ethereum",
  nativeToken: "ETH",
};

const mockReceivedTransaction: Transaction = {
  hash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
  from: "0xSenderAddress1234567890abcdef1234567890abcd",
  to: "0xUserAddress1234567890abcdef1234567890abcdef",
  value: "0.5",
  valueInUsd: 1000,
  timestamp: Math.floor(Date.now() / 1000) - 7200,
  blockNumber: 12345679,
  status: "confirmed",
  type: "received",
  chainId: 137,
  chainName: "Polygon",
  nativeToken: "MATIC",
};

describe("TransactionItem", () => {
  it("renders sent transaction correctly", () => {
    const { getByText } = render(
      <TransactionItem transaction={mockSentTransaction} />
    );

    expect(getByText("Sent")).toBeInTheDocument();
    expect(getByText("-1.5 ETH")).toBeInTheDocument();
    expect(getByText("$3,000.00")).toBeInTheDocument();
    expect(getByText("ETH")).toBeInTheDocument();
    expect(getByText("To:")).toBeInTheDocument();
    expect(getByText("Confirmed")).toBeInTheDocument();
  });

  it("renders received transaction correctly", () => {
    const { getByText } = render(
      <TransactionItem transaction={mockReceivedTransaction} />
    );

    expect(getByText("Received")).toBeInTheDocument();
    expect(getByText("+0.5 MATIC")).toBeInTheDocument();
    expect(getByText("$1,000.00")).toBeInTheDocument();
    expect(getByText("MATIC")).toBeInTheDocument();
    expect(getByText("From:")).toBeInTheDocument();
  });

  it("displays shortened address", () => {
    const { getByText } = render(
      <TransactionItem transaction={mockSentTransaction} />
    );

    expect(getByText("0xReci...90ab")).toBeInTheDocument();
  });

  it("shows correct status for pending transaction", () => {
    const pendingTx = { ...mockSentTransaction, status: "pending" as const };
    const { getByText } = render(<TransactionItem transaction={pendingTx} />);

    expect(getByText("Pending")).toBeInTheDocument();
  });

  it("shows correct status for failed transaction", () => {
    const failedTx = { ...mockSentTransaction, status: "failed" as const };
    const { getByText } = render(<TransactionItem transaction={failedTx} />);

    expect(getByText("Failed")).toBeInTheDocument();
  });
});

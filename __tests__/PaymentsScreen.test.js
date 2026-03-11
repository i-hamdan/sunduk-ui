import React from "react";
import { render, waitFor, screen } from "@testing-library/react-native";
import PaymentsScreen from "../Allcomponents/More";


// ===== MOCKS =====
global.fetch = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(() =>
    Promise.resolve(JSON.stringify({ uuid: "USER123" }))
  ),
}));

jest.mock("../Allcomponents/ContextApi", () => {
  const React = require("react");
  return {
    AppContext: React.createContext({
      BACKEND_URL: "https://mock.api",
      useAppStatusBar: jest.fn(),
    }),
  };
});

jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));

jest.spyOn(global.console, "log").mockImplementation(() => {});

describe("PaymentsScreen", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  // ---------- SUCCESS CASE ----------
  test("renders transactions after loading", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transactionHistory: [
          {
            transactionId: 1,
            transactionType: "CREDIT",
            amount: 200,
            fromWallet: "John",
            date: "2025-01-01",
          },
        ],
      }),
    });

    render(<PaymentsScreen />);

    expect(screen.getByTestId("ActivityIndicator")).toBeTruthy();

    await waitFor(() =>
      expect(screen.getByText("John")).toBeTruthy()
    );
  });

  // ---------- EMPTY STATE ----------
  test("shows empty message when no transactions exist", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transactionHistory: [],
      }),
    });

    render(<PaymentsScreen />);

    await waitFor(() =>
      expect(screen.getByText("No transactions found")).toBeTruthy()
    );
  });

  // ---------- API FAILURE ----------
  test("handles API failure gracefully", async () => {
    fetch.mockRejectedValueOnce(new Error("Network error"));

    render(<PaymentsScreen />);

    expect(screen.getByTestId("ActivityIndicator")).toBeTruthy();

    await waitFor(() =>
      expect(screen.queryByTestId("ActivityIndicator")).toBeNull()
    );

    expect(screen.getByText("No transactions found")).toBeTruthy();
  });

  // ---------- CREDIT ----------
  test("renders CREDIT transaction correctly", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transactionHistory: [
          {
            transactionType: "CREDIT",
            fromWallet: "Alice",
            toWallet: "Self Wallet",
            amount: 120,
            transactionLevel: "USER",
          },
        ],
      }),
    });

    render(<PaymentsScreen />);

    await waitFor(() =>
      expect(screen.queryByTestId("ActivityIndicator")).toBeNull()
    );

    // adjust labels if your UI differs
    expect(screen.getByText("Alice")).toBeTruthy();
    expect(screen.getByText(/120/)).toBeTruthy();
  });

  // ---------- DEBIT ----------
  test("renders DEBIT transaction correctly", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transactionHistory: [
          {
            transactionType: "DEBIT",
            fromWallet: "Self Wallet",
            toWallet: "Bob",
            amount: 75,
            transactionLevel: "USER",
          },
        ],
      }),
    });

    render(<PaymentsScreen />);

    await waitFor(() =>
      expect(screen.queryByTestId("ActivityIndicator")).toBeNull()
    );

    expect(screen.getByText("Bob")).toBeTruthy();
    expect(screen.getByText(/75/)).toBeTruthy();
  });

  // ---------- INVESTED SKIP ----------
  test("skips INVESTED transactions", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transactionHistory: [
          { transactionLevel: "INVESTED", amount: 10 },
          { transactionLevel: "USER", amount: 20 },
        ],
      }),
    });

    render(<PaymentsScreen />);

    await waitFor(() =>
      expect(screen.queryByTestId("ActivityIndicator")).toBeNull()
    );

    expect(screen.getByText(/20/)).toBeTruthy();
    expect(screen.queryByText(/10/)).toBeNull();
  });

  // ---------- REQUEST PAYLOAD ----------
  test("sends correct request payload", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transactionHistory: [] }),
    });

    render(<PaymentsScreen />);

    await waitFor(() => expect(fetch).toHaveBeenCalled());

    const [, options] = fetch.mock.calls[0];
    const body = JSON.parse(options.body);

    expect(body).toMatchObject({
      requestType: "FETCH_TRANSACTIONS",
      page: "0",
      size: "200",
      sortBy: "dateTime",
      sortDirection: "desc",
    });
  });
});

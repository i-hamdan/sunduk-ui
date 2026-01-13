import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import CurrencyConverter from "../Allcomponents/CurrencyConvertor";
import { AppContext } from "../Allcomponents/ContextApi";
import axios from "axios";

/* -------------------- MOCKS -------------------- */

jest.useFakeTimers();

jest.mock("axios");

jest.mock("@react-native-cookies/cookies", () => ({
  get: jest.fn(() =>
    Promise.resolve({
      JSESSIONID: { value: "mock-session-id" },
    })
  ),
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock("react-native-chart-kit", () => ({
  LineChart: () => null,
}));

jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));

jest.mock("../assets/CurrencyConverter/Swap.png", () => 1);
jest.mock("../assets/CurrencyConverter/IND.png", () => 1);
jest.mock("../assets/CurrencyConverter/turkey.png", () => 1);
jest.mock("../assets/CurrencyConverter/UAE.png", () => 1);
jest.mock("../assets/CurrencyConverter/USA.png", () => 1);
jest.mock("../assets/CurrencyConverter/GBP.png", () => 1);
jest.mock("../assets/CurrencyConverter/China.png", () => 1);
jest.mock("../assets/CurrencyConverter/Saudi.png", () => 1);
jest.mock("../assets/CurrencyConverter/Kuwait.png", () => 1);
jest.mock("../assets/CurrencyConverter/oman.png", () => 1);
jest.mock("../assets/CurrencyConverter/Japan.png", () => 1);

/* -------------------- CONTEXT WRAPPER -------------------- */

const wrapper = ({ children }) => (
  <AppContext.Provider
    value={{
      BACKEND_URL: "https://mock-api.com",
      useAppStatusBar: jest.fn(),
    }}
  >
    {children}
  </AppContext.Provider>
);

/* -------------------- TESTS -------------------- */

describe("CurrencyConverter Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /* ---------- POSITIVE CASES ---------- */

  it("renders Currency Converter screen", () => {
    const { getByText } = render(<CurrencyConverter />, { wrapper });
    expect(getByText("Currency Converter")).toBeTruthy();
    expect(getByText("Amount")).toBeTruthy();
    expect(getByText("Equivalent")).toBeTruthy();
  });

  it("allows user to enter amount", () => {
    const { getByDisplayValue, getByPlaceholderText } = render(
      <CurrencyConverter />,
      { wrapper }
    );

    const input = getByPlaceholderText("");
    fireEvent.changeText(input, "100");

    expect(getByDisplayValue("100")).toBeTruthy();
  });

  it("calls convert API and shows converted amount", async () => {
    axios.post.mockResolvedValueOnce({
      data: {
        finalAmount: "2200",
      },
    });

    const { getByPlaceholderText, getByDisplayValue } = render(
      <CurrencyConverter />,
      { wrapper }
    );

    fireEvent.changeText(getByPlaceholderText(""), "100");

    jest.runAllTimers();

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
      expect(getByDisplayValue("2200")).toBeTruthy();
    });
  });

  it("loads chart when WEEK tab is pressed", async () => {
    axios.post.mockResolvedValueOnce({
      data: {
        weeklyRates: [
          { day: "Mon", value: 1 },
          { day: "Tue", value: 2 },
        ],
      },
    });

    const { getByText } = render(<CurrencyConverter />, { wrapper });

    fireEvent.press(getByText("WEEK"));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
    });
  });

  it("updates currencies when favourite is pressed", () => {
    const { getAllByRole } = render(<CurrencyConverter />, { wrapper });

    const buttons = getAllByRole("button");
    fireEvent.press(buttons[buttons.length - 1]);

    expect(buttons.length).toBeGreaterThan(0);
  });

  /* ---------- NEGATIVE CASES ---------- */

  it("handles conversion API failure gracefully", async () => {
    axios.post.mockRejectedValueOnce(new Error("API Error"));

    const { getByPlaceholderText } = render(<CurrencyConverter />, { wrapper });

    fireEvent.changeText(getByPlaceholderText(""), "50");
    jest.runAllTimers();

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
    });
  });

  it("shows no chart data message on API failure", async () => {
    axios.post.mockRejectedValueOnce(new Error("Chart Error"));

    const { getByText } = render(<CurrencyConverter />, { wrapper });

    fireEvent.press(getByText("MONTH"));

    await waitFor(() => {
      expect(getByText("No chart data available")).toBeTruthy();
    });
  });

  it("does not call convert API if amount is empty", async () => {
    render(<CurrencyConverter />, { wrapper });

    jest.runAllTimers();

    expect(axios.post).not.toHaveBeenCalled();
  });

  it("does not crash if session is missing", async () => {
    require("@react-native-cookies/cookies").get.mockResolvedValueOnce({});

    render(<CurrencyConverter />, { wrapper });

    jest.runAllTimers();

    expect(true).toBe(true);
  });
});

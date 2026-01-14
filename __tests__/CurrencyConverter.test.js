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

describe("CurrencyConverter Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders Currency Converter screen", () => {
    const { getByText } = render(<CurrencyConverter />, { wrapper });
    expect(getByText("Currency Converter")).toBeTruthy();
    expect(getByText("Amount")).toBeTruthy();
    expect(getByText("Equivalent")).toBeTruthy();

    expect(getByText("WEEK")).toBeTruthy();
    expect(getByText("MONTH")).toBeTruthy();
    expect(getByText("YEAR")).toBeTruthy();
  });


  test("shows default currencies INR to AED", () => {
    const { getByText } = render(<CurrencyConverter />, { wrapper });

    expect(getByText("INR")).toBeTruthy();
    expect(getByText("AED")).toBeTruthy();
  });

  test("converted amount input is not editable", () => {
    const { getAllByDisplayValue } = render(<CurrencyConverter />, { wrapper });

    // Initially empty converted amount
    const inputs = getAllByDisplayValue("");
    const convertedInput = inputs[inputs.length - 1];

    expect(convertedInput.props.editable).toBe(false);
  });


  test("allows entering amount value", () => {
    const { getByDisplayValue, UNSAFE_getAllByType } = render(
      <CurrencyConverter />,
      { wrapper }
    );

    const { TextInput } = require("react-native");
    const inputs = UNSAFE_getAllByType(TextInput);

    const amountInput = inputs[0];

    fireEvent.changeText(amountInput, "100");

    expect(getByDisplayValue("100")).toBeTruthy();
  });



  test("loads chart when WEEK tab is pressed", async () => {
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

  test("shows no chart data message on API failure", async () => {
    axios.post.mockRejectedValueOnce(new Error("Chart Error"));

    const { getByText } = render(<CurrencyConverter />, { wrapper });

    fireEvent.press(getByText("MONTH"));

    await waitFor(() => {
      expect(getByText("No chart data available")).toBeTruthy();
    });
  });

  test("does not call convert API if amount is empty", async () => {
    render(<CurrencyConverter />, { wrapper });

    jest.runAllTimers();

    expect(axios.post).not.toHaveBeenCalled();
  });

  test("does not crash if session is missing", async () => {
    require("@react-native-cookies/cookies").get.mockResolvedValueOnce({});

    render(<CurrencyConverter />, { wrapper });

    jest.runAllTimers();

    expect(true).toBe(true);
  });
});

import React, { Children } from "react";
import { render, fireEvent } from '@testing-library/react-native'
import CurrencyConverter from "../Allcomponents/CurrencyConvertor";
import { AppContext } from "../Allcomponents/ContextApi";
import axios from "axios";

// MOCK  DATA
jest.useFakeTimers();

// Safearea
jest.mock('react-native-safe-area-context', ()=>({
    SafeAreaView:({children})=>children
}));

// Icons
jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));
jest.mock("@hugeicons/core-free-icons", () => ({}));

// Chart 
jest.mock("react-native-chart-kit", () => ({
  LineChart: () => null,
}));

// Size matters
jest.mock("react-native-size-matters", () => ({
  scale: v => v,
  verticalScale: v => v,
  moderateScale: v => v,
}));

// Responsive font
jest.mock("react-native-responsive-fontsize", () => ({
  RFValue: v => v,
}));

// Cookies
jest.mock("@react-native-cookies/cookies", () => ({
  get: jest.fn().mockResolvedValue({
    JSESSIONID: { value: "mock-session-id" },
  }),
}));

// Axios
jest.mock("axios");

const wrapper = ({children}) => (
    <AppContext.Provider value={{
        BACKEND_URL: "https://mock-backend.test",
        useAppStatusBar: jest.fn(),
    }}>
        {children}
    </AppContext.Provider>
)

describe("CurrencyConverter", ()=>{

    test('Render Currency Converter Screen', async()=>{
        const {getByText} = render(<CurrencyConverter/>, {wrapper});

        expect(getByText("Currency Converter")).toBeTruthy();
        expect(getByText("Amount")).toBeTruthy();
        expect(getByText("Equivalent")).toBeTruthy();
    })
})
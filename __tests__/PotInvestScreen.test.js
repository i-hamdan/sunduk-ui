// __tests__/PotInvestScreen.test.js

import React from "react";
import {
  render,
  fireEvent,
  cleanup,
} from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Mock chart libraries
jest.mock("react-native-chart-kit", () => ({
  LineChart: () => null,
}));

jest.mock("react-native-pie-chart", () => {
  return function MockPieChart() {
    return null;
  };
});

// Mock BlurView
jest.mock("@react-native-community/blur", () => ({
  BlurView: ({ children }) => children,
}));

// Mock react-native-paper
jest.mock("react-native-paper", () => ({
  ProgressBar: () => null,
}));

// Mock safe-area-context
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }) => children,
}));

// Mock size-matters
jest.mock("react-native-size-matters", () => ({
  scale: (s) => s,
  verticalScale: (s) => s,
  moderateScale: (s) => s,
}));

// Mock responsive-fontsize
jest.mock("react-native-responsive-fontsize", () => ({
  RFValue: (s) => s,
}));

// Mock Hugeicons
jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));

jest.mock("@hugeicons/core-free-icons", () => ({
  ArrowLeft02Icon: "ArrowLeft02Icon",
  MessageQuestionIcon: "MessageQuestionIcon",
  MoreVerticalCircle01Icon: "MoreVerticalCircle01Icon",
  AutoConversationsIcon: "AutoConversationsIcon",
  InformationCircleIcon: "InformationCircleIcon",
  ArrowDown02Icon: "ArrowDown02Icon",
  ArrowUp02Icon: "ArrowUp02Icon",
  CheckmarkCircle01Icon: "CheckmarkCircle01Icon",
  CancelCircleIcon: "CancelCircleIcon",
}));

// Mock child components
jest.mock("../Allcomponents/Investmentsscreen/CancelInvestmentModal", () => {
  return function MockCancelInvestmentModal() {
    return null;
  };
});

jest.mock("../Allcomponents/Investmentsscreen/InvestmentLineChart", () => {
  return function MockInvestmentLineChart() {
    return null;
  };
});

jest.mock(
  "../Allcomponents/Investmentsscreen/InvestmentLineChartWithdrawalTrends",
  () => {
    return function MockInvestmentLineChartWithdrawalTrends() {
      return null;
    };
  }
);

jest.mock("../Allcomponents/Reuseble componenets/CommonHeader", () => {
  const { Text } = require("react-native");
  return function MockCommonHeader({ title }) {
    return <Text testID="header-title">{title}</Text>;
  };
});

// Mock fetch globally
global.fetch = jest.fn();

import PotInvestScreen from "../Allcomponents/Investmentsscreen/PotInvestScreen";
import { AppContext } from "../Allcomponents/ContextApi";

// ---------------- Helpers ----------------

const TestWrapper = ({ children, contextValue = {} }) => {
  const defaultContext = {
    BACKEND_URL: "https://api.test.com",
    ...contextValue,
  };

  return (
    <AppContext.Provider value={defaultContext}>{children}</AppContext.Provider>
  );
};

const createTestProps = (routeParams = {}) => {
  const defaultParams = {
    pot: {
      id: "pot-123",
      name: "Emergency Fund",
      saved: 5000,
      goal: 10000,
      img: null,
    },
    selectedRisk: "MEDIUM",
    riskId: "risk-1",
    expectedReturn: 10,
    range: "5-15%",
    isCancelled: false,
    ...routeParams,
  };

  return {
    navigation: {
      navigate: jest.fn(),
      goBack: jest.fn(),
    },
    route: {
      params: defaultParams,
    },
  };
};

const renderComponent = (routeParams = {}, contextValue = {}) => {
  const props = createTestProps(routeParams);

  return {
    ...render(
      <TestWrapper contextValue={contextValue}>
        <PotInvestScreen {...props} />
      </TestWrapper>
    ),
    props,
  };
};

//  This waits until the screen is fully loaded (loading removed)
const renderReady = async (routeParams = {}, contextValue = {}) => {
  const utils = renderComponent(routeParams, contextValue);

  // When loaded, these bottom buttons exist
  await utils.findByText("Send Money");
  await utils.findByText("Add Money");

  return utils;
};

// ---------------- Tests ----------------

describe("PotInvestScreen", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    jest.clearAllMocks();

    AsyncStorage.getItem.mockResolvedValue(
      JSON.stringify({ uuid: "user-123", name: "Test User" })
    );

    global.fetch.mockReset();

    // IMPORTANT: component calls fetch twice on focus:
    // 1) investments
    // 2) wallet transactions

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        riskLevel: "MEDIUM",
        netProfitLoss: 0,
        profitLossPercent: 0,
        dailyInvestmentGraph: {},
        withdrawalTrendsGraph: {},
        isCancelInvestment: false,
      }),
    });

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transactionHistory: [],
      }),
    });
  });

  // ---- Loading state tests (early return ones) ----
  describe("Loading States", () => {
    it("should show loading when pot data is missing", () => {
      const props = {
        navigation: { navigate: jest.fn(), goBack: jest.fn() },
        route: { params: {} },
      };

      const { getByText } = render(
        <TestWrapper>
          <PotInvestScreen {...props} />
        </TestWrapper>
      );

      expect(getByText("Loading...")).toBeTruthy();
    });

    it("should show loading when pot.id is undefined", () => {
      const props = {
        navigation: { navigate: jest.fn(), goBack: jest.fn() },
        route: { params: { pot: { name: "Test" } } },
      };

      const { getByText } = render(
        <TestWrapper>
          <PotInvestScreen {...props} />
        </TestWrapper>
      );

      expect(getByText("Loading...")).toBeTruthy();
    });

    it("should show loading when pot is null", () => {
      const props = {
        navigation: { navigate: jest.fn(), goBack: jest.fn() },
        route: { params: { pot: null } },
      };

      const { getByText } = render(
        <TestWrapper>
          <PotInvestScreen {...props} />
        </TestWrapper>
      );

      expect(getByText("Loading...")).toBeTruthy();
    });
  });

  // ---- Main UI tests (need loaded screen) ----
  describe("Basic Rendering (Loaded)", () => {
    it("should render header with correct title", async () => {
      const { getByTestId } = await renderReady();
      expect(getByTestId("header-title").props.children).toBe("Pot Invest");
    });

    it("should render pot name correctly", async () => {
      const { findByText } = await renderReady({
        pot: { id: "pot-1", name: "Car Fund", saved: 3000, goal: 8000 },
      });

      expect(await findByText("Car Fund")).toBeTruthy();
    });

    it("should calculate and display progress correctly", async () => {
      const { findByText } = await renderReady({
        pot: { id: "pot-1", name: "Test", saved: 5000, goal: 10000 },
      });

      expect(await findByText("50.0% Complete")).toBeTruthy();
    });

    it("should handle 25% progress", async () => {
      const { findByText } = await renderReady({
        pot: { id: "pot-1", name: "Test", saved: 2500, goal: 10000 },
      });

      expect(await findByText("25.0% Complete")).toBeTruthy();
    });

    it("should handle 75% progress", async () => {
      const { findByText } = await renderReady({
        pot: { id: "pot-1", name: "Test", saved: 7500, goal: 10000 },
      });

      expect(await findByText("75.0% Complete")).toBeTruthy();
    });
  });

  describe("Bottom Buttons (Loaded)", () => {
    it("should display Send Money button", async () => {
      const { findByText } = await renderReady();
      expect(await findByText("Send Money")).toBeTruthy();
    });

    it("should display Add Money button", async () => {
      const { findByText } = await renderReady();
      expect(await findByText("Add Money")).toBeTruthy();
    });
  });

  describe("Projected Return (Loaded)", () => {
    it("should display Projected Annual Return text", async () => {
      const { findByText } = await renderReady();
      expect(await findByText("Projected Annual Return")).toBeTruthy();
    });

    it("should display +32.67% return value", async () => {
      const { findByText } = await renderReady();
      expect(await findByText("+32.67%")).toBeTruthy();
    });

    it("should display 2 Hour Ago text", async () => {
      const { findByText } = await renderReady();
      expect(await findByText("2 Hour Ago")).toBeTruthy();
    });
  });

  describe("Pie Chart Legend (Loaded)", () => {
    it("should display Large Corp Funds legend", async () => {
      const { findByText } = await renderReady();
      expect(await findByText(/Large Corp Funds/)).toBeTruthy();
    });

    it("should display Diversified Funds legend", async () => {
      const { findByText } = await renderReady();
      expect(await findByText(/Diversified Funds/)).toBeTruthy();
    });

    it("should display Debt Funds legend", async () => {
      const { findByText } = await renderReady();
      expect(await findByText(/Debt Funds/)).toBeTruthy();
    });
  });

  describe("Current Value Labels (Loaded)", () => {
    it('should show "Current Value" when not cancelled', async () => {
      const { findByText } = await renderReady({ isCancelled: false });
      expect(await findByText("Current Value")).toBeTruthy();
    });

    it('should show "Invested Value" when cancelled', async () => {
      // also force API to return cancelled if you want
      global.fetch.mockReset();
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          riskLevel: "MEDIUM",
          isCancelInvestment: true,
          netProfitLoss: 0,
          profitLossPercent: 0,
          dailyInvestmentGraph: {},
          withdrawalTrendsGraph: {},
        }),
      });
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transactionHistory: [] }),
      });

      const { findByText } = await renderReady({ isCancelled: true });
      expect(await findByText("Invested Value")).toBeTruthy();
    });
  });

  describe("Transactions Empty State (Loaded)", () => {
    it("should show empty state message when no transactions", async () => {
      const { findByText } = await renderReady();
      expect(await findByText("You don't have pot transaction yet")).toBeTruthy();
    });
  });

  describe("Navigation (Loaded)", () => {
    it("should call navigate when Change Risk is pressed", async () => {
      const { findByText, props } = await renderReady({ isCancelled: false });

      const btn = await findByText("Change Risk");
      fireEvent.press(btn);

      expect(props.navigation.navigate).toHaveBeenCalledWith(
        "RiskLevel",
        expect.objectContaining({
          pot: expect.any(Object),
          fromPotInvest: true,
        })
      );
    });

    it("should call navigate when Invest Amount is pressed (cancelled)", async () => {
      // ensure cancelled UI
      global.fetch.mockReset();
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          riskLevel: "MEDIUM",
          isCancelInvestment: true,
          netProfitLoss: 0,
          profitLossPercent: 0,
          dailyInvestmentGraph: {},
          withdrawalTrendsGraph: {},
        }),
      });
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transactionHistory: [] }),
      });

      const { findByText, props } = await renderReady({ isCancelled: true });

      const btn = await findByText("Invest Amount");
      fireEvent.press(btn);

      expect(props.navigation.navigate).toHaveBeenCalledWith(
        "RiskLevel",
        expect.objectContaining({
          pot: expect.any(Object),
          fromPotInvest: true,
          isReInvest: true,
        })
      );
    });
  });

  describe("Snapshot (Loaded)", () => {
    it("should match snapshot for default loaded state", async () => {
      const { toJSON } = await renderReady();
      expect(toJSON()).toMatchSnapshot();
    });

    it("should match snapshot for cancelled loaded state", async () => {
      global.fetch.mockReset();
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          riskLevel: "MEDIUM",
          isCancelInvestment: true,
          netProfitLoss: 0,
          profitLossPercent: 0,
          dailyInvestmentGraph: {},
          withdrawalTrendsGraph: {},
        }),
      });
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transactionHistory: [] }),
      });

      const { toJSON } = await renderReady({ isCancelled: true });
      expect(toJSON()).toMatchSnapshot();
    });
  });
});
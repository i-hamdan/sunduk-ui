import React from "react";
import {
  render,
  waitFor,
  screen,
  fireEvent,
} from "@testing-library/react-native";
import { StatusBar } from "react-native";
import ChatTransactionScreen from "../Allcomponents/ChatTransactionHistory";
import { AppContext } from "../Allcomponents/ContextApi";

/* ================== GLOBAL MOCKS ================== */
global.fetch = jest.fn();


/* ---------- STATUS BAR ---------- */
jest.spyOn(StatusBar, "setBarStyle").mockImplementation(() => {});
jest.spyOn(StatusBar, "setBackgroundColor").mockImplementation(() => {});

/* ---------- AXIOS ---------- */
jest.mock("axios", () => ({
  post: jest.fn(() =>
    Promise.resolve({
      data: {
        balance: 1000,
        mainWalletId: "W1",
        subWallets: [],
      },
    })
  ),
}));

/* ---------- CONTACTS ---------- */
jest.mock("react-native-contacts", () => ({
  getAll: jest.fn(),
}));

/* ---------- IMAGES ---------- */
jest.mock("../assets/sunduqlogo.png", () => 1);
jest.mock("../assets/chatImages/fuel.png", () => 1);
jest.mock("../assets/chatImages/grocery.png", () => 1);
jest.mock("../assets/chatImages/scholarship.png", () => 1);

/* ---------- SAFE AREA ---------- */
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }) => children,
}));

/* ---------- NAVIGATION ---------- */
const mockNavigate = jest.fn();

jest.mock("../Allcomponents/RootNavigation", () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  },
}));

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: jest.fn(),
  }),
  useRoute: () => ({
    params: {
      contact: {
        displayName: "John",
        phoneNumbers: [{ number: "9876543210" }],
        receiverId: "9876543210",
        recipientUpiId: "john@upi",
      },
      recipientUpiId: "john@upi",
      isNewContact: false,
    },
  }),
  useFocusEffect: jest.fn((cb) => cb()),
}));

/* ---------- ASYNC STORAGE ---------- */
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(() =>
    Promise.resolve(JSON.stringify({ uuid: "USER123", phoneNumber: "USER123" }))
  ),
}));

/* ---------- ICONS ---------- */
jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));

/* ---------- SOCKET ---------- */
const mockSendMessageWS = jest.fn();

jest.mock("../src/utils/socket", () => ({
  connectWebSocket: jest.fn((_, __, ___, onOpen) => onOpen()),
  sendMessageWS: mockSendMessageWS,
  disconnectWebSocket: jest.fn(),
}));

/* ---------- EVENT BUS ---------- */
jest.mock("../src/utils/eventBus", () => ({
  on: jest.fn(),
  off: jest.fn(),
  emit: jest.fn(),
}));

/* ================== RENDER HELPER ================== */
const renderScreen = () =>
  render(
    <AppContext.Provider
      value={{
        userData: { uuid: "USER123" },
        BACKEND_URL: "https://mock.api",
        Domain_URL: "mock.domain",
        ChatReminder: false,
        setChatReminder: jest.fn(),
        setWithdrawalDepositCheck: jest.fn(),
      }}
    >
      <ChatTransactionScreen />
    </AppContext.Provider>
  );

/* ================== TESTS ================== */
describe("ChatTransactionScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

test("fetches chat transactions and renders amount", async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      transactionHistory: [
        {
          transactionId: "TXN1",
          transactionType: "CREDIT",
          amount: 500,
          fromWallet: "John",
          dateTime: "2025-01-01T10:00:00Z",
        },
      ],
    }),
  });

  renderScreen();

  await waitFor(() => {
    expect(screen.getByText(/AED\s*500/)).toBeTruthy();
  });
});


test("sends normal text message via websocket", async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ transactionHistory: [] }),
  });

  renderScreen();

  const input = await waitFor(() =>
    screen.getByPlaceholderText(/message/i)
  );

  fireEvent.changeText(input, "Hello John");
  fireEvent.press(screen.getByTestId("send-button"));

  await waitFor(() => {
    expect(mockSendMessageWS).toHaveBeenCalledWith(
      expect.objectContaining({
        content: "Hello John",
        senderId: "USER123",
        receiverId: "9876543210",
      })
    );
  });
});


test("navigates to AuthMPIN when numeric amount is sent", async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ transactionHistory: [] }),
  });

  renderScreen();

  const input = await waitFor(() =>
    screen.getByPlaceholderText(/message/i)
  );

  fireEvent.changeText(input, "100");
  fireEvent.press(screen.getByTestId("send-button"));

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith(
      "AuthMPIN",
      expect.objectContaining({
        amount: "100",
        fromChat: true,
        receiverName: "John",
      })
    );
  });
});


test("does not crash when API fails", async () => {
  fetch.mockRejectedValueOnce(new Error("Network error"));

  renderScreen();

  await waitFor(() => {
    expect(screen.getByText("John")).toBeTruthy();
  });
});

});

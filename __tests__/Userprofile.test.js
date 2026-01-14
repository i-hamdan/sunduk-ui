import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import UserProfile from "../Allcomponents/UserProfile";
import { AppContext } from "../Allcomponents/ContextApi";
import { ToastAndroid } from "react-native";

/* ---------------- MOCKS ---------------- */

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));

jest.mock("react-native-qrcode-svg", () => "QRCode");

jest.mock("@react-native-clipboard/clipboard", () => ({
  setString: jest.fn(),
}));

jest.mock("../Allcomponents/LogoutModal", () => {
  return ({ visible }) => (visible ? <Text>Logout Modal</Text> : null);
});

jest.spyOn(ToastAndroid, "show");

/* ---------------- TEST DATA ---------------- */

const mockUserData = {
  fullName: "John Doe",
  email: "john.doe@gmail.com",
  profilePhoto: null,
};

const mockNavigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
  replace: jest.fn(),
};

const wrapper = ({ children }) => (
  <AppContext.Provider
    value={{
      userData: mockUserData,
      setUserData: jest.fn(),
    }}
  >
    {children}
  </AppContext.Provider>
);

/* ---------------- TESTS ---------------- */

describe("UserProfile Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders user name and UPI ID", () => {
    const { getByText } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    expect(getByText("John Doe")).toBeTruthy();
    expect(getByText("UPI ID: john.doe@sundukpay")).toBeTruthy();
  });

  test("renders user initials when profile photo is missing", () => {
    const { getByText } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    expect(getByText("JD")).toBeTruthy();
  });

  test("toggles notification switch", () => {
    const { getByRole } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    const toggle = getByRole("switch");

    fireEvent(toggle, "valueChange", false);
    fireEvent(toggle, "valueChange", true);

    expect(toggle).toBeTruthy();
  });

  test("copies UPI ID to clipboard", () => {
    const Clipboard = require("@react-native-clipboard/clipboard");

    const { getByText } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    fireEvent.press(getByText(/UPI ID:/));

    expect(Clipboard.setString).toHaveBeenCalledWith(
      "john.doe@sundukpay"
    );
    expect(ToastAndroid.show).toHaveBeenCalled();
  });

  test("navigates to Change MPIN screen", () => {
    const { getByText } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    fireEvent.press(getByText("Change MPIN"));

    expect(mockNavigation.navigate).toHaveBeenCalledWith(
      "ChangeMPINScreen"
    );
  });

  test("opens logout modal when Logout pressed", () => {
    const { getByText } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    fireEvent.press(getByText("Logout"));

    expect(getByText("Logout Modal")).toBeTruthy();
  });

  test("goes back when back arrow is pressed", () => {
    const { getByTestId } = render(
      <UserProfile navigation={mockNavigation} />,
      { wrapper }
    );

    // Recommend adding testID to back button
    fireEvent.press(getByTestId("back-button"));

    expect(mockNavigation.goBack).toHaveBeenCalled();
  });
});

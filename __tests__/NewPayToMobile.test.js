import React from "react";
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import NewPayToMobile from "../Allcomponents/NewPayToMobile";
import { AppContext } from "../Allcomponents/ContextApi";
import axios from "axios";


beforeAll(() => {
  jest.useFakeTimers();
});

afterAll(() => {
  jest.useRealTimers();
});


// MOCK Safe Area
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }) => children,
  useSafeAreaInsets: () => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  }),
}));

// MOCK Responsive Font Size
jest.mock("react-native-responsive-fontsize", () => ({
  RFValue: (v) => v,
}));

// MOCK Async Storage
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

// MOCK SIZE MATTERS
jest.mock("react-native-size-matters", () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// MOCK ICONS
jest.mock("@hugeicons/react-native", () => ({
  HugeiconsIcon: () => null,
}));
jest.mock("@hugeicons/core-free-icons", () => ({}));

// MOCK NAVIGATION
jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),

  // ADD THIS
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));


// MOCK CONTACTS
jest.mock("react-native-contacts", () => ({
  getAll: jest.fn().mockResolvedValue([
    {
      recordID: "1",
      displayName: "Ayaan Khan",
      phoneNumbers: [{ number: "9876543210" }],
    },
  ]),
}));

// MOCK PERMISSIONS
jest.mock("react-native-permissions", () => ({
  PERMISSIONS: { 
    ANDROID: { READ_CONTACTS: "READ_CONTACTS" },
    IOS: { CONTACTS: "CONTACTS" },
},
  RESULTS: { GRANTED: "granted" },
  check: jest.fn().mockResolvedValue("granted"),
}));

jest.mock('react-native-contacts', () => ({
  getAll: jest.fn().mockResolvedValue([]),
}));

jest.mock("axios");

const wrapper = ({ children }) => (
  <AppContext.Provider value={{ BACKEND_URL: 'https://mock-backend.test' }}>
    {children}
  </AppContext.Provider>
);

describe("NewPayToMobile Screen", () => {

  test("renders search bar", async () => {
    const { getByPlaceholderText } = render(
      <NewPayToMobile />,
      { wrapper }
    );

    expect(getByPlaceholderText("Search Contacts")).toBeTruthy();
  });
});


test("updates search input when user types", () => {
  const { getByPlaceholderText } = render(<NewPayToMobile />, { wrapper });

  const input = getByPlaceholderText("Search Contacts");

  fireEvent.changeText(input, "ayaan");

  expect(input.props.value).toBe("ayaan"); 
});

test("Fetch backend user when valid mobile number is entered", async () => {
  axios.post.mockResolvedValueOnce({
    data: { name: 'Abuzar Tajwar', recipientUpiId: 'upi@bank' },
  });

  const { getByPlaceholderText, getByText } = render(
    <NewPayToMobile />,
    { wrapper }
  );

  const input = getByPlaceholderText('Search Contacts');

  await act(async () => {
    fireEvent.changeText(input, '9999999999'); // no local contact
    jest.runAllTimers();
  });

  await waitFor(() => {
    expect(getByText('9999999999')).toBeTruthy();
  });
});

test("toggles keyboard type",async () => {
  const { getByText, getByPlaceholderText } = render(<NewPayToMobile />, {wrapper});

  const toggleBtn = getByText("123");

  await act(async () => {
    fireEvent.press(toggleBtn);
  });

  await waitFor(() => {
    expect(getByText("ABC")).toBeTruthy();
  });

  fireEvent.press(toggleBtn);

  const input = getByPlaceholderText("Search Contacts");

  expect(input.props.keyboardType).toBe("default");
});


test("does nothing when search is empty (negative)", async () => {
  const { queryByText } = render(<NewPayToMobile />, { wrapper });

  expect(queryByText("Searching...")).toBeNull();
  expect(queryByText("Your contacts")).toBeNull();
});


test("does NOT call backend when phone digits are less than 10 (negative)", async () => {
  axios.post.mockClear();

  const { getByPlaceholderText } = render(
    <NewPayToMobile />,
    { wrapper }
  );

  const input = getByPlaceholderText("Search Contacts");

  await act(async () => {
    fireEvent.changeText(input, "98765");
    jest.runAllTimers();
  });

  expect(axios.post).not.toHaveBeenCalled();
});


test("handles backend error gracefully (negative)", async () => {
  axios.post.mockRejectedValueOnce(new Error("Network error"));

  const { getByPlaceholderText, queryByText } = render(
    <NewPayToMobile />,
    { wrapper }
  );

  const input = getByPlaceholderText("Search Contacts");

  await act(async () => {
    fireEvent.changeText(input, "9999999999");
    jest.runAllTimers();
  });

  await waitFor(() => {
    expect(queryByText("Searching...")).toBeNull();
  });
});


test("does not show backend user when backend returns empty data (negative)", async () => {
  axios.post.mockResolvedValueOnce({ data: null });

  const { getByPlaceholderText, queryByText } = render(
    <NewPayToMobile />,
    { wrapper }
  );

  const input = getByPlaceholderText("Search Contacts");

  await act(async () => {
    fireEvent.changeText(input, "9999999999");
    jest.runAllTimers();
  });

  expect(queryByText("Search results")).toBeNull();
});

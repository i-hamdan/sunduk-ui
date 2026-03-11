import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import AllTestimonial from "../Allcomponents/Testimonials/AllTestimonials";
import * as RN from "react-native";

/* ---------------- MOCKS ---------------- */

const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

const navigation = {
  goBack: mockGoBack,
  navigate: mockNavigate,
};

// SafeArea mock
jest.mock("react-native-safe-area-context", () => {
  const React = require("react");
  return {
    SafeAreaView: ({ children }) => children,
  };
});

// Hugeicons mock
jest.mock("@hugeicons/react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  return {
    HugeiconsIcon: () => <View testID="icon" />,
  };
});

// Image asset mock
jest.mock("../../assets/quote.png", () => "quote-image");

/* ---------------- TESTS ---------------- */

describe("AllTestimonial Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders Testimonials header", () => {
    const { getByText } = render(
      <AllTestimonial navigation={navigation} />
    );

    expect(getByText("Testimonials")).toBeTruthy();
  });

  it("renders all testimonial cards", () => {
    const { getAllByText } = render(
      <AllTestimonial navigation={navigation} />
    );

    // Repeated text exists in DATA
    expect(
      getAllByText(
        "This is a genuine patient with a real medical need. Your support can truly make a difference in their treatment"
      ).length
    ).toBeGreaterThan(1);
  });

  it("renders user names and roles", () => {
  const { getByText, getAllByText } = render(
    <AllTestimonial navigation={navigation} />
  );

  expect(getByText("Islam Mansuri")).toBeTruthy();
  expect(getByText("Programme Manager , Sunduk Pay")).toBeTruthy();

  expect(getByText("Amaan Khan")).toBeTruthy();
  expect(
    getAllByText("Frontend Deeloper , Sunduk Pay").length
  ).toBeGreaterThan(0);
});


  it("renders correct initials for users", () => {
    const { getByText } = render(
      <AllTestimonial navigation={navigation} />
    );

    // Islam Mansuri → IM
    expect(getByText("IM")).toBeTruthy();

    // Amaan Khan → AK
    expect(getByText("AK")).toBeTruthy();
  });

  it("navigates back when back icon is pressed", () => {
    const { getAllByTestId } = render(
      <AllTestimonial navigation={navigation} />
    );

    // first icon = back arrow
    fireEvent.press(getAllByTestId("icon")[0]);

    expect(mockGoBack).toHaveBeenCalled();
  });

  it("navigates to FilterScreen when help icon is pressed", () => {
    const { getAllByTestId } = render(
      <AllTestimonial navigation={navigation} />
    );

    // second icon = help icon
    fireEvent.press(getAllByTestId("icon")[1]);

    expect(mockNavigate).toHaveBeenCalledWith("FilterScreen");
  });
});

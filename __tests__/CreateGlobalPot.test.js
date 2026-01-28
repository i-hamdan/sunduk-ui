import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import CreateGlobalPotScreen from "../Allcomponents/CreateGlobalPot";
import { AppContext } from "../Allcomponents/ContextApi";
import axios from "axios";

/* ---------------- MOCKS ---------------- */

jest.mock("axios");

jest.mock("../Allcomponents/RootNavigation", () => ({
  navigationRef: {
    isReady: () => false,
    navigate: jest.fn(),
  },
}));

jest.mock("@react-navigation/native", () => ({
  useFocusEffect: jest.fn(),
}));

jest.mock("react-native-image-picker", () => ({
  launchImageLibrary: jest.fn(),
}));

jest.mock("@react-native-community/datetimepicker", () => {
  return ({ onChange }) => null;
});

jest.mock("../Allcomponents/UploadDocument", () => {
  const React = require("react");   
  return ({ onChange }) => {
    React.useEffect(() => {
      onChange({
        kyc: [],
        hospital: [],
        supporting: [],
        custom: [],
        description: "Test description",
        beneficiaryName: "John",
        beneficiaryRelation: "Brother",
        createdAsAdmin: false,
        createdForSelf: false,
        admins: [],
        createdBy: null,
      });
    }, []);

    return null;
  };
});


/* ---------------- MOCK PROPS ---------------- */

const navigationMock = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

const contextMock = {
  BACKEND_URL: "https://test.com",
  userData: { uuid: "user-123" },
};

/* ---------------- SETUP ---------------- */

beforeEach(() => {
  jest.clearAllMocks();

  axios.post.mockResolvedValue({
    data: {
      adminList: [{ uuid: "admin-1", name: "Admin One" }],
      globalPotId: "pot-123",
    },
  });
});

/* ---------------- TESTS ---------------- */

describe("CreateGlobalPotScreen", () => {
  it("renders screen correctly", async () => {
    const { getByText } = render(
      <AppContext.Provider value={contextMock}>
        <CreateGlobalPotScreen navigation={navigationMock} />
      </AppContext.Provider>
    );

    expect(getByText("Create Global Pots")).toBeTruthy();
    expect(getByText("Save Draft")).toBeTruthy();
    expect(getByText("Publish")).toBeTruthy();
  });

  it("opens category dropdown", async () => {
    const { getByText } = render(
      <AppContext.Provider value={contextMock}>
        <CreateGlobalPotScreen navigation={navigationMock} />
      </AppContext.Provider>
    );

    fireEvent.press(getByText("Select Category"));
    expect(getByText("Medical")).toBeTruthy();
  });

  it("fills title and address inputs", async () => {
    const { getByPlaceholderText } = render(
      <AppContext.Provider value={contextMock}>
        <CreateGlobalPotScreen navigation={navigationMock} />
      </AppContext.Provider>
    );

    fireEvent.changeText(
      getByPlaceholderText(/Title should be between/i),
      "Medical Help Needed"
    );

    fireEvent.changeText(
      getByPlaceholderText("Flat 12B, ABC Apartments, MG Road"),
      "Mumbai"
    );
  });

  it("opens date picker on goal date press", async () => {
    const { getByText } = render(
      <AppContext.Provider value={contextMock}>
        <CreateGlobalPotScreen navigation={navigationMock} />
      </AppContext.Provider>
    );

    fireEvent.press(getByText("Select Date"));
  });

  it("calls API on Save Draft press", async () => {
    const { getByText } = render(
      <AppContext.Provider value={contextMock}>
        <CreateGlobalPotScreen navigation={navigationMock} />
      </AppContext.Provider>
    );

    fireEvent.press(getByText("Save Draft"));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
    });

    const callArgs = axios.post.mock.calls[0][1];
    expect(callArgs.get("globalPotRequestType")).toBe("DRAFT_POT");
  });

  it("calls API on Publish press", async () => {
    const { getByText } = render(
      <AppContext.Provider value={contextMock}>
        <CreateGlobalPotScreen navigation={navigationMock} />
      </AppContext.Provider>
    );

    fireEvent.press(getByText("Publish"));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
    });

    const callArgs = axios.post.mock.calls[0][1];
    expect(callArgs.get("globalPotRequestType")).toBe("CREATE_POT");
  });
});

// import React from "react";
// import { render, screen } from "@testing-library/react-native";
// import CreateGlobalPot from "../Allcomponents/CreateGlobalPot";

// test("render create global pot screen", () => {
//   render(<CreateGlobalPot />);
//   expect(screen.getByText("CreateGlobalPots")).toBeTruthy();
//   expect(screen.getByText("Title")).toBeTruthy();
//   expect(screen.getByText("Address")).toBeTruthy();
//   expect(screen.getByText("Goal")).toBeTruthy();
//   expect(screen.getByText("Goal Date")).toBeTruthy();
//   expect(screen.getByText("Save Draft")).toBeTruthy();
//   expect(screen.getByText("Publish")).toBeTruthy();
// });
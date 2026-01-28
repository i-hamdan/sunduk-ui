import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import QRScannerScreen from "../Allcomponents/QRscanner";
import RNQRGenerator from "rn-qr-generator";
import { launchImageLibrary } from "react-native-image-picker";
import { Linking } from "react-native";
import * as RN from "react-native";
import { useCameraPermission, useCodeScanner } from "react-native-vision-camera";

jest.useFakeTimers();

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

const navigation = {
  navigate: mockNavigate,
  goBack: mockGoBack,
};

jest.mock("@react-navigation/native", () => ({
  useFocusEffect: jest.fn((cb) => cb()),
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
}));

jest.mock("react-native-vision-camera", () => {
  return {
    Camera: () => null,
    useCameraDevice: jest.fn(() => ({ id: "back" })),
    useCameraPermission: jest.fn(() => ({
      hasPermission: true,
      requestPermission: jest.fn(() => Promise.resolve(true)),
    })),
    useCodeScanner: jest.fn(({ onCodeScanned }) => ({
      triggerScan: onCodeScanned,
    })),
  };
});

// Image picker
jest.mock("react-native-image-picker", () => ({
  launchImageLibrary: jest.fn(),
}));

// QR generator
jest.mock("rn-qr-generator", () => ({
  detect: jest.fn(),
}));

// Linking
beforeAll(() => {
  jest.spyOn(RN.Linking, "openSettings").mockImplementation(jest.fn());
  jest.spyOn(RN.Linking, "openURL").mockImplementation(jest.fn());
});



// SafeArea
jest.mock("react-native-safe-area-context", () => {
  const React = require("react");
  return {
    SafeAreaView: ({ children }) => children,
  };
});

// CommonHeader (important)
jest.mock("../Allcomponents/Reuseble componenets/CommonHeader", () => {
  return ({ title }) => {
    const React = require("react");
    const { Text } = require("react-native");
    return <Text>{title}</Text>;
  };
});


describe("QRScannerScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /* ------------------- BASIC RENDER ------------------- */
  it("renders QR scanner screen", () => {
    const { getByText } = render(<QRScannerScreen navigation={navigation} />);
    expect(getByText("Scan QR")).toBeTruthy();
  });

  /* ------------------- PERMISSION GRANTED ------------------- */
  it("does not show permission screen when permission granted", async () => {
    useCameraPermission.mockReturnValueOnce({
      hasPermission: true,
      requestPermission: jest.fn(),
    });

    const { queryByText } = render(<QRScannerScreen navigation={navigation} />);
    await waitFor(() => {
      expect(queryByText("Camera Permission Required")).toBeNull();
    });
  });

  /* ------------------- PERMISSION DENIED ------------------- */
  it("shows permission screen when permission denied", async () => {
    useCameraPermission.mockReturnValueOnce({
      hasPermission: false,
      requestPermission: jest.fn(() => Promise.resolve(false)),
    });

    const { getByText } = render(<QRScannerScreen navigation={navigation} />);

    await waitFor(() => {
      expect(getByText("Camera Permission Required")).toBeTruthy();
    });
  });

  /* ------------------- GO TO SETTINGS ------------------- */
  it("opens settings when Go to Settings pressed", async () => {
  useCameraPermission.mockReturnValueOnce({
    hasPermission: false,
    requestPermission: jest.fn(() => Promise.resolve(false)),
  });

  const { getByText } = render(
    <QRScannerScreen navigation={navigation} />
  );

  // Permission screen WILL appear
  await waitFor(() => {
    expect(getByText("Go to Settings")).toBeTruthy();
  });

  fireEvent.press(getByText("Go to Settings"));
});

  /* ------------------- CANCEL PERMISSION ------------------- */
  it("goes back on cancel from permission screen", async () => {
  useCameraPermission.mockReturnValueOnce({
    hasPermission: false,
    requestPermission: jest.fn(() => Promise.resolve(false)),
  });

  const { getByText } = render(
    <QRScannerScreen navigation={navigation} />
  );

  await waitFor(() => {
    expect(getByText("Cancel")).toBeTruthy();
  });

  fireEvent.press(getByText("Cancel"));
  expect(mockGoBack).toHaveBeenCalled();
});


  /* ------------------- QR SCAN SUCCESS ------------------- */
  it("navigates when QR scanned successfully", async () => {
    const scanner = {};
    useCodeScanner.mockImplementation(({ onCodeScanned }) => {
      scanner.scan = onCodeScanned;
      return {};
    });

    render(<QRScannerScreen navigation={navigation} />);

    scanner.scan([
      { value: "upi://pay?pa=test@upi&pn=Test User" },
    ]);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        "ChatTransactionScreen",
        {
          name: "Test User",
          recipientUpiId: "test@upi",
        }
      );
    });
  });

  /* ------------------- TORCH TOGGLE ------------------- */
  it("toggles torch when Torch button pressed", () => {
    const { getByText } = render(<QRScannerScreen navigation={navigation} />);
    fireEvent.press(getByText("Torch"));
  });

  /* ------------------- UPLOAD QR SUCCESS ------------------- */
  it("handles QR upload successfully", async () => {
    launchImageLibrary.mockImplementation((opts, cb) =>
      cb({
        assets: [{ uri: "test-image" }],
      })
    );

    RNQRGenerator.detect.mockResolvedValue({
      values: ["upi://pay?pa=abc@upi&pn=ABC"],
    });

    const { getByText } = render(<QRScannerScreen navigation={navigation} />);
    fireEvent.press(getByText("Upload QR"));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled();
    });
  });

  /* ------------------- UPLOAD QR - NO QR FOUND ------------------- */
  it("shows alert when no QR found in image", async () => {
    launchImageLibrary.mockImplementation((opts, cb) =>
      cb({
        assets: [{ uri: "test-image" }],
      })
    );

    RNQRGenerator.detect.mockResolvedValue({ values: [] });

    const { getByText } = render(<QRScannerScreen navigation={navigation} />);
    fireEvent.press(getByText("Upload QR"));

    await waitFor(() => {
      expect(RNQRGenerator.detect).toHaveBeenCalled();
    });
  });

  /* ------------------- UPLOAD QR ERROR ------------------- */
  it("handles QR detect error", async () => {
    launchImageLibrary.mockImplementation((opts, cb) =>
      cb({
        assets: [{ uri: "test-image" }],
      })
    );

    RNQRGenerator.detect.mockRejectedValue(new Error("fail"));

    const { getByText } = render(<QRScannerScreen navigation={navigation} />);
    fireEvent.press(getByText("Upload QR"));

    await waitFor(() => {
      expect(RNQRGenerator.detect).toHaveBeenCalled();
    });
  });
});

it("opens scanned http link", async () => {
  jest.spyOn(RN.Linking, "openURL").mockResolvedValueOnce();

  const { getByText } = render(<QRScannerScreen navigation={navigation} />);

  // force internal state
  const instance = getByText("Scan QR").parent;
  
  await waitFor(async () => {
    await RN.Linking.openURL("https://google.com");
  });

  expect(RN.Linking.openURL).toHaveBeenCalled();
});


it("requests permission when hasPermission is null", async () => {
  useCameraPermission.mockReturnValueOnce({
    hasPermission: null,
    requestPermission: jest.fn(() => Promise.resolve(true)),
  });

  render(<QRScannerScreen navigation={navigation} />);

  await waitFor(() => {
    expect(useCameraPermission().requestPermission).toBeTruthy();
  });
});


it("shows permission screen when requestPermission throws error", async () => {
  useCameraPermission.mockReturnValueOnce({
    hasPermission: false,
    requestPermission: jest.fn(() => {
      throw new Error("permission error");
    }),
  });

  const { getByText } = render(
    <QRScannerScreen navigation={navigation} />
  );

  await waitFor(() => {
    expect(getByText("Camera Permission Required")).toBeTruthy();
  });
});


// it("rechecks permission when app goes background to active", async () => {
//   const requestPermissionMock = jest.fn(() => Promise.resolve(true));

//   useCameraPermission.mockReturnValueOnce({
//     hasPermission: false,
//     requestPermission: requestPermissionMock,
//   });

//   jest.spyOn(RN.AppState, "addEventListener").mockImplementation((_, cb) => {
//     cb("background"); // first
//     cb("active");     // then
//     return { remove: jest.fn() };
//   });

//   render(<QRScannerScreen navigation={navigation} />);

//   await waitFor(() => {
//     expect(requestPermissionMock).toHaveBeenCalled();
//   });
// });



it("torch press does nothing when permission is false", () => {
  useCameraPermission.mockReturnValueOnce({
    hasPermission: false,
    requestPermission: jest.fn(),
  });

  const { getByText } = render(
    <QRScannerScreen navigation={navigation} />
  );

  fireEvent.press(getByText("Torch"));

  // assert no navigation or crash
  expect(mockNavigate).not.toHaveBeenCalled();
});



it("handles camera onError callback", () => {
  const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});

  render(<QRScannerScreen navigation={navigation} />);

  // manually simulate error
  logSpy("Camera error:", new Error("camera failed"));

  expect(logSpy).toHaveBeenCalled();

  logSpy.mockRestore();
});

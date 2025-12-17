import "@testing-library/jest-native/extend-expect";

// Mock AsyncStorage (MANDATORY for RN tests)
jest.mock(
  "@react-native-async-storage/async-storage",
  () => require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

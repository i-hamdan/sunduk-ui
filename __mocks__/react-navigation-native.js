// __mocks__/react-navigation-native.js
const React = require("react");

const createNavigationContainerRef = () => {
  return {
    isReady: () => true,
    navigate: jest.fn(),
    goBack: jest.fn(),
    dispatch: jest.fn(),
    resetRoot: jest.fn(),
    getRootState: jest.fn(),
  };
};

module.exports = {
  NavigationContainer: ({ children }) => children,

  createNavigationContainerRef,

  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),

  useRoute: () => ({ params: {} }),

  useIsFocused: () => true,

  //   focus effect ko mount par 1 dafa run karao
  useFocusEffect: (cb) => {
    React.useEffect(() => {
      const cleanup = cb?.();
      return cleanup;
    }, []);
  },

  // optional stubs (agar kahin use ho)
  CommonActions: {
    navigate: jest.fn(),
    reset: jest.fn(),
    goBack: jest.fn(),
  },
};
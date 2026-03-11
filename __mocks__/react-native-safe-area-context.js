const React = require('react');
const { View } = require('react-native');

module.exports = {
  SafeAreaView: ({ children, style }) => React.createElement(View, { style }, children),
  SafeAreaProvider: ({ children }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
};
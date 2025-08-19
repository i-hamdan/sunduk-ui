import { Text as RNText, StyleSheet } from "react-native";
import React from "react";

const defaultRender = RNText.render;
RNText.render = function (...args) {
  const origin = defaultRender.apply(this, args);
  return React.cloneElement(origin, {
    style: [origin.props.style, styles.defaultFont],
  });
};

const styles = StyleSheet.create({
  defaultFont: {
    fontFamily: "Poppins-Regular",
},
});
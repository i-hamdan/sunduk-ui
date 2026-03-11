import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

const truncateWords = (text, maxWords) => {
  if (!text) return "";
  if (!maxWords || maxWords <= 0) return String(text);

  const words = String(text).trim().split(/\s+/);
  if (words.length <= maxWords) return String(text).trim();
  return words.slice(0, maxWords).join(" ") + "...";
};

const CommonHeader = ({
  title = "",
  subtitle = null,
  navigation,
  onBackPress,
  hideBack = false,

  hideRight = false,
  rightIcon = MessageQuestionIcon,
  rightIconPress = () => {},

  rightComponent = null,

  titleMaxWords = null,
  titleStyle = null,

  backgroundColor = "#fff",
  transparent = false,
  height = verticalScale(48),
}) => {
  const finalTitle = useMemo(
    () => truncateWords(title, titleMaxWords),
    [title, titleMaxWords]
  );

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: transparent ? "transparent" : backgroundColor,
          height,
          paddingHorizontal: scale(10),
        },
      ]}
      testID="common-header-root"
    >
      {/* Back Button */}
      {hideBack ? (
        <View style={{ width: 0 }} testID="common-header-back-hidden" />
      ) : (
        <TouchableOpacity
          testID="common-header-back"
          onPress={onBackPress || (() => navigation?.goBack())}
          style={styles.sideButton}
          activeOpacity={0.8}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="black" />
        </TouchableOpacity>
      )}

      {/* Title */}
      <View
        style={{
          flex: 1,
          alignItems: hideBack ? "flex-start" : "center",
          minWidth: 0,
        }}
      >
        <Text
          testID="common-header-title"
          style={[styles.titleText, titleStyle]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {finalTitle}
        </Text>

        {subtitle ? (
          <Text
            testID="common-header-subtitle"
            style={styles.subtitle}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {/* Right Side */}
      {rightComponent ? (
        <View
          testID="common-header-right-component"
          style={{ flexDirection: "row", alignItems: "center", minWidth: scale(36) }}
        >
          {rightComponent}
        </View>
      ) : hideRight ? (
        <View style={{ width: scale(36) }} testID="common-header-right-hidden" />
      ) : (
        <TouchableOpacity
          testID="common-header-right"
          onPress={rightIconPress}
          style={styles.sideButton}
          activeOpacity={0.8}
        >
          <HugeiconsIcon
            icon={rightIcon}
            size={scale(22)}
            color="rgba(193,153,69,0.8)"
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CommonHeader;

const styles = StyleSheet.create({
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    ...Platform.select({
      ios: {
        zIndex: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: { elevation: 3 },
    }),
    marginTop: scale(1),
  },

  sideButton: {
    width: scale(36),
    height: scale(36),
    justifyContent: "center",
    alignItems: "center",
  },

  titleText: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
    flexShrink: 1,
  },

  subtitle: {
    marginTop: scale(-2),
    fontSize: RFValue(10),
    color: "#777",
    flexShrink: 1,
  },
});
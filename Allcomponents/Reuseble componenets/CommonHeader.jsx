import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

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
  centerComponent = null,  //  New prop for custom center content

  backgroundColor = "#fff",
  transparent = false,
  height = verticalScale(48),
}) => {
  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: transparent ? "transparent" : backgroundColor,
          height: height,
          paddingHorizontal: scale(10),
        },
      ]}
    >
      {/* Back Button */}
      {hideBack ? (
        <View style={{ width: 0 }} />
      ) : (
        <TouchableOpacity
          onPress={onBackPress || (() => navigation?.goBack())}
          style={styles.sideButton}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="black" />
        </TouchableOpacity>
      )}

      {/* Center Content - Custom Component OR Default Title */}
      <View
        style={{
          flex: 1,
          alignItems: hideBack ? "flex-start" : "center",
        }}
      >
        {centerComponent ? (
          //  If centerComponent is provided, render it (custom styling)
          centerComponent
        ) : (
          //  Otherwise render default title/subtitle (ORIGINAL STYLES)
          <>
            <Text style={styles.titleText} numberOfLines={1}>
              {title}
            </Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </>
        )}
      </View>

      {/* Right Side */}
      {rightComponent ? (
        <View style={{ flexDirection: "row", alignItems: "center", minWidth: scale(36) }}>
          {rightComponent}
        </View>
      ) : hideRight ? (
        <View style={{ width: scale(36) }} />
      ) : (
        <TouchableOpacity onPress={rightIconPress} style={styles.sideButton}>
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

  //  ORIGINAL STYLES - Not changed
  titleText: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
  },

  subtitle: {
    marginTop: scale(-2),
    fontSize: RFValue(10),
    color: "#777",
  },
});
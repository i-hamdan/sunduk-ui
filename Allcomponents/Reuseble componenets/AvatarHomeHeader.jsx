import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { SearchIcon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

const getInitials = (name = "User") => {
  const parts = String(name).trim().split(/\s+/);
  const first = parts?.[0]?.[0] ?? "U";
  const second = parts?.[1]?.[0] ?? "";
  return (first + second).toUpperCase();
};

const AvatarHomeHeader = ({
  navigation,
  userData,

  // NEW: center title
  title = "",
  titleStyle,

  // left
  onAvatarPress,

  // right actions
  onSearchPress = () => {},
  onHelpPress = () => {},

  // optional customization
  containerStyle,
  rightComponent,
}) => {
  const profilePhoto = userData?.profilePhoto ?? userData?.photoURL ?? null;
  const fullName = userData?.fullName ?? userData?.displayName ?? "User";

  const handleAvatarPress =
    onAvatarPress || (() => navigation?.navigate?.("UserProfile"));

  return (
    <View style={[styles.header, containerStyle]}>
      {/* Center Title (absolute) */}
      {!!title && (
        <View pointerEvents="none" style={styles.centerTitleWrap}>
          <Text numberOfLines={1} style={[styles.centerTitle, titleStyle]}>
            {title}
          </Text>
        </View>
      )}

      {/* Left: Avatar */}
      <TouchableOpacity
        style={styles.avatarContainer}
        activeOpacity={0.85}
        onPress={handleAvatarPress}
      >
        {profilePhoto ? (
          <Image source={{ uri: profilePhoto }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{getInitials(fullName)}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Right */}
      {rightComponent ? (
        rightComponent
      ) : (
        <View style={styles.headerIcons}>
          {/* <TouchableOpacity activeOpacity={0.85} onPress={onSearchPress}>
            <HugeiconsIcon icon={SearchIcon} size={moderateScale(22)} color="#000" />
          </TouchableOpacity> */}

          <TouchableOpacity activeOpacity={0.85} onPress={onHelpPress}>
            <HugeiconsIcon
              icon={MessageQuestionIcon}
              size={moderateScale(22)}
              color="#C19945"
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default AvatarHomeHeader;

const styles = StyleSheet.create({
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
    marginTop: verticalScale(3),
    backgroundColor: "#fff",
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(6),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,

    position: "relative", // important for absolute title
  },

  // NEW: absolute center title container
  centerTitleWrap: {
    position: "absolute",
    left: scale(14),
    right: scale(14),
    alignItems: "center",
    justifyContent: "center",
  },
  centerTitle: {
     fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
    flexShrink: 1,
  },

  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: verticalScale(16),
  },

  avatarContainer: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(30),
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: moderateScale(20),
    backgroundColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "500",
    marginTop: scale(2),
  },
});
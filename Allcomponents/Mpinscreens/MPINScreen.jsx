import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { AppContext } from "../ContextApi";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CookieManager from "@react-native-cookies/cookies";
import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

import { IMAGES } from '../../src/utils/constants/images';

const { width } = Dimensions.get("window");

const keypadKeys = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["emp", "0", "del"],
];

const keyLetters = {
  1: "",
  2: "ABC",
  3: "DEF",
  4: "GHI",
  5: "JKL",
  6: "MNO",
  7: "PQRS",
  8: "TUV",
  9: "WXYZ",
  0: "",
};

const now = () => new Date().toISOString().slice(11, 19);
const log = (...args) => console.log(`[${now()}]`, ...args);

export default function CreateMPINScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { ShowMPINSuccess, BACKEND_URL } = useContext(AppContext);

  const [phase, setPhase] = useState("enter");
  const [firstPin, setFirstPin] = useState("");
  const [pin, setPin] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [hideBack, setHideBack] = useState(false);

  const lockImgSource = { uri: IMAGES.mpinlockimg };

  useEffect(() => {
    if (route?.params?.fromLogin || route?.params?.fromSignup) {
      setHideBack(true);
    }
  }, [route]);

  const handleKeyPress = (k) => {
    setErrorText("");
    if (k === "del") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (k === "emp" || pin.length >= 4) return;
    setPin((p) => p + k);
  };

  useEffect(() => {
    if (pin.length === 4) {
      if (phase === "enter") {
        setTimeout(() => {
          setFirstPin(pin);
          setPin("");
          setPhase("confirm");
        }, 150);
      } else if (phase === "confirm") {
        setTimeout(() => {
          if (pin === firstPin) {
            handleSuccess(pin);
          } else {
            setErrorText("MPIN numbers do not match");
            setPin("");
          }
        }, 150);
      }
    }
  }, [pin, phase, firstPin]);

  // ✅ FIXED: MPIN API with proper Cookie header
  const handleSuccess = async (finalPin) => {
    try {
      setLoading(true);
      log("🔐 Setting MPIN...");

      // Get user data
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;

      log("👤 Stored User Data:", userData);

      if (!userData?.uuid) {
        Alert.alert("Error", "User not found. Please log in again.");
        setLoading(false);
        return;
      }

      // ✅ Get cookies
      const cookies = await CookieManager.get(BACKEND_URL);
      log("🍪 Cookies before MPIN API:", cookies);

      const jsessionid = cookies?.JSESSIONID?.value;

      if (!jsessionid) {
        log("⚠️ No JSESSIONID found in cookies");
        Alert.alert("Session Expired", "Please log in again.");
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
        setLoading(false);
        return;
      }

      log("🔑 JSESSIONID found:", jsessionid);

      const requestBody = {
        uuid: userData.uuid,
        mpin: finalPin,
        mpinRequestType: "SET_MPIN",
      };

      const apiUrl = `${BACKEND_URL}/api/sunduk-service/mpin`;

      log("📤 MPIN API Request:", {
        url: apiUrl,
        body: {
          uuid: userData.uuid,
          mpin: "****",
          mpinRequestType: "SET_MPIN",
        },
        cookie: `JSESSIONID=${jsessionid}`,
      });

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Cookie: `JSESSIONID=${jsessionid}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(requestBody),
      });

      const responseText = await res.text();
      log("📥 MPIN API Response Status:", res.status);
      log("📥 MPIN API Response Body:", responseText);

      if (!res.ok) {
        let errorMessage = "Failed to set MPIN";

        if (
          responseText.includes("<!doctype html>") ||
          responseText.includes("<html")
        ) {
          log("❌ Backend returned HTML error page");

          if (res.status === 401) {
            errorMessage = "Session expired. Please log in again.";
          } else if (res.status === 500) {
            errorMessage = "Server error. Please try again later.";
          } else {
            errorMessage = `Server error (${res.status})`;
          }
        } else {
          try {
            const errorData = JSON.parse(responseText);
            errorMessage = errorData?.message || errorMessage;
          } catch (e) {
            // Use default
          }
        }

        throw new Error(errorMessage);
      }

      // Parse success response
      let data = {};
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        log("⚠️ Response is not JSON, but status is OK");
      }

      log("✅ MPIN set successfully:", data);

      // ✅✅✅ KEY CHANGE: Save MPIN + isMpinCreated to AsyncStorage
      const updatedUserData = {
        ...userData,
        isMpinCreated: true,
        mpin: finalPin, // ✅ Save actual MPIN
      };

      await AsyncStorage.setItem("userData", JSON.stringify(updatedUserData));
      log("💾 Saved MPIN to AsyncStorage successfully");
      log("💾 Updated userData:", {
        ...updatedUserData,
        mpin: "****", // Log masked for security
      });

      // Show success popup
      ShowMPINSuccess({
        name: data?.message || "MPIN created successfully",
        title: data?.title || "Success",
      });

      // Reset states
      setPin("");
      setFirstPin("");
      setPhase("enter");

      // Navigate to Home
      setTimeout(() => {
        log("➡️ Navigating to Home");
        navigation.reset({
          index: 0,
          routes: [
            {
              name: "MainTabs",
              params: { screen: "Home", params: { screen: "HomeScreen" } },
            },
          ],
        });
      }, 2000);
    } catch (error) {
      log("❌ MPIN API Error:", error.message);

      let userMessage = error.message;

      if (error.message.includes("Session expired")) {
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
      }

      Alert.alert("Error", userMessage);
    } finally {
      setLoading(false);
    }
  };

  const dynamicCaption =
    phase === "enter" ? "Enter your four digit MPIN" : "Enter one more time";

  const topNote =
    "This MPIN will be used to authorize transactions and access your wallet";

  const renderDots = (value) => {
    const dots = [];
    for (let i = 0; i < 4; i++) {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            i < value.length ? styles.dotFilled : styles.dotEmpty,
          ]}
        />
      );
    }
    return <View style={styles.dotsContainer}>{dots}</View>;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f6f2" />

      <CommonHeader
        title="Create MPIN"
        navigation={navigation}
        rightIcon={MessageQuestionIcon}
        rightIconPress={() => { }}
        onBackPress={() => {
          if (hideBack) return;
          if (phase === "confirm") {
            setPhase("enter");
            setFirstPin("");
            setPin("");
            setErrorText("");
            return;
          }
          navigation.goBack?.();
        }}
      />

      <View style={styles.container}>
        <View style={styles.content}>
          <Image source={lockImgSource} style={styles.lockImage} resizeMode="contain" />

          <Text style={styles.title}>Create a 4 digit MPIN</Text>
          <Text style={styles.smallNote}>{topNote}</Text>

          {renderDots(pin)}

          <Text style={styles.dynamicCaption}>{dynamicCaption}</Text>

          {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

          {loading ? (
            <ActivityIndicator size="large" color="#C19945" style={{ marginVertical: 12 }} />
          ) : (
            <TouchableOpacity
              style={[styles.primaryButton, { opacity: pin.length === 4 ? 1 : 0.8 }]}
              activeOpacity={0.8}
              onPress={() => {
                if (phase === "enter") {
                  if (pin.length < 4) {
                    setErrorText("Enter your four digit MPIN");
                    return;
                  }
                  setFirstPin(pin);
                  setPin("");
                  setPhase("confirm");
                  return;
                }

                if (phase === "confirm") {
                  if (pin.length < 4) {
                    setErrorText("Enter one more time");
                    return;
                  }
                  if (pin === firstPin) {
                    handleSuccess(pin);
                  } else {
                    setErrorText("MPIN numbers do not match");
                    setPin("");
                  }
                }
              }}>
              <Text style={styles.primaryButtonText}>
                {phase === "enter" ? "Continue" : "Confirm"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Keypad */}
        <View style={styles.keypadContainer}>
          {keypadKeys.map((row, rIdx) => (
            <View key={rIdx} style={styles.keypadRow}>
              {row.map((key) => {
                const isDel = key === "del";
                const isEmpty = key === "emp";

                return (
                  <View key={key + rIdx} style={styles.keyCellWrap}>
                    <View
                      style={{
                        width: (width - scale(29)) / 3,
                        height: verticalScale(42),
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor:
                          isDel || isEmpty
                            ? "rgba(255, 244, 228, 1)"
                            : "rgba(137, 138, 141, 1)",
                        borderRadius: scale(9),
                      }}>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={styles.keyCell}
                        onPress={() => handleKeyPress(key)}
                        disabled={isEmpty}>
                        {isDel ? (
                          <Text style={styles.crossicone}>⌫</Text>
                        ) : isEmpty ? (
                          <View style={styles.crossicone} />
                        ) : (
                          <>
                            <Text style={styles.keyText}>{key}</Text>
                            <Text style={styles.keySubText}>
                              {keyLetters[key] || ""}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                    <View style={styles.bottomBorder} />
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

// ========== STYLES ==========
const GOLD = "#c79b4b";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, marginTop: scale(20) },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
    marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    backgroundColor: "#fff",
    ...Platform.select({
      ios: {
        shadowColor: "gray",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: { elevation: 6 },
    }),
  },

  content: {
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(14),
    alignItems: "center",
  },

  lockImage: {
    width: scale(64),
    height: scale(64),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(12),
  },

  title: {
    fontSize: RFValue(18),
    fontWeight: "700",
    color: "#222",
    marginTop: verticalScale(6),
  },

  smallNote: {
    fontSize: RFValue(11),
    color: "#666",
    textAlign: "center",
    marginTop: verticalScale(6),
    marginBottom: verticalScale(12),
  },

  dotsContainer: {
    flexDirection: "row",
    marginTop: verticalScale(12),
    marginBottom: verticalScale(8),
  },

  dot: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    marginHorizontal: scale(8),
    borderWidth: 1,
    borderColor: "#d4c7b0",
  },

  dotEmpty: { backgroundColor: "#fff" },
  dotFilled: { backgroundColor: "#d4a95f", borderColor: "#d4a95f" },

  dynamicCaption: {
    fontSize: RFValue(12),
    color: "#555",
    marginBottom: verticalScale(8),
  },

  errorText: {
    color: "rgba(213, 18, 18, 1)",
    marginBottom: verticalScale(20),
    fontSize: RFValue(13),
    fontWeight: "500",
  },

  primaryButton: {
    marginTop: verticalScale(14),
    width: width - scale(65),
    height: verticalScale(44),
    backgroundColor: GOLD,
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },

  primaryButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: RFValue(13),
  },

  keypadContainer: {
    marginTop: verticalScale(18),
    paddingHorizontal: scale(5),
    paddingVertical: scale(8),
    paddingBottom: verticalScale(4),
    backgroundColor: "rgba(255, 244, 228, 0.91)",
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
  },

  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: verticalScale(2),
  },

  keyCellWrap: { position: "relative", overflow: "hidden" },

  keyCell: {
    width: (width - scale(29)) / 3,
    height: verticalScale(42),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(9),
    position: "absolute",
    bottom: scale(2),
  },

  bottomBorder: { bottom: 0, left: 0, right: 0, height: scale(2) },

  keyText: { fontSize: RFValue(20), color: "black", marginBottom: scale(1) },

  crossicone: {
    fontSize: RFValue(22),
    color: "rgba(80, 85, 92, 1)",
    backgroundColor: "rgba(255, 244, 228, 1)",
    width: scale(200),
    height: scale(55),
    textAlign: "center",
    textAlignVertical: "center",
  },

  keySubText: {
    fontSize: RFValue(8.5),
    color: "black",
    marginTop: scale(-8),
  },
});
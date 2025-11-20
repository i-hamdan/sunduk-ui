import React, { useState, useEffect, useContext, useRef } from "react";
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
  Animated,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { scale, verticalScale,moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MPINLOCKimg from "../../assets/MPINLOCKimg.png";
import { AppContext } from "../ContextApi";
import faildimg from "../../assets/addpotimages/Failed-removebg-preview.png";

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

export default function ChangeMPINScreen() {
  const navigation = useNavigation();
  const { ShowMPINSuccess, BACKEND_URL } = useContext(AppContext);

  const [phase, setPhase] = useState("old");
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pin, setPin] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);

  // modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const shakeAnim = useRef(new Animated.Value(0)).current;

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleKeyPress = (k) => {
    setErrorText("");
    if (k === "del") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (k === "emp" || pin.length >= 4) return;
    setPin((p) => p + k);
  };

  const handleContinue = async () => {
    if (phase === "old" && pin.length === 4) {
      await verifyOldMPIN(pin);
    } else if (phase === "new" && pin.length === 4) {
      setNewPin(pin);
      setPin("");
      setPhase("confirm");
    } else if (phase === "confirm" && pin.length === 4) {
      if (pin === newPin) {
        await handleResetMPIN(oldPin, newPin);
      } else {
        setErrorText("New MPIN numbers do not match");
        triggerShake();
        setPin("");
      }
    }
  };

  const verifyOldMPIN = async (oldEnteredPin) => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      if (!userData?.uuid) {
        Alert.alert("Error", "User not found. Please log in again.");
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/mpin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uuid: userData.uuid,
          mpin: oldEnteredPin,
          newMpin: oldEnteredPin,
          mpinRequestType: "RESET_MPIN",
        }),
      });   

      const data = await res.json();
    if (!res.ok || data?.status === "FAIL") {
  const message = data?.message || "Incorrect MPIN entered";

  // Show modal for both incorrect MPIN and locked MPIN
  if (
    message.toLowerCase().includes("blocked") ||
    message.toLowerCase().includes("locked") ||
    message.toLowerCase().includes("incorrect")
  ) {
    setModalMessage(message);
    setModalVisible(true);
  } else {
    setErrorText(message);
    triggerShake();
  }

  setPin("");
  return;
}

      setOldPin(oldEnteredPin);
      setPin("");
      setPhase("new");
      setErrorText("");
    } catch (error) {
      console.error("Verify MPIN Error:", error);
      setErrorText("Something went wrong. Try again.");
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleResetMPIN = async (oldPin, newPin) => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/mpin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uuid: userData.uuid,
          mpin: oldPin,
          newMpin: newPin,
          mpinRequestType: "RESET_MPIN",
        }),
      });

      const data = await res.json();

      if (!res.ok || data?.status === "FAIL") {
        setErrorText(data?.message || "Invalid old MPIN");
        triggerShake();
        setPhase("old");
        setPin("");
        return;
      }

      ShowMPINSuccess({ name: data?.message, title: data?.title });

      setPin("");
      setOldPin("");
      setNewPin("");
      setPhase("old");

      setTimeout(() => {
        navigation.navigate("MainTabs", {
          screen: "Home",
          params: { screen: "HomeScreen" },
        });
      }, 2000);
    } catch (error) {
      console.error("Reset MPIN API Error:", error);
      setErrorText("Something went wrong. Please try again.");
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const getCaption = () => {
    if (phase === "old") return "Enter your old 4 digit MPIN";
    if (phase === "new") return "Enter your new 4 digit MPIN";
    if (phase === "confirm") return "Enter one more time";
  };

  const renderDots = (value) => {
    const dots = [];
    for (let i = 0; i < 4; i++) {
      dots.push(
        <View key={i} style={[styles.dot, i < value.length ? styles.dotFilled : styles.dotEmpty]} />
      );
    }
    return <Animated.View style={[styles.dotsContainer, { transform: [{ translateX: shakeAnim }] }]}>{dots}</Animated.View>;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f6f2" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (phase === "confirm") {
              setPhase("new");
              setPin("");
              setErrorText("");
              return;
            }
            if (phase === "new") {
              setPhase("old");
              setPin("");
              setErrorText("");
              return;
            }
            navigation.goBack?.();
          }}
          style={styles.backBtn}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(30)} color="black" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Change MPIN</Text>

        <TouchableOpacity style={{ marginRight: scale(10) }}>
          <HugeiconsIcon icon={MessageQuestionIcon} size={scale(20)} color="rgba(193, 153, 69, 0.8)" />
        </TouchableOpacity>
      </View>

      {/* Body */}
      <View style={styles.container}>
        <View style={styles.content}>
          <Image source={MPINLOCKimg} style={styles.lockImage} resizeMode="contain" />

          <Text style={styles.title}>Change a 4 digit MPIN</Text>
          <Text style={styles.smallNote}>For secure access to your wallet</Text>

          {renderDots(pin)}

          {errorText ? <Text style={styles.errorText}>{errorText}</Text> : <Text style={styles.dynamicCaption}>{getCaption()}</Text>}

          {phase === "old" && (
            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotMpinScreen")}
              style={{ alignSelf: "flex-end", marginRight: scale(12), marginTop: verticalScale(40) }}
            >
              <Text style={styles.forgotText}>Forgot MPIN ?</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.continueBtn, { opacity: pin.length === 4 ? 1 : 0.4 }]}
            onPress={handleContinue}
            disabled={pin.length !== 4 || loading}
            activeOpacity={0.7}
          >
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>

          {loading && <ActivityIndicator size="large" color="#C19945" style={{ marginVertical: 12 }} />}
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
                          isDel || isEmpty ? "rgba(255, 244, 228, 1)" : "rgba(137, 138, 141, 1)",
                        borderRadius: scale(9),
                      }}
                    >
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={styles.keyCell}
                        onPress={() => handleKeyPress(key)}
                        disabled={isEmpty}
                      >
                        {isDel ? (
                          <Text style={styles.crossicone}>⌫</Text>
                        ) : isEmpty ? (
                          <View style={styles.crossicone} />
                        ) : (
                          <>
                            <Text style={styles.keyText}>{key}</Text>
                            <Text style={styles.keySubText}>{keyLetters[key] || ""}</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* 🔐 Error / Lock Modal */}
    {/* 🔐 Error / Lock Modal */}
<Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Image source={faildimg} style={styles.modalImage} />
            <Text style={styles.modalTitle}>Incorrect MPIN</Text>
            <Text style={styles.modalSubtitle}>{modalMessage}</Text>

            <View style={styles.btnRow}>
              {modalMessage.toLowerCase().includes("attempt") ? (
                <>
             <TouchableOpacity
  style={styles.doneBtn}
  onPress={() => {
    setModalVisible(false);
    setPin("");        // 🧹 Clear MPIN dots
    setErrorText("");  // 🧹 Also clear any error text
  }}
>
  <Text style={styles.doneBtnText}>Retry</Text>
</TouchableOpacity>
                  <TouchableOpacity
                    style={styles.outlineBtn}
                    onPress={() => {
                      setModalVisible(false);
                      navigation.navigate("ForgotMpinScreen");
                    }}
                  >
                    <Text style={styles.outlineBtnText}>Forgot MPIN ?</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.doneBtn}
                    onPress={() => {
                      setModalVisible(false);
                      navigation.navigate("ForgotMpinScreen");
                    }}
                  >
                    <Text style={styles.doneBtnText}>Forgot MPIN ?</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.outlineBtn}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.outlineBtnText}>Close</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
</Modal>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, marginTop: scale(28) },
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
      ios: { shadowColor: "gray", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 },
      android: { elevation: 6 },
    }),
  },
  backBtn: { width: scale(20), height: scale(36), justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: RFValue(19), fontWeight: "500", color: "rgba(193,153,69,1)" },
  content: { paddingHorizontal: scale(24), alignItems: "center" },
  lockImage: { width: scale(64), height: scale(64), marginTop: verticalScale(8), marginBottom: verticalScale(12) },
  title: { fontSize: RFValue(18), fontWeight: "600", color: "#222" },
  smallNote: { fontSize: RFValue(10), fontWeight: "500", color: "rgba(108,114,120,1)", textAlign: "center", marginTop: verticalScale(6), marginBottom: verticalScale(12) },
  dotsContainer: { flexDirection: "row", marginTop: verticalScale(12), marginBottom: verticalScale(8) },
  dot: { width: scale(20), height: scale(20), borderRadius: scale(10), marginHorizontal: scale(8), borderWidth: 1, borderColor: "#d4c7b0" },
  dotEmpty: { backgroundColor: "#fff" },
  dotFilled: { backgroundColor: "#d4a95f", borderColor: "#d4a95f" },
  dynamicCaption: { fontSize: RFValue(10), color: "rgba(108,114,120,1)", marginBottom: verticalScale(8), fontWeight: "500" },
  errorText: { color: "rgba(213,18,18,1)", marginTop: verticalScale(4), marginBottom: verticalScale(8), fontSize: RFValue(11), fontWeight: "500" },
  continueBtn: { backgroundColor: "#c79b4b", marginTop: verticalScale(20), width: width - scale(65), height: verticalScale(44), borderRadius: scale(8), justifyContent: "center", alignItems: "center" },
  continueText: { color: "#fff", fontWeight: "600", fontSize: RFValue(14) },
  forgotText: { fontSize: RFValue(10), color: "black", textAlign: "center", fontWeight: "500" },
  keypadContainer: { marginTop: verticalScale(18), paddingHorizontal: scale(5), paddingVertical: scale(8), paddingBottom: verticalScale(4), backgroundColor: "rgba(255, 244, 228, 0.91)", position: "absolute", left: 0, right: 0, bottom: 0, justifyContent: "flex-end" },
  keypadRow: { flexDirection: "row", justifyContent: "space-around", paddingVertical: verticalScale(2) },
  keyCellWrap: { position: "relative", overflow: "hidden" },
  keyCell: { width: (width - scale(29)) / 3, height: verticalScale(42), justifyContent: "center", alignItems: "center", backgroundColor: "#fff", borderRadius: scale(9), position: "absolute", bottom: scale(2) },
  keyText: { fontSize: RFValue(20), color: "black", marginBottom: scale(1) },
  keySubText: { fontSize: RFValue(8.5), color: "black", marginTop: scale(-8) },
  crossicone: { fontSize: RFValue(22), color: "rgba(80, 85, 92, 1)", backgroundColor: "rgba(255, 244, 228, 1)", width: scale(200), height: scale(55), textAlign: "center", textAlignVertical: "center" },

  // Modal styling (same as AuthMPIN UI)
// Modal
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(35),
  },
  modalImage: { width: scale(75), height: scale(75), resizeMode: "contain", marginBottom: 10 },
  modalTitle: { fontSize: moderateScale(20), fontWeight: "700", color: "#000" },
  modalSubtitle: {
    fontSize: moderateScale(13),
    color: "#555",
    textAlign: "center",
    marginVertical: scale(10),
    paddingHorizontal: scale(10),
  },
  btnRow: { flexDirection: "row", gap:scale(20), width: "100%" },
  doneBtn: {
    flex: 1,
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(8),
    alignItems: "center",
    // marginHorizontal: scale(4),
  },
  doneBtnText: { color: "#fff", fontWeight: "700" },
  outlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#C19945",
    paddingVertical: verticalScale(7),
    borderRadius: moderateScale(8),
    alignItems: "center",
    marginHorizontal: scale(4),
  },
  outlineBtnText: { color: "#C19945", fontWeight:"500"},

});

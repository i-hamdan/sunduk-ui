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
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MPINLOCKimg from "../../assets/MPINLOCKimg.png";
import { AppContext } from "../ContextApi";
// import { XCircle } from "lucide-react-native"; //  icon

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
  const [loading, setLoading] = useState(false);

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
        setModalMessage("New MPIN numbers do not match");
        setModalVisible(true);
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
        const backendMsg = data?.message || "Incorrect MPIN entered";
        setModalMessage(backendMsg);
        setModalVisible(true);
        triggerShake();
        setPin("");
        return;
      }

      setOldPin(oldEnteredPin);
      setPin("");
      setPhase("new");
    } catch (error) {
      console.error("Verify MPIN Error:", error);
      setModalMessage("Something went wrong. Try again.");
      setModalVisible(true);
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

      if (!userData?.uuid) {
        Alert.alert("Error", "User not found. Please log in again.");
        return;
      }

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
        const backendMsg = data?.message || "Invalid old MPIN";
        setModalMessage(backendMsg);
        setModalVisible(true);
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
      setModalMessage("Something went wrong. Please try again.");
      setModalVisible(true);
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
        <View
          key={i}
          style={[
            styles.dot,
            i < value.length ? styles.dotFilled : styles.dotEmpty,
          ]}
        />
      );
    }
    return (
      <Animated.View
        style={[styles.dotsContainer, { transform: [{ translateX: shakeAnim }] }]}
      >
        {dots}
      </Animated.View>
    );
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
              return;
            }
            if (phase === "new") {
              setPhase("old");
              setPin("");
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
          <HugeiconsIcon
            icon={MessageQuestionIcon}
            size={scale(20)}
            color="rgba(193, 153, 69, 0.8)"
          />
        </TouchableOpacity>
      </View>

      {/* Body */}
      <View style={styles.container}>
        <View style={styles.content}>
          <Image source={MPINLOCKimg} style={styles.lockImage} resizeMode="contain" />

          <Text style={styles.title}>Change a 4 digit MPIN</Text>
          <Text style={styles.smallNote}>For secure access to your wallet</Text>

          {renderDots(pin)}

          <Text style={styles.dynamicCaption}>{getCaption()}</Text>

          {phase === "old" && (
            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotMpinScreen")}
              style={{
                alignSelf: "flex-end",
                marginRight: scale(12),
                marginTop: verticalScale(40),
              }}
            >
              <Text style={styles.forgotText}>Forgot MPIN ?</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.continueBtn,
              { opacity: pin.length === 4 ? 1 : 0.4 },
            ]}
            onPress={handleContinue}
            disabled={pin.length !== 4 || loading}
            activeOpacity={0.7}
          >
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>

          {loading && (
            <ActivityIndicator size="large" color="#C19945" style={{ marginVertical: 12 }} />
          )}
        </View>

        {/* Custom Keypad */}
        <View style={styles.keypadContainer}>
          {keypadKeys.map((row, rIdx) => (
            <View key={rIdx} style={styles.keypadRow}>
              {row.map((key) => {
                const isDel = key === "del";
                const isEmpty = key === "emp";

                return (
                  <TouchableOpacity
                    key={key + rIdx}
                    style={[
                      styles.keyCell,
                      { backgroundColor: isEmpty ? "transparent" : "#fff" },
                    ]}
                    onPress={() => handleKeyPress(key)}
                    disabled={isEmpty}
                  >
                    {isDel ? (
                      <Text style={styles.keyText}>⌫</Text>
                    ) : !isEmpty ? (
                      <>
                        <Text style={styles.keyText}>{key}</Text>
                        <Text style={styles.keySubText}>{keyLetters[key]}</Text>
                      </>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* <XCircle size={60} color="#D31212" style={{ marginBottom: 10 }} /> */}
            <Text style={styles.modalTitle}>Incorrect MPIN</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>

            {modalMessage?.toLowerCase().includes("locked") ||
            modalMessage?.toLowerCase().includes("blocked") ||
            modalMessage?.toLowerCase().includes("too many") ? (
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#f4f0e6" }]}
                  onPress={() => {
                    setModalVisible(false);
                    navigation.navigate("ForgotMpinScreen");
                  }}
                >
                  <Text style={[styles.modalBtnText, { color: "#C19945" }]}>
                    Forgot MPIN ?
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#C19945" }]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#C19945" }]}
                  onPress={() => {
                    setModalVisible(false);
                    setPin("");
                  }}
                >
                  <Text style={styles.modalBtnText}>Retry</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#f4f0e6" }]}
                  onPress={() => {
                    setModalVisible(false);
                    navigation.navigate("ForgotMpinScreen");
                  }}
                >
                  <Text style={[styles.modalBtnText, { color: "#C19945" }]}>
                    Forgot MPIN ?
                  </Text>
                </TouchableOpacity>
              </View>
            )}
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
    paddingHorizontal: scale(10),
    backgroundColor: "#fff",
    elevation: 5,
  },
  backBtn: { width: scale(20), height: scale(36), justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: RFValue(19), fontWeight: "500", color: "#C19945" },
  content: { paddingHorizontal: scale(24), alignItems: "center" },
  lockImage: { width: scale(64), height: scale(64), marginVertical: verticalScale(12) },
  title: { fontSize: RFValue(18), fontWeight: "600", color: "#222" },
  smallNote: { fontSize: RFValue(10), color: "#6C7278", marginVertical: verticalScale(8) },
  dotsContainer: { flexDirection: "row", marginVertical: verticalScale(12) },
  dot: { width: scale(20), height: scale(20), borderRadius: scale(10), marginHorizontal: scale(8), borderWidth: 1, borderColor: "#d4c7b0" },
  dotEmpty: { backgroundColor: "#fff" },
  dotFilled: { backgroundColor: "#d4a95f" },
  dynamicCaption: { fontSize: RFValue(10), color: "#6C7278", marginBottom: verticalScale(8), fontWeight: "500" },
  continueBtn: {
    backgroundColor: "#c79b4b",
    marginTop: verticalScale(20),
    width: width - scale(65),
    height: verticalScale(44),
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },
  continueText: { color: "#fff", fontWeight: "600", fontSize: RFValue(14) },
  forgotText: { fontSize: RFValue(10), color: "black", textAlign: "center", fontWeight: "500" },
  keypadContainer: {
    backgroundColor: "rgba(255, 244, 228, 0.91)",
    paddingBottom: verticalScale(4),
  },
  keypadRow: { flexDirection: "row", justifyContent: "space-around", paddingVertical: verticalScale(4) },
  keyCell: {
    width: (width - scale(29)) / 3,
    height: verticalScale(52),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: scale(9),
  },
  keyText: { fontSize: RFValue(20), color: "black" },
  keySubText: { fontSize: RFValue(8), color: "black", marginTop: scale(-4) },
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: "80%", backgroundColor: "#fff", borderRadius: 12, alignItems: "center", paddingVertical: 25, paddingHorizontal: 15, elevation: 8 },
  modalTitle: { fontSize: RFValue(16), fontWeight: "700", color: "#D31212", marginBottom: 6 },
  modalMessage: { textAlign: "center", fontSize: RFValue(12), color: "#444", marginBottom: 16 },
  modalButtons: { flexDirection: "row", justifyContent: "space-between", width: "100%", paddingHorizontal: 10 },
  modalBtn: { flex: 1, marginHorizontal: 5, paddingVertical: 10, borderRadius: 6, alignItems: "center" },
  modalBtnText: { color: "#fff", fontSize: RFValue(12), fontWeight: "600" },
});

import React, { useState, useRef, useContext, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Image,
  Animated,
  Modal,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppContext } from "../ContextApi";
import MPINLOCKimg from "../../assets/MPINLOCKimg.png";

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

export default function ResetMpinScreen() {
  const navigation = useNavigation();
  const { BACKEND_URL, ShowMPINSuccess } = useContext(AppContext);

  const [phase, setPhase] = useState("new");
  const [newPin, setNewPin] = useState("");
  const [pin, setPin] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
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

  const handleKeyPress = (key) => {
    setErrorText("");
    if (key === "del") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (key === "emp" || pin.length >= 4) return;
    setPin((p) => p + key);
  };

  const handleContinue = async () => {
    setErrorText("");

    if (phase === "new") {
      if (pin.length !== 4) {
        setErrorText("Enter a 4 digit MPIN");
        return;
      }
      setNewPin(pin);
      setPin("");
      setPhase("confirm");
      return;
    }

    if (phase === "confirm") {
      if (pin.length !== 4) {
        setErrorText("Enter the MPIN again");
        return;
      }
      if (pin !== newPin) {
        setErrorText("MPIN numbers do not match");
        triggerShake();
        setPin("");
        return;
      }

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
            newMpin: pin,
            mpinRequestType: "FORGOT_MPIN_RESET",
          }),
        });

        const data = await res.json();
        if (!res.ok || data?.status === "FAIL") {
          setErrorText(data?.message || "Unable to reset MPIN");
          triggerShake();
          return;
        }

      
      ShowMPINSuccess({ 
        name:data?.message,
        title:data?.title 

      });
        setModalVisible(true);

        setTimeout(() => {
          setModalVisible(false);
          navigation.navigate("MainTabs", { screen: "Home" });
        }, 1600);
      } catch (err) {
        setErrorText("Something went wrong. Try again.");
        triggerShake();
      } finally {
        setLoading(false);
      }
    }
  };

  const getCaption = () =>
    phase === "new" ? "Enter new 4 digit MPIN" : "Confirm new MPIN";

  const renderDots = (value) => (
    <Animated.View
      style={[styles.dotsContainer, { transform: [{ translateX: shakeAnim }] }]}
    >
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i < value.length ? styles.dotFilled : styles.dotEmpty,
          ]}
        />
      ))}
    </Animated.View>
  );
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f6f2" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reset MPIN</Text>
        <View style={{ width: scale(26) }} />
      </View>

      {/* Body */}
      <View style={styles.container}>
        <View style={styles.content}>
          <Image source={MPINLOCKimg} style={styles.lockImage} resizeMode="contain" />

          <Text style={styles.title}>
           Reset a 4 digit MPIN
          </Text>
          <Text style={styles.smallNote}>For secure access to your wallet</Text>

          {renderDots(pin)}

          {errorText ? (
            <Text style={styles.errorText}>{errorText}</Text>
          ) : (
            <Text style={styles.caption}>{getCaption()}</Text>
          )}

          {loading ? (
            <ActivityIndicator size="large" color="#C19945" style={{ marginVertical: 12 }} />
          ) : (
            <TouchableOpacity
              style={[styles.primaryButton, { opacity: pin.length === 4 ? 1 : 0.8 }]}
              onPress={handleContinue}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>
                {phase === "new" ? "Continue" : "Confirm"}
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
                            <Text style={styles.keySubText}>
                              {keyLetters[key] || ""}
                            </Text>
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

      {/* Success Modal */}
      {/* <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalWrap}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>MPIN Reset Successfully</Text>
          </View>
        </View>
      </Modal> */}
    </SafeAreaView>
  );
}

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
  backBtn: {
    width: scale(36),
    height: scale(36),
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: RFValue(19),
    fontWeight: "500",
    color: "rgba(193, 153, 69, 1)",
    marginLeft: scale(36),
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
  errorText: {
    color: "rgba(213, 18, 18, 1)",
    marginBottom: verticalScale(20),
    fontSize: RFValue(13),
    fontWeight: "500",
  },
  caption: { fontSize: RFValue(12), color: "#555", marginTop: verticalScale(6) },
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
  modalWrap: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  modalText: { fontSize: RFValue(16), fontWeight: "700", color: "#333" },
});

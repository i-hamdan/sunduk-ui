import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Platform,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { AppContext } from "../ContextApi"
import MPINLOCKimg from "../../assets/MPINLOCKimg.png";
import axios from "axios";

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

export default function AuthMPINScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { BACKEND_URL, showSuccess, userData } = useContext(AppContext);

  const {
    uuid,
    amount,
    sourceWalletId,
    targetWalletId,
    potName,
    targetWalletName,
    sourcePotImg,
    targetWalletImg,
    remark,
  } = route.params || {};

  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  const handleKeyPress = (k) => {
    setErrorText("");
    if (k === "del") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (k === "emp" || pin.length >= 4) return;
    setPin((p) => p + k);
  };

  const handleVerify = async () => {
    if (pin.length !== 4) {
      setErrorText("Please enter your 4-digit MPIN");
      return;
    }

    // if (!sourceWalletId || !targetWalletId || !uuid) {
    //   Alert.alert("Error", "Missing transfer details. Please try again.");
    //   return;
    // }

    try {
      setLoading(true);

      // Verify MPIN with backend for USER_DETAILS request
      if (route.params?.requestType === "USER_DETAILS") {
        try {
          const payload = {
            uuid: userData.uuid,
            mpin: pin,
            userRequestType: "USER_DETAILS",
          };

          console.log("Payload for MPIN verification:", payload);
          // Axios POST request
          const res = await axios.post(
            `${BACKEND_URL}/api/sunduk-service/user`,
            payload,
            {
              headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
              },
            }
          );
          console.log("Response from MPIN verification:", res.data);

          if (res.data) {
            // Verified MPIN and got user info
            navigation.replace("PersonalInfo", {
              mpinVerified: true,
              userData: res.data,
            });
          } else {
            setErrorText(res.data?.message || "Invalid MPIN");
            Alert.alert("Error", res.data?.message || "Invalid MPIN");
          }
        } catch (error) {
          console.error("Error verifying MPIN:", error.response?.data?.message || error.message);
          setErrorText(  error.response?.data?.message);
        }
      } 
      // Verify MPIN with backend for VERIFY_MPIN request
      else if (route.params?.requestType === "VERIFY_MPIN") {

        try{
           const payload = {
          uuid: userData.uuid,
          mpin: pin,
          userRequestType: "VERIFY_MPIN",
        };

        const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/user`, payload,
          {
            headers: {
              "Content-Type": "application/json",
              "ngrok-skip-browser-warning": "true",
            },
          }
        );

        if (res.data) {
          if (route.params?.onSuccess) {
            route.params.onSuccess();
          }
          navigation.goBack(); 
        } else {
          setErrorText(res.data?.message || "Invalid MPIN");
          // Alert.alert("Error", res.data?.message || "Invalid MPIN");
          console.error("Error:", response);
        }
      }
      catch (error) {
        console.log("for MPIN verification:", error.response?.data?.message);
        setErrorText(error.response?.data?.message);
      }

    }
      // Handle money transfer request
      else {

        const payload = {
          uuid: uuid,
          requestType: "TRANSFER_MONEY",
          amount: String(amount),
          sourceWalletId: sourceWalletId,
          targetWalletId: targetWalletId,
          mpin: pin,
          remark:
            remark ||
            `Transfer from ${potName || "Pot"} to ${targetWalletName || "Wallet"
            }`,
        };

        const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        const transactionDetails = {
          amount: amount,
          name: potName || "Pot",
          transactionGroupId: data.transactionGroupId,
          date: new Date().toLocaleString(),
          rightsideLabel: potName,
          rightsideImage: sourcePotImg,
          rightsideId: sourceWalletId,
          leftsideLabel: targetWalletName,
          leftsideImage: targetWalletImg,
          leftsideId: targetWalletId,
          walletId: sourceWalletId,
          moneytransfertype: "Withdrawal",
          paymentMethod: "Internal",
          remark: remark || payload.remark,
        };

        if (response.ok && (data.success || data.status === "SUCCESS")) {
          showSuccess({
            ...transactionDetails,
            message: "Transfer Successful",
          });
          navigation.navigate("MainTabs");
        } else {
          // show only text, not modal
          setErrorText("Invalid MPIN");
        }
      }
    } catch (error) {
      console.error("Transfer error:", error);
      Alert.alert("Error", "Network error. Please try again later.");
    } finally {
      setPin("");
      setLoading(false);
    }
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
    return <View style={styles.dotsContainer}>{dots}</View>;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f6f2" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="black" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Authorize MPIN</Text>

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
          <Image
            source={MPINLOCKimg}
            style={styles.lockImage}
            resizeMode="contain"
          />

          <Text style={styles.title}>Enter your MPIN</Text>
          <Text style={styles.smallNote}>
            Please enter your 4-digit MPIN to authorize this transaction
          </Text>

          {renderDots(pin)}

          {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#C19945"
              style={{ marginVertical: 12 }}
            />
          ) : (
            <TouchableOpacity
              style={[
                styles.primaryButton,
                { opacity: pin.length === 4 ? 1 : 0.8 },
              ]}
              activeOpacity={0.8}
              onPress={handleVerify}
            >
              <Text style={styles.primaryButtonText}>Authorize</Text>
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
});

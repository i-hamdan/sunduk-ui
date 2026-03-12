import React, {useState, useContext, useEffect, useRef} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  Animated,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useNavigation, useRoute} from "@react-navigation/native";
import {scale, verticalScale, moderateScale} from "react-native-size-matters";
import {RFValue} from "react-native-responsive-fontsize";
import {AppContext} from "../ContextApi";
import eventBus from "../../src/utils/eventBus"; // adjust path if needed
import axios from "axios";

import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

//   Remote Images (VPS / Nginx)
// NOTE: agar import path mismatch ho to apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';

const {width} = Dimensions.get("window");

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

const GOLD = "#C19945";

export default function AuthMPINScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    BACKEND_URL,
    showSuccess,
    setcamefromchatscreen,
    userData,
    WithdrawalDepositCheck,
  } = useContext(AppContext);

  const {
    uuid,
    sourceWalletId,
    targetWalletId,
    potName,
    targetWalletName,
    sourcePotImg,
    amount,
    remark,
    walletId,
    Name,
    Img,
    date,
    moneytransfertype,
    paymentMethod,
    recipientUpiId,

    // target
    leftsideLabel,
    leftsideImage,
    leftsideId,
    // source
    rightsideLabel,
    rightsideImage,
    rightsideId,

    fromChat,
    senderId,
    receiverId,
    tempId,
    receiverName,
    receiverImg,
    sourcePotName,
    paymentTag,

    // for chat reminder
    selectedReminderId,
    setSelectedReminderId,

    // NEW: Global Pot params
    fromGlobalPot,
    globalPotId,
    globalPotName,
    isAnonymous,
    originalAmount,
    tipAmount,
    tipPercentage,
    potImage,

  } = route.params || {};

  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  // 🔐 modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  // 🔄 scale animation for modal
  const scaleAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (modalVisible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [modalVisible, scaleAnim]);

  //   VPS images
  const lockImageSource = {uri: IMAGES.mpinlockimg};
  const failedImageSource = {uri: IMAGES.addpotimages.failedRemovebgPreview};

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

    try {
      setLoading(true);

  // ================== 🆕 GLOBAL POT CONTRIBUTION ==================
      if (fromGlobalPot && senderId && globalPotId) {
        console.log("📦 Processing Global Pot Contribution...");
        
        try {
          // Create FormData for global pot contribution
          const formData = new FormData();
          formData.append("userContributorId", senderId);
          formData.append("globalPotRequestType", "ADD_CONTRIBUTOR");
          formData.append("globalPotId", globalPotId);
          formData.append("amountContributed", String(amount));
          formData.append("sourceWalletId", sourceWalletId);
          formData.append("isAnonymous", String(isAnonymous || false));
          formData.append("paymentTag", String(paymentTag || ""));
          formData.append("mpin", pin); // 🔐 Include MPIN for verification

          console.log("📤 Global Pot Contribution Payload:");
          formData._parts?.forEach((p) => {
            console.log(` → ${p[0]} :`, p[1]);
          });

          const response = await axios.post(
            `${BACKEND_URL}/api/sunduk-service/global-pot`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }
          );

          console.log("   Global Pot Contribution Response:", response.data);

          const result = response.data;
          const success = response.status === 200 || response.status === 201;

          // Build enriched data for event
          const enrichedData = {
            transactionId: result?.transactionId || tempId,
            amount: amount,
            originalAmount: originalAmount,
            tipAmount: tipAmount,
            fromWallet: sourcePotName || "Wallet",
            fromWalletId: sourceWalletId,
            toWallet: globalPotName,
            toWalletId: globalPotId,
            paymentMethod: "UPI",
            status: success ? "SUCCESS" : "FAILED",
            dateTime: new Date().toISOString(),
            isAnonymous: isAnonymous,
            paymentTag: paymentTag,
          };

          // Emit event to notify GlobalPotChatScreen
          eventBus.emit("GLOBAL_POT_TX_UPDATE", {
            tempId,
            success,
            enrichedData,
          });

          if (success) {
            // Show success screen
            const transactionDetails = {
              amount: amount,
              name: globalPotName,
              transactionGroupId: result?.transactionId || tempId,
              date: new Date().toLocaleString(),
              rightsideLabel: sourcePotName || "Wallet",
              rightsideImage: sourcePotImg || null,
              rightsideId: sourceWalletId,
              leftsideLabel: globalPotName,
              leftsideImage: potImage || null,
              leftsideId: globalPotId,
              walletId: sourceWalletId,
              moneytransfertype: "Contribution",
              paymentMethod: "Global Pot",
              remark: paymentTag || `Contributed to ${globalPotName}`,
            };

            showSuccess({
              ...transactionDetails,
              message: "Contribution Successful",
            });

            navigation.goBack();
            return;
          } else {
            Alert.alert(
              "Contribution Failed",
              result?.message || "Transaction failed. Please try again."
            );
            return;
          }
        } catch (error) {
          console.error("❌ Global Pot Contribution Error:", error);

          // Check for MPIN errors
          const errorMessage = error.response?.data?.message?.toLowerCase() || "";
          
          if (
            errorMessage.includes("blocked") ||
            errorMessage.includes("locked") ||
            errorMessage.includes("incorrect") ||
            errorMessage.includes("mpin")
          ) {
            setModalMessage(
              error.response?.data?.message || "Invalid MPIN. Please try again."
            );
            setModalVisible(true);
          } else {
            Alert.alert(
              "Error",
              error.response?.data?.message || "Contribution failed. Please try again."
            );
          }

          // Emit failure event
          eventBus.emit("GLOBAL_POT_TX_UPDATE", {
            tempId,
            success: false,
            enrichedData: {
              amount,
              status: "FAILED",
              dateTime: new Date().toISOString(),
            },
          });

          setPin("");
          return;
        }
      }


      // ---------------- Chat-initiated transfer ----------------
      if (fromChat && senderId && receiverId && tempId) {
        let payload = null;

        if (recipientUpiId) {
          payload = {
            uuid: senderId,
            amount: String(amount),
            paymentMethod: "UPI",
            requestType: "TRANSFER_MONEY",
            mpin: pin,
            recipientUpiId: recipientUpiId,
            paymentTag,
          };
        } else {
          payload = {
            senderId,
            receiverId,
            amount: String(amount),
            sourceWalletId,
            paymentMethod: "PHONE_NUMBER",
            requestType: "TRANSFER_MONEY",
            mpin: pin,
            remark: remark || `Chat transfer of ${amount}`,
            paymentTag,
            reminderId: selectedReminderId || null,
          };
        }

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify(payload),
        });

        const result = await res.json();
        const success = res.ok;

        const txData =
          result?.transactionHistory?.[0] || result?.data || result || {};

        // Decide payment method text
        let paymentText = null;
        if (txData.transactionLevel === "EXTERNAL") {
          if (txData.paymentMethod === "PHONE_NUMBER") paymentText = "Mobile";
          else if (txData.paymentMethod === "CARD") paymentText = "Card";
          else paymentText = txData.paymentMethod;
        } else {
          paymentText = "Internal";
        }

        //   avoid crash if function not passed
        if (typeof setSelectedReminderId === "function") {
          setSelectedReminderId(null);
        }

        const enrichedData = {
          transactionId: txData.transactionId || result?.transactionGroupId || null,
          transactionType: txData.transactionType || "DEBIT",
          amount: txData.amount?.toString() || String(amount),
          fromWallet: txData.fromWallet || sourcePotName || "You",
          fromWalletId: txData.fromWalletId || sourceWalletId,
          fromWalletIcon: txData.fromWalletIcon || sourcePotImg || null,
          toWallet: txData.toWallet || receiverName || receiverId,
          toWalletId: txData.toWalletId || receiverId,
          toWalletIcon: txData.toWalletIcon || receiverImg || null,
          paymentMethod: paymentText || "PHONE",
          status: txData.status || (success ? "SUCCESS" : "FAILED"),
          date: txData.date || new Date().toLocaleDateString(),
          dateTime: txData.dateTime || new Date().toISOString(),
          description: txData.description || remark || "Chat transfer",
          raw: txData,
          paymentTag: txData.paymentTag || null,
        };

        // notify chat screen to update the pending bubble
        eventBus.emit("CHAT_TX_UPDATE", {tempId, success, enrichedData});

        if (success) {
          setcamefromchatscreen(true);

          const transactionDetails = {
            amount: amount,
            name: receiverName || receiverId,
            transactionGroupId: result?.transactionGroupId || enrichedData.transactionId,
            date: txData.dateTime || new Date().toLocaleString(),
            rightsideLabel: sourcePotName || "Pot",
            rightsideImage: sourcePotImg || null,
            rightsideId: sourceWalletId,
            leftsideLabel: receiverName || receiverId,
            leftsideImage: receiverImg || null,
            leftsideId: receiverId,
            walletId: sourceWalletId,
            moneytransfertype: "Withdrawal",
            paymentMethod: paymentText || "PHONE",
            remark: txData.paymentTag || null,
          };

          showSuccess({
            ...transactionDetails,
            message: "Transfer Successful",
          });

          navigation.goBack();
          return;
        } else {
          Alert.alert("Transfer Failed", result?.message || "Transaction failed");
          return;
        }
      }

      // ---------------- USER_DETAILS MPIN verify ----------------
      if (route.params?.requestType === "USER_DETAILS") {
        try {
          const payload = {
            uuid: userData?.uuid,
            mpin: pin,
            userRequestType: "USER_DETAILS",
          };

          console.log("Verifying MPIN with payload:", payload);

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

          console.log("MPIN verification response:", res.data);

          if (res.data) {
            navigation.replace("PersonalInfo", {
              mpinVerified: true,
              userData: res.data,
            });
          } else {
            console.log("Invalid MPIN response else block:", res.data?.message);
            setErrorText(res.data?.message );
            Alert.alert("Error", res.data?.message || "Invalid MPIN");
          }
        } catch (error) {
          console.error(
            "Error verifying MPIN:",
            error.response?.data?.message || error.message
          );
          console.log("Full error object:", error.response?.data?.message);
          setErrorText(error.response?.data?.message);
        } finally {
          setPin("");
          setLoading(false);
        }
        return;
      }

      // ---------------- VERIFY_MPIN request ----------------
      if (route.params?.requestType === "VERIFY_MPIN") {
        try {
          const payload = {
            uuid: userData?.uuid,
            mpin: pin,
            userRequestType: "VERIFY_MPIN",
          };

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

          if (res.data) {
            if (route.params?.onSuccess) route.params.onSuccess();
            navigation.goBack();
          } else {
            setErrorText(res.data?.message || "Invalid MPIN");
            console.error("Invalid MPIN response");
          }
        } catch (error) {
          console.log("for MPIN verification:", error.response?.data?.message);
          setErrorText(error.response?.data?.message || "Invalid MPIN");
        } finally {
          setPin("");
          setLoading(false);
        }
        return;
      }

      // ---------------- Normal Transfer (non-chat) ----------------
      const payload = {
        uuid: uuid,
        requestType: "TRANSFER_MONEY",
        amount: String(amount),
        sourceWalletId: sourceWalletId,
        targetWalletId: targetWalletId,
        mpin: pin,
        remark:
          remark ||
          `Transfer from ${potName || "Pot"} to ${targetWalletName || "Wallet"}`,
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
      const message = data?.message?.toLowerCase() || "";

      if (!response.ok || data?.status === "FAIL") {
        if (
          message.includes("blocked") ||
          message.includes("locked") ||
          message.includes("incorrect")
        ) {
          setModalMessage(data?.message || "Your MPIN is locked temporarily.");
          setModalVisible(true);
        } else {
          setErrorText(data?.message || "Invalid MPIN");
        }
        setPin("");
        return;
      }

      const transactionDetails = {
        amount,
        remark,
        walletId,
        name: Name,
        img: Img,
        date,
        transactionGroupId:
          WithdrawalDepositCheck.current === "Deposit"
            ? data.targetTransactionId
            : data.sourceTransactionId,
        moneytransfertype,
        paymentMethod,
        // target
        leftsideLabel,
        leftsideImage,
        leftsideId,
        // source
        rightsideLabel,
        rightsideImage,
        rightsideId,
      };

      showSuccess({
        ...transactionDetails,
        message: "Transfer Successful",
      });

      navigation.goBack();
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
          style={[styles.dot, i < value.length ? styles.dotFilled : styles.dotEmpty]}
        />
      );
    }
    return <View style={styles.dotsContainer}>{dots}</View>;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f6f2" />

      {/* Header */}
      <CommonHeader
        title="Authorize MPIN"
        navigation={navigation}
        rightIconPress={() => navigation.navigate("FilterScreen")}
      />

      {/* Body */}
      <View style={styles.container}>
        <View style={styles.content}>
          <Image source={lockImageSource} style={styles.lockImage} resizeMode="contain" />

          <Text style={styles.title}>Enter your MPIN</Text>
          <Text style={styles.smallNote}>
            Please enter your 4-digit MPIN to authorize this transaction
          </Text>

          {renderDots(pin)}

          {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

          {loading ? (
            <ActivityIndicator size="large" color={GOLD} style={{marginVertical: 12}} />
          ) : (
            <TouchableOpacity
              style={[styles.primaryButton, {opacity: pin.length === 4 ? 1 : 0.8}]}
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
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.overlay}>
          <Animated.View style={[styles.modalBox, {transform: [{scale: scaleAnim}]}]}>
            <Image source={failedImageSource} style={styles.modalImage} />
            <Text style={styles.modalTitle}>Incorrect MPIN</Text>
            <Text style={styles.modalSubtitle}>{modalMessage}</Text>

            <View style={styles.btnRow}>
              {String(modalMessage || "").toLowerCase().includes("attempt") ? (
                <>
                  <TouchableOpacity
                    style={styles.doneBtn}
                    onPress={() => {
                      setModalVisible(false);
                      setPin("");
                      setErrorText("");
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
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: "#fff"},
  container: {flex: 1, marginTop: scale(20)},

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

  dotEmpty: {backgroundColor: "#fff"},
  dotFilled: {backgroundColor: "#d4a95f", borderColor: "#d4a95f"},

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

  keyCellWrap: {position: "relative", overflow: "hidden"},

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

  keyText: {fontSize: RFValue(20), color: "black", marginBottom: scale(1)},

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

  // 🔐 Modal styling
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

  modalImage: {
    width: scale(75),
    height: scale(75),
    resizeMode: "contain",
    marginBottom: 10,
  },

  modalTitle: {fontSize: moderateScale(20), fontWeight: "700", color: "#000"},

  modalSubtitle: {
    fontSize: moderateScale(13),
    color: "#555",
    textAlign: "center",
    marginVertical: scale(10),
    paddingHorizontal: scale(10),
  },

  btnRow: {flexDirection: "row", gap: scale(20), width: "100%"},

  doneBtn: {
    flex: 1,
    backgroundColor: GOLD,
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },

  doneBtnText: {color: "#fff", fontWeight: "700"},

  outlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: GOLD,
    paddingVertical: verticalScale(7),
    borderRadius: moderateScale(8),
    alignItems: "center",
    marginHorizontal: scale(4),
  },

  outlineBtnText: {color: GOLD, fontWeight: "500"},
});
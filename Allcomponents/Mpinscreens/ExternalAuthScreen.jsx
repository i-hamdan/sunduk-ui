import React, { useState, useContext, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Image,
  ActivityIndicator,
  Modal,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { WebView } from "react-native-webview";
import { Linking } from "react-native";
import CookieManager from "@react-native-cookies/cookies";
import axios from "axios";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { AppContext } from "../../Allcomponents/ContextApi";
import MPINLOCKimg from "../../assets/MPINLOCKimg.png";
import { SafeAreaView } from "react-native-safe-area-context";
import PayMoneyModal from "../WithdrawalModal/Extcardpaymoney";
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

const ExternalAuthMPIN = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { BACKEND_URL, showSuccess, showFailed, WithdrawalDepositCheck } = useContext(AppContext);
  const {
    uuid,
    amount,
    remark,                    // Include remark if needed in success context
    walletId,
    Name,
    Img,
    date,   // 👈 use formatted date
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
    cameFromHome,
    pot,
  } = route.params || {};

  const [pin, setPin] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [stripeUrl, setStripeUrl] = useState("");
  const [showWebView, setShowWebView] = useState(false);

  // 🟡 Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handleKeyPress = (k) => {
    setErrorText("");
    if (k === "del") return setPin((p) => p.slice(0, -1));
    if (k === "emp" || pin.length >= 4) return;
    setPin((p) => p + k);
  };

  const handleVerify = async () => {
    if (pin.length !== 4) {
      setErrorText("Please enter your 4-digit MPIN");
      return;
    }

    if (!uuid || !amount || !pot?.id) {
      Alert.alert("Error", "Missing payment details.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        uuid,
        requestType: "TRANSFER_MONEY",
        amount: Number(amount),
        sourceWalletId: pot.id,
        remark: remark || `Payment to external via card`,
        targetWalletId: "wallet123",
        mpin: pin,
        paymentMethod,
      };

      const response = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, {
        withCredentials: true,
      });

      const cookies = await CookieManager.get(BACKEND_URL);
      const stripe = cookies?.stripe_checkout_url?.value;

      // 🛑 Handle FAIL or incorrect/locked MPIN
      const msg = response.data?.message?.toLowerCase() || "";

      if (
        response.data?.status === "FAILED" ||
        msg.includes("incorrect") ||
        msg.includes("locked") ||
        msg.includes("blocked")
      ) {
        setModalMessage(response.data?.message || "Incorrect MPIN entered");
        setModalVisible(true);
        setPin("");
        setLoading(false); // 🛑 Stop loader when MPIN is wrong
        return;
      }

      if (stripe) {
        setStripeUrl(stripe);
        setShowWebView(true);
      } else {
        Alert.alert("Error", "Stripe URL not found.");
      }
    } catch (error) {
      console.error("ExternalAuthMPIN Error:", error);

      const backendMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Something went wrong. Please try again later.";

      setModalMessage(backendMsg);
      setModalVisible(true);
      setLoading(false); // 🛑 Stop loader on backend or network error
    }

  };

  // same deep link code here (unchanged)
  // ...


  // 🔗 Handle deep link from Stripe
  const handleDeepLink = useCallback(
    async (url) => {
      const isSuccess = url.startsWith("islamicbank://payment-success");
      const isFailed = url.startsWith("islamicbank://payment-failed");

      if (!isSuccess && !isFailed) return;
      setShowWebView(false);

      try {
        const payload = {
          uuid,
          requestType: "FETCH_TRANSACTIONS",
          page: "0",
          size: "1",
          sortBy: "dateTime",
          sortDirection: "desc",
        };
        const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
        const latest = res.data?.transactionHistory?.[0];
        console.log(latest, "latestttttttttttttttttttttttttttt")

        if (latest) {
          const formatted = {
            amount,
            remark,
            walletId,
            name: Name,
            img: Img,
            date,
            transactionGroupId: latest.transactionId || "No transactionId",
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
            cameFromHome,
          };

          if (isSuccess) showSuccess(formatted, pot);
          if (isFailed) showFailed(formatted, pot);
        }
      } catch (error) {
        console.error("DeepLink Error:", error);
      } finally {
        setPin("");
        navigation.goBack();
      }
    },
    [uuid, pot, cameFromHome]
  );

  useEffect(() => {
    const subscription = Linking.addEventListener("url", (event) => handleDeepLink(event.url));
    Linking.getInitialURL().then((url) => url && handleDeepLink(url));
    return () => subscription.remove();
  }, [handleDeepLink]);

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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="black" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Authorize MPIN</Text>

        <TouchableOpacity style={{ marginRight: scale(10) }}>
          <HugeiconsIcon icon={MessageQuestionIcon} size={scale(20)} color="rgba(193,153,69,0.8)" />
        </TouchableOpacity>
      </View>

      {/* Body */}
      <View style={styles.container}>
        <View style={styles.content}>
          <Image source={MPINLOCKimg} style={styles.lockImage} resizeMode="contain" />
          <Text style={styles.title}>Enter your MPIN</Text>
          <Text style={styles.smallNote}>Please enter your 4-digit MPIN to authorize payment</Text>

          {renderDots(pin)}

          {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

          {loading ? (
            <ActivityIndicator size="large" color="#C19945" style={{ marginVertical: 12 }} />
          ) : (
            <TouchableOpacity
              style={[styles.primaryButton, { opacity: pin.length === 4 ? 1 : 0.8 }]}
              onPress={handleVerify}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Authorize & Continue</Text>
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
                            ? "rgba(255,244,228,1)"
                            : "rgba(137,138,141,1)",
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

      {/* Stripe WebView */}
      {showWebView && stripeUrl && (
        <Modal visible={showWebView} animationType="slide" onRequestClose={() => setShowWebView(false)}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", padding: 15, backgroundColor: "#f8f8f8" }}>
              <Text style={{ fontSize: 18, fontWeight: "bold" }}>Payment</Text>
              <TouchableOpacity onPress={() => setShowWebView(false)}>
                <Text style={{ fontSize: 18, color: "red" }}>✕</Text>
              </TouchableOpacity>
            </View>
            <WebView
              source={{ uri: stripeUrl }}
              onShouldStartLoadWithRequest={(request) => {
                if (request.url.startsWith("islamicbank://")) {
                  Linking.openURL(request.url).catch(console.error);
                  return false;
                }
                return true;
              }}
            />
          </SafeAreaView>
        </Modal>
      )}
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
};

export default ExternalAuthMPIN;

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
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    backgroundColor: "#fff",
    elevation: 5,
  },
  backBtn: { width: scale(36), height: scale(36), justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: RFValue(19), fontWeight: "500", color: "rgba(193,153,69,1)", marginLeft: scale(36) },
  content: { paddingHorizontal: scale(24), alignItems: "center" },
  lockImage: { width: scale(64), height: scale(64), marginVertical: verticalScale(12) },
  title: { fontSize: RFValue(18), fontWeight: "700", color: "#222" },
  smallNote: { fontSize: RFValue(11), color: "#666", textAlign: "center", marginVertical: verticalScale(6) },
  dotsContainer: { flexDirection: "row", marginTop: verticalScale(10), marginBottom: verticalScale(8) },
  dot: { width: scale(20), height: scale(20), borderRadius: scale(10), marginHorizontal: scale(8), borderWidth: 1, borderColor: "#d4c7b0" },
  dotEmpty: { backgroundColor: "#fff" },
  dotFilled: { backgroundColor: "#d4a95f", borderColor: "#d4a95f" },
  errorText: { color: "rgba(213,18,18,1)", marginBottom: verticalScale(20), fontSize: RFValue(13), fontWeight: "500" },
  primaryButton: {
    marginTop: verticalScale(14),
    width: width - scale(65),
    height: verticalScale(44),
    backgroundColor: GOLD,
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonText: { color: "white", fontWeight: "600", fontSize: RFValue(13) },
  keypadContainer: {
    marginTop: verticalScale(18),
    paddingHorizontal: scale(5),
    paddingVertical: scale(8),
    backgroundColor: "rgba(255,244,228,0.91)",
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
  },
  keypadRow: { flexDirection: "row", justifyContent: "space-around", paddingVertical: verticalScale(2) },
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
    color: "rgba(80,85,92,1)",
    backgroundColor: "rgba(255,244,228,1)",
    width: scale(200),
    height: scale(55),
    textAlign: "center",
    textAlignVertical: "center",
  },
  keySubText: { fontSize: RFValue(8.5), color: "black", marginTop: scale(-8) },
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
  btnRow: { flexDirection: "row", gap: scale(20), width: "100%" },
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
  outlineBtnText: { color: "#C19945", fontWeight: "500" },
});

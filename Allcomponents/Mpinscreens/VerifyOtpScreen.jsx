import React, {useState, useEffect, useContext, useRef} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Image,
  Platform,
  Modal,
  Pressable,
  TouchableWithoutFeedback,
  Keyboard,
  InteractionManager,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useNavigation, useRoute} from "@react-navigation/native";
import {scale, verticalScale} from "react-native-size-matters";
import {RFValue} from "react-native-responsive-fontsize";
import {HugeiconsIcon} from "@hugeicons/react-native";
import {MessageQuestionIcon, Cancel01Icon} from "@hugeicons/core-free-icons";

import {AppContext} from "../ContextApi";
import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

//   VPS images (local assets removed)
// NOTE: agar import path mismatch ho to apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';

export default function VerifyOtpScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const {email} = route.params || {};
  const {BACKEND_URL} = useContext(AppContext);

  const [otp, setOtp] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const inputRef = useRef(null);

  //   Remote images
  const logoSource = {uri: IMAGES.sunduqlogo};
  const successImgSource = {uri: IMAGES.addpotimages.successfull};

  useEffect(() => {
    // show confirmation modal when screen mounts
    setModalVisible(true);
  }, []);

  const focusInputSafely = (delay = 250) => {
    InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
    });

    setTimeout(() => {
      inputRef.current?.focus();
    }, delay + 100);
  };

  const closeModalAndFocusInput = () => {
    setModalVisible(false);
    focusInputSafely(300);
  };

  const handleVerify = async () => {
    setErrorText("");

    if (otp.trim().length < 4) {
      setErrorText("Please enter the 4 digit code");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/mpin`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          email,
          otp,
          mpinRequestType: "VALIDATE_OTP",
        }),
      });

      const data = await res.json();

      if (!res.ok || data?.status === "FAIL") {
        setErrorText("Invalid code. Please check your email and re-enter");
        return;
      }

      navigation.navigate("ResetMpinScreen", {email});
    } catch (err) {
      setErrorText("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setErrorText("");
    try {
      setLoading(true);
      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/mpin`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          email,
          mpinRequestType: "OTP",
        }),
      });

      const data = await res.json();
      if (!res.ok || data?.status === "FAIL") {
        setErrorText("Failed to resend code");
        return;
      }

      // show the modal again to inform user
      setModalVisible(true);
    } catch (err) {
      setErrorText("Unable to resend code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <CommonHeader navigation={navigation} title="Verify OTP" rightIcon={MessageQuestionIcon} />

      {/* Body */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <Image source={logoSource} style={styles.lockImage} resizeMode="contain" />

          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.smallNote}>
            Enter the OTP sent to your registered email or mobile number to reset your MPIN.
          </Text>

          <Text style={{color: "rgba(0, 0, 0, 0.46)", fontWeight: "500"}}>
            We sent a code to{" "}
          </Text>
          <Text style={styles.emailText}>{email}</Text>

          <View style={styles.inputRow}>
            <Text style={styles.label}>Code</Text>
            <TouchableOpacity onPress={handleResend} activeOpacity={0.8}>
              <Text style={styles.resendText}>Resend Code</Text>
            </TouchableOpacity>
          </View>

          {/* main input */}
          <View style={{position: "relative", width: "100%"}}>
            {/* Placeholder shown only when no OTP */}
            {otp.length === 0 && (
              <Text
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: verticalScale(18),
                  paddingLeft: scale(12),
                  color: "rgba(193, 153, 69, 0.6)",
                  fontSize: RFValue(13),
                  zIndex: 1,
                }}>
                Enter your 4 digit number
              </Text>
            )}

            <TextInput
              ref={inputRef}
              style={[
                styles.input,
                {
                  letterSpacing: scale(10),
                  borderColor: errorText ? "red" : "rgba(193, 153, 69, 1)",
                },
              ]}
              keyboardType="numeric"
              maxLength={4}
              value={otp}
              onChangeText={(text) => {
                setOtp(text);
                setErrorText("");
              }}
              onFocus={() => {
                if (modalVisible) {
                  setModalVisible(false);
                  focusInputSafely(300);
                }
              }}
            />
          </View>

          {errorText ? (
            <Text style={styles.errorText}>{errorText}</Text>
          ) : (
            <Text
              style={{
                color: "rgba(108, 114, 120, 1)",
                fontWeight: "500",
                marginTop: verticalScale(5),
              }}>
              Enter the code we have sent to above Email address
            </Text>
          )}

          <TouchableOpacity
            style={[styles.continueBtn, {opacity: otp ? 1 : 0.5}]}
            onPress={handleVerify}
            disabled={!otp || loading}
            activeOpacity={0.8}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.continueText}>Verify</Text>}
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        {/* overlay catches taps anywhere outside popup */}
        <Pressable style={styles.modalOverlay} onPress={closeModalAndFocusInput}>
          <View style={styles.popupContainer}>
            <Image source={successImgSource} style={styles.popupImage} resizeMode="contain" />

            <View style={styles.popupText}>
              <Text style={{fontSize: scale(14), fontWeight: "500", color: "black"}}>
                Verification Code Sent
              </Text>
              <Text style={{fontSize: scale(9), color: "black"}}>
                A verification code has been sent to your registered email.
              </Text>
            </View>

            <Pressable style={{marginBottom: scale(30)}} onPress={() => setModalVisible(false)}>
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={25}
                color="rgba(213, 18, 18, 0.8)"
                strokeWidth={3}
              />
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: "#fff"},

  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(9),
    ...Platform.select({
      ios: {shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 1},
      android: {elevation: 3},
    }),
  },

  container: {flex: 1, paddingHorizontal: scale(20)},

  lockImage: {
    width: scale(80),
    height: scale(80),
    marginTop: verticalScale(25),
  },

  title: {
    fontSize: RFValue(18),
    fontWeight: "600",
    color: "#222",
    marginTop: verticalScale(10),
  },

  smallNote: {
    fontSize: RFValue(11),
    color: "rgba(108,114,120,1)",
    marginBottom: verticalScale(10),
  },

  emailText: {
    color: "#c79b4b",
    fontWeight: "500",
    fontSize: RFValue(12),
    marginBottom: scale(16),
  },

  inputRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {color: "black", fontWeight: "500", fontSize: scale(12)},

  resendText: {
    color: "#c79b4b",
    fontWeight: "500",
    fontSize: RFValue(12),
    textDecorationLine: "underline",
  },

  input: {
    width: "100%",
    height: verticalScale(45),
    borderWidth: 1,
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    fontSize: RFValue(13),
    color: "rgba(193,153,69,1)",
    marginTop: verticalScale(6),
  },

  continueBtn: {
    backgroundColor: "#c79b4b",
    marginTop: verticalScale(35),
    height: verticalScale(44),
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },

  continueText: {color: "#fff", fontWeight: "600"},

  errorText: {
    color: "red",
    marginTop: verticalScale(8),
    fontWeight: "600",
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },

  popupContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 1)",
    paddingVertical: scale(10),
    paddingHorizontal: scale(15),
    marginBottom: scale(170),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  popupImage: {width: scale(50), height: scale(50), marginRight: scale(10)},

  popupText: {flex: 1},
});
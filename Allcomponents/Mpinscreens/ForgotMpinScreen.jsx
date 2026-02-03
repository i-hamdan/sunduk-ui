import React, {useState, useContext} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Image,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useNavigation} from "@react-navigation/native";
import {scale, verticalScale} from "react-native-size-matters";
import {RFValue} from "react-native-responsive-fontsize";
import {AppContext} from "../ContextApi";

import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

//   VPS images
// NOTE: agar import path mismatch ho to apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';

export default function ForgotMpinScreen() {
  const navigation = useNavigation();
  const {BACKEND_URL} = useContext(AppContext);

  const [email, setEmail] = useState("");
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");
  const [loading, setLoading] = useState(false);
  const [Data, setData] = useState("");

  const handleSendOtp = async () => {
    setErrorText("");
    setSuccessText("");

    if (!email.trim()) {
      setErrorText("Please enter your registered email");
      return;
    }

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
      setData(data);

      if (!res.ok || data?.status === "FAIL") {
        setErrorText(data?.message || "Failed to send verification code");
        return;
      }

      setSuccessText("Verification code sent successfully!");
      setTimeout(() => {
        navigation.navigate("VerifyOtpScreen", {email});
      }, 1000);
    } catch (err) {
      console.error("OTP send error:", err);
      setErrorText("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  //   Remote logo from VPS
  const logoSource = {uri: IMAGES.sunduqlogo};

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <CommonHeader title="Forget MPIN" navigation={navigation} />

      {/* Body */}
      <View style={styles.container}>
        <Image source={logoSource} style={styles.lockImage} resizeMode="contain" />

        <Text style={styles.title}>Forgot a 4 digit MPIN</Text>
        <Text style={styles.smallNote}>
          Enter your registered email or mobile number to reset your MPIN
        </Text>

        <Text style={styles.label}>Email</Text>

        <TextInput
          style={[
            styles.input,
            {borderColor: Data?.status === "FAIL" ? "red" : "rgba(193, 153, 69, 1)"},
          ]}
          placeholder="Enter your email"
          placeholderTextColor="rgba(193, 153, 69, 0.4)"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
        {successText ? <Text style={styles.successText}>{successText}</Text> : null}

        <TouchableOpacity
          style={[styles.continueBtn, {opacity: email ? 1 : 0.5}]}
          onPress={handleSendOtp}
          disabled={!email || loading}
          activeOpacity={0.8}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.continueText}>Send Verification Code</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: "#fff"},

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
    color: "rgba(108, 114, 120, 1)",
    fontWeight: "500",
    marginBottom: verticalScale(20),
  },

  label: {
    color: "black",
    fontWeight: "500",
    fontSize: scale(12),
  },

  input: {
    width: "100%",
    height: verticalScale(45),
    borderWidth: 1,
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    fontSize: RFValue(13),
    color: "rgba(193, 153, 69, 1)",
  },

  continueBtn: {
    backgroundColor: "#c79b4b",
    marginTop: verticalScale(40),
    width: "100%",
    height: verticalScale(44),
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },

  continueText: {color: "#fff", fontWeight: "600"},

  errorText: {
    color: "rgba(213,18,18,1)",
    marginTop: verticalScale(8),
    fontWeight: "600",
    alignSelf: "flex-start",
  },

  successText: {
    color: "green",
    marginTop: verticalScale(8),
    fontWeight: "600",
    alignSelf: "flex-start",
  },
});
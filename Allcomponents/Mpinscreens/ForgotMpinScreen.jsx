import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon,MessageQuestionIcon } from "@hugeicons/core-free-icons";
import { AppContext } from "../ContextApi";
import sunduqlogoimg from "../../assets/sunduqlogo.png";
import { data } from "autoprefixer";

export default function ForgotMpinScreen() {
  const navigation = useNavigation();
  const { BACKEND_URL } = useContext(AppContext);

  const [email, setEmail] = useState("");
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");
  const [loading, setLoading] = useState(false);
  const [Data,setData] = useState("");
 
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          mpinRequestType: "OTP",
        }),
      });

      const data = await res.json();
      console.log("OTP send response:", data);
      setData(data)
      if (!res.ok || data?.status === "FAIL") {
        setErrorText(data?.message || "Failed to send verification code");
        return;
      }

      setSuccessText("Verification code sent successfully!");
      setTimeout(() => {
        navigation.navigate("VerifyOtpScreen", { email });
      }, 1000);
    } catch (err) {
      console.error("OTP send error:", err);
      setErrorText("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="black" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Forgot MPIN</Text>
        <View style={{ width: scale(0) }} />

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
        <Image source={sunduqlogoimg} style={styles.lockImage} resizeMode="contain" />

        <Text style={styles.title}>Forgot a 4 digit MPIN</Text>
        <Text style={styles.smallNote}>Enter your registered email or mobile number to reset your  MPIN </Text>
        <Text style={{color:"black",fontWeight:"500",fontSize:scale(12)}}>Email</Text>
        <TextInput
          style={[styles.input,
   {borderColor:Data?.status === "FAIL"?"red":'rgba(193, 153, 69, 1)'}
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
          style={[styles.continueBtn, { opacity: email ? 1 : 0.5 }]}
          onPress={handleSendOtp}
          disabled={!email || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueText}>Send Verification Code</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
   header: {
     width: "100%",
     flexDirection: "row",
     justifyContent: "space-between",
     alignItems: "center",
     backgroundColor: "#fff",
     paddingHorizontal: scale(10),
     paddingVertical: verticalScale(9),
     ...Platform.select({
       ios: {
         zIndex: 10,
         shadowColor: "#000",
         shadowOffset: { width: 0, height: 1 },
         shadowOpacity: 0.1,
         shadowRadius: 1,
       },
       android: { elevation: 3 },
     }),
   },
  backBtn: { width: scale(36), height: scale(36), justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: RFValue(18), color: "#c79b4b", fontWeight: "500",marginLeft:scale(20) },
  container: { flex: 1, paddingHorizontal: scale(20) },
  lockImage: { width: scale(80), height: scale(80), marginTop: verticalScale(25) },
  title: { fontSize: RFValue(18), fontWeight: "600", color: "#222", marginTop: verticalScale(10) },
  smallNote: { fontSize: RFValue(11), color: "rgba(108, 114, 120, 1)",fontWeight:"500", marginBottom: verticalScale(20) },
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
  continueText: { color: "#fff", fontWeight: "600" },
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

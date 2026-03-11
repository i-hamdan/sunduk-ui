import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import CommonHeader from "../Allcomponents/Reuseble componenets/CommonHeader";
import { AppContext } from "./ContextApi";

const Reminderpage = () => {
  const navigation = useNavigation();
  const route = useRoute();

  //   Receive contact data safely from ChatTransactionScreen
  const { contactName: passedName, contactNumber: passedNumber } = route.params || {};

  function formatPhoneNumber(number) {
    if (!number) return "";

    // 1️⃣ Remove all spaces and non-digit characters (except +)
    let cleaned = number.replace(/\s+/g, "").replace(/[^0-9+]/g, "");

    // 2️⃣ If number does not start with '+', add +91
    if (!cleaned.startsWith("+")) {
      cleaned = "+91" + cleaned;
    }

    // 3️⃣ Handle case where number accidentally has leading zeros
    cleaned = cleaned.replace(/^(\+91)0+/, "$1");

    return cleaned;
  }




  const { BACKEND_URL } = useContext(AppContext);
  const [contactName, setContactName] = useState(passedName || "");
  const [contactNumber, setContactNumber] = useState(formatPhoneNumber(passedNumber) || "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [remark, setRemark] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [autoPayEnabled, setAutoPayEnabled] = useState(false);

  const durationOptions = ["Daily", "Weekly", "Monthly", "Yearly"];



  
  // Load saved contact only if not received from chat
  useEffect(() => {
    (async () => {
      if (!passedName && !passedNumber) {
        const saved = await AsyncStorage.getItem("selectedContact");
        if (saved) {
          const parsed = JSON.parse(saved);
          setContactName(parsed.contactName || "");
          setContactNumber(parsed.contactNumber|| "");
        }
      }
    })();
  }, [passedName, passedNumber]);

  // Persist contact info only when available
  useEffect(() => {
    if (contactName && contactNumber) {
      AsyncStorage.setItem(
        "selectedContact",
        JSON.stringify({ contactName, contactNumber })
      );
    }
  }, [contactName, contactNumber]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate.getTime() < today.getTime()) {
        Alert.alert("Invalid Date", "Please select today or a future date");
        return;
      }

      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      setDate(`${year}-${month}-${day}`);
    }
  };

  const handleSave = async () => {
    if (!date || !duration) {
      Alert.alert("Missing Fields", "Please select date and duration!");
      return;
    }

    setLoading(true);
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Authentication Error", "User data not found. Please log in.");
        return;
      }

      const reminderData = {
        requestType: "ADD_REMINDER",
        uuid,
        amount: amount || "0",
        startDate: date,
        duration: duration.toUpperCase(),
        remark: remark || "you haven't added a remark",
        contactNumber,
        contactName,
        autoPayEnabled: autoPayEnabled   
      };

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(reminderData),
      });

      const data = await res.json();

      if (res.ok && data && (data.success || data.status === "SUCCESS")) {
        navigation.goBack();
      } else {
        Alert.alert("Error", data.message || "Failed to save reminder.");
      }
    } catch (err) {
      console.error("Error saving reminder:", err);
      Alert.alert("Network Error", "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return String(name)
      .split(" ")
      .map((n) => n?.[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader title="Add Reminder" navigation={navigation} />

      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Contact info */}
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(contactName)}</Text>
            </View>
            <View>
              <Text style={styles.name}>{contactName || "Unknown Contact"}</Text>
              <Text style={styles.number}>{contactNumber || "No Number"}</Text>
            </View>
          </View>

          {/* Amount */}
          <Text style={styles.label}>
            Amount <Text style={styles.optional}>(optional)</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            placeholderTextColor="rgba(193, 153, 69, 0.3)"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            editable={!loading}
          />

          {/* Start Date */}
          <Text style={styles.label}>Start on</Text>
          <TouchableOpacity
            style={styles.inputWrapper}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
            disabled={loading}
          >
            <TextInput
              style={styles.inputBox}
              placeholder="Select your Date"
              placeholderTextColor="rgba(193, 153, 69, 0.3)"
              value={date}
              editable={false}
            />
            <HugeiconsIcon icon={Calendar03Icon} size={moderateScale(25)} color="#C19945" />
          </TouchableOpacity>

          {/* Duration */}
          <Text style={styles.label}>Duration</Text>
          <View style={styles.durationRow}>
            {durationOptions.map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.durationButton, duration === item && styles.activeDuration]}
                onPress={() => setDuration(item)}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text style={[styles.durationText, duration === item && styles.activeText]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Remark */}
          <Text style={styles.label}>
            Remark <Text style={styles.optional}>(optional)</Text>
          </Text>
          <TextInput
            style={[styles.input, { textAlignVertical: "top", height: verticalScale(80) }]}
            placeholder="Enter your remark"
            placeholderTextColor="rgba(193, 153, 69, 0.3)"
            value={remark}
            multiline
            onChangeText={setRemark}
            editable={!loading}
          />

          {/* AutoPay Checkbox */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAutoPayEnabled(!autoPayEnabled)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkboxBox, autoPayEnabled && styles.checkboxChecked]}>
              {autoPayEnabled && <Text style={styles.checkboxTick}>✓</Text>}
            </View>

            <Text style={styles.checkboxLabel}>Enable Auto-Pay</Text>
          </TouchableOpacity>

          {/* Save */}
          <TouchableOpacity
            style={[styles.saveButton, loading && { backgroundColor: "rgba(193, 153, 69, 0.5)" }]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.saveText}>{loading ? "Saving..." : "Save"}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}
    </SafeAreaView>
  );
};

export default Reminderpage;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { padding: scale(15) },
  card: {
    backgroundColor: "#fff",
    borderRadius: scale(10),
    padding: scale(15),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(15),
  },
  avatar: {
    width: scale(45),
    height: scale(45),
    borderRadius: scale(45) / 2,
    backgroundColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: RFValue(14) },
  name: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  number: { fontSize: RFValue(12), color: "#666" },
  label: {
    fontSize: RFValue(12),
    color: "#555",
    marginBottom: verticalScale(1),
    fontWeight: "500",
  },
  optional: { color: "rgba(0, 0, 0, 0.46)", fontWeight: "500" },
  input: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: scale(8),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
    fontSize: RFValue(12),
    color: "#C19945",
    marginBottom: verticalScale(15),
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    marginBottom: verticalScale(15),
    justifyContent: "space-between",
  },
  inputBox: { flex: 1, fontSize: RFValue(12), color: "#C19945" },
  durationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: verticalScale(10),
  },
  durationButton: {
    flexBasis: "31%",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: scale(8),
    paddingVertical: verticalScale(10),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(10),
  },
  activeDuration: {
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    borderColor: "#C19945",
  },
  durationText: { fontSize: RFValue(12), color: "#C19945" },
  activeText: { color: "#C19945" },
  saveButton: {
    backgroundColor: "rgba(193, 153, 69, 1)",
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    marginTop: verticalScale(10),
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: RFValue(14) },
  checkboxRow: {
  flexDirection: "row",
  alignItems: "center",
  marginBottom: verticalScale(15),
},

checkboxBox: {
  width: scale(20),
  height: scale(20),
  borderRadius: scale(5),
  borderWidth: 1.5,
  borderColor: "#C19945",
  justifyContent: "center",
  alignItems: "center",
  marginRight: scale(10),
},

checkboxChecked: {
  backgroundColor: "#C19945",
},

checkboxTick: {
  color: "#fff",
  fontSize: RFValue(14),
  fontWeight: "bold",
},

checkboxLabel: {
  fontSize: RFValue(12),
  color: "#555",
  fontWeight: "500",
},
});
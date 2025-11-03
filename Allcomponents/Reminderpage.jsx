import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
// NOTE: HugeiconsIcon import is assumed to be available
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  Calendar03Icon,
  MessageQuestionIcon,
} from "@hugeicons/core-free-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

// --- START: Configuration and Custom State ---

// You have provided the specific backend URL
const BACKEND_URL = "https://43af82641e74.ngrok-free.app"
  
// --- END: Configuration and Custom State ---

const Reminderpage = () => {
  const navigation = useNavigation();

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [remark, setRemark] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false); // Added loading state

  const durationOptions = ["Daily", "Weekly", "Monthly", "Yearly"];

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Check if selected date is today or a future date
      if (selectedDate.getTime() < today.getTime()) {
        Alert.alert("Invalid Date", "Please select today or a future date");
        return;
      }
      
      // Format date to YYYY-MM-DD string, as required by the backend (startDate)
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const formatted = `${year}-${month}-${day}`; 

      setDate(formatted);
    }
  };

  const handleSave = async () => {
    // 1. Validation
    if (!date || !duration) {
      Alert.alert("Missing Fields", "Please select date and duration!");
      return;
    }

    setLoading(true);

    try {
      // 2. Fetch User Data for UUID
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert(
          "Authentication Error",
          "User data not found. Please log in."
        );
        return;
      }

      // 3. Construct Request Body matching the backend payload
      const reminderData = {
        requestType: "ADD_REMINDER",
        uuid,
        amount: amount || "0", // Send '0' if optional amount is empty
        startDate: date, // Mapped frontend 'date' state to backend 'startDate'
        duration: duration.toUpperCase(), // Converted duration to uppercase
        remark: remark || "No remark provided",
      };

      // 4. API Call to Backend
      const fullUrl = `${BACKEND_URL}/api/sunduk-service/wallet`;
      console.log("Sending request to:", fullUrl);

      const res = await fetch(fullUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(reminderData),
      });

      const data = await res.json();
      console.log("Reminder Add response:", data);
if (res.ok && data.success) {
  navigation.navigate("ManageReminderScreen");
}

else {
        // Handle API error case
        Alert.alert(
          "Error",
          data.message || "Failed to save reminder due to a server error."
        );
      }
    } catch (err) {
      console.error("Error saving reminder:", err);
      Alert.alert("Network Error", "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            size={moderateScale(25)}
            color="#888"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Reminder</Text>
        <HugeiconsIcon
          icon={MessageQuestionIcon}
          size={moderateScale(20)}
          color="#C19945"
        />
      </View>

      {/* Body */}
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Profile (Placeholder/Derived from user data) */}
          <View style={styles.profileRow}>
            {/* Displaying name/number here is fine as it's UI only, not API payload */}
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AH</Text>
            </View>
            <View>
              <Text style={styles.name}>Abdullah Ahmed</Text>
              <Text style={styles.number}>9893834317</Text>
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
          />

          {/* Start on (Date Picker Trigger) */}
          <Text style={styles.label}>Start on</Text>
          <TouchableOpacity
            style={styles.inputWrapper}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
            disabled={loading} // Disable interaction while saving
          >
            <TextInput
              style={styles.inputBox}
              placeholder="Select your Date"
              placeholderTextColor="rgba(193, 153, 69, 0.3)"
              value={date}
              editable={false}
            />
            <HugeiconsIcon
              icon={Calendar03Icon}
              size={moderateScale(25)}
              color="#C19945"
            />
          </TouchableOpacity>

          {/* Duration */}
          <Text style={styles.label}>Duration</Text>
          <View style={styles.durationRow}>
            {durationOptions.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.durationButton,
                  duration === item && styles.activeDuration,
                  // make Yearly wider by increasing its flexBasis (keeps responsive)
                  item === "Yearly" && { flexBasis: "45%" },
                ]}
                onPress={() => setDuration(item)}
                disabled={loading} // Disable interaction while saving
              >
                <Text
                  style={[
                    styles.durationText,
                    duration === item && styles.activeText,
                  ]}
                >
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
            style={[
              styles.input,
              { textAlignVertical: "top", height: verticalScale(80) },
            ]}
            placeholder="Enter your remark"
            placeholderTextColor="rgba(193, 153, 69, 0.3)"
            value={remark}
            multiline
            onChangeText={setRemark}
            editable={!loading} // Disable editing while saving
          />

          {/* Save Button */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              loading && { backgroundColor: "rgba(193, 153, 69, 0.5)" },
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveText}>
              {loading ? "Saving..." : "Save"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>

      {/* Date Picker */}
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

  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(13),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
      },
      android: { elevation: 3 },
    }),
  },
  headerTitle: {
    fontSize: RFValue(18),
    fontWeight: "700",
    color: "#C19945",
  },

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
  durationText: {
    fontSize: RFValue(12),
    color: "#C19945",
  },
  activeText: {
    color: "#C19945",
  },

  saveButton: {
    backgroundColor: "rgba(193, 153, 69, 1)",
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    marginTop: verticalScale(10),
  },
  saveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(14),
  },
});
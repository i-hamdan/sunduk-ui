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

const Reminderpage = () => {
  const navigation = useNavigation();

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [remark, setRemark] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const durationOptions = ["Daily", "Weekly", "Monthly", "Yearly"];

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        Alert.alert("Invalid Date", "Please select today or a future date");
        return;
      }
      const formatted = selectedDate.toLocaleDateString();
      setDate(formatted);
    }
  };

  const handleSave = async () => {
    if (!date || !duration) {
      Alert.alert("Missing Fields", "Please select date and duration!");
      return;
    }

    const reminderData = {
      id: Date.now().toString(),
      amount,
      date,
      duration,
      remark,
      name: "Abdullah Ahmed",
      number: "9893834317",
    };

    try {
      const existingReminders = await AsyncStorage.getItem("reminders");
      const reminders = existingReminders ? JSON.parse(existingReminders) : [];
      reminders.push(reminderData);
      await AsyncStorage.setItem("reminders", JSON.stringify(reminders));

      Alert.alert("Success", "Reminder saved successfully!", [
        {
          text: "OK",
          onPress: () => navigation.navigate("ManageReminderScreen"),
        },
      ]);
    } catch (error) {
      console.error("Error saving reminder:", error);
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
          {/* Profile */}
          <View style={styles.profileRow}>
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

          {/* Start on */}
          <Text style={styles.label}>Start on</Text>
          <TouchableOpacity
            style={styles.inputWrapper}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
          >
            <TextInput
              style={styles.inputBox}
              placeholder="Enter your Date"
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
            style={[styles.input, { textAlignVertical: "top" }]}
            placeholder="Enter your remark"
            placeholderTextColor="rgba(193, 153, 69, 0.3)"
            value={remark}
            multiline
            onChangeText={setRemark}
          />

          {/* Save Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>Save</Text>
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

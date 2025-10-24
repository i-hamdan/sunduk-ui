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
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import axios from "axios";

const BASE_URL = "http://YOUR_LOCAL_IP:8080/api/v1/reminders"; // replace YOUR_LOCAL_IP

const AddReminderScreen = () => {
  const navigation = useNavigation();

  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [duration, setDuration] = useState("DAILY");
  const [remark, setRemark] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // handle save
  const handleSave = async () => {
    if (!amount || !duration || !date) {
      Alert.alert("Missing Info", "Please fill all required fields.");
      return;
    }

  
const newReminder = {
  name,
  number,
  amount: parseFloat(amount),
  duration,
  startDate: date.toISOString().split("T")[0],
  remark,
};

try {
  // Try posting to backend
  const response = await axios.post(`${ BASE_URL }/create`, newReminder);
    console.log("Saved to backend:", response.data);

    // Update offline cache
    const stored = await AsyncStorage.getItem("reminders");
    const localList = stored ? JSON.parse(stored) : [];
    localList.push(response.data);
    await AsyncStorage.setItem("reminders", JSON.stringify(localList));

    Alert.alert("Success", "Reminder added successfully!");
    navigation.navigate("ManageReminderScreen");
  } catch (error) {
    console.log("Error saving reminder:", error);

    // Fallback to local storage if offline
    const stored = await AsyncStorage.getItem("reminders");
    const localList = stored ? JSON.parse(stored) : [];
    localList.push(newReminder);
    await AsyncStorage.setItem("reminders", JSON.stringify(localList));

    Alert.alert("Offline Mode", "Saved locally. Will sync later.");
    navigation.navigate("ManageReminderScreen");
  }
  

};

return ( <SafeAreaView style={styles.container}> <Text style={styles.header}>Add Reminder</Text>


  {/* Amount */ }
  <Text style={styles.label}>Amount (AED)</Text>
  <TextInput
    style={styles.input}
    keyboardType="numeric"
    placeholder="Enter amount"
    value={amount}
    onChangeText={setAmount}
  />

  {/* Duration */ }
  <Text style={styles.label}>Duration</Text>
  <View style={styles.row}>
    {["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].map((type) => (
      <TouchableOpacity
        key={type}
        onPress={() => setDuration(type)}
        style={[
          styles.option,
          duration === type && styles.optionSelected,
        ]}
      >
        <Text
          style={[
            styles.optionText,
            duration === type && styles.optionTextSelected,
          ]}
        >
          {type}
        </Text>
      </TouchableOpacity>
    ))}
  </View>

  {/* Date Picker */ }
  <Text style={styles.label}>Start Date</Text>
  <TouchableOpacity
    onPress={() => setShowDatePicker(true)}
    style={styles.dateButton}
  >
    <Text style={styles.dateText}>{date.toDateString()}</Text>
  </TouchableOpacity>
  {
    showDatePicker && (
      <DateTimePicker
        value={date}
        mode="date"
        display={Platform.OS === "ios" ? "spinner" : "default"}
        onChange={(e, selectedDate) => {
          setShowDatePicker(false);
          if (selectedDate) setDate(selectedDate);
        }}
      />
    )
  }

  {/* Remark */ }
  <Text style={styles.label}>Remark</Text>
  <TextInput
    style={[styles.input, { height: verticalScale(80) }]}
    multiline
    placeholder="Add any notes"
    value={remark}
    onChangeText={setRemark}
  />

  {/* Save Button */ }
  <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
    <Text style={styles.saveText}>Save Reminder</Text>
  </TouchableOpacity>
</SafeAreaView >


);
};

export default AddReminderScreen;

const styles = StyleSheet.create({
container: {
flex: 1,
backgroundColor: "#fff",
paddingHorizontal: scale(15),
},
header: {
fontSize: RFValue(18),
fontWeight: "700",
color: "#C19945",
marginBottom: verticalScale(15),
textAlign: "center",
},
label: {
fontSize: RFValue(13),
color: "#444",
marginBottom: verticalScale(5),
marginTop: verticalScale(10),
},
input: {
borderWidth: 1,
borderColor: "rgba(193,153,69,0.4)",
borderRadius: scale(8),
padding: scale(10),
fontSize: RFValue(13),
color: "#000",
},
row: {
flexDirection: "row",
justifyContent: "space-between",
},
option: {
flex: 1,
borderWidth: 1,
borderColor: "#C19945",
borderRadius: scale(8),
paddingVertical: verticalScale(8),
alignItems: "center",
marginRight: scale(6),
},
optionSelected: {
backgroundColor: "#C19945",
},
optionText: {
fontSize: RFValue(12),
color: "#C19945",
},
optionTextSelected: {
color: "#fff",
},
dateButton: {
borderWidth: 1,
borderColor: "rgba(193,153,69,0.4)",
borderRadius: scale(8),
padding: scale(10),
},
dateText: {
fontSize: RFValue(13),
color: "#000",
},
saveButton: {
backgroundColor: "#C19945",
borderRadius: scale(8),
paddingVertical: verticalScale(12),
alignItems: "center",
marginTop: verticalScale(20),
},
saveText: {
color: "#fff",
fontSize: RFValue(14),
fontWeight: "700",
},
});

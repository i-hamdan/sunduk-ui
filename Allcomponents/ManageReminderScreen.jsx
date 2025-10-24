import React, { useEffect, useState } from "react";
import {
View,
Text,
TouchableOpacity,
StyleSheet,
ScrollView,
Platform,
Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
ArrowLeft02Icon,
Delete02Icon,
MessageQuestionIcon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import axios from "axios";

const BASE_URL = "http://YOUR_LOCAL_IP:8080/api/v1/reminders"; // replace with backend IP

const ManageReminderScreen = () => {
const navigation = useNavigation();
const [reminders, setReminders] = useState([]);

// Fetch reminders
const loadReminders = async () => {
try {
const response = await axios.get(`${BASE_URL}/all`);
const list = response.data || [];
setReminders(list);
await AsyncStorage.setItem("reminders", JSON.stringify(list));
} catch (err) {
console.log("Offline mode - loading from cache", err);
const cached = await AsyncStorage.getItem("reminders");
if (cached) setReminders(JSON.parse(cached));
}
};

useEffect(() => {
const unsubscribe = navigation.addListener("focus", loadReminders);
return unsubscribe;
}, [navigation]);

// Delete reminder
const deleteReminder = async (id) => {
try {
await axios.delete(`${BASE_URL}/${id}`);
const updated = reminders.filter((r) => r.id !== id);
setReminders(updated);
await AsyncStorage.setItem("reminders", JSON.stringify(updated));
} catch (err) {
console.log("Offline delete fallback:", err);
const updated = reminders.filter((r) => r.id !== id);
setReminders(updated);
await AsyncStorage.setItem("reminders", JSON.stringify(updated));
}
};

// Calculate remaining days
const getDaysLeft = (item) => {
if (!item.startDate) return "N/A";
const today = new Date();
const startDate = new Date(item.startDate);
const durationMap = { DAILY: 1, WEEKLY: 7, MONTHLY: 30, YEARLY: 365 };
const totalDays = durationMap[item.duration?.toUpperCase()] || 0;

const nextDueDate = new Date(startDate);
nextDueDate.setDate(startDate.getDate() + totalDays);
const diffTime = nextDueDate - today;
const remaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

if (remaining <= 0) return "Due today!";
if (remaining === 1) return "1 day";
return `${remaining} days`;

};

return ( <SafeAreaView style={styles.container}>
{/* Header */} <View style={styles.header}>
<TouchableOpacity onPress={() => navigation.goBack()}> <HugeiconsIcon
         icon={ArrowLeft02Icon}
         size={moderateScale(20)}
         color="#000"
       /> </TouchableOpacity>

    <Text style={styles.headerTitle}>Manage Reminder</Text>
    <HugeiconsIcon
      icon={MessageQuestionIcon}
      size={moderateScale(20)}
      color="#C19945"
    />
  </View>

  {/* Body */}
  <ScrollView
    contentContainerStyle={styles.scrollContainer}
    showsVerticalScrollIndicator={false}
  >
    {reminders.length === 0 ? (
      <Text style={{ textAlign: "center", color: "#666", marginTop: 20 }}>
        No reminders yet. Add one!
      </Text>
    ) : (
      reminders.map((item) => (
        <View key={item.id} style={styles.card}>
          {/* Top Row */}
          <View style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.name
                  ? item.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()
                  : "?"}
              </Text>
            </View>

            <View style={{ flex: 1, marginTop: scale(10) }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.number}>{item.number}</Text>
            </View>

            <TouchableOpacity onPress={() => deleteReminder(item.id)}>
              <HugeiconsIcon
                icon={Delete02Icon}
                size={moderateScale(30)}
                color="rgba(213, 18, 18, 1)"
              />
            </TouchableOpacity>
          </View>

          {/* Remark */}
          {item.remark ? (
            <>
              <Text style={styles.remarkLabel}>Remark</Text>
              <Text style={styles.remarkText}>{item.remark}</Text>
            </>
          ) : null}

          <Text
            style={{
              backgroundColor: "rgba(193, 153, 69, 0.3)",
              height: scale(1),
              marginBottom: scale(5),
            }}
          ></Text>

          {/* Next Due */}
          <Text style={styles.nextDue}>
            Next Due:{" "}
            {item.amount ? (
              <Text>
                <Text style={styles.currency}>
                  AED {item.amount}
                </Text>{" "}
                in {getDaysLeft(item)}
              </Text>
            ) : (
              <Text>In {getDaysLeft(item)}</Text>
            )}
          </Text>
        </View>
      ))
    )}

    {/* Add Reminder Button */}
    <TouchableOpacity
      style={styles.addButton}
      onPress={() => navigation.navigate("AddReminderScreen")}
      activeOpacity={0.8}
    >
      <Text style={styles.addText}>Add Reminder</Text>
    </TouchableOpacity>
  </ScrollView>
</SafeAreaView>

);
};

export default ManageReminderScreen;

const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: "#fff" },
header: {
flexDirection: "row",
alignItems: "center",
justifyContent: "space-between",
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
scrollContainer: {
padding: scale(15),
paddingBottom: verticalScale(25),
},
card: {
backgroundColor: "#fff",
borderWidth: 1,
borderColor: "rgba(193, 153, 69, 0.3)",
borderRadius: scale(10),
padding: scale(12),
marginBottom: verticalScale(15),
shadowColor: "#000",
shadowOpacity: 0.05,
shadowOffset: { width: 0, height: 2 },
shadowRadius: 4,
},
row: {
flexDirection: "row",
alignItems: "center",
marginBottom: verticalScale(7),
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
name: { fontSize: RFValue(14), fontWeight: "500", color: "#000" },
number: {
fontSize: RFValue(12),
color: "rgba(0, 0, 0, 0.46)",
fontWeight: "500",
},
remarkLabel: {
fontSize: RFValue(12),
color: "rgba(0, 0, 0, 0.46)",
fontWeight: "500",
},
remarkText: { fontSize: RFValue(12), color: "#000" },
nextDue: {
fontSize: RFValue(12),
color: "rgba(0, 0, 0, 0.46)",
fontWeight: "500",
marginTop: scale(9),
},
currency: { color: "#C19945", fontWeight: "500" },
addButton: {
backgroundColor: "#C19945",
borderRadius: scale(8),
paddingVertical: verticalScale(12),
alignItems: "center",
marginTop: verticalScale(10),
},
addText: {
color: "#fff",
fontSize: RFValue(14),
fontWeight: "700",
},
});

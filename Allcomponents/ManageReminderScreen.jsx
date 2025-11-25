import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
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

const BASE_URL = "https://wallet.sundukpay.com/api/sunduk-service/wallet";

const ManageReminderScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  // ---------------------------------------------
  // SAFE PARAM EXTRACTION (NO CRASH EVER)
  // ---------------------------------------------
  const params = route?.params ?? {};

  const fromReminderCreation = params?.fromReminderCreation ?? false;

  const contactName =
    params?.contactName ||
    params?.contact?.displayName ||
    "Unknown Contact";

  const contactNumber =
    params?.contactNumber ||
    params?.contact?.phoneNumbers?.[0]?.number ||
    "";

  // ---------------------------------------------
  // STATE
  // ---------------------------------------------
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);

  // ---------------------------------------------
  // LOAD REMINDERS FROM API
  // ---------------------------------------------
  const loadReminders = useCallback(async () => {
    setLoading(true);
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      const payload = {
        requestType: "FETCH_REMINDERS",
        uuid,
        contactNumber: contactNumber || "",
        page: "0",
        size: "10",
        sortBy: "startDate",
        sortDirection: "desc",
      };

      const response = await axios.post(BASE_URL, payload, {
        headers: { "Content-Type": "application/json" },
      });

      const list = response.data?.reminders || response.data || [];

      const normalized = list.map((r) => ({
        ...r,
        id: r.id ?? r.reminderId,
      }));

      setReminders(normalized);
    } catch (err) {
      console.error("⚠️ Error fetching reminders:", err?.message);
    } finally {
      setLoading(false);
    }
  }, [contactNumber]);

  // REFRESH ON SCREEN FOCUS
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        loadReminders();
      }, 800);

      return () => clearTimeout(timer);
    }, [loadReminders])
  );

  // TRIGGERED AFTER NEW REMINDER CREATED
  useEffect(() => {
    if (params?.refresh) {
      loadReminders();
      navigation.setParams({ refresh: false });
    }
  }, [params?.refresh]);

  // ---------------------------------------------
  // DELETE REMINDER
  // ---------------------------------------------
  const deleteReminder = async (reminderId) => {
    Alert.alert("Confirm Deletion", "Are you sure you want to delete this reminder?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setLoading(true);
          try {
            const storedUser = await AsyncStorage.getItem("userData");
            const userData = storedUser ? JSON.parse(storedUser) : null;
            const uuid = userData?.uuid;

            const payload = {
              requestType: "DELETE_REMINDER",
              reminderId,
              uuid,
            };

            const response = await axios.post(BASE_URL, payload, {
              headers: { "Content-Type": "application/json" },
            });

            const updated = reminders.filter((r) => r.id !== reminderId);
            setReminders(updated);

            await AsyncStorage.setItem("reminders", JSON.stringify(updated));

            if (response.status === 200) {
              Alert.alert("Success", "Reminder deleted successfully.");
            }
          } catch (err) {
            console.log("⚠️ Delete error:", err?.message);

            Alert.alert("Offline", "Could not connect. Removing locally.");
            const updated = reminders.filter((r) => r.id !== reminderId);

            setReminders(updated);
            await AsyncStorage.setItem("reminders", JSON.stringify(updated));
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  // ---------------------------------------------
  // CALCULATE DUE DAYS
  // ---------------------------------------------
  const getDaysLeft = (item) => {
    if (!item.startDate) return "N/A";
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(item.startDate);
    startDate.setHours(0, 0, 0, 0);

    const durationDays = {
      DAILY: 1,
      WEEKLY: 7,
      MONTHLY: 30,
      YEARLY: 365,
    };

    let step = durationDays[item.duration?.toUpperCase()] || 0;
    let nextDueDate = new Date(startDate);

    while (nextDueDate < today) {
      if (item.duration === "MONTHLY") nextDueDate.setMonth(nextDueDate.getMonth() + 1);
      else if (item.duration === "YEARLY")
        nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
      else nextDueDate.setDate(nextDueDate.getDate() + step);
    }

    const diffDays = Math.ceil((nextDueDate - today) / 86400000);

    if (diffDays <= 0) return "Due today!";
    if (diffDays === 1) return "1 day";
    return `${diffDays} days`;
  };

  // ---------------------------------------------
  // UI RENDERING
  // ---------------------------------------------
  const renderContent = () => {
    if (loading)
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#C19945" />
          <Text style={styles.statusText}>Loading Reminders...</Text>
        </View>
      );

    if (!reminders.length)
      return (
        <View style={styles.centerContainer}>
          <Text style={{ color: "#666" }}>No reminders yet. Add one!</Text>
        </View>
      );

    return reminders.map((item) => (
      <View key={item.id} style={styles.card}>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {contactName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .toUpperCase()} 
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.contactName || contactName}</Text>
            <Text style={styles.number}>{item.contactNumber || contactNumber}</Text>
          </View>

          <TouchableOpacity onPress={() => deleteReminder(item.id)} disabled={loading}>
            <HugeiconsIcon
              icon={Delete02Icon}
              size={moderateScale(25)}
              color="rgba(213, 18, 18, 1)"
            />
          </TouchableOpacity>
        </View>

        {item.remark ? (
          <>
            <Text style={styles.remarkLabel}>Remark</Text>
            <Text style={styles.remarkText}>{item.remark}</Text>
          </>
        ) : null}

        <View style={styles.divider} />

        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
          <Text style={styles.nextDue}>Next Due: </Text>

          {item.amount ? (
            <>
              <Text style={styles.amountLabel}>AED </Text>
              <Text style={styles.amountValue}>{item.amount}</Text>
              <Text style={styles.amountLabel}> in {getDaysLeft(item)}</Text>
            </>
          ) : (
            <Text style={styles.amountLabel}>{getDaysLeft(item)}</Text>
          )}

          {item.duration && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{item.duration}</Text>
            </View>
          )}
        </View>
      </View>
    ));
  };

  // ---------------------------------------------
  // RETURN UI
  // ---------------------------------------------
  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (fromReminderCreation) navigation.navigate("ChatTransactionScreen");
            else navigation.goBack();
          }}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={moderateScale(20)} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Manage Reminder</Text>
        <HugeiconsIcon icon={MessageQuestionIcon} size={moderateScale(20)} color="#C19945" />
      </View>

      {/* BODY */}
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {renderContent()}

        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            navigation.navigate("Reminderpage", {
              contactName,
              contactNumber,
            })
          }
          activeOpacity={0.8}
          disabled={loading}
        >
          <Text style={styles.addText}>Add Reminder</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ManageReminderScreen;

/* ---------------------------------------------------
                 STYLES (UNCHANGED)
----------------------------------------------------- */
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
  name: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  number: { fontSize: RFValue(12), color: "rgba(0, 0, 0, 0.46)", fontWeight: "500" },
  remarkLabel: {
    fontSize: RFValue(12),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "500",
    marginTop: verticalScale(5),
  },
  remarkText: { fontSize: RFValue(12), color: "#000" },
  divider: {
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    height: scale(1),
    marginVertical: verticalScale(10),
  },
  nextDue: {
    fontSize: RFValue(11),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "500",
  },
  amountLabel: { fontSize: RFValue(12), color: "#000" },
  amountValue: { fontSize: RFValue(12), color: "#C19945", fontWeight: "500" },
  addButton: {
    backgroundColor: "#C19945",
    borderRadius: scale(8),
    paddingVertical: verticalScale(12),
    alignItems: "center",
    marginTop: verticalScale(10),
  },
  addText: { color: "#fff", fontSize: RFValue(14), fontWeight: "700" },
  centerContainer: {
    justifyContent: "center",
    alignItems: "center",
    minHeight: verticalScale(150),
  },
  statusText: {
    fontSize: RFValue(14),
    color: "#555",
    marginTop: verticalScale(15),
  },
  badgeContainer: {
    borderWidth: scale(1),
    borderColor: "#C19945",
    borderRadius: scale(10),
    paddingHorizontal: scale(5),
    paddingVertical: scale(2),
    marginLeft: scale(10),
    backgroundColor: "#fff",
    elevation: 4,
  },
  badgeText: {
    color: "#C19945",
    fontWeight: "500",
    fontSize: RFValue(10),
    textTransform: "capitalize",
  },
});

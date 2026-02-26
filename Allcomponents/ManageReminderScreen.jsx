import React, { useState, useCallback, useEffect, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Switch
} from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  Delete02Icon,
  MessageQuestionIcon,
  Edit02Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import axios from "axios";
import { AppContext } from "./ContextApi";
import CommonHeader from "../Allcomponents/Reuseble componenets/CommonHeader";



const ManageReminderScreen = () => {


 const { ChatReminder, setChatReminder,BACKEND_URL } = useContext(AppContext);

const BASE_URL = `${BACKEND_URL}/api/sunduk-service/wallet`;
  const navigation = useNavigation();
  const route = useRoute();
  const { contactNumber, contactName, } = route.params || {};

  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);


const [editModalVisible, setEditModalVisible] = useState(false);
const [editingReminder, setEditingReminder] = useState(null);
const [editAmount, setEditAmount] = useState("");
const [editDuration, setEditDuration] = useState("WEEKLY");
const [editRemark, setEditRemark] = useState("");
const [editAutoPayEnabled, setEditAutoPayEnabled] = useState(false);
const [updating, setUpdating] = useState(false);

 const durationOptions = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"];


const formatDate = (dateStr) => {
  if (!dateStr) return "No Start Date";

  // Handle ISO string like 2025-12-31
  let y, m, d;

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    [y, m, d] = dateStr.split("-");
  } else {
    // fallback for 19/01/2025 or 19-01-2025
    const parts = dateStr.split(/[-/]/);
    if (parts.length === 3) {
      [d, m, y] = parts;
      if (y.length === 2) y = 2000 + Number(y);
    } else {
      return "No Start Date";
    }
  }

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const day = String(Number(d));     // removes leading zero
  const month = months[Number(m) - 1];
  const year = String(y);

  return `${day} ${month} ${year}`;
};

  // Load reminders from backend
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
const normalized = list
  .map((r) => ({
    ...r,
    id: r.id ?? r.reminderId,
  }))
  .filter((r) => r.isAvailable === true);
console.log(normalized,"ye managereminderscreen ka heeeeeeeeeeeeeeeeeee");

setReminders(normalized);
      setReminders(normalized);
    } catch (err) {
      console.error("⚠️ Error fetching reminders:", err?.message);
    } finally {
      setLoading(false);
    }
  }, [contactNumber]);

console.log(reminders, "ye managereminderscreen ka heeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee");



  // Open Edit Modal
  const openEditModal = (reminder) => {
    setEditingReminder(reminder);
    setEditAmount(reminder.amount?.toString() || "");
    setEditDuration(reminder.duration?.toUpperCase() || "WEEKLY");
    setEditRemark(reminder.remark || "");
    setEditAutoPayEnabled(reminder.isAutoPayEnabled === true || reminder.isAutoPayEnabled === "true");
    setEditModalVisible(true);
  };

  // Close Edit Modal
  const closeEditModal = () => {
    setEditModalVisible(false);
    setEditingReminder(null);
    setEditAmount("");
    setEditDuration("WEEKLY");
    setEditRemark("");
    setEditAutoPayEnabled(false);
  };


  // Update Reminder
  const updateReminder = async () => {
    if (!editingReminder) return;

    // Validation
    if (!editAmount || isNaN(parseFloat(editAmount))) {
      Alert.alert("Validation Error", "Please enter a valid amount.");
      return;
    }

    setUpdating(true);
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      const payload = {
        requestType: "UPDATE_REMINDER",
        reminderId: editingReminder.id || editingReminder.reminderId,
        uuid,
        amount: parseFloat(editAmount),
        duration: editDuration,
        remark: editRemark,
        autoPayEnabled: editAutoPayEnabled.toString(),
      };

      console.log("📤 Update Reminder Payload:", payload);

      const response = await axios.post(BASE_URL, payload, {
        headers: { "Content-Type": "application/json" },
      });

      console.log("📥 Update Response:", response.data);

      if (response.status === 200) {
        Alert.alert("Success", "Reminder updated successfully.");
        closeEditModal();
        // Refetch all reminders
        await loadReminders();
      } else {
        throw new Error("Server did not confirm update");
      }
    } catch (err) {
      console.error("⚠️ Update error:", err?.message);
      Alert.alert("Error", "Failed to update reminder. Please try again.");
    } finally {
      setUpdating(false);
    }
  };



  //  Fetch on screen focus
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        console.log("🔄 Refreshing reminders after short delay...");
        loadReminders();
      }, 1000); // ⏱️ 1-second wait for backend to commit new reminder

      return () => clearTimeout(timer);
    }, [loadReminders])
  );


  // 🗑️ Delete reminder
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

            if (response.status === 200) {
              const updated = reminders.filter((r) => r.id !== reminderId);
              setReminders(updated);
              await AsyncStorage.setItem("reminders", JSON.stringify(updated));
              Alert.alert("Success", "Reminder deleted successfully.");
            } else {
              throw new Error("Server did not confirm deletion");
            }
          } catch (err) {
            console.log("⚠️ Delete error:", err?.message);
            Alert.alert("Offline", "Could not connect. Deleting locally.");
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

  // 📅 Calculate days left
  const getDaysLeft = (item) => {
    if (!item.startDate) return "N/A";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(item.startDate);
    startDate.setHours(0, 0, 0, 0);

    const durationDays = { DAILY: 1, WEEKLY: 7, MONTHLY: 30, YEARLY: 365 };
    const stepDays = durationDays[item.duration?.toUpperCase()] || 0;
    let nextDueDate = new Date(startDate);

    while (nextDueDate < today) {
      if (item.duration?.toUpperCase() === "MONTHLY")
        nextDueDate.setMonth(nextDueDate.getMonth() + 1);
      else if (item.duration?.toUpperCase() === "YEARLY")
        nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
      else nextDueDate.setDate(nextDueDate.getDate() + stepDays);
      if (nextDueDate.getFullYear() > today.getFullYear() + 5) break;
    }

    const diffDays = Math.ceil(
      (nextDueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays <= 0) return "Due today!";
    if (diffDays === 1) return "1 day";
    return `${diffDays} days`;
  };

  useEffect(() => {
    if (route.params?.refresh) {
      loadReminders();  // 👈 call backend fetch
      // Optionally remove the flag to prevent infinite reload
      navigation.setParams?.({ refresh: false });
    }
  }, [route.params?.refresh]);


  // Edit Modal Component
  const renderEditModal = () => (
    <Modal
      visible={editModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={closeEditModal}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Edit Reminder</Text>

          {/* Amount Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Amount (AED)</Text>
            <TextInput
              style={styles.input}
              value={editAmount}
              onChangeText={setEditAmount}
              placeholder="Enter amount"
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
          </View>

          {/* Duration Selector */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Duration</Text>
            <View style={styles.durationContainer}>
              {durationOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.durationOption,
                    editDuration === option && styles.durationOptionSelected,
                  ]}
                  onPress={() => setEditDuration(option)}
                >
                  <Text
                    style={[
                      styles.durationText,
                      editDuration === option && styles.durationTextSelected,
                    ]}
                  >
                    {option.charAt(0) + option.slice(1).toLowerCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Remark Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Remark</Text>
            <TextInput
              style={[styles.input, styles.remarkInput]}
              value={editRemark}
              onChangeText={setEditRemark}
              placeholder="Enter remark"
              multiline
              numberOfLines={3}
              placeholderTextColor="#999"
            />
          </View>

          {/* Auto Pay Toggle */}
          <View style={styles.switchContainer}>
            <Text style={styles.inputLabel}>Auto Pay Enabled</Text>
            <Switch
              value={editAutoPayEnabled}
              onValueChange={setEditAutoPayEnabled}
              trackColor={{ false: "#ccc", true: "#C19945" }}
              thumbColor={editAutoPayEnabled ? "#fff" : "#f4f3f4"}
            />
          </View>

          {/* Buttons */}
          <View style={styles.modalButtonContainer}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={closeEditModal}
              disabled={updating}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={updateReminder}
              disabled={updating}
            >
              {updating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );





  const renderContent = () => {
    if (loading)
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#C19945" />
          <Text style={styles.statusText}>Loading Reminders...</Text>
        </View>
      );

    if (!reminders?.length)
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
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.startDateText}>
              <Text style={styles.startDateLabel}>Start Date: </Text>
              {formatDate(item.startDate) || "No Start Date"}
            </Text>
            <Text style={styles.name}>
              {item.contactName || contactName || "Unknown Contact"}
            </Text>
            <Text style={styles.number}>
              {item.contactNumber || contactNumber || "No number"}
            </Text>
          </View>

          {/* Action Buttons Container */}
          <View style={styles.actionButtonsContainer}>
            {/* Edit Button */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => openEditModal(item)}
              disabled={loading}
            >
              <HugeiconsIcon
                icon={Edit02Icon}
                size={moderateScale(22)}
                color="#C19945"
              />
            </TouchableOpacity>

            {/* Delete Button */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => deleteReminder(item.id)}
              disabled={loading}
            >
              <HugeiconsIcon
                icon={Delete02Icon}
                size={moderateScale(22)}
                color="rgba(213, 18, 18, 1)"
              />
            </TouchableOpacity>
          </View>
        </View>

        {item.remark ? (
          <>
            <Text style={styles.remarkLabel}>Remark</Text>
            <Text style={styles.remarkText}>{item.remark}</Text>
          </>
        ) : null}

        <View style={styles.divider} />

        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
          <Text style={styles.nextDueLabel}>Next Due: </Text>

          {item.amount ? (
            <>
              <Text style={styles.currencyText}>AED </Text>
              <Text style={styles.amountText}>{item.amount}</Text>
              <Text style={styles.currencyText}> in {getDaysLeft(item)}</Text>
            </>
          ) : (
            <Text style={{ color: "black", fontWeight: "500" }}>{getDaysLeft(item)}</Text>
          )}

          {item.duration ? (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>
                {item.duration.charAt(0).toUpperCase() +
                  item.duration.slice(1).toLowerCase()}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Auto Pay Status */}
        {item.autoPayEnabled === true || item.autoPayEnabled === "true" ? (
          <View style={styles.autoPayBadge}>
            <Text style={styles.autoPayText}>Auto Pay Enabled</Text>
          </View>
        ) : null}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
     <CommonHeader
  title="Manage Reminder"
  navigation={navigation}
  onBackPress={() => {
    setChatReminder(true);
    navigation.goBack();
  }}
  rightIcon={MessageQuestionIcon}
  rightIconPress={() => console.log("Help pressed")}
  backgroundColor="#fff"
/>

      {/* Body */}
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >


        {renderContent()}

        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            navigation.navigate("Reminderpage", {
              contactName,
              contactNumber
            })
          }
          activeOpacity={0.8}
          disabled={loading}
        >
          <Text style={styles.addText}>Add Reminder</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Modal */}
      {renderEditModal()}

    </SafeAreaView>
  );
};

export default ManageReminderScreen;

// 🎨 Styles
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
  contactCard: {
    alignItems: "center",
    marginBottom: verticalScale(20),
    backgroundColor: "#f9f4e8",
    padding: scale(12),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.4)",
  },
  contactName: { fontSize: RFValue(18), fontWeight: "700", color: "#000" },
  contactNumber: { fontSize: RFValue(14), color: "#555", marginTop: 4 },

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
    fontSize: RFValue(12),
    color: "rgba(0, 0, 0, 0.6)",
    fontWeight: "500",
    // marginTop: scale(5),
  },
  addButton: {
    backgroundColor: "#C19945",
    borderRadius: scale(8),
    paddingVertical: verticalScale(12),
    alignItems: "center",
    marginTop: verticalScale(10),
  },
  addText: { color: "#fff", fontSize: RFValue(14), fontWeight: "700" },
  centerContainer: {
    flex: 1,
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
    borderTopLeftRadius: scale(10),
    borderBottomRightRadius: scale(11),
    borderTopRightRadius: scale(11),
    paddingHorizontal: scale(3),
    paddingVertical: scale(0),
    alignSelf: "flex-start",
    marginRight: scale(29),
    marginTop: scale(35),
    marginLeft: scale(-5),


    //  Shadow (golden glow)
    shadowColor: "#C19945",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 4, // Android shadow
    backgroundColor: "#fff", // optional: ensures glow is visible
  },
  badgeText: {
    color: "#C9A550",
    fontWeight: "500",
    fontSize: RFValue(8),
    textTransform: "capitalize",
  },

// Edit Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: scale(16),
    padding: scale(20),
    maxHeight: "85%",
  },
  modalTitle: {
    fontSize: RFValue(18),
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
    marginBottom: verticalScale(20),
  },
  inputContainer: {
    marginBottom: verticalScale(16),
  },
  inputLabel: {
    fontSize: RFValue(12),
    fontWeight: "600",
    color: "#333",
    marginBottom: verticalScale(6),
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
    fontSize: RFValue(14),
    color: "#000",
    backgroundColor: "#f9f9f9",
  },
  remarkInput: {
    height: verticalScale(80),
    textAlignVertical: "top",
  },
  durationContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: scale(8),
  },
  durationOption: {
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f9f9f9",
  },
  durationOptionSelected: {
    backgroundColor: "#C19945",
    borderColor: "#C19945",
  },
  durationText: {
    fontSize: RFValue(11),
    color: "#666",
    fontWeight: "500",
  },
  durationTextSelected: {
    color: "#fff",
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(20),
    paddingVertical: verticalScale(5),
  },
  modalButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: scale(12),
  },
  modalButton: {
    flex: 1,
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
  },
  saveButton: {
    backgroundColor: "#C19945",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: RFValue(14),
    fontWeight: "600",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: RFValue(14),
    fontWeight: "600",
  },



  startDateText: {
    fontSize: RFValue(9),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.46)",
  },
  startDateLabel: {
    fontSize: RFValue(9),
    fontWeight: "600",
    color: "#000",
  },
  nextDueRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  nextDueLabel: {
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "500",
    fontSize: RFValue(11),
  },
  currencyText: {
    color: "black",
    fontWeight: "400",
    fontSize: RFValue(12),
  },
  amountText: {
    color: "#C19945",
    fontWeight: "600",
    fontSize: RFValue(12),
  },
  daysLeftText: {
    color: "black",
    fontWeight: "500",
    fontSize: RFValue(12),
  },
  actionButtonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
  },
  actionButton: {
    padding: scale(5),
  },
  autoPayBadge: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(6),
    marginTop: verticalScale(10),
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#c8e6c9",
  },
  autoPayText: {
    color: "#4caf50",
    fontSize: RFValue(10),
    fontWeight: "600",
  },
  
  remarkLabel: {
    fontSize: RFValue(12),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "500",
    marginTop: verticalScale(5),
  },
  remarkText: { 
    fontSize: RFValue(12), 
    color: "#000" 
  },
  divider: {
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    height: scale(1),
    marginVertical: verticalScale(10),
  },
  nextDue: {
    fontSize: RFValue(12),
    color: "rgba(0, 0, 0, 0.6)",
    fontWeight: "500",
  },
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
    fontWeight: "700" 
  },
  centerContainer: {
    flex: 1,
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
    borderTopLeftRadius: scale(10),
    borderBottomRightRadius: scale(11),
    borderTopRightRadius: scale(11),
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    alignSelf: "flex-start",
    marginLeft: scale(8),
    shadowColor: "#C19945",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 4,
    backgroundColor: "#fff",
  },
  badgeText: {
    color: "#C9A550",
    fontWeight: "500",
    fontSize: RFValue(8),
    textTransform: "capitalize",
  },




});

import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  Modal,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Image01Icon,
  PlusSignCircleIcon,
  MoreVerticalIcon,
  ArrowUpRight01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import reminderimg from "../assets/reminderimg.png";
import muteimg from "../assets/muteimg.png";
import hestoryimg from "../assets/notyet.png";
import blockimg from "../assets/blockimg.png";

const ChatTransactionScreen = ({ navigation, route }) => {
  const contact = route.params?.contact || {
    name: "Abdullah Ahmed",
    phone: "9899334317",
  };

  const [menuVisible, setMenuVisible] = useState(false);
  const flatListRef = useRef(null);
  const [inputText, setInputText] = useState("");

  // Unified chat data state
  const [chatData, setChatData] = useState([
    { type: "date", id: "d1", text: "2 Sep 2025" },
    { type: "receiverAmount", id: "ra1", amount: "500", time: "1:02 pm", status: "Received" },
    { type: "receiverMessage", id: "r1", text: "Yes, I received it. Thanks!", time: "1:08 pm" },
    { type: "date", id: "d2", text: "Today" },
    { type: "senderMessage", id: "s1", text: "Hey, did you get the money?", time: "1:07 pm" },
    {
      type: "senderAmount",
      id: "sa1",
      amount: "100",
      desc: "Electricity bill payment Sept",
      time: "1:07 pm",
      status: "Paid",
      success: true,
    },
  ]);

  // 🕒 Get current time (formatted cleanly like "9:53 am")
  const getCurrentTime = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  // 🚀 Handle send button
  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    const time = getCurrentTime();

    if (!isNaN(trimmed)) {
      // numeric → transaction
      const isPaid = Math.random() > 0.5;
      const newTx = {
        id: Date.now().toString(),
        type: "senderAmount",
        amount: trimmed,
        desc: "",
        time,
        status: isPaid ? "Paid" : "Failed",
        success: isPaid,
      };
      setChatData((prev) => [...prev, newTx]);
    } else {
      // text → message
      const newMsg = {
        id: Date.now().toString(),
        type: "senderMessage",
        text: trimmed,
        time,
      };
      setChatData((prev) => [...prev, newMsg]);
    }

    setInputText("");

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // Render item
  const renderItem = ({ item }) => {
    switch (item.type) {
      case "date":
        return <Text style={styles.dateDivider}>{item.text}</Text>;

      case "senderMessage":
        return (
          <View style={styles.messageBubbleRight}>
            <Text style={styles.messageTextRight}>{item.text}</Text>
            <Text style={styles.timeText}>{item.time}</Text>
          </View>
        );

      case "receiverMessage":
        return (
          <View style={styles.messageBubbleLeft}>
            <Text style={styles.messageTextLeft}>{item.text}</Text>
            <Text style={styles.timeTextLight}>{item.time}</Text>
          </View>
        );

      case "senderAmount":
        return (
          <View
            style={[
              styles.transactionCard,
              item.success ? styles.paidCard : styles.failedCard,
              styles.rightAlign,
            ]}
          >
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: scale(1),
                }}
              >
                <Text style={styles.AED}>AED</Text>
                <Text style={[styles.amountText, { color: "#C7A348" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(16)} color="#C7A348" />
            </View>

            {item.desc ? (
              <Text style={{ color: "gray", fontSize: RFValue(10), marginTop: 4 }}>
                {item.desc}
              </Text>
            ) : null}

            <View style={styles.separatorLight} />
            <View style={styles.row}>
              <HugeiconsIcon
                icon={item.success ? CheckmarkCircle02Icon : CancelCircleIcon}
                size={scale(15)}
                color={item.success ? "#4BB543" : "#D9534F"}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: item.success ? "#4BB543" : "#D9534F" },
                ]}
              >
                {item.status} at {item.time}
              </Text>
            </View>
          </View>
        );

      case "receiverAmount":
        return (
          <View
            style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}
          >
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: scale(1),
                }}
              >
                <Text style={[styles.AED, { color: "#FFFFFFA6" }]}>AED</Text>
                <Text style={[styles.amountText, { color: "#fff" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(15)} color="#fff" />
            </View>
            <View style={styles.separator} />
            <View style={styles.row}>
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(15)} color="#fff" />
              <Text style={[styles.statusText, { color: "#FFFFFFA6" }]}>
                {item.status} at {item.time}
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={[styles.header, { marginTop: verticalScale(10) }]}>
            <TouchableOpacity
              style={{ marginLeft: scale(4) }}
              onPress={() => navigation.goBack()}
            >
              <HugeiconsIcon icon={ArrowLeft02Icon} size={28} color="black" />
            </TouchableOpacity>

            <View style={styles.headerInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {contact.displayName
                    ? contact.displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()
                    : "AA"}
                </Text>
              </View>
              <View>
                <Text style={styles.contactName}>{contact.displayName || contact.name}</Text>
                <Text style={styles.contactNumber}>
                  {contact.phoneNumbers ? contact.phoneNumbers[0].number : contact.phone}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: scale(12) }}>
              <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />
              <TouchableOpacity onPress={() => setMenuVisible(true)}>
                <HugeiconsIcon icon={MoreVerticalIcon} size={24} color="black" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Popup Menu */}
          <Modal transparent animationType="fade" visible={menuVisible}>
            <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
              <View style={styles.overlay}>
                <TouchableWithoutFeedback>
                  <View style={styles.menuContainer}>
<TouchableOpacity
  style={styles.menuItem}
  onPress={async () => {
    try {
      setMenuVisible(false);
      const contactName = contact.displayName || contact.name;
      const contactNumber = contact.phoneNumbers
        ? contact.phoneNumbers[0].number
        : contact.phone;

      // Small delay so menu closes smoothly
      setTimeout(async () => {
        const BASE_URL = "https://4d3bb7519b93.ngrok-free.app/api/sunduk-service/wallet";

        // Fetch reminders for this contact
        const storedUser = await AsyncStorage.getItem("userData");
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const uuid = userData?.uuid;

        const payload = {
          requestType: "FETCH_REMINDERS",
          uuid,
          contactNumber,
          page: "0",
          size: "1",
          sortBy: "startDate",
          sortDirection: "desc",
        };

        const response = await fetch(BASE_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        const reminders = data?.reminders || data || [];

        // 🧠 Navigation logic
        if (reminders.length > 0) {
          navigation.navigate("ManageReminderScreen", {
            contactName,
            contactNumber,
          });
        } else {
          navigation.navigate("Reminderpage", {
            contactName,
            contactNumber,
          });
        }
      }, 150);
    } catch (err) {
      console.error("⚠️ Error checking reminders:", err);
      navigation.navigate("Reminderpage", {
        contactName: contact.displayName || contact.name,
        contactNumber: contact.phoneNumbers
          ? contact.phoneNumbers[0].number
          : contact.phone,
      });
    }
  }}
>
  <Image source={reminderimg} style={styles.menuIcon} />
  <Text style={styles.menuText}>Manage Reminder</Text>
</TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                      <Image source={muteimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>Mute</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                      <Image source={hestoryimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>History</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                      <Image source={blockimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>Block</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>

          {/* Chat FlatList */}
          <FlatList
            ref={flatListRef}
            data={chatData}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ padding: scale(16), paddingBottom: scale(90) }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />

          {/* Input Box */}
          <View style={styles.bottomInputWrapper}>
            <View style={styles.inputContainer}>
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder="Enter amount or chat"
                placeholderTextColor="#C7A348"
                style={styles.input}
              />

              <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                <HugeiconsIcon icon={Image01Icon} size={25} color="#C7A348" />
                <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
                <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default ChatTransactionScreen;

// (keep your same styles — no change)


const shadowStyle = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 3,
  elevation: 4,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    // Added elevation/shadow to visually fix the header
    ...Platform.select({
      ios: { zIndex: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 1 },
      android: { elevation: 3 },
    }),
  },
  headerInfo: { flexDirection: "row", alignItems: "center", flex: 1 },
  avatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: scale(10),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(16) },
  contactName: { fontWeight: "500", color: "#000", fontSize: RFValue(16) },
  contactNumber: { fontSize: RFValue(11), color: "gray" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.1)" },
  menuContainer: {
    position: "absolute",
    top: scale(29),
    right: scale(10),
    backgroundColor: "#fff",
    borderRadius: scale(10),
    paddingVertical: scale(8),
    width: scale(180),
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: scale(4),
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
  },
  menuIcon: {
    width: scale(28),
    height: scale(28),
    marginRight: scale(6),
    resizeMode: "contain",
  },
  menuText: { fontSize: RFValue(12), color: "#000" },
  dateDivider: {
    alignSelf: "center",
    color: "gray",
    fontSize: RFValue(13),
    marginVertical: verticalScale(8),
    fontWeight: "700",
  },
  messageBubbleLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#C7A348",
    borderRadius: scale(20),
    borderBottomLeftRadius: 0,
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6),
    ...shadowStyle,
  },
  messageBubbleRight: {
    alignSelf: "flex-end",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(20),
    borderBottomRightRadius: 0,
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    borderWidth: 1,
    borderColor: "#F2E2E2",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6), // ✅ added horizontal margin
    ...shadowStyle, // ✅ added shadow
  },
  messageTextLeft: { color: "#fff", fontSize: RFValue(13) },
  messageTextRight: { color: "#000", fontSize: RFValue(13), fontWeight: 700 },

  /* ⏱️ Time Texts */
  timeText: {
    alignSelf: "flex-end",
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  timeTextLight: {
    alignSelf: "flex-start",
    fontSize: RFValue(10),
    color: "#fff",
    opacity: 0.8,
    marginTop: 2,
  },

  /* 💸 Transaction Cards */
  transactionCard: {
    borderRadius: scale(20),
    padding: scale(14),
    marginVertical: 8,
    marginHorizontal: scale(6), // ✅ added horizontal margin 
    maxWidth: "80%",
    paddingHorizontal: scale(16),
    ...shadowStyle, // ✅ added shadow
  },
  failedCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F2E2E2",
  },
  receivedCard: {
    backgroundColor: "#C7A348",
  },
  paidCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBD79B",
  },

  leftAlign: {
    alignSelf: "flex-start",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: scale(20),
    overflow: "hidden",
    gap: scale(8),
  },
  rightAlign: {
    alignSelf: "flex-end",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: 0,
    overflow: "hidden",
    gap: scale(8),
  },

  row: { flexDirection: "row", alignItems: "center", gap: scale(4) },
  amountText: { fontWeight: "700", fontSize: RFValue(16), color: "#000" },
  AED: { fontWeight: "600", fontSize: RFValue(11), color: "#000", },
  failedText: { fontSize: RFValue(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: RFValue(11), marginLeft: 4 },
  separator: { height: 0.9, backgroundColor: "white", marginTop: 6 },
  separatorLight: { height: 0.9, backgroundColor: "#EBD79B", marginTop: 6 },
  bottomInputWrapper: {
    position: "absolute",
    bottom: scale(0),
    left: scale(0),
    right: scale(0),
    paddingVertical: scale(8),
    backgroundColor: "#fff",
  },

  inputContainer: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#C7A348", borderRadius: 20, paddingHorizontal: 15, paddingVertical: 6, marginHorizontal: 10, backgroundColor: "#fff" },
  input: { flex: 1, fontSize: RFValue(13), color: "#000", marginRight: 8 },
  sendButton: { width: scale(28), height: scale(28), borderRadius: scale(20), backgroundColor: "#FAF0E6", borderWidth: 2, borderColor: "#C19945", justifyContent: "center", alignItems: "center" },
});

import React, { useState, useRef, useContext, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator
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
import { scale, verticalScale, moderateScale  } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BlockImg from "../assets/addpotimages/Block.png";
import UnblockImg from "../assets/addpotimages/Unblock.png";

import reminderimg from "../assets/reminderimg.png";
import muteimg from "../assets/muteimg.png";
import hestoryimg from "../assets/notyet.png";
import blockimg from "../assets/blockimg.png";
import { AppContext } from "./ContextApi";
import { useFocusEffect } from "@react-navigation/native";

// images
import walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";

const ChatTransactionScreen = ({ navigation, route }) => {
  const contact = route.params?.contact || {
    displayName: "Abdullah Ahmed",
    phoneNumbers: [{ number: "9899334317" }],
    recipientUpiId: "tayyabk@ybl", // fallback sample UPI
  };
const [blockVisible, setBlockVisible] = useState(false);
const [isBlocked, setIsBlocked] = useState(false);
const [modalMode, setModalMode] = useState("block"); // can be "block" or "unblock"
const [loading, setLoading] = useState(false);

  const { BACKEND_URL } = useContext(AppContext);

  const [menuVisible, setMenuVisible] = useState(false);
  const flatListRef = useRef(null);
  const [inputText, setInputText] = useState("");
  const [chatData, setChatData] = useState(
 [
  { type: "date", id: "d1", text: "2 Sep 2025" },
  {
    type: "receiverAmount",
    id: "ra1",
    amount: "500",
    time: "1:02 pm",
    status: "SUCCESS",
    success: true,
    transactionType: "CREDIT",
    fromWallet: "John Doe",
    fromWalletId: "WALLET123",
    fromWalletIcon: walletimg,
    toWallet: "My Wallet",
    toWalletId: "WALLET456",
    toWalletIcon: userimg,
    paymentMethod: "UPI",
    transactionId: "TXN1001",
    dateTime: "2025-09-02T13:02:00Z",
  },
  { type: "receiverMessage", id: "r1", text: "Yes, I received it. Thanks!", time: "1:08 pm" },

  { type: "date", id: "d2", text: "3 Sep 2025" },

  { type: "senderMessage", id: "s1", text: "Hey, did you get the money?", time: "1:07 pm" },

  {
    type: "senderAmount",
    id: "sa1",
    amount: "100",
    desc: "Electricity bill payment Sept",
    time: "1:07 pm",
    status: "FAILED",
    success: false,
    transactionType: "DEBIT",
    fromWallet: "My Wallet",
    fromWalletId: "WALLET456",
    fromWalletIcon: walletimg,
    toWallet: "Electricity Board",
    toWalletId: "WALLET789",
    toWalletIcon: userimg,
    paymentMethod: "Card",
    transactionId: "TXN1002",
    dateTime: "2025-09-03T13:07:00Z",
  },
  {
    type: "senderAmount",
    id: "sa2",
    amount: "200",
    desc: "Electricity bill payment Sept",
    time: "1:08 pm",
    status: "Paid",
    success: true,
    transactionType: "DEBIT",
    fromWallet: "My Wallet",
    fromWalletId: "WALLET456",
    fromWalletIcon: walletimg,
    toWallet: "Electricity Board",
    toWalletId: "WALLET789",
    toWalletIcon: userimg,
    paymentMethod: "Card",
    transactionId: "TXN1002",
    dateTime: "2025-09-03T13:07:00Z",
  },  
]
);

  // 🕒 Format time cleanly
  const getCurrentTime = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

// 🕓 Format time like "3:51 pm"
const formatChatTime = (dateInput) => {
  if (!dateInput) return getCurrentTime();
  const date = new Date(dateInput);
const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  let hours = localTime.getHours();
  const minutes = localTime.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;

  return `${hours}:${minutes} ${ampm}`;
};


const maskPhoneNumber = (phoneNumber) => {
  // Example: +91 93406 61836
  const digits = phoneNumber.replace(/\D/g, ""); // remove non-digits
  const last4 = digits.slice(-4); // last 4 digits
  const masked = "xxxxxx" + last4; // mask first 6 digits
  return masked;
};


// Block Modal
  const BlockModal = () => {

const isUnblockMode = modalMode === "unblock";

    return (
      <Modal transparent visible={blockVisible} animationType="slide">
        <Pressable style={Block.overlay} onPress={() => setBlockVisible(false)}>
            <Pressable style={Block.container}>
              {/* Success Icon */}
              <Image source={isUnblockMode?UnblockImg:BlockImg} style={Block.Image} />

              {/* Title */}
              <Text style={Block.title}>Block this user</Text>
              <Text style={Block.subtitle1}>
            {isUnblockMode
              ? "If you unblock, this user will be able to transfer money and chat with you."
              : "Once blocked, this user won't be able to message you or see your profile."}
              </Text>

            {/* Action buttons */}
            <View style={Block.buttonsRow}>
              <TouchableOpacity
                style={[Block.doneBtnNO,]}
                onPress={() => setBlockVisible(false)}
              >
                <Text style={Block.doneBtnTextNO}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[Block.doneBtnYES,]}
               onPress={() => {
                setIsBlocked((prev) => !prev);
                setBlockVisible(false);
                Alert.alert(
                  isUnblockMode ? "Unblocked" : "Blocked",
                  `${contact.displayName} has been ${isUnblockMode ? "unblocked" : "blocked"}.`
                );
               }}
              >
                <Text style={Block.doneBtnTextYES}>{isUnblockMode ? "Unblock" : "Block"}</Text>
              </TouchableOpacity>
            </View>

            </Pressable>
        </Pressable>
      </Modal>
    );
  };



// ---------------------- fetchChatTransactions ----------------------
const fetchChatTransactions = async () => {
  try {
    setLoading(true); // ✅ start loader
    console.log("🟡 fetchChatTransactions called for", contact?.recipientUpiId);

    // 🔹 Get logged-in user
    const storedUser = await AsyncStorage.getItem("userData");
    const userData = storedUser ? JSON.parse(storedUser) : null;
    const uuid = userData?.uuid;
    if (!uuid) {
      console.warn("⚠️ No user UUID - cannot fetch chat transactions");
      return;
    }

    // 🔹 Prepare payload
    const payload = {
      recipientUpiId: contact?.recipientUpiId || "dfdf",
      page: "0",
      size: "50",
      sortBy: "dateTime",
      sortDirection: "desc",
      requestType: "FETCH_TRANSACTIONS",
      uuid,
    };

    console.log("📤 Fetch chat transactions payload:", payload);

    // 🔹 API call
    const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    console.log("📡 Response received, status:", res.status);
    const data = await res.json();
    console.log("📥 fetchChatTransactions response:", data);
    console.log("🔍 Fetching transactions for:", contact.recipientUpiId, uuid);

    // 🔹 Check for valid data
    const transactions = Array.isArray(data?.transactionHistory)
      ? data.transactionHistory
      : [];

      if (transactions.length === 0) {
        setLoading(false);
        console.log("⚠️ No transactions found for this contact");
        return;
    }

    // 🔹 Transform backend data into chat messages
    const newItems = transactions.map((tx) => {
      const isCredit = tx.transactionType === "CREDIT";
      const isMessage = tx.requestType === "SEND_MESSAGE" || tx.message;

      const time =
        tx.transactionDate || tx.dateTime
          ? formatChatTime(tx.transactionDate || tx.dateTime)
          : getCurrentTime();

      if (isMessage) {
        const fromIsMe = tx.fromUuid === uuid || tx.fromWallet === "My Wallet";
        return {
          id: tx.transactionId || `${tx.dateTime}_${Math.random()}`,
          type: fromIsMe ? "senderMessage" : "receiverMessage",
          text: tx.message || tx.text || "",
          time,
          raw: tx,
        };
      } else {
        return {
          id: tx.transactionId || `${tx.dateTime}_${Math.random()}`,
          type: isCredit ? "receiverAmount" : "senderAmount",
          amount:
            tx.amount?.toString() ||
            tx.transferredAmount?.toString() ||
            "0",
          status: tx.status === "FAILED" ? "Failed" : "Paid",
          success: tx.status !== "FAILED",
          pending: false,
          time,
          raw: tx,
        };
      }
    });

// 🔹 Group messages by date
const grouped = {};
newItems.forEach((item) => {
  const dateObj = new Date(item.raw?.dateTime || item.raw?.transactionDate || Date.now());
  const localDate = new Date(dateObj.getTime() - dateObj.getTimezoneOffset() * 60000);

  // Format date label (e.g., "Today", "2 Sep 2025")
  const today = new Date();
  const isToday =
    localDate.getDate() === today.getDate() &&
    localDate.getMonth() === today.getMonth() &&
    localDate.getFullYear() === today.getFullYear();

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dateLabel = isToday
  ? "Today"
  : `${localDate.getDate()} ${months[localDate.getMonth()]} ${localDate.getFullYear()}`;

  if (!grouped[dateLabel]) grouped[dateLabel] = [];
  grouped[dateLabel].push(item);
});



// 🗓️ Ensure "Today" always appears last (bottom of chat)
const sortedDateLabels = Object.keys(grouped).sort((a, b) => {
  if (a === "Today") return 1;      // move Today to end
  if (b === "Today") return -1;
  // otherwise sort by actual date value
  const aDate = new Date(grouped[a][0]?.raw?.dateTime || grouped[a][0]?.raw?.transactionDate || a);
  const bDate = new Date(grouped[b][0]?.raw?.dateTime || grouped[b][0]?.raw?.transactionDate || b);
  return aDate - bDate;
});

// 🔹 Create final chat array with date dividers
const mergedWithDates = [];
sortedDateLabels.forEach((dateLabel) => {
  mergedWithDates.push({
    type: "date",
    id: `date_${dateLabel}`,
    text: dateLabel,
  });
  grouped[dateLabel].forEach((msg) => mergedWithDates.push(msg));
});

// 🔹 Sort by time ascending
mergedWithDates.sort(
  (a, b) =>
    new Date(a.raw?.dateTime || a.time) - new Date(b.raw?.dateTime || b.time)
);

// ✅ Merge instead of replace, so new messages just append/update
setChatData((prev) => {
  if (!prev || prev.length === 0) return mergedWithDates;

  const prevIds = new Set(prev.map((m) => m.id));
  const newMerged = mergedWithDates.filter((m) => !prevIds.has(m.id));
  const combined = [...prev, ...newMerged];

  // Sort again by date/time so order stays correct
  combined.sort(
    (a, b) =>
      new Date(a.raw?.dateTime || a.time) - new Date(b.raw?.dateTime || b.time)
  );

  return combined;
});

    setLoading(false); // ✅ stop loader at the end
    console.log("✅ Chat data updated with", newItems.length, "new items");
  } catch (err) {
    console.error("❌ Error in fetchChatTransactions:", err);
  }
};


// ---------------------- handleSend ----------------------
const handleSend = async () => {
  try {
    const input = inputText.trim();
    if (!input) return;

    // Get stored user
    const storedUser = await AsyncStorage.getItem("userData");
    const userData = storedUser ? JSON.parse(storedUser) : null;
    const uuid = userData?.uuid;
    if (!uuid) {
      Alert.alert("Error", "User not logged in or missing UUID.");
      return;
    }

    setInputText(""); // clear input immediately

    const isAmount = !isNaN(parseFloat(input)) && parseFloat(input) > 0;

    if (isAmount) {
      // ---- SEND AMOUNT ----
      const body = {
        uuid,
        amount: parseFloat(input),
        requestType: "TRANSFER_MONEY",
        paymentMethod: "UPI",
        recipientUpiId: contact.recipientUpiId,
      };

      console.log("📤 Sending amount:", body);

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json();
      console.log("📥 Amount Response:", data);

      if (!res.ok) {
        throw new Error(data?.message || "Server returned an error.");
      }

      Alert.alert("Success", `Sent AED ${body.amount} successfully.`);
    } else {
      // ---- SEND MESSAGE ----
      const body = { message: input };
      console.log("📤 Sending message:", body);

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json();
      console.log("📥 Message Response:", data);

      if (!res.ok) {
        throw new Error(data?.message || "Server returned an error.");
      }
    }

    // ---- REFRESH CHAT/TRANSACTIONS ----
    await fetchChatTransactions();

  } catch (err) {
    console.error("❌ handleSend error:", err);
    Alert.alert("Error", err.message || "Something went wrong. Please try again.");
  }
};






// ✅ Fetch transactions when screen is focused
useFocusEffect(
  useCallback(() => {
   fetchChatTransactions(); 
  }, [contact])
);

// 🔽 Auto-scroll only when a new message is added (not every render)
useEffect(() => {
  if (
    flatListRef.current &&
    !flatListRef.current.isUserScrolling && // only if user isn’t scrolling
    chatData.length > 0
  ) {
    flatListRef.current.scrollToOffset({ offset: 0, animated: true });
  }
}, [chatData]);



  // 💬 Render chat items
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

      case "senderAmount":{
   const tx = item.raw || item;
  const isCredit = tx.transactionType === "CREDIT";
  const topLine = isCredit ? "Received From" : "Paid To";

  // Safe extractions and fallbacks
  const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
  const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
  const walletId = tx.toWalletId || tx.fromWalletId;
  const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
  const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;

  // Attempt to reuse any icons passed from backend, otherwise fallback to default
  const leftsideImage = userimg || null;
  const rightsideImage = walletimg|| null;

  const paymentMethod = tx.paymentMethod || tx.method || "UPI";
        return (
          <TouchableOpacity
                  onPress={() =>
        navigation.navigate("TransactionDetailsScreenUser", {
          data: {
            name: externalLabel || "Unknown",
            walletId: walletId,
            amount: tx.amount || item.amount,
            date: tx.dateTime || new Date().toISOString(),
            transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
            moneytransfertype: topLine,
            paymentMethod: paymentMethod,
            leftsideLabel: contact.displayName || "No name",
            leftsideImage: leftsideImage,
            leftsideId: contact.recipientUpiId || "no id",
            rightsideLabel: selfLabel,
            rightsideImage: rightsideImage,
            rightsideId: rightsideId,
          },
          pot: { id: walletId, name: externalLabel },
          status: tx.status === "FAILED" ? "failed" : "success",
        })
      }
            activeOpacity={0.8}
            style={[
              styles.transactionCard,
              item.pending
                ? { backgroundColor: "#FFF7E0" }
                : item.success
                ? styles.paidCard
                : styles.failedCard,
              styles.rightAlign,
            ]}
          >
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                <Text style={styles.AED}>AED</Text>
                <Text style={[styles.amountText, { color: "#C7A348" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(16)} color="#C7A348" />
            </View>

            <View style={styles.separatorLight} />
            <View style={styles.row}>
              <HugeiconsIcon
                icon={
                  item.pending
                    ? MoreVerticalIcon
                    : item.success
                    ? CheckmarkCircle02Icon
                    : CancelCircleIcon
                }
                size={scale(15)}
                color={item.pending ? "gray" : item.success ? "#4BB543" : "#D9534F"}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: item.pending ? "gray" : item.success ? "#4BB543" : "#D9534F" },
                ]}
              >
                {item.status} {item.pending ? "" : `at ${item.time}`}
              </Text>
            </View>
          </TouchableOpacity>
        );
      }
      case "receiverAmount":{

  const tx = item.raw || item;
  const isCredit = tx.transactionType === "CREDIT";
  const topLine = isCredit ? "Received From" : "Paid To";

  const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
  const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
  const walletId = tx.toWalletId || tx.fromWalletId;
  const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
  const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;

  const leftsideImage = userimg || null;
  const rightsideImage = walletimg || null;

  const paymentMethod = tx.paymentMethod || tx.method || "UPI";
        return (
          <TouchableOpacity
          onPress={() =>
        navigation.navigate("TransactionDetailsScreen", {
          data: {
            name: externalLabel || "Unknown",
            walletId: walletId,
            amount: tx.amount || item.amount,
            date: tx.dateTime || new Date().toISOString(),
            transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
            moneytransfertype: topLine,
            paymentMethod: paymentMethod,
            leftsideLabel: contact.displayName || "no name",
            leftsideImage: leftsideImage,
            leftsideId: contact.recipientUpiId || "No id",
            rightsideLabel: selfLabel,
            rightsideImage: rightsideImage,
            rightsideId: rightsideId,
          },
          pot: { id: walletId, name: externalLabel },
          status: tx.status === "FAILED" ? "failed" : "success",
        })
      }
            activeOpacity={0.8} style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}>
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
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
          </TouchableOpacity>
        );
      }
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0} 
    >
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={[styles.header, { marginTop: verticalScale(10) }]}>
            <TouchableOpacity style={{ marginLeft: scale(4) }} onPress={() => navigation.goBack()}>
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
                <Text style={styles.contactName}>{contact.displayName}</Text>
                <Text style={styles.contactNumber}>
                  {contact.phoneNumbers ? contact.phoneNumbers[0].number : ""}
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
                      onPress={() => {
                        setMenuVisible(false);
                        navigation.navigate("Reminderpage");
                      }}
                    >
                      <Image source={reminderimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>Manage Reminder</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                      <Image source={muteimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>Mute</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}
                      onPress={() => {
                        setMenuVisible(false);
                        navigation.navigate("ChatTransactionHistory", { contact });
                      }}
                    >
                      <Image source={hestoryimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>History</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}
                      onPress={() => {
                        setMenuVisible(false);
                        setBlockVisible(true); // 👈 show block modal
                        setModalMode(isBlocked ? "unblock" : "block"); // 👈 dynamically set mode
                      }}>
                      <Image source={blockimg} style={styles.menuIcon} />
                      <Text style={styles.menuText}>{isBlocked ? "Unblock" : "Block"}</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>

          {/* Chat List */}
{loading ? (
  <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
    <ActivityIndicator size="large" color="#C7A348" />
    <Text style={{ marginTop: scale(10), color: "#C7A348" }}>Loading...</Text>
  </View>
) : (
    <FlatList
      ref={flatListRef}
      data={[...chatData].reverse()}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      inverted
      showsVerticalScrollIndicator={false}
      onScrollBeginDrag={() => (flatListRef.current.isUserScrolling = true)}
      onMomentumScrollEnd={() => (flatListRef.current.isUserScrolling = false)}
      ListEmptyComponent={() => (
        <View style={{ alignItems: "center", marginTop: scale(40) }}>
          <Text style={{ color: "gray" }}>No chat history yet</Text>
        </View>
      )}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "flex-end",
        paddingHorizontal: scale(16),
        paddingBottom: verticalScale(20), // small padding is enough now
        backgroundColor: "#fff",
      }}
      style={{ flex: 1 }}
    />
)}

          {/* Input */}
{/* Input Section */}
{isBlocked ? (
  <View style={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(10) }}>
    <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#fff",
            borderRadius: 10,
            borderWidth: 1,
            borderColor: "#C19945",
            padding: scale(10),
          }}
    >
      <View style={{ flexDirection:"row",alignItems:"center" }}>
        <Text style={{ color: "#000", fontSize: RFValue(18),fontWeight:"500" }}>{maskPhoneNumber(contact.phoneNumbers[0].number).slice(0,6)}</Text>
        <Text style={{ color: "#000", fontSize: RFValue(15),fontWeight:"500",marginTop:scale(2) }}>{maskPhoneNumber(contact.phoneNumbers[0].number).slice(6,)} has been blocked</Text>
      </View>

      <TouchableOpacity
        onPress={() => {
          setModalMode("unblock"); // 👈 switch modal to unblock mode
          setBlockVisible(true);
        }}
        style={{
          borderWidth: 1,
          borderColor: "#E0C7A6",
          borderRadius: 8,
          paddingVertical: 4,
          paddingHorizontal: 10,
        }}
      >
        <Text style={{ color: "#C19945", fontWeight: "600" }}>Unblock</Text>
      </TouchableOpacity>
    </View>
  </View>
) : (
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
)}

        </View>

        <BlockModal />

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
  headerInfo: {flexDirection: "row", alignItems: "center", flex: 1 },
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
  contactName: { fontWeight: "500", color: "#000",fontSize: RFValue(16) },
  contactNumber: { fontSize: RFValue(11), color: "gray" },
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
    color: "#00000075",
    fontSize: RFValue(13),
    marginVertical: verticalScale(8),
    fontWeight: "500",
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
  messageTextRight: { color: "#000", fontSize: RFValue(13),fontWeight:"500" },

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
    borderBottomRightRadius:scale(20),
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

  row: { flexDirection: "row", alignItems: "center",gap:scale(4) },
  amountText: { fontWeight: "700", fontSize: RFValue(16), color: "#000" },
  AED: { fontWeight: "600", fontSize: RFValue(11), color: "#000", },
  failedText: { fontSize: RFValue(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: RFValue(11), marginLeft: 4 },
  separator: { height: 0.9, backgroundColor: "white", marginTop: 6 },
  separatorLight: { height: 0.9, backgroundColor: "#EBD79B", marginTop: 6 },
  bottomInputWrapper: {
  // position: "absolute",
  // bottom: scale(0),
  // left: scale(0) ,
  // right: scale(0),
  paddingVertical: scale(8),
  backgroundColor: "#fff",
},

  inputContainer: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#C7A348", borderRadius: 20, paddingHorizontal: 15, paddingVertical: 6, marginHorizontal: 10, backgroundColor: "#fff" },
  input: { flex: 1, fontSize: RFValue(13), color: "#000", marginRight: 8 },
  sendButton: { width: scale(28), height: scale(28), borderRadius: scale(20), backgroundColor: "#FAF0E6", borderWidth: 2, borderColor: "#C19945", justifyContent: "center", alignItems: "center" },
});



// BlockModal stylesheet 
const Block = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(20),
    paddingBottom: moderateScale(25),
  },
  Image: {
    width: scale(60),
    height: scale(60),
    resizeMode: "contain",
    marginBottom: verticalScale(10),
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: "800",
    color: "#000",
    marginBottom: verticalScale(6),
    textAlign: "center",
  },
  subtitle1: {
    fontSize: moderateScale(14),
    color: "#555",
    textAlign: "center",
    width:scale(250)
  },
  subtitle2: {
    fontSize: moderateScale(14),
    color: "#555",
    marginBottom: verticalScale(20),
    textAlign: "center",
  },
  userinfo: {
    borderWidth: moderateScale(1),
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(55),
    height: scale(55),
    borderRadius: scale(55) / 2,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: moderateScale(6),
  },
  avatar: {
    width: scale(40),
    height: scale(40),
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(18),
    color: "black",
    maxWidth: scale(120), // 👈 restrict width so amount/icon always fit
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "90%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
    buttonsRow: {
    flexDirection: "row",
    marginTop: verticalScale(10),
    width: "90%",
    // gap: moderateScale(25),
    justifyContent:"space-between"
  },
    doneBtnNO: {
    backgroundColor: "#C19945",
    width: "48%",
    paddingVertical: verticalScale(12),  // scaled
    borderRadius: moderateScale(8),      // scaled
    alignItems: "center",
  },
  doneBtnYES: {
    backgroundColor: "#fff",
    borderColor: "#C19945",
    borderWidth: moderateScale(1),
    width: "48%",
    paddingVertical: verticalScale(12),  // scaled
    borderRadius: moderateScale(8),      // scaled
    alignItems: "center",
  },
  doneBtnTextNO: {
    color: "#fff",
    fontSize: moderateScale(16),         // scaled
    fontWeight: "700",
    textAlign: "center",
  },
  doneBtnTextYES: {
    color: "#C19945",
    fontSize: moderateScale(16),         // scaled
    fontWeight: "700",
    textAlign: "center",
  },
});



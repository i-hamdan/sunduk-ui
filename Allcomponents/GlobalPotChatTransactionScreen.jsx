import React, { useState, useRef, useContext, useCallback, useEffect, useMemo } from "react";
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
  PermissionsAndroid,
  Alert,
  Share,
  Linking,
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
  ArrowUp01Icon,
  ArrowDown01Icon,
  CheckmarkCircle01Icon,
} from "@hugeicons/core-free-icons";
import { AppContext } from "./ContextApi";
import axios from "axios";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LinearGradient from "react-native-linear-gradient";
import HealthCareImage from "../assets/GlobalScreenimages/healthimg.png"

// Images
import Muneeb from "../assets/globalchatscreen/Muneeb.jpg"
import Abdullah from "../assets/globalchatscreen/Abdullah.jpg"
import IslamSir from "../assets/globalchatscreen/IslamSir.jpg"
import Bilal from "../assets/globalchatscreen/Bilal.jpg"
import Model from "../assets/globalchatscreen/Model1.jpg"
import Model2 from "../assets/globalchatscreen/Model2.jpg"
import User from "../assets/addpotimages/user.png"

const GlobalPotChatTransactionScreen = ({ navigation, route }) => {

  // SIMPLE GROUP HEADER DATA
  const groupMeta = {
    name: "Medical",
    subtitle: "AED 45000 left",
  };


  //  CONTEXT (SAME AS BEFORE)

  const {
    userData,
    BACKEND_URL,
    ChatReminder,
    setChatReminder,
  } = useContext(AppContext);

  //  REFS & BASIC STATE (SAME AS BEFORE)

  const flatListRef = useRef(null);
  const inputRef = useRef(null);

  const [inputText, setInputText] = useState("");

  //  GROUP CONFIG (NEW – REQUIRED)
  // In a group chat, every message usually comes like this from backend:
  // {
  // "senderId": "u3",
  // "content": "I paid",
  // "dateTime": "2025-12-14T10:30:00Z"
  // }
  // But UI needs = senderName: "Bilal"
  const GROUP_USERS = [
    { id: "u1", name: "Rehan" },
    { id: "u2", name: "Abdul" },
    { id: "u3", name: "Bilal" },
    { id: "u4", name: "Faizan" },
    { id: "u5", name: "Ayaan" },
  ];

  const MY_USER_ID = "u1"; // later replace with userData.uuid

  //  CHAT DATA (GROUP PAYLOAD)
  //   Backend compatible

  const [chatData, setChatData] = useState([
    {
      id: "m1",
      type: "receiverMessage",
      text: "Guys, did anyone pay the electricity bill?",
      time: "1:01 pm",
      dateTime: "2025-09-02T13:01:00Z",
      senderId: "u2",
      senderName: "Abdul",
    },
    {
      id: "m2",
      type: "senderMessage",
      text: "Yes, I paid it.",
      time: "1:03 pm",
      dateTime: "2025-09-02T13:03:00Z",
      senderId: "u1",
      senderName: "Rehan",
    },
    {
      id: "m3",
      type: "receiverAmount",
      amount: "500",
      time: "1:05 pm",
      dateTime: "2025-09-02T13:05:00Z",
      status: "Received",
      success: true,
      transactionType: "CREDIT",
      senderId: "u3",
      senderName: "~Bilal",
      isAnonymous: false,
      fromWallet: "Bilal",
      fromWalletId: "snfj24683434sdsd",
      toWallet: "Medical",
      toWalletId: "AEB72468MUEE123434",
      paymentMethod: "UPI",
      transactionId: "TXN_GP_001",
      paymentTag: "#Zakat this payment is for zakat",
      icon: Bilal,
    },
    {
      id: "m4",
      type: "senderAmount",
      amount: "200",
      desc: "Electricity bill payment Sept",
      time: "2:15 pm",
      dateTime: "2025-09-03T14:15:00Z",
      status: "Paid",
      success: true,
      transactionType: "DEBIT",
      senderId: "u1",
      senderName: "Rehan",
      isAnonymous: false,
      fromWallet: "Rehan Wallet",
      fromWalletId: "2323dcfdfw3232323",
      toWallet: "Medical",
      toWalletId: "AEB72468MUEE123434",
      paymentMethod: "Card",
      transactionId: "TXN_GP_002",
      paymentTag: "#Fuel fuel payment",
      icon: Muneeb,
    },
    {
      id: "m7",
      type: "receiverAmount",
      amount: "150",
      time: "4:10 pm",
      dateTime: "2025-12-14T16:10:00Z",
      status: "Received",
      success: true,
      transactionType: "CREDIT",
      senderId: "u7",
      senderName: "Islam Mansuri",
      isAnonymous: true,
      fromWallet: "Islam Wallet",
      fromWalletId: "W232321212DDE",
      toWallet: "Medical",
      toWalletId: "AEB72468MUEE123434",
      paymentMethod: "UPI",
      transactionId: "TXN_GP_004",
      paymentTag: "#Hospital contribution",
      icon: IslamSir,
    },
    {
      id: "m8",
      type: "receiverAmount",
      amount: "300",
      time: "4:30 pm",
      dateTime: "2025-12-14T16:30:00Z",
      status: "Received",
      success: true,
      transactionType: "CREDIT",
      senderId: "u5",
      senderName: "Ayaan",
      isAnonymous: false,
      fromWallet: "Ayaan Wallet",
      fromWalletId: "WAL34342321FD32323",
      toWallet: "Medical",
      toWalletId: "AEB72468MUEE123434",
      paymentMethod: "UPI",
      transactionId: "TXN_GP_005",
      paymentTag: "#Donation",
      icon: Bilal
    },
    // PAID FROM POT — NO isAnonymous (unchanged)
    {
      id: "m6",
      type: "senderAmount",
      amount: "245",
      time: "3:30 pm",
      dateTime: "2025-12-14T15:30:00Z",
      status: "Paid",
      success: true,
      transactionType: "DEBIT",
      senderId: "u19",
      senderName: "Abdullah",
      paidFromPot: true,
      fromWallet: "Medical",
      fromWalletId: "AEB72468MFHTUEE123434",
      toWallet: "Ibrahim",
      toWalletId: "1212323232323232323dsdsdsd",
      paymentMethod: "Card",
      transactionId: "TXN_GP_003",
      paymentTag: "#Zakat payment for Typhoid",
      icon: Model,
    },
    {
      id: "m61",
      type: "senderAmount",
      amount: "245",
      time: "3:30 pm",
      dateTime: "2025-12-14T15:30:00Z",
      status: "Paid",
      success: true,
      transactionType: "DEBIT",
      senderId: "u1",
      senderName: "Rehan",
      paidFromPot: true,
      fromWallet: "Medical",
      fromWalletId: "AEB72468MUEEFGTG123434",
      toWallet: "Samy",
      toWalletId: "1212323232323232323dsdsdsd",
      paymentMethod: "Card",
      transactionId: "TXN_GP_003",
      paymentTag: "#Hospital payment for Typhoid",
      icon: Model2,
    },
    {
      id: "m5",
      type: "receiverMessage",
      text: "Thanks Rehan 👍",
      time: "2:17 pm",
      dateTime: "2025-12-14T14:17:00Z",
      senderId: "u4",
      senderName: "Faizan",
    },
    {
      id: "m88",
      type: "receiverAmount",
      amount: "280",
      time: "4:30 pm",
      dateTime: "2025-12-17T16:30:00Z",
      status: "Received",
      success: true,
      transactionType: "DEBIT",
      senderId: "u51",
      senderName: "Rehman",
      isAnonymous: true,
      fromWallet: "Rehman Wallet",
      fromWalletId: "CVCV23234545FVDFSDSD",
      toWallet: "Medical",
      toWalletId: "AEB72468MUEE123434",
      paymentMethod: "UPI",
      transactionId: "TXN_GP_005",
      paymentTag: "#Donation",
      icon: Muneeb
    },
  ]);

  // for Anonymous
  const getDisplayName = (item) => {
    if (item.isAnonymous) {
      return {
        name: "~Anonymous",
        code: item.anonymousCode || "#0000",
      };
    }

    return {
      name: item.senderName,
      code: null,
    };
  };

  // for today date
  const getDateLabelFromDateTime = (dateTime) => {
    if (!dateTime) return "Unknown Date";

    const date = new Date(dateTime);
    if (isNaN(date)) return "Unknown Date";

    const today = new Date();

    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    if (isToday) return "Today";

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };


  const chatDataWithDates = useMemo(() => {
    const output = [];
    let lastDateLabel = null;

    chatData.forEach((item) => {
      // Skip if already a date item (we auto-handle)
      if (item.type === "date") return;

      const dateLabel = getDateLabelFromDateTime(item.dateTime);

      if (dateLabel !== lastDateLabel) {
        output.push({
          id: `date_${dateLabel}`,
          type: "date",
          text: dateLabel,
        });
        lastDateLabel = dateLabel;
      }

      output.push(item);
    });

    return output;
  }, [chatData]);


  //  TYPE NORMALIZER (NEW – IMPORTANT)
  //  UI safety for backend mistakes
  const normalizeType = (item) => {
    if (!item.senderId) return item.type;

    const isMine = item.senderId === MY_USER_ID;

    if (
      item.type === "senderMessage" ||
      item.type === "receiverMessage"
    ) {
      return isMine ? "senderMessage" : "receiverMessage";
    }

    if (
      item.type === "senderAmount" ||
      item.type === "receiverAmount"
    ) {
      return isMine ? "senderAmount" : "receiverAmount";
    }

    return item.type;
  };

  // ================== STATIC (TEMP) DATA ==================
  const progressPct = 45.8; // <-- static percentage

  //  RENDER CHAT ITEM
  //  ONLY senderName ADDED
  //  Existing amount UI stays untouched
  const renderItem = ({ item }) => {
    const finalType = normalizeType(item);

    switch (finalType) {
      case "date":
        return (
          <Text style={styles.dateDivider}>
            {item.text}
          </Text>
        );

      case "senderMessage":
        return (
          <View style={styles.messageBubbleRight}>
            <Text style={styles.messageTextRight}>
              {item.text}
            </Text>
            <Text style={styles.timeText}>
              {item.time}
            </Text>
          </View>
        );

      case "receiverMessage":
        return (
          <View style={styles.messageBubbleLeft}>
            <Text style={styles.senderName}>
              {item.senderName}
            </Text>
            <Text style={styles.messageTextLeft}>
              {item.text}
            </Text>
            <Text style={styles.timeTextLight}>
              {item.time}
            </Text>
          </View>
        );

      case "senderAmount": {
        const tx = item.raw || item;
        const paymentTag = tx.paymentTag ? tx.paymentTag : ""

        const isPaidFromPot = item.paidFromPot === true;


        if (isPaidFromPot) {

          const tx = item.raw || item;
          const isCredit = tx.transactionType === "CREDIT";
          const topLine = isCredit ? "Received From" : "Paid To";

          // Safe extractions and fallbacks
          const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
          const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
          const walletId = tx.toWalletId || tx.fromWalletId;
          const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
          const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;
          const paymentTag = tx.paymentTag ? tx.paymentTag : ""
          // Attempt to reuse any icons passed from backend, otherwise fallback to default
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";



          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    walletId: walletId,
                    amount: tx.amount || item.amount,
                    date: tx.dateTime || new Date().toISOString(),
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: externalLabel || "No name",
                    leftsideImage: leftsideImage,
                    leftsideId: leftsideId,
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                    senderName: tx.senderName
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              style={[
                styles.transactionCard,
                paymentTag && { padding: scale(12) },
                item.pending
                  ? { backgroundColor: "#FFF7E0" }
                  : item.success
                    ? styles.paidCard
                    : styles.failedCard,
                styles.centerAlign,
                {
                  borderWidth: 1.5,
                  borderStyle: "dashed",
                  borderColor: "#fff",
                }
              ]}
            >
              <View style=
                {[styles.row, { justifyContent: "space-between", }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={styles.AED}>AED</Text>
                  <Text style={[styles.amountText, { color: "white" }]}>{item.amount}</Text>
                </View>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color={item.pending ? "gray" : item.success ? "#fff" : "#D9534F"} />
              </View>
              {paymentTag && (() => {
                const shortText =
                  paymentTag.length > 25
                    ? paymentTag.substring(0, 25) + "..."
                    : paymentTag
                return (<Text
                  numberOfLines={1} // ⛔ show single line only
                  // ellipsizeMode="tail" // ➕ add "..." at the end
                  style={{ flexWrap: "wrap", marginTop: scale(6) }}>
                  {shortText.split(/(\#[A-Za-z0-9_]+)/g).map((part, index) => {
                    const isTag = part.startsWith("#");
                    return (
                      <Text
                        key={index}
                        style={{
                          color: isTag ? "white" : "#FFFFFFA6", // 🟡 Yellow for tag, gray for normal text
                          fontWeight: isTag ? "600" : "400",
                          fontSize: scale(13),
                        }}
                      >
                        {part}
                      </Text>
                    );
                  })}
                </Text>)
              })()}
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
                  size={scale(18)}
                  color="#fff"

                />
                <Text
                  style={[
                    styles.statusText,
                    { color: "#FFFFFFA6" },
                  ]}
                >
                  {item.status} {item.pending ? "" : `at ${item.time}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }
        else {

          const tx = item.raw || item;
          const isCredit = tx.transactionType === "CREDIT";
          const topLine = "Paid from";

          // Safe extractions and fallbacks
          const externalLabel = tx.fromWallet || tx.fromWalletName
          const selfLabel = tx.toWallet || tx.toWalletName
          const walletId = tx.toWalletId || tx.fromWalletId;
          const leftsideId = tx.fromWalletId;
          const rightsideId = tx.toWalletId;
          const paymentTag = tx.paymentTag ? tx.paymentTag : ""
          // Attempt to reuse any icons passed from backend, otherwise fallback to default
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    amount: tx.amount || item.amount,
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: externalLabel || "No name",
                    leftsideImage: leftsideImage,
                    leftsideId: leftsideId || "no id",
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              style={[
                styles.transactionCard,
                paymentTag && { padding: scale(12) },
                item.pending
                  ? { backgroundColor: "#FFF7E0" }
                  : item.success
                    ? styles.paidCard
                    : styles.failedCard,
                styles.rightAlign,
              ]}
            >
              <View style=
                {[styles.row, { justifyContent: "space-between", }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={styles.AED}>AED</Text>
                  <Text style={[styles.amountText, { color: "white" }]}>{item.amount}</Text>
                </View>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color={item.pending ? "gray" : item.success ? "#fff" : "#D9534F"} />
              </View>
              {paymentTag && (() => {
                const shortText =
                  paymentTag.length > 25
                    ? paymentTag.substring(0, 25) + "..."
                    : paymentTag
                return (<Text
                  numberOfLines={1} // ⛔ show single line only
                  // ellipsizeMode="tail" // ➕ add "..." at the end
                  style={{ flexWrap: "wrap", marginTop: scale(6) }}>
                  {shortText.split(/(\#[A-Za-z0-9_]+)/g).map((part, index) => {
                    const isTag = part.startsWith("#");
                    return (
                      <Text
                        key={index}
                        style={{
                          color: isTag ? "white" : "#FFFFFFA6", // 🟡 Yellow for tag, gray for normal text
                          fontWeight: isTag ? "600" : "400",
                          fontSize: scale(13),
                        }}
                      >
                        {part}
                      </Text>
                    );
                  })}
                </Text>)
              })()}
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
                  size={scale(18)}
                  color="#fff"

                />
                <Text
                  style={[
                    styles.statusText,
                    { color: "#FFFFFFA6" },
                  ]}
                >
                  {item.status} {item.pending ? "" : `at ${item.time}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }

      }

      case "receiverAmount": {

        const tx = item.raw || item;
        const isCredit = tx.transactionType === "CREDIT";
        const paymentTag = tx.paymentTag ? tx.paymentTag : ""
        const isPaidFromPot = item.paidFromPot === true;

        if (isPaidFromPot) {

          const tx = item.raw || item;
          const isCredit = tx.transactionType === "CREDIT";
          const topLine = isCredit ? "Received From" : "Paid To";

          // Safe extractions and fallbacks
          const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
          const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
          const walletId = tx.toWalletId || tx.fromWalletId;
          const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
          const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;
          const paymentTag = tx.paymentTag ? tx.paymentTag : ""
          // Attempt to reuse any icons passed from backend, otherwise fallback to default
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";



          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    walletId: walletId,
                    amount: tx.amount || item.amount,
                    date: tx.dateTime || new Date().toISOString(),
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: externalLabel || "No name",
                    leftsideImage: leftsideImage,
                    leftsideId: leftsideId,
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                    senderName: tx.senderName
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              activeOpacity={0.8} style={[styles.transactionCard, styles.receivedCard, styles.centerAlign, styles.whiteCard,
              {
                borderWidth: 1.5,
                borderStyle: "dashed",
                borderColor: "#C7A348",
              }
              ]}>


              <LinearGradient
                colors={[
                  "rgba(255,255,255,0.0)", // center stays white
                  "rgba(213,18,18,0.18)",  // red edge glow
                ]}
                start={{ x: 0.3, y: 0.6 }}   // center
                end={{ x: 1, y: 1 }}         // edges
                style={styles.innerGradient}
                pointerEvents="none"
              />

              {/* CONTENT */}
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <Text style={styles.senderName}>
                  {item.senderName}
                </Text>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color="gray" />
              </View>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={[styles.AED, { color: "#000" }]}>AED</Text>
                  <Text style={[styles.amountText, { color: "#C19945" }]}>{item.amount}</Text>
                </View>

              </View>

              {paymentTag && (() => {
                const shortText =
                  paymentTag.length > 25
                    ? paymentTag.substring(0, 25) + "..."
                    : paymentTag
                return (<Text
                  numberOfLines={1} // ⛔ show single line only
                  // ellipsizeMode="tail" // ➕ add "..." at the end
                  style={{ flexWrap: "wrap", marginTop: scale(6) }}>
                  {shortText.split(/(\#[A-Za-z0-9_]+)/g).map((part, index) => {
                    const isTag = part.startsWith("#");
                    return (
                      <Text
                        key={index}
                        style={{
                          color: isTag ? "#C19945" : "gray", // 🟡 Yellow for tag, gray for normal text
                          fontWeight: isTag ? "600" : "400",
                          fontSize: scale(13)
                        }}
                      >
                        {part}
                      </Text>
                    );
                  })}
                </Text>)
              })()}

              <View style={styles.separator} />
              <View style={styles.row}>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(18)} color="#0A800E75" />
                <Text style={[styles.statusText, { color: item.pending ? "gray" : item.success ? "#0A800E75" : "#D9534F" }]}>
                  {item.status} at {item.time}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }

        else {

          const tx = item.raw || item;
          const isCredit = tx.transactionType === "CREDIT";
          const topLine = isCredit ? "Received From" : "Paid To";

          // Safe extractions and fallbacks
          const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
          const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
          const walletId = tx.toWalletId || tx.fromWalletId;
          const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
          const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;
          const paymentTag = tx.paymentTag ? tx.paymentTag : ""
          // Attempt to reuse any icons passed from backend, otherwise fallback to default
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";



          const { name, code } = getDisplayName(item);
          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    walletId: walletId,
                    amount: tx.amount || item.amount,
                    date: tx.dateTime || new Date().toISOString(),
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: item.isAnonymous ? "~Anonymous" : externalLabel || "No name",
                    leftsideImage: item.isAnonymous ? User : leftsideImage,
                    leftsideId: leftsideId,
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                    code: code
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              activeOpacity={0.8} style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <Text
                  style={[
                    styles.senderName,
                    item.isAnonymous && { color: "#A2001D", fontWeight: "600" },
                  ]}
                >
                  {name}
                </Text>

                <View style={{ flexDirection: "row" }}>
                  {code && (
                    <Text style={{ fontSize: scale(11), color: "#A2001D" }}>
                      {code}
                    </Text>
                  )}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(16)} color={code ? "#A2001D" : "gray"} />
                </View>
              </View>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={[styles.AED, { color: "#000" }]}>AED</Text>
                  <Text style={[styles.amountText, { color: "#C19945" }]}>{item.amount}</Text>
                </View>

              </View>

              {paymentTag && (() => {
                const shortText =
                  paymentTag.length > 25
                    ? paymentTag.substring(0, 25) + "..."
                    : paymentTag
                return (<Text
                  numberOfLines={1} // ⛔ show single line only
                  // ellipsizeMode="tail" // ➕ add "..." at the end
                  style={{ flexWrap: "wrap", marginTop: scale(6) }}>
                  {shortText.split(/(\#[A-Za-z0-9_]+)/g).map((part, index) => {
                    const isTag = part.startsWith("#");
                    return (
                      <Text
                        key={index}
                        style={{
                          color: isTag ? "#C19945" : "gray", // 🟡 Yellow for tag, gray for normal text
                          fontWeight: isTag ? "600" : "400",
                          fontSize: scale(13)
                        }}
                      >
                        {part}
                      </Text>
                    );
                  })}
                </Text>)
              })()}

              <View style={styles.separator} />
              <View style={styles.row}>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(18)} color="#0A800E75" />
                <Text style={[styles.statusText, { color: item.pending ? "gray" : item.success ? "#0A800E75" : "#D9534F" }]}>
                  {item.status} at {item.time}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }
      }


      default:
        return null;
    }
  };

  /* =====================================================
     MAIN RETURN (FIXED STRUCTURE)
  ===================================================== */
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* ================= SIMPLE GLOBAL HEADER ================= */}
        <View style={styles.simpleHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <HugeiconsIcon icon={ArrowLeft02Icon} size={26} color="#000" />
          </TouchableOpacity>
          <View style={styles.simpleHeaderCenter}>
            <View style={styles.actionIconContainer}>
              <Image source={HealthCareImage} style={styles.actionImg} />
            </View>

            <View style={{ flex: 1 }}>
              {/* Title */}
              <Text
                style={styles.simpleHeaderTitle}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                My 4 years old is battling with...
              </Text>



              {/* ===== PROGRESS INFO ROW ===== */}
              <View style={styles.progressInfoRow}>
                <Text style={styles.progressLeftText}>
                  {progressPct.toFixed(0)}% Complete
                </Text>

                <Text style={styles.progressRightText}>
                  AED <Text style={{    fontSize: RFValue(10),
    color: "#C19945",
    fontWeight: "500",}}>45,000 left</Text>
                </Text>
              </View>

              {/* ===== PROGRESS BAR ===== */}
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${progressPct}%` },
                  ]}
                />
              </View>              

            </View>
          </View>


          <TouchableOpacity>
            <HugeiconsIcon icon={MoreVerticalIcon} size={22} color="#000" />
          </TouchableOpacity>
        </View>

        <FlatList
          ref={flatListRef}
          data={[...chatDataWithDates].reverse()}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          inverted
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            paddingHorizontal: scale(16),
            paddingBottom: verticalScale(20),
          }}
        />

        {/* ================= INPUT BAR ================= */}
        <View style={styles.bottomInputWrapper}>

          <View style={[
            styles.inputContainer,
            styles.inputContainerUnfocused,
          ]}>
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>

              <TextInput
                value={inputText}
                onChangeText={setInputText}
                // editable={!disableInput}
                placeholder="Enter amount or chat"
                placeholderTextColor="#C7A348"
                keyboardType="default"
                maxLength={230}
                style={[
                  styles.input,
                ]}
              />
              <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                <HugeiconsIcon icon={Image01Icon} size={25} color="#C7A348" />
                <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
                <TouchableOpacity
                  style={styles.sendButton}
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>

  );
};

export default GlobalPotChatTransactionScreen;


const shadowStyle = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 3,
  elevation: 4,
};

const styles = StyleSheet.create({
  // Main container - Full screen layout
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  // Header section styling
  simpleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: "#00000010",
    borderBottomColor: "#00000010",
  },

  simpleHeaderCenter: {
    flex: 1,
    flexDirection: "row",
    marginRight: scale(20),
    alignItems: "center",
    gap: scale(8)
  },

  simpleHeaderTitle: {
    fontSize: RFValue(16),
    fontWeight: "600",
    color: "#000",
    lineHeight: moderateScale(20)
  },

  simpleHeaderSubtitle: {
    fontSize: RFValue(9),
    color: "#00000075",
    marginTop: verticalScale(2),
  },


  progressInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(4),
  },

  progressLeftText: {
    fontSize: RFValue(9),
    color: "#C19945",
    fontWeight: "600",
  },

  progressRightText: {
    fontSize: RFValue(9),
    color: "#00000075",
    fontWeight: "500",
  },

  progressBarContainer: {
    width: "100%",
    height: 4,
    backgroundColor: "#EAD9A3",
    borderRadius: 2,
    marginTop: verticalScale(4),
  },

  progressBar: {
    height: 4,
    backgroundColor: "#C19945",
    borderRadius: 2,
  },


  // New contact (user that is not saved in contact)
  saveContact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(4),
    paddingVertical: scale(12),
    marginTop: scale(10),
  },
  saveContactText: {
    color: '#000000',
    fontSize: moderateScale(15),
    fontWeight: '500',
    flex: 1,
  },
  saveButton: {
    borderWidth: 1,
    borderColor: '#C199454D',
    height: scale(30),
    width: scale(50),
    borderRadius: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  saveButtonText: {
    fontWeight: '600',
    fontSize: moderateScale(12),
    color: '#C19945',
    textAlign: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: scale(180),
  },
  logoContainer: {
    width: scale(80),
    height: scale(80),
    marginBottom: scale(10),
    resizeMode: 'contain',
  },
  messageHeading: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  messageSubHeading: {
    fontSize: moderateScale(14),
    fontWeight: '400',
    color: '#666666',
    marginBottom: scale(10),
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#C7A348',
    paddingVertical: scale(12),
    paddingHorizontal: scale(24),
    borderRadius: scale(12),
    minWidth: scale(200),
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(16),
    fontWeight: '600',
  },

  // header icon
  actionIconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C199454D",
    overflow: "hidden"
  },
  actionImg: {
    width: scale(60),  // ⬅️ reduce size
    height: scale(60),
    resizeMode: "contain",
  },


  // Modal overlay styling for menu popup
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
  menuText: { fontSize: moderateScale(12), color: "#000" },

  // Date divider styling for chat timeline
  dateDivider: {
    alignSelf: "center",
    color: "#00000075",
    fontSize: moderateScale(15),
    marginVertical: verticalScale(8),
    fontWeight: "500",
  },

  // Message bubble styling - Different for sender/receiver
  messageBubbleLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF", // Golden color for received messages
    borderWidth: 0.3,
    borderColor: "#C7A348",
    borderRadius: scale(20),
    borderBottomLeftRadius: 0, // Distinctive shape for received messages
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6),
    ...shadowStyle,
  },
  messageBubbleRight: {
    alignSelf: "flex-end",
    backgroundColor: "#C7A348",
    borderRadius: scale(20),
    borderBottomRightRadius: 0, // Distinctive shape for sent messages
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    borderWidth: 1,
    borderColor: "#F2E2E2",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6),
    ...shadowStyle,

  },
  messageTextLeft: { color: "#000", fontSize: moderateScale(13), fontWeight: "500" },
  messageTextRight: { color: "#fff", fontSize: moderateScale(13), },


  // Time text styling for messages
  timeText: {
    alignSelf: "flex-end",
    fontSize: moderateScale(10),
    color: "#fff",
    marginTop: 2,
  },
  timeTextLight: {
    alignSelf: "flex-start",
    fontSize: moderateScale(10),
    color: "gray",
    opacity: 0.8,
    marginTop: 2,
  },
  whiteCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#C7A348",
    borderRadius: scale(16),
    overflow: "hidden",
  },

  innerGradient: {
    position: "absolute",

    // 👇 THIS CREATES THE INNER GLOW EFFECT
    top: scale(30),
    left: scale(130),
    right: 0,
    bottom: 0,

  },

  // Transaction card styling - Payment history cards
  transactionCard: {
    borderRadius: scale(20),
    padding: scale(14),
    marginVertical: 8,
    marginHorizontal: scale(6),
    maxWidth: "80%",
    paddingHorizontal: scale(22),
    ...shadowStyle,
  },
  failedCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F2E2E2",
  },
  receivedCard: {
    backgroundColor: "#fff", // Golden for received payments
  },
  paidCard: {
    backgroundColor: "#C7A348",
    borderWidth: 1,
    borderColor: "#EBD79B", // Light golden border for successful payments
  },

  // Transaction card alignment styles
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
  centerAlign: {
    borderTopLeftRadius: scale(10),
    borderTopRightRadius: scale(10),
    borderBottomLeftRadius: scale(10),
    borderBottomRightRadius: scale(10),
    alignSelf: "center",
    overflow: "hidden",
    gap: scale(8),
  },


  // Common layout utilities
  row: { flexDirection: "row", alignItems: "center", gap: scale(4) },
  amountText: { fontWeight: "700", fontSize: moderateScale(18), color: "#000" },
  AED: { fontWeight: "600", fontSize: moderateScale(12), color: "#FFFFFFA6", },
  failedText: { fontSize: moderateScale(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: moderateScale(12), marginLeft: 4 },
  separator: { height: 0.9, backgroundColor: "#C7A348", marginTop: 6 },
  separatorLight: { height: 0.9, backgroundColor: "#EBD79B", marginTop: 6 },

  // Input area styling - Fixed at bottom with proper spacing
  bottomInputWrapper: {
    paddingVertical: scale(14),
    paddingHorizontal: scale(6),
  },
  currencyIndicator: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(10),
    marginTop: scale(5),
  },
  errorText: {
    color: "red",
    fontSize: moderateScale(11),
    marginTop: scale(4),
    marginLeft: scale(12),
    fontFamily: 'Poppins-Regular',
  },
  errorBorder: {
    borderColor: "red",
    borderWidth: 1.5,
  },
  // Send money to box styling
  sendMoneyBox: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#EBD79B",
    borderRadius: scale(14),
    paddingHorizontal: scale(6),
    paddingVertical: scale(6),
    marginHorizontal: scale(6),
    marginBottom: scale(6),
  },
  sendMoneyTitle: {
    fontWeight: "500",
    fontSize: moderateScale(14),
    color: "#000",
    marginBottom: scale(2),
  },
  sendMoneyBank: {
    fontSize: moderateScale(12),
    color: "#555",
    fontWeight: "400",
  },
  sendMoneyBankName: {
    color: "#C19945",
    fontWeight: "500",
    fontSize: moderateScale(12),
  },
  tagYourPayment: {
    marginTop: scale(6),
    fontSize: moderateScale(14),
    color: "black",
    fontWeight: "500",
  },
  tagYourPaymentSection: {
    marginTop: scale(8),
  },
  tagItem: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    alignItems: "center",
    justifyContent: "center",
    width: scale(54),
    height: scale(54),
    borderRadius: scale(34),
    // marginLeft: scale(10),
  },
  tagItemSelected: {
    backgroundColor: "#C1994533",
    borderColor: "#C199454D",
    borderWidth: 1,
  },
  tagImage: {
    width: scale(40),
    height: scale(40),
    resizeMode: "contain",
  },
  tagLabel: {
    fontSize: moderateScale(11),
    fontWeight: "600",
    color: "#C7A348",
  },
  selectedTagDisplay: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: scale(12),
    paddingHorizontal: scale(14),
    marginBottom: scale(8),
    marginTop: scale(10),
  },
  selectedTagText: {
    fontSize: moderateScale(15),
    fontWeight: "400",
    color: "#C19945",
    fontFamily: 'Poppins-Regular',
    marginTop: scale(2)
  },

  // Main input container styling
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    marginHorizontal: scale(10),
    backgroundColor: "#fff",
    minHeight: scale(50),
    maxHeight: scale(50),
  },
  inputContainerUnfocused: {
    borderColor: "#C19945", // Light golden border when unfocused
    borderWidth: 0.75,
  },
  inputContainerFocused: {
    borderColor: "#C19945", // Dark golden border when focused
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: moderateScale(15),
    color: "#C19945",
    marginRight: scale(8),
    fontWeight: "400",
    paddingVertical: scale(4),
    fontFamily: 'Poppins-Regular',
    marginTop: scale(2),
  },
  sendButton: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(20),
    backgroundColor: "#FAF0E6",
    borderWidth: 2,
    borderColor: "#C19945",
    justifyContent: "center",
    alignItems: "center"
  },

  // Pot selection dropdown styling
  dropUpButton: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "#C199454D",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(8),
    paddingVertical: scale(8),
    marginRight: scale(2),
    maxHeight: scale(35),
  },

  dropUpText: {
    color: "#C7A348",
    fontWeight: "600",
    fontSize: moderateScale(11),
  },

  selectedPotContainer: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: scale(120),
    gap: scale(6),
    marginTop: scale(2),
  },

  selectedPotIcon: {
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },

  selectedPotTextContainer: {
    flexShrink: 1,
    justifyContent: "center",
    marginLeft: scale(2),
  },

  selectedPotName: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "black",
  },

  selectedPotAmount: {
    fontSize: moderateScale(10),
    color: "#C19945",
    fontWeight: "500",
  },

  selectedPotAED: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(7),
  },

  greenSend: {
    backgroundColor: "#0A800EC2",
    paddingVertical: scale(6),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(8),
    minHeight: scale(32),
    justifyContent: "center",
    alignItems: "center",
  },
  dropUpContainer: {
    position: "absolute",
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#C199454D",
    borderTopLeftRadius: moderateScale(12),
    borderTopRightRadius: moderateScale(12),
    padding: scale(4),
    bottom: verticalScale(0),  // Position directly below the button
    right: scale(65),  // Better alignment with the Select Pot button
    width: scale(135),  // Wider to accommodate content
    maxHeight: 'auto', // Limit height
    zIndex: 9999,
    elevation: 12,
    shadowColor: "#C199454D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(8),
    borderRadius: moderateScale(8),
    marginVertical: verticalScale(2),
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedDropdownItem: {
    borderColor: "#C19945",
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dropdownIcon: {
    width: scale(32),
    height: scale(32),
    marginRight: scale(8),
    resizeMode: "contain",
  },
  dropdownLabel: {
    fontSize: moderateScale(14),
    color: "#000",
    fontWeight: "500",
  },
  dropdownAmount: {
    fontSize: moderateScale(12),
    color: "#C19945",
  },
  AEDstyle: {
    fontSize: moderateScale(9),
    color: "#666",
  },
  emptyPotsContainer: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  emptyPotsText: {
    fontSize: moderateScale(12),
    color: "#999",
    textAlign: "center",
  },
  emptyChatContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: scale(200),
    paddingHorizontal: scale(8),
  },
  emptyChatText: {
    color: "#00000075",
    fontWeight: "400",
    fontSize: moderateScale(22),
    textAlign: "center",
  },

  //  Reminder UI
  reminderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: moderateScale(10),
    paddingHorizontal: moderateScale(15),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#C7A348",
    marginVertical: verticalScale(10),
    marginTop: verticalScale(16),
    marginHorizontal: scale(30)
  },

  /* LEFT SIDE */
  LeftSideReminder: {
    width: "30%",
  },

  daysLeftBadge: {
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(1),
    borderTopLeftRadius: scale(13),
    borderTopRightRadius: scale(10),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: scale(10),
    alignSelf: "flex-start",
    borderWidth: moderateScale(1.5),
    borderColor: "#C7A348"
  },

  daysLeftText: {
    color: "#C7A348",
    fontSize: moderateScale(10),
    fontWeight: "600",
  },

  amountBold: {
    fontWeight: "700",
  },

  /* RIGHT SIDE */
  RightSideReminder: {
    width: "68%",
    alignItems: "flex-end",
  },

  frequencyText: {
    fontSize: moderateScale(12),
    color: "#C7A348",
    fontWeight: "600",
  },

  reminderTitle: {
    marginTop: verticalScale(2),
    fontSize: moderateScale(13),
    color: "#000",
    fontWeight: "600",
    textAlign: "right",
  },

  payButton: {
    marginTop: verticalScale(2),
    backgroundColor: "#0A800EC2",
    paddingVertical: verticalScale(5),
    paddingHorizontal: scale(15),
    borderRadius: moderateScale(10),
  },
  payButtonText: {
    color: "#FFF",
    fontSize: moderateScale(14),
    fontWeight: "600",
  },


});


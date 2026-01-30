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
  ArrowUpRight01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Image01Icon,
  PlusSignCircleIcon,
  MoreVerticalIcon,
  CheckmarkCircle01Icon,
  CheckmarkCircle02Icon,
  HeartIcon,
  CharityIcon,
} from "@hugeicons/core-free-icons";
import { AppContext } from "./ContextApi";
import axios from "axios";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LinearGradient from "react-native-linear-gradient";
import HealthCareImage from "../assets/GlobalScreenimages/healthimg.png"
import { connectGroupWebSocket, sendGroupMessageWS, disconnectGroupWebSocket } from "../src/utils/groupSocket"


// Payment tag images (same as ChatTransactionScreen)
import fuel from "../assets/chatImages/fuel.png";
import groceries from "../assets/chatImages/grocery.png";
import scholarship from "../assets/chatImages/scholarship.png";
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import Walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";
import potimg from "../assets/addpotimages/potimg.png";

// Images
import Muneeb from "../assets/globalchatscreen/Muneeb.jpg"
import Abdullah from "../assets/globalchatscreen/Abdullah.jpg"
import IslamSir from "../assets/globalchatscreen/IslamSir.jpg"
import Bilal from "../assets/globalchatscreen/Bilal.jpg"
import Model from "../assets/globalchatscreen/Model1.jpg"
import Model2 from "../assets/globalchatscreen/Model2.jpg"
import User from "../assets/addpotimages/user.png"
import { useFocusEffect } from "@react-navigation/native";

const GlobalPotChatTransactionScreen = ({ navigation, route }) => {


  const data = route?.params?.data || {
    // title: "Help for Medical Treatment",
    // description:
    //   "Medical help provides timely support for individuals facing health concerns, emergencies, or ongoing conditions. It includes diagnosis, treatment, advice, and monitoring by qualified professionals.\n\n• Supports families by giving clear guidance on medication and follow-ups.",

    // images: [
    //   require("../assets/GlobalScreenimages/BXBimg.png"),
    //   require("../assets/GlobalScreenimages/educationimg.png"),
    //   require("../assets/GlobalScreenimages/healthimg.png"),
    // ],

    // progress: 45,
    // goal: 500000,
    // raised: 225000,
    // contributedBalance: 25000,
    // hasContributed: true,

    // goalDate: "25 July 2025",

    // location: "Mumbai, India",
    // totalMembers: 128,
  };

  console.log(data, "ye GlobalPotChatTransactionScreen ka data heeeeeeeeeeeeeeeeeeeeeeeee")



  // SIMPLE GROUP HEADER DATA
  const groupMeta = {
    name: "Medical",
    subtitle: "AED 45000 left",
  };


  //  CONTEXT (SAME AS BEFORE)

  const {
    userData,
    BACKEND_URL,
    Domain_URL,
    ChatReminder,
    setChatReminder,
  } = useContext(AppContext);

  const BACKEND_SOCKET_URL = `wss://${Domain_URL}/api/sunduk-service/ws`;

  //  REFS & BASIC STATE (SAME AS BEFORE)

  const flatListRef = useRef(null);
  const inputRef = useRef(null);


  const [isAnonymous, setIsAnonymous] = useState(false); // default = NOT anonymous
  const [inputText, setInputText] = useState("");
  const [isNumericInput, setIsNumericInput] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [selectedPot, setSelectedPot] = useState(null);
  const [selectedTag, setSelectedTag] = useState(null);
  const [tagText, setTagText] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [makeAnonymous, setMakeAnonymous] = useState(false);
  const [tipPercentage, setTipPercentage] = useState(0);
  const [currentTime, setCurrentTime] = useState("3:15 pm");
  const [originalAmount, setOriginalAmount] = useState(null);
  const [myUserId, setMyUserId] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [uuid, setuuid] = useState(null);

  useEffect(() => {
    if (data?.id) {
      setSelectedPot({
        id: data.id,
        name: data.title,
      });
    }
  }, [data]);


  //  GROUP CONFIG (NEW – REQUIRED)
  // In a group chat, every message usually comes like this from backend:
  // {
  // "senderId": "u3",
  // "content": "I paid",
  // "dateTime": "2025-12-14T10:30:00Z"
  // }
  // But UI needs = senderName: "Mustafa"
  const GROUP_USERS = [
    { id: "u1", name: "Rehan" },
    { id: "u2", name: "Abdul" },
    { id: "u3", name: "Mustafa" },
    { id: "u4", name: "Faizan" },
    { id: "u5", name: "Ayaan" },
  ];


  // Icon mapping for pots (same as ChatTransactionScreen)
  const iconMap = {
    car: carimg,
    home: Homeimg,
    aeroplane: aeroplaneimg,
    emergency: emergencyimg,
    hajj: hajjimg,
    house: Homeimg,
    education: eduactionimg,
    vacation: aeroplaneimg,
    mainwallet: Walletimg,
    external: userimg,
    pot: potimg,
    // Default fallback
    default: potimg,
  };

  // Payment tags data (same as ChatTransactionScreen)
  const Tags = [
    { id: '1', label: '#Fuel', img: fuel },
    { id: '2', label: '#Scholarship', img: scholarship },
    { id: '3', label: '#Groceries', img: groceries },
    { id: '4', label: '#Rent', img: Homeimg },
    { id: '5', label: '#Travel', img: aeroplaneimg },
    { id: '6', label: '#Car', img: carimg },
    { id: '7', label: '#Emergency', img: emergencyimg },
  ];

  // Mock pots data (same as ChatTransactionScreen structure)
  const [pots, setPots] = useState([
    {
      id: 'pot-medical',
      name: 'Medical Fund',
      balance: '45000',
      img: iconMap.emergency,
    },
  ]);

  const [walletData, setWalletData] = useState(null);

  console.log(walletData?.mainWalletId, "this is walletData in gloablpotdetailsssssssssss");


  // Fetch wallet and pots data
  const fetchWallet = async () => {
    try {
      const payload = { uuid, requestType: "FETCH_WALLET" };
      const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
      if (res.data?.mainWalletId) {
        setWalletData(res.data);
      }
    } catch (error) {
      console.error("Error fetching wallet:", error);
    }
  }


useEffect(() => {
  if (uuid) {
    fetchWallet();
  }
}, [uuid]);







  // Format pots for display (same as ChatTransactionScreen)
  const formattedPots = useMemo(() => {
    if (!walletData) return [];

    return [
      {
        id: walletData.mainWalletId,
        img: iconMap.mainwallet,
        name: "Wallet",
        balance: `${Number(walletData.balance || 0).toLocaleString("en-US")}`,
      },
      ...(
        pots?.map(pot => ({
          id: pot.id,
          img: pot.img || iconMap.default,
          name: pot.name?.trim(),
          balance: `${Number(pot.balance || 0).toLocaleString("en-US")}`,
        })) || []
      ),
    ];
  }, [walletData, pots]);



  // Update input text when tip percentage changes
  useEffect(() => {
    if (isNumericInput && originalAmount) {
      const tipAmount = (originalAmount * tipPercentage) / 100;
      const totalAmount = originalAmount + tipAmount;
      setInputText(String(totalAmount));
    }
  }, [tipPercentage, isNumericInput, originalAmount]);

  // Handle input change with numeric detection (same as ChatTransactionScreen)
  const handleInputChange = (text) => {
    // Early return if text hasn't changed
    if (text === inputText) return;

    // Check if input is numeric (including decimal numbers)
    const numericRegex = /^\d*\.?\d*$/;
    const newIsNumericInput = numericRegex.test(text.trim()) && text.trim() !== "";

    // Only update state if isNumericInput actually changed to prevent unnecessary re-renders
    if (newIsNumericInput !== isNumericInput) {
      setIsNumericInput(newIsNumericInput);
    }

    // Store original amount and update input with total if numeric input
    if (newIsNumericInput) {
      const amount = parseFloat(text) || 0;
      setOriginalAmount(amount);
      const tipAmount = (amount * tipPercentage) / 100;
      const totalAmount = amount + tipAmount;
      setInputText(String(totalAmount));
    } else {
      setOriginalAmount(null);
      setInputText(text);
    }

    // Clear error message first
    setErrorMessage("");

    // Check if character limit reached
    if (text.length >= 230) {
      setErrorMessage("Character limit reached (230 characters maximum)");
    }

    // Validate amount limits using the original value
    if (newIsNumericInput && originalAmount) {
      if (originalAmount > 200000) {
        setErrorMessage(" Amount cannot exceed AED 2,00,000");
      }
    }
  };

  const [chatData, setChatData] = useState([
    // {
    //   id: "m1",
    //   type: "receiverMessage",
    //   text: "Guys, did anyone pay the electricity bill?",
    //   time: "1:01 pm",
    //   dateTime: "2025-09-02T13:01:00Z",
    //   senderId: "u2",
    //   senderName: "Abdul",
    // },
    // {
    //   id: "m2",
    //   type: "senderMessage",
    //   text: "Yes, I paid it.",
    //   time: "1:03 pm",
    //   dateTime: "2025-09-02T13:03:00Z",
    //   senderId: "u1",
    //   senderName: "Rehan",
    // },
    // {
    //   id: "m3",
    //   type: "receiverAmount",
    //   amount: "500",
    //   time: "1:05 pm",
    //   dateTime: "2025-09-02T13:05:00Z",
    //   status: "Received",
    //   success: true,
    //   transactionType: "CREDIT",
    //   senderId: "u3",
    //   senderName: "~Bilal",
    //   isAnonymous: false,
    //   fromWallet: "Bilal",
    //   fromWalletId: "snfj24683434sdsd",
    //   toWallet: "Medical",
    //   toWalletId: "AEB72468MUEE123434",
    //   paymentMethod: "UPI",
    //   transactionId: "TXN_GP_001",
    //   paymentTag: "#Zakat this payment is for zakat",
    //   icon: Bilal,
    // },
    // {
    //   id: "m4",
    //   type: "senderAmount",
    //   amount: "200",
    //   desc: "Electricity bill payment Sept",
    //   time: "2:15 pm",
    //   dateTime: "2025-09-03T14:15:00Z",
    //   status: "Paid",
    //   success: true,
    //   transactionType: "DEBIT",
    //   senderId: "u1",
    //   senderName: "Rehan",
    //   isAnonymous: false,
    //   fromWallet: "Rehan Wallet",
    //   fromWalletId: "2323dcfdfw3232323",
    //   toWallet: "Medical",
    //   toWalletId: "AEB72468MUEE123434",
    //   paymentMethod: "Card",
    //   transactionId: "TXN_GP_002",
    //   paymentTag: "#Fuel fuel payment",
    //   icon: Muneeb,
    // },
    // {
    //   id: "m7",
    //   type: "receiverAmount",
    //   amount: "150",
    //   time: "4:10 pm",
    //   dateTime: "2025-12-14T16:10:00Z",
    //   status: "Received",
    //   success: true,
    //   transactionType: "CREDIT",
    //   senderId: "u7",
    //   senderName: "Islam Mansuri",
    //   isAnonymous: true,
    //   fromWallet: "Islam Wallet",
    //   fromWalletId: "W232321212DDE",
    //   toWallet: "Medical",
    //   toWalletId: "AEB72468MUEE123434",
    //   paymentMethod: "UPI",
    //   transactionId: "TXN_GP_004",
    //   paymentTag: "#Hospital contribution",
    //   icon: IslamSir,
    // },
    // {
    //   id: "m8",
    //   type: "receiverAmount",
    //   amount: "300",
    //   time: "4:30 pm",
    //   dateTime: "2025-12-14T16:30:00Z",
    //   status: "Received",
    //   success: true,
    //   transactionType: "CREDIT",
    //   senderId: "u5",
    //   senderName: "Ayaan",
    //   isAnonymous: false,
    //   fromWallet: "Ayaan Wallet",
    //   fromWalletId: "WAL34342321FD32323",
    //   toWallet: "Medical",
    //   toWalletId: "AEB72468MUEE123434",
    //   paymentMethod: "UPI",
    //   transactionId: "TXN_GP_005",
    //   paymentTag: "#Donation",
    //   icon: Bilal
    // },
    // // PAID FROM POT — NO isAnonymous (unchanged)
    // {
    //   id: "m6",
    //   type: "senderAmount",
    //   amount: "245",
    //   time: "3:30 pm",
    //   dateTime: "2025-12-14T15:30:00Z",
    //   status: "Paid",
    //   success: true,
    //   transactionType: "DEBIT",
    //   senderId: "u19",
    //   senderName: "Abdullah",
    //   paidFromPot: true,
    //   fromWallet: "Medical",
    //   fromWalletId: "AEB72468MFHTUEE123434",
    //   toWallet: "Ibrahim",
    //   toWalletId: "1212323232323232323dsdsdsd",
    //   paymentMethod: "Card",
    //   transactionId: "TXN_GP_003",
    //   paymentTag: "#Zakat payment for Typhoid",
    //   icon: Model,
    // },
    // {
    //   id: "m61",
    //   type: "senderAmount",
    //   amount: "245",
    //   time: "3:30 pm",
    //   dateTime: "2025-12-14T15:30:00Z",
    //   status: "Paid",
    //   success: true,
    //   transactionType: "DEBIT",
    //   senderId: "u1",
    //   senderName: "Rehan",
    //   paidFromPot: true,
    //   fromWallet: "Medical",
    //   fromWalletId: "AEB72468MUEEFGTG123434",
    //   toWallet: "Samy",
    //   toWalletId: "1212323232323232323dsdsdsd",
    //   paymentMethod: "Card",
    //   transactionId: "TXN_GP_003",
    //   paymentTag: "#Hospital payment for Typhoid",
    //   icon: Model2,
    // },
    // {
    //   id: "m5",
    //   type: "receiverMessage",
    //   text: "Thanks Rehan 👍",
    //   time: "2:17 pm",
    //   dateTime: "2025-12-14T14:17:00Z",
    //   senderId: "u4",
    //   senderName: "Faizan",
    // },
    // {
    //   id: "m88",
    //   type: "receiverAmount",
    //   amount: "280",
    //   time: "4:30 pm",
    //   dateTime: "2025-12-17T16:30:00Z",
    //   status: "Received",
    //   success: true,
    //   transactionType: "DEBIT",
    //   senderId: "u51",
    //   senderName: "Rehman",
    //   isAnonymous: true,
    //   fromWallet: "Rehman Wallet",
    //   fromWalletId: "CVCV23234545FVDFSDSD",
    //   toWallet: "Medical",
    //   toWalletId: "AEB72468MUEE123434",
    //   paymentMethod: "UPI",
    //   transactionId: "TXN_GP_005",
    //   paymentTag: "#Donation",
    //   icon: Muneeb
    // },
  ]);

  const getCurrentTime = () => {
    const now = new Date();
    const hours = now.getHours() % 12 || 12;
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const ampm = now.getHours() >= 12 ? "pm" : "am";
    return `${hours}:${minutes} ${ampm}`;
  };


  const padZero = (num) => (num < 10 ? `0${num}` : num);

  const formatChatTime = (dateInput) => {
    const d = new Date(dateInput);

    if (!(d instanceof Date) || isNaN(d.getTime())) return "";

    let hours = d.getHours();      // local time (auto UTC → local)
    const minutes = d.getMinutes();

    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours === 0 ? 12 : hours;

    return `${hours}:${padZero(minutes)} ${ampm}`;
  };


  const addContributorToGlobalPot = async ({
    userContributorId,
    globalPotId,
    amountContributed,
    sourceWalletId,
    isAnonymous,
    BACKEND_URL,
  }) => {
    try {
      const formData = new FormData();

      formData.append("userContributorId", userContributorId);
      formData.append("globalPotRequestType", "ADD_CONTRIBUTOR");
      formData.append("globalPotId", globalPotId);
      formData.append("amountContributed", String(amountContributed));
      formData.append("sourceWalletId", sourceWalletId);
      formData.append("isAnonymous", String(isAnonymous));
      formData.append("paymentTag", String(tagText || ""));

      // 🔍 Debug (RN-safe)
      console.log("📦 ADD_CONTRIBUTOR FormData:");
      formData._parts.forEach((p) => {
        console.log(` → ${p[0]} :`, p[1]);
      });

      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/global-pot`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("✅ ADD_CONTRIBUTOR SUCCESS:", response.data);
      return response.data;
    } catch (error) {
      console.log("❌ ADD_CONTRIBUTOR ERROR");

      if (error.response) {
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
      } else {
        console.log("Error:", error.message);
      }

      throw error;
    }
  };





  const fetchGroupChatHistory = async ({
    uuid,
    globalPotId,
    BACKEND_URL,
  }) => {
    try {
      console.log("🚀 fetchGroupChatHistory CALLED");
      console.log("uuid:", uuid);
      console.log("globalPotId:", globalPotId);
      console.log("BACKEND_URL:", BACKEND_URL);

      const formData = new FormData();

      formData.append("uuid", uuid);
      formData.append("globalPotRequestType", "FETCH_GROUP_CHAT_HISTORY");
      formData.append("globalPotId", globalPotId);

      // 🔍 LOG FORMDATA (React Native way)
      console.log("📦 FormData contents:");
      formData._parts.forEach((part) => {
        console.log(` → ${part[0]} :`, part[1]);
      });

      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/global-pot`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log(" API RESPONSE STATUSSSSSSSSSSSS:", response.status);
      console.log(" API RESPONSE DATAAAAAAAAAAAAAAA:", response.data);

      return response.data;
    } catch (error) {
      console.log("❌ fetchGroupChatHistory ERROR");

      if (error.response) {
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
      } else {
        console.log("Error:", error.message);
      }

      throw error;
    }
  };




  const mapHistoryToChatData = (historyArray, myUserId) => {

    console.log(historyArray, "this is a  data inside mapHistoryToChatDataAAAAAAAAAAAAAA");


    return historyArray.map((item) => {
      const { dataType, timestamp } = item;
      const data = item.data;

      /* ================= CHAT MESSAGE ================= */
      if (dataType === "CHAT_MESSAGE") {
        const senderId = data.sender?.uuid;
        const isMine = senderId === myUserId;

        return {
          id: data.messageId,
          type: isMine ? "senderMessage" : "receiverMessage",
          text: data.content,
          time: formatChatTime(timestamp),
          dateTime: timestamp,

          senderId,
          senderName: data.isAnonymous
            ? "~Anonymous"
            : data.sender?.fullName,

          isAnonymous: data.isAnonymous,
          anonymousId: data.anonymousId || null,
          anonymousColor: data.anonymousColor || null,
        };
      }

      /* ================= TRANSACTION MESSAGE ================= */
      if (dataType === "TRANSACTION_MESSAGE") {
        const senderId = data.uuid;
        const isMine = senderId === myUserId;

        return {
          id: data.transactionId,
          type: isMine ? "senderAmount" : "receiverAmount",
          amount: String(data.amount),
          time: formatChatTime(timestamp),
          dateTime: timestamp,

          senderId,
          senderName: data.isAnonymous
            ? "~Anonymous"
            : data.fullName,
          isAnonymous: data.isAnonymous,
          anonymousId: data.isAnonymous ? senderId : null,
          anonymousColor: data.anonymousColor || "#C19945",

          transactionType: data.transactionType,
          status: data.status,
          success: data.status === "SUCCESS",

          fromWallet: data.fromWallet,
          fromWalletId: data.fromWalletId,
          toWallet: "Global Pot",
          toWalletId: data.toGlobalPotId,
          paymentMethod: "UPI",
          icon: User,
        };
      }

      return null;
    }).filter(Boolean); // ⛔ remove nulls
  };



  useFocusEffect(
    useCallback(() => {
      let active = true;

      const init = async () => {
        if (!selectedPot?.id) return;

        // 1️⃣ Fetch user first
        const stored = await AsyncStorage.getItem("userData");
        const user = stored ? JSON.parse(stored) : null;
        setuuid(user?.uuid ? user.uuid : null)
        if (!user?.uuid) {
          console.log("❌ UserId not found, aborting");
          return;
        }

        if (!active) return;

        // 2️⃣ Set userId immediately (WS depends on this)
        setMyUserId(user.uuid);

        // 3️⃣ Fetch history
        const historyResponse = await fetchGroupChatHistory({
          uuid: user.uuid,
          globalPotId: selectedPot.id,
          BACKEND_URL,
        });

        if (!active) return;

        const historyList = historyResponse?.groupChatHistory || [];

        const mappedHistory = mapHistoryToChatData(
          historyList,
          user.uuid
        )

        setChatData(mappedHistory);

        console.log("🟢 History loaded:", mappedHistory.length);

        // 4️⃣ Connect WS last
        connectGroupWebSocket(
          onGroupMessageReceived,
          user.uuid,
          BACKEND_SOCKET_URL,
          () => active && setIsSocketConnected(true),
          () => active && setIsSocketConnected(false),
          selectedPot.id
        );
      };

      init();

      return () => {
        active = false;
        disconnectGroupWebSocket();
        setChatData([]); // ephemeral as required
      };
    }, [selectedPot?.id])
  );



  const onGroupMessageReceived = (event) => {
    const { dataType, data } = event;
    const msgData = data?.data || data; // CHAT_MESSAGE nesting

    console.log("WS event received:", event);
    console.log("Using msgData:", msgData);

    setChatData((prev) => {
      let message = null;

      /* ===================== CHAT MESSAGE ===================== */
      if (dataType === "CHAT_MESSAGE") {
        const senderId = msgData.sender?.uuid;
        const isMine = myUserId && senderId === myUserId; //  SAFE CHECK

        message = {
          id: msgData.messageId || `${Date.now()}`,
          type: isMine ? "senderMessage" : "receiverMessage",
          text: msgData.content,
          time: getCurrentTime(),
          dateTime: msgData.timestamp,
          senderId,
          senderName: msgData.isAnonymous
            ? "~Anonymous"
            : msgData.sender?.fullName,
          isAnonymous: msgData.isAnonymous,

          anonymousId: msgData.anonymousId || null,
          anonymousColor: msgData.anonymousColor || null,
        };

        console.log("Processed CHAT_MESSAGE:", message);
      }

      /* ================= TRANSACTION MESSAGE ================= */
      if (dataType === "TRANSACTION_MESSAGE") {
        const tx = data?.data || data;
        const isMine = myUserId && tx.uuid === myUserId;

        message = {
          id: tx.transactionId || `${Date.now()}`,
          type: isMine ? "senderAmount" : "receiverAmount",
          amount: String(tx.amount),
          time: getCurrentTime(),
          dateTime: tx.chatDateTime,

          status: tx.status,
          success: tx.status === "SUCCESS",
          transactionType: tx.transactionType,

          senderId: tx.uuid,
          senderName: tx.isAnonymous ? "~Anonymous" : tx.fullName,

          isAnonymous: tx.isAnonymous,

          // THIS IS THE KEY FIX
          anonymousId: tx.anonymousId || null,
          anonymousColor: tx.anonymousColor || "#C19945",

          fromWallet: tx.fromWallet || "",
          fromWalletId: tx.fromWalletId || "",
          toWallet: selectedPot?.name,
          toWalletId: tx.toGlobalPotId,

          paymentMethod: "UPI",
          transactionId: tx.transactionId,
          paymentTag: tx.paymentTag || "",
          icon: User,
        };
      }


      if (!message) return prev;

      console.log("Message added to chatData:", message);
      return [...prev, message];
    });
  };




  const handleSend = async () => {
    if (!inputText.trim()) return;
    if (!myUserId || !selectedPot?.id) return;

    // 🔍 Detect numeric input
    const isAmount = isNumericInput && !isNaN(Number(originalAmount));

    /* ===================== MONEY (TRANSACTION) ===================== */
    if (isAmount) {
      const amount = Number(originalAmount);

      if (amount <= 0) {
        Alert.alert("Invalid Amount", "Please enter a valid amount");
        return;
      }

      try {
        await addContributorToGlobalPot({
          userContributorId: myUserId,
          globalPotId: selectedPot.id,
          amountContributed: amount,
          sourceWalletId: walletData.mainWalletId,
          isAnonymous: makeAnonymous,
          BACKEND_URL,
        });

        // ✅ Clear input after success
        setInputText("");
        setOriginalAmount(null);
        setTipPercentage(0);

        return; // 🔴 IMPORTANT: stop here
      } catch (error) {
        Alert.alert("Error", "Failed to send money. Try again.");
        return;
      }
    }

    /* ===================== CHAT MESSAGE ===================== */
    if (!isSocketConnected) {
      Alert.alert("Connection error", "Chat is not connected");
      return;
    }

    const payload = {
      senderId: myUserId,
      globalPotId: selectedPot.id,
      content: inputText.trim(),
      isAnonymous,
    };

    sendGroupMessageWS(payload);
    setInputText("");
  };

  // for Anonymous
  const getDisplayName = (item) => {
    if (item.isAnonymous) {
      return {
        name: "~Anonymous",
        code: item.anonymousId?.slice(0, 4)?.toUpperCase() || "", // optional
        color: item.anonymousColor || "#A2001D", //  backend color
      };
    }

    return {
      name: item.senderName,
      code: null,
      color: null,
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

    const isMine = item.senderId === myUserId;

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
  // ================== DYNAMIC PROGRESS DATA ==================
  const progressPct = useMemo(() => {
    if (!data?.goal || data.goal === 0) return 0;
    return (data.raised / data.goal) * 100;
  }, [data]);

  const amountLeft = useMemo(() => {
    if (!data?.goal) return 0;
    return Math.max(data.goal - data.raised, 0);
  }, [data]);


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

      case "receiverMessage": {
        const { name, code, color } = getDisplayName(item);

        return (
          <View style={styles.messageBubbleLeft}>
            {/* Sender name + anonymous code */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(6) }}>
              <Text
                style={[
                  styles.senderName,
                  item.isAnonymous && {
                    color: color,
                    fontWeight: "600",
                  },
                ]}
              >
                {name}
              </Text>

              {code && (
                <>
                  <Text style={{ fontSize: scale(11), color }}>
                    {code}
                  </Text>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={scale(14)}
                    color={color}
                  />
                </>
              )}
            </View>

            {/* Message text */}
            <Text style={styles.messageTextLeft}>
              {item.text}
            </Text>

            {/* Time */}
            <Text style={styles.timeTextLight}>
              {item.time}
            </Text>
          </View>
        );
      }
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



          const { name, code, color } = getDisplayName(item);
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
                    item.isAnonymous && { color: color, fontWeight: "600" },
                  ]}
                >
                  {name}
                </Text>

                <View style={{ flexDirection: "row" }}>
                  {code && (
                    <Text style={{ fontSize: scale(11), color: color }}>
                      {code}
                    </Text>
                  )}
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={scale(16)}
                    color={color || "gray"}   //  backend color
                  />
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
      {/* <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      > */}
      {/* ================= SIMPLE GLOBAL HEADER ================= */}
      <View style={styles.simpleHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={26} color="#000" />
        </TouchableOpacity>
        <View style={styles.simpleHeaderCenter}>
          <View style={styles.actionIconContainer}>
            <Image source={data.images[0]} style={styles.actionImg} />
          </View>

          <View style={{ flex: 1 }}>
            {/* Title */}
            <Text
              style={styles.simpleHeaderTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {data?.title ? data.title : "My 4 years old is battling with..."}
            </Text>

            {/* ===== PROGRESS BAR ===== */}
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${progressPct}%` },
                ]}
              />
            </View>

            {/* ===== PROGRESS INFO ROW ===== */}
            <View style={styles.progressInfoRow}>
              <Text style={styles.progressLeftText}>
                {progressPct.toFixed(0)}% Complete
              </Text>

              <Text style={styles.progressRightText}>
                AED <Text style={{
                  fontSize: RFValue(10),
                  color: "#C19945",
                  fontWeight: "500",
                }}>{amountLeft.toLocaleString("en-IN")} left</Text>
              </Text>
            </View>



          </View>
        </View>


        <TouchableOpacity>
          <HugeiconsIcon icon={MoreVerticalIcon} size={22} color="#000" />
        </TouchableOpacity>
      </View>


      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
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
          <ScrollView>
            {/* Show "Send money to" box only when numeric input */}
            {isNumericInput && (
              <View>

                {/* Main white card */}
                <View style={styles.sendMoneyBox}>
                  <Text style={styles.sendMoneyTitle}>Send money to</Text>

                  <Text style={styles.sendMoneyBank}>
                    Banking name:{" "}
                    <Text style={styles.sendMoneyBankName}> {groupMeta.name?.toUpperCase()}</Text>
                    <HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} color='#417505' />
                  </Text>

                  <View style={styles.tagYourPaymentSection}>
                    <Text style={styles.tagYourPayment}>Tag Your Payment</Text>
                    <FlatList
                      data={Tags}
                      keyExtractor={(item) => item.id}
                      showsHorizontalScrollIndicator={false}
                      horizontal
                      keyboardShouldPersistTaps="always"
                      contentContainerStyle={{ gap: scale(10), marginTop: scale(8), paddingLeft: scale(2) }}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          style={[
                            styles.tagItem,
                            selectedTag?.id === item.id && styles.tagItemSelected
                          ]}
                          onPress={() => {
                            setSelectedTag(item);
                            setTagText(item.label);
                          }}
                        >
                          <Image source={item.img} style={styles.tagImage} />
                        </TouchableOpacity>
                      )}
                    />
                  </View>

                  {selectedTag && (
                    <View style={styles.selectedTagDisplay}>
                      <TextInput
                        value={tagText}
                        onChangeText={setTagText}
                        style={styles.selectedTagText}
                      />
                    </View>
                  )}

                  {/* Help Keep Sunduk Fee-Free Section */}
                  <View style={styles.feeFreeRow}>

                    {/* Text section */}
                    <View style={styles.feeFreeTextWrapper}>
                      <Text style={styles.feeFreeTitle}>
                        Help Keep Sunduk Fee-Free
                      </Text>

                      <Text style={styles.feeFreeDescription}>
                        Sunduq charges 0% platform fee and survives only through generous tips from supporters like you.
                      </Text>
                    </View>

                    {/* Icon */}
                    <HugeiconsIcon
                      icon={CharityIcon}
                      size={moderateScale(50)}
                      color="#00000070"
                    />
                  </View>


                  {/* Tip Percentage Section */}
                  <View style={styles.tipSection}>
                    <Text style={styles.tipTitle}>Support Sunduk With a Small Tip (%)</Text>
                    {/* <View style={styles.tipControls}>
                    <Text style={styles.tipPercentage}>{tipPercentage}%</Text>
                    <TouchableOpacity 
                      style={styles.tipButton}
                      onPress={() => setTipPercentage(0)}
                    >
                      <Text style={styles.tipButtonText}>-</Text>
                    </TouchableOpacity>
                  </View> */}
                    <View style={styles.tipControls}>
                      <View style={styles.tipInputContainer}>
                        <TextInput
                          value={String(tipPercentage)}
                          onChangeText={(text) => {
                            const value = text.replace(/[^0-9]/g, '');
                            const numValue = parseInt(value) || 0;
                            setTipPercentage(Math.min(100, numValue));
                          }}
                          keyboardType="numeric"
                          maxLength={3}
                          style={styles.tipInput}
                          placeholder="0"
                          placeholderTextColor="#999"
                        />
                        <Text style={styles.percentText}>%</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.tipButton}
                        onPress={() => setTipPercentage(0)}
                      >
                        <Text style={styles.tipButtonText}>-</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Error message only */}
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}

            <View style={[
              styles.inputContainer,
              isInputFocused ? styles.inputContainerFocused : styles.inputContainerUnfocused,
              errorMessage ? styles.errorBorder : null
            ]}>
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>

                {isNumericInput && <Text style={styles.currencyIndicator}>AED</Text>}

                <TextInput
                  value={inputText}
                  onChangeText={handleInputChange}
                  placeholder={isNumericInput ? "Amount + message (optional)" : "Enter amount or chat"}
                  placeholderTextColor="#C7A348"
                  keyboardType="default"
                  maxLength={230}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  style={[
                    styles.input,
                  ]}
                />
                {/* Show pot selection for numeric input, media icons for text input */}
                {isNumericInput ? (
                  <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                    <TouchableOpacity
                      style={styles.dropUpButton}
                      onPress={() => setShowPotDropdown(!showPotDropdown)}
                    >
                      {selectedPot ? (
                        <View style={styles.selectedPotContainer}>
                          <Image source={selectedPot.img} style={styles.selectedPotIcon} />
                          <View style={styles.selectedPotTextContainer}>
                            <Text style={styles.selectedPotName} numberOfLines={1} ellipsizeMode="tail">
                              {selectedPot.name}
                            </Text>
                            <Text style={styles.selectedPotAmount} numberOfLines={1} ellipsizeMode="tail">
                              <Text style={styles.selectedPotAED}>AED</Text> {selectedPot.balance}
                            </Text>
                          </View>
                        </View>
                      ) : (
                        <Text style={styles.dropUpText}>Select</Text>
                      )}
                      <HugeiconsIcon icon={ArrowDown01Icon} size={16} color="#666" />
                    </TouchableOpacity>

                    {/* Pot Selection Dropdown */}
                    {showPotDropdown && (
                      <View style={styles.dropUpContainer}>
                        {formattedPots.length > 0 ? (
                          <FlatList
                            data={formattedPots}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => {
                              const isSelected = selectedPot?.id === item.id;
                              return (
                                <TouchableOpacity
                                  style={[
                                    styles.dropdownItem,
                                    isSelected && styles.selectedDropdownItem
                                  ]}
                                  onPress={() => {
                                    setSelectedPot(item);
                                    setShowPotDropdown(false);
                                  }}
                                >
                                  <View style={styles.itemLeft}>
                                    <Image source={item.img} style={styles.dropdownIcon} />
                                    <View>
                                      <Text style={styles.dropdownLabel} ellipsizeMode="tail" numberOfLines={1}>{item.name}</Text>
                                      <Text style={styles.dropdownAmount} ellipsizeMode="tail" numberOfLines={1}>
                                        <Text style={styles.AEDstyle}>AED</Text> {item.balance}
                                      </Text>
                                    </View>
                                  </View>
                                </TouchableOpacity>
                              );
                            }}
                            showsVerticalScrollIndicator={false}
                          />
                        ) : (
                          <View style={styles.emptyPotsContainer}>
                            <Text style={styles.emptyPotsText}>No pots available</Text>
                          </View>
                        )}
                      </View>
                    )}

                    {/* Green Send Button */}
                    <TouchableOpacity style={styles.sendButtonGreen}
                      onPress={() => { handleSend() }}
                    >
                      <Text style={{ color: "white", fontWeight: "500" }}>Send</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                    <HugeiconsIcon icon={Image01Icon} size={25} color="#C7A348" />
                    <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
                    <TouchableOpacity
                      onPress={() => { handleSend() }}
                      style={styles.sendButton}
                    >
                      <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>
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
    marginBottom: scale(8),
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
    marginTop: scale(4),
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

  // Send money box styling (same as ChatTransactionScreen)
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
  errorText: {
    color: "red",
    fontSize: moderateScale(12),
    marginTop: scale(4),
    marginHorizontal: scale(10),
  },

  // Pot dropdown styling (same as ChatTransactionScreen)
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
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  selectedDropdownItem: {
    backgroundColor: "#C1994510",
  },

  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
  },

  dropdownIcon: {
    width: scale(32),
    height: scale(32),
    resizeMode: "contain",
  },

  dropdownLabel: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#000",
  },

  dropdownAmount: {
    fontSize: moderateScale(10),
    color: "#C19945",
    fontWeight: "500",
  },

  AEDstyle: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(7),
  },

  emptyPotsContainer: {
    paddingVertical: verticalScale(20),
    alignItems: "center",
  },

  emptyPotsText: {
    fontSize: moderateScale(12),
    color: "#999",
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

  greenSendText: {
    color: "#FFF",
    fontSize: moderateScale(12),
    fontWeight: "600",
  },

  // New Figma Design Styles
  paidAtBar: {
    backgroundColor: "#8B7355", // Golden-brown color
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    alignItems: "center",
  },
  paidAtText: {
    color: "#FFFFFF",
    fontSize: moderateScale(14),
    fontWeight: "500",
  },
  anonymousContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: scale(8),
    marginBottom: scale(4),
  },
  checkbox: {
    width: scale(20),
    height: scale(20),
    borderWidth: 2,
    borderColor: "#C7A348",
    borderRadius: scale(4),
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(8),
  },
  checkboxChecked: {
    width: scale(12),
    height: scale(12),
    backgroundColor: "#C7A348",
    borderRadius: scale(2),
  },
  anonymousText: {
    fontSize: moderateScale(14),
    color: "#333",
    fontWeight: "400",
  },
  feeFreeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: scale(14),
  },

  feeFreeTextWrapper: {
    flex: 1,
    paddingHorizontal: scale(10),
    marginLeft: scale(0)
  },

  feeFreeTitle: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#000",
    marginBottom: scale(4),
  },

  feeFreeDescription: {
    fontSize: moderateScale(12),
    color: "#00000075",
    lineHeight: moderateScale(16),
  },

  tipSection: {
    marginTop: scale(12),
    paddingTop: scale(8),
    // borderTopWidth: 1,
    // borderTopColor: "#E0E0E0",
  },
  tipTitle: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
    marginBottom: scale(8),
  },
  tipControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: scale(12),
    paddingVertical: scale(4),
    paddingHorizontal: scale(20),
  },
  tipButton: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(20),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C7A348",
  },
  tipButtonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(18),
    fontWeight: "600",
  },
  tipPercentage: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#C19945",
  },
  tipPercentageDisplay: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#C19945",
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(2),
  },
  tipInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    // borderWidth: 1,
    // borderColor: "#E0E0E0",
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    // paddingVertical: scale(4),
    flex: 1,
    // marginRight: scale(40),
  },
  tipInput: {
    fontSize: moderateScale(18),
    fontWeight: "500",
    color: "#C19945",
  },
  percentText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#C7A348",
    marginLeft: scale(4),
  },
  amountDisplay: {
    flex: 1,
    alignItems: "flex-start",
  },
  amountText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
  },
  potDropdownButton: {
    flexDirection: "column",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C7A348",
    borderRadius: scale(8),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    minWidth: scale(80),
  },
  potName: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
  },
  potBalance: {
    fontSize: moderateScale(12),
    color: "#666",
    marginTop: verticalScale(2),
  },
  sendButtonGreen: {
    backgroundColor: "#4CAF50",
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonTextWhite: {
    color: "#FFFFFF",
    fontSize: moderateScale(14),
    fontWeight: "600",
  },
  dropUpItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(8),
    borderRadius: moderateScale(8),
    marginVertical: verticalScale(2),
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  dropUpItemSelected: {
    borderColor: "#C19945",
    backgroundColor: "#C1994510",
  },
  dropUpItemIcon: {
    width: scale(32),
    height: scale(32),
    resizeMode: "contain",
    marginRight: scale(8),
  },
  dropUpItemTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  dropUpItemName: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#000",
  },
  dropUpItemBalance: {
    fontSize: moderateScale(10),
    color: "#C19945",
    fontWeight: "500",
  },
  dropUpItemAED: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(7),
  },
  noPotsText: {
    fontSize: moderateScale(12),
    color: "#999",
    textAlign: "center",
    paddingVertical: verticalScale(8),
  },
  inputContainerFocused: {
    borderColor: "#C7A348",
    borderWidth: 1.5,
  },
  errorBorder: {
    borderColor: "red",
    borderWidth: 1.5,
  },


});
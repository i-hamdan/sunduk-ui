import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StatusBar,
  Platform,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  CancelCircleIcon,
  MoreVerticalIcon,
  MessageQuestionIcon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppContext } from "./ContextApi";

// Import IMAGES from constants
import { IMAGES } from "../src/utils/constants/images";

// ================== Pot Images (URI format) ==================
const carimg = { uri: IMAGES.addpotimages.carimg };
const Homeimg = { uri: IMAGES.addpotimages.homeimg };
const aeroplaneimg = { uri: IMAGES.addpotimages.aeroplaneimg };
const emergencyimg = { uri: IMAGES.addpotimages.emergencyimg };
const hajjimg = { uri: IMAGES.addpotimages.hajjimg };
const eduactionimg = { uri: IMAGES.addpotimages.eduactionimg };
const walletimg = { uri: IMAGES.addpotimages.wallet };
const userimg = { uri: IMAGES.addpotimages.user };
const potimg = { uri: IMAGES.addpotimages.potimg };

// ================== Pot Mapping ==================
const potIcons = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  vacation: aeroplaneimg,
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  mainWallet: walletimg,
  external: userimg,
  pot: potimg,
};

const ChatTransactionHistory = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { contact,receiverId } = route.params; // contact info from ChatTransactionScreen
  const { BACKEND_URL } = useContext(AppContext);

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle("dark-content", true);
        StatusBar.setBackgroundColor("#ffffff", true);
      }, 50);
      return () => clearTimeout(timeout);
    }, [])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTransactions();
    setRefreshing(false);
  };

  // ================== Fetch Transactions for this Contact ==================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setTransactions([]);

      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;
console.log(receiverId,"receiverriddddddddddddddddddddd");

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
      page: "0",
      size: "200",
      sortBy: "dateTime",
      sortDirection: "desc",
      paymentMethod:"PHONE_NUMBER", 
      requestType: "FETCH_TRANSACTIONS",
      uuid,
      receiverId
        }),
      });

      const data = await res.json();
      if (res.ok && data) {
        setTransactions(data.transactionHistory || []);
      }
    } catch (err) {
      console.error("Error fetching transaction history:", err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const getIcon = (iconName) => {
    if (!iconName) return walletimg;
    const key = iconName.toLowerCase().trim();
    return potIcons[key] || walletimg;
  };

  // ================== Render Transaction ==================
  const renderItem = ({ item }) => {
    const isCredit = item.transactionType === "CREDIT";
    const topLine = isCredit ? "Received From" : "Paid To";
    const externalLabel = isCredit ? item.fromWallet : item.toWallet;
    const selfLabel = isCredit ? item.toWallet : item.fromWallet;
    const externalIcon = getIcon(isCredit ? item.fromWalletIcon : item.toWalletIcon);
    const selfIcon = getIcon(isCredit ? item.toWalletIcon : item.fromWalletIcon);
    const isFailed = item.status === "FAILED";

    let paymentText = "Internal";
    if (item.transactionLevel === "EXTERNAL") {
      if (item.paymentMethod === "PHONE_NUMBER") paymentText = "Mobile";
      else if (item.paymentMethod === "CARD") paymentText = "Card";
      else paymentText = item.paymentMethod;
    }

    const handlePress = () => {
  const walletId = item.toWalletId || item.fromWalletId;
  
  console.log("Navigating to details from Chat transaction history:", {
    status: item.status,
    walletId: walletId,  
    sourceId: item.fromWalletId,
    targetId: item.toWalletId,
    transactionGroupId: item.transactionId,
  });

  navigation.navigate('TransactionDetailsScreenUser', {
    data: {
 
     name: externalLabel || "Unknown",
      walletId: item.toWalletId || item.fromWalletId,
      amount: item.amount,
      date: item.dateTime,
      transactionGroupId: item.transactionId,
      moneytransfertype: topLine,
      paymentMethod: paymentText,
      leftsideLabel: contact.displayName || "no name",
      leftsideImage: externalIcon,
      leftsideId: contact.recipientUpiId || "No id",
      rightsideLabel: selfLabel,
      rightsideImage: selfIcon,
      rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
    },
    pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
    status: item.status === "FAILED" ? "failed" : "success",
    cameFromHome: null,
  });

};


    return (
      <TouchableOpacity style={styles.card} onPress={handlePress}>
      {/* Left Big Icon */}
              <View style={[styles.avatar,{width: scale(50),
    height: scale(50),
    borderRadius: scale(25),}]}>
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

        {/* Middle Info */}
        <View style={{ flex: 1 }}>
          <Text style={styles.description}>{topLine}</Text>
          <Text style={styles.nameText}>{contact.displayName || "no name"}</Text>
          <Text style={styles.date}>{item.date || item.dateTime || ""}</Text>
        </View>

        {/* Right Info */}
        <View style={{ alignItems: "flex-end",}}>
          <View style={{ flexDirection: "row", alignItems: "center", }}>
            <Text style={styles.amount}>
              <Text style={{ fontWeight: "500", fontSize: scale(9) }}>AED</Text>{" "}
              {Number(item.amount || 0).toLocaleString()}
            </Text>
            {!isFailed && (
              <HugeiconsIcon
                icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                size={scale(22)}
                color={isCredit ? "green" : "#D51212"}
              />
            )}
          </View>

          {/* Self Label */}
          {selfLabel ? (
            <View style={styles.selfRow}>
              <Text style={styles.selfLabel}>{selfLabel}</Text>
              <Image source={selfIcon} style={styles.selfIcon} />
            </View>
          ) : null}

          {/* Payment Method */}
          {!isFailed ? (
            <View style={{ flexDirection: "row", alignItems: "flex-end", }}>
              <Text style={styles.paymentText}>{paymentText}</Text>
            </View>
          ) : (
            <View style={styles.failedRow}>
              <Text style={styles.failedText}>Failed</Text>
              <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <ActivityIndicator size="large" style={{ flex: 1, justifyContent: "center" }} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { marginTop: verticalScale(10) }]}>
            <TouchableOpacity style={{ marginLeft: scale(4),marginRight:scale(12) }} onPress={() => navigation.goBack()}>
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

            <View style={{ flexDirection: "row", gap: scale(12),marginRight:scale(8)}}>
              <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />
            </View>
          </View>


      {/* Transactions List */}
      <FlatList
        data={transactions}
        keyExtractor={(item, index) => String(item.transactionId || index)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: scale(15) }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 30 }}>
            No transactions found
          </Text>
        }
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </SafeAreaView>
  );
};

export default ChatTransactionHistory;

// ================== Styles ==================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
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
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(8),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(20),marginTop:scale(4) },
  contactName: { fontWeight: "500", color: "#000",fontSize: RFValue(16) },
  contactNumber: { fontSize: RFValue(11), color: "gray" },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(10),
    marginBottom: verticalScale(14),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    shadowRadius: 4,
  },
  leftIconWrapper: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  icon: { width: scale(40), height: scale(40), resizeMode: "contain" },
  description: { fontSize: RFValue(12), color: "rgba(0, 0, 0, 0.46)" },
  nameText: { fontWeight: "700", fontSize: RFValue(12), color: "#333" },
  date: { fontSize: RFValue(10), color: "gray", marginTop: 2 },
  amount: { fontSize: RFValue(13), fontWeight: "600", color: "#000" },
  selfRow: { flexDirection: "row", alignItems: "center", },
  selfLabel: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "400",
    marginRight: 4,
  },
  selfIcon: { width: scale(24), height: scale(24) },
  paymentText: {
    fontSize: RFValue(10),
    color: "black",
    marginTop: 4,
    fontWeight: "500",
    marginRight: scale(4),
  },
  failedRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  failedText: { color: "red", fontSize: RFValue(10), fontWeight: "700", marginRight: 4 },
});

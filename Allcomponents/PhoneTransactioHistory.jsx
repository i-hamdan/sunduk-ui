import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StatusBar
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  MessageQuestionIcon,
 CancelCircleIcon
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale } from "react-native-size-matters";
import { CommonActions, useFocusEffect, useRoute } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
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


import { AppContext } from "./ContextApi";
import { moderateScale } from "react-native-size-matters";

// ================== Pot Mapping ==================
const potIcons = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  vacation: aeroplaneimg, // alias
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  mainWallet: walletimg,
  external:userimg,
  pot:potimg
};

// ================== Component ==================
const PhoneTransactionHistory = () => {


  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); 

const{BACKEND_URL }=useContext(AppContext)

useFocusEffect(
  useCallback(() => {
    const timeout = setTimeout(() => {
      StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
      StatusBar.setBackgroundColor('#ffffff', true);
    }, 50);

    return () => clearTimeout(timeout);
  }, [])
);

//   Fetch transactions when screen is focused
useFocusEffect(
  useCallback(() => {
    fetchTransactions();
  }, [])
);

  // ================== Refresh Handler ==================
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTransactions(); // re-fetch all transactions
    setRefreshing(false);
  };


  // ================== Fetch ==================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setTransactions([]); // clear old transactions before fetching
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

    
      

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          paymentMethod:"PHONE_NUMBER",            
          page: "0",
          size: "200",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });

      const data = await res.json();
      if (res.ok && data) {
        // Directly set transaction history
        setTransactions(data.transactionHistory || []);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setTransactions([]); // clear old transactions before fetching
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(" ");
    const first = parts[0]?.[0]?.toUpperCase() || "";
    const last =
      parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
    return first + last;
  };


  // ================== Helper: Get icon ==================
  const getIcon = (iconName) => {
    if (!iconName) return walletimg;
    const key = iconName.toLowerCase().trim();
    return potIcons[key] || walletimg;
  };

  // ================== Render Transaction ==================
 const renderItem = ({ item }) => {
  
  const isCredit = item.transactionType === "CREDIT";
  const topLine = isCredit ? "Received From" : "Paid To";

  // Use backend icons directly
  const externalLabel = isCredit ? item.fromWallet : item.toWallet;
  const selfLabel = isCredit ? item.toWallet : item.fromWallet;

  const externalIcon = getIcon(isCredit ? item.fromWalletIcon : item.toWalletIcon);
  const selfIcon = getIcon(isCredit ? item.toWalletIcon : item.fromWalletIcon);

  // Check status (assume backend sends item.status = "FAILED" or "SUCCESS")
  const isFailed = item.status === "FAILED";

  //   Decide payment method text
  let paymentText = null

if(item.transactionLevel === "EXTERNAL"){
  if(item.paymentMethod=="PHONE_NUMBER"){
    paymentText = "Mobile"
  }else if(item.paymentMethod=="CARD"){
    paymentText = "Card"
  }else{
    paymentText= item.paymentMethod
  }
}else{
  paymentText="Internal"
}


const handlePress = () => {
  const walletId = item.toWalletId || item.fromWalletId;
  
  console.log("Navigating to details with Phonetrancationhistory:", {
    status: item.status,
    walletId: walletId,  
    sourceId: item.fromWalletId,
    targetId: item.toWalletId,
    transactionGroupId: item.transactionId,
  });

  navigation.navigate('TransactionDetailsScreen', {
    data: {
     name: externalLabel || "Unknown",
      walletId: item.toWalletId || item.fromWalletId,
      amount: item.amount,
      date: item.dateTime,
      transactionGroupId: item.transactionId,
      moneytransfertype: topLine,
      paymentMethod: paymentText,
      leftsideLabel: externalLabel,
      leftsideImage: externalIcon,
      leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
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
    <View style={styles.avatarSmall}>
      <Text style={styles.avatarText}>{getInitials(externalLabel)}</Text>
    </View>

      {/* Middle Info */}
      <View style={{ flex: 1 }}>
        <Text style={styles.description}>{isCredit?`Received on ${item.date.slice(0,6)} 2025`:`Paid on ${item.date.slice(0,6)} 2025 `}</Text>
        <Text
          style={{
            fontWeight: "700",
            fontSize: RFValue(12),
            color: "#333",
          }}
        >
          {externalLabel || "Unknown"}
        </Text>
        <Text>{item.phoneNumber || item.phone || ""}</Text>
      </View>

      {/* Right Side */}
      <View style={{ alignItems: "flex-end" }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={styles.amount}>
            <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
            {Number(item.amount || 0).toLocaleString()}
          </Text>
        {isFailed ? null :
          <HugeiconsIcon
            icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
            size={scale(20)}
            color={isCredit ? "green" : "red"}
          />
        }   
        </View>

        {/* Show self label */}
        {selfLabel ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 4,
            }}
          >
            <Text
              style={{
                fontSize: RFValue(10),
                color: "rgba(0, 0, 0, 0.46)",
                fontWeight: "400",
                marginRight: 4,
              }}
            >
              {selfLabel}
            </Text>
            <Image
              source={selfIcon}  
              style={{ width: scale(24), height: scale(24) }}
            />
          </View>
        ) : null}
        

        {/* Show Failed tag if transaction failed */}
        {isFailed && (
          <View
            style={{
              color: "red",
              fontSize: RFValue(10),
              fontWeight: "700",
              marginTop: 4,
              flexDirection:"row",
              gap:scale(4)
            }}
          >
            <Text style={{
               color: "red",
              fontSize: RFValue(10),
              fontWeight: "700",
              marginTop: 4,
              flexDirection:"row",
              gap:scale(5)
            }} >
            Failed  
            </Text>
             <View style={{
              color: "red",
              fontSize: RFValue(10),
              fontWeight: "700",
              marginTop: 4,
              flexDirection:"row",
              gap:scale(5)
            }}>

           <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
          </View>
          </View>
         
        )}
      </View>
    </TouchableOpacity>
  );
};

  // ================== Loader ==================
  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        style={{ flex: 1, justifyContent: "center" }}
      />
    );
  } 
    
  // ================== Main ==================
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => {
              navigation.goBack();
          }}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} />
        </TouchableOpacity>

        <Text style={styles.title}>Phone History</Text>

        <TouchableOpacity >
          <HugeiconsIcon
            icon={MessageQuestionIcon}
            size={22}
            color="rgba(193, 153, 69, 0.8)"
          />
        </TouchableOpacity>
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

export default PhoneTransactionHistory;

// ================== Styles ==================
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
    // marginTop: verticalScale(20),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 4,
  },
    title: {
      fontSize: moderateScale(24),
      fontWeight: "500",
      color: "#C19945",
    },
  
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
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
  icon: {
    width: scale(40),
    height: scale(40),
    resizeMode: "contain",
  },
  description: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
  },
  date: {
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  amount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
  },
  avatarSmall: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(40),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(14),marginTop:moderateScale(4) },
});

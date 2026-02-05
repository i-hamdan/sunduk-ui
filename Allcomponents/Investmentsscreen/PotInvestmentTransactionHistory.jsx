import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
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
import { scale, verticalScale,moderateScale } from "react-native-size-matters";
import { AppContext } from "../../Allcomponents/ContextApi" 

// Import IMAGES from constants
import { IMAGES } from "../../src/utils/constants/images";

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
const Investment = { uri: IMAGES.investimg };

const potIcons = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  vacation: aeroplaneimg,
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  mainwallet: walletimg, // key in small letters
  external: userimg,
  investment: Investment,
  default: potimg, // Fallback for Pot
};

const PotInvestmentTransactionHistory = () => {
  const navigation = useNavigation();
  const route = useRoute();
  //   potId aur potName ko params se receive karein
  const { potId, potName } = route.params || {}; 

  const { BACKEND_URL, cameFromHome, setCameFromHome } = useContext(AppContext);

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================== Helper: Get icon ==================
  const getIcon = (iconName) => {
    if (!iconName) return potIcons.default;
    const key = iconName.toLowerCase().trim().replace(/\s/g, "");
    return potIcons[key] || potIcons.default;
  };

  // ================== Fetch Pot Transactions (FIXED LOGIC) ==================
  const fetchPotTransactions = async () => {
    setLoading(true); // Fetching start ho rahi hai
    if (!potId) {
        setLoading(false);
        console.warn("Pot ID is missing, cannot fetch transactions.");
        return;
    }
    
    try {
      const storedUser = await AsyncStorage.getItem('userData');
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
          //   FIX: potId ko use kiya gaya hai jo navigation params se mila hai
          walletId: potId, 
          page: "0",
          size: "50",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });
      
      const data = await res.json();
      if (res.ok && Array.isArray(data.transactionHistory)) {
        // Data filter karne ki zarurat nahi hai, API call already pot ID se ho raha hai.
        setTransactions(data.transactionHistory); 
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error("Error fetching pot transactions:", error);
      setTransactions([]);
    } finally {
      setLoading(false); // Fetching complete ho gayi hai
    }
  };


console.log(transactions,'this is Transactions inside PotInvestmentTransactionHistoryyyyyyyyyyyyyyyyyyy');


  useEffect(() => {
    //   useEffect mein potId dependency add karein
    if(potId) {
        fetchPotTransactions();
    } else {
        setLoading(false); 
    }
  }, [potId]); 

  // ================== Render Item ==================
  const renderItem = ({ item }) => {
    const isCredit = item.transactionType === "CREDIT";
    const topLine = isCredit ? "Received From" : "Paid To";

    const externalLabel = isCredit ? item.fromWallet : item.toWallet;
    const selfLabel = isCredit ? item.toWallet : item.fromWallet;
    const isFailed = item.status === "FAILED"; // Add status check


    // Icon logic refined for safety
    const externalIcon = getIcon(isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet);
    const selfIcon = getIcon(isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet);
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
  
  console.log("Navigating to details with pottransactiondetail:", {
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
      date: item.date || item.dateTime,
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
      <TouchableOpacity 
          style={[styles.card,item?.riskLevel && {borderColor:item?.riskLevel === "HIGH"?"#B5179E":item?.riskLevel === "MEDIUM" ? "#FD9F47": "#F4C430",}]}
        onPress={handlePress}
      >
        {/* Left Icon */}
        <View style={styles.leftIconWrapper}>
          <Image source={externalIcon} style={styles.icon} />
        </View>

        {/* Middle Info */}
        <View style={{ flex: 1 }}>
          <Text style={styles.description}>{topLine}</Text>
          <Text
            style={{
              fontWeight: "700",
              fontSize: RFValue(12),
              color: "#333",
            }}
          >
            {externalLabel || "Unknown"}
          </Text>
          <Text style={styles.date}>{item.date || item.dateTime || ""}</Text>
        </View>

        {/* Right Info */}
        <View style={{ alignItems: "flex-end" }}>
                      {item?.riskLevel &&
                       <View style={styles.listItem}>
                          <Text style={[
                            styles.bullet,
                            {
                              color: item?.riskLevel === "HIGH" ? "#B5179E"
                                : item?.riskLevel === "MEDIUM" ? "#FD9F47"
                                  : "#F4C430",
                              fontWeight: "500",
                              fontSize: moderateScale(12),
                            }
                          ]}>{"\u2022"}</Text>

                          <Text style={{
                            color: item?.riskLevel === "HIGH" ? "#B5179E"
                              : item?.riskLevel === "MEDIUM" ? "#FD9F47"
                                : "#F4C430",
                            fontWeight: "500",
                            fontSize: moderateScale(12),
                          }}>
                            {item?.riskLevel?.charAt(0)}
                            {item?.riskLevel?.slice(1)?.toLowerCase()} 
                          </Text>
                        </View>
                     } 
          <View style={{ flexDirection: "row", alignItems: "center" }}>

            <Text 
              style={[
                styles.amount, 
                { color: isFailed ? 'black' : (isCredit ? 'black' : 'black') } // Failed transactions in red
              ]}
            >
              <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
              {Number(item.amount || 0).toLocaleString()}
            </Text>
            <HugeiconsIcon
              icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
              size={scale(16)}
              color={isCredit ? "green" : "red"}
            />
          </View>
            
          {isFailed && (
              <Text style={{ color: "red", fontSize: RFValue(10), fontWeight: "700", marginTop: 4 }}>
                  Failed
              </Text>
          )}

          {selfLabel && !isFailed ? (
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
                  fontWeight: "600",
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
      {/* Payment method */}
      {!item?.riskLevel &&
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                          <Text
                            style={{
                              fontSize: RFValue(10),
                              color: isFailed ? "red" : "#000000",
                              marginTop: 4,
                              fontWeight: "400",
                              marginRight: scale(4),
                            }}
                          >
                            {isFailed ? "" : paymentText}
                          </Text>
                        </View>
  }


          {isFailed && (
                          <View
                            style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginTop: 4,
                              flexDirection: "row",
                              gap: scale(4),
                              justifyContent: "flex-end",

                            }}
                          >
                            <Text style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginTop: 4,
                              flexDirection: "row",
                              gap: scale(5)
                            }} >
                              Failed
                            </Text>
                            <View style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginTop: 4,
                              flexDirection: "row",
                              gap: scale(5)
                            }}>
                              <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
                            </View>
                          </View>
          )}

        </View>
      </TouchableOpacity>
    );
  };

  // ================== Loader/Empty State ==================
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#C19945"
          style={{ flex: 1, justifyContent: "center" }}
        />
      </View>
    );
  }
  
  // No Pot ID or Pot not found
  if (!potId) {
    return (
        <SafeAreaView style={styles.container}>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: RFValue(14), color: 'gray' }}>
                    Error: Pot details missing.
                </Text>
            </View>
        </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} color="#000" />
        </TouchableOpacity>

        <Text style={styles.title}>{potName || "Pot History"}</Text>

        <TouchableOpacity>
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
          <Text style={{ textAlign: "center", marginTop: 30, color: '#333' }}>
            No transactions found for this pot.
          </Text>
        }
      />
    </SafeAreaView>
  );
};

export default PotInvestmentTransactionHistory;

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
     marginBottom: verticalScale(15),
     marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(18),
     paddingHorizontal: scale(10),
     paddingVertical: verticalScale(10),
     paddingLeft: moderateScale(10),
     backgroundColor: "#fff",
 
     ...Platform.select({
       ios: {
         shadowColor: "gray",
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.05,
         shadowRadius: 3,
       },
       android: {
         elevation: 6,
       },
     }),
   },
  title: {
    fontSize: RFValue(16),
    fontWeight: "700",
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
    // Minor shadow for better look
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    // elevation: 2,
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
    width: scale(34),
    height: scale(34),
    resizeMode: "contain",
  },
  description: {
    fontSize: RFValue(12),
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

    listItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  bullet: {
    fontSize: moderateScale(12),
    lineHeight: verticalScale(16),
    marginRight: scale(2),
  },



});
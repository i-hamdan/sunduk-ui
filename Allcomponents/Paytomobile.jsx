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
  TextInput,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  MessageQuestionIcon,
 CancelCircleIcon,
 Search01Icon
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale,moderateScale } from "react-native-size-matters";

// ================== Pot Images ==================
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";
import potimg from "../assets/addpotimages/potimg.png";
import { AppContext } from "./ContextApi";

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
const HistoryScreen = () => {
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);


const{BACKEND_URL}=useContext(AppContext)

  // ================== Fetch ==================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

    
      

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          "uuid":"46b5c7f5-c653-450d-9e99-ffff57baf1d2",
"paymentMethod":"PHONE_NUMBER",
"page":"0",
"size":"4",
"sortBy":"dateTime",
"sortDirection":"desc",
"requestType":"FETCH_TRANSACTIONS"
        }),
      });

      const data = await res.json();
      if (res.ok && data) {
        // Directly set transaction history
        setTransactions(data.transactionHistory || []);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);
console.log(transactions);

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

  return (
    <View style={styles.card}>
      {/* Left Big Icon */}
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

      {/* Right Side */}
      <View style={{ alignItems: "flex-end" }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={styles.amount}>
            <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
            {Number(item.amount || 0).toLocaleString()}
          </Text>
        {isFailed ? "":
          <HugeiconsIcon
            icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
            size={scale(16)}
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
    </View>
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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} />
        </TouchableOpacity>

        <Text style={styles.title}>Pay to mobile</Text>

        <TouchableOpacity>
          <HugeiconsIcon
            icon={MessageQuestionIcon}
            size={22}
            color="rgba(193, 153, 69, 0.8)"
          />
        </TouchableOpacity>
       
      </View>
    <View style={styles.searchBar}>
          <HugeiconsIcon icon={Search01Icon} size={24} color="#C7A348" />
          <TextInput
            placeholder="Pay to Phone"
            placeholderTextColor="#C7A348"
            style={{ flex: 1, color: "#C7A348", marginLeft: 6 }}
          />
        </View>
        <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Recent Transactions</Text>
                      <TouchableOpacity onPress={() => navigation.navigate("Pots", { screen: "TransactionsHistory", params: { from: "HomeScreen" } })}>
                        <Text style={styles.viewAll}>View All</Text>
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
      />
    </SafeAreaView>
  );
};

export default HistoryScreen;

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
    marginTop: verticalScale(30),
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
    fontSize: RFValue(16),
    fontWeight: "700",
    color: "#C19945",
  },
  searchBar: {
    width: "90%",
    alignSelf: "center",         
    borderWidth: 1,
    borderColor: "#C7A348",
    borderRadius: moderateScale(10),
    paddingVertical: moderateScale(3),
    paddingHorizontal: moderateScale(10),
    marginTop: verticalScale(20), 
    marginBottom: verticalScale(20),
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(12), // ✅ search bar ke baad thoda space
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#000",
  },
  viewAll: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "black",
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
});


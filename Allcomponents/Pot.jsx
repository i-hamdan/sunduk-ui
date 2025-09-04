import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { ProgressBar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowUp02Icon,
  ArrowDown02Icon,
  ArrowUpRight03Icon,
  MessageQuestionIcon,
  ArrowLeft02Icon,
  Settings01Icon,
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Responsive
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

// Images
import potimg from "../assets/addpotimages/potimg.png";
import plusimg from "../assets/addpotimages/plus.png";
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";

const { width } = Dimensions.get("window");

const Pot = () => {
  const [pots, setPots] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txnLoading, setTxnLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const icons = [aeroplaneimg, carimg, Homeimg, emergencyimg, hajjimg, eduactionimg];

  // Fetch wallets
  const fetchWallets = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) return alert("User not found. Please login again.");

      const backendUrl =
        process.env.EXPO_PUBLIC_BACKEND_URL || "https://ec922380c181.ngrok-free.app";

      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });

      const data = await res.json();

      if (res.ok && data) {
        const mappedPots = data.subWallets.map((w, idx) => ({
          id: w.subWalletId,
          name: w.subWalletName,
          saved: w.balance,
          goal: w.targetBalance,
          progress: w.targetBalance > 0 ? w.balance / w.targetBalance : 0,
          img: icons[idx % icons.length],
          mainWalletId: data.mainWalletId,
        }));
        setPots(mappedPots);
      }
    } catch (error) {
      console.error("Error fetching wallets:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch transactions
const fetchTransactions = async () => {
  try {
    setTxnLoading(true);
    const storedUser = await AsyncStorage.getItem("userData");
    const userData = storedUser ? JSON.parse(storedUser) : null;
    const uuid = userData?.uuid;

    if (!uuid) return;

    const backendUrl =
      process.env.EXPO_PUBLIC_BACKEND_URL || "https://ec922380c181.ngrok-free.app";

    const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        requestType: "FETCH_TRANSACTIONS",
        uuid,
        page: "0",
        size: "20",
        sortBy: "dateTime",
        sortDirection: "desc",
      }),
    });

    const data = await res.json();
    console.log("transactions response:", data);

    if (res.ok && data) {
      setTransactions(data.transactionHistory || []); // 👈 FIXED
    }
  } catch (err) {
    console.error("Error fetching transactions:", err);
  } finally {
    setTxnLoading(false);
  }
};


  useEffect(() => {
    if (isFocused) {
      fetchWallets();
      fetchTransactions();
    }
  }, [isFocused]);
console.log("alltransactions" ,transactions);

  const groupPots = (arr) => {
    const pages = [];
    for (let i = 0; i < arr.length; i += 3) {
      const chunk = arr.slice(i, i + 3);
      chunk.push("ADD_POT");
      pages.push(chunk);
    }
    return pages;
  };

  const pages = groupPots(pots);

  const onScrollEnd = (e) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / (width - scale(40)));
    setCurrentPage(page);
  };

  const handleArrowPress = (dir) => {
    let nextPage = currentPage + dir;
    if (nextPage < 0) nextPage = 0;
    if (nextPage >= pages.length) nextPage = pages.length - 1;
    setCurrentPage(nextPage);
    scrollViewRef.current?.scrollTo({
      x: (width - scale(40)) * nextPage,
      animated: true,
    });
  };

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: "center" }} />;

  const combinedBalance = pots.reduce((acc, p) => acc + p.saved, 0);
  const combinedGoal = pots.reduce((acc, p) => acc + p.goal, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Pots</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(20) }}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Settings01Icon} size={scale(18)} />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={MessageQuestionIcon}
                size={scale(18)}
                color="rgba(193, 153, 69, 0.8)"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Balance */}
        <View style={styles.balanceCard}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={styles.balanceTitle}>Combined Pot Balance</Text>
            <Image source={potimg} style={{ width: scale(50), height: scale(50)}} />
          </View>
          <View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={styles.balanceAmount}>
                <Text style={{ fontSize: RFValue(12), fontWeight: "bold", color: "black" }}>
                  AED{" "}
                </Text>
              
                {combinedBalance.toLocaleString()}
              </Text>
              <Text style={styles.balanceGoal}>
                <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "gray" }} >of AED</Text>{" "}
                 {/* <Text style={{ fontSize: RFValue(17), fontWeight: "500", color: "black" }}> */}
                {combinedGoal.toLocaleString()}

                </Text>
              {/* </Text> */}
            </View>
            <ProgressBar
              progress={combinedGoal ? combinedBalance / combinedGoal : 0}
              color="#C7A348"
              style={{ borderRadius: 5, height: scale(6), marginTop: 0, backgroundColor: 'rgba(193, 153, 69, 0.3)', }}
            />
          </View>
        </View>

        {/* Total Pots */}
        <View style={styles.chooseHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(9) }}>
            <Text style={styles.sectionTitle}>Total Savings Pots</Text>
            <View style={{ flexDirection: "row", alignItems: "center", }}>
            <Text style={styles.sectionCount}>{pots.length}</Text><Text style={styles.sectionTotal}>/20</Text>
            </View>
          </View>
          {pages.length > 1 && (
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                onPress={() => handleArrowPress(-1)}
                disabled={currentPage === 0}
                style={{ marginRight: scale(10), opacity: currentPage === 0 ? 0.3 : 1 }}
              >
                <HugeiconsIcon
                  icon={ArrowLeft02Icon}
                  size={scale(30)}
                  color="rgba(193, 153, 69, 0.8)"
                  strokeWidth={2.5}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleArrowPress(1)}
                disabled={currentPage === pages.length - 1}
                style={{ opacity: currentPage === pages.length - 1 ? 0.3 : 1 }}
              >
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={scale(30)}
                  color="rgba(193, 153, 69, 0.8)"
                  strokeWidth={2.5}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Pots */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          ref={scrollViewRef}
          onMomentumScrollEnd={onScrollEnd}
        >
          {pages.map((page, pageIndex) => (
            <View
              key={pageIndex}
              style={{
                width: width - scale(40),
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                margin: scale(2),
                
              }}
            >
              {page.map((item, index) => {
                if (item === "ADD_POT") {
                  return (
                    <TouchableOpacity
                      key={`add-${index}`}
                      style={[styles.potCard, styles.addPot]}
                      onPress={() => navigation.navigate("Addpot")}
                    >
                      <View style={styles.iconWrapper}>
                        <Image source={plusimg} style={styles.plusimg} />
                      </View>
                      <Text style={styles.potTitle}>Add Pot</Text>
                    </TouchableOpacity>
                  );
                }
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.potCard}
                    onPress={() => navigation.navigate("PotsDetails", { pot: item })}
                  >
                    <View  style={{
                          // flexDirection: "row",
                          // alignItems: "center",
                          gap: scale(9),
                          // flex: 1,
                          
                        }} >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: scale(4),
                          flex: 1,
                          
                        }}
                      >
                        <View style={styles.iconWrapper}>
                          <Image source={item.img} style={styles.potImage} />
                        </View>
                        <Text
                          style={styles.potTitle}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {item.name}
                        </Text>
                      </View>
                      <HugeiconsIcon
                        icon={ArrowUpRight03Icon}
                        size={scale(25)}
                        color={"rgba(199, 163, 72, 0.5)"}
                      />
                    </View>

                    <View className="flex-row items-center justify-between">
                      <Text style={styles.potAmount}>
                        <Text  className="text-xs font-bold text-gray-500">AED</Text>{" "}
                        {item.saved.toLocaleString()}
                      </Text>
                      <Text style={styles.potAmount}>
                        {" "}
                        <Text className="text-xs font-bold text-gray-500">of AED</Text>{" "}
                        {item.goal}
                      </Text>
                    </View>
                    </View>
                    <ProgressBar
                      progress={item.progress}
                      color="#C7A348"
                      style={styles.progress}
                    />
                    <Text style={styles.progressText}>
                      {(item.progress * 100).toFixed(1)}% Complete
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>
{console.log( '372', transactions)
}
        {/* Transactions */}
<View style={styles.sectionHeader}>
  <Text style={styles.sectionTitle}>Pot Transactions</Text>
  <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
  <Text style={styles.viewAll}>View All</Text>
</TouchableOpacity>

  {/* <Text style={styles.viewAll}>View All</Text> */}
</View>

{txnLoading ? (
  <ActivityIndicator size="small" style={{ marginTop: 10 }} />
) : transactions.length === 0 ? (
  <Text style={{ textAlign: "center", marginVertical: 10, color: "gray" }}>
    No Transactions Found
  </Text>
) : (
            
  <FlatList 
    scrollEnabled={false}
    data={transactions.slice(0, 2)}
    keyExtractor={(item, index) =>
      item.transactionId?.toString() || index.toString()
    }
    showsVerticalScrollIndicator={false}
    ItemSeparatorComponent={() => <View style={{ height: 1 }} />}
    renderItem={({ item }) => (
      <View style={styles.transactionRow}>
        {/* Left side: Icon + Transaction Info */}
        <View style={styles.txnLeftSection}>
          <Image source={Homeimg} style={styles.txnIcon} />
          <View style={styles.txnInfo}>
            <Text style={styles.txnTitle} numberOfLines={1}>
              {item.transactionType === "CREDIT"
                ? `Received From: ${item.fromWallet}`
                : `Paid To: ${item.toWallet}`}
            </Text>
            <Text style={styles.txnDate}>
              {new Date(item.dateTime).toLocaleDateString()} •{" "}
              {new Date(item.dateTime).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>

        {/* Right side: Amount + Icon */}
        <View style={styles.txnRightSection}>
          <Text style={styles.txnAmount}>
            <Text style={styles.txnAmountAED}>AED</Text>{" "}
            {item.amount.toLocaleString()}
          </Text>
          <HugeiconsIcon
            icon={item.transactionType === "CREDIT" ? ArrowDown02Icon : ArrowUp02Icon}
            size={scale(20)}
            color={item.transactionType === "CREDIT" ? "green" : "red"}
          />
        </View>
      </View>
    )}
  />
)}


      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: scale(18),
 },
  title: { fontSize: RFValue(20), fontWeight: "700", color: "#C7A348" },
  balanceCard: {
    paddingTop: moderateScale(8),
    paddingLeft: moderateScale(15),
    paddingRight: moderateScale(15),
 
    paddingBottom: moderateScale(28),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(3),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap: verticalScale(1),
  },
  balanceTitle: { fontSize: RFValue(15), color: "black", fontWeight: "700" },
  balanceAmount: {
  fontSize: RFValue(17), fontWeight: "500",
    color: "black",
    marginTop: verticalScale(6),
  },
  balanceGoal: {
    fontSize: RFValue(17),
    fontWeight: "500",
    color: "#000",
    marginTop: verticalScale(6),
  },
  sectionTitle: { fontSize: RFValue(15), fontWeight: "700", color: "#000" },
  sectionCount: { fontSize: RFValue(20), color: "#C7A348", fontWeight: "700" },
  sectionTotal: { fontSize: RFValue(20), color: "#C7A348", opacity: 0.4, fontWeight: "700" },
  potCard: {
    backgroundColor: "#fff",
    width: "48%",
    padding: moderateScale(8),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap:2
  },
  potImage: { width: scale(40), height: scale(40), marginBottom: verticalScale(2) },
  potTitle: { fontSize: RFValue(12), fontWeight: "800", color: "#000", flexShrink: 1 },
  potAmount: { fontSize: RFValue(10), fontWeight: "700", color: "#000" },
  progress: { borderRadius: 5, height: scale(6), marginTop: verticalScale(6), backgroundColor: 'rgba(193, 153, 69, 0.3)', },
  progressText: { fontSize: RFValue(9), color: "#C7A348", marginTop: verticalScale(4) },
  iconWrapper: {
    width: width / 6 - scale(14),
    height: width / 6 - scale(14),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    // backgroundColor:'red'
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(19),
    marginTop: verticalScale(3),
    backgroundColor: "#fff",
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(6),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  chooseHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(15),
  },

  addPot: { alignItems: "center", justifyContent: "center" },
  plusimg:{ height: scale(40), width: scale(40) },
  viewAll: { fontSize: RFValue(15), fontWeight: "400", color: "black" },

  sectionHeader:{ flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginTop:verticalScale(20) },
  transactionRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    paddingVertical: verticalScale(12), 
    paddingHorizontal: scale(5),
    borderBottomWidth: 0.5, 
    borderBottomColor: "#eee",
    minHeight: verticalScale(60)
  },
  txnLeftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: scale(10)
  },
  txnIcon: { 
    width: scale(35), 
    height: scale(35), 
    marginRight: scale(12),
    borderRadius: scale(18)
  },
  txnInfo: {
    flex: 1,
    justifyContent: "center"
  },
  txnTitle: { 
    fontSize: RFValue(12), 
    fontWeight: "600", 
    color: "#000",
    lineHeight: RFValue(16)
  },
  txnDate: { 
    fontSize: RFValue(10), 
    color: "#888", 
    marginTop: verticalScale(2),
    lineHeight: RFValue(14)
  },
  txnRightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8)
  },
  txnAmount: { 
    fontSize: RFValue(13), 
    fontWeight: "500", 
    color: "black",
    textAlign: "right"
  },
  txnAmountAED: { 
    fontSize: RFValue(10), 
    fontWeight: "600",
    color: "#C19945"
  },
});

export default Pot;
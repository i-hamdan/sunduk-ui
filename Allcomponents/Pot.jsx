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


  // ✅ Fetch wallets
  const fetchWallets = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) return alert("User not found. Please login again.");

      const backendUrl =
        process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";           // If you are not using Expo and you don’t have a .env setup, then:process.env.EXPO_PUBLIC_BACKEND_URL will always be undefined in a plain React Native CLI project.

      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });
// Sends a POST request to the wallet endpoint.
// body tells the backend to FETCH_WALLET for this uuid.
// credentials: "include" requests cookies be sent/received (depends on platform/config).

      const data = await res.json();               // Converts the HTTP response body into a JavaScript object data.

      if (res.ok && data) {
        const mappedPots = data.subWallets.map((w, idx) => ({
          id: w.subWalletId,
          name: w.subWalletName,
          saved: w.balance,
          goal: w.targetBalance,
          progress: w.targetBalance > 0 ? w.balance / w.targetBalance : 0,
          img: icons[idx % icons.length],        // Take the icon from the icons list, based on the position (index) of the pot. If we run out of icons, start again from the first one.So if backend does not send any icon info, your UI is just auto-assigning icons in a repeating cycle.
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
        process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";

      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,           // <- server is already returning correct data for this
          page: "0",
          size: "20",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });
// Tells server what it wants:
// requestType: "FETCH_TRANSACTIONS" → means: please send me transactions instead of wallet info.
// uuid → whose transactions to fetch.
// page → which page of results you want.
// size → how many results per page. 20 or 30 etc
// sortBy → sort the transactions by the dateTime field (the transaction date).
// sortDirection:"desc" → sort in descending order, meaning latest → oldest. 30 Aug, 29 Aug, 28 Aug
// credentials: "include" → include cookies (if server uses session cookies).

      const data = await res.json();
console.log("data trs pot 125", data);

      if (res.ok && data?.transactionHistory) {
        setTransactions(data.transactionHistory);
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

  // 1 page me 3 pots + 1 Add Pot
  const groupPots = (arr) => { 
    const pages = [];                                                      // sabhi pages ko store karne ke liye ek khali array banaya     
    for (let i = 0; i < arr.length; i += 3) {                              // Ye loop i ko 3–3 karke aage badhata hai.Matlab pehle i = 0, fir i = 3, fir i = 6 … aise chalti hai.    
      const chunk = arr.slice(i, i + 3);                                   // slice(start, end) array ka part (sub-array) nikalta hai.i se start karega aur (i + 3) se pehle tak lega.Matlab ek baar me 3 items nikal lega.            
      chunk.push("ADD_POT");                                               
      pages.push(chunk);                                                   // har chunk ke last me Add Pot aayga                                                          
    }
    return pages;
  };

  const pages = groupPots(pots);

  const onScrollEnd = (e) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / (width - scale(40)));      // Ye batata hai ki ScrollView kitna x-axis par scroll ho chuka hai (horizontal offset).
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

  const combinedBalance = pots.reduce((acc, p) => acc + p.saved, 0);       // If you didn’t put that 0, then yes — acc would start as the first object in the array ({ saved: 200, goal: 1000 }).That’s why we give 0 → to make sure it starts as a number.
  const combinedGoal = pots.reduce((acc, p) => acc + p.goal, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Pots</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(20) }}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Settings01Icon} size={scale(22)} />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={MessageQuestionIcon}
                size={scale(22)}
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
            <Image source={potimg} style={{ width: scale(50), height: scale(50) }} />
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
                <Text className="text-xs font-bold text-gray-500">of AED</Text>{" "}
                {combinedGoal.toLocaleString()}
              </Text>
            </View>
            <ProgressBar
              progress={combinedGoal ? combinedBalance / combinedGoal : 0}
              color="#C7A348"
              style={{ borderRadius: 5, height: scale(6), marginTop: 0 }}
            />
          </View>
        </View>

        {/* Total Pots */}
        <View style={styles.chooseHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(2) }}>
            <Text style={styles.sectionTitle}>Total Savings Pots</Text>
            <Text style={styles.sectionCount}>{pots.length}</Text>
            <Text style={styles.sectionTotal}>/20</Text>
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
              {page.map((item, index) => {                       // iske yani page ke andar har baar ek array araha he to ye usko dikha raha he 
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
                          gap: scale(5),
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
                        <Text className="text-xs font-bold text-gray-500">AED</Text>{" "}
                        {item.saved.toLocaleString()}
                      </Text>
                      <Text style={styles.potAmount}>
                        {" "}
                        <Text className="text-xs font-bold text-gray-500">of AED</Text>{" "}
                        {item.goal.toLocaleString()}
                      </Text>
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
  <Text style={styles.viewAll}>View All</Text>
</View>

{txnLoading ? (
  <ActivityIndicator size="small" style={{ marginTop: 10 }} />
) : transactions.length === 0 ? (
  <Text style={{ textAlign: "center", marginVertical: 10, color: "gray" }}>
    No Transactions Found
  </Text>
) : (
  <FlatList
    data={transactions}
    keyExtractor={(item) => item.transactionId}
    renderItem={({ item }) => (
      <View style={styles.transactionRow}>
        {/* Left side: Wallet + Date */}
        <View style={{ flexDirection: "row", gap: scale(15) }}>
          <Image source={Homeimg} style={styles.txnIcon} />
          <View>
            <Text style={styles.txnTitle}>
              {item.transactionType === "CREDIT"
                ? `From: ${item.fromWallet}`
                : `To: ${item.toWallet}`}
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
        <View style={{ flexDirection: "row", gap: scale(5), alignItems: "center" }}>
          <Text style={styles.txnAmount}>
            <Text style={styles.txnAmountAED}>AED</Text>{" "}
            {item.amount.toLocaleString()}
          </Text>
          <HugeiconsIcon
            icon={item.transactionType === "CREDIT" ? ArrowDown02Icon : ArrowUp02Icon}
            size={scale(25)}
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
 // 📌 Containers
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(18),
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
    paddingVertical: verticalScale(12),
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

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(20),
  },

  // 📌 Titles & Text
  title: {
    fontSize: RFValue(23),
    fontWeight: "700",
    color: "#C7A348",
  },

  balanceTitle: {
    fontSize: RFValue(15),
    color: "black",
    fontWeight: "700",
  },

  balanceAmount: {
    fontSize: RFValue(20),
    fontWeight: "700",
    color: "#000",
    marginTop: verticalScale(6),
  },

  balanceGoal: {
    fontSize: RFValue(14),
    fontWeight: "700",
    color: "#000",
    marginTop: verticalScale(6),
  },

  sectionTitle: {
    fontSize: RFValue(15),
    fontWeight: "700",
    color: "#000",
  },

  sectionCount: {
    fontSize: RFValue(20),
    color: "#C7A348",
    fontWeight: "700",
  },

  sectionTotal: {
    fontSize: RFValue(20),
    color: "#C7A348",
    opacity: 0.4,
    fontWeight: "700",
  },

  potTitle: {
    fontSize: RFValue(12),
    fontWeight: "800",
    color: "#000",
    flexShrink: 1,
  },

  potAmount: {
    fontSize: RFValue(10),
    fontWeight: "700",
    color: "#000",
  },

  progressText: {
    fontSize: RFValue(12),
    color: "#C7A348",
    marginTop: verticalScale(4),
  },

  viewAll: {
    fontSize: RFValue(15),
    fontWeight: "400",
    color: "black",
  },

  txnTitle: {
    fontSize: RFValue(16),
    fontWeight: "600",
    color: "#000",
  },

  txnDate: {
    fontSize: RFValue(11),
    color: "#888",
    marginTop: verticalScale(2),
  },

  txnAmount: {
    fontSize: RFValue(15),
    fontWeight: "500",
    color: "black",
  },

  txnAmountAED: {
    fontSize: RFValue(10),
    fontWeight: "600",
  },

  // 📌 Cards
  balanceCard: {
    padding: moderateScale(25),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(3),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap: verticalScale(1),
  },

  potCard: {
    backgroundColor: "#fff",
    width: "48%",
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },

  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(10),
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },

  // 📌 Icons & Images
  potImage: {
    width: scale(40),
    height: scale(40),
    marginBottom: verticalScale(2),
  },

  progress: {
    borderRadius: 5,
    height: scale(6),
    marginTop: verticalScale(6),
  },

  iconWrapper: {
    width: width / 6 - scale(14),
    height: width / 6 - scale(14),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },

  txnIcon: {
    width: scale(40),
    height: scale(40),
    marginRight: scale(10),
  },

  plusimg: {
    height: scale(50),
    width: scale(50),
  },

  addPot: {
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Pot;







// subWallets is just a property from the backend response (data).
// That means when you call your API (/api/sunduk-service/wallet), the backend sends back a JSON object something like this:

// {
//   "uuid": "user-123",
//   "mainWalletBalance": 5000,
//   "subWallets": [
//     {
//       "subWalletName": "Emergency Fund",
//       "targetBalance": 1000,
//       "currentBalance": 200,
//       "targetDate": "2025-12-01",
//       "iconIndex": 2
//     },
//     {
//       "subWalletName": "Vacation",
//       "targetBalance": 2000,
//       "currentBalance": 500,
//       "targetDate": "2025-09-01",
//       "iconIndex": 4
//     }
//   ]
// }
// data → whole response object.
// data.subWallets → an array of all “pots” (sub-wallets) the user created.
// w (in .map((w, idx) => ...)) → means one pot object from that array.
// So basically:
// Main Wallet → overall wallet (the parent).
// subWallets → each individual saving pot (child wallets).






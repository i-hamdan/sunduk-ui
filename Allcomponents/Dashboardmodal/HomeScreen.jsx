// import React, { useState, useContext, useEffect } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Dimensions,
//   Image,
//   StatusBar,
//   ActivityIndicator,
//   FlatList,
//   RefreshControl,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { HugeiconsIcon } from "@hugeicons/react-native";
// import {
//   ArrowUp02Icon,
//   ArrowDown02Icon,
//   ViewOffSlashIcon,
//   ViewIcon,
//   ArrowRight02Icon,
//   Menu07Icon,
//   SearchIcon,
//   MessageQuestionIcon,
//   CancelCircleIcon
// } from "@hugeicons/core-free-icons";
// import { RFValue } from "react-native-responsive-fontsize";
// import axios from "axios";
// import { AppContext } from "../ContextApi";
// import AddMoneyModal from '../DepositModal/Extcardaddmoney';
// import WalletActionModal from './WalletActionModal';
// import WalletTransactionModal from './WalletTransactionModal';
// import PayMoneyModal from '../WithdrawalModal/Extcardpaymoney';
// import DepositInternalpot from '../DepositModal/DepositInternalpot';
// import Internalpot from '../WithdrawalModal/Internalpot';
// import { useNavigation } from "@react-navigation/native";

// // Import images
// import AddPotImg from "../../assets/addpotimages/plus.png";
// import CurrencyImg from "../../assets/addpotimages/Swap.png";
// import ScanQRImg from "../../assets/addpotimages/QR.png";
// import BankImg from "../../assets/addpotimages/Bank.png";
// import WalletImg from "../../assets/addpotimages/Wallet.png";
// import PotsImg from "../../assets/addpotimages/potimg.png";
// import carimg from "../../assets/addpotimages/carimg.png";
// import Homeimg from "../../assets/addpotimages/Homeimg.png";
// import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
// import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
// import hajjimg from "../../assets/addpotimages/hajjimg.png";
// import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
// import merchantlogo from "../../assets/addpotimages/user.png";
// import notyetimg from "../../assets/notyet.png";

// const { width, height } = Dimensions.get("window");
// const isSmallScreen = width < 360;

// // responsive helpers
// const scale = (size) => {
//   const baseWidth = 375;
//   const ratio = width / baseWidth;
//   return Math.round(size * ratio);
// };
// const verticalScale = (size) => {
//   const baseHeight = 812;
//   const ratio = height / baseHeight;
//   return Math.round(size * ratio);
// };
// const moderateScale = (size, factor = 0.5) => {
//   return Math.round(size + (scale(size) - size) * factor);
// };

// export default function HomeScreen() {
//   const [depositVisible, setDepositVisible] = useState(false);
//   const [walletActionVisible, setWalletActionVisible] = useState(false);
//   const [walletTransactionVisible, setWalletTransactionVisible] = useState(false);
//   const [externalCardVisible, setExternalCardVisible] = useState(false);
//   const [transactionMode, setTransactionMode] = useState(null);
//   const [mainWalletId, setMainWalletId] = useState(null);
//   const { userData, BACKEND_URL } = useContext(AppContext);
//   const [walletBalance, setWalletBalance] = useState("0");
//   const [totalPotBalance, setTotalPotBalance] = useState(0);
//   const [potCount, setPotCount] = useState(0);
//   const [transactions, setTransactions] = useState([]);
//   const [txnLoading, setTxnLoading] = useState(true);
//   const [selected, setSelected] = useState("Addpot");
//   const [showDepositInternalPotModal, setShowDepositInternalPotModal] = useState(false);
//   const [showWithdrawalInternalPotModal, setShowWithdrawalInternalPotModal] = useState(false);
//   const [pots, setPots] = useState([]);
//   const [showBalance, setShowBalance] = useState(true);
//   const [showPotBalance, setShowPotBalance] = useState(true);

//   const navigation = useNavigation();
//   const uuid = userData?.uuid;

//   const fetchWallet = async () => {
//     try {
//       const payload = { uuid, requestType: "FETCH_WALLET" };
//       const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
//       if (res.data?.mainWalletId) {
//         setMainWalletId(res.data.mainWalletId);
//         setWalletBalance(res.data.balance || "0");
//       }
//       if (res.data.subWallets && Array.isArray(res.data.subWallets)) {
//         const subWallets = res.data.subWallets;
//         const totalSubWalletBalance = subWallets.reduce(
//           (sum, w) => sum + (Number(w.balance) || 0),
//           0
//         );
//         setPotCount(subWallets.length);
//         setTotalPotBalance(totalSubWalletBalance);
//         setPots(subWallets.map(p => ({...p, id: p.subWalletId, saved: p.balance, name: p.subWalletName, goal: p.targetBalance})));
//       } else {
//         // optional: don't alert on every load, but kept as original behavior
//         // alert("No wallet found");
//       }
//     } catch (e) {
//       // console.error(e);
//       // avoid forcing alert on every minor failure in production
//       // alert("Failed to fetch wallet");
//     }
//   };

//   const fetchTransactions = async () => {
//     try {
//       setTxnLoading(true);
//       if (!uuid) return;
//       const payload = {
//         requestType: "FETCH_TRANSACTIONS",
//         uuid,
//         page: "0",
//         size: "20",
//         sortBy: "dateTime",
//         sortDirection: "desc",
//       };
//       const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, {
//         headers: { "Content-Type": "application/json" },
//         withCredentials: true,
//       });
//       if (res.status === 200 && res.data) {
//         const txns = res.data.transactionHistory || [];
//         setTransactions(txns);
//       }
//     } catch (err) {
//       // console.error("Error fetching transactions:", err);
//     } finally {
//       setTxnLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (uuid) {
//       fetchWallet();
//       fetchTransactions();
//     }
//   }, [uuid]);

//   const isNewUser = Number(walletBalance) === 0 && potCount === 0;
//   const [refreshing, setRefreshing] = useState(false);

//   const handleRefresh = async () => {
//     setRefreshing(true);
//     await fetchWallet();
//     await fetchTransactions();
//     setRefreshing(false);
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}

//     >
//       <StatusBar backgroundColor="#fff" barStyle="dark-content" />

//       {isNewUser ? (
//         <ScrollView
//           showsVerticalScrollIndicator={false}
//           contentContainerStyle={styles.emptyContentContainer}
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={handleRefresh}
//               colors={["#C19945"]}
//               tintColor="#C19945"
//             />
//           }
//         >
//           {/* Header (no negative margin) */}
//           <View style={[styles.header, { marginBottom: verticalScale(12) }]}>
//             <TouchableOpacity>
//               <HugeiconsIcon icon={Menu07Icon} size={moderateScale(25)} color="#000" />
//             </TouchableOpacity>
//             <View style={styles.headerIcons}>
//               <TouchableOpacity>
//                 <HugeiconsIcon icon={SearchIcon} size={moderateScale(22)} color="#000" />
//               </TouchableOpacity>
//               <TouchableOpacity>
//                 <HugeiconsIcon
//                   icon={MessageQuestionIcon}
//                   size={moderateScale(22)}
//                   color="#C19945"
//                 />
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Welcome + Transfer */}
//           <View style={{ marginBottom: verticalScale(28), paddingHorizontal: scale(18) }}>
//             <View style={styles.headerRow}>
//               <Text style={styles.welcome}>Welcome {userData.fullName?.split(" ")[0]}</Text>
//               <TouchableOpacity
//                 style={styles.addMoneyBtn}
//                 onPress={() => setWalletActionVisible(true)}
//               >
//                 <Text style={styles.addMoneyText}>Transfer</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Cards */}

//           <View style={{ gap: scale(10), width: "100%", paddingHorizontal: scale(18), flexDirection: "row" }}>
//             <View style={[styles.card, styles.walletCard, { borderWidth: 1, borderColor: '#C199454D', width: '100%', marginBottom: verticalScale(12) }]}>
//               <View style={styles.cardTopContent}>
//                 <View style={{ flexDirection: "row", alignItems: "center" }}>
//                   <Image source={WalletImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
//                   <Text style={styles.cardTitleWhite}>Wallet</Text>
//                 </View>
//                 <Text style={styles.subLabelWhite}>Balance</Text>
//                 <View style={styles.amountRow}>
//                   <Text style={styles.aedText}>AED</Text>
//                   <Text style={styles.balanceWhite}>0.00</Text>
//                   <TouchableOpacity style={{ marginLeft: 10 }}>
//                     <HugeiconsIcon icon={ViewOffSlashIcon} size={moderateScale(20)} color="#fff" />
//                   </TouchableOpacity>
//                 </View>
//               </View>
//               <View style={styles.cardBottomContent}>
//                 <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                   <Text style={styles.seeDetailsWhite}>See details</Text>
//                   <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(20)} color="#888" style={styles.detailsArrow} />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <View style={[styles.card, styles.potsCard, { borderWidth: 1, borderColor: '#C199454D', width: '100%', marginBottom: verticalScale(10) }]}>
//               <View style={styles.cardTopContent}>
//                 <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                   <View style={{ flexDirection: "row", alignItems: "center" }}>
//                     <Image source={PotsImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
//                     <Text style={styles.cardTitle}>Pots</Text>
//                   </View>
//                   <Text style={styles.potCountText}>{potCount}/20</Text>
//                 </View>
//                 <Text style={{ color: 'black', fontWeight: "600", fontSize: moderateScale(11) }}>No Pots Yet</Text>
//                 <Text style={{ fontSize: moderateScale(9), color: "#888" }}>
//                   Save today achieve tomorrow
//                 </Text>
//               </View>

//               <View style={styles.cardBottomContent}>
//                 <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                   <Text style={{ fontSize: moderateScale(12), color: "gray", fontWeight: '500' }}>
//                     Create your first pot
//                   </Text>
//                   <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(20)} color="#888" style={styles.detailsArrow} />
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>

//           {/* Quick Actions */}
//           <View style={{ width: "100%", paddingHorizontal: scale(18), marginTop: verticalScale(1) }}>
//             <View style={[styles.actionsContainer, { width: "100%", paddingHorizontal: scale(10) }]}>
//               <View style={styles.actionsRow}>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => navigation.navigate("Pots", { screen: "Addpot", params: { from: "HomeScreen" } })}>
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "Addpot" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={AddPotImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Add{"\n"}Pots</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => {
//                     setSelected("Currency")
//                     navigation.navigate("Currency")
//                   }}>
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "Currency" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={CurrencyImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Currency{"\n"}Converter</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => {
//                     setSelected('QR')
//                     navigation.navigate("QRscreen")
//                   }}
//                 >
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "QR" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={ScanQRImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Scan{"\n"}QR</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => setSelected('Bank')}
//                 >
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "Bank" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={BankImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Bank{"\n"}Transfer</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>

//             {/*Empty Transaction History */}
//             <View style={styles.sectionHeader}>
//               <Text style={styles.sectionTitle}>Recent Transactions</Text>
//               <TouchableOpacity onPress={() => navigation.navigate("Pots", { screen: "TransactionsHistory", params: { from: "HomeScreen" } })}>
//                 <Text style={styles.viewAll}>View All</Text>
//               </TouchableOpacity>
//             </View>

//             {/* Empty transactions message - now in normal flow (centered) */}
//             <View style={styles.emptyTransactionsWrapper}>
//               <Image style={styles.notyetimg} source={notyetimg} />
//               <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
//             </View>
//           </View>
//         </ScrollView>
//       ) : (
//         <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={handleRefresh}
//               colors={["#C19945"]}
//               tintColor="#C19945"
//             />
//           }>
//           {/* Header */}
//           <View style={styles.header}>
//             <TouchableOpacity>
//               <HugeiconsIcon icon={Menu07Icon} size={moderateScale(25)} color="#000" />
//             </TouchableOpacity>
//             <View style={styles.headerIcons}>
//               <TouchableOpacity>
//                 <HugeiconsIcon icon={SearchIcon} size={moderateScale(22)} color="#000" />
//               </TouchableOpacity>
//               <TouchableOpacity>
//                 <HugeiconsIcon icon={MessageQuestionIcon} size={moderateScale(22)} color="#C19945" />
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Content */}
//           <View style={{ paddingHorizontal: scale(18) }}>
//             <View style={styles.headerRow}>
//               <Text style={styles.welcome}>Welcome {userData.fullName?.split(" ")[0]}</Text>
//               <TouchableOpacity style={styles.addMoneyBtn} onPress={() => setWalletActionVisible(true)}>
//                 <Text style={styles.addMoneyText}>Transfer</Text>
//               </TouchableOpacity>
//             </View>

//             {/* Wallet & Pots */}
//             <View style={styles.cardRow}>
//               <View style={[styles.card, styles.walletCard]}>
//                 <View style={styles.cardTopContent}>
//                   <View style={{ flexDirection: "row", alignItems: "center" }}>
//                     <Image source={WalletImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
//                     <Text style={styles.cardTitleWhite}>Wallet</Text>
//                   </View>
//                   <Text style={styles.subLabelWhite}>Balance</Text>
//                   <View style={styles.amountRow}>
//                     <Text style={styles.aedText}>AED</Text>
//                     <Text style={styles.balanceWhite}>{showBalance ? walletBalance.toLocaleString("en-US") : "•••••"}</Text>
//                     <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => setShowBalance(!showBalance)}>
//                       <HugeiconsIcon icon={showBalance ? ViewOffSlashIcon : ViewIcon} size={moderateScale(20)} color="#fff" />
//                     </TouchableOpacity>
//                   </View>
//                 </View>
//                 <View style={styles.cardBottomContent}>
//                   <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                     <Text style={styles.seeDetailsWhite}>See details</Text>
//                     <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(22)} color="#888" style={styles.detailsArrow} />
//                   </TouchableOpacity>
//                 </View>
//               </View>

//               <View style={[styles.card, styles.potsCard]}>
//                 <View style={styles.cardTopContent}>
//                   <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                     <View style={{ flexDirection: "row", alignItems: "center" }}>
//                       <Image source={PotsImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
//                       <Text style={styles.cardTitle}>Pots</Text>
//                     </View>
//                     <Text style={styles.potCountText}>
//                       <Text style={{ color: "#C19945", fontWeight: "600" }}>{potCount}</Text>
//                       <Text style={{ color: "#C199454D", fontWeight: "400" }}>/20</Text>
//                     </Text>
//                   </View>
//                   <Text style={styles.subLabel}>Total Savings</Text>
//                   <View style={styles.amountRow}>
//                     <Text style={styles.aedTextDark}>AED</Text>
//                     <Text style={styles.balance}>{showPotBalance ? totalPotBalance.toLocaleString("en-US") : "•••••"}</Text>
//                     <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => setShowPotBalance(!showPotBalance)}>
//                       <HugeiconsIcon icon={showPotBalance ? ViewOffSlashIcon : ViewIcon} size={moderateScale(20)} color="#000" />
//                     </TouchableOpacity>
//                   </View>
//                 </View>

//                 <View>
//                   <View style={styles.cardcreateContent}>
//                     <Text style={{ fontSize: moderateScale(12), color: "gray" }}>
//                       {potCount == 0 ? (
//                         <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                           <Text style={styles.seeDetailsWhite}>Create your pot </Text>
//                           <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(18)} color="#888" style={styles.detailsArrow} />
//                         </TouchableOpacity>
//                       ) : (
//                         <View style={styles.cardBottomContent}>
//                           <View style={[styles.dotContainer, { marginBottom: 0 }]}>
//                             <View style={[styles.dot, styles.activeDot]} />
//                             <View style={styles.dot} />
//                             <View style={styles.dot} />
//                           </View>
//                         </View>
//                       )
//                       }
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* Quick Actions */}
//             <View style={styles.actionsContainer}>
//               <View style={styles.actionsRow}>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => navigation.navigate("Pots", { screen: "Addpot", params: { from: "HomeScreen" } })}>
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "Addpot" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={AddPotImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Add{"\n"}Pots</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7} onPress={() => {
//                   setSelected('Currency')
//                   navigation.navigate("Currency")
//                 }}>
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "Currency" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={CurrencyImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Currency{"\n"}Converter</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => {
//                     setSelected('QR')
//                     navigation.navigate("QRscreen")
//                   }}
//                 >
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "QR" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={ScanQRImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Scan{"\n"}QR</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.action} activeOpacity={0.7}
//                   onPress={() => setSelected('Bank')}
//                 >
//                   <View style={[
//                     styles.actionIconContainer,
//                     { backgroundColor: selected === "Bank" ? "#C199454D" : "#fff" },
//                   ]}>
//                     <Image source={BankImg} style={styles.actionImg} />
//                   </View>
//                   <Text style={styles.actionText}>Bank{"\n"}Transfer</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>

//             {/* Transaction History */}
//             <View style={styles.sectionHeader}>
//               <Text style={styles.sectionTitle}>Recent Transactions</Text>
//               <TouchableOpacity onPress={() => navigation.navigate("Pots", { screen: "TransactionsHistory", params: { from: "HomeScreen" } })}>
//                 <Text style={styles.viewAll}>View All</Text>
//               </TouchableOpacity>
//             </View>

//             {txnLoading ? (
//               <ActivityIndicator size="small" style={{ marginTop: 10 }} />
//             ) : transactions.length === 0 ? (
//               <View style={styles.emptyTransactionsWrapper}>
//                 <Image style={styles.notyetimg} source={notyetimg} />
//                 <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
//               </View>
//             ) : (
//               <FlatList
//                 scrollEnabled={false}
//                 data={transactions.slice(0, 2)}
//                 keyExtractor={(item, index) => item.transactionId?.toString() || index.toString()}
//                 renderItem={({ item }) => {
//                   const isCredit = item.transactionType === "CREDIT";
//                   const topLine = isCredit ? "Received From" : "Payment To";
//                   const externalLabel = isCredit ? item.fromWallet : item.toWallet;
//                   const selfLabel = isCredit ? item.toWallet : item.fromWallet;

//                   const potIcons = {
//                     car: carimg,
//                     home: Homeimg,
//                     aeroplane: aeroplaneimg,
//                     vacation: aeroplaneimg,
//                     emergency: emergencyimg,
//                     hajj: hajjimg,
//                     education: eduactionimg,
//                     mainwallet: WalletImg,
//                     wallet: WalletImg,
//                     external: merchantlogo,
//                     default: PotsImg,
//                   };

//                   const getIcon = (name) => {
//                     if (!name) return potIcons.default;
//                     const key = name.toLowerCase().replace(/\s/g, "");
//                     return potIcons[key] || potIcons.default;
//                   };

//                   const externalIcon = getIcon(isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet);
//                   const selfIcon = getIcon(isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet);
//                   const isFailed = item.status === "FAILED";

//                   // ✅ Decide payment method text
//                   let paymentText = null

//                   if (item.transactionLevel === "EXTERNAL") {
//                     if (item.paymentMethod == "PHONE_NUMBER") {
//                       paymentText = "Mobile"
//                     } else if (item.paymentMethod == "CARD") {
//                       paymentText = "Card"
//                     } else {
//                       paymentText = item.paymentMethod
//                     }
//                   } else {
//                     paymentText = "Internal"
//                   }

//                   return (
//                     <TouchableOpacity style={styles.txnCard}
//  onPress={() => {
//     console.log("Navigating to transactiondetails from home with:", {
//       status: item.status,
//       sourceId: item.fromWalletId,
//       targetId: item.toWalletId,
//       transactionGroupId: item.transactionId,
//     });

//     navigation.navigate('Pots', {  // 👈 Name of the tab that holds PotsStack
//       screen: 'TransactionDetailsScreen', // 👈 Screen inside PotsStack
//       params: {
//       data: {
//         name: externalLabel || "Unknown",
//         walletId: item.toWalletId || item.fromWalletId,
//         amount: item.amount,
//         date: item.date || item.dateTime,
//         transactionGroupId: item.transactionId,   
//         moneytransfertype:topLine,
//         paymentMethod: paymentText,
//         leftsideLabel:externalLabel,
//         leftsideImage:externalIcon,
//         leftsideId: isCredit ? item.fromWalletId : item.toWalletId,   
//         rightsideLabel:selfLabel,
//         rightsideImage:selfIcon,
//         rightsideId: isCredit ? item.toWalletId : item.fromWalletId, 
//       },
//       pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
//       status: item.status === "FAILED" ? "failed" : "success",
//       cameFromHome: true, 
//     }});
//   }}>
//                       <View style={styles.txnLeftIconWrapper}>
//                         <Image source={externalIcon} style={styles.txnIconBig} />
//                       </View>

//                       <View style={{ flex: 1 }}>
//                         <Text style={styles.txnDescription}>{topLine}</Text>
//                         <Text style={{ fontWeight: "700", fontSize: RFValue(12), color: "#333" }}>
//                           {externalLabel || "Unknown"}
//                         </Text>

//                         <Text style={styles.txnDate}>{item.date}</Text>

//                         {/* Failed Badge */}
//                         {/* {item.status === "FAILED" && (
//           <Text style={styles.failedBadge}>Failed</Text>
//         )} */}
//                         {/* Show Failed tag if transaction failed */}

//                       </View>

//                       <View style={{ alignItems: "flex-end" }}>
//                         <View style={{ flexDirection: "row", alignItems: "center" }}>
//                           <Text style={styles.txnAmount}>
//                             <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
//                             {Number(item.amount || 0).toLocaleString("en-US")}
//                           </Text>
//                           {isFailed ? "" :
//                             <HugeiconsIcon
//                               icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
//                               size={scale(20)}
//                               color={isCredit ? "green" : "red"}
//                             />
//                           }
//                         </View>
//                         {selfLabel ? (
//                           <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
//                             <Text style={{ fontSize: RFValue(10), color: "rgba(0, 0, 0, 0.46)", fontWeight: "400", marginRight: 4 }}>
//                               {selfLabel}
//                             </Text>
//                             <Image source={selfIcon} style={{ width: scale(24), height: scale(24) }} />
//                           </View>
//                         ) : null}

//                         {/* Payment method */}
//                         <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
//                           <Text
//                             style={{
//                               fontSize: RFValue(10),
//                               color: isFailed ? "red" : "gray",
//                               marginTop: 4,
//                               fontWeight: "400",
//                               marginRight: scale(4),
//                             }}
//                           >
//                             {isFailed ? "" : paymentText}
//                           </Text>
//                         </View>

//                         {isFailed && (
//                           <View
//                             style={{
//                               color: "red",
//                               fontSize: RFValue(10),
//                               fontWeight: "700",
//                               marginTop: 4,
//                               flexDirection: "row",
//                               gap: scale(4),
//                               justifyContent: "flex-end",

//                             }}
//                           >
//                             <Text style={{
//                               color: "red",
//                               fontSize: RFValue(10),
//                               fontWeight: "700",
//                               marginTop: 4,
//                               flexDirection: "row",
//                               gap: scale(5)
//                             }} >
//                               Failed
//                             </Text>
//                             <View style={{
//                               color: "red",
//                               fontSize: RFValue(10),
//                               fontWeight: "700",
//                               marginTop: 4,
//                               flexDirection: "row",
//                               gap: scale(5)
//                             }}>
//                               <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
//                             </View>
//                           </View>

//                         )}
//                       </View>
//                     </TouchableOpacity>
//                   );
//                 }}

//               />
//             )}
//           </View>
//         </ScrollView>
//       )}

//       {/* Modals */}
//       <WalletActionModal
//         visible={walletActionVisible}
//         onClose={() => setWalletActionVisible(false)}
//         walletBalance={walletBalance}
//         onSendMoney={() => {
//           setWalletActionVisible(false);
//           setTransactionMode('send');
//           setWalletTransactionVisible(true);
//         }}
//         onAddMoney={() => {
//           setWalletActionVisible(false);
//           setTransactionMode('add');
//           setWalletTransactionVisible(true);
//         }}
//       />

//       <WalletTransactionModal
//         visible={walletTransactionVisible}
//         onClose={() => setWalletTransactionVisible(false)}
//         walletBalance={walletBalance}
//         mode={transactionMode}
//         onPotSelect={() => {
//           setWalletTransactionVisible(false);
//           if (transactionMode === 'add') {
//             setShowDepositInternalPotModal(true);
//           } else if (transactionMode === 'send') {
//             setShowWithdrawalInternalPotModal(true);
//           }
//         }}
//         onBankSelect={() => {
//           setWalletTransactionVisible(false);
//         }}
//         onCardSelect={() => {
//           setWalletTransactionVisible(false);
//           if (transactionMode === 'send') {
//             setExternalCardVisible(true);
//           } else {
//             setDepositVisible(true);
//           }
//         }}
//       />

//       <AddMoneyModal
//         visible={depositVisible}
//         onClose={() => setDepositVisible(false)}
//         walletBalance={walletBalance}
//         walletId={mainWalletId}
//         onWalletRefresh={() => {
//           fetchWallet();
//           fetchTransactions();
//         }}
//       />

//       <PayMoneyModal
//         visible={externalCardVisible}
//         onClose={() => setExternalCardVisible(false)}
//         pot={{
//           id: mainWalletId,
//           name: "My Wallet",
//           saved: walletBalance,
//           img: WalletImg
//         }}
//         onSuccess={() => {
//           setExternalCardVisible(false);
//           fetchWallet();
//           fetchTransactions();
//         }}
//         onReject={() => {
//           setExternalCardVisible(false);
//         }}
//       />

//       <DepositInternalpot
//         visible={showDepositInternalPotModal}
//         onClose={() => setShowDepositInternalPotModal(false)}
//         pot={{
//           id: mainWalletId,
//           name: "My Wallet",
//           saved: walletBalance,
//           img: WalletImg
//         }}
//         potsList={pots}
//         onSuccess={() => {
//           setShowDepositInternalPotModal(false);
//           handleRefresh();
//         }}
//       />

//       <Internalpot
//         visible={showWithdrawalInternalPotModal}
//         onClose={() => setShowWithdrawalInternalPotModal(false)}
//         pot={{
//           id: mainWalletId,
//           name: "My Wallet",
//           saved: walletBalance,
//           img: WalletImg
//         }}
//         potsList={pots}
//         onSuccess={() => {
//           setShowWithdrawalInternalPotModal(false);
//           handleRefresh();
//         }}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: "#fff",
//     // paddingHorizontal:scale(2)
//   },
//   // Content containers
//   emptyContentContainer: {
//     flexGrow: 1,
//     paddingBottom: verticalScale(18),
//     paddingTop: 0,
//   },
//   failedBadge: {
//     marginTop: 4,
//     color: "red",
//     fontWeight: "700",
//     fontSize: RFValue(10),
//   },

//   contentContainer: {
//     flexGrow: 1,
//     paddingBottom: verticalScale(10),
//   },

//   header: {
//     width: "100%",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: verticalScale(8),
//     marginTop: verticalScale(3),
//     backgroundColor: "#fff",
//     paddingHorizontal: scale(6),
//     paddingVertical: verticalScale(13),
//     shadowColor: "gray",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 3,
//     elevation: 8,
//   },
//   headerIcons: {
//     flexDirection: "row",
//     alignItems: "center",
//     // small spacing
//     columnGap: verticalScale(16), // some RN versions ignore gap; kept for readability
//   },
//   headerRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: verticalScale(8),
//   },
//   welcome: { fontSize: moderateScale(24), fontWeight: "500", color: "#000" },
//   addMoneyBtn: {
//     backgroundColor: "#C19945",
//     paddingVertical: verticalScale(8),
//     paddingHorizontal: scale(14),
//     borderRadius: moderateScale(12),
//   },
//   addMoneyText: { fontWeight: "500", color: "white", fontSize: moderateScale(12) },

//   cardRow: {
//     flexDirection: isSmallScreen ? "column" : "row",
//     justifyContent: "space-between",
//     marginTop: verticalScale(15),
//     gap: scale(6),
//   },
//   card: {
//     flex: isSmallScreen ? 0 : 1,
//     borderRadius: moderateScale(16),
//     width: isSmallScreen ? '100%' : scale(170),
//     height: verticalScale(150),
//     overflow: 'hidden',
//     marginBottom: isSmallScreen ? verticalScale(10) : 0,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 4,
//   },
//   cardIcon: { width: scale(28), height: scale(28), marginBottom: verticalScale(8) },
//   cardTopContent: {
//     flex: 1,
//     padding: scale(15),
//     justifyContent: 'space-between',
//     borderWidth: 1,
//     borderColor: '#C199454D',
//     borderTopLeftRadius: 14,
//     borderTopRightRadius: 14
//   },
//   cardBottomContent: {
//     height: verticalScale(32),
//     backgroundColor: '#fff',
//     justifyContent: 'center',
//     paddingHorizontal: scale(11),
//     // borderTopWidth: 1,
//     // borderColor: '#C19945',
//   },
//   cardcreateContent: {
//     height: verticalScale(32),
//     backgroundColor: '#fff',
//     justifyContent: 'center',
//     paddingHorizontal: scale(11),
//     alignItems:'center'
//     // borderTopWidth: 1,
//     // borderColor: '#C19945',
//   },
//   amountRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   aedText: {
//     fontSize: moderateScale(9),
//     color: '#fff',
//     marginRight: scale(2),
//     marginTop: scale(2),
//     fontWeight: '400',
//     opacity: 0.5,
//   },
//   aedTextDark: {
//     fontSize: moderateScale(9),
//     color: '#00000075',
//     marginRight: scale(2),
//     marginTop: scale(2),
//     fontWeight: '500',
//   },
//   detailsArrow: {
//     position: 'absolute',
//     right: 0,
//     top: 0,
//   },
//   notyetimg: {
//     width: scale(50),
//     height: scale(50),
//     resizeMode: "contain",
//   },
//   emptyTransactionsWrapper: {
//     alignItems: 'center',
//     marginTop: verticalScale(70),
//   },
//   emptyTransactionsText: {
//     fontSize: moderateScale(18),
//     fontWeight: "600",
//     color: "rgba(0, 0, 0, 0.46)",
//     marginTop: verticalScale(8),
//   },

//   dotContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     width: '100%',
//   },
//   dot: {
//     width: scale(6),
//     height: scale(6),
//     borderRadius: scale(3),
//     backgroundColor: '#ddd',
//     marginHorizontal: scale(8),
//   },
//   activeDot: {
//     backgroundColor: '#C19945',
//     width: scale(10),
//     height: scale(10),
//     borderRadius: scale(5),
//   },

//   walletCard: {
//     backgroundColor: "#C19945",
//   },
//   cardTitleWhite: { fontSize: moderateScale(18), fontWeight: "500", color: "#fff" },
//   cardTitle: { fontSize: moderateScale(18), fontWeight: "500", color: "#000" },
//   subLabelWhite: { fontSize: moderateScale(12), color: "#fff", marginTop: verticalScale(3) },
//   subLabel: { fontSize: moderateScale(12), color: "#888", marginTop: verticalScale(3) },
//   balance: { fontSize: moderateScale(15), fontWeight: "500", color: "#000" },
//   balanceWhite: { fontSize: moderateScale(15), fontWeight: "500", color: "#fff" },
//   subText: { fontSize: moderateScale(12), color: "#888" },
//   potCountText: { fontSize: moderateScale(12), fontWeight: "600", color: "#C19945" },
//   seeDetailsWhite: { color: "#888", fontWeight: "500", fontSize: moderateScale(12) },

//   potsCard: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E5E5E5",
//   },

//   actionsContainer: {
//     marginTop: verticalScale(20),
//     borderWidth: 1,
//     borderColor: "#C199454D",
//     borderRadius: moderateScale(16),
//     height: verticalScale(145),
//     width: "100%",
//     paddingVertical: verticalScale(18),
//     paddingHorizontal: scale(8),
//     backgroundColor: "#fff",
//   },
//   actionsRow: {
//     flexDirection: isSmallScreen ? "column" : "row",
//     justifyContent: "space-between",
//     gap: scale(10),
//   },
//   action: {
//     alignItems: "center",
//     flex: isSmallScreen ? 0 : 1,
//     marginBottom: isSmallScreen ? verticalScale(15) : 0,
//   },
//   actionIconContainer: {
//     width: scale(50),
//     height: scale(50),
//     borderRadius: scale(25),
//     backgroundColor: "#fff",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: verticalScale(10),
//     borderWidth: 1,
//     borderColor: "#C199454D",
//   },
//   actionImg: {
//     width: scale(38),
//     height: scale(38),
//     resizeMode: "contain",
//   },
//   actionText: {
//     fontSize: moderateScale(12),
//     fontWeight: "500",
//     color: "#000",
//     textAlign: "center",
//     lineHeight: moderateScale(16),
//   },

//   // Transaction styles
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: verticalScale(25),
//     marginBottom: verticalScale(15),
//   },
//   sectionTitle: {
//     fontSize: moderateScale(16),
//     fontWeight: "500",
//     color: "#000",
//   },
//   viewAll: {
//     fontSize: moderateScale(12),
//     fontWeight: "400",
//     color: "black",
//   },
//   txnCard: {
//     flexDirection: "row",
//     backgroundColor: "white",
//     borderRadius: scale(12),
//     padding: scale(12),
//     marginBottom: verticalScale(12),
//     alignItems: "center",
//     borderColor: "rgba(193, 153, 69, 0.3)",
//     borderWidth: 1,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//   },
//   txnLeftIconWrapper: {
//     width: scale(50),
//     height: scale(50),
//     borderRadius: scale(25),
//     backgroundColor: "rgba(193, 153, 69, 0.3)",
//     borderColor: "rgba(193, 153, 69, 0.3)",
//     borderWidth: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: scale(12),
//   },
//   txnIconBig: {
//     width: scale(34),
//     height: scale(34),
//     resizeMode: "contain",
//   },
//   txnDescription: {
//     fontSize: moderateScale(12),
//     color: "rgba(0, 0, 0, 0.46)",
//     marginBottom: verticalScale(2),
//   },
//   txnDate: {
//     fontSize: moderateScale(11),
//     color: "#888",
//     marginTop: verticalScale(2),
//   },
//   txnAmount: {
//     fontSize: moderateScale(14),
//     fontWeight: "500",
//     color: "black",
//   },
// });


























import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  StatusBar,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowUp02Icon,
  ArrowDown02Icon,
  ViewOffSlashIcon,
  ViewIcon,
  ArrowRight02Icon,
  Menu07Icon,
  SearchIcon,
  MessageQuestionIcon,
  CancelCircleIcon
} from "@hugeicons/core-free-icons";
import { RFValue } from "react-native-responsive-fontsize";
import axios from "axios";
import { AppContext } from "../ContextApi";
import AddMoneyModal from '../DepositModal/Extcardaddmoney';
import WalletActionModal from './WalletActionModal';
import WalletTransactionModal from './WalletTransactionModal';
import PayMoneyModal from '../WithdrawalModal/Extcardpaymoney';
import DepositInternalpot from '../DepositModal/DepositInternalpot';
import Internalpot from '../WithdrawalModal/Internalpot';
import { useNavigation } from "@react-navigation/native";

// Import images
import AddPotImg from "../../assets/addpotimages/plus.png";
import CurrencyImg from "../../assets/addpotimages/Swap.png";
import ScanQRImg from "../../assets/addpotimages/QR.png";
import BankImg from "../../assets/addpotimages/Bank.png";
import WalletImg from "../../assets/addpotimages/Wallet.png";
import PotsImg from "../../assets/addpotimages/potimg.png";
import carimg from "../../assets/addpotimages/carimg.png";
import Homeimg from "../../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import hajjimg from "../../assets/addpotimages/hajjimg.png";
import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
import merchantlogo from "../../assets/addpotimages/user.png";
import notyetimg from "../../assets/notyet.png";

const { width, height } = Dimensions.get("window");
const isSmallScreen = width < 360;

// responsive helpers
const scale = (size) => {
  const baseWidth = 375;
  const ratio = width / baseWidth;
  return Math.round(size * ratio);
};
const verticalScale = (size) => {
  const baseHeight = 812;
  const ratio = height / baseHeight;
  return Math.round(size * ratio);
};
const moderateScale = (size, factor = 0.5) => {
  return Math.round(size + (scale(size) - size) * factor);
};

export default function HomeScreen() {
  const [depositVisible, setDepositVisible] = useState(false);
  const [walletActionVisible, setWalletActionVisible] = useState(false);
  const [walletTransactionVisible, setWalletTransactionVisible] = useState(false);
  const [externalCardVisible, setExternalCardVisible] = useState(false);
  const [transactionMode, setTransactionMode] = useState(null);
  const [mainWalletId, setMainWalletId] = useState(null);
  const { userData, BACKEND_URL } = useContext(AppContext);
  const [walletBalance, setWalletBalance] = useState("0");
  const [totalPotBalance, setTotalPotBalance] = useState(0);
  const [potCount, setPotCount] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [txnLoading, setTxnLoading] = useState(true);
  const [selected, setSelected] = useState("Addpot");
  const [showDepositInternalPotModal, setShowDepositInternalPotModal] = useState(false);
  const [showWithdrawalInternalPotModal, setShowWithdrawalInternalPotModal] = useState(false);
  const [pots, setPots] = useState([]);
  const [showBalance, setShowBalance] = useState(true);
  const [showPotBalance, setShowPotBalance] = useState(true);

  const navigation = useNavigation();
  const uuid = userData?.uuid;

  const fetchWallet = async () => {
    try {
      const payload = { uuid, requestType: "FETCH_WALLET" };
      const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
      if (res.data?.mainWalletId) {
        setMainWalletId(res.data.mainWalletId);
        setWalletBalance(res.data.balance || "0");
      }
      
      if (res.data.subWallets && Array.isArray(res.data.subWallets)) {
        const subWallets = res.data.subWallets;
        const totalSubWalletBalance = subWallets.reduce(
          (sum, w) => sum + (Number(w.balance) || 0),
          0
        );
        setPotCount(subWallets.length);
        setTotalPotBalance(totalSubWalletBalance);

        const potIcons = {
          car: carimg,
          home: Homeimg,
          aeroplane: aeroplaneimg,
          vacation: aeroplaneimg,
          emergency: emergencyimg,
          hajj: hajjimg,
          education: eduactionimg,
          default: PotsImg,
        };

        const getIcon = (name) => {
          if (!name) return potIcons.default;
          const key = name.toLowerCase().replace(/\s/g, "");
          return potIcons[key] || potIcons.default;
        };

        setPots(subWallets.map(p => ({
          ...p,
          id: p.subWalletId,
          saved: p.balance,
          name: p.subWalletName,
          goal: p.targetBalance,
          img: getIcon(p.subWalletName),
        })));
      } else {
        // optional: don't alert on every load, but kept as original behavior
        // alert("No wallet found");
      }
    } catch (e) {
      // console.error(e);
      // avoid forcing alert on every minor failure in production
      // alert("Failed to fetch wallet");
    }
  };

  const fetchTransactions = async () => {
    try {
      setTxnLoading(true);
      if (!uuid) return;
      const payload = {
        requestType: "FETCH_TRANSACTIONS",
        uuid,
        page: "0",
        size: "20",
        sortBy: "dateTime",
        sortDirection: "desc",
      };
      const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      if (res.status === 200 && res.data) {
        const txns = res.data.transactionHistory || [];
        setTransactions(txns);
      }
    } catch (err) {
      // console.error("Error fetching transactions:", err);
    } finally {
      setTxnLoading(false);
    }
  };

  useEffect(() => {
    if (uuid) {
      fetchWallet();
      fetchTransactions();
    }
  }, [uuid]);

  const isNewUser = Number(walletBalance) === 0 && potCount === 0;
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWallet();
    await fetchTransactions();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}

    >
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {isNewUser ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.emptyContentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#C19945"]}
              tintColor="#C19945"
            />
          }
        >
          {/* Header (no negative margin) */}
          <View style={[styles.header, { marginBottom: verticalScale(12) }]}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Menu07Icon} size={moderateScale(25)} color="#000" />
            </TouchableOpacity>
            <View style={styles.headerIcons}>
              <TouchableOpacity>
                <HugeiconsIcon icon={SearchIcon} size={moderateScale(22)} color="#000" />
              </TouchableOpacity>
              <TouchableOpacity>
                <HugeiconsIcon
                  icon={MessageQuestionIcon}
                  size={moderateScale(22)}
                  color="#C19945"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Welcome + Transfer */}
          <View style={{ marginBottom: verticalScale(28), paddingHorizontal: scale(18) }}>
            <View style={styles.headerRow}>
              <Text style={styles.welcome}>Welcome {userData.fullName?.split(" ")[0]}</Text>
              <TouchableOpacity
                style={styles.addMoneyBtn}
                onPress={() => setWalletActionVisible(true)}
              >
                <Text style={styles.addMoneyText}>Transfer</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Cards */}

          <View style={{ gap: scale(10), width: "100%", paddingHorizontal: scale(18), flexDirection: "row" }}>
            <View style={[styles.card, styles.walletCard, { borderWidth: 1, borderColor: '#C199454D', width: '100%', marginBottom: verticalScale(12) }]}>
              <View style={styles.cardTopContent}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image source={WalletImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
                  <Text style={styles.cardTitleWhite}>Wallet</Text>
                </View>
                <Text style={styles.subLabelWhite}>Balance</Text>
                <View style={styles.amountRow}>
                  <Text style={styles.aedText}>AED</Text>
                  <Text style={styles.balanceWhite}>0.00</Text>
                  <TouchableOpacity style={{ marginLeft: 10 }}>
                    <HugeiconsIcon icon={ViewOffSlashIcon} size={moderateScale(20)} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.cardBottomContent}>
                <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={styles.seeDetailsWhite}>See details</Text>
                  <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(20)} color="#888" style={styles.detailsArrow} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.card, styles.potsCard, { borderWidth: 1, borderColor: '#C199454D', width: '100%', marginBottom: verticalScale(10) }]}>
              <View style={styles.cardTopContent}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Image source={PotsImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
                    <Text style={styles.cardTitle}>Pots</Text>
                  </View>
                  <Text style={styles.potCountText}>{potCount}/20</Text>
                </View>
                <Text style={{ color: 'black', fontWeight: "600", fontSize: moderateScale(11) }}>No Pots Yet</Text>
                <Text style={{ fontSize: moderateScale(9), color: "#888" }}>
                  Save today achieve tomorrow
                </Text>
              </View>

              <View style={styles.cardBottomContent}>
                <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={{ fontSize: moderateScale(12), color: "gray", fontWeight: '500' }}>
                    Create your first pot
                  </Text>
                  <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(20)} color="#888" style={styles.detailsArrow} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={{ width: "100%", paddingHorizontal: scale(18), marginTop: verticalScale(1) }}>
            <View style={[styles.actionsContainer, { width: "100%", paddingHorizontal: scale(10) }]}>
              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => navigation.navigate("Pots", { screen: "Addpot", params: { from: "HomeScreen" } })}>
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "Addpot" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={AddPotImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Add{"\n"}Pots</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => {
                    setSelected("Currency")
                    navigation.navigate("Currency")
                  }}>
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "Currency" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={CurrencyImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Currency{"\n"}Converter</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => {
                    setSelected('QR')
                    navigation.navigate("QRscreen")
                  }}
                >
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "QR" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={ScanQRImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Scan{"\n"}QR</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => setSelected('Bank')}
                >
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "Bank" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={BankImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Bank{"\n"}Transfer</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/*Empty Transaction History */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              <TouchableOpacity onPress={() => navigation.navigate("Pots", { screen: "TransactionsHistory", params: { from: "HomeScreen" } })}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>

            {/* Empty transactions message - now in normal flow (centered) */}
            <View style={styles.emptyTransactionsWrapper}>
              <Image style={styles.notyetimg} source={notyetimg} />
              <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
            </View>
          </View>
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#C19945"]}
              tintColor="#C19945"
            />
          }>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Menu07Icon} size={moderateScale(25)} color="#000" />
            </TouchableOpacity>
            <View style={styles.headerIcons}>
              <TouchableOpacity>
                <HugeiconsIcon icon={SearchIcon} size={moderateScale(22)} color="#000" />
              </TouchableOpacity>
              <TouchableOpacity>
                <HugeiconsIcon icon={MessageQuestionIcon} size={moderateScale(22)} color="#C19945" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Content */}
          <View style={{ paddingHorizontal: scale(18) }}>
            <View style={styles.headerRow}>
              <Text style={styles.welcome}>Welcome {userData.fullName?.split(" ")[0]}</Text>
              <TouchableOpacity style={styles.addMoneyBtn} onPress={() => setWalletActionVisible(true)}>
                <Text style={styles.addMoneyText}>Transfer</Text>
              </TouchableOpacity>
            </View>

            {/* Wallet & Pots */}
            <View style={styles.cardRow}>
              <View style={[styles.card, styles.walletCard]}>
                <View style={styles.cardTopContent}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Image source={WalletImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
                    <Text style={styles.cardTitleWhite}>Wallet</Text>
                  </View>
                  <Text style={styles.subLabelWhite}>Balance</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.aedText}>AED</Text>
                    <Text style={styles.balanceWhite}>{showBalance ? walletBalance.toLocaleString("en-US") : "•••••"}</Text>
                    <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => setShowBalance(!showBalance)}>
                      <HugeiconsIcon icon={showBalance ? ViewOffSlashIcon : ViewIcon} size={moderateScale(20)} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.cardBottomContent}>
                  <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <Text style={styles.seeDetailsWhite}>See details</Text>
                    <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(22)} color="#888" style={styles.detailsArrow} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.card, styles.potsCard]}>
                <View style={styles.cardTopContent}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Image source={PotsImg} style={[styles.cardIcon, { width: scale(38), height: scale(38) }]} />
                      <Text style={styles.cardTitle}>Pots</Text>
                    </View>
                    <Text style={styles.potCountText}>
                      <Text style={{ color: "#C19945", fontWeight: "600" }}>{potCount}</Text>
                      <Text style={{ color: "#C199454D", fontWeight: "400" }}>/20</Text>
                    </Text>
                  </View>
                  <Text style={styles.subLabel}>Total Savings</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.aedTextDark}>AED</Text>
                    <Text style={styles.balance}>{showPotBalance ? totalPotBalance.toLocaleString("en-US") : "•••••"}</Text>
                    <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => setShowPotBalance(!showPotBalance)}>
                      <HugeiconsIcon icon={showPotBalance ? ViewOffSlashIcon : ViewIcon} size={moderateScale(20)} color="#000" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View>
                  <View style={styles.cardcreateContent}>
                    <Text style={{ fontSize: moderateScale(12), color: "gray" }}>
                      {potCount == 0 ? (
                        <TouchableOpacity style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <Text style={styles.seeDetailsWhite}>Create your pot </Text>
                          <HugeiconsIcon icon={ArrowRight02Icon} size={moderateScale(18)} color="#888" style={styles.detailsArrow} />
                        </TouchableOpacity>
                      ) : (
                        <View style={styles.cardBottomContent}>
                          <View style={[styles.dotContainer, { marginBottom: 0 }]}>
                            <View style={[styles.dot, styles.activeDot]} />
                            <View style={styles.dot} />
                            <View style={styles.dot} />
                          </View>
                        </View>
                      )
                      }
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.actionsContainer}>
              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => navigation.navigate("Pots", { screen: "Addpot", params: { from: "HomeScreen" } })}>
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "Addpot" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={AddPotImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Add{"\n"}Pots</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} activeOpacity={0.7} onPress={() => {
                  setSelected('Currency')
                  navigation.navigate("Currency")
                }}>
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "Currency" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={CurrencyImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Currency{"\n"}Converter</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => {
                    setSelected('QR')
                    navigation.navigate("QRscreen")
                  }}
                >
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "QR" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={ScanQRImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Scan{"\n"}QR</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} activeOpacity={0.7}
                  onPress={() => setSelected('Bank')}
                >
                  <View style={[
                    styles.actionIconContainer,
                    { backgroundColor: selected === "Bank" ? "#C199454D" : "#fff" },
                  ]}>
                    <Image source={BankImg} style={styles.actionImg} />
                  </View>
                  <Text style={styles.actionText}>Bank{"\n"}Transfer</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Transaction History */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              <TouchableOpacity onPress={() => navigation.navigate("Pots", { screen: "TransactionsHistory", params: { from: "HomeScreen" },cameFromHome: true, })}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>

            {txnLoading ? (
              <ActivityIndicator size="small" style={{ marginTop: 10 }} />
            ) : transactions.length === 0 ? (
              <View style={styles.emptyTransactionsWrapper}>
                <Image style={styles.notyetimg} source={notyetimg} />
                <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
              </View>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={transactions.slice(0, 2)}
                keyExtractor={(item, index) => item.transactionId?.toString() || index.toString()}
                renderItem={({ item }) => {
                  const isCredit = item.transactionType === "CREDIT";
                  const topLine = isCredit ? "Received From" : "Payment To";
                  const externalLabel = isCredit ? item.fromWallet : item.toWallet;
                  const selfLabel = isCredit ? item.toWallet : item.fromWallet;

                  const potIcons = {
                    car: carimg,
                    home: Homeimg,
                    aeroplane: aeroplaneimg,
                    vacation: aeroplaneimg,
                    emergency: emergencyimg,
                    hajj: hajjimg,
                    education: eduactionimg,
                    mainwallet: WalletImg,
                    wallet: WalletImg,
                    external: merchantlogo,
                    default: PotsImg,
                  };

                  const getIcon = (name) => {
                    if (!name) return potIcons.default;
                    const key = name.toLowerCase().replace(/\s/g, "");
                    return potIcons[key] || potIcons.default;
                  };

                  const externalIcon = getIcon(isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet);
                  const selfIcon = getIcon(isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet);
                  const isFailed = item.status === "FAILED";

                  // ✅ Decide payment method text
                  let paymentText = null

                  if (item.transactionLevel === "EXTERNAL") {
                    if (item.paymentMethod == "PHONE_NUMBER") {
                      paymentText = "Mobile"
                    } else if (item.paymentMethod == "CARD") {
                      paymentText = "Card"
                    } else {
                      paymentText = item.paymentMethod
                    }
                  } else {
                    paymentText = "Internal"
                  }

                  return (
                    <TouchableOpacity style={styles.txnCard}
 onPress={() => {
    console.log("Navigating to transactiondetails from home with:", {
      status: item.status,
      sourceId: item.fromWalletId,
      targetId: item.toWalletId,
      transactionGroupId: item.transactionId,
    });

    navigation.navigate('Pots', {  // 👈 Name of the tab that holds PotsStack
      screen: 'TransactionDetailsScreen', // 👈 Screen inside PotsStack
      params: {
      data: {
        name: externalLabel || "Unknown",
        walletId: item.toWalletId || item.fromWalletId,
        amount: item.amount,
        date: item.date || item.dateTime,
        transactionGroupId: item.transactionId,   
        moneytransfertype:topLine,
        paymentMethod: paymentText,
        leftsideLabel:externalLabel,
        leftsideImage:externalIcon,
        leftsideId: isCredit ? item.fromWalletId : item.toWalletId,   
        rightsideLabel:selfLabel,
        rightsideImage:selfIcon,
        rightsideId: isCredit ? item.toWalletId : item.fromWalletId, 
      },
      pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
      status: item.status === "FAILED" ? "failed" : "success",
      cameFromHome: true, 
    }});
  }}>
                      <View style={styles.txnLeftIconWrapper}>
                        <Image source={externalIcon} style={styles.txnIconBig} />
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.txnDescription}>{topLine}</Text>
                        <Text style={{ fontWeight: "700", fontSize: RFValue(12), color: "#333" }}>
                          {externalLabel || "Unknown"}
                        </Text>

                        <Text style={styles.txnDate}>{item.date}</Text>

                        {/* Failed Badge */}
                        {/* {item.status === "FAILED" && (
          <Text style={styles.failedBadge}>Failed</Text>
        )} */}
                        {/* Show Failed tag if transaction failed */}

                      </View>

                      <View style={{ alignItems: "flex-end" }}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                          <Text style={styles.txnAmount}>
                            <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
                            {Number(item.amount || 0).toLocaleString("en-US")}
                          </Text>
                          {isFailed ? "" :
                            <HugeiconsIcon
                              icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                              size={scale(20)}
                              color={isCredit ? "green" : "red"}
                            />
                          }
                        </View>
                        {selfLabel ? (
                          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                            <Text style={{ fontSize: RFValue(10), color: "rgba(0, 0, 0, 0.46)", fontWeight: "400", marginRight: 4 }}>
                              {selfLabel}
                            </Text>
                            <Image source={selfIcon} style={{ width: scale(24), height: scale(24) }} />
                          </View>
                        ) : null}

                        {/* Payment method */}
                        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                          <Text
                            style={{
                              fontSize: RFValue(10),
                              color: isFailed ? "red" : "gray",
                              marginTop: 4,
                              fontWeight: "400",
                              marginRight: scale(4),
                            }}
                          >
                            {isFailed ? "" : paymentText}
                          </Text>
                        </View>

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
                }}

              />
            )}
          </View>
        </ScrollView>
      )}

      {/* Modals */}
      <WalletActionModal
        visible={walletActionVisible}
        onClose={() => setWalletActionVisible(false)}
        walletBalance={walletBalance}
        onSendMoney={() => {
          setWalletActionVisible(false);
          setTransactionMode('send');
          setWalletTransactionVisible(true);
        }}
        onAddMoney={() => {
          setWalletActionVisible(false);
          setTransactionMode('add');
          setWalletTransactionVisible(true);
        }}
      />

      <WalletTransactionModal
        visible={walletTransactionVisible}
        onClose={() => setWalletTransactionVisible(false)}
        walletBalance={walletBalance}
        mode={transactionMode}
        onPotSelect={() => {
          setWalletTransactionVisible(false);
          if (transactionMode === 'add') {
            setShowDepositInternalPotModal(true);
          } else if (transactionMode === 'send') {
            setShowWithdrawalInternalPotModal(true);
          }
        }}
        onBankSelect={() => {
          setWalletTransactionVisible(false);
        }}
        onCardSelect={() => {
          setWalletTransactionVisible(false);
          if (transactionMode === 'send') {
            setExternalCardVisible(true);
          } else {
            setDepositVisible(true);
          }
        }}
      />

      <AddMoneyModal
        visible={depositVisible}
        onClose={() => setDepositVisible(false)}
        walletBalance={walletBalance}
        walletId={mainWalletId}
        onWalletRefresh={() => {
          fetchWallet();
          fetchTransactions();
        }}
      />

      <PayMoneyModal
        visible={externalCardVisible}
        onClose={() => setExternalCardVisible(false)}
        pot={{
          id: mainWalletId,
          name: "My Wallet",
          saved: walletBalance,
          img: WalletImg
        }}
        onSuccess={() => {
          setExternalCardVisible(false);
          fetchWallet();
          fetchTransactions();
        }}
        onReject={() => {
          setExternalCardVisible(false);
        }}
      />

      <DepositInternalpot
        visible={showDepositInternalPotModal}
        onClose={() => setShowDepositInternalPotModal(false)}
        pot={{
          id: mainWalletId,
          name: "My Wallet",
          saved: walletBalance,
          img: WalletImg
        }}
        potsList={pots}
        onSuccess={() => {
          setShowDepositInternalPotModal(false);
          handleRefresh();
        }}
      />

      <Internalpot
        visible={showWithdrawalInternalPotModal}
        onClose={() => setShowWithdrawalInternalPotModal(false)}
        pot={{
          id: mainWalletId,
          name: "My Wallet",
          saved: walletBalance,
          img: WalletImg
        }}
        potsList={pots}
        onSuccess={() => {
          setShowWithdrawalInternalPotModal(false);
          handleRefresh();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
    // paddingHorizontal:scale(2)
  },
  // Content containers
  emptyContentContainer: {
    flexGrow: 1,
    paddingBottom: verticalScale(18),
    paddingTop: 0,
  },
  failedBadge: {
    marginTop: 4,
    color: "red",
    fontWeight: "700",
    fontSize: RFValue(10),
  },

  contentContainer: {
    flexGrow: 1,
    paddingBottom: verticalScale(10),
  },

  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
    marginTop: verticalScale(3),
    backgroundColor: "#fff",
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(13),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    // small spacing
    columnGap: verticalScale(16), // some RN versions ignore gap; kept for readability
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(8),
  },
  welcome: { fontSize: moderateScale(24), fontWeight: "500", color: "#000" },
  addMoneyBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(14),
    borderRadius: moderateScale(12),
  },
  addMoneyText: { fontWeight: "500", color: "white", fontSize: moderateScale(12) },

  cardRow: {
    flexDirection: isSmallScreen ? "column" : "row",
    justifyContent: "space-between",
    marginTop: verticalScale(15),
    gap: scale(6),
  },
  card: {
    flex: isSmallScreen ? 0 : 1,
    borderRadius: moderateScale(16),
    width: isSmallScreen ? '100%' : scale(170),
    height: verticalScale(150),
    overflow: 'hidden',
    marginBottom: isSmallScreen ? verticalScale(10) : 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  cardIcon: { width: scale(28), height: scale(28), marginBottom: verticalScale(8) },
  cardTopContent: {
    flex: 1,
    padding: scale(15),
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#C199454D',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14
  },
  cardBottomContent: {
    height: verticalScale(32),
    backgroundColor: '#fff',
    justifyContent: 'center',
    paddingHorizontal: scale(11),
    // borderTopWidth: 1,
    // borderColor: '#C19945',
  },
  cardcreateContent: {
    height: verticalScale(32),
    backgroundColor: '#fff',
    justifyContent: 'center',
    paddingHorizontal: scale(11),
    alignItems:'center'
    // borderTopWidth: 1,
    // borderColor: '#C19945',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aedText: {
    fontSize: moderateScale(9),
    color: '#fff',
    marginRight: scale(2),
    marginTop: scale(2),
    fontWeight: '400',
    opacity: 0.5,
  },
  aedTextDark: {
    fontSize: moderateScale(9),
    color: '#00000075',
    marginRight: scale(2),
    marginTop: scale(2),
    fontWeight: '500',
  },
  detailsArrow: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  notyetimg: {
    width: scale(50),
    height: scale(50),
    resizeMode: "contain",
  },
  emptyTransactionsWrapper: {
    alignItems: 'center',
    marginTop: verticalScale(70),
  },
  emptyTransactionsText: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.46)",
    marginTop: verticalScale(8),
  },

  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  dot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: '#ddd',
    marginHorizontal: scale(8),
  },
  activeDot: {
    backgroundColor: '#C19945',
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
  },

  walletCard: {
    backgroundColor: "#C19945",
  },
  cardTitleWhite: { fontSize: moderateScale(18), fontWeight: "500", color: "#fff" },
  cardTitle: { fontSize: moderateScale(18), fontWeight: "500", color: "#000" },
  subLabelWhite: { fontSize: moderateScale(12), color: "#fff", marginTop: verticalScale(3) },
  subLabel: { fontSize: moderateScale(12), color: "#888", marginTop: verticalScale(3) },
  balance: { fontSize: moderateScale(15), fontWeight: "500", color: "#000" },
  balanceWhite: { fontSize: moderateScale(15), fontWeight: "500", color: "#fff" },
  subText: { fontSize: moderateScale(12), color: "#888" },
  potCountText: { fontSize: moderateScale(12), fontWeight: "600", color: "#C19945" },
  seeDetailsWhite: { color: "#888", fontWeight: "500", fontSize: moderateScale(12) },

  potsCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },

  actionsContainer: {
    marginTop: verticalScale(20),
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(16),
    height: verticalScale(145),
    width: "100%",
    paddingVertical: verticalScale(18),
    paddingHorizontal: scale(8),
    backgroundColor: "#fff",
  },
  actionsRow: {
    flexDirection: isSmallScreen ? "column" : "row",
    justifyContent: "space-between",
    gap: scale(10),
  },
  action: {
    alignItems: "center",
    flex: isSmallScreen ? 0 : 1,
    marginBottom: isSmallScreen ? verticalScale(15) : 0,
  },
  actionIconContainer: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(10),
    borderWidth: 1,
    borderColor: "#C199454D",
  },
  actionImg: {
    width: scale(38),
    height: scale(38),
    resizeMode: "contain",
  },
  actionText: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#000",
    textAlign: "center",
    lineHeight: moderateScale(16),
  },

  // Transaction styles
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(25),
    marginBottom: verticalScale(15),
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#000",
  },
  viewAll: {
    fontSize: moderateScale(12),
    fontWeight: "400",
    color: "black",
  },
  txnCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  txnLeftIconWrapper: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  txnIconBig: {
    width: scale(34),
    height: scale(34),
    resizeMode: "contain",
  },
  txnDescription: {
    fontSize: moderateScale(12),
    color: "rgba(0, 0, 0, 0.46)",
    marginBottom: verticalScale(2),
  },
  txnDate: {
    fontSize: moderateScale(11),
    color: "#888",
    marginTop: verticalScale(2),
  },
  txnAmount: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "black",
  },
});

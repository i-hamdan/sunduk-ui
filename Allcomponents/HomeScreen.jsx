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
// } from "@hugeicons/core-free-icons";
// import { RFValue } from "react-native-responsive-fontsize";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";
// import { AppContext } from "./ContextApi";
// import AddMoneyModal from './AddMoneyModal';
// import WalletActionModal from './WalletActionModal';
// import WalletTransactionModal from './WalletTransactionModal';
// import PayMoneyModal from './PayMoneyModal';
// import { useNavigation } from "@react-navigation/native";

// // Import images
// import AddPotImg from "../assets/addpotimages/plus.png";
// import CurrencyImg from "../assets/addpotimages/Swap.png";
// import ScanQRImg from "../assets/addpotimages/QR.png";
// import BankImg from "../assets/addpotimages/Bank.png";
// import WalletImg from "../assets/addpotimages/Wallet.png";
// import PotsImg from "../assets/addpotimages/potimg.png";
// import carimg from "../assets/addpotimages/carimg.png";
// import Homeimg from "../assets/addpotimages/Homeimg.png";
// import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
// import emergencyimg from "../assets/addpotimages/emergencyimg.png";
// import hajjimg from "../assets/addpotimages/hajjimg.png";
// import eduactionimg from "../assets/addpotimages/eduactionimg.png";
// import merchantlogo from "../assets/addpotimages/merchantlogo.png";


// // Responsive dimensions
// const { width, height } = Dimensions.get("window");
// const isSmallScreen = width < 360;
// const isMediumScreen = width >= 360 && width < 400;
// const isLargeScreen = width >= 400;
// const isTablet = width >= 768;

// // Enhanced responsive scaling functions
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

// const BACKEND_URL = "https://3e3caa0ca697.ngrok-free.app/api/sunduk-service";

// export default function HomeScreen() {
//   const [depositVisible, setDepositVisible] = useState(false);
//   const [walletActionVisible, setWalletActionVisible] = useState(false);
//   const [walletTransactionVisible, setWalletTransactionVisible] = useState(false);
//   const [externalCardVisible, setExternalCardVisible] = useState(false);
//   const [transactionMode, setTransactionMode] = useState(null);
//   const [mainWalletId, setMainWalletId] = useState(null);
//   const { userData } = useContext(AppContext);
//   const [walletBalance, setWalletBalance] = useState("0");
//   const [totalPotBalance, setTotalPotBalance] = useState(0);
//   const [potCount, setPotCount] = useState(0);
//   const [transactions, setTransactions] = useState([]);
//   const [txnLoading, setTxnLoading] = useState(true);

//   const navigation = useNavigation();

//   const uuid = userData?.uuid;
//   console.log(uuid, "USER UUID FROM CONTEXT");
//   const sourceWalletId = "wallet-001";


//   const fetchWallet = async () => {
//     try {
//       console.log('uuid',uuid)
//       const payload = { uuid, requestType: "FETCH_WALLET" };
//       const res = await axios.post(`${BACKEND_URL}/wallet`, payload, { withCredentials: true });
//       console.log(res.data, "WALLET DATA FROM BACKEND");
//       if (res.data?.mainWalletId) {
//         console.log(res.data.mainWalletId);
//         setMainWalletId(res.data.mainWalletId);
//         setWalletBalance(res.data.balance || "0");
//       }
//       if (res.data.subWallets && Array.isArray(res.data.subWallets)) {
//         const totalSubWalletBalance = res.data.subWallets.reduce(
//           (sum, w) => sum + (Number(w.balance) || 0),
//           0
//         );
//         console.log("TOTAL SUBWALLET BALANCE:", totalSubWalletBalance);

//         // Set pot count and total balance
//         setPotCount(res.data.subWallets.length);
//         setTotalPotBalance(totalSubWalletBalance);
//       }
//        else {
//         alert("No wallet found");
//       }
//     } catch (e) {
//       console.error(e);
//       alert("Failed to fetch wallet");
//     }
//   };


// // Fetch transactions
// const fetchTransactions = async () => {
//   try {
//     setTxnLoading(true);
//     console.log("Starting transaction fetch...");

//     console.log("UUID for transactions:", uuid);
//     if (!uuid) {
//       console.log("No UUID found, skipping transaction fetch");
//       return;
//     }

//     const payload = {
//       requestType: "FETCH_TRANSACTIONS",
//       uuid,
//       page: "0",
//       size: "20",
//       sortBy: "dateTime",
//       sortDirection: "desc",
//     };

//     console.log("Transaction fetch payload:", payload);
//     console.log("Transaction fetch URL:",` ${BACKEND_URL}/wallet`);

//     const res = await axios.post(
//      ` ${BACKEND_URL}/wallet`,
//       payload,
//       {
//         headers: { "Content-Type": "application/json" },
//         withCredentials: true, // fetch credentials: "include"
//       }
//     );

//     console.log("Transaction fetch response status:", res.status);
//     console.log("Transaction fetch response data:", res.data);

//     if (res.status === 200 && res.data) {
//       const transactions = res.data.transactionHistory || [];
//       console.log("Setting transactions:", transactions.length, "items");
//       setTransactions(transactions);
//     } else {
//       console.log("Transaction fetch failed or no data");
//     }
//   } catch (err) {
//     console.error("Error fetching transactions:", err);
//   } finally {
//     setTxnLoading(false);
//   }
// };

//   // Fetch wallet on load
//   useEffect(() => {
//     if (uuid){
//       fetchWallet();
//       fetchTransactions();
//     } 
//   }, [uuid]);


//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* Header */}
//         <View style={styles.header}>
//           <TouchableOpacity>
//             <HugeiconsIcon icon={Menu07Icon} size={moderateScale(25)} color="#000" />
//           </TouchableOpacity>
//           <View style={{ flexDirection: "row", alignItems: "center", gap: scale(15) }}>
//             <TouchableOpacity>
//               <HugeiconsIcon icon={SearchIcon} size={moderateScale(22)} color="#000" />
//             </TouchableOpacity>
//             <TouchableOpacity>
//               <HugeiconsIcon
//                 icon={MessageQuestionIcon}
//                 size={moderateScale(22)}
//                 color="#C19945"
//               />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Welcome + Add Money {userData.fullName?.split(" ")[0]} */}
//         <View style={{ paddingHorizontal: scale(18) }}>
//           <View style={styles.headerRow}>
//             <Text style={styles.welcome}>Welcome </Text> 
//             <TouchableOpacity
//               style={styles.addMoneyBtn}
//               onPress={() => setWalletActionVisible(true)}
//             >
//               <Text style={styles.addMoneyText}>Transfer</Text>
//             </TouchableOpacity>
//           </View>

//           {/* Wallet & Pots Section */}
//           <View style={styles.cardRow}>
//             {/* Wallet Card */}
//             <View style={[styles.card, styles.walletCard]}>
//               <View style={styles.cardTopContent}>
//                 <View style={{ flexDirection: "row", alignItems: "center" }}>
//                   <Image
//                     source={WalletImg}
//                     style={[styles.cardIcon, { width: scale(38), height: scale(38) }]}
//                   />
//                   <Text style={styles.cardTitleWhite}>Wallet</Text>
//                 </View>
//                 <Text style={styles.subLabelWhite}>Balance</Text>
//                 <View style={styles.amountRow}>
//                   <Text style={styles.aedText}>AED</Text>
//                   <Text style={styles.balanceWhite}>{walletBalance}</Text>
//                   <TouchableOpacity style={{ marginLeft: 10 }}>
//                     <HugeiconsIcon
//                       icon={ViewOffSlashIcon}
//                       size={moderateScale(20)}
//                       color="#fff"
//                     />
//                   </TouchableOpacity>
//                 </View>
//               </View>
//               <View style={styles.cardBottomContent}>
//                 <TouchableOpacity
//                   style={{
//                     flexDirection: "row",
//                     alignItems: "center",
//                     justifyContent: "space-between",
//                   }}
//                 >
//                   <Text style={styles.seeDetailsWhite}>See details</Text>
//                   <HugeiconsIcon
//                     icon={ArrowRight02Icon}
//                     size={moderateScale(18)}
//                     color="#888"
//                     style={styles.detailsArrow}
//                   />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             {/* Pots Card */}
//             <View style={[styles.card, styles.potsCard]}>
//               <View style={styles.cardTopContent}>
//                 <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
//                   <View style={{ flexDirection: "row", alignItems: "center" }}>
//                     <Image
//                       source={PotsImg}
//                       style={[styles.cardIcon, { width: scale(38), height: scale(38) }]}
//                     />
//                     <Text style={styles.cardTitle}>Pots</Text>
//                   </View>
//                   <Text style={styles.potCountText}>{potCount}/20</Text>
//                 </View>
//                 <Text style={styles.subLabel}>Total Savings</Text>
//                 <View style={styles.amountRow}>
//                   <Text style={styles.aedTextDark}>AED</Text>
//                   <Text style={styles.balance}>{totalPotBalance}</Text>
//                   <TouchableOpacity style={{ marginLeft: 10 }}>
//                     <HugeiconsIcon
//                       icon={ViewOffSlashIcon}
//                       size={moderateScale(20)}
//                       color="#000"
//                     />
//                   </TouchableOpacity>
//                 </View>
//               </View>
//               <View style={styles.cardBottomContent}>
//                 <View style={[styles.dotContainer, { marginBottom: 0 }]}>
//                   <View style={[styles.dot, styles.activeDot]} />
//                   <View style={styles.dot} />
//                   <View style={styles.dot} />
//                 </View>
//               </View>
//             </View>
//           </View>

//           {/* Quick Actions */}
//           <View style={styles.actionsContainer}>
//             <View style={styles.actionsRow}>
//               <TouchableOpacity style={styles.action} activeOpacity={0.7} 
//               onPress={()=>navigation.navigate("Pots", { screen: "Addpot",params: { from: "HomeScreen" } })}>
//                 <View style={styles.actionIconContainer}>
//                   <Image source={AddPotImg} style={styles.actionImg} />
//                 </View>
//                 <Text style={styles.actionText}>Add{"\n"}Pots</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.action} activeOpacity={0.7}
//               onPress={()=>navigation.navigate("CurrencyConverter")}>
//                 <View style={styles.actionIconContainer}>
//                   <Image source={CurrencyImg} style={styles.actionImg} />
//                 </View>
//                 <Text style={styles.actionText}>Currency{"\n"}Converter</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.action} activeOpacity={0.7}>
//                 <View style={styles.actionIconContainer}>
//                   <Image source={ScanQRImg} style={styles.actionImg} />
//                 </View>
//                 <Text style={styles.actionText}>Scan{"\n"}QR</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.action} activeOpacity={0.7}>
//                 <View style={styles.actionIconContainer}>
//                   <Image source={BankImg} style={styles.actionImg} />
//                 </View>
//                 <Text style={styles.actionText}>Bank{"\n"}transfer</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Transaction History Section */}
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Recent Transactions</Text>
//             <TouchableOpacity>
//               <Text style={styles.viewAll}>View All</Text>
//             </TouchableOpacity>
//           </View>

//           {/* Transaction List */}
//           {txnLoading ? (
//             <ActivityIndicator size="small" style={{ marginTop: 10 }} />
//           ) : transactions.length === 0 ? (
//             <Text style={{ textAlign: "center", marginVertical: 10, color: "gray" }}>
//               No Transactions Found
//             </Text>
//           ) : (
//             <FlatList
//               scrollEnabled={false}
//               data={transactions.slice(0, 2)}
//               keyExtractor={(item, index) =>
//                 item.transactionId?.toString() || index.toString()
//               }
//               renderItem={({ item }) => {
//                 const isCredit = item.transactionType === "CREDIT";
//                 const topLine = isCredit ? "Received From" : "Payment to";
//                 const walletName = isCredit ? item.fromWallet : item.toWallet;
//                 const bottomPot = isCredit ? item.toWallet : item.fromWallet;
          
//                 // normalize for icon
//                 const normalizeName = (name) =>
//                   name ? name.toLowerCase().replace(/\s/g, "") : "";
//                 const normalized = normalizeName(bottomPot);
          
//                 const potIcons = {
//                   car: carimg,
//                   home: Homeimg,
//                   vacation: aeroplaneimg,
//                   aeroplane: aeroplaneimg,
//                   emergency: emergencyimg,
//                   hajj: hajjimg,
//                   education: eduactionimg,
//                   wallet: WalletImg,
//                   mainwallet: PotsImg,
//                 };
          
//                 // const bottomPotIcon = potIcons[normalized] || Homeimg;
          
//                 return (
//                   <View style={styles.txnCard}>
//                     {/* Left Icon */}
//                     <View style={styles.txnLeftIconWrapper}>
//                       <Image source={merchantlogo} style={styles.txnIconBig} />
//                     </View>
          
//                     {/* Middle */}
//                     <View style={{ flex: 1 }}>
//                       <Text style={styles.txnDescription}>{topLine}</Text>
//                       <Text
//                         style={{ fontWeight: "700", fontSize: RFValue(12), color: "#333" }}
//                       >
//                         {walletName || "Unknown"}
//                       </Text>
//                       <Text style={styles.txnDate}>
//                         {new Date(item.dateTime).toLocaleDateString()} •{" "}
//                         {new Date(item.dateTime).toLocaleTimeString([], {
//                           hour: "2-digit",
//                           minute: "2-digit",
//                         })}
//                       </Text>
//                     </View>
          
//                     {/* Right */}
//                     <View style={{ alignItems: "flex-end" }}>
//                       <View style={{ flexDirection: "row", alignItems: "center" }}>
//                         <Text style={styles.txnAmount}>
//                           <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
//                           {item.amount.toLocaleString()}
//                         </Text>
//                         <HugeiconsIcon
//                           icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
//                           size={scale(16)}
//                           color={isCredit ? "green" : "red"}
//                         />
//                       </View>
//                       {bottomPot && (
//                         <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
//                           <Text
//                             style={{
//                               fontSize: RFValue(10),
//                               color: "rgba(0, 0, 0, 0.46)",
//                               fontWeight: "600",
//                               marginRight: 4,
//                             }}
//                           >
//                             {bottomPot}
//                           </Text>
//                           <Image
//                             source={WalletImg}
//                             style={{ width: scale(24), height: scale(24) }}
//                           />
//                         </View>
//                       )}
//                     </View>
//                   </View>
//                 );
//               }}
//             />
//           )}
          
//         </View>
//       </ScrollView>

//       {/* Wallet Action Modal */}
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

//       {/* Add Money Modal */}
//       <WalletTransactionModal
//         visible={walletTransactionVisible}
//         onClose={() => setWalletTransactionVisible(false)}
//         walletBalance={walletBalance}
//         mode={transactionMode}
//         onPotSelect={() => {
//           setWalletTransactionVisible(false);
//           // Handle pot selection
//         }}
//         onBankSelect={() => {
//           setWalletTransactionVisible(false);
//           // Handle bank selection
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

//       {/* Add Money Modal Component */}
//       <AddMoneyModal
//         visible={depositVisible}
//         onClose={() => setDepositVisible(false)}
//         walletBalance={walletBalance}
//         walletId={mainWalletId}
//         onWalletRefresh={() => {
//           fetchWallet();
//           fetchTransactions(); // Refresh transactions after successful add money
//         }}
//       />

//       {/* Pay Money Modal Component for Send Money */}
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
//           fetchWallet(); // Refresh wallet balance after successful transaction
//           fetchTransactions(); // Refresh transactions after successful send money
//         }}
//         onReject={() => {
//           setExternalCardVisible(false);
//         }}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   header: {
//     width: '100%',
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: verticalScale(15),
//     marginTop: verticalScale(5),
//     backgroundColor: '#fff',
//     paddingHorizontal: scale(10),
//     paddingVertical: verticalScale(15),

//     // iOS Shadow
//     shadowColor: 'gray',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 3,

//     // Android Shadow
//     elevation: 8,
//   },
//   headerRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: verticalScale(15),
//   },
//   welcome: { fontSize: moderateScale(22), fontWeight: "500", color: "#000" },
//   addMoneyBtn: {
//     backgroundColor: "#C199454D",
//     paddingVertical: verticalScale(6),
//     paddingHorizontal: scale(14),
//     borderRadius: moderateScale(12),
//   },
//   addMoneyText: { fontWeight: "600", color: "#C19945", fontSize: moderateScale(14) },

//   cardRow: {
//     flexDirection: isSmallScreen ? "column" : "row",
//     justifyContent: "space-between",
//     marginTop: verticalScale(15),
//     gap: scale(6)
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
//   },
//   cardBottomContent: {
//     height: verticalScale(40),
//     backgroundColor: '#fff',
//     justifyContent: 'center',
//     paddingHorizontal: scale(15),
//   },
//   amountRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   aedText: {
//     fontSize: moderateScale(9),
//     color: '#00000075',
//     marginRight: scale(2),
//     fontWeight: '500',
//   },
//   aedTextDark: {
//     fontSize: moderateScale(9),
//     color: '#00000075',
//     marginRight: scale(2),
//     fontWeight: '500',
//   },
//   detailsArrow: {
//     position: 'absolute',
//     right: 0,
//     top: 0,
//   },
//   dotContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     gap: 5,
//     width: '100%',
//   },
//   dot: {
//     width: scale(6),
//     height: scale(6),
//     borderRadius: scale(3),
//     backgroundColor: '#ddd',
//     marginHorizontal: scale(4),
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
//   subLabelWhite: { fontSize: moderateScale(11), color: "#f2f2f2", marginTop: verticalScale(3) },
//   subLabel: { fontSize: moderateScale(11), color: "#888", marginTop: verticalScale(3) },
//   balance: { fontSize: moderateScale(14), fontWeight: "500", color: "#000" },
//   balanceWhite: { fontSize: moderateScale(14), fontWeight: "500", color: "#fff" },
//   subText: { fontSize: moderateScale(12), color: "#888", },
//   potCountText: { fontSize: moderateScale(12), fontWeight: "600", color: "#C19945" },
//   seeDetailsWhite: { color: "#888", fontWeight: "500", fontSize: moderateScale(12) },

//   potsCard: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E5E5E5",
//   },

//   actionsContainer: {
//     marginTop: verticalScale(30),
//     borderWidth: 1,
//     borderColor: "#C199454D",
//     borderRadius: moderateScale(16),
//     height: verticalScale(145),
//     width: scale(330),
//     paddingVertical: verticalScale(25),
//     paddingHorizontal: scale(8),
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
//     fontSize: moderateScale(18),
//     fontWeight: "500",
//     color: "#000",
//   },
//   viewAll: {
//     fontSize: moderateScale(14),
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
//     elevation: 2,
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
//   },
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
} from "@hugeicons/core-free-icons";
import { RFValue } from "react-native-responsive-fontsize";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { AppContext } from "./ContextApi";
import AddMoneyModal from './AddMoneyModal';
import WalletActionModal from './WalletActionModal';
import WalletTransactionModal from './WalletTransactionModal';
import PayMoneyModal from './PayMoneyModal';
import { useNavigation } from "@react-navigation/native";

// Import images
import AddPotImg from "../assets/addpotimages/plus.png";
import CurrencyImg from "../assets/addpotimages/Swap.png";
import ScanQRImg from "../assets/addpotimages/QR.png";
import BankImg from "../assets/addpotimages/Bank.png";
import WalletImg from "../assets/addpotimages/Wallet.png";
import PotsImg from "../assets/addpotimages/potimg.png";
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import merchantlogo from "../assets/addpotimages/merchantlogo.png";


// Responsive dimensions
const { width, height } = Dimensions.get("window");
const isSmallScreen = width < 360;
const isMediumScreen = width >= 360 && width < 400;
const isLargeScreen = width >= 400;
const isTablet = width >= 768;

// Enhanced responsive scaling functions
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

const BACKEND_URL = "https://3e3caa0ca697.ngrok-free.app/api/sunduk-service";

export default function HomeScreen() {
  const [depositVisible, setDepositVisible] = useState(false);
  const [walletActionVisible, setWalletActionVisible] = useState(false);
  const [walletTransactionVisible, setWalletTransactionVisible] = useState(false);
  const [externalCardVisible, setExternalCardVisible] = useState(false);
  const [transactionMode, setTransactionMode] = useState(null);
  const [mainWalletId, setMainWalletId] = useState(null);
  const { userData } = useContext(AppContext);
  const [walletBalance, setWalletBalance] = useState("0");
  const [totalPotBalance, setTotalPotBalance] = useState(0);
  const [potCount, setPotCount] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [txnLoading, setTxnLoading] = useState(true);

  const navigation = useNavigation();

  const uuid = userData?.uuid;
  console.log(uuid, "USER UUID FROM CONTEXT");
  const sourceWalletId = "wallet-001";


  const fetchWallet = async () => {
    try {
      console.log('uuid',uuid)
      const payload = { uuid, requestType: "FETCH_WALLET" };
      const res = await axios.post(`${BACKEND_URL}/wallet`, payload, { withCredentials: true });
      console.log(res.data, "WALLET DATA FROM BACKEND");
      if (res.data?.mainWalletId) {
        console.log(res.data.mainWalletId);
        setMainWalletId(res.data.mainWalletId);
        setWalletBalance(res.data.balance || "0");
      }
      if (res.data.subWallets && Array.isArray(res.data.subWallets)) {
        const totalSubWalletBalance = res.data.subWallets.reduce(
          (sum, w) => sum + (Number(w.balance) || 0),
          0
        );
        console.log("TOTAL SUBWALLET BALANCE:", totalSubWalletBalance);

        // Set pot count and total balance
        setPotCount(res.data.subWallets.length);
        setTotalPotBalance(totalSubWalletBalance);
      }
       else {
        alert("No wallet found");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to fetch wallet");
    }
  };


// Fetch transactions
const fetchTransactions = async () => {
  try {
    setTxnLoading(true);
    console.log("Starting transaction fetch...");

    console.log("UUID for transactions:", uuid);
    if (!uuid) {
      console.log("No UUID found, skipping transaction fetch");
      return;
    }

    const payload = {
      requestType: "FETCH_TRANSACTIONS",
      uuid,
      page: "0",
      size: "20",
      sortBy: "dateTime",
      sortDirection: "desc",
    };

    console.log("Transaction fetch payload:", payload);
    console.log("Transaction fetch URL:",` ${BACKEND_URL}/wallet`);

    const res = await axios.post(
      `${BACKEND_URL}/wallet`,
      payload,
      {
        headers: { "Content-Type": "application/json" },
        withCredentials: true, // fetch credentials: "include"
      }
    );

    console.log("Transaction fetch response status:", res.status);
    console.log("Transaction fetch response data:", res.data);

    if (res.status === 200 && res.data) {
      const transactions = res.data.transactionHistory || [];
      console.log("Setting transactions:", transactions.length, "items");
      setTransactions(transactions);
    } else {
      console.log("Transaction fetch failed or no data");
    }
  } catch (err) {
    console.error("Error fetching transactions:", err);
  } finally {
    setTxnLoading(false);
  }
};

  // Fetch wallet on load
  useEffect(() => {
    if (uuid){
      fetchWallet();
      fetchTransactions();
    } 
  }, [uuid]);


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity>
            <HugeiconsIcon icon={Menu07Icon} size={moderateScale(25)} color="#000" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(15) }}>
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

        {/* Welcome + Add Money */}
        <View style={{ paddingHorizontal: scale(18) }}>
          <View style={styles.headerRow}>
            <Text style={styles.welcome}>Welcome {userData.fullName?.split(" ")[0]}</Text> 
            <TouchableOpacity
              style={styles.addMoneyBtn}
              onPress={() => setWalletActionVisible(true)}
            >
              <Text style={styles.addMoneyText}>Transfer</Text>
            </TouchableOpacity>
          </View>

          {/* Wallet & Pots Section */}
          <View style={styles.cardRow}>
            {/* Wallet Card */}
            <View style={[styles.card, styles.walletCard]}>
              <View style={styles.cardTopContent}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image
                    source={WalletImg}
                    style={[styles.cardIcon, { width: scale(38), height: scale(38) }]}
                  />
                  <Text style={styles.cardTitleWhite}>Wallet</Text>
                </View>
                <Text style={styles.subLabelWhite}>Balance</Text>
                <View style={styles.amountRow}>
                  <Text style={styles.aedText}>AED</Text>
                  <Text style={styles.balanceWhite}>{walletBalance}</Text>
                  <TouchableOpacity style={{ marginLeft: 10 }}>
                    <HugeiconsIcon
                      icon={ViewOffSlashIcon}
                      size={moderateScale(20)}
                      color="#fff"
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.cardBottomContent}>
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={styles.seeDetailsWhite}>See details</Text>
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    size={moderateScale(18)}
                    color="#888"
                    style={styles.detailsArrow}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Pots Card */}
            <View style={[styles.card, styles.potsCard]}>
              <View style={styles.cardTopContent}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Image
                      source={PotsImg}
                      style={[styles.cardIcon, { width: scale(38), height: scale(38) }]}
                    />
                    <Text style={styles.cardTitle}>Pots</Text>
                  </View>
                  <Text style={styles.potCountText}>{potCount}/20</Text>
                </View>
                <Text style={styles.subLabel}>Total Savings</Text>
                <View style={styles.amountRow}>
                  <Text style={styles.aedTextDark}>AED</Text>
                  <Text style={styles.balance}>{totalPotBalance}</Text>
                  <TouchableOpacity style={{ marginLeft: 10 }}>
                    <HugeiconsIcon
                      icon={ViewOffSlashIcon}
                      size={moderateScale(20)}
                      color="#000"
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.cardBottomContent}>
                <View style={[styles.dotContainer, { marginBottom: 0 }]}>
                  <View style={[styles.dot, styles.activeDot]} />
                  <View style={styles.dot} />
                  <View style={styles.dot} />
                </View>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.actionsContainer}>
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.action} activeOpacity={0.7} 
              onPress={()=>navigation.navigate("Pots", { screen: "Addpot",params: { from: "HomeScreen" } })}>
                <View style={styles.actionIconContainer}>
                  <Image source={AddPotImg} style={styles.actionImg} />
                </View>
                <Text style={styles.actionText}>Add{"\n"}Pots</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.action} activeOpacity={0.7}>
                <View style={styles.actionIconContainer}>
                  <Image source={CurrencyImg} style={styles.actionImg} />
                </View>
                <Text style={styles.actionText}>Currency{"\n"}Converter</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.action} activeOpacity={0.7}>
                <View style={styles.actionIconContainer}>
                  <Image source={ScanQRImg} style={styles.actionImg} />
                </View>
                <Text style={styles.actionText}>Scan{"\n"}QR</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.action} activeOpacity={0.7}>
                <View style={styles.actionIconContainer}>
                  <Image source={BankImg} style={styles.actionImg} />
                </View>
                <Text style={styles.actionText}>Bank{"\n"}transfer</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Transaction History Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {/* Transaction List */}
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
              renderItem={({ item }) => {
                const isCredit = item.transactionType === "CREDIT";
                const topLine = isCredit ? "Received From" : "Payment to";
                const walletName = isCredit ? item.fromWallet : item.toWallet;
                const bottomPot = isCredit ? item.toWallet : item.fromWallet;
          
                // normalize for icon
                const normalizeName = (name) =>
                  name ? name.toLowerCase().replace(/\s/g, "") : "";
                const normalized = normalizeName(bottomPot);
          
                const potIcons = {
                  car: carimg,
                  home: Homeimg,
                  vacation: aeroplaneimg,
                  aeroplane: aeroplaneimg,
                  emergency: emergencyimg,
                  hajj: hajjimg,
                  education: eduactionimg,
                  wallet: WalletImg,
                  mainwallet: PotsImg,
                };
          
                // const bottomPotIcon = potIcons[normalized] || Homeimg;
          
                return (
                  <View style={styles.txnCard}>
                    {/* Left Icon */}
                    <View style={styles.txnLeftIconWrapper}>
                      <Image source={merchantlogo} style={styles.txnIconBig} />
                    </View>
          
                    {/* Middle */}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.txnDescription}>{topLine}</Text>
                      <Text
                        style={{ fontWeight: "700", fontSize: RFValue(12), color: "#333" }}
                      >
                        {walletName || "Unknown"}
                      </Text>
                      <Text style={styles.txnDate}>
                        {new Date(item.dateTime).toLocaleDateString()} •{" "}
                        {new Date(item.dateTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
          
                    {/* Right */}
                    <View style={{ alignItems: "flex-end" }}>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text style={styles.txnAmount}>
                          <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
                          {item.amount.toLocaleString()}
                        </Text>
                        <HugeiconsIcon
                          icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                          size={scale(16)}
                          color={isCredit ? "green" : "red"}
                        />
                      </View>
                      {bottomPot && (
                        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                          <Text
                            style={{
                              fontSize: RFValue(10),
                              color: "rgba(0, 0, 0, 0.46)",
                              fontWeight: "600",
                              marginRight: 4,
                            }}
                          >
                            {bottomPot}
                          </Text>
                          <Image
                            source={WalletImg}
                            style={{ width: scale(24), height: scale(24) }}
                          />
                        </View>
                      )}
                    </View>
                  </View>
                );
              }}
            />
          )}
          
        </View>
      </ScrollView>

      {/* Wallet Action Modal */}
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

      {/* Add Money Modal */}
      <WalletTransactionModal
        visible={walletTransactionVisible}
        onClose={() => setWalletTransactionVisible(false)}
        walletBalance={walletBalance}
        mode={transactionMode}
        onPotSelect={() => {
          setWalletTransactionVisible(false);
          // Handle pot selection
        }}
        onBankSelect={() => {
          setWalletTransactionVisible(false);
          // Handle bank selection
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

      {/* Add Money Modal Component */}
      <AddMoneyModal
        visible={depositVisible}
        onClose={() => setDepositVisible(false)}
        walletBalance={walletBalance}
        walletId={mainWalletId}
        onWalletRefresh={() => {
          fetchWallet();
          fetchTransactions(); // Refresh transactions after successful add money
        }}
      />

      {/* Pay Money Modal Component for Send Money */}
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
          fetchWallet(); // Refresh wallet balance after successful transaction
          fetchTransactions(); // Refresh transactions after successful send money
        }}
        onReject={() => {
          setExternalCardVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(15),
    marginTop: verticalScale(5),
    backgroundColor: '#fff',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(15),

    // iOS Shadow
    shadowColor: 'gray',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,

    // Android Shadow
    elevation: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(15),
  },
  welcome: { fontSize: moderateScale(22), fontWeight: "500", color: "#000" },
  addMoneyBtn: {
    backgroundColor: "#C199454D",
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(14),
    borderRadius: moderateScale(12),
  },
  addMoneyText: { fontWeight: "600", color: "#C19945", fontSize: moderateScale(14) },

  cardRow: {
    flexDirection: isSmallScreen ? "column" : "row",
    justifyContent: "space-between",
    marginTop: verticalScale(15),
    gap: scale(6)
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
  },
  cardBottomContent: {
    height: verticalScale(40),
    backgroundColor: '#fff',
    justifyContent: 'center',
    paddingHorizontal: scale(15),
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aedText: {
    fontSize: moderateScale(9),
    color: '#00000075',
    marginRight: scale(2),
    fontWeight: '500',
  },
  aedTextDark: {
    fontSize: moderateScale(9),
    color: '#00000075',
    marginRight: scale(2),
    fontWeight: '500',
  },
  detailsArrow: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    width: '100%',
  },
  dot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: '#ddd',
    marginHorizontal: scale(4),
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
  subLabelWhite: { fontSize: moderateScale(11), color: "#f2f2f2", marginTop: verticalScale(3) },
  subLabel: { fontSize: moderateScale(11), color: "#888", marginTop: verticalScale(3) },
  balance: { fontSize: moderateScale(14), fontWeight: "500", color: "#000" },
  balanceWhite: { fontSize: moderateScale(14), fontWeight: "500", color: "#fff" },
  subText: { fontSize: moderateScale(12), color: "#888", },
  potCountText: { fontSize: moderateScale(12), fontWeight: "600", color: "#C19945" },
  seeDetailsWhite: { color: "#888", fontWeight: "500", fontSize: moderateScale(12) },

  potsCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },

  actionsContainer: {
    marginTop: verticalScale(30),
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(16),
    height: verticalScale(145),
    width: scale(330),
    paddingVertical: verticalScale(25),
    paddingHorizontal: scale(8),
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
    fontSize: moderateScale(18),
    fontWeight: "500",
    color: "#000",
  },
  viewAll: {
    fontSize: moderateScale(14),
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
    elevation: 2,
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













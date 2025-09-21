// import React, { useContext, useEffect, useRef, useState } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   StyleSheet,
//   TouchableOpacity,
//   Image,
//   Dimensions,
//   ActivityIndicator,
//   FlatList,
// } from "react-native";
// import { ProgressBar } from "react-native-paper";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { HugeiconsIcon } from "@hugeicons/react-native";
// import {
//   ArrowUp02Icon,
//   ArrowDown02Icon,
//   ArrowUpRight03Icon,
//   MessageQuestionIcon,
//   ArrowLeft02Icon,
//   Settings01Icon,
//   ArrowRight02Icon,
//   CancelCircleIcon
// } from "@hugeicons/core-free-icons";
// import { useNavigation, useIsFocused } from "@react-navigation/native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import notyetimg from "../../assets/notyet.png";

// // Responsive
// import { RFValue } from "react-native-responsive-fontsize";
// import { scale, verticalScale, moderateScale } from "react-native-size-matters";

// // Images
// import potimg from "../../assets/addpotimages/potimg.png";
// import plusimg from "../../assets/addpotimages/plus.png";
// import carimg from "../../assets/addpotimages/carimg.png";
// import Homeimg from "../../assets/addpotimages/Homeimg.png";
// import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
// import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
// import hajjimg from "../../assets/addpotimages/hajjimg.png";
// import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
// import Walletimg from "../../assets/addpotimages/Wallet.png"
// import userimg from "../../assets/addpotimages/user.png"
// import { data } from "autoprefixer";
// import { AppContext } from "../ContextApi";
// const { width } = Dimensions.get("window");

// const Pot = () => {
//   const [pots, setPots] = useState([]);
//   const [transactions, setTransactions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [txnLoading, setTxnLoading] = useState(true);
//   const [currentPage, setCurrentPage] = useState(0);
//   const scrollViewRef = useRef(null);
//   const navigation = useNavigation();
//   const isFocused = useIsFocused();
// const {BACKEND_URL}=useContext(AppContext)
//   // const icons = [aeroplaneimg, carimg, Homeimg, emergencyimg, hajjimg, eduactionimg];

//   // Fetch wallets
//   // Mapping of icon keys to images
//  const normalizeIcon = (iconName) => {
//   if (!iconName) return "";
//   return iconName
//     .trim()
//     .toLowerCase()
//     .replace(/\s/g, "")     // remove spaces
//     .replace(/[0-9]/g, ""); // remove numbers like "2"
// };

// const iconMap = {
//   car: carimg,
//   home: Homeimg,
//   aeroplane: aeroplaneimg,
//   emergency: emergencyimg,
//   hajj: hajjimg,
//   house: Homeimg,
//   education: eduactionimg,
//   vacation: aeroplaneimg, // single base key is enough
//   mainwallet:Walletimg,
//   external: userimg,
//   pot:potimg
// };


// // Fetch wallets
// const fetchWallets = async () => {
//   try {
//     setLoading(true);
//     const storedUser = await AsyncStorage.getItem("userData");
//     const userData = storedUser ? JSON.parse(storedUser) : null;
//     const uuid = userData?.uuid;

//     if (!uuid) return alert("User not found. Please login again.");

//     // const backendUrl =
//     //   process.env.EXPO_PUBLIC_BACKEND_URL || "https://3e3caa0ca697.ngrok-free.app";

//     const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       credentials: "include",
//       body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
//     });

//     const data = await res.json();
//     // console.log("Wallet API Response:", data);
// //  Utility to normalize icon names from backend

//     if (res.ok && data) {
//       //  DEBUG HERE: Check what backend sends for w.icon
//       data.subWallets.forEach((w) => {
//         console.log("Backend Icon:", w.icon, "Normalized:", normalizeIcon(w.icon));
//       });

//       // Mapping pots with normalized icon
//       const mappedPots = data.subWallets.map((w) => ({
//         id: w.subWalletId,
//         name: w.subWalletName,
//         saved: w.balance,
//         goal: w.targetBalance,
//         progress: w.targetBalance > 0 ? w.balance / w.targetBalance : 0,
//         img: iconMap[normalizeIcon(w.icon)] || iconMap.default,
//         mainWalletId: data.mainWalletId,
//       }));

//       setPots(mappedPots);
//     }
//   } catch (error) {
//     console.error("Error fetching wallets:", error);
//   } finally {
//     setLoading(false);
//   }
// };


// // console.log(data);

//   // Fetch transactions
// const fetchTransactions = async () => {
//   try {
//     setTxnLoading(true);
//     const storedUser = await AsyncStorage.getItem("userData");
//     const userData = storedUser ? JSON.parse(storedUser) : null;
//     const uuid = userData?.uuid;

//     if (!uuid) return;

   
//     const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       credentials: "include",
//       body: JSON.stringify({
//         requestType: "FETCH_TRANSACTIONS",
//         uuid,
//         page: "0",
//         size: "2",
//         sortBy: "dateTime",
//         sortDirection: "desc",
//       }),
//     });

//     const data = await res.json();
//     console.log("transactions response:", data);

//     if (res.ok && data) {
//       setTransactions(data.transactionHistory || []); // FIXED
//     }
//   } catch (err) {
//     console.error("Error fetching transactions:", err);
//   } finally {
//     setTxnLoading(false);
//   }
// };


//   useEffect(() => {
//     if (isFocused) {
//       fetchWallets();
//       fetchTransactions();
//     }
//   }, [isFocused]);
// console.log("alltransactions" ,transactions);

//   const groupPots = (arr) => {
//     const pages = [];
//     for (let i = 0; i < arr.length; i += 3) {
//       const chunk = arr.slice(i, i + 3);
//       chunk.push("ADD_POT");
//       pages.push(chunk);
//     }
//     return pages;
//   };

//   const pages = groupPots(pots);

//   const onScrollEnd = (e) => {
//     const page = Math.round(e.nativeEvent.contentOffset.x / (width - scale(40)));
//     setCurrentPage(page);
//   };

//   const handleArrowPress = (dir) => {
//     let nextPage = currentPage + dir;
//     if (nextPage < 0) nextPage = 0;
//     if (nextPage >= pages.length) nextPage = pages.length - 1;
//     setCurrentPage(nextPage);
//     scrollViewRef.current?.scrollTo({
//       x: (width - scale(40)) * nextPage,
//       animated: true,
//     });
//   };

//   if (loading) return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: "center" }} />;

//   const combinedBalance = pots.reduce((acc, p) => acc + p.saved, 0);
//   const combinedGoal = pots.reduce((acc, p) => acc + p.goal, 0);

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
//           <ScrollView showsVerticalScrollIndicator={false}>
//             {/* Header */}
//             <View style={styles.header}>
//               <Text style={styles.title}>Pots</Text>
//               <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
//                 <TouchableOpacity>
//                   <HugeiconsIcon icon={Settings01Icon} size={moderateScale(22)} color="black" />
//                 </TouchableOpacity>
//                 <TouchableOpacity>
//                   <HugeiconsIcon
//                     icon={MessageQuestionIcon}
//                     size={22}
//                     color="#C19945"
//                   />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <View style={{paddingHorizontal:scale(14)}}>
//         {pots.length === 0 ? (
//   <>
//     {/* Balance Card */}
//     <View style={styles.balanceCard}>
//       <View
//         style={{
//           flexDirection: "row",
//           justifyContent: "space-between",
//           alignItems: "center",
//         }}
//       >
//         <Text style={styles.balanceTitle}>Combined Pot Balance</Text>
//         <Image source={potimg} style={{ width: scale(50), height: scale(50) }} />
//       </View>
//       <View>
//         <View
//           style={{
//             flexDirection: "row",
//             justifyContent: "space-between",
//             alignItems: "center",
//           }}
//         >
//           <Text style={styles.balanceAmount}>
//             <Text style={{ fontSize: RFValue(12), fontWeight: "bold", color: "black" }}>
//               AED{" "}
//             </Text>
//             0.00
//           </Text>
//           <Text style={styles.balanceGoal}>
//             <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "gray" }}>of AED</Text>{" "}
//             0.00
//           </Text>
//         </View>
//         <ProgressBar
//           progress={0}
//           color="#C7A348"
//           style={{
//             borderRadius: 5,
//             height: scale(6),
//             marginTop: 0,
//             backgroundColor: "rgba(193, 153, 69, 0.3)",
//           }}
//         />
//       </View>
//     </View>

//     {/* Total Pots */}
//     <View style={styles.chooseHeader}>
//       <View style={{ flexDirection: "row", alignItems: "center", gap: scale(9) }}>
//         <Text style={styles.sectionTitle}>Total Savings Pots</Text>
//         <View style={{ flexDirection: "row", alignItems: "center" }}>
//           <Text style={styles.sectionCount}>0</Text>
//           <Text style={styles.sectionTotal}>/ 20</Text>
//         </View>
//       </View>
//     </View>

//     {/* Empty Pots */}
//     <View
//       style={{
//         flexDirection: "row",
//         justifyContent: "space-between",
//         marginBottom: verticalScale(15),
//       }}
//     >
//       <View style={[styles.potnotyetCard, { alignItems: "center", justifyContent: "center" }]}>
//         <View style={styles.iconWrapper}>
//           <Image source={potimg} style={styles.potImage} />
//         </View>
//         <Text style={styles.potTitle}>No Pots Yet</Text>
//       </View>

//       <TouchableOpacity
//         style={[styles.potnotyetCard, styles.addPot]}
//         onPress={() => navigation.navigate("Addpot")}
//       >
//         <View style={styles.iconWrapper}>
//           <Image source={plusimg} style={styles.plusimg} />
//         </View>
//         <Text style={{fontWeight:"600",color:"black",fontSize:scale(13)}}>Add Pot</Text>
//       </TouchableOpacity>
//     </View>

//     {/* Transactions */}
//     <View style={styles.sectionHeader}>
//       <Text style={styles.sectionTitle}>Pots Transaction</Text>
//       <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
//         <Text style={styles.viewAll}>View All</Text>
//       </TouchableOpacity>
//     </View>

//     <View style={styles.emptyTransactionsWrapper}>
//       <Image style={styles.notyetimg} source={notyetimg} />
//       <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
//     </View>
//   </>
// ) : (
//   <>
    
 

       

//         {/* Balance */}
//         <View style={styles.balanceCard}>
//           <View
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               alignItems: "center",
//             }}
//           >
//             <Text style={styles.balanceTitle}>Combined Pot Balance</Text>
//             <Image source={potimg} style={{ width: scale(50), height: scale(50)}} />
//           </View>
//           <View>
//             <View
//               style={{
//                 flexDirection: "row",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//               }}
//             >
//               <Text style={styles.balanceAmount}>
//                 <Text style={{ fontSize: RFValue(12), fontWeight: "bold", color: "black" }}>
//                   AED{" "}
//                 </Text>
              
//                 {combinedBalance.toLocaleString()}
//               </Text>
//               <Text style={styles.balanceGoal}>
//                 <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "gray" }} >of AED</Text>{" "}
//                  {/* <Text style={{ fontSize: RFValue(17), fontWeight: "500", color: "black" }}> */}
//                 {combinedGoal.toLocaleString()}

//                 </Text>
//               {/* </Text> */}
//             </View>
//             <ProgressBar
//               progress={combinedGoal ? combinedBalance / combinedGoal : 0}
//               color="#C7A348"
//               style={{ borderRadius: 5, height: scale(6), marginTop: 0, backgroundColor: 'rgba(193, 153, 69, 0.3)', }}
//             />
//           </View>
//         </View>

//         {/* Total Pots */}
//         <View style={styles.chooseHeader}>
//           <View style={{ flexDirection: "row", alignItems: "center", gap: scale(9) }}>
//             <Text style={styles.sectionTitle}>Total Savings Pots</Text>
//             <View style={{ flexDirection: "row", alignItems: "center", }}>
//             <Text style={styles.sectionCount}>{pots.length}</Text><Text style={styles.sectionTotal}>/ 20</Text>
//             </View>
//           </View>
//           {pages.length > 1 && (
//             <View style={{ flexDirection: "row" }}>
//               <TouchableOpacity
//                 onPress={() => handleArrowPress(-1)}
//                 disabled={currentPage === 0}
//                 style={{ marginRight: scale(10), opacity: currentPage === 0 ? 0.3 : 1 }}
//               >
//                 <HugeiconsIcon
//                   icon={ArrowLeft02Icon}
//                   size={scale(30)}
//                   color="rgba(193, 153, 69, 0.8)"
//                   strokeWidth={2.5}
//                 />
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={() => handleArrowPress(1)}
//                 disabled={currentPage === pages.length - 1}
//                 style={{ opacity: currentPage === pages.length - 1 ? 0.3 : 1 }}
//               >
//                 <HugeiconsIcon
//                   icon={ArrowRight02Icon}
//                   size={scale(30)}
//                   color="rgba(193, 153, 69, 0.8)"
//                   strokeWidth={2.5}
//                 />
//               </TouchableOpacity>
//             </View>
//           )}
//         </View>

//         {/* Pots */}
//         <ScrollView
//           horizontal
//           pagingEnabled
//           showsHorizontalScrollIndicator={false}
//           ref={scrollViewRef}
//           onMomentumScrollEnd={onScrollEnd}
//         >
//           {pages.map((page, pageIndex) => (
//             <View
//               key={pageIndex}
//               style={{
//                 width: width - scale(40),
//                 flexDirection: "row",
//                 flexWrap: "wrap",
//                 justifyContent: "space-between",
//                 margin: scale(2),
                
//               }}
//             >
//               {page.map((item, index) => {
//                 if (item === "ADD_POT") {
//                   return (
//                     <TouchableOpacity
//                       key={`add-${index}`}
//                       style={[styles.potCard, styles.addPot]}
//                       onPress={() => navigation.navigate("Addpot")}
//                     >
//                       <View style={styles.iconWrapper}>
//                         <Image source={plusimg} style={styles.plusimg} />
//                       </View>
//                       <Text style={styles.potTitle}>Add Pot</Text>
//                     </TouchableOpacity>
//                   );
//                 }
//                 return (
//                   <TouchableOpacity
//                     key={item.id}
//                     style={styles.potCard}
//                     onPress={() => navigation.navigate("PotsDetails", { pot: item })}
//                   >
//                     <View  style={{
//                           // flexDirection: "row",
//                           // alignItems: "center",
//                           gap: scale(9),
//                           // flex: 1,
                          
//                         }} >
//                     <View
//                       style={{
//                         flexDirection: "row",
//                         alignItems: "center",
//                         justifyContent: "space-between",
                        
//                       }}
//                     >
//                       <View
//                         style={{
//                           flexDirection: "row",
//                           alignItems: "center",
//                           gap: scale(4),
//                           flex: 1,
                          
//                         }}
//                       >
//                         <View style={styles.iconWrapper}>
//                           <Image source={item.img} style={styles.potImage} />
//                         </View>
//                         <Text
//                           style={styles.potTitle}
//                           numberOfLines={1}
//                           ellipsizeMode="tail"
//                         >
//                           {item.name}
//                         </Text>
//                       </View>
//                       <HugeiconsIcon
//                         icon={ArrowUpRight03Icon}
//                         size={scale(25)}
//                         color={"rgba(199, 163, 72, 0.5)"}
//                       />
//                     </View>

//                     <View className="flex-row items-center justify-between">
//                       <Text style={styles.potAmount}>
//                         <Text  style={{fontSize:9, color:'grey', fontWeight:'400'}}>AED</Text>{" "}
//                         {item.saved.toLocaleString()}
//                       </Text>
//                       <Text style={styles.potAmount}>
//                         {" "}
//                         <Text style={{fontSize:9, color:'grey', fontWeight:'400'}}>of AED</Text>{" "}
//                         {item.goal.toLocaleString()}
//                       </Text>
//                     </View>
//                     </View>
//                     <ProgressBar
//                       progress={item.progress}
//                       color="#C7A348"
//                       style={styles.progress}
//                     />
//                     <Text style={styles.progressText}>
//                       {(item.progress * 100).toFixed(1)}% Complete
//                     </Text>
//                   </TouchableOpacity>
//                 );
//               })}
//             </View>
//           ))}
//         </ScrollView>
// {/* {console.log( '372', transactions)
// } */}
//    {/* Transactions */}
// <View style={styles.sectionHeader}>
//   <Text style={styles.sectionTitle}>Pot Transactions</Text>
//   <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
//     <Text style={styles.viewAll}>View All</Text>
//   </TouchableOpacity>
// </View>

// {txnLoading ? (
//   <ActivityIndicator size="small" style={{ marginTop: 10 }} />
// ) : transactions.length === 0 ? (
//   <View style={styles.emptyTransactionsWrapper}>
//                <Image style={styles.notyetimg} source={notyetimg} />
//                <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
//              </View>
// ) : (
// <FlatList
//   scrollEnabled={false}
//   data={transactions.slice(0, 2)} // Show only first 2
//   keyExtractor={(item, index) => item.transactionId?.toString() || index.toString()}
// renderItem={({ item }) => {
//   const isCredit = item.transactionType === "CREDIT";
//   const topLine = isCredit ? "Received From" : "Payment To";

//   const externalLabel = isCredit ? item.fromWallet : item.toWallet;
//   const selfLabel = isCredit ? item.toWallet : item.fromWallet;

//   const potIcons = {
//     car: carimg,
//     home: Homeimg,
//     aeroplane: aeroplaneimg,
//     vacation: aeroplaneimg,
//     emergency: emergencyimg,
//     hajj: hajjimg,
//     education: eduactionimg,
//     mainwallet: Walletimg,
//     wallet: Walletimg,
//     external: userimg,
//     pot: potimg,
//   };

//   const getIcon = (name) => {
//     if (!name) return potIcons.default;
//     const key = name.toLowerCase().replace(/\s/g, "");
//     return potIcons[key] || potIcons.default;
//   };

//   const externalIcon = getIcon(isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet);
//   const selfIcon = getIcon(isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet);
//   const isFailed = item.status === "FAILED";

//   return (
//     <TouchableOpacity
//       style={styles.txnCard}
//       onPress={() => {
//         // Debug log
//         console.log("Navigating to details with:", {
//           status: item.status,
//           sourceId: item.fromWalletId,
//           targetId: item.toWalletId,
//           transactionGroupId: item.transactionId,
//         });
//         navigation.navigate("TransactionDetailsScreen", {
//           data: {
//             name: externalLabel || "Unknown",
//             walletId: item.toWalletId || item.fromWalletId,
//             amount: item.amount,
//             date: item.date,
//             transactionGroupId: item.transactionId,
//             sourceTransactionId: item.fromWalletId,
//             targetTransactionId: item.toWalletId,
//             // pass any other fields you need:
//             uniqueReceipt: item.uniqueReceipt, // optional
//           },
//           pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
//           status: isFailed ? "failed" : "success",
//         });
//       }}
//     >
//       {/* Left Icon */}
//       <View style={styles.txnLeftIconWrapper}>
//         <Image source={externalIcon} style={styles.txnIconBig} />
//       </View>

//       {/* Middle */}
//       <View style={{ flex: 1 }}>
//         <Text style={styles.txnDescription}>{topLine}</Text>
//         <Text style={{ fontWeight: "700", fontSize: RFValue(12), color: "#333" }}>
//           {externalLabel || "Unknown"}
//         </Text>
//         <Text style={styles.txnDate}>{item.date}</Text>
//       </View>

//       {/* Right */}
//       <View style={{ alignItems: "flex-end" }}>
//         <View style={{ flexDirection: "row", alignItems: "center" }}>
//           <Text style={styles.txnAmount}>
//             <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
//             {Number(item.amount || 0).toLocaleString()}
//           </Text>
//           {!isFailed && (
//             <HugeiconsIcon
//               icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
//               size={scale(16)}
//               color={isCredit ? "green" : "red"}
//             />
//           )}
//         </View>
//         {selfLabel && (
//           <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
//             <Text style={{ fontSize: RFValue(10), color: "rgba(0, 0, 0, 0.46)", fontWeight: "400", marginRight: 4 }}>
//               {selfLabel}
//             </Text>
//             <Image source={selfIcon} style={{ width: scale(24), height: scale(24) }} />
//           </View>
//         )}
//         {isFailed && (
//           <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
//             <Text style={{ color: "red", fontSize: RFValue(10), fontWeight: "700", marginRight: 4 }}>
//               Failed
//             </Text>
//             <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
//           </View>
//         )}
//       </View>
//     </TouchableOpacity>
//   );
// }}
// />
// )}
//  </>
// )}
// </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: scale(18),
//  },
//   header: {
//       width: "100%",
//       flexDirection: "row",
//       justifyContent: "space-between",
//       alignItems: "center",
//       marginBottom: 15,
//       marginTop: Platform.OS === "ios" ? 10 : 5,
//       paddingHorizontal: 10,
//       paddingVertical: 10,
//       backgroundColor: "#fff",
  
//       ...Platform.select({
//         ios: {
//           shadowColor: "gray",
//           shadowOffset: { width: 0, height: 2 },
//           shadowOpacity: 0.05,
//           shadowRadius: 3,
//         },
//         android: {
//           elevation: 6,
//         },
//       }),
//     },
//   title: {
//     fontSize: moderateScale(24), 
//     fontWeight: "500",
//     color: "#C19945",
//   },
//   balanceCard: {
//     paddingTop: moderateScale(12),
//     paddingLeft: moderateScale(15),
//     paddingRight: moderateScale(15),
//     paddingBottom: moderateScale(35),
//     borderRadius: moderateScale(12),
//     marginBottom: verticalScale(3),
//     borderWidth: 1,
//     // backgroundColor:"rgba(199, 163, 72, 0.5)",
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     gap: verticalScale(1),
//   },
//   txnCard: {
//   flexDirection: "row",
//   backgroundColor: "white",
//   borderRadius: scale(12),
//   padding: scale(12),
//   marginBottom: verticalScale(12),
//   alignItems: "center",
//   borderColor: "rgba(193, 153, 69, 0.3)",
//   borderWidth: 1,
//   shadowRadius: 4,
// },
// txnLeftIconWrapper: {
//   width: scale(50),
//   height: scale(50),
//   borderRadius: scale(50),
//   backgroundColor: "rgba(193, 153, 69, 0.3)",
//   borderColor: "rgba(193, 153, 69, 0.3)",
//   borderWidth: 1,
//   justifyContent: "center",
//   alignItems: "center",
//   marginRight: scale(12),
// },
// txnIconBig: {
//   width: scale(34),
//   height: scale(34),
//   resizeMode: "contain",
// },
// txnDescription: {
//   fontSize: RFValue(12),
//   color: "rgba(0, 0, 0, 0.46)",
// },

//   balanceTitle: { fontSize: RFValue(14), color: "black", fontWeight: "600" },
//   balanceAmount: {
//   fontSize: RFValue(17), 
//   fontWeight: "500",
//     color: "black",
//     marginTop: verticalScale(6),
//   },
//   balanceGoal: {
//     fontSize: RFValue(17),
//     fontWeight: "400",
//     color: "#000",
//     marginTop: verticalScale(6),
//   },
//   sectionTitle: { fontSize: moderateScale(16), fontWeight: "500", color: "#000", letterSpacing: -0.5 },
//   sectionCount: { fontSize: RFValue(20), color: "#C7A348", fontWeight: "600" },
//   sectionTotal: { fontSize: RFValue(20), color: "#C7A348", opacity: 0.4, fontWeight: "600" },
//   potCard: {
//     backgroundColor: "#fff",
//     width: "48%",
//     padding: moderateScale(8),
//     borderRadius: moderateScale(12),
//     marginBottom: verticalScale(12),
//     borderWidth: 1,
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     gap:2
//   },
//   potnotyetCard: {
//     backgroundColor: "#fff",
//     width: "48%",
//     padding: moderateScale(26),
//     borderRadius: moderateScale(12),
//     marginBottom: verticalScale(12),
//     borderWidth: 1,
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     gap:2
//   },
//   potImage: { width: scale(40), height: scale(40), marginBottom: verticalScale(2) },
//   potTitle: { fontSize: RFValue(12), fontWeight: "500", color: "black", flexShrink: 1 },
//   potAmount: { fontSize: RFValue(11), fontWeight: "400", color: "#000" },
//   progress: { borderRadius: 5, height: scale(6), marginTop: verticalScale(6), backgroundColor: 'rgba(193, 153, 69, 0.3)', },
//   progressText: { fontSize: RFValue(9), color: "#C7A348", marginTop: verticalScale(4) },
//   iconWrapper: {
//     width: width / 6 - scale(14),
//     height: width / 6 - scale(14),
//     alignItems: "center",
//     justifyContent: "center",
//     borderRadius: 60,
//     borderWidth: 1,
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     // backgroundColor:'red'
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
//     paddingVertical: verticalScale(6),
//     shadowColor: "gray",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 3,
//     elevation: 8,
//   },
//   chooseHeader: {
//     width: "100%",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: verticalScale(10),
//     marginBottom: verticalScale(15),
//   },

//   addPot: { alignItems: "center", justifyContent: "center" },
//   plusimg:{ height: scale(40), width: scale(40) },
//   viewAll: { fontSize: moderateScale(12), fontWeight: "400", color: "black" },

//   sectionHeader:{ flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginTop:verticalScale(1),marginBottom:verticalScale(10),marginLeft:verticalScale(6) },
//   transactionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: verticalScale(10), borderBottomWidth: 0.5, borderBottomColor: "#eee" },
//   txnIcon: { width: scale(40), height: scale(40), marginRight: scale(10) },
//   txnTitle: { fontSize: RFValue(16), fontWeight: "600", color: "#000" },
//   txnDate: { fontSize: RFValue(11), color: "#888", marginTop: verticalScale(2) },
//   txnAmount: { fontSize: RFValue(14), fontWeight: "500", color:"black" },
//     txnAmountAED: { fontSize: RFValue(10), fontWeight: "600" },
//     notyetimg:{
//     width: scale(50),
//     height: scale(50),
//     resizeMode: "contain",
//   },
 
//     emptyTransactionsWrapper: {
//       alignItems: 'center',
//       marginTop: verticalScale(70),
//     },
//     emptyTransactionsText: {
//       fontSize: moderateScale(18),
//       fontWeight: "600",
//       color: "rgba(0, 0, 0, 0.46)",
//       marginTop: verticalScale(8),
//     },
// }); 

// export default Pot;









import React, { useContext, useEffect, useRef, useState } from "react";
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
  CancelCircleIcon
} from "@hugeicons/core-free-icons";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import notyetimg from "../../assets/notyet.png";

// Responsive
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

// Images
import potimg from "../../assets/addpotimages/potimg.png";
import plusimg from "../../assets/addpotimages/plus.png";
import carimg from "../../assets/addpotimages/carimg.png";
import Homeimg from "../../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import hajjimg from "../../assets/addpotimages/hajjimg.png";
import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
import Walletimg from "../../assets/addpotimages/Wallet.png"
import userimg from "../../assets/addpotimages/user.png"
import { data } from "autoprefixer";
import { AppContext } from "../ContextApi";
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
const {BACKEND_URL}=useContext(AppContext)
  // const icons = [aeroplaneimg, carimg, Homeimg, emergencyimg, hajjimg, eduactionimg];

  // Fetch wallets
  // Mapping of icon keys to images
 const normalizeIcon = (iconName) => {
  if (!iconName) return "";
  return iconName
    .trim()
    .toLowerCase()
    .replace(/\s/g, "")     // remove spaces
    .replace(/[0-9]/g, ""); // remove numbers like "2"
};

const iconMap = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  emergency: emergencyimg,
  hajj: hajjimg,
  house: Homeimg,
  education: eduactionimg,
  vacation: aeroplaneimg, // single base key is enough
  mainwallet:Walletimg,
  external: userimg,
  pot:potimg
};


// Fetch wallets
const fetchWallets = async () => {
  try {
    setLoading(true);
    const storedUser = await AsyncStorage.getItem("userData");
    const userData = storedUser ? JSON.parse(storedUser) : null;
    const uuid = userData?.uuid;

    if (!uuid) return alert("User not found. Please login again.");

    // const backendUrl =
    //   process.env.EXPO_PUBLIC_BACKEND_URL || "https://3e3caa0ca697.ngrok-free.app";

    const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
    });

    const data = await res.json();
    // console.log("Wallet API Response:", data);
//  Utility to normalize icon names from backend

    if (res.ok && data) {
      //  DEBUG HERE: Check what backend sends for w.icon
      data.subWallets.forEach((w) => {
        console.log("Backend Icon:", w.icon, "Normalized:", normalizeIcon(w.icon));
      });

      // Mapping pots with normalized icon
      const mappedPots = data.subWallets.map((w) => ({
        id: w.subWalletId,
        name: w.subWalletName,
        saved: w.balance,
        goal: w.targetBalance,
        progress: w.targetBalance > 0 ? w.balance / w.targetBalance : 0,
        img: iconMap[normalizeIcon(w.icon)] || iconMap.default,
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


// console.log(data);

  // Fetch transactions
const fetchTransactions = async () => {
  try {
    setTxnLoading(true);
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
        page: "0",
        size: "2",
        sortBy: "dateTime",
        sortDirection: "desc",
      }),
    });

    const data = await res.json();
    console.log("transactions response:", data);

    if (res.ok && data) {
      setTransactions(data.transactionHistory || []); // FIXED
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
        <View style={{paddingHorizontal: scale(12)}}>
        {pots.length === 0 ? (
  <>
    {/* Balance Card */}
    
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
            0.00
          </Text>
          <Text style={styles.balanceGoal}>
            <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "gray" }}>of AED</Text>{" "}
            0.00
          </Text>
        </View>
        <ProgressBar
          progress={0}
          color="#C7A348"
          style={{
            borderRadius: 5,
            height: scale(6),
            marginTop: 0,
            backgroundColor: "rgba(193, 153, 69, 0.3)",
          }}
        />
      </View>
    </View>

    {/* Total Pots */}
    <View style={styles.chooseHeader}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: scale(9) }}>
        <Text style={styles.sectionTitle}>Total Savings Pots</Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={styles.sectionCount}>0</Text>
          <Text style={styles.sectionTotal}>/ 20</Text>
        </View>
      </View>
    </View>

    {/* Empty Pots */}
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: verticalScale(15),
      }}
    >
      <View style={[styles.potnotyetCard, { alignItems: "center", justifyContent: "center" }]}>
        <View style={styles.iconWrapper}>
          <Image source={potimg} style={styles.potImage} />
        </View>
        <Text style={styles.potTitle}>No Pots Yet</Text>
      </View>

      <TouchableOpacity
        style={[styles.potnotyetCard, styles.addPot]}
        onPress={() => navigation.navigate("Addpot")}
      >
        <View style={styles.iconWrapper}>
          <Image source={plusimg} style={styles.plusimg} />
        </View>
        <Text style={{fontWeight:"800",color:"black",fontSize:scale(13)}}>Add Pot</Text>
      </TouchableOpacity>
    </View>

    {/* Transactions */}
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Pots Transaction</Text>
      <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
        <Text style={styles.viewAll}>View All</Text>
      </TouchableOpacity>
    </View>

    <View style={styles.emptyTransactionsWrapper}>
      <Image style={styles.notyetimg} source={notyetimg} />
      <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
    </View>
  </>
) : (
  <>
    
 

       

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
              
                {combinedBalance.toLocaleString("en-US")}
              </Text>
              <Text style={styles.balanceGoal}>
                <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "gray" }} >of AED</Text>{" "}
                 {/* <Text style={{ fontSize: RFValue(17), fontWeight: "500", color: "black" }}> */}
                {combinedGoal.toLocaleString("en-US")}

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
            <Text style={styles.sectionCount}>{pots.length}</Text><Text style={styles.sectionTotal}>/ 20</Text>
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
                flexShrink:0,
                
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
                        {item.saved.toLocaleString("en-US")}
                      </Text>
                      <Text style={styles.potAmount}>
                        {" "}
                        <Text className="text-xs font-bold text-gray-500">of AED</Text>{" "}
                        {item.goal.toLocaleString("en-US")}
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
{/* {console.log( '372', transactions)
} */}
   {/* Transactions */}
<View style={styles.sectionHeader}>
  <Text style={styles.sectionTitle}>Pot Transactions</Text>
  <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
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
  data={transactions.slice(0, 2)} // Show only first 2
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
    mainwallet: Walletimg,
    wallet: Walletimg,
    external: userimg,
    pot: potimg,
  };

  const getIcon = (name) => {
    if (!name) return potIcons.default;
    const key = name.toLowerCase().replace(/\s/g, "");
    return potIcons[key] || potIcons.default;
  };

  const externalIcon = getIcon(isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet);
  const selfIcon = getIcon(isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet);
  const isFailed = item.status === "FAILED";

  return (
    <TouchableOpacity
      style={styles.txnCard}
      onPress={() => {
        // Debug log
        console.log("Navigating to details with:", {
          status: item.status,
          sourceId: item.fromWalletId,
          targetId: item.toWalletId,
          transactionGroupId: item.transactionId,
        });
        navigation.navigate("TransactionDetailsScreen", {
          data: {
            name: externalLabel || "Unknown",
            walletId: item.toWalletId || item.fromWalletId,
            amount: item.amount,
            date: item.date,
            transactionGroupId: item.transactionId,
            sourceTransactionId: item.fromWalletId,
            targetTransactionId: item.toWalletId,
            // pass any other fields you need:
            uniqueReceipt: item.uniqueReceipt, // optional
          },
          pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
          status: isFailed ? "failed" : "success",
        });
      }}
    >
      {/* Left Icon */}
      <View style={styles.txnLeftIconWrapper}>
        <Image source={externalIcon} style={styles.txnIconBig} />
      </View>

      {/* Middle */}
      <View style={{ flex: 1 }}>
        <Text style={styles.txnDescription}>{topLine}</Text>
        <Text style={{ fontWeight: "700", fontSize: RFValue(12), color: "#333" }}>
          {externalLabel || "Unknown"}
        </Text>
        <Text style={styles.txnDate}>{item.date}</Text>
      </View>

      {/* Right */}
      <View style={{ alignItems: "flex-end" }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={styles.txnAmount}>
            <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
            {Number(item.amount || 0).toLocaleString("en-US")}
          </Text>
          {!isFailed && (
            <HugeiconsIcon
              icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
              size={scale(20)}
              color={isCredit ? "green" : "red"}
            />
          )}
        </View>
        {selfLabel && (
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
            <Text style={{ fontSize: RFValue(10), color: "rgba(0, 0, 0, 0.46)", fontWeight: "600", marginRight: 4 }}>
              {selfLabel}
            </Text>
            <Image source={selfIcon} style={{ width: scale(24), height: scale(24) }} />
          </View>
        )}
        {isFailed && (
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
            <Text style={{ color: "red", fontSize: RFValue(10), fontWeight: "700", marginRight: 4 }}>
              Failed
            </Text>
            <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}}


/>




 
)}

 </>
)}
</View>
      </ScrollView>
    </SafeAreaView>
  );
};

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: scale(18),
//  },
//   title: { fontSize: RFValue(20), fontWeight: "700", color: "#C7A348" },
//   balanceCard: {
//     paddingTop: moderateScale(8),
//     paddingLeft: moderateScale(15),
//     paddingRight: moderateScale(15),
//     paddingBottom: moderateScale(35),
//     borderRadius: moderateScale(12),
//     marginBottom: verticalScale(3),
//     borderWidth: 1,
//     // backgroundColor:"rgba(199, 163, 72, 0.5)",
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     gap: verticalScale(1),
//   },
//   txnCard: {
//   flexDirection: "row",
//   backgroundColor: "white",
//   borderRadius: scale(12),
//   padding: scale(12),
//   marginBottom: verticalScale(12),
//   alignItems: "center",
//   borderColor: "rgba(193, 153, 69, 0.3)",
//   borderWidth: 1,
//   shadowRadius: 4,
// },
// txnLeftIconWrapper: {
//   width: scale(50),
//   height: scale(50),
//   borderRadius: scale(50),
//   backgroundColor: "rgba(193, 153, 69, 0.3)",
//   borderColor: "rgba(193, 153, 69, 0.3)",
//   borderWidth: 1,
//   justifyContent: "center",
//   alignItems: "center",
//   marginRight: scale(12),
// },
// txnIconBig: {
//   width: scale(34),
//   height: scale(34),
//   resizeMode: "contain",
// },
// txnDescription: {
//   fontSize: RFValue(12),
//   color: "rgba(0, 0, 0, 0.46)",
// },

//   balanceTitle: { fontSize: RFValue(13), color: "black", fontWeight: "700" },
//   balanceAmount: {
//   fontSize: RFValue(17), 
//   fontWeight: "500",
//     color: "black",
//     marginTop: verticalScale(6),
//   },
//   balanceGoal: {
//     fontSize: RFValue(17),
//     fontWeight: "500",
//     color: "#000",
//     marginTop: verticalScale(6),
//   },
//   sectionTitle: { fontSize: RFValue(15), fontWeight: "700", color: "#000" },
//   sectionCount: { fontSize: RFValue(20), color: "#C7A348", fontWeight: "700" },
//   sectionTotal: { fontSize: RFValue(20), color: "#C7A348", opacity: 0.4, fontWeight: "700" },
//   potCard: {
//     backgroundColor: "#fff",
//     width: "48%",
//     padding: moderateScale(8),
//     borderRadius: moderateScale(12),
//     marginBottom: verticalScale(12),
//     borderWidth: 1,
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     gap:2
//   },
//   potnotyetCard: {
//     backgroundColor: "#fff",
//     width: "48%",
//     padding: moderateScale(26),
//     borderRadius: moderateScale(12),
//     marginBottom: verticalScale(12),
//     borderWidth: 1,
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     gap:2
//   },
//   potImage: { width: scale(40), height: scale(40), marginBottom: verticalScale(2) },
//   potTitle: { fontSize: RFValue(12), fontWeight: "800", color: "rgba(0, 0, 0, 0.46)", flexShrink: 1 },
//   potAmount: { fontSize: RFValue(10), fontWeight: "700", color: "#000" },
//   progress: { borderRadius: 5, height: scale(6), marginTop: verticalScale(6), backgroundColor: 'rgba(193, 153, 69, 0.3)', },
//   progressText: { fontSize: RFValue(9), color: "#C7A348", marginTop: verticalScale(4) },
//   iconWrapper: {
//     width: width / 6 - scale(14),
//     height: width / 6 - scale(14),
//     alignItems: "center",
//     justifyContent: "center",
//     borderRadius: 60,
//     borderWidth: 1,
//     borderColor: "rgba(199, 163, 72, 0.5)",
//     // backgroundColor:'red'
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
//     paddingVertical: verticalScale(6),
//     shadowColor: "gray",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 3,
//     elevation: 8,
//   },
//   chooseHeader: {
//     width: "100%",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: verticalScale(10),
//     marginBottom: verticalScale(15),
//   },

//   addPot: { alignItems: "center", justifyContent: "center" },
//   plusimg:{ height: scale(40), width: scale(40) },
//   viewAll: { fontSize: RFValue(15), fontWeight: "400", color: "black" },

//   sectionHeader:{ flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginTop:verticalScale(1),marginBottom:verticalScale(10),marginLeft:verticalScale(6) },
//   transactionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: verticalScale(10), borderBottomWidth: 0.5, borderBottomColor: "#eee" },
//   txnIcon: { width: scale(40), height: scale(40), marginRight: scale(10) },
//   txnTitle: { fontSize: RFValue(16), fontWeight: "600", color: "#000" },
//   txnDate: { fontSize: RFValue(11), color: "#888", marginTop: verticalScale(2) },
//   txnAmount: { fontSize: RFValue(14), fontWeight: "500", color:"black" },
//     txnAmountAED: { fontSize: RFValue(10), fontWeight: "600" },
//     notyetimg:{
//     width: scale(50),
//     height: scale(50),
//     resizeMode: "contain",
//   },
 
//     emptyTransactionsWrapper: {
//       alignItems: 'center',
//       marginTop: verticalScale(70),
//     },
//     emptyTransactionsText: {
//       fontSize: moderateScale(16),
//       fontWeight: "600",
//       color: "rgba(0, 0, 0, 0.46)",
//       marginTop: verticalScale(8),
//     },
// }); 

// export default Pot;


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff",
 },
  header: {
      width: "100%",
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 15,
      marginTop: Platform.OS === "ios" ? 10 : 5,
      paddingHorizontal: 10,
      paddingVertical: 10,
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
    fontSize: moderateScale(24), 
    fontWeight: "500",
    color: "#C19945",
  },
  balanceCard: {
    paddingTop: moderateScale(12),
    paddingLeft: moderateScale(15),
    paddingRight: moderateScale(15),
    paddingBottom: moderateScale(35),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(3),
    borderWidth: 1,
    // backgroundColor:"rgba(199, 163, 72, 0.5)",
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap: verticalScale(1),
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
  shadowRadius: 4,
},
txnLeftIconWrapper: {
  width: scale(50),
  height: scale(50),
  borderRadius: scale(50),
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
  fontSize: RFValue(12),
  color: "rgba(0, 0, 0, 0.46)",
},

  balanceTitle: { fontSize: RFValue(15), color: "black", fontWeight: "600" },
  balanceAmount: {
  fontSize: RFValue(18), 
  fontWeight: "500",
    color: "black",
    marginTop: verticalScale(6),
  },
  balanceGoal: {
    fontSize: RFValue(17),
    fontWeight: "400",
    color: "#000",
    marginTop: verticalScale(6),
  },
  sectionTitle: { fontSize: moderateScale(16), fontWeight: "500", color: "#000", letterSpacing: -0.5 },
  sectionCount: { fontSize: RFValue(20), color: "#C7A348", fontWeight: "600" },
  sectionTotal: { fontSize: RFValue(20), color: "#C7A348", opacity: 0.4, fontWeight: "600" },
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
  potnotyetCard: {
    backgroundColor: "#fff",
    width: "48%",
    padding: moderateScale(26),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap:2
  },
  potImage: { width: scale(40), height: scale(40), marginBottom: verticalScale(2) },
  potTitle: { fontSize: RFValue(12), fontWeight: "500", color: "black", flexShrink: 1 },
  potAmount: { fontSize: RFValue(11), fontWeight: "400", color: "#000" },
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
    marginBottom: verticalScale(8),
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
  viewAll: { fontSize: moderateScale(12), fontWeight: "400", color: "black" },

  sectionHeader:{ flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginTop:verticalScale(1),marginBottom:verticalScale(10),marginLeft:verticalScale(6) },
  transactionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: verticalScale(10), borderBottomWidth: 0.5, borderBottomColor: "#eee" },
  txnIcon: { width: scale(40), height: scale(40), marginRight: scale(10) },
  txnTitle: { fontSize: RFValue(16), fontWeight: "600", color: "#000" },
  txnDate: { fontSize: RFValue(11), color: "#888", marginTop: verticalScale(2) },
  txnAmount: { fontSize: RFValue(14), fontWeight: "500", color:"black" },
    txnAmountAED: { fontSize: RFValue(10), fontWeight: "600" },
    notyetimg:{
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
}); 

export default Pot;

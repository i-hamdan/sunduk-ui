// import React, { useCallback, useState } from "react";
// import { useFocusEffect, CommonActions } from "@react-navigation/native";
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   ScrollView,
//   TouchableOpacity,
//   Dimensions,
//   StatusBar,
//   Alert,
//   Platform,
//   Share,
// } from "react-native";
// import { HugeiconsIcon } from "@hugeicons/react-native";
// import {
//   NoteIcon,
//   ArrowUp02Icon,
//   ArrowDown02Icon,
//   MessageQuestionIcon,
//   ArrowDown01Icon,
//   ArrowUp01Icon,
//   ArrowLeft02Icon,
//   ArrowRight01Icon,
//   Copy02Icon,
//   CancelCircleIcon
// } from "@hugeicons/core-free-icons";

// import RNBlobUtil from "react-native-blob-util";

// import payagain from "../../assets/TransactionDetailimages/payagain.png";
// import ReceiptDownload from "../../assets/TransactionDetailimages/ReceiptDownload.png";
// import shareReceipt from "../../assets/TransactionDetailimages/shareReceipt.png";
// import viewHistory from "../../assets/TransactionDetailimages/viewHistory.png";
// import { RFValue } from "react-native-responsive-fontsize";

// const { width, height } = Dimensions.get("window");
// const scale = (size) => (width / 375) * size;
// const verticalScale = (size) => (height / 812) * size;
// const moderateScale = (size, factor = 0.5) =>
//   size + (scale(size) - size) * factor;

// export default function TransactionDetailsScreen({ route, navigation }) {
//   const { data, status } = route.params;
//   const cameFromHome = route.params?.cameFromHome;
//   const [showDetails, setShowDetails] = useState(false);

// console.log(data.moneytransfertype,'moneytransfertype')
  
  
//   useFocusEffect(
//     useCallback(() => {
//       return () => setShowDetails(false);
//     }, [])
//   );

//   const titleText =
//     status === "success" ? "Transaction Successful" : "Transaction Failed";
//   const headerColor = status === "success" ? "#2E7D32" : "#C62828";
//   const FailedTitle =
//     status === "success"
//       ? null
//       : "Note : No money has left your account for this payment.";


//   // ✅ Download Receipt Function
//   const downloadReceipt = async () => {
//     if (!data) {
//       Alert.alert("❌ Failed", "No transaction data found.");
//       return;
//     }

//     try {
//       const receiptContent = `
//         ===== Sunduk Pay Receipt =====

//         Transaction ID: ${data?.transactionGroupId || "N/A"}
//         Amount: AED ${data?.amount || "0.00"}
//         Date: ${data?.date || new Date().toLocaleDateString()}
//         Status: ${status?.toUpperCase() || "UNKNOWN"}

//         ==============================
//       `;

//       const fileName = `receipt_${data?.transactionGroupId || Date.now()}.txt`;

//       // ✅ Save in /Download (Android) or DocumentDir (iOS)
//       const path =
//         Platform.OS === "android"
//           ? `/storage/emulated/0/Download/${fileName}`
//           : `${RNBlobUtil.fs.dirs.DocumentDir}/${fileName}`;

//       await RNBlobUtil.fs.writeFile(path, receiptContent, "utf8");

//       Alert.alert("✅ Receipt Downloaded", `Saved to: ${path}`);
//     } catch (err) {
//       console.error("Download Error:", err);
//       Alert.alert("❌ Failed", "Could not download receipt.");
//     }
//   };

//   // ✅ Share Receipt Function
//   const shareReceiptFn = async () => {
//     if (!data) {
//       Alert.alert("❌ Failed", "No transaction data found.");
//       return;
//     }

//     try {
//       const receiptContent = `
//         ===== Sunduk Pay Receipt =====

//         Transaction ID: ${data?.transactionGroupId || "N/A"}
//         Amount: AED ${data?.amount || "0.00"}
//         Date: ${data?.date || new Date().toLocaleDateString()}
//         Status: ${status?.toUpperCase() || "UNKNOWN"}

//         ==============================
//       `;

//       await Share.share({
//         message: receiptContent, // 👈 This works for WhatsApp, Gmail, SMS, Telegram, etc.
//       });
//     } catch (error) {
//       console.error("Share Error:", error);
//       Alert.alert("❌ Failed", "Could not share receipt.");
//     }
//   };


//   return (
//     <ScrollView style={{ flex: 1, backgroundColor: "#f9f9f9" }}>
//       <StatusBar barStyle="light-content" backgroundColor={headerColor} />
//       {/* HEADER */}
//       <View style={[styles.headerBar, { backgroundColor: headerColor }]}>
//         <TouchableOpacity
//           onPress={() => {
//             if (cameFromHome) {
//               navigation.dispatch(
//                 CommonActions.navigate({
//                   name: "MainTabs",
//                   params: { screen: "Home" },
//                 })
//               );
//             } else {
//               navigation.goBack();
//             }
//           }}
//           style={styles.headerBackBtn}
//         >
//           <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} color="white" />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>{titleText}</Text>
//           <Text style={styles.headerDate}>{data?.date}</Text>
//         </View>
//         <View style={{ width: scale(25) }} />
//       </View>

//       <View style={styles.container}>
//         {/* MAIN CARD */}
//         <View style={styles.mainCard}>
//           {FailedTitle && (
//             <View style={styles.failedSection}>
//               <Text style={styles.failedText}>{FailedTitle}</Text>
//             </View>
//           )}

// {/* === RECEIVED FROM AND Paid To SECTION === */}
// <Text style={styles.paidToLabel}>
//   {data.moneytransfertype === "Received From" ? "Received from" : "Paid To"}
// </Text>

// <View style={styles.paidToRow}>
  
//   {/* Sender Icon */}
//   <View style={styles.iconCircleLg}>
//     <Image
//       source={
//         data?.leftsideImage
//           ? typeof data.leftsideImage === "string"
//             ? { uri: data.leftsideImage }
//             : data.leftsideImage
//           : require("../../assets/addpotimages/merchantlogo.png")
//       }
//       style={styles.iconImageLg}
//     />
//   </View>



//   <View style={{ flex: 1, marginRight: moderateScale(10) }}>
//     <Text style={styles.paidToId}>{data.leftsideId}</Text>
//     <Text style={styles.paidToName}>{data.leftsideLabel}</Text>
//     <Text style={styles.paidToId}>{data?.paymentMethod || "unknown"}</Text>
//   </View>


//   <View style={{ alignItems: "flex-end" }}>
//     <View style={{ flexDirection: "row", alignItems: "center" }}>
//       <Text style={styles.amount}><Text style={{fontSize: moderateScale(9), fontWeight: "500", color: "#000" }}>AED</Text> {data?.amount}</Text>
//       <HugeiconsIcon
//         icon={data.moneytransfertype === "Received From" ?ArrowDown02Icon:ArrowUp02Icon}
//         size={scale(16)}
//         color={data.moneytransfertype === "Received From" ?"green":"red"}
//         style={{ marginLeft: scale(4) }}
//       />
//     </View>
//     <View>
//     <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
//       <Text style={styles.walletText}>{data.rightsideLabel}</Text>
//       <Image style={styles.Image} source={data.rightsideImage} />
//     </View>
//     {status.toLowerCase() === "failed" && (
//            <View
//              style={{
//                color: "red",
//                fontSize: RFValue(10),
//                fontWeight: "700",
//                marginTop: 4,
//                flexDirection:"row",
//                gap:scale(4)
//              }}
//            >
//              <Text style={{
//                 color: "red", 
//                fontSize: RFValue(10),
//                fontWeight: "700",
//                marginTop: 4,
//                flexDirection:"row",
//                gap:scale(5)
//              }} >
//              Failed  
//              </Text>
//               <View style={{
//                color: "red",
//                fontSize: RFValue(10),
//                fontWeight: "700",
//                marginTop: 4,
//                flexDirection:"row",
//                gap:scale(5)
//              }}>
 
//             <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
//            </View>
//            </View>
          
//          )}
//     </View>
//   </View>
// </View>

// <View style={styles.separator} />

// {/* === PAYMENT DETAILS === */}
// <TouchableOpacity
//   style={[
//     styles.detailsToggle,
//     { borderBottomWidth: showDetails ? 0 : moderateScale(0.5) , borderColor: showDetails ? "transparent" : "#C199454D" },
//   ]}
//   onPress={() => setShowDetails(!showDetails)}
// >
//   <View style={{ flexDirection: "row", alignItems: "center" }}>
//     <HugeiconsIcon icon={NoteIcon} size={scale(20)} color="#000" />
//     <Text style={styles.detailsToggleText}>Payment Details</Text>
//   </View>
//   <HugeiconsIcon
//     icon={showDetails ? ArrowUp01Icon : ArrowDown01Icon}
//     size={scale(20)}
//     color="#000"
//   />
// </TouchableOpacity>

// {showDetails && (
//   <View style={styles.detailsBox}>
//     {/* Transaction Id */}
//     <View style={styles.detailRow}>
//       <View>
//         <Text style={styles.detailLabel}>Transaction Id</Text>
//         <Text style={[styles.detailValue, { width: scale(230) }]}>
//           {data?.transactionGroupId}
//         </Text>
//       </View>
//       <HugeiconsIcon icon={Copy02Icon} size={24} color="#000" />
//     </View>

//     {/* sent from and Credited To */}
//     <View style={styles.detailRow}>
//       <View>
//         <Text style={styles.detailLabel}>{data.moneytransfertype === "Received From" ?"Credited To":"Sent from"}</Text>
//         <View style={styles.sentFromRow}>
//           <View style={styles.iconcontainer}>
//             <Image source={data.rightsideImage} style={styles.Image} />
//           </View>
//           <View>
//             <Text style={[styles.detailValue, { fontWeight: "700" }]}>
//               {data.rightsideLabel}
//             </Text>
//             <Text style={[styles.detailLabel, { width: scale(230) }]}>
//               {data.rightsideId}
//             </Text>
//           </View>
//         </View>
//       </View>
//     </View>

//     {/* Unique Receipt */}
//     <View style={styles.detailRow}>
//       <View>
//         <Text style={styles.detailLabel}>Unique Transaction Receipt</Text>
//         <Text style={[styles.detailValue, { width: scale(230) }]}>
//           {data?.uniqueReceipt}
//         </Text>
//       </View>
//       <HugeiconsIcon icon={Copy02Icon} size={24} color="#000" />
//     </View>
//   </View>
// )}
//         </View>

//         {/* ACTION BUTTONS */}
//         <View style={styles.iconActionsRow}>
//           {[
//             { img: payagain, text: "Pay\nAgain", action: () => {}  } ,
//             { img: ReceiptDownload, text: "Receipt\nDownload", action: downloadReceipt },
//             { img: viewHistory, text: "View\nHistory", action: () => {} },
//             { img: shareReceipt, text: "Share\nReceipt", action: shareReceiptFn },
//           ].map((item, i) => (
//             <TouchableOpacity key={i} style={styles.iconActionBtn}>
//               <View style={styles.iconcontainer}>
//                 <Image source={item.img} style={styles.Image} />
//               </View>
//               <Text style={styles.iconActionText}>{item.text}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>

//         {/* SUPPORT */}
//         <TouchableOpacity style={styles.supportBtn}>
//           <HugeiconsIcon
//             icon={MessageQuestionIcon}
//             size={scale(22)}
//             color="#000"
//           />
//           <Text style={styles.supportBtnText}>Contact Sunduk Pay Support</Text>
//           <HugeiconsIcon icon={ArrowRight01Icon} size={scale(22)} color="#000" />
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     padding: moderateScale(16),
//     backgroundColor: "#fff",
//     minHeight: height,
//   },
//   headerBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     padding: moderateScale(12),
//     paddingTop: verticalScale(30),
//   },
//   headerCenter: { flex: 1, alignItems: "center" },
//   headerTitle: {
//     color: "#fff",
//     fontSize: moderateScale(18),
//     fontWeight: "600",
//   },
//   headerDate: { color: "#eee", fontSize: moderateScale(12) },
//   mainCard: {
//     borderWidth: moderateScale(1),
//     borderColor: "#C199454D",
//     borderRadius: moderateScale(12),
//     backgroundColor: "#fff",
//     paddingVertical: verticalScale(12),
//     paddingHorizontal: moderateScale(14),
//     marginVertical: verticalScale(16),
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 6,
//     elevation: 3,
//   },
//   failedSection: {
//     paddingVertical: verticalScale(10),
//     borderBottomWidth: moderateScale(1),
//     borderColor: "#C199454D",
//     marginBottom: verticalScale(8),
//   },
//   failedText: {
//     fontSize: moderateScale(14),
//     color: "black",
//     fontWeight: "600",
//     textAlign: "center",
//     paddingBottom: moderateScale(10),
//   },
//   paidToSection: { marginBottom: verticalScale(6) },
//   paidToLabel: { fontSize: moderateScale(13), color: "#777", marginBottom: 8 },
//   paidToRow: { flexDirection: "row", alignItems: "center" },
//   iconCircleLg: {
//     width: scale(48),
//     height: scale(48),
//     borderRadius: scale(24),
//     backgroundColor: "#EAD9B8",
//     alignItems: "center",
//     justifyContent: "center",
//     marginRight: moderateScale(10),
//   },
//   iconImageLg: { width: scale(34), height: scale(34), resizeMode: "contain" },
//   paidToName: {
//     fontSize: moderateScale(15),
//     fontWeight: "700",
//     color: "#000",
//   },
//   paidToId: { fontSize: moderateScale(12), color: "#999", marginTop: 2 },
//   amount: { fontSize: moderateScale(15), fontWeight: "700", color: "#000" },
//   walletText: { fontSize: moderateScale(11), color: "#777" },
//   failedTag: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 4,
//     gap: scale(4),
//   },
//   failedTagText: { color: "red", fontSize: RFValue(10), fontWeight: "700" },
//   separator: {
//     height: verticalScale(1),
//     backgroundColor: "#C199454D",
//     marginVertical: verticalScale(10),
//   },
//   detailsToggle: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: verticalScale(12),
//   },
//   detailsToggleText: {
//     fontSize: moderateScale(16),
//     fontWeight: "600",
//     color: "#333",
//     marginLeft: moderateScale(6),
//   },
//   detailsBox: {
//     marginTop: verticalScale(8),
//     borderBottomWidth: moderateScale(0.5),
//     borderColor: "#C199454D",
//   },
//   detailRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: verticalScale(6),
//   },
//   detailLabel: { fontSize: moderateScale(13), color: "#777" },
//   detailValue: { fontSize: moderateScale(14), fontWeight: "600", color: "#000" },
//   sentFromRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: moderateScale(10),
//     marginTop: verticalScale(12),
//     marginBottom: verticalScale(16),
//   },
//   iconActionsRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     marginBottom: verticalScale(18),
//   },
//   iconActionBtn: { alignItems: "center", width: scale(70) },
//   iconcontainer: {
//     backgroundColor: "#EAD9B8",
//     width: scale(44),
//     height: scale(44),
//     borderRadius: scale(22),
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   Image: { width: scale(30), height: scale(30), resizeMode: "contain" },
//   iconActionText: {
//     fontSize: moderateScale(12),
//     color: "#444",
//     textAlign: "center",
//     marginTop: verticalScale(4),
//   },
//   supportBtn: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: moderateScale(1),
//     borderColor: "#C199454D",
//     padding: moderateScale(12),
//     borderRadius: moderateScale(10),
//     backgroundColor: "#fafafa",
//   },
//   supportBtnText: {
//     fontSize: moderateScale(14),
//     fontWeight: "500",
//     color: "#333",
//   },
// });








import React, { useCallback, useState } from "react";
import { useFocusEffect, CommonActions } from "@react-navigation/native";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
  Platform,
  Share,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  NoteIcon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  MessageQuestionIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  Copy02Icon,
  CancelCircleIcon,
} from "@hugeicons/core-free-icons";

import RNBlobUtil from "react-native-blob-util";

import payagain from "../../assets/TransactionDetailimages/payagain.png";
import ReceiptDownload from "../../assets/TransactionDetailimages/ReceiptDownload.png";
import shareReceipt from "../../assets/TransactionDetailimages/shareReceipt.png";
import viewHistory from "../../assets/TransactionDetailimages/viewHistory.png";
import { RFValue } from "react-native-responsive-fontsize";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export default function TransactionDetailsScreen({ route, navigation }) {
  const { data, status } = route.params;
  const cameFromHome = route.params?.cameFromHome;
  const [showDetails, setShowDetails] = useState(false);

  console.log(data.moneytransfertype, "moneytransfertype");

  useFocusEffect(
    useCallback(() => {
      return () => setShowDetails(false);
    }, [])
  );

  const titleText =
    status === "success" ? "Transaction Successful" : "Transaction Failed";
  const headerColor = status === "success" ? "#2E7D32" : "#C62828";
  const FailedTitle =
    status === "success"
      ? null
      : "Note : No money has left your account for this payment.";

  // ✅ Download Receipt Function
  const downloadReceipt = async () => {
    if (!data) {
      Alert.alert("❌ Failed", "No transaction data found.");
      return;
    }

    try {
      const receiptContent = `
        ===== Sunduk Pay Receipt =====

        Transaction ID: ${data?.transactionGroupId || "N/A"}
        Amount: AED ${data?.amount || "0.00"}
        Date: ${data?.date || new Date().toLocaleDateString()}
        Status: ${status?.toUpperCase() || "UNKNOWN"}

        ==============================
      `;

      const fileName = `receipt_${data?.transactionGroupId || Date.now()}.txt`;

      // ✅ Save in /Download (Android) or DocumentDir (iOS)
      const path =
        Platform.OS === "android"
          ? `/storage/emulated/0/Download/${fileName}`
          : `${RNBlobUtil.fs.dirs.DocumentDir}/${fileName}`;

      await RNBlobUtil.fs.writeFile(path, receiptContent, "utf8");

      Alert.alert("✅ Receipt Downloaded", `Saved to: ${path}`);
    } catch (err) {
      console.error("Download Error:", err);
      Alert.alert("❌ Failed", "Could not download receipt.");
    }
  };

  // ✅ Share Receipt Function
  const shareReceiptFn = async () => {
    if (!data) {
      Alert.alert("❌ Failed", "No transaction data found.");
      return;
    }

    try {
      const receiptContent = `
        ===== Sunduk Pay Receipt =====

        Transaction ID: ${data?.transactionGroupId || "N/A"}
        Amount: AED ${data?.amount || "0.00"}
        Date: ${data?.date || new Date().toLocaleDateString()}
        Status: ${status?.toUpperCase() || "UNKNOWN"}

        ==============================
      `;

      await Share.share({
        message: receiptContent, // 👈 Works for WhatsApp, Gmail, SMS, Telegram, etc.
      });
    } catch (error) {
      console.error("Share Error:", error);
      Alert.alert("❌ Failed", "Could not share receipt.");
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f9f9f9" }}>
      <StatusBar barStyle="light-content" backgroundColor={headerColor} />
      {/* HEADER */}
      <View style={[styles.headerBar, { backgroundColor: headerColor }]}>
        <TouchableOpacity
          onPress={() => {
            if (cameFromHome) {
              navigation.dispatch(
                CommonActions.navigate({
                  name: "MainTabs",
                  params: { screen: "Home" },
                })
              );
            } else {
              navigation.goBack();
            }
          }}
          style={styles.headerBackBtn}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} color="white" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{titleText}</Text>
          <Text style={styles.headerDate}>{data?.date}</Text>
        </View>
        <View style={{ width: scale(25) }} />
      </View>

      <View style={styles.container}>
        {/* MAIN CARD */}
        <View style={styles.mainCard}>
          {FailedTitle && (
            <View style={styles.failedSection}>
              <Text style={styles.failedText}>{FailedTitle}</Text>
            </View>
          )}

          {/* === RECEIVED FROM AND Paid To SECTION === */}
          <Text style={styles.paidToLabel}>
            {data.moneytransfertype === "Received From"
              ? "Received from"
              : "Paid To"}
          </Text>

          <View style={styles.paidToRow}>
            {/* Sender Icon */}
            <View style={styles.iconCircleLg}>
              <Image
                source={
                  data?.leftsideImage
                    ? typeof data.leftsideImage === "string"
                      ? { uri: data.leftsideImage }
                      : data.leftsideImage
                    : require("../../assets/addpotimages/merchantlogo.png")
                }
                style={styles.iconImageLg}
              />
            </View>

            <View style={{ flex: 1, marginRight: moderateScale(28) }}>
              <Text style={styles.paidToId}>{data.leftsideId}</Text>
              <Text style={styles.paidToName}>{data.leftsideLabel}</Text>
              <Text style={styles.paidToId}>
                {data?.paymentMethod || "unknown"}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.amount}>
                  <Text
                    style={{
                      fontSize: moderateScale(9),
                      fontWeight: "500",
                      color: "#000",
                    }}
                  >
                    AED
                  </Text>{" "}
                  {data?.amount}
                </Text>
                <HugeiconsIcon
                  icon={
                    data.moneytransfertype === "Received From"
                      ? ArrowDown02Icon
                      : ArrowUp02Icon
                  }
                  size={scale(16)}
                  color={
                    data.moneytransfertype === "Received From" ? "green" : "red"
                  }
                  style={{ marginLeft: scale(4) }}
                />
              </View>
              <View>
                <View
                  style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
                >
                  <Text style={styles.walletText}>{data.rightsideLabel}</Text>
                  <Image style={styles.Image} source={data.rightsideImage} />
                </View>
                {status.toLowerCase() === "failed" && (
                  <View style={styles.failedTag}>
                    <Text style={styles.failedTagText}>Failed</Text>
                    <HugeiconsIcon
                      icon={CancelCircleIcon}
                      size={scale(16)}
                      color="red"
                    />
                  </View>
                )}
              </View>
            </View>
          </View>

          <View style={styles.separator} />

          {/* === PAYMENT DETAILS === */}
          <TouchableOpacity
            style={[
              styles.detailsToggle,
              {
                borderBottomWidth: showDetails ? 0 : moderateScale(0.5),
                borderColor: showDetails ? "transparent" : "#C199454D",
              },
            ]}
            onPress={() => setShowDetails(!showDetails)}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <HugeiconsIcon icon={NoteIcon} size={scale(20)} color="#000" />
              <Text style={styles.detailsToggleText}>Payment Details</Text>
            </View>
            <HugeiconsIcon
              icon={showDetails ? ArrowUp01Icon : ArrowDown01Icon}
              size={scale(20)}
              color="#000"
            />
          </TouchableOpacity>

          {showDetails && (
            <View style={styles.detailsBox}>
              {/* Transaction Id */}
              <View style={styles.detailRow}>
                <View>
                  <Text style={styles.detailLabel}>Transaction Id</Text>
                  <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data?.transactionGroupId}
                  </Text>
                </View>
                <HugeiconsIcon icon={Copy02Icon} size={24} color="#000" />
              </View>

              {/* sent from and Credited To */}
              <View style={styles.detailRow}>
                <View>
                  <Text style={styles.detailLabel}>
                    {data.moneytransfertype === "Received From"
                      ? "Credited To"
                      : "Sent from"}
                  </Text>
                  <View style={styles.sentFromRow}>
                    <View style={styles.iconcontainer}>
                      <Image source={data.rightsideImage} style={styles.Image} />
                    </View>
                    <View>
                      <Text
                        style={[styles.detailValue, { fontWeight: "700" }]}
                      >
                        {data.rightsideLabel}
                      </Text>
                      <Text style={[styles.detailLabel, { width: scale(230) }]}>
                        {data.rightsideId}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Unique Receipt */}
              <View style={styles.detailRow}>
                <View>
                  <Text style={styles.detailLabel}>
                    Unique Transaction Receipt
                  </Text>
                  <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data?.uniqueReceipt}
                  </Text>
                </View>
                <HugeiconsIcon icon={Copy02Icon} size={24} color="#000" />
              </View>
            </View>
          )}
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.iconActionsRow}>
          {[
            { img: payagain, text: "Pay\nAgain", action: () => {} },
            {
              img: ReceiptDownload,
              text: "Receipt\nDownload",
              action: downloadReceipt,
            },
            { img: viewHistory, text: "View\nHistory", action: () => {} },
            { img: shareReceipt, text: "Share\nReceipt", action: shareReceiptFn },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.iconActionBtn}
              onPress={item.action} // ✅ wired actions here
            >
              <View style={styles.iconcontainer}>
                <Image source={item.img} style={styles.Image} />
              </View>
              <Text style={styles.iconActionText}>{item.text}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SUPPORT */}
        <TouchableOpacity style={styles.supportBtn}>
          <HugeiconsIcon
            icon={MessageQuestionIcon}
            size={scale(22)}
            color="#000"
          />
          <Text style={styles.supportBtnText}>Contact Sunduk Pay Support</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={scale(22)} color="#000" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: moderateScale(16),
    backgroundColor: "#fff",
    minHeight: height,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: moderateScale(12),
    paddingTop: verticalScale(30),
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: {
    color: "#fff",
    fontSize: moderateScale(18),
    fontWeight: "600",
  },
  headerDate: { color: "#eee", fontSize: moderateScale(12) },
  mainCard: {
    borderWidth: moderateScale(1),
    borderColor: "#C199454D",
    borderRadius: moderateScale(12),
    backgroundColor: "#fff",
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(14),
    marginVertical: verticalScale(16),
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  failedSection: {
    paddingVertical: verticalScale(10),
    borderBottomWidth: moderateScale(1),
    borderColor: "#C199454D",
    marginBottom: verticalScale(8),
  },
  failedText: {
    fontSize: moderateScale(14),
    color: "black",
    fontWeight: "600",
    textAlign: "center",
    paddingBottom: moderateScale(10),
  },
  paidToSection: { marginBottom: verticalScale(6) },
  paidToLabel: { fontSize: moderateScale(13), color: "#777", marginBottom: 8 },
  paidToRow: { flexDirection: "row", alignItems: "center" },
  iconCircleLg: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: "#EAD9B8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: moderateScale(10),
  },
  iconImageLg: { width: scale(34), height: scale(34), resizeMode: "contain" },
  paidToName: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#000",
  },
  paidToId: { fontSize: moderateScale(12), color: "#999", marginTop: 2 },
  amount: { fontSize: moderateScale(15), fontWeight: "700", color: "#000" },
  walletText: { fontSize: moderateScale(11), color: "#777" },
  failedTag: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: scale(4),
    justifyContent: "flex-end",
  },
  failedTagText: { color: "red", fontSize: RFValue(10), fontWeight: "700" },
  separator: {
    height: verticalScale(1),
    backgroundColor: "#C199454D",
    marginVertical: verticalScale(10),
  },
  detailsToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: verticalScale(12),
  },
  detailsToggleText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
    marginLeft: moderateScale(6),
  },
  detailsBox: {
    marginTop: verticalScale(8),
    borderBottomWidth: moderateScale(0.5),
    borderColor: "#C199454D",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: verticalScale(6),
  },
  detailLabel: { fontSize: moderateScale(13), color: "#777" },
  detailValue: { fontSize: moderateScale(14), fontWeight: "600", color: "#000" },
  sentFromRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(10),
    marginTop: verticalScale(12),
    marginBottom: verticalScale(16),
  },
  iconActionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: verticalScale(18),
  },
  iconActionBtn: { alignItems: "center", width: scale(70) },
  iconcontainer: {
    backgroundColor: "#EAD9B8",
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    alignItems: "center",
    justifyContent: "center",
  },
  Image: { width: scale(30), height: scale(30), resizeMode: "contain" },
  iconActionText: {
    fontSize: moderateScale(12),
    color: "#444",
    textAlign: "center",
    marginTop: verticalScale(4),
  },
  supportBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: moderateScale(1),
    borderColor: "#C199454D",
    padding: moderateScale(12),
    borderRadius: moderateScale(10),
    backgroundColor: "#fafafa",
  },
  supportBtnText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
  },
});

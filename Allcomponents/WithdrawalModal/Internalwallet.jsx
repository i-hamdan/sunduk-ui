// import React, { useContext, useState } from "react";
// import { 
//   View, Text, Modal, TouchableOpacity, Image, 
//   TextInput, StyleSheet, ScrollView, Alert 
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import wallet from "../../assets/addpotimages/Wallet.png";
// import { AppContext } from "../ContextApi";
// import { SafeAreaView } from "react-native-safe-area-context";

// const Internalwallet = ({ visible, onClose, pot }) => {
//    const {showSuccess,showFailed,BACKEND_URL} = useContext(AppContext); 
//   const [amount, setAmount] = useState("");
//   const [remark, setRemark] = useState("");
//   const [isTransferring, setIsTransferring] = useState(false);
//   const [mainWalletBalance, setMainWalletBalance] = useState(0);


//   const handleTransfer = async () => {
//     if (!amount || parseFloat(amount) <= 0) {
//       Alert.alert("Error", "Please enter a valid amount");
//       return;
//     }

//     const transferAmount = parseFloat(amount);
//     const availableBalance = parseFloat(pot.saved) || 0;

//     if (transferAmount > availableBalance) {
//            showFailed({
//              amount: transferAmount,
//              walletId: pot.id,
//              name: pot.name,
//              img: pot.img,
//              date: formatDate(new Date()), 
//              message: "Transfer failed",
//               transactionGroupId:"",
//               moneytransfertype: "Payment To",
//               paymentMethod: "Internal",
//               // target
//               leftsideLabel: "My Wallet", 
//               leftsideImage: wallet,
//               leftsideId: pot.mainWalletId,
//               // source
//               rightsideLabel: pot.name,  
//               rightsideImage: pot.img,
//               rightsideId: pot.id,
//            });
//            resetModal();
//   return;
//     }
    
//     setIsTransferring(true);

//     try {
//       const storedUser = await AsyncStorage.getItem("userData");
//       const userData = storedUser ? JSON.parse(storedUser) : null;
//       const uuid = userData?.uuid;

//       if (!uuid) {
//         Alert.alert("Error", "User not found. Please login again.");
//         setIsTransferring(false);
//         return;
//       }

   
//       // Main Wallet transfer API
//       const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "ngrok-skip-browser-warning": "true",
//         }, 
//         credentials: "include",
//         body: JSON.stringify({
//           requestType: "TRANSFER_MONEY",
//           uuid: uuid,
//           sourceWalletId: pot.id,      // pot se transfer hoga
//           targetWalletId: pot.mainWalletId, // backend ye expect kar raha hai
//           amount: transferAmount,
//           remark: remark || `Withdrawal from ${pot.name} to Main Wallet`,
//         }),
//       });

//       const data = await response.json();

//     // Extract IDs from backend response
//     const {
//       transactionGroupId,
//       sourceTransactionId,
//       targetTransactionId,
//     } = data;

// console.log("Wallet transfer response:", data);
// console.log("Response status:", response.status);
// console.log("Response OK?:", response.ok);
// console.log("API response data:", data);
//       if (response.ok && (data.success || data.status === "SUCCESS")) {
//                 showSuccess({
//                  amount: transferAmount,
//                  walletId: pot.id,
//                  name: pot.name,
//                  img: pot.img,
//                  date: formatDate(new Date()),   // 👈 use formatted date
//                   transactionGroupId,
//                   moneytransfertype: "Payment To",
//                   paymentMethod: "Internal",
//                   // target
//                   leftsideLabel: "My Wallet", 
//                   leftsideImage: wallet,
//                   leftsideId: pot.mainWalletId,
//                   // source
//                   rightsideLabel: pot.name,  
//                   rightsideImage: pot.img,
//                   rightsideId: pot.id,
//                });
//                handleClose();
//       } else {
//            showFailed({
//              amount: transferAmount,
//              walletId: pot.id,
//              name: pot.name,
//              img: pot.img,
//              date: formatDate(new Date()), 
//              message: data.message || "Transfer failed",
//               transactionGroupId,
//               moneytransfertype: "Payment To",
//               paymentMethod: "Internal",
//               // target
//               leftsideLabel: "My Wallet", 
//               leftsideImage: wallet,
//               leftsideId: pot.mainWalletId,
//               // source
//               rightsideLabel: pot.name,  
//               rightsideImage: pot.img,
//               rightsideId: pot.id,
//            });
//            resetModal();
//       }
//     } catch (error) {
//       console.error("Transfer error:", error);
//       Alert.alert("Error", "Network error. Please check your connection and try again.");
//       // if (onReject) onReject(error);
//     } finally {
//       setIsTransferring(false);
//     } 
//   };

// // new formatDate helper (better)

// function padZero(n) {
//   return n < 10 ? `0${n}` : `${n}`;
// }

// const formatDate = (dateInput) => {
//   const d = typeof dateInput === "string" || typeof dateInput === "number"
//     ? new Date(dateInput)
//     : dateInput;

//   if (!(d instanceof Date) || isNaN(d.getTime())) {
//     return "";
//   }

//   const day = d.getDate();
//   const monthIndex = d.getMonth(); // 0-11
//   const year = d.getFullYear();

//   const hour = d.getHours();
//   const minute = d.getMinutes();

//   // Month names array
//   const monthNames = [
//     "January","February","March","April","May","June",
//     "July","August","September","October","November","December"
//   ];

//   const monthName = monthNames[monthIndex];

//   // Convert to 12‐hour with AM/PM
//   const hour12 = hour % 12 === 0 ? 12 : hour % 12;
//   const ampm = hour >= 12 ? "PM" : "AM";
//   const minuteP = padZero(minute);

//   return `${day} ${monthName} ${year} at ${hour12}:${minuteP} ${ampm}`;
// };


//   const resetModal = () => {
//     setAmount("");
//     setRemark("");
//   };

//   const handleClose = () => {
//     resetModal();
//     onClose();
//   };

//   React.useEffect(() => {
//     const fetchWalletBalance = async () => {
//       try {
//         const storedUser = await AsyncStorage.getItem("userData");
//         const userData = storedUser ? JSON.parse(storedUser) : null;
//         const uuid = userData?.uuid;
//         if (!uuid) return;

//         const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           credentials: "include",
//           body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
//         });
//         const data = await res.json();
//         if (res.ok && data && data.balance) {
//           setMainWalletBalance(data.balance);
//         } else {
//           setMainWalletBalance(0);
//         }
//       } catch (error) {
//         console.error("Failed to fetch wallet balance", error);
//         setMainWalletBalance(0);
//       }
//     };

//     if (visible) {
//       fetchWalletBalance();
//     }
//   }, [visible, BACKEND_URL]);



//   return (
//     <SafeAreaView>
//       <Modal
//         transparent
//         visible={visible}
//         animationType="slide"
//         onRequestClose={() => onClose()}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             {/* Header */}
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Send Money</Text>
//               <TouchableOpacity onPress={() => onClose()}>
//                 <Text style={styles.closeBtn}>✕</Text>
//               </TouchableOpacity>
//             </View>

//             {/* From → To Section */}
//             <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
//               {/* From Pot */}
//               <View style={styles.fromToBox}>
//                 <Text style={styles.smallLabel}>From</Text>
//                 <View style={styles.walletBox}>
//                   <Image source={pot.img} style={styles.walletIcon} />
//                   <View>
//                     <Text style={styles.walletName}>{pot.name}</Text>
//                     <Text style={styles.walletBalance}>
//                       <Text style={styles.AEDstyle}>AED </Text>
//                       {Number(pot.saved || 0).toLocaleString()}
//                     </Text>
//                   </View>
//                 </View>
//               </View>

//               {/* To Wallet */}
//               <View style={styles.fromToBox}>
//                 <Text style={styles.smallLabel}>To</Text>
//                 <View style={styles.walletBox}>
//                   <Image source={wallet} style={styles.walletIcon} />
//                   <View>
//                     <Text style={styles.walletName}>My Wallet</Text>
//                     <Text style={styles.walletBalance}>
//                       <Text style={styles.AEDstyle}>AED </Text>
//                       {Number(mainWalletBalance || 0).toLocaleString()}
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//             </View>

//             {/* Amount Input */}
//             <Text style={{ fontWeight: '500' , color: 'black' }}>Amount</Text>
//             <TextInput
//               disableFullscreenUI={true}
//               placeholder="Enter your amount"
//               style={styles.amountInput}
//               keyboardType="numeric"
//               value={amount}
//               onChangeText={setAmount}
//               editable={!isTransferring}
//               placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
//             />

//             {/* Remark */}
//             <Text style={{ fontWeight: '500' , color: 'black'}}>Remark</Text>
//             <TextInput
//               disableFullscreenUI={true}
//               placeholder="Enter your remark"
//               style={styles.amountInput}
//               value={remark}
//               onChangeText={setRemark}
//               editable={!isTransferring}
//               placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
//             />

//             {/* Transfer Button */}
//             <TouchableOpacity
//               style={[styles.transferBtn, { opacity: isTransferring ? 0.6 : 1 }]}
//               onPress={handleTransfer}
//               disabled={isTransferring}
//             >
//               <Text style={styles.transferBtnText}>
//                 {isTransferring ? "Transferring..." : "Transfer"}
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
      
//     </SafeAreaView>
//   );
// };

// export default Internalwallet;

// const styles = StyleSheet.create({
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     width: "95%",
//     maxHeight: '90%',
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 20,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 15,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "600",
//     color: "black",
//   },
//   closeBtn: {
//     fontSize: 24,
//     fontWeight: "700",
//     color: "red",
//   },
//   fromToBox: {
//     flex: 1,
//     marginHorizontal: 5,
//     borderWidth: 1,
//     borderColor: "rgba(193, 153, 69, 0.3)",
//     borderRadius: 10,
//     padding: 10,
//   },
//   smallLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#444",
//   },
//   walletBox: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   walletIcon: {
//     width: 35,
//     height: 35,
//     resizeMode: "contain",
//     marginRight: 8,
//   },
//   walletName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#000",
//   },
//   walletBalance: {
//     fontSize: 12,
//     color: "#C19945",
//   },
//   AEDstyle: {
//     fontSize: 9,
//     color: "#666",
//   },
//   amountInput: {
//     borderWidth: 1,
//     borderColor: "rgba(193, 153, 69, 0.5)",
//     borderRadius: 10,
//     padding: 12,
//     marginBottom: 20,
//     fontSize: 14,
//     paddingHorizontal: 20,
//     color:"#C19945"
//   },
//   transferBtn: {
//     backgroundColor: "#C19945",
//     paddingVertical: 12,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   transferBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 16,
//   },
// });







import React, { useContext, useState, useEffect } from "react";
import { 
  View, Text, Modal, TouchableOpacity, Image, 
  TextInput, StyleSheet, Alert 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import wallet from "../../assets/addpotimages/Wallet.png";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

const Internalwallet = ({ visible, onClose, pot }) => {
  const { showSuccess, showFailed, BACKEND_URL } = useContext(AppContext); 
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [mainWalletBalance, setMainWalletBalance] = useState(0);

  const handleTransfer = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const transferAmount = parseFloat(amount);
    const availableBalance = parseFloat(pot.saved) || 0;

    if (transferAmount > availableBalance) {
      showFailed({
        amount: transferAmount,
        walletId: pot.id,
        name: pot.name,
        img: pot.img,
        date: formatDate(new Date()), 
        message: "Transfer failed",
        transactionGroupId:"",
        moneytransfertype: "Payment To",
        paymentMethod: "Internal",
        leftsideLabel: "My Wallet", 
        leftsideImage: wallet,
        leftsideId: pot.mainWalletId,
        rightsideLabel: pot.name,  
        rightsideImage: pot.img,
        rightsideId: pot.id,
      });
      resetModal();
      return;
    }
    
    setIsTransferring(true);

    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        setIsTransferring(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        }, 
        credentials: "include",
        body: JSON.stringify({
          requestType: "TRANSFER_MONEY",
          uuid: uuid,
          sourceWalletId: pot.id,
          targetWalletId: pot.mainWalletId,
          amount: transferAmount,
          remark: remark || `Withdrawal from ${pot.name} to Main Wallet`,
        }),
      });

      const data = await response.json();
      const { transactionGroupId } = data;

      if (response.ok && (data.success || data.status === "SUCCESS")) {
        showSuccess({
          amount: transferAmount,
          walletId: pot.id,
          name: pot.name,
          img: pot.img,
          date: formatDate(new Date()),
          transactionGroupId,
          moneytransfertype: "Payment To",
          paymentMethod: "Internal",
          leftsideLabel: "My Wallet", 
          leftsideImage: wallet,
          leftsideId: pot.mainWalletId,
          rightsideLabel: pot.name,  
          rightsideImage: pot.img,
          rightsideId: pot.id,
        });
        handleClose();
      } else {
        showFailed({
          amount: transferAmount,
          walletId: pot.id,
          name: pot.name,
          img: pot.img,
          date: formatDate(new Date()), 
          message: data.message || "Transfer failed",
          transactionGroupId,
          moneytransfertype: "Payment To",
          paymentMethod: "Internal",
          leftsideLabel: "My Wallet", 
          leftsideImage: wallet,
          leftsideId: pot.mainWalletId,
          rightsideLabel: pot.name,  
          rightsideImage: pot.img,
          rightsideId: pot.id,
        });
        resetModal();
      }
    } catch (error) {
      console.error("Transfer error:", error);
      Alert.alert("Error", "Network error. Please check your connection and try again.");
    } finally {
      setIsTransferring(false);
    } 
  };

  function padZero(n) {
    return n < 10 ? `0${n}` : `${n}`;
  }

  const formatDate = (dateInput) => {
    const d = new Date(dateInput);
    if (!(d instanceof Date) || isNaN(d.getTime())) return "";
    const day = d.getDate();
    const monthNames = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];
    const monthName = monthNames[d.getMonth()];
    const year = d.getFullYear();
    const hour = d.getHours();
    const minute = d.getMinutes();
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const ampm = hour >= 12 ? "PM" : "AM";
    return `${day} ${monthName} ${year} at ${hour12}:${padZero(minute)} ${ampm}`;
  };

  const resetModal = () => {
    setAmount("");
    setRemark("");
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  useEffect(() => {
    const fetchWalletBalance = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("userData");
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const uuid = userData?.uuid;
        if (!uuid) return;

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
        });
        const data = await res.json();
        if (res.ok && data && data.balance) {
          setMainWalletBalance(data.balance);
        } else {
          setMainWalletBalance(0);
        }
      } catch (error) {
        console.error("Failed to fetch wallet balance", error);
        setMainWalletBalance(0);
      }
    };

    if (visible) {
      fetchWalletBalance();
    }
  }, [visible, BACKEND_URL]);

  return (
    <SafeAreaView>
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={() => onClose()}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money</Text>
              <TouchableOpacity onPress={() => onClose()}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To */}
            <View style={styles.fromToRow}>
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={pot.img} style={styles.walletIcon} />
                  <View>
                    <Text 
                      style={styles.walletName}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {pot.name}
                    </Text>
                    <Text 
                      style={styles.walletBalance}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      <Text style={styles.AEDstyle}>AED </Text>
                      {Number(pot.saved || 0).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>To</Text>
                <View style={styles.walletBox}>
                  <Image source={wallet} style={styles.walletIcon} />
                  <View>
                    <Text 
                      style={styles.walletName}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      My Wallet
                    </Text>
                    <Text 
                      style={styles.walletBalance}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      <Text style={styles.AEDstyle}>AED </Text>
                      {Number(mainWalletBalance || 0).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Amount */}
            <Text style={styles.inputLabel}>Amount</Text>
            <TextInput
              disableFullscreenUI
              placeholder="Enter your amount"
              style={styles.amountInput}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              editable={!isTransferring}
              placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
            />

            {/* Remark */}
            <Text style={styles.inputLabel}>Remark</Text>
            <TextInput
              disableFullscreenUI
              placeholder="Enter your remark"
              style={styles.amountInput}
              value={remark}
              onChangeText={setRemark}
              editable={!isTransferring}
              placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
            />

            {/* Transfer Btn */}
            <TouchableOpacity
              style={[styles.transferBtn, { opacity: isTransferring ? 0.6 : 1 }]}
              onPress={handleTransfer}
              disabled={isTransferring}
            >
              <Text style={styles.transferBtnText}>
                {isTransferring ? "Transferring..." : "Transfer"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Internalwallet;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(15),
  },
  modalTitle: {
    fontSize: scale(18),
    fontWeight: "600",
    color: "black",
  },
  closeBtn: {
    fontSize: scale(24),
    fontWeight: "700",
    color: "red",
  },
  fromToRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(20),
  },
  fromToBox: {
    flex: 1,
    marginHorizontal: scale(5),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
  },
  smallLabel: {
    fontSize: scale(13),
    fontWeight: "600",
    color: "#444",
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletIcon: {
    width: scale(35),
    height: scale(35),
    resizeMode: "contain",
    marginRight: scale(8),
  },
  walletName: {
    fontSize: scale(14),
    fontWeight: "600",
    color: "#000",
    maxWidth: scale(100),
  },
  walletBalance: {
    fontSize: scale(12),
    color: "#C19945",
    maxWidth: scale(100),
  },
  AEDstyle: {
    fontSize: scale(9),
    color: "#666",
  },
  inputLabel: {
    fontSize: scale(14),
    fontWeight: "500",
    color: "black",
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: moderateScale(10),
    padding: moderateScale(12),
    marginBottom: verticalScale(20),
    fontSize: scale(14),
    paddingHorizontal: moderateScale(20),
    color: "#C19945",
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(10),
    alignItems: "center",
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: scale(16),
  },
});

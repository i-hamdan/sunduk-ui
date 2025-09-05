// import React, { useState, useContext, useCallback, useEffect } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Dimensions,
//   Image,
//   Alert,
//   SafeAreaView,
//   ActivityIndicator,
// } from "react-native";
// import { WebView } from "react-native-webview";
// import { Linking } from "react-native";
// import axios from "axios";
// import CookieManager from "@react-native-cookies/cookies";
// import { AppContext } from "./ContextApi";

// // Import images
// import WalletImg from "../assets/addpotimages/Wallet.png";

// // Responsive dimensions
// const { width, height } = Dimensions.get("window");
// const isSmallScreen = width < 360;

// // Responsive scaling functions
// const scale = (size) => (width / 375) * size;
// const verticalScale = (size) => (height / 812) * size;
// const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

// const BACKEND_URL = "https://3e3caa0ca697.ngrok-free.app/api/sunduk-service";

// export default function AddMoneyModal({ visible, onClose, walletBalance, walletId, onWalletRefresh, pot }) {
//   const [amount, setAmount] = useState("");
//   const [remark, setRemark] = useState("");
//   const [paymentUrl, setPaymentUrl] = useState(null);
//   const [transactionData, setTransactionData] = useState(null);
//   const [isTransferLoading, setIsTransferLoading] = useState(false);
//   const { userData, showSuccess, showFailed } = useContext(AppContext);

//   const uuid = userData?.uuid;
//   const sourceWalletId = "wallet-001";

//   // Handle Transfer & get Stripe URL
//   const handleTransfer = async () => {
//     if (!amount) return Alert.alert("Error", "Enter amount");
//     if (!walletBalance) return Alert.alert("Error", "No target wallet");

//     try {
//       setIsTransferLoading(true);
//       const payload = {
//         uuid,
//         requestType: "TRANSFER_MONEY",
//         amount,
//         sourceWalletId,
//         targetWalletId: walletId, // Using the actual wallet ID
//         remark,
//       };

//       await axios.post(`${BACKEND_URL}/wallet`, payload, { withCredentials: true });

//       const cookies = await CookieManager.get(BACKEND_URL);
//       if (cookies?.stripe_checkout_url?.value) {
//         setPaymentUrl(cookies.stripe_checkout_url.value);
//         onClose(); // Close deposit modal        
//       } else {
//         Alert.alert("Error", "No checkout URL found");
//       }
//     } catch (e) {
//       console.error(e);
//       Alert.alert("Error", "Transfer failed");
//     } finally {
//       setIsTransferLoading(false);
//     }
//   };

//   // Fetch latest transaction after payment
//   const fetchLatestTransaction = async () => {
//     try {
//       const payload = {
//         uuid,
//         requestType: "FETCH_TRANSACTIONS",
//         page: "0",
//         size: "1",
//         sortBy: "dateTime",
//         sortDirection: "desc"
//       };
      
//       const response = await axios.post(`${BACKEND_URL}/wallet`, payload, { withCredentials: true });
//       console.log('Latest transaction response:', response.data);
      
//       if (response.data?.transactionHistory && response.data.transactionHistory.length > 0) {
//         const latestTransaction = response.data.transactionHistory[0];
//         const data = {
//           amount: latestTransaction.amount,
//           name: latestTransaction.fullName,
//           walletId: latestTransaction.mainWalletId,
//           date: latestTransaction.dateTime,
//           remark: latestTransaction.description || 'Deposit'
//         };
//         setTransactionData(data);
//         return data;
//       }
//       return null;
//     } catch (error) {
//       console.error('Error fetching latest transaction:', error);
//       return null;
//     }
//   };

//   // Success Handler
//   const handlePaymentSuccess = useCallback(async () => {
//     try {
//       console.log('Starting payment success flow...');
      
//       setPaymentUrl(null);      // close webview
//       if (!uuid) {
//         console.error('No UUID available for transaction fetch');
//         return;
//       }

//       // Get last transaction from backend
//       const latest = await fetchLatestTransaction();
//       if (latest) {
//         // Mark as add money transaction
//         const successData = {
//           ...latest,
//           isAddMoney: true
//         };
//         setTransactionData(successData);
//         if (onWalletRefresh) await onWalletRefresh(); // refresh parent wallet data
//         showSuccess(successData, pot); // Use Context API's showSuccess
//         setAmount("");
//         setRemark("");
//         console.log('Payment success handled.');
//       } else {+
//         console.log('No transaction data found');
//       }
//     } catch (error) {
//       console.error('Error in payment success flow:', error);
//     } 
//   }, [uuid, onWalletRefresh, showSuccess, pot]);

//   // Failure Handler
//   const handlePaymentFailure = useCallback(() => {
//     console.log('Handling payment failure...');
//     setPaymentUrl(null);       // close WebView
//     showFailed(transactionData, pot); // Use Context API's showFailed
//   }, [showFailed, transactionData, pot]);

//   // Handle deep links
//   const handleDeepLink = useCallback((url) => {
//     console.log('Payment Deep Link:', url);

//     if (url.startsWith('islamicbank://payment-success')) {
//       handlePaymentSuccess();
//     } else if (url.startsWith('islamicbank://payment-failed')) {
//       handlePaymentFailure();
//     }
//   }, [handlePaymentSuccess, handlePaymentFailure]);

//   // Add deep link listener - Only when WebView is active
//   useEffect(() => {
//       if (!paymentUrl) return; // Only listen when WebView is showing
      
//       const linkingListener = Linking.addEventListener('url', (event) => {
//         // Only handle payment-related deep links when WebView is showing
//         if (event.url.startsWith('islamicbank://payment-success') || event.url.startsWith('islamicbank://payment-failed')) {
//           handleDeepLink(event.url);
//         }
//       });
  
//       Linking.getInitialURL().then((url) => {
//         if (url && (url.startsWith('islamicbank://payment-success') || url.startsWith('islamicbank://payment-failed'))) {
//           handleDeepLink(url);
//         }
//       });
  
//       return () => linkingListener.remove();
//     }, [handleDeepLink, paymentUrl]);
  
//   // Close all modals and reset state
//   const handleCloseAll = () => {
//     setPaymentUrl(null);
//     setTransactionData(null);
//     setAmount("");
//     setRemark("");
//     onClose();
//   };

//   return (
//     <>
//       {/* Deposit Popup */}
//       <Modal
//         visible={visible}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={onClose}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Add Money</Text>
//               <TouchableOpacity onPress={onClose}>
//                 <Text style={styles.closeBtn}>✕</Text>
//               </TouchableOpacity>
//             </View>

//             <View style={styles.walletInfoBox}>
//               <Image source={pot ? pot.img : WalletImg} style={styles.walletInfoIcon} />
//               <View>
//                 <Text style={styles.walletToText}>To</Text>
//                 <Text style={styles.walletName}>{pot ? pot.name : 'My Wallet'}</Text>
//                 <Text style={styles.walletBalance}>AED {walletBalance}</Text>
//               </View>
//             </View>

//             <View>
//               <Text style={{ fontSize: 12, fontWeight: "500", color: "black" }}>
//                 Amount
//               </Text>
//               <TextInput
//                 placeholder="Enter your amount you want transfer"
//                 placeholderTextColor="#C1994566"
//                 style={styles.input}
//                 keyboardType="numeric"
//                 value={amount}
//                 onChangeText={setAmount}
//               />
//             </View>

//             <View>
//               <Text style={{ fontSize: 12, fontWeight: "500", color: "black" }}>
//                 Remark
//               </Text>
//               <TextInput
//                 placeholder="Enter your remark"
//                 placeholderTextColor="#C1994566"
//                 style={styles.input}
//                 value={remark}
//                 onChangeText={setRemark}
//               />
//             </View>

//             <TouchableOpacity
//               style={styles.transferBtn}
//               onPress={handleTransfer}
//               disabled={isTransferLoading}
//             >
//               {isTransferLoading ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <Text style={styles.transferText}>Add Money</Text>
//               )}
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* Stripe Checkout WebView */}
//       {paymentUrl && (
//         <Modal visible={true} animationType="slide">
//           <SafeAreaView style={{ flex: 1 }}>
//             <View style={{ flexDirection: "row", justifyContent: "flex-end", padding: 10 }}>
//               <TouchableOpacity onPress={() => setPaymentUrl(null)}>
//                 <Text style={{ fontSize: moderateScale(18), fontWeight: "bold", color: "red" }}>✕</Text>
//               </TouchableOpacity>
//             </View>

//             <WebView
//               source={{ uri: paymentUrl }}
//               onShouldStartLoadWithRequest={(request) => {
//                 console.log('WebView request:', request.url);    
//                 // Allow deep links to be handled by the system
//                 if (request.url.startsWith('islamicbank://')) {
//                   console.log('Deep link detected, redirecting to system');
//                   Linking.openURL(request.url).catch(err => {
//                     console.error('Failed to open deep link:', err);
//                   });
//                   return false; // Prevent WebView from loading the URL
//                 }
//                 return true; // Allow other URLs to load in WebView
//               }}
//             />
//           </SafeAreaView>
//         </Modal>
//       )}

//       {/* Context API handles Success and Failed modals */}
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: scale(20),
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     width: '100%',
//     maxWidth: scale(400),
//     borderRadius: moderateScale(12),
//     padding: scale(20),
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: verticalScale(15),
//   },
//   modalTitle: { fontSize: moderateScale(18), fontWeight: "500", color: "#000" },
//   closeBtn: { fontSize: moderateScale(20), fontWeight: "500", color: "red" },

//   walletInfoBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#C199454D",
//     borderRadius: moderateScale(10),
//     padding: scale(12),
//     marginBottom: verticalScale(20),
//     backgroundColor: "#fff",
//   },
//   walletInfoIcon: {
//     width: scale(32),
//     height: scale(32),
//     marginRight: scale(10),
//     resizeMode: "contain",
//   },
//   walletToText: { fontSize: moderateScale(12), color: "#000", fontWeight:'500' },
//   walletName: { fontSize: moderateScale(16), fontWeight: "500", color: "#000", marginTop: verticalScale(2) },
//   walletBalance: { fontSize: moderateScale(14), color: "#888", marginTop: verticalScale(2) },

//   input: {
//     borderWidth: 1,
//     borderColor: "#C199454D",
//     borderRadius: moderateScale(10),
//     padding: scale(12),
//     marginBottom: verticalScale(15),
//     fontSize: moderateScale(14),
//     color: "#C19945",
//     minHeight: verticalScale(45),
//   },

//   transferBtn: {
//     backgroundColor: "#C19945",
//     paddingVertical: verticalScale(12),
//     borderRadius: scale(8),
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   transferText: { fontWeight: "500", color: "#fff", fontSize: moderateScale(15), textAlign:"center"},
// });















import React, { useState, useContext, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Dimensions,
  Image,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import { Linking } from "react-native";
import axios from "axios";
import CookieManager from "@react-native-cookies/cookies";
import { AppContext } from "./ContextApi";

// Import images
import WalletImg from "../assets/addpotimages/Wallet.png";

// Responsive dimensions
const { width, height } = Dimensions.get("window");
const isSmallScreen = width < 360;

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const BACKEND_URL = "https://3e3caa0ca697.ngrok-free.app/api/sunduk-service";

export default function AddMoneyModal({ visible, onClose, walletBalance, walletId, onWalletRefresh, pot }) {
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [transactionData, setTransactionData] = useState(null);
  const [isTransferLoading, setIsTransferLoading] = useState(false);
  const { userData, showSuccess, showFailed } = useContext(AppContext);

  // Debug logging
  console.log('AddMoneyModal Props:', {
    visible,
    walletBalance,
    walletId,
    pot: pot ? { id: pot.id, saved: pot.saved, name: pot.name } : null
  });

  const uuid = userData?.uuid;
  const sourceWalletId = "wallet-001";

  // Handle Transfer & get Stripe URL
  const handleTransfer = async () => {
    if (!amount) return Alert.alert("Error", "Enter amount");
    if (!walletId) return Alert.alert("Error", "No target wallet");

    try {
      setIsTransferLoading(true);
      const payload = {
        uuid,
        requestType: "TRANSFER_MONEY",
        amount,
        sourceWalletId,
        targetWalletId: walletId, // Using the actual wallet ID
        remark,
      };

      await axios.post(`${BACKEND_URL}/wallet`, payload, { withCredentials: true });

      const cookies = await CookieManager.get(BACKEND_URL);
      if (cookies?.stripe_checkout_url?.value) {
        setPaymentUrl(cookies.stripe_checkout_url.value);
        onClose(); // Close deposit modal        
      } else {
        Alert.alert("Error", "No checkout URL found");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Transfer failed");
    } finally {
      setIsTransferLoading(false);
    }
  };

  // Fetch latest transaction after payment
  const fetchLatestTransaction = async () => {
    try {
      const payload = {
        uuid,
        requestType: "FETCH_TRANSACTIONS",
        page: "0",
        size: "1",
        sortBy: "dateTime",
        sortDirection: "desc"
      };
      
      const response = await axios.post(`${BACKEND_URL}/wallet`, payload, { withCredentials: true });
      console.log('Latest transaction response:', response.data);
      
      if (response.data?.transactionHistory && response.data.transactionHistory.length > 0) {
        const latestTransaction = response.data.transactionHistory[0];
        const data = {
          amount: latestTransaction.amount,
          name: latestTransaction.fullName,
          walletId: latestTransaction.mainWalletId,
          date: latestTransaction.dateTime,
          remark: latestTransaction.description || 'Deposit'
        };
        setTransactionData(data);
        return data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching latest transaction:', error);
      return null;
    }
  };

  // Success Handler
  const handlePaymentSuccess = useCallback(async () => {
    try {
      console.log('Starting payment success flow...');
      
      // Prevent multiple calls
      if (paymentStatus === "success") {
        console.log('Payment success already handled, skipping...');
        return;
      }
      
      setPaymentUrl(null);      // close webview
      if (!uuid) {
        console.error('No UUID available for transaction fetch');
        return;
      }

      // Get last transaction from backend
      const latest = await fetchLatestTransaction();
      if (latest) {
        // Mark as add money transaction
        const successData = {
          ...latest,
          isAddMoney: true
        };
        setTransactionData(successData);
        if (onWalletRefresh) await onWalletRefresh(); // refresh parent wallet data
        showSuccess(successData, pot); // Use Context API's showSuccess
        setAmount("");
        setRemark("");
        console.log('Payment success handled.');
      } else {
        console.log('No transaction data found - still showing success modal');
        // Even if no transaction data, still show success modal
        showSuccess({ amount, date: new Date().toISOString(), name: 'Add Money' }, pot);
      }
    } catch (error) {
      console.error('Error in payment success flow:', error);
    } 
  }, [uuid, onWalletRefresh, showSuccess, pot, amount]);

  // Failure Handler
  const handlePaymentFailure = useCallback(() => {
    console.log('Handling payment failure...');
    setPaymentUrl(null);       // close WebView
    showFailed(transactionData, pot); // Use Context API's showFailed
  }, [showFailed, transactionData, pot]);

  // Handle deep links
  const handleDeepLink = useCallback((url) => {
    console.log('Payment Deep Link:', url);

    if (url.startsWith('islamicbank://payment-success')) {
      handlePaymentSuccess();
    } else if (url.startsWith('islamicbank://payment-failed')) {
      handlePaymentFailure();
    }
  }, [handlePaymentSuccess, handlePaymentFailure]);

  // Add deep link listener - Only when WebView is active
  useEffect(() => {
      if (!paymentUrl) return; // Only listen when WebView is showing
      
      const linkingListener = Linking.addEventListener('url', (event) => {
        // Only handle payment-related deep links when WebView is showing
        if (event.url.startsWith('islamicbank://payment-success') || event.url.startsWith('islamicbank://payment-failed')) {
          handleDeepLink(event.url);
        }
      });
  
      Linking.getInitialURL().then((url) => {
        if (url && (url.startsWith('islamicbank://payment-success') || url.startsWith('islamicbank://payment-failed'))) {
          handleDeepLink(url);
        }
      });
  
      return () => linkingListener.remove();
    }, [handleDeepLink, paymentUrl]);
  
  // Close all modals and reset state
  const handleCloseAll = () => {
    setPaymentUrl(null);
    setPaymentStatus(null);
    setTransactionData(null);
    setAmount("");
    setRemark("");
    onClose();
  };

  return (
    <>
      {/* Deposit Popup */}
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.walletInfoBox}>
              <Image source={pot ? pot.img : WalletImg} style={styles.walletInfoIcon} />
              <View>
                <Text style={styles.walletToText}>To</Text>
                <Text style={styles.walletName}>{pot ? pot.name : 'My Wallet'}</Text>
                <Text style={styles.walletBalance}>AED {walletBalance}</Text>
              </View>
            </View>

            <View>
              <Text style={{ fontSize: 12, fontWeight: "500", color: "black" }}>
                Amount
              </Text>
              <TextInput
                placeholder="Enter your amount you want transfer"
                placeholderTextColor="#C1994566"
                style={styles.input}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>

            <View>
              <Text style={{ fontSize: 12, fontWeight: "500", color: "black" }}>
                Remark
              </Text>
              <TextInput
                placeholder="Enter your remark"
                placeholderTextColor="#C1994566"
                style={styles.input}
                value={remark}
                onChangeText={setRemark}
              />
            </View>

            <TouchableOpacity
              style={styles.transferBtn}
              onPress={handleTransfer}
              disabled={isTransferLoading}
            >
              {isTransferLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.transferText}>Add Money</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Stripe Checkout WebView */}
      {paymentUrl && (
        <Modal visible={true} animationType="slide">
          <SafeAreaView style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", justifyContent: "flex-end", padding: 10 }}>
              <TouchableOpacity onPress={() => setPaymentUrl(null)}>
                <Text style={{ fontSize: moderateScale(18), fontWeight: "bold", color: "red" }}>✕</Text>
              </TouchableOpacity>
            </View>

            <WebView
              source={{ uri: paymentUrl }}
              onShouldStartLoadWithRequest={(request) => {
                console.log('WebView request:', request.url);    
                // Allow deep links to be handled by the system
                if (request.url.startsWith('islamicbank://')) {
                  console.log('Deep link detected, redirecting to system');
                  Linking.openURL(request.url).catch(err => {
                    console.error('Failed to open deep link:', err);
                  });
                  return false; // Prevent WebView from loading the URL
                }
                return true; // Allow other URLs to load in WebView
              }}
            />
          </SafeAreaView>
        </Modal>
      )}

      {/* Context API handles Success and Failed modals */}
    </>
  );
}

const styles = StyleSheet.create({
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  modalContent: {
    backgroundColor: "#fff",
    width: '100%',
    maxWidth: scale(400),
    borderRadius: moderateScale(12),
    padding: scale(20),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
  },
  modalTitle: { fontSize: moderateScale(18), fontWeight: "500", color: "#000" },
  closeBtn: { fontSize: moderateScale(20), fontWeight: "500", color: "red" },

  walletInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(10),
    padding: scale(12),
    marginBottom: verticalScale(20),
    backgroundColor: "#fff",
  },
  walletInfoIcon: {
    width: scale(32),
    height: scale(32),
    marginRight: scale(10),
    resizeMode: "contain",
  },
  walletToText: { fontSize: moderateScale(12), color: "#000", fontWeight:'500' },
  walletName: { fontSize: moderateScale(16), fontWeight: "500", color: "#000", marginTop: verticalScale(2) },
  walletBalance: { fontSize: moderateScale(14), color: "#888", marginTop: verticalScale(2) },

  input: {
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(10),
    padding: scale(12),
    marginBottom: verticalScale(15),
    fontSize: moderateScale(14),
    color: "#C19945",
    minHeight: verticalScale(45),
  },

  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  transferText: { fontWeight: "500", color: "#fff", fontSize: moderateScale(15), textAlign: "center" },
});


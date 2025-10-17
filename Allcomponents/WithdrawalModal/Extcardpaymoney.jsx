import React, { useContext, useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  StatusBar
} from "react-native";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from 'react-native-webview';
import { Linking } from "react-native";
import axios from 'axios';
import CookieManager from '@react-native-cookies/cookies';

import cardimg from "../../assets/addpotimages/Card.png"
import { useFocusEffect } from "@react-navigation/native";

// Responsive dimensions
const { width, height } = Dimensions.get("window");
const isSmallScreen = width < 360;

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const PayMoneyModal = ({ visible, onClose, pot, onSuccess, onReject,cameFromHome }) => {

  const { userData, showSuccess, showFailed, BACKEND_URL } = useContext(AppContext);
  const [amount, setAmount] = useState(null);
  const [remark, setRemark] = useState("");
  const [loading, setLoading] = useState(false);
  const [showWebView, setShowWebView] = useState(false);
  const [stripeUrl, setStripeUrl] = useState("");
  const [paymentStatus, setPaymentStatus] = useState(null); // "success" or "failed"
  const [transactionData, setTransactionData] = useState(null); // latest transaction data
  const [isTransferring, setIsTransferring] = useState(false);

  const amountRef = useRef("");

  // Clear amount & remark whenever modal opens
  useEffect(() => {
    if (visible) {
      resetModal();
    }
  }, [visible]);


  // for status bar
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);
  
      return () => clearTimeout(timeout);
    }, [])
  );

const uuid = userData?.uuid;

  // Clear form fields when modal is closed without completing payment
  useEffect(() => {
    if (!visible && !showWebView && !stripeUrl) {
      setAmount("");
      setRemark("");
      setPaymentStatus(null);
      setTransactionData(null);
    }
  }, [visible, showWebView, stripeUrl]);

  const handleTransfer = async () => {
    setPaymentStatus(null);   //  reset before starting a new payment
    if (!amount) {
      Alert.alert("Error", "Please enter an amount");
      return;
    }

    // Check if amount is zero or negative
    const transferAmount = Number(amount);
    if (transferAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0");
      return;
    }

    // Check if pot has sufficient balance
    const potBalance = Number(pot.saved || 0);

    if (transferAmount > potBalance) {
      Alert.alert(
        "Insufficient Balance",
        `You don't have enough balance in ${pot.name} to transfer AED ${transferAmount.toLocaleString()}. Your current balance is AED ${potBalance.toLocaleString()}.`
      );
      return;
    }
    try {
      setLoading(true);
      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      const payload = {
        uuid,
        requestType: "TRANSFER_MONEY",
        amount: Number(amount),
        sourceWalletId: pot.id,
        remark,
        targetWalletId: 'wallet123'
      };
      console.log("Transfer payload:", payload);
      console.log("API URL:", ` ${BACKEND_URL}/api/sunduk-service/wallet`);

      const response = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
      console.log("Axios Response:", response.status, response.data);

      if (response.status === 200) {
        // Get cookies after successful API call
        const cookies = await CookieManager.get(BACKEND_URL);
        console.log("Cookies:", cookies);

        if (cookies?.stripe_checkout_url?.value) {
          console.log("Stripe URL from cookie:", cookies.stripe_checkout_url.value);
          setStripeUrl(cookies.stripe_checkout_url.value);
          onClose();
          setShowWebView(true);
        } else {
          Alert.alert("Error", "No Stripe URL found in cookies");
        }
      } else {
        console.error("Transfer failed:", response.status, response.data);
        Alert.alert("Error", response.data?.message || `Transfer failed (${response.status})`);
      }
    } catch (error) {
        console.error('Transfer error:', error);
      
        // 🧠 Extract message from backend response safely
        const backendMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Something went wrong. Please try again.";
      
        // 🧾 Log what backend sent
        console.log("Backend Error Message:", backendMessage);
      
        // 🪧 Show alert with backend message
        Alert.alert("Error", backendMessage);
          } finally {
            setLoading(false);
          }
  };

  const fetchLatestTransaction = async (uuid) => {
    try {
      console.log('Starting fetchLatestTransaction with UUID:', uuid);
      const payload = {
        uuid,
        requestType: "FETCH_TRANSACTIONS",
        page: "0",
        size: "1",
        sortBy: "dateTime",
        sortDirection: "desc",
      };

      console.log('Sending payload:', payload);
      const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
      console.log('API Response Data:', res.data);

      if (res.data?.transactionHistory && res.data.transactionHistory.length > 0) {
        const Transaction = res.data.transactionHistory[0];

        // Format transaction data for modal
        const formattedData = {
          name: Transaction.fullName,
          walletId: `${Transaction.toWalletId}`,
          toWallet: `${Transaction.toWallet}`,
          amount: Transaction.amount ? Transaction.amount.toLocaleString() : amount,
          date: formatDate(new Date()),   // 👈 use formatted date,

          transactionId: Transaction.transactionId,
        };
        console.log('Setting formatted data:', formattedData);
        setTransactionData(formattedData);
        return formattedData;
      } else {
        console.warn("No latest transaction found - API returned empty content");
        console.log('Full API response:', res.data);
        return null;
      }
    } catch (error) {
      console.error("Fetch transaction error:", error);
      console.error("Error details:", error.response?.data);
      return null;
    }
  };

// new formatDate helper (better)

function padZero(n) {
  return n < 10 ? `0${n}` : `${n}`;
}

const formatDate = (dateInput) => {
  const d = typeof dateInput === "string" || typeof dateInput === "number"
    ? new Date(dateInput)
    : dateInput;

  if (!(d instanceof Date) || isNaN(d.getTime())) {
    return "";
  }

  const day = d.getDate();
  const monthIndex = d.getMonth(); // 0-11
  const year = d.getFullYear();

  const hour = d.getHours();
  const minute = d.getMinutes();

  // Month names array
  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const monthName = monthNames[monthIndex];

  // Convert to 12‐hour with AM/PM
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour >= 12 ? "PM" : "AM";
  const minuteP = padZero(minute);

  return `${day} ${monthName} ${year} at ${hour12}:${minuteP} ${ampm}`;
};




  // Handle deep links
  const handleDeepLink = useCallback(async (url) => {
    console.log('PayMoneyModal Deep Link:', url);

    // Prevent duplicate processing
    if (paymentStatus) {
      console.log('Payment already processed in PayMoneyModal, ignoring duplicate');
      return;
    }


   if (url.startsWith('islamicbank://payment-success')) {
  setShowWebView(false);
  setPaymentStatus("success");       // Set immediately to prevent duplicates
  console.log('Fetching transaction for UUID:', uuid);


  const latest = await fetchLatestTransaction(uuid);

  if (latest) {
    setTransactionData(latest);
    const payload = {
      amount: amountRef.current,
      walletId: pot.id,
      name: pot.name,
      img: pot.img,
      date: formatDate(new Date()),
      transactionGroupId: latest.transactionId || "",

      moneytransfertype: "Payment To",
      paymentMethod: "Card", // 🔹 external card
      leftsideLabel: latest.toWallet,
      leftsideImage: cardimg,
      leftsideId: latest.walletId || "externalid" ,
      rightsideLabel: pot.name ,
      rightsideImage:  pot.img,
      rightsideId: pot.id,
      cameFromHome:cameFromHome,
    };

    showSuccess(payload,pot);
  }

  setAmount("");
  setRemark("");
  onSuccess && onSuccess();  // Call onSuccess to refresh wallet balance
  onClose();

  
}
else if (url.startsWith('islamicbank://payment-failed')) {
  setShowWebView(false);
  setPaymentStatus("failed");

  const latest = await fetchLatestTransaction(uuid);

  if (latest) {
    setTransactionData(latest);
    const payload = {
      amount: amountRef.current,
      walletId: pot.id,
      name: pot.name,
      img: pot.img,
      date: formatDate(new Date()),
      message: "Transfer failed",
      transactionGroupId: latest?.transactionId || "",

      moneytransfertype: "Payment To",
      paymentMethod: "Card", // 🔹 external card
      leftsideLabel: latest.toWallet,
      leftsideImage: cardimg,
      leftsideId: latest.walletId || "externalid" ,
      rightsideLabel: pot.name ,
      rightsideImage:  pot.img,
      rightsideId: pot.id,
      cameFromHome:cameFromHome,
    };

    showFailed(payload,pot);
  }

  setAmount("");
  setRemark("");
  onClose();
} 
  }, [paymentStatus, transactionData, userData]);

 const resetModal = () => {
    setAmount("");
    setRemark("");
  };



  // Deep link listener - Only for payment URLs and only when WebView is visible
  useEffect(() => {
    if (!showWebView) return; // Only listen when WebView is active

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
  }, [handleDeepLink, showWebView]);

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
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* <View style={styles.walletInfoBox}>
              <Image source={pot.img} style={styles.walletInfoIcon} />
              <View>
                <Text style={styles.walletToText}>From</Text>
                <Text style={styles.walletName}>{pot.name}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", }}>
                  <Text style={{ fontSize: moderateScale(10), color: 'gray', fontWeight: '500' }}>AED</Text>
                  <Text style={styles.walletBalance}>{Number(pot.saved || 0).toLocaleString()}</Text>
                </View>
              </View>
            </View> */}


<View style={styles.walletInfoBox}>
  {/* "To" Label */}
  <Text style={styles.walletToText}>From</Text>

  {/* Row: Wallet Icon + Details */}
  <View style={{ flexDirection: "row", alignItems: "center", marginTop: scale(8) }}>
    {/* Wallet Icon */}
    <Image source={pot ? pot.img : WalletImg} style={styles.walletInfoIcon} />

    {/* Wallet Name + Balance */}
    <View style={{ marginLeft: scale(10),}}>
      <Text style={styles.walletName}>{pot ? pot.name : 'My Wallet'}</Text>

      {/*  Yaha gap diya balance ke upar */}
      <View style={{ flexDirection: "row", alignItems: "center", }}>
        <Text style={{ fontSize: moderateScale(10), color: 'gray', fontWeight: '500' }}>AED</Text>
        <Text style={styles.walletBalance}> {Number(pot.saved || 0).toLocaleString()}</Text>
    </View>
      </View>

  </View>
</View>

            <View>
              <Text style={{ fontSize: moderateScale(14), fontWeight: "500", color: "black" }}>
                Amount
              </Text>
                   <TextInput
                     placeholder="Enter your amount you want transfer"
                     placeholderTextColor="#C1994566"
                     style={styles.input}
                     keyboardType="numeric"
                     value={amount}
                       onChangeText={(text) => {
                         setAmount(text);
                         amountRef.current = text;  // keep ref updated
                       }}
                   />
            </View>

            <View>
              <Text style={{ fontSize: moderateScale(14), fontWeight: "500", color: "black" }}>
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
              disabled={isTransferring}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.transferText}>{isTransferring ? "Transferring..." : "Transfer"}</Text>
              )}
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

      {/* Stripe WebView Modal */}
      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={() => setShowWebView(false)}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#f8f8f8' }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Payment</Text>
            <TouchableOpacity onPress={() => setShowWebView(false)}>
              <Text style={{ fontSize: 18, color: 'red' }}>✕</Text>
            </TouchableOpacity>
          </View>
          {stripeUrl ? (
            <WebView
              source={{ uri: stripeUrl }}
              onShouldStartLoadWithRequest={(request) => {
                console.log('WebView request:', request.url);
                if (request.url.startsWith('islamicbank://')) {
                  Linking.openURL(request.url).catch(err => {
                    console.error('Failed to open deep link:', err);
                  });
                  return false;
                }
                return true;
              }}
            />
          ) : null}
        </SafeAreaView>
      </Modal>


      {/* Context API handles Success and Failed modals */}

    </SafeAreaView>
  );
};


export default PayMoneyModal;

const styles = StyleSheet.create({
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    width: '95%',
    maxWidth: scale(400),
    borderRadius: moderateScale(12),
    padding: scale(18),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
  },
  modalTitle: { fontSize: moderateScale(18), fontWeight: "500", color: "#000" },
  closeBtn: { fontSize: moderateScale(20), fontWeight: "600", color: "red" },

  walletInfoBox: {
  flexDirection: "row",
  alignItems: "center",
  borderWidth: 1,
  borderColor: "#C199454D",
  borderRadius: moderateScale(10),
  padding: scale(4),
  marginBottom: verticalScale(20),
  backgroundColor: "#fff",
},

walletInfoBox: {
  borderWidth: 1,
  borderColor: "#C199454D",
  borderRadius: moderateScale(10),
  padding: scale(12),
  marginBottom: verticalScale(10),
  backgroundColor: "#fff",
},

walletToText: {
  fontSize: moderateScale(12),
  color: "#000",
  fontWeight: "600",
},

walletInfoIcon: {
  width: scale(42),
  height: scale(42),
  resizeMode: "contain",
},

walletName: {
  fontSize: moderateScale(16),
  fontWeight: "500",
  color: "#000",
},

walletBalance: {
  fontSize: moderateScale(14),
  color: "#C19945",
  fontWeight: "500",
},


  input: {
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(10),
    // padding: scale(10),
    marginBottom: verticalScale(15),
    fontSize: moderateScale(12),
    color: "#C19945",
    minHeight: verticalScale(45),
    fontFamily: 'Poppins-Regular',
    paddingHorizontal: verticalScale(24)
  },

  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  transferText: { fontWeight: "500", color: "#fff", fontSize: moderateScale(15), textAlign: "center" },
});

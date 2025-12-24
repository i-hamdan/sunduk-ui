import {
  View, Text, Image, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Modal, Pressable, Alert, FlatList, StatusBar, RefreshControl
} from "react-native";

import { RFValue } from "react-native-responsive-fontsize";
import { useWindowDimensions } from "react-native";
import { useContext, useEffect, useMemo, useState, useCallback } from "react";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowUp02Icon, ArrowDown02Icon, DeleteThrowIcon, Pen01Icon,
  ArrowLeft02Icon, MessageQuestionIcon, CancelCircleIcon,
  InformationCircleIcon ,
  MoreVerticalCircle01Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { AppContext } from "../ContextApi";
import axios from "axios";
import DateTimePicker from "@react-native-community/datetimepicker";
import { navigationRef } from "../RootNavigation";

// Images
import notyetimg from "../../assets/notyet.png";

import potimg from "../../assets/addpotimages/potimg.png";
import carimg from "../../assets/addpotimages/carimg.png";
import Homeimg from "../../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import hajjimg from "../../assets/addpotimages/hajjimg.png";
import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
import wallet from '../../assets/addpotimages/Wallet.png';
import bank from '../../assets/addpotimages/Bank.png';
import QR from '../../assets/addpotimages/QR.png';
import card from '../../assets/addpotimages/Card.png';
import defaultimg from "../../assets/addpotimages/user.png"; // fallback
import investIcon from '../../assets/investimg.png';

import WalletImg from "../../assets/addpotimages/Wallet.png";
import PotsImg from "../../assets/addpotimages/potimg.png";


import { useFocusEffect, useNavigation } from "@react-navigation/native";

// Pot name → icon mapping
const potIcons = {
  car: carimg,
  home: Homeimg,
  default: potimg,
  vacation: aeroplaneimg,
  aeroplane: aeroplaneimg,
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  wallet: wallet,
  mainwallet: wallet,
};
import { SafeAreaView } from "react-native-safe-area-context";
// Modals
import Internalwallet from "../WithdrawalModal/Internalwallet";
import Internalpot from "../WithdrawalModal/Internalpot";
import Externalwallet from "../WithdrawalModal/Externalwallet";
import DepositInternalwallet from "../DepositModal/DepositInternalwallet";
import DepositInternalpot from "../DepositModal/DepositInternalpot";
import DepositExternalwallet from "../DepositModal/DepositExternalwallet";
import AddMoneyModal from "../DepositModal/Extcardaddmoney";
import PayMoneyModal from "../WithdrawalModal/Extcardpaymoney";
// import MPINConfirmationModal from './MPINConfirmationModal'; 
// import { useNavigation } from "@react-navigation/native";
      import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";


function PotsDetails({ route }) {

  const { setWithdrawalDepositCheck, showDelete, showDeleteSuccess, showDeleteFailed, BACKEND_URL, cameFromHome, setCameFromHome, potsDetailRefresh, setpotsDetailRefresh } = useContext(AppContext);
  const { pot1, pots = [], potId } = route.params || {};

  const [pot, setPot] = useState(pot1);

  console.log("YE wala Pot", pot1);
  console.log("YE heeeeeeee Potsssssssssssssssssss", pots);

  if (!pot) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No pot data found</Text>
      </View>
    );
  }

  console.log("Pot data received in PotsDetails:", {
    id: pot.id,
    name: pot.name,
    goal: pot.goal,
    created: pot.created,
    goalDate: pot.goalDate,
    saved: pot.saved
  });

  const { width } = useWindowDimensions();
  const Navigation = useNavigation();

  const [goal, setGoal] = useState(pot.goal);
  const [createdAt, setCreatedAt] = useState(pot.created);
  const [goalDate, setGoalDate] = useState(pot.goalDate);
  const [transactions, setTransactions] = useState([]);

  // Mock investment data - replace with actual API call later
  const mockInvestmentData = [
    {
      id: 'invest-1',
      returnRate: 10,
      currentReturn: 8.5,
      isInvested: false,
      investedAmount: 1500,
      lastUpdated: '2025-11-06T10:00:00Z'
    },

  ];


  const investmentData = pot;
  const [allPots, setAllPots] = useState([]);
  const [selectedIcon, setSelectedIcon] = useState(null);
  const [editGoal, setEditGoal] = useState(false);
  const [editGoalDate, setEditGoalDate] = useState(false);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showInternalWalletModal, setShowInternalWalletModal] = useState(false);
  const [showInternalPotsModal, setShowInternalPotsModal] = useState(false);
  const [showExternalWalletModal, setShowExternalWalletModal] = useState(false);
  const [showExternalCardModal, setShowExternalCardModal] = useState(false);
  const [showDepositInternalPotsModal, setShowDepositInternalPotsModal] = useState(false);
  const [showDepositInternalWalletModal, setShowDepositInternalWalletModal] = useState(false);
  const [showDepositExternalWalletModal, setShowDepositExternalWalletModal] = useState(false);
  const [showDepositExternalCardModal, setShowDepositExternalCardModal] = useState(false);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);

  // Tooltip states
  const [showInvestedTooltip, setShowInvestedTooltip] = useState(false);
  const [showNotInvestedTooltip, setShowNotInvestedTooltip] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);


  const investTransactions = [
    {
      id: 1,
      title: "Received From",
      name: "Invested",
      icon: investIcon,
      dateFrom: "11 Dec 2025",
      dateTo: "11 Jan 2026",
      amount: "",
      percentage: "+160 (+0.02%)",
      isProfit: true,
      transactionId: 'T25008211347004627897628',
      // riskLevel: "Medium",
    },
    {
      id: 2,
      title: "Paid To",
      name: "Invested",
      icon: investIcon,
      dateFrom: "11 Nov 2025",
      dateTo: "11 Dec 2025",
      amount: "",
      percentage: "-30 (-0.03%)",
      isProfit: false,
      isCredit: false,
      transactionId: 'T25008211347004627897628',
      riskLevel: "High",
    },
    {
      id: 3,
      title: "Paid To",
      name: "Invested",
      icon: investIcon,
      dateFrom: "11 Nov 2025",
      dateTo: null,
      amount: "8800",
      percentage: null,
      isProfit: false,
      riskLevel: "Low",
      isCredit: false,
      transactionId: 'T25008211347004627897628'
    },
    {
      id: 4,
      title: "Paid To",
      name: "Sunduk Pay",
      icon: investIcon,
      dateFrom: "01 June 2025",
      dateTo: "01 July 2025",
      amount: "50",
      percentage: null,
      isProfit: false,
      riskLevel: "Low",
      isCredit: false,
      transactionId: 'T25008211347004627897628'
    },
    {
      id: 5,
      title: "Cancel Investment",
      name: "Invested",
      icon: investIcon,
      dateFrom: "01 June 2025",
      dateTo: null,
      amount: "8850",
      percentage: null,
      isProfit: false,
      riskLevel: "Medium",
      isCredit: true,
      transactionId: 'T25008211347004627897628'
    }
  ];




const fetchPotById = async () => {
  try {
    const storedUser = await AsyncStorage.getItem("userData");
    const userData = storedUser ? JSON.parse(storedUser) : null;
    const uuid = userData?.uuid;
    if (!uuid) return;

    const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        requestType: "FETCH_WALLET",
        uuid,
      }),
    });

    const data = await res.json();

        const potIcons = {
          car: carimg,
          home: Homeimg,
          aeroplane: aeroplaneimg,
          vacation: aeroplaneimg,
          emergency: emergencyimg,
          hajj: hajjimg,
          education: eduactionimg,
          wallet: WalletImg,
          mainwallet: WalletImg,
          default: PotsImg,
        };

      const getIcon = (keyOrName) => {
        if (!keyOrName) return potIcons.default;
        const key = String(keyOrName).toLowerCase().replace(/\s/g, "");
        return potIcons[key] || potIcons.default;
      };


    if (res.ok && data?.subWallets) {
      const updatedPot = data.subWallets.find(
        (w) => w.subWalletId === pot1.id
      );

      if (updatedPot) {

  setPot({
          ...updatedPot,
          id: updatedPot.subWalletId,
          name: updatedPot.subWalletName,
          saved: Math.floor(Number(String(updatedPot.balance).replace(/,/g, ""))),
          goal: updatedPot.targetBalance,
          goalDate: updatedPot.targetDate,
          progress: updatedPot.targetBalance > 0 ? Math.floor(Number(String(updatedPot.balance).replace(/,/g, ""))) / updatedPot.targetBalance : 0,
          created: updatedPot.createdAt,
          img: getIcon(updatedPot.subWalletIcon || updatedPot.icon || updatedPot.walletIcon || updatedPot.subWalletName),
          icon: updatedPot.subWalletName,
          mainWalletId: data.mainWalletId,
 });

      }
    }
  } catch (err) {
    console.error("Failed to refresh pot:", err);
  }
};

useFocusEffect(
  useCallback(() => {
    fetchPotById();
    fetchTransactions();
  }, [])
);


  // Auto-dismiss tooltips after 2 seconds
  useEffect(() => {
    let timer;
    if (showInvestedTooltip) {
      timer = setTimeout(() => {
        setShowInvestedTooltip(false);
      }, 2000);
    }
    return () => clearTimeout(timer);
  }, [showInvestedTooltip]);

  useEffect(() => {
    let timer;
    if (showNotInvestedTooltip) {
      timer = setTimeout(() => {
        setShowNotInvestedTooltip(false);
      }, 2000);
    }
    return () => clearTimeout(timer);
  }, [showNotInvestedTooltip]);

  const icons = [aeroplaneimg, carimg, Homeimg, emergencyimg, hajjimg, eduactionimg];
  const icons1 = [
    { img: wallet, Name: "Wallet" },
    { img: potimg, Name: "Pots" },
  ];
  const icons2 = [
    { img: wallet, Name: "Wallet" },
    { img: QR, Name: "QR" },
    { img: bank, Name: "Bank" },
    { img: card, Name: "Card" },
  ];

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);

      return () => clearTimeout(timeout);
    }, [])
  );


  useEffect(() => {
    if (showWithdrawalModal == false) {
      setSelectedIcon("Wallet")
    }
  }, [showWithdrawalModal]);

  useEffect(() => {
    if (showDepositModal == false) {
      setSelectedIcon("Wallet")
    }
  }, [showDepositModal]);


  const deletePot = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return Alert.alert("Error", "User not found.");

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "DELETE",
          uuid,
          mainWalletId: pot.mainWalletId,
          subWalletId: pot.id,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        showDeleteSuccess({
          name: pot.name,
          id: pot.id,
          amount: pot.saved,
          img: pot.img,
          onDone: () => Navigation.goBack(),
        });
      } else {
        showDeleteFailed({
          name: pot.name,
          id: pot.id,
          amount: pot.saved,
          img: pot.img,
          error: data.message,
          onDone: () => Navigation.goBack(),
        })
        console.log(data, "6767676767676767676767676767676767676767676767676767676767676767")
      }
    } catch (error) {
      console.error(error);
      Alert.alert(json.stringify(error));
    }
  };


  const confirmDelete = () => {
    showDelete({
      id: pot.id,
      name: pot.name,
      amount: pot.saved,
      img: pot.img,
      onConfirm: deletePot,  // attach callback so Yes button deletes
    });
  };

  const fetchAllPots = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return [];

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });
      const data = await res.json();
      if (res.ok && data && data.subWallets) {
        return data.subWallets.map((w, idx) => ({
          id: w.subWalletId,
          name: w.subWalletName,
          saved: w.balance || 0,
          balance: (w.balance || 0).toLocaleString(),
          goal: w.targetBalance || 0,
          progress: w.targetBalance > 0 ? (w.balance || 0) / w.targetBalance : 0,
          img: icons[idx % icons.length],
          mainWalletId: data.mainWalletId,
        }));
      }
    } catch (error) {
      console.error(error);
    }
    return [];
  };

  const fetchTransactions = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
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
          walletId: pot.id,
          page: "0",
          size: "200",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.transactionHistory)) {
        setTransactions(data.transactionHistory);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error(error);
      setTransactions([]);
    }
  };


  // Update pot goal
  const updatePotGoal = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

      const { data } = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/wallet`,
        {
          requestType: "UPDATE",
          actionType: "GOAL_AMOUNT",
          uuid,
          mainWalletId: pot.mainWalletId,
          subWalletId: pot.id,
          targetBalance: Number(goal),
        },
        { withCredentials: true }
      );

      console.log("Goal updated successfully", data);

      // Refresh pots
      const freshPots = await fetchAllPots();
      setAllPots(freshPots);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", error?.response?.data?.message || "Something went wrong while updating the goal");
    }
  };

  const updatePotGoalDate = async (backendDate) => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

      const { data } = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/wallet`,
        {
          requestType: "UPDATE",
          actionType: "GOAL_DATE",
          uuid,
          mainWalletId: pot.mainWalletId,
          subWalletId: pot.id,
          targetDate: backendDate, //   yyyy-MM-dd
        },
        { withCredentials: true }
      );

      console.log("Goal date updated successfully", data);
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Error",
        error?.response?.data?.message ||
        "Something went wrong while updating the goal date"
      );
    }
  };

  useEffect(() => {
    (async () => {
      const freshPots = await fetchAllPots();
      setAllPots(freshPots);
    })();
    fetchTransactions();
  }, [pot.id]);

  const potsList = allPots.length > 0 ? allPots : (Array.isArray(pots) ? pots : []);
  const filteredTx = useMemo(() => {
    return transactions.filter(
      (tx) => tx?.fromWalletId === pot.id || tx?.toWalletId === pot.id
    );
  }, [transactions, pot.id]);

const saved = Number(pot.saved) || 0;
const goal1 = Number(pot.goal) || 0;

const progressPct =
  goal1 > 0
    ? Math.min(100, Math.max(0, (saved / goal1) * 100))
    : 0;


  // External target checks
  function Externalwalletcheck(selected) {
    if (selected === "Wallet") {
      setShowExternalWalletModal(true);
    } else if (selected === "Card") {
      setShowExternalCardModal(true)
    } else if (selected === "QR") {
      navigationRef.navigate("QRscreen")
    } setShowWithdrawalModal(false)

    // QR/Bank/Card — handle later
  }
  function ExternalDepositwalletcheck(selected) {
    if (selected === "Wallet") {
      setShowDepositExternalWalletModal(true);
    } else if (selected === "Card") {
      console.log('Card selected - pot object:', pot);
      console.log('pot.saved:', pot.saved);
      console.log('pot.id:', pot.id);
      setShowDepositModal(false); // Close the deposit selection modal first
      setShowAddMoneyModal(true); // Open AddMoneyModal
    } else if (selected === "QR") {
      navigationRef.navigate("QRscreen")
    } setShowDepositModal(false)

  }

  const onRefresh = async () => {
    setRefreshing(true);
    const freshPots = await fetchAllPots();
    setAllPots(freshPots);

    // Update current pot details
    const updatedPot = freshPots.find(p => p.id === pot.id);
    if (updatedPot) {
      pot.saved = updatedPot.saved;
      pot.goal = updatedPot.goal;
    }

    await fetchTransactions();
    setRefreshing(false);
    setpotsDetailRefresh(false)

    const timeout = setTimeout(() => {
      StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
      StatusBar.setBackgroundColor('#ffffff', true);
    }, 50);

    return () => clearTimeout(timeout);

  };


  //   Run only when potsDetailRefresh becomes true
  useEffect(() => {
    if (potsDetailRefresh === true) {
      onRefresh();
    }
  }, [potsDetailRefresh])


  return (
    <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: 'white' }} >

      <SafeAreaView style={styles.container}>


        {/* Header */}
<CommonHeader
  title=""
  alignLeft={true}   // title left aligned
  navigation={Navigation}   // no back button (same as your code)
  rightComponent={
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <TouchableOpacity>
        <HugeiconsIcon
          icon={MessageQuestionIcon}
          size={24}
          color="#C19945"
        />
      </TouchableOpacity>

      <TouchableOpacity style={{ marginLeft: scale(14) }}>
        <HugeiconsIcon
          icon={MoreVerticalCircle01Icon}
          size={24}
          color="#000"
        
        />
      </TouchableOpacity>
    </View>
  }
/>

        {/* Cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
        >
          {/* Shariah Insight Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.cardTitle}>Sharia Insights</Text>
                <Text style={styles.cardSubtitle}>Grow The Halal Way</Text>
              </View>

              <TouchableOpacity style={{ marginTop: scale(8) }}
              onPress={()=>Navigation.navigate('TechnologyPvt')} 
              >
                <Text style={styles.viewAllCardText}>View All</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Risk Insight Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.cardTitle}>Risk Insights</Text>
                <Text style={styles.cardSubtitle}>Know. Invest. Grow.</Text>
              </View>

              <TouchableOpacity style={{ marginTop: scale(8) }}
              onPress={()=>Navigation.navigate('ShariaFunds')}
              >
                <Text style={styles.viewAllCardText}>View All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>



        {/* Pot Card */}
        <ScrollView style={{ paddingHorizontal: moderateScale(12) }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} color="#C19945" />
          }
        >
          <View style={[styles.potCard, { minHeight: width < 400 ? 250 : 300 }]}>
            <View style={styles.potHeader}>
              <View
                style={{
                  width: width * 0.15,
                  height: width * 0.15,
                  borderRadius: (width * 0.15) / 2,
                  borderColor: "rgba(193, 153, 69, 0.4)", // circle background
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1
                }}
              >
                <Image
                  source={pot.img}
                  style={{ width: width * 0.12, height: width * 0.12, borderRadius: (width * 0.12) / 2 }}
                  resizeMode="contain"
                />
              </View>

              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text style={[styles.potName, { fontSize: width < 400 ? 16 : 18 }]}>{pot.name}</Text>
                    <Text style={styles.createdDate}>
                      Created at: <Text style={styles.dateText}>{createdAt}</Text>
                    </Text>
                  </View>

                  {/* Delete */}
                  <TouchableOpacity onPress={confirmDelete}>
                    <HugeiconsIcon icon={DeleteThrowIcon} size={30} color="rgba(213, 18, 18, 1)" strokeWidth={1.5} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Goal + Goal Date */}
            <View style={[styles.goalRow, { marginTop: 16 }]}>
              {/* Goal */}
              <View>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalLabel}>Goal</Text>
                  <HugeiconsIcon icon={Pen01Icon} size={12} color="#A0A0A0" strokeWidth={3} />
                </View>
                <TouchableOpacity onPress={() => setEditGoal(true)}>
                  {editGoal ? (
                    <TextInput
                      value={String(goal)}
                      onChangeText={(v) => {
                        if (v <= 200000) {
                          setGoal(v)
                        } else {
                          Alert.alert("Error", "goal amount should not exeed more that 200000")
                        }
                      }}
                      onBlur={() => { setEditGoal(false); updatePotGoal(); }}
                      keyboardType="numeric"
                      style={[
                        styles.goalInput,
                        { fontSize: width < 400 ? 14 : 16 }
                      ]}
                    />
                  ) : (
                    <Text style={[styles.goalText, { fontSize: width < 400 ? 16 : 18 }]}>
                      <Text style={{ color: "black", fontSize: 12 }}>AED </Text>
                      {Number(goal || 0).toLocaleString()}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Goal Date */}
              <View style={{ alignItems: "flex-end" }}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalLabel}>Goal Date</Text>
                  <HugeiconsIcon
                    icon={Pen01Icon}
                    size={12}
                    color="#A0A0A0"
                    strokeWidth={3}
                  />
                </View>

                {/* Tap to open date picker */}
                <TouchableOpacity onPress={() => setShowPicker(true)}>
                  <Text
                    style={[
                      styles.goalDateText,
                      { fontSize: width < 400 ? 16 : 18 }
                    ]}
                  >
                    {goalDate}
                  </Text>
                </TouchableOpacity>

                {/* Date Picker */}
                {showPicker && (
                  <DateTimePicker
                    value={new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    minimumDate={new Date()}
                    onChange={(event, selectedDate) => {
                      setShowPicker(false);
                      if (!selectedDate) return;

                      // Custom format function to ensure consistent "14 NOV 2025" format
                      const formatDateUI = (date) => {
                        const months = [
                          'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
                          'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
                        ];

                        const day = date.getDate();
                        const month = months[date.getMonth()];
                        const year = date.getFullYear();

                        return `${day} ${month} ${year}`;
                      };

                      const formattedUI = formatDateUI(selectedDate);
                      setGoalDate(formattedUI);

                      // Backend format → "2025-10-02"
                      const backendDate = `${selectedDate.getFullYear()}-${String(
                        selectedDate.getMonth() + 1
                      ).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;

                      updatePotGoalDate(backendDate);
                      console.log("Backend:", backendDate);
                    }}
                  />
                )}
              </View>
            </View>

            {/* Balance + Progress */}
            <View style={{ marginTop: 20 }}>
              {/* Balance Label */}


              {/* Balance Amount */}
              <View style={{ flexDirection: "row", justifyContent: 'space-between' }}>
                {/* Balance amount */}
                <View>
                  <Text style={styles.balanceLabel}>
                    Balance
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'flex-start', marginBottom: scale(4) }}>
                    <Text style={{ fontSize: 12, fontWeight: "500", color: "black", marginTop: scale(4) }}>
                      AED
                    </Text>
                    <Text style={[styles.balanceAmount, { fontSize: width < 400 ? 20 : 24 }]}>
                      {Math.floor(pot.saved)}
                    </Text>
                  </View>
                </View>

                {/* Investment Status */}
                {investmentData.isInvested ? (
                  <TouchableOpacity
                    style={styles.investButton}
                    activeOpacity={0.8}
                    onPress={() => Navigation.navigate('PotInvestScreen', { pot})}
                  >
                    <View style={styles.investTextContainer}>
                      <View style={styles.underlineWrapper}>
                        <Text style={styles.investAmountText}>View Investment</Text>
                        <View style={styles.textUnderline} />
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                          style={styles.investReturnText}>
                          {pot.gainOrLossPercentage >= 0 ? "Gaining" : "Lossing"}
                          <Text style={[styles.investReturnText, { color: pot.gainOrLossPercentage >= 0 ? '#10B981' : '#EF4444' }]}>{pot.gainOrLossPercentage >= 0 ? '+' : '-'} {Number(Math.abs(pot.gainOrLossPercentage)).toFixed(2)}% </Text>
                          Return
                        </Text>
                        <TouchableOpacity
                          style={{ marginLeft: 4 }}
                          onPress={() => setShowInvestedTooltip(!showInvestedTooltip)}
                          activeOpacity={0.7}
                        >
                          <HugeiconsIcon
                            icon={InformationCircleIcon}
                            size={14}
                            color='#00000075'
                            strokeWidth={2}
                          />
                        </TouchableOpacity>
                        {showInvestedTooltip && (
                          <View style={styles.tooltipWrapper}>
                            <View style={styles.tooltipBox}>
                              <Text style={styles.tooltipText}>
                                Displayed returns are based on your current investment and risk level. Values may change with market performance over time.
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.investButton}
                    activeOpacity={0.8}
                    onPress={() => Navigation.navigate('RiskLevel', { pot, fromPotDetails: true, potsList })}
                  >
                    <View style={styles.investTextContainer}>
                      <View style={styles.underlineWrapper}>
                        <Text style={styles.investAmountText}>Invest Amount</Text>
                        <View style={styles.textUnderline} />
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.investReturnText}>Get {"14"}% return</Text>
                        <TouchableOpacity
                          style={{ marginLeft: 4 }}
                          onPress={() => setShowNotInvestedTooltip(!showNotInvestedTooltip)}
                          activeOpacity={0.7}
                        >
                          <HugeiconsIcon
                            icon={InformationCircleIcon}
                            size={14}
                            color='#00000075'
                            strokeWidth={2}
                          />
                        </TouchableOpacity>
                        {showNotInvestedTooltip && (
                          <View style={styles.tooltipWrapper}>
                            <View style={styles.tooltipBox}>
                              <Text style={styles.tooltipText}>
                                Returns shown are indicative and based on high-risk investment options. Actual returns may vary.
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              </View>






              {/* Progress Section */}
              <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                <Text style={[styles.progressText]}>
                  {progressPct.toFixed(1)}%
                </Text>
              </View>

              {/* Progress bar */}
              <View style={[styles.progressBarContainer, { height: 6, }]}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${progressPct}%`, height: 6 }
                  ]}
                />
              </View>
            </View>



            {/* Withdraw / Deposit Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.withdrawButton}
                onPress={() => {
                  setShowWithdrawalModal(true)
                  setWithdrawalDepositCheck("Withdrawal")
                }
                }
                accessibilityLabel="Withdraw from Pot"
              >
                <Text style={styles.withdrawButtonText}>Send Money</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.depositButton}
                onPress={() => {
                  setShowDepositModal(true)
                  setWithdrawalDepositCheck("Deposit")
                }}
                accessibilityLabel="Deposit to Pot"
              >
                <Text style={styles.depositButtonText}>Add Money</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Transactions */}
          <View style={styles.transactionsSection}>
            <View style={styles.transactionHeader}>
              <Text style={[styles.transactionTitle, { fontSize: moderateScale(16) }]}>Recent Transactions</Text>
              <TouchableOpacity
                onPress={() =>
                  Navigation.navigate("PotTransactionHistory", {
                    //   FIX: 'transactions.id' aur 'transactions.name' ki jagah 
                    // 'pot.id' aur 'pot.name' ka istemaal karein
                    potId: pot.id,
                    potName: pot.name,
                  })
                }
              >
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>

            </View>

            {/* Investment transaction details */}
            {/* {investTransactions.map((item) => (
              <TouchableOpacity key={item.id} style={[styles.txnCard ,
              {borderColor: item.riskLevel == 'Low' ? '#F4C430' : item.riskLevel == 'Medium' ? '#FD9F47' : item.isProfit ? '#2445CE73' : '#D5121280'}]}
              onPress={()=> Navigation.navigate('InvestmentTransactionDetails', { data:item, pot }) }
              >

                <View style={styles.txnLeftIconWrapper}>
                  <Image source={item.icon} style={styles.txnIconBig} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.txnDescription}>{item.title}</Text>
                  <Text style={styles.txnName}>{item.name}</Text>
                  <Text style={styles.txnDate}>
                    {item.dateFrom}
                    {item.dateTo && (<>
                      <Text style={{ color: '#000' }}> to </Text>
                      <Text>{item.dateTo}</Text>
                    </>
                    )}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end'}}>
                  
                  {item.percentage===null ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: scale(8)}}>
                      <View
                      style={{
                        width:scale(4),
                        height:scale(4),
                        borderRadius:scale(5),
                        backgroundColor: item.riskLevel == 'Low' ? '#F4C430' : '#FD9F47',
                        marginRight:scale(4),
                      }}
                      />
                    <Text style={{ fontSize: RFValue(10), fontWeight: '500', color: item.riskLevel == 'Low' ? '#F4C430' : '#FD9F47' }}>
                      {item.riskLevel}</Text>
                      </View>
                  ):(
                    <Text style={{ color: '#00000075', fontWeight: '500', fontSize: RFValue(9) }}>
                    Over All Profit & Loss
                  </Text>
                  )}

                  {item.amount === "" ? (
                    <Text style={{ fontSize: RFValue(12), fontWeight: '500', marginTop: scale(2), color: item.isProfit ? '#10B981' : '#EF4444' }}>
                      <Text style={{ fontWeight: "500", fontSize: RFValue(8), color:'#00000075' }}>AED</Text>{" "}
                      {item.percentage}
                    </Text>
                  ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: scale(2) }}>
                        <Text style={styles.txnAmount}>
                          <Text style={{ fontWeight: "500", fontSize: RFValue(8) }}>AED</Text>{" "}
                          {item.amount}
                        </Text>
                        <HugeiconsIcon
                          icon={item.isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                          size={scale(20)}
                          color={item.isCredit ? "green" : "red"}
                        />
                      </View>
                  )}


                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: scale(4) }}>
                    <Text style={styles.txnPotName}>{pot.name}</Text>
                    <Image source={pot.img} style={styles.txnPotIcon} />
                  </View>


                </View>

              </TouchableOpacity>
            ))} */}




            {transactions.length > 0 ? (
              transactions.map((item, index) => {
                const isCredit = item.transactionType === "CREDIT";
                const topLine = isCredit ? "Received From" : "Paid To";

                const externalLabel = isCredit ? item.fromWallet : item.toWallet;
                const selfLabel = isCredit ? item.toWallet : item.fromWallet;
                const isFailed = item.status === "FAILED";
                   if(item.transactionLevel === "INVESTED") return

                  console.log(item,"YE HE TRNASACTIONSSSSSSSSSSSSSSSSS IN POTSDETAILSSSSSSSSSSS");
                  

                const potIcons = {
                  car: carimg,
                  home: Homeimg,
                  aeroplane: aeroplaneimg,
                  vacation: aeroplaneimg,
                  emergency: emergencyimg,
                  hajj: hajjimg,
                  education: eduactionimg,
                  mainwallet: wallet,
                  external: defaultimg,
                  default: potimg,
                };

                const getIcon = (name) => {
                  if (!name) return potIcons.default;
                  const key = name.toLowerCase().replace(/\s/g, "");
                  return potIcons[key] || potIcons.default;
                };

                const externalIcon = getIcon(isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet);
                const selfIcon = getIcon(isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet);

                //   Decide payment method text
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
                  <TouchableOpacity key={index}
                    style={styles.txnCard}
                    onPress={() => {
                      console.log("Navigating to transactiondetails from PotsDetail.jsx with:", {
                        status: item.status,
                        sourceId: item.fromWalletId,
                        targetId: item.toWalletId,
                        transactionGroupId: item.transactionId,
                      });

                      if (cameFromHome == true) {
                        Navigation.navigate('MainTabs', {
                          screen: 'Home',
                          params: {
                            screen: 'TransactionDetailsScreen',
                            params: {
                              data: {
                                name: externalLabel || "Unknown",
                                walletId: item.toWalletId || item.fromWalletId,
                                amount: item.amount,
                                date: item.dateTime,
                                transactionGroupId: item.transactionId,
                                moneytransfertype: topLine,
                                paymentMethod: paymentText,
                                leftsideLabel: externalLabel,
                                leftsideImage: externalIcon,
                                leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
                                rightsideLabel: selfLabel,
                                rightsideImage: selfIcon,
                                rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
                              },
                              pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
                              status: item.status === "FAILED" ? "failed" : "success",
                              cameFromHome: null,
                            }
                          }
                        });
                      } else {
                        Navigation.navigate('MainTabs', {
                          screen: 'Pots',
                          params: {
                            screen: 'TransactionDetailsScreen',
                            params: {
                              data: {
                                name: externalLabel || "Unknown",
                                walletId: item.toWalletId || item.fromWalletId,
                                amount: item.amount,
                                date: item.dateTime,
                                transactionGroupId: item.transactionId,
                                moneytransfertype: topLine,
                                paymentMethod: paymentText,
                                leftsideLabel: externalLabel,
                                leftsideImage: externalIcon,
                                leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
                                rightsideLabel: selfLabel,
                                rightsideImage: selfIcon,
                                rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
                              },
                              pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
                              status: item.status === "FAILED" ? "failed" : "success",
                              cameFromHome: null,
                            }
                          }
                        });
                      }

                    }}>

                    <View style={styles.txnLeftIconWrapper}>
                      <Image source={externalIcon} style={styles.txnIconBig} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.txnDescription}>{topLine}</Text>
                      <Text style={styles.txnName}>{externalLabel || "Unknown"}</Text>
                      <Text style={styles.txnDate}>{item.date}</Text>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text style={styles.txnAmount}>
                          <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
                          {Number(item.amount || 0).toLocaleString()}
                        </Text>
                        <HugeiconsIcon
                          icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                          size={scale(20)}
                          color={isCredit ? "green" : "red"}
                        />
                      </View>

                      {selfLabel ? (
                        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                          <Text style={styles.txnPotName}>{selfLabel}</Text>
                          <Image source={selfIcon} style={styles.txnPotIcon} />
                        </View>
                      ) : null}

                      {/* Payment method */}
                      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                        <Text
                          style={{
                            fontSize: RFValue(10),
                            color: isFailed ? "red" : "#000000",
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
              })
            ) : (
              <View style={styles.emptyTransactionsWrapper}>
                <Image style={styles.notyetimg} source={notyetimg} />
                <Text style={styles.emptyTransactionsText}>You don’t have pot transaction yet</Text>
              </View>
            )}



          </View>

          {/* Withdrawal Modal */}
          <Modal
            transparent
            visible={showWithdrawalModal}
            animationType="slide"
            onRequestClose={() => setShowWithdrawalModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                {/* Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Send Money To</Text>
                  <TouchableOpacity onPress={() => setShowWithdrawalModal(false)}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Internal Section */}
                <Text style={styles.sectionTitle}>Internal</Text>
                <View style={styles.optionRow}>
                  {icons1.map((item, index) => (
                    <View key={index} style={styles.optioncontainer}>
                      <TouchableOpacity
                        style={[
                          styles.option,
                          {
                            backgroundColor:
                              selectedIcon === item.Name
                                ? "rgba(193, 153, 69, 0.3)"
                                : "transparent",
                          },
                        ]}
                        onPress={() => {
                          setSelectedIcon(item.Name);

                          if (item.Name === "Wallet") {
                            // Open Wallet modal
                            setShowWithdrawalModal(false);
                            setShowInternalWalletModal(true);
                            return;
                          }

                          if (item.Name === "Pots") {
                            // Check pots availability
                            if (!potsList || potsList.length === 0) {
                              Alert.alert(
                                "No Pots Found",
                                "You currently don’t have any pots. Please create a pot to continue."
                              );
                              return;
                            }

                            if (potsList.length === 1) {
                              Alert.alert(
                                "Not Enough Pots",
                                "You need at least two pots to make an internal transfer. Please create another pot."
                              );
                              return;
                            }

                            // Open Pots modal
                            setShowWithdrawalModal(false);
                            setShowInternalPotsModal(true);
                            return;
                          }
                        }}
                      >
                        <Image source={item.img} style={styles.Image} />
                      </TouchableOpacity>
                      <Text style={styles.optionlable}>{item.Name}</Text>
                    </View>
                  ))}
                </View>

                {/* External Section */}
                <Text style={styles.sectionTitle}>External</Text>
                <View style={styles.optionRow}>
                  {icons2.map((Externalvalue, index) => (
                    <Pressable
                      key={index}
                      style={styles.optioncontainer}
                      onPress={() => {
                        const selected = Externalvalue.Name;
                        setSelectedIcon(index);
                        Externalwalletcheck(selected);
                      }}
                    >
                      <View
                        style={[
                          styles.option,
                          {
                            backgroundColor:
                              selectedIcon === index
                                ? "rgba(193, 153, 69, 0.3)"
                                : "transparent",
                          },
                        ]}
                      >
                        <Image source={Externalvalue.img} style={styles.Image} />
                      </View>
                      <Text style={styles.optionlable}>{Externalvalue.Name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </Modal>


          {/* Deposit Modal */}
          <Modal
            transparent
            visible={showDepositModal}
            animationType="slide"
            onRequestClose={() => setShowDepositModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Add Money From</Text>
                  <TouchableOpacity onPress={() => setShowDepositModal(false)}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Internal</Text>
                <View style={styles.optionRow}>
                  {icons1.map((item, index) => (
                    <View key={index} style={styles.optioncontainer}>
                      <TouchableOpacity
                        style={[styles.option, { backgroundColor: selectedIcon === item.Name ? 'rgba(193, 153, 69, 0.3)' : 'transparent' }]}
                        onPress={() => {
                          setSelectedIcon(item.Name);
                          if (item.Name === "Wallet") {
                            setShowDepositModal(false);            // Close current modal
                            setShowDepositInternalWalletModal(true); // Open next modal
                          }
                          if (item.Name === "Pots") {
                            if (!potsList || potsList.length === 1) {
                              Alert.alert("Info", "You need at least two pots to make an internal transfer. Please create another pot to continue.");
                              return;
                            }
                            setShowDepositModal(false);
                            setShowDepositInternalPotsModal(true);
                          }

                        }}
                      >
                        <Image source={item.img} style={styles.Image} />
                      </TouchableOpacity>
                      <Text style={styles.optionlable}>{item.Name}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.sectionTitle}>External</Text>
                <View style={styles.optionRow}>
                  {icons2.map((Externalvalue, index) => (
                    <Pressable
                      key={index}
                      style={styles.optioncontainer}
                      onPress={() => {
                        const selected = Externalvalue.Name;
                        setSelectedIcon(index);
                        ExternalDepositwalletcheck(selected);
                      }}
                    >
                      <View style={[styles.option, { backgroundColor: selectedIcon === index ? 'rgba(193, 153, 69, 0.3)' : 'transparent' }]}>
                        <Image source={Externalvalue.img} style={styles.Image} />
                      </View>
                      <Text style={styles.optionlable}>{Externalvalue.Name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </Modal>




          {/* Transfer Modals (callbacks wired) */}

          <Internalwallet
            visible={showInternalWalletModal}
            onClose={() => setShowInternalWalletModal(false)}
            pot={pot}
          />

          <Internalpot
            visible={showInternalPotsModal}
            onClose={() => setShowInternalPotsModal(false)}
            pot={pot}
            potsList={pots}
          />

          <Externalwallet
            visible={showExternalWalletModal}
            onClose={() => setShowExternalWalletModal(false)}
            pot={pot}
          />



          <PayMoneyModal
            visible={showExternalCardModal} // This controls the visibility of the *main* transfer screen
            onClose={() => setShowExternalCardModal(false)} // This closes the *main* transfer screen
            pot={pot}
            cameFromHome={false}
          />

          <DepositInternalwallet
            visible={showDepositInternalWalletModal}
            onClose={() => setShowDepositInternalWalletModal(false)}
            pot={pot}
          />

          <DepositInternalpot
            visible={showDepositInternalPotsModal}
            onClose={() => setShowDepositInternalPotsModal(false)}
            pot={pot}
            potsList={pots}
          />

          <DepositExternalwallet
            visible={showDepositExternalWalletModal}
            onClose={() => setShowDepositExternalWalletModal(false)}
            pot={pot}
            walletBalance={pot.saved}
            walletId={pot.id}
          />

          <AddMoneyModal
            visible={showAddMoneyModal}
            onClose={() => {
              console.log('Closing AddMoneyModal');
              setShowAddMoneyModal(false);
            }}
            pot={pot}
            walletBalance={pot.saved}
            walletId={pot.id}
            onWalletRefresh={() => {
              console.log('Refreshing wallet data');
              fetchAllPots();
              fetchTransactions();
            }}
            cameFromHome={false}
          />
        </ScrollView>
      </SafeAreaView>
    </ScrollView>


  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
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
  scrollContainer: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(12),
  },

  card: {
    width: scale(230),
    height: verticalScale(55),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(14),
    marginRight: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#C199451A",
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#000",
  },

  cardSubtitle: {
    fontSize: RFValue(9),
    color: "#00000075",
    fontWeight: "400",
  },

  viewAllCardText: {
    color: "#C19945",
    fontSize: RFValue(9),
    fontWeight: "600",
  },

  goal: {
    color: "#C19945",
    fontWeight: '500',
    fontSize: scale(14),
    marginLeft: 2
  },
  emptyTransactionsText: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.46)",
    marginTop: verticalScale(8),
  },
  txnCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "#C1994566",
    borderWidth: 1,
    shadowRadius: 4,
  },
  txnLeft: {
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
  txnIcon: {
    width: scale(34),
    height: scale(34),
    resizeMode: "contain",
  },

  emptyTransactionsWrapper: {
    alignItems: 'center',
    marginTop: verticalScale(70),
  },
  // txnDescription: {
  //   fontSize: RFValue(12),
  //   color: "rgba(0, 0, 0, 0.46)",
  // },
  txnName: {
    fontWeight: "500",
    fontSize: RFValue(12),
    color: "#333",
  },
  // txnDate: {
  //   fontSize: RFValue(10),
  //   color: "gray",
  //   marginTop: 2
  // },
  txnRight: {
    alignItems: "flex-end",
  },
  // txnAmount: {
  //   fontSize: RFValue(13),
  //   fontWeight: "600",
  //   color: "#000",
  // },
  txnPotName: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "400",
    marginRight: 4,
  },
  notyetimg: {
    width: scale(50),
    height: scale(50),
    resizeMode: "contain",
  },
  txnPotIcon: {
    width: scale(24),
    height: scale(24),
    resizeMode: "contain",
  },

  potCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(24),
    borderWidth: 1,
    borderColor: 'rgba(193, 153, 69, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // elevation: 3,
  },
  potHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  potName: {
    color: '#000',
    fontWeight: '500',
    fontSize: moderateScale(18)
  },
  createdDate: {
    color: 'rgba(0,0,0,0.5)',
    fontSize: 12,
  },
  dateText: { color: '#000' },

  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
  },
  goalHeader: { flexDirection: 'row', alignItems: 'center' },
  goalLabel: { color: '#00000075', fontSize: scale(12), fontWeight: '500', marginRight: scale(2) },
  goalInput: {
    color: '#C19945',
    fontWeight: '500',
    borderWidth: 1,
    borderColor: 'rgba(193, 153, 69, 0.3)',
    borderRadius: 8,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(8),
    marginTop: verticalScale(4),
  },
  goalText: { color: '#C19945', fontWeight: '500', fontSize: scale(14) },
  currencyText: { color: '#000', fontSize: 10, fontWeight: '500' },

  goalDateContainer: { alignItems: 'flex-end' },
  goalDateInput: {
    color: '#000',
    fontWeight: '500',
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 8,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(8),
    marginTop: verticalScale(4),
  },
  goalDateText: { color: '#000', fontWeight: '500', fonntSize: scale(12) },

  balanceLabel: {
    color: '#00000075',
    fontWeight: "500",
    fontSize: scale(18),
  },
  balanceAmount: { color: '#000', fontWeight: '500', fontSize: scale(18), marginLeft: scale(4) },
  investButton: {
    width: '40%',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingVertical: verticalScale(8),
    marginRight: scale(4),
  },

  investTextContainer: {
    alignItems: 'flex-end',
  },

  underlineWrapper: {
    position: 'relative',
    alignItems: 'center',
  },

  investAmountText: {
    color: '#C19945',
    fontWeight: '600',
    fontSize: RFValue(12),
    textAlign: 'right',
    width: '100%',
  },

  textUnderline: {
    position: 'absolute',
    bottom: 0,
    height: 1,
    width: '90%',
    backgroundColor: '#C19945',
  },

  investReturnText: {
    color: '#00000075',
    fontWeight: '600',
    fontSize: RFValue(9),
    textAlign: 'right',
    width: '100%',
    marginTop: 2,
    // marginRight: 2
  },

  tooltipWrapper: {
    position: 'absolute',
    top: verticalScale(16),
    right: scale(4),
    zIndex: 999,
    alignItems: 'center',
  },

  tooltipBox: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#C19945',
    borderTopLeftRadius: moderateScale(10),
    borderBottomRightRadius: moderateScale(10),
    borderBottomLeftRadius: moderateScale(10),
    paddingVertical: verticalScale(2),
    paddingHorizontal: scale(6),
    maxWidth: scale(280),
    shadowColor: '#C19945',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10,
  },

  tooltipText: {
    fontSize: RFValue(8),
    color: '#C19945',
    textAlign: 'right',
    fontWeight: '500',
  },

  progressBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(193, 153, 69, 0.3)',
    borderRadius: 3,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#C19945',
    borderRadius: 3,
  },
  progressText: { color: '#00000066', fontSize: 12, },

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
    gap: scale(32),
  },
  withdrawButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'red',
    borderRadius: 8,
    paddingVertical: verticalScale(8),
    alignItems: 'center',
  },
  withdrawButtonText: { color: 'red', fontWeight: '500' },
  depositButton: {
    flex: 1,
    backgroundColor: 'green',
    borderRadius: 8,
    paddingVertical: verticalScale(9),
    alignItems: 'center',
  },
  depositButtonText: { color: '#fff', fontWeight: '500' },

  transactionsSection: { marginTop: verticalScale(24) },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  transactionTitle: { fontWeight: '500', color: '#000', fontSize: moderateScale(14), },
  viewAllText: { fontSize: moderateScale(12), fontWeight: '400', color: '#000' },

  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: moderateScale(12),
    borderRadius: 8,
    marginBottom: verticalScale(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  transactionLeft: { flexDirection: 'row', alignItems: 'center', gap: scale(12) },
  transactionName: { color: '#000', fontWeight: '600', fontSize: 17 },
  transactionDate: { color: 'rgba(0,0,0,0.5)', fontSize: 12 },
  transactionRight: { flexDirection: 'row', alignItems: 'center', gap: scale(4) },
  transactionAmount: { fontWeight: '500' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: moderateScale(20),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(15),
    paddingHorizontal: scale(8),
  },
  modalTitle: { fontSize: moderateScale(18), fontWeight: '600', color: "black" },
  closeBtn: { fontSize: moderateScale(24), fontWeight: '600', color: 'red' },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
    paddingHorizontal: scale(12),
    color: 'black',
  },
  optionRow: { flexDirection: 'row', gap: scale(15), marginBottom: verticalScale(10) },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: moderateScale(10),
    borderWidth: 1,
    borderColor: 'rgba(199, 163, 72, 0.5)',
    borderRadius: 50,
    maxWidth: scale(58),
    maxHeight: scale(58),
  },
  Image: { width: scale(50), height: scale(50), resizeMode: 'contain' },
  optioncontainer: { justifyContent: 'center', alignItems: 'center', gap: verticalScale(6) },
  optionlable: { fontSize: moderateScale(13), fontWeight: '400', color: "black" },

  txnLeftIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  txnIconBig: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  txnDescription: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
  },
  txnDate: {
    fontSize: RFValue(10),
    color: "gray",
  },
  txnAmount: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "#000",
  },

});

export default PotsDetails;

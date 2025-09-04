// PotsDetails.js (FINAL)

import { View, Text, Image, ScrollView, TouchableOpacity, TextInput, StyleSheet, Modal, Pressable, Alert } from "react-native";
import { useWindowDimensions } from "react-native";
import { useContext, useEffect, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowUp02Icon, ArrowDown02Icon, DeleteThrowIcon, Pen01Icon, ArrowLeft02Icon, MessageQuestionIcon } from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

// Images
import potimg from "../assets/addpotimages/potimg.png";
import carimg from '../assets/addpotimages/carimg.png';
import Homeimg from '../assets/addpotimages/Homeimg.png';
import aeroplaneimg from '../assets/addpotimages/aeroplaneimg.png';
import Emergency from "../assets/addpotimages/emergencyimg.png";
import hajjimg from '../assets/addpotimages/hajjimg.png';
import eduactionimg from '../assets/addpotimages/eduactionimg.png';
import wallet from '../assets/addpotimages/Wallet.png';
import bank from '../assets/addpotimages/Bank.png';
import QR from '../assets/addpotimages/QR.png';
import card from '../assets/addpotimages/Card.png';

import { useNavigation } from "@react-navigation/native";
import { AppContext } from "./ContextApi";

// Withdrawal / Deposit Modals
import Internalwallet from "./WithdrawalModal/Internalwallet";
import Internalpot from "./WithdrawalModal/Internalpot";
import Externalwallet from "./WithdrawalModal/Externalwallet";
import ExternalCard from "./WithdrawalModal/ExternalCard";
import DepositInternalwallet from "./DepositModal/DepositInternalwallet";
import DepositInternalpot from "./DepositModal/DepositInternalpot";
import DepositExternalwallet from "./DepositModal/DepositExternalwallet";
import DepositExternalCard from "./DepositModal/DepositExternalCard";
import { SafeAreaView } from "react-native-safe-area-context";





function PotsDetails({ route }) {

  // Success/Failed Modals (Result)
  const {Success,Failed,setWithdrawalDepositCheck,showDelete,showDeleteSuccess,showDeleteFailed} = useContext(AppContext); 
  const { pot, pots = [] } = route.params || {};                // route.params may or may not exist (sometimes a screen is opened without sending params).If it doesn’t exist, we fallback to {} (empty object) → so destructuring doesn’t crash.Pots → whatever value is inside route.params.pots.but if it’s undefined or not passed, it will default to an empty array [].
  if (!pot) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No pot data found</Text>
      </View>
    );
  }

  const { width } = useWindowDimensions();
  const Navigation = useNavigation();

  const [goal, setGoal] = useState(pot.goal);
  const [goalDate, setGoalDate] = useState("25 July 2025");

  // Raw transactions from backend
  const [transactions, setTransactions] = useState([]);

  // Fresh pots list from backend
  const [allPots, setAllPots] = useState([]);

  // Internal/External selection state
  const [InternalselectedIcon, setInternalSelectedIcon] = useState("Wallet");
  const [ExternalselectedIcon, setExternalSelectedIcon] = useState(null);

  // Editing states
  const [editGoal, setEditGoal] = useState(false);
  const [editGoalDate, setEditGoalDate] = useState(false);

  // Withdraw / Deposit modal visibility
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);

  // Specific transfer modals
  const [showInternalWalletModal, setShowInternalWalletModal] = useState(false);
  const [showInternalPotsModal, setShowInternalPotsModal] = useState(false);
  const [showExternalWalletModal, setShowExternalWalletModal] = useState(false);
  const [showExternalCardModal, setShowExternalCardModal] = useState(false);
  const [showDepositInternalPotsModal, setShowDepositInternalPotsModal] = useState(false);
  const [showDepositInternalWalletModal, setShowDepositInternalWalletModal] = useState(false);
  const [showDepositExternalWalletModal, setShowDepositExternalWalletModal] = useState(false);
  const [showDepositExternalCardModal, setShowDepositExternalCardModal] = useState(false);


  // Icons for pots and options
  const icons = [aeroplaneimg, carimg, Homeimg, Emergency, hajjimg, eduactionimg];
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

  // Delete pot
  const deletePot = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) return Alert.alert("Error", "User not found. Please login again.");

      const backendUrl =
        process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";

      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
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
        onDone: () => Navigation.goBack(),
      })
      }
    } catch (error) {
      console.error("Delete error:", error);
      Alert.alert("Ur Rehman");
    }
  };

  const confirmDelete = () => {
      showDelete({
            id: pot.id,
            name: pot.name,
            amount: pot.saved,
            img: pot.img,
            onConfirm: deletePot,  // 👈 attach callback so Yes button deletes
          });
        };

  // Fetch all pots (fresh)
  const fetchAllPots = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return [];

      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";
      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });

      const data = await res.json();

      if (res.ok && data && data.subWallets) {
        const freshPots = data.subWallets.map((w, idx) => ({
          id: w.subWalletId,
          name: w.subWalletName,
          saved: w.balance || 0,
          balance: (w.balance || 0).toLocaleString(),
          goal: w.targetBalance || 0,
          progress: w.targetBalance > 0 ? (w.balance || 0) / w.targetBalance : 0,
          img: icons[idx % icons.length],
          mainWalletId: data.mainWalletId,
        }));
        return freshPots;
      }
    } catch (error) {
      console.error("Error fetching fresh pots:", error);
    }
    return [];
  };

  // FETCH_TRANSACTIONS — store payload.transactionHistory
  const fetchTransactions = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";
      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          walletId: pot.id,           // <- server is already returning correct data for this
          page: "0",
          size: "50",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });

      const data = await res.json();
      // Expecting { transactionHistory: [...] }
      console.log("TX payload:", data);

      if (res.ok && data && Array.isArray(data.transactionHistory)) {
        setTransactions(data.transactionHistory);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
      setTransactions([]);
    }
  };

  // (Optional) Update target goal (left as you had)
  const updatePotGoal = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";
      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_WALLET", // (server side should handle your actual update type)
          uuid,
          subWalletId: pot.id,
          targetBalance: Number(goal),
        }),
      });

      if (res.ok) {
        Alert.alert("Success", "Goal updated successfully!");
      } else {
        Alert.alert("Error", "Failed to update goal.");
      }
    } catch (error) {
      console.error("Error updating goal:", error);
      Alert.alert("Error", "An error occurred. Please try again.");
    }
  };

  // Load data on mount & when pot changes
  useEffect(() => {
    (async () => {
      const freshPots = await fetchAllPots();
      setAllPots(freshPots);
    })();
    fetchTransactions();
  }, [pot.id]);

  // Pots list for Internal Pots modal
  const potsList = allPots.length > 0 ? allPots : (Array.isArray(pots) ? pots : []);

  // Filter only transactions related to this pot
  const filteredTx = useMemo(() => {
    if (!Array.isArray(transactions)) return [];
    return transactions.filter(
      (tx) => tx?.fromWalletId === pot.id || tx?.toWalletId === pot.id
    );
  }, [transactions, pot.id]);

  // External target checks
  function Externalwalletcheck(selected) {
    if (selected === "Wallet"){ 
      setShowExternalWalletModal(true);
    }else if (selected === "Card"){
     setShowExternalCardModal(true)
    }
    // QR/Bank/Card — handle later
  }
  function ExternalDepositwalletcheck(selected) {
    if (selected === "Wallet"){ 
      setShowDepositExternalWalletModal(true);
    }else if(selected === "Card"){
      setShowDepositExternalCardModal(true)
    }

    // QR/Bank/Card — handle later
  }

  const progressPct = pot.goal > 0 && isFinite(pot.goal)
    ? Math.min(100, Math.max(0, (Number(pot.saved || 0) / Number(pot.goal || 0)) * 100))
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity accessibilityLabel="Back to Pots" onPress={() => Navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={25} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel="Help">
          <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="rgba(193, 153, 69, 0.8)" />
        </TouchableOpacity>
      </View>

      {/* Pot Card */}
      <View style={[styles.potCard, { minHeight: width < 400 ? 250 : 300 }]}>
        <View style={styles.potHeader}>
          <Image
            source={pot.img}
            style={{ width: width * 0.15, height: width * 0.15, borderRadius: (width * 0.15) / 2 }}
            resizeMode="contain"
          />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={[styles.potName, { fontSize: width < 400 ? 16 : 18 }]}>{pot.name}</Text>
                <Text style={styles.createdDate}>
                  Created at: <Text style={styles.dateText}>25 July 2025</Text>
                </Text>
              </View>

              {/* Delete */}
              <TouchableOpacity onPress={confirmDelete}>
                <HugeiconsIcon icon={DeleteThrowIcon} size={30} color="rgba(213, 18, 18, 1)" strokeWidth={1.5} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Goal + Date */}
        <View style={styles.goalRow}>
          <View>
            <View style={styles.goalHeader}>
              <Text style={styles.goalLabel}>Goal</Text>
              <HugeiconsIcon icon={Pen01Icon} size={12} color="#A0A0A0" style={{ marginLeft: 4 }} />
            </View>
            <TouchableOpacity onPress={() => setEditGoal(true)}>
              {editGoal ? (
                <TextInput
                  value={String(goal)}
                  onChangeText={setGoal}
                  onBlur={() => { setEditGoal(false); updatePotGoal(); }}
                  style={[styles.goalInput, { fontSize: width < 400 ? 14 : 16 }]}
                  keyboardType="numeric"
                />
              ) : (
                <Text style={[styles.goalText, { fontSize: width < 400 ? 14 : 16 }]}>
                  <Text style={styles.currencyText}>AED {Number(goal || 0).toLocaleString()}</Text>
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.goalDateContainer}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalLabel}>Goal Date</Text>
              <HugeiconsIcon icon={Pen01Icon} size={12} color="#A0A0A0" style={{ marginLeft: 4 }} />
            </View>
            <TouchableOpacity onPress={() => setEditGoalDate(true)}>
              {editGoalDate ? (
                <TextInput
                  value={goalDate}
                  onChangeText={setGoalDate}
                  onBlur={() => setEditGoalDate(false)}
                  style={[styles.goalDateInput, { fontSize: width < 400 ? 14 : 16 }]}
                />
              ) : (
                <Text style={[styles.goalDateText, { fontSize: width < 400 ? 14 : 16 }]}>{goalDate}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Balance + Progress */}
        <View style={styles.balanceSection}>
          <Text style={[styles.balanceLabel, { fontSize: width < 400 ? 14 : 16 }]}>Balance</Text>
          <Text style={[styles.balanceAmount, { fontSize: width < 400 ? 18 : 22 }]}>
            AED {Number(pot.saved || 0).toLocaleString()}
          </Text>
          <View className="items-end">
          <Text style={styles.progressText}>{progressPct.toFixed(1)}%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progressPct}%` }]} />
          </View>
          
        </View>

        {/* Withdraw / Deposit Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.withdrawButton}
            onPress={() => {
              setShowWithdrawalModal(true)
              setWithdrawalDepositCheck("Withdrawal")
             }}
            accessibilityLabel="Withdraw from Pot">
            <Text style={styles.withdrawButtonText}>Withdrawal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.depositButton}
            onPress={() => {
              setShowDepositModal(true)
              setWithdrawalDepositCheck("Deposit")
            }}
            accessibilityLabel="Deposit to Pot"
          >
            <Text style={styles.depositButtonText}>Deposit</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Transactions */}
      <View style={styles.transactionsSection}>
        <View style={styles.transactionHeader}>
          <Text style={[styles.transactionTitle, { fontSize:  width < 400 ? 16 : 18 }]}>Pot Transactions</Text>
          <TouchableOpacity accessibilityLabel="View All Transactions">
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {filteredTx.length === 0 ? (
          <Text style={{ color: "gray", textAlign: "center", marginVertical: 10 }}>
            No transactions found
          </Text>
        ) : (
          filteredTx.map((t) => {
            const isCredit = t.transactionType === "CREDIT";
            const sign = isCredit ? "+" : "-";
            const amountText = `AED ${Number(t.amount || 0).toLocaleString()}`;
            const when = t.dateTime ? new Date(t.dateTime).toLocaleString() : "--";
            // Show counterparty name for clarity
            const counterparty =
              t.toWalletId === pot.id ? t.fromWallet : t.toWallet;

            return (
              <View key={t.transactionId} style={styles.transactionRow}>
                <View style={styles.transactionLeft}>
                  <Image
                    source={pot.img}
                    style={{ width: width * 0.09, height: width * 0.09 }}
                    resizeMode="contain"
                  />
                  <View>
                    <Text style={styles.transactionName}>
                      {counterparty || pot.name}
                    </Text>
                    <Text style={styles.transactionDate}>{when}</Text>
                    {!!t.description && (
                      <Text style={[styles.transactionDate, { maxWidth: width * 0.6 }]}>
                        {t.description}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.transactionRight}>
                  <Text
                    style={[
                      styles.transactionAmount,
                      { color: isCredit ? "green" : "red" },
                    ]}
                  >
                    {sign} {amountText}
                  </Text>
                  <HugeiconsIcon
                    icon={isCredit ?  ArrowDown02Icon:ArrowUp02Icon }
                    size={18}
                    color={isCredit ? "green" : "red"}
                  />
                </View>
              </View>
            );
          })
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
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money To</Text>
              <TouchableOpacity onPress={() => setShowWithdrawalModal(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Internal</Text>
            <View style={styles.optionRow}>
              {icons1.map((item, index) => (
                <View key={index} style={styles.optioncontainer}>
                  <TouchableOpacity
                    style={[styles.option, { backgroundColor: InternalselectedIcon === item.Name ? 'rgba(193, 153, 69, 0.3)' : 'transparent' }]}
                    onPress={() => {
                      setInternalSelectedIcon(item.Name);
                      if (item.Name === "Wallet") setShowInternalWalletModal(true);
                      if (item.Name === "Pots") setShowInternalPotsModal(true);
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
                    setExternalSelectedIcon(index);
                    Externalwalletcheck(selected);
                  }}
                >
                  <View style={[styles.option, { backgroundColor: ExternalselectedIcon === index ? 'rgba(193, 153, 69, 0.3)' : 'transparent' }]}>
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
                    style={[styles.option, { backgroundColor: InternalselectedIcon === item.Name ? 'rgba(193, 153, 69, 0.3)' : 'transparent' }]}
                    onPress={() => {
                      setInternalSelectedIcon(item.Name);
                      if (item.Name === "Wallet") setShowDepositInternalWalletModal(true);
                      if (item.Name === "Pots") setShowDepositInternalPotsModal(true);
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
                    setExternalSelectedIcon(index);
                    ExternalDepositwalletcheck(selected);
                  }}
                >
                  <View style={[styles.option, { backgroundColor: ExternalselectedIcon === index ? 'rgba(193, 153, 69, 0.3)' : 'transparent' }]}>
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
        potsList={potsList}
      />

      <Externalwallet
        visible={showExternalWalletModal}
        onClose={() => setShowExternalWalletModal(false)}
        pot={pot}
      />

       <ExternalCard
         visible={showExternalCardModal}
         onClose={() => setShowExternalCardModal(false)}
         pot={pot}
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
        potsList={potsList}
      />

      <DepositExternalwallet
        visible={showDepositExternalWalletModal}
        onClose={() => setShowDepositExternalWalletModal(false)}
        pot={pot}
      />

      <DepositExternalCard
        visible={showDepositExternalCardModal}
        onClose={() => setShowDepositExternalCardModal(false)}
        pot={pot}
      />
      
    </SafeAreaView>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(20),
  },

  // ===== HEADER =====
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: verticalScale(15),
    marginTop: verticalScale(0),
    paddingHorizontal: scale(2),
    paddingVertical: verticalScale(15),
    borderBottomColor: 'rgba(199, 163, 72, 0.5)',
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },

  // ===== POT CARD =====
  potCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(193, 153, 69, 0.3)',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(24),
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
  },
  createdDate: {
    color: 'rgba(0,0,0,0.5)',
    fontSize: 12,
  },
  dateText: {
    color: '#000',
  },

  // ===== GOAL SECTION =====
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalLabel: {
    color: 'rgba(0,0,0,0.5)',
    fontSize: 12,
  },
  goalInput: {
    color: '#C19945',
    fontWeight: '500',
    borderWidth: 1,
    borderColor: 'rgba(193, 153, 69, 0.3)',
    borderRadius: 8,
    marginTop: verticalScale(4),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(8),
  },
  goalText: {
    color: '#C19945',
    fontWeight: '500',
    marginTop: verticalScale(4),
  },
  currencyText: {
    color: '#000',
    fontSize: 10,
  },

  // ===== GOAL DATE =====
  goalDateContainer: {
    alignItems: 'flex-end',
  },
  goalDateInput: {
    color: '#000',
    fontWeight: '500',
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 8,
    marginTop: verticalScale(4),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(8),
  },
  goalDateText: {
    color: '#000',
    fontWeight: '500',
    marginTop: verticalScale(4),
  },

  // ===== BALANCE =====
  balanceSection: {
    marginTop: verticalScale(16),
  },
  balanceLabel: {
    color: 'rgba(0,0,0,0.5)',
  },
  balanceAmount: {
    color: '#000',
    fontWeight: '600',
    marginTop: verticalScale(4),
  },
  progressBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(193, 153, 69, 0.3)',
    borderRadius: 3,
    marginTop: verticalScale(8),
  },
  progressBar: {
    height: 6,
    backgroundColor: '#C19945',
    borderRadius: 3,
  },
  progressText: {
    color: '#C19945',
    fontSize: 12,
    marginTop: verticalScale(4),
  },

  // ===== BUTTONS =====
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
    gap: scale(8),
  },
  withdrawButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'red',
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  withdrawButtonText: {
    color: 'red',
    fontWeight: '500',
  },
  depositButton: {
    flex: 1,
    backgroundColor: 'green',
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  depositButtonText: {
    color: '#fff',
    fontWeight: '500',
  },

  // ===== TRANSACTIONS =====
  transactionsSection: {
    marginTop: verticalScale(24),
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  transactionTitle: {
    fontWeight: '700',
    color: '#000',
  },
  viewAllText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: verticalScale(8),
    padding: moderateScale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  transactionName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#000',
  },
  transactionDate: {
    fontSize: 12,
    color: 'rgba(0,0,0,0.5)',
  },
  transactionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  transactionAmount: {
    fontWeight: '500',
  },

  // ===== MODAL =====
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
  modalTitle: {
    fontSize: moderateScale(18),
    fontWeight: '800',
    color: 'black',
  },
  closeBtn: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: 'red',
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
    paddingHorizontal: scale(12),
    color: 'black',
  },

  // ===== OPTIONS =====
  optionRow: {
    flexDirection: 'row',
    gap: scale(15),
    marginBottom: verticalScale(10),
  },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(199, 163, 72, 0.5)',
    borderRadius: 50,
    maxWidth: scale(58),
    maxHeight: scale(58),
    padding: moderateScale(10),
  },
  Image: {
    width: scale(50),
    height: scale(50),
    resizeMode: 'contain',
  },
  optioncontainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: verticalScale(6),
  },
  optionlable: {
    fontSize: moderateScale(13),
    fontWeight: '400',
    color: 'black',
  },
});

export default PotsDetails;

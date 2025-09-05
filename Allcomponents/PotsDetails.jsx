import { 
  View, Text, Image, ScrollView, TouchableOpacity, TextInput, 
  StyleSheet, Modal, Pressable, Alert, FlatList 
} from "react-native";

import { RFValue } from "react-native-responsive-fontsize";
import { useWindowDimensions } from "react-native";
import { useContext, useEffect, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { 
  ArrowUp02Icon, ArrowDown02Icon, DeleteThrowIcon, Pen01Icon, 
  ArrowLeft02Icon, MessageQuestionIcon 
} from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { AppContext } from "./ContextApi";

// Images
import potimg from "../assets/addpotimages/potimg.png";
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import wallet from '../assets/addpotimages/Wallet.png';
import bank from '../assets/addpotimages/Bank.png';
import QR from '../assets/addpotimages/QR.png';
import card from '../assets/addpotimages/Card.png';
import defaultimg from "../assets/addpotimages/user.png"; // fallback

import { useNavigation } from "@react-navigation/native";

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
import Internalwallet from "./WithdrawalModal/Internalwallet";
import Internalpot from "./WithdrawalModal/Internalpot";
import Externalwallet from "./WithdrawalModal/Externalwallet";
import ExternalCard from "./WithdrawalModal/ExternalCard";
import DepositInternalwallet from "./DepositModal/DepositInternalwallet";
import DepositInternalpot from "./DepositModal/DepositInternalpot";
import DepositExternalwallet from "./DepositModal/DepositExternalwallet";
import DepositExternalCard from "./DepositModal/DepositExternalCard";
import AddMoneyModal from "./AddMoneyModal";
import PayMoneyModal from "./PayMoneyModal";



function PotsDetails({ route }) {

    const {setWithdrawalDepositCheck,showDelete,showDeleteSuccess,showDeleteFailed} = useContext(AppContext);   
  const { pot, pots = [] } = route.params || {};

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
  const [transactions, setTransactions] = useState([]);
  const [allPots, setAllPots] = useState([]);
  const [InternalselectedIcon, setInternalSelectedIcon] = useState("Wallet");
  const [ExternalselectedIcon, setExternalSelectedIcon] = useState(null);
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

  // Safe pot icon lookup
  const getSafePotIcon = (name) => {
    if (!name) return defaultimg;
    const key = name.toLowerCase().replace(/\s/g, "");
    return potIcons[key] || defaultimg;
  };

  const normalizeName = (name) => name ? name.toLowerCase().replace(/\s/g, "") : "";

  const deletePot = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return Alert.alert("Error", "User not found.");

      const backendUrl =
        process.env.EXPO_PUBLIC_BACKEND_URL || "https://3e3caa0ca697.ngrok-free.app";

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
      console.error(error);
      Alert.alert("Error", "Something went wrong.");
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

  const fetchAllPots = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return [];

      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "https://3e3caa0ca697.ngrok-free.app";
      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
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

      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "https://3e3caa0ca697.ngrok-free.app";
      const res = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          walletId: pot.id,
          page: "0",
          size: "50",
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

  const progressPct = pot.goal > 0 && isFinite(pot.goal)
    ? Math.min(100, Math.max(0, (Number(pot.saved || 0) / Number(pot.goal || 0)) * 100))
    : 0;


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
      console.log('Card selected - pot object:', pot);
      console.log('pot.saved:', pot.saved);
      console.log('pot.id:', pot.id);
      setShowDepositModal(false); // Close the deposit selection modal first
      setShowAddMoneyModal(true); // Open AddMoneyModal
    }

    // QR/Bank/Card — handle later
  }


  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => Navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={25} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity>
          <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="rgba(193,153,69,0.8)" />
        </TouchableOpacity>
      </View>

      {/* Pot Card */}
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
    borderWidth:1
  }}
>
  <Image
    source={pot.img}
    style={{ width: width * 0.12, height: width * 0.12, borderRadius: (width * 0.12)/2 }}
    resizeMode="contain"
  />
</View>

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
                  <Text style={styles.currencyText}>AED<Text style={styles.goal} className="text-xl font-semibold">{Number(goal || 0).toLocaleString()} </Text></Text>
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
          <Text style={[styles.balanceLabel, { fontSize: width < 400 ? 15 : 18 }]}>Balance</Text>
          <Text style={[styles.balanceAmount, { fontSize: width < 400 ? 18 : 22 }]}>
            AED {Number(pot.saved || 0).toLocaleString()}
          </Text>
          <View className="items-end">
          <Text style={styles.progressText}>{progressPct.toFixed(1)}%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progressPct}% `}]} />
          </View>
          
        </View>

        {/* Withdraw / Deposit Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.withdrawButton}
            onPress={() =>{ 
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
            onPress={() =>{ 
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
          <Text style={[styles.transactionTitle, { fontSize:  width < 400 ? 16 : 18 }]}>Recent Transactions</Text>
          <TouchableOpacity accessibilityLabel="View All Transactions">
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {/* {filteredTx.length === 0 ? (
          <Text style={{ color: "gray", textAlign: "center", marginVertical: 10 }}>
            No transactions found
          </Text>
        ) : (
          filteredTx.map((t) => {
            const isCredit = t.transactionType === "CREDIT";
            const sign = isCredit ? "+" : "-";
            const amountText = AED ${Number(t.amount || 0).toLocaleString()};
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
      </View> */}

{filteredTx.length === 0 ? (
  <Text style={{ textAlign: "center", marginTop: 10 }}>No transactions found</Text>
) : (
<FlatList
  data={filteredTx}
  scrollEnabled={false}
  keyExtractor={(item) => item.transactionId}
  renderItem={({ item }) => {
    const isCredit = item.transactionType === "CREDIT";
    const topLine = isCredit ? "Received From" : "Payment To";
    const bigLabel = isCredit ? item.fromWallet : item.toWallet;
    const smallLabel = isCredit ? item.toWallet : item.fromWallet;

    // Normalize wallet names for icon lookup
    const leftIcon =
      item.transactionLevel === "EXTERNAL"
        ? defaultimg
        : getSafePotIcon(normalizeName(bigLabel), defaultimg);

    const rightIcon = getSafePotIcon(normalizeName(smallLabel), defaultimg);

    return (
      <View style={styles.txnCard}>
        <View style={styles.txnLeft}>
          <Image source={leftIcon} style={styles.txnIcon} />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.txnDescription}>{topLine}</Text>
          <Text style={styles.txnName}>{bigLabel || "Unknown"}</Text>
          <Text style={styles.txnDate}>
            {item.date ? new Date(item.date).toLocaleDateString() : "-"}
          </Text>
        </View>

        <View style={styles.txnRight}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={styles.txnAmount}>
              <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
              {Number(item.amount || 0).toLocaleString()}
            </Text>
            {isCredit ? (
              <HugeiconsIcon icon={ArrowDown02Icon} size={16} color="green" />
            ) : (
              <HugeiconsIcon icon={ArrowUp02Icon} size={16} color="red" />
            )}
          </View>

          {smallLabel && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
              <Text style={styles.txnPotName}>{smallLabel}</Text>
              <Image source={rightIcon} style={styles.txnPotIcon} />
            </View>
          )}
        </View>
      </View>
    );
  }}
  contentContainerStyle={{ paddingVertical: 10 }}
/>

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

       <PayMoneyModal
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
        walletBalance={pot.saved}
        walletId={pot.id}
      />

      <AddMoneyModal
        visible={showDepositExternalCardModal}
        onClose={() => setShowDepositExternalCardModal(false)}
        walletBalance={pot.saved}
        walletId={pot.id}
        pot={pot}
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
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(15),
    // paddingVertical: verticalScale(20),
    backgroundColor: '#fff',
  },
 header: {
    width: '100%',
    // padding:10,

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: '3%',
    paddingVertical: RFValue(12),
    backgroundColor: '#fff',
    shadowColor: 'gray',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
    marginBottom: verticalScale(10),
     paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),

  },
  goal:{
    color:"rgba(193, 153, 69, 0.9)",
    // fontWeight: '700',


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
txnDescription: {
  fontSize: RFValue(12),
  color: "rgba(0, 0, 0, 0.46)",
},
txnName: {
  fontWeight: "700",
  fontSize: RFValue(12),
  color: "#333",
},
txnDate: {
  fontSize: RFValue(10),
  color: "gray",
  marginTop: 2,
},
txnRight: {
  alignItems: "flex-end",
},
txnAmount: {
  fontSize: RFValue(13),
  fontWeight: "600",
  color: "#000",
},
txnPotName: {
  fontSize: RFValue(10),
  color: "rgba(0, 0, 0, 0.46)",
  fontWeight: "600",
  marginRight: 4,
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
  goalLabel: { color: 'rgba(0,0,0,0.5)', fontSize: 12 },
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
  goalText: { color: '#C19945', fontWeight: '500', marginTop: verticalScale(4) },
  currencyText: { color: '#000', fontSize: 10 },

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
  goalDateText: { color: '#000', fontWeight: '500', marginTop: verticalScale(4) },

  balanceSection: { marginTop: verticalScale(16) },
  balanceLabel: { color: 'rgba(0,0,0,0.5)',
    fontWeight:"700"
   },
  balanceAmount: { color: '#000', fontWeight: '600', marginTop: verticalScale(4) },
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
  progressText: { color: '#C19945', fontSize: 12, marginTop: verticalScale(4) },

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
    paddingVertical: verticalScale(8),
    alignItems: 'center',
  },
  withdrawButtonText: { color: 'red', fontWeight: '500' },
  depositButton: {
    flex: 1,
    backgroundColor: 'green',
    borderRadius: 8,
    paddingVertical: verticalScale(8),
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
  transactionTitle: { fontWeight: '700', color: '#000' },
  viewAllText: { fontSize: 15, fontWeight: '700', color: '#000' },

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
  transactionName: { color: '#000', fontWeight: '700', fontSize:17 },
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
  modalTitle: { fontSize: moderateScale(18), fontWeight: '800', color: "black" },
  closeBtn: { fontSize: moderateScale(24), fontWeight: '700', color: 'red' },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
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
});

export default PotsDetails;
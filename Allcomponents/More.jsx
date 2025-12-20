import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  FlatList,
  PixelRatio
} from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  Settings01Icon,
  Search01Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  CancelCircleIcon,
} from "@hugeicons/core-free-icons";


import { AppContext } from "./ContextApi";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ================== Pot Images ==================
import paytomobileimg from "../assets/Paymentscreenimg/paytomobile.png";
import Broadbandimg from "../assets/Paymentscreenimg/broadband.png";
import rechargeimg from "../assets/Paymentscreenimg/recharge.png";
import selftranferimg from "../assets/Paymentscreenimg/selftransfer.png";
import Electricityimg from "../assets/Paymentscreenimg/electricity.png";
import ScanQRImg from "../assets/addpotimages/QR.png";
import BanktransferImg from "../assets/addpotimages/Bank.png";
import Cardimg from "../assets/addpotimages/Card.png";

import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";
import potimg from "../assets/addpotimages/potimg.png";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import CommonHeader from "../Allcomponents/Reuseble componenets/CommonHeader";

// ================== Pot Mapping ==================
const potIcons = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  vacation: aeroplaneimg,
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  mainwallet: walletimg,
  wallet: walletimg,
  external: userimg,
  pot: potimg,
};

const PaymentsScreen = () => {
  const { BACKEND_URL, useAppStatusBar } = useContext(AppContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);


  const navigation = useNavigation();

  // this statusbar works in all screens except potstack
  useAppStatusBar("#ffffff", "dark-content");
  let pr = PixelRatio.get()
  let figma = 24;
  let finalvalue = figma / pr
  console.log(finalvalue, "hbcikebhcvobgvidgodbkgsuca");


  // ================== Fetch Transactions ==================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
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
          size: "2", // sirf 2 recent txn
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });

      const data = await res.json();
      console.log("transactions response:", data);

      if (res.ok && data) {
        setTransactions(data.transactionHistory || []);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // ================== Helper ==================
  const getIcon = (iconName) => {
    if (!iconName) return walletimg;
    const key = iconName.toLowerCase().trim();
    return potIcons[key] || walletimg;
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: "white" }}>



      <SafeAreaView style={styles.container}>

        {/* Header */}
        <CommonHeader
          title="Payments"
          hideBack={true}
          alignLeft={true}
          rightComponent={
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(18) }}>
              <TouchableOpacity>
                <HugeiconsIcon icon={Settings01Icon} size={20} />
              </TouchableOpacity>
              <TouchableOpacity>
                <HugeiconsIcon icon={MessageQuestionIcon} size={20} color="rgba(193,153,69,0.8)" />
              </TouchableOpacity>
            </View>
          }
        />


        {/* Search */}
        <View style={{ paddingHorizontal: moderateScale(14) }}>
          <View style={styles.searchBar}>
            <HugeiconsIcon icon={Search01Icon} size={24} color="#C7A348" />
            <TextInput
              placeholder="Pay to Phone"
              placeholderTextColor="#C7A348"
              style={{ flex: 1, color: "#C7A348", marginLeft: 6 }}
            />
          </View>

          {/* Quick Actions */}
          <View
            style={{
              gap: scale(13),
              borderColor: "rgba(193, 153, 69, 0.4)",
              borderWidth: 1,
              paddingHorizontal: moderateScale(7),
            }}
          >
            <View style={styles.section}>
              <View style={styles.quickRow}>
                <TouchableOpacity onPress={() => navigation.navigate("Paytomobile")} style={styles.quickBox}>

                  <View style={styles.circleWrap}>
                    <Image source={paytomobileimg} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Pay to mobile</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickBox}
                  onPress={() => navigation.navigate('QRscreen')}
                >
                  <View style={styles.circleWrap}>
                    <Image source={ScanQRImg} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Scan{"\n"}QR</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickBox}
                  onPress={() => navigation.navigate('Testimonial')}
                >
                  <View style={styles.circleWrap}>
                    <Image source={BanktransferImg} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Bank{"\n"}transfer</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickBox} onPress={() => navigation.navigate("ChangeMPINScreen")} >
                  <View style={styles.circleWrap}>
                    <Image source={selftranferimg} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Self{"\n"}transfer</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bills & Recharges */}
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>Bills & recharges</Text>
                <TouchableOpacity onPress={() => {
                  navigation.navigate("TransactionsHistory")
                }}>
                  <Text style={styles.viewAllbill}>View All</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.billsRow}>
                <TouchableOpacity onPress={() => navigation.navigate("Firsttimeinvtcreen")} style={styles.billBox}>
                  <View style={styles.circleWrap}>
                    <Image source={rechargeimg} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Recharge</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate("PotInvestScreen")} style={styles.billBox}>
                  <View style={styles.circleWrap}>
                    <Image source={Electricityimg} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Electricity</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.billBox}
                  onPress={() => navigation.navigate('GlobalPotChatTransactionScreen')}
                >
                  <View style={styles.circleWrap}>
                    <Image source={Broadbandimg} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Broadband</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Globalpotscreen')}
                  style={styles.billBox}>
                  <View style={styles.circleWrap}>
                    <Image source={Cardimg} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Card</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>



          {/* Recent Transactions */}
          <View style={styles.recenttrz}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator size="small" style={{ marginTop: 20 }} />
            ) : transactions.length === 0 ? (
              <Text style={{ textAlign: "center", marginTop: 20 }}>
                No transactions found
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
                  const topLine = isCredit ? "Received From" : "Payment To";


                  console.log("hellllllll0000", item.toWallet, item.fromWallet);

                  const externalLabel = isCredit ? item.fromWallet : item.toWallet;
                  const selfLabel = isCredit ? item.toWallet : item.fromWallet;

                  const externalIcon = getIcon(
                    isCredit
                      ? item.fromWalletIcon || item.fromWallet
                      : item.toWalletIcon || item.toWallet
                  );
                  const selfIcon = getIcon(
                    isCredit
                      ? item.toWalletIcon || item.toWallet
                      : item.fromWalletIcon || item.fromWallet
                  );

                  const isFailed = item.status === "FAILED";

                  return (
                    <View style={styles.txnCard}>
                      {/* Left Icon */}
                      <View style={styles.txnLeftIconWrapper}>
                        <Image source={externalIcon} style={styles.txnIconBig} />
                      </View>

                      {/* Middle */}
                      <View style={{ flex: 1 }}>
                        <Text style={styles.txnDescription}>{topLine}</Text>
                        <Text
                          style={{
                            fontWeight: "700",
                            fontSize: RFValue(12),
                            color: "#333",
                          }}
                        >
                          {externalLabel || "Unknown"}
                        </Text>
                        <Text style={styles.txnDate}>
                          {item.date || item.dateTime || ""}
                        </Text>
                      </View>

                      {/* Right */}
                      <View style={{ alignItems: "flex-end" }}>
                        <View
                          style={{ flexDirection: "row", alignItems: "center" }}
                        >
                          <Text style={styles.txnAmount}>
                            <Text style={{ fontWeight: "500", fontSize: 12 }}>
                              AED
                            </Text>{" "}
                            {Number(item.amount || 0).toLocaleString()}
                          </Text>
                          {!isFailed && (
                            <HugeiconsIcon
                              icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                              size={scale(16)}
                              color={isCredit ? "green" : "red"}
                            />
                          )}
                        </View>

                        {selfLabel ? (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              marginTop: 4,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: RFValue(10),
                                color: "rgba(0, 0, 0, 0.46)",
                                fontWeight: "600",
                                marginRight: 4,
                              }}
                            >
                              {selfLabel}
                            </Text>
                            <Image
                              source={selfIcon}
                              style={{ width: scale(24), height: scale(24) }}
                            />
                          </View>
                        ) : null}

                        {isFailed && (
                          <View
                            style={{
                              flexDirection: "row",
                              gap: scale(4),
                              marginTop: 4,
                            }}
                          >
                            <Text
                              style={{
                                color: "red",
                                fontSize: RFValue(10),
                                fontWeight: "700",
                              }}
                            >
                              Failed
                            </Text>
                            <HugeiconsIcon
                              icon={CancelCircleIcon}
                              size={scale(16)}
                              color="red"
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
        </View>
      </SafeAreaView>
    </ScrollView>


  );
};

export default PaymentsScreen;

// ================== Styles ==================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },

  searchBar: {
    width: "100%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    marginVertical: verticalScale(6),
    marginBottom: verticalScale(18),
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    height: verticalScale(45),
  },

  section: {
    marginBottom: moderateScale(23),
    gap: scale(15),
  },
  recenttrz: {
    marginTop: moderateScale(29),
    gap: scale(15),

  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "black",
  },
  viewAll: {
    fontSize: RFValue(12),
    color: "black",
    fontWeight: "400",
  },
  viewAllbill: {
    fontSize: RFValue(12),
    color: "gray",
    fontWeight: "400",
  },

  quickRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(12),
  },
  quickBox: {
    width: "22%",
    alignItems: "center",
  },
  circleWrap: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: moderateScale(26),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(6),
    borderWidth: 1,
    borderColor: `rgba(193, 153, 69, 0.4)`,
  },
  quickImage: {
    width: moderateScale(32),
    height: moderateScale(32),
  },
  quickLabel: {
    fontSize: RFValue(11),
    color: "black",
    textAlign: "center",
    fontWeight: "500",
    lineHeight: RFValue(13),
  },

  billsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(14),
  },
  billBox: {
    width: "23%",
    alignItems: "center",
  },
  billImage: {
    width: moderateScale(32),
    height: moderateScale(32),
  },
  billLabel: {
    fontSize: RFValue(11),
    color: "black",
    textAlign: "center",
    fontWeight: "500",
    marginTop: verticalScale(6),
  },

  // ================= Pot.js style for Recent Transactions =================
  txnCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: moderateScale(10),
    padding: moderateScale(12),
    marginTop: moderateScale(10),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  txnLeftIconWrapper: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(46),
    backgroundColor: "rgba(193, 153, 69, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  txnIconBig: {
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },
  txnDescription: {
    fontSize: RFValue(11),
    color: "rgba(0, 0, 0, 0.46)",
  },
  txnDate: {
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  txnAmount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
    marginRight: 4,
  },
});


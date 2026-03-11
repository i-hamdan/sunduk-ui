import React, {useContext, useEffect, useState} from "react";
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
} from "react-native";
import {RFValue} from "react-native-responsive-fontsize";
import {scale, verticalScale, moderateScale} from "react-native-size-matters";
import {HugeiconsIcon} from "@hugeicons/react-native";
import {
  Search01Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  CancelCircleIcon,
} from "@hugeicons/core-free-icons";

import {AppContext} from "./ContextApi";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {useNavigation} from "@react-navigation/native";
import {SafeAreaView} from "react-native-safe-area-context";

import AvatarHomeHeader from "../Allcomponents/Reuseble componenets/AvatarHomeHeader";

//   VPS images (local assets removed)
// NOTE: is import path ko apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../src/utils/constants/images';

// ================== Helpers ==================
const asUri = (u) => ({uri: u});

const normalizeKey = (v) =>
  String(v || "")
    .trim()
    .toLowerCase()
    .replace(/\s/g, "")
    .replace(/[0-9]/g, "");

// ================== Pot Icon Mapping (REMOTE) ==================
const potIcons = {
  car: asUri(IMAGES.addpotimages.carimg),
  home: asUri(IMAGES.addpotimages.homeimg),
  aeroplane: asUri(IMAGES.addpotimages.aeroplaneimg),
  vacation: asUri(IMAGES.addpotimages.aeroplaneimg),
  emergency: asUri(IMAGES.addpotimages.emergencyimg),
  hajj: asUri(IMAGES.addpotimages.hajjimg),
  education: asUri(IMAGES.addpotimages.eduactionimg),
  mainwallet: asUri(IMAGES.addpotimages.wallet),
  wallet: asUri(IMAGES.addpotimages.wallet),
  external: asUri(IMAGES.addpotimages.user),
  pot: asUri(IMAGES.addpotimages.potimg),
  default: asUri(IMAGES.addpotimages.wallet),
};

// ================== Quick Actions (REMOTE) ==================
const QUICK = {
  payToMobile: asUri(IMAGES.paymentscreenimg.paytomobile),
  broadband: asUri(IMAGES.paymentscreenimg.broadband),
  recharge: asUri(IMAGES.paymentscreenimg.recharge),
  selfTransfer: asUri(IMAGES.paymentscreenimg.selftransfer),
  electricity: asUri(IMAGES.paymentscreenimg.electricity),

  scanQr: asUri(IMAGES.addpotimages.qr),
  bankTransfer: asUri(IMAGES.addpotimages.bank),
  card: asUri(IMAGES.addpotimages.card),
};

const PaymentsScreen = () => {
  const {BACKEND_URL, useAppStatusBar} = useContext(AppContext);

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // userData for header
  const [userData, setUserData] = useState(null);

  const navigation = useNavigation();

  useAppStatusBar("#ffffff", "dark-content");

  const loadUserData = async () => {
    const storedUser = await AsyncStorage.getItem("userData");
    const parsed = storedUser ? JSON.parse(storedUser) : null;
    setUserData(parsed);
    return parsed;
  };

  const fetchTransactions = async (uuid) => {
    try {
      setLoading(true);
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          page: "0",
          size: "200",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });

      const data = await res.json();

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
    (async () => {
      const u = await loadUserData();
      await fetchTransactions(u?.uuid);
    })();
  }, []);

  const getIcon = (iconName) => {
    if (!iconName) return potIcons.default;

    //   If backend directly sends URL
    const s = String(iconName);
    if (s.startsWith("http://") || s.startsWith("https://")) return {uri: s};

    const key = normalizeKey(iconName);
    return potIcons[key] || potIcons.default;
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={{backgroundColor: "white"}}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <AvatarHomeHeader
          navigation={navigation}
          userData={userData}
          title="Payments"
          onSearchPress={() => navigation.navigate("Search")}
          onHelpPress={() => navigation.navigate("Help")}
          onAvatarPress={() => navigation.navigate("UserProfile")}
        />

        {/* Search */}
        <View style={{paddingHorizontal: moderateScale(14)}}>
          <View style={styles.searchBar}>
            <HugeiconsIcon icon={Search01Icon} size={24} color="#C7A348" />
            <TextInput
              placeholder="Pay to Phone"
              placeholderTextColor="#C7A348"
              style={{flex: 1, color: "#C7A348", marginLeft: 6}}
            />
          </View>

          {/* Quick Actions */}
          <View
            style={{
              gap: scale(13),
              borderColor: "rgba(193, 153, 69, 0.4)",
              borderWidth: 1,
              paddingHorizontal: moderateScale(7),
            }}>
            <View style={styles.section}>
              <View style={styles.quickRow}>
                <TouchableOpacity onPress={() => navigation.navigate("Paytomobile")} style={styles.quickBox}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.payToMobile} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Pay to mobile</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickBox} onPress={() => navigation.navigate("QRscreen")}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.scanQr} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Scan{"\n"}QR</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("HelloCard")} style={styles.quickBox}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.bankTransfer} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Bank{"\n"}transfer</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickBox}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.selfTransfer} style={styles.quickImage} />
                  </View>
                  <Text style={styles.quickLabel}>Self{"\n"}transfer</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bills & Recharges */}
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>Bills & recharges</Text>
                <TouchableOpacity>
                  <Text style={styles.viewAllbill}>View All</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.billsRow}>
                <TouchableOpacity onPress={() => navigation.navigate("Loginscreennew")} style={styles.billBox}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.recharge} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Recharge</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.billBox} onPress={() => navigation.navigate("AdminCreateGlobalPot")}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.electricity} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Electricity</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.billBox} onPress={() => navigation.navigate("CreateGlobalPot")}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.broadband} style={styles.billImage} />
                  </View>
                  <Text style={styles.billLabel}>Broadband</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("Signuppassword")} style={styles.billBox}>
                  <View style={styles.circleWrap}>
                    <Image source={QUICK.card} style={styles.billImage} />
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
              <ActivityIndicator testID="ActivityIndicator" size="small" style={{marginTop: 20}} />
            ) : transactions.length === 0 ? (
              <Text style={{textAlign: "center", marginTop: 20}}>No transactions found</Text>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={transactions}
                keyExtractor={(item, index) => item.transactionId?.toString() || index.toString()}
                renderItem={({item}) => {
                  const isCredit = item.transactionType === "CREDIT";
                  const topLine = isCredit ? "Received From" : "Payment To";

                  const externalLabel = isCredit ? item.fromWallet : item.toWallet;
                  const selfLabel = isCredit ? item.toWallet : item.fromWallet;

                  if (item.transactionLevel === "INVESTED") return null;

                  const externalIcon = getIcon(
                    isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet
                  );

                  const selfIcon = getIcon(
                    isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet
                  );

                  const isFailed = item.status === "FAILED";

                  return (
                    <View style={styles.txnCard}>
                      <View style={styles.txnLeftIconWrapper}>
                        <Image source={externalIcon} style={styles.txnIconBig} />
                      </View>

                      <View style={{flex: 1}}>
                        <Text style={styles.txnDescription}>{topLine}</Text>
                        <Text style={{fontWeight: "700", fontSize: RFValue(12), color: "#333"}}>
                          {externalLabel || "Unknown"}
                        </Text>
                        <Text style={styles.txnDate}>{item.date || item.dateTime || ""}</Text>
                      </View>

                      <View style={{alignItems: "flex-end"}}>
                        <View style={{flexDirection: "row", alignItems: "center"}}>
                          <Text style={styles.txnAmount}>
                            <Text style={{fontWeight: "500", fontSize: 12}}>AED</Text>{" "}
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
                          <View style={{flexDirection: "row", alignItems: "center", marginTop: 4}}>
                            <Text
                              style={{
                                fontSize: RFValue(10),
                                color: "rgba(0, 0, 0, 0.46)",
                                fontWeight: "600",
                                marginRight: 4,
                              }}>
                              {selfLabel}
                            </Text>
                            <Image source={selfIcon} style={{width: scale(24), height: scale(24)}} />
                          </View>
                        ) : null}

                        {isFailed && (
                          <View style={{flexDirection: "row", gap: scale(4), marginTop: 4}}>
                            <Text style={{color: "red", fontSize: RFValue(10), fontWeight: "700"}}>
                              Failed
                            </Text>
                            <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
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

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: "white"},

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

  section: {marginBottom: moderateScale(23), gap: scale(15)},
  recenttrz: {marginTop: moderateScale(29), gap: scale(15)},

  rowBetween: {flexDirection: "row", justifyContent: "space-between", alignItems: "center"},
  sectionTitle: {fontSize: RFValue(16), fontWeight: "500", color: "black"},
  viewAll: {fontSize: RFValue(12), color: "black", fontWeight: "400"},
  viewAllbill: {fontSize: RFValue(12), color: "gray", fontWeight: "400"},

  quickRow: {flexDirection: "row", justifyContent: "space-between", marginTop: moderateScale(12)},
  quickBox: {width: "22%", alignItems: "center"},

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

  quickImage: {width: moderateScale(32), height: moderateScale(32), resizeMode: "contain"},
  quickLabel: {
    fontSize: RFValue(11),
    color: "black",
    textAlign: "center",
    fontWeight: "500",
    lineHeight: RFValue(13),
  },

  billsRow: {flexDirection: "row", justifyContent: "space-between", marginTop: moderateScale(14)},
  billBox: {width: "23%", alignItems: "center"},
  billImage: {width: moderateScale(32), height: moderateScale(32), resizeMode: "contain"},
  billLabel: {
    fontSize: RFValue(11),
    color: "black",
    textAlign: "center",
    fontWeight: "500",
    marginTop: verticalScale(6),
  },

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
  txnIconBig: {width: scale(28), height: scale(28), resizeMode: "contain"},
  txnDescription: {fontSize: RFValue(11), color: "rgba(0, 0, 0, 0.46)"},
  txnDate: {fontSize: RFValue(10), color: "gray", marginTop: 2},
  txnAmount: {fontSize: RFValue(13), fontWeight: "600", color: "#000", marginRight: 4},
});
import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  MoreVerticalCircle01Icon,
  AutoConversationsIcon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppContext } from "../ContextApi";
import { RFValue } from "react-native-responsive-fontsize";

import InvestmentLineChartGlobalScreen from "./InvestmentLineChartGlobalScreen";

//  CommonHeader removed, AvatarHomeHeader added
import AvatarHomeHeader from "../../Allcomponents/Reuseble componenets/AvatarHomeHeader";

import { IMAGES } from "../../src/utils/constants/images";

//   ADDED (URI format):
const carimg = { uri: IMAGES.addpotimages.carimg };
const Homeimg = { uri: IMAGES.addpotimages.homeimg };
const aeroplaneimg = { uri: IMAGES.addpotimages.aeroplaneimg };
const emergencyimg = { uri: IMAGES.addpotimages.emergencyimg };
const hajjimg = { uri: IMAGES.addpotimages.hajjimg };
const eduactionimg = { uri: IMAGES.addpotimages.eduactionimg };
const WalletImg = { uri: IMAGES.addpotimages.wallet };
const PotsImg = { uri: IMAGES.addpotimages.potimg };

const screenWidth = Dimensions.get("window").width;
const { width } = Dimensions.get("window");

export default function InvestmentScreen() {
  const { BACKEND_URL } = useContext(AppContext);

  //  for AvatarHomeHeader
  const [headerUserData, setHeaderUserData] = useState(null);

  const [Allpotdata, setAllpotdata] = useState({}); //  object (not array)
  const [pots, setPots] = useState([]);
  const [loading, setLoading] = useState(true);

  const Navigation = useNavigation();

  const safeNum = (v) => {
    const n = Number(String(v ?? "0").replace(/,/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  const loadUser = useCallback(async () => {
    const storedUser = await AsyncStorage.getItem("userData");
    const parsed = storedUser ? JSON.parse(storedUser) : null;
    setHeaderUserData(parsed);
    return parsed;
  }, []);

  const fetchWallets = useCallback(async () => {
    try {
      setLoading(true);

      const user = await loadUser();
      const uuid = user?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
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
        const mappedPots = data.subWallets.map((w) => ({
          ...w,
          id: w.subWalletId,
          name: w.subWalletName,
          saved: Math.floor(safeNum(w.balance)),
          goal: safeNum(w.targetBalance),
          goalDate: w.targetDate,
          progress: safeNum(w.targetBalance) > 0 ? safeNum(w.balance) / safeNum(w.targetBalance) : 0,
          created: w.createdAt,
          img: getIcon(w.subWalletIcon || w.icon || w.walletIcon || w.subWalletName),
          icon: w.subWalletName,
          mainWalletId: data.mainWalletId,
        }));

        setPots(mappedPots);
      } else {
        setPots([]);
      }
    } catch (err) {
      console.log("Pots fetch error:", err);
      setPots([]);
    } finally {
      setLoading(false);
    }
  }, [BACKEND_URL, loadUser]);

  const fetchdataforinvestment = useCallback(async () => {
    try {
      const user = await loadUser();
      const uuid = user?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/investments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          uuid,
          requestType: "FETCH_INVESTMENTS",
          investmentsFetchType: "ALL_INVESTMENTS",
        }),
      });

      const data = await res.json();

      if (res.ok && data) {
        setAllpotdata(data);
      } else {
        setAllpotdata({});
      }
    } catch (error) {
      console.error("Error fetching investments:", error);
      setAllpotdata({});
    }
  }, [BACKEND_URL, loadUser]);

  useFocusEffect(
    useCallback(() => {
      fetchdataforinvestment();
      fetchWallets();
    }, [fetchdataforinvestment, fetchWallets])
  );

  // -------------------- POT CARD --------------------
  const renderPotCard = (item, gainOrLoss) => (
    <TouchableOpacity
      key={item.id}
      style={{
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: moderateScale(12),
        paddingVertical: verticalScale(8),
        paddingHorizontal: scale(12),
        borderWidth: 1,
        borderColor: "rgba(199,163,72,0.18)",
        marginBottom: verticalScale(8),
        marginHorizontal: scale(12),
        marginTop: scale(10),
      }}
      onPress={() => {
        Navigation.navigate("PotsDetails", { pot1: { ...item }, pots });
      }}
      activeOpacity={0.85}
    >
      {/* LEFT */}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              width: scale(50),
              height: scale(50),
              borderRadius: scale(25),
              backgroundColor: "#C199454D",
              justifyContent: "center",
              alignItems: "center",
              marginRight: scale(10),
              borderColor: "#C199454D",
              borderWidth: 1,
            }}
          >
            <Image
              source={item.img}
              style={{ width: scale(38), height: scale(38), resizeMode: "contain" }}
            />
          </View>

          <View style={{ marginTop: scale(10) }}>
            {item?.riskLevel && (
              <View style={styles.listItem}>
                <Text
                  style={[
                    styles.bullet,
                    {
                      color:
                        item?.riskLevel === "HIGH"
                          ? "#B5179E"
                          : item?.riskLevel === "MEDIUM"
                            ? "#FD9F47"
                            : "#F4C430",
                      fontWeight: "500",
                      fontSize: moderateScale(12),
                    },
                  ]}
                >
                  {"\u2022"}
                </Text>

                <Text
                  style={{
                    color:
                      item?.riskLevel === "HIGH"
                        ? "#B5179E"
                        : item?.riskLevel === "MEDIUM"
                          ? "#FD9F47"
                          : "#F4C430",
                    fontWeight: "500",
                    fontSize: moderateScale(12),
                  }}
                >
                  {item?.riskLevel?.charAt(0)}
                  {item?.riskLevel?.slice(1)?.toLowerCase()}
                </Text>
              </View>
            )}

            <Text style={{ fontSize: RFValue(12), fontWeight: "600", color: "#000" }}>
              {item.name}
            </Text>

            <Text style={{ fontSize: RFValue(17), fontWeight: "500", color: "#000" }}>
              <Text style={{ color: "#00000075", fontSize: RFValue(8) }}>AED </Text>
              {Math.floor(safeNum(item.saved))}
            </Text>
          </View>
        </View>

        {/* INFO */}
        {!item?.riskLevel && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(4), marginTop: verticalScale(12) }}>
            <HugeiconsIcon icon={InformationCircleIcon} size={moderateScale(20)} color="#00000075" />
            <Text style={{ fontSize: RFValue(8), color: "#00000075", width: "85%", fontWeight: "500" }}>
              Returns are not Guarantee.Based on moderate risk portfolio
            </Text>
          </View>
        )}
      </View>

      {/* RIGHT */}
      <View style={{ width: scale(110), alignItems: "flex-end", justifyContent: "center" }}>
        <Text style={{ fontSize: RFValue(9), color: "gray", textAlign: "right", fontWeight: "500", width: scale(113) }}>
          {item?.riskLevel ? "Over All Profit and Loss" : "Grow your fund faster"}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: scale(4) }}>
          <Text style={{ fontSize: RFValue(9), color: "#00000075", marginTop: verticalScale(2) }}>AED</Text>

          {!item?.riskLevel ? (
            <Text style={{ fontSize: RFValue(14), fontWeight: "500", color: "#0A800E" }}>
              +{(Math.floor(safeNum(item.saved)) + Math.floor(safeNum(item.saved)) * 0.14).toFixed(2)}
            </Text>
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(2), marginTop: 2 }}>
              <Text
                style={[
                  {
                    fontWeight: "600",
                    fontSize: RFValue(14),
                    textAlign: "right",
                    color: Number(gainOrLoss) >= 0 ? "#0A800E" : "#EF4444",
                  },
                ]}
              >
                {Number(gainOrLoss)}
              </Text>

              <Text
                style={[
                  {
                    fontWeight: "600",
                    fontSize: RFValue(14),
                    textAlign: "right",
                    marginBottom: verticalScale(4),
                    color: safeNum(item.gainOrLossPercentage) >= 0 ? "#0A800E" : "#EF4444",
                  },
                ]}
              >
                ({safeNum(item.gainOrLossPercentage) >= 0 ? "+" : "-"}{" "}
                {Number(Math.abs(safeNum(item.gainOrLossPercentage))).toFixed(2)}% )
              </Text>
            </View>
          )}

          {!item?.riskLevel && (
            <HugeiconsIcon icon={AutoConversationsIcon} size={moderateScale(18)} color="#0A800E" />
          )}
        </View>

        {!item?.riskLevel && (
          <>
            <View style={{ position: "absolute", top: scale(35) }}>
              <Text style={{ fontSize: RFValue(11), color: "gray", fontWeight: "500" }}>in year</Text>
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: "#0A800EC2",
                paddingVertical: verticalScale(6),
                paddingHorizontal: scale(16),
                borderRadius: moderateScale(6),
                marginTop: verticalScale(16),
              }}
              onPress={() => {
                Navigation.navigate("RiskLevel", { pot: item, fromPotDetails: true, potsList: pots });
              }}
            >
              <Text style={{ color: "#fff", fontSize: RFValue(10), fontWeight: "500" }}>Invest Now</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: verticalScale(50) }} showsVerticalScrollIndicator={false}>
        {/*  HEADER */}
        <AvatarHomeHeader
          navigation={Navigation}
          userData={headerUserData}
          title="Investment"
          onAvatarPress={() => Navigation.navigate("UserProfile")}
          rightComponent={
            <View style={{ flexDirection: "row", alignItems: "center", columnGap: verticalScale(16) }}>
              <TouchableOpacity activeOpacity={0.85}>
                <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C19945" />
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.85}>
                <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={24} color="#000" />
              </TouchableOpacity>
            </View>
          }
        />

        {/* INSIGHTS SECTION */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.insightsScroll}>
          {/* Sharia Insights */}
          <View style={styles.insightBlock}>
            <View style={styles.insightHeader}>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightHeading}>Sharia</Text>
                <Text style={styles.insightHeading}> Insights</Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightSubtext}>Grow</Text>
                <Text style={styles.insightSubtext}> The</Text>
                <Text style={styles.insightSubtext}> Halal</Text>
                <Text style={styles.insightSubtext}> Way</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => Navigation.navigate("TechnologyPvt")}>
              <Text style={[styles.viewAllText, { color: "#C19945" }]}>View All</Text>
            </TouchableOpacity>
          </View>

          {/* Risk Insights */}
          <View style={styles.insightBlock}>
            <View style={styles.insightHeader}>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightHeading}>Risk</Text>
                <Text style={styles.insightHeading}> Insights</Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightSubtext}>Know.</Text>
                <Text style={styles.insightSubtext}> Invest.</Text>
                <Text style={styles.insightSubtext}> Grow.</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => Navigation.navigate("ShariaFunds")}>
              <Text style={[styles.viewAllText, { color: "#C19945" }]}>View All</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* BALANCE & RETURNS CARDS */}
        <View style={styles.balanceContainer}>
          <View style={styles.balanceCard}>
            <View style={styles.row}>
              <View style={styles.balanceIconBox}>
                <Image source={WalletImg} style={styles.balanceIcon} />
              </View>
              <Text style={styles.balanceLabel}>Balance</Text>
            </View>

            <Text style={styles.balanceValue}>
              <Text style={{ fontSize: moderateScale(10), color: "gray" }}>AED</Text>{" "}
              {safeNum(Allpotdata?.totalInvestedAmount).toFixed(2)}
            </Text>

            <View style={{ justifyContent: "space-between", flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.balanceSub}>Just started</Text>
              <Text style={styles.balanceHighlight}>Calculating</Text>
            </View>
          </View>

          <View style={[styles.balanceCard, { marginLeft: scale(10) }]}>
            <View style={styles.row}>
              <View style={styles.balanceIconBox}>
                <HugeiconsIcon icon={AutoConversationsIcon} size={24} color="#0A800E" />
              </View>
              <Text style={styles.balanceLabel}>Returns</Text>
            </View>

            <Text style={styles.balanceValue}>
              <Text style={{ fontSize: moderateScale(10), color: "gray" }}>AED</Text>{" "}
              {safeNum(Allpotdata?.totalNetProfitLoss).toFixed(2)}
            </Text>

            <View style={{ justifyContent: "space-between", flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.balanceSub}>We invested till</Text>
              <Text style={[styles.balanceHighlight, { color: "#C19945" }]}>
                <Text style={{ fontSize: moderateScale(9), color: "gray" }}>AED</Text>{" "}
                {safeNum(Allpotdata?.totalCurrentValue).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* PERFORMANCE SECTION */}
        <View style={styles.performanceContainer}>
          <Text style={styles.performanceHeading}>Performance</Text>

          <View style={styles.metricRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricTitle}>Portfolio value</Text>
              <Text style={styles.metricValue}>
                <Text style={styles.metricCurrency}>AED </Text>
                {safeNum(Allpotdata?.totalCurrentValue).toLocaleString("en-US")}
              </Text>
            </View>

            <View style={styles.metricBox}>
              <Text style={styles.metricTitle}>Last 6 month</Text>
              <Text
                style={[
                  {
                    fontWeight: "600",
                    fontSize: RFValue(14),
                    textAlign: "right",
                    marginBottom: verticalScale(4),
                    color: safeNum(Allpotdata?.gain6MonthsPercent) >= 0 ? "#0A800E" : "#EF4444",
                  },
                ]}
              >
                {safeNum(Allpotdata?.gain6MonthsPercent) >= 0 ? "+" : "-"}{" "}
                {Number(Math.abs(safeNum(Allpotdata?.gain6MonthsPercent))).toFixed(2)}%
              </Text>
            </View>
          </View>

          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              paddingVertical: scale(8),
              paddingRight: scale(12),
              borderWidth: 1,
              borderColor: "rgba(193,153,69,0.15)",
            }}
          >
            <View style={{ alignItems: "center", justifyContent: "center", paddingRight: scale(10), width: "100%" }}>
              <InvestmentLineChartGlobalScreen data={Allpotdata?.dailyInvestmentGraph || []} />
            </View>
          </View>
        </View>

        {/* POT SECTION */}
        <View style={styles.potContainer}>
          <View style={styles.potHeader}>
            <Text style={styles.potHeading}>Pot</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* POT LIST */}
        {loading ? (
          <ActivityIndicator style={{ marginTop: verticalScale(20) }} color="#C19945" />
        ) : (
          pots.map((item) => {
            const amount = Math.floor(safeNum(item.saved));
            const percentage = safeNum(item.gainOrLossPercentage);
            const gainOrLoss = (amount * (percentage / 100)).toFixed(2);
            return renderPotCard(item, gainOrLoss);
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* --------------------- STYLES --------------------- */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },

  insightsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(14),
    paddingHorizontal: scale(6),
  },
  insightBlock: {
    width: width * 0.7,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderRadius: 8,
    padding: scale(12),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowRadius: 6,
    borderColor: "rgba(199, 163, 72, 0.2)",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 3 },
      android: { elevation: 2 },
    }),
  },
  insightsScroll: {
    paddingHorizontal: scale(10),
    gap: scale(6),
    marginTop: verticalScale(10),
  },
  insightHeader: { alignItems: "center" },
  insightHeading: { fontSize: moderateScale(18), fontWeight: "600", color: "#000" },
  insightSubtext: { fontSize: moderateScale(10), color: "gray" },
  viewAllText: { fontSize: moderateScale(13), color: "#000", fontWeight: "600" },

  balanceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: scale(14),
    marginTop: verticalScale(14),
  },
  balanceCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(14),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.2)",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 3 },
      android: { elevation: 2 },
    }),
    gap: verticalScale(4),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(4),
    justifyContent: "space-between",
  },
  balanceIconBox: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  balanceIcon: { width: scale(30), height: scale(30), resizeMode: "contain" },
  balanceLabel: { fontSize: moderateScale(13), color: "#000", fontWeight: "600" },
  balanceValue: {
    fontSize: moderateScale(17),
    fontWeight: "700",
    color: "#000",
    marginBottom: verticalScale(4),
  },
  balanceSub: { fontSize: moderateScale(11), color: "gray" },
  balanceHighlight: { fontSize: moderateScale(11), color: "#0A800E", fontWeight: "600" },

  performanceContainer: {
    marginTop: verticalScale(20),
    paddingHorizontal: scale(16),
  },
  performanceHeading: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#000",
    marginBottom: verticalScale(6),
  },

  metricRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: scale(10),
    marginBottom: verticalScale(10),
  },

  metricBox: {
    backgroundColor: "#fff",
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "white",
    shadowColor: "rgba(193, 153, 69, 1)",
    elevation: 4,
    ...Platform.select({
      ios: {
        shadowColor: "rgba(193, 153, 69, 1)",
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 3,
      },
    }),
    width: "40%",
    alignItems: "center",
  },

  metricTitle: {
    fontSize: moderateScale(12),
    color: "#000",
    fontWeight: "600",
  },

  metricValue: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#C19945",
    marginTop: verticalScale(2),
  },

  metricCurrency: {
    fontSize: moderateScale(10),
    color: "gray",
  },

  performanceBars: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  noDataText: {
    fontSize: moderateScale(9),
    color: "gray",
    marginTop: verticalScale(10),
  },

  potContainer: { paddingHorizontal: scale(16), paddingTop: verticalScale(10) },

  potHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },

  potHeading: { fontSize: moderateScale(16), fontWeight: "600", color: "#000" },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  bullet: {
    fontSize: moderateScale(12),
    lineHeight: verticalScale(16),
    marginRight: scale(2),
  },
});
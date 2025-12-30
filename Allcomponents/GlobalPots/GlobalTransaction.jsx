import React, { useContext, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useNavigation, useRoute } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MoreVerticalCircle01Icon,
  MessageQuestionIcon,
  ArrowDown02Icon,
  ArrowUp02Icon,
} from "@hugeicons/core-free-icons";

import CommonHeader from "../Reuseble componenets/CommonHeader"; // adjust path
import { AppContext } from "../ContextApi";

const GOLD = "#C19945";
const GREEN = "#2DAA38";
const SURFACE = "#FFFFFF";
const TAB_INACTIVE = "#6E7D8A";
const TEXT_MUTED = "rgba(0,0,0,0.46)";

const TABS = ["Overview", "Document", "Members", "Transactions", "Chats"];

const formatAED = (n) => {
  if (n === null || n === undefined || isNaN(Number(n))) return "0";
  return Number(n).toLocaleString("en-IN");
};

const getInitials = (name = "") => {
  const parts = name.trim().split(" ").filter(Boolean);
  const a = parts[0]?.[0] || "";
  const b = parts[1]?.[0] || "";
  return (a + b).toUpperCase() || "U";
};

// dummy data (pot-specific)
const makeDummyTransactions = () => [
  {
    id: "t1",
    transactionType: "CREDIT",
    name: "Muneeb ur Rehman",
    date: "22 July 2025",
    amount: 2500,
    paymentMethod: "CARD",
  },
  {
    id: "t2",
    transactionType: "CREDIT",
    name: "You",
    date: "22 July 2025",
    amount: 500,
    paymentMethod: "INTERNAL",
  },
  {
    id: "t3",
    transactionType: "DEBIT",
    name: "Mustufa BXB",
    date: "22 July 2025",
    amount: 280,
    paymentMethod: "UPI",
  },
  {
    id: "t4",
    transactionType: "CREDIT",
    name: "~Anonymous",
    date: "22 July 2025",
    amount: 500,
    paymentMethod: "CARD",
  },
];

const GlobalTransaction = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const pot = route?.params?.pot || {};
  const potFirstImage = pot?.images?.[0] || null; // ✅ first image from detail screen
  const tagName = pot?.tagName || pot?.category || "—"; // ✅ right side tag name

const {activeTab, setActiveTab } = useContext(AppContext);
  

  const [filter, setFilter] = useState("All");

  const allTxns = useMemo(() => makeDummyTransactions(), []);
  const filteredTxns = useMemo(() => {
    if (filter === "All") return allTxns;
    if (filter === "Credit") return allTxns.filter((t) => t.transactionType === "CREDIT");
    if (filter === "Debit") return allTxns.filter((t) => t.transactionType === "DEBIT");
    return allTxns;
  }, [filter, allTxns]);

  const renderItem = ({ item }) => {
    const isCredit = item.transactionType === "CREDIT";
    const topLine = isCredit ? "Received From" : "Paid to";

    return (
      <View style={styles.card}>
        {/* Left avatar circle */}
        <View style={styles.leftAvatar}>
          <Text style={styles.leftAvatarText}>{getInitials(item.name)}</Text>
        </View>

        {/* Middle */}
        <View style={{ flex: 1 }}>
          <Text style={styles.topLine}>{topLine}</Text>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.date}>{item.date}</Text>
        </View>

        {/* Right */}
        <View style={styles.rightWrap}>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>
              <Text style={{ fontWeight: "500", fontSize: RFValue(9) }}>AED </Text>
              {formatAED(item.amount)}
            </Text>

            <HugeiconsIcon
              icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
              size={scale(18)}
              color={isCredit ? GREEN : "red"}
            />
          </View>

          {/* Tag + right image (same as screenshot right side) */}
          <View style={styles.tagRow}>
            <Text style={styles.tagText}>{tagName}</Text>

            {potFirstImage ? (
              <Image source={potFirstImage} style={styles.rightThumb} />
            ) : (
              <View style={[styles.rightThumb, styles.rightThumbFallback]} />
            )}
          </View>

          <View style={styles.methodPill}>
            <Text style={styles.methodText}>{item.paymentMethod}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header (same vibe) */}
      <CommonHeader
        navigation={navigation}
         title="Transactions"
        rightComponent={
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity style={{ marginRight: scale(10) }}>
              <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={24} color="#000" />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Tabs row (with active underline on Transactions) */}
      <View style={styles.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = tab === "Transactions";
            return (
              <TouchableOpacity
                key={tab}
                activeOpacity={0.85}
                style={styles.tabItem}
                onPress={() => {
                  if (tab === "Transactions") return;
                  // other tabs -> back to detail screen, and open that tab
                  setActiveTab(tab)
                  navigation.goBack()
                }}
              >
                <Text style={[styles.tabText, active ? styles.tabTextActive : styles.tabTextInactive]}>
                  {tab}
                </Text>
                {active && <View style={styles.tabUnderline} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.tabsBottomBorder} />
      </View>

      {/* Filters centered (All / Credit / Debit) */}
      <View style={styles.filtersRow}>
        {["All", "Credit", "Debit"].map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              activeOpacity={0.85}
              style={[
                styles.filterPill,
                active ? styles.filterPillActive : styles.filterPillInactive,
              ]}
            >
              <Text style={[styles.filterText, active ? styles.filterTextActive : styles.filterTextInactive]}>
                {f}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={filteredTxns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: scale(14), paddingTop: verticalScale(10), paddingBottom: scale(30) }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default GlobalTransaction;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SURFACE },



  // Tabs (same as your detail screen)
  tabsWrap: { position: "relative" },
  tabsRow: {
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(6),
    alignItems: "center", 
  },
  tabItem: {
    marginRight: scale(12),
    paddingBottom: verticalScale(10),
    position: "relative",
  },
  tabText: { fontSize: RFValue(10), fontWeight: "500" },
  tabTextActive: { color: GOLD, fontWeight: "600" },
  tabTextInactive: { color: "black" },
  tabUnderline: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: scale(3),
    backgroundColor: GOLD,
    borderRadius: scale(2),
  },
  tabsBottomBorder: {
    height: 1,
    backgroundColor: "rgba(193,153,69,0.25)",
    width: "100%",
  },

  // Filters (centered like screenshot)
  filtersRow: {
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(6),
    gap: scale(10),
  },
  filterPill: {
    minWidth: scale(90),
    alignItems: "center",
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(20),
    borderWidth: 1,
  },
  filterPillActive: { backgroundColor: GOLD, borderColor: GOLD },
  filterPillInactive: { backgroundColor: "#fff", borderColor: "rgba(193, 153, 69, 0.35)" },
  filterText: { fontSize: RFValue(10), fontWeight: "600" },
  filterTextActive: { color: "#fff" },
  filterTextInactive: { color: TAB_INACTIVE },

  // Card (same vibe as screenshot)
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.35)",
    borderWidth: 1,
  },

  leftAvatar: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(48),
    backgroundColor: GOLD,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.35)",
  },
  leftAvatarText: {
    fontSize: RFValue(13),
    fontWeight: "500",
    color:"white",
  },

  topLine: { fontSize: RFValue(10), color: TEXT_MUTED, fontWeight: "500" },
  name: { fontSize: RFValue(12), fontWeight: "700", color: "#333", marginTop: 1 },
  date: { fontSize: RFValue(10), color: "gray", marginTop: 2 },

  rightWrap: { alignItems: "flex-end" },
  amountRow: { flexDirection: "row", alignItems: "center" },
  amount: { fontSize: RFValue(13), fontWeight: "700", color: "#000", marginRight: scale(6) },

  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: verticalScale(4),
    gap: scale(6),
  },
  tagText: { fontSize: RFValue(10), color: "rgba(0, 0, 0, 0.46)", fontWeight: "500" },

  rightThumb: {
    width: scale(27),
    height: scale(27),
    borderRadius: scale(26),
    resizeMode: "cover",
    // borderWidth: 1,
    // borderColor: "rgba(193, 153, 69, 0.35)",
  },
  rightThumbFallback: {
    backgroundColor: "rgba(193, 153, 69, 0.2)",
  },

  methodPill: {
    marginTop: verticalScale(0),
    // paddingHorizontal: scale(10),
    // paddingVertical: verticalScale(4),
    backgroundColor: "#fff",
  },
  methodText: { fontSize: RFValue(9), fontWeight: "500", color: "black" },
});
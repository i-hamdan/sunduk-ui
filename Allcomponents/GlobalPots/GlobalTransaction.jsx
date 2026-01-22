import React, { useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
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

import CommonHeader from "../Reuseble componenets/CommonHeader";
import { AppContext } from "../ContextApi";

const GOLD = "#C19945";
const GREEN = "#2DAA38";
const SURFACE = "#FFFFFF";
const TAB_INACTIVE = "#6E7D8A";
const TEXT_MUTED = "rgba(0,0,0,0.46)";

const TABS = ["Overview", "Document", "Members", "Transactions", "Chats"];

const API_URL_FALLBACK = "https://wallet.sundukpay.com";
const PAGE_SIZE = 10;

const formatAED = (n) => {
  if (n === null || n === undefined || isNaN(Number(n))) return "0";
  return Number(n).toLocaleString("en-IN");
};

const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name = "") => {
  const parts = name.trim().split(" ").filter(Boolean);
  const a = parts[0]?.[0] || "";
  const b = parts[1]?.[0] || "";
  return (a + b).toUpperCase() || "U";
};

// backend txn -> ui txn
const mapTxn = (t) => {
  const desc = t?.description || "";
  const name = desc.toLowerCase().includes("admin") ? "Admin" : "Contributor";

  return {
    id: t?.transactionId || String(Math.random()),
    transactionType: (t?.transactionType || "CREDIT").toUpperCase(),
    name,
    date: formatDate(t?.createdAt),
    amount: Number(t?.amount || 0),
    // backend me paymentMethod nahi, so we show description
    paymentMethod: desc || "—",
    raw: t,
  };
};

const GlobalTransaction = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const { BACKEND_URL, activeTab, setActiveTab } = useContext(AppContext);

  // pot payload (aapke navigation ke hisaab se kabhi pot, kabhi data)
  const pot = route?.params?.pot || route?.params?.data || {};
  const potId = pot?.id || pot?.globalPotId; // safe

  const potFirstImage = pot?.images?.[0] || null;
  const tagName = pot?.tagName || pot?.category || "—";

  // UI filter -> backend fetchTransactionType
  const [filter, setFilter] = useState("All");

  const fetchType = useMemo(() => {
    if (filter === "Credit") return "CREDIT";
    if (filter === "Debit") return "DEBIT";
    return "ALL";
  }, [filter]);

  const [txns, setTxns] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const inflightRef = useRef(new Set());

  const fetchTransactions = useCallback(
    async (pageToLoad = 0, mode = "replace") => {
      if (!potId) {
        setError("Pot id missing.");
        setTxns([]);
        return;
      }

      const reqKey = `${potId}:${fetchType}:${pageToLoad}:${mode}`;
      if (inflightRef.current.has(reqKey)) return;
      inflightRef.current.add(reqKey);

      try {
        if (mode === "append") setLoadingMore(true);
        else setLoading(true);

        const fd = new FormData();
        fd.append("globalPotRequestType", "FETCH_TRANSACTIONS");
        // fallback key (agar backend kisi aur key ko read kar raha ho)
        fd.append("requestType", "FETCH_TRANSACTIONS");

        fd.append("globalPotId", String(potId));
        fd.append("fetchTransactionType", fetchType);

        fd.append("page", String(pageToLoad));
        fd.append("size", String(PAGE_SIZE));

        // optional sorting
        fd.append("sortBy", "dateTime");
        fd.append("sortDirection", "DESC");

        const base = BACKEND_URL || API_URL_FALLBACK;

        const res = await fetch(`${base}/api/sunduk-service/global-pot`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const list = Array.isArray(json?.transactionResponses)
          ? json.transactionResponses
          : [];

        const mapped = list.map(mapTxn);

        setTxns((prev) => (mode === "append" ? [...prev, ...mapped] : mapped));
        setPage(pageToLoad);
        setHasMore(list.length === PAGE_SIZE);
        setError("");
      } catch (e) {
        setError("Could not load transactions. Please try again.");
        if (mode !== "append") setTxns([]);
      } finally {
        inflightRef.current.delete(reqKey);
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [potId, fetchType, BACKEND_URL]
  );

  // initial + when filter changes
  useEffect(() => {
    setHasMore(true);
    setPage(0);
    setTxns([]);
    fetchTransactions(0, "replace");
  }, [fetchTransactions]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setHasMore(true);
    fetchTransactions(0, "replace");
  }, [fetchTransactions]);

  const onEndReached = () => {
    if (loading || loadingMore || !hasMore) return;
    fetchTransactions(page + 1, "append");
  };

  const renderItem = ({ item }) => {
    const isCredit = item.transactionType === "CREDIT";
    const topLine = isCredit ? "Received From" : "Paid to";

    return (
      <View style={styles.card}>
        <View style={styles.leftAvatar}>
          <Text style={styles.leftAvatarText}>{getInitials(item.name)}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.topLine}>{topLine}</Text>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.date}>{item.date}</Text>
        </View>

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

          <View style={styles.tagRow}>
            <Text style={styles.tagText}>{tagName}</Text>

            {potFirstImage ? (
              <Image source={potFirstImage} style={styles.rightThumb} />
            ) : (
              <View style={[styles.rightThumb, styles.rightThumbFallback]} />
            )}
          </View>

          <View style={styles.methodPill}>
            <Text style={styles.methodText} numberOfLines={1}>
              {item.paymentMethod}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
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
                  setActiveTab(tab);
                  navigation.goBack();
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

      {loading && txns.length === 0 ? (
        <View style={{ paddingVertical: 16 }}>
          <ActivityIndicator color={GOLD} />
        </View>
      ) : null}

      {error && txns.length === 0 ? (
        <View style={{ paddingVertical: 16, paddingHorizontal: 16 }}>
          <Text style={{ color: "red" }}>{error}</Text>
        </View>
      ) : null}

      <FlatList
        data={txns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingHorizontal: scale(14),
          paddingTop: verticalScale(10),
          paddingBottom: scale(30),
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onEndReachedThreshold={0.4}
        onEndReached={onEndReached}
        ListFooterComponent={
          loadingMore ? (
            <View style={{ paddingVertical: 14 }}>
              <ActivityIndicator color={GOLD} />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View style={{ paddingVertical: 16 }}>
              <Text style={{ color: "rgba(0,0,0,0.6)", textAlign: "center" }}>
                No transactions found
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

export default GlobalTransaction;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SURFACE },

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
    color: "white",
  },

  topLine: { fontSize: RFValue(10), color: TEXT_MUTED, fontWeight: "500" },
  name: { fontSize: RFValue(12), fontWeight: "700", color: "#333", marginTop: 1 },
  date: { fontSize: RFValue(10), color: "gray", marginTop: 2 },

  rightWrap: { alignItems: "flex-end", maxWidth: scale(150) },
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
  },
  rightThumbFallback: {
    backgroundColor: "rgba(193, 153, 69, 0.2)",
  },

  methodPill: {
    marginTop: verticalScale(0),
    backgroundColor: "#fff",
  },
  methodText: { fontSize: RFValue(9), fontWeight: "500", color: "black" },
});
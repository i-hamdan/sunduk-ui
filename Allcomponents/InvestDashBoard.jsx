import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Dimensions,
  Platform,

} from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { ProgressBar } from "react-native-paper";
import { AppContext } from "./ContextApi"; // adjust path if needed
import notyetimg from "../assets/notyet.png";
import { SafeAreaView } from "react-native-safe-area-context";
import { LineChart, PieChart } from "react-native-chart-kit";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  MoreVerticalIcon,
  AutoConversationsIcon
} from "@hugeicons/core-free-icons";


// Pot images (same set you used in Pots.jsx) — adjust paths if needed
import potimg from "../assets/addpotimages/potimg.png";
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import Walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";

const { width } = Dimensions.get("window");

const iconMap = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  vacation: aeroplaneimg,
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  mainwallet: Walletimg,
  wallet: Walletimg,
  external: userimg,
  pot: potimg,
};

const normalizeIcon = (iconName) =>
  (iconName || "").toString().trim().toLowerCase().replace(/\s/g, "").replace(/[0-9]/g, "");

const InvestDashBoard = ({ navigation }) => {
  const { BACKEND_URL } = useContext(AppContext); // keep if you use backend
  const [pots, setPots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch wallets (same idea as your Pots component)
  const fetchWallets = useCallback(async () => {
    try {
      if (!refreshing) setLoading(true);
      // If you don't want to call backend right now, comment below and use sample data
      const storedUser = await globalThis?.AsyncStorage?.getItem?.("userData") || null;
      // fallback: try regular AsyncStorage import if global not available
      // const storedUser = await AsyncStorage.getItem("userData");
      let uuid = null;
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          uuid = userData?.uuid;
        } catch (e) {
          // ignore parse error
        }
      }

      if (!uuid) {
        // If no userData found or for dev: use sample data
        const sample = [
          { id: "1", name: "Car", saved: 2500, goal: 5000, icon: "car" },
          { id: "2", name: "Emergency", saved: 8000, goal: 10000, icon: "emergency" },
          { id: "3", name: "Hajj", saved: 2500, goal: 4000, icon: "hajj" },
          { id: "4", name: "Education", saved: 5000, goal: 7000, icon: "education" },
        ];
        const mapped = sample.map((w) => ({
          ...w,
          img: iconMap[normalizeIcon(w.icon)] || potimg,
          progress: w.goal ? w.saved / w.goal : 0,
        }));
        setPots(mapped);
        return;
      }

      // If you have backend, uncomment this block & set BACKEND_URL in AppContext
      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });
      const data = await res.json();
      if (res.ok && data && Array.isArray(data.subWallets)) {
        const mapped = data.subWallets.map((w) => ({
          id: w.subWalletId,
          name: w.subWalletName,
          saved: w.balance || 0,
          goal: w.targetBalance || 0,
          goalDate: w.targetDate,
          progress: w.targetBalance ? (w.balance || 0) / w.targetBalance : 0,
          img: iconMap[normalizeIcon(w.icon)] || potimg,
        }));
        setPots(mapped);
      } else {
        setPots([]);
      }
    } catch (err) {
      console.warn("fetchWallets error:", err);
      setPots([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [BACKEND_URL, refreshing]);

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchWallets();
  };

  // Render pot card row similar to your design
  const renderPotItem = ({ item }) => (
    <View style={styles.potRow}>
      <View style={styles.potLeft}>
        <View style={styles.potIconWrap}>
          <Image source={item.img || potimg} style={styles.potIcon} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.potName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.potSubtitle}>
            AED {Number(item.saved || 0).toLocaleString()} • goal AED {Number(item.goal || 0).toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.potRight}>
        <Text style={styles.potSaved}>AED {Number(item.saved || 0).toLocaleString()}</Text>
        <TouchableOpacity style={styles.investBtn} onPress={() => navigation.navigate("PotsDetails", { pot: item })}>
          <Text style={styles.investText}>Invest Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 6 }}>
          <Text style={styles.headerBack}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Investment</Text>
        <View style={{ width: scale(36) }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: verticalScale(80) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#C7A348"]} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Insights row */}
        <View style={styles.rowWrap}>
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>Sharia Insights</Text>
            <Text style={styles.insightValue}>View All</Text>
            <View style={styles.insightFooter}>
              <Text style={styles.smallMuted}>Balance</Text>
              <Text style={styles.bigValue}>AED 10,500</Text>
            </View>
          </View>

          <View style={[styles.insightCard, { marginLeft: scale(12) }]}>
            <Text style={styles.insightTitle}>Risk Insights</Text>
            <Text style={styles.insightValue}>View All</Text>
            <View style={styles.insightFooter}>
              <Text style={styles.smallMuted}>Returns</Text>
              <Text style={styles.bigValue}>AED 0.00</Text>
            </View>
          </View>
        </View>

        {/* Performance / Graph card */}
        <View style={styles.performanceCard}>
          <Text style={styles.sectionLabel}>Performance</Text>

          {/* Graph placeholder */}
          <View style={styles.graphWrap}>
            {/* If you have a chart library you can render it here (react-native-svg + react-native-svg-charts) */}
            <View style={styles.graphPlaceholder}>
              <Text style={styles.graphText}>Not enough data to show graph yet</Text>
            </View>
          </View>
        </View>

        {/* Pots header */}
        <View style={[styles.sectionHeader, { marginTop: verticalScale(10) }]}>
          <Text style={styles.sectionTitle}>Pot</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Pots")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {/* Pots list */}
        <View style={{ paddingHorizontal: scale(12) }}>
          {loading ? (
            <ActivityIndicator size="large" color="#C7A348" style={{ marginTop: verticalScale(20) }} />
          ) : pots.length === 0 ? (
            <View style={styles.emptyWrapper}>
              <Image source={notyetimg} style={styles.notyet} />
              <Text style={styles.emptyText}>No pots yet — start by creating one</Text>
              <TouchableOpacity style={styles.addPotBtn} onPress={() => navigation.navigate("Addpot")}>
                <Text style={styles.addPotText}>Create Pot</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={pots}
              keyExtractor={(i) => i.id?.toString() || i.name}
              renderItem={renderPotItem}
              ItemSeparatorComponent={() => <View style={{ height: verticalScale(12) }} />}
              contentContainerStyle={{ paddingBottom: verticalScale(24) }}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default InvestDashBoard;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#ffffff" },
  header: {
    height: verticalScale(56),
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(12),
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f2f2f2",
    backgroundColor: "#fff",
  },
  headerBack: { fontSize: RFValue(20), color: "#C7A348", fontWeight: "700" },
  screenTitle: { fontSize: RFValue(16), fontWeight: "700", color: "#000" },

  rowWrap: {
    paddingHorizontal: scale(12),
    marginTop: verticalScale(12),
    flexDirection: "row",
    justifyContent: "space-between",
  },

  insightCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: scale(12),
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: "#f2f2f2",
  },
  insightTitle: { fontSize: RFValue(12), color: "#333", fontWeight: "600" },
  insightValue: { fontSize: RFValue(11), color: "#C7A348", fontWeight: "600", marginTop: 4 },
  insightFooter: { marginTop: verticalScale(8) },
  smallMuted: { fontSize: RFValue(10), color: "gray" },
  bigValue: { fontSize: RFValue(18), fontWeight: "700", marginTop: 6 },

  performanceCard: {
    marginTop: verticalScale(12),
    marginHorizontal: scale(12),
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: scale(14),
    borderWidth: 1,
    borderColor: "#f2f2f2",
    elevation: 1,
  },
  sectionLabel: { fontSize: RFValue(12), color: "#333", fontWeight: "600" },
  graphWrap: { marginTop: verticalScale(10), minHeight: verticalScale(140), justifyContent: "center" },
  graphPlaceholder: {
    height: verticalScale(120),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fafafa",
    justifyContent: "center",
    alignItems: "center",
  },
  graphText: { color: "gray", fontSize: RFValue(12) },

  sectionHeader: {
    marginTop: verticalScale(16),
    paddingHorizontal: scale(12),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: RFValue(14), color: "#000", fontWeight: "700" },
  viewAll: { fontSize: RFValue(12), color: "#C7A348", fontWeight: "600" },

  // Pots list styles
  potRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: scale(12),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f2f2f2",
  },
  potLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  potIconWrap: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(12),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f2f2f2",
    marginRight: scale(12),
  },
  potIcon: { width: scale(36), height: scale(36), resizeMode: "contain" },
  potName: { fontSize: RFValue(13), fontWeight: "700", color: "#000" },
  potSubtitle: { fontSize: RFValue(11), color: "gray", marginTop: verticalScale(4) },

  potRight: { alignItems: "flex-end", width: scale(110) },
  potSaved: { fontSize: RFValue(13), fontWeight: "700", color: "#000" },
  investBtn: {
    marginTop: verticalScale(8),
    backgroundColor: "#2DBE60",
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(12),
    borderRadius: 20,
  },
  investText: { color: "#fff", fontWeight: "700", fontSize: RFValue(11) },

  emptyWrapper: { alignItems: "center", paddingVertical: verticalScale(30) },
  notyet: { width: scale(160), height: scale(120), resizeMode: "contain", marginBottom: verticalScale(12) },
  emptyText: { color: "gray", fontSize: RFValue(13), marginBottom: verticalScale(12) },
  addPotBtn: { backgroundColor: "#C7A348", paddingHorizontal: scale(18), paddingVertical: verticalScale(8), borderRadius: 20 },
  addPotText: { color: "#fff", fontWeight: "700" },
});

import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { AppContext } from "../ContextApi";
import {
  MessageQuestionIcon,
  MoreVerticalCircle01Icon,
} from "@hugeicons/core-free-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import CommonHeader from "../Reuseble componenets/CommonHeader";

const GOLD = "#C19945";
const SURFACE = "#FFFFFF";
const BORDER = "rgba(193,153,69,0.25)";
const TEXT_MUTED = "rgba(0, 0, 0, 0.46)";

const TABS = ["Overview", "Document", "Members", "Transactions", "Chats"];
const API_URL = "https://c0b8dee73d07.ngrok-free.app";

const detectMime = (b64 = "") => {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("R0lGOD")) return "image/gif";
  return "image/jpeg";
};

const sizeFromBase64 = (b64 = "") => {
  if (!b64) return "—";
  const bytes = Math.ceil((b64.length * 3) / 4); // approx
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
};

const mapDocs = (docs = []) =>
  docs
    .filter(Boolean)
    .map((d, idx) => {
      const mime = detectMime(d.document || "");
      return {
        id: String(idx + 1),
        fileName: d.documentTitle || "Document",
        size: sizeFromBase64(d.document),
        date: "—",
        img:
          d.document
            ? { uri: `data:${mime};base64,${d.document}` }
            : null,
      };
    });

const Documents = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { activeTab, setActiveTab } = useContext(AppContext);

  const pot = route?.params?.pot || {};
  const potId = pot?.globalPotId || pot?.id;

  const initialDocs = Array.isArray(pot?.globalPotDocumentResponses)
    ? pot.globalPotDocumentResponses
    : [];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [docs, setDocs] = useState(mapDocs(initialDocs));

  const shouldFetch = useMemo(() => docs.length === 0 && !!potId, [docs.length, potId]);

  useEffect(() => {
    let isMounted = true;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const fd = new FormData();
        fd.append("globalPotId", potId);
        fd.append("globalPotRequestType", "FETCH_POT_DETAILS");

        const res = await fetch(`${API_URL}/api/sunduk-service/global-pot`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const serverDocs = Array.isArray(json?.globalPotDocumentResponses)
          ? json.globalPotDocumentResponses
          : [];

        if (isMounted) {
          setDocs(mapDocs(serverDocs));
        }
      } catch (e) {
        if (isMounted) {
          setError("Could not load documents. Pull to refresh on details and try again.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (shouldFetch) {
      fetchDetails();
    }

    return () => {
      isMounted = false;
    };
  }, [shouldFetch, potId]);

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <CommonHeader
        navigation={navigation}
        title="Documents"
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

      {/* TABS */}
      <View style={styles.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = tab === "Document";
            return (
              <TouchableOpacity
                key={tab}
                activeOpacity={0.85}
                style={styles.tabItem}
                onPress={() => {
                  if (tab === "Document") return;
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

      {/* STATES */}
      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator color={GOLD} />
          <Text style={styles.stateText}>Loading documents…</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={[styles.stateText, { color: "#E74C3C" }]}>{error}</Text>
        </View>
      ) : docs.length === 0 ? (
        <View style={styles.centerState}>
          <Text style={styles.stateText}>No documents available</Text>
        </View>
      ) : (
        <FlatList
          data={docs}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* Image */}
              <View style={styles.imageWrap}>
                {item.img ? (
                  <Image source={item.img} style={styles.cardImage} resizeMode="contain" />
                ) : (
                  <View style={[styles.cardImage, { alignItems: "center", justifyContent: "center" }]}>
                    <Text style={{ color: TEXT_MUTED }}>Preview not available</Text>
                  </View>
                )}
              </View>

              {/* Meta row */}
              <View style={styles.metaRow}>
                <View style={styles.metaLeft}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {item.fileName}
                  </Text>
                  <Text style={styles.fileSize}>{item.size}</Text>
                </View>

                <View style={styles.rightMeta}>
                  <TouchableOpacity style={styles.moreBtn} onPress={() => {}}>
                    <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={scale(18)} color="rgba(0, 0, 0, 0.46)" />
                  </TouchableOpacity>
                  <Text style={styles.fileDate}>{item.date}</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default Documents;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SURFACE,
  },

  // Tabs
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
    backgroundColor: BORDER,
    width: "100%",
  },

  // States
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stateText: {
    marginTop: verticalScale(8),
    color: TEXT_MUTED,
    fontSize: RFValue(12),
  },

  /* List */
  listContainer: {
    paddingHorizontal: scale(12),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(24),
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(10),
    marginBottom: verticalScale(16),
    overflow: Platform.OS === "android" ? "hidden" : "visible",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.1)",
    shadowColor: "#C19945",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  imageWrap: {
    padding: moderateScale(10),
    backgroundColor: "#FFFFFF",
  },

  cardImage: {
    width: "100%",
    height: verticalScale(280),
    borderRadius: moderateScale(6),
    backgroundColor: "#FFFFFF",
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: moderateScale(12),
    paddingBottom: moderateScale(12),
    paddingTop: moderateScale(6),
    borderTopColor: "#F2F2F2",
  },

  metaLeft: { paddingRight: scale(1) },

  fileName: {
    fontSize: RFValue(12),
    color: "#222222",
    fontWeight: "500",
  },
  fileSize: {
    marginTop: verticalScale(2),
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "500",
  },
  fileDate: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "500",
  },

  rightMeta: {
    alignItems: "flex-end",
  },

  moreBtn: {
    padding: scale(0),
    marginBottom: verticalScale(4),
  },
});
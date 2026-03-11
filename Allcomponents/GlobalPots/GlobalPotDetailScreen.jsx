import React, { useCallback, useContext, useEffect, useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  Location01Icon,
  UserIcon,
  MoreVerticalCircle01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import CommonHeader from "../Reuseble componenets/CommonHeader";
import { AppContext } from "../ContextApi";
import GlobalPotTopTabs from "./GlobalPotTopTabs";
import { IMAGES } from '../../src/utils/constants/images';
import { decode as atob } from "base-64";
import AsyncStorage from "@react-native-async-storage/async-storage";



const { width } = Dimensions.get("window");
const IMG_H = verticalScale(170);

// colors tuned to mock
const GOLD = "#C19945";
const GREEN = "#2DAA38";
const TEXT = "black";
const TEXT_MUTED = "rgba(0,0,0,0.46)";
const TAB_INACTIVE = "#6E7D8A";
const BORDER = "#EDE7E4";
const SURFACE = "#FFFFFF";
const CATEGORY_BG = "rgba(0,0,0,0.38)";
// status colors
const VERIFIED_BLUE = "#20A4FF";
const PENDING_ORANGE = "#F2994A";


// Default description
const DEFAULT_DESCRIPTION =
  "Medical help provides timely support for individuals facing health concerns, emergencies, or ongoing conditions. It includes diagnosis, treatment, advice, and monitoring by qualified professionals. Medical assistance can be offered in hospitals, clinics, online consultations, or at home, ensuring patients receive proper care, comfort, and recovery guidance for better health outcomes.\n\n• Supports families by giving clear guidance on medication, follow-ups, and necessary lifestyle adjustments.";

// Max lines before truncation
const DESC_MAX_LINES = 6;

const GlobalPotsDetailScreen = ({ route }) => {
  const navigation = useNavigation();

  const { BACKEND_URL, userData } = useContext(AppContext);
  const uuid = userData?.uuid;

  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);

  const [potDetails, setPotDetails] = useState(null);

  console.log(images, "this is a image of DetailScreennnnnnnnnnnnnnnnnnnnnnnnnnnnn");



  const encodedPotId = route?.params?.potId;
  const routeData = route?.params?.data;
  const data = routeData || potDetails || {};

  useEffect(() => {
    if (!encodedPotId) return;

    if (!uuid) {

      // Save redirect target
      AsyncStorage.setItem(
        'postLoginRedirect',
        JSON.stringify({
          screen: 'GlobalPotDetailScreen',
          params: { potId: encodedPotId },
        })
      );

      navigation.replace('Login');
    }

  }, [encodedPotId, uuid]);

  // Decode safely
  const decodedPotId = React.useMemo(() => {
    if (!encodedPotId) return null;

    try {
      const base64 = encodedPotId
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      return atob(base64);
    } catch (e) {
      return encodedPotId;
    }
  }, [encodedPotId]);


  const potId =
    routeData?.id ||
    routeData?.globalPotId ||
    decodedPotId;

  console.log("Data route params:", route?.params);

  const images = data?.images?.length ? data.images : [];

  useEffect(() => {
    if (!potId) return;

    // Agar already routeData hai to fetch ki zarurat nahi
    if (routeData) return;

    const fetchDetails = async () => {
      try {
        console.log("Fetching for potId:", potId);

        const fd = new FormData();
        fd.append("globalPotId", potId);
        fd.append("globalPotRequestType", "FETCH_POT_DETAILS");
        fd.append("uuid", uuid);

        const res = await fetch(
          `${BACKEND_URL}/api/sunduk-service/global-pot`,
          {
            method: "POST",
            headers: { Accept: "application/json" },
            body: fd,
          }
        );

        const json = await res.json();

        console.log("Backend Response:", json);

        setPotDetails(json);

      } catch (err) {
        console.log("Detail fetch error:", err);
      }
    };

    fetchDetails();

  }, [potId]);

  const fetchMembers = async () => {
  try {
    if (!potId || !uuid) return;

    setMembersLoading(true);

    const fd = new FormData();
    fd.append("globalPotRequestType", "FETCH_GLOBAL_POT_MEMBERS");
    fd.append("uuid", uuid);
    fd.append("globalPotId", potId);
    fd.append("globalPotMemberFilter", "ALL");

    const res = await fetch(
      `${BACKEND_URL}/api/sunduk-service/global-pot`,
      {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      }
    );

    const json = await res.json();

    if (json?.status === "SUCCESS") {
      setMembers(json.fetchGlobalMembersDTOS || []);
    } else {
      setMembers([]);
    }
  } catch (err) {
    console.log("Members fetch error:", err);
  } finally {
    setMembersLoading(false);
  }
};

useEffect(() => {
  if (!potId || !uuid) return;

  fetchMembers();
}, [potId, uuid]);

const isUserMember = useMemo(() => {
    if (!members?.length || !uuid) return false;
    return members.some((m) => m.uuid === uuid);
  }, [members, uuid]);



  const hasContributed = !!data?.hasContributed;

  const [activeImage, setActiveImage] = useState(0);

  // default Ask when coming from global pot -> pass { fromAsk: true }
  const [descExpanded, setDescExpanded] = useState(false);
  const [showViewMore, setShowViewMore] = useState(false);
  const [checksOpen, setChecksOpen] = useState(false);
  const imgScrollRef = useRef(null);
  const [heroW, setHeroW] = useState(width);

  const progress = Number(data?.progress ?? 0);
  const goal = Number(data?.goal ?? 0);
  const raised = Number(data?.raised ?? 0);
  const currentBalance = raised;
  const contributedBalance = data?.contributedBalance ?? raised;
  const goalDate = data?.goalDate || "25 July 2025";

  // Description
  const description = data?.description || DEFAULT_DESCRIPTION;

  // Function to truncate title to 13 characters
  const truncateTitle = (text, maxLength = 30) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const headerTitle = truncateTitle(
    data?.title || data?.caseTitle || ""
  );


  const formatAED = (n) => {
    if (n === null || n === undefined || isNaN(Number(n))) return "0";
    return Number(n).toLocaleString("en-IN");
  };

  const onMomentumEnd = (e) => {
    const w = heroW || width;
    const idx = Math.round(e.nativeEvent.contentOffset.x / w);
    const safeIdx = Math.max(0, Math.min(idx, Math.max(images.length - 1, 0)));
    setActiveImage(safeIdx);
  };

  // Handle text layout to check if truncation is needed
  const handleDescriptionLayout = (e) => {
    if (!descExpanded) {
      const { lines } = e.nativeEvent;
      setShowViewMore(lines.length >= DESC_MAX_LINES);
    }
  };

  // checks content
  const checksData = [
    {
      header: "Supporting Document",
      items: [
        {
          text: "Verified Bills",
          status: "Verified",
          tone: "verified",
          canView: true,
        },
        {
          text: "Diagnosis Report",
          status: "Pending",
          tone: "pending",
          canView: true,
        },
      ],
    },
    {
      header: "Medical Case Verification",
      items: [
        {
          text: "Verified with hospital name",
          status: "Verified",
          tone: "verified",
          canView: true,
        },
      ],
    },
    {
      header: "KYC Documents",
      items: [
        {
          text: "Verified ID's",
          status: "Verified",
          tone: "verified",
          canView: true,
        },
        {
          text: "Account details ",
          status: "Pending",
          tone: "pending",
          canView: true,
        },
      ],
    },
  ];

  const StatusChip = ({ tone, label }) => {
    const color = tone === "verified" ? VERIFIED_BLUE : PENDING_ORANGE;
    return <Text style={[styles.statusChip, { color }]}>{label}</Text>;
  };

  const GroupHeader = ({ title }) => (
    <View style={styles.checkGroupHeader}>
      <Image source={{ uri: IMAGES.globalScreenimages.verifiedimg }} style={styles.groupBadge} />
      <Text numberOfLines={2} style={styles.checkGroupTitle}>
        {title}
      </Text>
    </View>
  );



  return (
    <SafeAreaView style={styles.screen}>
      {/* Header with Title */}
      <CommonHeader
        navigation={navigation}
        title={headerTitle}   //   yahan title pass hoga
        rightComponent={
          <View style={{ flexDirection: "row", alignItems: "center" }}>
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
      <View style={{ flex: 1 }}>
        <GlobalPotTopTabs
          pot={data}
          potId={potId}
          members={members}
          isUserMember={isUserMember}
          fetchMembers={fetchMembers}
          userRole={userData?.role}
        />
      </View>

    </SafeAreaView>
  );
};

export default GlobalPotsDetailScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SURFACE,
    paddingHorizontal: moderateScale(0),
  },

  headerTitle: {
    fontSize: RFValue(14),
    fontWeight: "700",
    color: GOLD,
    textAlign: "center",
    maxWidth: scale(300),
  },

  // ===================== NEW TAB STYLES =====================
  tabsWrap: {
    position: "relative",
  },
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

  tabText: {
    fontSize: RFValue(10),
    fontWeight: "500",
  },

  tabTextActive: {
    color: GOLD,
    fontWeight: "600",
  },

  tabTextInactive: {
    color: "black",
  },

  // Golden underline for active tab
  tabUnderline: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: scale(3),
    backgroundColor: GOLD,
    borderRadius: scale(2),
  },

  // Bottom border line (light gray)
  tabsBottomBorder: {
    height: 1,
    backgroundColor: "rgba(193,153,69,0.25)",
    width: "100%",
  },
  // ===================== END NEW TAB STYLES =====================

  content: { paddingHorizontal: scale(14), paddingBottom: verticalScale(40) },

  heroWrap: {
    width: "100%",
    height: IMG_H,
    borderRadius: moderateScale(12),
    overflow: "visible",
    backgroundColor: "#EEE",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(20),
    position: "relative",
  },
  heroImg: {
    height: IMG_H,
    resizeMode: "cover",
    borderRadius: moderateScale(12),
  },
  heroImgPlaceholder: { alignItems: "center", justifyContent: "center" },

  heroTopRow: {
    position: "absolute",
    top: scale(10),
    left: scale(10),
    right: scale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 10,
  },
  badgeBlur: { borderRadius: moderateScale(12), overflow: "hidden" },
  badgeBase: {
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(12),
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.35)",
  },
  badgeCategory: { backgroundColor: CATEGORY_BG },
  badgeUrgent: { backgroundColor: "rgba(213,18,18,0.41)" },
  badgeText: { color: "#fff", fontWeight: "700", fontSize: RFValue(10) },

  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: scale(10),
    position: "absolute",
    bottom: verticalScale(-15),
    right: scale(12),
    zIndex: 20,
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(22),
    shadowColor: "rgba(193, 153, 69, 1)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },

  verifyimgBadge: {
    width: moderateScale(14),
    height: moderateScale(14),
    resizeMode: "contain",
    marginRight: scale(4),
  },

  vVerifiedText: {
    fontSize: RFValue(9),
    fontWeight: "500",
    color: "black",
  },

  peopleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(20),
    shadowColor: "rgba(193, 153, 69, 1)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },

  peopleBadgeContributed: {
    backgroundColor: "rgba(193, 153, 69, 1)",
    borderColor: "rgba(193, 153, 69, 1)",
    shadowColor: "rgba(193, 153, 69, 0.5)",
    shadowOpacity: 0.3,
  },

  peopleCountText: {
    marginLeft: scale(4),
    fontSize: RFValue(10),
    color: "#333",
    fontWeight: "600",
  },

  peopleCountTextContributed: {
    color: "#FFFFFF",
  },

  youText: {
    marginLeft: scale(2),
    fontSize: RFValue(10),
    fontWeight: "600",
    color: "#FFFFFF",
  },

  dotsWrap: {
    position: "absolute",
    bottom: verticalScale(12),
    left: scale(12),
    flexDirection: "row",
    gap: scale(6),
  },
  dot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
  },
  dotActive: { backgroundColor: "rgba(193, 153, 69, 1)" },
  dotInactive: { backgroundColor: "black" },

  title: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: TEXT,
    marginTop: verticalScale(5),
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    marginTop: verticalScale(6),
  },
  locationText: { color: TEXT_MUTED, fontSize: RFValue(12) },

  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "100%",
    marginTop: moderateScale(10),
    gap: scale(12),
  },
  balanceBox: { flex: 1 },
  balanceBoxRight: { alignItems: "flex-end" },
  balanceLabel: {
    color: TEXT_MUTED,
    fontSize: RFValue(12),
    marginBottom: verticalScale(2),
  },
  balanceValue: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: GOLD,
    lineHeight: verticalScale(18),
    letterSpacing: 0.2,
  },
  balanceAED: { color: "black", fontSize: RFValue(10) },

  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: verticalScale(1),
  },
  progressLeft: { color: GOLD, fontSize: RFValue(11), fontWeight: "700" },
  goalRight: { fontSize: RFValue(12), color: GOLD },
  goalRightMuted: { color: TEXT_MUTED, fontSize: RFValue(10) },
  goalRightBold: { fontWeight: "500" },
  goalRightAED: { color: TEXT, fontSize: RFValue(10) },
  progressBarOuter: {
    width: "100%",
    height: verticalScale(6),
    backgroundColor: "rgba(193,153,69,0.28)",
    borderRadius: scale(6),
    marginTop: verticalScale(6),
  },
  progressBarInner: {
    height: "100%",
    backgroundColor: GOLD,
    borderRadius: scale(6),
  },

  goalRow: {
    marginTop: verticalScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  goalDateLabel: { color: TEXT_MUTED, fontSize: RFValue(10) },
  goalDateValue: {
    color: TEXT,
    fontWeight: "700",
    fontSize: RFValue(12),
    marginTop: 2,
  },
  contributeBtn: {
    backgroundColor: GREEN,
    paddingVertical: verticalScale(9),
    paddingHorizontal: scale(18),
    borderRadius: moderateScale(12),
  },
  contributeText: { color: "#fff", fontWeight: "800", fontSize: RFValue(11) },

  accordionWrap: {
    marginTop: verticalScale(14),
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "white",
    borderRadius: moderateScale(12),
    overflow: "hidden",
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(7),
    paddingHorizontal: scale(6),
    gap: scale(2),
  },
  accordionHeaderText: {
    flex: 1,
    fontWeight: "500",
    color: GOLD,
    fontSize: RFValue(10),
  },
  accordionCaret: { fontSize: RFValue(16), color: "#E2CFA3" },
  accordionBody: {
    paddingHorizontal: scale(12),
    paddingBottom: verticalScale(12),
  },

  badgeimg: { width: scale(22), height: scale(20), resizeMode: "contain" },

  checkGroup: { marginTop: verticalScale(5) },
  checkGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
    marginBottom: verticalScale(0),
  },
  groupBadge: { width: scale(17), height: scale(20), resizeMode: "contain" },
  checkGroupTitle: {
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.46)",
    fontSize: RFValue(12),
  },

  checkItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(1),
  },
  bullet: { color: TEXT, fontSize: RFValue(16), marginRight: scale(10) },
  checkItemText: { color: TEXT, fontSize: RFValue(12), fontWeight: "500" },
  statusChip: { fontSize: RFValue(8), fontWeight: "500" },
  viewLink: {
    color: GOLD,
    fontWeight: "600",
    fontSize: RFValue(10),
    marginLeft: scale(8),
  },

  checkFootnote: {
    marginTop: verticalScale(10),
    color: "rgba(0, 0, 0, 0.46)",
    fontSize: RFValue(9),
    fontWeight: "500",
  },

  // Description section
  sectionTitle: {
    marginTop: verticalScale(14),
    fontSize: RFValue(12),
    fontWeight: "800",
    color: TEXT,
  },
  description: {
    marginTop: verticalScale(6),
    color: "#333",
    fontSize: RFValue(11),
    lineHeight: 18,
  },

  // View More Button
  viewMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: verticalScale(8),
  },
  viewMoreText: {
    color: GOLD,
    fontWeight: "700",
    fontSize: RFValue(11),
  },
  viewMoreIconWrap: {
    marginLeft: scale(2),
    marginTop: scale(3),
  },
});
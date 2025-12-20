import React, { useRef, useState } from "react";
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
} from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { useNavigation } from "@react-navigation/native";
import { BlurView } from "@react-native-community/blur";
import CommonHeader from "../Reuseble componenets/CommonHeader";
import verifiedimg from "../../assets/GlobalScreenimages/verifiedimg.png";
import Testimonial from "../Testimonials/Testimonial";
import FAQs from "../FAQs/FAQs";
import badgeglobalimg from "../../assets/GlobalScreenimages/badgeglobalimg.png";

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

const TABS = ["Overview", "Document", "Transactions", "Members", "Ask"];

const GlobalPotsDetailScreen = ({ route }) => {
  const navigation = useNavigation();
  const data = route?.params?.data || {};
  const images = data?.images?.length ? data.images : [];

  const [activeImage, setActiveImage] = useState(0);

  // default Ask when coming from global pot -> pass { fromAsk: true }
  const [activeTab, setActiveTab] = useState(
    route?.params?.fromAsk ? "Ask" : "Overview"
  );

  const [descExpanded, setDescExpanded] = useState(false);
  const [checksOpen, setChecksOpen] = useState(false);
  const imgScrollRef = useRef(null);
const [heroW, setHeroW] = useState(width);
  const progress = Number(data?.progress ?? 0);
  const goal = Number(data?.goal ?? 0);
  const raised = Number(data?.raised ?? 0);
  const currentBalance = data?.currentBalance ?? raised;
  const contributedBalance = data?.contributedBalance ?? raised;
  const goalDate = data?.goalDate || "25 July 2025";

  const formatAED = (n) => {
    if (n === null || n === undefined || isNaN(Number(n))) return "0";
    return Number(n).toLocaleString("en-IN");
  };

  const onMomentumEnd = (e) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / heroW  );
    setActiveImage(idx);
  };

  // checks content
  const checksData = [
    {
      header: "Supporting Document",
      items: [
        { text: "Verified Bills", status: "Verified", tone: "verified", canView: true },
        { text: "Diagnosis Report", status: "Pending", tone: "pending", canView: true },
      ],
    },
    {
      header: "Medical Case Verification",
      items: [
        { text: "Verified with hospital name", status: "Verified", tone: "verified", canView: true },
      ],
    },
    {
      header: "KYC Documents",
      items: [
        { text: "Verified ID’s", status: "Verified", tone: "verified", canView: true },
        { text: "Account details ", status: "Pending", tone: "pending", canView: true },
      ],
    },
  ];

  const StatusChip = ({ tone, label }) => {
    const color = tone === "verified" ? VERIFIED_BLUE : PENDING_ORANGE;
    return <Text style={[styles.statusChip, { color }]}>{label}</Text>;
  };

  const GroupHeader = ({ title }) => (
    <View style={styles.checkGroupHeader}>
      <Image source={verifiedimg} style={styles.groupBadge} />
      <Text numberOfLines={2} style={styles.checkGroupTitle}>
        {title}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header */}
<CommonHeader
        // alignLeft={true}
        navigation={navigation}
        rightComponent={
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity>
              <HugeiconsIcon icon={MessageQuestionIcon} size={24} color={GOLD} />
            </TouchableOpacity>
            <TouchableOpacity style={{ marginLeft: scale(14) }}>
              <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={24} color="#000" />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Tabs + gold progress line under it */}
      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {TABS.map((tab) => {
            const active = tab === activeTab;

            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.85}
                style={[
                  styles.tabPill,
                  active ? styles.tabPillActive : styles.tabPillInactive,
                ]}
              >
                <Text
                  style={[
                    styles.tabPillText,
                    active ? styles.tabPillTextActive : styles.tabPillTextInactive,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* thin progress line */}
        <View style={styles.tabsProgressTrack}>
          <View
            style={[
              styles.tabsProgressFill,
              { width: `${Math.min(Math.max(progress, 0), 100)}%` },
            ]}
          />
        </View>
      </View>

      {/* Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Image area */}
       <View
  style={styles.heroWrap}
  onLayout={(e) => setHeroW(e.nativeEvent.layout.width)}
>
  {images?.length > 0 ? (
 <ScrollView
  ref={imgScrollRef}
  horizontal
  pagingEnabled
  showsHorizontalScrollIndicator={false}
  onMomentumScrollEnd={onMomentumEnd}
  bounces={false}
  overScrollMode="never"
>
  {images.map((img, idx) => (
    <Image key={idx} source={img} style={[styles.heroImg, { width: heroW }]} />
  ))}
</ScrollView>
  ) : (
    <View style={[styles.heroImg, { width: heroW }, styles.heroImgPlaceholder]}>
      <Text style={{ color: "#777" }}>No Image</Text>
    </View>
  )}


          {/* Category + Urgent badges */}
          {Platform.OS === "ios" ? (
            <View style={styles.heroTopRow}>
              <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
                <View style={[styles.badgeBase, styles.badgeCategory]}>
                  <Text style={styles.badgeText}>{data?.category || "—"}</Text>
                </View>
              </BlurView>
              {data?.urgent ? (
                <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
                  <View style={[styles.badgeBase, styles.badgeUrgent]}>
                    <Text style={styles.badgeText}>Urgent</Text>
                  </View>
                </BlurView>
              ) : null}
            </View>
          ) : (
            <View style={styles.heroTopRow}>
              <View style={[styles.badgeBase, styles.badgeCategory]}>
                <Text style={styles.badgeText}>{data?.category || "—"}</Text>
              </View>
              {data?.urgent ? (
                <View style={[styles.badgeBase, styles.badgeUrgent]}>
                  <Text style={styles.badgeText}>Urgent</Text>
                </View>
              ) : null}
            </View>
          )}

          {/* Right decorative rail */}

          {/* Centered meta pill: Verified | people */}
          <View style={styles.metaCenterRow}>
            <View style={styles.metaPill}>
              <View style={styles.metaSegment}>
                <Image source={verifiedimg} style={styles.verifyimg} />
                <Text style={[styles.metaVerified, { color: VERIFIED_BLUE }]}>Verified</Text>
              </View>
              <View style={styles.metaDivider} />
              <View style={styles.metaSegment}>
                <HugeiconsIcon icon={UserIcon} size={18} color="#000" strokeWidth={1.5} />
                <Text style={styles.metaPeople}>{data?.people ?? 0}</Text>
              </View>
            </View>
          </View>

          {/* Dots */}
          {images?.length > 1 ? (
            <View style={styles.dotsWrap}>
              {images.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, activeImage === i ? styles.dotActive : styles.dotInactive]}
                />
              ))}
            </View>
          ) : null}
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={3}>
          {data?.title || ""}
        </Text>

        {/* Location */}
        {data?.location ? (
          <View style={styles.locationRow}>
            <HugeiconsIcon icon={Location01Icon} size={18} color={TEXT_MUTED} strokeWidth={2.5} />
            <Text style={styles.locationText}>{data.location}</Text>
          </View>
        ) : null}

        {/* Balances row */}
        <View style={styles.balanceRow}>
          <View style={styles.balanceBox}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceValue}>
              <Text style={styles.balanceAED}>AED </Text>
              {formatAED(currentBalance)}
            </Text>
          </View>

          <View style={styles.balanceBox}>
            <Text style={styles.balanceLabel}>Contributed Balance</Text>
            <Text style={styles.balanceValueGold}>
              <Text style={styles.rightbalanceAED}>AED </Text>
              {formatAED(contributedBalance)}
            </Text>
          </View>
        </View>

        {/* Progress + Goal */}
        <View style={styles.progressBarOuter}>
          <View
            style={[
              styles.progressBarInner,
              { width: `${Math.min(Math.max(progress, 0), 100)}%` },
            ]}
          />
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressLeft}>{progress}% Complete</Text>

          <Text style={styles.goalRight}>
            <Text style={styles.goalRightMuted}>Goal </Text>
            <Text style={styles.goalRightBold}>
              <Text style={styles.rightbalanceAED}>AED</Text> {formatAED(goal)}
            </Text>
          </Text>
        </View>

        {/* Goal date + Contribute */}
        <View style={styles.goalRow}>
          <View>
            <Text style={styles.goalDateLabel}>Goal Date</Text>
            <Text style={styles.goalDateValue}>{goalDate}</Text>
          </View>

          <TouchableOpacity style={styles.contributeBtn} activeOpacity={0.9}
          onPress={()=> navigation.navigate('GlobalPotChatTransactionScreen')} 
          >
            <Text style={styles.contributeText}>Contribute</Text>
          </TouchableOpacity>
        </View>

        {/* Checks accordion */}
        <View style={styles.accordionWrap}>
          <TouchableOpacity
            onPress={() => setChecksOpen((v) => !v)}
            style={styles.accordionHeader}
            activeOpacity={0.9}
          >
            <Image source={badgeglobalimg} style={styles.badgeimg} />
            <Text style={styles.accordionHeaderText}>
              Sunduk Team has done by the following checks
            </Text>
            <Text style={styles.accordionCaret}>{checksOpen ? "▾" : "▸"}</Text>
          </TouchableOpacity>

          {checksOpen ? (
            <View style={styles.accordionBody}>
              {checksData.map((group, gi) => (
                <View key={gi} style={styles.checkGroup}>
                  <GroupHeader title={group.header} />

                  {group.items.map((it, ii) => (
                    <View key={ii} style={styles.checkItemRow}>
                      <Text style={styles.bullet}>•</Text>
                      <View style={{ flex: 1, flexWrap: "wrap" }}>
                        <Text style={styles.checkItemText}>
                          {it.text} <StatusChip tone={it.tone} label={it.status} />
                        </Text>
                      </View>
                      {it.canView ? <Text style={styles.viewLink}>View</Text> : null}
                    </View>
                  ))}
                </View>
              ))}

              <Text style={styles.checkFootnote}>
                Checklist must feel formal , creditble and transparent
              </Text>
            </View>
          ) : null}
        </View>

        {/* Description */}
        <Text style={styles.sectionTitle}>Description</Text>

        <Text numberOfLines={descExpanded ? undefined : 6} style={styles.description}>
          Medical help provides timely support for individuals facing health concerns, emergencies,
          or ongoing conditions. It includes diagnosis, treatment, advice, and monitoring by
          qualified professionals. Medical assistance can be offered in hospitals, clinics, online
          consultations, or at home, ensuring patients receive proper care, comfort, and recovery
          guidance for better health outcomes.
          {"\n"}
          {"\n"}• Supports families by giving clear guidance on medication, follow-ups, and
          necessary lifestyle adjustments.
        </Text>

        <TouchableOpacity
          onPress={() => setDescExpanded((v) => !v)}
          style={styles.viewMoreBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.viewMoreText}>{descExpanded ? "View Less" : "View More"}</Text>
        </TouchableOpacity>

        {/* Testimonials */}
    <View style={{paddingVertical: moderateScale(18)}}>
    <Testimonial/>
    </View>

    {/* FAQs  */}
    <View style={{marginTop: moderateScale(20)}}>
    <FAQs/>
    </View>
    
      </ScrollView>
    </SafeAreaView>
  );
};

export default GlobalPotsDetailScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SURFACE, paddingHorizontal: moderateScale(5) },

  // tabs
  tabsWrap: { borderBottomWidth: 0 },
  tabsRow: {
    paddingHorizontal: scale(12),
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(8),
    alignItems: "center",
  },

  // new unified tab style (Ask included)
  tabPill: {
    marginRight: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(16),
    borderWidth: 1,
  },
  tabPillActive: { backgroundColor: GOLD, borderColor: GOLD },
  tabPillInactive: { backgroundColor: "transparent", borderColor: "transparent" },
  tabPillText: { fontSize: RFValue(12), fontWeight: "700" },
  tabPillTextActive: { color: "#fff" },
  tabPillTextInactive: { color: TAB_INACTIVE },

  // tabs progress bar
  tabsProgressTrack: {
    height: scale(3),
    backgroundColor: "rgba(193,153,69,0.25)",
    width: "100%",
    borderRadius: 3,
    overflow: "hidden",
  },
  tabsProgressFill: { height: "100%", backgroundColor: GOLD },

  // content
  content: { paddingHorizontal: scale(14), paddingBottom: verticalScale(40) },

  // hero
  heroWrap: {
    width: "100%",
    height: IMG_H,
    borderRadius: moderateScale(12),
    overflow: "hidden",
    backgroundColor: "#EEE",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(8),
    position: "relative",
  },
  heroImg: { height: IMG_H, resizeMode: "cover" },
  heroImgPlaceholder: { alignItems: "center", justifyContent: "center" },
  sideRail: {
    position: "absolute",
    right: scale(6),
    top: scale(10),
    bottom: scale(10),
    width: scale(8),
    borderRadius: scale(6),
    backgroundColor: "red",
  },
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

  // meta pill
  metaCenterRow: {
    position: "absolute",
    bottom: verticalScale(6),
    left: 0,
    right: 0,
    alignItems: "center",
  },
  metaPill: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: moderateScale(18),
    shadowColor: GOLD,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(6),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.1)",
    minHeight: verticalScale(28),
  },
  metaSegment: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(6),
    gap: scale(4),
  },
  metaDivider: {
    width: 1,
    height: verticalScale(14),
    backgroundColor: "rgba(0,0,0,0.08)",
    marginHorizontal: scale(2),
  },
  metaVerified: { fontSize: RFValue(10), fontWeight: "500", lineHeight: RFValue(12) },
  metaPeople: { fontSize: RFValue(10), color: "#777", lineHeight: RFValue(12) },
  verifyimg: { width: scale(12), height: scale(12), resizeMode: "contain" },
  badgeimg: { width: scale(22), height: scale(20), resizeMode: "contain" },

  // dots
  dotsWrap: {
    position: "absolute",
    bottom: verticalScale(10),
    right: scale(12),
    flexDirection: "row",
    gap: scale(6),
  },
  dot: { width: scale(6), height: scale(6), borderRadius: scale(6) },
  dotActive: { backgroundColor: "#111" },
  dotInactive: { backgroundColor: "rgba(0,0,0,0.25)" },

  // title + location
  title: { fontSize: RFValue(14), fontWeight: "700", color: TEXT },
  locationRow: { flexDirection: "row", alignItems: "center", gap: scale(6), marginTop: verticalScale(6) },
  locationText: { color: TEXT_MUTED, fontSize: RFValue(12) },

  // balances
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "112%",
    marginTop: moderateScale(10),
  },
  balanceBox: { flex: 1 },
  balanceLabel: {
    color: TEXT_MUTED,
    fontSize: RFValue(12),
    marginBottom: verticalScale(2),
    lineHeight: scale(12),
  },
  balanceValue: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: GOLD,
    lineHeight: verticalScale(18),
    letterSpacing: 0.2,
  },
  balanceValueGold: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: GOLD,
    lineHeight: verticalScale(18),
    letterSpacing: 0.2,
    width: "40%",
    position: "absolute",
    left: scale(70),
    top: scale(12),
  },
  balanceAED: { color: "black", fontSize: RFValue(10) },
  rightbalanceAED: { color: TEXT, fontSize: RFValue(10) },

  // progress + goal
  progressRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: verticalScale(1) },
  progressLeft: { color: GOLD, fontSize: RFValue(11), fontWeight: "700" },
  goalRight: { fontSize: RFValue(12), color: GOLD },
  goalRightMuted: { color: TEXT_MUTED, fontSize: RFValue(10) },
  goalRightBold: { fontWeight: "500" },
  progressBarOuter: { width: "100%", height: verticalScale(6), backgroundColor: "rgba(193,153,69,0.28)", borderRadius: scale(6), marginTop: verticalScale(6) },
  progressBarInner: { height: "100%", backgroundColor: GOLD, borderRadius: scale(6) },

  // goal date + contribute
  goalRow: { marginTop: verticalScale(10), flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalDateLabel: { color: TEXT_MUTED, fontSize: RFValue(10) },
  goalDateValue: { color: TEXT, fontWeight: "700", fontSize: RFValue(12), marginTop: 2 },
  contributeBtn: { backgroundColor: GREEN, paddingVertical: verticalScale(9), paddingHorizontal: scale(18), borderRadius: moderateScale(12) },
  contributeText: { color: "#fff", fontWeight: "800", fontSize: RFValue(11) },

  // accordion
  accordionWrap: {
    marginTop: verticalScale(14),
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "white",
    borderRadius: moderateScale(12),
    overflow: "hidden",
  },
  accordionHeader: { flexDirection: "row", alignItems: "center", paddingVertical: verticalScale(7), paddingHorizontal: scale(6), gap: scale(2) },
  accordionHeaderText: { flex: 1, fontWeight: "500", color: GOLD, fontSize: RFValue(10) },
  accordionCaret: { fontSize: RFValue(16), color: "#E2CFA3", marginLeft: scale(0) },
  accordionBody: { paddingHorizontal: scale(12), paddingBottom: verticalScale(12) },

  checkGroup: { marginTop: verticalScale(5) },
  checkGroupHeader: { flexDirection: "row", alignItems: "center", gap: scale(10), marginBottom: verticalScale(0) },
  groupBadge: { width: scale(17), height: scale(20), resizeMode: "contain" },
  checkGroupTitle: { fontWeight: "600", color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(12) },

  checkItemRow: { flexDirection: "row", alignItems: "center", paddingVertical: verticalScale(1) },
  bullet: { color: TEXT, fontSize: RFValue(16), marginRight: scale(10) },
  checkItemText: { color: TEXT, fontSize: RFValue(12), fontWeight: "500", width: "120%" },
  statusChip: { fontSize: RFValue(8), fontWeight: "500" },
  viewLink: { color: GOLD, fontWeight: "600", fontSize: RFValue(10), marginLeft: scale(8) },

  checkFootnote: { marginTop: verticalScale(10), color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(9), fontWeight: "500" },

  // description
  sectionTitle: { marginTop: verticalScale(14), fontSize: RFValue(12), fontWeight: "800", color: TEXT },
  description: { marginTop: verticalScale(6), color: "#333", fontSize: RFValue(11), lineHeight: 18 },
  viewMoreBtn: { alignSelf: "center", marginTop: verticalScale(6), paddingVertical: verticalScale(6), paddingHorizontal: scale(12) },
  viewMoreText: { color: "#7A5E1F", fontWeight: "700" },
});
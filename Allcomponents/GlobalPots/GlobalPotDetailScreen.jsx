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
  ArrowDown01Icon,
  ArrowUp01Icon,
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

// Default description
const DEFAULT_DESCRIPTION =
  "Medical help provides timely support for individuals facing health concerns, emergencies, or ongoing conditions. It includes diagnosis, treatment, advice, and monitoring by qualified professionals. Medical assistance can be offered in hospitals, clinics, online consultations, or at home, ensuring patients receive proper care, comfort, and recovery guidance for better health outcomes.\n\n• Supports families by giving clear guidance on medication, follow-ups, and necessary lifestyle adjustments.";

// Max lines before truncation
const DESC_MAX_LINES = 6;

const GlobalPotsDetailScreen = ({ route }) => {
  const navigation = useNavigation();
  const data = route?.params?.data || {};
  const images = data?.images?.length ? data.images : [];

  const hasContributed = !!data?.hasContributed;

  const [activeImage, setActiveImage] = useState(0);

  // default Ask when coming from global pot -> pass { fromAsk: true }
  const [activeTab, setActiveTab] = useState(
    route?.params?.fromAsk ? "Ask" : "Overview"
  );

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

  const headerTitle = truncateTitle(data?.title);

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
      <Image source={verifiedimg} style={styles.groupBadge} />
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
        centerComponent={
          <Text style={styles.headerTitle} numberOfLines={1}>
            {headerTitle}
          </Text>
        }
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
                    active
                      ? styles.tabPillTextActive
                      : styles.tabPillTextInactive,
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
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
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
                <Image
                  key={idx}
                  source={img}
                  style={[styles.heroImg, { width: heroW }]}
                />
              ))}
            </ScrollView>
          ) : (
            <View
              style={[
                styles.heroImg,
                { width: heroW },
                styles.heroImgPlaceholder,
              ]}
            >
              <Text style={{ color: "#777" }}>No Image</Text>
            </View>
          )}

          {/* Category + Urgent badges */}
          {Platform.OS === "ios" ? (
            <View style={styles.heroTopRow} pointerEvents="none">
              <BlurView
                blurType="light"
                blurAmount={20}
                style={styles.badgeBlur}
              >
                <View style={[styles.badgeBase, styles.badgeCategory]}>
                  <Text style={styles.badgeText}>
                    {data?.category || "—"}
                  </Text>
                </View>
              </BlurView>
              {data?.urgent ? (
                <BlurView
                  blurType="light"
                  blurAmount={20}
                  style={styles.badgeBlur}
                >
                  <View style={[styles.badgeBase, styles.badgeUrgent]}>
                    <Text style={styles.badgeText}>Urgent</Text>
                  </View>
                </BlurView>
              ) : null}
            </View>
          ) : (
            <View style={styles.heroTopRow} pointerEvents="none">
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

          {/* Dots */}
          {images?.length > 1 ? (
            <View style={styles.dotsWrap} pointerEvents="none">
              {images.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    activeImage === i ? styles.dotActive : styles.dotInactive,
                  ]}
                />
              ))}
            </View>
          ) : null}

          {/*  BADGES ROW - Inside heroWrap for proper responsive positioning */}
          <View style={styles.badgesRow} pointerEvents="none">
            {data?.verified && (
              <View style={styles.verifiedBadge}>
                <Image source={verifiedimg} style={styles.verifyimgBadge} />
                <Text style={styles.vVerifiedText}>Verified</Text>
              </View>
            )}

            <View
              style={[
                styles.peopleBadge,
                hasContributed && styles.peopleBadgeContributed,
              ]}
            >
              <HugeiconsIcon
                icon={UserIcon}
                size={moderateScale(16)}
                color={hasContributed ? "#FFFFFF" : "#000000"}
                strokeWidth={1.5}
              />
              <Text
                style={[
                  styles.peopleCountText,
                  hasContributed && styles.peopleCountTextContributed,
                ]}
              >
                {data?.people ?? 0}
              </Text>
              {hasContributed && <Text style={styles.youText}> + You</Text>}
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={3}>
          {data?.title || ""}
        </Text>

        {/* Location */}
        {data?.location ? (
          <View style={styles.locationRow}>
            <HugeiconsIcon
              icon={Location01Icon}
              size={18}
              color={TEXT_MUTED}
              strokeWidth={2.5}
            />
            <Text style={styles.locationText}>{data.location}</Text>
          </View>
        ) : null}

        {/* Balances row */}
        <View style={styles.balanceRow}>
          <View style={styles.balanceBox}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceValue} numberOfLines={1}>
              <Text style={styles.balanceAED}>AED </Text>
              {formatAED(currentBalance)}
            </Text>
          </View>

          <View style={[styles.balanceBox, styles.balanceBoxRight]}>
            <Text style={styles.balanceLabel}>Contributed Balance</Text>
            <Text style={styles.balanceValue} numberOfLines={1}>
              <Text style={styles.balanceAED}>AED </Text>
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
              <Text style={styles.goalRightAED}>AED </Text>
              {formatAED(goal)}
            </Text>
          </Text>
        </View>

        {/* Goal date + Contribute */}
        <View style={styles.goalRow}>
          <View>
            <Text style={styles.goalDateLabel}>Goal Date</Text>
            <Text style={styles.goalDateValue}>{goalDate}</Text>
          </View>

          <TouchableOpacity
            style={styles.contributeBtn}
            activeOpacity={0.9}
            onPress={() =>
              navigation.navigate("GlobalPotChatTransactionScreen")
            }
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
<View style={styles.viewMoreIconWrap}>
              <HugeiconsIcon
                icon={checksOpen ? ArrowUp01Icon : ArrowDown01Icon}
                size={moderateScale(16)}
                color={GOLD}
                strokeWidth={3}
              />
            </View>
          {/* </TouchableOpacity> */}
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
                          {it.text}{" "}
                          <StatusChip tone={it.tone} label={it.status} />
                        </Text>
                      </View>
                      {it.canView ? (
                        <Text style={styles.viewLink}>View</Text>
                      ) : null}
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

        {/* Description Section */}
        <Text style={styles.sectionTitle}>Description</Text>

        <Text
          numberOfLines={descExpanded ? undefined : DESC_MAX_LINES}
          style={styles.description}
          onTextLayout={handleDescriptionLayout}
        >
          {description}
        </Text>

        {/* View More Button - Only shows when text is truncated */}
        {(showViewMore || descExpanded) && (
          <TouchableOpacity
            onPress={() => setDescExpanded((v) => !v)}
            style={styles.viewMoreBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.viewMoreText}>
              {descExpanded ? "View Less" : "View More"}
            </Text>
            <View style={styles.viewMoreIconWrap}>
              <HugeiconsIcon
                icon={descExpanded ? ArrowUp01Icon : ArrowDown01Icon}
                size={moderateScale(16)}
                color={GOLD}
                strokeWidth={3}
              />
            </View>
          </TouchableOpacity>
        )}

        {/* Testimonials */}
        <View style={{ paddingVertical: moderateScale(18) }}>
          <Testimonial />
        </View>

        {/* FAQs */}
        <View style={{ marginTop: moderateScale(20) }}>
          <FAQs />
        </View>
      </ScrollView>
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

  // tabs
  tabsWrap: { borderBottomWidth: 0 },
  tabsRow: {
    paddingHorizontal: scale(12),
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(8),
    alignItems: "center",
  },

  tabPill: {
    marginRight: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(16),
    borderWidth: 1,
  },
  tabPillActive: { backgroundColor: GOLD, borderColor: GOLD },
  tabPillInactive: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  tabPillText: { fontSize: RFValue(12), fontWeight: "700" },
  tabPillTextActive: { color: "#fff" },
  tabPillTextInactive: { color: TAB_INACTIVE },

  tabsProgressTrack: {
    height: scale(3),
    backgroundColor: "rgba(193,153,69,0.25)",
    width: "100%",
    borderRadius: 3,
    overflow: "hidden",
  },
  tabsProgressFill: { height: "100%", backgroundColor: GOLD },

  content: { paddingHorizontal: scale(14), paddingBottom: verticalScale(40) },

  heroWrap: {
    width: "100%",
    height: IMG_H,
    borderRadius: moderateScale(12),
    overflow: "visible", //  Changed to visible so badges can overflow
    backgroundColor: "#EEE",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(20), //  Increased to accommodate overlapping badges
    position: "relative",
  },
  heroImg: { 
    height: IMG_H, 
    resizeMode: "cover",
    borderRadius: moderateScale(12), //  Added border radius to image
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

  // ===================== BADGES ROW - RESPONSIVE =====================
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: scale(10), //  Consistent 10 gap between badges
    position: "absolute",
    bottom: verticalScale(-15), //  Slightly below image (overlapping)
    right: scale(12), //  Always 12 from right edge - RESPONSIVE
    zIndex: 20,
  },

  //  Verified Badge - No more absolute positioning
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

  //  People Badge - No more absolute positioning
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

  //  Golden People Badge when user has contributed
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
    marginTop: verticalScale(5), //  Added margin to accommodate badges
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
    // paddingVertical: verticalScale(6),
    // paddingHorizontal: scale(16),
    // backgroundColor: "rgba(193, 153, 69, 0.1)",
    // borderRadius: moderateScale(20),
    // borderWidth: 1,
    // borderColor: "rgba(193, 153, 69, 0.3)",
  },
  viewMoreText: {
    color: GOLD,
    fontWeight: "700",
    fontSize: RFValue(11),
  },
  viewMoreIconWrap: {
    marginLeft: scale(2),
    marginTop:scale(3)
  },
});
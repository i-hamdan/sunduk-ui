import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text, 
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Platform,
  ActivityIndicator,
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
import { BlurView } from "@react-native-community/blur";
import CommonHeader from "../Reuseble componenets/CommonHeader";
import verifiedimg from "../../assets/GlobalScreenimages/verifiedimg.png";
import Testimonial from "../Testimonials/Testimonial";
import FAQs from "../FAQs/FAQs";
import badgeglobalimg from "../../assets/GlobalScreenimages/badgeglobalimg.png";
import { AppContext } from "../ContextApi";
import GlobalPotTopTabs from "./GlobalPotTopTabs";



const { width } = Dimensions.get("window");
const IMG_H = verticalScale(170);

// ===================== API CONFIG =====================
const API_URL = "https://c0b8dee73d07.ngrok-free.app";
const IMAGE_BASE_URL = "https://c0b8dee73d07.ngrok-free.app/media";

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
  "Medical help provides timely support for individuals facing health concerns, emergencies, or ongoing conditions. It includes diagnosis, treatment, advice, and monitoring by qualified professionals.";

// Max lines before truncation
const DESC_MAX_LINES = 6;

// ===================== HELPER FUNCTIONS =====================

// Map backend category to UI label
const SERVER_TO_UI_CATEGORY = {
  ALL: "All",
  MEDICAL: "Medical",
  EDUCATION: "Education",
  EMERGENCY: "Emergency",
  COMMUNITY: "Community",
  PERSONAL: "Personal",
  FOOD_AND_HUNGER: "Food & Hunger",
};

// Calculate progress percentage
const safePercent = (cur, goal) => {
  const c = Number(cur || 0);
  const g = Number(goal || 0);
  if (!g || g <= 0) return 0;
  return Math.min(100, Math.round((c / g) * 100));
};

// Format date
const formatGoalDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    const options = { day: "numeric", month: "long", year: "numeric" };
    return date.toLocaleDateString("en-GB", options);
  } catch {
    return dateString;
  }
};

// Strip HTML tags from description
const stripHtml = (html) => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// Fetch pot images from server
const fetchPotImages = async (potId, maxImages = 5) => {
  const validImages = [];
  
  for (let i = 1; i <= maxImages; i++) {
    const imageUrl = `${IMAGE_BASE_URL}/pots/${potId}/images/${i}.jpg`;
    
    try {
      const response = await fetch(imageUrl, { method: "HEAD" });
      
      if (response.ok) {
        validImages.push({ uri: imageUrl });
        console.log(`  Image found: ${imageUrl}`);
      } else {
        console.log(`❌ Image not found: ${imageUrl}`);
        break;
      }
    } catch (error) {
      console.log(`❌ Error checking image: ${imageUrl}`, error.message);
      break;
    }
  }
  
  return validImages;
};

const GlobalPotsDetailScreen = ({ route }) => {
  const navigation = useNavigation();
  
  console.log(images, "this is a image of DetailScreennnnnnnnnnnnnnnnnnnnnnnnnnnnn");
  

  const data = route?.params?.data ?? {};
  const images = data?.images?.length ? data.images : [];


  const hasContributed = !!data?.hasContributed;

  const [activeImage, setActiveImage] = useState(0);

  // default Ask when coming from global pot -> pass { fromAsk: true }
  const [descExpanded, setDescExpanded] = useState(false);
  const [showViewMore, setShowViewMore] = useState(false);
  const [checksOpen, setChecksOpen] = useState(false);
  const imgScrollRef = useRef(null);
  const [heroW, setHeroW] = useState(width);

  // ===================== FETCH POT DETAILS =====================
  const fetchPotDetails = useCallback(async () => {
    if (!potId) {
      setError("No pot ID provided");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const fd = new FormData();
      fd.append("globalPotId", potId);
      fd.append("globalPotRequestType", "FETCH_POT_DETAILS");

      console.log("📡 Fetching pot details for:", potId);

      const res = await fetch(`${API_URL}/api/sunduk-service/global-pot`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      console.log("  Pot details received:", json);

      setPotDetails(json);
    } catch (e) {
      console.error("❌ Fetch pot details error:", e?.message || e);
      setError("Could not load pot details. Please try again.");
      // Use route data as fallback
      setPotDetails(null);
    } finally {
      setLoading(false);
    }
  }, [potId]);

  // ===================== FETCH IMAGES =====================
  const loadImages = useCallback(async () => {
    if (!potId) return;

    try {
      setImagesLoading(true);
      const serverImages = await fetchPotImages(potId);
      
      if (serverImages.length > 0) {
        setImages(serverImages);
        console.log(`🖼️ Loaded ${serverImages.length} images for pot: ${potId}`);
      } else {
        // Keep fallback images from route
        console.log(`📷 Using fallback images for pot: ${potId}`);
      }
    } catch (error) {
      console.log(`Error loading images for pot ${potId}:`, error);
    } finally {
      setImagesLoading(false);
    }
  }, [potId]);

  // ===================== EFFECTS =====================
  useEffect(() => {
    fetchPotDetails();
    loadImages();
  }, [fetchPotDetails, loadImages]);

  useEffect(() => {
    if (activeTab === "Transactions") {
      navigation.navigate("GlobalTransaction", { pot: potDetails || routeData });
      return;
    } else if (activeTab === "Members") {
      navigation.navigate("GlobalMember", { pot: potDetails || routeData });
      return;
    } else if (activeTab === "Document") {
      navigation.navigate("Documents", { pot: potDetails || routeData });
      return;
    }
  }, [activeTab]);

  // ===================== COMPUTED VALUES =====================
  // Use backend data if available, otherwise fallback to route data
  const data = potDetails || routeData;
  
  const goal = Number(data?.goalAmount || data?.goal || 0);
  const raised = Number(data?.currentBalance || data?.raised || 0);
  const currentBalance = raised;
  const contributedBalance = Number(data?.contributedBalance || raised);
  const progress = safePercent(raised, goal);
  const goalDate = formatGoalDate(data?.goalDate);
  
  // Category
  const serverCategory = String(data?.caseCategory || "").toUpperCase();
  const category = SERVER_TO_UI_CATEGORY[serverCategory] || data?.category || "Other";
  
  // Location
  const location = data?.location || 
    [data?.city, data?.country].filter(Boolean).join(", ") || "";
  
  // Title
  const title = data?.caseTitle || data?.title || "";
  
  // Description - strip HTML
  const description = stripHtml(data?.description) || DEFAULT_DESCRIPTION;
  
  // Urgent
  const urgent = String(data?.caseRequirementType || "").toUpperCase() === "URGENT" || 
    !!data?.urgent;
  
  // Verified
  const verified = !!data?.isVerified || !!data?.verified;
  
  // People count
  const peopleCount = Number(data?.contributorCount || data?.people || 0);

  // Beneficiary info
  const beneficiaryName = data?.beneficiaryName || "";
  const relationToBeneficiary = data?.relationToBeneficiary || "";

  // Function to truncate title to 30 characters
  const truncateTitle = (text, maxLength = 30) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const headerTitle = truncateTitle(title);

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

  const handleDescriptionLayout = (e) => {
    if (!descExpanded) {
      const { lines } = e.nativeEvent;
      setShowViewMore(lines.length >= DESC_MAX_LINES);
    }
  };

  // ===================== CHECKS DATA =====================
  // Build from documents if available
  const buildChecksData = () => {
    const documents = data?.globalPotDocumentResponses || [];
    
    if (documents.length === 0) {
      // Default checks
      return [
        {
          header: "Supporting Document",
          items: [
            { text: "Verified Bills", status: "Pending", tone: "pending", canView: true },
          ],
        },
        {
          header: "KYC Documents",
          items: [
            { text: "Verified ID's", status: "Pending", tone: "pending", canView: true },
          ],
        },
      ];
    }

    // Group documents by heading
    const grouped = {};
    documents.forEach(doc => {
      const heading = doc.documentHeading || "Other Documents";
      if (!grouped[heading]) {
        grouped[heading] = [];
      }
      grouped[heading].push({
        text: doc.documentTitle || "Document",
        status: "Verified",
        tone: "verified",
        canView: !!doc.document,
        document: doc.document,
      });
    });

    return Object.entries(grouped).map(([header, items]) => ({
      header,
      items,
    }));
  };

  const checksData = buildChecksData();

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

<<<<<<< HEAD
=======
  // ===================== LOADING STATE =====================
  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <CommonHeader navigation={navigation} title="Loading..." />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={GOLD} />
          <Text style={styles.loadingText}>Loading pot details...</Text>
        </View>
      </SafeAreaView>
    );
  }
>>>>>>> b55c385b1ccaf32205ad59520f0bf6fd186fdb49

  // ===================== ERROR STATE =====================
  if (error && !data) {
    return (
      <SafeAreaView style={styles.screen}>
        <CommonHeader navigation={navigation} title="Error" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchPotDetails}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header with Title */}
      <CommonHeader
        navigation={navigation}
<<<<<<< HEAD
        title={headerTitle}   // ✅ yahan title pass hoga
        rightComponent={
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity style={{ marginLeft: scale(14) }}>
=======
        title={headerTitle}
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

      {/* Tabs with underline indicator */}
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
                onPress={() => {
                  setActiveTab(tab);
                  if (tab === "Transactions") {
                    navigation.navigate("GlobalTransaction", { pot: data });
                    return;
                  } else if (tab === "Members") {
                    navigation.navigate("GlobalMember", { pot: data });
                    return;
                  } else if (tab === "Document") {
                    navigation.navigate("Documents", { pot: data });
                    return;
                  }
                }}
                activeOpacity={0.85}
                style={styles.tabItem}
              >
                <Text
                  style={[
                    styles.tabText,
                    active ? styles.tabTextActive : styles.tabTextInactive,
                  ]}
                >
                  {tab}
                </Text>
                {active && <View style={styles.tabUnderline} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.tabsBottomBorder} />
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
          {imagesLoading && (
            <View style={styles.imageLoadingOverlay}>
              <ActivityIndicator size="small" color={GOLD} />
            </View>
          )}
          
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
              {images.map((img, idx) => {
                const source = typeof img === "object" && img.uri 
                  ? { uri: img.uri } 
                  : img;
                return (
                  <Image
                    key={idx}
                    source={source}
                    style={[styles.heroImg, { width: heroW }]}
                    onError={(e) => {
                      console.log(`Image load error:`, e.nativeEvent.error);
                    }}
                  />
                );
              })}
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
                  <Text style={styles.badgeText}>{category}</Text>
                </View>
              </BlurView>
              {urgent ? (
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
                <Text style={styles.badgeText}>{category}</Text>
              </View>
              {urgent ? (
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

          {/* BADGES ROW */}
          <View style={styles.badgesRow} pointerEvents="none">
            {verified && (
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
>>>>>>> b55c385b1ccaf32205ad59520f0bf6fd186fdb49
              <HugeiconsIcon
                icon={MoreVerticalCircle01Icon}
                size={24}
                color="#000"
              />
<<<<<<< HEAD
            </TouchableOpacity>
=======
              <Text
                style={[
                  styles.peopleCountText,
                  hasContributed && styles.peopleCountTextContributed,
                ]}
              >
                {peopleCount}
              </Text>
              {hasContributed && <Text style={styles.youText}> + You</Text>}
            </View>
>>>>>>> b55c385b1ccaf32205ad59520f0bf6fd186fdb49
          </View>
        }
      />
        <View style={{ flex: 1 }}>
    <GlobalPotTopTabs pot={data} />
  </View>

<<<<<<< HEAD
=======
        {/* Title */}
        <Text style={styles.title} numberOfLines={3}>
          {title}
        </Text>

        {/* Location */}
        {location ? (
          <View style={styles.locationRow}>
            <HugeiconsIcon
              icon={Location01Icon}
              size={18}
              color={TEXT_MUTED}
              strokeWidth={2.5}
            />
            <Text style={styles.locationText}>{location}</Text>
          </View>
        ) : null}

        {/* Beneficiary Info (if available) */}
        {beneficiaryName ? (
          <View style={styles.beneficiaryRow}>
            <Text style={styles.beneficiaryLabel}>Beneficiary: </Text>
            <Text style={styles.beneficiaryValue}>
              {beneficiaryName}
              {relationToBeneficiary ? ` (${relationToBeneficiary})` : ""}
            </Text>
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
                Checklist must feel formal, credible and transparent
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

        {/* View More Button */}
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
>>>>>>> b55c385b1ccaf32205ad59520f0bf6fd186fdb49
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

  // Loading & Error states
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: verticalScale(10),
    fontSize: RFValue(12),
    color: TEXT_MUTED,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  errorText: {
    fontSize: RFValue(14),
    color: "#E74C3C",
    textAlign: "center",
    marginBottom: verticalScale(20),
  },
  retryBtn: {
    backgroundColor: GOLD,
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(30),
    borderRadius: moderateScale(8),
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(12),
  },

  // Image loading overlay
  imageLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
    backgroundColor: "rgba(255,255,255,0.7)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(12),
  },

  headerTitle: {
    fontSize: RFValue(14),
    fontWeight: "700",
    color: GOLD,
    textAlign: "center",
    maxWidth: scale(300),
  },

<<<<<<< HEAD
  // ===================== NEW TAB STYLES =====================
=======
  // TAB STYLES
>>>>>>> b55c385b1ccaf32205ad59520f0bf6fd186fdb49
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

  // Beneficiary row
  beneficiaryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: verticalScale(6),
  },
  beneficiaryLabel: {
    color: TEXT_MUTED,
    fontSize: RFValue(11),
  },
  beneficiaryValue: {
    color: TEXT,
    fontSize: RFValue(11),
    fontWeight: "500",
  },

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
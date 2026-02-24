// GlobalPotOverviewTab.jsx
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";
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
  FlatList,
  AppState,
  Share,
  Alert,
} from "react-native";
import { Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  Location01Icon,
  UserIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { BlurView } from "@react-native-community/blur";
import Testimonial from "../Testimonials/Testimonial";
import FAQs from "../FAQs/FAQs";
import { AppContext } from "../ContextApi";
import { IMAGES } from '../../src/utils/constants/images';
import { encode as btoa } from "base-64";

const { width } = Dimensions.get("window");
const IMG_H = verticalScale(170);

// Colors
const GOLD = "#C19945";
const GREEN = "#2DAA38";
const TEXT = "black";
const TEXT_MUTED = "rgba(0,0,0,0.46)";
const BORDER = "#EDE7E4";
const SURFACE = "#FFFFFF";
const CATEGORY_BG = "rgba(0,0,0,0.38)";
const VERIFIED_BLUE = "#20A4FF";
const PENDING_ORANGE = "#F2994A";

const DEFAULT_DESCRIPTION =
  "Medical help provides timely support for individuals facing health concerns, emergencies, or ongoing conditions.";

const DESC_MAX_LINES = 6;
const AUTO_SLIDE_INTERVAL = 2000; // 2 seconds

// ===================== HELPER FUNCTIONS =====================
const SERVER_TO_UI_CATEGORY = {
  ALL: "All",
  MEDICAL: "Medical",
  EDUCATION: "Education",
  EMERGENCY: "Emergency",
  COMMUNITY: "Community",
  PERSONAL: "Personal",
  FOOD_AND_HUNGER: "Food & Hunger",
};

const safePercent = (cur, goal) => {
  const c = Number(cur || 0);
  const g = Number(goal || 0);
  if (!g || g <= 0) return 0;
  return Math.min(100, Math.round((c / g) * 100));
};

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

const stripHtml = (html) => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const buildServerImages = (BACKEND_URL, potId) => {
  if (!BACKEND_URL || !potId) return [];

  return [
    { uri: `${BACKEND_URL}/media/pots/${potId}/images/1.jpg`, id: "img_1" },
    { uri: `${BACKEND_URL}/media/pots/${potId}/images/2.jpg`, id: "img_2" },
    { uri: `${BACKEND_URL}/media/pots/${potId}/images/3.jpg`, id: "img_3" },
  ];
};


// ===================== IMAGE CAROUSEL COMPONENT =====================
const ImageCarousel = ({ images, heroWidth, category, urgent }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);
  const autoSlideTimer = useRef(null);

  const carouselWidth = heroWidth || width - scale(28);

  useEffect(() => {
    if (images.length <= 1) return;

    autoSlideTimer.current = setInterval(() => {
      setActiveIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % images.length;

        if (flatListRef.current) {
          flatListRef.current.scrollToIndex({
            index: nextIndex,
            animated: true,
          });
        }
        return nextIndex;
      });
    }, AUTO_SLIDE_INTERVAL);

    return () => {
      if (autoSlideTimer.current) clearInterval(autoSlideTimer.current);
    };
  }, [images.length]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const newIndex = viewableItems[0].index;
      setActiveIndex(newIndex);

      if (autoSlideTimer.current) {
        clearInterval(autoSlideTimer.current);
        autoSlideTimer.current = setInterval(() => {
          setActiveIndex((prevIndex) => {
            const nextIndex = (prevIndex + 1) % images.length;
            if (flatListRef.current) {
              flatListRef.current.scrollToIndex({
                index: nextIndex,
                animated: true,
              });
            }
            return nextIndex;
          });
        }, AUTO_SLIDE_INTERVAL);
      }
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const renderItem = ({ item }) => {
    const source =
      typeof item === "object" && item.uri ? { uri: item.uri } : item;
    return (
      <Image
        source={source}
        style={[styles.heroImg, { width: carouselWidth }]}
        resizeMode="cover"
      />
    );
  };

  const getItemLayout = (_data, index) => ({
    length: carouselWidth,
    offset: carouselWidth * index,
    index,
  });

  const onScrollToIndexFailed = (info) => {
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index: info.index,
        animated: true,
      });
    }, 500);
  };

  return (
    <View style={[styles.heroWrap, { width: carouselWidth }]}>
      {images.length > 0 ? (
        <FlatList
          ref={flatListRef}
          data={images}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id || `image_${index}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={onScrollToIndexFailed}
          decelerationRate="fast"
          snapToInterval={carouselWidth}
          snapToAlignment="start"
          nestedScrollEnabled={true}
          scrollEventThrottle={16}
        />
      ) : (
        <View
          style={[
            styles.heroImg,
            { width: carouselWidth },
            styles.heroImgPlaceholder,
          ]}
        >
          <Text style={{ color: "#777" }}>No Image</Text>
        </View>
      )}

      {/* Category + Urgent badges */}
      {Platform.OS === "ios" ? (
        <View style={styles.heroTopRow} pointerEvents="none">
          <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
            <View style={[styles.badgeBase, styles.badgeCategory]}>
              <Text style={styles.badgeText}>{category}</Text>
            </View>
          </BlurView>
          {urgent && (
            <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
              <View style={[styles.badgeBase, styles.badgeUrgent]}>
                <Text style={styles.badgeText}>Urgent</Text>
              </View>
            </BlurView>
          )}
        </View>
      ) : (
        <View style={styles.heroTopRow} pointerEvents="none">
          <View style={[styles.badgeBase, styles.badgeCategory]}>
            <Text style={styles.badgeText}>{category}</Text>
          </View>
          {urgent && (
            <View style={[styles.badgeBase, styles.badgeUrgent]}>
              <Text style={styles.badgeText}>Urgent</Text>
            </View>
          )}
        </View>
      )}

      {/* Dots */}
      {images.length > 1 && (
        <View style={styles.dotsWrap} pointerEvents="none">
          {images.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                activeIndex === i ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

// ===================== MAIN COMPONENT =====================
const GlobalPotOverviewTab = ({ route }) => {
  const { userData, BACKEND_URL } = useContext(AppContext);
  const uuid = userData?.uuid;  //  same pattern as HomeScreen

  const navigation = useNavigation();
  const routeData = route?.params?.data || {};

  console.log("GlobalPotOverviewTab routeData:", routeData);

  const potId =
    routeData?.id ||
    routeData?.globalPotId ||
    route?.params?.potId;

  // uuid: apne app me jis jagah stored ho wahan se use karo
  // const uuid = routeData?.uuid || user?.uuid || user?.id;

  // ===================== STATE =====================
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [potDetails, setPotDetails] = useState(null);
  //      ADD: Local state for real-time updates
  const [localRaised, setLocalRaised] = useState(null); // Will override API data when set

  const [images, setImages] = useState(
    routeData?.images?.map((img, idx) => ({
      ...img,
      id: `route_img_${idx}`,
    })) || []
  );
  const [imagesLoading, setImagesLoading] = useState(true);
  const [heroW, setHeroW] = useState(width - scale(28));

  const hasContributed =
    !!potDetails?.hasContributed || !!routeData?.hasContributed;

  const [descExpanded, setDescExpanded] = useState(false);
  const [showViewMore, setShowViewMore] = useState(false);
  const [checksOpen, setChecksOpen] = useState(false);


  // ===================== SCREEN TIME TRACKING (>= 15 sec) =====================
  // keep these refs/functions same
  const startTimeRef = useRef(null);
  const accumulatedMsRef = useRef(0);
  const sentRef = useRef(false);

  const startTimer = useCallback(() => {
    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
      console.log("[POT_INTERACTION] Timer START @", startTimeRef.current);
    }
  }, []);

  const stopTimerAndAccumulate = useCallback(() => {
    if (startTimeRef.current) {
      const now = Date.now();
      const delta = now - startTimeRef.current;
      accumulatedMsRef.current += delta;
      startTimeRef.current = null;

      console.log("[POT_INTERACTION] Timer STOP @", now, " +ms:", delta, " totalMs:", accumulatedMsRef.current);
    }
  }, []);

  const sendPotInteraction = useCallback(async (seconds) => {
    console.log("[POT_INTERACTION] send called =>", { seconds, BACKEND_URL, potId, uuid });

    if (!BACKEND_URL || !potId || !uuid) return;
    if (seconds < 15) return;

    const fd = new FormData();
    fd.append("globalPotRequestType", "POT_INTERACTION");
    fd.append("uuid", uuid);
    fd.append("globalPotId", potId);
    fd.append("timeStampInSeconds", String(seconds));

    const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: fd,
    });

    console.log("[POT_INTERACTION] Response:", res.status);
  }, [BACKEND_URL, potId, uuid]);

  //  Mount/Unmount based tracking (no blur issue)
  useEffect(() => {
    console.log("[POT_INTERACTION] MOUNT (start session)", { potId, uuid });

    accumulatedMsRef.current = 0;
    sentRef.current = false;
    startTimer();

    const sub = AppState.addEventListener("change", (nextState) => {
      console.log("[POT_INTERACTION] AppState =>", nextState);
      if (nextState === "background" || nextState === "inactive") {
        stopTimerAndAccumulate();
      } else if (nextState === "active") {
        startTimer();
      }
    });

    return () => {
      console.log("[POT_INTERACTION] UNMOUNT (end session)");

      stopTimerAndAccumulate();
      const seconds = Math.floor(accumulatedMsRef.current / 1000);

      console.log("[POT_INTERACTION] Final total =>", { totalMs: accumulatedMsRef.current, seconds });

      if (!sentRef.current) {
        sentRef.current = true;
        sendPotInteraction(seconds);
      }

      sub?.remove?.();
    };
  }, [startTimer, stopTimerAndAccumulate, sendPotInteraction, potId, uuid]);

  // Fetching Members

  const fetchMembers = async () => {
    try {
      if (!potId) return;

      setLoadingMembers(true);

      const fd = new FormData();
      fd.append("globalPotRequestType", "FETCH_GLOBAL_POT_MEMBERS");
      fd.append("uuid", uuid);
      fd.append("globalPotId", potId);
      fd.append("globalPotMemberFilter", "ALL");

      console.log("Fetching members with payload:", fd);

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });

      const json = await res.json();

      console.log("Members fetch response:", json);

      if (json?.status === "SUCCESS") {
        setMembers(json.fetchGlobalMembersDTOS || []);
      } else {
        setMembers([]);
      }
    } catch (err) {
      console.log("Members fetch error:", err);
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const currentUserMember = useMemo(() => {
    if (!members?.length || !uuid) return null;
    return members.find(m => m.uuid === uuid);
  }, [members, uuid]);

  const isUserAllowedToInvite = useMemo(() => {
    if (!currentUserMember) return false;

    return (
      currentUserMember.role === "GLOBALPOT_ADMIN" ||
      currentUserMember.role === "SUNDUK_ADMIN" ||
      currentUserMember.role === "GLOBALPOT_MEMBER"
    );
  }, [currentUserMember]);

  useEffect(() => {
    if (potId && uuid) {
      fetchMembers();
    }
  }, [potId, uuid]);

  const handleInvite = async () => {
    try {
      if (!potId) {
        Alert.alert("Error", "Pot ID not available.");
        return;
      }

      // Encode potId
      const encodedPotId = btoa(potId)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      const inviteLink = `https://wallet.sundukpay.com/global-pot/${encodedPotId}`;

      console.log("Encoded Invite link:", inviteLink);

      const message =
        `🎉 You're invited to join this Private Global Pot on Sunduk!

👉 Open this link:
${inviteLink}

If you don’t have the app installed, please download Sunduk first.`;

      await Share.share({
        message,
        url: inviteLink,
        title: "Join Global Pot",
      });

    } catch (error) {
      console.log("Invite Share Error:", error);
      Alert.alert("Error", "Unable to share invite link.");
    }
  };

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
      console.log(`Fetching details for potId: ${potId} from ${BACKEND_URL}`);

      const fd = new FormData();
      fd.append("globalPotId", potId);
      fd.append("globalPotRequestType", "FETCH_POT_DETAILS");
      fd.append("uuid", uuid);

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();
      // console.log("Pot details response:", json);
      setPotDetails(json);
      //      ADD: Reset localRaised when we get fresh data from server
      setLocalRaised(null);

    } catch (e) {
      console.error("Fetch pot details error:", e?.message || e);
      setError("Could not load pot details. Please try again.");
      setPotDetails(null);
    } finally {
      setLoading(false);
    }
  }, [potId, BACKEND_URL]);

  // ===================== FETCH IMAGES =====================
  const loadImages = useCallback(() => {
    if (!potId) return;

    setImagesLoading(true);

    const serverImages = buildServerImages(BACKEND_URL, potId);

    console.log("REDIRECT IMAGE URLS:", serverImages);

    setImages(serverImages);
    setImagesLoading(false);

  }, [potId, BACKEND_URL]);


  // ===================== EFFECTS =====================
  useEffect(() => {
    if (!potId) return;

    fetchPotDetails();
    loadImages();

  }, [potId]);


  // ===================== COMPUTED VALUES =====================
  const data = potDetails || routeData;

  // ===================== VISIBILITY LOGIC =====================

  const isPrivatePot =
  String(data?.potScope || data?.visibility || "")
    .toUpperCase() === "PRIVATE";

  // Check if current user is a member
  const isUserMember = useMemo(() => {
    if (!members?.length || !uuid) return false;
    return members.some((m) => m.uuid === uuid);
  }, [members, uuid]);

  // FINAL MODE SWITCH
  const isRestrictedView = isPrivatePot && !isUserMember;


  const goal = Number(data?.goalAmount || data?.goal || 0);
  //      CHANGED: Use localRaised if available, otherwise use API/route data
  const raised = localRaised !== null
    ? localRaised
    : Number(data?.currentBalance || data?.raised || 0);
  const currentBalance = raised;
  const contributedBalance = Number(data?.contributedBalance || raised);
  const progress = safePercent(raised, goal);
  const goalDate = formatGoalDate(data?.goalDate);

  const serverCategory = String(data?.caseCategory || "").toUpperCase();
  const category =
    SERVER_TO_UI_CATEGORY[serverCategory] || data?.category || "Other";

  const location =
    data?.location ||
    [data?.city, data?.country].filter(Boolean).join(", ") ||
    "";

  const title = data?.caseTitle || data?.title || "";
  const description = stripHtml(data?.description) || DEFAULT_DESCRIPTION;

  const urgent =
    String(data?.caseRequirementType || "").toUpperCase() === "URGENT" ||
    !!data?.urgent;

  const verified = !!data?.isVerified || !!data?.verified;
  const peopleCount = Number(data?.contributorCount || data?.people || 0);
  const beneficiaryName = data?.beneficiaryName || "";
  const relationToBeneficiary = data?.relationToBeneficiary || "";

  const formatAED = (n) => {
    if (n === null || n === undefined || isNaN(Number(n))) return "0";
    return Number(n).toLocaleString("en-IN");
  };

  const handleDescriptionLayout = (e) => {
    if (!descExpanded) {
      const { lines } = e.nativeEvent;
      setShowViewMore(lines.length >= DESC_MAX_LINES);
    }
  };

  // ===================== CHECKS DATA =====================
  const buildChecksData = () => {
    const documents = data?.globalPotDocumentResponses || [];

    if (documents.length === 0) {
      return [
        {
          header: "Supporting Document",
          items: [
            {
              text: "Verified Bills",
              status: "Pending",
              tone: "pending",
              canView: true,
            },
          ],
        },
        {
          header: "KYC Documents",
          items: [
            {
              text: "Verified ID's",
              status: "Pending",
              tone: "pending",
              canView: true,
            },
          ],
        },
      ];
    }

    const grouped = {};
    documents.forEach((doc) => {
      const heading = doc.documentHeading || "Other Documents";
      if (!grouped[heading]) grouped[heading] = [];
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
      <Image source={{ uri: IMAGES.globalScreenimages.verifiedimg }} style={styles.groupBadge} />
      <Text numberOfLines={2} style={styles.checkGroupTitle}>
        {title}
      </Text>
    </View>
  );

  // ===================== LOADING STATE =====================
  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={GOLD} />
          <Text style={styles.loadingText}>Loading pot details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ===================== ERROR STATE =====================
  if (error && !data) {
    return (
      <SafeAreaView style={styles.screen}>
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
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
      nestedScrollEnabled={true}
    >
      {/* Image Carousel */}
      <View
        style={styles.carouselContainer}
        onLayout={(e) => setHeroW(e.nativeEvent.layout.width)}
      >
        {imagesLoading && (
          <View style={styles.imageLoadingOverlay}>
            <ActivityIndicator size="small" color={GOLD} />
          </View>
        )}

        <ImageCarousel
          images={images}
          heroWidth={heroW}
          category={category}
          urgent={urgent}
        />

        {/* BADGES ROW */}
        <View style={styles.badgesRow} pointerEvents="none">
          {verified && (
            <View style={styles.verifiedBadge}>
              <Image source={{ uri: IMAGES.globalScreenimages.verifiedimg }} style={styles.verifyimgBadge} />
              <Text style={styles.vVerifiedText}>Verified</Text>
            </View>
          )}

          {!isRestrictedView && (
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
                {peopleCount}
              </Text>
              {hasContributed && <Text style={styles.youText}> + You</Text>}
            </View>
          )}
        </View>
      </View>

      {isRestrictedView && (
        <View style={{
          backgroundColor: "#FFF3F3",
          padding: 10,
          borderRadius: 8,
          marginBottom: 10,
        }}>
          <Text style={{
            color: "#C0392B",
            textAlign: "center",
            fontWeight: "600",
          }}>
            This pot has limited visibility.
          </Text>
        </View>
      )}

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

      {/* Beneficiary Info */}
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
            {isRestrictedView ? "****" : formatAED(currentBalance)}
          </Text>
        </View>

        <View style={[styles.balanceBox, styles.balanceBoxRight]}>
          <Text style={styles.balanceLabel}>Contributed Balance</Text>
          <Text style={styles.balanceValue} numberOfLines={1}>
            <Text style={styles.balanceAED}>AED </Text>
            {isRestrictedView ? "****" : formatAED(contributedBalance)}
          </Text>
        </View>
      </View>

      {/* Progress + Goal */}
      <View style={styles.progressBarOuter}>
        <View
          style={[
            styles.progressBarInner,
            { width: `${Math.min(Math.max(isRestrictedView ? 0 : progress, 0), 100)}%` },
          ]}
        />
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.progressLeft}>{isRestrictedView ? "****" : `${progress}% Complete`}</Text>

        <Text style={styles.goalRight}>
          <Text style={styles.goalRightMuted}>Goal </Text>
          <Text style={styles.goalRightBold}>
            <Text style={styles.goalRightAED}>AED </Text>
            {isRestrictedView ? "****" : formatAED(goal)}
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
              navigation.navigate("GlobalPotChatTransactionScreen", { data: routeData })
            }
          >
            <Text style={styles.contributeText}>Contribute</Text>
          </TouchableOpacity>

        {!isRestrictedView && isUserAllowedToInvite && (
          <TouchableOpacity
            style={styles.inviteBtn}
            activeOpacity={0.9}
            onPress={handleInvite}
          >
            <Text style={styles.inviteText}>Invite Members</Text>
          </TouchableOpacity>
        )}

      </View>

      {/* Checks accordion */}
      <View style={styles.accordionWrap}>
        <TouchableOpacity
          onPress={() => setChecksOpen((v) => !v)}
          style={styles.accordionHeader}
          activeOpacity={0.9}
        >
          <Image source={{ uri: IMAGES.globalScreenimages.badgeglobalimg }} style={styles.badgeimg} />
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

        {checksOpen && (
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
                    {it.canView && <Text style={styles.viewLink}>View</Text>}
                  </View>
                ))}
              </View>
            ))}

            <Text style={styles.checkFootnote}>
              Checklist must feel formal, credible and transparent
            </Text>
          </View>
        )}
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
  );
};

export default GlobalPotOverviewTab;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SURFACE,
    paddingHorizontal: moderateScale(0),
  },

  inviteBtn: {
    backgroundColor: GOLD,
    paddingVertical: verticalScale(9),
    paddingHorizontal: scale(14),
    borderRadius: moderateScale(12),
  },

  inviteText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: RFValue(11),
  },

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

  content: {
    paddingHorizontal: scale(14),
    paddingBottom: verticalScale(40),
  },

  carouselContainer: {
    width: "100%",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(20),
    position: "relative",
  },

  heroWrap: {
    height: IMG_H,
    borderRadius: moderateScale(12),
    overflow: "hidden",
    backgroundColor: "#EEE",
    position: "relative",
  },
  heroImg: {
    height: IMG_H,
    resizeMode: "cover",
  },
  heroImgPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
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
  badgeBlur: {
    borderRadius: moderateScale(12),
    overflow: "hidden",
  },
  badgeBase: {
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(12),
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.35)",
  },
  badgeCategory: {
    backgroundColor: CATEGORY_BG,
  },
  badgeUrgent: {
    backgroundColor: "rgba(213,18,18,0.41)",
  },
  badgeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(10),
  },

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
  dotActive: {
    backgroundColor: "rgba(193, 153, 69, 1)",
  },
  dotInactive: {
    backgroundColor: "black",
  },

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
  locationText: {
    color: TEXT_MUTED,
    fontSize: RFValue(12),
  },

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
  balanceBox: {
    flex: 1,
  },
  balanceBoxRight: {
    alignItems: "flex-end",
  },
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
  balanceAED: {
    color: "black",
    fontSize: RFValue(10),
  },

  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: verticalScale(1),
  },
  progressLeft: {
    color: GOLD,
    fontSize: RFValue(11),
    fontWeight: "700",
  },
  goalRight: {
    fontSize: RFValue(12),
    color: GOLD,
  },
  goalRightMuted: {
    color: TEXT_MUTED,
    fontSize: RFValue(10),
  },
  goalRightBold: {
    fontWeight: "500",
  },
  goalRightAED: {
    color: TEXT,
    fontSize: RFValue(10),
  },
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
  goalDateLabel: {
    color: TEXT_MUTED,
    fontSize: RFValue(10),
  },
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
  contributeText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: RFValue(11),
  },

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
  accordionBody: {
    paddingHorizontal: scale(12),
    paddingBottom: verticalScale(12),
  },

  badgeimg: {
    width: scale(22),
    height: scale(20),
    resizeMode: "contain",
  },

  checkGroup: {
    marginTop: verticalScale(5),
  },
  checkGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
    marginBottom: verticalScale(0),
  },
  groupBadge: {
    width: scale(17),
    height: scale(20),
    resizeMode: "contain",
  },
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
  bullet: {
    color: TEXT,
    fontSize: RFValue(16),
    marginRight: scale(10),
  },
  checkItemText: {
    color: TEXT,
    fontSize: RFValue(12),
    fontWeight: "500",
  },
  statusChip: {
    fontSize: RFValue(8),
    fontWeight: "500",
  },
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

  sectionTitle: {
    marginTop: verticalScale(14),
    fontSize: RFValue(12),
    fontWeight: "500",
    color: TEXT,
  },
  description: {
    marginTop: verticalScale(6),
    color: "#333",
    fontSize: RFValue(11),
    lineHeight: 18,
  },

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
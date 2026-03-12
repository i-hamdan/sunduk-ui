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
import { useNavigation, useFocusEffect, useIsFocused } from "@react-navigation/native";
import { BlurView } from "@react-native-community/blur";
import Testimonial from "../Testimonials/Testimonial";
import FAQs from "../FAQs/FAQs";
import { AppContext } from "../ContextApi";
import { IMAGES } from '../../src/utils/constants/images';
import { encode as btoa } from "base-64";
import axios from "axios";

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
const AUTO_SLIDE_INTERVAL = 2000;

// ===================== MEDIA BASE URL =====================
const MEDIA_BASE_URL = "https://wallet.sundukpay.com";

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

const asUri = (u) => ({ uri: u });

// ===================== CATEGORY FALLBACK IMAGES (Same as PotsScreen) =====================
const categoryImages = (serverCatRaw) => {
  const cat = String(serverCatRaw || "").toUpperCase();

  switch (cat) {
    case "MEDICAL":
      return [asUri(IMAGES.globalScreenimages.operationimg)];

    case "EDUCATION":
      return [
        asUri(IMAGES.globalScreenimages.educationimg),
        asUri(IMAGES.globalCrouselImg.familyEducation1),
        asUri(IMAGES.globalCrouselImg.familyEducation3),
      ];

    case "EMERGENCY":
      return [asUri(IMAGES.globalCrouselImg.relief1)];

    case "COMMUNITY":
      return [
        asUri(IMAGES.globalScreenimages.mosqueimg),
        asUri(IMAGES.globalCrouselImg.sadaqah1),
        asUri(IMAGES.globalCrouselImg.sadaqah2),
      ];

    case "PERSONAL":
      return [
        asUri(IMAGES.globalScreenimages.bxbimg),
        asUri(IMAGES.globalCrouselImg.household1),
      ];

    case "FOOD_AND_HUNGER":
      return [
        asUri(IMAGES.globalScreenimages.foodhunger),
        asUri(IMAGES.globalCrouselImg.sadaqah3),
        asUri(IMAGES.globalCrouselImg.sadaqah4),
        asUri(IMAGES.globalCrouselImg.sadaqah5),
      ];

    default:
      return [
        asUri(IMAGES.globalScreenimages.bxbimg),
        asUri(IMAGES.globalCrouselImg.savings1),
        asUri(IMAGES.globalCrouselImg.travel1),
      ];
  }
};

// ===================== FETCH VALIDATED IMAGES (Same as PotsScreen) =====================
const fetchPotImages = async (potId, maxImages = 5) => {
  if (!potId) return [];

  const validImages = [];

  for (let i = 1; i <= maxImages; i++) {
    const imageUrl = `${MEDIA_BASE_URL}/media/pots/${potId}/images/${i}.jpg`;

    try {
      const response = await fetch(imageUrl, { method: "HEAD" });

      if (response.ok) {
        validImages.push({ uri: imageUrl, id: `img_${i}` });
      } else {
        break;
      }
    } catch (error) {
      break;
    }
  }

  return validImages;
};

// ===================== IMAGE CAROUSEL COMPONENT =====================
const ImageCarousel = ({ images = [], heroWidth, category, urgent }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);
  const autoSlideTimer = useRef(null);

  const carouselWidth = heroWidth || width - scale(28);

  // Reset index when images change
  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  useEffect(() => {
    if (!images || images.length <= 1) return;

    autoSlideTimer.current = setInterval(() => {
      setActiveIndex((prevIndex) => {
        const safePrev =
          typeof prevIndex === "number" && !isNaN(prevIndex)
            ? prevIndex
            : 0;

        const nextIndex =
          images.length > 0
            ? (safePrev + 1) % images.length
            : 0;

        if (
          flatListRef.current &&
          typeof nextIndex === "number" &&
          !isNaN(nextIndex)
        ) {
          flatListRef.current.scrollToIndex({
            index: nextIndex,
            animated: true,
          });
        }

        return nextIndex;
      });
    }, AUTO_SLIDE_INTERVAL);

    return () => {
      if (autoSlideTimer.current) {
        clearInterval(autoSlideTimer.current);
        autoSlideTimer.current = null;
      }
    };
  }, [images]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    const newIndex = viewableItems?.[0]?.index;

    if (typeof newIndex === "number" && !isNaN(newIndex)) {
      setActiveIndex(newIndex);
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const getItemLayout = (_data, index) => ({
    length: carouselWidth,
    offset: carouselWidth * index,
    index,
  });

  const onScrollToIndexFailed = (info) => {
    if (!flatListRef.current) return;

    setTimeout(() => {
      flatListRef.current?.scrollToOffset({
        offset: info.index * carouselWidth,
        animated: true,
      });
    }, 300);
  };

  return (
    <View style={[styles.heroWrap, { width: carouselWidth }]}>
      {images.length > 0 ? (
        <FlatList
          ref={flatListRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Image
              source={item}
              style={[styles.heroImg, { width: carouselWidth }]}
              resizeMode="cover"
            />
          )}
          keyExtractor={(item, index) =>
            item?.id ? item.id : `image_${index}`
          }
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={onScrollToIndexFailed}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      ) : (
        <View
          style={[
            styles.heroImg,
            { width: carouselWidth },
            styles.heroImgPlaceholder,
          ]}
        >
          <Text>No Image</Text>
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
const GlobalPotOverviewTab = ({ route, onPotDataUpdate }) => {
  const { userData, BACKEND_URL } = useContext(AppContext);
  const uuid = userData?.uuid;
  const members = route?.params?.members || [];
  const isUserMember = route?.params?.isUserMember || false;

  const fetchMembers = route?.params?.fetchMembers;

  //    ADD: useIsFocused hook - this works for nested components!
  const isFocused = useIsFocused();

  const navigation = useNavigation();
  const routeData = route?.params?.data || {};

  console.log("GlobalPotOverviewTab routeData:", routeData);

  const potId =
    routeData?.id ||
    routeData?.globalPotId ||
    route?.params?.potId;

  // ===================== STATE =====================
  const [loading, setLoading] = useState(false);  // false becuase (we have initial data)
  const [error, setError] = useState("");
    const [potDetails, setPotDetails] = useState(null);
  const [localRaised, setLocalRaised] = useState(null);
  
  //    ADD: Local state for fresh pot data (like GlobalPotChatTransactionScreen)
  const [potData, setPotData] = useState({
    id: potId,
    title: routeData?.title || "Global Pot",
    raised: routeData?.raised || 0,
    goal: routeData?.goal || 0,
    images: routeData?.images || [],
    category: routeData?.category || "",
    contributedBalance: routeData?.contributedBalance || 0,
    people: routeData?.people || 0,
    hasContributed: routeData?.hasContributed || false,
    verified: routeData?.verified || false,
    urgent: routeData?.urgent || false,
    location: routeData?.location || "",
    description: routeData?.description || "",
    goalDate: routeData?.goalDate || "",
    beneficiaryName: routeData?.beneficiaryName || "",
    relationToBeneficiary: routeData?.relationToBeneficiary || "",
    globalPotDocumentResponses: routeData?.globalPotDocumentResponses || [],
  });




  // ✅ FIXED: Images state with proper loading
  const [images, setImages] = useState([]);
  const [imagesLoading, setImagesLoading] = useState(true);
  const [heroW, setHeroW] = useState(width - scale(28));


  const [descExpanded, setDescExpanded] = useState(false);
  const [showViewMore, setShowViewMore] = useState(false);
  const [checksOpen, setChecksOpen] = useState(false);

  //    ADD: Track previous focus state to detect focus changes
  const prevFocusedRef = useRef(isFocused);
  const isFirstMount = useRef(true);

  // ===================== COMPUTED VALUES (MOVED UP) =====================
  const data = potDetails || routeData;


  // ===================== SCREEN TIME TRACKING =====================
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

  // ===================== FETCH MEMBERS =====================
  // const fetchMembers = useCallback(async () => {
  //   try {
  //     if (!potId || !uuid) return;

  // =====================    SINGLE useEffect FOR FOCUS-BASED REFRESH =====================
  useEffect(() => {
    // Case 1: First mount
    if (isFirstMount.current) {
      isFirstMount.current = false;
      console.log("🚀 [OverviewTab] First mount - fetching data...");
      fetchPotDetails();
      loadImages();
      return;
    }

    // Case 2: Screen regained focus (was blurred, now focused)
    if (isFocused && !prevFocusedRef.current) {
      console.log("🔄 [OverviewTab] Screen regained focus - refreshing data...");
      fetchPotDetails();
      // Don't reload images on every focus - they rarely change
    }

    // Update previous focus state
    prevFocusedRef.current = isFocused;
  }, [isFocused, fetchPotDetails, loadImages]);
  

  const isUserAllowedToInvite = useMemo(() => {
    const role = userData?.role;

    // Admins can always invite
    if (
      role === "SUNDUK_PAY_ADMIN" ||
      role === "GLOBALPOT_ADMIN"
    ) {
      return true;
    }

    // NORMAL_USER → only if member of this pot
    if (role === "NORMAL_USER") {
      return isUserMember;
    }

    return false;
  }, [userData?.role, isUserMember]);

  const handleInvite = async () => {
    try {
      if (!potId) {
        Alert.alert("Error", "Pot ID not available.");
        return;
      }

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

If you don't have the app installed, please download Sunduk first.`;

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

  // Handle Leave pot for members
  const confirmLeave = () => {
  Alert.alert(
    "Leave Pot",
    "Are you sure you want to leave this private pot?",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Leave", style: "destructive", onPress: handleLeavePot },
    ]
  );
};

 const handleLeavePot = async () => {
  try {
    if (!potId || !uuid) {
      Alert.alert("Error", "Missing required information.");
      return;
    }

    const fd = new FormData();
    fd.append("globalPotId", potId);
    fd.append("globalPotRequestType", "LEAVE_GLOBAL_POT");
    fd.append("uuid", uuid);

    const res = await axios.post(
      `${BACKEND_URL}/api/sunduk-service/global-pot`,
      fd,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "application/json",
        },
      }
    );

    const json = res.data;

    console.log("Leave pot response:", json);

    if (res.status === 200) {
      Alert.alert(
        "Success",
        json?.message || "You have left the pot successfully.",
        [
          {
            text: "OK",
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [
                  {
                    name: "MainTabs",
                    params: { screen: "Community" },
                  },
                ],
              });
            },
          },
        ]
      );
    } else {
      Alert.alert("Error", json?.message || "Unable to leave pot.");
    }

  } catch (error) {
    console.log("Leave error:", error);
    Alert.alert(
      "Error",
      error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while leaving the pot."
    );
  }
};


  // ===================== FETCH POT DETAILS =====================
  const fetchPotDetails = useCallback(async () => {
    if (!potId || !BACKEND_URL) {
      console.log("❌ [OverviewTab] Missing potId or BACKEND_URL");
      return;
    }

    console.log("🔄 [OverviewTab] Fetching pot details for:", potId);

    try {
      setLoading(true);
      setError("");
      console.log(`Fetching details for potId: ${potId} from ${BACKEND_URL}`);

      const fd = new FormData();
      fd.append("globalPotId", potId);
      fd.append("globalPotRequestType", "FETCH_POT_DETAILS");
      if (uuid) fd.append("uuid", uuid);

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();
      console.log("   [OverviewTab] API Response:", json);

      if (json) {
        //    Update potData with fresh server data
      const freshData = {
        id: json.globalPotId || potId,
        title: json.caseTitle || potData.title,
        raised: Number(json.currentBalance || 0),
        goal: Number(json.goalAmount || potData.goal),
        category: json.caseCategory || potData.category,
        contributedBalance: Number(json.contributedBalance || json.currentBalance || 0),
        people: Number(json.contributorCount || 0),
        hasContributed: json.hasContributed ?? potData.hasContributed,
        verified: json.isVerified ?? potData.verified,
        urgent: String(json.caseRequirementType || "").toUpperCase() === "URGENT",
        location: json.location || [json.city, json.country].filter(Boolean).join(", ") || potData.location,
        description: json.description || potData.description,
        goalDate: json.goalDate || potData.goalDate,
        beneficiaryName: json.beneficiaryName || potData.beneficiaryName,
        relationToBeneficiary: json.relationToBeneficiary || potData.relationToBeneficiary,
        globalPotDocumentResponses: json.globalPotDocumentResponses || potData.globalPotDocumentResponses,
        images: potData.images,  // Keep existing images
      };

      // ✅ Update local state with freshData
      setPotData(freshData);

      // ✅ Notify parent (TopTabs) of updated data for Chat button
      if (onPotDataUpdate) {
        console.log("📤 [OverviewTab] Notifying parent - Raised:", freshData.raised);
        onPotDataUpdate(freshData);
      }

        console.log("   [OverviewTab] Pot data updated - Raised:", json.currentBalance);

      }
    } catch (e) {
      console.error("❌ [OverviewTab] Fetch error:", e?.message || e);
      setError("Could not load pot details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [potId, BACKEND_URL, uuid]);

  // ===================== LOAD IMAGES (SAME LOGIC AS POTSSCREEN) =====================
  const loadImages = useCallback(async () => {
    if (!potId) {
      console.log("❌ No potId for images");
      return;
    }

    setImagesLoading(true);
    console.log("🔍 Loading validated images for potId:", potId);

    try {
      // STEP 1: Try to load real server images (with HEAD validation)
      const serverImages = await fetchPotImages(potId);
      console.log("✅ Server images found:", serverImages.length, serverImages);

      if (serverImages.length > 0) {
        // ✅ Real images exist on server
        setImages(serverImages);
      } else {
        // STEP 2: Check if routeData has images (from normal navigation)
        const routeImages = routeData?.images;
        if (routeImages?.length > 0) {
          console.log("📦 Using route images:", routeImages.length);
          const mapped = routeImages.map((img, idx) => {
            const source = typeof img === "string" ? { uri: img } : img;
            return { ...source, id: `route_${idx}` };
          });
          setImages(mapped);
        } else {
          // STEP 3: Use category fallback
          const cat = String(
            potDetails?.caseCategory ||
            routeData?.serverCategory ||
            routeData?.caseCategory ||
            serverCategory ||
            ""
          ).toUpperCase();

          console.log("🎨 Using category fallback for:", cat);
          const fallback = categoryImages(cat);
          setImages(fallback.map((img, idx) => ({ ...img, id: `fallback_${idx}` })));
        }
      }
    } catch (error) {
      console.log("❌ Image loading error:", error);
      // Fallback on error
      const fallback = categoryImages(serverCategory || "ALL");
      setImages(fallback.map((img, idx) => ({ ...img, id: `fallback_${idx}` })));
    } finally {
      setImagesLoading(false);
    }
  }, [potId, routeData, potDetails, serverCategory]);

  // =====================    COMPUTED VALUES (from potData only) =====================
  const goal = potData.goal;
  const raised = potData.raised;
  // ===================== EFFECTS =====================
  // 1) Fetch pot details + members
  useEffect(() => {
  if (!potId || !uuid) return;

  fetchPotDetails();
  fetchMembers();

}, [potId, uuid]);

  // 2) Load images — runs when potId available OR when potDetails loads
  useEffect(() => {
    if (!potId) return;
    loadImages();
  }, [potId, potDetails, loadImages]);

  // ===================== VISIBILITY LOGIC =====================
  const isPrivatePot =
    String(data?.potScope || data?.visibility || "")
      .toUpperCase() === "PRIVATE";

  const isGlobalAdmin =
    userData?.role === "SUNDUK_ADMIN" ||
    userData?.role === "SUNDUK_PAY_ADMIN";

  const isRestrictedView =
    isPrivatePot &&
    !isUserMember &&
    !isGlobalAdmin;


  const currentBalance = raised;
  const contributedBalance = potData.contributedBalance;
  const progress = safePercent(raised, goal);
  const goalDate = formatGoalDate(potData.goalDate);

  const serverCategory = String(potData.category || "").toUpperCase();
  const category = SERVER_TO_UI_CATEGORY[serverCategory] || potData.category || "Other";

  const location = potData.location;
  const title = potData.title;
  const description = stripHtml(potData.description) || DEFAULT_DESCRIPTION;
  const urgent = potData.urgent;
  const verified = potData.verified;
  const peopleCount = potData.people;
  const hasContributed = potData.hasContributed;
  const beneficiaryName = potData.beneficiaryName;
  const relationToBeneficiary = potData.relationToBeneficiary;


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
    const documents = potData.globalPotDocumentResponses || [];

    if (documents.length === 0) {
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
  if (loading && potData.raised === 0 && !potData.title) {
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
  if (error && potData.raised === 0) {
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

  // ===================== ACCEPT/REJECT HANDLERS =====================
  const handleAcceptInvitation = async () => {
    try {
      if (!potId || !uuid) {
        Alert.alert("Error", "Missing required information.");
        return;
      }

      console.log("Accepting invitation for:", { potId, uuid });

      const fd = new FormData();
      fd.append("globalPotRequestType", "ACCEPT_INVITATION");
      fd.append("uuid", uuid);
      fd.append("globalPotId", potId);

      const res = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/global-pot`,
        fd,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Accept': 'application/json',
          }
        }
      );

      const json = res.data;
      console.log("Accept invitation response:", json);

      if (json?.status === "SUCCESS") {
        await fetchMembers();
        await fetchPotDetails();
        Alert.alert("Success", "You have successfully joined the pot!");
      } else {
        Alert.alert("Error", json?.message || "Failed to accept invitation.");
      }

    } catch (error) {
      console.log("Accept invitation error:", error);
      const errorMessage = error.response?.data?.message ||
        error.message ||
        "Unable to accept invitation. Please try again.";
      Alert.alert("Error", errorMessage);
    }
  };

  const handleRejectInvitation = () => {
    Alert.alert(
      "Reject Invitation",
      "Are you sure you want to reject this invitation?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => {
            if (uuid) {
              navigation.reset({
                index: 0,
                routes: [{ name: "MainTabs", params: { screen: "Home" } }],
              });
            } else {
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            }
          }
        }
      ]
    );
  };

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
        <View style={styles.restrictedContainer}>
          <Text style={styles.restrictedText}>
            *This pot has limited visibility.
          </Text>

          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.acceptBtn}
              activeOpacity={0.8}
              onPress={handleAcceptInvitation}
            >
              <Text style={styles.acceptText}>Accept</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.rejectBtn}
              activeOpacity={0.8}
              onPress={handleRejectInvitation}
            >
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Title */}
      <View style={styles.goalRow}>
      <Text style={styles.title} numberOfLines={3}>
        {title}
      </Text>

        <TouchableOpacity
          style={styles.leaveBtn}
          activeOpacity={0.9}
          onPress={confirmLeave}
        >
          <Text style={styles.leaveBtnText}>Leave Pot</Text>
        </TouchableOpacity>
      </View>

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

        {!isRestrictedView && (
          <TouchableOpacity
          style={styles.contributeBtn}
          activeOpacity={0.9}
          onPress={() =>
            navigation.navigate("GlobalPotChatTransactionScreen", { data: routeData })
          }
        >
          <Text style={styles.contributeText}>Contribute</Text>
        </TouchableOpacity>
          )}
        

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

  restrictedContainer: {
    marginBottom: verticalScale(16),
  },

  restrictedText: {
    color: "#C0392B",
    textAlign: "center",
    fontWeight: "600",
    fontSize: RFValue(12),
    marginBottom: verticalScale(12),
  },

  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: verticalScale(8),
    gap: scale(20),
  },

  acceptBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(16),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },

  acceptText: {
    color: GREEN,
    fontWeight: '600',
    fontSize: RFValue(12),
  },

  rejectBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#C0392B',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(16),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  rejectText: {
    color: '#C0392B',
    fontWeight: '500',
    fontSize: RFValue(12),
  },

  // Leve Btn
  leaveBtn: {
  marginTop: verticalScale(8),
  borderWidth: 1,
  borderColor: "#C0392B",
  paddingVertical: verticalScale(4),
  paddingHorizontal: scale(12),
  borderRadius: moderateScale(12),
  alignItems: "center",
},

leaveBtnText: {
  color: "#C0392B",
  fontWeight: "500",
  fontSize: RFValue(10),
},
});
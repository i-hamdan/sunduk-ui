import React, { useEffect, useRef, useState, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  FlatList,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "@react-native-community/blur";
import { useNavigation } from "@react-navigation/native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

import BXBimg from "../../assets/GlobalScreenimages/BXBimg.png";
import Saving1img from "../../assets/GlobalCrouselImg/Savings1.png";
import Travel1img from "../../assets/GlobalCrouselImg/Travel1.png";
import Travel2img from "../../assets/GlobalCrouselImg/Travel2.png";
import Travel3img from "../../assets/GlobalCrouselImg/Travel3.png";
import Travel4img from "../../assets/GlobalCrouselImg/Travel4.png";
import Travel5img from "../../assets/GlobalCrouselImg/Travel5.png";
import Household1img from "../../assets/GlobalCrouselImg/Household1.png";
import Household2img from "../../assets/GlobalCrouselImg/Household2.png";
import Household3img from "../../assets/GlobalCrouselImg/Household3.png";
import Household4img from "../../assets/GlobalCrouselImg/Household4.png";
import FamilyEducation1img from "../../assets/GlobalCrouselImg/FamilyEducation1.png";
import FamilyEducation2img from "../../assets/GlobalCrouselImg/FamilyEducation2.png";
import FamilyEducation3img from "../../assets/GlobalCrouselImg/FamilyEducation3.png";
import FamilyEducation4img from "../../assets/GlobalCrouselImg/FamilyEducation4.png";
import FamilyEducation5img from "../../assets/GlobalCrouselImg/FamilyEducation5.png";
import Sadaqah1img from "../../assets/GlobalCrouselImg/Sadaqah1.png";
import Sadaqah2img from "../../assets/GlobalCrouselImg/Sadaqah2.png";
import Sadaqah3img from "../../assets/GlobalCrouselImg/Sadaqah3.png";
import Sadaqah4img from "../../assets/GlobalCrouselImg/Sadaqah4.png";
import Sadaqah5img from "../../assets/GlobalCrouselImg/Sadaqah5.png";
import DisasterRelief1img from "../../assets/GlobalCrouselImg/Relief1.png";
import mosqueimg from "../../assets/GlobalScreenimages/mosqueimg.jpg";
import verifiedimg from "../../assets/GlobalScreenimages/verifiedimg.png";
import operationimg from "../../assets/GlobalScreenimages/operationimg.png";
import educationimg from "../../assets/GlobalScreenimages/educationimg.png";
import foodhungerimg from "../../assets/GlobalScreenimages/Foodhunger.jpg";

import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  Settings01Icon,
  Location01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";

import CommonHeader from "../Reuseble componenets/CommonHeader";
import { AppContext } from "../ContextApi";
import AsyncStorage from "@react-native-async-storage/async-storage";


const { width } = Dimensions.get("window");

// ===================== IMAGE SERVER URL =====================
const IMAGE_BASE_URL = "https://wallet.sundukpay.com";
      

// ===================== API =====================
// const API_URL = "https://cb81aaf816ca.ngrok-free.app";
  // const {IMAGE_BASE_URL} = useContext(AppContext);

const PAGE_SIZE = 10;

// Backend categories (enum)
const BACKEND_CATEGORIES = [
  "ALL",
  "MEDICAL",
  "EDUCATION",
  "EMERGENCY",
  "COMMUNITY",
  "PERSONAL",
  "FOOD_AND_HUNGER",
];

// Map backend enum -> UI label
const SERVER_TO_UI_CATEGORY = {
  ALL: "All",
  MEDICAL: "Medical",
  EDUCATION: "Education",
  EMERGENCY: "Emergency",
  COMMUNITY: "Community",
  PERSONAL: "Personal",
  FOOD_AND_HUNGER: "Food & Hunger",
};

// Helpers
const toTitle = (s) =>
  (s || "")
    .toLowerCase()
    .split(/[_\s/]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const safePercent = (cur, goal) => {
  const c = Number(cur || 0);
  const g = Number(goal || 0);
  if (!g || g <= 0) return 0;
  return Math.min(100, Math.round((c / g) * 100));
};

// Placeholder images per backend category (fallback)
const categoryImages = (serverCatRaw) => {
  const cat = (serverCatRaw || "").toUpperCase();
  switch (cat) {
    case "MEDICAL":
      return [operationimg];
    case "EDUCATION":
      return [educationimg, FamilyEducation1img, FamilyEducation3img];
    case "EMERGENCY":
      return [DisasterRelief1img];
    case "COMMUNITY":
      return [mosqueimg, Sadaqah1img, Sadaqah2img];
    case "PERSONAL":
      return [BXBimg, Household1img];
    case "FOOD_AND_HUNGER":
      return [foodhungerimg, Sadaqah3img, Sadaqah4img, Sadaqah5img];
    default:
      return [BXBimg, Saving1img, Travel1img];
  }
};

// ===================== FETCH POT IMAGES FROM SERVER =====================
const fetchPotImages = async (potId, maxImages = 5) => {
  
  const validImages = [];
  
  for (let i = 1; i <= maxImages; i++) {
    const imageUrl = `${IMAGE_BASE_URL}/media/pots/${potId}/images/${i}.jpg`;
    
    try {
      const response = await fetch(imageUrl, { method: "HEAD" });
      
      if (response.ok) {
        validImages.push({ uri: imageUrl });
        console.log(`  Image found: ${imageUrl}`);
      } else {
        // Image doesn't exist, stop checking further
        console.log(` Image not found: ${imageUrl}`);
        break;
      }
    } catch (error) {
      console.log(` Error checking image: ${imageUrl}`, error.message);
      break;
    }
  }
  
  return validImages;
};

// Convert server tile -> PotCard shape
const toCard = (tile) => {
  const serverCategory = String(tile?.caseCategory || "ALL").toUpperCase();
  const uiCategory =
    SERVER_TO_UI_CATEGORY[serverCategory] ||
    toTitle(tile?.caseCategory) ||
    "Other";

  const raised = Number(tile?.currentBalance || 0);
  const goal = Number(tile?.goalAmount || 0);

  return {
    id: tile?.globalPotId || String(Math.random()),
    images: categoryImages(serverCategory), // Initially use fallback images
    serverImages: [], // Will be populated after fetching
    imagesLoaded: false, // Flag to track if server images are loaded
    category: uiCategory,
    serverCategory, // keep backend value for filtering
    urgent: String(tile?.caseRequirementType || "").toUpperCase() === "URGENT",
    verified: !!tile?.isVerified,
    people: Number(tile?.contributorCount || 0),
    hasContributed: false,
    title: tile?.caseTitle || "",
    location: [tile?.city, tile?.country].filter(Boolean).join(", "),
    raised,
    goal,
    contributedBalance: raised,
    progress: safePercent(raised, goal),
    description: tile?.description || "",
  };
};

// ===================== POT CARD COMPONENT =====================
const PotCard = ({ card, cardWidth, onOpenDetails, onSelectCategory, onImagesLoaded }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayImages, setDisplayImages] = useState(card.images);
  const [imagesLoading, setImagesLoading] = useState(true);
  const scrollRef = useRef(null);
  const navigation = useNavigation();

  const imageHeight = cardWidth * 0.45;
  const hasMultipleImages = displayImages.length > 1;

  // Fetch server images when card mounts
  useEffect(() => {
    const loadServerImages = async () => {
      try {
        const serverImages = await fetchPotImages(card.id);
        
        if (serverImages.length > 0) {
          setDisplayImages(serverImages);
          console.log(`🖼️ Loaded ${serverImages.length} images for pot: ${card.id}`);
          
          // Notify parent about loaded images
          if (onImagesLoaded) {
            onImagesLoaded(card.id, serverImages);
          }
        } else {
          // Keep fallback images
          console.log(`📷 Using fallback images for pot: ${card.id}`);
        }
      } catch (error) {
        console.log(`Error loading images for pot ${card.id}:`, error);
      } finally {
        setImagesLoading(false);
      }
    };

    loadServerImages();
  }, [card.id]);

  // Auto-scroll carousel
  useEffect(() => {
    if (!hasMultipleImages) return;

    const timer = setInterval(() => {
      const nextIndex =
        activeIndex === displayImages.length - 1 ? 0 : activeIndex + 1;

      scrollRef.current?.scrollTo({
        x: nextIndex * cardWidth,
        animated: true,
      });

      setActiveIndex(nextIndex);
    }, 2800);

    return () => clearInterval(timer);
  }, [activeIndex, displayImages.length, cardWidth, hasMultipleImages]);

  const onMomentumScrollEnd = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
    setActiveIndex(index);
  };


  const toDetailPayload = (raw) => ({
    id: raw.id,
    title: raw.title,
    category: raw.category,
    urgent: !!raw.urgent,
    verified: !!raw.verified,
    people: raw.people ?? 0,
    hasContributed: raw.hasContributed ?? false,
    location: raw.location ?? "",
    raised: raw.raised ?? 0,
    contributedBalance: raw.contributedBalance ?? raw.raised ?? 0,
    goal: raw.goal ?? 0,
    progress: raw.progress ?? 0,
    // Use server images if loaded, otherwise fallback
    images: raw.serverImages?.length > 0 ? raw.serverImages : raw.images,
    description: raw.description ?? "",
  });

  const handleContributePress = (raw) => {
        navigation.navigate("GlobalPotChatTransactionScreen", {
      data: toDetailPayload(raw),
    });
  };



  const handleCategoryTap = () => {
    onSelectCategory?.(card.serverCategory);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onOpenDetails}
      style={[styles.card, { width: cardWidth }]}
    >
      {/* IMAGE SECTION */}
      <View style={[styles.imageWrap, { height: imageHeight }]}>
        {imagesLoading && (
          <View style={[styles.imageLoadingOverlay, { height: imageHeight }]}>
            <ActivityIndicator size="small" color="#C19945" />
          </View>
        )}
        
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
          scrollEnabled={hasMultipleImages}
        >
          {displayImages.map((img, idx) => {
            // Handle both local images (require) and remote images (uri)
            const source = typeof img === "object" && img.uri 
              ? { uri: img.uri } 
              : img;
            
            return (
              <Image
                key={idx}
                source={source}
                style={[
                  styles.cardImage,
                  { width: cardWidth, height: imageHeight },
                ]}
                onError={(e) => {
                  console.log(`Image load error for ${card.id}:`, e.nativeEvent.error);
                }}
              />
            );
          })}
        </ScrollView>

        {/* TOP TAGS - Category (tap to filter) & Urgent */}
        <View style={styles.topTags}>
          {Platform.OS === "ios" ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleCategoryTap}
              onPressIn={(e) => e.stopPropagation?.()}
            >
              <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{card.category}</Text>
                </View>
              </BlurView>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleCategoryTap}
              onPressIn={(e) => e.stopPropagation?.()}
            >
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{card.category}</Text>
              </View>
            </TouchableOpacity>
          )}

          {card.urgent &&
            (Platform.OS === "ios" ? (
              <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
                <View style={styles.urgentBadge}>
                  <Text style={styles.urgentBadgeText}>Urgent</Text>
                </View>
              </BlurView>
            ) : (
              <View style={styles.urgentBadge}>
                <Text style={styles.urgentBadgeText}>Urgent</Text>
              </View>
            ))}
        </View>

        {/* DOTS - Only show if multiple images */}
        {hasMultipleImages && (
          <View style={styles.dotsWrap} pointerEvents="none">
            {displayImages.map((_, i) => (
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

        {/* BADGES ROW */}
        <View style={styles.badgesRow} pointerEvents="none">
          {card.verified && (
            <View style={styles.verifiedBadge}>
              <Image source={verifiedimg} style={styles.verifyimg} />
              <Text style={styles.vVerifiedText}>Verified</Text>
            </View>
          )}

          <View
            style={[
              styles.peopleBadge,
              card.hasContributed && styles.peopleBadgeContributed,
            ]}
          >
            <HugeiconsIcon
              icon={UserIcon}
              size={moderateScale(16)}
              color={card.hasContributed ? "#FFFFFF" : "#000000"}
              strokeWidth={2}
            />
            <Text
              style={[
                styles.peopleCountText,
                card.hasContributed && styles.peopleCountTextContributed,
              ]}
            >
              {card.people}
            </Text>
            {card.hasContributed && <Text style={styles.youText}> + You</Text>}
          </View>
        </View>
      </View>

      {/* BODY SECTION */}
      <View style={styles.cardBody}>
        <Text numberOfLines={2} style={styles.title}>
          {card.title}
        </Text>
        <View style={styles.locationwraper}>
          <HugeiconsIcon
            icon={Location01Icon}
            size={moderateScale(18)}
            color="rgba(0, 0, 0, 0.46)"
            strokeWidth={3}
          />
          <Text style={styles.location}>{card.location}</Text>
        </View>

        <View style={{ alignContent: "center" }}>
          <View style={styles.amountRow}>
            <Text style={styles.raisedAmount}>
              <Text style={styles.currencyText}>AED</Text> {card.raised}
            </Text>
            <Text style={styles.goalAmount}>
              <Text style={styles.currencyText}>of AED</Text> {card.goal}
            </Text>
          </View>

          <View style={styles.rowBetween}>
            <View style={styles.progressSection}>
              <View style={styles.progressOuter}>
                <View
                  style={[styles.progressInner, { width: `${card.progress}%` }]}
                />
              </View>
              <Text style={styles.progressLabel}>
                {card.progress}% Complete
              </Text>
            </View>

            <TouchableOpacity
              style={styles.contributeBtn}
              onPress={()=>{handleContributePress(card)}}
              onPressIn={(e) => e.stopPropagation?.()}
            >
              <Text style={styles.contributeText}>Contribute</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ===================== MAIN SCREEN =====================
const GlobalPotsScreen = () => {
  // backend category code
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const [pots, setPots] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const cardWidth = width - scale(32);
  const navigation = useNavigation();
  const listRef = useRef(null);
  const inflightRef = useRef(new Set());

  // Handle when images are loaded for a pot (update state if needed)
  const handleImagesLoaded = useCallback((potId, serverImages) => {
    setPots(prevPots => 
      prevPots.map(pot => 
        pot.id === potId 
          ? { ...pot, serverImages, imagesLoaded: true }
          : pot
      )
    );
  }, []);

  const toDetailPayload = (raw) => ({
    id: raw.id,
    title: raw.title,
    category: raw.category,
    urgent: !!raw.urgent,
    verified: !!raw.verified,
    people: raw.people ?? 0,
    hasContributed: raw.hasContributed ?? false,
    location: raw.location ?? "",
    raised: raw.raised ?? 0,
    contributedBalance: raw.contributedBalance ?? raw.raised ?? 0,
    goal: raw.goal ?? 0,
    progress: raw.progress ?? 0,
    // Use server images if loaded, otherwise fallback
    images: raw.serverImages?.length > 0 ? raw.serverImages : raw.images,
    description: raw.description ?? "",
  });

  const onOpenDetails = (raw) => {
    navigation.navigate("GlobalPotDetailScreen", {
      data: toDetailPayload(raw),
      fromAsk: true,
    });
  };

  const handleSelectCategory = useCallback(
    (serverCat) => {
      const cat = (serverCat || "ALL").toUpperCase();
      if (cat === selectedCategory) return;
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
      setSelectedCategory(cat);
    },
    [selectedCategory]
  );
  const { BACKEND_URL, } = useContext(AppContext);

  const fetchGlobalPots = useCallback(
    
    async (pageToLoad = 0, mode = "replace") => {
      const cat = selectedCategory || "ALL";
      const reqKey = `${cat}:${pageToLoad}:${mode}`;

      if (inflightRef.current.has(reqKey)) return;
      inflightRef.current.add(reqKey);

    const storedUser = await AsyncStorage.getItem("userData");
    const userData = storedUser ? JSON.parse(storedUser) : null;
    const uuid = userData?.uuid;
      try {
        if (mode === "append") setLoadingMore(true);
        else setLoading(true);

        const fd = new FormData();

        // Important: backend reads these form fields
        fd.append("globalPotRequestType", "FETCH_GLOBAL_POT");
        // fallback if backend expects 'requestType'
        fd.append("requestType", "FETCH_GLOBAL_POT");

        fd.append("caseCategory", cat);
        fd.append("pageNumber", String(pageToLoad));
        fd.append("pageSize", String(PAGE_SIZE));
        fd.append("uuid", uuid);

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const tiles = Array.isArray(json?.globalPotsTiles)
          ? json.globalPotsTiles
          : [];

        const mapped = tiles.map(toCard);
console.log(
  "Received categories:",
  tiles.map(t => t.caseCategory)
);
        setPots((prev) => (mode === "append" ? [...prev, ...mapped] : mapped));
        setPage(pageToLoad);
        setHasMore(tiles.length === PAGE_SIZE);
        setError("");
      } catch (e) {
        console.warn("Global pots fetch error:", e?.message || e);
        setError("Could not load pots. Please try again.");
        if (mode !== "append") setPots([]);
      } finally {
        inflightRef.current.delete(reqKey);
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [selectedCategory]
  );

  // Fetch on category change / first mount
  useEffect(() => {
    setHasMore(true);
    setPage(0);
    setPots([]);
    fetchGlobalPots(0, "replace");
  }, [selectedCategory, fetchGlobalPots]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setHasMore(true);
    fetchGlobalPots(0, "replace");
  }, [fetchGlobalPots]);

  const onEndReached = () => {
    if (loading || loadingMore || !hasMore) return;
    fetchGlobalPots(page + 1, "append");
  };

  // Label util
  const labelFor = (cat) =>
    SERVER_TO_UI_CATEGORY[cat] || toTitle(cat.replace(/_/g, " "));

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        ref={listRef}
        data={pots}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReachedThreshold={0.4}
        onEndReached={onEndReached}
        ListHeaderComponent={
          <>
            {/* HEADER */}
            <CommonHeader
              title="Global Pots"
              hideBack={true}
              rightComponent={
                <View style={styles.headerRight}>
                  <TouchableOpacity>
                    <HugeiconsIcon
                      icon={Settings01Icon}
                      size={moderateScale(20)}
                      color="black"
                    />
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <HugeiconsIcon
                      icon={MessageQuestionIcon}
                      size={moderateScale(20)}
                      color="#C19945"
                    />
                  </TouchableOpacity>
                </View>
              }
            />

            {/* BACKEND CATEGORIES FILTER BAR */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {BACKEND_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => handleSelectCategory(cat)}
                  >
                    <Text
                      style={[styles.filterText, active && styles.filterTextActive]}
                    >
                      {labelFor(cat)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {loading && pots.length === 0 ? (
              <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator color="#C19945" />
              </View>
            ) : null}
            {error && pots.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{error}</Text>
              </View>
            ) : null}
          </>
        }
        renderItem={({ item }) => (
          <PotCard
            card={item}
            cardWidth={cardWidth}
            onOpenDetails={() => onOpenDetails(item)}
            onSelectCategory={handleSelectCategory}
            onImagesLoaded={handleImagesLoaded}
          />
        )}
        ListFooterComponent={
          loadingMore ? (
            <View style={{ paddingVertical: 14 }}>
              <ActivityIndicator color="#C19945" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No pots found for this category
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

export default GlobalPotsScreen;

// =============================================================
// =========================== STYLES ===========================
// =============================================================
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fff",
  },

  listContent: {
    paddingHorizontal: scale(1),
    paddingBottom: verticalScale(16),
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(15),
  },

  // ===================== FILTERS (backend-driven) =====================
  filterContainer: {
    paddingLeft: scale(10),
    paddingBottom: verticalScale(10),
    marginTop: verticalScale(10),
  },

  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(23),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    marginRight: scale(8),
  },

  filterChipActive: {
    backgroundColor: "rgba(193, 153, 69, 1)",
    borderColor: "#C19845",
  },

  filterText: {
    color: "#555",
    fontWeight: "600",
    fontSize: RFValue(11),
  },

  filterTextActive: {
    color: "white",
    fontWeight: "600",
  },

  // ===================== POT CARD =====================
  card: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(20),
    alignSelf: "center",
    overflow: "hidden",
    shadowColor: "rgba(193,153,69,0.3)",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 2,
    borderColor: "rgba(193,153,69,0.3)",
    marginBottom: moderateScale(20),
  },

  imageWrap: {
    overflow: "visible",
    position: "relative",
    width: "100%",
  },

  cardImage: {
    resizeMode: "cover",
  },

  // NEW: Image loading overlay
  imageLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 5,
    backgroundColor: "rgba(255,255,255,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },

  // TOP TAGS
  topTags: {
    flexDirection: "row",
    position: "absolute",
    justifyContent: "space-between",
    top: scale(10),
    left: scale(10),
    right: scale(10),
    zIndex: 10,
  },

  badgeBlur: {
    borderRadius: moderateScale(12),
    overflow: "hidden",
    marginRight: scale(6),
  },

  categoryBadge: {
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    paddingVertical: verticalScale(4),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(20),
  },

  urgentBadge: {
    backgroundColor: "rgba(213, 18, 18, 0.41)",
    paddingVertical: verticalScale(4),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(20),
  },

  categoryBadgeText: {
    color: "#FFFFFF",
    fontSize: RFValue(10),
    fontWeight: "500",
  },

  urgentBadgeText: {
    color: "#FFFFFF",
    fontSize: RFValue(10),
    fontWeight: "600",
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

  // ===================== BADGES ROW =====================
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: scale(10),
    position: "absolute",
    bottom: verticalScale(-13),
    right: scale(12),
    zIndex: 20,
  },

  verifiedBadge: {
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

  verifyimg: {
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

  // ===================== BODY =====================
  cardBody: {
    paddingHorizontal: scale(12),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(12),
    width: "100%",
  },

  title: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(4),
  },

  locationwraper: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
    marginBottom: verticalScale(8),
  },

  location: {
    fontSize: RFValue(11),
    color: "#777",
  },

  currencyText: {
    color: "rgba(0, 0, 0, 0.46)",
    fontSize: RFValue(9),
  },

  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "60%",
    marginBottom: verticalScale(0),
  },

  raisedAmount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
  },

  goalAmount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
  },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },

  progressSection: {
    flex: 1,
    marginRight: scale(12),
  },

  progressOuter: {
    width: "100%",
    height: verticalScale(6),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: moderateScale(6),
  },

  progressInner: {
    height: "100%",
    backgroundColor: "#C19945",
    borderRadius: moderateScale(6),
  },

  progressLabel: {
    marginTop: verticalScale(4),
    fontSize: RFValue(10),
    color: "#C19945",
    fontWeight: "500",
  },

  contributeBtn: {
    backgroundColor: "#2DAA38",
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(16),
    borderRadius: moderateScale(14),
  },

  contributeText: {
    fontSize: RFValue(10),
    color: "white",
    fontWeight: "700",
  },

  // ===================== EMPTY STATE =====================
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(50),
  },

  emptyText: {
    fontSize: RFValue(14),
    color: "#777",
    fontWeight: "500",
  },
});
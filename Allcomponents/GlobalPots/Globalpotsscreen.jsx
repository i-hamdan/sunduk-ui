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
  Alert,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {BlurView} from "@react-native-community/blur";
import {useNavigation} from "@react-navigation/native";
import {scale, verticalScale, moderateScale} from "react-native-size-matters";
import {RFValue} from "react-native-responsive-fontsize";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  Settings01Icon,
  Location01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";

//  Remote Images (Nginx / VPS)
// NOTE: agar import path mismatch ho to isko apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';

// Common header
import AvatarHomeHeader from "../Reuseble componenets/AvatarHomeHeader";
import { AppContext } from "../ContextApi";
import { useFocusEffect } from "@react-navigation/native";

const { width } = Dimensions.get("window");

// ===================== MEDIA BASE URL (real server images for each pot) =====================
const MEDIA_BASE_URL = "https://wallet.sundukpay.com"; // yahan se pots ki real images load hoti hain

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

const asUri = (u) => ({ uri: u });

//  Fallback images (ab local dummy imports nahi; VPS assets use ho rahe hain)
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

// ===================== FETCH REAL POT IMAGES FROM SERVER =====================
const fetchPotImages = async (potId, maxImages = 5) => {
  const validImages = [];

  for (let i = 1; i <= maxImages; i++) {
    const imageUrl = `${MEDIA_BASE_URL}/media/pots/${potId}/images/${i}.jpg`;

    try {
      const response = await fetch(imageUrl, { method: "HEAD" });

      if (response.ok) {
        validImages.push({ uri: imageUrl });
      } else {
        break;
      }
    } catch (error) {
      break;
    }
  }

  return validImages;
};

// Convert server tile -> PotCard shape
const toCard = (tile) => {
  const serverCategory = String(tile?.caseCategory || "ALL").toUpperCase();
  const uiCategory =
    SERVER_TO_UI_CATEGORY[serverCategory] || toTitle(tile?.caseCategory) || "Other";

  const raised = Number(tile?.currentBalance || 0);
  const goal = Number(tile?.goalAmount || 0);

// console.log(tile,'tileeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee');


  return {
    id: tile?.globalPotId || String(Math.random()),
    images: categoryImages(serverCategory), //  fallback VPS images
    serverImages: [], //  real images (loaded from /media/..)
    imagesLoaded: false,

    category: uiCategory,
    serverCategory,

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
  const [displayImages, setDisplayImages] = useState(card.images || []);
  const [imagesLoading, setImagesLoading] = useState(true);
  const scrollRef = useRef(null);
  const navigation = useNavigation();

  const imageHeight = cardWidth * 0.45;
  const hasMultipleImages = displayImages.length > 1;

// console.log(card,"ye data he saare gloabalpots kaaaaaaaaaaaaaaaaaa");



  useEffect(() => {
    const loadServerImages = async () => {
      try {
        const serverImages = await fetchPotImages(card.id);

        if (serverImages.length > 0) {
          setDisplayImages(serverImages);
          onImagesLoaded?.(card.id, serverImages);
        } else {
          // fallback (already set)
          setDisplayImages(card.images || []);
        }
      } catch (error) {
        setDisplayImages(card.images || []);
      } finally {
        setImagesLoading(false);
      }
    };

    loadServerImages();
  }, [card.id, card.images, onImagesLoaded]);

  // Auto-scroll carousel
  useEffect(() => {
    if (!hasMultipleImages) return;

    const timer = setInterval(() => {
      const nextIndex = activeIndex === displayImages.length - 1 ? 0 : activeIndex + 1;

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
    images: raw.serverImages?.length > 0 ? raw.serverImages : raw.images,
    description: raw.description ?? "",
  });

  const handleContributePress = (raw) => {
    // console.log(raw,"ye data he GlobalPotChatTransactionScreen jane se phele kaaaaaaaaaaaaaaaaaaa");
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
            // img mostly {uri: ...}
            const source =
              typeof img === "string"
                ? { uri: img }
                : img?.uri
                  ? { uri: img.uri }
                  : img;

            return (
              <Image
                key={idx}
                source={source}
                style={[styles.cardImage, { width: cardWidth, height: imageHeight }]}
                onError={(e) =>
                  console.log(`Image load error for ${card.id}:`, e.nativeEvent?.error)
                }
              />
            );
          })}
        </ScrollView>

        {/* TOP TAGS */}
        <View style={styles.topTags}>
          {Platform.OS === "ios" ? (
            <TouchableOpacity activeOpacity={0.8} onPress={handleCategoryTap}>
              <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{card.category}</Text>
                </View>
              </BlurView>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity activeOpacity={0.8} onPress={handleCategoryTap}>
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

        {/* DOTS */}
        {hasMultipleImages && (
          <View style={styles.dotsWrap} pointerEvents="none">
            {displayImages.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, activeIndex === i ? styles.dotActive : styles.dotInactive]}
              />
            ))}
          </View>
        )}

        {/* BADGES ROW */}
        <View style={styles.badgesRow} pointerEvents="none">
          {card.verified && (
            <View style={styles.verifiedBadge}>
              {/*  Verified badge image from VPS assets */}
              <Image
                source={{ uri: IMAGES.globalScreenimages.verifiedimg }}
                style={styles.verifyimg}
              />
              <Text style={styles.vVerifiedText}>Verified</Text>
            </View>
          )}

          <View style={[styles.peopleBadge, card.hasContributed && styles.peopleBadgeContributed]}>
            <HugeiconsIcon
              icon={UserIcon}
              size={moderateScale(16)}
              color={card.hasContributed ? "#FFFFFF" : "#000000"}
              strokeWidth={2}
            />
            <Text style={[styles.peopleCountText, card.hasContributed && styles.peopleCountTextContributed]}>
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
                <View style={[styles.progressInner, { width: `${card.progress}%` }]} />
              </View>
              <Text style={styles.progressLabel}>{card.progress}% Complete</Text>
            </View>

            <TouchableOpacity
              style={styles.contributeBtn}
              onPress={() => { handleContributePress(card) }}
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
  const { BACKEND_URL } = useContext(AppContext);

  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const [pots, setPots] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  // user for AvatarHomeHeader
  const [headerUserData, setHeaderUserData] = useState(null);

  const cardWidth = width - scale(32);
  const navigation = useNavigation();
  const listRef = useRef(null);
  const inflightRef = useRef(new Set());

  const isFirstMount = useRef(true);

  // load header user once
  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem("userData");
      const parsed = stored ? JSON.parse(stored) : null;
      setHeaderUserData(parsed);
    })();
  }, []);

  // Handle when images are loaded for a pot (update state)
  const handleImagesLoaded = useCallback((potId, serverImages) => {
    setPots((prevPots) =>
      prevPots.map((pot) =>
        pot.id === potId ? { ...pot, serverImages, imagesLoaded: true } : pot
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

  const fetchGlobalPots = useCallback(
    async (pageToLoad = 0, mode = "replace") => {
      const cat = selectedCategory || "ALL";
      const reqKey = `${cat}:${pageToLoad}:${mode}`;

      if (inflightRef.current.has(reqKey)) return;
      inflightRef.current.add(reqKey);

      // uuid (optional)
      const storedUser = await AsyncStorage.getItem("userData");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      const uuid = parsedUser?.uuid;

      try {
        if (mode === "append") setLoadingMore(true);
        else setLoading(true);

        const fd = new FormData();
        fd.append("globalPotRequestType", "FETCH_GLOBAL_POT");
        fd.append("requestType", "FETCH_GLOBAL_POT");
        fd.append("caseCategory", cat);
        fd.append("pageNumber", String(pageToLoad));
        fd.append("pageSize", String(PAGE_SIZE));
        if (uuid) fd.append("uuid", uuid);

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const tiles = Array.isArray(json?.globalPotsTiles) ? json.globalPotsTiles : [];
        const mapped = tiles.map(toCard);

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
    [selectedCategory, BACKEND_URL]
  );

  // useEffect(() => {
  //   setHasMore(true);
  //   setPage(0);
  //   setPots([]);
  //   fetchGlobalPots(0, "replace");
  // }, [selectedCategory, fetchGlobalPots]);

  //      ADD: Fetch when category changes
  useEffect(() => {
    if (!isFirstMount.current) {
      // Only run when category changes (not on mount)
      setHasMore(true);
      setPage(0);
      setPots([]);
      fetchGlobalPots(0, "replace");
    }
  }, [selectedCategory]);


  //      ADD: Refresh data when screen is focused (coming back from chat)
  useFocusEffect(
    useCallback(() => {
      console.log("🔄 [GlobalPotsScreen] Screen focused, refreshing data...");

      // Skip extra fetch on first mount (useEffect already handles it)
      if (isFirstMount.current) {
        isFirstMount.current = false;
        // Initial fetch
        setHasMore(true);
        setPage(0);
        fetchGlobalPots(0, "replace");
        return;
      }

      // Refresh data when coming back from another screen
      setHasMore(true);
      fetchGlobalPots(0, "replace");

      return () => {
        // Cleanup if needed
      };
    }, [fetchGlobalPots])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setHasMore(true);
    fetchGlobalPots(0, "replace");
  }, [fetchGlobalPots]);

  const onEndReached = () => {
    if (loading || loadingMore || !hasMore) return;
    fetchGlobalPots(page + 1, "append");
  };

  const labelFor = (cat) => SERVER_TO_UI_CATEGORY[cat] || toTitle(cat.replace(/_/g, " "));

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        ref={listRef}
        data={pots}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onEndReachedThreshold={0.4}
        onEndReached={onEndReached}
        ListHeaderComponent={
          <>
            {/* HEADER */}
            <AvatarHomeHeader
              navigation={navigation}
              userData={headerUserData}
              title="Global Pots"
              onAvatarPress={() => navigation.navigate("UserProfile")}
              rightComponent={
                <View style={styles.headerRight}>
                  <TouchableOpacity activeOpacity={0.85}>
                    <HugeiconsIcon icon={Settings01Icon} size={moderateScale(20)} color="black" />
                  </TouchableOpacity>

                  <TouchableOpacity activeOpacity={0.85}>
                    <HugeiconsIcon icon={MessageQuestionIcon} size={moderateScale(20)} color="#C19945" />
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
                    <Text style={[styles.filterText, active && styles.filterTextActive]}>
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
              <Text style={styles.emptyText}>No pots found for this category</Text>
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
    columnGap: verticalScale(16),
  },

  // FILTERS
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

  // POT CARD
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

  inviteBtn: {
  backgroundColor: "#C19945",
  paddingVertical: verticalScale(10),
  paddingHorizontal: scale(14),
  borderRadius: moderateScale(14),
},

inviteText: {
  fontSize: RFValue(10),
  color: "white",
  fontWeight: "700",
},

});
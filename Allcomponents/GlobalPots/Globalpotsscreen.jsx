import React, { useEffect, useRef, useState } from "react";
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
} from "react-native";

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
import operationimg from "../../assets/GlobalScreenimages/operationimg.png";
import verifiedimg from "../../assets/GlobalScreenimages/verifiedimg.png";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  Settings01Icon,
  UserGroupIcon,
  Location01Icon,
  UserIcon,
  GraduateMaleIcon,
  Add02Icon,
  OrganicFoodIcon,
} from "@hugeicons/core-free-icons";

import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "@react-native-community/blur";
import { useNavigation } from "@react-navigation/native";
import educationimg from "../../assets/GlobalScreenimages/educationimg.png";
import foodhungerimg from "../../assets/GlobalScreenimages/Foodhunger.jpg";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import CommonHeader from "../Reuseble componenets/CommonHeader";

const { width, height } = Dimensions.get("window");

// Calculate responsive values based on screen dimensions
const isSmallDevice = height < 700;
const isMediumDevice = height >= 700 && height < 800;

// ===================== FILTERS =====================
const FILTERS = [
  { name: "All", icon: UserGroupIcon },
  { name: "Savings", icon: GraduateMaleIcon },
  { name: "Travel", icon: Add02Icon },
  { name: "Household", icon: OrganicFoodIcon },
  { name: "Family/Education", icon: OrganicFoodIcon },
  { name: "Mosque", icon: OrganicFoodIcon },
  { name: "Sadaqah", icon: OrganicFoodIcon },
  { name: "Disaster Relief", icon: OrganicFoodIcon },
];

// ===================== CAROUSEL CARDS =====================
const CAROUSEL_CARDS = [
  // ================= SAVINGS =================
  {
    id: "m1",
    images: [Saving1img],
    category: "Savings",
    urgent: true,
    verified: true,
    people: 10,
    hasContributed: true, // User has contributed to this pot
    title: "BXB Office Colleagues Jamiyah Cycle 4",
    location: "Bhopal, India",
    raised: 10000,
    goal: 100000,
    contributedBalance: 30000,
    progress: 10,
    description:
      "This is a savings pot for BXB office colleagues. Join us to save together and help each other financially.",
  },
  // ================= TRAVEL =================
  {
    id: "t1",
    images: [Travel1img, Travel2img, Travel3img, Travel4img, Travel5img],
    category: "Travel",
    urgent: false,
    verified: false,
    people: 5,
    hasContributed: true, //   User has contributed
    title: "The Khan Family - Turkey Summer Trip 2026",
    location: "Delhi, India",
    raised: 12500,
    goal: 45000,
    progress: 20,
    contributedBalance: 20000,
    description:
      "We are planning a 10-day family trip to Istanbul and Cappadocia for the summer holidays. This pot allows all adult family members (Dad, Mom, and the two eldest brothers) to contribute monthly towards the fund so it doesn't burden one person. We have set a budget of 45k which includes Emirates flights, Airbnb in Sultanahmet, and a hot air balloon ride. We have already spent 7,500 AED from this pot to book the flight tickets early to get the discount (see history). The remaining balance will accumulate for hotels and shopping money. Let's make this trip memorable!",
  },
  // ================= HOUSEHOLD =================
  {
    id: "h1",
    images: [Household1img, Household2img, Household3img, Household4img],
    category: "Household",
    urgent: true,
    verified: false,
    people: 3,
    hasContributed: false, // User has NOT contributed
    title: "Apt 2402 Marina - Rent & Bills",
    location: "Mumbai, India",
    raised: 2400,
    goal: 85000,
    contributedBalance: 60000,
    progress: 18,
    description:
      "This shared pot is for Rahul, Ahmed, and Steve to manage our apartment expenses in Dubai Marina. We each contribute 2,500 AED monthly for DEWA, Internet, and groceries, plus our share of the quarterly rent cheques.Instead of splitting bills every dinner or arguing about who bought milk, we all use the Sunduk card linked to this pot for any house-related purchase. The current balance is low because we just cleared the Q3 rent cheque. Please top up before the 15th for the DEWA bill auto-pay!",
  },
  // ================= FAMILY/EDUCATION =================
  {
    id: "fh1",
    images: [
      FamilyEducation1img,
      FamilyEducation2img,
      FamilyEducation3img,
      FamilyEducation4img,
      FamilyEducation5img,
    ],
    category: "Family/Education",
    urgent: false,
    verified: false,
    people: 2,
    hasContributed: false, //  User has NOT contributed
    title: "Mariam's University Allowance",
    location: "Ahmedabad, India",
    raised: 3000,
    goal: 2000,
    progress: 20,
    contributedBalance: 18000,
    description:
      "This pot is created to manage Mariam's expenses for her first year at University. Dad and Mom will deposit money here at the start of the month. Mariam has a linked card to spend from this pot for transport, books, university cafeteria lunches, and stationary.This teaches financial responsibility while giving parents oversight to ensure spending is Shariah-compliant and within budget. If the balance hits zero before the month ends, no more top-ups until next month!",
  },
  // ================= MOSQUE =================
  {
    id: "ms1",
    images: [BXBimg],
    category: "Mosque",
    urgent: false,
    verified: true,
    people: 1240,
    hasContributed: true, // S User has contributed
    title: "Masjid Al-Salam - New Library Annex.",
    location: "Pune, India",
    raised: 120000,
    goal: 500000,
    contributedBalance: 350000,
    progress: 31,
    description:
      "Our neighborhood mosque serves over 2,000 worshippers, but we lack a dedicated space for Islamic studies and youth education. We are building a library annex and a reading room. The project involves structural work, AC installation, and purchasing 500+ books.We believe in total transparency. As you can see in the balance, we have raised 350k, but the current balance is 120k. This is because we have already paid 230k to BuildRight Contractors for the foundation and pillars. You can view the invoice and site photos in the updates tab. Please help us finish the roof!",
  },
  // ================= SADAQAH =================
  {
    id: "s1",
    images: [Sadaqah1img, Sadaqah2img, Sadaqah3img, Sadaqah4img, Sadaqah5img],
    category: "Sadaqah",
    urgent: true,
    verified: true,
    people: 5600,
    hasContributed: false, //  User has NOT contributed
    title: "Project Iftar 2026: Al Quoz Labor Camp",
    location: "Indore, India",
    raised: 10000,
    goal: 200000,
    contributedBalance: 150000,
    progress: 20,
    description:
      "We are partnering with a certified kitchen. The low current balance is because we pay the catering company weekly in advance. Every dirham you contribute goes directly to the food invoice. Join us in earning the reward of feeding a fasting person.",
  },
  // ================= DISASTER RELIEF =================
  {
    id: "ds1",
    images: [DisasterRelief1img],
    category: "Disaster Relief",
    urgent: true,
    verified: true,
    people: 55,
    hasContributed: false, //  User has NOT contributed
    title: "Emergency Appeal: Turkey/Syria Earthquake",
    location: "Jaipur, India",
    raised: 2500,
    goal: 10000,
    contributedBalance:  3200000 ,
    progress: 25,
    description:
      "This is a savings pot for BXB office colleagues. Join us to save together and help each other financially.",
  },
];

// ===================== POT CARD COMPONENT =====================
const PotCard = ({ card, cardWidth, onOpenDetails }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef(null);
  const navigation = useNavigation();

  // Dynamic image height based on card width
  const imageHeight = cardWidth * 0.45;

  //   Check if there are multiple images for carousel
  const hasMultipleImages = card.images.length > 1;

  useEffect(() => {
    //   Only run auto-scroll if there are multiple images
    if (!hasMultipleImages) return;

    const timer = setInterval(() => {
      const nextIndex =
        activeIndex === card.images.length - 1 ? 0 : activeIndex + 1;

      scrollRef.current?.scrollTo({
        x: nextIndex * cardWidth,
        animated: true,
      });

      setActiveIndex(nextIndex);
    }, 2800);

    return () => clearInterval(timer);
  }, [activeIndex, card.images.length, cardWidth, hasMultipleImages]);

  const onMomentumScrollEnd = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
    setActiveIndex(index);
  };

  // Handle contribute button press
  const handleContributePress = () => {
    navigation.navigate("GlobalPotChatTransactionScreen");
  };

  return (
    //   Wrap entire card in TouchableOpacity for navigation
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onOpenDetails}
      style={[styles.card, { width: cardWidth }]}
    >
      {/* IMAGE SECTION */}
      <View style={[styles.imageWrap, { height: imageHeight }]}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
          scrollEnabled={hasMultipleImages} //   Disable scroll if only 1 image
        >
          {card.images.map((img, idx) => (
            <Image
              key={idx}
              source={img}
              style={[
                styles.cardImage,
                { width: cardWidth, height: imageHeight },
              ]}
            />
          ))}
        </ScrollView>

        {/* TOP TAGS - Category & Urgent */}
        {Platform.OS === "ios" ? (
          <View style={styles.topTags} pointerEvents="none">
            <BlurView blurType="light" blurAmount={20} style={styles.badgeBlur}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{card.category}</Text>
              </View>
            </BlurView>

            {card.urgent && (
              <BlurView
                blurType="light"
                blurAmount={20}
                style={styles.badgeBlur}
              >
                <View style={styles.urgentBadge}>
                  <Text style={styles.urgentBadgeText}>Urgent</Text>
                </View>
              </BlurView>
            )}
          </View>
        ) : (
          <View style={styles.topTags} pointerEvents="none">
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{card.category}</Text>
            </View>

            {card.urgent && (
              <View style={[styles.urgentBadge]}>
                <Text style={styles.urgentBadgeText}>Urgent</Text>
              </View>
            )}
          </View>
        )}

        {/*   DOTS - Only show if multiple images */}
        {hasMultipleImages && (
          <View style={styles.dotsWrap} pointerEvents="none">
            {card.images.map((_, i) => (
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

      {/* BADGES ROW - Below Image */}
  {/* BADGES ROW - Below Image */}
<View style={styles.badgesRow} pointerEvents="none">
  {card.verified && (
    <View
      style={[
        styles.verifiedBadgeBase,
        card.hasContributed ? styles.verifiedBadgeLeft : styles.verifiedBadgeRight,
      ]}
    >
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

            {/*   Contribute button - stops propagation to prevent card navigation */}
            <TouchableOpacity
              style={styles.contributeBtn}
              onPress={handleContributePress}
              onPressIn={(e) => e.stopPropagation()}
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
  const [selectedFilter, setSelectedFilter] = useState("All");
  const cardWidth = width - scale(32);
  const navigation = useNavigation();

 const toDetailPayload = (raw) => ({
  id: raw.id,
  title: raw.title,
  category: raw.category,
  urgent: !!raw.urgent,
  verified: !!raw.verified,
  people: raw.people ?? 0,
  hasContributed: raw.hasContributed ?? false,
  location: raw.location ?? "",
  raised: raw.raised ?? 0,               //  current balance
  contributedBalance: raw.contributedBalance ?? raw.raised ?? 0, // send
  goal: raw.goal ?? 0,
  progress: raw.progress ?? 0,
  images: raw.images ?? (raw.img ? [raw.img] : []),
  description: raw.description ?? "",
});
  const onOpenDetails = (raw) => {
    navigation.navigate("GlobalPotDetailScreen", {
      data: toDetailPayload(raw),
      fromAsk: true,
    });
  };

  const normalize = (s) => (s || "").toLowerCase().trim();

  const CATEGORY_ALIASES = {
    savings: "savings",
    travel: "travel",
    household: "household",
    "family/education": "family/education",
    mosque: "mosque",
    sadaqah: "sadaqah",
    "disaster relief": "disaster relief",
  };

  const matchCategory = (itemCategory, filterName) => {
    const a =
      CATEGORY_ALIASES[normalize(itemCategory)] || normalize(itemCategory);
    const b = CATEGORY_ALIASES[normalize(filterName)] || normalize(filterName);
    return a === b;
  };

  const isAll = selectedFilter === "All";

  const listData = isAll
    ? CAROUSEL_CARDS
    : CAROUSEL_CARDS.filter((c) => matchCategory(c.category, selectedFilter));

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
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

            {/* FILTERS */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {FILTERS.map((item) => {
                const active = selectedFilter === item.name;
                return (
                  <TouchableOpacity
                    key={item.name}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedFilter(item.name)}
                  >
                    <HugeiconsIcon
                      icon={item.icon}
                      size={moderateScale(18)}
                      color={active ? "white" : "#777"}
                      strokeWidth={active ? 2.2 : 1.6}
                    />
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        }
        //   Always use PotCard for same UI across all filters
        renderItem={({ item }) => (
          <PotCard
            card={item}
            cardWidth={cardWidth}
            onOpenDetails={() => onOpenDetails(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No pots found for this category
            </Text>
          </View>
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

  // ===================== FILTERS =====================
  filterContainer: {
    paddingLeft: scale(10),
    paddingBottom: verticalScale(10),
    marginTop: verticalScale(10),
  },

  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    backgroundColor: "#fff",
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(23),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    marginRight: scale(8),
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
  marginLeft: scale(0),
  fontSize: RFValue(12),
  fontWeight: "600",
  color: "#FFFFFF",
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
    fontWeight: "500",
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
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },

  cardImage: {
    resizeMode: "cover",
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
    borderRadius: moderateScale(12),
  },

  urgentBadge: {
    backgroundColor: "rgba(213, 18, 18, 0.41)",
    paddingVertical: verticalScale(4),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(12),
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

    dotActive: { backgroundColor: "rgba(193, 153, 69, 1)" },


  dotInactive: {
    backgroundColor: "black",
  },

  // BADGES ROW
  badgesRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    gap: scale(8),
  },
  verifiedBadgeBase: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "white",
  paddingHorizontal: scale(10),
  paddingVertical: verticalScale(4),
  borderRadius: moderateScale(12),
  shadowColor: "rgba(193, 153, 69, 1)",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 4,
  elevation: 2,
  borderWidth: 1.5,
  borderColor: "rgba(193, 153, 69, 0.3)",
  position: "absolute",
  bottom: scale(15),
},

verifiedBadgeRight: {
  right: scale(90),
},

verifiedBadgeLeft: {
  left: scale(105),
},

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(12),
    shadowColor: "rgba(193, 153, 69, 1)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: "rgba(193, 153, 69, 0.3)",
    position: "absolute",
    bottom: scale(15),
    right: scale(75),
    
  },

  //   Default People Badge Style
  peopleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(12),
    shadowColor: "rgba(193, 153, 69, 1)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: "rgba(193, 153, 69, 0.3)",
    position: "absolute",
    bottom: scale(15),
    right: scale(10),
  },

  //   NEW: Golden People Badge when user has contributed
  peopleBadgeContributed: {
    backgroundColor: "rgba(193, 153, 69, 1)", // Golden background
    borderColor: "rgba(193, 153, 69, 1)",
    shadowColor: "rgba(193, 153, 69, 0.5)",
    shadowOpacity: 0.3,
    borderRadius:20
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

  //   Default People Text Style
  vPeopleText: {
    marginLeft: scale(0),
    fontSize: RFValue(10),
    color: "#333",
    fontWeight: "500",
    alignItems:"center"
  },

  //   NEW: White text when user has contributed
  vPeopleTextContributed: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  // BODY
  cardBody: {
    paddingHorizontal: scale(12),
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
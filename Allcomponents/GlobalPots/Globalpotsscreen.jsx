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

import Healtimg from "../../assets/GlobalScreenimages/healthimg.png";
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
import educationimg from "../../assets/GlobalScreenimages/educationimg.png"
import foodhungerimg from "../../assets/GlobalScreenimages/Foodhunger.jpg"
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import CommonHeader from "../Reuseble componenets/CommonHeader";
const { width } = Dimensions.get("window");

// ===================== FILTERS =====================
const FILTERS = [
{ name: "All", icon: UserGroupIcon },
{ name: "Education", icon: GraduateMaleIcon },
{ name: "Medical", icon: Add02Icon },
{ name: "Food & Hunger", icon: OrganicFoodIcon },
];

// ===================== CAROUSEL CARDS =====================
const CAROUSEL_CARDS = [
  // ================= MEDICAL =================
  {
    id: "m1",
    images: [Healtimg, Healtimg, Healtimg],
    category: "Medical",
    urgent: true,
    verified: true,
    people: 120,
    title: "Medical support needed for emergency treatment...",
    location: "Bhopal, India",
    raised: 5000,
    goal: 50000,
    progress: 10,
  },
  {
    id: "m2",
    images: [Healtimg, Healtimg, Healtimg],
    category: "Medical",
    urgent: false,
    verified: true,
    people: 65,
    title: "Help a patient recover with timely medical care...",
    location: "Delhi, India",
    raised: 8000,
    goal: 40000,
    progress: 20,
  },
  {
    id: "m3",
    images: [Healtimg, Healtimg, Healtimg],
    category: "Medical",
    urgent: true,
    verified: true,
    people: 90,
    title: "Help a patient recover with timely medical care...",
    location: "Mumbai, India",
    raised: 12000,
    goal: 60000,
    progress: 18,
  },
  {
    id: "m4",
    images: [Healtimg, Healtimg, Healtimg],
    category: "Medical",
    urgent: false,
    verified: true,
    people: 48,
    title: "Support medical treatment for a needy family...",
    location: "Ahmedabad, India",
    raised: 3000,
    goal: 15000,
    progress: 20,
  },
  {
    id: "m5",
    images: [Healtimg, Healtimg, Healtimg],
    category: "Medical",
    urgent: true,
    verified: true,
    people: 140,
    title: "Help a patient recover with timely medical care...",
    location: "Pune, India",
    raised: 25000,
    goal: 80000,
    progress: 31,
  },

  // ================= EDUCATION =================
  {
    id: "e1",
    images: [educationimg, educationimg, educationimg],
    category: "Education",
    urgent: true,
    verified: true,
    people: 70,
    title: "Support children's education for a brighter future...",
    location: "Indore, India",
    raised: 1000,
    goal: 5000,
    progress: 20,
  },
  {
    id: "e2",
    images: [educationimg, educationimg, educationimg],
    category: "Education",
    urgent: false,
    verified: true,
    people: 55,
    title: "Support children's education for a brighter future...",
    location: "Jaipur, India",
    raised: 2500,
    goal: 10000,
    progress: 25,
  },
  {
    id: "e3",
    images: [educationimg, educationimg, educationimg],
    category: "Education",
    urgent: false,
    verified: true,
    people: 38,
    title: "Support children's education for a brighter future...",
    location: "Udaipur, India",
    raised: 1800,
    goal: 9000,
    progress: 20,
  },
  {
    id: "e4",
    images: [educationimg, educationimg, educationimg],
    category: "Education",
    urgent: true,
    verified: true,
    people: 95,
    title: "Support children's education for a brighter future...",
    location: "Kota, India",
    raised: 6000,
    goal: 20000,
    progress: 30,
  },
  {
    id: "e5",
    images: [educationimg, educationimg, educationimg],
    category: "Education",
    urgent: false,
    verified: true,
    people: 42,
    title: "Support children's education for a brighter future...",
    location: "Lucknow, India",
    raised: 3200,
    goal: 12000,
    progress: 26,
  },
  {
    id: "f1",
    images: [foodhungerimg, foodhungerimg, foodhungerimg],
    category: "food & hunger",
    urgent: true,
    verified: true,
    people: 70,
    title: "Help feed orphaned children with nutritious meals…",
    location: "Indore, India",
    raised: 1000,
    goal: 5000,
    progress: 20,
  },
  {
    id: "f2",
    images: [foodhungerimg, foodhungerimg, foodhungerimg],

    category: "food & hunger",
    urgent: false,
    verified: true,
    people: 55,
            title: "Help feed orphaned children with nutritious meals…",


    location: "Jaipur, India",
    raised: 2500,
    goal: 10000,
    progress: 25,
  },
  {
    id: "f3",
    images: [foodhungerimg, foodhungerimg, foodhungerimg],

    category: "food & hunger",
    urgent: false,
    verified: true,
    people: 38,
            title: "Help feed orphaned children with nutritious meals…",


    location: "Udaipur, India",
    raised: 1800,
    goal: 9000,
    progress: 20,
  },
  {
    id: "f4",
       images: [foodhungerimg, foodhungerimg, foodhungerimg],

    category: "food & hunger",
    urgent: true,
    verified: true,
    people: 95,
            title: "Help feed orphaned children with nutritious meals…",


    location: "Kota, India",
    raised: 6000,
    goal: 20000,
    progress: 30,
  },
  {
    id: "f5",
    images: [foodhungerimg, foodhungerimg, foodhungerimg],

    category: "food & hunger",
    urgent: false,
    verified: true,
    people: 42,
        title: "Help feed orphaned children with nutritious meals…",

    location: "Lucknow, India",
    raised: 3200,
    goal: 12000,
    progress: 26,
  },
];

// ===================== VERTICAL LIST CARDS =====================
const VERTICAL_CARDS = [
{
id: "v1",
img: operationimg,
category: "Medical",
urgent: true,
verified: true,
title:
"Old is battling with a second relapse of cancer. We need your help to...",
people: 80,
raised: 1000,
goal: 5000,
progress: 20,
},
{
id: "v2",
img: mosqueimg,
category: "Mosque",
urgent: false,
verified: true,
title:
"Mosque construction provides a peaceful place for worship...",
people: 50,
raised: 1000,
goal: 5000,
progress: 20,
},
{
id: "v3",
img: Healtimg,
category: "Education",
urgent: false,
verified: true,
title:
"Support children's education — let's build a brighter future...",
people: 50,
raised: 1000,
goal: 5000,
progress: 20,
},

];

// ===================== CAROUSEL CARD COMPONENT =====================
const PotCard = ({ card, cardWidth, onOpenDetails }) => {
const [activeIndex, setActiveIndex] = useState(0);
const scrollRef = useRef(null);
const navigation = useNavigation();

useEffect(() => {
const timer = setInterval(() => {
const nextIndex =
activeIndex === card.images.length - 1 ? 0 : activeIndex + 1;

// text

  scrollRef.current?.scrollTo({
    x: nextIndex * cardWidth,
    animated: true,
  });

  setActiveIndex(nextIndex);
}, 2800);

return () => clearInterval(timer);
}, [activeIndex, card.images.length, cardWidth]);

const onMomentumScrollEnd = (e) => {
const index = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
setActiveIndex(index);
};

return (
<View style={[styles.card, { width: cardWidth }]}>
<View style={styles.imageWrap}>
<ScrollView ref={scrollRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onMomentumScrollEnd} >
{card.images.map((img, idx) => (
<Image
key={idx}
source={img}
style={[styles.cardImage, { width: cardWidth }]}
/>
))}
</ScrollView>


    {Platform.OS === "ios" ? (
      <View style={styles.topTags}>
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
      <View style={styles.topTags}>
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

    <View style={styles.dotsWrap}>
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

    <View style={styles.badgesRight}>
      {card.verified && (
        <View style={styles.verifiedBadge}>
          <Image source={verifiedimg} style={styles.verifyimg} />
          <Text style={styles.vVerifiedText}>Verified</Text>
        </View>
      )}
      <View
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            shadowRadius: 6,
            elevation: 2,
            borderColor: "rgba(193, 153, 69, 0.3)",
            backgroundColor: "white",
            paddingHorizontal: scale(10),
            paddingVertical: verticalScale(3),
            borderRadius: moderateScale(12),
            shadowColor: "rgba(193, 153, 69, 1)",
            borderWidth:2
            
          },
        ]}
      >
        <HugeiconsIcon
          icon={UserIcon}
          size={24}
          color="#000000"
          strokeWidth={1.5}
        />
        <Text style={styles.vPeopleText}>{card.people}</Text>
      </View>
    </View>
  </View>

  {/* BODY TAPPABLE (image not tappable) */}
  <TouchableOpacity
    activeOpacity={0.9}
    onPress={onOpenDetails}
    style={styles.cardBody}
  >
    <Text numberOfLines={2} style={styles.title}>
      {card.title}
    </Text>
    <View style={styles.locationwraper}>
      <HugeiconsIcon
        icon={Location01Icon}
        size={24}
        color="rgba(0, 0, 0, 0.46)"
        strokeWidth={3}
      />
      <Text style={styles.location}>{card.location}</Text>
    </View>

    <View style={styles.amountRow} />
    <View style={styles.amountRow}>
      <Text style={styles.raisedAmount}>
        <Text
          style={{
            color: "rgba(0, 0, 0, 0.46)",
            fontSize: RFValue(8),
          }}
        >
          AED
        </Text>{" "}
        {card.raised}
      </Text>
      <Text style={styles.goalAmount}>
        <Text
          style={{
            color: "rgba(0, 0, 0, 0.46)",
            fontSize: RFValue(8),
          }}
        >
          of AED
        </Text>{" "}
        {card.goal}
      </Text>
    </View>

    <View style={styles.rowBetween}>
      <View>
        <View style={styles.progressOuter}>
          <View
            style={[styles.progressInner, { width: `${card.progress}%` }]}
          />
        </View>
        <Text style={styles.progressLabel}>{card.progress}% Complete</Text>
      </View>

      <TouchableOpacity style={styles.contributeBtn}
      onPress={()=> navigation.navigate('GlobalPotChatTransactionScreen')} 
      >
        <Text style={styles.contributeText}>Contribute</Text>
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
</View>
);
};

// ===================== VERTICAL CARD =====================
// ===================== VERTICAL CARD =====================
const VerticalPotCard = ({ item, onOpenDetails }) => {
  const images = item.images?.length ? item.images : item.img ? [item.img] : [];

const navigation = useNavigation();

  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef(null);
  const [imgW, setImgW] = useState(0);

  // auto slide (same behavior like PotCard)
  useEffect(() => {
    if (!imgW || images.length <= 1) return;

    const timer = setInterval(() => {
      const nextIndex = activeIndex === images.length - 1 ? 0 : activeIndex + 1;

      scrollRef.current?.scrollTo({
        x: nextIndex * imgW,
        animated: true,
      });

      setActiveIndex(nextIndex);
    }, 2800);

    return () => clearInterval(timer);
  }, [activeIndex, images.length, imgW]);

  const onMomentumScrollEnd = (e) => {
    if (!imgW) return;
    const index = Math.round(e.nativeEvent.contentOffset.x / imgW);
    setActiveIndex(index);
  };

  return (
    <View style={[styles.vCard, {}]}>
      {/* LEFT IMAGE: carousel + dots (NO style changes in stylesheet) */}
      <View>
        <View
          style={styles.vLeftImgWrap}
          onLayout={(e) => setImgW(e.nativeEvent.layout.width)}
        >
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onMomentumScrollEnd}
            scrollEventThrottle={16}
          >
            {images.map((src, idx) => (
              <Image
                key={idx}
                source={src}
                style={[
                  styles.vLeftImg,
                  // width measure karke paging smooth ho jayegi
                  { width: imgW || "100%" },
                ]}
              />
            ))}
          </ScrollView>
        </View>

        {/* dots image ke niche */}
        {images.length > 1 && (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              marginTop: moderateScale(6),
            }}
          >
            {images.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === activeIndex ? styles.dotActive : styles.dotInactive,
                  { marginHorizontal: scale(3) },
                ]}
              />
            ))}
          </View>
        )}
      </View>

      {/* RIGHT SIDE TAPPABLE (UNCHANGED) */}
      <TouchableOpacity
        style={{ flex: 1 }}
        activeOpacity={0.9}
        onPress={onOpenDetails}
      >
        <View style={styles.vCategoryRow}>
          <View style={styles.vCategoryBadge}>
            <Text style={styles.vCategoryText}>{item.category}</Text>
          </View>

          {item.verified && (
            <View style={styles.vVerifiedBadge}>
              <Image source={verifiedimg} style={styles.verifyimg} />
              <Text style={styles.vVerifiedText}>Verified</Text>
            </View>
          )}
        </View>

        <Text numberOfLines={2} style={styles.vTitle}>
          {item.title}
        </Text>

        <View style={styles.locationwraper}>
          <HugeiconsIcon
            icon={Location01Icon}
            size={22}
            color="rgba(0, 0, 0, 0.46)"
            strokeWidth={3}
          />
          <Text style={styles.location}>{item.location}</Text>
        </View>

        <View style={styles.amountRowfilter}>
          <Text style={styles.raisedAmount}>
            <Text style={{ color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(8) }}>
              AED
            </Text>{" "}
            {item.raised}
          </Text>
          <Text style={styles.goalAmount}>
            <Text style={{ color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(8) }}>
              of AED
            </Text>{" "}
            {item.goal}
          </Text>
        </View>

        <View style={styles.vProgressOuter}>
          <View
            style={[styles.vProgressInner, { width: `${item.progress ?? 0}%` }]}
          />
        </View>
        <Text style={styles.vProgressLabel}>
          {(item.progress ?? 0)}% Complete
        </Text>

        {/* rest as it is */}
        <View style={styles.vPeopleRow}>
          {item.urgent && (
            <View style={[styles.urgentBadge]}>
              <Text style={styles.urgentBadgeText}>Urgent</Text>
            </View>
          )}

          <View
            style={[
              {
                flexDirection: "row",
                alignItems: "center",
                shadowRadius: 6,
                elevation: 2,
                borderColor: "rgba(193, 153, 69, 1)",
                backgroundColor: "white",
                paddingHorizontal: scale(10),
                paddingVertical: verticalScale(3),
                borderRadius: moderateScale(12),
                shadowColor: "rgba(193, 153, 69, 1)",
              },
            ]}
          >
            <HugeiconsIcon icon={UserIcon} size={24} color="#000" strokeWidth={1.5} />
            <Text style={styles.vPeopleText}>{item.people ?? 0}</Text>
          </View>

          <TouchableOpacity style={styles.vFollowBtn}>
            <Text style={styles.vFollowText}>+ Follow</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.vContributeBtn}
        onPress={()=> navigation.navigate('GlobalPotChatTransactionScreen')} 
        >
          <Text style={styles.vContributeText}>Contribute</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

// ===================== MAIN SCREEN =====================
const GlobalPotsScreen = () => {
  const [selectedFilter, setSelectedFilter] = useState("All");
  const cardWidth = Math.round(width * 0.86);
  const navigation = useNavigation();

  const toDetailPayload = (raw) => ({
    id: raw.id,
    title: raw.title,
    category: raw.category,
    urgent: !!raw.urgent,
    verified: !!raw.verified,
    people: raw.people ?? 0,
    location: raw.location ?? "",
    raised: raw.raised ?? 0,
    goal: raw.goal ?? 0,
    progress: raw.progress ?? 0,
    images: raw.images ?? (raw.img ? [raw.img] : []),
  });

  const onOpenDetails = (raw) => {
    navigation.navigate("GlobalPotDetailScreen", {
      data: toDetailPayload(raw),
      fromAsk: true,
    });
  };

  const normalize = (s) => (s || "").toLowerCase().trim();

  const CATEGORY_ALIASES = {
    education: "education",
    medical: "medical",
    mosque: "mosque",
    food: "food & hunger",
    hunger: "food & hunger",
    "food & hunger": "food & hunger",
  };

  const matchCategory = (itemCategory, filterName) => {
    const a = CATEGORY_ALIASES[normalize(itemCategory)] || normalize(itemCategory);
    const b = CATEGORY_ALIASES[normalize(filterName)] || normalize(filterName);
    return a === b;
  };

  const isAll = selectedFilter === "All";

  // listData: All => show PotCard data; else => filtered vertical list
  const listData = isAll
    ? CAROUSEL_CARDS
    : CAROUSEL_CARDS.filter((c) => matchCategory(c.category, selectedFilter));

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: scale(1),
          paddingBottom: verticalScale(16),
        }}
        ListHeaderComponent={
          <>
            {/* HEADER */}
            <CommonHeader
              title="Global Pots"
              hideBack={true}
              rightComponent={
                <View style={styles.headerRight}>
                  <TouchableOpacity>
                    <HugeiconsIcon icon={Settings01Icon} size={20} color="black" />
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <HugeiconsIcon icon={MessageQuestionIcon} size={20} color="#C19945" />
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
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => setSelectedFilter(item.name)}
                  >
                    <HugeiconsIcon
                      icon={item.icon}
                      size={20}
                      color={active ? "white" : "#777"}
                      strokeWidth={active ? 2.2 : 1.6}
                    />
                    <Text
                      style={[styles.filterText, active && styles.filterTextActive]}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        }
        renderItem={({ item }) =>
          isAll ? (
            <PotCard
              card={item}
              cardWidth={width - scale(32)} // full-width card with padding
              onOpenDetails={() => onOpenDetails(item)}
            />
          ) : (
            <VerticalPotCard
              item={{ ...item, img: item.images?.[0] }} // ensure it has 'img'
              onOpenDetails={() => onOpenDetails(item)}
            />
          )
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
screen: { flex: 1, backgroundColor: "#fff" },

headerRight: {
flexDirection: "row",
alignItems: "center",
gap: scale(15),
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
gap: scale(6),
backgroundColor: "#fff",
paddingVertical: verticalScale(4),
paddingHorizontal: scale(10),
borderRadius: moderateScale(23),
borderWidth: 1,
borderColor: "rgba(193, 153, 69, 0.3)",
marginRight: scale(6),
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

// CAROUSEL OUTER
carouselOuterNew: {
marginTop: verticalScale(3),
alignItems:"center",

},

// ================= CAROUSEL CARD =================
card: {
  backgroundColor: "#fff",
  borderRadius: moderateScale(20),
  // marginLeft: scale(18),        // REMOVE
  alignSelf: "center",            // ADD (centers the fixed-width card)
  overflow: "hidden",
  shadowColor: "rgba(193,153,69,0.3)",
  shadowRadius: 10,
  elevation: 5,
  borderWidth: 2,
  borderColor: "rgba(193,153,69,0.3)",
  gap: scale(4),
  marginBottom:moderateScale(20)
},


imageWrap: {
  height: verticalScale(150),
  overflow: "hidden",
  position: "relative",
  width: "100%",                  // ADD
},
cardImage: {
height: verticalScale(150),
width: "100%",
},

// TOP TAGS
topTags: {
flexDirection: "row",
position: "absolute",
justifyContent: "space-between",
top: scale(10),
left: scale(10),
zIndex: 10,
gap: scale(155),
},

badgeBlur: {
borderRadius: moderateScale(12),
overflow: "hidden",
marginRight: scale(6),
},

categoryBadge: {
backgroundColor: "rgba(0, 0, 0, 0.2)",
paddingVertical: verticalScale(3),
paddingHorizontal: scale(12),
borderRadius: moderateScale(12),
borderWidth: 0.5,
borderColor: "rgba(255,255,255,0.3)",
gap: scale(4),
shadowColor: "rgba(193,153,69,0.3)",
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 1,
shadowRadius: 8,
elevation: 4,
},

urgentBadge: {
backgroundColor: "rgba(213, 18, 18, 0.41)",
paddingVertical: verticalScale(3),
paddingHorizontal: scale(12),
borderRadius: moderateScale(12),
borderWidth: 0.5,
borderColor: "rgba(255,255,255,0.3)",
},

androidBadge: {
backgroundColor: "rgba(255,255,255,0.25)",
},

categoryBadgeText: {
color: "#FFFFFF",
fontSize: scale(10),
fontWeight: "600",
},

urgentBadgeText: {
color: "#FFFFFF",
fontSize: scale(10),
fontWeight: "600",
},

dotsWrap: {
position: "absolute",
bottom: verticalScale(12),
left: scale(12),
flexDirection: "row",
gap: scale(6),
},

dot: { width: scale(6), height: scale(6), borderRadius: scale(6) },
dotActive: { backgroundColor: "#111" },
dotInactive: { backgroundColor: "rgba(0,0,0,0.25)" },

badgesRight: {
position: "absolute",
bottom: verticalScale(0),
right: scale(10),
flexDirection: "row",
gap: scale(5), 
top:scale(150),
height:"17%",

},

peoplePill: {
backgroundColor: "#fff",
borderRadius: moderateScale(14),
borderWidth: 0.7,
borderColor: "#ddd",
paddingVertical: verticalScale(4),
paddingHorizontal: scale(12),
},

peopleText: {
color: "#333",
fontWeight: "600",
fontSize: RFValue(10),
},

// BODY
cardBody: {
  paddingHorizontal: scale(12),
  paddingVertical: verticalScale(8),
  width: "100%",                  // ADD (so content doesn't look shifted)
},

title: {
fontSize: RFValue(12),
fontWeight: "500",
color: "#000",
},
locationwraper: {
flexDirection: "row",
gap: scale(5),
},

location: {
fontSize: RFValue(11),
color: "#777",
// marginBottom: verticalScale(8),
flexDirection: "row",
alignItems: "center",
},

amountRow: {
flexDirection: "row",
justifyContent: "space-between",
width: "60%",
},
amountRowfilter: {
flexDirection: "row",
justifyContent: "space-between",
width: "90%",
},
raisedAmount: {
fontSize: RFValue(13),
fontWeight: "500",
color: '#000'
},

goalAmount: {
fontSize: RFValue(13),
fontWeight: "500",
color: '#000'
},

rowBetween: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  width: "100%",                  // ADD
  // marginTop: verticalScale(6),
},


progressOuter: {
  // width: scale(175),            // OPTIONAL: remove fixed width
  width: "220%",                  // ADD (works better with flex)
  height: verticalScale(6),
  backgroundColor: "rgba(193, 153, 69, 0.3)",
  borderRadius: scale(6),
},

progressInner: {
height: "100%",
backgroundColor: "#C19945",
borderRadius: scale(6),
},

progressLabel: {
marginTop: scale(3),
fontSize: RFValue(10),
color: "#C19945",
fontWeight: "500",
},

contributeBtn: {
  backgroundColor: "#2DAA38",
  paddingVertical: verticalScale(10),
  paddingHorizontal: scale(18),
  borderRadius: moderateScale(14),

  // position: "absolute",         // REMOVE
  // left: scale(200),             // REMOVE
  // bottom: scale(11),            // REMOVE

  marginLeft: "auto",             // ADD (pushes to right)
},

contributeText: {
fontSize: RFValue(10),
color: "white",
fontWeight: "800",
},

// ===================== VERTICAL CARDS =====================
vCard: {
flexDirection: "row",
padding: scale(10),
marginHorizontal: scale(12),
marginBottom: verticalScale(12),
shadowColor: "rgba(193, 153, 69, 1)",
// shadowOpacity: 0.06,
borderRadius:2,
elevation: 1.5,
height: verticalScale(130),
borderColor: "rgba(193, 153, 69, 1)",
// overflow:"hidden"
height:scale(200)
},

vLeftImgWrap: {
width: scale(95),
height: scale(100),
borderRadius: moderateScale(12),
overflow: "hidden",
marginRight: scale(10),
marginTop:moderateScale(10)
},

vLeftImg: {
width: "100%",
height: "100%",
},

vCategoryRow: {
flexDirection: "row",
alignItems: "center",
justifyContent: "space-between",
},

vCategoryBadge: {
backgroundColor: "rgba(0, 0, 0, 0.46)",
paddingHorizontal: scale(10),
paddingVertical: verticalScale(3),
borderRadius: moderateScale(12),
},

vCategoryText: {
fontSize: RFValue(10),
fontWeight: "500",
color: "white",
},

vVerifiedBadge: {
flexDirection: "row",
alignItems: "center",
backgroundColor: "white",
paddingHorizontal: scale(10),
paddingVertical: verticalScale(3),
borderRadius: moderateScale(12),
shadowColor: "rgba(193, 153, 69, 1)",
shadowOpacity: 0.06,
shadowRadius: 6,
elevation: 2,
borderColor: "rgba(193, 153, 69, 1)",
},

vVerifiedText: {
fontSize: RFValue(10),
fontWeight: "500",
color: "black",
},

verifiedBadge: {
flexDirection: "row",
alignItems: "center",
backgroundColor: "white",
paddingHorizontal: scale(10),
paddingVertical: verticalScale(3),
borderRadius: moderateScale(12),
shadowColor: "rgba(193, 153, 69, 1)",
shadowOpacity: 0.06,
shadowRadius: 6,
elevation: 2,
borderColor: "rgba(193, 153, 69, 0.3)",

borderWidth:2
// position:"absolute",
// top:20
},

verifiedText: {
fontSize: RFValue(10),
fontWeight: "500",
color: "#0896D0",
},

vTitle: {
fontSize: RFValue(11),
fontWeight: "500",
marginTop: verticalScale(4),
color:'#000'
},

vPeopleRow: {
flexDirection: "row",
alignItems: "center",
marginTop: verticalScale(118),
position: "absolute",
left: scale(-105),
gap: scale(8),
},

vPeopleIcon: { fontSize: RFValue(11) },

vPeopleText: {
marginLeft: scale(4),
fontSize: RFValue(10),
color: "#777",
marginTop: moderateScale(3),
},

vFollowBtn: {
right: 0,
backgroundColor: "#F6F6F6",
paddingHorizontal: scale(10),
paddingVertical: verticalScale(4),
borderRadius: moderateScale(12),
marginTop:scale(3)
},

vFollowText: {
fontSize: RFValue(10),
fontWeight: "700",
color: "#333",
},

vProgressOuter: {
width: "90%",
height: verticalScale(5),
backgroundColor: "#EDE7E4",
borderRadius: scale(5),
// marginTop: verticalScale(12),
},

vProgressInner: {
height: "100%",
backgroundColor: "#C19945",
borderRadius: scale(5),
},

vProgressLabel: {
marginTop: verticalScale(1),
fontSize: RFValue(10),
fontWeight: "700",
color: "#C19945",
},

vContributeBtn: {
backgroundColor: "#2DAA38",
paddingVertical: verticalScale(8),
paddingHorizontal: scale(20),
borderRadius: moderateScale(12),
marginTop: verticalScale(0),
height:"20%",
width:"50%",
left:scale(100)},

vContributeText: {
fontSize: RFValue(10),
color: "white",
fontWeight: "500",
},

sectionTitle: {
fontSize: RFValue(14),
fontWeight: "800",
color: "#111",
marginLeft: scale(16),
marginBottom: verticalScale(10),
},
verifyimg: {
width: scale(12),
height: scale(12),
resizeMode: "contain",
marginRight: scale(4),
},
});




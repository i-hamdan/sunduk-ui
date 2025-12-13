// GlobalPotsScreen.jsx
import React, { useRef, useState } from "react";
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
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  Settings01Icon,
 
} from "@hugeicons/core-free-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "@react-native-community/blur";

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

const { width } = Dimensions.get("window");

const CAROUSEL_CARDS = [
  {
    id: "c1",
    images: [Healtimg, Healtimg, Healtimg],
    category: "Medical",
    urgent: true,
    verified: true,
    people: 112,
    title:
      "My 4-year old is battling with a second relapse of cancer. We need your help to..",
    location: "Bhopal, India",
    raised: 5000,
    goal: 50000,
    progress: 10,
  },
  {
    id: "c2",
    images: [Healtimg, Healtimg],
    category: "Mosque",
    urgent: false,
    verified: true,
    people: 50,
    title: "Mosque construction provides peaceful space for worship...",
    location: "Indore, India",
    raised: 1000,
    goal: 5000,
    progress: 20,
  },
];

const FILTERS = ["All","Education", "Medical", "Animal", "Food & Hunger"];

const PotCard = ({ card, cardWidth }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const onMomentumScrollEnd = (e) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / cardWidth);
    setActiveIndex(index);
  };

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      <View style={styles.imageWrap}> 
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
        >
          {card.images.map((imgSrc, idx) => (
            <Image
              key={idx}
              source={imgSrc}
              style={[styles.cardImage, { width: cardWidth }]}
              resizeMode="cover"
            />
          ))}
        </ScrollView>

        <View style={styles.topTags}>
         <BlurView
  style={styles.topTags}
  blurType="light"
  blurAmount={12}
  reducedTransparencyFallbackColor="#ffffff90"
>
  <View style={styles.categoryBadge}>
    <Text style={styles.categoryBadgeText}>{card.category}</Text>
  </View>

  {card.urgent && (
    <View style={styles.urgentBadge}>
      <Text style={styles.urgentBadgeText}>Urgent</Text>
    </View>
  )}
</BlurView>


          {card.urgent && (
            <View style={styles.urgentBadge}>
              <Text style={styles.urgentBadgeText}>Urgent</Text>
            </View>
          )}
        </View>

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
            <View style={styles.verifiedPill}>
              <Text style={styles.verifiedText}>✔ Verified</Text>
            </View>
          )}
          <View style={styles.peoplePill}>
            <Text style={styles.peopleText}>👥 {card.people}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.title} numberOfLines={2}>
          {card.title}
        </Text>

        <Text style={styles.location}>📍 {card.location}</Text>

        <View style={styles.amountRow}>
          <Text style={styles.raisedAmount}><Text style={{color:"rgba(0, 0, 0, 0.4)",fontSize:RFValue(9)}}>AED</Text>{card.raised}</Text>
          <Text style={styles.goalAmount}><Text  style={{color:"rgba(0, 0, 0, 0.4)",fontSize:RFValue(9)}}>of AED</Text>{card.goal}</Text>
        </View>
<View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}>
<View style={{flexDirection:"column",}}>
  
        <View style={styles.progressOuter}>
          <View
            style={[
              styles.progressInner,
              { width: `${card.progress}%` },
            ]}
          />
        </View>
        <Text style={styles.progressLabel}>
          {card.progress}.0 % Complete
        </Text>
</View>
        <TouchableOpacity style={styles.contributeBtn}>
          <Text style={styles.contributeText}>Contribute</Text>
        </TouchableOpacity>
      </View>
    </View>
    </View>
  );
};

const GlobalPotsScreen = () => {
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const cardWidth = Math.round(width * 0.86);

  return (
    <SafeAreaView style={styles.screen}>
    <View style={styles.header}>
                  <Text style={styles.headertitle}>Global Pots</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: scale(20) }}>
                    <TouchableOpacity>
                      <HugeiconsIcon icon={Settings01Icon} size={moderateScale(20)} />
                    </TouchableOpacity>
                    <TouchableOpacity>
                      <HugeiconsIcon
                        icon={MessageQuestionIcon}
                        size={moderateScale(20)}
                        color="rgba(193, 153, 69, 0.8)"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

  <View style={styles.filterCarouselBlock}>
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.catContainer}
  >
    {FILTERS.map((f) => {
      const active = selectedFilter === f;
      return (
        <TouchableOpacity
          key={f}
          style={[styles.filterChipNew, active && styles.filterChipNewActive]}
          onPress={() => setSelectedFilter(f)}
        >
          <Text
            style={[styles.filterTextNew, active && styles.filterTextNewActive]}
          >
            {f}
          </Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>

  {/* Carousel below filters */}
  <View style={styles.carouselOuterNew}>
    <FlatList
      data={CAROUSEL_CARDS}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardWidth + scale(16)}
      decelerationRate="fast"
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingHorizontal: scale(16) }}
      renderItem={({ item }) => (
        <PotCard card={item} cardWidth={cardWidth} />
      )}
    />
  </View>
</View>


      {/* <ScrollView style={styles.listWrap} showsVerticalScrollIndicator={false}>
        {CAROUSEL_CARDS.map((c) => (
          <View key={c.id} style={styles.smallCardWrap}>
            <Image source={c.images[0]} style={styles.smallCardImage} />

            <View style={styles.smallCardBody}>
              <Text style={styles.smallCategory}>{c.category}</Text>
              <Text style={styles.smallTitle} numberOfLines={2}>
                {c.title}
              </Text>

              <View style={styles.smallRow}>
                <Text style={styles.smallRaised}>AED {c.raised}</Text>
                <TouchableOpacity style={styles.smallContribute}>
                  <Text style={styles.smallContributeText}>
                    Contribute
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView> */}
    </SafeAreaView>
  );
};

export default GlobalPotsScreen;

/* =================== CLEAN & FIXED STYLES =================== */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fff",
  },

  /* ===== HEADER ===== */
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    marginBottom: verticalScale(10),
    marginTop: Platform.OS === "ios" ? verticalScale(5) : verticalScale(0),
    backgroundColor: "#fff",

    ...Platform.select({
      ios: {
        shadowColor: "gray",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 6,
      },
    }),
  },

  headertitle: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
  },

  /* ===== FILTER CHIPS ===== */

  filterCarouselBlock: {
    marginTop: verticalScale(8),
  },

  catContainer: {
    paddingLeft: scale(16),
    paddingRight: scale(8),
    marginVertical: scale(2),
  },

  filterChipNew: {
    backgroundColor: "#F4F4F4",
    paddingVertical: verticalScale(5),
    paddingHorizontal: scale(12),
    borderRadius: moderateScale(18),
    marginRight: scale(10),
    borderWidth: 1,
    borderColor: "#eee",
  },

  filterChipNewActive: {
    backgroundColor: "#FFF3D8",
    borderColor: "#C19845",
  },

  filterTextNew: {
    color: "#555",
    fontSize: RFValue(12),
    fontWeight: "500",
  },

  filterTextNewActive: {
    color: "#C19845",
    fontWeight: "700",
  },

  /* ===== CAROUSEL ===== */
  carouselOuterNew: {
    marginTop: verticalScale(10),
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(14),
    marginRight: scale(16),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },

  imageWrap: {
    position: "relative",
    height: verticalScale(130),
  },

  cardImage: {
    height: verticalScale(130),
  },

  /* TOP BADGES (CATEGORY + URGENT) */
  topTags: {
    position: "absolute",
    top: verticalScale(12),
    left: scale(12),
    right: scale(12),
    flexDirection: "row",
    justifyContent: "space-between",
  },

  categoryBadge: {
    backgroundColor: "rgba(230,240,255,0.95)",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(12),
  },

  categoryBadgeText: {
    color: "#2F6BE6",
    fontWeight: "600",
    fontSize: RFValue(10),
  },

  urgentBadge: {
    backgroundColor: "rgba(245,150,150,0.95)",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(12),
  },

  urgentBadgeText: {
    color: "#7C1A1A",
    fontWeight: "700",
    fontSize: RFValue(10),
  },

  /* DOTS */
  dotsWrap: {
    position: "absolute",
    left: scale(12),
    bottom: verticalScale(12),
    flexDirection: "row",
    gap: scale(6),
    alignItems: "center",
  },

  dot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(6),
  },
  dotActive: { backgroundColor: "#111" },
  dotInactive: { backgroundColor: "rgba(0,0,0,0.18)" },

  /* RIGHT BADGES */
  badgesRight: {
    position: "absolute",
    right: scale(12),
    bottom: verticalScale(10),
    alignItems: "flex-end",
  },

  verifiedPill: {
    backgroundColor: "#E8F7FF",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(6),
  },

  verifiedText: {
    color: "#0B74D8",
    fontWeight: "700",
    fontSize: RFValue(10),
  },

  peoplePill: {
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(16),
    borderWidth: 0.6,
    borderColor: "#ddd",
  },

  peopleText: {
    color: "#333",
    fontWeight: "600",
    fontSize: RFValue(10),
  },

  /* CARD BODY */
  cardBody: {
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(3),
  },

  title: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#111",
    marginBottom: verticalScale(3),
  },

  location: {
    fontSize: RFValue(11),
    color: "#777",
    marginBottom: verticalScale(3),
  },

  amountRow: {
    flexDirection: "row",
    gap: scale(12),
    alignItems: "center",
  },

  raisedAmount: {
    fontSize: RFValue(14),
    color: "black",
  },

  goalAmount: {
    fontSize: RFValue(14),
    color: "black",
  },

  /* PROGRESS BAR */
  progressOuter: {
    height: verticalScale(6),
    backgroundColor: "#F0EDEB",
    borderRadius: scale(6),
    width: "180%",
  },

  progressInner: {
    height: "100%",
    backgroundColor: "#C19945",
    borderRadius: scale(6),
  },

  progressLabel: {
    color: "#C19945",
    fontWeight: "600",
    fontSize: RFValue(10),
  },

  contributeBtn: {
    backgroundColor: "rgba(10, 128, 14, 0.76)",
    paddingVertical: verticalScale(9),
    paddingHorizontal: scale(11),
    borderRadius: moderateScale(10),
  },

  contributeText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: RFValue(9),
  },
});

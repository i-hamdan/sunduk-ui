// src/screens/PotInvestScreen.jsx
import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  TouchableWithoutFeedback,
  Pressable,
  Animated,
  Easing,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  MoreVerticalIcon,
  AutoConversationsIcon,
  InformationCircleIcon,
  ArrowDown02Icon,
  ArrowUp02Icon,
  CheckmarkCircle01Icon,
} from "@hugeicons/core-free-icons";

import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { ProgressBar } from "react-native-paper";
import { BlurView } from "@react-native-community/blur";
const { width } = Dimensions.get("window");
import PieChart from "react-native-pie-chart";
import { SafeAreaView } from "react-native-safe-area-context";
import CancelInvestmentModal from "./CancelInvestmentModal";
import InvestmentLineChart from "../InvestmentLineChart";

import investimg from "../../assets/investimg.png";
import bankimg from "../../assets/addpotimages/Bank.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import cancleimg from "../../assets/cancelinvest.png"; // your cancel image

const screenWidth = Dimensions.get("window").width;

const SECTIONS = ["summary", "pie", "annual", "trends"];

const PotInvestScreen = ({ navigation, route }) => {
  const { pot, selectedRisk, riskId, expectedReturn, range } = route?.params ?? {};

  // refs / state
  const scrollRef = useRef(null);
  const [showProjectedReturn, setShowProjectedReturn] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [active, setActive] = useState(null);

  // indicator that user has withdrawn (controls overlays & UI)
  const [blurEnabled, setBlurEnabled] = useState(false);

  // tooltip + investmentData for Invest Amount CTA
  const [showNotInvestedTooltip, setShowNotInvestedTooltip] = useState(false);
  // fallback investmentData: prefer expectedReturn from route, fallback to 5%
  const investmentData = { returnRate: 10 };

  useEffect(() => {
    // When blur is disabled ensure overlay pointer events don't block anything.
    if (!blurEnabled) {
      setOverlayPointerEvents({
        summary: "none",
        pie: "none",
        annual: "none",
        trends: "none",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blurEnabled]);

  // fallback pot values
  const potSaved = Number(pot?.saved ?? 8000);
  const potGoal = Number(pot?.goal ?? 12000);
  const potProgress = potGoal ? potSaved / potGoal : 0;

  // animation timing
  const ANIM_DURATION = 600; // 0.6s
  const UNBLUR_DURATION_MS = 6000; // 6 seconds (temporary interactive period after long press)

  // For each section, keep animated values and timer refs and pointer-event state
  const overlayProgressMap = useRef(
    SECTIONS.reduce((acc, s) => {
      acc[s] = new Animated.Value(1); // 1 = closed (blur visible); 0 = open (unblur)
      return acc;
    }, {})
  ).current;

  const imageOpacityMap = useRef(
    SECTIONS.reduce((acc, s) => {
      acc[s] = new Animated.Value(1);
      return acc;
    }, {})
  ).current;

  // pointerEvents state for each section's overlay:
  // when overlay is "open" (unblurred) we set pointerEvents to 'none' so underlying controls are interactive.
  const [overlayPointerEvents, setOverlayPointerEvents] = useState(
    SECTIONS.reduce((acc, s) => {
      acc[s] = "box-only"; // when blurEnabled turns true we will flip as needed
      return acc;
    }, {})
  );

  // timers to restore blur per section
  const restoreTimerRefs = useRef(
    SECTIONS.reduce((acc, s) => {
      acc[s] = null;
      return acc;
    }, {})
  ).current;

  // chart data
  const chartData = [
    { value: 15, color: "#F91E4A" },
    { value: 35, color: "#37B5EF" },
    { value: 50, color: "#9400BD" },
  ];

  // menu items
  const menuItems = [
    { id: 1, title: "Sharia Insights" },
    { id: 2, title: "Risk Insights" },
    { id: 3, title: "Cancel Invest" },
  ];

  // helpers: animate open / close for a given section
  const animateOpenSection = (section, duration = ANIM_DURATION) => {
    // if blur not enabled (i.e. not after withdraw), don't animate/ show overlay
    if (!blurEnabled) return;

    Animated.parallel([
      Animated.timing(overlayProgressMap[section], {
        toValue: 0,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(imageOpacityMap[section], {
        toValue: 0,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      // disable overlay pointerEvents so touches go to underlying content
      setOverlayPointerEvents((prev) => ({ ...prev, [section]: "none" }));
    });
  };

  const animateCloseSection = (section, duration = ANIM_DURATION) => {
    // ensure overlay blocks touches when closing
    setOverlayPointerEvents((prev) => ({ ...prev, [section]: "box-only" }));

    Animated.parallel([
      Animated.timing(overlayProgressMap[section], {
        toValue: 1,
        duration,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(imageOpacityMap[section], {
        toValue: 1,
        duration,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const triggerTemporaryUnblurSection = (section) => {
    // if blur not enabled, do nothing (we only show overlays after withdraw)
    if (!blurEnabled) return;

    // clear existing timer for this section
    if (restoreTimerRefs[section]) {
      clearTimeout(restoreTimerRefs[section]);
      restoreTimerRefs[section] = null;
    }

    // animate open (unblur) and allow touches through
    animateOpenSection(section);

    // set timer to restore after UNBLUR_DURATION_MS
    restoreTimerRefs[section] = setTimeout(() => {
      animateCloseSection(section);
      restoreTimerRefs[section] = null;
    }, UNBLUR_DURATION_MS);
  };

  // When user confirms withdraw from CancelInvestmentModal:
  // - enable blur across all sections
  // - ensure all overlays are closed (visible)
  const handleConfirmWithdraw = () => {
    // clear all timers first
    SECTIONS.forEach((s) => {
      if (restoreTimerRefs[s]) {
        clearTimeout(restoreTimerRefs[s]);
        restoreTimerRefs[s] = null;
      }
    });

    // enable blur (this makes overlays render)
    setBlurEnabled(true);

    // ensure overlays are closed and pointerEvents are blocking
    SECTIONS.forEach((s) => {
      // set pointer events to block immediately
      setOverlayPointerEvents((prev) => ({ ...prev, [s]: "box-only" }));
      // animate close (toValue:1)
      Animated.parallel([
        Animated.timing(overlayProgressMap[s], {
          toValue: 1,
          duration: ANIM_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(imageOpacityMap[s], {
          toValue: 1,
          duration: ANIM_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });

    setCancelModalVisible(false);
    console.log("Withdraw confirmed. Blur enabled across sections.");
  };

  // cleanup timers on unmount
  useEffect(() => {
    return () => {
      SECTIONS.forEach((s) => {
        if (restoreTimerRefs[s]) {
          clearTimeout(restoreTimerRefs[s]);
          restoreTimerRefs[s] = null;
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Interpolations generator for a section
  const overlayInterpolations = (section) => {
    const rotateY = overlayProgressMap[section].interpolate({
      inputRange: [0, 1],
      outputRange: ["180deg", "0deg"],
    });
    const opacity = overlayProgressMap[section].interpolate({
      inputRange: [0, 1],
      outputRange: [0.0, 0.88],
    });
    const translateX = overlayProgressMap[section].interpolate({
      inputRange: [0, 1],
      outputRange: [-10, 0],
    });
    return { rotateY, opacity, translateX };
  };

  // Helper overlay component (section-scoped)
  const SectionOverlay = ({ section, style }) => {
    // if blur isn't enabled yet, don't render overlay (so no black screen or blocking)
    if (!blurEnabled) return null;

    const { rotateY, opacity, translateX } = overlayInterpolations(section);

    return (
      <Animated.View
        pointerEvents={overlayPointerEvents[section]}
        style={[
          styles.overlayChart,
          style,
          {
            opacity: opacity,
            transform: [{ perspective: 1000 }, { rotateY }, { translateX }],
            // keep overlays on top
            zIndex: 50,
          },
        ]}
      >
        {/* blur background (animated wrapper) */}
   <BlurView
  style={StyleSheet.absoluteFill}
  blurType="light"
  blurAmount={0.7}  //  very light blur
  reducedTransparencyFallbackColor="white"
/>

<Animated.View
  style={[
    StyleSheet.absoluteFill,
    {
      backgroundColor: "rgba(255,255,255,0.04)", //  very faint overlay
      opacity: opacity.interpolate({
        inputRange: [0, 1],
        outputRange: [0.0, 0.20], //  faint blur only
      }),
    },
  ]}
/>


        {/* cancel image */}
    <Animated.Image
  source={cancleimg}
  style={[
    styles.cancelImg,
    {
      opacity: imageOpacityMap[section].interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.45]   //  Cancel image ko soft transparent banaya
      })
    }
  ]}
  resizeMode="contain"
/>

      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} />
        </TouchableOpacity>

        <Text style={styles.title}>Pot Invest</Text>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />

          <TouchableOpacity style={{ marginLeft: scale(12) }} onPress={() => setMenuVisible(true)}>
            <HugeiconsIcon icon={MoreVerticalIcon} size={24} color="black" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Menu overlay */}
      {menuVisible && (
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.menuWrapper}>
                {menuItems.map((item) => {
                  const isAct = active === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.menuItem}
                      onPress={() => {
                        setActive(item.id);
                        setMenuVisible(false);
                        if (item.title === "Cancel Invest") {
                          setCancelModalVisible(true);
                        }
                      }}
                    >
                      <View style={[styles.dot, { backgroundColor: isAct ? "#C7A348" : "black" }]} />
                      <Text style={[styles.menuText, { color: isAct ? "#C7A348" : "black" }]}>{item.title}</Text>
                      <View style={styles.rightDot} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      )}

      <CancelInvestmentModal
        visible={cancelModalVisible}
        onClose={() => setCancelModalVisible(false)}
        onWithdraw={handleConfirmWithdraw}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: verticalScale(90) }}>
        {/* Insight cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ alignItems: "center" }}>
                <Text style={styles.cardTitle}>Sharia Insights</Text>
                <Text style={styles.cardSubtitle}>Grow The Halal Way</Text>
              </View>

              <TouchableOpacity style={{ marginTop: scale(8) }}>
                <Text style={styles.viewAllCardText}>View All</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ alignItems: "center" }}>
                <Text style={styles.cardTitle}>Risk Insights</Text>
                <Text style={styles.cardSubtitle}>Know. Invest. Grow.</Text>
              </View>

              <TouchableOpacity style={{ marginTop: scale(8) }}>
                <Text style={styles.viewAllCardText}>View All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Top summary cards */}
        <View style={styles.topCardsRow}>
          <TouchableOpacity style={styles.potCardContainer} activeOpacity={0.9}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View style={styles.iconWrapper}>
                  <Image source={typeof pot?.img === "string" ? { uri: pot.img } : pot?.img ?? emergencyimg} style={styles.potImage} />
                </View>

                <View style={{ marginLeft: scale(5), flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {/* If user has withdrawn (blurEnabled true) show "No Investment", else show risk */}
                    <View style={{ width: scale(6), height: scale(6), borderRadius: 10, backgroundColor: blurEnabled ? "rgba(193, 153, 69, 1)" : "rgba(253,159,71,1)", marginRight: scale(4), marginBottom: scale(2) }} />
                    <Text style={{ fontSize: RFValue(9), color: blurEnabled ? "rgba(193, 153, 69, 1)" : "rgba(253,159,71,1)", fontWeight: "500" }}>
                      {blurEnabled ? "No Investment" : (selectedRisk ?? "—")}
                    </Text>
                  </View>
                  <Text style={styles.potTitle} numberOfLines={1} ellipsizeMode="tail">{pot?.name ?? "Emergency"}</Text>
                </View>
              </View>
            </View>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: verticalScale(10) }}>
              <Text style={styles.potAmount}><Text style={styles.potCurrency}>AED </Text>{Number(potSaved).toLocaleString()}</Text>
              <Text style={styles.potGoal}><Text style={styles.potOfText}>of AED </Text>{Number(potGoal).toLocaleString()}</Text>
            </View>

            <ProgressBar progress={Math.min(Math.max(potProgress, 0), 1)} color="#C7A348" style={styles.progress} />
            <Text style={styles.progressText}>{(potProgress * 100).toFixed(1)}% Complete</Text>
          </TouchableOpacity>

          {/* Net Profit & Loss summary card (overlay applied only after withdraw is confirmed) */}
          <View style={styles.summaryCard}>
            <View style={{ flexDirection: "row", gap: scale(5), alignItems: "center" }}>
              <View style={styles.cardIconGreen}>
                <HugeiconsIcon icon={AutoConversationsIcon} size={34} color="rgba(10, 128, 14, 1)" strokeWidth={1.5} />
              </View>
              <Text style={styles.summaryTitle}>Net Profit & Loss</Text>
            </View>
            <Text style={[styles.summaryValue, { color: "black" }]}><Text style={{ color: "rgba(0,0,0,0.5)", fontSize: scale(9) }}>AED</Text> 0(0%)</Text>
            <Text style={styles.summarySub}>{blurEnabled ? "Last time we invest" : "Last Month"}</Text>
            <Text style={{ color: "#C7A348" }}><Text style={{ color: "rgba(0,0,0,0.5)", fontSize: scale(8), fontWeight: "500" }}>AED </Text>8000</Text>

            {/* SUMMARY overlay: only rendered when blurEnabled=true.
                long-press triggers temporary unblur for this section only */}
          <Pressable
  style={StyleSheet.absoluteFill}
  onLongPress={() => triggerTemporaryUnblurSection("summary")}
  delayLongPress={0}   // Always keep this small!
>
  <SectionOverlay section="summary" />
</Pressable>
 
          </View>
        </View>

        {/* Portfolio */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Portfolio</Text>

            {/* Replace Change Risk with Invest Amount CTA when user has withdrawn (blurEnabled true) */}
            {!blurEnabled ? (
              <TouchableOpacity
                onPress={() => {
                  if (scrollRef.current) {
                    const nextIndex = showProjectedReturn ? 0 : 1;
                    scrollRef.current.scrollTo({ x: nextIndex * screenWidth, animated: true });
                    setShowProjectedReturn(!showProjectedReturn);
                  }
                }}
                style={{ borderWidth: 1, borderColor: "#C7A348", paddingHorizontal: scale(12), paddingVertical: scale(7), borderRadius: scale(10) }}
              >
                <Text style={styles.manageText}>Change Risk</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.investButton}
                activeOpacity={0.8}
                onPress={() => {
  //  Turn off blur fully so RiskLevel screen does not get blocked
  SECTIONS.forEach(s => {
    if (restoreTimerRefs[s]) {
      clearTimeout(restoreTimerRefs[s]);
      restoreTimerRefs[s] = null;
    }
  });

  setBlurEnabled(false);

  navigation.navigate("RiskLevel", { pot });
}}

              >
                <View style={styles.investTextContainer}>
                  <View style={styles.underlineWrapper}>
                    <Text style={styles.investAmountText}>Invest Amount</Text>
                    <View style={styles.textUnderline} />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.investReturnText}>Get {investmentData.returnRate}% return</Text>
                    <TouchableOpacity
                      style={{ marginLeft: 4 }}
                      onPress={() => setShowNotInvestedTooltip(!showNotInvestedTooltip)}
                      activeOpacity={0.7}
                    >
                      <HugeiconsIcon
                        icon={InformationCircleIcon}
                        size={14}
                        color='#00000075'
                        strokeWidth={2}
                      />
                    </TouchableOpacity>
                    {showNotInvestedTooltip && (
                      <View style={styles.tooltipWrapper}>
                        <View style={styles.tooltipBox}>
                          <Text style={styles.tooltipText}>
                            Returns shown are indicative and based on high-risk investment options. Actual returns may vary.
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView ref={scrollRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => { const pageIndex = Math.round(e.nativeEvent.contentOffset.x / screenWidth); setShowProjectedReturn(pageIndex === 1); }}>
            <View style={{ flexDirection: "row", gap: scale(1) }}>
              {/* Pie Chart Card */}
            <View style={[styles.pieSection, { width: screenWidth - scale(32), borderRadius: scale(10) }]}>

  {/* Period text when withdrawn */}
  

  <View style={styles.chartRow}>
    <View style={styles.pieWrapper}>
      <PieChart series={chartData} widthAndHeight={130} cover={0.7} padAngle={0.02} />
      <View style={styles.centerLabel}>
        <Text style={styles.centerAED}>AED <Text style={styles.centerValue}>{potSaved.toLocaleString()}</Text></Text>
        <Text style={styles.centerReturn}>Current Value</Text>
      </View>
    </View>

    <View style={styles.legendContainer}>
      {blurEnabled && (
    <View style={styles.periodWrapper}>
      <Text style={styles.periodText}>
        Period : <Text style={styles.periodBold}>01 May 2025</Text> to <Text style={styles.periodBold}>01 June 2025</Text>
      </Text>
    </View>
  )}
      <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#9400BD" }]} /><Text style={styles.legendText}>Large Corp Funds – 50%</Text></View>
      <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} /><Text style={styles.legendText}>Diversified Funds – 35%</Text></View>
      <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} /><Text style={styles.legendText}>Debt Funds – 15%</Text></View>
    </View>
  </View>

  <View style={{ position: "absolute", right: scale(10), bottom: scale(10) }}>
    <HugeiconsIcon icon={InformationCircleIcon} size={24} color="#000000" strokeWidth={1.5} />
  </View>

  {blurEnabled && (
    <Pressable
      style={StyleSheet.absoluteFill}
      onLongPress={() => triggerTemporaryUnblurSection("pie")}
      delayLongPress={0}
      pointerEvents={overlayPointerEvents["pie"] === "none" ? "none" : "auto"}
    >
      <SectionOverlay section="pie" />
    </Pressable>
  )}
</View>


              {/* Projected Annual Return Card */}
              <View style={[styles.annualSection, { paddingVertical: scale(1), borderRadius: scale(10), overflow: "hidden" }]}>
                <View style={styles.annualchartrow}>
                  <View style={{ flex: 1 }}>
                    <LineChart
                      data={{ labels: ["", "", "", ""], datasets: [{ data: [100, 20000, 10000, 5000, 12000, 15000] }] }}
                      width={screenWidth / 2.4}
                      height={verticalScale(120)}
                      chartConfig={{ ...chartConfigLine, propsForBackgroundLines: { stroke: "transparent" }, color: () => "#C7A348", labelColor: () => "transparent" }}
                      withShadow={false}
                      withDots={false}
                      withInnerLines={false}
                      withOuterLines={false}
                      withVerticalLabels={false}
                      withHorizontalLabels={false}
                      bezier
                      style={{ borderRadius: moderateScale(12), marginTop: scale(10), alignSelf: "center" }}
                    />
                  </View>

                  <View style={{ justifyContent: "center", alignItems: "flex-start", flex: 1, paddingLeft: scale(40) }}>
                    <Text style={{ fontSize: moderateScale(11), color: "#000", fontWeight: "500", marginBottom: scale(5) }}>Projected Annual Return</Text>
                    <Text style={{ color: "#0A800E", fontWeight: "700", fontSize: moderateScale(20), marginBottom: scale(4) }}>+32.67%</Text>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <HugeiconsIcon icon={CheckmarkCircle01Icon} size={20} color="#0A800E" strokeWidth={1.5} style={{ marginRight: 4 }} />
                      <Text style={{ color: "rgba(0,0,0,0.5)", fontSize: moderateScale(11) }}>2 Hour Ago</Text>
                    </View>
                  </View>
                </View>

                <View style={{ marginTop: scale(6), position: "absolute", right: scale(10), bottom: scale(10) }}>
                  <HugeiconsIcon icon={InformationCircleIcon} size={24} color="#000" strokeWidth={1.5} />
                </View>

                {/* ANNUAL overlay */}
                {blurEnabled && (
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onLongPress={() => triggerTemporaryUnblurSection("annual")}
                    delayLongPress={0}
                    pointerEvents={overlayPointerEvents["annual"] === "none" ? "none" : "auto"}
                  >
                    <SectionOverlay section="annual" />
                  </Pressable>
                )}

              </View>
            </View>
          </ScrollView>
        </View>

        {/* Investment & Withdrawal Trends */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Investment & Withdrawal Trends</Text>
          <Text style={styles.subLabel}>{blurEnabled ? "Last time we invest " : "Last Month " }<Text style={{ color: "rgba(10,128,14,1)", fontWeight: "500" }}><Text style={{ color: "black", fontSize: scale(9) }}>AED</Text> +8000</Text></Text>

          <View style={styles.performanceCard}>
            <View style={styles.chartWrapper}>
              <InvestmentLineChart />
            </View>

            {/* overlay for the last-month chart area */}
            {blurEnabled && (
              <Pressable
                style={StyleSheet.absoluteFill}
                onLongPress={() => triggerTemporaryUnblurSection("trends")}
                delayLongPress={0}
                pointerEvents={overlayPointerEvents["trends"] === "none" ? "none" : "auto"}
              >
                <SectionOverlay section="trends" />
              </Pressable>
            )}

          </View>
        </View>

        {/* Investment History */}
        <View style={{ paddingHorizontal: scale(15), marginTop: verticalScale(20) }}>
          <Text style={{ fontSize: RFValue(14), fontWeight: "500", color: "black", marginBottom: verticalScale(10) }}>Investment History</Text>

          {[
            { id: "1", investedtype: "medium", type: "CREDIT", name: "invested", date: "2025-10-05", amount: "1000", fromIcon: investimg, toIcon: emergencyimg, toname: "emergency" },
            { id: "2", type: "DEBIT", name: "Bank", date: "2025-09-15", amount: "500", fromIcon: bankimg, toIcon: emergencyimg, toname: "emergency" },
          ].map((item, index) => {
            const isCredit = item.type === "CREDIT";
            const isMedium = item.investedtype === "medium";
            return (
              <View key={index} style={[styles.historyCard, isMedium && { borderColor: "rgba(253,159,71,1)" }]}>
                <View style={[styles.leftIconWrapper, isMedium && { backgroundColor: "transparent", borderColor: "rgba(253,159,71,1)" }]}>
                  <Image source={item.fromIcon} style={styles.icon} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.description}>{isCredit ? "Received From" : "Paid To"}</Text>
                  <Text style={{ fontWeight: "500", fontSize: RFValue(12), color: "#333" }}>{item.name}</Text>
                  <Text style={styles.date}>{item.date}</Text>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  {isMedium && (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <View style={{ width: scale(8), height: scale(8), borderRadius: 10, backgroundColor: "rgba(253,159,71,1)", marginRight: scale(4), marginBottom: scale(3) }} />
                      <Text style={{ fontSize: RFValue(11), color: "rgba(253,159,71,1)", fontWeight: "600" }}>Medium</Text>
                    </View>
                  )}
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.amount}><Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text> {item.amount}</Text>
                    <HugeiconsIcon icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon} size={scale(16)} color={isCredit ? "green" : "red"} />
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                    <Text style={{ fontSize: RFValue(10), color: "rgba(0,0,0,0.46)", fontWeight: "600", marginRight: 4 }}>{item.toname}</Text>
                    <Image source={item.toIcon} style={{ width: scale(24), height: scale(24) }} />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.withdrawButton}>
          <Text style={styles.withdrawButtonText}>Send Money</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.depositButton}>
          <Text style={styles.depositButtonText}>Add Money</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default PotInvestScreen;

// ===== Chart Config =====
const chartConfig = {
  color: (opacity = 1) => `rgba(26, 255, 146, ${opacity})`,
  labelColor: (opacity = 1) => ` rgba(0,0,0, ${opacity})`,
};

const chartConfigLine = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  color: () => "#F4B400",
  strokeWidth: 2,
  decimalPlaces: 0,
  labelColor: () => "#999",
};

// ===== Styles =====
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },

  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(9),
    ...Platform.select({
      ios: { zIndex: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 1 },
      android: { elevation: 3 },
    }),
  },
  title: { fontSize: RFValue(20), fontWeight: "500", color: "#C19945" },

  scrollContainer: { paddingHorizontal: scale(8), paddingVertical: verticalScale(15) },
  card: { width: scale(230), height: verticalScale(55), backgroundColor: "#fff", borderRadius: moderateScale(14), marginRight: scale(12), paddingHorizontal: scale(14), paddingVertical: verticalScale(10), justifyContent: "center", borderWidth: 1, borderColor: "#C199451A" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: RFValue(16), fontWeight: "500", color: "#000" },
  cardSubtitle: { fontSize: RFValue(9), color: "#00000075", fontWeight: "400" },
  viewAllCardText: { color: "#C19945", fontSize: RFValue(9), fontWeight: "600" },

  topCardsRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: scale(12), marginTop: verticalScale(2) },

  potCardContainer: { flex: 1, padding: moderateScale(8), borderRadius: moderateScale(12), marginHorizontal: scale(4), borderWidth: 1, borderColor: "rgba(193,153,69,0.1)", backgroundColor: "#FFF", minWidth: scale(50), elevation: 3 },
  iconWrapper: { width: width / 6 - scale(14), height: width / 6 - scale(14), alignItems: "center", justifyContent: "center", borderRadius: 60, borderWidth: 1, borderColor: "rgba(199,163,72,0.5)" },
  potImage: { width: scale(35), height: scale(35), marginBottom: verticalScale(2) },

  potTitle: { fontSize: RFValue(12), fontWeight: "500", color: "black" },
  potAmount: { fontSize: RFValue(12), color: "#000" },
  potCurrency: { fontSize: RFValue(8), fontWeight: "500", color: "rgba(0,0,0,0.5)" },
  potGoal: { fontSize: RFValue(12), fontWeight: "400", color: "black" },
  potOfText: { fontSize: RFValue(8), color: "rgba(0,0,0,0.5)" },

  progress: { borderRadius: 5, height: scale(6), marginTop: verticalScale(8), backgroundColor: "rgba(193,153,69,0.18)" },
  progressText: { fontSize: RFValue(10), color: "#C7A348", marginTop: verticalScale(6) },

  summaryCard: { flex: 1, padding: moderateScale(8), borderRadius: moderateScale(12), marginHorizontal: scale(4), borderWidth: 1, borderColor: "rgba(193,153,69,0.1)", backgroundColor: "#FFF", minWidth: scale(50), elevation: 3, overflow: "hidden" },
  cardIconGreen: { width: width / 7 - scale(10), height: width / 7 - scale(10), alignItems: "center", justifyContent: "center", borderRadius: 60, borderWidth: 1, borderColor: "rgba(199,163,72,0.5)" },
  summaryTitle: { fontSize: moderateScale(13), color: "#555", marginTop: verticalScale(5), fontWeight: "500" },
  summaryValue: { fontSize: moderateScale(12), color: "rgba(0,0,0,0.5)", marginBottom: scale(8), marginTop: scale(16) },
  summarySub: { fontSize: moderateScale(11), color: "#999" },

  section: { marginTop: verticalScale(20), paddingHorizontal: scale(16) },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: moderateScale(17), color: "#000", fontWeight: "500" },
  manageText: { color: "#C7A348", fontSize: moderateScale(13), fontWeight: "500" },
  subLabel: { color: "black", marginBottom: verticalScale(8), fontWeight: "500", fontSize: scale(14) },

  performanceCard: { backgroundColor: "white", borderRadius: 12, paddingTop: scale(10), paddingRight: scale(12), borderWidth: 1, borderColor: "rgba(193,153,69,0.15)" },
  chartWrapper: { alignItems: "center", justifyContent: "center", paddingRight: scale(10), width: "100%" },

  historyCard: { flexDirection: "row", backgroundColor: "white", borderRadius: scale(12), padding: scale(12), marginBottom: verticalScale(12), alignItems: "center", borderColor: "rgba(193,153,69,0.3)", borderWidth: 1 },
  description: { fontSize: RFValue(12), color: "rgba(0,0,0,0.46)" },
  leftIconWrapper: { width: scale(48), height: scale(48), borderRadius: scale(48), backgroundColor: "rgba(193,153,69,0.3)", justifyContent: "center", alignItems: "center", marginRight: scale(12), borderWidth: 1, borderColor: "rgba(193,153,69,0.3)" },
  date: { fontSize: RFValue(10), color: "gray", marginTop: 2 },
  amount: { fontSize: RFValue(13), fontWeight: "600", color: "#000" },

  buttonRow: { position: "absolute", bottom: 0, flexDirection: "row", justifyContent: "space-between", width: "100%", padding: scale(20), backgroundColor: "#FFF", gap: scale(12), paddingHorizontal: scale(23) },
  withdrawButton: { flex: 1, borderWidth: 1, borderColor: "red", borderRadius: 8, paddingVertical: verticalScale(8), alignItems: "center" },
  withdrawButtonText: { color: "red", fontWeight: "500" },
  depositButton: { flex: 1, backgroundColor: "green", borderRadius: 8, paddingVertical: verticalScale(9), alignItems: "center" },
  depositButtonText: { color: "#fff", fontWeight: "500" },

  pieSection: { marginTop: verticalScale(12), alignItems: "center", width: "49%", paddingVertical: scale(20), borderWidth: 2, borderColor: "rgba(193,153,69,0.1)", backgroundColor: "white", elevation: 2 },
  annualSection: { marginTop: verticalScale(12), alignItems: "center", width: "48.5%", borderWidth: 3, borderColor: "rgba(193,153,69,0.1)", overflow: "hidden" },
  chartRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  annualchartrow: { flexDirection: "row", justifyContent: "flex-start", alignItems: "center", paddingHorizontal: scale(12), marginRight: scale(30) },

  pieWrapper: { position: "relative", justifyContent: "center", alignItems: "center", marginRight: scale(20), marginBottom: scale(10) },
  centerLabel: { position: "absolute", justifyContent: "center", alignItems: "center", marginTop: scale(2) },
  centerAED: { fontSize: RFValue(5), color: "black" },
  centerValue: { fontSize: RFValue(8), fontWeight: "600", color: "#000" },
  centerReturn: { fontSize: RFValue(7), color: "rgba(0,0,0,0.5)" },

  legendContainer: { justifyContent: "center"
   },
  legendItem: { flexDirection: "row", alignItems: "center", marginBottom: verticalScale(6) },
  legendDot: { width: scale(10), height: scale(10), borderRadius: scale(5), marginRight: scale(8) },
  legendText: { fontSize: RFValue(10), color: "#333" },

  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 },
  menuWrapper: { position: "absolute", right: scale(15), top: verticalScale(65), backgroundColor: "white", borderRadius: scale(12), elevation: 2, borderWidth: 2, borderColor: "rgba(193,153,69,0.1)", paddingVertical: scale(6), width: scale(150) },
  menuItem: { paddingVertical: scale(12), paddingHorizontal: scale(15), flexDirection: "row", alignItems: "center", gap: scale(20) },
  menuText: { fontSize: scale(12) },
  dot: { width: scale(8), height: scale(8), borderRadius: 50 },

  // overlayChart used to show strong translucent overlay + image centered on chart/pie/summary
  overlayChart: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 50,
  },
 cancelImg: {
  position: "absolute",
  width: scale(110),
  height: scale(110),
  
  // super soft white tone
  tintColor: "gray",

  // drop overall opacity
  opacity: 1,

  // smooth blur effect look
  shadowColor: "black",
  shadowOpacity: 0.9,
  shadowRadius: 30,

  // For Android shadow simulation
  elevation: 12,
},


  // Invest Amount CTA styles (shown when withdrawn)
 investButton: {
     width: '40%',
     alignItems: 'flex-end',
     justifyContent: 'center',
     paddingVertical: verticalScale(8),
     marginRight: scale(4),
   },
 
   investTextContainer: {
     alignItems: 'flex-end',
   },
 
   underlineWrapper: {
     position: 'relative',
     alignItems: 'center',
   },
 
   investAmountText: {
     color: '#C19945',
     fontWeight: '600',
     fontSize: RFValue(12),
     textAlign: 'right',
     width: '100%',
   },
 
   textUnderline: {
     position: 'absolute',
     bottom: 0,
     height: 1,
     width: '90%',
     backgroundColor: '#C19945',
   },
 
   investReturnText: {
     color: '#00000075',
     fontWeight: '600',
     fontSize: RFValue(9),
     textAlign: 'right',
     width: '100%',
     marginTop: 2,
     // marginRight: 2
   },
   tooltipWrapper: {
    position: 'absolute',
    top: verticalScale(16),
    right: scale(4),
    zIndex: 999,
    alignItems: 'center',
  },

  tooltipBox: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#C19945',
    borderTopLeftRadius: moderateScale(10),
    borderBottomRightRadius: moderateScale(10),
    borderBottomLeftRadius: moderateScale(10),
    paddingVertical: verticalScale(2),
    paddingHorizontal: scale(6),
    maxWidth: scale(280),
    shadowColor: '#C19945',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10,
  },

  tooltipText: {
    fontSize: RFValue(8),
    color: '#C19945',
    textAlign: 'right',
    fontWeight: '500',
  },


  // small helpers
  icon: { width: scale(38), height: scale(38), resizeMode: "contain" },
  periodWrapper: {
  // position: "absolute",
  top: scale(0),
  left: scale(0),
  right: scale(10),
  marginBottom:scale(20),
  paddingVertical: scale(0),
  // paddingHorizontal: scale(10),
  // backgroundColor: "rgba(255,255,255,0.35)",
  borderRadius: scale(8),
  // zIndex: 20,
},

periodText: {
  fontSize: scale(10),
  color: "#00000090",
  fontWeight: "500",
},

// periodBold: {
//   color: "#000",
//   fontWeight: "700",
// },

});

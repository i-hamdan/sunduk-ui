import React, { useRef, useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  TouchableWithoutFeedback,
  Pressable,
  Animated,
  Easing,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  MoreVerticalCircle01Icon,
  AutoConversationsIcon,
  InformationCircleIcon,
  ArrowDown02Icon,
  ArrowUp02Icon,
  CheckmarkCircle01Icon,
  CancelCircleIcon,
} from "@hugeicons/core-free-icons";

import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { ProgressBar } from "react-native-paper";
import { BlurView } from "@react-native-community/blur";
const { width } = Dimensions.get("window");
import PieChart from "react-native-pie-chart";
import { SafeAreaView } from "react-native-safe-area-context";
import CancelInvestmentModal from "./CancelInvestmentModal";
import InvestmentLineChart from "./InvestmentLineChart";
import InvestmentLineChartWithdrawalTrends from "./InvestmentLineChartWithdrawalTrends";

import INVESTED from "../../assets/investimg.png";
import cancleimg from "../../assets/cancelinvest.png";
import notyetimg from "../../assets/notyet.png";

import potimg from "../../assets/addpotimages/potimg.png";
import carimg from "../../assets/addpotimages/carimg.png";
import Homeimg from "../../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import hajjimg from "../../assets/addpotimages/hajjimg.png";
import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
import wallet from "../../assets/addpotimages/Wallet.png";
import bank from "../../assets/addpotimages/Bank.png";
import QR from "../../assets/addpotimages/QR.png";
import card from "../../assets/addpotimages/Card.png";
import defaultimg from "../../assets/addpotimages/user.png";
import investIcon from "../../assets/investimg.png";

import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppContext } from "../ContextApi";

import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

const screenWidth = Dimensions.get("window").width;

// Keep section keys for overlays
const SECTIONS = ["summary", "pie", "annual", "trends"];

const PotInvestScreen = ({ navigation, route }) => {
  const { pot: pot1, selectedRisk, riskId, expectedReturn, range, isCancelled } = route?.params ?? {};
  const { BACKEND_URL } = useContext(AppContext);
  
  //  ADD DEBUG LOG
  console.log("=== POT INVEST SCREEN LOADED ===");
  console.log("pot1:", pot1);
  console.log("pot1?.id:", pot1?.id);
  console.log("isCancelled:", isCancelled);
  console.log("================================");

  //  NULL CHECK - Early return if no pot data
  if (!pot1 || !pot1.id) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        <CommonHeader
          title="Pot Invest"
          alignLeft={true}
          navigation={navigation}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#C19945" />
          <Text style={{ marginTop: 10, color: '#666' }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const [pot, setpot] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [screenLoading, setScreenLoading] = useState(true);  //  ADD THIS

  // Cancel Investment Loading State
  const [cancelLoading, setCancelLoading] = useState(false);
  console.log(pot.riskLevel, "ye ye riskLevellllllllllllllllllllllllllllll");

  const fetchTransactions = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          walletId: pot1.id,
          page: "0",
          size: "3",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.transactionHistory)) {
        setTransactions(data.transactionHistory);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error(error);
      setTransactions([]);
    }
  };

  const fetchpotsdataforinvestment = async () => {
    try {
      setScreenLoading(true);  //  ADD THIS
      
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        setScreenLoading(false);
        return;
      }

      //  CHECK pot1.id exists
      if (!pot1?.id) {
        console.log("pot1.id is undefined, skipping API call");
        setScreenLoading(false);
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/investments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          uuid: uuid,
          subWalletId: pot1.id,
          requestType: "FETCH_INVESTMENTS",
          investmentsFetchType: "POT_INVESTMENTS",
        }),
      });

      const data = await res.json();

      console.log("Investment API Response:", data);

      if (res.ok && data && !data.error) {
        console.log(data, "ye PotInvestScreen ka data he");
        setpot(data);
        
        // Enable blur if cancelled
        if (data.isCancelInvestment === true) {
          setBlurEnabled(true);
        }
      } else {
        //  API failed - use isCancelled from params
        console.log("Investment API failed, using isCancelled from params:", isCancelled);
        if (isCancelled) {
          setBlurEnabled(true);
        }
      }
    } catch (error) {
      console.error("Error fetching wallets:", error);
      //  On error - use isCancelled from params
      if (isCancelled) {
        setBlurEnabled(true);
      }
    } finally {
      setScreenLoading(false);  //  ADD THIS
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (pot1?.id) {
        fetchpotsdataforinvestment();
        fetchTransactions();
      }
    }, [pot1?.id])
  );

  // refs / state
  const portfolioScrollRef = useRef(null);
  const trendsScrollRef = useRef(null);
  const [portfolioIndex, setPortfolioIndex] = useState(0);
  const [trendsIndex, setTrendsIndex] = useState(0);

  const [showProjectedReturn, setShowProjectedReturn] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [active, setActive] = useState(null);

  //  Initialize blur from isCancelled param
  const [blurEnabled, setBlurEnabled] = useState(isCancelled ?? false);

  // tooltip + investmentData for Invest Amount CTA
  const [showNotInvestedTooltip, setShowNotInvestedTooltip] = useState(false);
  const investmentData = { returnRate: expectedReturn ?? 10 };

  useEffect(() => {
    if (!blurEnabled) {
      setOverlayPointerEvents({
        summary: "none",
        pie: "none",
        annual: "none",
        trends: "none",
      });
    }
  }, [blurEnabled]);

  // fallback pot values
  const potSaved = Math.floor(pot1?.saved) || 0;
  const potGoal = parseFloat(pot1?.goal) || 1;
  const potProgress = potGoal > 0 && !isNaN(potSaved / potGoal) ? potSaved / potGoal : 0;

  // animation timing
  const ANIM_DURATION = 600;
  const UNBLUR_DURATION_MS = 6000;
  const USER_PAUSE_MS = 6000;

  const overlayProgressMap = useRef(
    SECTIONS.reduce((acc, s) => {
      acc[s] = new Animated.Value(1);
      return acc;
    }, {})
  ).current;

  const imageOpacityMap = useRef(
    SECTIONS.reduce((acc, s) => {
      acc[s] = new Animated.Value(1);
      return acc;
    }, {})
  ).current;

  const [overlayPointerEvents, setOverlayPointerEvents] = useState(
    SECTIONS.reduce((acc, s) => {
      acc[s] = "box-only";
      return acc;
    }, {})
  );

  const restoreTimerRefs = useRef(
    SECTIONS.reduce((acc, s) => {
      acc[s] = null;
      return acc;
    }, {})
  ).current;

  const portfolioAutoplayRef = useRef(null);
  const trendsAutoplayRef = useRef(null);
  const portfolioResumeTimerRef = useRef(null);
  const trendsResumeTimerRef = useRef(null);

  // chart data
  const chartDataLOW = [
    { value: 20, color: "#F91E4A" },
    { value: 25, color: "#37B5EF" },
    { value: 55, color: "#9400BD" },
  ];

  const chartDataMEDIUM = [
    { value: 15, color: "#F91E4A" },
    { value: 35, color: "#37B5EF" },
    { value: 50, color: "#9400BD" },
  ];

  const chartDataHIGH = [
    { value: 25, color: "#F91E4A" },
    { value: 35, color: "#37B5EF" },
    { value: 40, color: "#9400BD" },
  ];

  // menu items
// menu items - Dynamic based on blur state
const menuItems = blurEnabled 
  ? [
      { id: 1, title: "Sharia Insights" },
      { id: 2, title: "Risk Insights" },
      { id: 3, title: "Invest Amount" },  //  When cancelled
    ]
  : [
      { id: 1, title: "Sharia Insights" },
      { id: 2, title: "Risk Insights" },
      { id: 3, title: "Cancel Invest" },  //  When active
    ];

  // helpers: animate open / close for a given section
  const animateOpenSection = (section, duration = ANIM_DURATION) => {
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
      setOverlayPointerEvents((prev) => ({ ...prev, [section]: "none" }));
    });
  };

  const animateCloseSection = (section, duration = ANIM_DURATION) => {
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
    if (!blurEnabled) return;

    if (restoreTimerRefs[section]) {
      clearTimeout(restoreTimerRefs[section]);
      restoreTimerRefs[section] = null;
    }

    animateOpenSection(section);

    restoreTimerRefs[section] = setTimeout(() => {
      animateCloseSection(section);
      restoreTimerRefs[section] = null;
    }, UNBLUR_DURATION_MS);
  };

  // Cancel Investment API Function
  const handleCancelInvestment = async () => {
    try {
      setCancelLoading(true);

      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      if (!pot1?.id) {
        Alert.alert("Error", "Investment details not found.");
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/investments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "CANCEL_INVESTMENT",
          uuid,
          subWalletId: pot1.id,
        }),
      });

      const data = await res.json();
      console.log(data, "ye cancel investment ka data he");

      if (res.ok && data) {
        console.log("Cancel Investment Success:", data);
        Alert.alert(
          "Success",
          data.message || "Investment cancelled successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                setCancelModalVisible(false);
                enableBlurAfterCancel();
                fetchpotsdataforinvestment();
                fetchTransactions();
              },
            },
          ]
        );
      } else {
        Alert.alert("Error", data.message || "Failed to cancel investment");
        setCancelModalVisible(false);
      }
    } catch (err) {
      console.error("Error cancelling investment:", err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setCancelLoading(false);
    }
  };

  // Blur logic after cancel
  const enableBlurAfterCancel = () => {
    SECTIONS.forEach((s) => {
      if (restoreTimerRefs[s]) {
        clearTimeout(restoreTimerRefs[s]);
        restoreTimerRefs[s] = null;
      }
    });

    setBlurEnabled(true);

    SECTIONS.forEach((s) => {
      setOverlayPointerEvents((prev) => ({ ...prev, [s]: "box-only" }));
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
      if (portfolioAutoplayRef.current) {
        clearInterval(portfolioAutoplayRef.current);
        portfolioAutoplayRef.current = null;
      }
      if (trendsAutoplayRef.current) {
        clearInterval(trendsAutoplayRef.current);
        trendsAutoplayRef.current = null;
      }
      if (portfolioResumeTimerRef.current) {
        clearTimeout(portfolioResumeTimerRef.current);
        portfolioResumeTimerRef.current = null;
      }
      if (trendsResumeTimerRef.current) {
        clearTimeout(trendsResumeTimerRef.current);
        trendsResumeTimerRef.current = null;
      }
    };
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
            transform: [{ perspective: 2000 }, { rotateY }, { translateX }],
            zIndex: 50,
          },
        ]}
      >
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="light"
          blurAmount={0.7}
          reducedTransparencyFallbackColor="white"
          focusable
        />

        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: "rgba(255,255,255,0.04)",
              opacity: opacity.interpolate({
                inputRange: [0, 1],
                outputRange: [0.0, 0.2],
              }),
            },
          ]}
        />

        <Animated.Image
          source={cancleimg}
          style={[
            styles.cancelImg,
            {
              width: section === "summary" ? scale(80) : scale(110),
              height: section === "summary" ? scale(80) : scale(110),
              opacity: imageOpacityMap[section].interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.45],
              }),
            },
          ]}
          resizeMode="contain"
        />
      </Animated.View>
    );
  };

  // ---------- AUTOPLAY CONTROL HELPERS ----------
  const startPortfolioAutoplay = (initialIndex = portfolioIndex) => {
    if (portfolioAutoplayRef.current) {
      clearInterval(portfolioAutoplayRef.current);
      portfolioAutoplayRef.current = null;
    }
    portfolioAutoplayRef.current = setInterval(() => {
      setPortfolioIndex((prev) => {
        const nxt = prev === 0 ? 1 : 0;
        if (portfolioScrollRef.current) {
          portfolioScrollRef.current.scrollTo({ x: nxt * screenWidth, animated: true });
        }
        return nxt;
      });
    }, 2500);
  };

  const startTrendsAutoplay = (initialIndex = trendsIndex) => {
    if (trendsAutoplayRef.current) {
      clearInterval(trendsAutoplayRef.current);
      trendsAutoplayRef.current = null;
    }
    trendsAutoplayRef.current = setInterval(() => {
      setTrendsIndex((prev) => {
        const nxt = prev === 0 ? 1 : 0;
        if (trendsScrollRef.current) {
          trendsScrollRef.current.scrollTo({ x: nxt * screenWidth, animated: true });
        }
        return nxt;
      });
    }, 3000);
  };

  const pausePortfolioAutoplayThenResume = () => {
    if (portfolioAutoplayRef.current) {
      clearInterval(portfolioAutoplayRef.current);
      portfolioAutoplayRef.current = null;
    }
    if (portfolioResumeTimerRef.current) {
      clearTimeout(portfolioResumeTimerRef.current);
      portfolioResumeTimerRef.current = null;
    }
    portfolioResumeTimerRef.current = setTimeout(() => {
      startPortfolioAutoplay();
      portfolioResumeTimerRef.current = null;
    }, USER_PAUSE_MS);
  };

  const pauseTrendsAutoplayThenResume = () => {
    if (trendsAutoplayRef.current) {
      clearInterval(trendsAutoplayRef.current);
      trendsAutoplayRef.current = null;
    }
    if (trendsResumeTimerRef.current) {
      clearTimeout(trendsResumeTimerRef.current);
      trendsResumeTimerRef.current = null;
    }
    trendsResumeTimerRef.current = setTimeout(() => {
      startTrendsAutoplay();
      trendsResumeTimerRef.current = null;
    }, USER_PAUSE_MS);
  };

  const handleUserInteractPortfolio = () => {
    pausePortfolioAutoplayThenResume();
  };

  const handleUserInteractTrends = () => {
    pauseTrendsAutoplayThenResume();
  };

  // Kick off autoplay initially
  useEffect(() => {
    startPortfolioAutoplay();
    startTrendsAutoplay();
    return () => {
      if (portfolioAutoplayRef.current) {
        clearInterval(portfolioAutoplayRef.current);
        portfolioAutoplayRef.current = null;
      }
      if (trendsAutoplayRef.current) {
        clearInterval(trendsAutoplayRef.current);
        trendsAutoplayRef.current = null;
      }
    };
  }, []);

  const onPortfolioMomentum = (e) => {
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    setPortfolioIndex(pageIndex);
    pausePortfolioAutoplayThenResume();
  };

  const onTrendsMomentum = (e) => {
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    setTrendsIndex(pageIndex);
    pauseTrendsAutoplayThenResume();
  };

  const onUserLongPressOverlay = (sectionKey) => {
    pausePortfolioAutoplayThenResume();
    pauseTrendsAutoplayThenResume();
    triggerTemporaryUnblurSection(sectionKey);
  };

  //  LOADING STATE - Show loading while fetching data
  if (screenLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        <CommonHeader
          title="Pot Invest"
          alignLeft={true}
          navigation={navigation}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#C19945" />
          <Text style={{ marginTop: 10, color: '#666' }}>Loading investment data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <CommonHeader
        title="Pot Invest"
        alignLeft={true}
        navigation={navigation}
        rightComponent={
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity>
              <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C19945" />
            </TouchableOpacity>

            <TouchableOpacity
              style={{ marginLeft: scale(14) }}
              onPress={() => setMenuVisible(true)}
            >
              <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={24} color="#000" />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Menu overlay */}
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
                    //  Open cancel modal
                    setCancelModalVisible(true);
                  } else if (item.title === "Invest Amount") {
                    //  Go to RiskLevel for re-invest
                    SECTIONS.forEach((s) => {
                      if (restoreTimerRefs[s]) {
                        clearTimeout(restoreTimerRefs[s]);
                        restoreTimerRefs[s] = null;
                      }
                    });
                    setBlurEnabled(false);
                    navigation.navigate("RiskLevel", { 
                      pot: pot1, 
                      fromPotInvest: true,
                      isReInvest: true  //  CREATE API
                    });
                  } else if (item.title === "Sharia Insights") {
                    // Handle Sharia Insights navigation
                    navigation.navigate("TechnologyPvt");
                  } else if (item.title === "Risk Insights") {
                    // Handle Risk Insights navigation
                    navigation.navigate("ShariaFunds");
                  }
                }}
              >
                <View style={[styles.dot, { backgroundColor: isAct ? "#C7A348" : "black" }]} />
                <Text style={[styles.menuText, { color: isAct ? "#C7A348" : "black" }]}>
                  {item.title}
                </Text>
                <View style={styles.rightDot} />
              </TouchableOpacity>
            );
          })}
        </View>
      </TouchableWithoutFeedback>
    </View>
  </TouchableWithoutFeedback>
)}

      {/* Cancel Investment Modal with API Integration */}
      <CancelInvestmentModal
        visible={cancelModalVisible}
        onClose={() => setCancelModalVisible(false)}
        onWithdraw={handleCancelInvestment}
        loading={cancelLoading}
        investmentData={{
          subWalletId: pot1?.id,
          investmentAmount: pot?.investedAmount || potSaved || 0,
          currentValue: pot?.currentValue || potSaved || 0,
          withdrawalFee: pot?.withdrawalFee || 50,
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(90) }}
      >
        {/* Insight cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
        >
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
    {/* Top summary cards */}
<View style={styles.topCardsRow}>
  <TouchableOpacity style={styles.potCardContainer} activeOpacity={0.9}>
    <View
      style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <View style={styles.iconWrapper}>
          <Image
            source={
              typeof pot1?.img === "string" ? { uri: pot1.img } : pot1?.img ?? emergencyimg
            }
            style={styles.potImage}
          />
        </View>

        <View style={{ marginLeft: scale(5), flex: 1 }}>
          {/*  FIXED - Risk Level / Not Invested */}
          <View style={styles.listItem}>
            {blurEnabled ? (
              //  Cancelled - Show "Not Invested"
              <>
                <Text
                  style={{
                    color: "#999999",
                    fontWeight: "500",
                    fontSize: moderateScale(12),
                  }}
                >
                  {"\u2022"} Not Invested
                </Text>
              </>
            ) : (
              //  Active - Show Risk Level
              <>
                <Text
                  style={[
                    styles.bullet,
                    {
                      color:
                        pot?.riskLevel === "HIGH"
                          ? "#B5179E"
                          : pot?.riskLevel === "MEDIUM"
                          ? "#FD9F47"
                          : "#F4C430",
                      fontWeight: "500",
                      fontSize: moderateScale(12),
                    },
                  ]}
                >
                  {"\u2022"}
                </Text>
                <Text
                  style={{
                    color:
                      pot?.riskLevel === "HIGH"
                        ? "#B5179E"
                        : pot?.riskLevel === "MEDIUM"
                        ? "#FD9F47"
                        : "#F4C430",
                    fontWeight: "500",
                    fontSize: moderateScale(12),
                  }}
                >
                  {pot?.riskLevel?.charAt(0)}
                  {pot?.riskLevel?.slice(1)?.toLowerCase()}
                </Text>
              </>
            )}
          </View>
          
          <Text style={styles.potTitle} numberOfLines={1} ellipsizeMode="tail">
            {pot1?.name ?? "Emergency"}
          </Text>
        </View>
      </View>
    </View>

    <View
      style={{ flexDirection: "row", justifyContent: "space-between", marginTop: verticalScale(10) }}
    >
      <Text style={styles.potAmount}>
        <Text style={styles.potCurrency}>AED </Text>
        {Number(potSaved).toLocaleString()}
      </Text>
      <Text style={styles.potGoal}>
        <Text style={styles.potOfText}>of AED </Text>
        {Number(potGoal).toLocaleString()}
      </Text>
    </View>
  
    <ProgressBar
      progress={Math.min(Math.max(potProgress, 0), 1)}
      color="#C7A348"
      style={styles.progress}
    />
    <Text style={styles.progressText}>{(potProgress * 100).toFixed(1)}% Complete</Text>
  </TouchableOpacity>

  {/* Net Profit & Loss summary card - Rest same */}
          {/* Net Profit & Loss summary card */}
        {/* Net Profit & Loss summary card */}
<View style={styles.summaryCard}>
  <View style={{ flexDirection: "row", gap: scale(5), alignItems: "center" }}>
    <View style={styles.cardIconGreen}>
      <HugeiconsIcon
        icon={AutoConversationsIcon}
        size={34}
        color="rgba(10, 128, 14, 1)"
        strokeWidth={1.5}
      />
    </View>
    <Text style={styles.summaryTitle}>Net Profit & Loss</Text>
  </View>
  <Text style={[styles.summaryValue, { color: "black" }]}>
    <Text style={{ color: "rgba(0,0,0,0.5)", fontSize: scale(9) }}>AED</Text>{" "}
    {pot?.netProfitLoss}({pot?.profitLossPercent}%)
  </Text>
  <Text style={styles.summarySub}>
    {blurEnabled ? "Last time we invest" : "Last Month"}
  </Text>
  <Text style={{ color: "#C7A348" }}>
    <Text style={{ color: "rgba(0,0,0,0.5)", fontSize: scale(8), fontWeight: "500" }}>
      AED{" "}
    </Text>
    {Number(potSaved).toLocaleString()}  {/*  FIXED - Dynamic pot amount */}
  </Text>

  <Pressable
    style={StyleSheet.absoluteFill}
    onLongPress={() => onUserLongPressOverlay("summary")}
    delayLongPress={0}
    onPressIn={() => {
      pausePortfolioAutoplayThenResume();
      pauseTrendsAutoplayThenResume();
    }}
  >
    <SectionOverlay section="summary" />
  </Pressable>
</View>
        </View>

        {/* Portfolio */}
        <View style={styles.sectionport}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Portfolio</Text>

{!blurEnabled ? (
  //  Change Risk - UPDATE API
  <TouchableOpacity
    onPress={() => {
      if (portfolioScrollRef.current) {
        const nextIndex = showProjectedReturn ? 0 : 1;
        portfolioScrollRef.current.scrollTo({
          x: nextIndex * screenWidth,
          animated: true,
        });
        setShowProjectedReturn(!showProjectedReturn);
      }
      navigation.navigate("RiskLevel", { 
        pot: pot1, 
        fromPotInvest: true,
        isReInvest: false
      });
    }}
    style={{
      borderWidth: 1,
      borderColor: "#C7A348",
      paddingHorizontal: scale(12),
      paddingVertical: scale(7),
      borderRadius: scale(10),
    }}
  >
    <Text style={styles.manageText}>Change Risk</Text>
  </TouchableOpacity>
) : (
  //  Invest Amount (after cancel) - Original UI
  <TouchableOpacity
    style={styles.investButton}
    activeOpacity={0.8}
    onPress={() => {
      SECTIONS.forEach((s) => {
        if (restoreTimerRefs[s]) {
          clearTimeout(restoreTimerRefs[s]);
          restoreTimerRefs[s] = null;
        }
      });

      setBlurEnabled(false);

      navigation.navigate("RiskLevel", { 
        pot: pot1, 
        fromPotInvest: true,
        isReInvest: true
      });
    }}
  >
    <View style={styles.investTextContainer}>
      <View style={styles.underlineWrapper}>
        <Text style={styles.investAmountText}>Invest Amount</Text>
        <View style={styles.textUnderline} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text style={styles.investReturnText}>
          Get 10% return
        </Text>
        <TouchableOpacity
          style={{ marginLeft: 4 }}
          onPress={() => setShowNotInvestedTooltip(!showNotInvestedTooltip)}
          activeOpacity={0.7}
        >
          <HugeiconsIcon
            icon={InformationCircleIcon}
            size={14}
            color="#00000075"
            strokeWidth={2}
          />
        </TouchableOpacity>
        {showNotInvestedTooltip && (
          <View style={styles.tooltipWrapper}>
            <View style={styles.tooltipBox}>
              <Text style={styles.tooltipText}>
                Returns shown are indicative and based on high-risk investment options.
                Actual returns may vary.
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  </TouchableOpacity>
)}
          </View>

          <ScrollView
            ref={portfolioScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onPortfolioMomentum}
            onTouchStart={() => {
              handleUserInteractPortfolio();
            }}
            onScrollBeginDrag={() => {
              handleUserInteractPortfolio();
            }}
          >
            <View style={{ flexDirection: "row", gap: scale(1) }}>
              {/* Pie Chart Card */}
              <View
                style={[
                  styles.pieSection,
                  { width: screenWidth - scale(32), borderRadius: scale(10) },
                ]}
              >
                <View style={styles.chartRow}>
                  <View style={styles.pieWrapper}>
                    <PieChart
                      series={
                        pot?.riskLevel === "LOW"
                          ? chartDataLOW
                          : pot?.riskLevel === "MEDIUM"
                          ? chartDataMEDIUM
                          : chartDataHIGH
                      }
                      widthAndHeight={scale(110)}
                      cover={scale(0.6)}
                      padAngle={0.02}
                    />
                    <View style={styles.centerLabel}>
                      <Text style={styles.centerAED}>
                        AED <Text style={styles.centerValue}>{potSaved.toLocaleString()}</Text>
                      </Text>
                      <Text style={styles.centerReturn}>
                        {blurEnabled ? "Invested Value" : "Current Value"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.legendContainer}>
                    {blurEnabled && (
                      <View style={styles.periodWrapper}>
                        <Text style={styles.periodText}>
                          Period : <Text style={styles.periodBold}>01 May 2025</Text>{" "}
                          <Text style={{ fontWeight: "500", color: "black" }}>to </Text>
                          <Text style={styles.periodBold}>01 June 2025</Text>
                        </Text>
                      </View>
                    )}
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: "#9400BD" }]} />
                      <Text style={styles.legendText}>
                        Large Corp Funds –{" "}
                        {pot?.riskLevel === "LOW"
                          ? chartDataLOW[2].value
                          : pot?.riskLevel === "MEDIUM"
                          ? chartDataMEDIUM[2].value
                          : chartDataHIGH[2].value}
                        %
                      </Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} />
                      <Text style={styles.legendText}>
                        Diversified Funds –{" "}
                        {pot?.riskLevel === "LOW"
                          ? chartDataLOW[1].value
                          : pot?.riskLevel === "MEDIUM"
                          ? chartDataMEDIUM[1].value
                          : chartDataHIGH[1].value}
                        %
                      </Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} />
                      <Text style={styles.legendText}>
                        Debt Funds –{" "}
                        {pot?.riskLevel === "LOW"
                          ? chartDataLOW[0].value
                          : pot?.riskLevel === "MEDIUM"
                          ? chartDataMEDIUM[0].value
                          : chartDataHIGH[0].value}
                        %
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={{ position: "absolute", right: scale(10), bottom: scale(10) }}>
                  <HugeiconsIcon
                    icon={InformationCircleIcon}
                    size={24}
                    color="#000000"
                    strokeWidth={1.5}
                  />
                </View>

                {blurEnabled && (
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onLongPress={() => onUserLongPressOverlay("pie")}
                    delayLongPress={0}
                    pointerEvents={overlayPointerEvents["pie"] === "none" ? "none" : "auto"}
                    onPressIn={() => {
                      pausePortfolioAutoplayThenResume();
                    }}
                  >
                    <SectionOverlay section="pie" />
                  </Pressable>
                )}
              </View>

              {/* Projected Annual Return Card */}
              <View
                style={[
                  styles.annualSection,
                  {
                    paddingVertical: scale(1),
                    borderRadius: scale(10),
                    overflow: "hidden",
                    width: screenWidth - scale(32),
                  },
                ]}
              >
                <View style={styles.annualchartrow}>
                  <View style={{ flex: 1 }}>
                    <LineChart
                      data={{
                        labels: ["", "", "", ""],
                        datasets: [{ data: [100, 20000, 10000, 5000, 12000, 15000] }],
                      }}
                      width={screenWidth / 2.4}
                      height={verticalScale(120)}
                      chartConfig={{
                        ...chartConfigLine,
                        propsForBackgroundLines: { stroke: "transparent" },
                        color: () => "#C7A348",
                        labelColor: () => "transparent",
                      }}
                      withShadow={false}
                      withDots={false}
                      withInnerLines={false}
                      withOuterLines={false}
                      withVerticalLabels={false}
                      withHorizontalLabels={false}
                      bezier
                      style={{
                        borderRadius: moderateScale(12),
                        marginTop: scale(10),
                        alignSelf: "center",
                      }}
                    />
                  </View>

                  <View
                    style={{
                      justifyContent: "center",
                      alignItems: "flex-start",
                      flex: 1,
                      paddingLeft: scale(40),
                    }}
                  >
                    <Text
                      style={{
                        fontSize: moderateScale(11),
                        color: "#000",
                        fontWeight: "500",
                        marginBottom: scale(5),
                      }}
                    >
                      Projected Annual Return
                    </Text>
                    <Text
                      style={{
                        color: "#0A800E",
                        fontWeight: "700",
                        fontSize: moderateScale(20),
                        marginBottom: scale(4),
                      }}
                    >
                      +32.67%
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <HugeiconsIcon
                        icon={CheckmarkCircle01Icon}
                        size={20}
                        color="#0A800E"
                        strokeWidth={1.5}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={{ color: "rgba(0,0,0,0.5)", fontSize: moderateScale(11) }}>
                        2 Hour Ago
                      </Text>
                    </View>
                  </View>
                </View>

                <View
                  style={{
                    marginTop: scale(6),
                    position: "absolute",
                    right: scale(10),
                    bottom: scale(10),
                  }}
                >
                  <HugeiconsIcon icon={InformationCircleIcon} size={24} color="#000" strokeWidth={1.5} />
                </View>

                {blurEnabled && (
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onLongPress={() => onUserLongPressOverlay("annual")}
                    delayLongPress={0}
                    pointerEvents={overlayPointerEvents["annual"] === "none" ? "none" : "auto"}
                    onPressIn={() => pausePortfolioAutoplayThenResume()}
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
          {trendsIndex === 0 && (
            <>
              <Text style={styles.sectionTitle}>Investment & Withdrawal Trends</Text>

              <Text style={styles.subLabel}>
                {blurEnabled ? "Last time we invest " : "Last Month "}
                <Text style={{ color: "rgba(10,128,14,1)", fontWeight: "500" }}>
                  <Text style={{ color: "black", fontSize: scale(9) }}>AED</Text> +8000
                </Text>
              </Text>
            </>
          )}

          <ScrollView
            ref={trendsScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onTrendsMomentum}
            onTouchStart={() => {
              handleUserInteractTrends();
            }}
            onScrollBeginDrag={() => {
              handleUserInteractTrends();
            }}
          >
            {/* Page 1: chart */}
            <View
              style={[
                styles.performanceCard,
                {
                  height: "80%",
                  width: screenWidth - scale(45),
                  marginRight: scale(15),
                  borderRadius: scale(10),
                  overflow: "hidden",
                  marginTop: scale(20),
                },
              ]}
            >
              <View
                style={{
                  width: screenWidth - scale(40),
                  borderRadius: scale(10),
                  backgroundColor: "#fff",
                  paddingVertical: scale(12),
                  paddingHorizontal: scale(10),
                  alignSelf: "center",
                }}
              >
                <View style={{ width: "100%", height: verticalScale(150) }}>
                  {trendsIndex === 0 ? (
                    <InvestmentLineChartWithdrawalTrends
                      data={{
                        Nov: [
                          {
                            rawDateTime: "2025-11-02T10:40:18.662000",
                            rawDate: "2025-11-02",
                            date: "02 November 2025 10:40:18",
                            balance: 8100.42,
                          },
                          {
                            rawDateTime: "2025-11-15T14:27:09.345000",
                            rawDate: "2025-11-15",
                            date: "15 November 2025 14:27:09",
                            balance: 8200.1,
                          },
                          {
                            rawDateTime: "2025-11-28T19:03:31.905000",
                            rawDate: "2025-11-28",
                            date: "28 November 2025 19:03:31",
                            balance: 8300.66,
                          },
                        ],
                        Dec: [
                          {
                            rawDateTime: "2025-12-08T11:58:28.642346",
                            rawDate: "2025-12-08",
                            date: "08 December 2025 11:58:28",
                            balance: 5000,
                          },
                          {
                            rawDateTime: "2025-12-09T14:57:14.596557",
                            rawDate: "2025-12-09",
                            date: "09 December 2025 14:57:14",
                            balance: 1833.9050521963316,
                          },
                          {
                            rawDateTime: "2025-12-09T14:57:30.046912",
                            rawDate: "2025-12-09",
                            date: "09 December 2025 14:57:30",
                            balance: 1863.9050521963316,
                          },
                          {
                            rawDateTime: "2025-12-09T15:00:38.233968",
                            rawDate: "2025-12-09",
                            date: "09 December 2025 15:00:38",
                            balance: 2863.905052196332,
                          },
                          {
                            rawDateTime: "2025-12-09T15:32:00.254646",
                            rawDate: "2025-12-09",
                            date: "09 December 2025 15:32:00",
                            balance: 2853.905052196332,
                          },
                        ],
                      }}
                    />
                  ) : (
                    <InvestmentLineChart data={pot.dailyInvestmentGraph} />
                  )}
                </View>
              </View>

              {blurEnabled && (
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onLongPress={() => onUserLongPressOverlay("trends")}
                  delayLongPress={0}
                  pointerEvents={overlayPointerEvents["trends"] === "none" ? "none" : "auto"}
                  onPressIn={() => pauseTrendsAutoplayThenResume()}
                >
                  <SectionOverlay section="trends" />
                </Pressable>
              )}
            </View>

            {/* Page 2: performance metrics */}
            <View
              style={[styles.performanceContainer, { width: screenWidth - scale(32), marginLeft: scale(0) }]}
            >
              {trendsIndex === 1 && (
                <Text style={styles.performanceHeading}>
                  {blurEnabled ? "Investment Performance" : "Investment Performance"}
                </Text>
              )}

              <View style={{ position: "relative", overflow: "hidden" }}>
                <View style={styles.metricRow}>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricTitle}>Portfolio value</Text>
                    <Text style={styles.metricValue}>
                      <Text style={styles.metricCurrency}>AED </Text>11,712
                    </Text>
                  </View>

                  <View style={[styles.metricBox]}>
                    <Text style={styles.metricTitle}>Last 6 month</Text>
                    <Text style={[styles.metricValue, { color: "#0A800E" }]}>+12%</Text>
                  </View>
                </View>

                <View style={styles.performanceRightCard}>
                  <View style={styles.chartWrapperRight}>
                    {trendsIndex === 0 ? (
                      <InvestmentLineChartWithdrawalTrends
                        data={{
                          Nov: [
                            {
                              rawDateTime: "2025-11-02T10:40:18.662000",
                              rawDate: "2025-11-02",
                              date: "02 November 2025 10:40:18",
                              balance: 8100.42,
                            },
                            {
                              rawDateTime: "2025-11-15T14:27:09.345000",
                              rawDate: "2025-11-15",
                              date: "15 November 2025 14:27:09",
                              balance: 8200.1,
                            },
                            {
                              rawDateTime: "2025-11-28T19:03:31.905000",
                              rawDate: "2025-11-28",
                              date: "28 November 2025 19:03:31",
                              balance: 8300.66,
                            },
                          ],
                          Dec: [
                            {
                              rawDateTime: "2025-12-08T11:58:28.642346",
                              rawDate: "2025-12-08",
                              date: "08 December 2025 11:58:28",
                              balance: 5000,
                            },
                            {
                              rawDateTime: "2025-12-09T14:57:14.596557",
                              rawDate: "2025-12-09",
                              date: "09 December 2025 14:57:14",
                              balance: 1833.9050521963316,
                            },
                            {
                              rawDateTime: "2025-12-09T14:57:30.046912",
                              rawDate: "2025-12-09",
                              date: "09 December 2025 14:57:30",
                              balance: 1863.9050521963316,
                            },
                            {
                              rawDateTime: "2025-12-09T15:00:38.233968",
                              rawDate: "2025-12-09",
                              date: "09 December 2025 15:00:38",
                              balance: 2863.905052196332,
                            },
                            {
                              rawDateTime: "2025-12-09T15:32:00.254646",
                              rawDate: "2025-12-09",
                              date: "09 December 2025 15:32:00",
                              balance: 2853.905052196332,
                            },
                          ],
                        }}
                      />
                    ) : (
                      <InvestmentLineChart data={pot.dailyInvestmentGraph} />
                    )}
                  </View>
                </View>

                {blurEnabled && (
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onLongPress={() => onUserLongPressOverlay("trends")}
                    delayLongPress={0}
                    pointerEvents={overlayPointerEvents["trends"] === "none" ? "none" : "auto"}
                    onPressIn={() => pauseTrendsAutoplayThenResume()}
                  >
                    <SectionOverlay section="trends" />
                  </Pressable>
                )}
              </View>
            </View>
          </ScrollView>
        </View>

        {/* Investment History */}
        <View
          style={{
            paddingHorizontal: scale(15),
            marginTop: trendsIndex === 0 ? 0 : scale(20),
          }}
        >
          <View style={styles.transactionHeader}>
            <Text style={[styles.transactionTitle, { fontSize: moderateScale(16) }]}>
              Investment History
            </Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("PotInvestmentTransactionHistory", {
                  potId: pot1.id,
                  potName: pot1.name,
                })
              }
            >
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {transactions.length > 0 ? (
            transactions.map((item, index) => {
              const isCredit = item.transactionType === "CREDIT";
              const topLine = isCredit ? "Received From" : "Paid To";

              const externalLabel = isCredit ? item.fromWallet : item.toWallet;
              const selfLabel = isCredit ? item.toWallet : item.fromWallet;
              const isFailed = item.status === "FAILED";

              const potIcons = {
                car: carimg,
                home: Homeimg,
                aeroplane: aeroplaneimg,
                vacation: aeroplaneimg,
                emergency: emergencyimg,
                hajj: hajjimg,
                education: eduactionimg,
                mainwallet: wallet,
                external: defaultimg,
                INVESTED: INVESTED,
                default: potimg,
              };

              const getIcon = (name) => {
                if (!name) return potIcons.default;
                const key = name.toLowerCase().replace(/\s/g, "");
                return potIcons[key] || potIcons.default;
              };

              const externalIcon = getIcon(
                isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet
              );
              const selfIcon = getIcon(
                isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet
              );

              let paymentText = null;

              if (item.transactionLevel === "EXTERNAL") {
                if (item.paymentMethod == "PHONE_NUMBER") {
                  paymentText = "Mobile";
                } else if (item.paymentMethod == "CARD") {
                  paymentText = "Card";
                } else {
                  paymentText = item.paymentMethod;
                }
              } else {
                paymentText = "Internal";
              }

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.txnCard,
                    item?.riskLevel && {
                      borderColor:
                        item?.riskLevel === "HIGH"
                          ? "#B5179E"
                          : item?.riskLevel === "MEDIUM"
                          ? "#FD9F47"
                          : "#F4C430",
                    },
                  ]}
                  onPress={() => {
                    console.log("Navigating to transactiondetails from PotsDetail.jsx with:", {
                      status: item.status,
                      sourceId: item.fromWalletId,
                      targetId: item.toWalletId,
                      transactionGroupId: item.transactionId,
                    });

                    navigation.navigate("TransactionDetailsScreen", {
                      data: {
                        name: externalLabel || "Unknown",
                        walletId: item.toWalletId || item.fromWalletId,
                        amount: item.amount,
                        date: item.dateTime,
                        transactionGroupId: item.transactionId,
                        moneytransfertype: topLine,
                        paymentMethod: paymentText,
                        leftsideLabel: externalLabel,
                        leftsideImage: externalIcon,
                        leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
                        rightsideLabel: selfLabel,
                        rightsideImage: selfIcon,
                        rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
                      },
                      pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
                      status: item.status === "FAILED" ? "failed" : "success",
                      cameFromHome: null,
                    });
                  }}
                >
                  <View style={styles.txnLeftIconWrapper}>
                    <Image source={externalIcon} style={styles.txnIconBig} />
                  </View>

                  <View style={{ flex: 1 }}>
                    {item?.riskLevel && (
                      <View style={styles.listItem}>
  {blurEnabled ? (
    //  When cancelled - Show "Not Invested"
    <>
      <Text
        style={[
          styles.bullet,
          {
            color: "#999999",
            fontWeight: "500",
            fontSize: moderateScale(12),
          },
        ]}
      >
        {"\u2022"}
      </Text>
      <Text
        style={{
          color: "#999999",
          fontWeight: "500",
          fontSize: moderateScale(12),
        }}
      >
        Not Invested
      </Text>
    </>
  ) : (
    //  When active - Show Risk Level
    <>
      <Text
        style={[
          styles.bullet,
          {
            color:
              pot?.riskLevel === "HIGH"
                ? "#B5179E"
                : pot?.riskLevel === "MEDIUM"
                ? "#FD9F47"
                : "#F4C430",
            fontWeight: "500",
            fontSize: moderateScale(12),
          },
        ]}
      >
        {"\u2022"}
      </Text>
      <Text
        style={{
          color:
            pot?.riskLevel === "HIGH"
              ? "#B5179E"
              : pot?.riskLevel === "MEDIUM"
              ? "#FD9F47"
              : "#F4C430",
          fontWeight: "500",
          fontSize: moderateScale(12),
        }}
      >
        {pot?.riskLevel?.charAt(0)}
        {pot?.riskLevel?.slice(1)?.toLowerCase()}
      </Text>
    </>
  )}
</View>
                    )}
                    <Text style={styles.txnDescription}>{topLine}</Text>
                    <Text style={styles.txnName}>{externalLabel || "Unknown"}</Text>
                    <Text style={styles.txnDate}>{item.date}</Text>
                  </View>

                  <View style={{ alignItems: "flex-end" }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Text style={styles.txnAmount}>
                        <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
                        {Number(item.amount || 0).toLocaleString()}
                      </Text>
                      <HugeiconsIcon
                        icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                        size={scale(20)}
                        color={isCredit ? "green" : "red"}
                      />
                    </View>

                    {selfLabel ? (
                      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                        <Text style={styles.txnPotName}>{selfLabel}</Text>
                        <Image source={selfIcon} style={styles.txnPotIcon} />
                      </View>
                    ) : null}

                    {!item?.riskLevel && (
                      <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
                        <Text
                          style={{
                            fontSize: RFValue(10),
                            color: isFailed ? "red" : "#000000",
                            marginTop: 4,
                            fontWeight: "400",
                            marginRight: scale(4),
                          }}
                        >
                          {isFailed ? "" : paymentText}
                        </Text>
                      </View>
                    )}
                    {isFailed && (
                      <View
                        style={{
                          color: "red",
                          fontSize: RFValue(10),
                          fontWeight: "700",
                          marginTop: 4,
                          flexDirection: "row",
                          gap: scale(4),
                          justifyContent: "flex-end",
                        }}
                      >
                        <Text
                          style={{
                            color: "red",
                            fontSize: RFValue(10),
                            fontWeight: "700",
                            marginTop: 4,
                            flexDirection: "row",
                            gap: scale(5),
                          }}
                        >
                          Failed
                        </Text>
                        <View
                          style={{
                            color: "red",
                            fontSize: RFValue(10),
                            fontWeight: "700",
                            marginTop: 4,
                            flexDirection: "row",
                            gap: scale(5),
                          }}
                        >
                          <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
                        </View>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyTransactionsWrapper}>
              <Image style={styles.notyetimg} source={notyetimg} />
              <Text style={styles.emptyTransactionsText}>You don't have pot transaction yet</Text>
            </View>
          )}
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

/* ===== Chart Config ===== */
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
      ios: {
        zIndex: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
      },
      android: { elevation: 3 },
    }),
  },
  title: { fontSize: RFValue(20), fontWeight: "500", color: "#C19945" },

  scrollContainer: { paddingHorizontal: scale(8), paddingVertical: verticalScale(15) },
  card: {
    width: scale(230),
    height: verticalScale(55),
    backgroundColor: "#fff",
    borderRadius: moderateScale(14),
    marginRight: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#C199451A",
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: RFValue(16), fontWeight: "500", color: "#000" },
  cardSubtitle: { fontSize: RFValue(9), color: "#00000075", fontWeight: "400" },
  viewAllCardText: { color: "#C19945", fontSize: RFValue(9), fontWeight: "600" },

  topCardsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: scale(12),
    marginTop: verticalScale(2),
  },

  potCardContainer: {
    flex: 1,
    padding: moderateScale(8),
    borderRadius: moderateScale(12),
    marginHorizontal: scale(4),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.1)",
    backgroundColor: "#FFF",
    minWidth: scale(50),
    elevation: 3,
  },
  iconWrapper: {
    width: width / 6 - scale(14),
    height: width / 6 - scale(14),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199,163,72,0.5)",
  },
  potImage: { width: scale(35), height: scale(35), marginBottom: verticalScale(2) },

  potTitle: { fontSize: RFValue(12), fontWeight: "500", color: "black" },
  potAmount: { fontSize: RFValue(12), color: "#000" },
  potCurrency: { fontSize: RFValue(8), fontWeight: "500", color: "rgba(0,0,0,0.5)" },
  potGoal: { fontSize: RFValue(12), fontWeight: "400", color: "black" },
  potOfText: { fontSize: RFValue(8), color: "rgba(0,0,0,0.5)" },

  progress: {
    borderRadius: 5,
    height: scale(6),
    marginTop: verticalScale(8),
    backgroundColor: "rgba(193,153,69,0.18)",
  },
  progressText: { fontSize: RFValue(10), color: "#C7A348", marginTop: verticalScale(6) },

  summaryCard: {
    flex: 1,
    padding: moderateScale(8),
    borderRadius: moderateScale(12),
    marginHorizontal: scale(4),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.1)",
    backgroundColor: "#FFF",
    minWidth: scale(50),
    elevation: 3,
    overflow: "hidden",
  },
  cardIconGreen: {
    width: width / 7 - scale(10),
    height: width / 7 - scale(10),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199,163,72,0.5)",
  },
  summaryTitle: {
    fontSize: moderateScale(13),
    color: "#555",
    marginTop: verticalScale(5),
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: moderateScale(12),
    color: "rgba(0,0,0,0.5)",
    marginBottom: scale(8),
    marginTop: scale(16),
  },
  summarySub: { fontSize: moderateScale(11), color: "#999" },

  sectionport: { marginTop: verticalScale(10), paddingHorizontal: scale(16) },
  section: { marginTop: verticalScale(20), paddingHorizontal: scale(16) },

  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: moderateScale(17), color: "#000", fontWeight: "500" },
  manageText: { color: "#C7A348", fontSize: moderateScale(13), fontWeight: "500" },
  subLabel: { color: "black", marginBottom: verticalScale(18), fontWeight: "500", fontSize: scale(14) },

  performanceContainer: {
    marginTop: verticalScale(0),
    paddingHorizontal: scale(2),
    justifyContent: "flex-start",
  },
  performanceHeading: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(20),
  },

  metricRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: scale(10),
    marginBottom: verticalScale(10),
  },

  metricBox: {
    backgroundColor: "#fff",
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "white",
    shadowColor: "rgba(193, 153, 69, 1)",
    elevation: 4,
    ...Platform.select({
      ios: {
        shadowColor: "rgba(193, 153, 69, 1)",
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 3,
      },
    }),
    width: "40%",
    alignItems: "center",
  },

  metricTitle: {
    fontSize: moderateScale(12),
    color: "#000",
    fontWeight: "600",
  },

  metricValue: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#C19945",
    marginTop: verticalScale(2),
  },

  metricCurrency: {
    fontSize: moderateScale(10),
    color: "gray",
  },

  performanceCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: scale(10),
    paddingTop: scale(10),
    paddingRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.15)",
  },
  chartWrapper: {
    alignItems: "center",
    justifyContent: "center",
    paddingRight: scale(10),
    width: "100%",
  },
  performanceRightCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: scale(8),
    paddingRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.15)",
  },
  chartWrapperRight: {
    alignItems: "center",
    justifyContent: "center",
    paddingRight: scale(10),
    width: "100%",
  },
  historyCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "rgba(193,153,69,0.3)",
    borderWidth: 1,
  },
  description: { fontSize: RFValue(12), color: "rgba(0,0,0,0.46)" },
  leftIconWrapper: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(48),
    backgroundColor: "rgba(193,153,69,0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.3)",
  },
  date: { fontSize: RFValue(10), color: "gray", marginTop: 2 },
  amount: { fontSize: RFValue(13), fontWeight: "600", color: "#000" },

  buttonRow: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    padding: scale(20),
    backgroundColor: "#FFF",
    gap: scale(12),
    paddingHorizontal: scale(23),
  },
  withdrawButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "red",
    borderRadius: 8,
    paddingVertical: verticalScale(8),
    alignItems: "center",
  },
  withdrawButtonText: { color: "red", fontWeight: "500" },
  depositButton: {
    flex: 1,
    backgroundColor: "green",
    borderRadius: 8,
    paddingVertical: verticalScale(9),
    alignItems: "center",
  },
  depositButtonText: { color: "#fff", fontWeight: "500" },

  pieSection: {
    marginTop: verticalScale(12),
    alignItems: "center",
    width: "49%",
    paddingVertical: scale(20),
    borderWidth: 2,
    borderColor: "rgba(193,153,69,0.1)",
    backgroundColor: "white",
    elevation: 2,
  },
  annualSection: {
    marginTop: verticalScale(12),
    alignItems: "center",
    width: "48.5 %",
    borderWidth: 3,
    borderColor: "rgba(193,153,69,0.1)",
    overflow: "hidden",
  },
  chartRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  annualchartrow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: scale(12),
    marginRight: scale(30),
  },

  pieWrapper: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(20),
    marginBottom: scale(10),
  },
  centerLabel: { position: "absolute", justifyContent: "center", alignItems: "center", marginTop: scale(2) },
  centerAED: { fontSize: RFValue(6), color: "black" },
  centerValue: { fontSize: RFValue(9), fontWeight: "600", color: "#000" },
  centerReturn: { fontSize: RFValue(8), color: "rgba(0,0,0,0.5)", fontWeight: "500" },

  legendContainer: { justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", marginBottom: verticalScale(6) },
  legendDot: { width: scale(10), height: scale(10), borderRadius: scale(5), marginRight: scale(8) },
  legendText: { fontSize: RFValue(10), color: "#333", fontWeight: "500" },

  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 },
  menuWrapper: {
    position: "absolute",
    right: scale(15),
    top: verticalScale(65),
    backgroundColor: "white",
    borderRadius: scale(12),
    elevation: 2,
    borderWidth: 2,
    borderColor: "rgba(193,153,69,0.1)",
    paddingVertical: scale(6),
    width: scale(150),
  },
  menuItem: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(15),
    flexDirection: "row",
    alignItems: "center",
    gap: scale(20),
  },
  menuText: { fontSize: scale(12) },
  dot: { width: scale(8), height: scale(8), borderRadius: 50 },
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
    width: scale(70),
    height: scale(70),
    tintColor: "lightgray",
    opacity: 0.48,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },

  investButton: {
    width: "40%",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingVertical: verticalScale(8),
    marginRight: scale(4),
  },
  investTextContainer: { alignItems: "flex-end" },
  underlineWrapper: { position: "relative", alignItems: "center" },
  investAmountText: {
    color: "#C19945",
    fontWeight: "600",
    fontSize: RFValue(12),
    textAlign: "right",
    width: "100%",
  },

  textUnderline: { position: 'absolute', bottom: 0, height: 1, width: '90%', backgroundColor: '#C19945' },

  investReturnText: { color: '#00000075', fontWeight: '600', fontSize: RFValue(9), textAlign: 'right', width: '100%', marginTop: 2 },
  tooltipWrapper: { position: 'absolute', top: verticalScale(16), right: scale(4), zIndex: 999, alignItems: 'center' },

  tooltipBox: { backgroundColor: 'white', borderWidth: 1, borderColor: '#C19945', borderTopLeftRadius: moderateScale(10), borderBottomRightRadius: moderateScale(10), borderBottomLeftRadius: moderateScale(10), paddingVertical: verticalScale(2), paddingHorizontal: scale(6), maxWidth: scale(280), shadowColor: '#C19945', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 10 },
  tooltipText: { fontSize: RFValue(8), color: '#C19945', textAlign: 'right', fontWeight: '500' },

  icon: { width: scale(38), height: scale(38), resizeMode: "contain" },
  periodWrapper: { marginBottom: scale(10), paddingVertical: scale(3) },
  periodText: { fontSize: scale(10), color: "#00000090", fontWeight: "600" },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  bullet: {
    fontSize: moderateScale(12),
    lineHeight: verticalScale(16),
    marginRight: scale(2),
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  transactionTitle: { fontWeight: '500', color: '#000', fontSize: moderateScale(14), },
  viewAllText: { fontSize: moderateScale(12), fontWeight: '400', color: '#000' },

  // transactions

  emptyTransactionsText: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.46)",
    marginTop: verticalScale(8),
  },
  txnCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "#C1994566",
    borderWidth: 1,
    shadowRadius: 4,
  },
  txnLeft: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  txnIcon: {
    width: scale(34),
    height: scale(34),
    resizeMode: "contain",
  },

  emptyTransactionsWrapper: {
    alignItems: 'center',
    marginTop: verticalScale(70),
  },

  txnLeftIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  txnIconBig: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  txnDescription: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
    // backgroundColor
  },
  txnDate: {
    fontSize: RFValue(10),
    color: "gray",
  },
  txnName:{
    fontSize: RFValue(10),
    color: "#000",
     fontWeight: "600",
  },
  txnAmount: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "#000",
  },
  txnPotName: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
    fontWeight: "400",
    marginRight: 4,
  },
  notyetimg: {
    width: scale(50),
    height: scale(50),
    resizeMode: "contain",
  },
  txnPotIcon: {
    width: scale(24),
    height: scale(24),
    resizeMode: "contain",
  },



});
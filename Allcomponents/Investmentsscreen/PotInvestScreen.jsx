// src/screens/PotInvestScreen.jsx
import React from "react";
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
   CheckmarkCircle01Icon
} from "@hugeicons/core-free-icons";

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { ProgressBar } from "react-native-paper";
const { width } = Dimensions.get("window");
import PieChart from 'react-native-pie-chart'
import { useState, useRef, useEffect } from "react";
import { Animated, PanResponder } from "react-native";
import { black } from "react-native-paper/lib/typescript/styles/themes/v2/colors";
import investimg from "../../assets/investimg.png"
import bankimg from "../../assets/addpotimages/Bank.png"
import emergencyimg from "../../assets/addpotimages/emergencyimg.png"
import { SafeAreaView } from "react-native-safe-area-context";
import CancelInvestmentModal from "./CancelInvestmentModal";

const screenWidth = Dimensions.get("window").width;

const PotInvestScreen = ({ navigation,route }) => {
    // let { pot, selectedRisk, riskId, expectedReturn, range } = route.params;

    // console.log("POT DATA:", pot);
    // console.log("SELECTED RISK:", selectedRisk);
    // console.log("RISK ID:", riskId);
    // console.log("EXPECTED RETURN:", expectedReturn);
    // console.log("RANGE:", range);

  // // static portfolio chart data (kept as before)
const scrollRef = useRef(null);


const [showProjectedReturn, setShowProjectedReturn] = useState(false);
const pieAnim = useRef(new Animated.Value(1)).current;
const returnAnim = useRef(new Animated.Value(0)).current;


const [cancelModalVisible, setCancelModalVisible] = useState(false);


 const [menuVisible, setMenuVisible] = useState(false);
  const [active, setActive] = useState(null); // which item is active

  const menuItems = [
    { id: 1, title: "Sharia Insights" },
    { id: 2, title: "Risk Insights" },
    { id: 3, title: "Cancel Invest" },
,
  ];
// Swipe gesture
const panResponder = useRef(
  PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 20; // detect horizontal swipe
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -30) {
        // swipe left ➜ show Projected Return
        setShowProjectedReturn(true);
      } else if (gestureState.dx > 30) {
        // swipe right ➜ go back to Pie chart
        setShowProjectedReturn(false);
      }
    },
  })
).current;


  const chartData = [
    { value: 15, color: '#F91E4A' },
    { value: 35, color: '#37B5EF' },
    { value: 50, color: '#9400BD' },
  ];

  // ======= EMERGENCY (Pot-style) values =======
  // Using same number you had: ₹8000 saved. I set a realistic goal for the UI so progress shows.
  const emergencySaved = 8000;
  const emergencyGoal = 12000;
  const emergencyProgress = emergencyGoal ? emergencySaved / emergencyGoal : 0;

  return (
    <SafeAreaView
 style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { marginTop: verticalScale(20) }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} />
        </TouchableOpacity>

        <Text style={styles.title}>Pot Invest</Text>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />

          <TouchableOpacity
            style={{ marginLeft: scale(12) }}
            onPress={() => setMenuVisible(true)}
          >
            <HugeiconsIcon icon={MoreVerticalIcon} size={24} color="black" />
          </TouchableOpacity>
        </View>
      </View>


      {/* Overlay for closing menu when clicking outside */}
      {menuVisible && (
  <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
    <View style={styles.overlay}>

      <TouchableWithoutFeedback>
        <View style={styles.menuWrapper}>

          {menuItems.map((item) => {
            const isActive = active === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.menuItem}
                onPress={() => {
                  setActive(item.id);
                  setMenuVisible(false);

                  // OPEN MODAL ONLY WHEN ITEM IS “Cancel Investment”
                  if (item.title === "Cancel Invest") {
                    setCancelModalVisible(true);
                  }
                }}
              >
                {/* LEFT DOT */}
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: isActive ? "#C7A348" : "black" },
                  ]}
                />

                {/* ITEM TEXT */}
                <Text
                  style={[
                    styles.menuText,
                    { color: isActive ? "#C7A348" : "black" },
                  ]}
                >
                  {item.title}
                </Text>

                {/* RIGHT GOLDEN DOT */}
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
  onWithdraw={() => {
    setCancelModalVisible(false);
    console.log("Withdraw clicked");
  }}
/>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(90) }}
      >
        {/* Horizontal insight cards */}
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


        {/* Top Summary Cards - Emergency is now Pot-style */}
        <View style={styles.topCardsRow}>
          {/* Emergency: replaced with Pot-style card (same styling as Pot screen) */}
          <TouchableOpacity style={styles.potCardContainer} activeOpacity={0.9}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              {/* left: icon + title */}
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View style={styles.iconWrapper}>
                  <Image
                    source={emergencyimg}
                    style={styles.potImage}
                  />
                </View>

                <View style={{ marginLeft: scale(5), flex: 1 }}>
                  <Text>
                   
  <View
    style={{
      flexDirection: "row",
      alignItems: "center",
    }}
  >
    {/* Orange Dot */} 
    <View
      style={{
        width: scale(6),
        height: scale(6),
        borderRadius: 10,
        backgroundColor: "rgba(253, 159, 71, 1)",
        marginRight: scale(4),
      marginBottom: scale(2),

      }}
    />
    {/* Medium Text */}
    <Text
      style={{
        fontSize: RFValue(9),
        color: "rgba(253, 159, 71, 1)",
        fontWeight: "500",
        
      }}
    >
      Medium
    </Text>
  </View>


                  </Text>
                  <Text style={styles.potTitle} numberOfLines={1} ellipsizeMode="tail">
                    Emergency
                  </Text>
                </View>
              </View>

              {/* right: small chevron/icon */}

            </View>

            {/* amounts row */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: verticalScale(10) }}>
              <Text style={styles.potAmount}>
                <Text style={styles.potCurrency}>AED </Text>
                {Number(emergencySaved).toLocaleString()}
              </Text>

              <Text style={styles.potGoal}>
                <Text style={styles.potOfText}>of AED</Text>{Number(emergencyGoal).toLocaleString()}
              </Text>
            </View>

            {/* progress bar */}
            <ProgressBar
              progress={Math.min(Math.max(emergencyProgress, 0), 1)}
              color="#C7A348"
              style={styles.progress}
            />

            <Text style={styles.progressText}>
              {(emergencyProgress * 100).toFixed(1)}% Complete
            </Text>
          </TouchableOpacity>

          {/* Second summary card stays as before */}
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
            <Text style={[styles.summaryValue, { color: "black" }]}> <Text style={{ color: "rgba(0, 0, 0, 0.5)", fontSize: scale(9) }}>AED</Text> 0(0%)</Text>
            <Text style={styles.summarySub}>Last month we invest</Text>
            <Text style={{ color: "#C7A348" }}> <Text style={{ color: "rgba(0, 0, 0, 0.5)", fontSize: scale(8), fontWeight: "500" }}>AED </Text>8000</Text>

          </View>
        </View>

        {/* Portfolio */}
 {/* Portfolio Section */}
<View style={styles.section}>
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>Your Portfolio</Text>
    <TouchableOpacity
      onPress={() => {
        if (scrollRef.current) {
          const nextIndex = showProjectedReturn ? 0 : 1;
          scrollRef.current.scrollTo({ x: nextIndex * screenWidth, animated: true });
          setShowProjectedReturn(!showProjectedReturn);
        }
      }}
      style={{
        borderWidth: 1,
        borderColor: "#C7A348",
        paddingHorizontal: scale(12),
        paddingVertical: scale(7),
        borderRadius: scale(10),
      }}
    >
      <Text style={styles.manageText}>
        {showProjectedReturn ? "Change Risk" : "Change Risk"}
      </Text>
    </TouchableOpacity>
  </View>

  {/* Horizontal ScrollView */}
  <ScrollView
    ref={scrollRef}
    horizontal
    pagingEnabled
    showsHorizontalScrollIndicator={false}
    onMomentumScrollEnd={(e) => {
      const pageIndex = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
      setShowProjectedReturn(pageIndex === 1);
    }}
  >
    {/* Pie Chart Card */}
    <View style={{flexDirection:"row",gap:scale(1),}}> 
         <View style={[styles.pieSection, { width: screenWidth - scale(32),borderRadius:scale(10)}]}>
      <View style={styles.chartRow}>
        <View style={styles.pieWrapper}>
          <PieChart
            series={chartData}
            widthAndHeight={130}
            cover={0.7}
            padAngle={0.02}
          />
          <View style={styles.centerLabel}>
            <Text style={styles.centerAED}>
              AED <Text style={styles.centerValue}>6000</Text>
            </Text>
            <Text style={styles.centerReturn}>Current Value</Text>
          </View>
        </View>

        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#9400BD" }]} />
            <Text style={styles.legendText}>Large Corp Funds – 50%</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} />
            <Text style={styles.legendText}>Diversified Funds – 35%</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} />
            <Text style={styles.legendText}>Debt Funds – 15%</Text>
          </View>
         
        </View>
        
      </View>
       <View style={{position:"absolute",right:scale(10),bottom:scale(10)}}>

            <HugeiconsIcon
              icon={InformationCircleIcon}
              size={24}
              color="#000000"
              strokeWidth={1.5}
            />
          </View>
    </View>

    {/* Projected Annual Return Card */}
<View style={[styles.annualSection, { paddingVertical: scale(1),borderRadius:scale(10),overflow:"hidden" }]}>
  <View style={styles.annualchartrow}>
    {/* Left: Line Chart */}
    <View style={{flex:1}}>
      <LineChart
        data={{
          labels: ["", "", "", ""],
          datasets: [
            {
              data: [100,20000, 10000,5000, 12000, 15000],
            },
          ],
        }}
        width={screenWidth / 2.4} // slightly wider for better center fit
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
          alignSelf: "center", //  centers chart
        }}
      />
    </View>

    {/* Right: Text block */}
    <View
      style={{
        justifyContent: "center",
        alignItems: "flex-start",
        flex: 1,
        paddingLeft: scale(40), // small balanced padding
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
        <Text
          style={{
            color: "rgba(0,0,0,0.5)",
            fontSize: moderateScale(11),
          }}
        >
          2 Hour Ago
        </Text>
      </View>
    </View>
  </View>

  <View style={{marginTop: scale(6), position:"absolute",right:scale(10),bottom:scale(10) }}>
    <HugeiconsIcon
      icon={InformationCircleIcon}
      size={24}
      color="#000"
      strokeWidth={1.5}
    />
  </View>
</View>

    </View>

  </ScrollView>
</View>


        {/* Line Chart */}
      <View style={styles.section}>
  <Text style={styles.sectionTitle}>Investment & Withdrawal Trends</Text>
  <Text style={styles.subLabel}>
    Last Month <Text style={{color:"rgba(10, 128, 14, 1)",fontWeight:"500"}}>
      <Text style={{color:"black",fontSize:scale(9)}}>AED</Text> +8000
    </Text>
  </Text>
  <View style={{marginTop: verticalScale(1),
  width: "100%",      // <-- chart ko poora left space mil jayega
  // paddingVertical: scale(5),
  borderWidth: 1,
  borderColor: "rgba(193, 153, 69, 0.1)",
  backgroundColor: "white",
  elevation: 2,
  overflow:"hidden",
  borderRadius: moderateScale(14),
  }}>
<View style={styles.investmentSection}>
  
<LineChart
  data={{
    
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    
    datasets: [{ data: [2000, 4500, 8000, 6000, 7000, 9000] }],
  }}
  width={screenWidth - scale(50)}
  height={verticalScale(145)}   // GAP KAM
  segments={3}  
  yLabelsOffset={30}                // 4 HORIZONTAL LINES
 chartConfig={{
  backgroundGradientFrom: "#FFFFFF",
  backgroundGradientTo: "#FFFFFF",
  color: () => "#C7A348", // Line color
  strokeWidth: 4,
  decimalPlaces: 0,
  labelColor: () => "rgba(0, 0, 0, 0.46)", // Label color (X/Y axis)
  propsForVerticalLabels: {
    fontSize: scale(11),
     textAnchor:"start",
  },
  propsForHorizontalLabels: {
    fontSize: scale(11),
    fontWeight:"500",
     textAnchor:"end",


  },
  propsForDots: { r: '0' },
}}

  withHorizontalLabels={false}
  bezier
  withVerticalLines={false}
  withShadow={false}
  style={{
    borderRadius: moderateScale(16),
    // backgroundColor: "red",
    // paddingVertical: scale(10),
    alignSelf: "flex-start",
    marginLeft: scale(-15),   // LEFT SE THODA ANDAR → CENTER FEEL
    // marginLeft: scale(0),  
  }}


  decorator={() => {
  // March ka index = 2 (0-based: Jan=0, Feb=1, Mar=2)
  const xIndex = 2;
  const chartWidth = screenWidth - scale(50);
  const chartHeight = verticalScale(145);
  const xPos = (chartWidth / 5) * xIndex + scale(15);
  const yPeak = scale(26); // dot height adjust karne ke liye (less = higher)
  const lineTop = scale(9);

  return (
    <>
      {/* Vertical dashed line */}
      <View
        style={{
          position: "absolute",
          left: xPos,
          top: lineTop,
          height: chartHeight - scale(40),
          borderLeftWidth: 1,
          borderColor: "rgba(193, 153, 69, 1)",
          borderStyle: "dashed",
        }}
      />

      {/* Dot on the line */}
      <View
        style={{
          position: "absolute",
          left: xPos - scale(4),
          top: yPeak,
          width: scale(8),
          height: scale(8),
          borderRadius: 8,
          borderWidth:1,
          borderColor:"white",
          backgroundColor: "#C19945",
        }}
      />

      {/* Label text above the line */}
      <View
        style={{
          position: "absolute",
          left: xPos - scale(51),
          top: yPeak - scale(35),
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: scale(9), color: "rgba(0,0,0,0.4)", fontWeight: "500" }}>
          AED{" "}
        </Text>
        <Text style={{ fontSize: scale(11), fontWeight: "700", color: "#C19945" }}>8000</Text>
        <Text style={{ fontSize: scale(11), fontWeight: "600", color: "black", marginLeft: scale(4) }}>
          | 15 Mar 2025
        </Text>
      </View>
    </>
  );
}}

  />
  </View>
</View>
</View>
        {/* Investment History */}
<View style={{ paddingHorizontal: scale(15), marginTop: verticalScale(20) }}>
  <Text
    style={{
      fontSize: RFValue(14),
      fontWeight: "500",
      color: "black",
      marginBottom: verticalScale(10),
    }}
  >
    Investment History
  </Text>

  {[
  {
    id: "1",
    investedtype: "medium",
    type: "CREDIT",
    name: "invested",
    date: "2025-10-05",
    amount: "1000",
    fromIcon: investimg,
    toIcon: emergencyimg,
    toname: "emergency",
  },
  {
    id: "2",
    type: "DEBIT",
    name: "Bank",
    date: "2025-09-15",
    amount: "500",
    fromIcon: bankimg,
    toIcon: emergencyimg,
    toname: "emergency",
  },
].map((item, index) => {
  const isCredit = item.type === "CREDIT";
  const isMedium = item.investedtype === "medium";

  return (
    <View
      key={index}
      style={[
        styles.historyCard,
        isMedium && { borderColor: "rgba(253, 159, 71, 1)" }, // change border color
      ]}
    >
      {/* Left Icon */}
<View
  style={[
    styles.leftIconWrapper,
    isMedium && {
      backgroundColor: "transparent",
      borderColor: "rgba(253, 159, 71, 1)",
    },
  ]}
>
  <Image source={item.fromIcon} style={styles.icon} />
</View>

      {/* Middle Info */}
      <View style={{ flex: 1 }}>
        <Text style={styles.description}>
          {isCredit ? "Received From" : "Paid To"}
        </Text>
        <Text
          style={{
            fontWeight: "500",
            fontSize: RFValue(12),
            color: "#333",
          }}
        >
          {item.name}
        </Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>

      {/* Right Info */}
      <View style={{ alignItems: "flex-end" }}>
       {isMedium && (
  <View
    style={{
      flexDirection: "row",
      alignItems: "center",
      // marginBottom: scale(2),

    }}
  >
    {/* Orange Dot */}
    <View
      style={{
        width: scale(8),
        height: scale(8),
        borderRadius: 10,
        backgroundColor: "rgba(253, 159, 71, 1)",
        marginRight: scale(4),
        marginBottom:scale(3)
      }}
    />
    {/* Medium Text */}
    <Text
      style={{
        fontSize: RFValue(11),
        color: "rgba(253, 159, 71, 1)",
        fontWeight: "600",
      }}
    >
      Medium
    </Text>
  </View>
)}

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={styles.amount}>
            <Text style={{ fontWeight: "500", fontSize: 12 }}>AED</Text>{" "}
            {item.amount}
          </Text>
          <HugeiconsIcon
            icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
            size={scale(16)}
            color={isCredit ? "green" : "red"}
          />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <Text
            style={{
              fontSize: RFValue(10),
              color: "rgba(0, 0, 0, 0.46)",
              fontWeight: "600",
              marginRight: 4,
            }}
          >
            {item.toname}
          </Text>
          <Image
            source={item.toIcon}
            style={{ width: scale(24), height: scale(24) }}
          />
        </View>
      </View>
    </View>
  );
})}

</View>



      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.withdrawButton}
                 
                >
                  <Text style={styles.withdrawButtonText}>Send Money</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.depositButton}
              
                >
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
  labelColor: (opacity = 1) =>` rgba(0,0,0, ${opacity})`,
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

  scrollContainer: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(15),
  },

  card: {
    width: scale(230),
    height: verticalScale(55),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(14),
    marginRight: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#C199451A",
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#000",
  },

  cardSubtitle: {
    fontSize: RFValue(9),
    color: "#00000075",
    fontWeight: "400",
  },

  viewAllCardText: {
    color: "#C19945",
    fontSize: RFValue(9),
    fontWeight: "600",
  },

  topCardsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: scale(12),
    marginTop: verticalScale(2),
  },

  // ===== New Pot-style Emergency card =====
  potCardContainer: {
    flex: 1,
    padding: moderateScale(8),
    borderRadius: moderateScale(12),
    marginHorizontal: scale(4),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.1)",
    backgroundColor: "#FFF",
    minWidth: scale(50),
    elevation: 3,
    shadowColor:"rgba(193, 153, 69, 1)"
    
  },

  iconWrapper: {
    width: width / 6 - scale(14),
    height: width / 6 - scale(14),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },
  potImage: { width: scale(35), height: scale(35), marginBottom: verticalScale(2) },


  potTitle: { fontSize: RFValue(12), fontWeight: "500", color: "black", },
  potSubtitle: { fontSize: RFValue(11), color: "rgba(0,0,0,0.6)", marginTop: verticalScale(2) },

  potAmount: { fontSize: RFValue(12), color: "#000" },
  potCurrency: { fontSize: RFValue(8), fontWeight: "500", color: "rgba(0, 0, 0, 0.5)" },

  potGoal: { fontSize: RFValue(12), fontWeight: "400", color: "black" },
  potOfText: { fontSize: RFValue(8), color: "rgba(0, 0, 0, 0.5)" },

  progress: { borderRadius: 5, height: scale(6), marginTop: verticalScale(8), backgroundColor: 'rgba(193, 153, 69, 0.18)' },
  progressText: { fontSize: RFValue(10), color: "#C7A348", marginTop: verticalScale(6) },

  // ===== existing summary card (kept) =====
  summaryCard: {
    flex: 1,
    padding: moderateScale(8),
    borderRadius: moderateScale(12),
    marginHorizontal: scale(4),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.1)",
    backgroundColor: "#FFF",
    minWidth: scale(50),
    elevation: 3,
    shadowColor:"rgba(193, 153, 69, 1)"
  },
  cardIcon: {
    backgroundColor: "#FFF0E0",
    padding: scale(8),
    borderRadius: 20,
  },
  cardIconGreen: {
    width: width / 7 - scale(10),
    height: width / 7 - scale(10),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },
  summaryTitle: {
    fontFamily: "Poppins-Medium",
    fontSize: moderateScale(13),
    color: "#555",
    marginTop: verticalScale(5),
    fontWeight: "500"
  },
  summaryValue: {
    fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(12),
    color: "rgba(0, 0, 0, 0.5)",
    marginBottom: scale(8),
    marginTop: scale(16)
  },
  summarySub: {
    fontSize: moderateScale(11),
    color: "#999",
    fontFamily: "Poppins-Regular",
  },

  section: { marginTop: verticalScale(20), paddingHorizontal: scale(16) ,  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(17),
    color: "#000",
    fontWeight: "500"
  },
  manageText: {
    fontFamily: "Poppins-Medium",
    color: "#C7A348",
    fontSize: moderateScale(13),
    fontWeight: "500"
  },
  subLabel: {
    color: "black",
    // fontFamily: "Poppins-Regular",
    marginBottom: verticalScale(8),
    fontWeight:"500",
    fontSize:scale(14)

  },
  chartStyle: { borderRadius: moderateScale(16) },

  viewAll: { fontFamily: "Poppins-Medium", color: "#F5B301" },

  historyCard: {
 flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    // Minor shadow for better look
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    // elevation: 2,
    
  },
    description: {
    fontSize: RFValue(12),
    color: "rgba(0, 0, 0, 0.46)",
  },
  historyLeft: { flexDirection: "row", alignItems: "center" },
  historyIcon: { width: scale(32), height: scale(32), marginRight: scale(10) },
  historyName: {
    // fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(12),
  },
  historyDate: {
    fontFamily: "Poppins-Regular",
    fontSize: moderateScale(12),
    color: "#777",
  },
  historyRight: { alignItems: "flex-end" },
  historyAmount: {
    fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(14),
    color: "#000",
  },
  historyType: {
    fontFamily: "Poppins-Regular",
    fontSize: moderateScale(12),
    color: "#F46A6A",
  },
   date: {
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  amount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
  },
  buttonRow: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    padding: scale(20),
    backgroundColor: "#FFF",
    gap:scale(12),
    paddingHorizontal:scale(23)
  },
 
  withdrawButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'red',
    borderRadius: 8,
    paddingVertical: verticalScale(8),
    alignItems: 'center',
  },
  withdrawButtonText: { color: 'red', fontWeight: '500' },
  depositButton: {
    flex: 1,
    backgroundColor: 'green',
    borderRadius: 8,
    paddingVertical: verticalScale(9),
    alignItems: 'center',
  },
  depositButtonText: { color: '#fff', fontWeight: '500' },


  // Pie-Chart doughnut
 pieSection: {
  marginTop: verticalScale(12),
  alignItems: "center",
  width:'49%',
  paddingVertical: scale(20),
  borderWidth: 2,
    borderColor: "rgba(193, 153, 69, 0.1)",
    backgroundColor: "white",
    elevation:2, // zaroori hai Android par shadow dikhne ke liye
    shadowColor: "rgba(193, 153, 69, 0.1)"    
},
investmentSection: {
  // marginTop: verticalScale(1),
  // // width: "100%",      // <-- chart ko poora left space mil jayega
  // paddingVertical: scale(10),
  // borderWidth: 1,
  // borderColor: "rgba(193, 153, 69, 0.1)",
  // backgroundColor: "white",
  // // elevation: 2,
  // borderRadius: moderateScale(14),
paddingTop:scale(30)

}
,

annualSection: {
  marginTop: verticalScale(12),
  alignItems: "center",
  width:'48.50%',
  borderWidth: 3,
  borderColor: "rgba(193, 153, 69, 0.1)",

},
  chartRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    
  },
annualchartrow: {
  flexDirection: "row",
  justifyContent: "flex-start", // chart on left, text on right
  alignItems: "center",
  paddingHorizontal: scale(12),
  marginRight:scale(30)

},


  pieWrapper: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(20),
    marginBottom:scale(30),
  },
  centerLabel: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    marginTop: scale(2),
  },
  centerAED: {
    fontSize: RFValue(5),
    color: "black",
  },
  centerValue: {
    fontSize: RFValue(8),
    fontWeight: "600",
    color: "#000",
  },
  centerReturn: {
    fontSize: RFValue(7),
    color:"rgba(0, 0, 0, 0.5)",
  },
  legendContainer: {
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(6),
  },
  legendDot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    marginRight: scale(8),
  },
  legendText: {
    fontSize: RFValue(10),
    color: "#333",
  },
cardContainer: {
  flexDirection: "row",
  backgroundColor: "white",
  borderRadius: scale(12),
  padding: scale(12),
  marginTop: verticalScale(10),
  alignItems: "center",
  borderColor: "rgba(193, 153, 69, 0.3)",
  borderWidth: 1,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 1,
},

leftIconWrapper: {
  width: scale(48),
  height: scale(48),
  borderRadius: scale(48),
  backgroundColor: "rgba(193, 153, 69, 0.3)",
  justifyContent: "center",
  alignItems: "center",
  marginRight: scale(12),
  borderWidth: 1,
  borderColor: "rgba(193, 153, 69, 0.3)",
},


cardIcon: {
  width: scale(28),
  height: scale(28),
  resizeMode: "contain",
},

cardTitle: {
  fontWeight: "600",
  fontSize: RFValue(12),
  color: "#333",
},

cardDate: {
  fontSize: RFValue(10),
  color: "gray",
  marginTop: 2,
},

cardAmount: {
  fontSize: RFValue(13),
  fontWeight: "600",
  color: "#000",
},

cardType: {
  fontSize: RFValue(10),
  fontWeight: "600",
  marginTop: 4,
},
icon:{
 width: scale(38),
  height: scale(38),
  resizeMode: "contain",
},
 overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex:999,
    // backgroundColor:"rgba(0, 0, 0, 0.46)"
  },

  menuWrapper: {
    position: "absolute",
    right: scale(15),
    top: verticalScale(65),
    backgroundColor: "white",
    borderRadius: scale(12),
    elevation: 2,
    borderWidth:2,
    shadowColor:"rgba(193, 153, 69, 0.1)",
    borderColor:"rgba(193, 153, 69, 0.1)",
    paddingVertical: scale(6),
    width: scale(150),
  },

  menuItem: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(15),
    flexDirection: "row",
    // justifyContent: "space-between",
    alignItems: "center",
    gap:scale(20)
    
  },

  menuText: {
    fontSize: scale(12),
  },

  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: 50,
  },
});

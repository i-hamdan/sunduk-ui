import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  Dimensions,
} from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  MoreVerticalIcon,
  AutoConversationsIcon,
  InformationCircleIcon,

} from "@hugeicons/core-free-icons";
import { LineChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;
const { width } = Dimensions.get("window");
const cardHorizontalPadding = scale(12) * 2; // performanceCard padding * 2 (left+right)
const outerPadding = scale(16) * 2; // performanceContainer horizontal padding * 2 (if needed)
const chartWidth = Math.min(screenWidth - cardHorizontalPadding - scale(16), screenWidth * 0.95);



export default function InvestmentScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: verticalScale(50) }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.topHeader}>
          <Text style={styles.headerTitle}>Investment</Text>
          <View style={styles.topHeaderRight}>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={MessageQuestionIcon}
                size={24}
                color="#C19945"
              />
            </TouchableOpacity>
            <TouchableOpacity style={{ marginLeft: scale(14) }}>
              <HugeiconsIcon icon={MoreVerticalIcon} size={24} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* INSIGHTS SECTION */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.insightsScroll}
        >
          {/* Sharia Insights */}
          <View style={styles.insightBlock}>
            <View style={styles.insightHeader}>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightHeading}>Sharia</Text>
                <Text style={styles.insightHeading}> Insights</Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightSubtext}>Grow</Text>
                <Text style={styles.insightSubtext}> The</Text>
                <Text style={styles.insightSubtext}> Halal</Text>
                <Text style={styles.insightSubtext}> Way</Text>
              </View>
            </View>
            <TouchableOpacity>
              <Text style={[styles.viewAllText, { color: "#C19945" }]}>View All</Text>
            </TouchableOpacity>
          </View>

          {/* Risk Insights */}
          <View style={styles.insightBlock}>
            <View style={styles.insightHeader}>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightHeading}>Risk</Text>
                <Text style={styles.insightHeading}> Insights</Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <Text style={styles.insightSubtext}>Know.</Text>
                <Text style={styles.insightSubtext}> Invest.</Text>
                <Text style={styles.insightSubtext}> Grow.</Text>
              </View>
            </View>
            <TouchableOpacity>
              <Text style={[styles.viewAllText, { color: "#C19945" }]}>View All</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* BALANCE & RETURNS CARDS */}
        <View style={styles.balanceContainer}>
          <View style={styles.balanceCard}>
            <View style={styles.row}>
              <View style={styles.balanceIconBox}>
                <Image
                  source={require("../../assets/addpotimages/Wallet.png")}
                  style={styles.balanceIcon}
                />
              </View>
              <Text style={styles.balanceLabel}>Balance</Text>
            </View>
            <Text style={styles.balanceValue}>
              <Text style={{ fontSize: moderateScale(10), color: "gray" }}>AED</Text>{" "}
              10,500
            </Text>
            <View
              style={{
                justifyContent: "space-between",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text style={styles.balanceSub}>Just started </Text>
              <Text style={styles.balanceHighlight}>Calculating</Text>
            </View>
          </View>

          <View style={[styles.balanceCard, { marginLeft: scale(10) }]}>
            <View style={styles.row}>
              <View style={styles.balanceIconBox}>
                <HugeiconsIcon
                  icon={AutoConversationsIcon}
                  size={24}
                  color="#0A800E"
                />
              </View>
              <Text style={styles.balanceLabel}>Returns</Text>
            </View>
            <Text style={styles.balanceValue}>
              <Text style={{ fontSize: moderateScale(10), color: "gray" }}>AED</Text>{" "}
              0.00
            </Text>
            <View
              style={{
                justifyContent: "space-between",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text style={styles.balanceSub}>We invested till</Text>
              <Text
                style={[styles.balanceHighlight, { color: "#C19945" }]}
              >
                <Text style={{ fontSize: moderateScale(9), color: "gray" }}>AED</Text>{" "}
                10,500
              </Text>
            </View>
          </View>
        </View>

        {/* PERFORMANCE SECTION */}
        <View style={styles.performanceContainer}>
          <Text style={styles.performanceHeading}>Performance</Text>

          <View style={styles.performanceCard}>
            <View style={styles.chartWrapper}>
              {/*
              <Image
                source={require("../../assets/Graphinitialimg.png")}
                style={styles.performanceBars}
              /> */}

<LineChart
  data={{
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [{ data: [2000, 4500, 8000, 6000, 7000, 9000] }],
  }}
  width={chartWidth}                     // use chartWidth variable
  height={verticalScale(145)}
  segments={3}
  yLabelsOffset={30}
  chartConfig={{
    backgroundGradientFrom: "#FFFFFF",
    backgroundGradientTo: "#FFFFFF",
    color: () => "#C7A348",
    strokeWidth: 4,
    decimalPlaces: 0,
    labelColor: () => "rgba(0, 0, 0, 0.46)",
    propsForVerticalLabels: { fontSize: scale(11), textAnchor: "start" },
    propsForHorizontalLabels: { fontSize: scale(11), fontWeight: "500", textAnchor: "end" },
    propsForDots: { r: '0' },
  }}
  withHorizontalLabels={false}
  bezier
  withVerticalLines={false}
  withShadow={false}
  style={{
    borderRadius: moderateScale(16),
    alignSelf: "center",   // center the chart inside the wrapper
    marginLeft: scale(-60),         // remove your negative offset
    paddingVertical: 0,
  }}
  decorator={() => {
    // Use same chartWidth here
    const xIndex = 2; // March index
    const localChartWidth = chartWidth;
    const chartHeight = verticalScale(145);
    // Because chart draws points across labels length-1 segments => divide by (labels-1)
    const segmentsCount = 5; // for 6 labels segments = 5
    const xPos = (localChartWidth / segmentsCount) * xIndex + scale(12); // adjust +12 for left padding if any
    const yPeak = scale(26);
    const lineTop = scale(9);

    return (
      <>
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
        <View
          style={{
            position: "absolute",
            left: xPos - scale(4),
            top: yPeak,
            width: scale(8),
            height: scale(8),
            borderRadius: 8,
            borderWidth: 1,
            borderColor: "white",
            backgroundColor: "#C19945",
          }}
        />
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


        {/* POT SECTION */}
        <View style={styles.potContainer}>
          <View style={styles.potHeader}>
            <Text style={styles.potHeading}>Pot</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {[
            { name: "umrah", amount: "2,500", status: "Just beginning", Growyourfunds: "+1200" },
            { name: "Emergency", amount: "8,000", status: "Just beginning", Growyourfunds: "+4000", investType: "High", ProfitandLoss: "Its beginning" },
            { name: "Hajj", amount: "8,712", status: "Growing", Growyourfunds: "+1200", investType: "Medium", ProfitandLoss: "+712(+7.51%)" },
            { name: "Education", amount: "5,000", status: "Growing", Growyourfunds: "+2800" },
            { name: "Travel", amount: "5,600", status: "Growing", Growyourfunds: "+2400", investType: "Low", ProfitandLoss: "+312(+3.51%)" },
          ]
            // 🔽 Sort: ones with investType come first
          .sort((a, b) => (b.investType ? 1 : 0) - (a.investType ? 1 : 0))
          .map((item, index) => (
            <View key={index} style={styles.potCard}>
              {/* LEFT: icon + text (takes remaining space) */}

              <View style={styles.potLeft}>
                <View style={styles.potLeft2}>
                  <View style={styles.potIconWrap}>
                    <Image source={require("../../assets/addpotimages/carimg.png")} style={styles.potIcon} />
                  </View>

                  <View style={styles.potLeftContent}>
                    {item.investType && (
                      <View style={styles.listItem}>
                        <Text style={[
                          styles.bullet,
                          {
                            color: item.investType === "High" ? "#B5179E"
                              : item.investType === "Medium" ? "#FD9F47"
                                : "#F4C430",
                            fontWeight: "500",
                            fontSize: moderateScale(12),
                          }
                        ]}>{"\u2022"}</Text>

                        <Text style={{
                          color: item.investType === "High" ? "#B5179E"
                            : item.investType === "Medium" ? "#FD9F47"
                              : "#F4C430",
                          fontWeight: "500",
                          fontSize: moderateScale(12),
                        }}>
                          {item.investType}
                        </Text>
                      </View>
                    )}

                    <Text style={styles.potName}>{item.name}</Text>

                    <Text style={styles.potAmount}>
                      <Text style={{ fontSize: moderateScale(10), color: "#00000075",fontWeight:"500" }}>AED</Text>{" "}
                      {item.amount}
                    </Text>
                  </View>

                </View>

                {/* small helper text under amount */}
                {!item.ProfitandLoss && (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: scale(4), width: "100%"}}>
                    <HugeiconsIcon
                      icon={InformationCircleIcon}
                      size={moderateScale(20)}
                      color="#00000075"
                    />
                    <Text style={styles.potNote}>
                      Returns are not Guarantee.Based on moderate risk portfolio
                    </Text>
                  </View>
                )}
              </View>

              {/* RIGHT: fixed width column for status / grow / button */}
              <View style={styles.potRight}>
                <View style={{ alignItems: "flex-end", }}>
                  {!item.ProfitandLoss ? (
                    <Text style={styles.potStatusSuffix}>Grow your fund faster</Text>
                  ):(<Text style={styles.potStatusSuffix}>Over All Loss & Profit</Text>)}
                  <View style={{ flexDirection: "row",gap:scale(4) }}>
                    <View style={{flexDirection:"row",alignItems:"center",gap:scale(1)}}>
                      <Text style={{
                        fontSize: moderateScale(9),
                        color: "#00000075",
                        textAlign: "right",
                      }}>{item.ProfitandLoss !== "Its beginning"?"AED":""}</Text><Text style={styles.amount}>{item.ProfitandLoss ? item.ProfitandLoss : item.Growyourfunds}</Text>
                    </View>
                    <HugeiconsIcon
                      icon={AutoConversationsIcon}
                      size={moderateScale(18)}
                      color="#0A800E"
                    />
                  </View>
                </View>

                {!item.ProfitandLoss && (
                  <Text style={styles.potStatusSuffix}>in year</Text>
                )}

                {/* if no ProfitandLoss show button */}
                {!item.ProfitandLoss && (
                  <TouchableOpacity style={styles.investNowBtn}>
                    <Text style={styles.investNowText}>Invest Now</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

/* --------------------- STYLES --------------------- */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    marginTop: verticalScale(10),
    backgroundColor: "#fff",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4 },
      android: { elevation: 4 },
    }),
  },
  headerTitle: { fontSize: moderateScale(22), fontWeight: "600", color: "#C19945" },
  topHeaderRight: { flexDirection: "row", alignItems: "center" },

  insightsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(14),
    paddingHorizontal: scale(6),
  },
  insightBlock: {
    width: width * 0.7, // each card takes 70% of screen width
    backgroundColor: "#fff",
    borderWidth: 1,
    borderRadius: 8,
    padding: scale(12),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowRadius: 6,
    borderColor: "rgba(199, 163, 72, 0.2)",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 3 },
      android: { elevation: 2 },
    }),

  },
  insightsScroll: {
    paddingHorizontal: scale(10),
    gap: scale(6), // adds space between cards
    marginTop: verticalScale(10)
  },
  insightHeader: { alignItems: "center" },
  insightHeader2: { alignItems: "center", marginRight: scale(10) },
  insightHeading: { fontSize: moderateScale(18), fontWeight: "600", color: "#000" },
  insightSubtext: { fontSize: moderateScale(10), color: "gray" },
  viewAllText: { fontSize: moderateScale(13), color: "#000", fontWeight: "600" },

  balanceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: scale(14),
    marginTop: verticalScale(14),
  },
  balanceCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(14),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.2)",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 3 },
      android: { elevation: 2 },
    }),
    gap: verticalScale(4)
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(4),
    justifyContent: "space-between",
  },
  balanceIconBox: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  balanceIcon: { width: scale(30), height: scale(30), resizeMode: "contain" },
  balanceLabel: { fontSize: moderateScale(13), color: "#000", fontWeight: "600" },
  balanceValue: {
    fontSize: moderateScale(17),
    fontWeight: "700",
    color: "#000",
    marginBottom: verticalScale(4),
  },
  balanceSub: { fontSize: moderateScale(11), color: "gray" },
  balanceHighlight: { fontSize: moderateScale(11), color: "#0A800E", fontWeight: "600" },

  // PERFORMANCE
  performanceContainer: {
    marginTop: verticalScale(20),
    paddingHorizontal: scale(16),
  },
  performanceHeading: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#000",
    marginBottom: verticalScale(6),
  },
  // performanceCard: {
  //   backgroundColor: "#fff",
  //   alignItems: "center",
  //   paddingVertical: verticalScale(16),
  // },
  // chartWrapper: {
  //   position: "relative",
  //   width: "95%",
  //   height: verticalScale(150),
  //   justifyContent: "center",
  //   alignItems: "center",
  // },
performanceCard: {
  backgroundColor: "#fff",
  borderRadius: 12,
  padding: scale(12),
  borderWidth: 1,
  borderColor: "rgba(193,153,69,0.15)",
  ...Platform.select({
    ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 3 },
    android: { elevation: 2 },
  }),
  overflow:'hidden'
},
chartWrapper: {
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: scale(8), // give some internal padding so chart doesn't touch card edges
  width: "100%",
},

  performanceBars: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  graphLine: {
    position: "absolute",
    width: "70%",
    height: "70%",
    resizeMode: "contain",
  },
  noDataText: {
    fontSize: moderateScale(9),
    color: "gray",
    marginTop: verticalScale(10),
  },

  // POT
  potContainer: { paddingHorizontal: scale(16) },

  potHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },

  potHeading: { fontSize: moderateScale(16), fontWeight: "600", color: "#000" },

  potCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(199,163,72,0.18)",
  },

  /* left area takes remaining space */
  potLeft: { alignItems: "center", flex: 1, },
  potLeft2: { flexDirection: "row", alignItems: "center", flex: 1, },

  potIconWrap: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    backgroundColor: "#C199454D",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.2)",
  },

  potIcon: {
    width: scale(38),
    height: scale(38),
    resizeMode: "contain",
  },

  /* main left content that can wrap and shrink */
  potLeftContent: {
    flex: 1,
    justifyContent: "center",
  },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  bullet: {
    fontSize: moderateScale(12),
    lineHeight: verticalScale(16),
    marginRight: scale(2),
  },

  potName: { fontSize: moderateScale(14), fontWeight: "600", color: "#000" },

  potAmount: { fontSize: moderateScale(16), color: "#000",fontWeight: "700", },

  potNote: {
    color: "#00000075",
    fontSize: moderateScale(10),
    marginTop: verticalScale(6),
    flexWrap: "wrap",
    fontWeight:"500",
    width: "85%",
  },

  /* RIGHT: fixed width column so it never overflows */
  potRight: {
    width: scale(110),           // fixed responsive width for right block
    alignItems: "flex-end",
    justifyContent: "center",
    marginLeft: scale(6),
  },

  amount: {
    fontSize: moderateScale(14),
    color: "#0A800E",
    textAlign: "right",
    flexWrap: "wrap",
    fontWeight:"600",
  },

  potStatusSuffix: {
    fontSize: moderateScale(11),
    color: "gray",
    textAlign: "right",
    fontWeight: "500"
  },

  investNowBtn: {
    backgroundColor: "#0A800EC2",
    borderRadius: 8,
    paddingVertical: verticalScale(9),
    paddingHorizontal: scale(16),
    marginTop: verticalScale(8),
    alignSelf: "flex-end",
  },

  investNowText: { fontSize: moderateScale(11), color: "#fff", fontWeight: "600" },
});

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
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MessageQuestionIcon,
  MoreVerticalIcon,
} from "@hugeicons/core-free-icons";
import investimg from "../../assets/investimg.png";
import { RFValue } from "react-native-responsive-fontsize";

const screenWidth = Dimensions.get("window").width;
const { width } = Dimensions.get("window");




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
        
        <View style={styles.textbox}>
          <Image source={investimg} style={styles.emoji} />
            <Text style={styles.text}>
            Start growing your money. You{"\n"}
             haven’t made any Invests yet{"\n"}
              Begin today and earn around{"\n"}
            10% returns any pot Fund
                   </Text>

              <View style={styles.footer}>
                       <TouchableOpacity
                           style={[styles.investButton,]}
                           activeOpacity={0.9}
                        
                       >
                           <Text style={styles.investText}>Invest Now</Text>
                       </TouchableOpacity>
                   </View>
           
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
  textbox:{
    // paddingHorizontal:scale(20),
    borderWidth:1,
    borderColor:"rgba(193, 153, 69, 0.3)",
    paddingVertical:moderateScale(18),
    width:"95%",
    marginLeft:scale(10),
    marginTop:scale(20),
    shadowColor:"rgba(193, 153, 69, 0.3)",
    borderRadius:9 

  },
  text:{
    fontSize: RFValue(20),
    color: "rgba(0, 0, 0, 0.46)",
    textAlign: "center",
    marginTop: verticalScale(2),
    lineHeight: RFValue(30),
    fontWeight:"500",
    paddingHorizontal:scale(10)
  },
   emoji: {
    width: scale(60),
    height: scale(60),
    alignSelf: "center",
    marginBottom: verticalScale(20),
    resizeMode: "contain",
  },
    footer: { paddingHorizontal: scale(44), paddingVertical: verticalScale(6), marginTop:scale(65) },
    investButton: { backgroundColor: "#C19A45", paddingVertical: verticalScale(10), borderRadius: scale(10), alignItems: "center" },
    investText: { color: "#fff", fontSize: RFValue(14), fontWeight: "500" },
  
  
});

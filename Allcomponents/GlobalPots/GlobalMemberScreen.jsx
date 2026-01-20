import React, { useContext, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useNavigation, useRoute } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  MoreVerticalCircle01Icon,
  MessageQuestionIcon,
  ArrowDown02Icon,
  ArrowUp02Icon,
  ArrowRight02Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";

import CommonHeader from "../Reuseble componenets/CommonHeader"; // adjust path
import { AppContext } from "../ContextApi";

// Images
import Muneeb from "../../assets/globalchatscreen/Muneeb.jpg"
import Abdullah from "../../assets/globalchatscreen/Abdullah.jpg"
import IslamSir from "../../assets/globalchatscreen/IslamSir.jpg"
import Bilal from "../../assets/globalchatscreen/Bilal.jpg"
import Model from "../../assets/globalchatscreen/Model1.jpg"
import Model2 from "../../assets/globalchatscreen/Model2.jpg"
import User from "../../assets/addpotimages/user.png"


const GOLD = "#C19945";
const SURFACE = "#FFFFFF";

const TABS = ["Overview", "Document", "Members", "Transactions", "Chats"];


const members = [
  {
    id: "1",
    name: "Muneeb ur Rahman",
    contactNumber: "+91 9090909090",
    isAdmin: true,
    contributedBalance: 500,
    isAnonymous: false,
    location: "Bhopal India",
    icon: Muneeb
  },
  {
    id: "2",
    name: "Abdullah Ahmed",
    contactNumber: "+971 555555",
    isAdmin: false,
    contributedBalance: 2600,
    isAnonymous: false,
    location: "Delhi India",
    icon: Abdullah
  },
  {
    id: "3",
    name: "Islam Sir",
    contactNumber: "+971 77778888",
    isAdmin: false,
    contributedBalance: 0,
    isAnonymous: false,
    location: "Abu Dhabi UAE",
    icon: IslamSir
  },
  {
    id: "4",
    name: "Mohammad Bilal",
    contactNumber: "+91 8080808080",
    isAdmin: false,
    contributedBalance: 2600,
    isAnonymous: false,
    location: "Dubai UAE",
    icon: Bilal
  },
  {
    id: "5",
    name: "Syed Atif Ali",
    contactNumber: "+91 7000000000",
    isAdmin: true,
    contributedBalance: 1200,
    isAnonymous: false,
    location: "Bhopal India",
    icon: null
  },
  {
    id: "6",
    name: "Mustafa Bhai",
    contactNumber: "+91 9898989898",
    isAdmin: false,
    contributedBalance: 1200,
    isAnonymous: true,
    location: "Bhopal India",
    icon: null
  },
  {
    id: "7",
    name: "Syed Zaid Ali",
    contactNumber: "+971 909090",
    isAdmin: false,
    contributedBalance: 0,
    isAnonymous: false,
    location: "Abu Dhabi UAE",
    icon: null
  }
];

const getInitials = (name) => {
  if (!name) return "";
  const parts = name.split(" ");
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
};


const GlobalMember = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const pot = route?.params?.pot || {};
  const potFirstImage = pot?.images?.[0] || null; //  first image from detail screen
  const tagName = pot?.tagName || pot?.category || "—"; //  right side tag name

  const { activeTab, setActiveTab } = useContext(AppContext);


  const renderItem = ({ item }) => {
    const displayName = item.isAnonymous
      ? "~Anonymous"
      : item.name;

    const nameStyle = item.isAnonymous
      ? { color: "red", fontWeight: "600" }
      : styles.contactName;

    return (
      <TouchableOpacity style={styles.contactCard}>


        {item.icon ?
          <View style={[styles.actionIconContainer, item.isAnonymous && { backgroundColor: "rgba(193, 153, 69, 0.3)" }]}>
            <Image source={item.isAnonymous ? User : item.icon} style={[styles.actionImg, item.isAnonymous && {
              width: scale(40),
              height: scale(40),
              resizeMode: 'contain',
            },]} />
          </View>
          : item.isAnonymous ?
            <View style={[styles.actionIconContainer, item.isAnonymous && { backgroundColor: "rgba(193, 153, 69, 0.3)" }]}>
              <Image source={item.isAnonymous ? User : item.icon} style={[styles.actionImg, item.isAnonymous && {
                width: scale(40),
                height: scale(40),
                resizeMode: 'contain',
              },]} />
            </View>
            :
            <View style={styles.avatarSmall}>
              <Text style={styles.avatarText}>
                {item.isAnonymous ? "A" : getInitials(item.name)}
              </Text>
            </View>
        }
        <View style={{ flex: 1 }}>
          {item.contributedBalance ?
            <Text style={styles.contactPhone}>
              Contributed AED{" "}
              <Text style={styles.lastPaidText}>
                {item.contributedBalance ?? 0}
              </Text>
            </Text>
            :
            <Text style={styles.contactPhone}>
              No contribution has been made yet.
            </Text>
          }
          <View style={[{ flexDirection: "row" }]}>

            <Text style={nameStyle}>
              {displayName}
            </Text>
            {item.isAdmin && (
              <View style={{
                marginLeft: scale(4),
                paddingHorizontal: scale(6),
                paddingVertical: verticalScale(1),
                borderTopLeftRadius: scale(13),
                borderTopRightRadius: scale(10),
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: scale(10),
                alignSelf: "flex-start",
                borderWidth: moderateScale(1.5),
                borderColor: "#C7A348"
              }}>
                <Text style={styles.badgeText}>Admin</Text>
              </View>
            )}
          </View>
          <View style={{ flexDirection: "row", alignItems: 'center', gap: scale(4) }}>
            <HugeiconsIcon
              icon={Location01Icon}
              size={moderateScale(15)}
              color="#00000075"

            />
            <Text style={styles.contactPhone}>{item.location}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.arrowButton}>
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={24}
            color="#C7A348"
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header (same vibe) */}
      <CommonHeader
        navigation={navigation}
        title="Members"
        rightComponent={
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity style={{ marginRight: scale(10) }}>
              <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={24} color="#000" />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Tabs row (with active underline on Members) */}
      <View style={styles.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = tab === "Members";
            return (
              <TouchableOpacity
                key={tab}
                activeOpacity={0.85}
                style={styles.tabItem}
                onPress={() => {
                  if (tab === "Members") return;
                  // other tabs -> back to detail screen, and open that tab
                  setActiveTab(tab)
                  navigation.goBack()
                }}
              >
                <Text style={[styles.tabText, active ? styles.tabTextActive : styles.tabTextInactive]}>
                  {tab}
                </Text>
                {active && <View style={styles.tabUnderline} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.tabsBottomBorder} />
      </View>

      <View style={{ flex: 1, padding: scale(10) }}>

        {/* List */}
        <FlatList
          data={members}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
};

export default GlobalMember;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SURFACE },


  // Tabs (same as your detail screen)
  tabsWrap: { position: "relative" },
  tabsRow: {
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(6),
    alignItems: "center",
  },
  tabItem: {
    marginRight: scale(12),
    paddingBottom: verticalScale(10),
    position: "relative",
  },
  tabText: { fontSize: RFValue(10), fontWeight: "500" },
  tabTextActive: { color: GOLD, fontWeight: "600" },
  tabTextInactive: { color: "black" },
  tabUnderline: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: scale(3),
    backgroundColor: GOLD,
    borderRadius: scale(2),
  },
  tabsBottomBorder: {
    height: 1,
    backgroundColor: "rgba(193,153,69,0.25)",
    width: "100%",
  },

  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
    marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    paddingLeft: moderateScale(10),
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
  title: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
  },
  searchBar: {
    width: "90%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    marginVertical: verticalScale(6),
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    height: verticalScale(45),
  },
  searchBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: moderateScale(8),
  },
  separator: {
    fontWeight: '500',
    color: '#C19945',
    fontSize: RFValue(14),
    marginRight: moderateScale(8),
  },
  toggleButton: {
    paddingVertical: verticalScale(2),
    paddingHorizontal: moderateScale(4),
  },
  toggleText: {
    fontWeight: '600',
    color: '#C19945',
    fontSize: RFValue(14),
  },
  goldenText: {
    color: '#C19945',
    fontWeight: '600',
  },
  sectionTitle: { fontSize: moderateScale(20), fontWeight: "500", color: "#000", },
  viewAll: { fontSize: RFValue(12), fontWeight: "500", color: "black" },
  transactionCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(10),
    alignItems: "center",
    borderColor: "rgba(193,153,69,0.3)",
    borderWidth: 1,
  },
  avatar: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarSmall: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(40),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(14), marginTop: moderateScale(4) },
  transactionName: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  transactionPhone: { fontSize: RFValue(12), color: "#555" },
  transactionDate: { fontSize: RFValue(10), color: "#888", marginBottom: scale(2) },
  amount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
  },
  walletIcon: { width: scale(20), height: scale(20), resizeMode: "contain", marginTop: 4 },
  // contactCard: {
  //   flexDirection: "row",
  //   alignItems: "center",
  //   backgroundColor: "#fff",
  //   borderRadius: scale(12),
  //   borderWidth: 1,
  //   borderColor: "rgba(193,153,69,0.3)",
  //   padding: scale(12),
  //   marginBottom: verticalScale(10),
  // },
  // contactName: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  // contactPhone: { fontSize: RFValue(12), color: "gray" },
  AED: { fontSize: RFValue(9), color: "gray" },
  permissionInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "90%",
    alignSelf: 'center',
  },
  permissionLogo: { width: scale(84), height: scale(84), resizeMode: "contain", marginBottom: verticalScale(20) },
  permissionDesc: { fontSize: RFValue(17), color: "rgba(0, 0, 0, 0.46)", textAlign: "center", fontWeight: "400", marginHorizontal: scale(10), marginBottom: verticalScale(15) },
  permissionButton: { backgroundColor: "#C7A348", borderRadius: scale(4), paddingVertical: verticalScale(6), paddingHorizontal: scale(55) },
  permissionButtonText: { color: "#fff", fontWeight: "600", fontSize: RFValue(15) },
  recentContainer: { paddingHorizontal: scale(5), width: "95%" }, // Reduced padding here, as it's now inside a View with paddingHorizontal: 15
  recentContainer2: { paddingHorizontal: scale(5) },
  recentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: verticalScale(4), marginTop: verticalScale(10) },
  noTransactionText: { textAlign: "center", color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(14), lineHeight: verticalScale(18), marginTop: verticalScale(8), fontWeight: "500", alignSelf: "center", width: "90%" },
  noTransaction: { justifyContent: "center", alignItems: "center", marginTop: verticalScale(20), },
  noTransImg: { width: scale(50), height: scale(50), resizeMode: "contain", marginBottom: verticalScale(0) },
  stickyButton: { position: "absolute", bottom: verticalScale(40), right: scale(20), backgroundColor: "#C7A348", borderRadius: scale(8), paddingVertical: verticalScale(10), paddingHorizontal: scale(12), flexDirection: "row", alignItems: "center", zIndex: 1000 },
  newPaymentText: { color: "#fff", fontWeight: "600", fontSize: RFValue(12) },
  walletText: { fontSize: RFValue(10), color: "#777" },
  lastPaidText: {
    color: "#C7A348",
    fontSize: RFValue(15),
    marginTop: verticalScale(2),
    fontWeight: 700,
  },
  arrowButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(8),
  },

  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(4),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    shadowRadius: 4,
  },
  leftIconWrapper: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  icon: {
    width: scale(40),
    height: scale(40),
    resizeMode: "contain",
  },
  description: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
  },

  // backend user card
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.3)",
    padding: scale(12),
    marginBottom: verticalScale(10),
  },
  contactInfo: {
    flex: 1,
    marginLeft: scale(12),
  },
  arrowButton: {
    padding: scale(4),
    marginLeft: scale(8),
  },
  avatarSmall: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(40),
    backgroundColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(14), marginTop: moderateScale(4) },
  contactName: { fontSize: RFValue(14), fontWeight: "500", color: "#000" },
  contactPhone: { fontSize: RFValue(11), color: "gray" },
  noContactsContainer: { justifyContent: "center", alignItems: "center", marginTop: verticalScale(50) },
  noContactsText: { textAlign: "center", color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(14), fontWeight: "500" },
  loaderContainer: { justifyContent: "center", alignItems: "center", paddingVertical: verticalScale(20) },
  searchingText: { textAlign: "center", color: "#C19945", fontSize: RFValue(14), fontWeight: "500", marginTop: verticalScale(10) },
  badgeContainer: {
    borderWidth: 1,
    borderColor: "#C19945",
    borderTopLeftRadius: 11,
    borderBottomRightRadius: 12,
    borderTopRightRadius: 12,
    // paddingVertical: 2,
    paddingHorizontal: 4,
    alignSelf: "flex-start",
  },
  badgeText: {
    color: "#C9A550", // gold text
    fontWeight: "500",
    fontSize: RFValue(8),
  },

  // icon image
  actionIconContainer: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(205),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C199454D",
    overflow: "hidden",
    marginRight: scale(10)
  },
  actionImg: {
    width: scale(70),
    height: scale(70),
    resizeMode: "contain",
  },


});
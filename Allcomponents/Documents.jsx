import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MoreVerticalIcon,
  Edit02Icon,
  MessageQuestionIcon,
} from "@hugeicons/core-free-icons";

const DOCUMENTS = [
  {
    id: "1",
    title: "Patient checkup",
    img: require("../assets/demoImages/medicalBill.png"), // medical image
  },
  {
    id: "2",
    title: "Medical Invoice",
    img: require("../assets/demoImages/patient.png"), // MRI image
  },
  {
    id: "3",
    title: "Hospital Invoice",
    img: require("../assets/demoImages/medicalBill2.png"),
  },
  {
    id: "4",
    title: "Hospital broucher",
    img: require("../assets/demoImages/medicalTemplate.jpeg"),
  },
];

const Documents = () => {

    const TABS = ["Overview", "Document", "Transactions", "Verified", "Chats"];

    const [activeTab, setActiveTab] = useState("Document");

  return (
    <SafeAreaView style={styles.container}>
      {/* ================= HEADER ================= */}
          <View style={styles.header}>
              <TouchableOpacity
                  onPress={() => {
                      navigation.goBack();
                  }}>
                  <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} />
              </TouchableOpacity>

              {/* <Text style={styles.title}>Testimonials</Text> */}

              <TouchableOpacity onPress={() => {
                  navigation.navigate("FilterScreen")
              }}>
                  <HugeiconsIcon
                      icon={MessageQuestionIcon}
                      size={22}
                      color="rgba(193, 153, 69, 0.8)"
                  />
              </TouchableOpacity>
          </View>

      {/* ================= TAB BAR ================= */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabItem, isActive && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  isActive && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ================= DOCUMENT GRID ================= */}
    <FlatList
  data={DOCUMENTS}
  keyExtractor={(item) => item.id}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={styles.listContainer}
  renderItem={({ item }) => (
    <View style={styles.documentCard}>
      {/* Title */}
        <Text style={styles.documentTitle}>{item.title}</Text>

      {/* Image */}
      <Image source={item.img} style={styles.documentImage} resizeMode="contain" />

    </View>
  )}
/>

    </SafeAreaView>
  );
};

export default Documents;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* Header */
  header: {
       width: "100%",
       flexDirection: "row",
       justifyContent: "space-between",
       alignItems: "center",
       marginBottom: verticalScale(15),
       marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(5),
       paddingHorizontal: scale(10),
       paddingVertical: verticalScale(14),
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

  /* Tabs */
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  tabItem: {
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(10),
  },

  tabText: {
    fontSize: RFValue(12),
    color: "#8B8B8B",
    fontWeight: "500",
  },

  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#C7A348",
  },

  activeTabText: {
    color: "#C7A348",
    fontWeight: "600",
  },

  /* List */
  listContainer: {
    paddingHorizontal: scale(12),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(24),
  },

  documentCard: {
    marginBottom: verticalScale(20),
  },

  documentTitle: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "#C19945",
    marginBottom: verticalScale(6),
  },

  documentImage: {
    maxWidth: moderateScale(335),
    height: verticalScale(400),
    // aspectRatio: 1,
    // borderRadius: moderateScale(12),
    // backgroundColor: "#F3F3F3",
  },

  editIcon: {
    left: scale(2),
    bottom: scale(2),
    padding: scale(6),
  },
});

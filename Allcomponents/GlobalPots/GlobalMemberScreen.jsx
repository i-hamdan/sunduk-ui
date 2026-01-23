import React, { useContext, useEffect, useMemo, useState } from "react";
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
  FileUploadIcon
} from "@hugeicons/core-free-icons";


import { AppContext } from "../ContextApi";

// Images
import Muneeb from "../../assets/globalchatscreen/Muneeb.jpg"
import Abdullah from "../../assets/globalchatscreen/Abdullah.jpg"
import IslamSir from "../../assets/globalchatscreen/IslamSir.jpg"
import Bilal from "../../assets/globalchatscreen/Bilal.jpg"
import Model from "../../assets/globalchatscreen/Model1.jpg"
import Model2 from "../../assets/globalchatscreen/Model2.jpg"
import User from "../../assets/addpotimages/user.png"
import AsyncStorage from "@react-native-async-storage/async-storage";


const GOLD = "#C19945";
const SURFACE = "#FFFFFF";



// const members = [
//   {
//     id: "1",
//     name: "Muneeb ur Rahman",
//     contactNumber: "+91 9090909090",
//     isAdmin: true,
//     contributedBalance: 500,
//     isAnonymous: false,
//     location: "Bhopal India",
//     icon: Muneeb
//   },
//   {
//     id: "2",
//     name: "Abdullah Ahmed",
//     contactNumber: "+971 555555",
//     isAdmin: false,
//     contributedBalance: 2600,
//     isAnonymous: false,
//     location: "Delhi India",
//     icon: Abdullah
//   },
//   {
//     id: "3",
//     name: "Islam Sir",
//     contactNumber: "+971 77778888",
//     isAdmin: false,
//     contributedBalance: 0,
//     isAnonymous: false,
//     location: "Abu Dhabi UAE",
//     icon: IslamSir
//   },
//   {
//     id: "4",
//     name: "Mohammad Bilal",
//     contactNumber: "+91 8080808080",
//     isAdmin: false,
//     contributedBalance: 2600,
//     isAnonymous: false,
//     location: "Dubai UAE",
//     icon: Bilal
//   },
//   {
//     id: "5",
//     name: "Syed Atif Ali",
//     contactNumber: "+91 7000000000",
//     isAdmin: true,
//     contributedBalance: 1200,
//     isAnonymous: false,
//     location: "Bhopal India",
//     icon: null
//   },
//   {
//     id: "6",
//     name: "Mustafa Bhai",
//     contactNumber: "+91 9898989898",
//     isAdmin: false,
//     contributedBalance: 1200,
//     isAnonymous: true,
//     location: "Bhopal India",
//     icon: null
//   },
//   {
//     id: "7",
//     name: "Syed Zaid Ali",
//     contactNumber: "+971 909090",
//     isAdmin: false,
//     contributedBalance: 0,
//     isAnonymous: false,
//     location: "Abu Dhabi UAE",
//     icon: null
//   }
// ];


const mapBackendMembers = (data = []) => {
  return data.map(item => ({
    id: item.uuid,
    name: item.fullName,
    contactNumber: "",
    isAdmin: item.role === "GLOBALPOT_ADMIN",
    contributedBalance: item.contributedAmount ?? 0,
    isAnonymous: false,
    location: item.location ?? "—",
    icon: item.profileImageUrl ? { uri: item.profileImageUrl } : null,
  }));
};


const getInitials = (name) => {
  if (!name) return "";
  const parts = name.split(" ");
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
};


const GlobalMember = () => {
  const route = useRoute();
  
  const pot = route?.params?.data || {};
  const potFirstImage = pot?.images?.[0] || null; //  first image from detail screen
  const tagName = pot?.tagName || pot?.category || "—"; //  right side tag name
  const [filter, setFilter] = useState("ALL");
  

  
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);


  const { BACKEND_URL } = useContext(AppContext);

const mapFilterToBackend = (filter) => {
  switch (filter) {
    case "ADMIN":
      return "ADMIN_ONLY";
    case "ALL":
      return "ALL";
    default:
      return "MEMBER_ONLY";
  }
};

  
useEffect(() => {
  const fetchMembers = async () => {
    try {
      setLoading(true);

            const storedUser = await AsyncStorage.getItem("userData");
            const userData = storedUser ? JSON.parse(storedUser) : null;
            const uuid = userData?.uuid;
      
      const fd = new FormData();
      fd.append("globalPotRequestType", "FETCH_GLOBAL_POT_MEMBERS");
      fd.append("uuid", uuid); // logged-in user uuid
      fd.append("globalPotId", pot?.id || pot?.globalPotId); 
      fd.append("globalPotMemberFilter",mapFilterToBackend(filter));

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });

      const json = await res.json();

      if (json?.status === "SUCCESS") {
        const mapped = mapBackendMembers(json.fetchGlobalMembersDTOS);
        setMembers(mapped);
      }

    } catch (err) {
      console.log("Members fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchMembers();
}, [pot?.id, pot?.globalPotId, BACKEND_URL]);

console.log(members,"this is data of membersssssssssssssssssssssssss");


  const filteredMembers = useMemo(() => {
    switch (filter) {
      case "ADMIN":
        return members.filter(m => m.isAdmin);
      case "CONTRIBUTOR":
        return members.filter(m => m.contributedBalance > 0);
      case "ANONYMOUS":
        return members.filter(m => m.isAnonymous);
      default:
        return members;
    }
  }, [filter,members]);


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
  <View style={{ flex: 1, paddingHorizontal: scale(10), paddingVertical: verticalScale(1) }}>

    {/* CSV BUTTON */}
    <TouchableOpacity style={styles.csvBtn}>
      <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: scale(2) }}>
        <HugeiconsIcon
          icon={FileUploadIcon}
          size={moderateScale(16)}
          color="white"
        />
        <Text style={styles.csvText}>CSV</Text>
      </View>
    </TouchableOpacity>

    {/* FILTER BAR */}
    <View style={styles.filterRow}>
      {[
        { key: "ALL", label: "All" },
        { key: "ADMIN", label: "Admin" },
        { key: "CONTRIBUTOR", label: "Contributor" },
        { key: "ANONYMOUS", label: "Anonymous" },
      ].map(btn => (
        <TouchableOpacity
          key={btn.key}
          onPress={() => setFilter(btn.key)}
          style={[
            styles.filterBtn,
            filter === btn.key && styles.filterBtnActive,
          ]}
        >
          <Text
            style={[
              styles.filterText,
              filter === btn.key && styles.filterTextActive,
            ]}
          >
            {btn.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>

    {/* MEMBERS LIST */}
    <FlatList
      data={filteredMembers}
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
  container: { flex: 1 },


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

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"space-between",
    marginBottom: verticalScale(11),
    marginTop: verticalScale(11)
  },

  filterBtn: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(6),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: "#F5E6C8",
    marginRight: scale(8),
    backgroundColor: "#fff",
  },

  filterBtnActive: {
    backgroundColor: GOLD,
  },

  filterText: {
    fontSize: moderateScale(11),
    color: "#000",
    fontWeight: "500",
  },

  filterTextActive: {
    color: "#fff",
  },

  csvBtn: {
    marginLeft: "auto",
    paddingHorizontal: scale(5),
    paddingVertical: verticalScale(6),
    borderRadius: scale(10),
    backgroundColor: "#0A800EC2",
    marginTop:verticalScale(10)
  },

  csvText: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontWeight: "600",
    lineHeight:moderateScale(16)
  },

});
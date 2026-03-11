import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useRoute } from "@react-navigation/native";

import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowRight02Icon, Location01Icon, FileUploadIcon } from "@hugeicons/core-free-icons";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppContext } from "../ContextApi";

//  Remote Images (VPS / Nginx)
// NOTE: agar import path mismatch ho to apne folder structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';
import axios from "axios";

const GOLD = "#C19945";

const mapBackendMembers = (data = []) => {
  return (data || []).map(item => ({
    id: item.uuid,
    name: item.fullName,
    contactNumber: "",
    isAdmin: item.role === "GLOBALPOT_ADMIN",
    contributedBalance: item.contributedAmount ?? 0,
    isAnonymous: false,
    location: item.location ?? "—",
    // backend se full url aata ho to direct use, warna apne backend ke hisaab se prefix kar lena
    icon: item.profileImageUrl ? { uri: item.profileImageUrl } : null,
  }));
};

const getInitials = (name) => {
  if (!name) return "";
  const parts = String(name).trim().split(" ");
  return (parts[0]?.[0] + (parts[1]?.[0] || "")).toUpperCase();
};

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

const GlobalMember = () => {
  const route = useRoute();
  const pot = route?.params?.data || {};

  const { BACKEND_URL, userData } = useContext(AppContext);

  const [filter, setFilter] = useState("ALL");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentUserRole, setCurrentUserRole] = useState(userData?.role);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [selectionMode, setSelectionMode] = useState(false);

  const toggleMemberSelection = (uuid) => {
  setSelectedMembers(prev => {
    if (prev.includes(uuid)) {
      return prev.filter(id => id !== uuid);
    } else {
      return [...prev, uuid];
    }
  });
};

  const canRemoveMembers =
    currentUserRole === "SUNDUK_PAY_ADMIN" ||
    currentUserRole === "GLOBALPOT_ADMIN";

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);

        const storedUser = await AsyncStorage.getItem("userData");
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const uuid = userData?.uuid;

        const fd = new FormData();
        fd.append("globalPotRequestType", "FETCH_GLOBAL_POT_MEMBERS");
        if (uuid) fd.append("uuid", uuid);
        fd.append("globalPotId", pot?.id || pot?.globalPotId);
        fd.append("globalPotMemberFilter", mapFilterToBackend(filter));

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: fd,
        });

        const json = await res.json();

        if (json?.status === "SUCCESS") {
          const mapped = mapBackendMembers(json.fetchGlobalMembersDTOS);
          setMembers(mapped);
        } else {
          setMembers([]);
        }
      } catch (err) {
        console.log("Members fetch error:", err);
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };

    if (pot?.id || pot?.globalPotId) fetchMembers();
  }, [pot?.id, pot?.globalPotId, BACKEND_URL, filter]);

  const handleRemoveSelected = async () => {
  try {
    if (selectedMembers.length === 0) {
      console.log("No members selected");
      return;
    }

    const potId = pot?.id || pot?.globalPotId;
    const adminUuid = userData?.uuid;

    const fd = new FormData();
    fd.append("globalPotRequestType", "REMOVE_MEMBER");
    fd.append("adminUuid", adminUuid);
    fd.append("globalPotId", potId);

    selectedMembers.forEach((uuid, index) => {
      fd.append(`targetUsersToRemove[${index}]`, uuid);
    });

    console.log("Sending remove payload:", fd._parts);

    const res = await fetch(
      `${BACKEND_URL}/api/sunduk-service/global-pot`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: fd,
      }
    );

    const json = await res.json();
    console.log("Bulk remove response:", json);

    if (json?.status === "SUCCESS") {
      setMembers(prev =>
        prev.filter(member => !selectedMembers.includes(member.id))
      );

      setSelectedMembers([]);
      setSelectionMode(false);
    } else {
      console.log("Remove failed:", json?.message);
    }

  } catch (err) {
    console.log("Bulk remove error:", err);
  }
};

  const filteredMembers = useMemo(() => {
    switch (filter) {
      case "ADMIN":
        return members.filter(m => m.isAdmin);
      case "CONTRIBUTOR":
        return members.filter(m => Number(m.contributedBalance || 0) > 0);
      case "ANONYMOUS":
        return members.filter(m => m.isAnonymous);
      default:
        return members;
    }
  }, [filter, members]);

  const renderItem = ({ item }) => {
    const displayName = item.isAnonymous ? "~Anonymous" : item.name;

    const nameStyle = item.isAnonymous
      ? { color: "red", fontWeight: "600" }
      : styles.contactName;

    const anonymousUserIcon = { uri: IMAGES.addpotimages.user };

    return (
      <TouchableOpacity style={styles.contactCard} activeOpacity={0.9}
      onLongPress={() => canRemoveMembers && setSelectionMode(true)}
      >

        {selectionMode && (
          <TouchableOpacity
            onPress={() => toggleMemberSelection(item.id)}
            style={styles.checkbox}
          >
            <View style={[
              styles.checkboxInner,
              selectedMembers.includes(item.id) && styles.checkboxSelected
            ]} />
          </TouchableOpacity>
        )}

        {item.icon || item.isAnonymous ? (
          <View
            style={[
              styles.actionIconContainer,
              item.isAnonymous && { backgroundColor: "rgba(193, 153, 69, 0.3)" },
            ]}
          >
            <Image
              source={item.isAnonymous ? anonymousUserIcon : item.icon}
              style={[
                styles.actionImg,
                item.isAnonymous && {
                  width: scale(40),
                  height: scale(40),
                  resizeMode: "contain",
                },
              ]}
            />
          </View>
        ) : (
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>
              {item.isAnonymous ? "A" : getInitials(item.name)}
            </Text>
          </View>
        )}

        <View style={{ flex: 1 }}>
          {Number(item.contributedBalance || 0) > 0 ? (
            <Text style={styles.contactPhone}>
              Contributed AED{" "}
              <Text style={styles.lastPaidText}>
                {item.contributedBalance ?? 0}
              </Text>
            </Text>
          ) : (
            <Text style={styles.contactPhone}>No contribution has been made yet.</Text>
          )}

          <View style={{ flexDirection: "row" }}>
            <Text style={nameStyle}>{displayName}</Text>

            {item.isAdmin && (
              <View
                style={{
                  marginLeft: scale(4),
                  paddingHorizontal: scale(6),
                  paddingVertical: verticalScale(1),
                  borderTopLeftRadius: scale(13),
                  borderTopRightRadius: scale(10),
                  borderBottomRightRadius: scale(10),
                  alignSelf: "flex-start",
                  borderWidth: moderateScale(1.5),
                  borderColor: "#C7A348",
                }}
              >
                <Text style={styles.badgeText}>Admin</Text>
              </View>
            )}
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(4) }}>
            <HugeiconsIcon icon={Location01Icon} size={moderateScale(15)} color="#00000075" />
            <Text style={styles.contactPhone}>{item.location}</Text>

            {/* Remove Button */}
            {canRemoveMembers && (
              <TouchableOpacity
                style={styles.removeBtn}
                activeOpacity={0.8}
                onPress={() => handleRemoveSelected(item.id)}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <TouchableOpacity style={styles.arrowButton} activeOpacity={0.8}>
          <HugeiconsIcon icon={ArrowRight02Icon} size={24} color="#C7A348" />
        </TouchableOpacity>

      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1, paddingHorizontal: scale(10), paddingVertical: verticalScale(1) }}>
        {/* CSV BUTTON */}
        <TouchableOpacity style={styles.csvBtn} activeOpacity={0.9}>
          <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: scale(2) }}>
            <HugeiconsIcon icon={FileUploadIcon} size={moderateScale(16)} color="white" />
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
              activeOpacity={0.9}
              style={[styles.filterBtn, filter === btn.key && styles.filterBtnActive]}
            >
              <Text style={[styles.filterText, filter === btn.key && styles.filterTextActive]}>
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* LIST */}
        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={GOLD} />
          </View>
        ) : filteredMembers.length === 0 ? (
          <View style={styles.noContactsContainer}>
            <Text style={styles.noContactsText}>No members found</Text>
          </View>
        ) : (
          <FlatList
            data={filteredMembers}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.id)}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default GlobalMember;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  lastPaidText: {
    color: "#C7A348",
    fontSize: RFValue(15),
    marginTop: verticalScale(2),
    fontWeight: "700",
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

  arrowButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(8),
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

  avatarText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: RFValue(14),
    marginTop: moderateScale(4),
  },

  contactName: { fontSize: RFValue(14), fontWeight: "500", color: "#000" },
  contactPhone: { fontSize: RFValue(11), color: "gray" },

  noContactsContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: verticalScale(50),
  },

  noContactsText: {
    textAlign: "center",
    color: "rgba(0, 0, 0, 0.46)",
    fontSize: RFValue(14),
    fontWeight: "500",
  },

  loaderContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(20),
  },

  badgeText: {
    color: "#C9A550",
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
    marginRight: scale(10),
  },

  actionImg: {
    width: scale(70),
    height: scale(70),
    resizeMode: "contain",
  },

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(11),
    marginTop: verticalScale(11),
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
    marginTop: verticalScale(10),
  },

  csvText: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontWeight: "600",
    lineHeight: moderateScale(16),
  },

  // Remove button styling
  removeBtn: {
    borderWidth: 1,
    borderColor: "#C0392B",
    paddingHorizontal: scale(4),
    paddingVertical: verticalScale(2),
    borderRadius: scale(8),
    marginLeft: scale(12),
  },

  removeText: {
    color: "#C0392B",
    fontSize: RFValue(8),
    fontWeight: "400",
  },

  // Checkbox
  checkbox: {
  width: scale(22),
  height: scale(22),
  borderRadius: scale(6),
  borderWidth: 1.5,
  borderColor: "#C19945",
  justifyContent: "center",
  alignItems: "center",
  marginRight: scale(8),
},

checkboxInner: {
  width: scale(12),
  height: scale(12),
  borderRadius: scale(3),
},

checkboxSelected: {
  backgroundColor: "#C19945",
},

bulkRemoveBtn: {
  backgroundColor: "#C0392B",
  paddingVertical: verticalScale(8),
  borderRadius: scale(10),
  marginBottom: verticalScale(8),
  alignItems: "center",
},

bulkRemoveText: {
  color: "#fff",
  fontWeight: "600",
  fontSize: RFValue(12),
},
});
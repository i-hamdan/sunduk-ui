import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
} from 'react-native';

import GlobalPotOverviewTab from './GlobalPotOverviewTab';
import Documents from './Documents';
import GlobalMember from './GlobalMemberScreen';
import GlobalTransaction from './GlobalTransaction';
import {
  scale,
  verticalScale,
  moderateScale,
} from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  BubbleChatIcon
} from "@hugeicons/core-free-icons";


const { width } = Dimensions.get('window');

const GOLD = '#C19945';
const TAB_INACTIVE = '#000';


export default function GlobalPotTopTabs({ pot, potId, members, isUserMember, fetchMembers }) {

  const navigation = useNavigation()

  const scrollRef = useRef(null);
  const [index, setIndex] = useState(0);


  // this is for amount not updating in the globalpotscreen when comming from chat btn

  //    ADD: State for synced pot data (initialized from prop)
  const [syncedPotData, setSyncedPotData] = useState(pot);

  //    ADD: Callback for when OverviewTab fetches fresh data
  const handlePotDataUpdate = useCallback((freshData) => {
    console.log("📥 [TopTabs] Received updated pot data - Raised:", freshData.raised);
    setSyncedPotData(prev => ({
      ...prev,
      ...freshData,
    }));
  }, []);




  const goToTab = (i) => {
    setIndex(i);
    scrollRef.current?.scrollTo({ x: i * width, animated: true });
  };

  const onSwipeEnd = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(i);
  };

  const isAdmin =
    members.role === "SUNDUK_PAY_ADMIN" ||
    members.role === "GLOBALPOT_ADMIN";

  const isRestrictedView = !isUserMember && !isAdmin;

  const visibleTabs = isRestrictedView
    ? [
      { key: 'overview', title: 'Overview' },
      { key: 'docs', title: 'Document' },
    ]
    : [
      { key: 'overview', title: 'Overview' },
      { key: 'docs', title: 'Document' },
      { key: 'members', title: 'Members' },
      { key: 'tx', title: 'Transactions' },
    ];

  return (
    <View style={{ flex: 1 }}>
      {/* ---------- TAB BAR ---------- */}
      <View style={styles.tabBar}>
        {/* LEFT TABS */}
        <View style={styles.tabsContainer}>
          {visibleTabs.map((tab, i) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabBtn, tab.title == "Transactions" && { flex: scale(1.1) }]}
              onPress={() => goToTab(i)}
              activeOpacity={0.8}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.tabText,
                  { color: index === i ? GOLD : TAB_INACTIVE },
                ]}
              >
                {tab.title}
              </Text>

              {index === i && <View style={styles.indicator} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* CHAT BUTTON */}
        <TouchableOpacity
          style={styles.chatBtn}
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate('GlobalPotChatTransactionScreen', {
              data: syncedPotData,  //    Use synced data instead of original pot
              fromGlobalPot: true, 
            })
          }
        >
          <View style={{ flexDirection: "row", justifyContent: 'center', alignItems: "center", gap: scale(4) }}>
            <HugeiconsIcon
              icon={BubbleChatIcon}
              size={moderateScale(16)}
              color="white"
            />
            <Text style={styles.chatText}>Chat</Text>
          </View>
        </TouchableOpacity>
      </View>



      {/* ---------- PAGES ---------- */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onSwipeEnd}
      >
        {visibleTabs.map((tab) => {
          if (tab.key === "overview") {
            return (
              <View key="overview" style={{ width }}>
                <GlobalPotOverviewTab
                  route={{
                    params: {
                      data: pot,
                      potId: potId,
                      members: members,
                      isUserMember: isUserMember,
                      fetchMembers: fetchMembers,
                    },
                  }}
                  onPotDataUpdate={handlePotDataUpdate}
                />
              </View>
            );
          }

          if (tab.key === "docs") {
            return (
              <View key="docs" style={{ width }}>
                <Documents route={{ params: { data: pot } }} />
              </View>
            );
          }

          if (tab.key === "members") {
            return (
              <View key="members" style={{ width }}>
                <GlobalMember route={{ params: { data: pot } }} />
              </View>
            );
          }

          if (tab.key === "tx") {
            return (
              <View key="tx" style={{ width }}>
                <GlobalTransaction route={{ params: { data: pot } }} />
              </View>
            );
          }

          return null;
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: scale(2),
    borderColor: '#F5E6C8',
    paddingHorizontal: scale(8),
  },

  tabsContainer: {
    flex: scale(1),
    flexDirection: 'row',
  },

  tabBtn: {
    flex: 1,
    paddingVertical: verticalScale(10),
    alignItems: 'center',
  },

  tabText: {
    fontWeight: '500',
    fontSize: moderateScale(12),
  },

  indicator: {
    marginTop: verticalScale(6),
    height: verticalScale(2),
    width: '100%',
    backgroundColor: GOLD,
    borderRadius: moderateScale(2),
    position: "absolute",
    bottom: verticalScale(-1)
  },

  /* CHAT BUTTON */
  chatBtn: {
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    backgroundColor: "#C19945",
    borderColor: GOLD,
    marginLeft: scale(6),
  },

  chatText: {
    color: "white",
    fontSize: moderateScale(16),
    lineHeight: moderateScale(20),
    fontWeight: '600',
  },
});


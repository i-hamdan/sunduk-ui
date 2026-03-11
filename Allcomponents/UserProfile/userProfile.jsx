import React, {useContext, useState, useEffect} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Image,
  StatusBar,
  ToastAndroid,
  ActivityIndicator,
} from 'react-native';
import {HugeiconsIcon} from '@hugeicons/react-native';
import {verticalScale, moderateScale, scale} from 'react-native-size-matters';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  ArrowLeft02Icon,
  Settings01Icon,
  NoteIcon,
  SchoolBell02Icon,
  BookEditIcon,
  PolicyIcon,
  SecurityCheckIcon,
  SolarEnergyIcon,
  LogoutCircle01Icon,
  ArrowRight01Icon,
  MessageQuestionIcon,
  MoneyBag01Icon,
  CharityIcon,
  Copy01Icon,
} from '@hugeicons/core-free-icons';
import {AppContext} from '../ContextApi';
import QRCode from 'react-native-qrcode-svg';
import Clipboard from '@react-native-clipboard/clipboard';
import LogoutModal from './LogoutModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ---------------- LOG HELPERS ----------------
const now = () => new Date().toISOString().slice(11, 19);
const log = (...args) => console.log(`[${now()}]`, ...args);

// ✅ Get initials from name/email/phone
const getInitials = (nameOrId = '') => {
  const raw = String(nameOrId || '').trim();
  if (!raw) return 'U';

  // email
  if (raw.includes('@')) {
    const u = raw.split('@')[0] || '';
    const a = (u[0] || 'U').toUpperCase();
    const b = (u[1] || '').toUpperCase();
    return (a + b).trim() || 'U';
  }

  // phone
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 2) return `${digits[0]}${digits[1]}`;

  // name
  const parts = raw.split(' ').filter(Boolean);
  const first = parts[0]?.[0]?.toUpperCase() || '';
  const last =
    parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : '';
  return (first + last) || 'U';
};

export default function UserProfile({navigation, route}) {
  const {userData} = useContext(AppContext);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [userInfo, setUserInfo] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    profilePhoto: '',
  });

  // ✅ FIXED: Load from AsyncStorage & Context (no MPIN needed here)
  const loadUserData = async () => {
    try {
      setLoading(true);
      log('🔄 UserProfile: Loading user data...');

      // Priority 1: AsyncStorage
      const storedData = await AsyncStorage.getItem('userData');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        log('📥 AsyncStorage data =>', parsed);

        if (parsed.fullName || parsed.email || parsed.phoneNumber) {
          setUserInfo({
            fullName: parsed.fullName || '',
            email: parsed.email || '',
            phoneNumber: parsed.phoneNumber || '',
            profilePhoto: parsed.profilePhoto || '',
          });
          log('✅ Data loaded from AsyncStorage');
          return;
        }
      }

      // Priority 2: Context
      if (userData) {
        log('📌 Using context userData =>', userData);
        setUserInfo({
          fullName: userData.fullName || '',
          email: userData.email || '',
          phoneNumber: userData.phoneNumber || '',
          profilePhoto: userData.profilePhoto || '',
        });
        log('✅ Data loaded from Context');
      }
    } catch (error) {
      log('❌ Load user data error =>', error?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      log('🔄 UserProfile focused - refreshing data');
      loadUserData();
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  const displayName = userInfo.fullName?.trim() || 'User';
  const displayEmail = userInfo.email || 'Not available';

  const initialsSource =
    userInfo.fullName || userInfo.email || userInfo.phoneNumber || '';

  log('📊 Current display:', {
    fullName: displayName,
    email: displayEmail,
    initials: getInitials(initialsSource),
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#C19945" />
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={{width: scale(30)}}
            onPress={() => navigation.goBack()}>
            <HugeiconsIcon icon={ArrowLeft02Icon} color="#fff" size={28} />
          </TouchableOpacity>

          {/* Profile Info */}
          <View style={styles.profileBox}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.loadingText}>Loading...</Text>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.profileInfoContainer}
                  activeOpacity={0.9}
                  onPress={() =>
                    navigation.navigate('AuthMPIN', {
                      requestType: 'USER_DETAILS',
                      onSuccess: () =>
                        navigation.replace('PersonalInfo', {
                          mpinVerified: true,
                        }),
                    })
                  }>
                  {/* Avatar */}
                  {userInfo.profilePhoto ? (
                    <Image
                      source={{uri: userInfo.profilePhoto}}
                      style={styles.avatarContainer}
                    />
                  ) : (
                    <View style={styles.avatarContainer}>
                      <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarText}>
                          {getInitials(initialsSource)}
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* User Info */}
                  <View style={styles.nameSection}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {displayName}
                    </Text>

                    <View style={styles.upiContainer}>
                      <Text style={styles.userUpi} numberOfLines={1}>
                        {displayEmail}
                      </Text>

                      <TouchableOpacity
                        style={styles.copyButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          if (userInfo.email) {
                            Clipboard.setString(userInfo.email);
                            ToastAndroid.show(
                              'Email copied!',
                              ToastAndroid.SHORT,
                            );
                          }
                        }}>
                        <HugeiconsIcon
                          icon={Copy01Icon}
                          color="#FFFFFF75"
                          size={20}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>

                {/* QR Code */}
                <TouchableOpacity style={styles.qrButton} activeOpacity={0.9}>
                  <QRCode
                    value={userInfo.email || 'sunduk-user'}
                    size={moderateScale(60)}
                    color="#000"
                    backgroundColor="#fff"
                    quietZone={2}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* List Items */}
        <View style={styles.listWrapper}>
          {/* Notification */}
          <View style={styles.itemRow}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={SchoolBell02Icon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Notification</Text>
                <Text style={styles.itemSubtitle}>Received via email and app</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{false: '#C199454D', true: '#C19945'}}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Statement & services */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('ShariaFunds')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={BookEditIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Statement & services</Text>
                <Text style={styles.itemSubtitle}>Account statement and more</Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* Terms & Condition */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('TermsAndConditions')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={NoteIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Terms & Condition</Text>
                <Text style={styles.itemSubtitle}>
                  Ensure you read all terms carefully
                </Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* Change Password */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('ChangePasswordScreen')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={SecurityCheckIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Change Password</Text>
                <Text style={styles.itemSubtitle}>Manage Password</Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* My Global Pots */}
          <TouchableOpacity style={styles.itemRow}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={MoneyBag01Icon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>My Global Pots</Text>
                <Text style={styles.itemSubtitle}>Manage your global pots</Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* My contribution & followed */}
          <TouchableOpacity style={styles.itemRow}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={CharityIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>My Contribution & followed</Text>
                <Text style={styles.itemSubtitle}>
                  Manage your contribution in global pots
                </Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* Privacy & Policy */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('PrivacyPolicyPage')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={PolicyIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Privacy & Policy</Text>
                <Text style={styles.itemSubtitle}>Kindly review carefully</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Change MPIN */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('ChangeMPINScreen')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={SecurityCheckIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Change MPIN</Text>
                <Text style={styles.itemSubtitle}>Manage MPIN</Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* Settings */}
          <TouchableOpacity style={styles.itemRow}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={Settings01Icon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Settings</Text>
                <Text style={styles.itemSubtitle}>Delete account</Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* Help and Support */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('FAQ')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={MessageQuestionIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Help and Support</Text>
                <Text style={styles.itemSubtitle}>FAQ</Text>
              </View>
            </View>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={scale(24)}
              color="#C199454D"
            />
          </TouchableOpacity>

          {/* App Update */}
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => navigation.navigate('TechnologyPvt')}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={SolarEnergyIcon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.itemTitle}>App Update available</Text>
                <View style={styles.versionPill}>
                  <Text style={styles.versionText}>v 20.34</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setShowLogoutModal(true)}>
            <View style={styles.itemLeft}>
              <View style={styles.iconBadge}>
                <HugeiconsIcon
                  icon={LogoutCircle01Icon}
                  size={scale(24)}
                  color="#C19945"
                />
              </View>
              <View>
                <Text style={styles.itemTitle}>Logout</Text>
                <Text style={styles.itemSubtitle}>End your session securely</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <LogoutModal
        visible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#FFFFFF'},
  header: {
    backgroundColor: '#C19945',
    paddingHorizontal: scale(10),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(20),
  },
  profileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(18),
    width: '100%',
    paddingRight: scale(6),
  },
  loadingContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  loadingText: {
    color: '#fff',
    marginLeft: scale(10),
    fontSize: moderateScale(14),
  },
  profileInfoContainer: {flexDirection: 'row', alignItems: 'center', flex: 1},
  avatarContainer: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(30),
  },
  avatarText: {
    color: '#C19945',
    fontSize: moderateScale(20),
    fontWeight: '500',
    marginTop: scale(4),
  },
  nameSection: {marginLeft: scale(12), flex: 1, marginRight: scale(8)},
  upiContainer: {flexDirection: 'row', alignItems: 'center'},
  userName: {color: '#fff', fontSize: moderateScale(18), fontWeight: '500'},
  userUpi: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: '400',
    letterSpacing: 0.1,
    flex: 1,
  },
  copyButton: {marginLeft: scale(6)},
  qrButton: {
    backgroundColor: '#fff',
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(6),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  listWrapper: {
    paddingHorizontal: scale(14),
    paddingVertical: scale(24),
    gap: verticalScale(6),
  },
  itemRow: {
    paddingVertical: verticalScale(8),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(4),
  },
  itemLeft: {flexDirection: 'row', alignItems: 'center', gap: scale(10), flex: 1},
  iconBadge: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: '#C199454D',
    borderWidth: 1,
    borderColor: '#C199454D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C19945',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
    elevation: 15,
  },
  itemTitle: {color: '#000', fontSize: moderateScale(15), fontWeight: '400'},
  itemSubtitle: {color: '#C5C5C5', fontSize: moderateScale(10), fontWeight: '400'},
  versionPill: {
    marginLeft: scale(14),
    backgroundColor: 'rgba(193, 153, 69, 0.3)',
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(8),
    shadowColor: '#C19945',
    elevation: 16,
  },
  versionText: {color: '#C19945', fontSize: moderateScale(10), fontWeight: '700'},
  menuItem: {
    paddingVertical: verticalScale(8),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(4),
  },
});
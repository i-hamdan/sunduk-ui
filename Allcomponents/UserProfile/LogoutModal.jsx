import React, { useContext } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { verticalScale, moderateScale, scale } from "react-native-size-matters";
import LogoutIcon from '../../assets/LogoutIcon.png';
import { AppContext } from '../ContextApi';
import { useNavigation } from "@react-navigation/native";

const LogoutModal = ({ visible, onClose }) => {
  const { setUserData } = useContext(AppContext);
  const navigation = useNavigation()

  const handleLogout = () => {
    try {
      onClose();
      setUserData(null);

      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }, 100);

    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Mute Icon */}
          <View style={styles.iconContainer}>
            <Image source={LogoutIcon} style={styles.muteIcon} />
          </View>

          {/* Text */}
          <Text style={styles.title}>Are you sure You Want{"\n"}logout?</Text>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default LogoutModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  card: {
    width: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(18),
    paddingVertical: verticalScale(22),
    paddingHorizontal: scale(18),
    alignItems: "center",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 8,
  },

  muteIcon: {
    width: scale(50),
    height: scale(50),
    resizeMode: 'contain',
  },

  iconWrapper: {
    width: moderateScale(65),
    height: moderateScale(65),
    borderRadius: moderateScale(32),
    backgroundColor: "#F7F2E9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },

  title: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
    marginBottom: verticalScale(22),
    lineHeight: moderateScale(22),
  },

  buttonRow: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
  },

  closeBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    marginRight: scale(8),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF",
  },

  logoutBtn: {
    flex: 1,
    backgroundColor: "#C19945",
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    marginLeft: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },

  closeText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#C19945",
  },

  logoutText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#FFF",
  },
});

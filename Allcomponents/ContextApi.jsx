import React, { createContext, useState, useContext, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Pressable,
  Modal,
  PixelRatio,
  StatusBar,
} from "react-native";
import DeleteImg from "../assets/addpotimages/delete.png";
import Failedimg from "../assets/addpotimages/Failed-removebg-preview.png";
import Successfull from "../assets/addpotimages/successfull.png";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  NoteIcon,
  Share08Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
   Cancel01Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RootNavigation from './RootNavigation'
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";



const AppContext = createContext();
const { width, height } = Dimensions.get("window");

// scale function
const scale = size => (width / 375) * size; // 375 = base iPhone width
const verticalScale = size => (height / 812) * size; // 812 = base iPhone X height
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;


        {/* Modal For Show notification for exeeding amount more than goal amount*/}
  const NotificationForGoalExceed = ({
  modalNotificationForGoalExceed,
  setmodalNotificationForGoalExceed,
  modalNotificationData,
})  => 
        (<Modal
          visible={modalNotificationForGoalExceed}
          transparent
          animationType="slide" // you can change to 'none' if you'd rather
          onRequestClose={() => setmodalNotificationForGoalExceed(false)}
        >
          {/* overlay catches taps anywhere outside popup */}
          <Pressable
            style={NotificationForGoalExceedstyles.modalOverlay}
            onPress={() => setmodalNotificationForGoalExceed(false)}
          >
 
            <Pressable style={NotificationForGoalExceedstyles.popupContainer} onPress={(e) => e.stopPropagation()}       // Prevent overlay press
            >
              <Image
                source={Successfull}
                style={NotificationForGoalExceedstyles.popupImage}
                resizeMode="contain"
              />
  
              <View style={NotificationForGoalExceedstyles.popupText}>
                <Text
                  style={{
                    fontSize: scale(14),
                    fontWeight: "500",
                    color: "black",
                  }}
                >
                  {modalNotificationData?.Title1?modalNotificationData.Title1:""}
                </Text>
                <Text style={{ fontSize: scale(9), color: "black" }}>
                  {modalNotificationData?.Title2?modalNotificationData.Title2:""}
                </Text>
              </View>
  
              {/* the close button just closes; overlay handles close+focus when user taps outside popup */}
              <Pressable
                style={{ marginBottom: scale(30) }}
                onPress={() => setmodalNotificationForGoalExceed(false)}
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={25}
                  color="rgba(213, 18, 18, 0.8)"
                  strokeWidth={3}
                />
              </Pressable>
            </Pressable>
 
          </Pressable>
        </Modal>
        )
  


const AppProvider = (props) => {
  const [userData, setUserData] = useState(null);
  const [WithdrawalDepositCheck, setWithdrawalDepositCheck] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [pots, setPots] = useState([]);
  const [walletId, setWalletId] = useState(null);      //  Add walletId
  const [mainWalletId, setMainWalletId] = useState(null); //  Add mainWalletId
  const [cameFromHome, setCameFromHome] = useState(false);   // for navigating
  const [camefromchatscreen, setcamefromchatscreen] = useState(false);   // for navigating
  const [potsDetailRefresh, setpotsDetailRefresh] = useState(false);
  const [userLoading, setUserLoading] = useState(true);
  const [ChatReminder, setChatReminder] = useState(false);
  // It is for NotificationForGoalExceed
  const [checkgoalamountexceed, setcheckgoalamountexceed] = useState(null);
  const [modalNotificationForGoalExceed, setmodalNotificationForGoalExceed] = useState(false);
  const [modalNotificationData, setmodalNotificationData] = useState(null);

 // For tab stack in globaldetailscreen
const [activeTab, setActiveTab] = useState("Overview");
//  wallet.sundukpay.com
  const Domain_URL = `7522f2261e54.ngrok-free.app`
  const BACKEND_URL = `https://${Domain_URL}`
const IMAGE_BASE_URL = "https://wallet.sundukpay.com/api/sunduk-service/global-pot";


  //  Global modal states
  const [successVisible, setSuccessVisible] = useState(false);
  const [successMPINVisible, setSuccessMPINVisible] = useState(false);

  const [failedVisible, setFailedVisible] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [selectedToPot, setSelectedToPot] = useState(null);
 // It is for NotificationForGoalExceed 
  const prevSuccessVisible = useRef(successVisible);
const prevFailedVisible = useRef(failedVisible);

// delete
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [deleteSuccessVisible, setDeleteSuccessVisible] = useState(false);
  const [deleteFailedVisible, setDeleteFailedVisible] = useState(false);
  const [filters, setFilters] = useState({
    paymentMethod: null,
    transactionType: null,
  });

  // Default app status bar
  const defaultStatusBar = {
    backgroundColor: "#ffffff",
    barStyle: "dark-content",
  };

  // for statusbar and this is only work which is not in potstack
  const useAppStatusBar = (backgroundColor, barStyle = "dark-content") => {
    useFocusEffect(
      useCallback(() => {
        // When screen is focused
        StatusBar.setBackgroundColor(backgroundColor);
        StatusBar.setBarStyle(barStyle);

        return () => {
          // When screen is unfocused → reset to default
          StatusBar.setBackgroundColor(defaultStatusBar.backgroundColor);
          StatusBar.setBarStyle(defaultStatusBar.barStyle);
        };
      }, [backgroundColor, barStyle])
    );
  };


  //     Global functions to trigger modals
  const showSuccess = (data, pot) => {
    setModalData(data);
    setSelectedToPot(pot);
    setSuccessVisible(true);
  };


  const showFailed = (data, pot) => {
    setModalData(data);
    setSelectedToPot(pot);
    setFailedVisible(true);
  };

  useEffect(() => {
    if (!successVisible && !failedVisible) {
      //     Refresh only after modals are closed
      setpotsDetailRefresh(true);
    }
  }, [successVisible, failedVisible]);


  const showDelete = (data) => {
    setModalData(data);
    setDeleteVisible(true);
  };

  // Show delete success
  const showDeleteSuccess = (data) => {
    setModalData(data);
    setDeleteSuccessVisible(true);
  };


  const ShowMPINSuccess = (data) => {
    setModalData(data);
    setSuccessMPINVisible(true)
  };

  // Show delete Failed
  const showDeleteFailed = (data) => {
    setModalData(data);
    setDeleteFailedVisible(true);
  };

// It is for NotificationForGoalExceed
  const showNotificationForGoalExceed = (data) => {
    setmodalNotificationData(data)
    setmodalNotificationForGoalExceed(true)
  };


// It is for NotificationForGoalExceed
useEffect(() => {
  const successJustClosed =
    prevSuccessVisible.current === true && successVisible === false;

  const failedJustClosed =
    prevFailedVisible.current === true && failedVisible === false;

  //     When either modal just closed, THEN show notification
  if ((successJustClosed || failedJustClosed) && checkgoalamountexceed) {
    showNotificationForGoalExceed(checkgoalamountexceed);
    setcheckgoalamountexceed(null);

    setTimeout(() => {
      setmodalNotificationForGoalExceed(false);
      setcheckgoalamountexceed(null);
    }, 3000);
  }

  // update previous modal states
  prevSuccessVisible.current = successVisible;
  prevFailedVisible.current = failedVisible;
}, [successVisible, failedVisible]);



  const hideSuccess = () => {
    setSuccessVisible(false);
    resetForm();
    // setcamefromchatscreen(false)
  };

  const hideFailed = () => {
    setFailedVisible(false);
    resetForm();
  };

  const hideDelete = () => {
    setDeleteVisible(false);
    setModalData(null);
  };

  const hideDeleteSuccess = () => {
    setDeleteSuccessVisible(false);
    setModalData(null);
    if (modalData?.onDone) {
      modalData.onDone(); // optional navigation callback
    }
  };

  const hideDeleteFailed = () => {
    setDeleteFailedVisible(false);
    setModalData(null);
    if (modalData?.onDone) {
      modalData.onDone(); // optional navigation callback
    }
  };

  const resetForm = () => {
    modalData?.setAmount?.("");
    modalData?.setRemark?.("");
    modalData?.setExternalAccount?.("");
  };


  // Load user data from AsyncStorage on app start
  useEffect(() => {
    // Load saved user on app start
    AsyncStorage.getItem('userdata').then(storedUser => {
      if (storedUser) setUserData(JSON.parse(storedUser));
      setUserLoading(false);   // <-- IMPORTANT
    });
  }, []);

  const saveUserData = async (data) => {
    setUserData(data);
    await AsyncStorage.setItem('userdata', JSON.stringify(data));
  };


// refreshUser: re-read storage and optionally refresh from backend
const refreshUser = async (opts = { fetchFromServer: false }) => {
  setUserLoading(true);
  try {
    const raw = await AsyncStorage.getItem("userdata");
    const local = raw ? JSON.parse(raw) : null;
    if (local) {
      setUserData(local);
      if (opts.fetchFromServer && local.uuid) {
        // OPTIONAL: call backend to validate/refresh user — safe try/catch
        try {
          // example fetch (adjust to your API)
          const res = await fetch(`${BACKEND_URL}/api/user/profile`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uuid: local.uuid, requestType: "FETCH_PROFILE" }),
          });
          if (res.ok) {
            const body = await res.json();
            // merge server fields if needed
            const merged = { ...local, ...body };
            setUserData(merged);
            await AsyncStorage.setItem("userdata", JSON.stringify(merged));
          }
        } catch (err) {
          console.warn("refreshUser: server refresh failed", err);
        }
      }
    } else {
      setUserData(null);
    }
  } catch (err) {
    console.warn("refreshUser error", err);
  } finally {
    setUserLoading(false);
  }
};

  //     Success Modal
  const Success = () => (
    <Modal transparent visible={successVisible} animationType="slide">
      <Pressable style={styles.overlay} onPress={hideSuccess}>
        {modalData && (
          <Pressable style={styles.container} onPress={(e) => e.stopPropagation()}       // Prevent overlay press
          >
            {/*  Success Icon */}
            <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Successfull} />
            </View>

            {/*  Title & Date */}
            <Text style={styles.title}>Transfer Successful</Text>
            <Text style={styles.dateText}>{modalData?.date}</Text>

            {/*  User Info */}
            <View style={styles.userinfo}>
              <View style={styles.userBox}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={styles.userboximgcontain}>
                    <Image
                      source={
                        selectedToPot?.img
                          ? selectedToPot.img
                          : modalData?.img
                            ? modalData.img
                            : require("../assets/addpotimages/user.png")
                      }
                      style={styles.avatar}
                    />
                  </View>
                  <View>
                    <Text style={styles.userName}
                      numberOfLines={1}
                    // ellipsizeMode="tail"
                    >
                      {selectedToPot?.name
                        ? selectedToPot.name.length > 9
                          ? selectedToPot.name.slice(0, 9) + "..."
                          : selectedToPot.name
                        : modalData?.name
                          ? modalData.name.length > 9
                            ? modalData.name.slice(0, 9) + "..."
                            : modalData.name
                          : ""
                      }
                    </Text>
                    <Text style={styles.userId} >
                      {modalData?.walletId?.slice(0, 10)}
                      {modalData?.walletId?.length > 8 ? "..." : ""}
                    </Text>
                  </View>
                </View>

                {/*  Amount */}
                <View>
                  <Text style={styles.amountLabel}>Amount</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.currencyText}>
                      {modalData?.amount ? "AED" : ""}
                    </Text>
                    <View style={styles.amountValueRow}>
                      <Text style={styles.amountText}>
                        {modalData?.amount
                          ? String(modalData.amount).slice(0, 8)
                          : ""}
                      </Text>
                      {modalData?.amount && (
                        <HugeiconsIcon
                          icon={
                            WithdrawalDepositCheck === "Withdrawal"
                              ? ArrowUp02Icon
                              : ArrowDown02Icon
                          }
                          size={22}
                          color={
                            WithdrawalDepositCheck === "Withdrawal"
                              ? "red"
                              : "green"
                          }
                          style={styles.amountIcon}
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>

              {/*  Actions */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionBtn}
                  onPress={() => {
                    if (RootNavigation.navigationRef?.isReady()) {
                      if (cameFromHome) {
                        if (camefromchatscreen) {
                          RootNavigation.navigate('TransactionDetailsScreenUser', {
                            data: modalData,
                            pot: selectedToPot,
                            status: 'success',
                          });
                        }
                        else {
                          RootNavigation.navigate('MainTabs', {
                            screen: 'Home',
                            params: {
                              screen: 'TransactionDetailsScreen',
                              params: {
                                data: modalData,
                                pot: selectedToPot,
                                status: 'success',
                              },
                            },
                          });
                        }
                                
                      } else {
                        RootNavigation.navigate('MainTabs', {
                          screen: 'Pots',
                          params: {
                            screen: 'TransactionDetailsScreen',
                            params: {
                              data: modalData,
                              pot: selectedToPot,
                              status: 'success',
                            },
                          },
                        });

                      }
                      hideSuccess()
                    }
                    setcamefromchatscreen(false)
                  }}>
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon
                      icon={NoteIcon}
                      size={18}
                      color="#C19945"
                      strokeWidth={1.5}
                    />
                  </View>
                  <Text style={styles.actionText}>View Details</Text>
                </TouchableOpacity>

                {/* Separator */}
                <View style={styles.separator} />

                <TouchableOpacity style={styles.actionBtn}>
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon
                      icon={Share08Icon}
                      size={18}
                      color="#C19945"
                      strokeWidth={1.5}
                    />
                  </View>
                  <Text style={styles.actionText}>Share Receipt</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/*  Done Button */}
            <TouchableOpacity style={styles.doneBtn} onPress={hideSuccess}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  // visible failedvisible
  // onpress hideFailed




  //     Failed Modal
  const Failed = () => (
    <Modal transparent visible={failedVisible} animationType="slide">
      <Pressable style={styles.overlay} onPress={hideFailed}>
        {modalData && (
          <Pressable style={styles.container} onPress={(e) => e.stopPropagation()}       // Prevent overlay press 
          >
            {/*  Success Icon */}
            <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Failedimg} />
            </View>

            {/*  Title & Date */}
            <Text style={styles.title}>Transfer Failed</Text>
            <Text style={styles.dateText}>{modalData?.date}</Text>

            {/* User Info */}
            <View style={styles.userinfo}>
              <View style={styles.userBox}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={styles.userboximgcontain}>
                    <Image
                      source={
                        selectedToPot?.img
                          ? selectedToPot.img
                          : modalData?.img
                            ? modalData.img
                            : require("../assets/addpotimages/user.png")
                      }
                      style={styles.avatar}
                    />
                  </View>
                  <View>
                    <Text style={styles.userName}
                      numberOfLines={1}
                    // ellipsizeMode="tail"
                    >
                      {selectedToPot?.name
                        ? selectedToPot.name.length > 9
                          ? selectedToPot.name.slice(0, 9) + "..."
                          : selectedToPot.name
                        : modalData?.name
                          ? modalData.name.length > 9
                            ? modalData.name.slice(0, 9) + "..."
                            : modalData.name
                          : ""
                      }
                    </Text>
                    <Text style={styles.userId} >
                      {modalData?.walletId?.slice(0, 10)}
                      {modalData?.walletId?.length > 8 ? "..." : ""}
                    </Text>
                  </View>
                </View>

                {/*   Amount */}
                <View>
                  <Text style={styles.amountLabel}>Amount</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.currencyText}>
                      {modalData?.amount ? "AED" : ""}
                    </Text>
                    <View style={styles.amountValueRow}>
                      <Text style={styles.amountText}>
                        {modalData?.amount
                          ? String(modalData.amount).slice(0, 8)
                          : ""}
                      </Text>
                      {modalData?.amount && (
                        <HugeiconsIcon
                          icon={
                            WithdrawalDepositCheck === "Withdrawal"
                              ? ArrowUp02Icon
                              : ArrowDown02Icon
                          }
                          size={22}
                          color={
                            WithdrawalDepositCheck === "Withdrawal"
                              ? "red"
                              : "green"
                          }
                          style={styles.amountIcon}
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>

              {/*   Actions */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionBtn}
                  onPress={() => {
                    if (RootNavigation.navigationRef?.isReady()) {
                      if (cameFromHome) {
                        RootNavigation.navigate('MainTabs', {
                          screen: 'Home',
                          params: {
                            screen: 'TransactionDetailsScreen',
                            params: {
                              data: modalData,
                              pot: selectedToPot,
                              status: 'failed',
                            },
                          },
                        });
                      } else {
                        RootNavigation.navigate('MainTabs', {
                          screen: 'Pots',
                          params: {
                            screen: 'TransactionDetailsScreen',
                            params: {
                              data: modalData,
                              pot: selectedToPot,
                              status: 'failed',
                            },
                          },
                        });
                      }
                      hideFailed()
                    }
                  }}>
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon
                      icon={NoteIcon}
                      size={18}
                      color="#C19945"
                      strokeWidth={1.5}
                    />
                  </View>
                  <Text style={styles.actionText}>View Details</Text>
                </TouchableOpacity>

                {/* Separator */}
                <View style={styles.separator} />

                <TouchableOpacity style={styles.actionBtn}>
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon
                      icon={Share08Icon}
                      size={18}
                      color="#C19945"
                      strokeWidth={1.5}
                    />
                  </View>
                  <Text style={styles.actionText}>Share Receipt</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/*   Done Button */}
            <TouchableOpacity style={styles.doneBtn} onPress={hideFailed}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  //     Delete Modal
  const DeleteModal = () => (
    <Modal transparent visible={deleteVisible} animationType="slide">
      <Pressable style={deleteModalStyles.overlay} onPress={hideDelete}>
        {modalData && (
          <Pressable style={deleteModalStyles.container}>
            <Image source={DeleteImg} style={deleteModalStyles.Image} />
            <View>
              <Text style={[deleteModalStyles.title, { marginBottom: 0 }]}>Are you sure you want</Text>
              <Text style={deleteModalStyles.title}>to delete?</Text>
            </View>

            {/* Info box */}
            <View style={deleteModalStyles.userinfo}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={deleteModalStyles.userboximgcontain}>
                  <Image
                    source={modalData?.img}
                    style={deleteModalStyles.avatar}
                  />
                </View>
                <View>
                  <Text style={deleteModalStyles.userName} numberOfLines={1} ellipsizeMode="tail">{modalData?.name}</Text>
                  <Text style={deleteModalStyles.userId}>
                    {modalData?.id?.slice(0, 10)}
                    {modalData?.id?.length > 8 ? "..." : ""}
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: scale(2) }}>
                <Text style={{ fontWeight: "600", color: "#777" }}>Amount</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: "flex-end" }}>
                  <Text style={{ fontWeight: "400", color: "black", fontSize: scale(9) }}>
                    AED
                  </Text>
                  <Text style={{ fontWeight: "500", color: "#C19945", fontSize: scale(14) }}>
                    {modalData?.amount != null
                      ? Number(modalData.amount).toLocaleString().slice(0, 8)
                      : "0"}
                  </Text>
                </View>
              </View>

            </View>

            {/* Action buttons */}
            <View style={deleteModalStyles.buttonsRow}>
              <TouchableOpacity
                style={[deleteModalStyles.doneBtnNO,]}
                onPress={hideDelete}
              >
                <Text style={deleteModalStyles.doneBtnTextNO}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[deleteModalStyles.doneBtnYES,]}
                onPress={() => {
                  if (modalData?.onConfirm) modalData.onConfirm(); // 👈 run delete callback
                  hideDelete();
                }}
              >
                <Text style={deleteModalStyles.doneBtnTextYES}>Yes</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  //     Delete Success Modal
  const DeleteSuccess = () => {
    // Function to truncate text if longer than 9 chars
    const truncateName = (name) => {
      if (!name) return "";
      return name.length > 9 ? name.slice(0, 9) + "..." : name;
    };

    return (
      <Modal transparent visible={deleteSuccessVisible} animationType="slide">
        <Pressable style={deleteSuccessStyles.overlay} onPress={hideDeleteSuccess}>
          {modalData && (
            <Pressable style={deleteSuccessStyles.container}>
              {/* Success Icon */}
              <Image source={Successfull} style={deleteSuccessStyles.Image} />

              {/* Title */}
              <Text style={deleteSuccessStyles.title}>Deleted Successfully</Text>
              <Text style={deleteSuccessStyles.subtitle1}>
                Your selected Pot has been deleted
                successfully from the system.
              </Text>

              {/* Info Box */}
              <View style={deleteSuccessStyles.userinfo}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={deleteSuccessStyles.userboximgcontain}>
                    <Image
                      source={modalData?.img}
                      style={deleteSuccessStyles.avatar}
                    />
                  </View>
                  <View>
                    {/* Pot Name with truncation */}    
                    <Text style={deleteSuccessStyles.userName}>
                      {truncateName(modalData?.name)}
                    </Text>
                    <Text style={deleteSuccessStyles.userId}>
                      {modalData?.id?.slice(0, 10)}
                      {modalData?.id?.length > 8 ? "..." : ""}
                    </Text>
                  </View>
                </View>

                <View style={{ marginTop: scale(2) }}>
                  <Text style={{ fontWeight: "600", color: "#777" }}>Amount</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: "flex-end" }}>
                    <Text style={{ fontWeight: "400", color: "black", fontSize: scale(9) }}>
                      AED
                    </Text>
                    <Text style={{ fontWeight: "500", color: "#C19945", fontSize: scale(14) }}>
                      {modalData?.amount ? Number(modalData.amount).toLocaleString().slice(0, 8) : "00"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Done Button */}
              <TouchableOpacity
                style={deleteSuccessStyles.doneBtn}
                onPress={hideDeleteSuccess}
              >
                <Text style={deleteSuccessStyles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    );
  };


  //     Delete Failed Modal
  const DeleteFailed = () => (
    <Modal transparent visible={deleteFailedVisible} animationType="slide">
      <Pressable style={deleteSuccessStyles.overlay} onPress={hideDeleteFailed}>
        {modalData && (
          <Pressable style={deleteSuccessStyles.container}>
            {/* Failed Icon */}
            <Image source={Failedimg} style={deleteSuccessStyles.Image} />

            {/* Title */}
            <Text style={deleteSuccessStyles.title}>Deletion Failed</Text>
            <Text style={deleteSuccessStyles.subtitle2}>
              {modalData?.error}
            </Text>

            {/* Info Box */}
            <View style={deleteSuccessStyles.userinfo}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={deleteSuccessStyles.userboximgcontain}>
                  <Image source={modalData?.img} style={deleteSuccessStyles.avatar} />
                </View>
                <View>
                  <Text style={deleteSuccessStyles.userName} numberOfLines={1} ellipsizeMode="tail">{modalData?.name}</Text>
                  <Text style={deleteSuccessStyles.userId}>
                    {modalData?.id?.slice(0, 10)}
                    {modalData?.id?.length > 8 ? "..." : ""}
                  </Text>
                </View>
              </View>

              <View>
                <Text style={{ fontWeight: "700", color: "#777" }}>Amount</Text>
                <Text style={{ fontWeight: "700", color: "black" }}>
                  AED{" "}
                  <Text style={{ fontWeight: "700", color: "#C19945" }}>
                    {modalData?.amount ? String(modalData.amount).slice(0, 8) : "0.00"}
                  </Text>
                </Text>
              </View>
            </View>

            {/* Done Button */}
            <TouchableOpacity
              style={deleteSuccessStyles.doneBtn}
              onPress={hideDeleteFailed}
            >
              <Text style={deleteSuccessStyles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );


  // MPIN Success modal --------------------------------------------------------
  const MpinSuccess = () => {

    return (
      <Modal transparent visible={successMPINVisible} animationType="slide">
        <Pressable style={MpinSuccessStyles.overlay} onPress={() => {
          setSuccessMPINVisible(false);
          setModalData(null);
        }}>
          {modalData && (
            <Pressable style={MpinSuccessStyles.container}>
              {/* Success Icon */}
              <Image source={Successfull} style={MpinSuccessStyles.Image} />

              {/* Title */}
              <View style={{}}>
                <Text style={MpinSuccessStyles.title}>
                  {modalData.title}
                </Text>
                <Text style={MpinSuccessStyles.subtitle1}>

                  {modalData.name}
                </Text>

              </View>
              {/* Done Button */}
              <TouchableOpacity
                style={MpinSuccessStyles.doneBtn}
                onPress={() => {
                  setSuccessMPINVisible(false)
                  setModalData(null)
                }}
              >
                <Text style={MpinSuccessStyles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    );
  };



  
  //    const Mpinfaild = () => {

  //     return (
  //       <Modal transparent visible={successMPINVisible} animationType="slide">
  //         <Pressable style={MpinSuccessStyles.overlay} onPress={()=>{
  //             setSuccessMPINVisible(false);
  //              setModalData(null);
  //         }}>
  //           {modalData && (
  //             <Pressable style={MpinSuccessStyles.container}>
  //               {/* Success Icon */}
  //               <Image source={Successfull} style={MpinSuccessStyles.Image} />

  //               {/* Title */}
  //              <View style={{}}> 
  //               <Text style={MpinSuccessStyles.title}>
  //                 {modalData.title}
  //               </Text>
  //            <Text style={MpinSuccessStyles.subtitle1}>

  //   {modalData.name}
  // </Text>

  //            </View>
  //               {/* Done Button */}
  //               <TouchableOpacity
  //                 style={MpinSuccessStyles.doneBtn}
  //                 onPress={()=>{
  //                   setSuccessMPINVisible(false)
  //                   setModalData(null)
  //                 }}
  //               >
  //                 <Text style={MpinSuccessStyles.doneBtnText}>Done</Text>
  //               </TouchableOpacity>
  //             </Pressable>
  //           )}
  //         </Pressable>
  //       </Modal>
  //     );
  //   };



  return (
    <AppContext.Provider
      value={{
        userData,
        setUserData: saveUserData, // use saveUserData to also save to AsyncStorage
        userLoading,
        refreshUser,
        walletBalance,
        setWalletBalance,
        pots,
        setPots,
        WithdrawalDepositCheck,
        setWithdrawalDepositCheck,
        showSuccess,
        showFailed,
        showDelete,
        showDeleteSuccess,
        showDeleteFailed,
        BACKEND_URL,
        Domain_URL,
        filters,
        setFilters,
        walletId,          // Expose walletId
        setWalletId,
        mainWalletId,      // Expose mainWalletId
        setMainWalletId,
        useAppStatusBar,   // for statusbar
        cameFromHome,
        setCameFromHome,
        camefromchatscreen,
        setcamefromchatscreen,
        potsDetailRefresh,
        setpotsDetailRefresh,
        ShowMPINSuccess,
        ChatReminder, 
        setChatReminder,
        checkgoalamountexceed, 
        setcheckgoalamountexceed,
        activeTab, 
        setActiveTab,
        IMAGE_BASE_URL,
      }}
    >
      {props.children}
      {/* Global Modals */}
      {/*{props.children} → renders your app UI normally.<Success /> <Failed /> <DeleteModal /> → ensures your modals are always present in the background, waiting to be shown.If you don’t include them here, then even if you call showSuccess() or showDelete(), React won’t render anything because the modal components aren’t mounted in the tree. */}
      {successVisible && <Success />}
      {failedVisible && <Failed />}
      {deleteVisible && <DeleteModal />}
      {deleteSuccessVisible && <DeleteSuccess />}
      {deleteFailedVisible && <DeleteFailed />}
      {successMPINVisible && <MpinSuccess />}
      {modalNotificationForGoalExceed && <NotificationForGoalExceed modalNotificationForGoalExceed={modalNotificationForGoalExceed} setmodalNotificationForGoalExceed={setmodalNotificationForGoalExceed} modalNotificationData={modalNotificationData}/>}

    </AppContext.Provider>
  );
};


const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(10),
  },
  container: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(20),
    paddingBottom: moderateScale(25),
  },
  iconWrapper: {
    marginBottom: verticalScale(12),
  },
  Image: {
    width: scale(65),
    height: scale(65),
    resizeMode: "contain",
  },
  title: {
    fontSize: moderateScale(26),
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(4),
    textAlign: "center",
  },
  dateText: {
    fontSize: moderateScale(18),
    color: "#131519",
    marginBottom: verticalScale(30),
    textAlign: "center",
  },
  userinfo: {
    borderWidth: moderateScale(1),
    borderColor: "rgba(193,153,69,0.5)",
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginBottom: verticalScale(18),
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
  },
  userBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50) / 2,
    backgroundColor: "#C199454D",
    marginRight: moderateScale(8),
  },
  avatar: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(34) / 2,
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(20),
    color: "#000",
    maxWidth: scale(120), // 👈 restrict width so amount/icon always fit
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  amountLabel: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#777",
    marginBottom: verticalScale(4),
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  currencyText: {
    fontSize: moderateScale(10),
    fontWeight: "700",
    color: "#000",
    marginRight: scale(4),
  },
  amountValueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  amountText: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#C19945",
  },
  amountIcon: {
    marginLeft: scale(4),
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(193,153,69,0.5)",
    marginTop: verticalScale(10),
    paddingTop: verticalScale(8),
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: verticalScale(6),
    flexDirection: "row",
    justifyContent: "center",
    gap: moderateScale(10)
  },
  actionText: {
    fontSize: moderateScale(11),
    fontWeight: "700",
    color: "#444",
    marginTop: verticalScale(4),
  },
  separator: {
    width: StyleSheet.hairlineWidth,
    height: "60%",
    backgroundColor: "black",
  },
  iconcontainer: {
    backgroundColor: "#C199454D",
    width: scale(35),       // ensures it's square
    height: scale(35),
    borderRadius: scale(35) / 2,  // makes it a perfect circle
    alignItems: "center",   // vertically center any children
    justifyContent: "center"// horizontally center
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "100%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(10),
    alignItems: "center",
    marginTop: verticalScale(12),
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
});


// delete stylesheet
const deleteModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(20),          // scaled
    paddingBottom: moderateScale(25),    // scaled
  },
  Image: {
    width: scale(60),                    // scaled
    height: scale(60),                   // scaled
    resizeMode: "contain",
    marginBottom: verticalScale(10),     // scaled
  },
  title: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#222",
    marginBottom: verticalScale(20),     // scaled
    textAlign: "center",
  },
  userinfo: {
    borderWidth: moderateScale(1),
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },

  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(55),
    height: scale(55),
    borderRadius: scale(55) / 2,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: moderateScale(6),
  },
  avatar: {
    width: scale(40),
    height: scale(40)
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(18),         // scaled
    color: "black",
    maxWidth: scale(120), // 👈 restrict width so amount/icon always fit
  },
  userId: {
    fontSize: moderateScale(12),         // scaled
    color: "#777"
  },
  doneBtnNO: {
    backgroundColor: "#D51212",
    width: "45%",
    paddingVertical: verticalScale(12),  // scaled
    borderRadius: moderateScale(8),      // scaled
    alignItems: "center",
  },
  doneBtnYES: {
    backgroundColor: "#fff",
    borderColor: "#0A8E0E",
    borderWidth: moderateScale(1),
    width: "45%",
    paddingVertical: verticalScale(12),  // scaled
    borderRadius: moderateScale(8),      // scaled
    alignItems: "center",
  },
  doneBtnTextNO: {
    color: "#fff",
    fontSize: moderateScale(16),         // scaled
    fontWeight: "700",
    textAlign: "center",
  },
  doneBtnTextYES: {
    color: "#0A8E0E",
    fontSize: moderateScale(16),         // scaled
    fontWeight: "700",
    textAlign: "center",
  },

  buttonsRow: {
    flexDirection: "row",
    marginTop: verticalScale(10),
    width: "90%",
    // gap: moderateScale(25),
    justifyContent: "space-between"
  },
});



const deleteSuccessStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(20),
    paddingBottom: moderateScale(25),
  },
  Image: {
    width: scale(60),
    height: scale(60),
    resizeMode: "contain",
    marginBottom: verticalScale(10),
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: "800",
    color: "#000",
    marginBottom: verticalScale(6),
    textAlign: "center",
  },
  subtitle1: {
    fontSize: moderateScale(14),
    color: "#555",
    textAlign: "center",
  },
  subtitle2: {
    fontSize: moderateScale(14),
    color: "#555",
    marginBottom: verticalScale(20),
    textAlign: "center",
  },
  userinfo: {
    borderWidth: moderateScale(1),
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(55),
    height: scale(55),
    borderRadius: scale(55) / 2,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: moderateScale(6),
  },
  avatar: {
    width: scale(40),
    height: scale(40),
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(18),
    color: "black",
    maxWidth: scale(120), // 👈 restrict width so amount/icon always fit
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "90%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
});

//         MPIN STYLES ----------------------------

const MpinSuccessStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(15),
    paddingBottom: moderateScale(25),
    paddingVertical: moderateScale(45),
  },
  Image: {
    width: scale(95),
    height: scale(95),
    resizeMode: "contain",
    marginBottom: verticalScale(18),
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(6),
    textAlign: "center",
  },
  subtitle1: {
    fontSize: moderateScale(14),
    color: "#555",
    textAlign: "center",
  },
  subtitle2: {
    fontSize: moderateScale(14),
    color: "#555",
    marginBottom: verticalScale(20),
    textAlign: "center",
  },
  userinfo: {
    borderWidth: moderateScale(1),
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(55),
    height: scale(55),
    borderRadius: scale(55) / 2,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: moderateScale(6),
  },
  avatar: {
    width: scale(40),
    height: scale(40),
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(18),
    color: "black",
    maxWidth: scale(120), // 👈 restrict width so amount/icon always fit
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "90%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
    marginTop: scale(25)
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
})


// Styling For Show notification for exeeding amount more than goal amount
const NotificationForGoalExceedstyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },
    popupContainer: {
      width: "90%",
      backgroundColor: "#fff",
      borderWidth: 1,
      borderColor: "rgba(193, 153, 69, 1)",
      paddingVertical: scale(10),
      paddingHorizontal: scale(15),
      marginBottom: scale(10),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      
    },
    popupImage: { width: scale(50), height: scale(50), marginRight: scale(10) },
    popupText: { flex: 1 },


})


export { AppContext, AppProvider };

// ContextApi.js (AppContext / AppProvider)

import React, {
  createContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Pressable,
  Modal,
  StatusBar,
} from "react-native";

import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  NoteIcon,
  Share08Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as RootNavigation from "./RootNavigation";
import { useFocusEffect } from "@react-navigation/native";

// this is for index.js backend_url
import { setBackendUrl } from '../AppConfig'; 



// VPS images
// NOTE: import path ko apne project structure ke mutabiq adjust kar lena.
// If this file is in `Allcomponents/ContextApi.js` and your images.js is `src/constants/images.js` then:
import { IMAGES } from '../src/utils/constants/images';

const AppContext = createContext();
const { width, height } = Dimensions.get("window");

// scale function (your existing logic)
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

// helpers
const asUri = (u) => ({ uri: u });
const resolveImg = (img, fallback) => {
  if (!img) return fallback;
  if (typeof img === "string") return { uri: img };
  if (typeof img === "object" && img.uri) return { uri: img.uri };
  return img; // in case require(...) is still passed from some other screen
};

//      mapped remote modal images
const MODAL_IMG = {
  delete: asUri(IMAGES.addpotimages.delete),
  failed: asUri(IMAGES.addpotimages.failedRemovebgPreview),
  success: asUri(IMAGES.addpotimages.successfull),
  user: asUri(IMAGES.addpotimages.user),
};

// -------------------- NotificationForGoalExceed --------------------
const NotificationForGoalExceed = ({
  modalNotificationForGoalExceed,
  setmodalNotificationForGoalExceed,
  modalNotificationData,
}) => (
  <Modal
    visible={modalNotificationForGoalExceed}
    transparent
    animationType="slide"
    onRequestClose={() => setmodalNotificationForGoalExceed(false)}
  >
    <Pressable
      style={NotificationForGoalExceedstyles.modalOverlay}
      onPress={() => setmodalNotificationForGoalExceed(false)}
    >
      <Pressable
        style={NotificationForGoalExceedstyles.popupContainer}
        onPress={(e) => e.stopPropagation()}
      >
        <Image
          source={MODAL_IMG.success}
          style={NotificationForGoalExceedstyles.popupImage}
          resizeMode="contain"
        />

        <View style={NotificationForGoalExceedstyles.popupText}>
          <Text style={{ fontSize: scale(14), fontWeight: "500", color: "black" }}>
            {modalNotificationData?.Title1 ? modalNotificationData.Title1 : ""}
          </Text>
          <Text style={{ fontSize: scale(9), color: "black" }}>
            {modalNotificationData?.Title2 ? modalNotificationData.Title2 : ""}
          </Text>
        </View>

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
);

// -------------------- Provider --------------------
const AppProvider = (props) => {
  const [userData, setUserData] = useState(null);
  
    // CHANGE: Use useRef instead of useState
  const WithdrawalDepositCheck = useRef(null);
  
  const [walletBalance, setWalletBalance] = useState(0);
  const [pots, setPots] = useState([]);
  const [walletId, setWalletId] = useState(null);
  const [mainWalletId, setMainWalletId] = useState(null);

  const [cameFromHome, setCameFromHome] = useState(false);
  const [camefromchatscreen, setcamefromchatscreen] = useState(false);
  const [potsDetailRefresh, setpotsDetailRefresh] = useState(false);

  const [userLoading, setUserLoading] = useState(true);
  const [ChatReminder, setChatReminder] = useState(false);

  // NotificationForGoalExceed
  const [checkgoalamountexceed, setcheckgoalamountexceed] = useState(null);
  const [modalNotificationForGoalExceed, setmodalNotificationForGoalExceed] =
    useState(false);
  const [modalNotificationData, setmodalNotificationData] = useState(null);

  // For tab stack in globaldetailscreen
  const [activeTab, setActiveTab] = useState("Overview");

  // wallet.sundukpay.com
  const Domain_URL = `postfoetal-nonancestrally-viki.ngrok-free.dev`;
  const BACKEND_URL = `https://${Domain_URL}`;
  const IMAGE_BASE_URL = "https://wallet.sundukpay.com/api/sunduk-service/global-pot";


  // Set the backend URL in the config module when provider mounts
  useEffect(() => {
    setBackendUrl(BACKEND_URL);
  }, [BACKEND_URL]);



  // Global modal states
  const [successVisible, setSuccessVisible] = useState(false);
  const [successMPINVisible, setSuccessMPINVisible] = useState(false);
  const [failedVisible, setFailedVisible] = useState(false);

  const [modalData, setModalData] = useState(null);
  const [selectedToPot, setSelectedToPot] = useState(null);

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

  // statusbar helper (works in screens not in potstack)
  const useAppStatusBar = (backgroundColor, barStyle = "dark-content") => {
    useFocusEffect(
      useCallback(() => {
        StatusBar.setBackgroundColor(backgroundColor);
        StatusBar.setBarStyle(barStyle);

        return () => {
          StatusBar.setBackgroundColor(defaultStatusBar.backgroundColor);
          StatusBar.setBarStyle(defaultStatusBar.barStyle);
        };
      }, [backgroundColor, barStyle])
    );
  };


  // ADD: Stable setter function that doesn't cause re-renders
  const setWithdrawalDepositCheck = useCallback((value) => {
    WithdrawalDepositCheck.current = value;
  }, []);



  // Global functions to trigger modals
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
      setpotsDetailRefresh(true);
    }
  }, [successVisible, failedVisible]);

  const showDelete = (data) => {
    setModalData(data);
    setDeleteVisible(true);
  };

  const showDeleteSuccess = (data) => {
    setModalData(data);
    setDeleteSuccessVisible(true);
  };

  const ShowMPINSuccess = (data) => {
    setModalData(data);
    setSuccessMPINVisible(true);
  };

  const showDeleteFailed = (data) => {
    setModalData(data);
    setDeleteFailedVisible(true);
  };

  // NotificationForGoalExceed
  const showNotificationForGoalExceed = (data) => {
    setmodalNotificationData(data);
    setmodalNotificationForGoalExceed(true);
  };

  useEffect(() => {
    const successJustClosed =
      prevSuccessVisible.current === true && successVisible === false;

    const failedJustClosed =
      prevFailedVisible.current === true && failedVisible === false;

    if ((successJustClosed || failedJustClosed) && checkgoalamountexceed) {
      showNotificationForGoalExceed(checkgoalamountexceed);
      setcheckgoalamountexceed(null);

      setTimeout(() => {
        setmodalNotificationForGoalExceed(false);
        setcheckgoalamountexceed(null);
      }, 3000);
    }

    prevSuccessVisible.current = successVisible;
    prevFailedVisible.current = failedVisible;
  }, [successVisible, failedVisible, checkgoalamountexceed]);

  const resetForm = () => {
    modalData?.setAmount?.("");
    modalData?.setRemark?.("");
    modalData?.setExternalAccount?.("");
  };

  const hideSuccess = () => {
    setSuccessVisible(false);
    resetForm();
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
    if (modalData?.onDone) modalData.onDone();
  };

  const hideDeleteFailed = () => {
    setDeleteFailedVisible(false);
    setModalData(null);
    if (modalData?.onDone) modalData.onDone();
  };

  // Load user data from AsyncStorage on app start
  useEffect(() => {
    (async () => {
      try {
        //      Support both keys to avoid breaking existing data
        const stored1 = await AsyncStorage.getItem("userData");
        const stored2 = stored1 ? null : await AsyncStorage.getItem("userdata");
        const storedUser = stored1 || stored2;

        if (storedUser) setUserData(JSON.parse(storedUser));
      } catch (e) {
        console.warn("Failed to read user from storage", e);
      } finally {
        setUserLoading(false);
      }
    })();
  }, []);

  const saveUserData = async (data) => {
    setUserData(data);
    //      Write to both keys (safe migration)
    await AsyncStorage.setItem("userData", JSON.stringify(data));
    await AsyncStorage.setItem("userdata", JSON.stringify(data));
  };

  // refreshUser: re-read storage and optionally refresh from backend
  const refreshUser = async (opts = { fetchFromServer: false }) => {
    setUserLoading(true);
    try {
      const raw1 = await AsyncStorage.getItem("userData");
      const raw2 = raw1 ? null : await AsyncStorage.getItem("userdata");
      const raw = raw1 || raw2;

      const local = raw ? JSON.parse(raw) : null;

      if (local) {
        setUserData(local);

        if (opts.fetchFromServer && local.uuid) {
          try {
            const res = await fetch(`${BACKEND_URL}/api/user/profile`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                uuid: local.uuid,
                requestType: "FETCH_PROFILE",
              }),
            });

            if (res.ok) {
              const body = await res.json();
              const merged = { ...local, ...body };
              setUserData(merged);
              await AsyncStorage.setItem("userData", JSON.stringify(merged));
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

  // -------------------- Success Modal --------------------
  const Success = () => (
    <Modal transparent visible={successVisible} animationType="slide">
      <Pressable style={styles.overlay} onPress={hideSuccess}>
        {modalData && (
          <Pressable style={styles.container} onPress={(e) => e.stopPropagation()}>
            <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={MODAL_IMG.success} />
            </View>

            <Text style={styles.title}>Transfer Successful</Text>
            <Text style={styles.dateText}>{modalData?.date}</Text>

            <View style={styles.userinfo}>
              <View style={styles.userBox}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={styles.userboximgcontain}>
                    <Image
                      source={resolveImg(
                        selectedToPot?.img || modalData?.img,
                        MODAL_IMG.user
                      )}
                      style={styles.avatar}
                    />
                  </View>

                  <View>
                    <Text style={styles.userName} numberOfLines={1}>
                      {selectedToPot?.name
                        ? selectedToPot.name.length > 9
                          ? selectedToPot.name.slice(0, 9) + "..."
                          : selectedToPot.name
                        : modalData?.name
                        ? modalData.name.length > 9
                          ? modalData.name.slice(0, 9) + "..."
                          : modalData.name
                        : ""}
                    </Text>
                    <Text style={styles.userId}>
                      {modalData?.walletId?.slice(0, 10)}
                      {modalData?.walletId?.length > 8 ? "..." : ""}
                    </Text>
                  </View>
                </View>

                <View>
                  <Text style={styles.amountLabel}>Amount</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.currencyText}>
                      {modalData?.amount ? "AED" : ""}
                    </Text>

                    <View style={styles.amountValueRow}>
                      <Text style={styles.amountText}>
                        {modalData?.amount ? String(modalData.amount).slice(0, 8) : ""}
                      </Text>

                      {modalData?.amount && (
                        <HugeiconsIcon
                          icon={
                            WithdrawalDepositCheck.current === "Withdrawal"
                              ? ArrowUp02Icon
                              : ArrowDown02Icon
                          }
                          size={22}
                          color={
                            WithdrawalDepositCheck.current === "Withdrawal" ? "red" : "green"
                          }
                          style={styles.amountIcon}
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => {
                    if (RootNavigation.navigationRef?.isReady()) {
                      if (cameFromHome) {
                        if (camefromchatscreen) {
                          RootNavigation.navigate("TransactionDetailsScreenUser", {
                            data: modalData,
                            pot: selectedToPot,
                            status: "success",
                          });
                        } else {
                          RootNavigation.navigate("MainTabs", {
                            screen: "Home",
                            params: {
                              screen: "TransactionDetailsScreen",
                              params: {
                                data: modalData,
                                pot: selectedToPot,
                                status: "success",
                              },
                            },
                          });
                        }
                      } else {
                        RootNavigation.navigate("MainTabs", {
                          screen: "Pots",
                          params: {
                            screen: "TransactionDetailsScreen",
                            params: {
                              data: modalData,
                              pot: selectedToPot,
                              status: "success",
                            },
                          },
                        });
                      }
                      hideSuccess();
                    }
                    setcamefromchatscreen(false);
                  }}
                >
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon icon={NoteIcon} size={18} color="#C19945" strokeWidth={1.5} />
                  </View>
                  <Text style={styles.actionText}>View Details</Text>
                </TouchableOpacity>

                <View style={styles.separator} />

                <TouchableOpacity style={styles.actionBtn}>
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon icon={Share08Icon} size={18} color="#C19945" strokeWidth={1.5} />
                  </View>
                  <Text style={styles.actionText}>Share Receipt</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.doneBtn} onPress={hideSuccess}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  // -------------------- Failed Modal --------------------
  const Failed = () => (
    <Modal transparent visible={failedVisible} animationType="slide">
      <Pressable style={styles.overlay} onPress={hideFailed}>
        {modalData && (
          <Pressable style={styles.container} onPress={(e) => e.stopPropagation()}>
            <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={MODAL_IMG.failed} />
            </View>

            <Text style={styles.title}>Transfer Failed</Text>
            <Text style={styles.dateText}>{modalData?.date}</Text>

            <View style={styles.userinfo}>
              <View style={styles.userBox}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={styles.userboximgcontain}>
                    <Image
                      source={resolveImg(
                        selectedToPot?.img || modalData?.img,
                        MODAL_IMG.user
                      )}
                      style={styles.avatar}
                    />
                  </View>
                  <View>
                    <Text style={styles.userName} numberOfLines={1}>
                      {selectedToPot?.name
                        ? selectedToPot.name.length > 9
                          ? selectedToPot.name.slice(0, 9) + "..."
                          : selectedToPot.name
                        : modalData?.name
                        ? modalData.name.length > 9
                          ? modalData.name.slice(0, 9) + "..."
                          : modalData.name
                        : ""}
                    </Text>
                    <Text style={styles.userId}>
                      {modalData?.walletId?.slice(0, 10)}
                      {modalData?.walletId?.length > 8 ? "..." : ""}
                    </Text>
                  </View>
                </View>

                <View>
                  <Text style={styles.amountLabel}>Amount</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.currencyText}>
                      {modalData?.amount ? "AED" : ""}
                    </Text>

                    <View style={styles.amountValueRow}>
                      <Text style={styles.amountText}>
                        {modalData?.amount ? String(modalData.amount).slice(0, 8) : ""}
                      </Text>

                      {modalData?.amount && (
                        <HugeiconsIcon
                          icon={
                            WithdrawalDepositCheck.current === "Withdrawal"
                              ? ArrowUp02Icon
                              : ArrowDown02Icon
                          }
                          size={22}
                          color={
                            WithdrawalDepositCheck.current === "Withdrawal" ? "red" : "green"
                          }
                          style={styles.amountIcon}
                        />
                      )}
                    </View>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => {
                    if (RootNavigation.navigationRef?.isReady()) {
                      if (cameFromHome) {
                        RootNavigation.navigate("MainTabs", {
                          screen: "Home",
                          params: {
                            screen: "TransactionDetailsScreen",
                            params: {
                              data: modalData,
                              pot: selectedToPot,
                              status: "failed",
                            },
                          },
                        });
                      } else {
                        RootNavigation.navigate("MainTabs", {
                          screen: "Pots",
                          params: {
                            screen: "TransactionDetailsScreen",
                            params: {
                              data: modalData,
                              pot: selectedToPot,
                              status: "failed",
                            },
                          },
                        });
                      }
                      hideFailed();
                    }
                  }}
                >
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon icon={NoteIcon} size={18} color="#C19945" strokeWidth={1.5} />
                  </View>
                  <Text style={styles.actionText}>View Details</Text>
                </TouchableOpacity>

                <View style={styles.separator} />

                <TouchableOpacity style={styles.actionBtn}>
                  <View style={styles.iconcontainer}>
                    <HugeiconsIcon icon={Share08Icon} size={18} color="#C19945" strokeWidth={1.5} />
                  </View>
                  <Text style={styles.actionText}>Share Receipt</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.doneBtn} onPress={hideFailed}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  // -------------------- Delete Modal --------------------
  const DeleteModal = () => (
    <Modal transparent visible={deleteVisible} animationType="slide">
      <Pressable style={deleteModalStyles.overlay} onPress={hideDelete}>
        {modalData && (
          <Pressable style={deleteModalStyles.container} onPress={(e) => e.stopPropagation()}>
            <Image source={MODAL_IMG.delete} style={deleteModalStyles.Image} />
            <View>
              <Text style={[deleteModalStyles.title, { marginBottom: 0 }]}>
                Are you sure you want
              </Text>
              <Text style={deleteModalStyles.title}>to delete?</Text>
            </View>

            <View style={deleteModalStyles.userinfo}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={deleteModalStyles.userboximgcontain}>
                  <Image source={resolveImg(modalData?.img, MODAL_IMG.user)} style={deleteModalStyles.avatar} />
                </View>
                <View>
                  <Text style={deleteModalStyles.userName} numberOfLines={1} ellipsizeMode="tail">
                    {modalData?.name}
                  </Text>
                  <Text style={deleteModalStyles.userId}>
                    {modalData?.id?.slice(0, 10)}
                    {modalData?.id?.length > 8 ? "..." : ""}
                  </Text>
                </View>
              </View>

              <View style={{ marginTop: scale(2) }}>
                <Text style={{ fontWeight: "600", color: "#777" }}>Amount</Text>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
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

            <View style={deleteModalStyles.buttonsRow}>
              <TouchableOpacity style={deleteModalStyles.doneBtnNO} onPress={hideDelete}>
                <Text style={deleteModalStyles.doneBtnTextNO}>No</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={deleteModalStyles.doneBtnYES}
                onPress={() => {
                  if (modalData?.onConfirm) modalData.onConfirm();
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

  // -------------------- Delete Success Modal --------------------
  const DeleteSuccess = () => {
    const truncateName = (name) => {
      if (!name) return "";
      return name.length > 9 ? name.slice(0, 9) + "..." : name;
    };

    return (
      <Modal transparent visible={deleteSuccessVisible} animationType="slide">
        <Pressable style={deleteSuccessStyles.overlay} onPress={hideDeleteSuccess}>
          {modalData && (
            <Pressable style={deleteSuccessStyles.container} onPress={(e) => e.stopPropagation()}>
              <Image source={MODAL_IMG.success} style={deleteSuccessStyles.Image} />
              <Text style={deleteSuccessStyles.title}>Deleted Successfully</Text>
              <Text style={deleteSuccessStyles.subtitle1}>
                Your selected Pot has been deleted successfully from the system.
              </Text>

              <View style={deleteSuccessStyles.userinfo}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={deleteSuccessStyles.userboximgcontain}>
                    <Image source={resolveImg(modalData?.img, MODAL_IMG.user)} style={deleteSuccessStyles.avatar} />
                  </View>

                  <View>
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
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
                    <Text style={{ fontWeight: "400", color: "black", fontSize: scale(9) }}>
                      AED
                    </Text>
                    <Text style={{ fontWeight: "500", color: "#C19945", fontSize: scale(14) }}>
                      {modalData?.amount
                        ? Number(modalData.amount).toLocaleString().slice(0, 8)
                        : "00"}
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity style={deleteSuccessStyles.doneBtn} onPress={hideDeleteSuccess}>
                <Text style={deleteSuccessStyles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    );
  };

  // -------------------- Delete Failed Modal --------------------
  const DeleteFailed = () => (
    <Modal transparent visible={deleteFailedVisible} animationType="slide">
      <Pressable style={deleteSuccessStyles.overlay} onPress={hideDeleteFailed}>
        {modalData && (
          <Pressable style={deleteSuccessStyles.container} onPress={(e) => e.stopPropagation()}>
            <Image source={MODAL_IMG.failed} style={deleteSuccessStyles.Image} />

            <Text style={deleteSuccessStyles.title}>Deletion Failed</Text>
            <Text style={deleteSuccessStyles.subtitle2}>{modalData?.error}</Text>

            <View style={deleteSuccessStyles.userinfo}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={deleteSuccessStyles.userboximgcontain}>
                  <Image source={resolveImg(modalData?.img, MODAL_IMG.user)} style={deleteSuccessStyles.avatar} />
                </View>
                <View>
                  <Text style={deleteSuccessStyles.userName} numberOfLines={1} ellipsizeMode="tail">
                    {modalData?.name}
                  </Text>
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

            <TouchableOpacity style={deleteSuccessStyles.doneBtn} onPress={hideDeleteFailed}>
              <Text style={deleteSuccessStyles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  // -------------------- MPIN Success Modal --------------------
  const MpinSuccess = () => (
    <Modal transparent visible={successMPINVisible} animationType="slide">
      <Pressable
        style={MpinSuccessStyles.overlay}
        onPress={() => {
          setSuccessMPINVisible(false);
          setModalData(null);
        }}
      >
        {modalData && (
          <Pressable style={MpinSuccessStyles.container} onPress={(e) => e.stopPropagation()}>
            <Image source={MODAL_IMG.success} style={MpinSuccessStyles.Image} />

            <View>
              <Text style={MpinSuccessStyles.title}>{modalData.title}</Text>
              <Text style={MpinSuccessStyles.subtitle1}>{modalData.name}</Text>
            </View>

            <TouchableOpacity
              style={MpinSuccessStyles.doneBtn}
              onPress={() => {
                setSuccessMPINVisible(false);
                setModalData(null);
              }}
            >
              <Text style={MpinSuccessStyles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  return (
    <AppContext.Provider
      value={{
        userData,
        setUserData: saveUserData,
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
        IMAGE_BASE_URL,

        filters,
        setFilters,

        walletId,
        setWalletId,
        mainWalletId,
        setMainWalletId,

        useAppStatusBar,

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

        showNotificationForGoalExceed,
      }}
    >
      {props.children}

      {successVisible && <Success />}
      {failedVisible && <Failed />}
      {deleteVisible && <DeleteModal />}
      {deleteSuccessVisible && <DeleteSuccess />}
      {deleteFailedVisible && <DeleteFailed />}
      {successMPINVisible && <MpinSuccess />}

      {modalNotificationForGoalExceed && (
        <NotificationForGoalExceed
          modalNotificationForGoalExceed={modalNotificationForGoalExceed}
          setmodalNotificationForGoalExceed={setmodalNotificationForGoalExceed}
          modalNotificationData={modalNotificationData}
        />
      )}
    </AppContext.Provider>
  );
};

// -------------------- Styles (same as your file) --------------------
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
    maxWidth: scale(120),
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
    gap: moderateScale(10),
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
    width: scale(35),
    height: scale(35),
    borderRadius: scale(35) / 2,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#222",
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
    maxWidth: scale(120),
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  doneBtnNO: {
    backgroundColor: "#D51212",
    width: "45%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  doneBtnYES: {
    backgroundColor: "#fff",
    borderColor: "#0A8E0E",
    borderWidth: moderateScale(1),
    width: "45%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  doneBtnTextNO: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
    textAlign: "center",
  },
  doneBtnTextYES: {
    color: "#0A8E0E",
    fontSize: moderateScale(16),
    fontWeight: "700",
    textAlign: "center",
  },
  buttonsRow: {
    flexDirection: "row",
    marginTop: verticalScale(10),
    width: "90%",
    justifyContent: "space-between",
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
    maxWidth: scale(120),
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
  doneBtn: {
    backgroundColor: "#C19945",
    width: "90%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
    marginTop: scale(25),
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
});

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
    borderRadius: moderateScale(12),
    paddingVertical: scale(10),
    paddingHorizontal: scale(15),
    marginBottom: scale(10),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  popupImage: { width: scale(50), height: scale(50), marginRight: scale(10) },
  popupText: { flex: 1 },
});

export { AppContext, AppProvider };
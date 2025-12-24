import React, { useEffect, useState, useContext } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Platform,
    Modal,
    Dimensions,
    Pressable,
    ScrollView,
    Alert
} from "react-native";
import Slider from "@react-native-community/slider";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
    ArrowLeft02Icon,
    InformationCircleIcon,
    MessageQuestionIcon,
    CheckBadgeIcon,
    CurrencyDollarIcon,
    ChevronDownIcon,
    ArrowDown01Icon,
    ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import PieChart from 'react-native-pie-chart';
import { SafeAreaView } from "react-native-safe-area-context";
import CommonHeader from "../Allcomponents/Reuseble componenets/CommonHeader";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppContext } from "./ContextApi";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function RiskLevelScreen({ navigation, route }) {

    // pot data (fallback example)
    const { pot, potsList, fromPotDetails = true, fromPotInvest } = route.params || {};

    const [sliderValue, setSliderValue] = useState(0);
    const [selectedLevel, setSelectedLevel] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [isSliding, setIsSliding] = useState(false);

    // Dropdown
    const [selectedPot, setSelectedPot] = useState(pot || potsList?.[0]);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const { BACKEND_URL } = useContext(AppContext);

    // Calculate potAmount based on current selection (uses selectedPot when fromPotDetails is false)
    const currentPot = fromPotDetails ? pot : selectedPot;
    const potAmount = Number(currentPot?.saved?.toString().replace(/,/g, "")) || 0;

    // Levels config
    const LEVELS = [
        {
            id: 1, label: "LOW", minPercent: 4, maxPercent: 6, chartData: [
                { value: 20, color: '#F91E4A' },  // debt fund
                { value: 25, color: '#37B5EF' },  // diversified 
                { value: 55, color: '#9400BD' },  // large 
            ]
        },
        {
            id: 2, label: "MEDIUM", minPercent: 6, maxPercent: 10, chartData: [
                { value: 15, color: '#F91E4A' },  // debt fund
                { value: 35, color: '#37B5EF' },  // diversified 
                { value: 50, color: '#9400BD' },  // large 
            ]
        },
        {
            id: 3, label: "HIGH", minPercent: 10, maxPercent: 14, chartData: [
                { value: 25, color: '#F91E4A' },  // debt fund
                { value: 35, color: '#37B5EF' },  // diversified 
                { value: 40, color: '#9400BD' },  // large 
            ]
        },
    ];

    // Update selected level when slider value changes
    useEffect(() => {
        const newLevel = Math.round(sliderValue);
        if (newLevel !== selectedLevel) {
            setSelectedLevel(newLevel);
        }
    }, [sliderValue]);

    const onPressLevel = (id) => {
        setSelectedLevel(id);
        setSliderValue(id);
    };

    const onSlidingComplete = (val) => {
        const rounded = Math.round(val);
        setSliderValue(rounded);
        setIsSliding(false);
    };

    const onSlidingStart = () => {
        setIsSliding(true);
    };

    const getPotentialReturn = () => {
        if (selectedLevel === null) return null;
        const level = LEVELS.find((l) => l.id === selectedLevel);
        if (!level) return null;
        const midPercent = (level.minPercent + level.maxPercent) / 2;
        const expectedReturn = Math.round((potAmount * midPercent) / 100);
        const chartData = level.chartData;
        return {
            expectedReturn,
            rangeText: `${level.minPercent}–${level.maxPercent}%`,
            percentText: `${midPercent}%`,
            chartData: chartData,
            level: level.label
        };
    };

    const potential = getPotentialReturn();

    const handleInvestPress = () => {
        if (selectedLevel === null) return;
        
        // Validate pot selection when fromPotDetails is false
        if (!fromPotDetails && !selectedPot?.id) {
            Alert.alert("Error", "Please select a pot first.");
            return;
        }
        
        setShowConfirmModal(true);
        console.log('Investing with risk level:', selectedLevel);
    };

    // UI helpers
    const levelHeight = (id) => {
        if (id === 1) return scale(20);
        if (id === 2) return scale(50);
        return scale(80);
    };

   const handlePot = async () => {
    try {
        const storedUser = await AsyncStorage.getItem('userData');
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const uuid = userData?.uuid;

        if (!uuid) {
            Alert.alert("Error", "User UUID not found. Please login again.");
            return;
        }

        const activePot = fromPotDetails ? pot : selectedPot;

        if (!activePot?.id) {
            Alert.alert("Error", "Please select a pot first.");
            return;
        }

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/investments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                uuid: uuid,
                subWalletId: activePot.id,
                riskLevel: potential.level,
                requestType: "CREATE_INVESTMENT"
            }),
        });

        if (res.ok) {
            setShowConfirmModal(false);

            if (fromPotDetails) {
                // Coming from pot details - go to PotInvestScreen
                navigation.navigate("PotInvestScreen", {
                    pot: activePot,
                    selectedRisk: LEVELS[selectedLevel - 1]?.label,
                    riskId: selectedLevel,
                    expectedReturn: potential?.expectedReturn,
                    range: potential?.rangeText,
                });
            } else {
                // Coming from Investment screen - go back to Investment Dashboard
                // Option 1: If InvestmentDashboard is in the same stack
                navigation.navigate("InvestDashBoard");
                
                // Option 2: If it's in a nested tab navigator
                // navigation.navigate('MainTabs', {
                //     screen: 'Investment',
                //     params: {
                //         screen: 'InvestmentDashboard',
                //     },
                // });
                
                // Option 3: Just go back to previous screens
                // navigation.popToTop();
            }
        } else {
            const data = await res.json();
            Alert.alert("Error", data?.message || "Failed to create investment");
        }
    } catch (error) {
        console.log("Investment error:", error);
        Alert.alert("Error", "Something went wrong. Please try again.");
    }
};

   const handleUpdateRiskLevel = async () => {
    try {
        const storedUser = await AsyncStorage.getItem('userData');
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const uuid = userData?.uuid;

        if (!uuid) {
            Alert.alert("Error", "User UUID not found. Please login again.");
            return;
        }

        const activePot = fromPotDetails ? pot : selectedPot;

        if (!activePot?.id) {
            Alert.alert("Error", "Please select a pot first.");
            return;
        }

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/investments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                uuid: uuid,
                subWalletId: activePot.id,
                riskLevel: potential.level,
                requestType: "CHANGE_RISK_LEVEL"
            }),
        });

        if (res.ok) {
            setShowConfirmModal(false);

            if (fromPotDetails) {
                navigation.navigate("PotInvestScreen", {
                    pot: activePot,
                    selectedRisk: LEVELS[selectedLevel - 1]?.label,
                    riskId: selectedLevel,
                    expectedReturn: potential?.expectedReturn,
                    range: potential?.rangeText,
                });
            } else {
                // Go to Investment Dashboard
                navigation.navigate("InvestmentDashboard");
            }
        } else {
            const data = await res.json();
            Alert.alert("Error", data?.message || "Failed to update risk level");
        }
    } catch (error) {
        console.log("Update risk level error:", error);
        Alert.alert("Error", "Something went wrong. Please try again.");
    }
};

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <CommonHeader
                title="Select Risk Level"
                navigation={navigation}
            />

            {/* Main content */}
            <View style={styles.mainContent}>
                {/* Pot Card */}
                {fromPotDetails ? (
                    <View style={styles.potCard}>
                        <View style={styles.potLeft}>
                            {pot?.img ? (
                                <Image
                                    source={typeof pot.img === "string" ? { uri: pot.img } : pot.img}
                                    style={styles.potIcon}
                                    resizeMode="contain"
                                />
                            ) : (
                                <View style={styles.potPlaceholder} />
                            )}

                            <View style={styles.potInfo}>
                                <Text style={styles.potTitle} numberOfLines={1}>
                                    {pot?.name ?? "Emergency"}
                                </Text>
                                <Text style={styles.potAedText}>
                                    AED <Text style={styles.potAmount}>{potAmount.toLocaleString()}</Text>
                                </Text>
                            </View>
                        </View>
                    </View>
                ) : (
                    <>
                        <TouchableOpacity 
                            style={styles.potCard}
                            onPress={() => setDropdownOpen(!dropdownOpen)}
                        >
                            <View style={styles.potLeft}>
                                {selectedPot?.img ? (
                                    <Image
                                        source={typeof selectedPot.img === "string" ? { uri: selectedPot.img } : selectedPot.img}
                                        style={styles.potIcon}
                                        resizeMode="contain"
                                    />
                                ) : (
                                    <View style={styles.potPlaceholder} />
                                )}

                                <View style={styles.potInfo}>
                                    <Text style={styles.potTitle} numberOfLines={1}>
                                        {selectedPot?.name ?? "Select a Pot"}
                                    </Text>
                                    <Text style={styles.potAedText}>
                                        AED <Text style={styles.potAmount}>{potAmount.toLocaleString()}</Text>
                                    </Text>
                                </View>
                            </View>
                            <HugeiconsIcon icon={dropdownOpen ? ArrowUp01Icon : ArrowDown01Icon} color='#C19945' size={24} />
                        </TouchableOpacity>

                        {dropdownOpen && (
                            <View style={styles.dropdownList}>
                                <ScrollView style={{ maxHeight: verticalScale(180) }}>
                                    {potsList?.map((item, index) => (
                                        <TouchableOpacity
                                            key={item.id || index}
                                            style={[
                                                styles.dropdownItem,
                                                selectedPot?.id === item.id && styles.dropdownItemSelected
                                            ]}
                                            onPress={() => {
                                                setSelectedPot(item);
                                                setDropdownOpen(false);
                                            }}
                                        >
                                            <View style={styles.potLeft}>
                                                {item.img ? (
                                                    <Image
                                                        source={typeof item.img === "string" ? { uri: item.img } : item.img}
                                                        style={styles.potIcon}
                                                        resizeMode="contain"
                                                    />
                                                ) : (
                                                    <View style={styles.potPlaceholder} />
                                                )}

                                                <View style={styles.potInfo}>
                                                    <Text style={styles.potTitle} numberOfLines={1}>{item.name}</Text>
                                                    <Text style={styles.potAedText}>
                                                        AED <Text style={styles.potAmount}>{Number(item.saved).toLocaleString()}</Text>
                                                    </Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </>
                )}

                {/* Risk Level Section */}
                <View style={styles.riskLevelSection}>
                    <View style={styles.levelContent}>
                        <Text style={styles.riskLevelText}>Choose your Risk Level</Text>
                    </View>

                    <View style={styles.riskOptionsContainer}>
                        <View style={styles.riskLevelsContainer}>
                            {LEVELS.map((lvl) => {
                                const active = selectedLevel === lvl.id;
                                return (
                                    <TouchableOpacity
                                        key={lvl.id}
                                        style={styles.riskLevelItem}
                                        onPress={() => onPressLevel(lvl.id)}
                                        activeOpacity={0.85}
                                    >
                                        <View
                                            style={[
                                                styles.levelBar,
                                                {
                                                    height: levelHeight(lvl.id),
                                                    backgroundColor: active ? "#C19945" : "#C199454D",
                                                    transform: active ? [{ scaleX: 1.3 }] : [{ scaleX: 1 }],
                                                },
                                            ]}
                                        />
                                        <Text style={[styles.riskLevelLabel, active && styles.activeLabel]}>
                                            {lvl.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View style={styles.sliderOuterContainer}>
                            <View style={styles.sliderInnerContainer}>
                                <View style={styles.sliderTrack} />
                                <Slider
                                    style={styles.slider}
                                    minimumTrackTintColor="#EDEEF1"
                                    maximumTrackTintColor="#EDEEF1"
                                    thumbTintColor="#C19945"
                                    minimumValue={1}
                                    maximumValue={3}
                                    step={1}
                                    value={sliderValue}
                                    onValueChange={setSliderValue}
                                    onSlidingStart={onSlidingStart}
                                    onSlidingComplete={onSlidingComplete}
                                />
                                {!isSliding && (
                                    <View
                                        style={[
                                            styles.thumb,
                                            {
                                                left:
                                                    sliderValue === 1
                                                        ? '0%'
                                                        : sliderValue === 2
                                                            ? '50%'
                                                            : '100%',
                                                transform: [
                                                    { translateX: sliderValue === 1 ? -scale(-35) : sliderValue === 3 ? -scale(55) : sliderValue === 2 ? -scale(10) : -scale(280) },
                                                    { translateY: -scale(9) }
                                                ],
                                            },
                                        ]}
                                    />
                                )}
                            </View>
                        </View>

                        {/* Potential return section */}
                        <View style={styles.potentialContainer}>
                            {potential && (
                                <>
                                    <Text style={styles.potentialLabel}>Potential Return</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={styles.potentialAmountAedText}>AED </Text>
                                        <Text style={styles.potentialAmount}>{potential.expectedReturn.toLocaleString()} </Text>
                                        <Text style={styles.potentialRange}>({potential.rangeText})</Text>
                                    </View>

                                    <View style={styles.pieSection}>
                                        <View style={styles.chartRow}>
                                            {/* Doughnut chart */}
                                            <View style={styles.pieWrapper}>
                                                <PieChart
                                                    series={potential.chartData}
                                                    widthAndHeight={120}
                                                    cover={0.68}
                                                    padAngle={0.02}
                                                />
                                                <View style={styles.centerLabel}>
                                                    <Text style={styles.centerAED}>AED
                                                        <Text style={styles.centerValue}>{(potAmount + (potential?.expectedReturn || 0)).toLocaleString()}</Text>
                                                    </Text>
                                                    <Text style={styles.centerReturn}>Return Value</Text>
                                                </View>
                                            </View>

                                            {/* Chart legend */}
                                            <View style={styles.legendContainer}>
                                                <View style={styles.legendItem}>
                                                    <View style={[styles.legendDot, { backgroundColor: "#9400BD" }]} />
                                                    <Text style={styles.legendText}>Large Corp Funds – {potential.chartData[2].value}%</Text>
                                                </View>
                                                <View style={styles.legendItem}>
                                                    <View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} />
                                                    <Text style={styles.legendText}>Diversified Funds – {potential.chartData[1].value}%</Text>
                                                </View>
                                                <View style={styles.legendItem}>
                                                    <View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} />
                                                    <Text style={styles.legendText}>Debt Funds – {potential.chartData[0].value}%</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                </>
                            )}
                        </View>

                        {/* Info Icon at bottom right */}
                        <TouchableOpacity 
                            style={styles.infoIconWrapper} 
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate("TermsAndConditions")}
                        >
                            <HugeiconsIcon icon={InformationCircleIcon} size={22} color="#000" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Invest button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.investButton, selectedLevel === null && { backgroundColor: "#E6D7B0" }]}
                    activeOpacity={0.9}
                    onPress={handleInvestPress}
                    disabled={selectedLevel === null}
                >
                    <Text style={styles.investText}>Invest</Text>
                </TouchableOpacity>
            </View>

            {/* Confirm Investment Modal */}
            <Modal
                visible={showConfirmModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowConfirmModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Image
                            source={require("../assets/InvestLogo.png")}
                            style={{ width: moderateScale(60), height: moderateScale(60), marginBottom: scale(12) }}
                            resizeMode="contain"
                        />
                        <Text style={styles.modalTitle}>Confirm Your Investment</Text>

                        <Text style={styles.modalSubtitle}>
                            You're investing{" "}
                            <Text style={{ fontSize: RFValue(9) }}>AED </Text>{potAmount.toLocaleString()}{" "}
                            in {LEVELS[selectedLevel - 1]?.label} Risk{" "}
                            with potential returns of{" "}
                            <Text style={{ fontSize: RFValue(9) }}>AED </Text>
                            {potential?.expectedReturn?.toLocaleString()} ({potential?.rangeText}).
                        </Text>

                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setShowConfirmModal(false)}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.confirmBtn}
                                onPress={() => {
                                    if (fromPotInvest) {
                                        handleUpdateRiskLevel();
                                    } else {
                                        handlePot();
                                    }
                                }}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.confirmText}>Confirm</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#FFF" },

    header: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(6),
        marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(6),
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        backgroundColor: "#fff",
        ...Platform.select({
            ios: { shadowColor: "gray", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 },
            android: { elevation: 2 },
        }),
    },
    backBtn: { width: scale(36), height: scale(36), justifyContent: "center", alignItems: "center" },
    headerTitle: { fontSize: RFValue(20), fontWeight: "500", color: "#C19A45" },
    helpButton: { marginRight: scale(6), padding: scale(4) },

    mainContent: { flex: 1, padding: scale(20) },

    potCard: {
        width: "100%",
        borderRadius: moderateScale(12),
        borderColor: "#C199454D",
        borderWidth: 1,
        padding: scale(14),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff",
    },
    potLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
    potIcon: { width: scale(40), height: scale(40) },
    potPlaceholder: { width: scale(40), height: scale(40), borderRadius: 8, backgroundColor: "#EEE" },
    potInfo: { marginLeft: scale(12), flex: 1 },
    potTitle: { fontSize: RFValue(14), fontWeight: "500", color: "#000" },
    potAedText: { color: "#00000075", fontSize: RFValue(10), fontWeight: "500" },
    potAmount: { fontSize: RFValue(12), color: "#C19A45", fontWeight: "500" },

    // Dropdown styles
    dropdownButton: {
        padding: scale(8),
        borderRadius: scale(6),
        color: "#000",
        marginBottom: verticalScale(2),
    },
    dropdownItemAmount: {
        fontSize: RFValue(11),
        color: "#C19A45",
        fontWeight: "500",
    },
    checkmark: {
        justifyContent: "center",
        alignItems: "center",
    },

    riskLevelSection: { marginTop: verticalScale(24) },
    levelContent: { flexDirection: "row", justifyContent: "space-between", marginBottom: verticalScale(12) },
    riskLevelText: { color: "#000000", fontWeight: "500", fontSize: RFValue(14) },

    riskOptionsContainer: {
        borderWidth: 1,
        borderColor: "#C199454D",
        padding: scale(16),
        borderRadius: scale(14),
        marginTop: scale(6),
        backgroundColor: "#fff",
    },

    riskLevelsContainer: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", width: "100%", paddingHorizontal: scale(6) },
    riskLevelItem: { alignItems: "center", justifyContent: "flex-end", width: "30%", height: scale(110) },
    riskLevelLabel: { color: "#000000", fontWeight: "400", fontSize: RFValue(11), marginTop: scale(8) },
    activeLabel: { color: "#C19945", fontWeight: "600" },

    // Slider styles
    sliderOuterContainer: {
        width: '100%',
        marginTop: verticalScale(4),
        marginBottom: verticalScale(12),
    },
    sliderInnerContainer: {
        position: 'relative',
        height: verticalScale(40),
        justifyContent: 'center',
    },
    sliderTrack: {
        position: 'absolute',
        left: scale(0),
        right: scale(0),
        height: scale(8),
        backgroundColor: '#EDEEF1',
        borderRadius: 4,
        top: '50%',
        marginTop: scale(-4),
    },
    slider: {
        width: '100%',
        height: verticalScale(40),
        opacity: 0,
    },

    thumb: {
        position: 'absolute',
        width: scale(20),
        height: scale(20),
        borderRadius: scale(12),
        top: verticalScale(18),
        backgroundColor: '#C19445',
        borderWidth: 2,
        borderColor: '#FFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },

    levelBar: { width: scale(6), borderTopRightRadius: scale(9), borderTopLeftRadius: scale(9) },

    potentialContainer: { marginTop: verticalScale(8), alignItems: "center" },
    potentialLabel: { fontSize: RFValue(16), color: "#333", fontWeight: '400' },
    potentialEmptyText: { color: "#777", fontSize: RFValue(12) },
    potentialAmount: { fontSize: RFValue(22), fontWeight: "500", color: "#C19945" },
    potentialAmountAedText: { fontSize: RFValue(18), fontWeight: "500", color: "#00000075", marginTop: scale(2) },
    potentialRange: { fontSize: RFValue(22), color: "#000", fontWeight: "500" },
    pieWrapper: { marginTop: verticalScale(10) },

    footer: { paddingHorizontal: scale(24), marginBottom: verticalScale(6) },
    investButton: { backgroundColor: "#C19A45", paddingVertical: verticalScale(10), borderRadius: scale(10), alignItems: "center" },
    investText: { color: "#fff", fontSize: RFValue(16), fontWeight: "600" },

    pieSection: {
        marginTop: verticalScale(18),
        alignItems: "center",
    },
    chartRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    centerLabel: {
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
        marginTop: scale(2),
    },
    centerAED: {
        fontSize: RFValue(8),
        color: "#515052",
    },
    centerValue: {
        fontSize: RFValue(11),
        fontWeight: "600",
        color: "#000",
    },
    centerReturn: {
        fontSize: RFValue(9),
        color: "#515052",
    },
    legendContainer: {
        justifyContent: "center",
    },
    legendItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: verticalScale(6),
    },
    legendDot: {
        width: scale(10),
        height: scale(10),
        borderRadius: scale(5),
        marginRight: scale(8),
    },
    legendText: {
        fontSize: RFValue(10),
        color: "#333",
    },
    infoIconWrapper: {
        position: "absolute",
        bottom: scale(10),
        right: scale(10),
    },

    // Confirm Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        width: "92%",
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        alignItems: "center",
        elevation: 10,
    },
    modalTitle: {
        fontSize: RFValue(20),
        fontWeight: "500",
        color: "#000",
        marginBottom: 8,
        textAlign: "center",
    },
    modalSubtitle: {
        fontSize: RFValue(14),
        color: "#131519",
        textAlign: "center",
        marginBottom: 20,
        lineHeight: 18,
        fontWeight: "400",
    },
    modalButtonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: "#C19A45",
        borderRadius: 8,
        marginRight: 8,
        alignItems: "center",
    },
    confirmBtn: {
        flex: 1,
        paddingVertical: 8,
        backgroundColor: "#C19A45",
        borderRadius: 8,
        alignItems: "center",
    },
    cancelText: {
        color: "#C19A45",
        fontWeight: "600",
        fontSize: RFValue(13),
    },
    confirmText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: RFValue(13),
    },

    dropdownList: {
        width: "100%",
        borderWidth: 1,
        borderTopWidth: 0,
        borderColor: "#C199454D",
        borderBottomLeftRadius: moderateScale(12),
        borderBottomRightRadius: moderateScale(12),
        backgroundColor: "#fff",
        top: verticalScale(-8),
        paddingVertical: scale(4),
    },
    dropdownItem: {
        paddingVertical: scale(10),
        paddingHorizontal: scale(12),
    },
    dropdownItemSelected: {
        backgroundColor: "#C199451A",
    },
});
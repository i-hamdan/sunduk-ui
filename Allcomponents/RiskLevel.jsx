import React, { useEffect, useState, useContext } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    SafeAreaView,
    Platform,
    Modal,
    Dimensions,
    Pressable,
    ScrollView,
} from "react-native";
import Slider from "@react-native-community/slider";
// import { PieChart } from "react-native-chart-kit";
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
} from "@hugeicons/core-free-icons";
import PieChart from 'react-native-pie-chart'
import { AppContext } from './ContextApi';

// Images
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";
import potimg from "../assets/addpotimages/potimg.png";
import bankimg from "../assets/addpotimages/Bank.png";

const potIcons = {
  1: carimg,
  2: Homeimg,
  3: aeroplaneimg,
  4: aeroplaneimg, // alias
  5: emergencyimg,
  6: hajjimg,
  7: eduactionimg,
  8: walletimg,
  9:userimg,
  10:potimg,
  11:bankimg,
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function RiskLevelScreen({ navigation, route }) {
    
    // pot data (fallback example)
    const { pot, potsList } = route.params || {};
    const potAmount = Number(pot?.saved ?? 8000);

    const [sliderValue, setSliderValue] = useState(0); 
    const [selectedLevel, setSelectedLevel] = useState(null); 
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [isSliding, setIsSliding] = useState(false);
    // Dropdown States
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedPot, setSelectedPot] = useState(pot);  

    const getIcon = (iconName) => {
  // Case 1: Empty or undefined → default icon
  if (!iconName) return walletimg;

  // Case 2: If number → fetch from potIcons
  if (typeof iconName === "number") {
    return potIcons[iconName] || walletimg;
  }

  // Case 3: If string → map string key
  if (typeof iconName === "string") {
    const key = iconName.toLowerCase().trim();
    return potIcons[key] || walletimg;
  }

  // Case 4: If already an image object → return directly
  return iconName;
};



console.log("Selected Pot in RiskLevelScreen:", selectedPot);
console.log("All Pots in RiskLevelScreen:", potsList);

    // Levels config
    const LEVELS = [
        { id: 1, label: "LOW", minPercent: 4, maxPercent: 6 },
        { id: 2, label: "MEDIUM", minPercent: 6, maxPercent: 10 },
        { id: 3, label: "HIGH", minPercent: 10, maxPercent: 14 },
    ];

    const chartData = [
        { value: 15, color: '#F91E4A' },
        { value: 35, color: '#37B5EF' },
        { value: 50, color: '#9400BD' },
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
        return {
            expectedReturn,
            rangeText: `${level.minPercent}–${level.maxPercent}%`,
            percentText: `${midPercent}%`,
        };
    };

    const potential = getPotentialReturn();

    const handleInvestPress = () => {
        if (selectedLevel === null) return;
        setShowConfirmModal(true);
        console.log('Investing with risk level:', selectedLevel);
    };

    // UI helpers
    const levelHeight = (id) => {
        // matching the Figma heights: low 20, med 50, high 80 (scaled)
        if (id === 1) return scale(20);
        if (id === 2) return scale(50);
        return scale(80);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack?.()}>
                    <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} color="#000" />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Select Risk Level</Text>

                <TouchableOpacity style={styles.helpButton}>
                    <HugeiconsIcon icon={MessageQuestionIcon} size={scale(20)} color="rgba(193,153,69,0.95)" />
                </TouchableOpacity>
            </View>

            {/* Main content */}
            <View style={styles.mainContent}>
                {/* Pot Card */}
                {/* <View style={styles.potCard}>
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
                </View> */}

                {/* Pot Card + Dropdown */}
<View style={{ marginBottom: scale(12) }}>

    {/* Dropdown Button */}
    <TouchableOpacity
        style={styles.potCard}
        activeOpacity={0.8}
        onPress={() => setIsDropdownOpen(!isDropdownOpen)}
    >
        {/* Left side – Icon + Name + Amount */}
        <View style={styles.potLeft}>
            <Image
                // source={typeof selectedPot?.img === "string" ? { uri: selectedPot.img } : selectedPot.img}
                source={getIcon(selectedPot?.img)}
                style={styles.potIcon}
                resizeMode="contain"
            />

            <View style={styles.potInfo}>
                <Text style={styles.potTitle}>{selectedPot?.name}</Text>
                <Text style={styles.potAedText}>
                    AED <Text style={styles.potAmount}>{Number(selectedPot?.saved).toLocaleString()}</Text>
                </Text>
            </View>
        </View>

        {/* Dropdown arrow */}
        <HugeiconsIcon icon={ChevronDownIcon} size={22} color="#C19A45" />
    </TouchableOpacity>

    {/* DROPDOWN LIST */}
    {isDropdownOpen && (
        <View style={styles.dropdownContainer}>
            {potsList?.map((item, index) => (
                <TouchableOpacity
                    key={index}
                    style={[
                        styles.dropdownItem,
                        item?.name === selectedPot?.name && styles.dropdownItemSelected
                    ]}
                    onPress={() => {
                        setSelectedPot(item);
                        setIsDropdownOpen(false);
                    }}
                >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Image
                            // source={typeof item.img === "string" ? { uri: item.img } : item.img}
                            source={getIcon(item?.img)}
                            style={styles.dropdownIcon}
                        />
                        <View style={{ marginLeft: scale(10) }}>
                            <Text style={styles.dropdownName}>{item.name}</Text>
                            <Text style={styles.dropdownAmount}>
                                AED <Text style={{ color: "#C19A45" }}>{item.saved}</Text>
                            </Text>
                        </View>
                    </View>

                    {/* Tick icon for selected */}
                    {item?.name === selectedPot?.name && (
                        <HugeiconsIcon icon={CheckBadgeIcon} size={20} color="#C19A45" />
                    )}
                </TouchableOpacity>
            ))}
        </View>
    )}

</View>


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
                                                    series={chartData}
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
                                                    <Text style={styles.legendText}>Large Corp Funds – 50%</Text>
                                                </View>
                                                <View style={styles.legendItem}>
                                                    <View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} />
                                                    <Text style={styles.legendText}>Diversified Funds – 35%</Text>
                                                </View>
                                                <View style={styles.legendItem}>
                                                    <View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} />
                                                    <Text style={styles.legendText}>Debt Funds – 15%</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                </>
                            )}
                        </View>
                        {/* Info Icon at bottom right */}
                        <TouchableOpacity style={styles.infoIconWrapper} activeOpacity={0.8}
                        onPress={()=>navigation.navigate("TermsAndConditions")}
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
                            style={{ width: 60, height: 60, marginBottom: 12 }}
                            resizeMode="contain"
                        />
                        <Text style={styles.modalTitle}>Confirm Your Investment</Text>

                        <Text style={styles.modalSubtitle}>
                            You’re investing{" "}
                            <Text style={{ fontSize: RFValue(9) }}>AED </Text> {potAmount} {" "}
                            in {LEVELS[selectedLevel]?.label} Risk {" "}
                            with potential returns of{" "}
                            <Text style={{ fontSize: RFValue(9) }}>
                                AED
                            </Text>
                            {potential?.expectedReturn} ({potential?.rangeText}).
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
                                    setShowConfirmModal(false);
                                    console.log("Investment confirmed:", selectedLevel);
                                    // Navigate or trigger API call here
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
        // paddingHorizontal: scale(),
        marginTop: verticalScale(4),
        marginBottom: verticalScale(12),
    },
    sliderInnerContainer: {
        position: 'relative',
        // paddingHorizontal: scale(22),
        height: verticalScale(40),
        justifyContent: 'center',
    },
    sliderTrack: {
        position: 'absolute',
        left: scale(0),
        right: scale(0),
        height: 8,
        backgroundColor: '#EDEEF1',
        borderRadius: 4,
        top: '50%',
        marginTop: -4,
    },
    slider: {
        width: '100%',
        height: verticalScale(40),
        opacity: 0, // Hide the default slider, we'll use our custom thumb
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
    pieWrapper: {
        position: "relative",
        justifyContent: "center",
        alignItems: "center",
        marginRight: scale(20),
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

    dropdownContainer: {
    borderWidth: 1,
    borderColor: "#C199454D",
    marginTop: scale(4),
    borderRadius: scale(10),
    backgroundColor: "#FFF",
    paddingVertical: scale(6),
},

dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0"
},

dropdownItemSelected: {
    backgroundColor: "#FFF8E5",
},

dropdownIcon: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(6),
},

dropdownName: {
    fontSize: RFValue(12),
    color: "#000",
    fontWeight: "500"
},

dropdownAmount: {
    fontSize: RFValue(9),
    marginTop: scale(2),
    color: "#6A6A6A",
},

});

import React from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    StatusBar,
    useWindowDimensions,
    TouchableOpacity,
} from 'react-native';
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from '@react-navigation/native';
import PieChart from 'react-native-pie-chart'

// Icons
import { HugeiconsIcon } from '@hugeicons/react-native';
import {
    ArrowLeft02Icon,
} from "@hugeicons/core-free-icons";


const ShariaFunds = () => {
    const { width } = useWindowDimensions();

    let allTitleDescription = [
        {
            Title2: `Portfolio Allocation Guide`,
            Description: `Welcome to the official portfolio allocation guide of Sunduk Shariya Funds. This document provides a comprehensive breakdown of our recommended fund allocations across varying risk profiles — Low, Medium, and High. Our approach is designed to align with diverse investor objectives while maintaining Shariya-compliant investment principles.`,
            Description2: `This guide categorises investments into three primary fund types:`,
            Points2: [
                `1. Large Cap Funds`,
            ],
            Description3: `Focused on stable, established companies with consistent returns.`,
            Points3: [
                `2. Diversified Funds`,
            ],
            Description4: `Mid/Small Cap and multi-sector equity exposure for balanced growth.h`,
            Points4: [
                `3. Debt Funds`,
            ],
            Description5: `Fixed income instruments for stability and capital preservation.`,
            Description6: `Each risk profile is presented with a clear allocation strategy, sector exposure, and the rationale behind the distribution.`,
            Description7: `Here’s bifurcate the three tables into the three fund categories:`,
            Points7: [
                `Large Cap Funds`,
                `Diversified Fund (Mid/Small Cap / Multi-Sector Equity)`,
                `Debt Fund (Debt / Fixed Income / Cash)`
            ],
            Description8: `Each risk level (Low, Medium, High) is categorized separately — not clubbed together.`,
        },
    ]

    const navigation = useNavigation();

    const chartData = [
        { value: 25, color: '#37B5EF' },
        { value: 20, color: '#F91E4A' },
        { value: 55, color: '#9400BD' },
    ];


    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <ScrollView
                style={[styles.container]}
                showsVerticalScrollIndicator={false}
            >

                {/* Header 1 */}
                <View style={styles.header1}>
                    <TouchableOpacity onPress={() => { navigation.goBack() }}>
                        <HugeiconsIcon icon={ArrowLeft02Icon} size={moderateScale(26)} color="#000" />
                    </TouchableOpacity>
                    <TouchableOpacity>
                    </TouchableOpacity>
                </View>


                {/* Header 2 */}
                <View style={styles.header}>
                    <Text style={styles.title}><Text style={styles.titleHighlight}>Sunduk{"\n"}</Text>Shariya{"\n"}Funds</Text>
                </View>

                <ScrollView
                    style={[styles.container, { paddingHorizontal: width < 380 ? 16 : 24 }]}
                    showsVerticalScrollIndicator={false}
                >

                    {/* Body */}
                    {allTitleDescription.map((value, index) => {

                        return (
                            <View key={index}>
                                {value.Title && <Text style={[styles.sectionTitle, { marginLeft: (scale(10)) }]}>{value.Title.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Title2 && <Text style={[styles.sectionTitle,]}>{value.Title2.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description && (
                                    <Text style={styles.paragraph}>{value.Description
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points && (
                                    value.Points.map((value, index) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index} style={styles.listItem}>
                                            <Text style={styles.bullet}>{"\u2022"}</Text>
                                            <Text style={styles.itemText}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}
                                {value.Title3 && <Text style={[styles.sectionTitle,]}>{value.Title3.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description2 && (
                                    <Text style={styles.paragraph}>{value.Description2
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points2 && (
                                    value.Points2.map((value, index) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index} style={styles.listItem}>
                                            <Text style={[styles.itemText, { color: "#000", fontSize: moderateScale(15), fontWeight: "600" }]}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}

                                {value.Title4 && <Text style={[styles.sectionTitle,]}>{value.Title4.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description3 && (
                                    <Text style={styles.paragraph}>{value.Description3
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points3 && (
                                    value.Points3.map((value, index) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index} style={styles.listItem}>
                                            <Text style={[styles.itemText, { color: "#000", fontSize: moderateScale(15), fontWeight: "600" }]}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}

                                {value.Title5 && <Text style={[styles.sectionTitle,]}>{value.Title5.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description4 && (
                                    <Text style={styles.paragraph}>{value.Description4
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points4 && (
                                    value.Points4.map((value, index) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index} style={styles.listItem}>
                                            <Text style={[styles.itemText, { color: "#000", fontSize: moderateScale(15), fontWeight: "600" }]}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}

                                {value.Title6 && <Text style={[styles.sectionTitle,]}>{value.Title6.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description5 && (
                                    <Text style={styles.paragraph}>{value.Description5
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points5 && (
                                    value.Points5.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet, index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}



                                {value.Title7 && <Text style={[styles.sectionTitle,]}>{value.Title7.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description6 && (
                                    <Text style={styles.paragraph}>{value.Description6
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points6 && (
                                    value.Points6.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet, index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}


                                {value.Title8 && <Text style={[styles.sectionTitle,]}>{value.Title8.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description7 && (
                                    <Text style={styles.paragraph}>{value.Description7
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points7 && (
                                    value.Points7.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet, index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}


                                {value.Title9 && <Text style={[styles.sectionTitle,]}>{value.Title9.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description8 && (
                                    <Text style={styles.paragraph}>{value.Description8
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points8 && (
                                    value.Points8.map((value, index) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index} style={styles.listItem}>
                                            <Text style={styles.bullet}>{"\u2022"}</Text>
                                            <Text style={styles.itemText}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}


                                {value.Title10 && <Text style={[styles.sectionTitle,]}>{value.Title10.replace(/[ \t]+/g, ' ')}</Text>}
                                {value.Description9 && (
                                    <Text style={styles.paragraph}>{value.Description9
                                        .split('\n')
                                        .map(line => line.trim())
                                        .filter(line => line.length > 0) // remove completely empty lines if any
                                        .join('\n')                      // join lines back
                                        .replace(/[ \t]+/g, ' ')
                                    }</Text>
                                )}
                                {value.Points9 && (
                                    value.Points9.map((value, index) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index} style={styles.listItem}>
                                            <Text style={styles.bullet}>{"\u2022"}</Text>
                                            <Text style={styles.itemText}>{cleanedPoint}</Text>
                                        </View>
                                    })
                                )}

                            </View>
                        )
                    })}


                    <Text style={styles.allocationTitle}>Low Risk Allocation (Conservative)</Text>

                    {/* SECTION AFTER PIE CHART */}
                    <View style={styles.allocationContainer}>

                        <View style={styles.chartRow}>
                            <View style={styles.pieWrapper}>
                                <PieChart
                                    series={chartData}
                                    widthAndHeight={130}
                                    cover={0.7}
                                    padAngle={0.02}
                                />
                                <View style={styles.centerLabel}>
                                    <Text style={styles.centerAED}>
                                        Total
                                    </Text>
                                    <Text style={styles.centerReturn}>100%</Text>
                                </View>
                            </View>

                            <View style={styles.legendContainer}>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: "#9400BD" }]} />
                                    <Text style={styles.legendText}>Large Corp Funds – 55%</Text>
                                </View>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} />
                                    <Text style={styles.legendText}>Diversified Funds – 25%</Text>
                                </View>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} />
                                    <Text style={styles.legendText}>Debt Funds – 20%</Text>
                                </View>

                            </View>

                        </View>



                        {/* Large Cap */}
                        <View style={styles.fundRow}>
                            <Text style={styles.fundTitle}>Large Cap Fund</Text>
                            <Text style={styles.fundPercent}>55%</Text>
                        </View>

                        <Text style={styles.sectionSubtitle}>Sector Included</Text>
                        <Text style={styles.sectorText}>
                            IT (12%), Consumer Staples (15%), Healthcare & Pharma (10%), Utilities/Power (8%), Banking (10%)
                        </Text>

                        <Text style={styles.sectionSubtitle}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Focused on established, low-volatility, dividend-paying companies.
                        </Text>

                        {/* Diversified */}
                        <View style={styles.fundRow}>
                            <Text style={styles.fundTitle}>Diversified Fund</Text>
                            <Text style={styles.fundPercent}>25%</Text>
                        </View>

                        <Text style={styles.sectionSubtitle}>Sector Included</Text>
                        <Text style={styles.sectorText}>
                            Capital Goods/Industrials (5%), Others (Commodities/Services) (20%)
                        </Text>

                        <Text style={styles.sectionSubtitle}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Provides moderate exposure to cyclical sectors for growth.
                        </Text>

                        {/* Debt */}
                        <View style={styles.fundRow}>
                            <Text style={styles.fundTitle}>Debt Fund</Text>
                            <Text style={styles.fundPercent}>20%</Text>
                        </View>

                        <Text style={styles.sectionSubtitle}>Sector Included</Text>
                        <Text style={styles.sectorText}>Debt / Fixed Income / Cash (20%)</Text>

                        <Text style={styles.sectionSubtitle}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Stabilizes portfolio with steady income and low risk.
                        </Text>
                    </View>


                </ScrollView>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ShariaFunds;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header1: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        // marginBottom: verticalScale(2),
        marginTop: verticalScale(3),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(13),
        shadowColor: "gray",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 8,
        backgroundColor: "#fff",
    },
    header: {
        width: "100%",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: verticalScale(20),
        marginTop: verticalScale(20),
        backgroundColor: "#fff",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(14),
        shadowColor: "gray",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 8,
    },
    titleHighlight: {
        fontSize: moderateScale(58),
        fontWeight: '500',
        color: '#C19945', // gold-like accent color
        letterSpacing: scale(0.5),
    },
    title: {
        fontSize: moderateScale(58),
        fontWeight: '600',
        color: '#000',
        textAlign: "center",
        // width:"80%",
        lineHeight: verticalScale(52),
        letterSpacing: scale(0.5),
        // fontFamily: 'Poppins-SemiBold', 
    },
    effectiveDate: {
        fontWeight: '600',
        color: '#C19945',
        fontSize: moderateScale(22),
        marginBottom: verticalScale(12),
        marginTop: verticalScale(10)
    },
    sectionTitle: {
        fontSize: moderateScale(18),
        fontWeight: '600',
        color: '#C19945',
        // marginBottom: verticalScale(4),
    },
    email: {
        color: '#C19945',
        textDecorationLine: "underline",
        fontSize: moderateScale(13),
        fontWeight: '500',
    },
    paragraph: {
        fontSize: moderateScale(13),
        fontWeight: '500',
        lineHeight: verticalScale(20),
        color: '#00000075',
    },
    listItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        paddingHorizontal: scale(10),
    },
    bullet: {
        fontSize: moderateScale(18),
        lineHeight: verticalScale(22),
        marginRight: scale(8),
        color: '#00000075',
    },
    itemText: {
        flex: 1,
        color: "#00000075",
        fontSize: moderateScale(13),
        fontWeight: '500',
        lineHeight: verticalScale(20),
    },


    chartRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: verticalScale(20),
    },
    pieWrapper: {
        justifyContent: "center",
        alignItems: "center",
        marginRight: scale(15),
    },
    centerLabel: {
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
        marginTop: scale(2),
    },
    centerAED: {
        fontSize: moderateScale(7),
        color: "rgba(0, 0, 0, 0.5)",
        fontSize: moderateScale(10),
        fontWeight: "500",
    },
    centerValue: {
        fontSize: moderateScale(10),
        fontWeight: "600",
        color: "#000",
    },
    centerReturn: {
        fontSize: moderateScale(12),
        fontWeight: "600",
        color: "#000",
    },
    legendContainer: {
        justifyContent: "center",
        gap: verticalScale(10)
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
        fontSize: moderateScale(12),
        color: "#333",
    },

    allocationContainer: {
        backgroundColor: "#FFF",
        padding: scale(14),
        marginHorizontal: scale(5),
        borderRadius: scale(14),
        marginTop: verticalScale(10),
        elevation: 3,
    },

    allocationTitle: {
        fontSize: moderateScale(19),
        fontWeight: "600",
        color: "#C19945",
        width: "60%",
        marginTop: verticalScale(10)
    },

    fundRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: verticalScale(12),
    },

    fundTitle: {
        fontSize: moderateScale(14),
        fontWeight: "600",
        color: "#000",
    },

    fundPercent: {
        fontSize: moderateScale(14),
        fontWeight: "700",
        color: "#000",
    },

    sectionSubtitle: {
        marginTop: verticalScale(6),
        fontSize: moderateScale(13),
        color: "#C19945",
        fontWeight: "600",
    },

    sectorText: {
        fontSize: moderateScale(12),
        color: "#00000085",
        lineHeight: verticalScale(18),
    },

    rationaleText: {
        fontSize: moderateScale(12),
        color: "#00000085",
        lineHeight: verticalScale(18),
        marginBottom: verticalScale(8),
    },



});

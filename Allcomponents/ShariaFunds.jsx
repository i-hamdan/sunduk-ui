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


    const chartDataMedium = [
        { value: 35, color: '#37B5EF' },
        { value: 15, color: '#F91E4A' },
        { value: 50, color: '#9400BD' },
    ];

    const chartDataHigh = [
        { value: 35, color: '#37B5EF' },
        { value: 25, color: '#F91E4A' },
        { value: 40, color: '#9400BD' },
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
                                            <Text style={[styles.itemText, { color: "#000", fontSize: moderateScale(16), fontWeight: "600" }]}>{cleanedPoint}</Text>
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
                                            <Text style={[styles.itemText, { color: "#000", fontSize: moderateScale(16), fontWeight: "600" }]}>{cleanedPoint}</Text>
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
                                            <Text style={[styles.itemText, { color: "#000", fontSize: moderateScale(16), fontWeight: "600" }]}>{cleanedPoint}</Text>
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

                    {/* <View style={{ width: "100%", justifyContent: "center", alignItems: "center", marginTop: verticalScale(12) }}>
                        <View style={{ width: "93%", overflow: "hidden", borderRadius: scale(10), justifyContent: "center", alignItems: "center", }}>
                            <View style={styles.LowMediumHigh}>
                                <Text style={{ color: "#C19945", borderWidth: scale(1), fontWeight: "600", borderColor: "#D8B772", borderRadius: scale(10), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) }}>Low</Text>
                                <Text style={{ color: "#C19945", borderWidth: scale(1), fontWeight: "600", borderColor: "#D8B772", borderRadius: scale(10), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) }}>Medium</Text>
                                <Text style={{ color: "#C19945", borderWidth: scale(1), fontWeight: "600", borderColor: "#D8B772", borderRadius: scale(10), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) }}>High</Text>
                            </View>
                        </View>
                    </View> */}


                    <Text style={styles.allocationTitle}>Low Risk Allocation (Conservative)</Text>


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
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(17),
                                fontSize: moderateScale(19),
                                color: "#000",
                                fontWeight: "600",
                            }}>Large Cap Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(17),
                                fontSize: moderateScale(19),
                                color: "#000",
                                fontWeight: "500",
                            }}>55%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    IT (12%)
                                </Text>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Consumer Staples (15%)
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Utilities/Power (8%)
                                </Text>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Banking (10%)
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Healthcare & Pharma (10%)
                                </Text>
                            </View>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Focused on established, low-volatility, dividend-paying companies.
                        </Text>

                        {/* Diversified */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "600",
                            }}>Diversified Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "500",
                            }}>25%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10), marginTop: verticalScale(5) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Capital good/industrial (5%)
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Others (Commodities/Services) (20%)
                                </Text>
                            </View>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Provides moderate exposure to cyclical sectors for growth.
                        </Text>

                        {/* Debt */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "600",
                            }}>Debt Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "500",
                            }}>20%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10), marginTop: verticalScale(5) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Debt / Fixed Income / Cash (20%)
                                </Text>
                            </View>
                        </View>


                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Stabilizes portfolio with steady income and low risk.
                        </Text>
                    </View>



                    <Text style={[styles.allocationTitle,]}>Medium Risk Allocation (Balanced)</Text>


                    <View style={styles.allocationContainer}>

                        <View style={styles.chartRow}>
                            <View style={styles.pieWrapper}>
                                <PieChart
                                    series={chartDataMedium}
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



                        {/* Large Cap */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(17),
                                fontSize: moderateScale(19),
                                color: "#000",
                                fontWeight: "600",
                            }}>Large Cap Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(17),
                                fontSize: moderateScale(19),
                                color: "#000",
                                fontWeight: "500",
                            }}>50%</Text>
                        </View>

                         <Text style={{
                            marginTop: verticalScale(10),
                            marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    IT (15%)
                                </Text>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Consumer Staples (10%)
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Capital good/industrial (10%)
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Auto/Auto Components (7%)
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Healthcare (8%)
                                </Text>
                            </View>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Balanced exposure across stable and moderately volatile large-cap sectors.
                        </Text>

                        {/* Diversified */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "600",
                            }}>Diversified Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "500",
                            }}>35%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10), marginTop: verticalScale(5) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Materials/Chemicals (10%)
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Diversified Mid-Cap & Small-Cap (25%)
                                </Text>
                            </View>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Growth-driven allocation with moderate market exposure.
                        </Text>

                        {/* Debt */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "600",
                            }}>Debt Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "500",
                            }}>15%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10), marginTop: verticalScale(5) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Debt / Fixed Income (15%)
                                </Text>
                            </View>
                        </View>


                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Provides downside protection and stable yield.
                        </Text>
                    </View>




                    <Text style={[styles.allocationTitle,]}>High Risk Allocation (Aggressive Growth)</Text>


                    <View style={styles.allocationContainer}>

                        <View style={styles.chartRow}>
                            <View style={styles.pieWrapper}>
                                <PieChart
                                    series={chartDataHigh}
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
                                    <Text style={styles.legendText}>Large Corp Funds – 40%</Text>
                                </View>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: "#37B5EF" }]} />
                                    <Text style={styles.legendText}>Diversified Funds – 35%</Text>
                                </View>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: "#F91E4A" }]} />
                                    <Text style={styles.legendText}>Debt Funds – 25%</Text>
                                </View>

                            </View>

                        </View>



                        {/* Large Cap */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(17),
                                fontSize: moderateScale(19),
                                color: "#000",
                                fontWeight: "600",
                            }}>Large Cap Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(17),
                                fontSize: moderateScale(19),
                                color: "#000",
                                fontWeight: "500",
                            }}>40%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    IT (15%)
                                </Text>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Auto/Auto Components (7%)
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Consumer Staples & Healthcare (10%)
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Capital Goods/Industrials (8%)
                                </Text>
                            </View>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Retains stability through quality large-cap holdings.
                        </Text>

                        {/* Diversified */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "600",
                            }}>Diversified Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "500",
                            }}>35%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10), marginTop: verticalScale(5) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Materials/Chemicals (10%)
                                </Text>
                            </View>

                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Construction/Building Materials (8%)
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Consumer Discretionary/Durables (6%)
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Small Cap/Growth Sectors (11%)
                                </Text>
                            </View>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Aggressive growth exposure through diversified and emerging sectors.
                        </Text>

                        {/* Debt */}
                        <View style={styles.fundRow}>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "600",
                            }}>Debt Fund</Text>
                            <Text style={{
                                // marginTop: verticalScale(10),
                                marginBottom: verticalScale(2),
                                fontSize: moderateScale(18),
                                color: "#000",
                                fontWeight: "500",
                            }}>25%</Text>
                        </View>

                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(18),
                            color: "#000",
                            fontWeight: "500",
                        }}>Sector Included</Text>
                        <View style={{ gap: scale(10), marginBottom: verticalScale(10), marginTop: verticalScale(5) }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                <Text style={[{ color: "#C19945", borderWidth: scale(.3), fontWeight: "500", borderColor: "#EAD08A", borderRadius: scale(12), paddingVertical: verticalScale(7), paddingHorizontal: scale(10) },]}>
                                    Debt / Cash Equivalents (25%)
                                </Text>
                            </View>
                        </View>


                        <Text style={{
                            marginTop: verticalScale(10),
                            // marginBottom: verticalScale(10),
                            fontSize: moderateScale(17),
                            color: "#000",
                            fontWeight: "500",
                            lineHeight: verticalScale(20),
                        }}>Rational</Text>
                        <Text style={styles.rationaleText}>
                            Maintains liquidity and cushions against volatility.
                        </Text>
                    </View>



                    {/* Summary Table UI */}

                    <Text style={{
                        marginTop: verticalScale(4),
                        marginBottom: verticalScale(10),
                        fontSize: moderateScale(19),
                        color: "#000",
                        fontWeight: "600",
                    }}>Summary Across Risk Levels</Text>
                    <View style={styles.summaryCard}>

                        {/* Table Header */}
                        <View style={styles.tableRow}>
                            <Text style={[styles.tableHead, { fontSize: moderateScale(15), textAlign: "left" }]}>Risk Level</Text>
                            <Text style={[styles.tableHead, { fontSize: moderateScale(15), }]}>Large</Text>
                            <Text style={[styles.tableHead, { fontSize: moderateScale(15) }]}>Diversified</Text>
                            <Text style={[styles.tableHead, { fontSize: moderateScale(15), }]}>Debt</Text>
                        </View>

                        {/* Low */}
                        <View style={styles.tableRow}>
                            <Text style={[styles.tableHead, { textAlign: "left" }]}>Low</Text>
                            <Text style={styles.tableCell}>55%</Text>
                            <Text style={styles.tableCell}>25%</Text>
                            <Text style={styles.tableCell}>20%</Text>
                        </View>

                        {/* Medium */}
                        <View style={styles.tableRow}>
                            <Text style={[styles.tableHead, { textAlign: "left" }]}>Medium</Text>
                            <Text style={styles.tableCell}>50%</Text>
                            <Text style={styles.tableCell}>35%</Text>
                            <Text style={styles.tableCell}>15%</Text>
                        </View>

                        {/* High */}
                        <View style={styles.tableRow}>
                            <Text style={[styles.tableHead, { textAlign: "left" }]}>High</Text>
                            <Text style={styles.tableCell}>40%</Text>
                            <Text style={styles.tableCell}>35%</Text>
                            <Text style={styles.tableCell}>25%</Text>
                        </View>
                    </View>


                    <View style={styles.observationWrapper}>

                        <Text style={{
                            marginTop: verticalScale(4),
                            marginBottom: verticalScale(5),
                            fontSize: moderateScale(19),
                            color: "#000",
                            fontWeight: "600",
                        }}>Key Observations</Text>

                        <View style={[{ marginBottom: verticalScale(30) }]}>

                            <View style={[styles.listItem, { gap: scale(10), alignItems: 'center' }]}>
                                <Text style={[{ fontWeight: "600", fontSize: moderateScale(18), color: "#000", lineHeight: verticalScale(20) }]}>{"\u2022"}</Text>
                                <Text style={[{ fontWeight: "600", fontSize: moderateScale(15), color: "#000", lineHeight: verticalScale(20) }]}>Large Cap allocation decreases</Text>
                            </View>
                            <Text style={styles.paragraph}>
                                Provides downside protection AV stable yield.
                            </Text>

                            <View style={[styles.listItem, { gap: scale(10), alignItems: 'center' }]}>
                                <Text style={[{ fontWeight: "600", fontSize: moderateScale(18), color: "#000", lineHeight: verticalScale(20) }]}>{"\u2022"}</Text>
                                <Text style={[{ fontWeight: "600", fontSize: moderateScale(15), color: "#000", lineHeight: verticalScale(20) }]}>Diversified allocation</Text>
                            </View>
                            <Text style={styles.paragraph}>
                                remains fairly steady for balanced growth (25–35%).
                            </Text>


                            <View style={[styles.listItem, { gap: scale(10), alignItems: 'center' }]}>
                                <Text style={[{ fontWeight: "600", fontSize: moderateScale(18), color: "#000", lineHeight: verticalScale(20) }]}>{"\u2022"}</Text>
                                <Text style={[{ fontWeight: "600", fontSize: moderateScale(15), color: "#000", lineHeight: verticalScale(20) }]}>Debt allocation</Text>
                            </View>
                            <Text style={styles.paragraph}>
                                fluctuates (20% → 25%) to balance overall portfolio volatility.
                            </Text>

                        </View>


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
        fontSize: moderateScale(24),
        marginBottom:verticalScale(10),
        fontWeight: '600',
        color: '#C19945',
        // marginBottom: verticalScale(4),
    },
    paragraph: {
        fontSize: moderateScale(14),
        fontWeight: '500',
        lineHeight: verticalScale(20),
        textAlign: "justify",
        color: '#00000075',
    },
    listItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        paddingHorizontal: scale(10),
        marginTop: verticalScale(10),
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


    LowMediumHigh: {
        width: "99%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(4),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(13),
        borderRadius: scale(10),
        shadowColor: "#C19945",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: scale(4),
        backgroundColor: "#fff",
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
        marginBottom: verticalScale(12),
        borderRadius: scale(14),
        marginTop: verticalScale(10),
        borderWidth: scale(.3),
        borderColor: "#EAD08A"
    },

    allocationTitle: {
        fontSize: moderateScale(22),
        fontWeight: "600",
        color: "#C19945",
        width: "70%",
        marginTop: verticalScale(6),
        marginLeft: scale(10)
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
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#00000075",
        textAlign: "justify",
        lineHeight: verticalScale(18),
        marginBottom: verticalScale(8),
    },
    summaryCard: {
        backgroundColor: "#fff",
        padding: scale(14),
        borderRadius: scale(12),
        // marginTop: verticalScale(10),
        borderWidth: scale(.5),
        borderColor: "#E8E2D0",
        shadowColor: "#C19945",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: scale(3),
        backgroundColor: "#fff",
        marginBottom: scale(15)
    },

    summaryTitle: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        marginBottom: verticalScale(12),
        color: "#C19945",
    },

    tableRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: verticalScale(6),
        width: "105%",
    },

    tableHead: {
        flex: 1,
        fontSize: moderateScale(14),
        fontWeight: "600",
        color: "#000",
        textAlign: "center",
    },

    tableCell: {
        flex: 1,
        fontSize: moderateScale(13),
        color: "#00000090",
        textAlign: "center",
    },






});

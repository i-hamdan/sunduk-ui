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

// Icons
import { HugeiconsIcon } from '@hugeicons/react-native';
import {
    ArrowLeft02Icon,
    MessageQuestionIcon,
} from "@hugeicons/core-free-icons";

const TechnologyPvt = () => {
    const { width } = useWindowDimensions();


    let allTitleDescription = [
        {
            Title: `Sunduk Ethical Fund`,
            Title2: `Invest in the UAE’s Shariah-Compliant Future `,
            Description: `Sunduk Ethical Fund offers a pathway to long-term, faith-aligned financial growth through investments that are carefully screened and certified under globally recognized Shariah standards. Every aspect of the fund is guided by Islamic financial ethics and verified by leading Shariah scholars, ensuring that your wealth grows in a halal, transparent, and responsible manner. `,
        },
        {
            Title2: `Our Commitment to Authentic Shariah Governance `,
            Description: `At Sunduk Ethical Fund, we follow strict Shariah compliance standards based on the rulings and principles of respected Islamic institutions including: `,
            Points: [
                `Darul Uloom Deoband (India) `,

                `Al-Azhar Al-Sharif (Egypt) `,

                `AAOIFI (Accounting and Auditing Organization for Islamic Financial Institutions, Bahrain) `,

                `UAE Fatwa and Shariah Supervisory Boards `,
            ],
            Description2: `Every investment decision is reviewed by qualified Shariah scholars and audited regularly to ensure continuous compliance with Islamic law (Fiqh al-Muamalat).[Text Wrapping Break]We strictly avoid riba (interest), gharar (excessive uncertainty), maysir (gambling), and any activities or sectors deemed haram under Islamic jurisprudence.`,
        },
        {
            Title2: `Highlights `,
            Points: [
                `Fully Shariah-Compliant Equity Fund `,
            ],
            Description2: ` Invest only in businesses that meet global and UAE Shariah standards.`,
            Points2: [
                `Certified Oversight `,
            ],
            Description3: `Regular Shariah audits by independent religious boards and scholars.`,
            Points3: [
                `Ethical Wealth Creation `,
            ],
            Description4: `Excludes sectors such as conventional banking, alcohol, gambling, pork, tobacco, and adult entertainment.`,


            Points4: [
                `Diversified & Secure Portfolio `,
            ],
            Description5: `Invests in compliant sectors like Information Technology, Healthcare, Consumer Goods, and Automobiles.`,
            Points5: [
                `Faith-Based Transparency`,
            ],
            Description6: `Full disclosure of Shariah screening criteria and company-level compliance reviews.`,
        },
        {
            Title2: `Our Portfolio Philosophy ?`,
            Description: `The Sunduk Ethical Fund portfolio is built around ethical stability and long-term sustainability, following both Shariah and socially responsible investing (SRI) principles. `,
            Points: [
                `Each company is screened for financial purity (debt ratios, liquidity, and non-compliant income thresholds). `,

                `All earnings from non-compliant incidental income are purified and donated to charitable causes as per Shariah guidelines. `,

                `Investments are continuously monitored by independent Shariah auditors to maintain compliance and protect investors’ trust.`,
            ],
            Description2: `This approach not only ensures spiritual peace of mind but also creates a portfolio that is secure, resilient, and aligned with global Islamic investment ethics.`,
        },
        {
            Title: `Frequently Asked Questions `,
            Title2: `What is Sunduk Ethical Fund? `,
            Description: `Sunduk Ethical Fund is an open-ended Shariah-compliant mutual fund that invests in UAE-listed companies adhering to Islamic principles, providing long-term capital appreciation within ethical boundaries`,
            Title3: `Is the fund approved by recognized Islamic authorities?`,
            Description2: `Yes. Our investment structure follows Shariah standards approved by globally respected Islamic authorities, including scholars from Deoband, Misr (Egypt), and UAE-based Shariah supervisory councils.`,
            Title4: `What sectors does the fund invest in?`,
            Description3: `We focus on compliant sectors such as Information Technology, Healthcare, Consumer Goods, and Automobiles — areas with low ethical controversy and strong growth potential. `,
            Title5: `How is my investment kept secure and halal?`,
            Description4: `Each investment is vetted through multi-level Shariah screening and ongoing compliance checks. Independent Shariah boards and auditors ensure no exposure to prohibited income or unethical practices.`,
        },
        {
            Title2: `Who should consider investing? `,
            Points: [
                `Individuals seeking halal investment opportunities in the UAE `,

                `Investors aiming for long-term wealth creation aligned with faith`,

                `Those preferring transparent, ethical, and socially responsible investing`,
            ],
        },
        {
            Title2: `What are the potential risks?`,
            Points: [
                `While compliant and well-diversified, the fund is subject to:`,

                `Market volatility `,

                `Sector limitations due to Shariah filters`,

                `Economic and policy fluctuations`,
            ],
        },
        {
            Title2: `How can I invest?`,
            Description: `You can invest online via the Sunduk Mutual Fund portal, through licensed UAE financial advisors, or via approved digital platforms. Choose between lump sum or Systematic Investment Plan (SIP) options.`,
        },
               {
            Title2: `Disclaimer `,
            Description: `This content is for informational purposes only. Investors should consult a licensed financial advisor and ensure their investment objectives align with Shariah-compliant investment principles before proceeding. `,
        }, 
    ]

    const navigation = useNavigation();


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
                    <Text style={styles.title}><Text style={styles.titleHighlight}>Sunduk{"\n"}</Text>Technology{"\n"} Pvt Ltd.</Text>
                </View>

                <ScrollView
                    style={[styles.container, { paddingHorizontal: width < 380 ? 16 : 24 }]}
                    showsVerticalScrollIndicator={false}
                >

                    {/* Body */}
                    {allTitleDescription.map((value, index) => {

                        return (
                            <View key={index}>
                                {value.Title && <Text style={[styles.sectionTitle, index === 0 && { color: '#C19945', marginBottom: verticalScale(10)},index === 4 && { fontSize: moderateScale(20),}  ]}>{value.Title.replace(/[ \t]+/g, ' ')}</Text>}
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
                                    value.Points.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet ,index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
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
                                    value.Points2.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet ,index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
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
                                    value.Points3.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet ,index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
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
                                    value.Points4.map((value, index2) => {
                                        const cleanedPoint = value
                                            .split('\n')
                                            .map(line => line.trim())
                                            .filter(line => line.length > 0) // remove completely empty lines if any
                                            .join('\n')                      // join lines back
                                            .replace(/[ \t]+/g, ' ');
                                        return <View key={index2} style={styles.listItem}>
                                            <Text style={[styles.bullet ,index == 2 && { fontWeight: "600", fontSize: moderateScale(18), color: "#000" }]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText, index == 2 && { fontWeight: "600", fontSize: moderateScale(15), color: "#000" }]}>{cleanedPoint}</Text>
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
                                            <Text style={[styles.bullet]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText]}>{cleanedPoint}</Text>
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
                                            <Text style={[styles.bullet]}>{"\u2022"}</Text>
                                            <Text style={[styles.itemText]}>{cleanedPoint}</Text>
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
                </ScrollView>
            </ScrollView>
        </SafeAreaView>
    );
};

export default TechnologyPvt;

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
        fontWeight: '500',
        color: '#000',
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
        textAlign:"justify",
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
});

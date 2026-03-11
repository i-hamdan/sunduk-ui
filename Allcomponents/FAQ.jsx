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

const FAQ = () => {
  const { width } = useWindowDimensions();


  let allTitleDescription = [
    {
      Title: `1. About Sunduk`,
      Title2: `What is the Sunduk app?`,
      Description: `Sunduk is a smart financial management app that helps you create Pots, invest in Shariah-compliant funds, contribute to global community causes, and make seamless payments through QR, phone number, UPI, and bank transfers.`,
      Title3: `Is Sunduk Shariah-compliant?`,
      Description2: `Yes. All Sunduk Ethical Fund investments follow strict Shariah principles certified by recognized Islamic scholars and boards (including AAOIFI, UAE Shariah Boards, Deoband, and Al-Azhar).`,

    },
    {
      Title: `2. Pots & Savings`,
      Title2: `What are Pots in the Sunduk app?`,
      Description: `Pots are simple goal-based saving wallets you can create to organize your finances—e.g., Travel Pot, School Fees Pot, Emergency Pot, etc.`,
      Title3: `Can I lock or schedule my savings in a Pot?`,
      Description2: `Yes. You can set saving rules, add money manually, or automate contributions.`,
      Title4: `Are Pots safe?`,
      Description3: `Yes. All Pots are protected using bank-grade security, encryption, and ADGM-regulated data privacy standards.`,

    },
    {
      Title: `3. Pot Investments `,
      Title2: `What is a Pot Investment?`,
      Description: `Pot Investment allows you to invest the money saved in your pot into the Sunduk Ethical Fund, which is a fully Shariah-compliant equity fund.`,
      Title3: `How does investment in pots work?`,
      Description2: `You can choose a risk profile (Low/Medium/High) and the app automatically allocates your money across Large Cap, Diversified, and Debt funds based on Shariah guidelines.`,
      Title4: `Are these investments halal?`,
      Description3: `Yes. All companies are screened for:`,
      Points3: [
        `No riba (interest)`,

        `No gambling`,

        `No prohibited sectors (pork, alcohol, tobacco, banking, adult entertainment)`,

        `Financial purity standards`,
      ],
      Description4: `All non-compliant incidental income is purified and donated to charity.`,
      Title6: `What are the risk levels available?`,
      Points5: [
        `Low Risk`,
      ],
      Description6: `Stable, large-cap heavy allocation`,
      Points6: [
        `Medium Risk`,
      ],
      Description7: `Balanced growth`,
      Points7: [
        `High Risk`,
      ],
      Description8: `Aggressive, growth-focused sectors`,
      Title10: `Can I withdraw my investment anytime?`,
      Description9: `Yes. Sunduk Ethical Fund is open-ended, and you can redeem your amount as per fund processing timelines.`,
    },
    {
      Title: `4. Global Pots (Community Contributions)`,
      Title2: `What are Global Pots?`,
      Description: `Global Pots allow you to contribute to community projects, charitable causes, and global initiatives transparently.`,
      Title3: `How does my contribution get used?`,
      Description2: `All community pots publish transparent usage details and financial accountability reports.`,
      Title4: `Are contributions Shariah compliant?`,
      Description3: `Yes. All initiatives comply with Islamic ethical guidelines.`,
    },
    {
      Title: `5. Payments & Transfers`,
      Title2: `What payment methods does Sunduk support?`,
      Description: `You can transfer money using:`,
      Points: [
        `QR Code`,

        `Phone Number`,

        `UPI ID`,

        `Bank Transfer / Account Number`,
      ],
      Title3: `Is there a fee for payments?`,
      Description2: `Most payments are free, but certain bank transfers may carry standard charges depending on your bank.`,
      Title4: `Can I send money internationally?`,
      Description3: `Yes, depending on regulatory approvals and available corridors in the app.`,
      Title5: `How fast are transfers?`,
      Points4: [
        `UPI & QR: Instant`,
        `Mobile number transfers: Instant`,
        `Bank transfers: As per UAE/India banking timelines`,
      ],
    },
    {
      Title: `6. Security, Privacy & Compliance`,
      Title2: `Is my personal data protected?`,
      Description: `Yes. Sunduk follows ADGM Data Protection Regulation 2021 and uses strict security controls (encrypted servers, access control, continuous monitoring).`,
      Title3: `What data do you collect?`,
      Description2: `We collect data necessary to provide financial services such as:`,
      Points2: [
        `Basic identification`,
        `Contact details`,
        `Financial information`,
        `KYC/AML verification`,
        `Device & transaction logs`,
      ],
      Title4: `Do you share my data with others?`,
      Description3: `We only share data with::`,
      Points3: [
        `Regulatory authorities (when required)`,

        `Banks & payment partners`,

        `Shariah auditors`,

        `Licensed third-party service providers`,

        `All sharing follows strict legal and contractual controls.`,
      ],
      Title5: `Can I request deletion of my data?`,
      Description4: `Yes. You may request data deletion unless we are legally required to retain it for compliance (e.g., AML/KYC).`,
    },
    {
      Title: `7. Account & App Use`,
      Title2: `Do I need KYC to use Sunduk?`,
      Description: `Yes. KYC verification is required for Pots, payments, and investments.`,
      Title3: `What happens if I update my number or device?`,
      Description2: `Your account stays safe. Log in with your registered number/email and complete secure verification.`,
      Title4: `What should I do if I suspect fraud?`,
      Description3: `Immediately contact Sunduk Support and disable transactions from your app settings.`,
    },
    {
      Title: `8. Shariah Ethical Fund`,
      Title2: `What companies does the fund invest in?`,
      Description: `Compliant sectors include:`,
      Points: [
        `Information Technology`,

        `Healthcare`,

        `Consumer Goods`,

        `Automobiles`,

        `Industrials`,

        `Construction & Materials (for higher risk tiers)`,
      ],
      Title3: `Who monitors Shariah compliance?`,
      Description2: `Independent Shariah scholars and auditors conduct:`,
      Points2: [
        `Regular reviews`,
        `Annual audits`,
        `Continuous compliance monitoring`,
      ],
      Title4: `Is there market risk?`,
      Description3: `Yes, like all equity investments. Risks include:`,
      Points3: [
        `Market fluctuation`,
        `Economic changes`,
        `Sector limitations due to Shariah screening`,
      ],
    },
    {
      Title: `9. Support`,
      Title2: `How do I contact Sunduk support?`,
      Description: `Email: uaecompliance@sunduk.com`,
      Description2: `Office: Al Saaha Offices, Burj Khalifa - Souk Al Bahar, Downtown Dubai`,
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
          <Text style={styles.title}><Text style={styles.titleHighlight}>Sunduk{"\n"}</Text>User FAQ</Text>
        </View>

        <ScrollView
          style={[styles.container, { paddingHorizontal: width < 380 ? 16 : 24 }]}
          showsVerticalScrollIndicator={false}
        >

          {/* Body */}
          {allTitleDescription.map((value, index) => {

            return (
              <View key={index}>
                <Text style={[ styles.sectionTitle,{marginLeft:scale(10),marginTop:verticalScale(6)} ]}>{value.Title.replace(/[ \t]+/g, ' ')}</Text>
                {value.Title2 && <Text style={[ styles.sectionTitle, ]}>{value.Title2.replace(/[ \t]+/g, ' ')}</Text>}
                {value.Description && <Text style={styles.paragraph}>{index !== allTitleDescription.length - 1 ? value.Description
                  .split('\n')
                  .map(line => line.trim())
                  .filter(line => line.length > 0) // remove completely empty lines if any
                  .join('\n')                      // join lines back
                  .replace(/[ \t]+/g, ' ') : value.Description.slice(0,6).split('\n').map(line => line.trim()).filter(line => line.length > 0)
                } {index === allTitleDescription.length -1 && <Text style={{color:"#C19945",textDecorationLine:'underline'}}>{value.Description.slice(6,).split('\n').map(line => line.trim()).filter(line => line.length > 0)}</Text> }</Text>}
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
                {value.Title3 && <Text style={[ styles.sectionTitle, ]}>{value.Title3.replace(/[ \t]+/g, ' ')}</Text>}
                {value.Description2 && (
                  <Text style={[styles.paragraph , index === allTitleDescription.length -1 && {marginBottom:verticalScale(10)}]}>{value.Description2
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
                      <Text style={styles.bullet}>{"\u2022"}</Text>
                      <Text style={styles.itemText}>{cleanedPoint}</Text>
                    </View>
                  })
                )}

                {value.Title4 && <Text style={[ styles.sectionTitle, ]}>{value.Title4.replace(/[ \t]+/g, ' ')}</Text>}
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
                      <Text style={styles.bullet}>{"\u2022"}</Text>
                      <Text style={styles.itemText}>{cleanedPoint}</Text>
                    </View>
                  })
                )}

                {value.Title5 && <Text style={[ styles.sectionTitle, ]}>{value.Title5.replace(/[ \t]+/g, ' ')}</Text>}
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
                      <Text style={styles.bullet}>{"\u2022"}</Text>
                      <Text style={styles.itemText}>{cleanedPoint}</Text>
                    </View>
                  })
                )}

                {value.Title6 && <Text style={[ styles.sectionTitle, ]}>{value.Title6.replace(/[ \t]+/g, ' ')}</Text>}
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
                      <Text style={[styles.bullet, index == 2 && {fontWeight:"500",fontSize:moderateScale(18), color:"#000"}]}>{"\u2022"}</Text>
                      <Text style={[styles.itemText, index == 2 && {fontWeight:"500",fontSize:moderateScale(15), color:"#000"}]}>{cleanedPoint}</Text>
                    </View>
                  })
                )}



                {value.Title7 && <Text style={[ styles.sectionTitle, ]}>{value.Title7.replace(/[ \t]+/g, ' ')}</Text>}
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
                      <Text style={[styles.bullet, index == 2 && {fontWeight:"500",fontSize:moderateScale(18), color:"#000"}]}>{"\u2022"}</Text>
                      <Text style={[styles.itemText, index == 2 && {fontWeight:"500",fontSize:moderateScale(15), color:"#000"}]}>{cleanedPoint}</Text>
                    </View>
                  })
                )}


                {value.Title8 && <Text style={[ styles.sectionTitle, ]}>{value.Title8.replace(/[ \t]+/g, ' ')}</Text>}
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
                      <Text style={[styles.bullet, index == 2 && {fontWeight:"500",fontSize:moderateScale(18), color:"#000"}]}>{"\u2022"}</Text>
                      <Text style={[styles.itemText, index == 2 && {fontWeight:"500",fontSize:moderateScale(15), color:"#000"}]}>{cleanedPoint}</Text>
                    </View>
                  })
                )}


                {value.Title9 && <Text style={[ styles.sectionTitle, ]}>{value.Title9.replace(/[ \t]+/g, ' ')}</Text>}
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


                {value.Title10 && <Text style={[ styles.sectionTitle, ]}>{value.Title10.replace(/[ \t]+/g, ' ')}</Text>}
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

export default FAQ;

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
    fontSize: moderateScale(17),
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
    fontSize: moderateScale(14),
    fontWeight: '500',
    textAlign: "justify",
    lineHeight: verticalScale(18),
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
    lineHeight: verticalScale(18),
  },
});

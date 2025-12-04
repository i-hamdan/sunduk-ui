import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
  TouchableOpacity
} from 'react-native';
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from '@react-navigation/native';

// Icons
import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  ArrowLeft02Icon,
} from "@hugeicons/core-free-icons";

const PrivacyPolicyPage = () => {
  const { width } = useWindowDimensions();
  
let allTitleDescription=[
{
 Title:`Privacy Statement `,
 Description:`This Privacy Statement explains in a simple and transparent way how Sunduk Invest  (in this Privacy Statement, the “Firm”, “us”, “we” and “our”) collects, uses and discloses your personal data, and your rights in relation to the personal data it holds. Our approach can be summarized as: the right people use the right data for the right purpose. 

We are the data controller of your personal data and are subject to the ADGM Data Protection Regulation 2021 (hereafter referred to as the “Data Protection Regulations”). 

This Privacy Statement supersedes any previous Privacy Statement or equivalent which you may have been provided with or seen prior to the effective date stated above. `
},
{
 Title:`1.     Scope of this Privacy Statement `,
 Description:`This Privacy Statement applies to the following individuals (“you”):`,
 Points:[
    `Our past, present and prospective customers; `,
    `Anyone involved in any transaction or interaction with us, whether it is in your personal capacity or as a representative of a legal entity (for example, director, a company manager, agent, legal representative, operational staff, other authorized representative, etc.); and `,
    `Our employees, advisors, consultants or secondees.` 
]


},
{
 Title:`2.     How do we obtain your personal data? `,
 Description:`We obtain your personal data as follows:`,
Points:[
 `From the information you provide to us when you meet or interact with us; `,

 `From information about you provided to us by your company or an authorized intermediary; `,

` When you communicate with us by telephone, fax, email or other forms of electronic communication. In this respect, we may monitor, record and store any such communication; `,

` When you complete (or we complete on your behalf) client on-boarding or application or other forms;` ,

 `From your agents, advisers, intermediaries, and custodians of your assets; or` ,

 `From publicly available sources or from third parties, most commonly where we need to conduct background checks about you. `
]
},
{
 Title:`3.     What types of personal data do we process? `,
 Description:`We collect the following categories of personal data about you:`,
Points:[
 `Your name and contact information such as your home or business address, email address, telephone number and social media contact details; `,

 `Biographical information which may confirm your identity including your date and place of birth, tax identification number, national insurance number, your passport number or national identity card and visa details, country of domicile and/or your nationality; `,

 `Information relating to your financial situation such as income, expenditure, assets and liabilities, sources of wealth, as well as your bank account details; `,

 `Information about your knowledge and experience in the investment field; `,

 `An understanding of your goals and objectives in procuring our services; `,

 `Information about your employment, education, family or personal circumstances, and interests, where relevant; `,

` Know our customer data as part of customer due diligence and to prevent fraudulent conduct or behavior that contravenes sanctions and to comply with regulations against money laundering, terrorist financing and tax fraud; and `,

` Where applicable and legally permissible audio-visual data such as surveillance videos, recording of phone or video calls or chats with our employees or offices. We can use these recordings to verify telephone orders, for fraud prevention or staff training purposes.`,
],
Description2:`Special categories of personal data is data relating to your health, ethnicity, religious and political beliefs, genetic or biometric data, or criminal data. 

We may process your special categories of personal data if:` ,
Points2:[
` We have your explicit consent to do so; or `,

` We are required or allowed to do so by applicable local law (for instance to comply with money laundering and terrorism financing monitoring: we monitor your activity and may report it to the competent regulatory authorities). `,
]
},
{
 Title:`4.     What do we do with your personal data? `,
 Description:`Processing means every activity that can be carried out in connection with personal data such as collecting, recording, storing, adjusting, organizing, using, disclosing, transferring or deleting it in accordance with applicable laws. 

We only use your personal data under one of the following legal grounds: `,

Points:[
 `To conclude and carry out a contract with you; `,

 `To comply with our legal obligations; `,

 `For our legitimate business interests. This data processing may be necessary to maintain good commercial relations with all our customers and other concerned parties. We may also process your data to prevent and combat fraud and to maintain the security of your transactions and of the operations made by us; `,

 `When we have your consent. In this case, you may withdraw your consent at any time. `,
],
Description2:`
We may process your data for the following purposes: 

Administration 

For example, when you wish to become our customer we are legally obliged to collect personal data that verifies your identity (such as a copy of your ID card or passport) and to assess whether we can accept you as a customer. We also need to know your postal, e-mail address or phone number to contact you. 

Performance of agreement to which you are a party or taking steps prior to entering into agreements 

We use information about you when you enter into an agreement with us or when we have to contact you. We analyze information about you to assess whether you are eligible for our products and services. 

Relationship management and marketing 

We may ask you for feedback about our products and services, or record your conversations with us online, by telephone or in our office. We may share this with certain members of our staff to improve our offering or to customize products and services for you. If you don’t wish to receive these offers you have the right to object or to withdraw your consent by sending an email or telephoning us (see section “Our Contact Details” below). 

Safety and security 

We have a duty to protect your personal data and to prevent, detect and contain any breaches of your data. This includes personal data we are obliged to collect about you, for example to verify your identity when you become a customer. Furthermore, we not only want to protect you against fraud and cybercrime, we have also a duty to ensure the security and integrity of ourselves and the financial system as a whole by combatting crimes like money laundering, terrorism financing and tax fraud. 

Compliance with legal obligations to which we are subject 

We process your data to comply with a range of legal obligations and statutory requirements. `
},
{
 Title:`5.     With whom do we share your personal data and for which reasons? `,
 Description:`To provide you with our services, we share certain data within our corporate group or externally with third parties. 

Whenever we share your personal data externally with third parties in countries without a deemed adequate level of protection for personal data, we ensure the necessary safeguards are in place to protect it. We rely hereby upon, amongst others: 
`,
Points:[
 `The conclusion or the execution of an agreement, a transaction or a third-party transaction in your favor; `,

` Requirements based on applicable local laws and regulations; `,

 `When applicable, we use standardized contractual clauses in agreement with service providers to ensure personal data transferred to countries without an adequate level of protection for personal data comply with the ADGM Data Protection Regulations or GDPR, as applicable. `,
 
 `Data transfer that are necessary for reasons of public interest; `,

 `Your explicit consent;` ,

` International treaties that protects personal data transferred to certain service providers abroad.` ,
],
Description2:`
To comply with our regulatory obligations, we may disclose personal data to the relevant government, supervisory and judicial authorities such as: `,
Points2:[
 `Public authorities, regulators and supervisory bodies such as the financial sector supervisors in the countries in which we operate. `,

 `Tax authorities may require us to report customer assets or other personal data such as your name and contact details and other information about your organization. For this purpose, we may process your identification data such as your tax identification number or any other national identifier in accordance with applicable local law. `,

 `Judicial/investigative authorities such as the police, public prosecutors, courts and arbitration/mediation bodies on their express and legitimate request. `,
],
Description3:`
To process certain financial services, we may have to share information about you and your organization with a bank or specialized financial company. We also share information with financial sector specialists, who assist us with financial services, for instance, in the following cases: `,
Points3:[
 `Exchanging secure financial transaction messages;` ,

` Payments and credit transactions worldwide; `,

 `Processing electronic transactions worldwide; `,

 `Settling domestic and cross-border security transactions and payment transactions; or` ,

 `Other financial services organization including stockbrokers, custodians, fund managers, fund administrators and portfolio service providers.`, 
],
Description4:`
When we use other service providers or third parties to carry out certain activities in the normal course of business, we may have to share personal data required for a particular task. The service providers include:`,
Points4:[ 
 `IT service providers who may provide application or infrastructure (such as cloud) services; `,

` Marketing activities or events and managing customer communications; `,

` Preparing reports and statistics, printing materials and designing products; `,

 `Placing advertisements on apps, websites and social media;`,

` Legal, auditing or other special services provided by lawyers, notaries, trustees, company auditors or other professional advisors; `,

 `Identifying, investigating or preventing fraud or other misconduct by specialized companies. `,
]
},
{
 Title:`6.     What are your rights and how do we respect them? `,
 Description:`We respect your individual rights to determine how your personal data is used. These rights include: 

Right to access information 

You have the right to ask us for an overview of your personal data that we process. 

Right of rectification 

If your personal data is incorrect, you have the right to request us to rectify it. If we shared data about you with a third party and that data is later corrected, we will also notify that party accordingly. 

Right to object processing 

You can object us using your personal data for our own legitimate interests (for example, marketing). We will consider your objection and stop processing your data unless we assess that we have legitimate and imperious reasons that justify processing your data. 

You can also object to receiving commercial messages from us (by e-mail, mail and phone) or for statistical purposes. When you become our customer, we may ask you whether you want to receive personalized offers. Should you later change your mind, you can choose to opt out of receiving these messages by sending an email to us (see section “Our contact details” below). 

Right to restrict processing 

You have the right to ask us to restrict using your personal data for the period necessary to us for our verifications if:`, 
Points:[
` You believe the information is inaccurate;` ,

 `we are processing your personal data unlawfully;` ,

 `you have objected to us processing your personal data for our own legitimate interests; `,

 `you have the same right if we no longer need your personal data, but you want us to keep it for use in a legal claim. `,
],
Description2:`Right to data portability 

You have the right to ask us to transfer some of your personal data directly to you or to another company. This applies to personal data we process by electronic means and with your consent or because of a contract with you. Where technically feasible, we will transfer your personal data. 

Right to erasure (also known as right to be forgotten) 

Unless required by law, you may ask us to erase your personal data if: `,
Points2:[
 `We no longer need it for its original purpose; `,

 `You withdraw your consent for processing it;` ,

 `You object to us processing your data for our own legitimate interests (except for legitimate and compelling interests) or for commercial messages; or` ,

 `We unlawfully process your personal data. `,
],
Description3:`Right to complain 

Should you not be satisfied with the way we have responded to your concerns you have the right to submit a complaint to us. If you are still unhappy with our reaction to your complaint, you can escalate it to our Compliance Department. You can also contact the ADGM Office of Data Protection  https://www.adgm.com/operating-in-adgm/office-of-data-protection/for-individuals 

Exercising your rights 

You can also exercise your rights by contacting us (see section “Our contact details” below). 

We aim to respond to your request as quickly as possible. In some instances, this could take up to one month. Should we require more time to complete your request, we will let you know how much longer we need and provide reasons for the delay. In certain legal cases, we may deny your request. If it’s legally permitted, we will let you know in due course why we denied it. `
},
{
 Title:`7.     Are you obliged to provide us with your personal data? `,
 Description:`In some cases, we are legally required to collect personal data, or your personal data may be needed before we may perform certain services and provide certain products. We undertake to request only the personal data that is strictly necessary for the relevant purpose. Failure to provide the necessary personal data may cause delays or lead to refusal of certain products and services. `
},
{
 Title:`8.     How do we protect your personal data? `,
 Description:`We take appropriate technical and organizational measures (policies, procedures, IT security, etc.) to ensure the confidentiality and integrity of your personal data and the way it’s processed. We apply an internal framework of policies and minimum standards across our business to keep your personal data safe. These policies and standards are periodically updated to keep them up to date with regulations and market developments. 

In addition, our employees are subject to confidentiality obligations and may not disclose your personal data unlawfully or unnecessarily. To help us continue to protect your personal data, you should always contact us if you suspect that your personal data may have been compromised. `
},
{
 Title:`9.     How long do we keep your personal data? `,
 Description:`We will only retain your personal data for as long as we have a lawful reason to do so. In particular:`, 
Points:[
 `Where we have collected your personal data as required by anti-money laundering legislation, including for identification, screening and reporting, we will retain that personal data for six years after the termination of our relationship, unless we are required to retain this information by another law or for the purposes of court proceedings; or `,

 `Otherwise, we will in most cases retain your personal data for a period of ten years after the termination of our contractual or other relationship with you in case any claims arise out of the provision of our services to you.`,
],
Description2:`
When your personal data is no longer necessary for a process or activity for which it was originally collected, we delete it, or bundle data at a certain abstraction level, render it anonymous and dispose it in accordance with the applicable laws and regulations. `
},
{
 Title:`10.   Changes to this Privacy Statement `,
 Description:`We may amend this Privacy Statement to remain compliant with any changes in law or to reflect how our business processes personal data. This version was created and published at the end of December 31, 2022 and enters into force on December 31, 2022. The most recent version is available on our website. `
},
{
 Title:`11.   Our contact details `,
 Description:`You can address your queries regarding this Privacy Statement to: `
},
{
 Title:`Compliance Officer, Sunduk `,
 Description:`Al Saaha Offices, Burj Khalifa - Souk Al Bahar - C-202 - Downtown Dubai - Dubai - United Arab Emirates `
},
{
 Title:`uaecompliance@Sunduk.com `,
 Description:``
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
          <Text style={styles.title}><Text style={styles.titleHighlight}>Sunduk{"\n"}</Text>Privacy and{"\n"}Policy</Text>
        </View>

      <ScrollView
        style={[styles.container, { paddingHorizontal: width < 380 ? 16 : 24 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* Body */}
        {allTitleDescription.map((value,index)=>{
            // For each line, remove extra spaces from start and end
      const cleanedDescription = value.Description
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0) // remove completely empty lines if any
      .join('\n')                      // join lines back
      .replace(/[ \t]+/g, ' ');   
          return(
          <View key={index}> 
        <Text style={[ index === 0 ? styles.effectiveDate : styles.sectionTitle, index + 1 === allTitleDescription.length && styles.email ]}>{value.Title.replace(/[ \t]+/g, ' ')}</Text>
          <Text style={styles.paragraph}>{cleanedDescription}</Text>
          {value.Points && (
            value.Points.map((value,index)=>{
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
            value.Points2.map((value,index)=>{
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
            value.Points3.map((value,index)=>{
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
            value.Points4.map((value,index)=>{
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

export default PrivacyPolicyPage;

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
    textAlign:"center",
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
    marginTop:verticalScale(10)
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '500',
    color: '#000',
    marginTop: verticalScale(4),
  },
    email:{
    color: '#C19945',
    textDecorationLine:"underline",
    fontSize: moderateScale(13),
    fontWeight: '500',
  },
  paragraph: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    lineHeight: verticalScale(18),
    textAlign:"justify",
    color: '#00000075',
  },
    listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal:scale(10),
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
    textAlign:"justify",
    lineHeight: verticalScale(18),
  },
});

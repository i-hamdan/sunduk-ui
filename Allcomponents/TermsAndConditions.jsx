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


const TermsAndConditions = () => {
  const { width } = useWindowDimensions();
  
let allTitleDescription=[
{Title:`Effective Apr 6, 2023 `,
Description:`Use of this website is for eligible persons only, which includes Retail Clients, Professional Clients and Market Counterparties as defined in 2. Client classification of the Abu Dhabi Global Markets (“hereafter ADGM”) Conduct of Business Rulebook (“Eligible Persons”).  

Capitalised terms not defined in these Terms of Use shall have the same meaning attributed to them in the relevant Rules of the ADGM. 

Sunduk Invest   detailed herein, including but not limited to each of its shareholders, directors, officers, employees, group members, affiliates, and assignees (collectively, “ sunduk”) accept no liability and offer no warranties in relation to the documentation or information presented on this website, to the fullest extent such liability can be excluded by law. The information contained on this website is subject to change without notice. 

Sunduk has taken all reasonable care in producing the information presented on this website. However, Sunduk does not warrant or represent that the information herein will be updated in a timely manner or that it will disclose to you all pertinent details relating to the services described herein. Sunduk does not certify the authenticity of information that originates from third parties. 

No documentation or information provided on this website is intended to constitute a recommendation of any investment, financial advice, or any other advice by any party in any jurisdiction. Full details on the products and services are not available herein and may be provided by Sunduk upon additional request. 

This website contains general information collected, maintained, and provided for the informative purposes and convenience of the eligible user only and shall not be relied upon to make any final business or investment decisions. 

No information contained on this website should be construed as an investment advertisement. Accordingly, nothing in this website is to be construed as providing financial advice, an offer or invitation made to any person to enter into any legal agreement of any kind or exercise any rights whatsoever, in relation to the offering of any security or a solicitation. 

Copyright in the information contained on the pages (excluding the documents that originate from the third parties) of this website is owned by  sunduk.  

Unauthorised use of the contents of this website is strictly prohibited. Under no circumstances should the information provided on this website be copied, disseminated, reproduced or redistributed other than printing or downloading for personal non-commercial use  by ‘eligible persons’ as defined in the ADGM Conduct of business Rulebook . No rights of any kind are licensed or assigned or shall otherwise pass to persons accessing this website. 

Sunduk does not assume any liability, and shall not be liable to you for any damages, including but not limited to, direct or indirect, special, incidental or consequential damages, losses or expenses arising in connection with this website and the information contained within, the use of, or the inability to use, the website by any party. The information on this website is not to be displayed except in full screen format. 

Any link within this website, except for any link to other Sunduk corporate sites, is included for information purposes only and for your convenience.  sunduk’s inclusion of such links does not imply any endorsement of the materials on such links. Sunduk does not accept any liability, and shall not be liable to you for any loss or damage arising from or as a result of your acting upon the content of another website to which you may link from this website. 

By proceeding into this website, you are representing and warranting that you are an Eligible Person as defined in the ADGM conduct of business Rulebook and agree to the use of the website subject to the terms and conditions stated herein. `
},
{
 Title:`1.0 Introduction `,
 Description:`Sunduk Limited   (“ sunduk” or “We”) an ADGM-based company licensed and regulated by the Financial Services Regulatory Authority, is an Islamic Finance Business authorised to carry on Shariah Compliant Regulated activities of managing assets and arranging custody available online and through mobile applications. The Regulated Activities and entire business carried out by Sunduk will be conducted in accordance with Shariah and, as such, all references to the business activities and services provided by Sunduk in these Terms of Use shall be deemed to be conducted in accordance with Shariah.  Sunduk Financial Services Permission number is 220065, and the full FSRA Register is available on the ADGM’s website which can be accessed here https://www.adgm.com/public-registers/fsra.` 
},
{
 Title:`1.1 Purpose `,
 Description:`We offer an automated digital investment management service (the Service). Should you choose to become our Client, we will manage a diversified, continually rebalanced portfolio of securities on your behalf in a very low cost and diversified manner.  

When you use our website and mobile application you enter into a series of legally binding agreements. You also agree to our Privacy Policy which covers how we collect, use, share and store your personal information. ` 
},
{
 Title:`1.2 Binding Agreement `,
 Description:`When you access our website at [insert website address] and/or our mobile application ("our website", "our App" or " sunduk") as a User, you're agreeing to be bound by the following Terms of Use, and, if you've elected to become a Client, our Client Agreement. Please therefore take the time to read the following binding Terms of Use below. 

For the purpose of this Terms of Use, a User is an individual who uses our website or App to evaluate our Service, or for educational purposes and a Client is an individual who signs our Client Agreement that entitles the Client to have her or his investment portfolio managed by Sunduk on a discretionary basis and in accordance with an agreed investment mandate. This Terms of Use, as well as the Privacy Policy applies to both Users and Clients. 

If you elect to become a Client, you will be subject to these Terms of Use, our Client Agreement, our Privacy Policy and any additional terms to which you agree when you create and fund an investment account. ` 
},
{
 Title:`2.0 Clients 
2.1 Eligibility `,
 Description:`Sunduk is intended solely for individuals who are 18 or older. Any access to or use of Sunduk by anyone under 18 is unauthorised, unlicensed, and/or in violation of these Terms of Use. By accessing or using  sunduk, you represent and warrant that you are 18 or older, you can form a binding contract with  sunduk, you are not a person who is barred from using the Service under the United Arab Emirates laws, the ADGM Laws or any other applicable jurisdiction, you will comply with these Terms of Use Agreement and all applicable local, state, national and international laws, rules, and regulations. 

You will keep your username and password safe. 

You will not share your account with anyone else. ` 
},
{
 Title:`2.2 Your Access `,
 Description:`In order to access certain features of  sunduk, you must register to create an account ("User Account"). When you register, you will be asked to choose a password, which you will be required to use to access your User Account. Sunduk has physical, electronic and procedural safeguards that comply with ADGM standards to guard Users' and Clients' non-public personal information . 

You are responsible for safeguarding your password and other User Account information. You agree not to disclose your password to any third party and you will notify Sunduk immediately if your password is lost or stolen or if you suspect any unauthorised use of your User Account. As a User you agree that you shall be solely responsible for any activities or actions under your User Account, whether or not you have authorised such activities or actions. 

You agree that the information you provide to us on account registration through our website or App will be true, accurate, current, and complete. 

You may not scrape or copy information through any means (including crawlers, browser plugins and add-ons, and any other technology or manual work) as explained in Section 6.2. 

The content of the site is protected by applicable copyright and trademark laws. Unauthorised use or exploitation of such content is strictly prohibited, including without limitation, unauthorised downloading, retransmission, storage in any medium, copying, redistribution, reproduction, or republication of the site, or any part thereof, for any purpose. 

Sunduk cannot guarantee complete confidentiality or security for information that is transmitted electronically. By accessing the site, you acknowledge that Sunduk is not responsible for any damages or losses you may suffer due to your electronic transmission of confidential or sensitive details. Please refer to  sunduk’s for more information. We may send you communications that you are required to read. You may customise them according to your preferences.  ` 
},
{
 Title:`2.3 Alerts, Notifications and Service Communications `,
 Description:`By creating a User Account, you automatically sign up for various types of alerts via e-mail and mobile notification. When logged in, you may customise, modify and in some cases deactivate alerts by adjusting the settings accordingly. 

We never include your password in these communications, but we may include your name, or email address and information about your portfolio(s) if you are a Client. Anyone with access to your e-mail or mobile device will be able to view these alerts. ` 
},
{
 Title:`3.0 Disclaimer and Limit of Liability `,
 Description:`Sunduk cannot be held responsible for any financial insights or recommendations provided to Users. This website is only intended to provide you with general information and is neither considered to be a financial advice, an offer to sell nor a solicitation of an offer to purchase any security and may not rely on investment purposes. ` 
},
{
 Title:`3.1 For a User who is not a Client `,
 Description:`You understand and acknowledge that the investment results you could obtain from investment information and financial insights provided by Sunduk cannot be guaranteed and that Sunduk cannot be held responsible. All investments entail a risk of loss and that you may lose all your money. Investment management services may be offered to individuals who become clients, at the sole discretion of  sunduk. Your election to engage our investment management services are subject to your explicit enrolment and acceptance of the separate Client Agreement and related fee schedule. 

You agree and understand that your use of Sunduk is for its intended purposes only and it is not intended to provide legal, tax or financial planning advice. You agree as a User that you are responsible for your own investment research and investment decisions, that Sunduk is only one of many tools you may use as part of a comprehensive investment education process, that you should not and will not rely on Sunduk as the primary basis of your investment decisions and, except as otherwise provided for herein, Sunduk will not be liable for decisions/ actions you take or authorise third parties to take on your behalf based on information you receive as a User of Sunduk or information you otherwise see on our website. 

Other sites accessed by hyperlinks appearing in the site may be independently developed by parties other than  sunduk. Sunduk does not guarantee the accuracy of the information contained in such sites. 

Links to other sites should not be taken as  sunduk’s endorsement or approval of such sites, the third parties named therein, or their products and services, nor is any liability assumed for incompatibility, non-suitability, viral infection or other destructive components on or from such sites. 

This is our disclaimer of legal liability. ` 
},
{
 Title:`3.2 Disclaimer of Warranties `,
 Description:`Your use of  sunduk's website, and the personal information you provide is at your sole discretion and risk.  sunduk's website and all materials, information, products and services included therein, are provided on an AS IS and AS AVAILABLE basis without any representations, warranties or conditions of any kind from  sunduk. Whether expressed or implied, and including without limitation implied representations, warranties or conditions of title, non-infringement, merchantability, fitness for a particular purpose, performance, durability, availability, timeliness, accuracy, or completeness, all of which are now disclaimed by Sunduk to the fullest extent permitted by law. 

SUNDUK EXPRESSLY DISCLAIMS ALL WARRANTIES OF ANY KIND, EXPRESS, IMPLIED OR STATUTORY, RELATING TO  SUNDUK'S WEBSITE, CONTENT AND/OR USER INFORMATION, INCLUDING WITHOUT LIMITATION THE WARRANTIES OF TITLE, MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT OF PROPRIETARY RIGHTS, COURSE OF DEALING OR COURSE OF PERFORMANCE. SUNDUK DISCLAIMS ANY WARRANTIES, EXPRESS OR IMPLIED: 

REGARDING THE AVAILABILITY, SECURITY, ACCURACY, RELIABILITY, TIMELINESS AND PERFORMANCE OF  SUNDUK'S WEBSITE, CONTENT AND/OR USER INFORMATION; THAT  SUNDUK'S WEBSITE WILL BE ERROR-FREE OR THAT ANY ERRORS WILL BE CORRECTED; THAT  SUNDUK'S WEBSITE WILL BE FREE FROM ELECTRONIC VIRUSES; OR REGARDING THE PERFORMANCE OF OR ACCURACY, QUALITY, CURRENCY, COMPLETENESS OR USEFULNESS OF ANY INFORMATION PROVIDED BY SUNDUK ON ITS WEBSITE INCLUDING BUT NOT LIMITED TO INFORMATION OBTAINED THROUGH SOCIAL MEDIA. 

No advice or information, whether oral or written, obtained by you from  sunduk's website, shall create any warranty not expressly stated in this Terms of Use. If you choose to rely on such information, you do so solely at your own risk. 

Some states or jurisdictions do not allow the exclusion of certain warranties. Accordingly, some of the above exclusions may not apply to you. 

These are the limits of legal liability we may have to you. ` 
},
{
 Title:`3.3 Limitation of Liability `,
 Description:`IN NO EVENT SHALL SUNDUK OR ANY OF ITS OFFICERS, DIRECTORS, EMPLOYEES, OR AGENTS BE LIABLE TO YOU FOR ANY DAMAGES WHATSOEVER, INCLUDING WITHOUT LIMITATION INDIRECT, INCIDENTAL, SPECIAL, PUNITIVE, OR CONSEQUENTIAL DAMAGES, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF  SUNDUK, CONTENT AND/OR USER INFORMATION, INCLUDING BUT NOT LIMITED TO THE QUALITY, ACCURACY, OR UTILITY OF THE INFORMATION PROVIDED AS PART OF OR THROUGH SUNDUK OR FOR ANY INVESTMENT DECISIONS MADE ON THE BASIS OF SUCH INFORMATION, WHETHER THE DAMAGES ARE FORESEEABLE AND WHETHER OR NOT SUNDUK HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. THE FOREGOING LIMITATION OF LIABILITY SHALL APPLY TO THE FULLEST EXTENT PERMITTED BY LAW IN THE APPLICABLE JURISDICTION AND IN NO EVENT SHALL  SUNDUK'S CUMULATIVE LIABILITY TO YOU EXCEED USD250. 

Every effort has been made to ensure that the website's material is accurate at the time of publication. However, Sunduk will not under any circumstances be liable to you or any other person in any way for any loss or damages (direct, indirect, special, economic, incidental, consequential, punitive or exemplary, including without limitation loss of revenue, data, anticipated profits or lost business) in respect of the use of, or inability to use, or any reliance on, the website, any of its content or links (including without limitation any inaccuracies or viruses), or any web browser or other equipment. 

By accessing the website, you agree to indemnify and hold harmless Sunduk and its agents, suppliers and their respective directors, officers, and employees from and against all actions, proceedings, costs, claims, liabilities, damages, and expenses (including reasonable legal fees) arising from or in connection with a breach of these terms and conditions or the use of this website. ` 
},
{
 Title:`4.0 Termination `,
 Description:`Each of us can end this Terms of Use at any time. 

You may request termination of your User Account at any time and for any reason by sending an email to globalsupport@sunduk.com  or through the process specified in the App.  

We may terminate or suspend your access to  sunduk, in our sole discretion, at any time for any reason without notice to you. Further, if we believe, in our sole discretion, that a violation of these Terms of Use has occurred, we may take any other corrective action we deem appropriate. We reserve the right to investigate suspected violations of these Terms of Use. We may seek to gather information from a user who is suspected of violating these Terms of Use (or from any other user) and you agree to provide us with such information. We will fully cooperate with any law enforcement authorities or court order requesting or directing us to disclose the identity of anyone posting, publishing, or otherwise making available any User information, emails, or other materials that are believed to violate these Terms of Use. 

Any suspension, termination, or cancellation shall not affect your obligations to Sunduk under these Terms of Use (including but not limited to ownership, indemnification, and limitation of liability), which by their sense and context are intended to survive such suspension, termination, or cancellation. ` 
},
{
 Title:`5.0 Dispute Resolution `,
 Description:`You agree that these Terms of Use shall be governed by and interpreted in accordance with the laws of the ADGM excluding that body of law pertaining to conflict of laws. 

Any legal action or proceeding arising under these Terms of Use will be brought exclusively in courts of the ADGM, and the parties hereby irrevocably consent to the personal jurisdiction and venue therein. ` 
},
{
 Title:`6.0 Sunduk "Dos" and "Don'ts" `,
 Description:`Sunduk grants you a license to use our website and App so long as you comply with all our rules. ` 
},
{
 Title:`6.1 Dos. `,
 Description:`You agree you will: 

Comply with all applicable laws, including, without limitation, privacy laws, intellectual property laws, export control laws, tax laws, and regulatory requirements; 

Provide accurate information to us, whether reported directly or through a third party who you authorise, and keep it updated; 

Use the services solely for your personal, non-commercial use; 

Use your real name on your profile and keep your password confidential; and  

Use the Services in a professional manner. ` 
},
{
 Title:`6.2 Don'ts. `,
 Description:`You agree you won't: 

Circumvent, disable, or otherwise interfere with security-related features of Sunduk or features that prevent or restrict use or copying of any content or User information. 

Upload, email, transmit, provide, or otherwise make available: 

any User information which you do not have the lawful right to use, copy, transmit, display, or make available (including any User information that would violate any confidentiality or fiduciary obligations that you might have with respect to the User information); or 

any User information that infringes the intellectual property rights of, or violates the privacy rights of, any third-party (including without limitation copyright, trademark, patent, trade secret, or other intellectual property right, moral right, or right of publicity); or 

unsolicited or unauthorised advertising, promotional materials, junk mail, spam, chain letters, pyramid schemes, or any other form of solicitation; or 

any personal information that is unlawful, obscene, harmful, threatening, harassing, defamatory, or hateful, or that contain objects or symbols of hate, invade the privacy of any third-party, contain nudity, are deceptive, threatening, abusive, inciting of unlawful action, or are otherwise objectionable in the sole discretion of  sunduk; or 

any personal information that contains software viruses or any other computer code, files, or programs designed to (i) interrupt, destroy, or limit the functionality of any computer software; or (ii) interfere with the access of any user, host or network, including without limitation overloading, flooding, spamming, mail-bombing, or sending a virus to  sunduk; or 

any personal information that includes code that is hidden or otherwise surreptitiously contained within the User information. 

Use any meta tags or other hidden text or metadata utilising a Sunduk name, trademark, URL or product name. 

Forge any TCP/IP packet header or any part of the header information in any posting, or in any way use Sunduk to send altered, deceptive, or false source- identifying information. 

Interfere with or disrupt (or attempt to interfere with or disrupt) any Sunduk web page, server, or network, or the technical delivery systems of  sunduk's providers, or disobey any requirements, procedures, policies, or regulations of networks connected to  sunduk. 

Attempt to probe, scan, or test the vulnerability of any Sunduk system or network or breach or impair or circumvent any security or authentication measures protecting  sunduk. 

Attempt to decipher, decompile, disassemble, or reverse-engineer any of the software used to provide  sunduk. 

Attempt to access, search, or meta-search Sunduk or content thereon with any engine, software, tool, agent, device, or mechanism other than software and/or search agents provided by Sunduk or other generally available third- party web browsers, including without limitation any software that sends queries to Sunduk to determine how a website or web page ranks. 

Violate the terms of service or any other rule or agreement applicable to you or  sunduk's inclusion in, reference to, or relationship with any third party or third-party site or service, or your use of any such third-party site or service. 

Collect or store personal information about other users without their express permission. 

Impersonate or misrepresent your affiliation with any person or entity, through pretexting or some other form of social engineering, or commit fraud. 

Solicit any User for any investment or other commercial or promotional transaction. 

Violate any applicable law and regulation. 

Scrape or copy information through any means (including crawlers, browser plugins and add-ons, and any other technology or manual work). 

Use, launch, or permit to be used any automated system, including without limitation "robots," "crawlers," or "spiders"; or 

Copy or use the information, content or data on Sunduk in connection with a competitive service (as determined by  sunduk). 

Monitor  sunduk's availability, performance or functionality for any competitive purposes. 

Use Sunduk or content thereon in any manner not permitted by these Terms of Use 

Copyrighted Materials.  

If you become aware of misuse of Sunduk or content thereon by any person, please contact Sunduk to report any abuse. Sunduk has adopted and implemented a policy that provides for the termination of Accounts of users who infringe the rights of copyright holders. ` 
},
{
 Title:`7.0 Account Information from Third Party Sites `,
 Description:`Users may link their accounts with third-party financial institutions with which they have customer relationships, maintain accounts or engage in financial transactions and direct Sunduk to retrieve and display information from these accounts (“Account Information”). Sunduk works with one or more third-party service providers to access this Account Information. By linking these accounts or directing Sunduk to retrieve your third-party Account Information, you are consenting to the processing of your Account Information, and other personal information you provide that is needed to retrieve your Account Information, such as credentials, by Sunduk and such service provider(s) in connection with providing this service in accordance with our Privacy Policy and as permitted by law, and, if you’ve elected to become a Client, you are consenting to the use of your Account Information by Sunduk and its affiliates in connection with the management of your Sunduk account. Sunduk does not review the Account Information for accuracy, legality or non-infringement. Sunduk is not responsible for the Account Information or products and services offered by or on third-party sites. 

Sunduk cannot always foresee or anticipate technical or other difficulties which may result in failure to obtain data or loss of data, personalisation settings or other service interruptions. Sunduk cannot assume responsibility for the timeliness, accuracy, deletion, non-delivery or failure to store any user data, communications or personalisation settings. Displayed Account Information is only as fresh as the time shown, which reflects when the information was obtained from third-party sources. ` 
},
{
 Title:`8.0 General Terms `,
 Description:`Some other important details about the Terms of Use: 

In the event that any provision in these Terms of Use is held to be invalid or unenforceable, the remaining provisions will remain in full force and effect. The failure of a party to enforce any right or provision of these Terms of Use will not be deemed a waiver of such right or provision. You may not assign this Terms of Use (by operation of law or otherwise) without the prior written consent of  sunduk, and any prohibited assignment will be null and void. 

Sunduk may assign this Terms of Use or any rights hereunder without your consent. The relationship of the parties under these Terms of Use is that of independent contractors, and these Terms of Use will not be construed to imply that either party is the agent, employee, or joint venture of the other. Note that if you elect to become a Client, the relationship of the parties will be governed by these Terms of Use, Client Agreement, our Privacy Policy and any additional terms to which you agree when you create and fund an investment account. 

We may make changes to this Terms of Use and the Service from time to time. We may do this for various reasons, including to reflect changes in or requirements of the applicable law, new features, or changes in business practices.  

The latest version of this Terms of Use will be posted on the website under Terms of Use, and you should regularly check for the latest version. The newest version is the version that applies. If you continue to use the Service after the changes become effective, you agree to the revised Terms of Use. You agree that this Terms of Use shall supersede any prior agreements (except as specifically stated herein) and shall govern your entire relationship with  sunduk, including but not limited to events, agreements, and conduct preceding your acceptance of this Terms of USe. We reserve the right to change this Terms of Use by posting a revised Terms of Use and we agree that changes cannot be retroactive. If you don't agree with these changes, you must stop using  sunduk. 

You agree the only way to provide us legal notice is at the address provided in Section 10.3. ` 
},
{
 Title:`9.0 International Use `,
 Description:`Sunduk makes no representation that Sunduk is appropriate or available for use outside the ADGM. Similarly, we make no representations that accessing Sunduk from locations outside the ADGM is legal or permissible by local law. If you access Sunduk from areas outside of the ADGM, you do so at your own risk and are yourself responsible for compliance with local laws. ` 
},
{
 Title:`10.0 Miscellaneous 

10.1 Integration & Severability `,
 Description:`This Terms of Use is the entire agreement between you and us with respect to  sunduk, and your use of our website and App, and supersedes all prior or contemporaneous communications and proposals (whether oral, written or electronic) between you and us. If any provision of this Terms of Use is found to be unenforceable or invalid, that provision will be limited or eliminated to the minimum extent necessary so that this Terms of Use will otherwise remain in full force and effect. The failure of either party to exercise in any respect any right provided for herein shall not be deemed a waiver of any further rights hereunder. 

Investment recommendations are made to Clients on an individual basis and may differ based on specific circumstances. ` 
},
{
 Title:`10.2 Advice may differ `,
 Description:`We and our personnel may make recommendations and take action for Clients that may differ from the recommendations we give to you or the action we take on your behalf. 

In addition, our personnel may take actions for their own accounts based on their own investment situations that differ from the recommendations we give you or actions we take on your behalf. 

Any notice or communication will be in writing by email. ` 
},
{
 Title:`10.3 Communication `,
 Description:`You agree that these Terms of Use and the rules, restrictions, and policies contained herein, and  sunduk's enforcement thereof, are not intended to confer and do not confer any rights or remedies on any person other than you and  sunduk. These Terms of Use together with  sunduk's Privacy Policy and Client Agreement (if applicable) constitute the entire agreement between Sunduk and you with respect to the subject matter hereof. Any notice or other communication to be given hereunder will be in writing and given by (a) Sunduk via email (in each case to the address that you provide), or (b) you via email to globalsupport@ sunduk.com or to such other addresses as Sunduk may specify in writing. The date of receipt shall be deemed the date on which such notice is transmitted. 

We welcome your feedback! ` 
},
{
 Title:`10.4 Feedback `,
 Description:`Your feedback is welcome and encouraged. You may submit feedback by emailing us at globalsupport@ sundukinvest.com. You agree, however, that (i) by submitting unsolicited ideas to Sunduk or any of its employees or representatives, by any medium, including but not limited to email, written, or oral communication, you automatically forfeit your right to any intellectual property rights in such ideas; and (ii) such unsolicited ideas automatically become the property of  sunduk. You hereby assign and agree to assign all rights, title, and interest you have in such feedback and ideas to Sunduk together with all intellectual property rights therein. In addition, you warrant that all moral rights in any feedback have been waived, and you do hereby waive any such moral rights. ` 
},
{
 Title:`10.5 Questions `,
 Description:`This document constitutes  sunduk's complete Terms of Use for Sunduk and related services. 

If you have questions about these Terms of Use or about Sunduk or content thereon, please contact Sunduk at globalsupport@ sunduk.com . ` 
},
{
 Title:`11.0 Severance `,
 Description:`No consent or waiver by either party, or of any breach or default by, the other party in its performance of its obligations under this Terms of Use will be deemed or construed to be a consent to, or a waiver of, a continuing breach or default or any other breach or default of those or any other obligations of that party. No consent or waiver will be effective unless in writing. 

If any provision of these terms and conditions is unlawful, void, or for any reason is unenforceable. That provision shall be deemed to be severed from the rest of these terms and conditions and shall not affect the validity and enforceability of any remaining provisions. ` 
},
{
 Title:`12.0 Cookie Policy `,
 Description:`Our website uses cookies to distinguish you from other users of our website. This helps us to provide you with a good experience when you browse our website and also allows us to improve our site. 

A cookie is a small file of letters and numbers that we store on your browser or the hard drive of your computer if you agree. Cookies contain information that is transferred to your computer’s hard drive. 

We use the following cookies: 

Strictly necessary cookies. These are cookies that are required for the operation of our website. They include, for example, cookies that enable you to log into secure areas of our website, use a shopping cart or make use of e-billing services. 

Analytical or performance cookies. These allow us to recognize and count the number of visitors and to see how visitors move around our website when they are using it. This helps us to improve the way our website works, for example, by ensuring that users are finding what they are looking for easily. 

Functionality cookies. These are used to recognize you when you return to our website. This enables us to personalise our content for you, greet you by name and remember your preferences (for example, your choice of language or region). 

Targeting cookies. These cookies record your visit to our website, the pages you have visited and the links you have followed. We will use this information to make our website and the advertising displayed on it more relevant to your interests. We may also share this information with third parties for this purpose. 

We do not share the information collected by the cookies with any third parties. 

You can block cookies by activating the setting on your browser that allows you to refuse the setting of all or some cookies. However, if you use your browser settings to block all cookies (including essential cookies) you may not be able to access all or parts of our website. 
` 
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
          <Text style={styles.title}><Text style={styles.titleHighlight}>Sunduk{"\n"}</Text>Terms and{"\n"}Conditions</Text>
        </View>

      <ScrollView
        style={[styles.container, { paddingHorizontal: width < 380 ? 16 : 24 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* Effective Date */}
        {/* <Text style={styles.effectiveDate}>Effective Apr 6, 2023</Text> */}

        {/* Body */}
        {allTitleDescription.map((value,index)=>{
              const cleanedDescription = value.Description
      // For each line, remove extra spaces from start and end
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0) // remove completely empty lines if any
      .join('\n')                      // join lines back
      .replace(/[ \t]+/g, ' ');   
          return(
          <View key={index}>
        <Text style={ index === 0 ? styles.effectiveDate : styles.sectionTitle}>{value.Title}</Text>
          <Text style={styles.paragraph}>{cleanedDescription}</Text>
        </View>
          )
        })}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsAndConditions;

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
    fontWeight: "600",
    color: '#000',
    textAlign:"center",
    // width:"80%",
    lineHeight: verticalScale(50),
    letterSpacing: scale(0.5),
    // fontFamily: 'Poppins', 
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
    // marginBottom: verticalScale(4),
  },
  paragraph: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    lineHeight: verticalScale(18),
    textAlign:"justify",
    color: '#00000075',
    marginBottom:verticalScale(6)
  },
});

// import React from "react";
// import { View, Text, TouchableOpacity, StyleSheet, Linking, Platform } from "react-native";
// import { openSettings } from "react-native-permissions";

// const ContactPermissionScreen = ({ navigation }) => {

//   const handleAllowPress = async () => {
//     try {
//       // opens app settings so user can enable permission manually
//       await openSettings();
//     } catch (error) {
//       console.log("Error opening settings:", error);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Allow Contact Access</Text>
//       <Text style={styles.subtitle}>
//         We need access to your contacts to help you easily send money to people you know.
//       </Text>

//       <TouchableOpacity style={styles.button} onPress={handleAllowPress}>
//         <Text style={styles.buttonText}>Allow Permission</Text>
//       </TouchableOpacity>

//       <TouchableOpacity
//         onPress={() => navigation.replace("PayToMobile")}
//         style={styles.skipButton}
//       >
//         <Text style={styles.skipText}>Skip for now</Text>
//       </TouchableOpacity>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#fff",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: "700",
//     color: "#000",
//     marginBottom: 15,
//     textAlign: "center",
//   },
//   subtitle: {
//     fontSize: 16,
//     color: "#555",
//     textAlign: "center",
//     marginBottom: 40,
//   },
//   button: {
//     backgroundColor: "#C4943D",
//     paddingVertical: 12,
//     paddingHorizontal: 40,
//     borderRadius: 10,
//   },
//   buttonText: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "600",
//   },
//   skipButton: {
//     marginTop: 20,
//   },
//   skipText: {
//     color: "#C4943D",
//     fontSize: 16,
//   },
// });

// export default ContactPermissionScreen;

import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import reminderimg from "../assets/reminderimg.png";

const ReminderIconpage = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
     
      <TouchableOpacity onPress={() => navigation.navigate("ManageReminderScreen")}>
            
        {/* <Image source={reminderimg} style={styles.icon} /> */}
        <Text style={styles.text}>menu</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ReminderIconpage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginBottom: 15,
  },
  text: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
});

import React, { createContext, useState, useContext } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// import { MaterialIcons } from '@expo/vector-icons';


const AppContext = createContext();


const AppProvider = (props) => {

  const [userData, setUserData] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [pots, setPots] = useState([]);

  return (
    <AppContext.Provider value={{userData, setUserData,walletBalance, setWalletBalance,pots, setPots}}>
      {props.children}
    </AppContext.Provider>
  );
};


const styles = StyleSheet.create({
  
});



export { AppContext, AppProvider };
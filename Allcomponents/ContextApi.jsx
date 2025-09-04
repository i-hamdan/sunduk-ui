import React, { createContext, useState, useContext, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
// import { MaterialIcons } from '@expo/vector-icons';


const AppContext = createContext();


const AppProvider = (props) => {

  const [userData, setUserData] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [pots, setPots] = useState([]);


  useEffect(() => {
    // Load saved user on app start
    AsyncStorage.getItem('userData').then(storedUser => {
      if (storedUser) setUserData(JSON.parse(storedUser));
    });
  }, []);

  const saveUserData = async (data) => {
    setUserData(data);
    await AsyncStorage.setItem('userData', JSON.stringify(data));
  };


  return (
    <AppContext.Provider value={{userData, setUserData: saveUserData,walletBalance, setWalletBalance,pots, setPots}}>
      {props.children}
    </AppContext.Provider>
  );
};


const styles = StyleSheet.create({
  
});



export { AppContext, AppProvider };
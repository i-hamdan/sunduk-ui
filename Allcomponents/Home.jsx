import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'



const Home = () => {
  return (
    <SafeAreaView style={{backgroundColor:"red"}}>
      <Text>Home</Text>
    </SafeAreaView>
  )
}

export default Home

const styles = StyleSheet.create({
 // 📌 Containers
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
})
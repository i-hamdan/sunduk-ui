import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
import React from 'react';
import { RFValue } from 'react-native-responsive-fontsize';
import { moderateScale, verticalScale, scale } from 'react-native-size-matters';

// Image
import quote from '../../assets/quote.png';

const DATA = [
    {
        id: 1,
        text: "Get the latest condition update ?",
        buttonText: "Request for Case Update"
    },
    {
        id: 2,
        text: "Support someone in need — or donate directly",
        buttonText: "Refer to us"
    },
    {
        id: 3,
        text: "If something isn’t right , we will work with you to ensure no misues occurs",
        buttonText: "Report this cause"
    },
    {
        id: 4,
        text: "Have a question or need assistance",
        buttonText: "Contact us"
    }
];

const FAQs = ({ navigation }) => {

    return (
        <>
            {/* <View style={{ paddingHorizontal: moderateScale(14), backgroundColor:'#fff' }}> */}
                {/* <TouchableOpacity style={{marginTop:moderateScale(20), marginLeft:moderateScale(20)}}
        onPress={()=>navigation.navigate('AllTestimonials')}
        >
        <Text style={{color:'#C19945', fontSize:RFValue(14)}}>View All</Text>
        </TouchableOpacity> */}

                {/* <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>FAQ</Text>
                    <TouchableOpacity onPress={() => {
                        setCameFromHome(true)
                        navigation.navigate("TransactionsHistory")
                    }}>
                        <Text style={styles.viewAll}>View All</Text>
                    </TouchableOpacity>
                </View> */}

                <View style={{ marginTop: moderateScale(10) }}>
                    <FlatList
                        data={DATA}
                        keyExtractor={(item) => item.id.toString()}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{}}
                        renderItem={({ item }) => (
                            <View style={styles.card}>
                                <Text style={styles.text}>{item.text}</Text>

                                <View style={styles.buttonWrapper}>
                                    <View style={styles.buttonBase}>
                                        <TouchableOpacity style={styles.button} activeOpacity={0.7}>
                                            <Text style={styles.buttonText}>{item.buttonText}</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>



                            </View>
                        )}
                    />
                </View>
            {/* </View> */}
        </>
    );
};

export default FAQs;

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(18),
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(14),

        borderWidth: 1.5,
        borderColor: "#C199451A",

        marginBottom: moderateScale(18),
        alignItems: "center",
    },

    text: {
        color: "#00000080",
        fontSize: RFValue(11),
        lineHeight: moderateScale(18),
        textAlign: "center",
        fontWeight: "500",
        marginBottom: moderateScale(10),
        marginTop: moderateScale(4),
    },

    buttonWrapper: {
        alignItems: "center",
        marginBottom: moderateScale(2),
    },


    buttonBase: {
        backgroundColor: "#C19945",
        borderRadius: scale(20),
        paddingBottom: verticalScale(2),
        
    },

    button: {
        backgroundColor: "#FFFFFF",
        borderRadius: scale(12),
        paddingHorizontal: scale(6),
        justifyContent: "center",
        alignItems: "center",

        shadowColor: "#C19945",
        shadowOpacity: 0.6,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 4 },
        elevation: 12,
    },

    buttonText: {
        color: "#C19945",
        fontSize: RFValue(10),
        fontWeight: "500",
    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: verticalScale(25),
        marginBottom: verticalScale(15),
    },
    sectionTitle: {
        fontSize: moderateScale(16),
        fontWeight: "500",
        color: "#000",
    },
    viewAll: {
        fontSize: moderateScale(12),
        fontWeight: "400",
        color: "black",
    },
});

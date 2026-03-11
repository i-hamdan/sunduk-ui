import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import { RFValue } from 'react-native-responsive-fontsize';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';
import {HugeiconsIcon} from '@hugeicons/react-native';
import { MessageQuestionIcon, MoreVerticalIcon, ArrowLeft02Icon } from '@hugeicons/core-free-icons';
import { IMAGES } from '../../src/utils/constants/images';


const DATA = [
    {
        id: 1,
        text: "This is a genuine patient with a real medical need. Your support can truly make a difference in their treatment",
        name: "Islam Mansuri",
        role: "Programme Manager , Sunduk Pay",
    },
    {
        id: 2,
        text: "This is a genuine patient with a real medical need. Your support can truly make a difference in their treatment",
        name: "Amaan Khan",
        role: "Frontend Deeloper , Sunduk Pay",
    },
    {
        id: 3,
        text: "This is a genuine patient with a real medical need. Your support can truly make a difference in their treatment",
        name: "Bilal Ahmed",
        role: "Backend Developer , Sunduk Pay",
    },
    {
        id: 4,
        text: "This is a genuine patient with a real medical need. Your support can truly make a difference in their treatment",
        name: "Zaid Khan",
        role: "Backend Developer , Sunduk Pay",
    },{
        id: 5,
        text: "This is a genuine patient with a real medical need. Your support can truly make a difference in their treatment",
        name: "Abdullah Ahmed",
        role: "Frontend Deeloper , Sunduk Pay",
    },
];

const AllTestimonial = ({ navigation }) => {

    const getInitials = (name) => {
        if (!name) return "";
        const parts = name.trim().split(" ");
        const first = parts[0]?.[0]?.toUpperCase() || "";
        const last =
            parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
        return first + last;
    };

    return (
        <>
        <SafeAreaView  style={{backgroundColor:'#fff'}}>
        {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => {
              navigation.goBack();
          }}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(26)} />
        </TouchableOpacity>

        <Text style={styles.title}>Testimonials</Text>

        <TouchableOpacity onPress={()=>{
          navigation.navigate("FilterScreen")
        }}>
          <HugeiconsIcon
            icon={MessageQuestionIcon}
            size={22}
            color="rgba(193, 153, 69, 0.8)"
          />
        </TouchableOpacity>
      </View>
      
            <View style={{ marginTop: moderateScale(20), justifyContent: 'center', alignItems: 'center' }}>
                <FlatList
                    data={DATA}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: moderateScale(12) }}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <View style={styles.card}>

                            {/* TOP GRADIENT QUOTES */}
                            <View style={styles.quoteContainer}>
                                <Image
                                    source={{uri: IMAGES.quote}}
                                    style={styles.quoteIcon}
                                    resizeMode="contain"
                                />
                            </View>


                            {/* Description */}
                            <Text style={styles.text}>{item.text}</Text>

                            {/* USER SECTION */}
                            <View style={styles.userRow}>
                                <View style={styles.avatarContainer}>
                                    <View style={styles.avatarPlaceholder}>
                                        <Text style={styles.avatarText}>
                                            {getInitials(item.name || "User")}
                                        </Text>
                                    </View>
                                </View>
                                <View>
                                    <Text style={styles.userName}>{item.name}</Text>
                                    <Text style={styles.userRole}>{item.role}</Text>
                                </View>
                            </View>

                        </View>
                    )}
                />
            </View>
            </SafeAreaView>
        </>
    );
};

export default AllTestimonial;

const styles = StyleSheet.create({
      header: {
       width: "100%",
       flexDirection: "row",
       justifyContent: "space-between",
       alignItems: "center",
       marginBottom: verticalScale(15),
       marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(2),
       paddingHorizontal: scale(10),
       paddingVertical: verticalScale(10),
       paddingLeft: moderateScale(10),
       backgroundColor: "#fff",
   
       ...Platform.select({
         ios: {
           shadowColor: "gray",
           shadowOffset: { width: 0, height: 2 },
           shadowOpacity: 0.05,
           shadowRadius: 3,
         },
         android: {
           elevation: 6,
         },
       }),
     },
     title: {
       fontSize: moderateScale(24),
       fontWeight: "500",
       color: "#C19945",
     },
    card: {
        width: '100%',
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(16),
        padding: moderateScale(16),
        paddingHorizontal: moderateScale(22),
        borderWidth: 1,
        borderColor: "rgba(193, 153, 69, 0.18)",

        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,

        marginBottom: moderateScale(16),
    },
    text: {
        marginTop: moderateScale(10),
        color: '#00000075',
        fontSize: RFValue(10),
        lineHeight: moderateScale(18),
        fontWeight: '500'
    },

    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(14),
        gap: 12,
    },

    quoteContainer: {
        width: moderateScale(55),
        height: moderateScale(55),
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },

    quoteIcon: {
        width: moderateScale(42),
        height: moderateScale(43),
    },

    avatarContainer: {
        width: moderateScale(50),
        height: moderateScale(50),
        borderRadius: moderateScale(30),
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#C19945",
    },
    avatarPlaceholder: {
        width: "100%",
        height: "100%",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: moderateScale(30),
    },
    avatarText: {
        color: "#fff",
        fontSize: moderateScale(20),
        fontWeight: "500",
        marginTop: scale(4)
    },

    userName: {
        color: '#000',
        fontSize: RFValue(10),
        fontWeight: '500',
    },

    userRole: {
        color: '#00000075',
        fontSize: RFValue(8),
        fontWeight: '500',
    },
});

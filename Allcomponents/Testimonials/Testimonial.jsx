import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
import React from 'react';
import { RFValue } from 'react-native-responsive-fontsize';
import { moderateScale, verticalScale, scale } from 'react-native-size-matters';
import { useNavigation } from "@react-navigation/native";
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
];

const Testimonial = ({ navigation }) => {

    const Navigation = useNavigation()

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
            {/* <TouchableOpacity style={{marginTop:moderateScale(20), marginLeft:moderateScale(20)}}
        onPress={()=>navigation.navigate('AllTestimonials')}
        >
        <Text style={{color:'#C19945', fontSize:RFValue(14)}}>View All</Text>
        </TouchableOpacity> */}

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Testimonials</Text>
                <TouchableOpacity onPress={() => {
                    Navigation.navigate("AllTestimonials")
                }}>
                    <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
            </View>

            <View >
                <FlatList
                    data={DATA}
                    horizontal
                    showsHorizontalScrollIndicator={false}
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
                    // IMPORTANT: These prevent parent scroll interference
                    nestedScrollEnabled={true}
                    scrollEventThrottle={16}
                />
            </View>
        </>
    );
};

export default Testimonial;

const styles = StyleSheet.create({
    card: {
        width: moderateScale(290),
        // backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(16),
        borderWidth: 2,
        borderColor: '#C199451A',
        padding: moderateScale(16),
        paddingHorizontal: moderateScale(22),
        marginRight: moderateScale(12),

        // shadowColor: "#C19945",
        // shadowOpacity: 0.1,
        // shadowRadius: 4,
        // shadowOffset: { width: 0, height: 2 },
        // elevation: 3,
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

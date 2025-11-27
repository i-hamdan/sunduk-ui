import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Image,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { RFValue } from 'react-native-responsive-fontsize';

// Images
import muteimg from '../assets/muteUpdate.png';
import unmute from '../assets/unmute.png';

const Mute = ({ visible, onClose, contactName, onMuteSuccess, initialMuted = false, contactNumber }) => {
    const [isMuted, setIsMuted] = useState(initialMuted);
    const [showMuteModal, setShowMuteModal] = useState(false);
    const [showUnmuteModal, setShowUnmuteModal] = useState(false);

    // Show appropriate modal based on current mute state
    useEffect(() => {
        // Keep local state in sync with parent when modal opens or parent changes
        if (typeof initialMuted === 'boolean') {
            setIsMuted(initialMuted);
        }
        if (visible) {
            if (isMuted) {
                setShowUnmuteModal(true);
            } else {
                setShowMuteModal(true);
            }
        } else {
            setShowMuteModal(false);
            setShowUnmuteModal(false);
        }
    }, [visible, isMuted, initialMuted]);

    // Handle Mute action
    const handleMute = async () => {
        setIsMuted(true);
        setShowMuteModal(false);
        if (onMuteSuccess) {
            onMuteSuccess();
            console.log(onMuteSuccess())
        }
        onClose();
    };

    // Handle Unmute action
    const handleUnmute = async () => {
        setIsMuted(false);
        setShowUnmuteModal(false);
        if (onMuteSuccess) {
            onMuteSuccess();
        }
        onClose();
    };

    // Handle Close
    const handleClose = () => {
        setShowMuteModal(false);
        setShowUnmuteModal(false);
        onClose();
    };

    return (
        <>
            {/* Mute Modal */}
            <Modal transparent animationType="fade" visible={showMuteModal}>
                <TouchableWithoutFeedback onPress={handleClose}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContainer}>
                                {/* Mute Icon */}
                                <View style={styles.iconContainer}>
                                    <Image source={muteimg} style={styles.muteIcon} />
                                </View>

                                {/* Title */}
                                <Text style={styles.modalTitle}>Mute this user</Text>

                                {/* Description */}
                                <Text style={styles.modalDescription}>
                                    You won’t get notifications from this user
                                    once muted
                                </Text>

                                {/* Action Buttons */}
                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity
                                        style={styles.closeButton}
                                        onPress={handleClose}
                                    >
                                        <Text style={styles.closeButtonText}>Close</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.muteButton}
                                        onPress={handleMute}
                                    >
                                        <Text style={styles.muteButtonText}>Mute</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Unmute Modal */}
            <Modal transparent animationType="fade" visible={showUnmuteModal}>
                <TouchableWithoutFeedback onPress={handleClose}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContainer}>
                                {/* Unmute Icon */}
                                <View style={styles.iconContainer}>
                                    <Image source={unmute} style={styles.muteIcon} />
                                </View>

                                {/* Title */}
                                <Text style={styles.modalTitle}>Unmute this user</Text>

                                {/* Description */}
                                <Text style={styles.modalDescription}>
                                    You'll start getting notifications from this user
                                </Text>

                                {/* Action Buttons */}
                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity
                                        style={styles.closeButton}
                                        onPress={handleClose}
                                    >
                                        <Text style={styles.closeButtonText}>Close</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.unmuteButton}
                                        onPress={handleUnmute}
                                    >
                                        <Text style={styles.unmuteButtonText}>Unmute</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </>
    );
};

export default Mute;

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: scale(20),
        paddingVertical: verticalScale(30),
        paddingHorizontal: scale(24),
        width: scale(320),
        alignItems: 'center',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: verticalScale(20),
    },
    muteIcon: {
        width: scale(50),
        height: scale(50),
        resizeMode: 'contain',
    },
    modalTitle: {
        fontSize: RFValue(20),
        fontWeight: '600',
        color: '#000000',
        textAlign: 'center',
    },
    modalDescription: {
        fontSize: RFValue(14),
        fontWeight: '400',
        color: '#666666',
        textAlign: 'center',
        marginBottom: verticalScale(30),
        lineHeight: RFValue(20),
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: scale(12),
        width: '100%',
    },
    closeButton: {
        flex: 1,
        backgroundColor: '#C19945',
        paddingVertical: scale(6),
        borderRadius: scale(12),
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeButtonText: {
        fontSize: RFValue(16),
        fontWeight: '600',
        color: '#FFFFFF',
    },
    muteButton: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor:'#C19945',
        paddingVertical: scale(6),
        borderRadius: scale(12),
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowColor: '#C7A348',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    muteButtonText: {
        fontSize: RFValue(16),
        fontWeight: '600',
        color: '#C19945',
    },
    unmuteButton: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor:'#C19945',
        paddingVertical: verticalScale(6),
        borderRadius: scale(12),
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowColor: '#C7A348',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    unmuteButtonText: {
        fontSize: RFValue(16),
        fontWeight: '600',
        color: '#C19945',
    },
});

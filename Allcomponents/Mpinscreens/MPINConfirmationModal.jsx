import React, { useState, useEffect, useRef } from 'react';
import { 
    Modal, 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    Alert, 
    ActivityIndicator, 
    Dimensions 
} from 'react-native';

const { width } = Dimensions.get('window');
const scale = (size) => (width / 375) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

/**
 * A modal for confirming a transaction using a Mobile PIN (MPIN).
 * @param {boolean} visible - Controls the visibility of the modal.
 * @param {function} onClose - Function to call when the user cancels/closes the modal.
 * @param {function} onConfirm - Function to call when a valid MPIN is entered and confirmed.
 * This function receives the MPIN as an argument: onConfirm(mpin)
 */
const MPINConfirmationModal = ({ visible, onClose, onConfirm }) => {
    const [mpin, setMpin] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const pinInputRef = useRef(null);
    const MPIN_LENGTH = 4; // Adjust this to your required MPIN length

    // Focus on the input when the modal opens
    useEffect(() => {
        if (visible) {
            setMpin(''); // Clear previous MPIN
            // Use a timeout to ensure the modal is fully rendered before focusing
            setTimeout(() => pinInputRef.current?.focus(), 100); 
        }
    }, [visible]);

    const handleSubmit = async () => {
        if (mpin.length !== MPIN_LENGTH) {
            Alert.alert("Error", `MPIN must be ${MPIN_LENGTH} digits long.`);
            return;
        }

        // 1. Show loading/submitting state
        setIsSubmitting(true);

        // 2. Call the parent's onConfirm function with the MPIN
        // The parent (PayMoneyModal) is responsible for validating the MPIN
        // and handling the success/failure of the transfer.
        try {
            // The onConfirm function is confirmTransferWithMpin from PayMoneyModal.js
            await onConfirm(mpin);
        } catch (error) {
            // This catches errors thrown by the API call in PayMoneyModal.js
            console.error("MPIN Confirmation Failed:", error);
        } finally {
            // The parent will close this modal, we just reset the loading state
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Confirm MPIN</Text>
                        <TouchableOpacity onPress={onClose} disabled={isSubmitting}>
                            <Text style={styles.closeBtn}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.promptText}>
                        Please enter your {MPIN_LENGTH}-digit MPIN to authorize the transfer.
                    </Text>

                    <TextInput
                        ref={pinInputRef}
                        style={styles.input}
                        placeholder={`Enter ${MPIN_LENGTH}-digit MPIN`}
                        placeholderTextColor="#C1994566"
                        keyboardType="number-pad"
                        maxLength={MPIN_LENGTH}
                        secureTextEntry
                        value={mpin}
                        onChangeText={setMpin}
                        editable={!isSubmitting}
                    />
                    
                    <TouchableOpacity
                        style={[
                            styles.confirmBtn, 
                            { opacity: (mpin.length !== MPIN_LENGTH || isSubmitting) ? 0.6 : 1 }
                        ]}
                        onPress={handleSubmit}
                        disabled={mpin.length !== MPIN_LENGTH || isSubmitting}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.confirmText}>Confirm Transfer</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        backgroundColor: "#fff",
        width: '85%',
        borderRadius: moderateScale(12),
        padding: scale(20),
        alignItems: 'center',
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: '100%',
        marginBottom: moderateScale(15),
    },
    modalTitle: { 
        fontSize: moderateScale(18), 
        fontWeight: "700", 
        color: "#000" 
    },
    closeBtn: { 
        fontSize: moderateScale(20), 
        fontWeight: "600", 
        color: "#C19945" 
    },
    promptText: {
        fontSize: moderateScale(14),
        color: 'gray',
        marginBottom: moderateScale(15),
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: "#C199454D",
        borderRadius: moderateScale(8),
        marginBottom: moderateScale(20),
        fontSize: moderateScale(18),
        color: "#C19945",
        minHeight: moderateScale(50),
        width: '80%',
        textAlign: 'center',
        letterSpacing: 10, 
    },
    confirmBtn: {
        backgroundColor: "#C19945",
        paddingVertical: moderateScale(12),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        width: '100%',
    },
    confirmText: { 
        fontWeight: "500", 
        color: "#fff", 
        fontSize: moderateScale(16) 
    },
});

export default MPINConfirmationModal;
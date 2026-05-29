import React, { useRef, useState, useCallback } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Modal,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Dimensions,
    ScrollView,
} from "react-native";

import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { PhoneAuthProvider } from "firebase/auth";
import { auth, app } from "../config/firebase";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

const { height } = Dimensions.get("window");

const COUNTRY_OPTIONS = [
    { label: "India (+91)", value: "+91", flag: "🇮🇳" },
    { label: "United States (+1)", value: "+1", flag: "🇺🇸" },
    { label: "United Kingdom (+44)", value: "+44", flag: "🇬🇧" },
    { label: "UAE (+971)", value: "+971", flag: "🇦🇪" },
];

export default function Login() {
    const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal | null>(null);

    const [phoneNumber, setPhoneNumber] = useState("");

    const [countryCode, setCountryCode] = useState("+91");
    const [selectedFlag, setSelectedFlag] = useState("🇮🇳");
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const sendOtp = useCallback(async () => {


        if (phoneNumber.length < 10) {
            Alert.alert("Invalid Number", "Enter a valid 10-digit number");
            return;
        }

        try {
            setLoading(true);

            const provider = new PhoneAuthProvider(auth);

            const verificationId = await provider.verifyPhoneNumber(
                `${countryCode}${phoneNumber}`,
                recaptchaVerifier.current!
            );

            router.push({
                pathname: "/otp",
                params: {
                    verificationId,
                    phoneNumber,

                    countryCode,
                },
            });

        } catch (error: any) {
            console.log(error);
            Alert.alert(
                "OTP Failed",
                error?.message || "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }, [phoneNumber, countryCode]);

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.container}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >

                    {/* ✅ Recaptcha FIX */}
                    <FirebaseRecaptchaVerifierModal
                        ref={recaptchaVerifier}
                        firebaseConfig={app.options}
                    />

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.logo}>
                            <Ionicons name="paw" size={40} color="#fff" />
                        </View>
                        <Text style={styles.title}>Walk My Pet</Text>
                        <Text style={styles.subtitle}>
                            Login to continue
                        </Text>
                    </View>



                    {/* Phone */}
                    <View style={styles.phoneRow}>
                        <TouchableOpacity
                            style={styles.codeBox}
                            onPress={() => setShowModal(true)}
                        >
                            <Text style={{ fontSize: 18 }}>{selectedFlag}</Text>
                            <Text>{countryCode}</Text>
                        </TouchableOpacity>

                        <TextInput
                            style={styles.phoneInput}
                            placeholder="Mobile Number"
                            keyboardType="number-pad"
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            placeholderTextColor="#888"
                        />
                    </View>

                    {/* Button */}
                    <TouchableOpacity
                        style={styles.button}
                        onPress={sendOtp}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.btnText}>Send OTP</Text>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>

            {/* Country Modal */}
            <Modal visible={showModal} transparent animationType="slide">
                <View style={styles.modal}>
                    <View style={styles.modalBox}>
                        <FlatList
                            data={COUNTRY_OPTIONS}
                            keyExtractor={(item) => item.value}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.countryItem}
                                    onPress={() => {
                                        setCountryCode(item.value);
                                        setSelectedFlag(item.flag);
                                        setShowModal(false);
                                    }}
                                >
                                    <Text style={{ fontSize: 18 }}>
                                        {item.flag} {item.label}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#fff" },
    container: { flex: 1 },
    scroll: {
        padding: 20,
        justifyContent: "center",
    },
    header: {
        alignItems: "center",
        marginBottom: 30,
    },
    logo: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10,
    },
    title: { fontSize: 28, fontWeight: "700" },
    subtitle: { color: "#666" },

    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 12,
        borderRadius: 10,
        marginBottom: 15,
    },

    phoneRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 20,
    },

    codeBox: {
        flexDirection: "row",
        gap: 5,
        alignItems: "center",
        padding: 10,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
    },

    phoneInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 12,
        borderRadius: 10,
    },

    button: {
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
    },

    btnText: { color: "#fff", fontWeight: "700" },

    modal: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.5)",
    },

    modalBox: {
        backgroundColor: "#fff",
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

    countryItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
});
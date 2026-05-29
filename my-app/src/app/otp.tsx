import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { PhoneAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from "../config/firebase";
import { useLocalSearchParams, useRouter } from "expo-router";
import api from "../config/api";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

export default function OTP() {
  const router = useRouter();

  const {
    verificationId,
    phoneNumber,
    countryCode,
  } = useLocalSearchParams<{
    verificationId: string;
    phoneNumber: string;
    countryCode: string;
  }>();

  // Note: greeting will be handled after profile fetch in UserContext.

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleOtpChange = (text: string, index: number) => {
    if (text.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const verifyOtp = async () => {
    const code = otp.join("");

    if (code.length !== 6) {
      Alert.alert("Error", "Enter full 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      const credential = PhoneAuthProvider.credential(
        verificationId,
        code
      );

      const result = await signInWithCredential(auth, credential);

      const token = await result.user.getIdToken();

      console.log("User token:", token);



      Alert.alert("Success", "Welcome");

      // Navigation handled by UserContext after profile fetch

    } catch (error: any) {
      console.log(error);
      Alert.alert("Invalid OTP", "Please try again");
      setOtp(["", "", "", "", "", ""]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Ionicons name="shield-checkmark" size={50} color="#2563EB" />
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.subtitle}>
          Sent to {countryCode} {phoneNumber}
        </Text>
      </View>

      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={styles.box}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={(text) => handleOtpChange(text, index)}
          />
        ))}
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={verifyOtp}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Verify</Text>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 10,
  },
  subtitle: {
    color: "#64748B",
    marginTop: 5,
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  box: {
    width: 50,
    height: 60,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    textAlign: "center",
    fontSize: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
  },
});
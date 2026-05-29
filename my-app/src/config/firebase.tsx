import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";


// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA1DdqJ7yJmP663OMlZXfxw2WwpxkUqZMI",
  authDomain: "walkmypet-ba4ad.firebaseapp.com",
  projectId: "walkmypet-ba4ad",
  storageBucket: "walkmypet-ba4ad.appspot.com",
  messagingSenderId: "315615318295",
  appId: "1:315615318295:android:52988ee7489898d44da752",
};

// App init
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Auth (Expo-safe version)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
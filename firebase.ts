// Import the functions you need from the SDKs you need
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
// Analytics requires DOM; only initialize on web to avoid runtime errors in React Native
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBu73y6F41DEfLr13Q5lvTfJjJF_3R2nxY",
  authDomain: "skalpguard.firebaseapp.com",
  projectId: "skalpguard",
  storageBucket: "skalpguard.firebasestorage.app",
  messagingSenderId: "800113498476",
  appId: "1:800113498476:web:ff1fe9b3fcf34dc1047b49",
  measurementId: "G-60X6QB6MCW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
// Export the initialized app for debugging (ENABLED IN DEV ONLY)
export default app;

// Helpful debug message for devs: show app.options when in dev
if (process.env.NODE_ENV !== 'production') {
  try {
    console.debug('Firebase app initialized with:', app?.options ? { projectId: app.options?.projectId, authDomain: app.options?.authDomain } : 'no config');
  } catch {
    // ignore debug failure
  }
}
export function isFirebaseConfigured() {
  return !!(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId);
}

// Initialize analytics only on web (not in React Native)
if (typeof window !== 'undefined') {
  try {
    // dynamic import to avoid bundling analytics for native
    import('firebase/analytics').then(({ getAnalytics, isSupported }) => {
      isSupported().then(supported => {
        if (supported) {
          try {
            getAnalytics(app);
          } catch {
            // ignore analytics errors in non-browser environment
          }
        }
      });
    });
  } catch {
    /* ignore if dynamic import fails (e.g., unsupported on some packagers) */
  }
}
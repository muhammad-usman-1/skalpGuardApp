import { auth, isFirebaseConfigured } from '@/firebase';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BACKGROUND = '#1c201cff';
const FOREGROUND = '#F4D97A';

export const unstable_settings = { headerShown: false } as const;

export default function AuthScreen() {
    const router = useRouter();
    const [tab, setTab] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');

    const [loading, setLoading] = useState(false);
    const firebaseReady = isFirebaseConfigured();

    const showPopup = (title: string, message: string, onClose?: () => void) => {
        Alert.alert(title, message, [{ text: 'OK', onPress: onClose }], { cancelable: false });
    };

    const validateEmail = (value: string) => {
        return /\S+@\S+\.\S+/.test(value);
    };

    const validatePassword = (value: string) => {
        return value.length >= 6;
    };

    const canSubmitLogin = () => validateEmail(email) && validatePassword(password);

    const canSubmitSignup = () => name.trim().length > 0 && validateEmail(email) && validatePassword(password) && password === confirm;

    const onSubmit = async () => {
        setLoading(true);
        if (!isFirebaseConfigured()) {
            showPopup('Configuration Error', 'Firebase is not configured. Please fill in firebase.ts with your project configuration.');
            setLoading(false);
            return;
        }
        try {
            if (tab === 'login') {
                if (!canSubmitLogin()) {
                    showPopup('Invalid Credentials', 'Please enter a valid email and password (min 6 characters).');
                    setLoading(false);
                    return;
                }
                if (!auth || !auth.app) throw new Error('Firebase auth is not initialized');
                await signInWithEmailAndPassword(auth, email.trim(), password);
                showPopup('Success', 'Account login successfully.', () => router.replace('/(tabs)/index'));
            } else {
                if (!canSubmitSignup()) {
                    showPopup('Invalid Details', 'Please provide a name, valid email and matching passwords (min 6 characters).');
                    setLoading(false);
                    return;
                }
                if (!auth || !auth.app) throw new Error('Firebase auth is not initialized');
                const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
                // Set display name in profile
                if (userCredential?.user) {
                    await updateProfile(userCredential.user, { displayName: name.trim() }).catch(() => {});
                }
                showPopup('Success', 'Account created successfully.', () => router.replace('/(tabs)/index'));
            }
        } catch (error: any) {
            // Provide friendly messages for common Firebase Auth errors
            const code = error?.code || '';
            let message = 'Authentication failed';
            if (code.includes('auth/invalid-email')) message = 'Invalid email address';
            else if (code.includes('auth/user-not-found')) message = 'No user found with this email';
            else if (code.includes('auth/wrong-password')) message = 'Incorrect password';
            else if (code.includes('auth/email-already-in-use')) message = 'Email already in use';
            else if (error?.message) message = error.message;
            showPopup('Authentication Error', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: BACKGROUND }]}>
            {!firebaseReady ? (
                <View style={styles.configWarning}>
                    <Text style={styles.configWarningText}>Firebase is not configured — the sign-in and sign-up will not work. Please configure firebase.ts</Text>
                </View>
            ) : null}
            <View style={styles.header}>
                <Image source={require('@/assets/images/authlogo.png')} style={styles.logo} resizeMode="contain" />
            </View>

            <View style={styles.tabRow}>
                <TouchableOpacity onPress={() => setTab('login')} style={[styles.tabButton, tab === 'login' && styles.tabActive]}>
                    <Text style={[styles.tabText, tab === 'login' && styles.tabTextActive]}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setTab('signup')} style={[styles.tabButton, tab === 'signup' && styles.tabActive]}>
                    <Text style={[styles.tabText, tab === 'signup' && styles.tabTextActive]}>Create account</Text>
                </TouchableOpacity>
            </View>

            {tab === 'login' ? (
                <View style={styles.form}>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <TextInput
                            placeholder="Enter your email"
                            placeholderTextColor="#8FA79A"
                            keyboardType="email-address"
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            accessibilityLabel="Email"
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Password</Text>
                        <TextInput
                            placeholder="Enter your password"
                            placeholderTextColor="#8FA79A"
                            secureTextEntry
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            accessibilityLabel="Password"
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.submitButton, loading || !canSubmitLogin() ? styles.submitDisabled : null]}
                        onPress={onSubmit}
                        activeOpacity={0.9}
                        disabled={loading || !canSubmitLogin()}
                    >
                        {loading ? <ActivityIndicator color={BACKGROUND} /> : <Text style={styles.submitText}>Sign In</Text>}
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.form}>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Name</Text>
                        <TextInput
                            placeholder="Enter your name"
                            placeholderTextColor="#8FA79A"
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            accessibilityLabel="Your name"
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <TextInput
                            placeholder="Enter your email"
                            placeholderTextColor="#8FA79A"
                            keyboardType="email-address"
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            accessibilityLabel="Email"
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Password</Text>
                        <TextInput
                            placeholder="Enter your password"
                            placeholderTextColor="#8FA79A"
                            secureTextEntry
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            accessibilityLabel="Password"
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Confirm Password</Text>
                        <TextInput
                            placeholder="Confirm your password"
                            placeholderTextColor="#8FA79A"
                            secureTextEntry
                            style={styles.input}
                            value={confirm}
                            onChangeText={setConfirm}
                            autoCapitalize="none"
                            accessibilityLabel="Confirm password"
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.submitButton, loading || !canSubmitSignup() ? styles.submitDisabled : null]}
                        onPress={onSubmit}
                        activeOpacity={0.9}
                        disabled={loading || !canSubmitSignup()}
                    >
                        {loading ? <ActivityIndicator color={BACKGROUND} /> : <Text style={styles.submitText}>Sign Up</Text>}
                    </TouchableOpacity>
                </View>
            )}

            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    {tab === 'login' ? "Don't have an account? " : "Already have an account? "}
                    <Text style={styles.footerAction} onPress={() => setTab(tab === 'login' ? 'signup' : 'login')}>
                        {tab === 'login' ? 'Sign up' : 'Sign in'}
                    </Text>
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'flex-start' },
    header: { height: 140, alignItems: 'center', justifyContent: 'center', backgroundColor: BACKGROUND },
    logo: { width: 96, height: 96 },
    tabRow: { flexDirection: 'row', margin: 16, borderRadius: 8, backgroundColor: FOREGROUND, padding: 6 },
    tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 6 },
    tabActive: { backgroundColor: BACKGROUND, },
    tabText: { color: BACKGROUND },
    tabTextActive: { color: FOREGROUND, fontWeight: '700' },
    form: { padding: 16, gap: 8 },
    submitButton: { marginTop: 16, backgroundColor: FOREGROUND, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    submitText: { color: BACKGROUND, fontWeight: '700' },
    submitDisabled: { opacity: 0.6 },
    errorText: { color: '#FFB3AB', marginTop: 8 },
    footer: { alignItems: 'center', marginTop: 12 },
    footerText: { color: '#C9D4CB' },
    footerAction: { color: '#fff', fontWeight: '700' },
    field: { marginBottom: 12, width: '100%' },
    inputLabel: { color: '#C9D4CB', fontSize: 13, marginBottom: 6 },
    input: {
        backgroundColor: 'white',
        height: 52,
        borderRadius: 10,
        paddingHorizontal: 16,
        color: '#222',
        borderWidth: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 1,
    },
    configWarning: {
        backgroundColor: '#fff3da',
        padding: 10,
        margin: 12,
        borderRadius: 6,
    },
    configWarningText: { color: '#5a3b00', textAlign: 'center' },
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FOREGROUND = '#010701ff';
const BACKGROUND = '#D4E8E0';

export const unstable_settings = { headerShown: false } as const;

export default function AuthScreen() {
    const router = useRouter();
    const [tab, setTab] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirm?: string }>({});

    const showPopup = (title: string, message: string, onClose?: () => void) => {
        Alert.alert(title, message, [{ text: 'OK', onPress: onClose }], { cancelable: false });
    };

    const validateEmail = (value: string) => {
        return /\S+@\S+\.\S+/.test(value);
    };

    const validatePassword = (value: string) => {
        return value.length >= 6;
    };

    // Real-time validation for login
    const validateLoginFields = () => {
        const newErrors: { email?: string; password?: string } = {};
        
        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!validateEmail(email)) {
            newErrors.email = 'Invalid email format';
        }
        
        if (!password) {
            newErrors.password = 'Password is required';
        } else if (!validatePassword(password)) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Real-time validation for signup
    const validateSignupFields = () => {
        const newErrors: { name?: string; email?: string; password?: string; confirm?: string } = {};
        
        if (!name.trim()) {
            newErrors.name = 'Name is required';
        }
        
        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!validateEmail(email)) {
            newErrors.email = 'Invalid email format';
        }
        
        if (!password) {
            newErrors.password = 'Password is required';
        } else if (!validatePassword(password)) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        
        if (!confirm) {
            newErrors.confirm = 'Please confirm your password';
        } else if (password !== confirm) {
            newErrors.confirm = 'Passwords do not match';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Update errors as user types
    useEffect(() => {
        if (tab === 'login') {
            if (email || password) {
                validateLoginFields();
            }
        } else {
            if (name || email || password || confirm) {
                validateSignupFields();
            }
        }
    }, [email, password, name, confirm, tab]);

    const onSubmit = async () => {
        // Validate before submit
        const isValid = tab === 'login' ? validateLoginFields() : validateSignupFields();
        
        if (!isValid) {
            return;
        }

        setLoading(true);
        
        try {
            // Local-only auth: store users in AsyncStorage under `users` key.
            const usersRaw = await AsyncStorage.getItem('users');
            const users = usersRaw ? JSON.parse(usersRaw) : {};

            if (tab === 'signup') {
                // Prevent duplicate accounts
                if (users[email]) {
                    showPopup('Error', 'An account with this email already exists.');
                    return;
                }

                // Save user locally
                users[email] = { password, displayName: name };
                await AsyncStorage.setItem('users', JSON.stringify(users));
                await AsyncStorage.setItem('current_user', JSON.stringify({ email, displayName: name }));
                showPopup('Account Created', 'Account created Successfully.', () => router.replace('/welcome'));
            } else {
                // Login: verify against local store
                const user = users[email];
                if (!user || user.password !== password) {
                    showPopup('Error', 'Invalid email or password.');
                    return;
                }
                await AsyncStorage.setItem('current_user', JSON.stringify({ email, displayName: user.displayName || '' }));
                showPopup('Signed In', 'Welcome back!', () => router.replace('/welcome'));
            }
        } catch (error: any) {
            console.error('Authentication (local) error:', error);
            showPopup('Error', error?.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: BACKGROUND }]}>
            <View style={styles.header}>
                <Image source={require('@/assets/images/authlogo.png')} style={styles.headerLogo} resizeMode="contain" />
                <Text style={styles.headerSubtitle}>Personalized skalp diagnostics powered by on-device AI.</Text>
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
                            style={[styles.input, errors.email && styles.inputError]}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            accessibilityLabel="Email"
                        />
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Password</Text>
                        <TextInput
                            placeholder="Enter your password"
                            placeholderTextColor="#8FA79A"
                            secureTextEntry
                            style={[styles.input, errors.password && styles.inputError]}
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            accessibilityLabel="Password"
                        />
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                    </View>
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.submitLoading]}
                        onPress={onSubmit}
                        activeOpacity={0.9}
                        disabled={loading}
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
                            style={[styles.input, errors.name && styles.inputError]}
                            value={name}
                            onChangeText={setName}
                            accessibilityLabel="Your name"
                        />
                        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <TextInput
                            placeholder="Enter your email"
                            placeholderTextColor="#8FA79A"
                            keyboardType="email-address"
                            style={[styles.input, errors.email && styles.inputError]}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            accessibilityLabel="Email"
                        />
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Password</Text>
                        <TextInput
                            placeholder="Enter your password"
                            placeholderTextColor="#8FA79A"
                            secureTextEntry
                            style={[styles.input, errors.password && styles.inputError]}
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            accessibilityLabel="Password"
                        />
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                    </View>
                    <View style={styles.field}>
                        <Text style={styles.inputLabel}>Confirm Password</Text>
                        <TextInput
                            placeholder="Confirm your password"
                            placeholderTextColor="#8FA79A"
                            secureTextEntry
                            style={[styles.input, errors.confirm && styles.inputError]}
                            value={confirm}
                            onChangeText={setConfirm}
                            autoCapitalize="none"
                            accessibilityLabel="Confirm password"
                        />
                        {errors.confirm && <Text style={styles.errorText}>{errors.confirm}</Text>}
                    </View>
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.submitLoading]}
                        onPress={onSubmit}
                        activeOpacity={0.9}
                        disabled={loading}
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
    header: { height: 160, alignItems: 'center', justifyContent: 'center', backgroundColor: BACKGROUND, paddingHorizontal: 24 },
    headerLogo: { width: 110, height: 110, tintColor: FOREGROUND },
    headerSubtitle: { marginTop: 8, fontSize: 16, color: '#2c382f', textAlign: 'center' },
    tabRow: { flexDirection: 'row', margin: 16, borderRadius: 8, backgroundColor: FOREGROUND, padding: 6, marginTop: 0, marginVertical: 8 },
    tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 6 },
    tabActive: { backgroundColor: BACKGROUND, },
    tabText: { color: BACKGROUND },
    tabTextActive: { color: FOREGROUND, fontWeight: '700' },
    form: { padding: 16, gap: 8, flex: 1 },
    submitButton: { marginTop: 16, backgroundColor: FOREGROUND, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    submitText: { color: BACKGROUND, fontWeight: '700', fontSize: 16 },
    submitLoading: { opacity: 0.7 },
    errorText: { color: '#FF6B6B', marginTop: 6, fontSize: 12, fontWeight: '500' },
    footer: { alignItems: 'center', marginTop: 12 },
    footerText: { color: '#010701ff' },
    footerAction: { color: '#010701ff', fontWeight: '700' },
    field: { marginBottom: 12, width: '100%' },
    inputLabel: { color: '#010701ff', fontSize: 13, marginBottom: 6 },
    input: {
        backgroundColor: 'white',
        height: 52,
        borderRadius: 10,
        paddingHorizontal: 16,
        color: '#222',
        borderWidth: 1.5,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 1,
    },
    inputError: {
        borderColor: '#FF6B6B',
        backgroundColor: '#fff5f5',
    },
});

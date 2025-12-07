import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SURFACE = '#D4E8E0';
const CARD = '#e9f5ef';
const PRIMARY = '#102313';
const CTA = '#010701ff';

export default function ProfileScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [originalEmail, setOriginalEmail] = useState('');
  const [initializing, setInitializing] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const loadProfile = useCallback(async () => {
    setInitializing(true);
    try {
      const currentRaw = await AsyncStorage.getItem('current_user');
      const usersRaw = await AsyncStorage.getItem('users');
      const users = usersRaw ? JSON.parse(usersRaw) : {};
      if (currentRaw) {
        try {
          const current = JSON.parse(currentRaw);
          const savedEmail = current.email || '';
          setEmail(savedEmail);
          setOriginalEmail(savedEmail);
          setName(current.displayName || '');
          if (savedEmail && users[savedEmail]?.password) {
            setPassword(users[savedEmail].password);
          }
        } catch {
          // ignore malformed json
        }
      }
    } finally {
      setInitializing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const handleUpdateProfile = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing details', 'Please provide name, email, and password.');
      return;
    }
    setProcessing(true);
    try {
      const usersRaw = await AsyncStorage.getItem('users');
      const users = usersRaw ? JSON.parse(usersRaw) : {};
      if (originalEmail && originalEmail !== email && users[originalEmail]) {
        delete users[originalEmail];
      }
      users[email] = { ...(users[email] || {}), password, displayName: name };
      await AsyncStorage.setItem('users', JSON.stringify(users));
      const currentPayload = { email, displayName: name };
      await AsyncStorage.setItem('current_user', JSON.stringify(currentPayload));
      setOriginalEmail(email);
      Alert.alert('Profile updated', 'Your profile has been saved.');
      setIsEditing(false);
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to update profile.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteAccount = async () => {
    Alert.alert('Delete account', 'Are you sure you want to delete your account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setProcessing(true);
          try {
            const usersRaw = await AsyncStorage.getItem('users');
            const users = usersRaw ? JSON.parse(usersRaw) : {};
            if (email && users[email]) {
              delete users[email];
              await AsyncStorage.setItem('users', JSON.stringify(users));
            }
            await AsyncStorage.removeItem('current_user');
            router.replace('/auth');
          } catch (error: any) {
            Alert.alert('Error', error?.message || 'Unable to delete account.');
          } finally {
            setProcessing(false);
          }
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setLogoutLoading(true);
          try {
            await AsyncStorage.removeItem('current_user');
            router.replace('/auth');
          } catch (error: any) {
            Alert.alert('Error', error?.message || 'Unable to log out.');
          } finally {
            setLogoutLoading(false);
          }
        },
      },
    ]);
  };

  const handleBack = () => router.back();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.circleButton} onPress={handleBack} accessibilityLabel="Go back">
            <Feather name="arrow-left" size={18} color={PRIMARY} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
          <View style={styles.actionIcons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setIsEditing(true)}
              accessibilityLabel="Edit profile">
              <Feather name="edit-3" size={18} color={PRIMARY} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, styles.iconButtonSpacer]}
              onPress={handleDeleteAccount}
              accessibilityLabel="Delete profile">
              <Feather name="trash-2" size={18} color={PRIMARY} />
            </TouchableOpacity>
          </View>
        </View>

        {initializing ? (
          <View style={styles.loaderBlock}>
            <ActivityIndicator color={PRIMARY} />
          </View>
        ) : (
          <>
            <View style={styles.formCard}>
              <View>
                <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                  placeholder="Full Name"
                  placeholderTextColor="#6d7a71"
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  editable={isEditing}
                />
              </View>
              <View>
                <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                  placeholder="Email"
                  placeholderTextColor="#6d7a71"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={isEditing}
                />
              </View>
              <View>
                <Text style={styles.fieldLabel}>Password</Text>
              <TextInput
                  placeholder="Password"
                  placeholderTextColor="#6d7a71"
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                  secureTextEntry
                  editable={isEditing}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.updateButton, (!isEditing || processing) && styles.updateButtonDisabled]}
              onPress={handleUpdateProfile}
              disabled={!isEditing || processing}
            >
              {processing ? <ActivityIndicator color="#f2f4f0" /> : <Text style={styles.updateText}>Update</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.logoutButton, logoutLoading && styles.logoutButtonDisabled]}
              onPress={handleLogout}
              disabled={logoutLoading}
              accessibilityLabel="Log out"
            >
              {logoutLoading ? (
                <ActivityIndicator color={CTA} />
              ) : (
                <Text style={styles.logoutText}>Log out</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SURFACE,
  },
  screen: {
    flex: 1,
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CARD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: PRIMARY,
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: CARD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonSpacer: {
    marginLeft: 12,
  },
  formCard: {
    backgroundColor: CARD,
    borderRadius: 26,
    padding: 12,
  },
  input: {
    backgroundColor: '#f5fbf7',
    borderRadius: 20,
    paddingHorizontal: 20,
    height: 56,
    fontSize: 15,
    color: PRIMARY,
    marginVertical: 6,
  },
  fieldLabel: {
    color: '#4c5a51',
    fontSize: 13,
    marginLeft: 6,
    marginBottom: 4,
    fontWeight: '600',
  },
  updateButton: {
    height: 58,
    borderRadius: 18,
    backgroundColor: CTA,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  updateButtonDisabled: {
    opacity: 0.5,
  },
  updateText: {
    color: '#f2f4f0',
    fontSize: 16,
    fontWeight: '700',
  },
  logoutButton: {
    height: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: CTA,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    backgroundColor: '#ffffff',
  },
  logoutButtonDisabled: {
    opacity: 0.6,
  },
  logoutText: {
    color: CTA,
    fontSize: 15,
    fontWeight: '700',
  },
  loaderBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ImageBackground, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const unstable_settings = { headerShown: false } as const;

export default function WelcomeScreen() {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('current_user');
        if (raw) {
          const parsed = JSON.parse(raw);
          setName(parsed.displayName || parsed.email || null);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const onNext = () => {
    // Navigate to app home
    // Replace current route with the tabs group so the welcome screen
    // is not reachable via back navigation.
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground
        source={require('@/assets/images/welcome5.png')}
        style={styles.bg}
        resizeMode="cover"
        imageStyle={styles.imageStyle}
      >
        <View style={styles.overlay} />
        <View style={styles.content}>
          <Text style={styles.title}>Welcome{ name ? `, ${name}` : '' } to SkalpGuard</Text>
          <Text style={styles.subtitle}>Here is your Hair AI disease detection,  Capture clear photos, get instant on-device analysis, and track progress over time.</Text>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.buttonFooter} onPress={onNext} activeOpacity={0.9}>
            <Text style={styles.buttonTextFooter}>Next</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bg: { flex: 1, width: '100%', height: '100%' },
  imageStyle: { width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, marginTop:70 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 12, marginTop:500 },
  subtitle: { color: '#fff', fontSize: 16, textAlign: 'center', marginBottom: 28, opacity: 0.95 },
  footer: { padding: 24, paddingBottom: 34, alignItems: 'center', justifyContent: 'flex-end' },
  buttonFooter: { height: 56, borderRadius: 18, backgroundColor: '#D4E8E0', alignItems: 'center', justifyContent: 'center', width: '100%' },
  buttonTextFooter: { color: '#1c201c', fontSize: 17, fontWeight: '700' },
  button: { backgroundColor: '#010701ff', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 10 },
  buttonText: { color: '#1c201c', fontWeight: '700', fontSize: 16 },
});

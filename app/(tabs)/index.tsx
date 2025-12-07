import React from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { height } = useWindowDimensions();
  const heroHeight = Math.max(260, height * 0.48);
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={[styles.heroShell, { height: heroHeight }]}>
          <Image source={require('@/assets/images/home2.png')} style={styles.heroImage} resizeMode="cover" />

          <View style={[styles.heroBadge, styles.heroBadgeMain]}>
           
            
          </View>

          <View style={[styles.heroBadge, styles.heroBadgeMini]} />
          <View style={[styles.heroBadge, styles.heroBadgeMini, styles.heroBadgeMiniOffset]} />
           
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.handle} />
          <Text style={styles.heading}>AI-Powered Hair Analysis at Your Fingertips</Text>
          <Text style={styles.copy}>
            Quickly scan your hair using AI to uncover hidden problems and get accurate insights for a healthier hair journey.
            Personalized dashboards highlight moisture balance, strand integrity, and follicle wellness trends across every scan.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#D4E8E0',
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  heroShell: {
    position: 'relative',
    marginBottom: 13,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#111',
    
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
   
  heroBadgeMain: {
    paddingVertical: 6,
     
    bottom: 42,
    right: 28,
  },
  badgeText: {
    fontWeight: '700',
    color: '#403030',
    fontSize: 13,
  },
  heroBadgeMini: {
    width: 18,
    height: 18,
    top: 90,
    right: 78,
  },
  
  connector: {
    position: 'absolute',
    width: 2,
    height: 120,
    backgroundColor: 'rgba(255,255,255,0.6)',
    
    right: 56,
    transform: [{ rotate: '30deg' }],
  },
  detailsCard: {
     marginBottom:5,
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 32,
    
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -6 },
  },
  handle: {
    width: 54,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#d3d3d9',
    alignSelf: 'center',
    marginBottom: 18,
  },
  heading: {
    fontSize: 38,
    fontWeight: '800',
    color: '#111',
    marginBottom: 14,
    lineHeight: 34,
  },
  copy: {
    fontSize: 17,
    color: '#4b514c',
    lineHeight: 23,
    textAlign: 'justify',
  },
});

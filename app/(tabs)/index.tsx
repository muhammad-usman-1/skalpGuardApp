import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useRef } from 'react';
import { Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const features = [
  {
    icon: 'camera.fill',
    title: 'Easy Capture',
    description: 'Guided photo taking from multiple angles with quality checks.',
  },
  {
    icon: 'brain.head.profile',
    title: 'AI Analysis',
    description: 'On-device AI analyzes your scalp for common conditions.',
  },
  {
    icon: 'shield.fill',
    title: 'Privacy First',
    description: 'All processing happens on your device, no data uploaded.',
  },
  {
    icon: 'chart.bar.fill',
    title: 'Track Progress',
    description: 'Monitor changes over time with detailed reports.',
  },
];

export default function HomeScreen() {
  const scrollRef = useRef(null);
  let currentIndex = 0;

  const scrollToNext = () => {
    currentIndex = (currentIndex + 1) % features.length;
    scrollRef.current?.scrollTo({ x: currentIndex * (width - 40), animated: true });
  };

  const renderItem = (item, index) => (
    <TouchableOpacity key={index} style={styles.slide} onPress={scrollToNext}>
      <IconSymbol size={60} name={item.icon} color="#3498db" />
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideDescription}>{item.description}</Text>
      <Text style={styles.tapText}>Tap to next</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
        <Text style={styles.title}>SkalpGuard</Text>
        <Text style={styles.tagline}>Your AI-Powered Scalp Health Companion</Text>
        
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.sliderContainer}
        >
          {features.map(renderItem)}
        </ScrollView>

      

        

         
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9f9',
  },
  scroll: {
    padding: 20,
  },
  logo: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#20361F',
    textAlign: 'center',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 18,
    color: '#20361F',
    textAlign: 'center',
    marginBottom: 30,
    fontStyle: 'italic',
  },
  sliderContainer: {
    height: 200,
    marginBottom: 30,
  },
  slide: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  slideTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 10,
    textAlign: 'center',
  },
  slideDescription: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginTop: 5,
  },
  tapText: {
    fontSize: 12,
    color: '#3498db',
    marginTop: 10,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  sectionText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  cta: {
    fontSize: 18,
    color: '#e74c3c',
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 20,
  },
});

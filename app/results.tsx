import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function ResultsScreen() {
  const { images } = useLocalSearchParams();
  const router = useRouter();
  const imageUris: string[] = JSON.parse((images as string) || '[]');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const mockResults = [
    'No issues detected on top view.',
    'Mild dandruff on side view.',
    'Healthy scalp on back view.',
    'Normal hairline on front view.',
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Scan Results</Text>
        <Text style={styles.subtitle}>Tap an image to view larger.</Text>
        <View style={styles.grid}>
          {imageUris.map((uri, index) => (
            <TouchableOpacity key={index} onPress={() => setSelectedImage(uri)}>
              <Image source={{ uri }} style={styles.thumbnail} />
              <Text style={styles.resultText}>{mockResults[index]}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Scan Again</Text>
        </TouchableOpacity>
      </ScrollView>
      {selectedImage && (
        <Modal visible={!!selectedImage} transparent onRequestClose={() => setSelectedImage(null)}>
          <View style={styles.modal}>
            <TouchableOpacity style={styles.close} onPress={() => setSelectedImage(null)}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
            <Image source={{ uri: selectedImage }} style={styles.fullImage} />
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scroll: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: width > 400 ? 24 : 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: width > 400 ? 16 : 14,
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
  },
  thumbnail: {
    width: width > 400 ? 150 : 120,
    height: width > 400 ? 150 : 120,
    margin: 10,
    borderRadius: 10,
  },
  resultText: {
    textAlign: 'center',
    fontSize: width > 400 ? 14 : 12,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#007bff',
    padding: width > 400 ? 15 : 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: width > 400 ? 16 : 14,
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  close: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 5,
  },
  closeText: {
    fontSize: 16,
  },
  fullImage: {
    width: width * 0.9,
    height: width * 0.9,
    resizeMode: 'contain',
  },
});
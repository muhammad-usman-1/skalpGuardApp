import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const views = [
  { name: 'Top', hint: 'Position camera above your head, center the scalp.' },
  { name: 'Side', hint: 'Position camera to the side, show the profile.' },
  { name: 'Back', hint: 'Position camera behind, center the back of the head.' },
  { name: 'Front', hint: 'Position camera in front, show the forehead and hairline.' },
];

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [currentView, setCurrentView] = useState(0);
  const [capturedImages, setCapturedImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const checkQuality = (uri) => {
    // Placeholder for quality check
    // In real app, analyze image for blur/exposure
    return { blur: false, exposure: 'good' };
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync();
        const processed = await ImageManipulator.manipulateAsync(
          photo.uri,
          [{ resize: { width: 224, height: 224 } }],
          { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
        );
        const quality = checkQuality(processed.uri);
        if (quality.blur) {
          Alert.alert('Quality Alert', 'Image appears blurry. Please retake.');
          return;
        }
        if (quality.exposure !== 'good') {
          Alert.alert('Quality Alert', `Exposure: ${quality.exposure}. Please adjust lighting.`);
          return;
        }
        setCapturedImages([...capturedImages, processed.uri]);
        if (currentView < views.length - 1) {
          setCurrentView(currentView + 1);
        } else {
          // All captured, process batch
          processBatch([...capturedImages, processed.uri]);
        }
      } catch {
        Alert.alert('Error', 'Failed to take picture');
      }
    }
  };

  const retake = () => {
    setCapturedImages(capturedImages.slice(0, -1));
    setCurrentView(Math.max(0, currentView - 1));
  };

  const processBatch = async (images) => {
    setIsProcessing(true);
    // Here, apply optional segmentation or send to model
    // For now, just navigate to results
    setTimeout(() => {
      router.push({ pathname: '/results', params: { images: JSON.stringify(images) } });
    }, 2000);
  };

  if (isProcessing) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>Processing images...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} />
      <View style={styles.overlay}>
        <Text style={styles.viewTitle}>{views[currentView].name} View</Text>
        <Text style={styles.hint}>{views[currentView].hint}</Text>
        <View style={styles.controls}>
          {capturedImages.length > 0 && (
            <TouchableOpacity style={styles.retakeButton} onPress={retake}>
              <Text style={styles.buttonText}>Retake</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
            <Text style={styles.buttonText}>Capture</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.progress}>{currentView + 1}/{views.length}</Text>
      </View>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'space-between',
    padding: 20,
  },
  viewTitle: {
    fontSize: width > 400 ? 24 : 20,
    color: 'white',
    textAlign: 'center',
  },
  hint: {
    fontSize: width > 400 ? 16 : 14,
    color: 'white',
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  captureButton: {
    backgroundColor: '#007bff',
    padding: width > 400 ? 15 : 12,
    borderRadius: 50,
  },
  retakeButton: {
    backgroundColor: '#dc3545',
    padding: width > 400 ? 15 : 12,
    borderRadius: 50,
  },
  buttonText: {
    color: 'white',
    fontSize: width > 400 ? 16 : 14,
  },
  progress: {
    color: 'white',
    textAlign: 'center',
    fontSize: width > 400 ? 18 : 16,
  },
  message: {
    textAlign: 'center',
    fontSize: width > 400 ? 18 : 16,
    margin: 20,
  },
  button: {
    backgroundColor: '#007bff',
    padding: width > 400 ? 15 : 12,
    margin: 20,
    borderRadius: 5,
    alignItems: 'center',
  },
});
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';

const captureSteps = [
  { title: 'Top View', hint: 'Hold the camera above the crown for an overhead look.' },
  { title: 'Side View', hint: 'Angle the camera to capture temple and profile.' },
  { title: 'Back View', hint: 'Ask for help or use a mirror to frame the occipital area.' },
  { title: 'Front View', hint: 'Face the camera to show the hairline clearly.' },
];

const captureGuidanceMessage = [
  'Use bright, even lighting and avoid harsh shadows.',
  'Hold the camera 6-8 inches from the scalp and keep it steady.',
  'Clean the lens and ensure strands stay in sharp focus.',
  'Fill the frame with the target area and minimize glare.',
]
  .map(line => `• ${line}`)
  .join('\n');

type CaptureSlots = (string | null)[];

const mockResult = {
  diagnosis: 'Likely Seborrheic Dermatitis',
  severity: 'Moderate',
  summary:
    'Scaling and mild redness detected across the crown and temples. Follicles show signs of congestion that can lead to thinning if left untreated.',
  causes: [
    'Excess sebum production combined with Malassezia yeast overgrowth.',
    'Occlusive styling products trapping heat and sweat against the scalp.',
    'High stress levels increasing inflammatory response around follicles.',
  ],
  viewSummaries: [
    'Top view shows diffuse scaling with mild erythema.',
    'Right profile highlights patchy dandruff near the temple.',
    'Back view reveals slight follicular congestion.',
    'Frontal hairline remains intact with minimal flaking.',
  ],
  recommendations: [
    'Cleanse with a salicylic-acid scalp exfoliant twice weekly.',
    'Use a lightweight peptide serum nightly to calm inflammation.',
    'Schedule a follow-up scan after 14 days to measure progress.',
  ],
  regimen: [
    { title: 'AM', steps: ['Rinse scalp with lukewarm water.', 'Apply antifungal foam to flare-ups.', 'Finish with SPF on exposed areas.'] },
    { title: 'PM', steps: ['Massage in peptide serum for 2 minutes.', 'Use blue-light brush for 5 minutes.', 'Sleep on breathable silk pillowcase.'] },
  ],
};

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const router = useRouter();
  const cameraRef = useRef<CameraView | null>(null);
  const [cameraVisible, setCameraVisible] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [captures, setCaptures] = useState<CaptureSlots>(Array(4).fill(null));
  const [cameraFacing, setCameraFacing] = useState<'front' | 'back'>('back');

  const resetSession = useCallback(() => {
    setCaptures(Array(4).fill(null));
    setActiveSlot(null);
    setCameraVisible(false);
    setCameraFacing('back');
  }, []);

  useFocusEffect(
    useCallback(() => {
      resetSession();
      return undefined;
    }, [resetSession])
  );

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const openCamera = async (index: number) => {
    if (!permission || !permission.granted) {
      const response = await requestPermission();
      if (!response?.granted) {
        Alert.alert('Permission needed', 'Camera access is required to capture images.');
        return;
      }
    }
    setActiveSlot(index);
    setCameraVisible(true);
  };

  const showCaptureGuidance = (index: number) => {
    Alert.alert(
      'Capture checklist',
      captureGuidanceMessage,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: "I'm Ready", onPress: () => openCamera(index) },
      ],
      { cancelable: true }
    );
  };

  const closeCamera = () => {
    setCameraVisible(false);
    setActiveSlot(null);
  };

  const handleCapture = async () => {
    if (!cameraRef.current || activeSlot === null) {
      return;
    }
    try {
      const photo = await cameraRef.current.takePictureAsync();
      const processed = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: 512, height: 512 } }],
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
      );
      const next = [...captures];
      next[activeSlot] = processed.uri;
      setCaptures(next);
      closeCamera();
    } catch (error) {
      Alert.alert('Capture failed', 'Could not capture this view. Please try again.');
    }
  };

  const readyForResults = captures.every(Boolean);

  const handleShowResults = () => {
    if (!readyForResults) {
      return;
    }
    const capturedImages = captures.filter(Boolean) as string[];
    router.push({
      pathname: '/(tabs)/results',
      params: {
        images: JSON.stringify(capturedImages),
        analysis: JSON.stringify(mockResult),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Guided Scan Session</Text>
        <Text style={styles.subheading}>Capture four precise angles so our on-device AI can triangulate scalp health.</Text>

        <View style={styles.grid}>
          {captureSteps.map((step, index) => {
            const hasImage = Boolean(captures[index]);
            return (
              <View key={step.title} style={styles.card}>
                <View style={styles.cardPreview}>
                  {hasImage ? (
                    <Image source={{ uri: captures[index] ?? undefined }} style={styles.cardImage} />
                  ) : (
                    <View style={styles.placeholder}>
                      <Text style={styles.placeholderLabel}>{step.title}</Text>
                      <Text style={styles.placeholderHint}>Tap to capture</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.cardTitle}>{step.title}</Text>
                <Text style={styles.cardHint}>{step.hint}</Text>
                <TouchableOpacity style={styles.cardButton} onPress={() => showCaptureGuidance(index)}>
                  <Text style={styles.cardButtonText}>{hasImage ? 'Retake Photo' : 'Capture Angle'}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.resultsButton, !readyForResults && styles.resultsButtonDisabled]}
          onPress={handleShowResults}
          disabled={!readyForResults}>
          <Text style={[styles.resultsButtonText, !readyForResults && styles.resultsButtonTextDisabled]}>Show Results</Text>
        </TouchableOpacity>

      </ScrollView>

      <Modal visible={cameraVisible} animationType="slide" onRequestClose={closeCamera}>
        <SafeAreaView style={styles.cameraShell}>
          <View style={styles.cameraHeader}>
            <Text style={styles.cameraTitle}>{activeSlot !== null ? captureSteps[activeSlot].title : 'Capture'}</Text>
            <Text style={styles.cameraHint}>Align the scalp inside the frame and tap capture.</Text>
          </View>
          <CameraView style={styles.cameraView} ref={cameraRef} facing={cameraFacing}>
            <View style={styles.cameraOverlay} />
          </CameraView>
          <View style={styles.cameraControls}>
            <TouchableOpacity style={[styles.cameraButton, styles.cameraButtonGhost]} onPress={closeCamera}>
              <Text style={styles.cameraButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cameraButton} onPress={handleCapture}>
              <Text style={styles.cameraButtonText}>Capture</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cameraIconButton}
              onPress={() => setCameraFacing(prev => (prev === 'back' ? 'front' : 'back'))}
              accessibilityLabel="Flip camera"
            >
              <IconSymbol name="arrow.triangle.2.circlepath.camera" size={24} color="#D4E8E0" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#D4E8E0',
  },
  content: {
    padding: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#010701',
    marginBottom: 6,
  },
  subheading: {
    fontSize: 15,
    color: '#516058',
    marginBottom: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 4,
  },
  cardPreview: {
    borderRadius: 14,
    overflow: 'hidden',
    height: 130,
    marginBottom: 12,
    backgroundColor: '#E8F0EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    alignItems: 'center',
  },
  placeholderLabel: {
    fontWeight: '700',
    fontSize: 16,
    color: '#1d261f',
  },
  placeholderHint: {
    marginTop: 6,
    fontSize: 12,
    color: '#6f7d74',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 4,
    color: '#0f1411',
  },
  cardHint: {
    fontSize: 12,
    color: '#6c7a72',
    marginBottom: 12,
  },
  cardButton: {
    height: 40,
    borderRadius: 10,
    backgroundColor: '#010701',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardButtonText: {
    color: '#D4E8E0',
    fontWeight: '700',
  },
  resultsButton: {
    height: 54,
    borderRadius: 14,
    backgroundColor: '#010701',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  resultsButtonDisabled: {
    backgroundColor: '#9aa49f',
  },
  resultsButtonText: {
    color: '#D4E8E0',
    fontSize: 16,
    fontWeight: '700',
  },
  resultsButtonTextDisabled: {
    color: '#f1f3f2',
    opacity: 0.6,
  },
  cameraShell: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  cameraTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  cameraHint: {
    fontSize: 13,
    color: '#d7d7d7',
    marginTop: 4,
  },
  cameraView: {
    flex: 1,
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderColor: 'rgba(212,232,224,0.65)',
    borderRadius: 24,
    margin: 18,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#050505',
  },
  cameraButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#D4E8E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  cameraButtonGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#C7D6CF',
    marginLeft: 0,
    marginRight: 12,
  },
  cameraIconButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#323934',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    borderWidth: 1,
    borderColor: '#4a5a51',
  },
  cameraButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#010701',
  },
});
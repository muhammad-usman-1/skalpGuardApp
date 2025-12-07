import { IconSymbol } from '@/components/ui/icon-symbol';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

type RegimenBlock = {
	title: string;
	steps: string[];
};

type AnalysisPayload = {
	diagnosis: string;
	severity: string;
	summary: string;
	causes: string[];
	viewSummaries: string[];
	recommendations: string[];
	regimen: RegimenBlock[];
};

const fallbackAnalysis: AnalysisPayload = {
	diagnosis: 'Healthy Scalp',
	severity: 'Low Concern',
	summary: 'No acute irritation detected. Continue current routine and rescan in 30 days.',
	causes: ['Hydration and pH remain balanced.', 'No clogged follicles detected.', 'Sebum output within healthy range.'],
	viewSummaries: [
		'Top view shows clean part lines and uniform density.',
		'Side view reveals healthy hairline attachment.',
		'Back view exhibits strong coverage at the crown.',
		'Front view indicates no redness or scaling.',
	],
	recommendations: [
		'Maintain gentle cleansing schedule twice weekly.',
		'Use leave-in tonic rich in niacinamide for barrier support.',
		'Protect scalp from direct sun exposure with SPF mist.',
	],
	regimen: [
		{ title: 'AM', steps: ['Mist scalp with thermal water.', 'Apply lightweight SPF mist.', 'Style loosely to avoid tension.'] },
		{ title: 'PM', steps: ['Pre-shampoo oil massage once weekly.', 'Cleanse with sulfate-free shampoo.', 'Use silk wrap overnight.'] },
	],
};

export default function ResultsScreen() {
	const { images, analysis } = useLocalSearchParams();
	const router = useRouter();
	const imageUris: string[] = JSON.parse((images as string) || '[]');
	const [selectedImage, setSelectedImage] = useState<string | null>(null);
	const analysisData: AnalysisPayload = useMemo(() => {
		if (analysis) {
			try {
				const parsed = JSON.parse(analysis as string);
				return { ...fallbackAnalysis, ...parsed };
			} catch (error) {
				console.warn('Unable to parse analysis payload', error);
			}
		}
		return fallbackAnalysis;
	}, [analysis]);

	const handleScanAgain = () => router.replace('/(tabs)/scan');

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView contentContainerStyle={styles.scroll}>
				<View style={styles.topBar}>
					<TouchableOpacity style={styles.backButton} onPress={() => router.back()} accessibilityLabel="Go back to previous screen">
						<IconSymbol name="chevron.left" size={18} color="#0c120f" />
						<Text style={styles.backButtonText}>Back</Text>
					</TouchableOpacity>
					<TouchableOpacity style={styles.scanAgainTopButton} onPress={handleScanAgain} accessibilityLabel="Start a new scan">
						<Text style={styles.scanAgainTopText}>Scan Again</Text>
					</TouchableOpacity>
				</View>
				<Text style={styles.title}>Scan Results</Text>
				<Text style={styles.subtitle}>Summary of what we detected across every capture.</Text>

				<View style={styles.analysisCard}>
					<Text style={styles.cardLabel}>Detected Condition</Text>
					<Text style={styles.diagnosis}>{analysisData.diagnosis}</Text>
					<View style={styles.severityPill}>
						<Text style={styles.severityText}>{analysisData.severity}</Text>
					</View>
					<Text style={styles.cardSummary}>{analysisData.summary}</Text>
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Captured Angles</Text>
					<Text style={styles.sectionHint}>Tap any frame to zoom in.</Text>
					<View style={styles.grid}>
						{imageUris.map((uri, index) => (
							<TouchableOpacity key={uri} onPress={() => setSelectedImage(uri)} style={styles.thumbnailCard}>
								<Image source={{ uri }} style={styles.thumbnail} />
								<Text style={styles.resultText}>{analysisData.viewSummaries[index] || 'Stable reading for this angle.'}</Text>
							</TouchableOpacity>
						))}
					</View>
				</View>

				<View style={styles.sectionRow}>
					<View style={styles.sectionCard}>
						<Text style={styles.sectionTitle}>Why This Happens</Text>
						{analysisData.causes.map(cause => (
							<Text key={cause} style={styles.listItem}>• {cause}</Text>
						))}
					</View>
					<View style={styles.sectionCard}>
						<Text style={styles.sectionTitle}>Next Actions</Text>
						{analysisData.recommendations.map((rec, index) => (
							<Text key={rec} style={styles.listItem}>{index + 1}. {rec}</Text>
						))}
					</View>
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Daily Regimen</Text>
					<View style={styles.regimenRow}>
						{analysisData.regimen.map(block => (
							<View key={block.title} style={styles.regimenCard}>
								<Text style={styles.regimenTitle}>{block.title} Focus</Text>
								{block.steps.map(step => (
									<Text key={step} style={styles.regimenStep}>- {step}</Text>
								))}
							</View>
						))}
					</View>
				</View>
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
	 backgroundColor: '#D4E8E0',
	},
	scroll: {
		padding: 20,
		alignItems: 'center',
	},
	topBar: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		width: '100%',
		marginBottom: 12,
	},
	backButton: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 8,
		paddingHorizontal: 12,
		borderRadius: 999,
		backgroundColor: '#e3ebe5',
	},
	backButtonText: {
		marginLeft: 6,
		fontSize: 14,
		fontWeight: '600',
		color: '#0c120f',
	},
	scanAgainTopButton: {
		paddingVertical: 8,
		paddingHorizontal: 16,
		borderRadius: 999,
		backgroundColor: '#010701',
	},
	scanAgainTopText: {
		fontSize: 14,
		fontWeight: '700',
		color: '#D4E8E0',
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
	analysisCard: {
		width: '100%',
		backgroundColor: '#ffffff',
		borderRadius: 18,
		padding: 20,
		marginBottom: 24,
		shadowColor: '#000',
		shadowOpacity: 0.08,
		shadowRadius: 10,
		shadowOffset: { width: 0, height: 6 },
		elevation: 4,
	},
	cardLabel: {
		fontSize: 13,
		color: '#4f5a55',
		letterSpacing: 0.5,
		textTransform: 'uppercase',
		marginBottom: 6,
	},
	diagnosis: {
		fontSize: 24,
		fontWeight: '800',
		color: '#0c120f',
	},
	severityPill: {
		alignSelf: 'flex-start',
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 999,
		backgroundColor: '#ffe9d5',
		marginTop: 10,
		marginBottom: 6,
	},
	severityText: {
		fontSize: 13,
		fontWeight: '700',
		color: '#c46a1e',
	},
	cardSummary: {
		fontSize: 15,
		color: '#3a433e',
		lineHeight: 20,
	},
	section: {
		width: '100%',
		marginBottom: 24,
	},
	sectionRow: {
		flexDirection: width > 400 ? 'row' : 'column',
		width: '100%',
		justifyContent: 'space-between',
		marginBottom: 24,
	},
	sectionCard: {
		flex: 1,
		backgroundColor: '#ffffff',
		borderRadius: 16,
		padding: 16,
		marginHorizontal: 4,
		marginBottom: width > 400 ? 0 : 12,
		shadowColor: '#000',
		shadowOpacity: 0.05,
		shadowRadius: 8,
		shadowOffset: { width: 0, height: 4 },
		elevation: 2,
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: '700',
		color: '#0a120d',
		marginBottom: 6,
	},
	sectionHint: {
		fontSize: 13,
		color: '#6b756f',
		marginBottom: 12,
	},
	grid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		justifyContent: 'space-around',
		width: '100%',
	},
	thumbnailCard: {
		alignItems: 'center',
		marginBottom: 18,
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
		maxWidth: width > 400 ? 160 : 120,
		color: '#2a302d',
	},
	listItem: {
		fontSize: 14,
		color: '#2f3833',
		marginBottom: 6,
	},
	regimenRow: {
		flexDirection: width > 400 ? 'row' : 'column',
		width: '100%',
		justifyContent: 'space-between',
	},
	regimenCard: {
		flex: 1,
		backgroundColor: '#101610',
		borderRadius: 18,
		padding: 16,
		marginHorizontal: 4,
		marginBottom: width > 400 ? 0 : 12,
	},
	regimenTitle: {
		fontSize: 15,
		fontWeight: '700',
		color: '#cfe6d8',
		marginBottom: 8,
	},
	regimenStep: {
		fontSize: 13,
		color: '#e5f3eb',
		marginBottom: 4,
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

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type HistoryEntry = {
	id: string;
	timestamp: string;
	view: string;
	diagnosis: string;
	severity: 'Low' | 'Mild' | 'Moderate' | 'Severe';
	description: string;
	routine: string;
	score: number;
};

const SURFACE = '#D4E8E0';
const CARD = 'white';
const PRIMARY = '#102313';
const MUTED = '#4f5b50';

const fallbackHistory: HistoryEntry[] = [
	{
		id: 'h-1',
		timestamp: '2025-12-02T08:45:00Z',
		view: 'Top View',
		diagnosis: 'Seborrheic Dermatitis',
		severity: 'Moderate',
		description: 'Scaling reduced by 12% compared to last scan. Redness persists around crown.',
		routine: 'Continue salicylic exfoliant twice weekly and peptide serum nightly.',
		score: 64,
	},
	{
		id: 'h-2',
		timestamp: '2025-11-23T19:10:00Z',
		view: 'Side View',
		diagnosis: 'Follicular Congestion',
		severity: 'Mild',
		description: 'Temple follicles clearing with reduced oil plugs.',
		routine: 'Add clarifying rinse once weekly and increase hydration.',
		score: 58,
	},
	{
		id: 'h-3',
		timestamp: '2025-11-11T07:55:00Z',
		view: 'Back View',
		diagnosis: 'Healthy Scalp',
		severity: 'Low',
		description: 'Crown coverage stable; no active flaking detected.',
		routine: 'Maintain maintenance routine and protect from sun exposure.',
		score: 72,
	},
];

export default function HistoryScreen() {
	const [entries, setEntries] = useState<HistoryEntry[]>([]);
	const [userEmail, setUserEmail] = useState('');
	const [progressVisible, setProgressVisible] = useState(false);

	const loadHistory = useCallback(async () => {
		const currentRaw = await AsyncStorage.getItem('current_user');
		let email = '';
		if (currentRaw) {
			try {
				const parsed = JSON.parse(currentRaw);
				email = parsed.email || '';
				setUserEmail(email);
			} catch {
				// ignore
			}
		}
		if (!email) {
			setEntries(fallbackHistory);
			return;
		}
		const key = `scan_history_${email}`;
		const stored = await AsyncStorage.getItem(key);
		if (stored) {
			try {
				const parsed: HistoryEntry[] = JSON.parse(stored);
				if (Array.isArray(parsed) && parsed.length) {
					setEntries(parsed);
					return;
				}
			} catch {
				// fallback below
			}
		}
		setEntries(fallbackHistory);
	}, []);

	useFocusEffect(
		useCallback(() => {
			loadHistory();
		}, [loadHistory])
	);

	const formatter = useMemo(
		() =>
			new Intl.DateTimeFormat('en-US', {
				weekday: 'short',
				month: 'short',
				day: 'numeric',
				hour: 'numeric',
				minute: '2-digit',
			}),
		[]
	);

	const progressSeries = useMemo(() => {
		return entries
			.slice()
			.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
			.map(entry => ({
				id: entry.id,
				label: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(entry.timestamp)),
				score: entry.score,
				severity: entry.severity,
				diagnosis: entry.diagnosis,
			}));
	}, [entries]);

	const maxScore = Math.max(...progressSeries.map(point => point.score), 1);

	const renderCard = ({ item }: { item: HistoryEntry }) => (
		<View style={styles.card}>
			<View style={styles.cardHeader}>
				<Text style={styles.cardTitle}>{item.diagnosis}</Text>
				<View style={[styles.severityPill, styles[`severity${item.severity}` as keyof typeof styles]]}>
					<Text style={styles.severityText}>{item.severity}</Text>
				</View>
			</View>
			<Text style={styles.metaText}>{formatter.format(new Date(item.timestamp))} · {item.view}</Text>
			<Text style={styles.description}>{item.description}</Text>
			<View style={styles.divider} />
			<Text style={styles.routineLabel}>Next Steps</Text>
			<Text style={styles.routineText}>{item.routine}</Text>
		</View>
	);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.page}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.headerBlock}>
            <Text style={styles.screenTitle}>Scan History</Text>
            <Text style={styles.screenSubtitle}>
              {userEmail ? `Signed in as ${userEmail}` : 'Signed in user history preview'}
            </Text>
          </View>

          {entries.length ? (
            entries.map(entry => <View key={entry.id}>{renderCard({ item: entry })}</View>)
          ) : (
            <Text style={styles.emptyText}>No scans recorded yet.</Text>
          )}

          <TouchableOpacity style={styles.progressButton} onPress={() => setProgressVisible(true)}>
            <Text style={styles.progressText}>Check Your Progress</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>


			<Modal visible={progressVisible} transparent animationType="slide" onRequestClose={() => setProgressVisible(false)}>
				<View style={styles.modalBackdrop}>
					<View style={styles.modalCard}>
						<View style={styles.modalHeader}>
							<Text style={styles.modalTitle}>Progress Overview</Text>
							<Pressable onPress={() => setProgressVisible(false)}>
								<Text style={styles.modalClose}>Close</Text>
							</Pressable>
						</View>
						{progressSeries.length ? (
							<>
								<View style={styles.graphLegend}>
									<Text style={styles.legendTitle}>Recovery Score</Text>
									<Text style={styles.legendValue}>{progressSeries[progressSeries.length - 1]?.score}/100</Text>
								</View>
								<View style={styles.graph}>
									{progressSeries.map(point => (
										<View key={point.id} style={styles.graphColumn}>
											<View style={styles.graphBarTrack}>
												<View
													style={[
														styles.graphBar,
														{ height: `${(point.score / maxScore) * 100}%` },
													]}
												/>
											</View>
											<Text style={styles.graphScore}>{point.score}</Text>
											<Text style={styles.graphLabel}>{point.label}</Text>
										</View>
									))}
								</View>
								<View style={styles.progressList}>
									{progressSeries.map(point => (
										<View key={`${point.id}-detail`} style={styles.progressRow}>
											<View style={styles.progressRowMeta}>
												<Text style={styles.progressRowLabel}>{point.label}</Text>
												<Text style={styles.progressRowSeverity}>{point.severity}</Text>
											</View>
											<Text style={styles.progressRowDiagnosis}>{point.diagnosis}</Text>
										</View>
									))}
								</View>
							</>
						) : (
							<Text style={styles.emptyText}>No progress data yet.</Text>
						)}
					</View>
				</View>
			</Modal>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
		backgroundColor: SURFACE,
	},
	page: {
		flex: 1,
	},
	scrollContent: {
		padding: 20,
		paddingBottom: 32,
	},
	headerBlock: {
		marginBottom: 16,
	},
	screenTitle: {
		fontSize: 24,
		fontWeight: '700',
		color: PRIMARY,
	},
	screenSubtitle: {
		fontSize: 14,
		color: MUTED,
		marginTop: 4,
	},
	card: {
		backgroundColor: CARD,
		borderRadius: 22,
		padding: 18,
		marginBottom: 16,
		shadowColor: '#000',
		shadowOpacity: 0.08,
		shadowRadius: 12,
		shadowOffset: { width: 0, height: 6 },
		elevation: 3,
	},
	cardHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: 6,
	},
	cardTitle: {
		fontSize: 18,
		fontWeight: '700',
		color: PRIMARY,
	},
	severityPill: {
		paddingHorizontal: 12,
		paddingVertical: 4,
		borderRadius: 999,
		backgroundColor: '#c8d6cb',
	},
	severityText: {
		fontSize: 12,
		fontWeight: '700',
		color: PRIMARY,
		textTransform: 'uppercase',
	},
	severityLow: {
		backgroundColor: '#d4f5dc',
	},
	severityMild: {
		backgroundColor: '#fdf0d5',
	},
	severityModerate: {
		backgroundColor: '#fde0c2',
	},
	severitySevere: {
		backgroundColor: '#f8c0c0',
	},
	metaText: {
		fontSize: 13,
		color: MUTED,
		marginBottom: 10,
	},
	description: {
		fontSize: 14,
		color: PRIMARY,
		lineHeight: 20,
	},
	divider: {
		height: 1,
		backgroundColor: '#cfded0',
		marginVertical: 12,
	},
	routineLabel: {
		fontSize: 13,
		fontWeight: '700',
		color: MUTED,
		marginBottom: 4,
	},
	routineText: {
		fontSize: 14,
		color: PRIMARY,
	},
	emptyText: {
		textAlign: 'center',
		color: MUTED,
		marginTop: 40,
	},
	progressButton: {
		height: 54,
		borderRadius: 16,
		backgroundColor: PRIMARY,
		alignItems: 'center',
		justifyContent: 'center',
		marginTop: 8,
	},
	progressText: {
		color: '#f3f7f0',
		fontSize: 15,
		fontWeight: '700',
	},
	modalBackdrop: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.4)',
		justifyContent: 'center',
		alignItems: 'center',
		padding: 20,
	},
	modalCard: {
		width: '100%',
		backgroundColor: '#fff',
		borderRadius: 20,
		padding: 20,
	},
	modalHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 16,
	},
	modalTitle: {
		fontSize: 18,
		fontWeight: '700',
		color: PRIMARY,
	},
	modalClose: {
		color: '#2f6c3d',
		fontWeight: '600',
	},
	graphLegend: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 12,
	},
	legendTitle: {
		fontSize: 14,
		color: MUTED,
	},
	legendValue: {
		fontSize: 16,
		fontWeight: '700',
		color: PRIMARY,
	},
	graph: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-end',
		height: 200,
		marginBottom: 16,
	},
	graphColumn: {
		flex: 1,
		alignItems: 'center',
	},
	graphBarTrack: {
		width: 22,
		height: '80%',
		borderRadius: 12,
		backgroundColor: '#ebf1ec',
		justifyContent: 'flex-end',
		overflow: 'hidden',
	},
	graphBar: {
		width: '100%',
		backgroundColor: '#2f6c3d',
		borderRadius: 12,
	},
	graphScore: {
		fontSize: 12,
		color: PRIMARY,
		marginTop: 6,
	},
	graphLabel: {
		fontSize: 12,
		color: MUTED,
	},
	progressList: {
		borderTopWidth: 1,
		borderTopColor: '#e6efe7',
		paddingTop: 12,
	},
	progressRow: {
		marginBottom: 10,
	},
	progressRowMeta: {
		flexDirection: 'row',
		justifyContent: 'space-between',
	},
	progressRowLabel: {
		fontSize: 13,
		color: MUTED,
	},
	progressRowSeverity: {
		fontSize: 12,
		fontWeight: '700',
		color: PRIMARY,
	},
	progressRowDiagnosis: {
		fontSize: 14,
		color: PRIMARY,
	},
});

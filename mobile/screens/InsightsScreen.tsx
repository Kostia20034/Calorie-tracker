import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { getInsights, Insights } from '../api';
import { ErrorText, useAction } from '../components';
import { toIsoDate } from '../helpers';
import { styles } from '../styles';

export default function InsightsScreen() {
  const [insights, setInsights] = useState<Insights | null>(null);
  const { error, run } = useAction();

  useEffect(() => {
    run(async () => setInsights(await getInsights(toIsoDate(new Date()))));
  }, []);

  if (!insights) {
    return error ? <ErrorText>{error}</ErrorText> : <Text style={styles.hint}>Loading...</Text>;
  }

  const highest = Math.max(...insights.days.map((day) => day.calories), 1);
  const averages = [
    { label: 'Protein', value: insights.average_protein },
    { label: 'Carbs', value: insights.average_carbs },
    { label: 'Fat', value: insights.average_fat },
  ];

  return (
    <>
      <Text style={styles.title}>Last 7 days</Text>
      <View style={styles.hero}>
        <Text style={styles.heroNumber}>{Math.round(insights.average_calories).toLocaleString()}<Text style={styles.heroUnit}> kcal a day</Text></Text>
        <Text style={styles.heroText}>Average of the days you logged ({insights.logged_days} of 7)</Text>
      </View>
      <View style={styles.row}>
        {averages.map(({ label, value }) => (
          <View key={label} style={styles.tile}>
            <Text style={styles.tileLabel}>{label}</Text>
            <Text style={styles.tileValue}>{Math.round(value)}g</Text>
          </View>
        ))}
      </View>
      <Text style={styles.sectionTitle}>Calories by day</Text>
      <View style={styles.chart}>
        {insights.days.map((day) => (
          <View key={day.date} style={styles.chartColumn}>
            <Text style={styles.chartLabel}>{day.calories ? Math.round(day.calories) : '-'}</Text>
            <View style={styles.chartTrack}>
              <View style={[styles.chartBar, { height: `${(day.calories / highest) * 100}%` }]} />
            </View>
            <Text style={styles.chartLabel}>{new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

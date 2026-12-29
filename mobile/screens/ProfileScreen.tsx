import { useState } from 'react';
import { Text } from 'react-native';

import { saveGoals, User } from '../api';
import { Button, ErrorText, Field, useAction } from '../components';
import { toNumber } from '../helpers';
import { styles } from '../styles';

export default function ProfileScreen({ user, onSaved, onSignOut }: {
  user: User;
  onSaved: (user: User) => void;
  onSignOut: () => void;
}) {
  const [calories, setCalories] = useState(String(Math.round(user.calorie_goal)));
  const [protein, setProtein] = useState(String(Math.round(user.protein_goal)));
  const [carbs, setCarbs] = useState(String(Math.round(user.carbs_goal)));
  const [fat, setFat] = useState(String(Math.round(user.fat_goal)));
  const [weight, setWeight] = useState('');
  const [message, setMessage] = useState('');
  const { busy, error, run } = useAction();

  /** Fills in the fields: 1 g protein per lb, 0.9 g fat per kg, carbs as typed. */
  function suggest() {
    run(async () => {
      setMessage('');
      const pounds = toNumber(weight);
      const carbGrams = toNumber(carbs);
      if (!(pounds > 0) || !(carbGrams > 0)) throw new Error('Enter your weight and your carbs first.');
      const fatGrams = (pounds / 2.20462) * 0.9;
      setProtein(String(Math.round(pounds)));
      setFat(String(Math.round(fatGrams)));
      setCalories(String(Math.round(pounds * 4 + carbGrams * 4 + fatGrams * 9)));
    });
  }

  function save() {
    run(async () => {
      setMessage('');
      const goals = {
        calorie_goal: toNumber(calories),
        protein_goal: toNumber(protein),
        carbs_goal: toNumber(carbs),
        fat_goal: toNumber(fat),
      };
      if (!Object.values(goals).every((goal) => goal > 0)) throw new Error('Every goal must be a number above zero.');
      onSaved(await saveGoals(goals));
      setMessage('Goals saved.');
    });
  }

  return (
    <>
      <Text style={styles.title}>Your daily goals</Text>
      <Text style={styles.hint}>Signed in as {user.email}</Text>
      <Field label="Calories" value={calories} onChangeText={setCalories} keyboardType="decimal-pad" />
      <Field label="Protein (g)" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" />
      <Field label="Carbs (g)" value={carbs} onChangeText={setCarbs} keyboardType="decimal-pad" />
      <Field label="Fat (g)" value={fat} onChangeText={setFat} keyboardType="decimal-pad" />
      <ErrorText>{error}</ErrorText>
      {message ? <Text style={styles.hint}>{message}</Text> : null}
      <Button label={busy ? 'Saving...' : 'Save goals'} onPress={save} disabled={busy} />

      <Text style={styles.sectionTitle}>Not sure? Use your weight</Text>
      <Field label="Body weight (lb)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
      <Button label="Suggest goals" kind="link" onPress={suggest} disabled={busy} />

      <Button label="Sign out" kind="danger" onPress={onSignOut} />
    </>
  );
}

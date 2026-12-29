import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { deleteFood, Food, logFood, MealCategory, searchFoods } from '../api';
import { Button, ErrorText, Field, Popup, useAction } from '../components';
import { mealForHour, toIsoDate } from '../helpers';
import { styles } from '../styles';
import AiFoodForm from './AiFoodForm';
import FoodForm from './FoodForm';

const meals: MealCategory[] = ['breakfast', 'lunch', 'dinner'];

export default function FoodScreen({ date, onLogged }: { date: string; onLogged: () => void }) {
  const [query, setQuery] = useState('');
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [category, setCategory] = useState(mealForHour(new Date().getHours()));
  const [form, setForm] = useState<'none' | 'food' | 'ai' | 'delete'>('none');
  const [selected, setSelected] = useState<Food | undefined>(); // the food being edited or deleted
  const [saves, setSaves] = useState(0); // goes up after a change, to load the list again
  const { busy, error, run } = useAction();

  // Search a moment after the typing stops. Empty text lists the newest foods.
  useEffect(() => {
    let outdated = false; // a slow answer must not replace a newer one
    const timer = setTimeout(() => {
      run(async () => {
        const found = await searchFoods(query.trim());
        if (!outdated) setFoods(found);
      });
    }, 250);
    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [query, saves]);

  function open(nextForm: typeof form, food?: Food) {
    setSelected(food);
    setForm(nextForm);
  }

  function closeAndReload() {
    setForm('none');
    setSaves(saves + 1);
  }

  function add(food: Food) {
    run(async () => {
      await logFood(date, category, food.id);
      onLogged();
    });
  }

  const day = date === toIsoDate(new Date()) ? 'today' : date;

  return (
    <>
      <Text style={styles.title}>Add food</Text>
      <Text style={styles.label}>Add to {day}, as</Text>
      <View style={styles.row}>
        {meals.map((meal) => (
          <Pressable key={meal} accessibilityRole="button" onPress={() => setCategory(meal)} style={[styles.choice, meal === category && styles.choiceActive]}>
            <Text style={[styles.choiceText, meal === category && styles.choiceTextActive]}>{meal}</Text>
          </Pressable>
        ))}
      </View>
      <Button label="Photo or description (AI)" onPress={() => open('ai')} />
      <Button label="Enter a new food by hand" kind="link" onPress={() => open('food')} />

      <Text style={styles.sectionTitle}>Your saved foods</Text>
      <Field label="Search" value={query} onChangeText={setQuery} autoCapitalize="none" />
      <ErrorText>{error}</ErrorText>
      {foods?.length === 0 && <Text style={styles.hint}>{query.trim() ? 'No saved food with this name.' : 'Foods you save will appear here.'}</Text>}
      {foods?.map((food) => (
        <View key={food.id} style={styles.card}>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>{food.name}</Text>
            <Text style={styles.cardDetail}>{food.serving_size_grams} g · {Math.round(food.calories)} kcal</Text>
          </View>
          <Button label="Add" kind="link" disabled={busy} onPress={() => add(food)} />
          <Button label="Edit" kind="link" disabled={busy} onPress={() => open('food', food)} />
          <Button label="Delete" kind="link" disabled={busy} onPress={() => open('delete', food)} />
        </View>
      ))}

      {form === 'food' && <FoodForm food={selected} onClose={() => setForm('none')} onSaved={closeAndReload} />}
      {form === 'ai' && <AiFoodForm date={date} category={category} onClose={() => setForm('none')} onSaved={closeAndReload} onLogged={onLogged} />}
      {form === 'delete' && selected && <DeletePopup food={selected} onClose={() => setForm('none')} onDeleted={closeAndReload} />}
    </>
  );
}

function DeletePopup({ food, onClose, onDeleted }: { food: Food; onClose: () => void; onDeleted: () => void }) {
  const { busy, error, run } = useAction();
  return (
    <Popup title={`Delete ${food.name}?`} onClose={onClose}>
      <Text style={styles.hint}>Meals you already logged stay as they are.</Text>
      <ErrorText>{error}</ErrorText>
      <Button label={busy ? 'Deleting...' : 'Delete food'} kind="danger" disabled={busy} onPress={() => run(async () => { await deleteFood(food.id); onDeleted(); })} />
    </Popup>
  );
}

import { useState } from 'react';

import { createFood, Food, updateFood } from '../api';
import { Button, ErrorText, Field, Popup, useAction } from '../components';
import { toNumber } from '../helpers';

/** Adds a new food, or edits `food` when one is given. */
export default function FoodForm({ food, onClose, onSaved }: { food?: Food; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(food?.name ?? '');
  const [serving, setServing] = useState(String(food?.serving_size_grams ?? ''));
  const [calories, setCalories] = useState(String(food?.calories ?? ''));
  const [protein, setProtein] = useState(String(food?.protein ?? ''));
  const [carbs, setCarbs] = useState(String(food?.carbs ?? ''));
  const [fat, setFat] = useState(String(food?.fat ?? ''));
  const { busy, error, run } = useAction();

  function save() {
    run(async () => {
      const values = {
        name: name.trim(),
        serving_size_grams: toNumber(serving),
        calories: toNumber(calories),
        protein: toNumber(protein),
        carbs: toNumber(carbs),
        fat: toNumber(fat),
      };
      const numbers = [values.calories, values.protein, values.carbs, values.fat];
      if (!values.name || !(values.serving_size_grams > 0) || !numbers.every((number) => number >= 0)) {
        throw new Error('Fill in every field. Use 0 if there is none, for example 0 fat.');
      }
      await (food ? updateFood(food.id, values) : createFood(values));
      onSaved();
    });
  }

  return (
    <Popup title={food ? 'Edit food' : 'New food'} onClose={onClose}>
      <Field label="Name" value={name} onChangeText={setName} autoFocus />
      <Field label="One serving (grams)" value={serving} onChangeText={setServing} keyboardType="decimal-pad" />
      <Field label="Calories in one serving" value={calories} onChangeText={setCalories} keyboardType="decimal-pad" />
      <Field label="Protein (grams)" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" />
      <Field label="Carbs (grams)" value={carbs} onChangeText={setCarbs} keyboardType="decimal-pad" />
      <Field label="Fat (grams)" value={fat} onChangeText={setFat} keyboardType="decimal-pad" />
      <ErrorText>{error}</ErrorText>
      <Button label={busy ? 'Saving...' : 'Save food'} onPress={save} disabled={busy} />
    </Popup>
  );
}

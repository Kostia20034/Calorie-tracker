import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { DailyMenu, deleteMenuItem, getMenu, Goals, MenuItem, updateMenuItem } from '../api';
import { Button, ErrorText, Field, Popup, useAction } from '../components';
import { shiftDate, toIsoDate, toNumber } from '../helpers';
import { styles } from '../styles';

export default function TodayScreen({ date, goals, onDateChange, onAddFood }: {
  date: string;
  goals: Goals;
  onDateChange: (date: string) => void;
  onAddFood: () => void;
}) {
  const [menu, setMenu] = useState<DailyMenu | null>(null);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const { busy, error, run } = useAction();

  useEffect(() => {
    setMenu(null); // never show one day's meals under another date
    run(async () => setMenu(await getMenu(date)));
  }, [date]);

  function remove(item: MenuItem) {
    run(async () => {
      await deleteMenuItem(item.id);
      setMenu(await getMenu(date));
    });
  }

  const isToday = date === toIsoDate(new Date());
  const dateLabel = new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const totals = menu && menu.date === date ? menu.totals : { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const left = Math.round(goals.calorie_goal - totals.calories);

  return (
    <>
      <View style={styles.dateRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous day" disabled={busy} onPress={() => onDateChange(shiftDate(date, -1))} style={styles.dateButton}>
          <Text style={styles.dateButtonText}>‹</Text>
        </Pressable>
        <View style={styles.dateCenter}>
          <Text style={styles.eyebrow}>{isToday ? 'TODAY' : 'HISTORY'}</Text>
          <Text style={styles.date}>{dateLabel}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Next day" disabled={busy || isToday} onPress={() => onDateChange(shiftDate(date, 1))} style={[styles.dateButton, isToday && styles.disabled]}>
          <Text style={styles.dateButtonText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroNumber}>{Math.round(totals.calories).toLocaleString()}<Text style={styles.heroUnit}> kcal</Text></Text>
        <Text style={styles.heroText}>of {Math.round(goals.calorie_goal).toLocaleString()} daily goal</Text>
        <Bar value={totals.calories} goal={goals.calorie_goal} color="#ef9a67" track="#466359" />
        <Text style={styles.heroText}>{Math.abs(left).toLocaleString()} kcal {left < 0 ? 'over your goal' : 'left'}</Text>
      </View>

      <View style={styles.row}>
        <Macro label="Protein" value={totals.protein} goal={goals.protein_goal} color="#ee7b52" />
        <Macro label="Carbs" value={totals.carbs} goal={goals.carbs_goal} color="#e4b64a" />
        <Macro label="Fat" value={totals.fat} goal={goals.fat_goal} color="#5f9f8c" />
      </View>

      <Text style={styles.sectionTitle}>Meals</Text>
      <ErrorText>{error}</ErrorText>
      {!menu && busy && <Text style={styles.hint}>Loading...</Text>}
      {menu?.items.length === 0 && <Text style={styles.hint}>Nothing logged on this day yet.</Text>}
      {menu?.items.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>{item.food_name}</Text>
            <Text style={styles.cardDetail}>{item.category} · {item.quantity} × · {Math.round(item.calories)} kcal</Text>
          </View>
          <Button label="Edit" kind="link" disabled={busy} onPress={() => setEditing(item)} />
          <Button label="Remove" kind="link" disabled={busy} onPress={() => remove(item)} />
        </View>
      ))}
      <Button label="Add food" onPress={onAddFood} />

      {editing && (
        <QuantityPopup
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            run(async () => setMenu(await getMenu(date)));
          }}
        />
      )}
    </>
  );
}

function QuantityPopup({ item, onClose, onSaved }: { item: MenuItem; onClose: () => void; onSaved: () => void }) {
  const [quantity, setQuantity] = useState(String(item.quantity));
  const { busy, error, run } = useAction();

  function save() {
    run(async () => {
      if (!(toNumber(quantity) > 0)) throw new Error('Enter a number greater than zero.');
      await updateMenuItem(item.id, toNumber(quantity));
      onSaved();
    });
  }

  return (
    <Popup title={item.food_name} onClose={onClose}>
      <Field label="How many servings?" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" autoFocus onSubmitEditing={save} />
      <ErrorText>{error}</ErrorText>
      <Button label={busy ? 'Saving...' : 'Save'} onPress={save} disabled={busy} />
    </Popup>
  );
}

function Macro({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileValue}>{Math.round(value)}g</Text>
      <Text style={styles.tileLabel}>of {Math.round(goal)}g</Text>
      <Bar value={value} goal={goal} color={color} track="#edf0ea" />
    </View>
  );
}

function Bar({ value, goal, color, track }: { value: number; goal: number; color: string; track: string }) {
  const percent = Math.min((value / goal) * 100, 100); // a full bar is the most it can show
  return (
    <View style={[styles.bar, { backgroundColor: track }]}>
      <View style={[styles.barFill, { backgroundColor: color, width: `${percent}%` }]} />
    </View>
  );
}

import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';

import { restoreSession, setSessionExpiredHandler, signOut, User } from './api';
import { Button, ErrorText, useAction } from './components';
import { toIsoDate } from './helpers';
import FoodScreen from './screens/FoodScreen';
import InsightsScreen from './screens/InsightsScreen';
import LoginScreen from './screens/LoginScreen';
import ProfileScreen from './screens/ProfileScreen';
import TodayScreen from './screens/TodayScreen';
import { styles } from './styles';

const tabs = [
  { name: 'Today', icon: '◉' },
  { name: 'Food', icon: '⌕' },
  { name: 'Insights', icon: '▥' },
  { name: 'Profile', icon: '○' },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState('Today');
  const [date, setDate] = useState(toIsoDate(new Date()));
  const start = useAction();

  // Stay signed in after the app was closed. If the server cannot be reached,
  // isStarting stays true and the screen offers to try again.
  function startApp() {
    start.run(async () => {
      setUser(await restoreSession());
      setIsStarting(false);
    });
  }

  function showSignIn(message: string) {
    setUser(null);
    setNotice(message);
    setIsStarting(false);
  }

  useEffect(() => {
    setSessionExpiredHandler(() => showSignIn('Your session has ended. Please sign in again.'));
    startApp();
  }, []);

  function handleSignedIn(signedInUser: User) {
    setUser(signedInUser);
    setTab('Today');
    setDate(toIsoDate(new Date()));
  }

  if (isStarting) {
    return (
      <SafeAreaView style={styles.startScreen}>
        <ErrorText>{start.error}</ErrorText>
        {start.error ? <Button label="Try again" onPress={startApp} /> : <Text style={styles.hint}>Loading...</Text>}
      </SafeAreaView>
    );
  }

  if (!user) {
    return <LoginScreen notice={notice} onSignedIn={handleSignedIn} />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {tab === 'Today' && <TodayScreen date={date} goals={user} onDateChange={setDate} onAddFood={() => setTab('Food')} />}
        {tab === 'Food' && <FoodScreen date={date} onLogged={() => setTab('Today')} />}
        {tab === 'Insights' && <InsightsScreen />}
        {tab === 'Profile' && <ProfileScreen user={user} onSaved={setUser} onSignOut={() => signOut().then(() => showSignIn(''))} />}
      </ScrollView>
      <View style={styles.tabBar}>
        {tabs.map(({ name, icon }) => (
          <Pressable key={name} accessibilityRole="button" onPress={() => setTab(name)} style={styles.tab}>
            <Text style={[styles.tabIcon, tab === name && styles.tabActive]}>{icon}</Text>
            <Text style={[styles.tabLabel, tab === name && styles.tabActive]}>{name}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

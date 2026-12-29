import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, ScrollView, Text } from 'react-native';

import { signIn, signUp, User } from '../api';
import { Button, ErrorText, Field, useAction } from '../components';
import { styles } from '../styles';

export default function LoginScreen({ notice, onSignedIn }: { notice: string; onSignedIn: (user: User) => void }) {
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, run } = useAction();

  function submit() {
    run(async () => {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new Error('Enter your email address.');
      if (password.length < 8) throw new Error('The password has at least 8 characters.');
      onSignedIn(await (isNew ? signUp : signIn)(email, password));
    });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={[styles.page, styles.centered]} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>CALORIE TRACKER</Text>
        <Text style={styles.title}>{isNew ? 'Start tracking' : 'Welcome back'}</Text>
        <Text style={styles.hint}>{isNew ? 'Create an account to log what you eat.' : 'Sign in to see your day.'}</Text>
        <ErrorText>{error || notice}</ErrorText>
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} autoComplete={isNew ? 'new-password' : 'current-password'} secureTextEntry onSubmitEditing={submit} />
        <Button label={busy ? 'One moment...' : isNew ? 'Create account' : 'Sign in'} onPress={submit} disabled={busy} />
        <Button label={isNew ? 'Already have an account? Sign in' : 'New here? Create an account'} kind="link" onPress={() => setIsNew(!isNew)} />
      </ScrollView>
    </SafeAreaView>
  );
}

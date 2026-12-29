// Small pieces used on several screens.
import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, TextInputProps, View } from 'react-native';

import { styles } from './styles';

/**
 * Runs something that talks to the server. Meanwhile `busy` is true, so buttons
 * can be switched off; if it fails, `error` holds the message to show.
 */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}

export function Button({ label, onPress, disabled = false, kind = 'main' }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: 'main' | 'link' | 'danger';
}) {
  const box = { main: styles.button, link: styles.buttonLink, danger: styles.buttonDanger }[kind];
  const text = { main: styles.buttonText, link: styles.buttonLinkText, danger: styles.buttonDangerText }[kind];
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[box, disabled && styles.disabled]}>
      <Text style={text}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...input }: { label: string } & TextInputProps) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor="#9ca49e" style={[styles.input, input.multiline && styles.inputTall]} {...input} />
    </View>
  );
}

export function ErrorText({ children }: { children: string }) {
  return children ? <Text accessibilityRole="alert" style={styles.errorText}>{children}</Text> : null;
}

/** A card over a darkened screen. Tapping outside it closes it. */
export function Popup({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.popupBackground} />
        <View pointerEvents="box-none" style={styles.popupArea}>
          <ScrollView style={styles.popupCard} contentContainerStyle={styles.popupContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.popupTitle}>{title}</Text>
            {children}
            <Button label="Cancel" kind="link" onPress={onClose} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

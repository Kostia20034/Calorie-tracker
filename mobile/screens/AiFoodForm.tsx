import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Text } from 'react-native';

import { createFoodWithAi, logPhoto, MealCategory, Photo } from '../api';
import { Button, ErrorText, Field, Popup, useAction } from '../components';
import { styles } from '../styles';

/** A photo is logged straight away. A description becomes a saved food. */
export default function AiFoodForm({ date, category, onClose, onSaved, onLogged }: {
  date: string;
  category: MealCategory;
  onClose: () => void;
  onSaved: () => void;
  onLogged: () => void;
}) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [description, setDescription] = useState('');
  const { busy, error, run } = useAction();

  function choosePhoto(from: 'camera' | 'gallery') {
    run(async () => {
      if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        throw new Error('Allow the camera in your settings, or choose a photo from the gallery.');
      }
      const open = from === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const result = await open({ mediaTypes: ['images'], quality: 0.8 });
      const picked = result.assets?.[0];
      if (picked) setPhoto({ uri: picked.uri, name: picked.fileName ?? 'meal.jpg' });
    });
  }

  function sendPhoto(chosen: Photo) {
    run(async () => {
      await logPhoto(date, category, chosen);
      onLogged();
    });
  }

  function sendDescription() {
    run(async () => {
      if (!description.trim()) throw new Error('Describe the food first.');
      await createFoodWithAi(description.trim());
      onSaved();
    });
  }

  return (
    <Popup title="Add food with AI" onClose={onClose}>
      <ErrorText>{error}</ErrorText>
      {photo ? (
        <>
          <Image source={{ uri: photo.uri }} style={styles.photo} />
          <Button label={busy ? 'Looking at the photo...' : `Add to ${category}`} disabled={busy} onPress={() => sendPhoto(photo)} />
          <Button label="Choose another photo" kind="link" disabled={busy} onPress={() => setPhoto(null)} />
        </>
      ) : (
        <>
          <Button label="Take a photo" disabled={busy} onPress={() => choosePhoto('camera')} />
          <Button label="Choose from gallery" kind="link" disabled={busy} onPress={() => choosePhoto('gallery')} />
          <Field label="Or describe it" value={description} onChangeText={setDescription} multiline />
          <Button label={busy ? 'One moment...' : 'Save to my foods'} disabled={busy} onPress={sendDescription} />
        </>
      )}
    </Popup>
  );
}

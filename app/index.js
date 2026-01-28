import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Constants from 'expo-constants';
import React, { useContext, useState } from 'react';
import { Alert, Button, StyleSheet, Text, View } from 'react-native';
import { AuthContext } from './context/AuthContext';

GoogleSignin.configure({
  "webClientId": Constants.expoConfig.extra.googleClientIdWeb,
  scopes: [
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/documents.readonly'
  ],
});

export default function LoginScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const { setAccessToken } = useContext(AuthContext);

  const onGoogleButtonPress = async () => {
    setIsLoading(true);
    try {
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      const response = await GoogleSignin.signIn();
      const { idToken } = response.data;
      const { accessToken } = await GoogleSignin.getTokens();
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      
      setAccessToken(accessToken);
      
      await auth().signInWithCredential(googleCredential);
    } catch (error) {
      Alert.alert('Sign-In Error', error.message);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to ChoirApp</Text>
      <Button
        title='Sign in with Google'
        color='#6a51ad'
        disabled={isLoading}
        onPress= {onGoogleButtonPress}
      />
    </View>
  )
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
    fontWeight: 'bold'
  }
})
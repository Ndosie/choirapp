import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { encodeEmail } from '../utils/emailUtils.js';
import { AuthContext } from './context/AuthContext';

function useAuth() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const subscriber = auth().onAuthStateChanged(async (firebaseUser) => {
            setIsLoading(true);
            if (firebaseUser && firebaseUser.email) {
                const encodedEmail = encodeEmail(firebaseUser.email);
                const adminRef = database().ref(`admins/${encodedEmail}`);
                const authorizedUserRef = database().ref(`/authorizedUsers/${encodedEmail}`);

                try {
                    const [adminSnapshot, authorizedSnapshot] = await Promise.all([
                        adminRef.once('value'),
                        authorizedUserRef.once('value')
                    ]);
                    
                    const isAdmin = adminSnapshot.exists();
                    const isAuthorised = authorizedSnapshot.exists();

                    if (isAdmin || isAuthorised) {
                        setUser({
                            name: firebaseUser.displayName, 
                            email: firebaseUser.email,
                            isAdmin, 
                            isAuthorised
                        });
                    } else {
                        await auth().signOut();
                        setUser(null);
                    }
                } catch (error) {
                    console.error ("Authorization check failed:", error);
                    setUser(null);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setUser(null);
            }
            setIsLoading(false);
        });
        return subscriber;
    }, []);
    return { user, isLoading }
}

function  useProtectedRoute(user, isLoading) {
    const segments = useSegments();
    const router = useRouter();
    const navigationState = useRootNavigationState();

    useEffect(() => {
        if (isLoading || !navigationState?.key) {
            return;
        }
        
        const currentRoute = segments[segments.length - 1];

        if (currentRoute === '[...404]') return;

        if (!user) {
            return;
        }
        const targetRoute = user.isAdmin ? 'admin' : 'home';
        const allowedForAll = ['song-details'];
        const allowedForAdmin = ['song-form', 'song-details'];

        if (currentRoute === targetRoute) return;

        if (user.isAdmin && allowedForAdmin.includes(currentRoute)) return;
        if (!user.isAdmin && allowedForAll.includes(currentRoute)) return;
        router.replace(`/${targetRoute}`);
    }, [user, isLoading, segments, navigationState?.key]);
}

export default function RootLayout () {
    const { user, isLoading } = useAuth();
    const [accessToken, setAccessToken] = useState(null);
    useProtectedRoute(user, isLoading);
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await auth().signOut();
            await GoogleSignin.revokeAccess();
            await GoogleSignin.signOut();
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large"/>
            </View>
        );
    }

    return (
        <AuthContext.Provider value={{ user, accessToken, setAccessToken, logout: handleLogout}}>
            <View style={{ flex: 1}}>
                <Stack screenOptions={{
                    title: "Choir App",
                    headerStyle: {backgroundColor: "#6a51ad"},
                    headerTintColor: "#fff",
                    headerTitleStyle: {fontWeight: "bold"},
                    headerRight: user ?  () => (
                        <Pressable onPress={handleLogout}>
                            <Text style={{color: "#fff", fontSize: 20, fontWeight: 'bold'}}>Logout</Text>
                        </Pressable>
                    ) : () => <Text></Text>}}>
                    <Stack.Screen name="/" options={{ headerShown: false}}/>
                    <Stack.Screen name="home" options={{ title: "Choir Songs" }}/>
                    <Stack.Screen name="admin" options={{ title: "Admin Panel" }} />
                    <Stack.Screen name="song-form" options={{ title:"Song Form", presentation:'modal' }} />
                    <Stack.Screen name="song-details" options={{ title: "Song Details" }} />
                </Stack>
            </View>
        </AuthContext.Provider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
    },

})

import { useLocalSearchParams, useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { addSong, getSongs, updateSong } from "../services/firebaseService";
import { AuthContext } from './context/AuthContext';


export default function SongForm() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const songId = params.songId;
    const { user } = useContext(AuthContext);
    const [name, setName] = useState('');
    const [teacher, setTeacher] = useState('');
    const [lyricsUrl, setLyricsUrl] = useState('');
    const [audioUrl, setAudioUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect (() => {
        if(!user) {
            router.replace('/');
        }
    }, [user]);

    useEffect(() => {
        if (songId) {
            const fetchSongData = async() => {
                setIsLoading(true);
                const songs = await getSongs();
                const songToEdit = songs[songId];
                if (songToEdit){
                    setName(songToEdit.name);
                    setTeacher(songToEdit.teacher);
                    setLyricsUrl(songToEdit.lyricsUrl);
                    setAudioUrl(songToEdit.audioUrl);
                }
                setIsLoading(false);
            };
            fetchSongData();
        }
    }, [songId]);

    const handleSubmit = async() => {
        if(!name || !teacher || !lyricsUrl || !audioUrl) {
            Alert.alert("Error", "Please fill in all fields.");
        }

        setIsLoading(true);
        const songData = { name, teacher, lyricsUrl, audioUrl };

        try {
            if (songId) {
                await updateSong(songId, songData);
                Alert.alert(
                    "Success", 
                    "Song updated successfully!",
                    [{ text: "OK", onPress: () => router.back()}]
                );
            } else {
                await addSong(songData);
                Alert.alert(
                    "Success", 
                    "Song added successfully!",
                    [{ text: "OK", onPress: () => router.back()}]
                );
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Error occurred while saving the song.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{songId ? 'Edit Song' : 'Add New Song'}</Text>
            <TextInput
             style={styles.input}
             placeholder="Song Name"
             value={name}
             onChangeText={setName}
            />
            <TextInput
             style={styles.input}
             placeholder="Teacher"
             value={teacher}
             onChangeText={setTeacher}
            />
            <TextInput
             style={styles.input}
             placeholder="Google Docs URL(Lyrics)"
             value={lyricsUrl}
             onChangeText={setLyricsUrl}
             autoCapitalize="none"
             keyboardType="url"
            />
            <TextInput
             style={styles.input}
             placeholder="Google Docs URL(Audio)"
             value={audioUrl}
             onChangeText={setAudioUrl}
             autoCapitalize="none"
             keyboardType="url"
            />
            <Button
             title={isLoading ? "Saving...": "Save Song"}
             onPress={handleSubmit}
             color='#6a51ad'
             disabled={isLoading}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        justifyContent: 'center',
        alignContent: 'flex-start'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center'
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        marginBottom: 15
    }
})
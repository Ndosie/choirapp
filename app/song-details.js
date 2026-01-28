import { Audio } from 'expo-av';
import { router, useLocalSearchParams } from 'expo-router';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getSongs } from '../services/firebaseService';
import { AuthContext } from './context/AuthContext';

const createSongContent = (data) => {
    const contents = [];
        data.forEach(item => {
            if (item.paragraph && item.paragraph.elements){
                item.paragraph.elements.forEach(el => {
                    if (el.textRun && el.textRun.content) {
                        contents.push(el.textRun.content);
                    }
                })
            }
        });
    const docContentArr = contents.map(content => `${content}`)
    return docContentArr;
}

export default function SongDetailScreen() {
    const params = useLocalSearchParams();
    const songId = params.songId;
    const [sound, setSound] = useState();
    const { user, accessToken } = useContext(AuthContext);
    const [song, setSong] = useState(null);
    const [docContent, setDocContent] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isAudioLoading, setIsAudioLoading] = useState(false);

    useEffect (() => {
        if(!user) {
            router.replace('/');
        }
    }, [user]);

    useEffect(() => {
        if (!songId) return;
        setIsLoading(true);
        const fetchSong = async () => {
            const songsData = await getSongs();
            if (songsData && songsData[songId]) {
                setSong(songsData[songId]);
            } else {
                Alert.alert("Error", "Song not found.");
                setIsLoading(false);
            }
        }
        fetchSong();
    }, [songId]);

    useEffect(() => {
        if (!song || !accessToken) return;
        const fetchDoc = async () => {
            const docId = song.lyricsUrl.split('/')[5];
            const docAPIUrl = `https://docs.googleapis.com/v1/documents/${docId}`;
            try {
                const response = await fetch (
                    docAPIUrl,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`
                        }
                    }
                );

                if (response.status === 404) {
                    Alert.alert("No Permission", "You have no access to view this document.");
                    setIsLoading(false);
                    return;
                }

                const data = await response.json();
                const createdContent = createSongContent(data.body.content);
                setDocContent(createdContent.join(''));
            } catch (e) {
                console.error('Failed to fetch document', e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDoc();
    }, [song, accessToken]);

    useEffect(() => {
        return sound
        ? () => {
            console.log('Unloading Sound');
            sound.unloadAsync();
            }
        : undefined;
    }, [sound]);

    const handlePlayPause = async () => {
        if (!song?.audioUrl) return;

        const audioId = song.audioUrl.split('/')[5];
        const audioApiUrl = `https://www.googleapis.com/drive/v3/files/${audioId}?alt=media`;

        if (isPlaying) {
            await sound.pauseAsync();
            setIsPlaying(false);
        } else {
            if (sound) {
                await sound.playAsync();
                setIsPlaying(true);
            } else {
                try {
                    setIsAudioLoading(true);
                    console.log('Loading Sound');
                    const { sound: newSound } = await Audio.Sound.createAsync(
                    { uri: audioApiUrl, headers: { Authorization: `Bearer ${accessToken}`}},
                    { shouldPlay: true }
                );
                setSound(newSound);
                setIsPlaying(true);
                newSound.setOnPlaybackStatusUpdate(status => {
                    if (!status.isPlaying && status.didJustFinish) {
                        setIsPlaying(false);
                    }
                });
                } catch (error) {
                    console.error('Error loading sound', error);
                    Alert.alert("Error", "Could not play audio.");
                } finally {
                    setIsAudioLoading(false);
                }
            }
        }
    };

    if (isLoading) {
        return <ActivityIndicator size="large" color='#6a51ad' style={{flex: 1}}/>;
    }

    if (!song) {
        return <View style={styles.container}><Text>Song not found.</Text></View>
    }
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.songName}>Title: {song.name}</Text>
                <Text style={styles.songTeacher}>Teacher: {song.teacher}</Text>
            </View>
            <View style={styles.audioPlayer}>
            { isAudioLoading ? (
                <ActivityIndicator size='small' color='#6a51ad'/>
            ) : (
                <Button 
                    title={isPlaying ? "Pause Audio" : "Play Audio"} 
                    onPress={handlePlayPause}
                    color='#6a51ad'
                />
            )}
            </View>
            <ScrollView>
                    <Text style={styles.content}>{docContent}</Text>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 20
    },
    header: {
        padding: 20,
        borderBottomWidth: 1,
        borderColor: '#ccc'
    },
    songName: {
        fontSize: 22,
        fontWeight: 'bold'
    },
    songTeacher: {
        fontSize: 16,
        color: 'gray',
        marginTop: 4
    },
    audioPlayer: {
        padding: 20,
        alignItems: 'center'
    },
    content: {
        fontSize: 16,
        padding: 20
    },
    scrollContent: {
        maxHeight: 300,
        width: '100%',
        marginTop: 16,
    }
})
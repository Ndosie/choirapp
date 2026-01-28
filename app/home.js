import { useRouter } from 'expo-router';
import { useContext, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getSongs } from '../services/firebaseService';
import { AuthContext } from './context/AuthContext';

export default function UserHomeScreen() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const [allSongs, setAllSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect (() => {
    if(!user) {
        router.replace('/');
    }
  }, [user]);

  useEffect(() => {
    const fetchSongs = async () => {
      const songData = await getSongs();
      if (songData) {
        const songsArray = Object.keys(songData).map(key => ({id: key, ...songData[key]}));
        setAllSongs(songsArray);
        setFilteredSongs(songsArray);
      }
    };
    fetchSongs();
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query) {
      setFilteredSongs(allSongs);
      return;
    }
    const lowercasedQuery = query.toLowerCase();
    const filtered = allSongs.filter(song =>
      song.searchableName.includes(lowercasedQuery) ||
      song.searchableTeacher.includes(lowercasedQuery)
    );
    setFilteredSongs(filtered);
  }

  const renderSongItem = ({item}) => (
    <Pressable
      style={styles.songItem}
      onPress={() => router.push({pathname: '/song-details', params: {songId: item.id}})}
    >
      <Text style={styles.songName}>{item.name}</Text>
      <Text style={styles.songTeacher}>{item.teacher}</Text>  
    </Pressable>
  );
  
  return (
    <View style={styles.container}>
      <TextInput
       style={styles.searchInput}
       placeholder='Search by song name or teacher...'
       value={searchQuery}
       onChangeText={handleSearch}
      />
      <FlatList
       data={filteredSongs}
       renderItem={renderSongItem}
       keyExtractor={item => item.id}
       contentContainerStyle={{marginTop: 10}}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding:20
  },
  searchInput: {
    borderWidth: 5,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10
  },
  songItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderButtomColor: '#eee',
  },
  songName: {
    fontSize: 18,
  },
  songTeacher: {
    fontSize: 14,
    color: '#666'
  }
})
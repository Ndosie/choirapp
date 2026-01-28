import { useRouter } from 'expo-router';
import { useContext, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { deleteSong, getSongs } from '../services/firebaseService';
import { AuthContext } from './context/AuthContext';

export default function AdminHomeScreen() {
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

  const handleDelete = (songId, songName) =>{
    Alert.alert('Delete Song',
      `Are you sure you want to delete "${songName}"`,
      [
        { text: 'Cancel', style:'cancel' },
        {
          text: 'OK',
          onPress: async () => {
            try{
              await deleteSong(songId);
              setAllSongs(prevSongs => prevSongs.filter(song => song.id !== songId));
              Alert.alert("Success", "Song deleted successfully.");
            } catch (error) {
              Alert.alert("Error", "Failed to delete song.");
              console.error(error);
            }
          }
        }
      ]
    )
  };

  const renderSongItem = ({ item }) => (
    <View style={styles.songItem}>
        <Pressable
          onPress={() => router.push({pathname: '/song-details', params: {songId: item.id}})}
        >
          <Text style={styles.songName}>{item.name}</Text>
          <Text style={styles.songTeacher}>{item.teacher}</Text>  
        </Pressable>
      <View style={styles.buttonGroup}>
        <Pressable
          style={[styles.button, styles.editButton]}
          onPress={() => router.push({pathname: '/song-form', params: {songId: item.id}})}>
            <Text style={styles.buttonText}>Edit</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.deleteButton]}
          onPress={() => handleDelete(item.id, item.name)}>
            <Text style={styles.buttonText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder='Search by song name or teacher...'
        value={searchQuery}
        onChangeText={handleSearch}
      />
      <Pressable 
        style={[styles.button, styles.addButton]}
        onPress={() => router.push({ pathname: '/song-form'})}>
        <Text style={styles.buttonText}>+ Add New Song</Text>
      </Pressable>
      
      <FlatList
        data={filteredSongs}
        renderItem={renderSongItem}
        keyExtractor={item => item.id}
        contentContainerStyle={{marginTop: 20}}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10
  },
   searchInput: {
    borderWidth: 5,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10
  },
  songItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc'
  },
  songInfo: {
    flex: 1
  },
  songName: {
    fontSize: 18,
    fontWeight: '500'
  },
  songTeacher: {
    fontSize: 14,
    color: '#666'
  },
  buttonGroup: {
    flexDirection: 'row'
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginHorizontal: 5
  },
  buttonText: {
    color: 'white',
    fontWeight:'bold'
  },
  editButton: {
    backgroundColor: '#6a51ad',
  },
  deleteButton: {
    backgroundColor: '#dc3545'
  },
  addButton: {
    backgroundColor: '#6a51ad',
    padding: 20,
    alignItems: 'center'
  }
})
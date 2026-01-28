import database from '@react-native-firebase/database';

const songsRef = database().ref('/songs');

/**
 * Adds a new song to the database
 * @param {object} songData - The song data to add {name, teacher, lyricsUrl, audioUrl}
 * @returns 
 */
export const addSong = async (songData) => {
    const searchableData = {
        ...songData,
        searchableName: songData.name.toLowerCase(),
        searchableTeacher: songData.teacher.toLowerCase()
    }
    return songsRef.push(searchableData);
}

/**
 * Fetches all songs from the database
 * @returns {Promise<object|null>} - An object of songs or null if none exist.
 */
export const getSongs = async () => {
    const snapshot = await songsRef.once('value');
    if(snapshot.exists()) {
        return snapshot.val();
    }
    return null;
}

/**
 * Updates an existing song in the database
 * @param {string} songId - The ID of a song to update
 * @param {object} updateData - The new data for the song
 * @returns 
 */
export const updateSong = async (songId, updateData) => {
    const searchableData = {
        ...updateData,
        searchableName: updateData.name.toLowerCase(),
        searchableTeacher: updateData.teacher.toLowerCase()
    };
    return database().ref(`/songs/${songId}`).update(searchableData);
}

/**
 * Deletes a song from the database
 * @param {string} songId - The ID of the song to delete
 * @returns 
 */
export const deleteSong = async (songId) => {
    return database().ref(`/songs/${songId}`).remove();
}
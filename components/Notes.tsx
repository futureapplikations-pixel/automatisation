import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, Button, FlatList, Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { encryptData, decryptData } from '../lib/crypto';

/*
SQL for Supabase table:

create table notes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table notes enable row level security;

create policy "Users can only see their own notes"
  on notes for select
  using ( auth.uid() = user_id );

create policy "Users can only insert their own notes"
  on notes for insert
  with check ( auth.uid() = user_id );
*/

interface Note {
  id: string;
  content: string;
  created_at: string;
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, encryptionKey, signOut } = useAuth();

  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    setLoading(true);
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Error fetching notes', error.message);
    } else if (data && encryptionKey) {
      // Decrypt notes locally
      const decryptedNotes = data.map((note: any) => ({
        ...note,
        content: decryptData(note.content, encryptionKey) || '[Decryption Failed]',
      }));
      setNotes(decryptedNotes);
    }
    setLoading(false);
  }

  async function addNote() {
    if (!newNote || !encryptionKey || !user) return;

    setLoading(true);
    // Encrypt the note content locally before sending to Supabase
    const encryptedContent = encryptData(newNote, encryptionKey);

    const { error } = await supabase.from('notes').insert([
      {
        user_id: user.id,
        content: encryptedContent,
      },
    ]);

    if (error) {
      Alert.alert('Error saving note', error.message);
    } else {
      setNewNote('');
      fetchNotes();
    }
    setLoading(false);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Secret Notes</Text>
        <Button title="Logout" onPress={signOut} color="red" />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a secret note..."
          value={newNote}
          onChangeText={setNewNote}
          multiline
        />
        <Button title="Add Note" onPress={addNote} disabled={loading || !newNote} />
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteItem}>
            <Text style={styles.noteText}>{item.content}</Text>
            <Text style={styles.noteDate}>{new Date(item.created_at).toLocaleString()}</Text>
          </View>
        )}
        refreshing={loading}
        onRefresh={fetchNotes}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 8,
    minHeight: 80,
    marginBottom: 10,
    textAlignVertical: 'top',
  },
  noteItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  noteText: {
    fontSize: 16,
  },
  noteDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
  },
});

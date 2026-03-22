import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import db from '../../services/database';

interface Discipline {
  id: number;
  name: string;
  code: string;
}

export default function Disciplines() {
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  useEffect(() => {
    loadDisciplines();
  }, []);

  function loadDisciplines() {
    const result = db.getAllSync<Discipline>('SELECT * FROM disciplines ORDER BY name');
    setDisciplines(result);
  }

  function addDiscipline() {
    if (!name || !code) {
      Alert.alert('Erro', 'Nome e código são obrigatórios!');
      return;
    }
    try {
      db.runSync(
        'INSERT INTO disciplines (name, code) VALUES (?, ?)',
        [name, code]
      );
      setName('');
      setCode('');
      loadDisciplines();
    } catch {
      Alert.alert('Erro', 'Código já cadastrado!');
    }
  }

  function deleteDiscipline(id: number) {
    Alert.alert('Confirmar', 'Deseja excluir esta disciplina?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive', onPress: () => {
          db.runSync('DELETE FROM disciplines WHERE id = ?', [id]);
          loadDisciplines();
        }
      }
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Nome *" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Código *" value={code} onChangeText={setCode} autoCapitalize="characters" />
        <TouchableOpacity style={styles.button} onPress={addDiscipline}>
          <Text style={styles.buttonText}>Adicionar Disciplina</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={disciplines}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardDetail}>{item.code}</Text>
            </View>
            <TouchableOpacity onPress={() => deleteDiscipline(item.id)}>
              <Text style={styles.deleteBtn}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma disciplina cadastrada.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8', padding: 16 },
  form: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 8, fontSize: 15 },
  button: { backgroundColor: '#1a73e8', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardDetail: { fontSize: 13, color: '#666', marginTop: 2 },
  deleteBtn: { fontSize: 18, color: '#e53935', paddingLeft: 12 },
  empty: { textAlign: 'center', color: '#999', marginTop: 32 },
});
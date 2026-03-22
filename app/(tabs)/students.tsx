import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import db from '../../services/database';

interface Student {
  id: number;
  name: string;
  email: string;
  enrollment: string;
}

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [enrollment, setEnrollment] = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  function loadStudents() {
    const result = db.getAllSync<Student>('SELECT * FROM students ORDER BY name');
    setStudents(result);
  }

  function addStudent() {
    if (!name || !enrollment) {
      Alert.alert('Erro', 'Nome e matrícula são obrigatórios!');
      return;
    }
    try {
      db.runSync(
        'INSERT INTO students (name, email, enrollment) VALUES (?, ?, ?)',
        [name, email, enrollment]
      );
      setName('');
      setEmail('');
      setEnrollment('');
      loadStudents();
    } catch {
      Alert.alert('Erro', 'Matrícula já cadastrada!');
    }
  }

  function deleteStudent(id: number) {
    Alert.alert('Confirmar', 'Deseja excluir este aluno?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive', onPress: () => {
          db.runSync('DELETE FROM students WHERE id = ?', [id]);
          loadStudents();
        }
      }
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Nome *" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <TextInput style={styles.input} placeholder="Matrícula *" value={enrollment} onChangeText={setEnrollment} />
        <TouchableOpacity style={styles.button} onPress={addStudent}>
          <Text style={styles.buttonText}>Adicionar Aluno</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardDetail}>{item.enrollment}</Text>
              {item.email ? <Text style={styles.cardDetail}>{item.email}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => deleteStudent(item.id)}>
              <Text style={styles.deleteBtn}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum aluno cadastrado.</Text>}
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
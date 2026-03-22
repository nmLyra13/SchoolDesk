import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import db from '../../services/database';

interface Grade {
  id: number;
  grade: number;
  student_name: string;
  discipline_name: string;
}

interface Student {
  id: number;
  name: string;
}

interface Discipline {
  id: number;
  name: string;
}

export default function Grades() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedDiscipline, setSelectedDiscipline] = useState<number | null>(null);
  const [grade, setGrade] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  function loadAll() {
    setStudents(db.getAllSync<Student>('SELECT id, name FROM students ORDER BY name'));
    setDisciplines(db.getAllSync<Discipline>('SELECT id, name FROM disciplines ORDER BY name'));
    setGrades(db.getAllSync<Grade>(
      `SELECT g.id, g.grade, s.name as student_name, d.name as discipline_name
       FROM grades g
       JOIN students s ON g.student_id = s.id
       JOIN disciplines d ON g.discipline_id = d.id
       ORDER BY s.name`
    ));
  }

  function addGrade() {
    if (!selectedStudent || !selectedDiscipline || !grade) {
      Alert.alert('Erro', 'Preencha todos os campos!');
      return;
    }
    const gradeValue = parseFloat(grade);
    if (isNaN(gradeValue) || gradeValue < 0 || gradeValue > 10) {
      Alert.alert('Erro', 'Nota deve ser entre 0 e 10!');
      return;
    }
    db.runSync(
      'INSERT INTO grades (student_id, discipline_id, grade) VALUES (?, ?, ?)',
      [selectedStudent, selectedDiscipline, gradeValue]
    );
    setGrade('');
    setSelectedStudent(null);
    setSelectedDiscipline(null);
    loadAll();
  }

  function deleteGrade(id: number) {
    Alert.alert('Confirmar', 'Deseja excluir esta nota?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive', onPress: () => {
          db.runSync('DELETE FROM grades WHERE id = ?', [id]);
          loadAll();
        }
      }
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Aluno *</Text>
        <View style={styles.selectList}>
          {students.map(s => (
            <TouchableOpacity
              key={s.id}
              style={[styles.selectItem, selectedStudent === s.id && styles.selectItemActive]}
              onPress={() => setSelectedStudent(s.id)}
            >
              <Text style={selectedStudent === s.id ? styles.selectTextActive : styles.selectText}>{s.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Disciplina *</Text>
        <View style={styles.selectList}>
          {disciplines.map(d => (
            <TouchableOpacity
              key={d.id}
              style={[styles.selectItem, selectedDiscipline === d.id && styles.selectItemActive]}
              onPress={() => setSelectedDiscipline(d.id)}
            >
              <Text style={selectedDiscipline === d.id ? styles.selectTextActive : styles.selectText}>{d.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Nota (0-10) *"
          value={grade}
          onChangeText={setGrade}
          keyboardType="decimal-pad"
        />
        <TouchableOpacity style={styles.button} onPress={addGrade}>
          <Text style={styles.buttonText}>Lançar Nota</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={grades}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.student_name}</Text>
              <Text style={styles.cardDetail}>{item.discipline_name}</Text>
            </View>
            <View style={styles.cardRight}>
              <Text style={[styles.gradeText, item.grade >= 7 ? styles.gradePass : styles.gradeFail]}>
                {item.grade.toFixed(1)}
              </Text>
              <TouchableOpacity onPress={() => deleteGrade(item.id)}>
                <Text style={styles.deleteBtn}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma nota lançada.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8', padding: 16 },
  form: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: 'bold', color: '#555', marginBottom: 6 },
  selectList: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  selectItem: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 },
  selectItemActive: { backgroundColor: '#1a73e8', borderColor: '#1a73e8' },
  selectText: { fontSize: 13, color: '#333' },
  selectTextActive: { fontSize: 13, color: '#fff' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 8, fontSize: 15 },
  button: { backgroundColor: '#1a73e8', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardDetail: { fontSize: 13, color: '#666', marginTop: 2 },
  cardRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  gradeText: { fontSize: 20, fontWeight: 'bold' },
  gradePass: { color: '#2e7d32' },
  gradeFail: { color: '#e53935' },
  deleteBtn: { fontSize: 18, color: '#e53935' },
  empty: { textAlign: 'center', color: '#999', marginTop: 32 },
});
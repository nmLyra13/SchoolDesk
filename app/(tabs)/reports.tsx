import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import db from '../../services/database';

interface StudentReport {
  id: number;
  name: string;
  enrollment: string;
  grades: GradeItem[];
}

interface GradeItem {
  discipline_name: string;
  grade: number;
}

export default function Reports() {
  const [report, setReport] = useState<StudentReport[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadReport();
    }, [])
  );

  function loadReport() {
    const students = db.getAllSync<{ id: number; name: string; enrollment: string }>(
      'SELECT id, name, enrollment FROM students ORDER BY name'
    );

    const result: StudentReport[] = students.map(student => {
      const grades = db.getAllSync<GradeItem>(
        `SELECT d.name as discipline_name, g.grade
         FROM grades g
         JOIN disciplines d ON g.discipline_id = d.id
         WHERE g.student_id = ?
         ORDER BY d.name`,
        [student.id]
      );
      return { ...student, grades };
    });

    setReport(result);
  }

  function getAverage(grades: GradeItem[]): number {
    if (grades.length === 0) return 0;
    return grades.reduce((sum, g) => sum + g.grade, 0) / grades.length;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={report}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const avg = getAverage(item.grades);
          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.studentName}>{item.name}</Text>
                  <Text style={styles.enrollment}>Matrícula: {item.enrollment}</Text>
                </View>
                {item.grades.length > 0 && (
                  <View style={[styles.avgBadge, avg >= 7 ? styles.avgPass : styles.avgFail]}>
                    <Text style={styles.avgText}>Média</Text>
                    <Text style={styles.avgValue}>{avg.toFixed(1)}</Text>
                  </View>
                )}
              </View>

              {item.grades.length > 0 ? (
                <View style={styles.gradeList}>
                  <View style={styles.gradeHeader}>
                    <Text style={styles.gradeHeaderText}>Disciplina</Text>
                    <Text style={styles.gradeHeaderText}>Nota</Text>
                  </View>
                  {item.grades.map((g, index) => (
                    <View key={index} style={styles.gradeRow}>
                      <Text style={styles.disciplineName}>{g.discipline_name}</Text>
                      <Text style={[styles.gradeValue, g.grade >= 7 ? styles.gradePass : styles.gradeFail]}>
                        {g.grade.toFixed(1)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.noGrades}>Nenhuma nota lançada.</Text>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhum aluno cadastrado.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  studentName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  enrollment: { fontSize: 12, color: '#888', marginTop: 2 },
  avgBadge: { borderRadius: 8, padding: 8, alignItems: 'center', minWidth: 56 },
  avgPass: { backgroundColor: '#e8f5e9' },
  avgFail: { backgroundColor: '#ffebee' },
  avgText: { fontSize: 10, color: '#555' },
  avgValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  gradeList: { borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 8 },
  gradeHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  gradeHeaderText: { fontSize: 12, fontWeight: 'bold', color: '#999', textTransform: 'uppercase' },
  gradeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  disciplineName: { fontSize: 14, color: '#555' },
  gradeValue: { fontSize: 14, fontWeight: 'bold' },
  gradePass: { color: '#2e7d32' },
  gradeFail: { color: '#e53935' },
  noGrades: { fontSize: 13, color: '#aaa', fontStyle: 'italic', marginTop: 4 },
  empty: { textAlign: 'center', color: '#999', marginTop: 32 },
});
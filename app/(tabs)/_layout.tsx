import { Tabs } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { TouchableOpacity, Text } from 'react-native';

export default function TabsLayout() {
  const { logout } = useAuth();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1a73e8',
        tabBarInactiveTintColor: '#999',
        headerRight: () => (
          <TouchableOpacity onPress={logout} style={{ marginRight: 16 }}>
            <Text style={{ color: '#1a73e8', fontSize: 14 }}>Sair</Text>
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen name="students" options={{ title: 'Alunos' }} />
      <Tabs.Screen name="disciplines" options={{ title: 'Disciplinas' }} />
      <Tabs.Screen name="grades" options={{ title: 'Notas' }} />
      <Tabs.Screen name="reports" options={{ title: 'Relatório' }} />
    </Tabs>
  );
}
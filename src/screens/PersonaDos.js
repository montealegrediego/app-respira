import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { useConflicto } from '../context/ConflictoContext';

const PersonaDos = () => {
  const navigation = useNavigation();
  const {
    nombre1, version1,
    nombre2, setNombre2,
    version2, setVersion2,
    setSintesis, setConsejos, setCierre
  } = useConflicto();

  const [loading, setLoading] = useState(false);

  const handleAnalizar = async () => {
    if (!nombre2 || !version2) return;

    if (Platform.OS !== 'web') Vibration.vibrate(10);
    setLoading(true);

    try {
      // ⚠️ Cambia esta URL cuando tengas tu backend real en producción
      const response = await fetch('http://192.168.1.6:5000/analizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre1,
          version1,
          nombre2,
          version2
        })
      });

      const data = await response.json();

      setSintesis(data.sintesis || 'Análisis no disponible');
      setConsejos(data.consejos || 'Consejos no disponibles');
      setCierre(data.cierre || 'Cierre no disponible');

      navigation.navigate('Resultado');
    } catch (error) {
      console.error('Error al analizar:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (Platform.OS !== 'web') Vibration.vibrate(10);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#7bc6a4" />
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.title}>Vamos a resolver esto juntos</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>¿Cuál es tu nombre?</Text>
            <TextInput
              style={styles.input}
              placeholder="Tu nombre"
              placeholderTextColor="#aaa"
              value={nombre2}
              onChangeText={setNombre2}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cuéntame tu perspectiva sobre lo ocurrido</Text>
            <TextInput
              style={[styles.input, { height: 120, textAlignVertical: 'top' }]}
              placeholder="¿Cómo viviste esta situación?"
              placeholderTextColor="#aaa"
              multiline
              value={version2}
              onChangeText={setVersion2}
            />
          </View>

          <TouchableOpacity
            onPress={handleAnalizar}
            style={[styles.button, loading && { opacity: 0.6 }]}
            disabled={loading}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              {loading ? 'Analizando...' : 'Analizar Conflicto'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f4fef8',
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 16,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 5,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 600,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#7bc6a4',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
    color: '#333',
  },
  input: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 16,
    color: '#000',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#7bc6a4',
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  buttonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
});

export default PersonaDos;






import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, Vibration, View } from 'react-native';
import { useConflicto } from '../context/ConflictoContext';

const PersonaUno = () => {
  const navigation = useNavigation();
  const [nombre, setNombre] = useState('');
  const [version, setVersion] = useState('');

  const { setNombre1, setVersion1 } = useConflicto();

  const handleContinuar = () => {
    if (nombre && version) {
      setNombre1(nombre);
      setVersion1(version);
      if (Platform.OS !== 'web') Vibration.vibrate(10);
      navigation.navigate('PersonaDos');
    }
  };

  const handleBack = () => {
    if (Platform.OS !== 'web') Vibration.vibrate(10);
    navigation.navigate('Portada');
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
              value={nombre}
              onChangeText={setNombre}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cuéntame tu perspectiva sobre lo ocurrido</Text>
            <TextInput
              style={[styles.input, { height: 120, textAlignVertical: 'top' }]}
              placeholder="¿Cómo viviste esta situación?"
              placeholderTextColor="#aaa"
              multiline
              value={version}
              onChangeText={setVersion}
            />
          </View>

          <TouchableOpacity
            onPress={handleContinuar}
            style={styles.button}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Continuar</Text>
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

export default PersonaUno;






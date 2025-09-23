import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View
} from 'react-native';
import ParsedText from 'react-native-parsed-text';
import { useConflicto } from '../context/ConflictoContext';

const Resultado = () => {
  const {
    sintesis,
    consejos,
    cierre,
    heridas,
    version1,
    version2,
    nombre1,
    nombre2,
    setSintesis,
    setConsejos,
    setCierre,
    setHeridas,
  } = useConflicto();

  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [personaSeleccionada, setPersonaSeleccionada] = useState(null);

  const handleReiniciar = () => {
    if (Platform.OS !== 'web') Vibration.vibrate(10);
    setSintesis('');
    setConsejos('');
    setCierre('');
    setHeridas('');
    navigation.navigate('Portada');
  };

  const handleNuevoAnalisis = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://192.168.1.6:5000/analizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre1, version1, nombre2, version2 }),
      });

      const data = await response.json();
      setSintesis(data.sintesis || 'Análisis no disponible');
      setConsejos(data.consejos || 'Consejos no disponibles');
      setCierre(data.cierre || 'Cierre no disponible');
      setHeridas(data.heridas || 'Heridas no disponibles');
    } catch (error) {
      console.log('Error al analizar:', error);
    }
    setLoading(false);
  };

  const handleExplorarHeridas = (persona) => {
    setPersonaSeleccionada(persona);
    setModalVisible(true);
  };

  const handleSeleccionTipoHerida = (tipo) => {
    setModalVisible(false);
    navigation.navigate('Heridas', {
      persona: personaSeleccionada,
      enfoque: tipo,
      nombre1,
      nombre2,
      version1,
      version2,
    });
  };

  const sanitizeText = (text) => {
    return text
      .replace(/\*\*/g, '')
      .replace(/^[\-*•]\s+/gm, '')
      .replace(/[^\x00-\x7FÀ-ÿ\s.,;:¡!¿?"'()\[\]{}<>#@%&\w\n]/g, '')
      .trim();
  };

  const handleExportarPDF = async () => {
    const htmlContent = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #333;
              background-color: #f4fef8;
            }
            h1 {
              color: #7bc6a4;
              text-align: center;
              font-size: 24px;
              margin-bottom: 20px;
            }
            h2 {
              color: #444;
              margin-top: 24px;
              font-size: 18px;
            }
            p {
              margin-bottom: 12px;
              line-height: 1.6;
              font-size: 14px;
            }
            em {
              font-style: italic;
            }
          </style>
        </head>
        <body>
          <h1>Análisis del conflicto</h1>
          <p><strong>${nombre1}</strong> y <strong>${nombre2}</strong></p>

          <h2>Síntesis</h2>
          <p>${sanitizeText(sintesis).replace(/\n/g, '<br>')}</p>

          <h2>Consejos</h2>
          <p>${sanitizeText(consejos).replace(/\n/g, '<br>')}</p>

          <h2>Heridas emocionales activadas</h2>
          <p>${sanitizeText(heridas).replace(/\n/g, '<br>')}</p>

          <h2>Para llevar en el corazón</h2>
          <p><em>${sanitizeText(cierre).replace(/\n/g, '<br>')}</em></p>
        </body>
      </html>
    `;

    try {
      if (Platform.OS === 'web') {
        const html2pdf = await import('html2pdf.js');
        const element = document.createElement('div');
        element.innerHTML = htmlContent;
        html2pdf.default().from(element).save('resultado_conflicto.pdf');
      } else {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        await Sharing.shareAsync(uri);
      }
    } catch (error) {
      console.error('Error al exportar PDF:', error);
      alert('No se pudo exportar el PDF. Intenta nuevamente.');
    }
  };

  const renderFormattedBlock = (text, isItalic = false) => {
    return text.split(/\n+/g).map((block, idx) => {
      const trimmed = block.trim();
      const isBullet = /^[-–•]/.test(trimmed);
      return (
        <View key={idx} style={isBullet ? styles.bulletContainer : { marginBottom: 8 }}>
          {isBullet && (
            <Ionicons name="leaf-outline" size={18} color="#7bc6a4" style={{ marginRight: 8, marginTop: 3 }} />
          )}
          <ParsedText
            style={[isBullet ? styles.bulletText : styles.sectionText, isItalic && styles.italicText]}
            parse={[
              { pattern: /\*\*(.*?)\*\*/g, style: styles.boldText },
              { pattern: /__(.*?)__/g, style: styles.underlineText },
            ]}
          >
            {sanitizeText(trimmed)}
          </ParsedText>
        </View>
      );
    });
  };

  if (!sintesis && !consejos && !cierre) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7bc6a4" />
        <Text style={{ marginTop: 10 }}>Cargando análisis del conflicto...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleReiniciar} style={styles.backButton}>
        <Ionicons name="arrow-back" size={28} color="#7bc6a4" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.title}>Vamos a resolver esto juntos</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Síntesis del conflicto</Text>
            {renderFormattedBlock(sintesis)}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Consejos para resolverlo</Text>
            {renderFormattedBlock(consejos)}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Heridas emocionales activadas</Text>
            {renderFormattedBlock(heridas)}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Para llevar en el corazón</Text>
            {renderFormattedBlock(cierre, true)}
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#7bc6a4" />
          ) : (
            <View style={styles.buttonGroup}>
              <TouchableOpacity onPress={handleNuevoAnalisis} style={styles.button}>
                <Text style={styles.buttonText}>Nuevo análisis</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleReiniciar} style={[styles.button, styles.outlinedButton]}>
                <Text style={[styles.buttonText, { color: '#7bc6a4' }]}>Empezar de nuevo</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleExplorarHeridas('PersonaUno')} style={[styles.button, styles.outlinedButton]}>
                <Text style={[styles.buttonText, { color: '#7bc6a4' }]}>Explorar heridas de {nombre1}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleExplorarHeridas('PersonaDos')} style={[styles.button, styles.outlinedButton]}>
                <Text style={[styles.buttonText, { color: '#7bc6a4' }]}>Explorar heridas de {nombre2}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleExportarPDF} style={[styles.button, styles.outlinedButton]}>
                <Text style={[styles.buttonText, { color: '#7bc6a4' }]}>Exportar como PDF</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>¿Cómo quieres explorar estas heridas?</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => handleSeleccionTipoHerida('espiritual')}
            >
              <Text style={[styles.buttonText, { color: '#7bc6a4', fontSize: 14, textAlign: 'center' }]}>Visión energética y espiritual</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => handleSeleccionTipoHerida('psicologico')}
            >
              <Text style={[styles.buttonText, { color: '#7bc6a4', fontSize: 14, textAlign: 'center' }]}>Enfoque psicológico en pareja</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.button, { width: '100%' }]}>
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4fef8',
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f4fef8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 100,
    paddingBottom: 40,
    alignItems: 'center',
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#444',
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
  },
  boldText: {
    fontWeight: 'bold',
  },
  italicText: {
    fontStyle: 'italic',
  },
  underlineText: {
    textDecorationLine: 'underline',
  },
  bulletContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  buttonGroup: {
    marginTop: 20,
    gap: 12,
  },
  button: {
    backgroundColor: '#7bc6a4',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  outlinedButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#7bc6a4',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    width: '90%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
    color: '#444',
  },
  modalButton: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 25,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#7bc6a4',
    marginBottom: 12,
    alignItems: 'center',
  },
});

export default Resultado;






















import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View
} from 'react-native';
import ParsedText from 'react-native-parsed-text';

const Heridas = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { persona, enfoque, nombre1, nombre2, version1, version2 } = route.params || {};

  const [resultado, setResultado] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const obtenerHeridas = async () => {
      if (!persona || !enfoque || !nombre1 || !nombre2 || !version1 || !version2) {
        console.error('Faltan datos requeridos para la solicitud');
        setResultado('Faltan datos requeridos para generar el análisis.');
        setCargando(false);
        return;
      }

      try {
        const response = await fetch('http://192.168.1.6:5000/heridas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ persona, enfoque, nombre1, nombre2, version1, version2 }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Respuesta no OK del servidor:', errorData);
          setResultado(errorData.error || 'No se pudo generar el análisis');
        } else {
          const data = await response.json();
          setResultado(data.heridas || 'No se pudo generar el análisis');
        }
      } catch (error) {
        console.error('Error obteniendo heridas:', error);
        setResultado('Hubo un problema al generar el análisis. Intenta más tarde.');
      } finally {
        setCargando(false);
      }
    };

    obtenerHeridas();
  }, [persona, enfoque, nombre1, nombre2, version1, version2]);

  const handleVolver = () => {
    if (Platform.OS !== 'web') Vibration.vibrate(10);
    navigation.goBack();
  };

  const sanitizeText = (text) => {
    return text
      .replace(/\*\*/g, '')
      .replace(/^[\-*•]\s+/gm, '')
      .replace(/\b(?:briefly|entintes|suicidio)\b/gi, '')
      .replace(/[^\x00-\x7FÀ-ÿ\s.,;:¡!¿?"'()\[\]{}<>#@%&\w\n]/g, '') // Conserva saltos de línea
      .replace(/[ ]{2,}/g, ' ') // Sólo espacios repetidos, no \n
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
          <h1>Exploración de heridas</h1>
          <p><strong>${nombre1}</strong> y <strong>${nombre2}</strong></p>
          <p>${sanitizeText(resultado).replace(/\n/g, '<br>')}</p>
        </body>
      </html>
    `;

    try {
      if (Platform.OS === 'web') {
        const html2pdf = await import('html2pdf.js');
        const element = document.createElement('div');
        element.innerHTML = htmlContent;
        html2pdf.default().from(element).save('exploracion_heridas.pdf');
      } else {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        await Sharing.shareAsync(uri);
      }
    } catch (error) {
      console.error('Error generando o compartiendo PDF:', error);
      Alert.alert('Error', 'No se pudo generar o compartir el PDF.');
    }
  };

  const renderFormattedBlock = (text) => {
    return text.split(/\n+/g).map((block, idx) => {
      const trimmed = block.trim();
      const isBullet = /^[-–•]/.test(trimmed);
      return (
        <View key={idx} style={isBullet ? styles.bulletContainer : { marginBottom: 8 }}>
          {isBullet && (
            <Ionicons name="flower-outline" size={18} color="#7bc6a4" style={{ marginRight: 8, marginTop: 3 }} />
          )}
          <ParsedText
            style={[isBullet ? styles.bulletText : styles.sectionText]}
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

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleVolver} style={styles.backButton}>
        <Ionicons name="arrow-back" size={28} color="#7bc6a4" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.title}>Exploración de heridas</Text>
          {cargando ? (
            <ActivityIndicator size="large" color="#7bc6a4" />
          ) : (
            renderFormattedBlock(resultado)
          )}
          {!cargando && (
            <TouchableOpacity onPress={handleExportarPDF} style={[styles.button, styles.outlinedButton]}>
              <Text style={[styles.buttonText, { color: '#7bc6a4' }]}>Exportar como PDF</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4fef8',
    position: 'relative',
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#7bc6a4',
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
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
  boldText: {
    fontWeight: 'bold',
  },
  underlineText: {
    textDecorationLine: 'underline',
  },
  button: {
    backgroundColor: '#ffffff',
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 2,
    borderColor: '#7bc6a4',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  outlinedButton: {
    backgroundColor: '#ffffff',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Heridas;














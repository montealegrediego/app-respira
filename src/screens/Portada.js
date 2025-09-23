import { useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const Portada = () => {
  const navigation = useNavigation();
  const spinValues = useRef([...Array(5)].map(() => new Animated.Value(0))).current;
  const opacityValues = useRef([...Array(5)].map(() => new Animated.Value(0.2))).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const fadeLoop = useRef(new Animated.Value(0.3)).current;
  const soundRefs = useRef({ cuenco: null, respirar: null });

  useEffect(() => {
    if (Platform.OS !== 'web') {
      playSounds();
    } else {
      console.log('Sonido no soportado en web.');
    }
    animateSpirals();
    animateText();

    return () => {
      if (soundRefs.current.cuenco) soundRefs.current.cuenco.unloadAsync();
      if (soundRefs.current.respirar) soundRefs.current.respirar.unloadAsync();
    };
  }, []);

  const playSounds = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      const cuenco = new Audio.Sound();
      const respirar = new Audio.Sound();

      await cuenco.loadAsync(require('../../assets/sounds/Cuenco.mp3'));
      await respirar.loadAsync(require('../../assets/sounds/Respirar.mp3'));

      soundRefs.current = { cuenco, respirar };

      await cuenco.setVolumeAsync(1);
      await respirar.setVolumeAsync(1);

      await cuenco.playAsync();
      await respirar.playAsync();

      setTimeout(async () => {
        try {
          for (let vol = 1.0; vol >= 0; vol -= 0.1) {
            await cuenco.setVolumeAsync(vol);
            await new Promise((res) => setTimeout(res, 100));
          }
          await cuenco.stopAsync();
        } catch (fadeError) {
          console.log('Error desvaneciendo sonido del cuenco:', fadeError);
        }

        try {
          await respirar.stopAsync();
        } catch (e) {
          console.log('Error deteniendo sonido respirar:', e);
        }
      }, 10000);
    } catch (error) {
      console.log('Error reproduciendo sonidos', error);
    }
  };

  const animateSpirals = () => {
    spinValues.forEach((spinValue, i) => {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 40000 + i * 20000,
          useNativeDriver: true,
        })
      ).start();
    });

    opacityValues.forEach((opacityValue, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(opacityValue, { toValue: 0.5, duration: 4000, useNativeDriver: true }),
          Animated.timing(opacityValue, { toValue: 0.2, duration: 4000, useNativeDriver: true }),
        ])
      ).start();
    });
  };

  const animateText = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 3000,
      delay: 2000,
      useNativeDriver: true,
    }).start();
    

    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeLoop, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeLoop, {
          toValue: 0.3,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleStart = async () => {
    if (soundRefs.current.cuenco) await soundRefs.current.cuenco.stopAsync();
    if (soundRefs.current.respirar) await soundRefs.current.respirar.stopAsync();
    navigation.navigate('PersonaUno');
  };

  return (
    <View style={styles.container}>
      {spinValues.map((spin, i) => {
        const rotate = spin.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '360deg'],
        });

        return (
          <Animated.View
            key={i}
            style={[
              styles.spiral,
              {
                width: 160 + i * 80,
                height: 160 + i * 80,
                opacity: opacityValues[i],
                transform: [{ rotate }],
              },
            ]}
          />
        );
      })}

      <Text style={styles.title}>Respira</Text>

      <Animated.View style={[styles.subtitleContainer, { opacity: fadeAnim }]}>
        <Animated.Text style={[styles.subtitle, { opacity: fadeLoop }]}>
          Vamos a resolver esto juntos
        </Animated.Text>
      </Animated.View>

      <TouchableOpacity style={styles.button} onPress={handleStart} accessibilityRole="button">
        <Text style={styles.buttonText}>Comenzar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  spiral: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(123, 198, 164, 0.3)',
    borderRadius: 9999,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#7bc6a4',
    zIndex: 1,
  },
  subtitleContainer: {
    marginTop: 10,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  subtitle: {
    fontSize: 18,
    color: '#888',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    backgroundColor: '#7bc6a4',
    borderRadius: 25,
    marginTop: 40,
    zIndex: 1,
  },
  buttonText: {
    fontSize: 18,
    color: '#ffffff',
  },
});

export default Portada;










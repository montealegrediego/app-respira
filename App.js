import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ConflictoProvider } from './src/context/ConflictoContext';
import Heridas from './src/screens/Heridas';
import PersonaDos from './src/screens/PersonaDos';
import PersonaUno from './src/screens/PersonaUno';
import Portada from './src/screens/Portada';
import Resultado from './src/screens/Resultado';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <ConflictoProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Portada" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Portada" component={Portada} />
          <Stack.Screen name="PersonaUno" component={PersonaUno} />
          <Stack.Screen name="PersonaDos" component={PersonaDos} />
          <Stack.Screen name="Resultado" component={Resultado} />
          <Stack.Screen name="Heridas" component={Heridas} />
        </Stack.Navigator>
      </NavigationContainer>
    </ConflictoProvider>
  );
}








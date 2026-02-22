import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import TabNavigator from './TabNavigator';
import LoginScreen from '../screens/LoginScreen';
import TalhaoScreen from '../screens/TalhaoScreen';
import ViewDataScreen from '../screens/ViewDataScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type RootStackParamList = {
  Login: undefined;
  App: undefined;
  Talhao: undefined;
  ViewData: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { token } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {token ? (
          <>
            <Stack.Screen name="App" component={TabNavigator} />
            <Stack.Screen 
              name="Talhao" 
              component={TalhaoScreen}
              options={{ 
                headerShown: true,
                title: 'Talhões',
                headerBackTitle: 'Voltar',
              }}
            />
            <Stack.Screen 
              name="ViewData" 
              component={ViewDataScreen}
              options={{ 
                headerShown: false,
              }}
            />
            <Stack.Screen 
              name="Profile" 
              component={ProfileScreen}
              options={{ 
                headerShown: true,
                title: 'Meu Perfil',
                headerBackTitle: 'Voltar',
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
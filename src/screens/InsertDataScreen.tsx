import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TabParamList } from '../navigation/TabNavigator';

type NavigationProp = BottomTabNavigationProp<TabParamList>;

interface MenuOption {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  backgroundColor: string;
  screen?: keyof TabParamList;
  onPress?: () => void;
}

export default function InsertDataScreen() {
  const navigation = useNavigation<NavigationProp>();

  const menuOptions: MenuOption[] = [
    {
      id: 'chuva',
      title: 'Chuva',
      subtitle: 'Registrar precipitação',
      icon: 'water',
      iconColor: '#FFFFFF',
      backgroundColor: '#B39DDB',
      screen: 'History',
      onPress: () => {
        // Navegar para History (o usuário pode criar nova medição lá)
        navigation.navigate('History');
      },
    },
    {
      id: 'pluviometro',
      title: 'Pluviômetro',
      subtitle: 'Cadastrar equipamentos',
      icon: 'speedometer-outline',
      iconColor: '#FFFFFF',
      backgroundColor: '#81C784',
      screen: 'Settings',
      onPress: () => {
        navigation.navigate('Settings');
      },
    },
    {
      id: 'talhao',
      title: 'Talhão',
      subtitle: 'Cadastrar propriedades',
      icon: 'map-outline',
      iconColor: '#FFFFFF',
      backgroundColor: '#FFD54F',
      onPress: () => {
        // Navegar para a tela de Talhões via stack navigator pai
        const parent = navigation.getParent();
        if (parent) {
          (parent as any).navigate('Talhao');
        }
      },
    },
    {
      id: 'pessoas',
      title: 'Pessoas',
      subtitle: 'Gerenciar usuários (Admin)',
      icon: 'people-outline',
      iconColor: '#FFFFFF',
      backgroundColor: '#BA68C8',
      onPress: () => {
        // TODO: Implementar tela de Gerenciamento de Usuários
        alert('Funcionalidade de Gerenciamento de Usuários em desenvolvimento');
      },
    },
  ];

  const handlePress = (option: MenuOption) => {
    if (option.onPress) {
      option.onPress();
    } else if (option.screen) {
      navigation.navigate(option.screen);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inserir Dados</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {menuOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.menuCard}
            onPress={() => handlePress(option)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: option.backgroundColor },
              ]}
            >
              <Ionicons
                name={option.icon}
                size={32}
                color={option.iconColor}
              />
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.cardTitle}>{option.title}</Text>
              <Text style={styles.cardSubtitle}>{option.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
  },
});

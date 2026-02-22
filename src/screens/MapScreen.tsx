import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as Location from 'expo-location';
import { mapaAPI, DadosMapa } from '../services/api';
import DateTimePicker from '@react-native-community/datetimepicker';

const REGIAO_PADRAO: Region = {
  latitude: -23.5505,
  longitude: -46.6333,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function MapScreen() {
  const [dados, setDados] = useState<DadosMapa[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataFiltro, setDataFiltro] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [region, setRegion] = useState<Region>(REGIAO_PADRAO);
  const [localizacaoUsuario, setLocalizacaoUsuario] = useState<{ latitude: number; longitude: number } | null>(null);
  const [erroLocalizacao, setErroLocalizacao] = useState<string | null>(null);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    obterLocalizacaoECarregar();
  }, []);

  useEffect(() => {
    carregarDados();
  }, [dataFiltro]);

  const obterLocalizacaoECarregar = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErroLocalizacao('Permissão de localização negada. O mapa usará a região padrão.');
        carregarDados();
        return;
      }
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = location.coords;
      setLocalizacaoUsuario({ latitude, longitude });
      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      });
    } catch (e) {
      setErroLocalizacao('Não foi possível obter sua localização.');
    } finally {
      await carregarDados();
    }
  };

  const carregarDados = async () => {
    try {
      setLoading(true);
      const dataFormatada = dataFiltro ? format(dataFiltro, 'yyyy-MM-dd') : undefined;
      const dadosMapa = await mapaAPI.obterDados(dataFormatada);
      setDados(dadosMapa);

      if (dadosMapa.length > 0) {
        const comCoords = dadosMapa.filter((item) => item.latitude != null && item.longitude != null);
        if (comCoords.length > 0) {
          const lats = comCoords.map((i) => i.latitude!);
          const lngs = comCoords.map((i) => i.longitude!);
          const latMin = Math.min(...lats);
          const latMax = Math.max(...lats);
          const lngMin = Math.min(...lngs);
          const lngMax = Math.max(...lngs);
          const centerLat = (latMin + latMax) / 2;
          const centerLng = (lngMin + lngMax) / 2;
          const deltaLat = Math.max(0.02, (latMax - latMin) * 1.4);
          const deltaLng = Math.max(0.02, (lngMax - lngMin) * 1.4);
          setRegion((prev) => ({
            ...prev,
            latitude: centerLat,
            longitude: centerLng,
            latitudeDelta: deltaLat,
            longitudeDelta: deltaLng,
          }));
        }
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Erro ao carregar dados do mapa';
      if (!errorMessage.includes('Sessão expirada')) {
        Alert.alert('Erro', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const obterCorPorChuva = (chuvaMm: number): string => {
    if (chuvaMm === 0) return 'red';
    if (chuvaMm < 5) return 'green';
    if (chuvaMm < 20) return 'gold';
    return 'orange';
  };

  const obterDescricaoChuva = (chuvaMm: number): string => {
    if (chuvaMm === 0) return 'Sem chuva';
    if (chuvaMm < 5) return 'Pouca chuva';
    if (chuvaMm < 20) return 'Chuva moderada';
    return 'Muita chuva';
  };

  const irParaMinhaLocalizacao = () => {
    if (localizacaoUsuario && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: localizacaoUsuario.latitude,
        longitude: localizacaoUsuario.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 500);
    } else {
      Alert.alert(
        'Localização',
        'Não foi possível obter sua localização. Verifique se o GPS está ativado e a permissão concedida.'
      );
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (event.type === 'set' && selectedDate) {
      setDataFiltro(selectedDate);
    }
  };

  const limparFiltro = () => {
    setDataFiltro(null);
  };

  if (loading && dados.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mapa de Chuva</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0a6cff" />
          <Text style={styles.loadingText}>Carregando mapa...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mapa de Chuva</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar" size={20} color="#0a6cff" />
            <Text style={styles.filterButtonText}>
              {dataFiltro ? format(dataFiltro, 'dd/MM/yyyy') : 'Filtrar Data'}
            </Text>
          </TouchableOpacity>
          {dataFiltro && (
            <TouchableOpacity style={styles.clearButton} onPress={limparFiltro}>
              <Ionicons name="close-circle" size={20} color="#ff4444" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.refreshButton} onPress={carregarDados}>
            <Ionicons name="refresh" size={20} color="#0a6cff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#FF0000' }]} />
          <Text style={styles.legendText}>Sem chuva (0mm)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#90EE90' }]} />
          <Text style={styles.legendText}>Leve (&lt;5mm)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#FFD700' }]} />
          <Text style={styles.legendText}>Moderada (5-20mm)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#FF8C00' }]} />
          <Text style={styles.legendText}>Forte (&gt;20mm)</Text>
        </View>
      </View>

      <MapView
        ref={mapRef}
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        mapType="hybrid"
        showsUserLocation={true}
        showsMyLocationButton={false}
        loadingEnabled
      >
        {dados
          .filter((item) => item.latitude != null && item.longitude != null)
          .map((item, index) => (
            <Marker
              key={`${item.pluviometro_id}-${item.medicao_id ?? index}`}
              coordinate={{
                latitude: item.latitude!,
                longitude: item.longitude!,
              }}
              title={item.pluviometro_nome}
              description={
                `${item.data ? format(parseISO(item.data), "dd/MM/yyyy", { locale: ptBR }) : '—'} • ${item.chuva_mm.toFixed(1)} mm • ${obterDescricaoChuva(item.chuva_mm)}`
              }
              pinColor={obterCorPorChuva(item.chuva_mm)}
            />
          ))}
      </MapView>

      <TouchableOpacity
        style={styles.fabLocalizacao}
        onPress={irParaMinhaLocalizacao}
        activeOpacity={0.8}
      >
        <Ionicons name="locate" size={28} color="#fff" />
      </TouchableOpacity>

      {erroLocalizacao && (
        <View style={styles.bannerErro}>
          <Ionicons name="warning-outline" size={18} color="#856404" />
          <Text style={styles.bannerErroText}>{erroLocalizacao}</Text>
        </View>
      )}

      {dados.length === 0 && (
        <View style={styles.emptyContainer} pointerEvents="none">
          <Ionicons name="map-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>
            {dataFiltro
              ? 'Nenhuma medição encontrada para esta data'
              : 'Nenhum pluviômetro com coordenadas cadastradas'}
          </Text>
          <Text style={styles.emptySubtext}>
            {dataFiltro
              ? 'Tente selecionar outra data ou limpar o filtro'
              : 'Cadastre pluviômetros com coordenadas GPS para visualizá-los no mapa'}
          </Text>
        </View>
      )}

      {showDatePicker && (
        <DateTimePicker
          value={dataFiltro || new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    paddingTop: Platform.OS === 'android' ? 16 : 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#0a6cff',
    fontWeight: '500',
  },
  clearButton: { padding: 4 },
  refreshButton: { padding: 4 },
  legend: {
    backgroundColor: '#fff',
    padding: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    gap: 6,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  map: {
    flex: 1,
    width: '100%',
  },
  fabLocalizacao: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0a6cff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  bannerErro: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 140 : 200,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff3cd',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  bannerErroText: {
    flex: 1,
    fontSize: 12,
    color: '#856404',
  },
  emptyContainer: {
    position: 'absolute',
    top: '38%',
    left: '10%',
    right: '10%',
    alignItems: 'center',
    width: '80%',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

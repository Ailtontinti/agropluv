import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { dashboardAPI, DashboardData } from '../services/api';

const { width } = Dimensions.get('window');
const CHART_HEIGHT = 200;
const MAX_CHART_VALUE = 60;

export default function DashboardScreen() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [periodoGrafico, setPeriodoGrafico] = useState<'30dias' | 'semana'>('30dias');

  const fetchData = async () => {
    try {
      const dados = await dashboardAPI.obter();
      setData(dados);
    } catch (error: any) {
      console.error("Erro na busca:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0a6cff" />
        <Text style={styles.loadingText}>Carregando dados...</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={50} color="#ccc" />
        <Text style={styles.errorText}>Nenhum dado encontrado.</Text>
      </View>
    );
  }

  // Calcular alertas (chuva > 50mm em 24h)
  const alertas = data.chuvaDiaria >= 50 ? [{
    mensagem: `Acumulado de ${data.chuvaDiaria.toFixed(0)} mm em 24h`,
  }] : [];

  // Dados do gráfico
  let dadosGrafico;
  if (periodoGrafico === '30dias') {
    dadosGrafico = data.chuvaMediaPorDia.slice(0, 30).reverse();
  } else {
    // Para semana: garantir que mostre exatamente os últimos 7 dias
    const hoje = new Date();
    const ultimos7Dias: Array<{ data: string; media: number; qtdPluviometros: number }> = [];
    
    // Criar um mapa dos dados existentes para busca rápida
    const dadosMap = new Map<string, { data: string; media: number; qtdPluviometros: number }>();
    data.chuvaMediaPorDia.forEach(item => {
      dadosMap.set(item.data, item);
    });
    
    // Gerar os últimos 7 dias (do mais antigo para o mais recente)
    for (let i = 6; i >= 0; i--) {
      const dataDia = subDays(hoje, i);
      const dataStr = format(dataDia, 'yyyy-MM-dd');
      const dadosExistentes = dadosMap.get(dataStr);
      
      ultimos7Dias.push({
        data: dataStr,
        media: dadosExistentes?.media || 0,
        qtdPluviometros: dadosExistentes?.qtdPluviometros || 0
      });
    }
    
    dadosGrafico = ultimos7Dias;
  }

  // Calcular valor máximo para escala do gráfico
  const maxValorGrafico = dadosGrafico.length > 0
    ? Math.max(...dadosGrafico.map(d => d.media), MAX_CHART_VALUE)
    : MAX_CHART_VALUE;

  // Previsão do tempo (mock - você pode integrar com API de previsão depois)
  const previsao = [
    { dia: 'Seg', icon: 'sunny', chuva: false },
    { dia: 'Ter', icon: 'partly-sunny', chuva: false },
    { dia: 'Qua', icon: 'rainy', chuva: true },
    { dia: 'Quí', icon: 'rainy', chuva: true },
    { dia: 'Sex', icon: 'partly-sunny', chuva: false },
  ];

  // Função para obter ícone do tempo
  const getWeatherIcon = (icon: string) => {
    switch (icon) {
      case 'sunny': return 'sunny';
      case 'partly-sunny': return 'partly-sunny';
      case 'rainy': return 'rainy';
      default: return 'cloud';
    }
  };

  // Função para determinar cor da intensidade de chuva
  const getIntensidadeColor = (valor: number) => {
    if (valor < 10) return '#90EE90'; // Leve - verde claro
    if (valor < 25) return '#FFD700'; // Moderada - amarelo
    return '#FF8C00'; // Forte - laranja
  };

  // Obter maior valor de chuva para o mapa
  const maxChuva = data.chuvaMediaPorDia.length > 0
    ? Math.max(...data.chuvaMediaPorDia.map(d => d.media))
    : 0;

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Monitoramento Pluviométrico</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={28} color="#0a6cff" />
          {alertas.length > 0 && <View style={styles.notificationBadge} />}
        </TouchableOpacity>
      </View>

      {/* Mapa de Intensidade de Chuva */}
      <View style={styles.mapCard}>
        <View style={styles.mapContainer}>
          {/* Simulação de mapa com regiões coloridas */}
          <View style={styles.mapArea}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View 
                key={i} 
                style={[
                  styles.mapRegion, 
                  { 
                    backgroundColor: getIntensidadeColor(maxChuva * (0.5 + i * 0.15)),
                    flex: 1 
                  }
                ]} 
              />
            ))}
          </View>
          
          {/* Marcador */}
          <View style={styles.marker}>
            <View style={styles.markerDot} />
          </View>

          {/* Legenda */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#90EE90' }]} />
              <Text style={styles.legendText}>Leve</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FFD700' }]} />
              <Text style={styles.legendText}>Moderada</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FF8C00' }]} />
              <Text style={styles.legendText}>Forte</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Resumo */}
      <View style={styles.resumoCard}>
        <Text style={styles.resumoTitle}>Resumo</Text>
        <View style={styles.resumoGrid}>
          <View style={styles.resumoItem}>
            <Text style={styles.resumoValue}>{data.chuvaDiaria.toFixed(0)} mm</Text>
            <Text style={styles.resumoLabel}>Chuva diária</Text>
          </View>
          <View style={styles.resumoItem}>
            <Text style={styles.resumoValue}>{data.totalSemanal.toFixed(0)} mm</Text>
            <Text style={styles.resumoLabel}>Chuva semanal</Text>
          </View>
          <View style={styles.resumoItem}>
            <Text style={styles.resumoValue}>{data.totalMensal.toFixed(0)} mm</Text>
            <Text style={styles.resumoLabel}>Chuva mensal</Text>
          </View>
        </View>
      </View>

      {/* Histórico de Chuvas */}
      <View style={styles.historicoCard}>
        <View style={styles.historicoHeader}>
          <View>
            <Text style={styles.historicoTitle}>Histórico de chuvas</Text>
            <Text style={styles.historicoSubtitle}>
              {periodoGrafico === '30dias' ? 'Últimos 30 dias' : 'Últimos 7 dias'}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => setPeriodoGrafico(periodoGrafico === '30dias' ? 'semana' : '30dias')}
          >
            <Text style={styles.dropdownText}>
              {periodoGrafico === '30dias' ? '7 dias' : '30 dias'} ▾
            </Text>
          </TouchableOpacity>
        </View>

        {/* Gráfico de Barras */}
        <View style={styles.chartContainer}>
          <View style={styles.chart}>
            {/* Eixo Y */}
            <View style={styles.yAxis}>
              {[maxValorGrafico, maxValorGrafico * 0.67, maxValorGrafico * 0.33, 0].map((value) => (
                <Text key={value} style={styles.yAxisLabel}>{Math.round(value)}</Text>
              ))}
            </View>

            {/* Barras com scroll horizontal */}
            <View style={styles.barsWrapper}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.barsScrollContent}
              >
                <View style={styles.barsContainer}>
                  {dadosGrafico.map((item, index) => {
                    const altura = Math.min((item.media / maxValorGrafico) * CHART_HEIGHT, CHART_HEIGHT);
                    const dataFormatada = format(parseISO(item.data), 'dd/MM');
                    const diaSemana = format(parseISO(item.data), 'EEE', { locale: ptBR });
                    const corBarra = getIntensidadeColor(item.media);
                    
                    return (
                      <TouchableOpacity 
                        key={index} 
                        style={styles.barWrapper}
                        activeOpacity={0.7}
                      >
                        <View style={styles.barContainer}>
                          {/* Valor acima da barra */}
                          {item.media > 0 && (
                            <View style={styles.barValueContainer}>
                              <Text style={styles.barValue}>{item.media.toFixed(1)}</Text>
                              <Text style={styles.barValueUnit}>mm</Text>
                            </View>
                          )}
                          
                          {/* Barra */}
                          <View 
                            style={[
                              styles.bar, 
                              { 
                                height: Math.max(altura, 2),
                                backgroundColor: corBarra
                              }
                            ]} 
                          />
                        </View>
                        
                        {/* Labels do eixo X */}
                        <View style={styles.xAxisLabels}>
                          <Text style={styles.xAxisLabel}>{dataFormatada}</Text>
                          <Text style={styles.xAxisLabelDay}>{diaSemana}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </View>
          
          {/* Informação adicional */}
          {dadosGrafico.length > 0 && (
            <View style={styles.chartInfo}>
              <Text style={styles.chartInfoText}>
                Total no período: {dadosGrafico.reduce((sum, item) => sum + item.media, 0).toFixed(1)} mm
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Alertas */}
      {alertas.length > 0 && (
        <View style={styles.alertasCard}>
          <Text style={styles.alertasTitle}>Alertas</Text>
          {alertas.map((alerta, index) => (
            <View key={index} style={styles.alertaItem}>
              <Ionicons name="warning" size={20} color="#F44336" />
              <Text style={styles.alertaText}>{alerta.mensagem}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Previsão */}
      <View style={styles.previsaoCard}>
        <Text style={styles.previsaoTitle}>Previsão</Text>
        <View style={styles.previsaoGrid}>
          {previsao.map((item, index) => (
            <View key={index} style={styles.previsaoItem}>
              <Ionicons 
                name={getWeatherIcon(item.icon)} 
                size={32} 
                color={item.chuva ? "#2196F3" : "#FFA500"} 
              />
              <Text style={styles.previsaoDia}>{item.dia}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  content: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFF',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  notificationButton: {
    position: 'relative',
    padding: 4,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F44336',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  mapCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mapContainer: {
    height: 200,
    position: 'relative',
  },
  mapArea: {
    flexDirection: 'row',
    height: 150,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mapRegion: {
    height: '100%',
  },
  marker: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -10 }, { translateY: -10 }],
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0a6cff',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  resumoCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resumoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  resumoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  resumoItem: {
    alignItems: 'center',
  },
  resumoValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  resumoLabel: {
    fontSize: 12,
    color: '#666',
  },
  historicoCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  historicoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  historicoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  historicoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  dropdown: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
  },
  chartContainer: {
    marginTop: 8,
  },
  chart: {
    flexDirection: 'row',
    height: CHART_HEIGHT + 80,
  },
  yAxis: {
    justifyContent: 'space-between',
    paddingRight: 8,
    height: CHART_HEIGHT,
    paddingTop: 4,
    minWidth: 35,
  },
  yAxisLabel: {
    fontSize: 10,
    color: '#999',
    fontWeight: '500',
  },
  barsWrapper: {
    flex: 1,
    height: CHART_HEIGHT + 60,
  },
  barsScrollContent: {
    paddingRight: 16,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: CHART_HEIGHT,
    gap: 8,
    paddingLeft: 8,
  },
  barWrapper: {
    alignItems: 'center',
    height: CHART_HEIGHT + 60,
    minWidth: 50,
    maxWidth: 60,
  },
  barContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
    position: 'relative',
  },
  barValueContainer: {
    position: 'absolute',
    top: -25,
    alignItems: 'center',
    zIndex: 1,
  },
  barValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  barValueUnit: {
    fontSize: 8,
    color: '#666',
  },
  bar: {
    width: '80%',
    borderRadius: 4,
    minHeight: 2,
    marginTop: 4,
  },
  xAxisLabels: {
    alignItems: 'center',
    marginTop: 4,
    width: '100%',
  },
  xAxisLabel: {
    fontSize: 9,
    color: '#666',
    fontWeight: '500',
  },
  xAxisLabelDay: {
    fontSize: 8,
    color: '#999',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  chartInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'center',
  },
  chartInfoText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  alertasCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  alertasTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  alertaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertaText: {
    fontSize: 14,
    color: '#F44336',
    flex: 1,
  },
  previsaoCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  previsaoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  previsaoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  previsaoItem: {
    alignItems: 'center',
    gap: 8,
  },
  previsaoDia: {
    fontSize: 12,
    color: '#666',
  },
});

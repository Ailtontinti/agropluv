import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Share,
  Platform,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parseISO, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { medicaoAPI, pluviometroAPI, Medicao, Pluviometro } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = 16;
const CHART_HEIGHT = 140;

type PeriodoPreset = 'mes' | 'semana' | '30dias' | 'personalizado';

export default function ReportsScreen() {
  const [loading, setLoading] = useState(false);
  const [pluviometros, setPluviometros] = useState<Pluviometro[]>([]);
  const [medicoes, setMedicoes] = useState<Medicao[]>([]);
  const [periodoPreset, setPeriodoPreset] = useState<PeriodoPreset>('mes');
  const [dataInicio, setDataInicio] = useState<Date>(() => startOfMonth(new Date()));
  const [dataFim, setDataFim] = useState<Date>(() => endOfMonth(new Date()));
  const [pluviometroId, setPluviometroId] = useState<string>('');
  const [showPickerInicio, setShowPickerInicio] = useState(false);
  const [showPickerFim, setShowPickerFim] = useState(false);
  const [showPluvModal, setShowPluvModal] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    pluviometroAPI.listar().then(setPluviometros).catch(() => {});
  }, []);

  const aplicarPreset = (preset: PeriodoPreset) => {
    const hoje = new Date();
    setPeriodoPreset(preset);
    if (preset === 'mes') {
      setDataInicio(startOfMonth(hoje));
      setDataFim(endOfMonth(hoje));
    } else if (preset === 'semana') {
      setDataInicio(startOfWeek(hoje, { weekStartsOn: 0 }));
      setDataFim(endOfWeek(hoje, { weekStartsOn: 0 }));
    } else if (preset === '30dias') {
      setDataFim(hoje);
      setDataInicio(subDays(hoje, 30));
    }
  };

  const buscarDados = async () => {
    try {
      setLoading(true);
      setHasSearched(true);
      const filtros: { data_inicio?: string; data_fim?: string; pluviometro_id?: number } = {
        data_inicio: format(dataInicio, 'yyyy-MM-dd'),
        data_fim: format(dataFim, 'yyyy-MM-dd'),
      };
      if (pluviometroId) filtros.pluviometro_id = parseInt(pluviometroId);
      const dados = await medicaoAPI.listar(filtros);
      setMedicoes(dados);
    } catch (e: any) {
      if (!e?.message?.includes('Sessão expirada')) {
        Alert.alert('Erro', e?.message || 'Erro ao carregar dados.');
      }
    } finally {
      setLoading(false);
    }
  };

  const resumoPorDia = (): Array<{ data: string; total: number; qtd: number }> => {
    const map = new Map<string, { total: number; qtd: number }>();
    medicoes.forEach((m) => {
      const cur = map.get(m.data) || { total: 0, qtd: 0 };
      cur.total += m.chuva_mm;
      cur.qtd += 1;
      map.set(m.data, cur);
    });
    return Array.from(map.entries())
      .map(([data, v]) => ({ data, total: v.total, qtd: v.qtd }))
      .sort((a, b) => a.data.localeCompare(b.data));
  };

  const resumoPorPluviometro = (): Array<{ nome: string; total: number; qtd: number }> => {
    const map = new Map<string, { total: number; qtd: number }>();
    medicoes.forEach((m) => {
      const nome = m.pluviometro_nome || `Pluviômetro ${m.pluviometro_id}`;
      const cur = map.get(nome) || { total: 0, qtd: 0 };
      cur.total += m.chuva_mm;
      cur.qtd += 1;
      map.set(nome, cur);
    });
    return Array.from(map.entries())
      .map(([nome, v]) => ({ nome, total: v.total, qtd: v.qtd }))
      .sort((a, b) => b.total - a.total);
  };

  const totalGeral = medicoes.reduce((s, m) => s + m.chuva_mm, 0);
  const dias = resumoPorDia();
  const porPluv = resumoPorPluviometro();

  // Estatísticas para os 6 cards
  const mediaPorRegistro = medicoes.length > 0 ? totalGeral / medicoes.length : 0;
  const diasComChuva = dias.length;
  const maximo = medicoes.length > 0 ? Math.max(...medicoes.map((m) => m.chuva_mm)) : 0;
  const minimo = medicoes.length > 0 ? Math.min(...medicoes.map((m) => m.chuva_mm)) : 0;
  const mediaDiaria = dias.length > 0 ? totalGeral / dias.length : 0;

  // Dados para gráfico diário (ordenados por data)
  const dadosGraficoDiario = dias;
  const maxValorDiario = dadosGraficoDiario.length > 0 ? Math.max(...dadosGraficoDiario.map((d) => d.total), 1) : 1;
  // Acumulado por dia (soma acumulada)
  const dadosAcumulado = (() => {
    let acc = 0;
    return dadosGraficoDiario.map((d) => {
      acc += d.total;
      return { data: d.data, acumulado: acc };
    });
  })();
  const maxAcumulado = dadosAcumulado.length > 0 ? Math.max(...dadosAcumulado.map((d) => d.acumulado), 1) : 1;

  const exportarRelatorio = async () => {
    const ini = format(dataInicio, 'dd/MM/yyyy', { locale: ptBR });
    const fim = format(dataFim, 'dd/MM/yyyy', { locale: ptBR });
    let texto = `Relatório de Chuva - AgroPluvi\nAnálise estatística e relatórios técnicos\nPeríodo: ${ini} a ${fim}\n\n`;
    texto += `Total Acumulado: ${totalGeral.toFixed(1)} mm\n`;
    texto += `Média por Registro: ${mediaPorRegistro.toFixed(1)} mm\n`;
    texto += `Dias com Chuva: ${diasComChuva} dias\n`;
    texto += `Máximo: ${maximo.toFixed(1)} mm | Mínimo: ${minimo.toFixed(1)} mm | Média Diária: ${mediaDiaria.toFixed(1)} mm\n\n`;
    texto += '--- Por pluviômetro ---\n';
    porPluv.forEach((p) => {
      texto += `${p.nome}: ${p.total.toFixed(1)} mm (${p.qtd} registro(s))\n`;
    });
    try {
      await Share.share({
        message: texto,
        title: 'Relatório AgroPluvi',
        ...(Platform.OS === 'android' && { dialogTitle: 'Exportar relatório' }),
      });
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Relatórios</Text>
          <Text style={styles.subtitle}>Análise estatística e relatórios técnicos</Text>
        </View>

        {/* Filtros: Período */}
        <View style={styles.filtersCard}>
          <Text style={styles.filterLabel}>Período</Text>
          <View style={styles.presetRow}>
            {(['mes', 'semana', '30dias'] as const).map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.presetBtn, periodoPreset === p && styles.presetBtnActive]}
                onPress={() => aplicarPreset(p)}
              >
                <Text style={[styles.presetBtnText, periodoPreset === p && styles.presetBtnTextActive]}>
                  {p === 'mes' ? 'Mês atual' : p === 'semana' ? 'Semana' : '30 dias'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.dateRow}>
            <View style={styles.dateBlock}>
              <Text style={styles.dateLabel}>Início</Text>
              <TouchableOpacity style={styles.dateButton} onPress={() => setShowPickerInicio(true)}>
                <Text style={styles.dateButtonText}>{format(dataInicio, 'dd/MM/yyyy', { locale: ptBR })}</Text>
                <Ionicons name="calendar-outline" size={18} color="#666" />
              </TouchableOpacity>
            </View>
            <View style={styles.dateBlock}>
              <Text style={styles.dateLabel}>Fim</Text>
              <TouchableOpacity style={styles.dateButton} onPress={() => setShowPickerFim(true)}>
                <Text style={styles.dateButtonText}>{format(dataFim, 'dd/MM/yyyy', { locale: ptBR })}</Text>
                <Ionicons name="calendar-outline" size={18} color="#666" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.filterRow}>
            <Text style={styles.dateLabel}>Pluviômetro</Text>
            <TouchableOpacity style={styles.pickerButton} onPress={() => setShowPluvModal(true)}>
              <Text style={styles.pickerButtonText} numberOfLines={1}>
                {pluviometroId ? pluviometros.find((p) => p.id.toString() === pluviometroId)?.nome || 'Todos' : 'Todos'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.btnAtualizar} onPress={buscarDados} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.btnAtualizarText}>Atualizar</Text>}
          </TouchableOpacity>
        </View>

        {showPickerInicio && (
          <DateTimePicker
            value={dataInicio}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_, d) => {
              if (d) setDataInicio(d);
              setShowPickerInicio(Platform.OS === 'ios');
            }}
          />
        )}
        {showPickerFim && (
          <DateTimePicker
            value={dataFim}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_, d) => {
              if (d) setDataFim(d);
              setShowPickerFim(Platform.OS === 'ios');
            }}
          />
        )}

        <Modal visible={showPluvModal} transparent animationType="slide">
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPluvModal(false)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Pluviômetro</Text>
              <FlatList
                data={[{ id: 0, nome: 'Todos' }, ...pluviometros]}
                keyExtractor={(item) => (item.id ? String(item.id) : '0')}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => {
                      setPluviometroId(item.id ? String(item.id) : '');
                      setShowPluvModal(false);
                    }}
                  >
                    <Text style={styles.modalItemText}>{item.nome}</Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowPluvModal(false)}>
                <Text style={styles.modalCancelText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {medicoes.length > 0 && (
          <>
            {/* Botão Exportar (destaque roxo) */}
            <TouchableOpacity style={styles.btnExportar} onPress={exportarRelatorio}>
              <Ionicons name="download-outline" size={22} color="#fff" />
              <Text style={styles.btnExportarText}>Exportar relatório</Text>
            </TouchableOpacity>

            {/* Análise Estatística */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionBanner}>
                <Ionicons name="stats-chart" size={20} color="#fff" />
                <Text style={styles.sectionBannerTitle}>Análise Estatística</Text>
              </View>
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, styles.statCardGreen]}>
                  <Text style={styles.statValue}>{totalGeral.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Total Acumulado (mm)</Text>
                </View>
                <View style={[styles.statCard, styles.statCardGreenLight]}>
                  <Text style={styles.statValue}>{mediaPorRegistro.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Média por Registro (mm)</Text>
                </View>
                <View style={[styles.statCard, styles.statCardYellow]}>
                  <Text style={styles.statValue}>{diasComChuva}</Text>
                  <Text style={styles.statLabel}>Dias com Chuva</Text>
                </View>
                <View style={[styles.statCard, styles.statCardGreenLight]}>
                  <Text style={styles.statValue}>{maximo.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Máximo (mm)</Text>
                </View>
                <View style={[styles.statCard, styles.statCardPink]}>
                  <Text style={styles.statValue}>{minimo.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Mínimo (mm)</Text>
                </View>
                <View style={[styles.statCard, styles.statCardBlue]}>
                  <Text style={styles.statValue}>{mediaDiaria.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>Média Diária (mm)</Text>
                </View>
              </View>
            </View>

            {/* Por Pluviômetro */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Por Pluviômetro</Text>
              {porPluv.map((p, idx) => (
                <View key={p.nome} style={styles.pluvRow}>
                  <Text style={styles.pluvIndex}>{idx + 1}.</Text>
                  <Text style={styles.pluvNome} numberOfLines={1}>{p.nome}</Text>
                  <Text style={styles.pluvValue}>{p.total.toFixed(1)} mm</Text>
                  <Text style={styles.pluvRegistros}>({p.qtd} registro{p.qtd !== 1 ? 's' : ''})</Text>
                </View>
              ))}
            </View>

            {/* Gráfico Precipitação Diária */}
            <View style={styles.sectionCard}>
              <Text style={styles.chartTitle}>Precipitação Diária</Text>
              <View style={styles.chartContainer}>
                <View style={styles.chartYAxis}>
                  {[maxValorDiario, maxValorDiario * 0.5, 0].map((v, i) => (
                    <Text key={i} style={styles.chartYLabel}>{Math.round(v)}</Text>
                  ))}
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartScroll}>
                  <View style={styles.chartBars}>
                    {dadosGraficoDiario.map((d, i) => {
                      const h = Math.max((d.total / maxValorDiario) * (CHART_HEIGHT - 20), 2);
                      return (
                        <View key={d.data} style={styles.barWrapper}>
                          <View style={[styles.barDiaria, { height: h }]} />
                          <Text style={styles.barLabel} numberOfLines={1}>{format(parseISO(d.data), 'dd/MM', { locale: ptBR })}</Text>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            </View>

            {/* Gráfico Acumulado no Período */}
            <View style={styles.sectionCard}>
              <Text style={styles.chartTitle}>Acumulado no Período</Text>
              <View style={styles.chartContainer}>
                <View style={styles.chartYAxis}>
                  {[maxAcumulado, maxAcumulado * 0.5, 0].map((v, i) => (
                    <Text key={i} style={styles.chartYLabel}>{Math.round(v)}</Text>
                  ))}
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartScroll}>
                  <View style={styles.chartBars}>
                    {dadosAcumulado.map((d) => {
                      const h = Math.max((d.acumulado / maxAcumulado) * (CHART_HEIGHT - 20), 2);
                      return (
                        <View key={d.data} style={styles.barWrapper}>
                          <View style={[styles.barAcumulado, { height: h }]} />
                          <Text style={styles.barLabel} numberOfLines={1}>{format(parseISO(d.data), 'dd/MM', { locale: ptBR })}</Text>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            </View>
          </>
        )}

        {!loading && hasSearched && medicoes.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>Nenhuma medição no período. Ajuste as datas e toque em Atualizar.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  header: { marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1a1a1a' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  filtersCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  filterLabel: { fontSize: 14, fontWeight: '600', color: '#444', marginBottom: 8 },
  presetRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  presetBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  presetBtnActive: { backgroundColor: '#7C3AED' },
  presetBtnText: { fontSize: 13, color: '#555' },
  presetBtnTextActive: { color: '#fff', fontWeight: '600' },
  dateRow: { flexDirection: 'row', gap: 12 },
  dateBlock: { flex: 1 },
  dateLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f8f8',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  dateButtonText: { fontSize: 14, color: '#333' },
  filterRow: { marginTop: 12 },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f8f8',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  pickerButtonText: { fontSize: 14, color: '#333', flex: 1 },
  btnAtualizar: {
    marginTop: 14,
    backgroundColor: '#333',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnAtualizarText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  btnExportar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  btnExportarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 14,
  },
  sectionBannerTitle: { color: '#fff', fontWeight: '700', fontSize: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  statCard: {
    width: '33.33%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  statCardGreen: { backgroundColor: '#dcfce7', borderRadius: 8, padding: 12, minHeight: 72 },
  statCardGreenLight: { backgroundColor: '#d1fae5', borderRadius: 8, padding: 12, minHeight: 72 },
  statCardYellow: { backgroundColor: '#fef9c3', borderRadius: 8, padding: 12, minHeight: 72 },
  statCardPink: { backgroundColor: '#fce7f3', borderRadius: 8, padding: 12, minHeight: 72 },
  statCardBlue: { backgroundColor: '#dbeafe', borderRadius: 8, padding: 12, minHeight: 72 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#1a1a1a' },
  statLabel: { fontSize: 11, color: '#555', marginTop: 4 },
  pluvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pluvIndex: { width: 22, fontSize: 14, color: '#888' },
  pluvNome: { flex: 1, fontSize: 15, color: '#333' },
  pluvValue: { fontSize: 15, fontWeight: '700', color: '#7C3AED', marginRight: 6 },
  pluvRegistros: { fontSize: 12, color: '#888' },
  chartTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  chartContainer: { flexDirection: 'row', height: CHART_HEIGHT },
  chartYAxis: { width: 32, justifyContent: 'space-between', paddingVertical: 10 },
  chartYLabel: { fontSize: 10, color: '#666' },
  chartScroll: { flex: 1 },
  chartBars: { flexDirection: 'row', alignItems: 'flex-end', paddingRight: 16 },
  barWrapper: { alignItems: 'center', marginRight: 8, width: 36 },
  barDiaria: {
    width: 20,
    backgroundColor: '#3b82f6',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: 4,
  },
  barAcumulado: {
    width: 20,
    backgroundColor: '#22c55e',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: 4,
  },
  barLabel: { fontSize: 9, color: '#666' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 15, color: '#888', marginTop: 12, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: '50%', paddingBottom: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#333', padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  modalItem: { paddingVertical: 14, paddingHorizontal: 16 },
  modalItemText: { fontSize: 16, color: '#333' },
  modalCancel: { padding: 16, alignItems: 'center' },
  modalCancelText: { fontSize: 16, color: '#7C3AED', fontWeight: '600' },
});

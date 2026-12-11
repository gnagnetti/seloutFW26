import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { Lang, ProductItem, StoreRecord } from '../types/retail';
import { t } from '../utils/i18n';
import {
  MACRO_CATEGORY_ORDER,
  SIZE_SCALE_ORDER,
  computeSizeCurveAnalysis,
  exportSizeCurveCsv,
  formatActionLabel,
  getMacroLabel,
  getScaleLabel,
  verifyScopeSellOutIntegrity,
  type BuyerActionType,
  type ExportVerificationResult,
  type MacroCategory,
  type SizeCurveGroup,
  type SizeCurveRow,
  type SizeScaleId,
} from '../utils/sizeCurve';

interface SizeCurveOptimizerProps {
  items: ProductItem[];
  allItems: ProductItem[];
  stores: StoreRecord[];
  selectedStoreIds: string[];
  isLineFiltered?: boolean;
  scopeName: string;
  scopeCode: string;
  lang: Lang;
}

function ActionBadge({ row, lang }: { row: SizeCurveRow; lang: Lang }) {
  const label = formatActionLabel(row, lang);
  const config: Record<
    BuyerActionType,
    { classes: string; Icon: typeof ArrowUpRight }
  > = {
    increase: {
      classes: 'bg-sky-500/12 text-sky-700 border-sky-500/25',
      Icon: ArrowUpRight,
    },
    confirm: {
      classes: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25',
      Icon: CheckCircle2,
    },
    cut: {
      classes: 'bg-rose-500/12 text-rose-700 border-rose-500/25',
      Icon: ArrowDownRight,
    },
    stock_check: {
      classes: 'bg-amber-500/15 text-amber-800 border-amber-500/30',
      Icon: AlertTriangle,
    },
  };

  const { classes, Icon } = config[row.action];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

function ComparativeBarChart({
  group,
  lang,
}: {
  group: SizeCurveGroup;
  lang: Lang;
}) {
  const dict = t(lang).sizeCurve;
  const maxPct = Math.max(
    10,
    ...group.rows.flatMap((r) => [r.currentSharePct, r.recommendedSharePct])
  );

  return (
    <div className="border-t border-border pt-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-muted-foreground/35" />
            <span>{dict.currentCurve}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
            <span className="font-medium text-foreground">{dict.recommendedCurve}</span>
          </span>
        </div>
        <span className="font-mono tabular-nums">
          {dict.catAvg}: <b className="text-foreground">{group.avgSellOutPct.toFixed(1)}%</b>
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="grid items-end gap-3 pt-4"
          style={{
            gridTemplateColumns: `repeat(${Math.max(group.rows.length, 1)}, minmax(64px, 1fr))`,
            minHeight: '164px',
          }}
        >
          {group.rows.map((r) => {
            const curHeight = Math.max(4, Math.round((r.currentSharePct / maxPct) * 108));
            const recHeight = Math.max(4, Math.round((r.recommendedSharePct / maxPct) * 108));
            const deltaPositive = r.deltaPct >= 0.05;
            const deltaNegative = r.deltaPct <= -0.05;

            return (
              <div
                key={r.size}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <div className="flex items-end justify-center gap-1.5 h-[126px]">
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="mb-1 font-mono text-[10px] text-muted-foreground tabular-nums">
                      {r.currentSharePct.toFixed(1)}
                    </span>
                    <div
                      className="w-4 rounded-t bg-muted-foreground/30 transition-all"
                      style={{ height: `${curHeight}px` }}
                      title={`${r.size} · ${dict.currentCurve}: ${r.currentSharePct.toFixed(1)}%`}
                    />
                  </div>
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="mb-1 font-mono text-[10px] font-semibold text-primary tabular-nums">
                      {r.recommendedSharePct.toFixed(1)}
                    </span>
                    <div
                      className="w-4 rounded-t bg-primary transition-all"
                      style={{ height: `${recHeight}px` }}
                      title={`${r.size} · ${dict.recommendedCurve}: ${r.recommendedSharePct.toFixed(1)}%`}
                    />
                  </div>
                </div>

                <div className="w-full border-t border-border/70 pt-1.5">
                  <div className="font-mono text-xs font-semibold text-foreground">
                    {r.size}
                  </div>
                  <div
                    className={`font-mono text-[10px] tabular-nums ${
                      deltaPositive
                        ? 'text-sky-700 font-medium'
                        : deltaNegative
                          ? 'text-rose-700 font-medium'
                          : 'text-muted-foreground'
                    }`}
                  >
                    {r.deltaPct >= 0 ? '+' : ''}
                    {r.deltaPct.toFixed(1)}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SizeCurveOptimizer({
  items,
  allItems,
  stores,
  selectedStoreIds,
  isLineFiltered = false,
  scopeName,
  scopeCode,
  lang,
}: SizeCurveOptimizerProps) {
  const dict = t(lang);
  const sc = dict.sizeCurve;

  const [macroFilter, setMacroFilter] = useState<MacroCategory | 'all'>('all');
  const [scaleFilter, setScaleFilter] = useState<SizeScaleId | 'all'>('all');
  const [simulatedBudgetInput, setSimulatedBudgetInput] = useState<string>('500');
  const [exportVerification, setExportVerification] =
    useState<ExportVerificationResult | null>(null);

  const simulatedBudget = Math.max(0, Math.round(Number(simulatedBudgetInput) || 0));

  const scopeAnalysis = useMemo(
    () => computeSizeCurveAnalysis(items, simulatedBudget, allItems),
    [items, simulatedBudget, allItems]
  );

  const benchmarkAnalysis = useMemo(
    () => computeSizeCurveAnalysis(allItems, 0, allItems),
    [allItems]
  );

  const availableMacros = useMemo(() => {
    const present = new Set(scopeAnalysis.groups.map((g) => g.macroCategory));
    return MACRO_CATEGORY_ORDER.filter((m) => present.has(m));
  }, [scopeAnalysis.groups]);

  const availableScales = useMemo(() => {
    const present = new Set(
      scopeAnalysis.groups
        .filter((g) => macroFilter === 'all' || g.macroCategory === macroFilter)
        .map((g) => g.scale)
    );
    return SIZE_SCALE_ORDER.filter((s) => present.has(s));
  }, [scopeAnalysis.groups, macroFilter]);

  const visibleGroups = useMemo(() => {
    return scopeAnalysis.groups.filter((g) => {
      if (macroFilter !== 'all' && g.macroCategory !== macroFilter) return false;
      if (scaleFilter !== 'all' && g.scale !== scaleFilter) return false;
      return true;
    });
  }, [scopeAnalysis.groups, macroFilter, scaleFilter]);

  // Filtered totals when user filters a specific macro-category or scale
  const filteredTotals = useMemo(() => {
    let sellIn = 0;
    let sold = 0;
    let stock = 0;
    let excess = 0;
    for (const g of visibleGroups) {
      sellIn += g.totalSellIn;
      sold += g.totalSold;
      stock += g.totalStock;
      excess += g.excessUnits;
    }
    const avgPct = sellIn > 0 ? (sold / sellIn) * 100 : 0;

    let benchSellIn = 0;
    let benchSold = 0;
    for (const g of benchmarkAnalysis.groups) {
      if (macroFilter !== 'all' && g.macroCategory !== macroFilter) continue;
      if (scaleFilter !== 'all' && g.scale !== scaleFilter) continue;
      benchSellIn += g.totalSellIn;
      benchSold += g.totalSold;
    }
    const benchPct = benchSellIn > 0 ? (benchSold / benchSellIn) * 100 : 0;

    return {
      sellIn,
      sold,
      stock,
      excess,
      avgPct,
      benchPct,
      diffVsBench: avgPct - benchPct,
    };
  }, [visibleGroups, benchmarkAnalysis.groups, macroFilter, scaleFilter]);

  const selectedStoresList = useMemo(() => {
    const set = new Set(selectedStoreIds);
    return stores.filter((s) => set.has(s.id));
  }, [stores, selectedStoreIds]);

  const scopeIntegrity = useMemo(
    () =>
      verifyScopeSellOutIntegrity(
        selectedStoresList,
        items,
        macroFilter,
        scaleFilter,
        isLineFiltered
      ),
    [selectedStoresList, items, macroFilter, scaleFilter, isLineFiltered]
  );

  useEffect(() => {
    setExportVerification(null);
  }, [selectedStoreIds, macroFilter, scaleFilter, items]);

  const retailerFileLabel = useMemo(() => {
    if (selectedStoresList.length === 1) {
      const st = selectedStoresList[0];
      const fullStore = st.name.toLowerCase().includes(st.groupName.toLowerCase())
        ? st.name
        : `${st.groupName}_${st.name}`;
      return st.code ? `${fullStore}_${st.code}` : fullStore;
    }
    if (stores.length > 0 && selectedStoresList.length === stores.length) {
      return lang === 'ru' ? `Все_бутики_${stores.length}` : `Tutti_i_Retailer_${stores.length}_Negozi`;
    }
    const distinctRetailers = Array.from(
      new Set(selectedStoresList.map((s) => s.groupName).filter(Boolean))
    );
    if (distinctRetailers.length === 1) {
      return distinctRetailers[0];
    }
    if (distinctRetailers.length > 1 && distinctRetailers.length <= 3) {
      return distinctRetailers.join('_');
    }
    if (distinctRetailers.length > 3) {
      return `${distinctRetailers.slice(0, 3).join('_')}_e_altri_${distinctRetailers.length - 3}`;
    }
    return scopeName || scopeCode;
  }, [selectedStoresList, stores.length, lang, scopeName, scopeCode]);

  const handleExportScopeCsv = () => {
    const res = exportSizeCurveCsv({
      groups: visibleGroups,
      items,
      stores: selectedStoresList,
      simulatedBudget,
      macroFilter,
      scaleFilter,
      isLineFiltered,
      scopeName,
      scopeCode,
      fileLabel: retailerFileLabel,
      lang,
      cutOffDate: '2026-12-01',
    });
    setExportVerification(res);
  };

  const handleExportMultiStoreCsv = () => {
    const res = exportSizeCurveCsv({
      groups: visibleGroups,
      isLineFiltered,
      scopeName,
      scopeCode: `${scopeCode}_DETTAGLIO_NEGOZI`,
      fileLabel: `${retailerFileLabel}_Dettaglio_Negozi`,
      lang,
      cutOffDate: '2026-12-01',
      multiStoreTargets: {
        stores: selectedStoresList,
        items,
        simulatedBudget,
        macroFilter,
        scaleFilter,
      },
    });
    setExportVerification(res);
  };

  return (
    <div className="space-y-5">
      {/* Header & Top-Right Export Toolbar */}
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              {sc.title}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {scopeName} · {sc.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedStoresList.length > 1 && (
              <button
                type="button"
                disabled={visibleGroups.length === 0}
                onClick={handleExportMultiStoreCsv}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-muted-foreground" />
                {sc.exportMultiStore}
              </button>
            )}
            <button
              type="button"
              disabled={visibleGroups.length === 0}
              onClick={handleExportScopeCsv}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {sc.exportCsv}
            </button>
          </div>
        </div>

        {/* Category Tabs, Scale Filter & Order Simulator */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMacroFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                macroFilter === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/60 text-muted-foreground hover:text-foreground'
              }`}
            >
              {sc.allCategories}
            </button>
            {availableMacros.map((macro) => (
              <button
                key={macro}
                type="button"
                onClick={() => setMacroFilter(macro)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  macroFilter === macro
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/60 text-muted-foreground hover:text-foreground'
                }`}
              >
                {getMacroLabel(macro, lang)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2 text-muted-foreground">
              <span className="whitespace-nowrap">{sc.scaleLabel}:</span>
              <select
                value={scaleFilter}
                onChange={(e) => setScaleFilter(e.target.value as SizeScaleId | 'all')}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground"
              >
                <option value="all">{sc.allScales}</option>
                {availableScales.map((scale) => (
                  <option key={scale} value={scale}>
                    {getScaleLabel(scale, lang)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="whitespace-nowrap">{sc.simulatorLabel}:</span>
              <input
                type="number"
                min={0}
                max={100000}
                step={10}
                value={simulatedBudgetInput}
                onChange={(e) => setSimulatedBudgetInput(e.target.value)}
                className="w-24 rounded-md border border-input bg-background px-2.5 py-1.5 text-right font-mono text-xs text-foreground tabular-nums"
              />
            </label>
          </div>
        </div>

        {/* Loop di verifica integrità dati Sell-In / Sell-Out reali */}
        <div
          className={`mt-4 rounded-lg border px-3.5 py-2.5 text-xs ${
            !scopeIntegrity.passed || (exportVerification && !exportVerification.passed)
              ? 'border-destructive/40 bg-destructive/10 text-destructive'
              : scopeIntegrity.partialSizeStores.length > 0
                ? 'border-amber-500/35 bg-amber-500/8 text-foreground'
                : 'border-emerald-500/30 bg-emerald-500/8 text-foreground'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              {!scopeIntegrity.passed || (exportVerification && !exportVerification.passed) ? (
                <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
              ) : (
                <ShieldCheck
                  className={`h-4 w-4 shrink-0 ${
                    scopeIntegrity.partialSizeStores.length > 0
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                />
              )}
              <span>
                {!scopeIntegrity.passed
                  ? lang === 'ru'
                    ? 'Ошибка проверки целостности данных Sell-Out'
                    : 'Anomalia rilevata nel loop di verifica dati Sell-Out'
                  : lang === 'ru'
                    ? 'Проверка реальных данных Sell-In / Sell-Out пройдена'
                    : 'Loop verifica dati reali Sell-In / Sell-Out superato'}
              </span>
            </div>

            <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
              Sell-In{' '}
              <b className="text-foreground">
                {scopeIntegrity.totalSellIn.toLocaleString('it-IT')}
              </b>{' '}
              · Sell-Out{' '}
              <b className="text-foreground">
                {scopeIntegrity.totalMatchedSellOut.toLocaleString('it-IT')}
              </b>
              {scopeIntegrity.totalUnmatchedSellOut > 0 && (
                <>
                  {' '}
                  (+{scopeIntegrity.totalUnmatchedSellOut.toLocaleString('it-IT')}{' '}
                  {lang === 'ru' ? 'вне заказа' : 'fuori ordine'} ={' '}
                  <b className="text-foreground">
                    {scopeIntegrity.totalRealSellOut.toLocaleString('it-IT')}
                  </b>
                  )
                </>
              )}{' '}
              · {lang === 'ru' ? 'Остаток' : 'Giacenza'}{' '}
              <b className="text-foreground">
                {scopeIntegrity.totalStock.toLocaleString('it-IT')}
              </b>
            </div>
          </div>

          {scopeIntegrity.errors.length > 0 && (
            <ul className="mt-1.5 list-disc pl-5 text-[11px] text-destructive">
              {scopeIntegrity.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}

          {scopeIntegrity.partialSizeStores.length > 0 && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {lang === 'ru' ? (
                <>
                  <b className="text-foreground">Детализация размеров:</b> в отчете 1С по{' '}
                  {scopeIntegrity.partialSizeStores.map((s) => s.storeName).join(', ')} указаны
                  только размеры проданных единиц — поэтому в строках с размерами Sell-In и
                  Sell-Out совпадают (
                  {scopeIntegrity.partialSizeStores
                    .map(
                      (s) =>
                        `${s.storeName.split(' · ')[0]}: ${s.sizedSellIn}/${s.sizedSellOut} шт.`
                    )
                    .join('; ')}
                  ), а непроданный остаток (
                  {scopeIntegrity.partialSizeStores
                    .map((s) => `${s.uUnsoldStock} шт. в U из ${s.realStock} шт. всего`)
                    .join('; ')}
                  ) суммирован в строке <code className="font-mono">Taglia = U</code>. Итоги
                  бутика корректны (
                  {scopeIntegrity.partialSizeStores
                    .map(
                      (s) =>
                        `${s.storeName.split(' · ')[0]}: ${s.realSellIn} Sell-In / ${s.realTotalSellOut} Sell-Out`
                    )
                    .join('; ')}
                  ).
                </>
              ) : (
                <>
                  <b className="text-foreground">Nota dettaglio taglie 1C:</b> per{' '}
                  {scopeIntegrity.partialSizeStores.map((s) => s.storeName).join(', ')} il file
                  sorgente riporta solo le taglie dei capi venduti; nelle righe con taglia (S–XL,
                  40–48, 37–40) Sell-In e Sell-Out coincidono (
                  {scopeIntegrity.partialSizeStores
                    .map(
                      (s) =>
                        `${s.storeName.split(' · ')[0]}: ${s.sizedSellIn}/${s.sizedSellOut} pz`
                    )
                    .join('; ')}
                  ), mentre l&apos;invenduto (
                  {scopeIntegrity.partialSizeStores
                    .map((s) => `${s.uUnsoldStock} pz in U su ${s.realStock} pz giacenza`)
                    .join('; ')}
                  ) è aggregato in <code className="font-mono">Taglia = U</code>. I totali reali
                  restano esatti (
                  {scopeIntegrity.partialSizeStores
                    .map(
                      (s) =>
                        `${s.storeName.split(' · ')[0]}: ${s.realSellIn} Sell-In / ${s.realTotalSellOut} Sell-Out`
                    )
                    .join('; ')}
                  ).
                </>
              )}
            </p>
          )}

          {exportVerification && (
            <div
              className={`mt-2 border-t pt-2 text-[11px] font-mono tabular-nums ${
                exportVerification.passed
                  ? 'border-emerald-500/25 text-emerald-800'
                  : 'border-destructive/30 text-destructive'
              }`}
            >
              {exportVerification.passed ? (
                <span>
                  {lang === 'ru'
                    ? `CSV проверен и выгружен (${exportVerification.exportedRows} строк): Sell-In ${exportVerification.csvSellIn} · Sell-Out ${exportVerification.csvSellOut} · Остаток ${exportVerification.csvStock} (${exportVerification.filename})`
                    : `CSV verificato e scaricato (${exportVerification.exportedRows} righe): Sell-In ${exportVerification.csvSellIn.toLocaleString('it-IT')} · Sell-Out ${exportVerification.csvSellOut.toLocaleString('it-IT')} · Giacenza ${exportVerification.csvStock.toLocaleString('it-IT')} (${exportVerification.filename})`}
                </span>
              ) : (
                <span>
                  {lang === 'ru'
                    ? `Выгрузка заблокирована проверкой CSV: ${exportVerification.errors.join(' | ')}`
                    : `Download CSV bloccato dal loop di verifica: ${exportVerification.errors.join(' | ')}`}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-xs text-muted-foreground">{sc.kpiSellIn}</div>
          <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
            {filteredTotals.sellIn.toLocaleString('it-IT')} {dict.card.pcs}
          </div>
          <div className="mt-1 text-xs text-muted-foreground tabular-nums">
            {visibleGroups.length} {lang === 'ru' ? 'сеток' : 'curve scala/categoria'}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-xs text-muted-foreground">{sc.kpiSold}</div>
          <div className="mt-2 font-mono text-2xl font-semibold tracking-tight text-success tabular-nums">
            {filteredTotals.sold.toLocaleString('it-IT')} {dict.card.pcs}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Cut-off 01/12/2026
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-xs text-muted-foreground">{sc.kpiStock}</div>
          <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
            {filteredTotals.stock.toLocaleString('it-IT')} {dict.card.pcs}
          </div>
          <div className="mt-1 text-xs text-muted-foreground tabular-nums">
            {filteredTotals.excess > 0
              ? `${filteredTotals.excess} ${sc.discrepancyNote}`
              : 'Sell-In − Venduto'}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-xs text-muted-foreground">{sc.kpiSellOut}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {filteredTotals.avgPct.toFixed(1)}%
            </span>
            <span
              className={`font-mono text-xs font-medium tabular-nums ${
                filteredTotals.diffVsBench >= 0 ? 'text-success' : 'text-destructive'
              }`}
            >
              ({filteredTotals.diffVsBench >= 0 ? '+' : ''}
              {filteredTotals.diffVsBench.toFixed(1)} pp)
            </span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground tabular-nums">
            {sc.benchmarkLabel}: {filteredTotals.benchPct.toFixed(1)}% ({sc.vsBenchmark})
          </div>
        </div>
      </section>

      {/* Size Curve Groups (Strictly separated by Category + Size Scale) */}
      {visibleGroups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <h3 className="font-serif text-xl font-semibold text-foreground">
            {sc.emptyTitle}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">{sc.emptyDesc}</p>
          <button
            type="button"
            onClick={() => {
              setMacroFilter('all');
              setScaleFilter('all');
            }}
            className="mt-4 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground cursor-pointer"
          >
            {sc.resetFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleGroups.map((group) => {
            const sumCurrent = group.rows.reduce((s, r) => s + r.currentSharePct, 0);
            const sumRecommended = group.rows.reduce(
              (s, r) => s + r.recommendedSharePct,
              0
            );
            const sumSimulated = group.rows.reduce((s, r) => s + r.simulatedQty, 0);

            return (
              <section
                key={group.id}
                className="rounded-xl border border-border bg-card p-5 space-y-4"
              >
                {/* Section Header */}
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-foreground">
                      {getMacroLabel(group.macroCategory, lang)} ·{' '}
                      <span className="text-primary">
                        {getScaleLabel(group.scale, lang)}
                      </span>
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                      <span>
                        {group.skuCount.toLocaleString('it-IT')} {sc.skusLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Sell-In {group.totalSellIn.toLocaleString('it-IT')} {dict.card.pcs}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-success font-medium">
                        {dict.card.sold} {group.totalSold.toLocaleString('it-IT')}{' '}
                        {dict.card.pcs} ({group.avgSellOutPct.toFixed(1)}%)
                      </span>
                      {group.estimatedFromUUnits > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 font-medium">
                            {lang === 'ru'
                              ? `${group.estimatedFromUUnits} шт. 'U' 1С распределено по кривой сети`
                              : `${group.estimatedFromUUnits} pz 'U' 1C ripartiti su curva rete`}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Comparative Bar Chart */}
                <ComparativeBarChart group={group} lang={lang} />

                {/* Analytical Buyer Grid Table */}
                <div className="overflow-x-auto border-t border-border pt-4">
                  <table className="w-full text-xs sm:text-sm tabular-nums">
                    <thead className="bg-muted text-left text-[11px] uppercase text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2.5">{sc.catCol}</th>
                        <th className="px-3 py-2.5">{sc.sizeCol}</th>
                        <th className="px-3 py-2.5 text-right">{sc.sellInCol}</th>
                        <th className="px-3 py-2.5 text-right">{sc.soldCol}</th>
                        <th className="px-3 py-2.5 text-right">{sc.stockCol}</th>
                        <th className="px-3 py-2.5 text-right">{sc.sellOutCol}</th>
                        <th className="px-3 py-2.5 text-right">{sc.currentCol}</th>
                        <th className="px-3 py-2.5 text-right text-primary">
                          {sc.recommendedCol}
                        </th>
                        <th className="px-3 py-2.5 text-right">{sc.deltaCol}</th>
                        {simulatedBudget > 0 && (
                          <th className="px-3 py-2.5 text-right">{sc.simCol}</th>
                        )}
                        <th className="px-3 py-2.5">{sc.actionCol}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row) => (
                        <tr
                          key={row.size}
                          className="border-t border-border hover:bg-muted/40 transition-colors"
                        >
                          <td className="px-3 py-2 text-muted-foreground">
                            {getMacroLabel(row.macroCategory, lang)}
                          </td>
                          <td className="px-3 py-2 font-mono font-semibold text-foreground">
                            {row.size}
                          </td>
                          <td className="px-3 py-2 text-right font-mono">
                            {row.sellIn.toLocaleString('it-IT')}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-success font-medium">
                            {row.sold.toLocaleString('it-IT')}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                            {row.stock.toLocaleString('it-IT')}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-medium">
                            {row.sellOutPct.toFixed(1)}%
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                            {row.currentSharePct.toFixed(1)}%
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-primary">
                            {row.recommendedSharePct.toFixed(1)}%
                          </td>
                          <td
                            className={`px-3 py-2 text-right font-mono font-medium ${
                              row.deltaPct >= 0.5
                                ? 'text-sky-700'
                                : row.deltaPct <= -0.5
                                  ? 'text-rose-700'
                                  : 'text-muted-foreground'
                            }`}
                          >
                            {row.deltaPct >= 0 ? '+' : ''}
                            {row.deltaPct.toFixed(1)}%
                          </td>
                          {simulatedBudget > 0 && (
                            <td className="px-3 py-2 text-right font-mono font-semibold text-foreground">
                              {row.simulatedQty.toLocaleString('it-IT')}
                            </td>
                          )}
                          <td className="px-3 py-2">
                            <ActionBadge row={row} lang={lang} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-border bg-muted/40 font-semibold">
                        <td colSpan={2} className="px-3 py-2 text-xs uppercase text-muted-foreground">
                          {sc.totalRow}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {group.totalSellIn.toLocaleString('it-IT')}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-success">
                          {group.totalSold.toLocaleString('it-IT')}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                          {group.totalStock.toLocaleString('it-IT')}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {group.avgSellOutPct.toFixed(1)}%
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {sumCurrent.toFixed(1)}%
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-primary">
                          {sumRecommended.toFixed(1)}%
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                          0.0%
                        </td>
                        {simulatedBudget > 0 && (
                          <td className="px-3 py-2 text-right font-mono text-foreground">
                            {sumSimulated.toLocaleString('it-IT')}
                          </td>
                        )}
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

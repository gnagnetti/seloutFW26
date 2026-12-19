import type { Lang, ProductItem, StoreRecord } from '../types/retail';

export type MacroCategory =
  | 'Maglieria'
  | 'Capispalla'
  | 'Abiti/Cerimonia'
  | 'Pantaloni/Gonne'
  | 'Accessori/Taglia Unica'
  | 'Calzature';

export type SizeScaleId = 'alpha' | 'numeric' | 'shoes' | 'one_size';

export type BuyerActionType = 'increase' | 'confirm' | 'cut' | 'stock_check';

export const MACRO_CATEGORY_ORDER: MacroCategory[] = [
  'Maglieria',
  'Capispalla',
  'Abiti/Cerimonia',
  'Pantaloni/Gonne',
  'Accessori/Taglia Unica',
  'Calzature',
];

export const SIZE_SCALE_ORDER: SizeScaleId[] = [
  'alpha',
  'numeric',
  'shoes',
  'one_size',
];

const ALPHA_SIZES_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const NUMERIC_SIZES_ORDER = ['38', '40', '42', '44', '46', '48', '50', '52', '54'];
const SHOE_SIZES_ORDER = ['35', '36', '37', '38', '39', '40', '41', '42'];

const CATEGORY_TO_MACRO: Record<string, MacroCategory> = {
  // Maglieria
  Pullover: 'Maglieria',
  'Polo Shirt': 'Maglieria',
  Sweatshirt: 'Maglieria',
  'T-Shirt': 'Maglieria',
  Top: 'Maglieria',
  'Blouse Shirt': 'Maglieria',
  Tunic: 'Maglieria',
  Corset: 'Maglieria',
  // Capispalla
  Jacket: 'Capispalla',
  Coat: 'Capispalla',
  Parka: 'Capispalla',
  'Pea Coat': 'Capispalla',
  'Padded Jacket': 'Capispalla',
  'Quilted Jacket': 'Capispalla',
  'Light Down Jacket': 'Capispalla',
  'Winter Jacket': 'Capispalla',
  Trench: 'Capispalla',
  Cape: 'Capispalla',
  Fur: 'Capispalla',
  Mantle: 'Capispalla',
  Waistcoat: 'Capispalla',
  // Abiti/Cerimonia
  Dress: 'Abiti/Cerimonia',
  // Pantaloni/Gonne
  Trousers: 'Pantaloni/Gonne',
  Skirt: 'Pantaloni/Gonne',
  // Calzature
  Shoes: 'Calzature',
  // Accessori/Taglia Unica
  Bag: 'Accessori/Taglia Unica',
  Belt: 'Accessori/Taglia Unica',
  Bracelet: 'Accessori/Taglia Unica',
  Brooch: 'Accessori/Taglia Unica',
  Cap: 'Accessori/Taglia Unica',
  Collar: 'Accessori/Taglia Unica',
  Earring: 'Accessori/Taglia Unica',
  Foulard: 'Accessori/Taglia Unica',
  Gloves: 'Accessori/Taglia Unica',
  Hat: 'Accessori/Taglia Unica',
  'Key Ring': 'Accessori/Taglia Unica',
  Necklace: 'Accessori/Taglia Unica',
  Scarf: 'Accessori/Taglia Unica',
  Sunglasses: 'Accessori/Taglia Unica',
  Tie: 'Accessori/Taglia Unica',
};

export function mapCategoryToMacro(cat: string): MacroCategory {
  const clean = (cat || '').trim();
  if (CATEGORY_TO_MACRO[clean]) return CATEGORY_TO_MACRO[clean];
  const lower = clean.toLowerCase();
  if (lower.includes('shoe') || lower.includes('scarpe') || lower.includes('calzatur')) return 'Calzature';
  if (lower.includes('dress') || lower.includes('abito') || lower.includes('abbigliamento') || lower.includes('tailoring')) return 'Abiti/Cerimonia';
  if (lower.includes('trouser') || lower.includes('skirt') || lower.includes('pant') || lower.includes('gonn')) {
    return 'Pantaloni/Gonne';
  }
  if (
    lower.includes('coat') ||
    lower.includes('jacket') ||
    lower.includes('trench') ||
    lower.includes('parka') ||
    lower.includes('capispall')
  ) {
    return 'Capispalla';
  }
  if (
    lower.includes('pullover') ||
    lower.includes('knit') ||
    lower.includes('blouse') ||
    lower.includes('shirt') ||
    lower.includes('top') ||
    lower.includes('maglier')
  ) {
    return 'Maglieria';
  }
  return 'Accessori/Taglia Unica';
}

export function detectSizeScale(sizeToken: string, macroCategory: MacroCategory): SizeScaleId {
  const s = (sizeToken || '').trim().toUpperCase();
  if (s === 'U' || s === 'UNI' || s === 'UNICA') return 'one_size';
  if (macroCategory === 'Calzature' && /^\d{2}$/.test(s)) return 'shoes';
  if (/^\d{2}$/.test(s)) {
    const n = Number(s);
    if (n >= 35 && n <= 37) return 'shoes';
    return 'numeric';
  }
  return 'alpha';
}

export function getScaleLabel(scale: SizeScaleId, lang: Lang): string {
  if (lang === 'ru') {
    switch (scale) {
      case 'alpha':
        return 'Буквенная (XS–XL)';
      case 'numeric':
        return 'Числовая (38–50)';
      case 'shoes':
        return 'Обувь (35–41)';
      case 'one_size':
        return 'Единый размер (U)';
    }
  }
  switch (scale) {
    case 'alpha':
      return 'Alfanumerica (XS–XL)';
    case 'numeric':
      return 'Numerica (38–50)';
    case 'shoes':
      return 'Calzature (35–41)';
    case 'one_size':
      return 'Taglia Unica (U)';
  }
}

export function getMacroLabel(macro: MacroCategory, lang: Lang): string {
  if (lang !== 'ru') return macro;
  switch (macro) {
    case 'Maglieria':
      return 'Трикотаж и блузы';
    case 'Capispalla':
      return 'Верхняя одежда';
    case 'Abiti/Cerimonia':
      return 'Платья';
    case 'Pantaloni/Gonne':
      return 'Брюки и юбки';
    case 'Accessori/Taglia Unica':
      return 'Аксессуары / Единый';
    case 'Calzature':
      return 'Обувь';
  }
}

function compareSizesInScale(a: string, b: string, scale: SizeScaleId): number {
  const order =
    scale === 'alpha'
      ? ALPHA_SIZES_ORDER
      : scale === 'numeric'
        ? NUMERIC_SIZES_ORDER
        : scale === 'shoes'
          ? SHOE_SIZES_ORDER
          : ['U'];
  const ia = order.indexOf(a);
  const ib = order.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b, undefined, { numeric: true });
}

/**
 * Hamilton / Largest Remainder apportionment so simulated integer pieces
 * always sum exactly to totalBudget.
 */
export function allocateIntegerPieces(sharesPct: number[], totalBudget: number): number[] {
  const budget = Math.max(0, Math.round(totalBudget));
  if (budget === 0 || sharesPct.length === 0) return sharesPct.map(() => 0);

  const exact = sharesPct.map((pct) => (Math.max(0, pct) / 100) * budget);
  const floors = exact.map((val) => Math.floor(val));
  const used = floors.reduce((sum, n) => sum + n, 0);
  let remainder = budget - used;

  const ranked = exact
    .map((val, idx) => ({ idx, rem: val - floors[idx], pct: sharesPct[idx] }))
    .sort((a, b) => b.rem - a.rem || b.pct - a.pct);

  for (let i = 0; i < ranked.length && remainder > 0; i++) {
    floors[ranked[i].idx] += 1;
    remainder -= 1;
  }
  return floors;
}

export interface SizeCurveRow {
  macroCategory: MacroCategory;
  scale: SizeScaleId;
  size: string;
  sellIn: number;
  sold: number;
  stock: number;
  excessUnits: number;
  hasDiscrepancy: boolean;
  sellOutPct: number;
  categoryAvgPct: number;
  currentSharePct: number;
  realSoldSharePct: number;
  recommendedSharePct: number;
  deltaPct: number;
  simulatedQty: number;
  action: BuyerActionType;
}

export interface SizeCurveGroup {
  id: string;
  macroCategory: MacroCategory;
  scale: SizeScaleId;
  totalSellIn: number;
  totalSold: number;
  totalStock: number;
  excessUnits: number;
  avgSellOutPct: number;
  skuCount: number;
  estimatedFromUUnits: number;
  rows: SizeCurveRow[];
}

export interface SizeCurveAnalysis {
  groups: SizeCurveGroup[];
  totalSellIn: number;
  totalSold: number;
  totalStock: number;
  excessUnits: number;
  avgSellOutPct: number;
}

export function computeSizeCurveAnalysis(
  items: ProductItem[],
  simulatedBudget = 500,
  networkItems?: ProductItem[]
): SizeCurveAnalysis {
  type SizeAcc = {
    sellIn: number;
    sold: number;
    excessUnits: number;
    hasDiscrepancy: boolean;
  };

  type Bucket = {
    macroCategory: MacroCategory;
    scale: SizeScaleId;
    skuKeys: Set<string>;
    estimatedFromUUnits: number;
    sizes: Map<string, SizeAcc>;
  };

  const refItems = networkItems && networkItems.length > 0 ? networkItems : items;

  // Detect stores where 1C exported only sold sizes and pooled unsold stock in 'U'
  const storeStats = new Map<
    string,
    { sizedIn: number; sizedOut: number; uUnsold: number }
  >();
  for (const it of refItems) {
    const macro = mapCategoryToMacro(it.cat);
    const st = storeStats.get(it.storeId) ?? { sizedIn: 0, sizedOut: 0, uUnsold: 0 };
    for (const [rawSz, [rawOrd, rawSld]] of Object.entries(it.sizes)) {
      const ord = Number(rawOrd || 0);
      const sld = Number(rawSld || 0);
      const sz = rawSz.trim().toUpperCase() || 'U';
      if (sz === 'U') {
        if (macro !== 'Accessori/Taglia Unica' && ord > sld) {
          st.uUnsold += ord - sld;
        }
      } else {
        st.sizedIn += ord;
        st.sizedOut += sld;
      }
    }
    storeStats.set(it.storeId, st);
  }

  const partialStoreIds = new Set<string>();
  for (const [sid, st] of storeStats.entries()) {
    if (st.sizedIn > 0 && st.sizedIn === st.sizedOut && st.uUnsold > 0) {
      partialStoreIds.add(sid);
    }
  }

  // Build network size curve weights and model->scale lookup from full-size stores
  const modelScaleVotes = new Map<string, Map<SizeScaleId, number>>();
  const networkBucketWeights = new Map<string, Map<string, number>>();
  if (partialStoreIds.size > 0) {
    for (const it of refItems) {
      if (partialStoreIds.has(it.storeId)) continue;
      const macro = mapCategoryToMacro(it.cat);
      const modelKey = (it.name || '').trim().toUpperCase();
      for (const [rawSz, [rawOrd]] of Object.entries(it.sizes)) {
        const ord = Number(rawOrd || 0);
        if (ord <= 0) continue;
        const sz = rawSz.trim().toUpperCase() || 'U';
        const scale = detectSizeScale(sz, macro);
        if (scale === 'one_size') continue;

        if (modelKey) {
          const mv = modelScaleVotes.get(modelKey) ?? new Map<SizeScaleId, number>();
          mv.set(scale, (mv.get(scale) ?? 0) + ord);
          modelScaleVotes.set(modelKey, mv);
        }

        const bk = `${macro}__${scale}`;
        const bw = networkBucketWeights.get(bk) ?? new Map<string, number>();
        bw.set(sz, (bw.get(sz) ?? 0) + ord);
        networkBucketWeights.set(bk, bw);
      }
    }
  }

  const buckets = new Map<string, Bucket>();
  const ensureBucket = (macroCategory: MacroCategory, scale: SizeScaleId) => {
    const bucketKey = `${macroCategory}__${scale}`;
    let bucket = buckets.get(bucketKey);
    if (!bucket) {
      bucket = {
        macroCategory,
        scale,
        skuKeys: new Set<string>(),
        estimatedFromUUnits: 0,
        sizes: new Map(),
      };
      buckets.set(bucketKey, bucket);
    }
    return bucket;
  };

  const addSizeMetric = (
    bucket: Bucket,
    size: string,
    ord: number,
    sld: number
  ) => {
    const cur = bucket.sizes.get(size) ?? {
      sellIn: 0,
      sold: 0,
      excessUnits: 0,
      hasDiscrepancy: false,
    };
    cur.sellIn += ord;
    cur.sold += sld;
    if (sld > ord) {
      cur.excessUnits += sld - ord;
      cur.hasDiscrepancy = true;
    }
    bucket.sizes.set(size, cur);
  };

  // Track pending 'U' units per (storeId, macroCategory, targetScale) for partial stores
  const pendingUByStoreBucket = new Map<
    string,
    { macroCategory: MacroCategory; scale: SizeScaleId; ord: number; sld: number }
  >();
  const knownStoreBucketSizes = new Map<string, Set<string>>();

  for (const item of items) {
    const macroCategory = mapCategoryToMacro(item.cat);
    const skuKey = `${item.storeId}|${item.name}|${item.cc}`;
    const isPartialStore =
      partialStoreIds.has(item.storeId) && macroCategory !== 'Accessori/Taglia Unica';

    let itemTargetScale: SizeScaleId | null = null;
    if (isPartialStore) {
      for (const rawSz of Object.keys(item.sizes)) {
        const sz = rawSz.trim().toUpperCase() || 'U';
        if (sz !== 'U') {
          itemTargetScale = detectSizeScale(sz, macroCategory);
          break;
        }
      }
      if (!itemTargetScale) {
        const mv = modelScaleVotes.get((item.name || '').trim().toUpperCase());
        if (mv && mv.size > 0) {
          itemTargetScale = Array.from(mv.entries()).sort((a, b) => b[1] - a[1])[0][0];
        } else if (macroCategory === 'Calzature') {
          itemTargetScale = 'shoes';
        } else if (macroCategory === 'Pantaloni/Gonne') {
          itemTargetScale = 'numeric';
        } else {
          itemTargetScale = 'alpha';
        }
      }
    }

    for (const [rawSize, [rawOrd, rawSld]] of Object.entries(item.sizes)) {
      const ord = Number(rawOrd || 0);
      const sld = Number(rawSld || 0);
      if (ord <= 0 && sld <= 0) continue;

      const size = rawSize.trim().toUpperCase() || 'U';
      if (isPartialStore && size === 'U' && itemTargetScale) {
        const bucket = ensureBucket(macroCategory, itemTargetScale);
        bucket.skuKeys.add(skuKey);
        bucket.estimatedFromUUnits += ord;

        const key = `${item.storeId}__${macroCategory}__${itemTargetScale}`;
        const cur = pendingUByStoreBucket.get(key) ?? {
          macroCategory,
          scale: itemTargetScale,
          ord: 0,
          sld: 0,
        };
        cur.ord += ord;
        cur.sld += sld;
        pendingUByStoreBucket.set(key, cur);
        continue;
      }

      const scale = detectSizeScale(size, macroCategory);
      const bucket = ensureBucket(macroCategory, scale);
      bucket.skuKeys.add(skuKey);
      addSizeMetric(bucket, size, ord, sld);

      if (isPartialStore) {
        const sbKey = `${item.storeId}__${macroCategory}__${scale}`;
        const set = knownStoreBucketSizes.get(sbKey) ?? new Set<string>();
        set.add(size);
        knownStoreBucketSizes.set(sbKey, set);
      }
    }
  }

  // Redistribute pending 'U' stock from partial 1C stores onto their real scale sizes
  for (const [sbKey, pending] of pendingUByStoreBucket.entries()) {
    if (pending.ord <= 0 && pending.sld <= 0) continue;
    const bk = `${pending.macroCategory}__${pending.scale}`;
    const bucket = ensureBucket(pending.macroCategory, pending.scale);
    const bw = networkBucketWeights.get(bk);
    const knownSet = knownStoreBucketSizes.get(sbKey) ?? new Set<string>();

    const fallbackSizes =
      pending.scale === 'shoes'
        ? ['37', '38', '39', '40']
        : pending.scale === 'numeric'
          ? ['40', '42', '44', '46', '48']
          : ['S', 'M', 'L', 'XL'];

    const candidateSizes = Array.from(
      new Set<string>([
        ...knownSet,
        ...(bw ? Array.from(bw.keys()) : []),
      ])
    ).filter((sz) => (bw?.get(sz) ?? 0) > 0 || knownSet.has(sz));

    const sizesToUse =
      candidateSizes.length > 0 ? candidateSizes : fallbackSizes;

    const weights = sizesToUse.map((sz) => bw?.get(sz) ?? 1);
    const sumW = weights.reduce((s, w) => s + w, 0) || sizesToUse.length;
    const shares = weights.map((w) => (w / sumW) * 100);

    if (pending.ord >= pending.sld) {
      const addSld = allocateIntegerPieces(shares, pending.sld);
      const addUnsold = allocateIntegerPieces(shares, pending.ord - pending.sld);
      sizesToUse.forEach((sz, idx) => {
        const o = addSld[idx] + addUnsold[idx];
        const s = addSld[idx];
        if (o > 0 || s > 0) addSizeMetric(bucket, sz, o, s);
      });
    } else {
      const addOrd = allocateIntegerPieces(shares, pending.ord);
      const addSld = allocateIntegerPieces(shares, pending.sld);
      sizesToUse.forEach((sz, idx) => {
        if (addOrd[idx] > 0 || addSld[idx] > 0) {
          addSizeMetric(bucket, sz, addOrd[idx], addSld[idx]);
        }
      });
    }
  }

  const groups: SizeCurveGroup[] = [];
  let grandSellIn = 0;
  let grandSold = 0;
  let grandStock = 0;
  let grandExcess = 0;

  for (const [bucketKey, bucket] of buckets.entries()) {
    const sortedEntries = Array.from(bucket.sizes.entries()).sort(([a], [b]) =>
      compareSizesInScale(a, b, bucket.scale)
    );

    const totalSellIn = sortedEntries.reduce((s, [, v]) => s + v.sellIn, 0);
    const totalSold = sortedEntries.reduce((s, [, v]) => s + v.sold, 0);
    const totalStock = sortedEntries.reduce(
      (s, [, v]) => s + Math.max(v.sellIn - v.sold, 0),
      0
    );
    const excessUnits = sortedEntries.reduce((s, [, v]) => s + v.excessUnits, 0);
    const avgSellOutPct = totalSellIn > 0 ? (totalSold / totalSellIn) * 100 : 0;

    grandSellIn += totalSellIn;
    grandSold += totalSold;
    grandStock += totalStock;
    grandExcess += excessUnits;

    // Step 1: Compute potential demand per size correcting stock-outs (>=80%) & overstock (<40%)
    const potentialWeights = sortedEntries.map(([, v]) => {
      const sellOutPct = v.sellIn > 0 ? (v.sold / v.sellIn) * 100 : v.sold > 0 ? 100 : 0;
      // Base demand anchored to real sold; small residual floor for zero-sale ordered sizes
      const baseDemand = v.sold > 0 ? v.sold : v.sellIn * 0.12;

      let factor = 1;
      if (sellOutPct >= 80) {
        // Early stock-out lost-sales uplift (+15% to +37.5% proportional to stock-out severity)
        const extraRatio = Math.min((sellOutPct - 80) / 20, 1.5);
        factor = 1.15 + 0.15 * extraRatio;
      } else if (sellOutPct < 40) {
        // Overstock / markdown risk reduction (0.60x to 0.82x)
        const deficitRatio = Math.max(0, Math.min(1, (40 - sellOutPct) / 40));
        factor = 0.82 - 0.22 * deficitRatio;
      } else {
        // Physiological equilibrium anchored lightly to category benchmark
        const relDiff = (sellOutPct - avgSellOutPct) / 250;
        factor = 1 + Math.max(-0.08, Math.min(0.08, relDiff));
      }

      return Math.max(0, baseDemand * factor);
    });

    const totalPotential = potentialWeights.reduce((s, w) => s + w, 0);
    const recommendedShares = sortedEntries.map((_, idx) => {
      if (totalPotential > 0) return (potentialWeights[idx] / totalPotential) * 100;
      return sortedEntries.length > 0 ? 100 / sortedEntries.length : 0;
    });

    const simulatedQuantities = allocateIntegerPieces(recommendedShares, simulatedBudget);

    const rows: SizeCurveRow[] = sortedEntries.map(([size, v], idx) => {
      const sellOutPct = v.sellIn > 0 ? (v.sold / v.sellIn) * 100 : v.sold > 0 ? 100 : 0;
      const stock = Math.max(v.sellIn - v.sold, 0);
      const currentSharePct = totalSellIn > 0 ? (v.sellIn / totalSellIn) * 100 : 0;
      const realSoldSharePct =
        totalSold > 0 ? (v.sold / totalSold) * 100 : currentSharePct;
      const recommendedSharePct = recommendedShares[idx];
      const deltaPct = recommendedSharePct - currentSharePct;

      let action: BuyerActionType = 'confirm';
      if (v.hasDiscrepancy || v.sold > v.sellIn) {
        action = 'stock_check';
      } else if (
        sellOutPct >= 80 ||
        (sellOutPct >= avgSellOutPct + 12 && deltaPct >= 1.0)
      ) {
        action = 'increase';
      } else if (
        sellOutPct < 40 ||
        (deltaPct <= -1.5 && sellOutPct < avgSellOutPct)
      ) {
        action = 'cut';
      }

      return {
        macroCategory: bucket.macroCategory,
        scale: bucket.scale,
        size,
        sellIn: v.sellIn,
        sold: v.sold,
        stock,
        excessUnits: v.excessUnits,
        hasDiscrepancy: v.hasDiscrepancy,
        sellOutPct,
        categoryAvgPct: avgSellOutPct,
        currentSharePct,
        realSoldSharePct,
        recommendedSharePct,
        deltaPct,
        simulatedQty: simulatedQuantities[idx],
        action,
      };
    });

    groups.push({
      id: bucketKey,
      macroCategory: bucket.macroCategory,
      scale: bucket.scale,
      totalSellIn,
      totalSold,
      totalStock,
      excessUnits,
      avgSellOutPct,
      skuCount: bucket.skuKeys.size,
      estimatedFromUUnits: bucket.estimatedFromUUnits,
      rows,
    });
  }

  groups.sort((a, b) => {
    const ma = MACRO_CATEGORY_ORDER.indexOf(a.macroCategory);
    const mb = MACRO_CATEGORY_ORDER.indexOf(b.macroCategory);
    if (ma !== mb) return ma - mb;
    return (
      SIZE_SCALE_ORDER.indexOf(a.scale) - SIZE_SCALE_ORDER.indexOf(b.scale)
    );
  });

  return {
    groups,
    totalSellIn: grandSellIn,
    totalSold: grandSold,
    totalStock: grandStock,
    excessUnits: grandExcess,
    avgSellOutPct: grandSellIn > 0 ? (grandSold / grandSellIn) * 100 : 0,
  };
}

export function formatActionLabel(
  row: SizeCurveRow,
  lang: Lang
): string {
  const deltaStr = `${row.deltaPct >= 0 ? '+' : ''}${row.deltaPct.toFixed(1).replace('.', ',')}%`;
  if (lang === 'ru') {
    switch (row.action) {
      case 'stock_check':
        return `Проверить остаток (+${row.excessUnits} перем.)`;
      case 'increase':
        return `Увеличить (${deltaStr})`;
      case 'cut':
        return `Сократить (${deltaStr})`;
      case 'confirm':
        return 'Подтвердить';
    }
  }
  switch (row.action) {
    case 'stock_check':
      return `Verifica Stock (${row.excessUnits > 0 ? `+${row.excessUnits} trasf.` : 'discrepanza'})`;
    case 'increase':
      return `Aumentare (${deltaStr})`;
    case 'cut':
      return `Tagliare (${deltaStr})`;
    case 'confirm':
      return 'Confermare';
  }
}

function fmtCsvDecimal(val: number, decimals = 1): string {
  return val.toFixed(decimals).replace('.', ',');
}

function sanitizeFileToken(s: string): string {
  return (
    (s || 'Tutti_i_Negozi')
      .trim()
      .replace(/[^\p{L}\p{N}_-]+/gu, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Tutti_i_Negozi'
  );
}

export interface CsvExportTarget {
  scopeName: string;
  scopeCode: string;
  items: ProductItem[];
}

export interface ColorSizeCurveRow extends SizeCurveRow {
  modelName: string;
  colorName: string;
  colorCode: string;
  colorSellInTotal: number;
  categorySellInTotal: number;
  sellInCost: number;
  retailCost: number;
  unitWhs: number;
  unitRtl: number;
}

export interface ColorSizeCurveGroup {
  id: string;
  macroCategory: MacroCategory;
  scale: SizeScaleId;
  totalSellIn: number;
  totalSellInCost: number;
  totalRetailCost: number;
  totalSold: number;
  totalStock: number;
  excessUnits: number;
  avgSellOutPct: number;
  rows: ColorSizeCurveRow[];
}

export function extractColorIdentity(
  rawColor: string,
  rawCc: string
): { colorName: string; colorCode: string } {
  const code = (rawCc || '').replace(/\s+/g, ' ').trim();
  const primary = String(rawColor || '').split(' · ')[0].trim();

  // Handle Cyrillic prefix with Latin Italian color in parentheses, e.g. "Черный (Nero)"
  const parenMatches = Array.from(primary.matchAll(/\(([^)]+)\)/g)).map((m) =>
    m[1].trim()
  );
  const latinInParens = parenMatches.find((p) => /[A-Za-z]/.test(p));

  const withoutParens = primary.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const hasCyrillicOnly =
    /[\u0400-\u04FF]/.test(withoutParens) && !/[A-Za-z]/.test(withoutParens);

  const colorName =
    hasCyrillicOnly && latinInParens
      ? latinInParens
      : withoutParens || latinInParens || code || '—';

  return {
    colorName,
    colorCode: code || '—',
  };
}

function computeDemandFactor(sellOutPct: number, avgSellOutPct: number): number {
  if (sellOutPct >= 80) {
    const extraRatio = Math.min((sellOutPct - 80) / 20, 1.5);
    return 1.15 + 0.15 * extraRatio;
  }
  if (sellOutPct < 40) {
    const deficitRatio = Math.max(0, Math.min(1, (40 - sellOutPct) / 40));
    return 0.82 - 0.22 * deficitRatio;
  }
  const relDiff = (sellOutPct - avgSellOutPct) / 250;
  return 1 + Math.max(-0.08, Math.min(0.08, relDiff));
}

export function computeColorSizeCurveGroups(
  items: ProductItem[],
  simulatedBudget = 500
): ColorSizeCurveGroup[] {
  type CellMetrics = {
    modelName: string;
    modelKey: string;
    colorName: string;
    colorCode: string;
    colorKey: string;
    size: string;
    sellIn: number;
    sellInCost: number;
    retailCost: number;
    fallbackWhsSum: number;
    fallbackRtlSum: number;
    fallbackCount: number;
    sold: number;
    excessUnits: number;
    hasDiscrepancy: boolean;
  };

  type Bucket = {
    macroCategory: MacroCategory;
    scale: SizeScaleId;
    modelSellInTotals: Map<string, number>;
    colorSellInTotals: Map<string, number>;
    cells: Map<string, CellMetrics>;
  };

  const buckets = new Map<string, Bucket>();

  for (const item of items) {
    const macroCategory = mapCategoryToMacro(item.cat);
    const modelName = (item.name || '').trim() || '—';
    const modelKey = modelName.toUpperCase();
    const { colorName, colorCode } = extractColorIdentity(item.color, item.cc);
    const colorKey = `${colorName.toUpperCase()}__${colorCode}`;
    const unitWhs = Number(item.whs || 0);
    const unitRtl = Number(item.rtl || 0);

    for (const [rawSize, [rawOrd, rawSld]] of Object.entries(item.sizes)) {
      const ord = Number(rawOrd || 0);
      const sld = Number(rawSld || 0);
      if (ord <= 0 && sld <= 0) continue;

      const size = rawSize.trim().toUpperCase() || 'U';
      const scale = detectSizeScale(size, macroCategory);
      const bucketKey = `${macroCategory}__${scale}`;

      let bucket = buckets.get(bucketKey);
      if (!bucket) {
        bucket = {
          macroCategory,
          scale,
          modelSellInTotals: new Map(),
          colorSellInTotals: new Map(),
          cells: new Map(),
        };
        buckets.set(bucketKey, bucket);
      }

      bucket.modelSellInTotals.set(
        modelKey,
        (bucket.modelSellInTotals.get(modelKey) ?? 0) + ord
      );
      bucket.colorSellInTotals.set(
        colorKey,
        (bucket.colorSellInTotals.get(colorKey) ?? 0) + ord
      );

      const cellKey = `${modelKey}__${colorKey}__${size}`;
      const cur = bucket.cells.get(cellKey) ?? {
        modelName,
        modelKey,
        colorName,
        colorCode,
        colorKey,
        size,
        sellIn: 0,
        sellInCost: 0,
        retailCost: 0,
        fallbackWhsSum: 0,
        fallbackRtlSum: 0,
        fallbackCount: 0,
        sold: 0,
        excessUnits: 0,
        hasDiscrepancy: false,
      };
      cur.sellIn += ord;
      cur.sellInCost += ord * unitWhs;
      cur.retailCost += ord * unitRtl;
      cur.fallbackWhsSum += unitWhs;
      cur.fallbackRtlSum += unitRtl;
      cur.fallbackCount += 1;
      cur.sold += sld;
      if (sld > ord) {
        cur.excessUnits += sld - ord;
        cur.hasDiscrepancy = true;
      }
      bucket.cells.set(cellKey, cur);
    }
  }

  const groups: ColorSizeCurveGroup[] = [];

  for (const [bucketKey, bucket] of buckets.entries()) {
    const sortedCells = Array.from(bucket.cells.values()).sort((a, b) => {
      if (a.modelKey !== b.modelKey) {
        const modB = bucket.modelSellInTotals.get(b.modelKey) ?? 0;
        const modA = bucket.modelSellInTotals.get(a.modelKey) ?? 0;
        if (modB !== modA) return modB - modA;
        return a.modelName.localeCompare(b.modelName, 'it');
      }
      if (a.colorKey !== b.colorKey) {
        const totB = bucket.colorSellInTotals.get(b.colorKey) ?? 0;
        const totA = bucket.colorSellInTotals.get(a.colorKey) ?? 0;
        if (totB !== totA) return totB - totA;
        const cmpName = a.colorName.localeCompare(b.colorName, 'it');
        if (cmpName !== 0) return cmpName;
        return a.colorCode.localeCompare(b.colorCode, 'it');
      }
      return compareSizesInScale(a.size, b.size, bucket.scale);
    });

    const totalSellIn = sortedCells.reduce((s, v) => s + v.sellIn, 0);
    const totalSellInCost = sortedCells.reduce((s, v) => s + v.sellInCost, 0);
    const totalRetailCost = sortedCells.reduce((s, v) => s + v.retailCost, 0);
    const totalSold = sortedCells.reduce((s, v) => s + v.sold, 0);
    const totalStock = sortedCells.reduce(
      (s, v) => s + Math.max(v.sellIn - v.sold, 0),
      0
    );
    const excessUnits = sortedCells.reduce((s, v) => s + v.excessUnits, 0);
    const avgSellOutPct = totalSellIn > 0 ? (totalSold / totalSellIn) * 100 : 0;

    const potentialWeights = sortedCells.map((v) => {
      const sellOutPct =
        v.sellIn > 0 ? (v.sold / v.sellIn) * 100 : v.sold > 0 ? 100 : 0;
      const baseDemand = v.sold > 0 ? v.sold : v.sellIn * 0.12;
      const factor = computeDemandFactor(sellOutPct, avgSellOutPct);
      return Math.max(0, baseDemand * factor);
    });

    const totalPotential = potentialWeights.reduce((s, w) => s + w, 0);
    const recommendedShares = sortedCells.map((_, idx) => {
      if (totalPotential > 0) return (potentialWeights[idx] / totalPotential) * 100;
      return sortedCells.length > 0 ? 100 / sortedCells.length : 0;
    });

    const simulatedQuantities = allocateIntegerPieces(
      recommendedShares,
      simulatedBudget
    );

    const rows: ColorSizeCurveRow[] = sortedCells.map((v, idx) => {
      const sellOutPct =
        v.sellIn > 0 ? (v.sold / v.sellIn) * 100 : v.sold > 0 ? 100 : 0;
      const stock = Math.max(v.sellIn - v.sold, 0);
      const currentSharePct = totalSellIn > 0 ? (v.sellIn / totalSellIn) * 100 : 0;
      const realSoldSharePct =
        totalSold > 0 ? (v.sold / totalSold) * 100 : currentSharePct;
      const recommendedSharePct = recommendedShares[idx];
      const deltaPct = recommendedSharePct - currentSharePct;

      let action: BuyerActionType = 'confirm';
      if (v.hasDiscrepancy || v.sold > v.sellIn) {
        action = 'stock_check';
      } else if (
        sellOutPct >= 80 ||
        (sellOutPct >= avgSellOutPct + 12 && deltaPct >= 1.0)
      ) {
        action = 'increase';
      } else if (
        sellOutPct < 40 ||
        (deltaPct <= -1.5 && sellOutPct < avgSellOutPct)
      ) {
        action = 'cut';
      }

      const unitWhs =
        v.sellIn > 0
          ? v.sellInCost / v.sellIn
          : v.fallbackCount > 0
            ? v.fallbackWhsSum / v.fallbackCount
            : 0;
      const unitRtl =
        v.sellIn > 0
          ? v.retailCost / v.sellIn
          : v.fallbackCount > 0
            ? v.fallbackRtlSum / v.fallbackCount
            : 0;

      return {
        macroCategory: bucket.macroCategory,
        scale: bucket.scale,
        modelName: v.modelName,
        colorName: v.colorName,
        colorCode: v.colorCode,
        colorSellInTotal: bucket.colorSellInTotals.get(v.colorKey) ?? v.sellIn,
        categorySellInTotal: totalSellIn,
        size: v.size,
        sellIn: v.sellIn,
        sellInCost: v.sellInCost,
        retailCost: v.retailCost,
        unitWhs,
        unitRtl,
        sold: v.sold,
        stock,
        excessUnits: v.excessUnits,
        hasDiscrepancy: v.hasDiscrepancy,
        sellOutPct,
        categoryAvgPct: avgSellOutPct,
        currentSharePct,
        realSoldSharePct,
        recommendedSharePct,
        deltaPct,
        simulatedQty: simulatedQuantities[idx],
        action,
      };
    });

    groups.push({
      id: bucketKey,
      macroCategory: bucket.macroCategory,
      scale: bucket.scale,
      totalSellIn,
      totalSellInCost,
      totalRetailCost,
      totalSold,
      totalStock,
      excessUnits,
      avgSellOutPct,
      rows,
    });
  }

  groups.sort((a, b) => {
    const ma = MACRO_CATEGORY_ORDER.indexOf(a.macroCategory);
    const mb = MACRO_CATEGORY_ORDER.indexOf(b.macroCategory);
    if (ma !== mb) return ma - mb;
    return (
      SIZE_SCALE_ORDER.indexOf(a.scale) - SIZE_SCALE_ORDER.indexOf(b.scale)
    );
  });

  return groups;
}

export interface StoreIntegrityAudit {
  storeId: string;
  storeName: string;
  realSellIn: number;
  realMatchedSellOut: number;
  unmatchedSellOut: number;
  realTotalSellOut: number;
  storeSoldTotal: number;
  realStock: number;
  sizedSellIn: number;
  sizedSellOut: number;
  uUnsoldStock: number;
  storeTotalMismatch: boolean;
  identicalSellInOut: boolean;
  partialSizeSource: boolean;
}

export interface ScopeVerificationResult {
  passed: boolean;
  totalSellIn: number;
  totalMatchedSellOut: number;
  totalUnmatchedSellOut: number;
  totalRealSellOut: number;
  totalStock: number;
  storeAudits: StoreIntegrityAudit[];
  partialSizeStores: StoreIntegrityAudit[];
  identicalStores: StoreIntegrityAudit[];
  mismatchedStores: StoreIntegrityAudit[];
  errors: string[];
}

export interface ExportVerificationResult extends ScopeVerificationResult {
  exportedRows: number;
  csvSellIn: number;
  csvSellOut: number;
  csvStock: number;
  filename: string;
  downloadTriggered: boolean;
}

export function verifyScopeSellOutIntegrity(
  stores: StoreRecord[],
  items: ProductItem[],
  macroFilter: MacroCategory | 'all' = 'all',
  scaleFilter: SizeScaleId | 'all' = 'all',
  isLineFiltered = false
): ScopeVerificationResult {
  const storeAudits: StoreIntegrityAudit[] = [];
  let totalSellIn = 0;
  let totalMatchedSellOut = 0;
  let totalUnmatchedSellOut = 0;
  let totalStock = 0;

  for (const st of stores) {
    const stItems = items.filter((i) => i.storeId === st.id);
    if (stItems.length === 0 && st.unmatched === 0) continue;

    let realSellIn = 0;
    let realMatchedSellOut = 0;
    let realStock = 0;
    let sizedSellIn = 0;
    let sizedSellOut = 0;
    let uUnsoldStock = 0;
    let fullStoreMatchedOut = 0;
    let fullStoreSellIn = 0;

    for (const item of stItems) {
      const macroCategory = mapCategoryToMacro(item.cat);
      for (const [rawSize, [rawOrd, rawSld]] of Object.entries(item.sizes)) {
        const ord = Number(rawOrd || 0);
        const sld = Number(rawSld || 0);
        if (ord <= 0 && sld <= 0) continue;

        fullStoreSellIn += ord;
        fullStoreMatchedOut += sld;

        const size = rawSize.trim().toUpperCase() || 'U';
        const scale = detectSizeScale(size, macroCategory);
        if (macroFilter !== 'all' && macroCategory !== macroFilter) continue;
        if (scaleFilter !== 'all' && scale !== scaleFilter) continue;

        realSellIn += ord;
        realMatchedSellOut += sld;
        realStock += Math.max(ord - sld, 0);

        if (size === 'U') {
          if (macroCategory !== 'Accessori/Taglia Unica' && ord > sld) {
            uUnsoldStock += ord - sld;
          }
        } else {
          sizedSellIn += ord;
          sizedSellOut += sld;
        }
      }
    }

    const unmatchedSellOut =
      !isLineFiltered && macroFilter === 'all' && scaleFilter === 'all'
        ? st.unmatched
        : 0;
    const realTotalSellOut = realMatchedSellOut + unmatchedSellOut;
    const isUnfiltered =
      !isLineFiltered && macroFilter === 'all' && scaleFilter === 'all';
    const storeTotalMismatch =
      isUnfiltered && st.soldTotal !== fullStoreMatchedOut + st.unmatched;
    const identicalSellInOut =
      fullStoreSellIn > 0 && fullStoreSellIn === fullStoreMatchedOut;
    const partialSizeSource =
      sizedSellIn > 0 && sizedSellIn === sizedSellOut && uUnsoldStock > 0;

    totalSellIn += realSellIn;
    totalMatchedSellOut += realMatchedSellOut;
    totalUnmatchedSellOut += unmatchedSellOut;
    totalStock += realStock;

    storeAudits.push({
      storeId: st.id,
      storeName: st.groupName ? `${st.name} · ${st.groupName}` : st.name,
      realSellIn,
      realMatchedSellOut,
      unmatchedSellOut,
      realTotalSellOut,
      storeSoldTotal: st.soldTotal,
      realStock,
      sizedSellIn,
      sizedSellOut,
      uUnsoldStock,
      storeTotalMismatch,
      identicalSellInOut,
      partialSizeSource,
    });
  }

  const mismatchedStores = storeAudits.filter((a) => a.storeTotalMismatch);
  const identicalStores = storeAudits.filter((a) => a.identicalSellInOut);
  const partialSizeStores = storeAudits.filter((a) => a.partialSizeSource);

  const errors: string[] = [];
  for (const m of mismatchedStores) {
    errors.push(
      `${m.storeName}: soldTotal (${m.storeSoldTotal}) != sell-out reale (${m.realTotalSellOut})`
    );
  }
  for (const eq of identicalStores) {
    errors.push(
      `${eq.storeName}: Sell-In (${eq.realSellIn}) identico al Sell-Out (${eq.realMatchedSellOut})`
    );
  }

  return {
    passed: errors.length === 0,
    totalSellIn,
    totalMatchedSellOut,
    totalUnmatchedSellOut,
    totalRealSellOut: totalMatchedSellOut + totalUnmatchedSellOut,
    totalStock,
    storeAudits,
    partialSizeStores,
    identicalStores,
    mismatchedStores,
    errors,
  };
}

export interface PieVerificationResult {
  passed: boolean;
  totalPiesChecked: number;
  totalSellIn: number;
  totalSold: number;
  totalStock: number;
  errors: string[];
}

export function verifySizeCurvePies(
  groups: SizeCurveGroup[],
  scopeIntegrity?: ScopeVerificationResult
): PieVerificationResult {
  const errors: string[] = [];
  let totalPiesChecked = 0;
  let grandSellIn = 0;
  let grandSold = 0;
  let grandStock = 0;

  for (const group of groups) {
    let groupSellIn = 0;
    let groupSold = 0;
    let groupStock = 0;

    for (const row of group.rows) {
      totalPiesChecked += 1;
      const pieSold = row.sold;
      const pieRemaining = Math.max(row.sellIn - row.sold, 0);

      if (row.stock !== pieRemaining) {
        errors.push(
          `${group.macroCategory} ${row.size}: giacenza tabella (${row.stock}) != rimanenze torta (${pieRemaining})`
        );
      }

      if (row.sold <= row.sellIn) {
        if (pieSold + pieRemaining !== row.sellIn) {
          errors.push(
            `${group.macroCategory} ${row.size}: Venduto (${pieSold}) + Rimanenze (${pieRemaining}) != Sell-In (${row.sellIn})`
          );
        }
      } else {
        if (pieRemaining !== 0 || row.excessUnits < pieSold - row.sellIn) {
          errors.push(
            `${group.macroCategory} ${row.size}: eccedenza venduto su torta (${pieSold - row.sellIn}) > excessUnits (${row.excessUnits})`
          );
        }
      }

      const ratio =
        row.sellIn > 0
          ? Math.min(Math.max(row.sold / row.sellIn, 0), 1)
          : row.sold > 0
            ? 1
            : 0;
      const redDeg = ratio * 360;
      const grayDeg = 360 - redDeg;
      if (Math.abs(redDeg + grayDeg - 360) > 0.001) {
        errors.push(
          `${group.macroCategory} ${row.size}: somma angoli torta (${(redDeg + grayDeg).toFixed(2)}°) != 360°`
        );
      }

      const expectedPct =
        row.sellIn > 0 ? (row.sold / row.sellIn) * 100 : row.sold > 0 ? 100 : 0;
      if (Math.abs(row.sellOutPct - expectedPct) > 0.01) {
        errors.push(
          `${group.macroCategory} ${row.size}: Sell-Out % (${row.sellOutPct.toFixed(2)}) != atteso (${expectedPct.toFixed(2)})`
        );
      }

      groupSellIn += row.sellIn;
      groupSold += pieSold;
      groupStock += pieRemaining;
    }

    if (groupSellIn !== group.totalSellIn) {
      errors.push(
        `${group.macroCategory} (${group.scale}): somma Sell-In torte (${groupSellIn}) != totale gruppo (${group.totalSellIn})`
      );
    }
    if (groupSold !== group.totalSold) {
      errors.push(
        `${group.macroCategory} (${group.scale}): somma Sell-Out torte (${groupSold}) != totale gruppo (${group.totalSold})`
      );
    }
    if (groupStock !== group.totalStock) {
      errors.push(
        `${group.macroCategory} (${group.scale}): somma Rimanenze torte (${groupStock}) != totale gruppo (${group.totalStock})`
      );
    }

    grandSellIn += groupSellIn;
    grandSold += groupSold;
    grandStock += groupStock;
  }

  if (scopeIntegrity) {
    if (grandSellIn !== scopeIntegrity.totalSellIn) {
      errors.push(
        `Totale Sell-In torte (${grandSellIn}) != Sell-In ambito (${scopeIntegrity.totalSellIn})`
      );
    }
    if (grandSold !== scopeIntegrity.totalMatchedSellOut) {
      errors.push(
        `Totale Sell-Out torte (${grandSold}) != Sell-Out ambito (${scopeIntegrity.totalMatchedSellOut})`
      );
    }
    if (grandStock > scopeIntegrity.totalStock) {
      errors.push(
        `Totale Rimanenze torte (${grandStock}) > Giacenza SKU ambito (${scopeIntegrity.totalStock})`
      );
    }
  }

  return {
    passed: errors.length === 0,
    totalPiesChecked,
    totalSellIn: grandSellIn,
    totalSold: grandSold,
    totalStock: grandStock,
    errors,
  };
}

export const FINAL_SOLD_SIZE_ORDER = [
  'U',
  '38',
  'XS',
  '40',
  '42',
  'S',
  '44',
  'M',
  '46',
  '48',
  'L',
  '50',
  'XL',
] as const;

export interface FinalSoldBarItem {
  size: string;
  sold: number;
  sellIn: number;
  sellOutPct: number;
  kind: 'one_size' | 'numeric' | 'alpha' | 'shoes' | 'unmatched';
}

export interface FinalChartVerificationResult {
  passed: boolean;
  bars: FinalSoldBarItem[];
  reconciliationBars: FinalSoldBarItem[];
  sizeBarsTotalSold: number;
  shoesSold: number;
  unmatchedSold: number;
  extraSizesSold: number;
  chartGrandTotalSold: number;
  expectedRealTotalSold: number;
  errors: string[];
}

export function verifyFinalSoldChart(
  groups: SizeCurveGroup[],
  scopeIntegrity: ScopeVerificationResult,
  options?: {
    checkScopeMatch?: boolean;
    expectedStoreSoldTotal?: number;
  }
): FinalChartVerificationResult {
  const checkScopeMatch = options?.checkScopeMatch ?? true;
  const targetSet = new Set<string>(FINAL_SOLD_SIZE_ORDER);
  const soldBySize = new Map<string, number>();
  const sellInBySize = new Map<string, number>();

  for (const sz of FINAL_SOLD_SIZE_ORDER) {
    soldBySize.set(sz, 0);
    sellInBySize.set(sz, 0);
  }

  let groupsTotalSold = 0;
  let extraSizesSold = 0;
  let extraSizesSellIn = 0;
  let shoesSold = 0;
  let shoesSellIn = 0;

  for (const grp of groups) {
    groupsTotalSold += grp.totalSold;
    if (grp.scale === 'shoes') {
      shoesSold += grp.totalSold;
      shoesSellIn += grp.totalSellIn;
      continue;
    }

    for (const row of grp.rows) {
      const sz = row.size.trim().toUpperCase() || 'U';
      if (targetSet.has(sz)) {
        soldBySize.set(sz, (soldBySize.get(sz) ?? 0) + row.sold);
        sellInBySize.set(sz, (sellInBySize.get(sz) ?? 0) + row.sellIn);
      } else {
        extraSizesSold += row.sold;
        extraSizesSellIn += row.sellIn;
      }
    }
  }

  const getKind = (sz: string): FinalSoldBarItem['kind'] => {
    if (sz === 'U') return 'one_size';
    if (sz === 'XS' || sz === 'S' || sz === 'M' || sz === 'L' || sz === 'XL') {
      return 'alpha';
    }
    return 'numeric';
  };

  const bars: FinalSoldBarItem[] = FINAL_SOLD_SIZE_ORDER.map((sz) => {
    const sold = soldBySize.get(sz) ?? 0;
    const sellIn = sellInBySize.get(sz) ?? 0;
    return {
      size: sz,
      sold,
      sellIn,
      sellOutPct: sellIn > 0 ? (sold / sellIn) * 100 : sold > 0 ? 100 : 0,
      kind: getKind(sz),
    };
  });

  const sizeBarsTotalSold = bars.reduce((s, b) => s + b.sold, 0);
  const unmatchedSold = scopeIntegrity.totalUnmatchedSellOut;

  const reconciliationBars: FinalSoldBarItem[] = [];
  if (shoesSold > 0) {
    reconciliationBars.push({
      size: 'Calz.',
      sold: shoesSold,
      sellIn: shoesSellIn,
      sellOutPct: shoesSellIn > 0 ? (shoesSold / shoesSellIn) * 100 : 100,
      kind: 'shoes',
    });
  }
  if (extraSizesSold > 0) {
    reconciliationBars.push({
      size: 'Altre',
      sold: extraSizesSold,
      sellIn: extraSizesSellIn,
      sellOutPct: extraSizesSellIn > 0 ? (extraSizesSold / extraSizesSellIn) * 100 : 100,
      kind: 'numeric',
    });
  }
  if (unmatchedSold > 0) {
    reconciliationBars.push({
      size: 'Extra',
      sold: unmatchedSold,
      sellIn: 0,
      sellOutPct: 0,
      kind: 'unmatched',
    });
  }

  const matchedFromChart = sizeBarsTotalSold + extraSizesSold + shoesSold;
  const chartGrandTotalSold = matchedFromChart + unmatchedSold;
  const expectedRealTotalSold = checkScopeMatch
    ? scopeIntegrity.totalRealSellOut
    : groupsTotalSold + unmatchedSold;

  const errors: string[] = [];
  if (matchedFromChart !== groupsTotalSold) {
    errors.push(
      `Somma barre abbinate (${matchedFromChart}) != totale gruppi visibili (${groupsTotalSold})`
    );
  }
  if (checkScopeMatch && matchedFromChart !== scopeIntegrity.totalMatchedSellOut) {
    errors.push(
      `Somma barre abbinate (${matchedFromChart}) != Sell-Out abbinato ambito (${scopeIntegrity.totalMatchedSellOut})`
    );
  }
  if (chartGrandTotalSold !== expectedRealTotalSold) {
    errors.push(
      `Totale grafico finale (${chartGrandTotalSold}) != totale pezzi venduti reali (${expectedRealTotalSold})`
    );
  }
  if (
    options?.expectedStoreSoldTotal !== undefined &&
    chartGrandTotalSold !== options.expectedStoreSoldTotal
  ) {
    errors.push(
      `Totale grafico finale (${chartGrandTotalSold}) != somma soldTotal negozi (${options.expectedStoreSoldTotal})`
    );
  }

  return {
    passed: errors.length === 0,
    bars,
    reconciliationBars,
    sizeBarsTotalSold,
    shoesSold,
    unmatchedSold,
    extraSizesSold,
    chartGrandTotalSold,
    expectedRealTotalSold,
    errors,
  };
}

function parseSemicolonCsvRow(line: string): string[] {
  const cols: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ';' && !inQuotes) {
      cols.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur);
  return cols;
}

export function exportSizeCurveCsv({
  groups,
  items,
  stores,
  simulatedBudget = 500,
  macroFilter = 'all',
  scaleFilter = 'all',
  isLineFiltered = false,
  scopeName,
  scopeCode,
  fileLabel,
  lang,
  cutOffDate = '2026-12-01',
  multiStoreTargets,
  storesById,
}: {
  groups: SizeCurveGroup[];
  items?: ProductItem[];
  stores?: StoreRecord[];
  simulatedBudget?: number;
  macroFilter?: MacroCategory | 'all';
  scaleFilter?: SizeScaleId | 'all';
  isLineFiltered?: boolean;
  scopeName: string;
  scopeCode: string;
  fileLabel?: string;
  lang: Lang;
  cutOffDate?: string;
  multiStoreTargets?: {
    stores: StoreRecord[];
    items: ProductItem[];
    simulatedBudget: number;
    macroFilter: MacroCategory | 'all';
    scaleFilter: SizeScaleId | 'all';
  };
  storesById?: Map<string, StoreRecord>;
}): ExportVerificationResult {
  const headers = [
    'Nome_Punto_Vendita',
    'Categoria_Merceologica',
    'Modello',
    'Codice_Colore',
    'Taglia',
    'Pezzi_Ordinati_Sell_In',
    'Costo_Sell_In_EUR',
    'Prezzo_Sell_Out_EUR',
    'Pezzi_venduti_Sell_Out',
    'Giacenza_Attuale_Pz',
    'Sell_Out_Pct',
  ];

  const esc = (v: unknown) => {
    const s = String(v ?? '');
    if (s.includes(';') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const fmtPctClean = (pct: number): string | number => {
    const rounded1 = Math.round(pct * 10) / 10;
    return Number.isInteger(rounded1) ? rounded1 : fmtCsvDecimal(rounded1, 1);
  };

  const pushColorGroupRows = (
    rowsOut: string[],
    targetName: string,
    colorGroups: ColorSizeCurveGroup[],
    activeMacro: MacroCategory | 'all',
    activeScale: SizeScaleId | 'all'
  ) => {
    for (const grp of colorGroups) {
      if (activeMacro !== 'all' && grp.macroCategory !== activeMacro) continue;
      if (activeScale !== 'all' && grp.scale !== activeScale) continue;
      for (const r of grp.rows) {
        const unitSellInCost = Math.round(r.unitWhs);
        const unitSellOutPrice = Math.round(r.unitRtl);
        rowsOut.push(
          [
            targetName,
            r.macroCategory,
            r.modelName,
            r.colorCode,
            r.size,
            r.sellIn,
            unitSellInCost,
            unitSellOutPrice,
            r.sold,
            r.stock,
            fmtPctClean(r.sellOutPct),
          ]
            .map(esc)
            .join(';')
        );
      }
    }
  };

  const rowsOut: string[] = [];
  let expectedExportStock = 0;

  const sumGroupStock = (
    colorGroups: ColorSizeCurveGroup[],
    activeMacro: MacroCategory | 'all',
    activeScale: SizeScaleId | 'all'
  ) => {
    let acc = 0;
    for (const grp of colorGroups) {
      if (activeMacro !== 'all' && grp.macroCategory !== activeMacro) continue;
      if (activeScale !== 'all' && grp.scale !== activeScale) continue;
      acc += grp.totalStock;
    }
    return acc;
  };

  if (multiStoreTargets) {
    for (const st of multiStoreTargets.stores) {
      const stItems = multiStoreTargets.items.filter((i) => i.storeId === st.id);
      if (stItems.length === 0) continue;
      const stColorGroups = computeColorSizeCurveGroups(
        stItems,
        multiStoreTargets.simulatedBudget
      );
      expectedExportStock += sumGroupStock(
        stColorGroups,
        multiStoreTargets.macroFilter,
        multiStoreTargets.scaleFilter
      );
      const storeLabel = st.groupName ? `${st.name} · ${st.groupName}` : st.name;
      pushColorGroupRows(
        rowsOut,
        storeLabel,
        stColorGroups,
        multiStoreTargets.macroFilter,
        multiStoreTargets.scaleFilter
      );
    }
  } else if (items && items.length > 0) {
    const scopeColorGroups = computeColorSizeCurveGroups(items, simulatedBudget);
    expectedExportStock = sumGroupStock(scopeColorGroups, macroFilter, scaleFilter);
    pushColorGroupRows(
      rowsOut,
      scopeName,
      scopeColorGroups,
      macroFilter,
      scaleFilter
    );
  } else {
    for (const grp of groups) {
      expectedExportStock += grp.totalStock;
      for (const r of grp.rows) {
        rowsOut.push(
          [
            scopeName,
            r.macroCategory,
            '—',
            '—',
            r.size,
            r.sellIn,
            0,
            0,
            r.sold,
            r.stock,
            fmtPctClean(r.sellOutPct),
          ]
            .map(esc)
            .join(';')
        );
      }
    }
  }

  void storesById;
  void lang;
  const filename = `Curva_Taglie_Ottimizzata_${sanitizeFileToken(fileLabel || scopeName || scopeCode)}_${cutOffDate}.csv`;
  const csvContent = '\uFEFF' + [headers.join(';'), ...rowsOut].join('\r\n');

  // Loop di verifica integrità sui dati esportati vs dati reali
  const targetStores = multiStoreTargets?.stores ?? stores ?? [];
  const targetItems = multiStoreTargets?.items ?? items ?? [];
  const targetMacro = multiStoreTargets?.macroFilter ?? macroFilter;
  const targetScale = multiStoreTargets?.scaleFilter ?? scaleFilter;

  const integrityAudit: ScopeVerificationResult =
    targetStores.length > 0 && targetItems.length > 0
      ? verifyScopeSellOutIntegrity(
          targetStores,
          targetItems,
          targetMacro,
          targetScale,
          isLineFiltered
        )
      : {
          passed: true,
          totalSellIn: groups.reduce((s, g) => s + g.totalSellIn, 0),
          totalMatchedSellOut: groups.reduce((s, g) => s + g.totalSold, 0),
          totalUnmatchedSellOut: 0,
          totalRealSellOut: groups.reduce((s, g) => s + g.totalSold, 0),
          totalStock: groups.reduce((s, g) => s + g.totalStock, 0),
          storeAudits: [],
          partialSizeStores: [],
          identicalStores: [],
          mismatchedStores: [],
          errors: [],
        };

  let csvSellIn = 0;
  let csvSellOut = 0;
  let csvStock = 0;
  const loopErrors = [...integrityAudit.errors];

  const idxModel = headers.indexOf('Modello');
  const idxColor = headers.indexOf('Codice_Colore');
  const idxSize = headers.indexOf('Taglia');
  const idxIn = headers.indexOf('Pezzi_Ordinati_Sell_In');
  const idxOut = headers.indexOf('Pezzi_venduti_Sell_Out');
  const idxStock = headers.indexOf('Giacenza_Attuale_Pz');

  const csvLines = csvContent.replace(/^\uFEFF/, '').split('\r\n');
  for (let i = 1; i < csvLines.length; i++) {
    if (!csvLines[i]) continue;
    const cols = parseSemicolonCsvRow(csvLines[i]);
    if (cols.length !== headers.length) {
      loopErrors.push(`Riga ${i + 1}: attese ${headers.length} colonne, trovate ${cols.length}`);
      continue;
    }
    const rowIn = Number(cols[idxIn]) || 0;
    const rowOut = Number(cols[idxOut]) || 0;
    const rowStock = Number(cols[idxStock]) || 0;
    const expectedRowStock = Math.max(rowIn - rowOut, 0);
    if (rowStock !== expectedRowStock) {
      loopErrors.push(
        `Riga ${i + 1} (${cols[idxModel]} ${cols[idxColor]} ${cols[idxSize]}): giacenza ${rowStock} != ${expectedRowStock}`
      );
    }
    csvSellIn += rowIn;
    csvSellOut += rowOut;
    csvStock += rowStock;
  }

  if (csvSellIn !== integrityAudit.totalSellIn) {
    loopErrors.push(
      `Somma CSV Sell-In (${csvSellIn}) != Sell-In reale (${integrityAudit.totalSellIn})`
    );
  }
  if (csvSellOut !== integrityAudit.totalMatchedSellOut) {
    loopErrors.push(
      `Somma CSV Sell-Out (${csvSellOut}) != Sell-Out reale abbinato (${integrityAudit.totalMatchedSellOut})`
    );
  }
  if (csvStock !== expectedExportStock) {
    loopErrors.push(
      `Somma CSV Giacenza (${csvStock}) != Giacenza attesa (${expectedExportStock})`
    );
  }

  const passed = loopErrors.length === 0;
  if (passed) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    ...integrityAudit,
    passed,
    errors: loopErrors,
    exportedRows: rowsOut.length,
    csvSellIn,
    csvSellOut,
    csvStock,
    filename,
    downloadTriggered: passed,
  };
}

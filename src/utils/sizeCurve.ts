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
  simulatedBudget = 500
): SizeCurveAnalysis {
  type Bucket = {
    macroCategory: MacroCategory;
    scale: SizeScaleId;
    skuKeys: Set<string>;
    sizes: Map<
      string,
      {
        sellIn: number;
        sold: number;
        excessUnits: number;
        hasDiscrepancy: boolean;
      }
    >;
  };

  const buckets = new Map<string, Bucket>();

  for (const item of items) {
    const macroCategory = mapCategoryToMacro(item.cat);
    const skuKey = `${item.storeId}|${item.name}|${item.cc}`;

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
          skuKeys: new Set<string>(),
          sizes: new Map(),
        };
        buckets.set(bucketKey, bucket);
      }
      bucket.skuKeys.add(skuKey);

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
  colorName: string;
  colorCode: string;
  colorSellInTotal: number;
  categorySellInTotal: number;
  sellInCost: number;
  retailCost: number;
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
    colorName: string;
    colorCode: string;
    colorKey: string;
    size: string;
    sellIn: number;
    sellInCost: number;
    retailCost: number;
    sold: number;
    excessUnits: number;
    hasDiscrepancy: boolean;
  };

  type Bucket = {
    macroCategory: MacroCategory;
    scale: SizeScaleId;
    colorSellInTotals: Map<string, number>;
    cells: Map<string, CellMetrics>;
  };

  const buckets = new Map<string, Bucket>();

  for (const item of items) {
    const macroCategory = mapCategoryToMacro(item.cat);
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
          colorSellInTotals: new Map(),
          cells: new Map(),
        };
        buckets.set(bucketKey, bucket);
      }

      bucket.colorSellInTotals.set(
        colorKey,
        (bucket.colorSellInTotals.get(colorKey) ?? 0) + ord
      );

      const cellKey = `${colorKey}__${size}`;
      const cur = bucket.cells.get(cellKey) ?? {
        colorName,
        colorCode,
        colorKey,
        size,
        sellIn: 0,
        sellInCost: 0,
        retailCost: 0,
        sold: 0,
        excessUnits: 0,
        hasDiscrepancy: false,
      };
      cur.sellIn += ord;
      cur.sellInCost += ord * unitWhs;
      cur.retailCost += ord * unitRtl;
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

      return {
        macroCategory: bucket.macroCategory,
        scale: bucket.scale,
        colorName: v.colorName,
        colorCode: v.colorCode,
        colorSellInTotal: bucket.colorSellInTotals.get(v.colorKey) ?? v.sellIn,
        categorySellInTotal: totalSellIn,
        size: v.size,
        sellIn: v.sellIn,
        sellInCost: v.sellInCost,
        retailCost: v.retailCost,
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

export function exportSizeCurveCsv({
  groups,
  items,
  simulatedBudget = 500,
  macroFilter = 'all',
  scaleFilter = 'all',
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
  simulatedBudget?: number;
  macroFilter?: MacroCategory | 'all';
  scaleFilter?: SizeScaleId | 'all';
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
}) {
  const headers = [
    'Codice_Negozio',
    'Nome_Punto_Vendita',
    'Categoria_Merceologica',
    'Scala_Taglie',
    'Colore',
    'Codice_Colore',
    'Taglia',
    'Pezzi_Ordinati_Sell_In',
    'Costo_Sell_In_EUR',
    'Costo_Retail_EUR',
    'Totale_Pezzi_Ordinati_Colore',
    'Totale_Pezzi_Ordinati_Categoria',
    'Venduto_1_12_Pz',
    'Giacenza_Attuale_Pz',
    'Sell_Out_Pct',
    'Media_Categoria_Pct',
    'Curva_Attuale_Pct',
    'Quota_Venduto_Reale_Pct',
    'Nuova_Curva_Consigliata_Pct',
    'Delta_Pct',
    'Ordine_Simulato_Pz',
    'Azione_Buyer',
    'Data_Taglio',
  ];

  const esc = (v: unknown) => {
    const s = String(v ?? '');
    if (s.includes(';') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const pushColorGroupRows = (
    rowsOut: string[],
    targetCode: string,
    targetName: string,
    colorGroups: ColorSizeCurveGroup[],
    activeMacro: MacroCategory | 'all',
    activeScale: SizeScaleId | 'all'
  ) => {
    for (const grp of colorGroups) {
      if (activeMacro !== 'all' && grp.macroCategory !== activeMacro) continue;
      if (activeScale !== 'all' && grp.scale !== activeScale) continue;
      const scaleLabel = getScaleLabel(grp.scale, lang);
      for (const r of grp.rows) {
        rowsOut.push(
          [
            targetCode,
            targetName,
            r.macroCategory,
            scaleLabel,
            r.colorName,
            r.colorCode,
            r.size,
            r.sellIn,
            fmtCsvDecimal(r.sellInCost, 2),
            fmtCsvDecimal(r.retailCost, 2),
            r.colorSellInTotal,
            r.categorySellInTotal,
            r.sold,
            r.stock,
            fmtCsvDecimal(r.sellOutPct, 1),
            fmtCsvDecimal(r.categoryAvgPct, 1),
            fmtCsvDecimal(r.currentSharePct, 1),
            fmtCsvDecimal(r.realSoldSharePct, 1),
            fmtCsvDecimal(r.recommendedSharePct, 1),
            fmtCsvDecimal(r.deltaPct, 1),
            r.simulatedQty,
            formatActionLabel(r, lang),
            cutOffDate,
          ]
            .map(esc)
            .join(';')
        );
      }
    }
  };

  const rowsOut: string[] = [];

  if (multiStoreTargets) {
    for (const st of multiStoreTargets.stores) {
      const stItems = multiStoreTargets.items.filter((i) => i.storeId === st.id);
      if (stItems.length === 0) continue;
      const stColorGroups = computeColorSizeCurveGroups(
        stItems,
        multiStoreTargets.simulatedBudget
      );
      pushColorGroupRows(
        rowsOut,
        st.code,
        st.name,
        stColorGroups,
        multiStoreTargets.macroFilter,
        multiStoreTargets.scaleFilter
      );
    }
  } else if (items && items.length > 0) {
    const scopeColorGroups = computeColorSizeCurveGroups(items, simulatedBudget);
    pushColorGroupRows(
      rowsOut,
      scopeCode,
      scopeName,
      scopeColorGroups,
      macroFilter,
      scaleFilter
    );
  } else {
    for (const grp of groups) {
      const scaleLabel = getScaleLabel(grp.scale, lang);
      for (const r of grp.rows) {
        rowsOut.push(
          [
            scopeCode,
            scopeName,
            r.macroCategory,
            scaleLabel,
            '—',
            '—',
            r.size,
            r.sellIn,
            fmtCsvDecimal(0, 2),
            fmtCsvDecimal(0, 2),
            r.sellIn,
            grp.totalSellIn,
            r.sold,
            r.stock,
            fmtCsvDecimal(r.sellOutPct, 1),
            fmtCsvDecimal(r.categoryAvgPct, 1),
            fmtCsvDecimal(r.currentSharePct, 1),
            fmtCsvDecimal(r.realSoldSharePct, 1),
            fmtCsvDecimal(r.recommendedSharePct, 1),
            fmtCsvDecimal(r.deltaPct, 1),
            r.simulatedQty,
            formatActionLabel(r, lang),
            cutOffDate,
          ]
            .map(esc)
            .join(';')
        );
      }
    }
  }

  void storesById;
  const csvContent = '\uFEFF' + [headers.join(';'), ...rowsOut].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Curva_Taglie_Ottimizzata_${sanitizeFileToken(fileLabel || scopeName || scopeCode)}_${cutOffDate}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

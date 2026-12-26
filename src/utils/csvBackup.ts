import type {
  DynamicCatalogState,
  PriceUnit,
  RateCardDepartment,
  RateCardHeading,
  RateCardItem,
} from '../types';
import { getNowISTTimestamp } from './dateIST';

const CSV_HEADERS = [
  'Department_ID',
  'Heading_ID',
  'Heading_BN',
  'Heading_HI',
  'Heading_EN',
  'Item_ID',
  'Code',
  'Title_BN',
  'Title_HI',
  'Title_EN',
  'Desc_BN',
  'Price',
  'Unit',
  'Veg_Type',
  'Badge_BN',
  'Image_URL',
  'Video_URL',
  'Is_Active',
  'Sort_Order',
] as const;

const VALID_UNITS: Set<PriceUnit> = new Set([
  'flat',
  'per_plate',
  'per_person',
  'per_session',
  'per_day',
  'per_hour',
  'per_piece',
  'per_set',
  'per_sqft',
]);

function escapeCSVCell(val: string | number | boolean | undefined): string {
  const s = val === undefined || val === null ? '' : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Forgiving RFC-4180 CSV parser handling quoted fields, embedded commas, CRLF/LF, and BOM.
 */
function parseCSV(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => c.trim().length > 0)) {
    rows.push(row);
  }
  return rows;
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports full dynamic catalog to UTF-8 BOM CSV matching Google Sheets `Menu_Catalog` columns.
 */
export function exportCatalogToCSV(catalog: DynamicCatalogState): void {
  const headingMap = new Map(catalog.headings.map((h) => [h.id, h]));
  const lines: string[] = [CSV_HEADERS.join(',')];

  for (const item of catalog.items) {
    const h = headingMap.get(item.heading_id);
    const cols = [
      item.department_id,
      item.heading_id,
      h?.title_bn || '',
      h?.title_hi || '',
      h?.title_en || '',
      item.id,
      item.code,
      item.title_bn,
      item.title_hi,
      item.title_en,
      item.desc_bn,
      item.price,
      item.unit,
      item.veg_type || '',
      item.badge_bn || '',
      item.image_url || '',
      item.video_url || '',
      item.is_active ? 'TRUE' : 'FALSE',
      item.sort_order,
    ];
    lines.push(cols.map(escapeCSVCell).join(','));
  }

  triggerFileDownload(
    `\uFEFF${lines.join('\r\n')}`,
    `shubhokkhon-menu-catalog-${new Date().toISOString().slice(0, 10)}.csv`,
    'text/csv;charset=utf-8'
  );
}

/**
 * Imports UTF-8 CSV back into DynamicCatalogState, creating missing headings & departments safely.
 */
export function importCatalogFromCSV(
  csvText: string,
  current: DynamicCatalogState
): { ok: boolean; catalog?: DynamicCatalogState; error?: string; count?: number } {
  const rows = parseCSV(csvText);
  if (rows.length < 2) {
    return { ok: false, error: 'CSV ফাইলে কোনো ডেটা রো পাওয়া যায়নি।' };
  }
  const headerIdx = new Map(
    rows[0].map((h, i) => [h.trim().toLowerCase().replace(/\s+/g, '_'), i])
  );
  const get = (r: string[], key: string) => {
    const idx = headerIdx.get(key.toLowerCase());
    return idx !== undefined ? (r[idx] || '').trim() : '';
  };

  const deptMap = new Map<string, RateCardDepartment>(
    current.departments.map((d) => [d.id, d])
  );
  const headingMap = new Map<string, RateCardHeading>(
    current.headings.map((h) => [h.id, h])
  );
  const items: RateCardItem[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const titleBn = get(r, 'title_bn') || get(r, 'title_en');
    if (!titleBn) continue;

    const deptId = get(r, 'department_id') || 'others';
    if (!deptMap.has(deptId)) {
      deptMap.set(deptId, {
        id: deptId,
        title_bn: deptId,
        title_hi: deptId,
        title_en: deptId,
        subtitle_bn: 'কাস্টম বিভাগ',
        subtitle_hi: 'कस्टम विभाग',
        subtitle_en: 'Custom Department',
        icon: 'briefcase',
        is_catering: deptId === 'food',
        is_active: true,
        sort_order: deptMap.size + 1,
      });
    }

    const headingId = get(r, 'heading_id') || `${deptId}-general`;
    if (!headingMap.has(headingId)) {
      headingMap.set(headingId, {
        id: headingId,
        department_id: deptId,
        title_bn: get(r, 'heading_bn') || headingId,
        title_hi: get(r, 'heading_hi') || get(r, 'heading_bn') || headingId,
        title_en: get(r, 'heading_en') || get(r, 'heading_bn') || headingId,
        veg_rule: 'both',
        is_active: true,
        sort_order: headingMap.size + 1,
      });
    }

    const rawUnit = get(r, 'unit') as PriceUnit;
    const unit: PriceUnit = VALID_UNITS.has(rawUnit)
      ? rawUnit
      : deptId === 'food'
      ? 'per_plate'
      : 'flat';
    const rawVeg = get(r, 'veg_type').toLowerCase();
    const vegType =
      rawVeg === 'nonveg' || rawVeg === 'non-veg' || rawVeg === 'non_veg'
        ? 'nonveg'
        : rawVeg === 'veg'
        ? 'veg'
        : undefined;
    const rawActive = get(r, 'is_active').toLowerCase();
    const isActive = rawActive === '' || rawActive === 'true' || rawActive === '1' || rawActive === 'yes' || rawActive === 'on';

    items.push({
      id: get(r, 'item_id') || `IMP-${i}`,
      department_id: deptId,
      heading_id: headingId,
      code: get(r, 'code') || `SHK-${i}`,
      title_bn: titleBn,
      title_hi: get(r, 'title_hi') || titleBn,
      title_en: get(r, 'title_en') || titleBn,
      desc_bn: get(r, 'desc_bn'),
      desc_hi: get(r, 'desc_bn'),
      desc_en: get(r, 'desc_bn'),
      price: Math.max(0, Number(get(r, 'price').replace(/[^0-9.]/g, '')) || 0),
      unit,
      veg_type: vegType,
      badge_bn: get(r, 'badge_bn') || undefined,
      badge_hi: get(r, 'badge_bn') || undefined,
      badge_en: get(r, 'badge_bn') || undefined,
      image_url: get(r, 'image_url') || undefined,
      video_url: get(r, 'video_url') || undefined,
      is_active: isActive,
      sort_order: Number(get(r, 'sort_order')) || i,
    });
  }

  if (items.length === 0) {
    return { ok: false, error: 'বৈধ কোনো আইটেম রো পাওয়া যায়নি (Title_BN প্রয়োজন)।' };
  }

  return {
    ok: true,
    count: items.length,
    catalog: {
      departments: Array.from(deptMap.values()),
      headings: Array.from(headingMap.values()),
      items,
      lastSavedIST: getNowISTTimestamp(),
    },
  };
}

export function exportCatalogToJSON(catalog: DynamicCatalogState): void {
  triggerFileDownload(
    JSON.stringify(catalog, null, 2),
    `shubhokkhon-backup-${new Date().toISOString().slice(0, 10)}.json`,
    'application/json;charset=utf-8'
  );
}

export function importCatalogFromJSON(
  jsonText: string
): { ok: boolean; catalog?: DynamicCatalogState; error?: string } {
  try {
    const parsed = JSON.parse(jsonText) as Partial<DynamicCatalogState>;
    if (
      !Array.isArray(parsed.departments) ||
      !Array.isArray(parsed.headings) ||
      !Array.isArray(parsed.items)
    ) {
      return { ok: false, error: 'সঠিক শুভক্ষণ JSON ব্যাকআপ ফাইল নয়।' };
    }
    return {
      ok: true,
      catalog: {
        departments: parsed.departments,
        headings: parsed.headings,
        items: parsed.items,
        lastSavedIST: getNowISTTimestamp(),
      },
    };
  } catch {
    return { ok: false, error: 'JSON ফাইলটি পড়া যায়নি।' };
  }
}

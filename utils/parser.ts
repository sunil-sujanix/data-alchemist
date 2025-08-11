import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export type ParseResult = { data: any[]; fields: string[] };

export function parseCSV(text: string): ParseResult {
  const out = Papa.parse(text.trim(), { header: true, skipEmptyLines: true });
  const rows = (out.data as any[]).map((r, i) => ({ __id: i + 1, ...r }));
  const fields = out.meta.fields || Object.keys(rows[0] || {});
  return { data: rows, fields };
}

export async function parseFile(file: File): Promise<ParseResult> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) {
    const text = await file.text();
    return parseCSV(text);
  }
  if (name.endsWith('.xlsx')) {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const arr = XLSX.utils.sheet_to_json(ws, { defval: '' }) as any[];
    const rows = arr.map((r, i) => ({ __id: i + 1, ...r }));
    const fields = Object.keys(rows[0] || {});
    return { data: rows, fields };
  }
  throw new Error('Unsupported file type');
}

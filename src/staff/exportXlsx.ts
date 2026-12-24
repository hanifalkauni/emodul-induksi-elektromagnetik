// Pembuat file Excel (.xlsx) yang di-lazy-load agar library `xlsx` tidak membebani bundle siswa.
import type { SheetData } from './dashboardData';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function computeColWidths(header: string[], rows: (string | number)[][]): { wch: number }[] {
  return header.map((h, colIdx) => {
    let maxLen = h.length;
    for (const row of rows) {
      const val = row[colIdx];
      const len = val === undefined || val === null ? 0 : String(val).split('\n').reduce((m, line) => Math.max(m, line.length), 0);
      if (len > maxLen) maxLen = len;
    }
    return { wch: Math.max(10, Math.min(45, maxLen + 2)) };
  });
}

export async function buildXlsxBytes(sheets: SheetData[]): Promise<Uint8Array> {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  for (const sheet of sheets) {
    const ws = XLSX.utils.aoa_to_sheet([sheet.header, ...sheet.rows]);
    ws['!cols'] = computeColWidths(sheet.header, sheet.rows);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31));
  }
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new Uint8Array(out);
}

export async function downloadXlsx(filename: string, sheets: SheetData[]): Promise<void> {
  const bytes = await buildXlsxBytes(sheets);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: XLSX_MIME });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function toCSV(rows: any[]): string {
  if (!rows || rows.length === 0) return '';
  const keys = Object.keys(rows[0]).filter(k => k !== '__id');
  const header = keys.join(',');
  const body = rows
    .map(r =>
      keys
        .map(k => {
          const v = r[k] ?? '';
          const s = String(v).replace(/"/g, '""');
          // Keep the regex on ONE line:
          return /[",\n]/.test(s) ? `"${s}"` : s;
        })
        .join(',')
    )
    .join('\n');
  return header + '\n' + body + '\n';
}

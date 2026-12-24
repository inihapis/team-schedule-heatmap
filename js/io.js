// =========================================================================
// EXPORT / IMPORT CSV, XLSX & JSON
// =========================================================================
function csvEscape(val) {
  const s = String(val ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function membersToTableRows() {
  const rows = [['name', 'role', 'reason', 'start', 'end', 'status']];
  members.forEach(m => {
    const slots = (m.slots && m.slots.length) ? m.slots : [{ start: '', end: '', status: 'busy' }];
    slots.forEach(s => {
      rows.push([
        m.name,
        m.role || '',
        s.reason || m.reason || '',
        s.start || '',
        s.end || '',
        s.status || 'busy'
      ]);
    });
  });
  return rows;
}

function exportJSON() {
  const csvLines = membersToTableRows().map(row => row.map(csvEscape).join(','));
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'jadwal-tim.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('File jadwal-tim.csv diunduh');
}

function exportXLSX() {
  if (typeof XLSX === 'undefined') {
    showToast('Library XLSX belum termuat, coba refresh halaman', true);
    return;
  }
  const ws = XLSX.utils.aoa_to_sheet(membersToTableRows());
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Jadwal Tim');
  XLSX.writeFile(wb, 'jadwal-tim.xlsx');
  showToast('File jadwal-tim.xlsx diunduh');
}

function parseCSVLine(line, delimiter) {
  const res = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      res.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  res.push(cur.trim());
  return res;
}

function tableRowsToMembers(rows) {
  if (!rows || rows.length < 2) throw new Error('Data kosong');
  const headers = rows[0].map(h => String(h ?? '').trim().toLowerCase());
  const idxName = headers.indexOf('name');
  const idxRole = headers.indexOf('role');
  const idxReason = headers.indexOf('reason');
  const idxStart = headers.indexOf('start');
  const idxEnd = headers.indexOf('end');
  const idxStatus = headers.indexOf('status');
  if (idxName === -1 || idxStart === -1 || idxEnd === -1) {
    throw new Error('Header harus memiliki kolom: name, start, end');
  }
  const map = new Map();
  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    const name = String(cols[idxName] ?? '').trim();
    if (!name) continue;
    const role = idxRole !== -1 ? String(cols[idxRole] ?? '').trim() : '';
    const reason = idxReason !== -1 ? String(cols[idxReason] ?? '').trim() : '';
    const start = normalizeTime(cols[idxStart] ?? '');
    const end = normalizeTime(cols[idxEnd] ?? '');
    const rawStatus = idxStatus !== -1 ? String(cols[idxStatus] ?? 'busy').trim().toLowerCase() : 'busy';
    const status = rawStatus === 'tentative' ? 'tentative' : 'busy';
    const key = name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: key.replace(/[^a-z0-9]+/g, '-') + '-' + i,
        name,
        role,
        reason,
        slots: []
      });
    } else if (reason) {
      const existing = map.get(key);
      const reasons = existing.reason ? existing.reason.split('; ').map(r => r.trim()) : [];
      if (!reasons.includes(reason)) {
        existing.reason = [...reasons, reason].join('; ');
      }
    }
    if (start && end) {
      map.get(key).slots.push({ start, end, status, reason });
    }
  }
  return Array.from(map.values());
}

function parseCSVMembers(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
  if (lines.length < 2) throw new Error('CSV kosong');
  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const rows = lines.map(line => parseCSVLine(line, delimiter));
  return tableRowsToMembers(rows);
}

function handleImportJSON(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const lowerName = file.name.toLowerCase();
  const reader = new FileReader();

  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
    reader.onload = () => {
      try {
        if (typeof XLSX === 'undefined') throw new Error('Library XLSX belum termuat');
        const wb = XLSX.read(new Uint8Array(reader.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false });
        members = tableRowsToMembers(rows);
        saveMembers();
        renderAll();
        showToast(`${members.length} anggota berhasil diimport dari Excel`);
      } catch (err) {
        showToast(err?.message || 'File Excel tidak valid', true);
      }
      e.target.value = '';
    };
    reader.readAsArrayBuffer(file);
    return;
  }

  reader.onload = () => {
    try {
      const text = String(reader.result);
      if (lowerName.endsWith('.json') || text.trim().startsWith('[')) {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) throw new Error('Format bukan array JSON');
        members = parsed;
      } else {
        members = parseCSVMembers(text);
      }
      saveMembers();
      renderAll();
      showToast(`${members.length} anggota berhasil diimport`);
    } catch (err) {
      showToast(err?.message || 'File tidak valid', true);
    }
    e.target.value = '';
  };
  reader.readAsText(file);
}


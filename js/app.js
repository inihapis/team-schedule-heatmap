// =========================================================================
// TOOLTIP
// =========================================================================
function showTooltip(e, name, time, status, reason) {
  const tt = document.getElementById('heatmap-tooltip');
  document.getElementById('tt-name').textContent = name;
  document.getElementById('tt-time').textContent = `${time} WIB`;
  const st = document.getElementById('tt-status');
  if (status === 'busy') {
    st.className = 'mt-1.5 inline-flex items-center rounded-md bg-rose-500/20 px-2 py-0.5 font-semibold text-rose-700 dark:text-rose-300';
    st.textContent = 'Sibuk (Pasti)';
  } else if (status === 'tentative') {
    st.className = 'mt-1.5 inline-flex items-center rounded-md bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-300';
    st.textContent = 'Tentatif / Mengambang';
  } else {
    st.className = 'mt-1.5 inline-flex items-center rounded-md bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300';
    st.textContent = 'Available / Kosong';
  }
  document.getElementById('tt-reason').textContent = reason;
  tt.classList.remove('hidden');
  moveTooltip(e);
}

function moveTooltip(e) {
  const tt = document.getElementById('heatmap-tooltip');
  let x = e.clientX + 14;
  let y = e.clientY + 14;
  if (x + 220 > window.innerWidth) x = e.clientX - 220;
  if (y + 110 > window.innerHeight) y = e.clientY - 110;
  tt.style.left = `${x}px`;
  tt.style.top = `${y}px`;
}

function hideTooltip() {
  document.getElementById('heatmap-tooltip').classList.add('hidden');
}

// =========================================================================
// CRUD MODAL (TAMBAH / EDIT ORANG + MULTIPLE SLOT WAKTU)
// =========================================================================
function addSlotRow(slot = { start: '08:00', end: '10:00', status: 'busy' }) {
  const container = document.getElementById('slots-container');
  const row = document.createElement('div');
  row.className = 'slot-row grid grid-cols-12 items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-950';
  row.innerHTML = `
    <input type="time" value="${slot.start}" class="s-start col-span-4 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white" />
    <input type="time" value="${slot.end}" class="s-end col-span-4 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white" />
    <select class="s-status col-span-3 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs text-zinc-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white">
      <option value="busy" ${slot.status === 'busy' ? 'selected' : ''}>Sibuk</option>
      <option value="tentative" ${slot.status === 'tentative' ? 'selected' : ''}>Tentatif</option>
    </select>
    <button type="button" onclick="this.closest('.slot-row').remove()" title="Hapus slot" class="col-span-1 flex items-center justify-center rounded-lg p-1 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-500">
      <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
    </button>
  `;
  container.appendChild(row);
}

function openAddMember() {
  document.getElementById('modal-member-title').textContent = 'Tambah Orang Baru';
  document.getElementById('member-id').value = '';
  document.getElementById('member-name').value = '';
  document.getElementById('member-role').value = '';
  document.getElementById('member-reason').value = '';
  document.getElementById('slots-container').innerHTML = '';
  addSlotRow();
  const modal = document.getElementById('modal-member');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openEditMember(id) {
  const m = members.find(x => x.id === id);
  if (!m) return;
  document.getElementById('modal-member-title').textContent = `Edit Jadwal: ${m.name}`;
  document.getElementById('member-id').value = m.id;
  document.getElementById('member-name').value = m.name;
  document.getElementById('member-role').value = m.role || '';
  document.getElementById('member-reason').value = m.reason || '';
  document.getElementById('slots-container').innerHTML = '';
  (m.slots && m.slots.length ? m.slots : [{ start: '08:00', end: '10:00', status: 'busy' }]).forEach(s => addSlotRow(s));
  const modal = document.getElementById('modal-member');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeMemberModal() {
  const modal = document.getElementById('modal-member');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function confirmDeleteMember(id, name) {
  openConfirm('Hapus Anggota', `Yakin ingin menghapus "${name}" dari jadwal tim?`, () => {
    members = members.filter(m => m.id !== id);
    saveMembers();
    renderAll();
    showToast(`${name} dihapus`);
  });
}


// =========================================================================
// THEME TOGGLE
// =========================================================================
function applyTheme(theme) {
  const html = document.documentElement;
  if (theme === 'light') {
    html.classList.remove('dark');
    document.getElementById('theme-label').textContent = 'Gelap';
  } else {
    html.classList.add('dark');
    document.getElementById('theme-label').textContent = 'Terang';
  }
  localStorage.setItem(THEME_KEY, theme);
}

// =========================================================================
// EVENT LISTENERS
// =========================================================================
// Data dropdown toggle
const dataMenuWrap = document.getElementById('data-menu-wrap');
const dataDropdown = document.getElementById('data-dropdown');
document.getElementById('btn-data-menu').addEventListener('click', (e) => {
  e.stopPropagation();
  dataDropdown.classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
  if (!dataMenuWrap.contains(e.target)) dataDropdown.classList.add('hidden');
});
dataDropdown.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => dataDropdown.classList.add('hidden'));
});

// Time range selector
const startHourSelect = document.getElementById('select-start-hour');
const endHourSelect = document.getElementById('select-end-hour');
for (let h = 0; h <= 23; h++) {
  const label = `${String(h).padStart(2, '0')}:00`;
  if (h < 23) startHourSelect.add(new Option(label, String(h), false, h === startHour));
  if (h > 0) endHourSelect.add(new Option(label, String(h), false, h === endHour));
}
function handleTimeRangeChange() {
  const s = parseInt(startHourSelect.value, 10);
  const e = parseInt(endHourSelect.value, 10);
  if (s >= e) {
    showToast('Jam mulai harus lebih kecil dari jam selesai', true);
    startHourSelect.value = String(startHour);
    endHourSelect.value = String(endHour);
    return;
  }
  startHour = s;
  endHour = e;
  localStorage.setItem(TIME_RANGE_KEY, JSON.stringify({ startHour, endHour }));
  buildSlots();
  renderAll();
  showToast(`Rentang waktu diubah: ${String(startHour).padStart(2, '0')}:00 – ${String(endHour).padStart(2, '0')}:00`);
}
startHourSelect.addEventListener('change', handleTimeRangeChange);
endHourSelect.addEventListener('change', handleTimeRangeChange);

document.getElementById('btn-theme').addEventListener('click', () => {
  const isDark = document.documentElement.classList.contains('dark');
  applyTheme(isDark ? 'light' : 'dark');
});

document.getElementById('btn-present').addEventListener('click', async () => {
  document.body.classList.toggle('presentation-mode');
  const active = document.body.classList.contains('presentation-mode');
  document.getElementById('btn-present-text').textContent = active ? 'Keluar Presentasi' : 'Mode Presentasi';
  if (active) {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape');
      }
    } catch {}
  } else {
    try {
      if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {}
  }
});

document.getElementById('btn-add').addEventListener('click', openAddMember);
document.getElementById('btn-export-json').addEventListener('click', exportJSON);
document.getElementById('btn-export-xlsx').addEventListener('click', exportXLSX);
document.getElementById('btn-import-json').addEventListener('click', () => {
  document.getElementById('input-import-json').click();
});
document.getElementById('input-import-json').addEventListener('change', handleImportJSON);

document.getElementById('btn-clear-all').addEventListener('click', () => {
  openConfirm('Kosongkan Semua Data', 'Hapus semua anggota dari jadwal saat ini?', () => {
    members = [];
    saveMembers();
    renderAll();
    showToast('Semua data dikosongkan');
  });
});

document.getElementById('btn-reset').addEventListener('click', () => {
  openConfirm('Reset ke Data Awal', 'Semua perubahan akan dikembalikan ke 13 data awal tim. Lanjutkan?', () => {
    members = structuredClone(DEFAULT_MEMBERS);
    saveMembers();
    renderAll();
    showToast('Data direset ke 13 anggota awal');
  });
});

document.getElementById('toggle-tentative').addEventListener('change', (e) => {
  countTentativeAsAvailable = e.target.checked;
  renderAll();
});

document.getElementById('select-sort').addEventListener('change', (e) => {
  sortBy = e.target.value;
  renderAll();
});

document.getElementById('btn-sort-dir').addEventListener('click', (e) => {
  sortDir = sortDir === 'asc' ? 'desc' : 'asc';
  e.currentTarget.textContent = sortDir === 'asc' ? '↑ Asc' : '↓ Desc';
  renderAll();
});

// Shareable Link (Serverless Short ID via /api/share, fallback ke LZ-String)
document.getElementById('btn-share-link').addEventListener('click', async () => {
  let url = '';
  if (location.protocol.startsWith('http')) {
    try {
      const resp = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members, startHour, endHour })
      });
      if (resp.ok) {
        const { id } = await resp.json();
        if (id) url = `${location.origin}${location.pathname}?id=${id}`;
      }
    } catch {}
  }

  if (!url) {
    if (typeof LZString === 'undefined') {
      showToast('Library kompresi belum termuat', true);
      return;
    }
    const compact = members.map(m => [
      m.name,
      m.role || '',
      m.reason || '',
      (m.slots || []).map(s => [s.start, s.end, s.status === 'tentative' ? 1 : 0])
    ]);
    const encoded = LZString.compressToEncodedURIComponent(JSON.stringify(compact));
    url = `${location.origin}${location.pathname}?d=${encoded}`;
  }

  try {
    await navigator.clipboard.writeText(url);
    showToast('Link jadwal disalin ke clipboard');
  } catch {
    prompt('Salin link jadwal ini:', url);
  }
});

// Load from ?id= (database) or ?d= (LZ-String) shareable link if present
(async function loadFromShareUrl() {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (id && location.protocol.startsWith('http')) {
    try {
      const resp = await fetch(`/api/share?id=${encodeURIComponent(id)}`);
      if (!resp.ok) throw new Error('Jadwal tidak ditemukan');
      const data = await resp.json();
      if (Array.isArray(data.members)) {
        members = data.members;
        if (Number.isInteger(data.startHour) && Number.isInteger(data.endHour) && data.startHour < data.endHour) {
          startHour = data.startHour;
          endHour = data.endHour;
          startHourSelect.value = String(startHour);
          endHourSelect.value = String(endHour);
          buildSlots();
        }
        saveMembers();
        renderAll();
        showToast(`Jadwal (${members.length} anggota) dimuat dari link`);
        return;
      }
    } catch {
      showToast('Link jadwal tidak ditemukan atau sudah kedaluwarsa', true);
    }
  }

  const d = params.get('d');
  if (!d || typeof LZString === 'undefined') return;
  try {
    const json = LZString.decompressFromEncodedURIComponent(d);
    const compact = JSON.parse(json);
    if (!Array.isArray(compact)) return;
    members = compact.map((item, idx) => ({
      id: `${String(item[0]).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`,
      name: String(item[0] || ''),
      role: String(item[1] || ''),
      reason: String(item[2] || ''),
      slots: Array.isArray(item[3]) ? item[3].map(s => ({
        start: String(s[0] || ''),
        end: String(s[1] || ''),
        status: s[2] === 1 ? 'tentative' : 'busy'
      })) : []
    }));
    saveMembers();
    history.replaceState(null, '', location.pathname);
    showToast(`Jadwal dari link (${members.length} anggota) dimuat`);
  } catch {}
})();

document.getElementById('form-member').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('member-id').value;
  const name = document.getElementById('member-name').value.trim();
  const role = document.getElementById('member-role').value.trim();
  const reason = document.getElementById('member-reason').value.trim();

  const slots = [];
  document.querySelectorAll('#slots-container .slot-row').forEach(row => {
    const start = row.querySelector('.s-start').value;
    const end = row.querySelector('.s-end').value;
    const status = row.querySelector('.s-status').value;
    if (start && end && timeToMinutes(end) > timeToMinutes(start)) {
      slots.push({ start, end, status });
    }
  });

  if (id) {
    const idx = members.findIndex(m => m.id === id);
    if (idx !== -1) members[idx] = { ...members[idx], name, role, reason, slots };
    showToast(`${name} berhasil diperbarui`);
  } else {
    members.push({
      id: `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Date.now()}`,
      name,
      role,
      reason,
      slots
    });
    showToast(`${name} berhasil ditambahkan`);
  }

  saveMembers();
  renderAll();
  closeMemberModal();
});

document.getElementById('confirm-cancel').addEventListener('click', closeConfirm);
document.getElementById('confirm-ok').addEventListener('click', () => {
  if (typeof confirmCallback === 'function') confirmCallback();
  closeConfirm();
});

// Init
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
renderAll();

// =========================================================================
// CONFIG & PRE-LOADED 13 TEAM MEMBERS
// =========================================================================
const STORAGE_KEY = 'heatmap_jadwal_tim_v2';
const THEME_KEY = 'heatmap_jadwal_theme';
const TIME_RANGE_KEY = 'heatmap_jadwal_time_range';
const STEP_MIN = 30;       // 30 menit per kolom

let startHour = 7;
let endHour = 22;
try {
  const savedRange = JSON.parse(localStorage.getItem(TIME_RANGE_KEY) || 'null');
  if (savedRange && Number.isInteger(savedRange.startHour) && Number.isInteger(savedRange.endHour) && savedRange.startHour < savedRange.endHour) {
    startHour = savedRange.startHour;
    endHour = savedRange.endHour;
  }
} catch {}

let SLOTS = [];
function buildSlots() {
  const startMin = startHour * 60;
  const endMin = endHour * 60;
  SLOTS = [];
  for (let m = startMin; m < endMin; m += STEP_MIN) {
    SLOTS.push({
      index: SLOTS.length,
      start: m,
      end: m + STEP_MIN,
      label: minutesToTime(m),
      rangeLabel: `${minutesToTime(m)} – ${minutesToTime(m + STEP_MIN)}`
    });
  }
  if (typeof selectedSlotIndex === 'number' && selectedSlotIndex >= SLOTS.length) {
    selectedSlotIndex = Math.max(0, SLOTS.length - 1);
  }
}

const DEFAULT_MEMBERS = [
  { id: 'raka',  name: 'Raka',  role: 'PM',       reason: 'Meeting Klien; Review Desain', slots: [{ start: '09:00', end: '11:30', status: 'busy', reason: 'Meeting Klien' }, { start: '14:00', end: '15:30', status: 'busy', reason: 'Review Desain' }] },
  { id: 'sinta', name: 'Sinta', role: 'UI/UX',    reason: 'Kuliah Pagi',               slots: [{ start: '08:00', end: '11:00', status: 'busy' }] },
  { id: 'bima',  name: 'Bima',  role: 'Backend',  reason: 'Standup & Coding',          slots: [{ start: '09:30', end: '12:00', status: 'busy' }] },
  { id: 'dewi',  name: 'Dewi',  role: 'Frontend', reason: 'Menunggu konfirmasi jadwal',slots: [{ start: '13:00', end: '17:00', status: 'tentative' }] },
  { id: 'fajar', name: 'Fajar', role: 'QA',       reason: 'Shift Kerja',               slots: [{ start: '10:00', end: '16:00', status: 'busy' }] },
  { id: 'nadia', name: 'Nadia', role: 'UI/UX',    reason: 'Kelas Siang',               slots: [{ start: '12:30', end: '15:00', status: 'busy' }] },
  { id: 'reno',  name: 'Reno',  role: '',         reason: 'Fleksibel (tentatif)',      slots: [{ start: '07:00', end: '10:00', status: 'tentative' }] }
];

// =========================================================================
// STATE
// =========================================================================
let members = loadMembers();
let countTentativeAsAvailable = false;
let sortBy = 'default';
let sortDir = 'asc';
let selectedSlotIndex = 20; // Default 17:00 - 17:30
buildSlots();
let confirmCallback = null;

// =========================================================================
// HELPERS
// =========================================================================
function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function timeToMinutes(str) {
  if (!str) return 0;
  const [h, m] = String(str).replace('.', ':').trim().split(':');
  return (parseInt(h, 10) || 0) * 60 + (parseInt(m, 10) || 0);
}

function formatHours(mins) {
  const h = mins / 60;
  return Number.isInteger(h) ? `${h}j` : `${h.toFixed(1)}j`;
}

function loadMembers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_MEMBERS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : structuredClone(DEFAULT_MEMBERS);
  } catch {
    return structuredClone(DEFAULT_MEMBERS);
  }
}

function saveMembers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  } catch {
    showToast('Gagal menyimpan ke localStorage', true);
  }
}

function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-dot').className = `h-2.5 w-2.5 rounded-full ${isError ? 'bg-rose-500' : 'bg-emerald-500'}`;
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('flex');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2600);
}

function openConfirm(title, message, onConfirm) {
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-msg').textContent = message;
  confirmCallback = onConfirm;
  const modal = document.getElementById('modal-confirm');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeConfirm() {
  const modal = document.getElementById('modal-confirm');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  confirmCallback = null;
}

function normalizeTime(str) {
  const m = String(str ?? '').replace('.', ':').trim().match(/^(\d{1,2}):(\d{1,2})$/);
  if (!m) return String(str ?? '').trim();
  return `${String(Math.min(23, Math.max(0, parseInt(m[1], 10)))).padStart(2, '0')}:${String(Math.min(59, Math.max(0, parseInt(m[2], 10)))).padStart(2, '0')}`;
}

function getMemberSlotStatus(member, slot) {
  let status = 'free';
  let slotReason = '';
  for (const s of (member.slots || [])) {
    const start = timeToMinutes(s.start);
    const end = timeToMinutes(s.end);
    if (start < slot.end && end > slot.start) {
      if (s.status === 'busy') return { status: 'busy', reason: s.reason || member.reason || 'Sibuk' };
      if (s.status === 'tentative') {
        status = 'tentative';
        if (!slotReason) slotReason = s.reason || '';
      }
    }
  }
  return {
    status,
    reason: status === 'tentative' ? (slotReason || member.reason || 'Tentatif') : 'Kosong / Available'
  };
}

function getAvailableCountPerSlot() {
  return SLOTS.map(slot => {
    let count = 0;
    members.forEach(m => {
      const st = getMemberSlotStatus(m, slot).status;
      if (st === 'free' || (countTentativeAsAvailable && st === 'tentative')) count++;
    });
    return count;
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

function escapeAttr(str) {
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}


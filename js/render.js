// =========================================================================
// RENDER ALL
// =========================================================================
function renderAll() {
  const availCounts = getAvailableCountPerSlot();
  const maxAvail = members.length ? Math.max(...availCounts) : 0;
  const minAvail = members.length ? Math.min(...availCounts) : 0;

  renderKPIs(availCounts, maxAvail, minAvail);
  renderMatrix(availCounts, maxAvail);
  renderDetailPanel();
}

function renderKPIs(availCounts, maxAvail, minAvail) {
  document.getElementById('kpi-total').textContent = members.length;

  if (members.length === 0) {
    document.getElementById('kpi-best-range').textContent = '-';
    document.getElementById('kpi-best-sub').textContent = 'Belum ada data';
    document.getElementById('kpi-worst-range').textContent = '-';
    document.getElementById('kpi-worst-sub').textContent = 'Belum ada data';
    return;
  }

  // Longest consecutive Sweet Spot block
  const bestIndices = availCounts.map((c, i) => (c === maxAvail ? i : -1)).filter(i => i !== -1);
  const bestRange = `${SLOTS[bestIndices[0]].label} – ${minutesToTime(SLOTS[bestIndices[bestIndices.length - 1]].end)}`;
  document.getElementById('kpi-best-range').textContent = bestRange;
  document.getElementById('kpi-best-sub').textContent = `${maxAvail} dari ${members.length} orang bisa hadir`;

  // Most crowded slot
  const worstIndices = availCounts.map((c, i) => (c === minAvail ? i : -1)).filter(i => i !== -1);
  const worstRange = `${SLOTS[worstIndices[0]].label} – ${minutesToTime(SLOTS[worstIndices[worstIndices.length - 1]].end)}`;
  document.getElementById('kpi-worst-range').textContent = worstRange;
  document.getElementById('kpi-worst-sub').textContent = `Hanya ${minAvail} orang tersedia`;
}

function renderMatrix(availCounts, maxAvail) {
  // THEAD
  const thead = document.getElementById('matrix-head');
  let h = '<tr class="border-b border-zinc-200 bg-zinc-100/90 dark:border-zinc-800 dark:bg-zinc-950/90">';
  h += `<th class="sticky-left-head w-60 min-w-[230px] border-r border-zinc-200 bg-zinc-100 px-4 py-3 text-xs font-bold uppercase tracking-wider text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">Anggota & Alasan</th>`;

  SLOTS.forEach(slot => {
    const isHour = slot.start % 60 === 0;
    const isActive = slot.index === selectedSlotIndex;
    const isSweet = members.length > 0 && availCounts[slot.index] === maxAvail && maxAvail > 0;
    h += `
      <th
        onclick="selectSlot(${slot.index})"
        title="Klik untuk detail ${slot.rangeLabel}"
        class="cursor-pointer select-none border-r ${isHour ? 'border-zinc-300 dark:border-zinc-700/80' : 'border-zinc-200/70 dark:border-zinc-800/40'} px-0.5 py-2.5 text-center transition hover:bg-sky-500/10 ${isSweet && !isActive ? 'sweet-spot-head' : ''} ${isActive ? 'col-active-head' : ''}"
      >
        <div class="font-mono text-[10px] font-bold ${isHour ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-400 dark:text-zinc-500'}">${isHour ? slot.label : ':30'}</div>
      </th>`;
  });
  h += '</tr>';
  thead.innerHTML = h;

  // TBODY
  const tbody = document.getElementById('matrix-body');
  if (members.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${SLOTS.length + 1}" class="px-6 py-10 text-center text-sm text-zinc-500">Belum ada data anggota. Klik <strong>+ Tambah Orang</strong> untuk memulai.</td></tr>`;
  } else {
    let b = '';
    const getFreeMinutes = (m) => SLOTS.reduce((acc, s) => acc + (getMemberSlotStatus(m, s).status === 'free' ? STEP_MIN : 0), 0);
    const statusRank = { free: 0, tentative: 1, busy: 2 };
    const activeSlot = SLOTS[selectedSlotIndex] || SLOTS[0];

    const sortedMembers = [...members];
    const dir = sortDir === 'desc' ? -1 : 1;
    if (sortBy === 'default' && sortDir === 'desc') {
      sortedMembers.reverse();
    } else if (sortBy === 'name') {
      sortedMembers.sort((a, c) => dir * a.name.localeCompare(c.name, 'id'));
    } else if (sortBy === 'role') {
      sortedMembers.sort((a, c) => {
        const ra = (a.role || '').trim();
        const rc = (c.role || '').trim();
        if (!ra && !rc) return dir * a.name.localeCompare(c.name, 'id');
        if (!ra) return 1;
        if (!rc) return -1;
        return dir * (ra.localeCompare(rc, 'id') || a.name.localeCompare(c.name, 'id'));
      });
    } else if (sortBy === 'most-free') {
      sortedMembers.sort((a, c) => dir * (getFreeMinutes(c) - getFreeMinutes(a)) || a.name.localeCompare(c.name, 'id'));
    } else if (sortBy === 'slot-status' && activeSlot) {
      sortedMembers.sort((a, c) => {
        const sa = statusRank[getMemberSlotStatus(a, activeSlot).status] ?? 2;
        const sc = statusRank[getMemberSlotStatus(c, activeSlot).status] ?? 2;
        return dir * (sa - sc) || a.name.localeCompare(c.name, 'id');
      });
    }

    sortedMembers.forEach(m => {
      // Calculate busy/tentative/free hours
      let busyMin = 0;
      let freeMin = 0;
      SLOTS.forEach(slot => {
        const st = getMemberSlotStatus(m, slot).status;
        if (st === 'free') freeMin += STEP_MIN;
        else busyMin += STEP_MIN;
      });

      b += `<tr class="group transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/35">`;
      b += `
        <td class="sticky-left border-r border-zinc-200 bg-white px-3.5 py-2.5 group-hover:bg-zinc-50 dark:border-zinc-800 dark:bg-surface-900 dark:group-hover:bg-zinc-800/70">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <span class="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100" title="${escapeAttr(m.name)}">${escapeHtml(m.name)}</span>
                <span class="shrink-0 rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold dark:bg-zinc-800" title="Jam Tidak Bisa / Jam Bisa (dalam rentang waktu terpilih)">
                  <span class="text-rose-600 dark:text-rose-400">${formatHours(busyMin)}</span>
                  <span class="text-zinc-400">/</span>
                  <span class="text-emerald-600 dark:text-emerald-400">${formatHours(freeMin)}</span>
                </span>
              </div>
              ${m.role ? `<div class="mt-0.5 truncate text-[11px] font-semibold text-sky-700 dark:text-sky-400" title="${escapeAttr(m.role)}">${escapeHtml(m.role)}</div>` : ''}
              <div class="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400" title="${escapeAttr(m.reason || '')}">${escapeHtml(m.reason || '-')}</div>
            </div>
            <div class="present-hidden flex shrink-0 items-center gap-0.5">
              <button onclick="openEditMember('${m.id}')" title="Edit ${escapeAttr(m.name)}" class="rounded-lg p-1.5 text-zinc-400 transition hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400">
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/></svg>
              </button>
              <button onclick="confirmDeleteMember('${m.id}', '${escapeAttr(m.name)}')" title="Hapus ${escapeAttr(m.name)}" class="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400">
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
              </button>
            </div>
          </div>
        </td>`;

      const slotInfos = SLOTS.map(slot => getMemberSlotStatus(m, slot));
      let prevBlockKey = '';
      SLOTS.forEach((slot, idx) => {
        const info = slotInfos[idx];
        const isHour = slot.start % 60 === 0;
        const isActive = slot.index === selectedSlotIndex;
        const blockKey = info.status === 'free' ? '' : `${info.status}|${info.reason}`;
        const showLabel = blockKey !== '' && blockKey !== prevBlockKey;
        prevBlockKey = blockKey;

        let spanCount = 1;
        if (showLabel) {
          while (idx + spanCount < SLOTS.length) {
            const nextInfo = slotInfos[idx + spanCount];
            const nextKey = nextInfo.status === 'free' ? '' : `${nextInfo.status}|${nextInfo.reason}`;
            if (nextKey === blockKey) spanCount++;
            else break;
          }
        }

        let colorCls = 'bg-emerald-500/15 hover:bg-emerald-500/30';
        if (info.status === 'busy') colorCls = 'bg-rose-500/70 hover:bg-rose-500/90 dark:bg-rose-500/60 dark:hover:bg-rose-500/80';
        if (info.status === 'tentative') colorCls = 'bg-amber-400/55 hover:bg-amber-400/80 dark:bg-amber-500/40 dark:hover:bg-amber-500/65';

        b += `
          <td
            onclick="selectSlot(${slot.index})"
            onmouseenter="showTooltip(event, '${escapeAttr(m.name)}', '${slot.rangeLabel}', '${info.status}', '${escapeAttr(info.reason)}')"
            onmousemove="moveTooltip(event)"
            onmouseleave="hideTooltip()"
            class="cursor-pointer align-middle border-r ${isHour ? 'border-zinc-300/80 dark:border-zinc-700/60' : 'border-zinc-200/60 dark:border-zinc-800/40'} p-0.5 ${isActive ? 'col-active-cell' : ''}"
          >
            ${showLabel ? `<div class="relative h-3.5"><span style="width: calc(${spanCount * 100}% - 4px);" class="pointer-events-none absolute left-0.5 bottom-0.5 z-10 truncate text-[9px] font-medium leading-none text-zinc-600 dark:text-zinc-400">${escapeHtml(info.reason)}</span></div>` : '<div class="h-3.5"></div>'}
            <div class="h-7 w-full rounded-[4px] transition-colors ${colorCls}"></div>
          </td>`;
      });
      b += `</tr>`;
    });
    tbody.innerHTML = b;
  }

  // TFOOT (Sticky Summary Row with Sweet Spot highlight)
  const tfoot = document.getElementById('matrix-foot');
  let f = `<tr class="border-t-2 border-zinc-300 bg-zinc-100/95 dark:border-zinc-700 dark:bg-zinc-950/95">`;
  f += `
    <td class="sticky-left border-r border-zinc-200 bg-zinc-100 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
      <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Total Available</div>
      <div class="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">${countTentativeAsAvailable ? 'Termasuk Tentatif' : 'Hanya Kosong Pasti'}</div>
    </td>`;

  const total = Math.max(members.length, 1);
  SLOTS.forEach(slot => {
    const count = availCounts[slot.index];
    const pct = Math.round((count / total) * 100);
    const isHour = slot.start % 60 === 0;
    const isActive = slot.index === selectedSlotIndex;
    const isSweet = members.length > 0 && count === maxAvail && maxAvail > 0;

    let textCls = 'text-rose-600 dark:text-rose-400';
    let barCls = 'bg-rose-500';
    if (pct >= 70) { textCls = 'text-emerald-700 dark:text-emerald-300'; barCls = 'bg-emerald-500'; }
    else if (pct >= 45) { textCls = 'text-amber-700 dark:text-amber-300'; barCls = 'bg-amber-400'; }

    f += `
      <td
        onclick="selectSlot(${slot.index})"
        class="cursor-pointer border-r ${isHour ? 'border-zinc-300 dark:border-zinc-700/80' : 'border-zinc-200/70 dark:border-zinc-800/40'} px-0.5 py-2 text-center align-bottom transition hover:bg-sky-500/10 ${isSweet ? 'bg-emerald-500/10' : ''} ${isActive ? 'col-active-foot' : ''}"
      >
        <div class="flex flex-col items-center justify-end gap-1">
          ${isSweet ? '<span class="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Sweet Spot"></span>' : ''}
          <span class="font-mono text-xs font-extrabold ${textCls}">${count}</span>
          <div class="flex h-6 w-3 items-end overflow-hidden rounded-sm bg-zinc-200 dark:bg-zinc-800">
            <div class="w-full rounded-sm ${barCls}" style="height: ${Math.max(pct, 6)}%"></div>
          </div>
        </div>
      </td>`;
  });
  f += `</tr>`;
  tfoot.innerHTML = f;
}

function renderDetailPanel() {
  const slot = SLOTS[selectedSlotIndex] || SLOTS[0];
  document.getElementById('detail-title').textContent = `${slot.rangeLabel} WIB`;

  const avail = [], tent = [], busy = [];
  members.forEach(m => {
    const info = getMemberSlotStatus(m, slot);
    if (info.status === 'free') avail.push({ m, reason: info.reason });
    else if (info.status === 'tentative') tent.push({ m, reason: info.reason });
    else busy.push({ m, reason: info.reason });
  });

  document.getElementById('detail-badges').innerHTML = `
    <span class="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">${avail.length} Bisa</span>
    <span class="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-700 dark:text-amber-300">${tent.length} Tentatif</span>
    <span class="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-700 dark:text-rose-300">${busy.length} Sibuk</span>
  `;

  document.getElementById('detail-avail-count').textContent = avail.length;
  document.getElementById('detail-tent-count').textContent = tent.length;
  document.getElementById('detail-busy-count').textContent = busy.length;

  document.getElementById('detail-avail-list').innerHTML = avail.length
    ? avail.map(x => `<li class="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 shadow-sm dark:bg-zinc-950/70"><span class="font-semibold text-zinc-900 dark:text-zinc-100">${escapeHtml(x.m.name)}</span><span class="text-xs text-emerald-600 dark:text-emerald-400">Kosong</span></li>`).join('')
    : `<li class="text-xs italic text-zinc-500">Tidak ada yang kosong pasti.</li>`;

  document.getElementById('detail-tent-list').innerHTML = tent.length
    ? tent.map(x => `<li class="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 shadow-sm dark:bg-zinc-950/70"><span class="font-semibold text-zinc-900 dark:text-zinc-100">${escapeHtml(x.m.name)}</span><span class="truncate text-xs text-amber-600 dark:text-amber-300">${escapeHtml(x.reason)}</span></li>`).join('')
    : `<li class="text-xs italic text-zinc-500">Tidak ada status tentatif.</li>`;

  document.getElementById('detail-busy-list').innerHTML = busy.length
    ? busy.map(x => `<li class="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 shadow-sm dark:bg-zinc-950/70"><span class="font-semibold text-zinc-900 dark:text-zinc-100">${escapeHtml(x.m.name)}</span><span class="truncate text-xs text-rose-600 dark:text-rose-300">${escapeHtml(x.reason)}</span></li>`).join('')
    : `<li class="text-xs italic text-zinc-500">Tidak ada yang bentrok!</li>`;
}

function selectSlot(index) {
  selectedSlotIndex = index;
  renderAll();
}


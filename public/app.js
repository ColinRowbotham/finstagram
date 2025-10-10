(function() {
  'use strict';

  const STORAGE_KEY = 'bfcmPlanner.v1';

  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

  function formatDateInput(date) {
    if (!date) return '';
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateInput(value) {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d) ? null : d;
  }

  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0,0,0,0);
    return d;
  }

  function addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  function csvEscape(value) {
    if (value == null) return '';
    const v = String(value);
    if (/[",\n]/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
    return v;
  }

  function downloadText(filename, text, type='text/plain') {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function generateUid() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function nextBlackFriday(fromDate = new Date()) {
    const year = fromDate.getMonth() > 10 ? fromDate.getFullYear() + 1 : fromDate.getFullYear();
    // Black Friday = day after US Thanksgiving (4th Thursday in November)
    const novemberFirst = new Date(year, 10, 1);
    const dayOfWeek = novemberFirst.getDay(); // 0=Sun..6=Sat
    const firstThursday = 1 + ((4 - dayOfWeek + 7) % 7); // 4th day is Thursday
    const fourthThursday = firstThursday + 21; // +3 weeks
    const blackFriday = new Date(year, 10, fourthThursday + 1);
    return blackFriday;
  }

  function toIcsDateTime(date) {
    const d = new Date(date);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mm = String(d.getUTCMinutes()).padStart(2, '0');
    const ss = String(d.getUTCSeconds()).padStart(2, '0');
    return `${y}${m}${day}T${hh}${mm}${ss}Z`;
  }

  function toIcsDate(date) {
    const d = new Date(date);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}${m}${day}`;
  }

  function buildChecklist(bfcmDate) {
    const bf = startOfDay(bfcmDate);
    const items = [
      { title: 'Forecast demand and set inventory targets', offsetDays: -60 },
      { title: 'Confirm suppliers and place POs', offsetDays: -50 },
      { title: 'Draft promotion strategy and margins', offsetDays: -45 },
      { title: 'Plan email/SMS and ad calendar', offsetDays: -40 },
      { title: 'QA website: speed, checkout, mobile', offsetDays: -21 },
      { title: 'Prep creative assets and copy', offsetDays: -30 },
      { title: 'Set up tracking and analytics goals', offsetDays: -25 },
      { title: 'Finalize shipping cutoff & returns', offsetDays: -20 },
      { title: 'Load discounts and test pricing', offsetDays: -14 },
      { title: 'Warm-up campaigns and lists', offsetDays: -10 },
      { title: 'Lock site changes and freeze deploys', offsetDays: -7 },
      { title: 'Dry run: end-to-end order flow', offsetDays: -5 },
      { title: 'Launch early-bird offers (optional)', offsetDays: -3 },
      { title: 'Black Friday: go live', offsetDays: 0 },
      { title: 'Cyber Monday: last-chance offers', offsetDays: 3 },
      { title: 'Post-mortem and learnings', offsetDays: 14 }
    ];
    return items.map((it) => ({
      id: generateUid(),
      title: it.title,
      dueDate: formatDateInput(addDays(bf, it.offsetDays)),
      done: false
    }));
  }

  function defaultState() {
    const bf = nextBlackFriday();
    return {
      business: {
        name: '',
        website: '',
        contactName: '',
        contactEmail: '',
        bfcmDate: formatDateInput(bf)
      },
      products: [],
      inventory: [],
      campaigns: [],
      operations: {
        shippingCutoff: '',
        returnPolicy: '',
        staffing: ''
      },
      checklist: buildChecklist(bf)
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const obj = JSON.parse(raw);
      return Object.assign(defaultState(), obj);
    } catch (e) {
      console.warn('Failed to load state', e);
      return defaultState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    showToast('Saved');
  }

  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 1400);
  }

  const state = loadState();

  function switchTab(tabName) {
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
  }

  function bindTabs() {
    $$('.tab').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  }

  function bindHeader() {
    $('#saveBtn').addEventListener('click', () => saveState(state));
    $('#printBtn').addEventListener('click', () => window.print());

    $('#copyShareBtn').addEventListener('click', () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      navigator.clipboard.writeText(code).then(() => showToast('Share code copied'));
    });

    $('#importShareBtn').addEventListener('click', () => {
      $('.import-share').hidden = false;
      switchTab('export');
    });

    $('#applyShareBtn').addEventListener('click', () => {
      try {
        const code = $('#shareCode').value.trim();
        const json = decodeURIComponent(escape(atob(code)));
        const obj = JSON.parse(json);
        Object.assign(state, defaultState(), obj);
        renderAll();
        saveState(state);
        $('.import-share').hidden = true;
        $('#shareCode').value = '';
      } catch (e) {
        alert('Invalid share code');
      }
    });

    $('#cancelShareBtn').addEventListener('click', () => {
      $('.import-share').hidden = true;
      $('#shareCode').value = '';
    });
  }

  function bindBusiness() {
    const b = state.business;
    $('#bizName').value = b.name;
    $('#bizWebsite').value = b.website;
    $('#contactName').value = b.contactName;
    $('#contactEmail').value = b.contactEmail;
    $('#bfcmDate').value = b.bfcmDate;

    $('#bizName').addEventListener('input', e => b.name = e.target.value);
    $('#bizWebsite').addEventListener('input', e => b.website = e.target.value);
    $('#contactName').addEventListener('input', e => b.contactName = e.target.value);
    $('#contactEmail').addEventListener('input', e => b.contactEmail = e.target.value);
    $('#bfcmDate').addEventListener('change', e => {
      b.bfcmDate = e.target.value;
    });
  }

  function renderProducts() {
    const tbody = $('#productsTable tbody');
    tbody.innerHTML = '';
    state.products.forEach((p) => tbody.appendChild(productRow(p)));
  }

  function productRow(p) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" value="${p.name || ''}" /></td>
      <td><input type="text" value="${p.sku || ''}" /></td>
      <td><input type="number" step="0.01" min="0" value="${p.basePrice || ''}" /></td>
      <td><input type="number" step="0.1" min="0" max="100" value="${p.discountPct || ''}" /></td>
      <td><input type="number" step="0.01" min="0" value="${p.salePrice || ''}" /></td>
      <td><input type="text" value="${p.notes || ''}" /></td>
      <td><button class="icon danger" title="Remove">✕</button></td>
    `;
    const [name, sku, basePrice, discountPct, salePrice, notes, removeBtn] = [
      tr.children[0].firstElementChild,
      tr.children[1].firstElementChild,
      tr.children[2].firstElementChild,
      tr.children[3].firstElementChild,
      tr.children[4].firstElementChild,
      tr.children[5].firstElementChild,
      tr.children[6].firstElementChild
    ];
    name.addEventListener('input', e => p.name = e.target.value);
    sku.addEventListener('input', e => p.sku = e.target.value);
    basePrice.addEventListener('input', e => p.basePrice = parseFloat(e.target.value || '0'));
    discountPct.addEventListener('input', e => p.discountPct = parseFloat(e.target.value || '0'));
    salePrice.addEventListener('input', e => p.salePrice = parseFloat(e.target.value || '0'));
    notes.addEventListener('input', e => p.notes = e.target.value);
    removeBtn.addEventListener('click', () => {
      state.products = state.products.filter(x => x !== p);
      renderProducts();
    });
    return tr;
  }

  function renderInventory() {
    const tbody = $('#inventoryTable tbody');
    tbody.innerHTML = '';
    state.inventory.forEach((it) => tbody.appendChild(inventoryRow(it)));
  }

  function inventoryRow(it) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" value="${it.sku || ''}" /></td>
      <td><input type="text" value="${it.description || ''}" /></td>
      <td><input type="number" min="0" value="${it.onHand || 0}" /></td>
      <td><input type="number" min="0" value="${it.target || 0}" /></td>
      <td><input type="date" value="${it.supplierEta || ''}" /></td>
      <td><input type="text" value="${it.notes || ''}" /></td>
      <td><button class="icon danger" title="Remove">✕</button></td>
    `;
    const [sku, desc, onHand, target, eta, notes, removeBtn] = [
      tr.children[0].firstElementChild,
      tr.children[1].firstElementChild,
      tr.children[2].firstElementChild,
      tr.children[3].firstElementChild,
      tr.children[4].firstElementChild,
      tr.children[5].firstElementChild,
      tr.children[6].firstElementChild
    ];
    sku.addEventListener('input', e => it.sku = e.target.value);
    desc.addEventListener('input', e => it.description = e.target.value);
    onHand.addEventListener('input', e => it.onHand = parseInt(e.target.value || '0', 10));
    target.addEventListener('input', e => it.target = parseInt(e.target.value || '0', 10));
    eta.addEventListener('change', e => it.supplierEta = e.target.value);
    notes.addEventListener('input', e => it.notes = e.target.value);
    removeBtn.addEventListener('click', () => {
      state.inventory = state.inventory.filter(x => x !== it);
      renderInventory();
    });
    return tr;
  }

  function renderCampaigns() {
    const tbody = $('#campaignsTable tbody');
    tbody.innerHTML = '';
    state.campaigns.forEach((c) => tbody.appendChild(campaignRow(c)));
  }

  function campaignRow(c) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" value="${c.channel || ''}" placeholder="Email / SMS / Ads" /></td>
      <td><input type="text" value="${c.name || ''}" /></td>
      <td><input type="date" value="${c.start || ''}" /></td>
      <td><input type="date" value="${c.end || ''}" /></td>
      <td><input type="number" step="0.01" min="0" value="${c.budget || ''}" /></td>
      <td>
        <select>
          <option ${c.status === 'Planned' ? 'selected' : ''}>Planned</option>
          <option ${c.status === 'In Flight' ? 'selected' : ''}>In Flight</option>
          <option ${c.status === 'Done' ? 'selected' : ''}>Done</option>
        </select>
      </td>
      <td><button class="icon danger" title="Remove">✕</button></td>
    `;
    const [channel, name, start, end, budget, statusSel, removeBtn] = [
      tr.children[0].firstElementChild,
      tr.children[1].firstElementChild,
      tr.children[2].firstElementChild,
      tr.children[3].firstElementChild,
      tr.children[4].firstElementChild,
      tr.children[5].firstElementChild,
      tr.children[6].firstElementChild
    ];
    channel.addEventListener('input', e => c.channel = e.target.value);
    name.addEventListener('input', e => c.name = e.target.value);
    start.addEventListener('change', e => c.start = e.target.value);
    end.addEventListener('change', e => c.end = e.target.value);
    budget.addEventListener('input', e => c.budget = parseFloat(e.target.value || '0'));
    statusSel.addEventListener('change', e => c.status = e.target.value);
    removeBtn.addEventListener('click', () => {
      state.campaigns = state.campaigns.filter(x => x !== c);
      renderCampaigns();
    });
    return tr;
  }

  function bindOperations() {
    const o = state.operations;
    $('#shipCutoff').value = o.shippingCutoff || '';
    $('#returnPolicy').value = o.returnPolicy || '';
    $('#staffing').value = o.staffing || '';

    $('#shipCutoff').addEventListener('change', e => o.shippingCutoff = e.target.value);
    $('#returnPolicy').addEventListener('input', e => o.returnPolicy = e.target.value);
    $('#staffing').addEventListener('input', e => o.staffing = e.target.value);
  }

  function renderChecklist() {
    const ul = $('#checklist');
    ul.innerHTML = '';
    state.checklist
      .slice()
      .sort((a,b) => (a.dueDate||'').localeCompare(b.dueDate||''))
      .forEach(item => {
        const li = document.createElement('li');
        li.className = 'check-item';
        li.innerHTML = `
          <label>
            <input type="checkbox" ${item.done ? 'checked' : ''} />
            <span class="title">${item.title}</span>
          </label>
          <div class="meta">
            <input type="date" value="${item.dueDate || ''}" />
            <button class="icon danger" title="Remove">✕</button>
          </div>
        `;
        const [checkbox, dateInput, removeBtn] = [
          li.querySelector('input[type="checkbox"]'),
          li.querySelector('input[type="date"]'),
          li.querySelector('button.icon.danger')
        ];
        checkbox.addEventListener('change', e => item.done = e.target.checked);
        dateInput.addEventListener('change', e => item.dueDate = e.target.value);
        removeBtn.addEventListener('click', () => {
          state.checklist = state.checklist.filter(x => x !== item);
          renderChecklist();
        });
        ul.appendChild(li);
      });
  }

  function regenerateChecklistFromBfcm() {
    const d = parseDateInput(state.business.bfcmDate) || nextBlackFriday();
    state.checklist = buildChecklist(d);
    renderChecklist();
    showToast('Timeline regenerated');
  }

  function exportJson() {
    downloadText('bfcm-planner.json', JSON.stringify(state, null, 2), 'application/json');
  }

  function exportProductsCsv() {
    const header = ['Name','SKU','Base Price','Discount %','Sale Price','Notes'];
    const rows = state.products.map(p => [p.name, p.sku, p.basePrice, p.discountPct, p.salePrice, p.notes]);
    const csv = [header, ...rows].map(r => r.map(csvEscape).join(',')).join('\n');
    downloadText('products.csv', csv, 'text/csv');
  }

  function exportCampaignsCsv() {
    const header = ['Channel','Name','Start','End','Budget','Status'];
    const rows = state.campaigns.map(c => [c.channel, c.name, c.start, c.end, c.budget, c.status]);
    const csv = [header, ...rows].map(r => r.map(csvEscape).join(',')).join('\n');
    downloadText('campaigns.csv', csv, 'text/csv');
  }

  function exportIcs() {
    const now = new Date();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//BFCM Planner//EN',
    ];

    function vevent({ summary, description, startDate, endDate, allDay=true }) {
      const uid = generateUid() + '@bfcm-planner';
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + uid);
      lines.push('DTSTAMP:' + toIcsDateTime(now));
      if (allDay) {
        lines.push('DTSTART;VALUE=DATE:' + toIcsDate(startDate));
        if (endDate) lines.push('DTEND;VALUE=DATE:' + toIcsDate(endDate));
      } else {
        lines.push('DTSTART:' + toIcsDateTime(startDate));
        if (endDate) lines.push('DTEND:' + toIcsDateTime(endDate));
      }
      lines.push('SUMMARY:' + (summary || 'BFCM Task'));
      if (description) lines.push('DESCRIPTION:' + description.replace(/\n/g, '\\n'));
      lines.push('END:VEVENT');
    }

    // Checklist items
    state.checklist.forEach(item => {
      const d = item.dueDate ? new Date(item.dueDate) : null;
      if (!d) return;
      vevent({ summary: item.title, description: 'BFCM Planner task', startDate: d, endDate: addDays(d, 1) });
    });

    // Campaigns windows
    state.campaigns.forEach(c => {
      if (!c.start) return;
      const start = new Date(c.start);
      const end = c.end ? addDays(new Date(c.end), 1) : null; // ICS all-day DTEND is exclusive
      vevent({ summary: `${c.channel}: ${c.name}`, description: 'Campaign window', startDate: start, endDate: end });
    });

    lines.push('END:VCALENDAR');
    downloadText('bfcm-planner.ics', lines.join('\n'), 'text/calendar');
  }

  function bindButtons() {
    $('#addProductBtn').addEventListener('click', () => {
      state.products.push({ id: generateUid(), name: '', sku: '', basePrice: 0, discountPct: 0, salePrice: 0, notes: '' });
      renderProducts();
    });

    $('#addInventoryBtn').addEventListener('click', () => {
      state.inventory.push({ id: generateUid(), sku: '', description: '', onHand: 0, target: 0, supplierEta: '', notes: '' });
      renderInventory();
    });

    $('#addCampaignBtn').addEventListener('click', () => {
      state.campaigns.push({ id: generateUid(), channel: '', name: '', start: '', end: '', budget: 0, status: 'Planned' });
      renderCampaigns();
    });

    $('#regenTimelineBtn').addEventListener('click', regenerateChecklistFromBfcm);

    $('#exportJsonBtn').addEventListener('click', exportJson);
    $('#exportProductsCsvBtn').addEventListener('click', exportProductsCsv);
    $('#exportCampaignsCsvBtn').addEventListener('click', exportCampaignsCsv);
    $('#exportIcsBtn').addEventListener('click', exportIcs);
  }

  function autoSaveOnChange() {
    document.addEventListener('change', () => saveState(state));
    document.addEventListener('input', () => saveState(state));
  }

  function renderAll() {
    bindBusiness();
    renderProducts();
    renderInventory();
    renderCampaigns();
    renderChecklist();
  }

  function init() {
    bindTabs();
    bindHeader();
    bindOperations();
    bindButtons();
    autoSaveOnChange();
    renderAll();

    // Default to first tab
    switchTab('business');
  }

  document.addEventListener('DOMContentLoaded', init);
})();

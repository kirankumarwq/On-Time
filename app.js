(() => {
  const STORAGE_KEY = 'ontime_v2_state';
  const LIST_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#8b5cf6'];
  const GRADIENT_PRESETS = [
    { id: 'indigo', name: 'Indigo', from: '#6366f1', to: '#4338ca' },
    { id: 'ocean', name: 'Ocean', from: '#0ea5e9', to: '#2563eb' },
    { id: 'emerald', name: 'Emerald', from: '#10b981', to: '#0d9488' },
    { id: 'sunset', name: 'Sunset', from: '#f97316', to: '#e11d48' },
    { id: 'violet', name: 'Violet', from: '#8b5cf6', to: '#d946ef' },
    { id: 'graphite', name: 'Graphite', from: '#475569', to: '#1e293b' }
  ];
  function hexToRgbTuple(hex) {
    const clean = String(hex || '#6366f1').replace('#', '');
    if (clean.length !== 6) return '99, 102, 241';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }
  const DEFAULT_AVATARS = [
    { id: 'astronaut', label: 'Orbit', svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="av1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="64" height="64" fill="url(#av1)"/><circle cx="32" cy="28" r="14" fill="#fff"/><rect x="22" y="21" width="20" height="12" rx="6" fill="#1e293b"/><circle cx="28" cy="26" r="2" fill="#38bdf8"/><circle cx="36" cy="26" r="2" fill="#38bdf8"/><path d="M16 58c2-11 9-16 16-16s14 5 16 16" fill="#e0e7ff"/></svg>` },
    { id: 'minimal_wave', label: 'Wave', svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="av2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect width="64" height="64" fill="url(#av2)"/><circle cx="32" cy="25" r="10" fill="#f8fafc"/><path d="M15 58c2-12 9-18 17-18s15 6 17 18" fill="#dbeafe"/><circle cx="48" cy="16" r="4" fill="#7dd3fc" opacity=".8"/></svg>` },
    { id: 'emerald_leaf', label: 'Leaf', svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="av3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><rect width="64" height="64" fill="url(#av3)"/><path d="M18 46C18 27 31 16 48 16c0 17-11 30-30 30z" fill="#ecfdf5"/><path d="M18 46L40 24" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/></svg>` },
    { id: 'sunset_peak', label: 'Peak', svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="av4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs><rect width="64" height="64" fill="url(#av4)"/><circle cx="44" cy="20" r="7" fill="#fef08a"/><path d="M6 52l18-24 11 13 8-9 15 20H6z" fill="#fff" opacity=".92"/></svg>` },
    { id: 'slate_spark', label: 'Spark', svg: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="av5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#av5)"/><path d="M32 12l5 15 15 5-15 5-5 15-5-15-15-5 15-5 5-15z" fill="#fbbf24"/></svg>` }
  ];

  function renderAvatarInto(el) {
    if (!el) return;
    const p = state.profile || {};
    if (p.avatarType === 'upload' && p.avatarData) {
      el.innerHTML = `<img src="${p.avatarData}" alt="Profile" class="avatar-img" />`;
      return;
    }
    if (p.avatarType === 'preset' && p.avatarPreset) {
      const av = DEFAULT_AVATARS.find(a => a.id === p.avatarPreset);
      if (av) {
        el.innerHTML = av.svg;
        const svg = el.querySelector('svg');
        if (svg) svg.setAttribute('class', 'avatar-img');
        return;
      }
    }
    el.textContent = getInitials(p.name);
  }

  function resizeImageToDataURL(file, size = 160) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.onerror = reject;
        img.src = String(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderAvatarPicker(containerId, fileInputId, onUpdate) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const p = state.profile || {};
    const isInitials = !p.avatarType || p.avatarType === 'initials';
    const isUpload = p.avatarType === 'upload' && !!p.avatarData;

    el.innerHTML = `
      <button type="button" data-av-upload="1" title="Upload photo" class="w-9 h-9 rounded-full border-2 border-dashed ${isUpload ? 'border-slate-900 dark:border-white' : 'border-slate-300 dark:border-slate-600 hover:border-brand-500'} bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden transition-all active:scale-95 shrink-0">
        ${isUpload ? `<img src="${p.avatarData}" alt="Uploaded" class="avatar-img" />` : `<i data-lucide="upload" class="w-3.5 h-3.5 text-slate-500"></i>`}
      </button>
      <button type="button" data-av-initials="1" title="Use initials" class="accent-grad w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold transition-all active:scale-95 shrink-0 ${isInitials ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900' : 'opacity-80 hover:opacity-100'}">${getInitials(p.name)}</button>
      ${DEFAULT_AVATARS.map(av => {
        const active = p.avatarType === 'preset' && p.avatarPreset === av.id;
        return `<button type="button" data-av-preset="${av.id}" title="${av.label}" class="w-9 h-9 rounded-full overflow-hidden transition-all active:scale-95 shrink-0 ${active ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900' : 'opacity-85 hover:opacity-100'}">${av.svg}</button>`;
      }).join('')}
    `;

    el.querySelector('[data-av-upload]').addEventListener('click', () => {
      const inp = document.getElementById(fileInputId);
      if (inp) inp.click();
    });
    el.querySelector('[data-av-initials]').addEventListener('click', () => {
      state.profile.avatarType = 'initials';
      state.profile.avatarPreset = '';
      onUpdate();
    });
    el.querySelectorAll('[data-av-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.profile.avatarType = 'preset';
        state.profile.avatarPreset = btn.dataset.avPreset;
        onUpdate();
      });
    });
  }

  function getInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'OT';
    const parts = clean.split(/\s+/);
    return (parts[0][0] + (parts[1] ? parts[1][0] : (parts[0][1] || ''))).toUpperCase();
  }
  function getGreeting(name) {
    const h = new Date().getHours();
    const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const clean = String(name || '').trim();
    return clean ? `${part}, ${clean}` : part;
  }

  // ---------- Date Helpers ----------
  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function todayISO() { return toISODate(new Date()); }
  function offsetDateISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }
  function formatDateLabel(iso) {
    if (!iso) return '';
    const t = todayISO();
    const tmr = offsetDateISO(1);
    const yst = offsetDateISO(-1);
    if (iso === t) return 'Today';
    if (iso === tmr) return 'Tomorrow';
    if (iso === yst) return 'Yesterday';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function isOverdue(task) {
    if (!task.dueDate || task.status === 'done') return false;
    return task.dueDate < todayISO();
  }
  function nextOccurrence(iso, recur) {
    const base = iso ? new Date(iso + 'T00:00:00') : new Date();
    if (recur === 'daily') base.setDate(base.getDate() + 1);
    else if (recur === 'weekly') base.setDate(base.getDate() + 7);
    else if (recur === 'monthly') base.setMonth(base.getMonth() + 1);
    return toISODate(base);
  }
  function uid() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }
  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------- Seed Data ----------
  function getSeedState() {
    return {
      theme: 'light',
      lists: [
        { id: 'work', name: 'Work', color: '#6366f1' },
        { id: 'personal', name: 'Personal', color: '#10b981' },
        { id: 'errands', name: 'Errands', color: '#f59e0b' },
        { id: 'ideas', name: 'Ideas', color: '#8b5cf6' }
      ],
      tasks: [
        {
          id: uid(),
          title: 'Verify branch VPN failover logs',
          notes: 'Check primary and secondary WAN uptime reports before the weekly IT review.',
          status: 'in_progress',
          priority: 'high',
          listId: 'work',
          dueDate: todayISO(),
          dueTime: '11:00',
          recur: 'weekly',
          duration: 30,
          energy: 'deep',
          starred: true,
          subtasks: [
            { id: uid(), title: 'Export FortiGate logs', done: true },
            { id: uid(), title: 'Cross-check tunnel latency', done: false },
            { id: uid(), title: 'Share summary note', done: false }
          ],
          createdAt: Date.now() - 3600 * 1000 * 6
        },
        {
          id: uid(),
          title: 'Update portfolio case study for On-Time',
          notes: 'Add screenshots of the redesigned List, Kanban Board, and Focus Timer views.',
          status: 'todo',
          priority: 'medium',
          listId: 'ideas',
          dueDate: todayISO(),
          dueTime: '17:30',
          recur: 'none',
          duration: 60,
          energy: 'deep',
          starred: false,
          subtasks: [
            { id: uid(), title: 'Capture mobile & desktop screenshots', done: false },
            { id: uid(), title: 'Write feature highlights', done: false }
          ],
          createdAt: Date.now() - 3600 * 1000 * 18
        },
        {
          id: uid(),
          title: 'Renew domain & backup GitHub repos',
          notes: '',
          status: 'todo',
          priority: 'high',
          listId: 'personal',
          dueDate: offsetDateISO(-1),
          dueTime: '',
          recur: 'none',
          duration: 15,
          energy: 'quick',
          starred: true,
          subtasks: [],
          createdAt: Date.now() - 3600 * 1000 * 36
        },
        {
          id: uid(),
          title: 'Buy groceries for the week',
          notes: 'Coffee beans, oats, fruits, and snacks.',
          status: 'todo',
          priority: 'low',
          listId: 'errands',
          dueDate: offsetDateISO(1),
          dueTime: '18:00',
          recur: 'weekly',
          duration: 30,
          energy: 'low',
          starred: false,
          subtasks: [],
          createdAt: Date.now() - 3600 * 1000 * 12
        },
        {
          id: uid(),
          title: 'Draft monthly maintenance checklist',
          notes: 'Standardize patch verification steps for all office workstations.',
          status: 'todo',
          priority: 'medium',
          listId: 'work',
          dueDate: offsetDateISO(3),
          dueTime: '10:00',
          recur: 'monthly',
          duration: 60,
          energy: 'deep',
          starred: false,
          subtasks: [],
          createdAt: Date.now() - 3600 * 1000 * 24
        },
        {
          id: uid(),
          title: 'Clean up old desktop shortcuts',
          notes: 'Done during morning setup.',
          status: 'done',
          priority: 'low',
          listId: 'personal',
          dueDate: todayISO(),
          dueTime: '',
          recur: 'none',
          starred: false,
          subtasks: [],
          createdAt: Date.now() - 3600 * 1000 * 4
        }
      ]
    };
  }

  // ---------- Safe LocalStorage ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.lists)) {
          return parsed;
        }
      }
    } catch (e) { /* storage unavailable */ }
    return getSeedState();
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        profile: state.profile,
        lists: state.lists,
        tasks: state.tasks
      }));
    } catch (e) { /* ignore quota / private mode */ }
  }

  // ---------- App State ----------
  const loaded = loadState();
  const defaultProfile = {
    name: '',
    accentFrom: '#6366f1',
    accentTo: '#4338ca',
    density: 'cozy',
    onboarded: false,
    starterPreset: 'default',
    avatarType: 'initials',
    avatarPreset: '',
    avatarData: '',
    tourDone: false
  };
  const state = {
    theme: loaded.theme || 'light',
    profile: { ...defaultProfile, ...(loaded.profile || {}) },
    lists: loaded.lists,
    tasks: loaded.tasks,
    activeFilter: 'today',
    statusFilter: 'all',
    viewMode: 'list',
    sortBy: 'due',
    search: '',
    selectedTaskId: null,
    calendarOffset: 0,
    selectedCalDate: todayISO(),
    selectedNewListColor: LIST_COLORS[0]
  };

  let undoStack = null;
  let toastTimeout = null;
  let confirmCallback = null;

  // ---------- Natural Language Quick-Add Parser ----------
  function parseQuickInput(rawText) {
    let text = rawText.trim();
    let dueDate = null;
    let dueTime = null;
    let priority = null;
    let listId = null;

    const prioMatch = text.match(/(?:^|\s)!(high|med|medium|low|p1|p2|p3)(?=\s|$)/i);
    if (prioMatch) {
      const token = prioMatch[1].toLowerCase();
      if (token === 'high' || token === 'p1') priority = 'high';
      else if (token === 'med' || token === 'medium' || token === 'p2') priority = 'medium';
      else priority = 'low';
      text = text.replace(prioMatch[0], ' ');
    }

    const tagMatch = text.match(/(?:^|\s)#([a-zA-Z0-9_-]+)(?=\s|$)/);
    if (tagMatch) {
      const found = state.lists.find(l => l.name.toLowerCase() === tagMatch[1].toLowerCase());
      if (found) {
        listId = found.id;
        text = text.replace(tagMatch[0], ' ');
      }
    }

    if (/(?:^|\s)today(?=\s|$)/i.test(text)) {
      dueDate = todayISO();
      text = text.replace(/(?:^|\s)today(?=\s|$)/i, ' ');
    } else if (/(?:^|\s)(tomorrow|tmr)(?=\s|$)/i.test(text)) {
      dueDate = offsetDateISO(1);
      text = text.replace(/(?:^|\s)(tomorrow|tmr)(?=\s|$)/i, ' ');
    } else if (/(?:^|\s)next\s+week(?=\s|$)/i.test(text)) {
      dueDate = offsetDateISO(7);
      text = text.replace(/(?:^|\s)next\s+week(?=\s|$)/i, ' ');
    } else {
      const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
      const dayRegex = new RegExp(`(?:^|\\s)(${days.join('|')})(?=\\s|$)`, 'i');
      const dm = text.match(dayRegex);
      if (dm) {
        const targetIdx = days.indexOf(dm[1].toLowerCase());
        const now = new Date();
        let diff = targetIdx - now.getDay();
        if (diff <= 0) diff += 7;
        dueDate = offsetDateISO(diff);
        text = text.replace(dm[0], ' ');
      }
    }

    const timeMatch = text.match(/(?:^|\s)(\d{1,2})(?::(\d{2}))?\s*(am|pm)(?=\s|$)/i);
    if (timeMatch) {
      let h = parseInt(timeMatch[1], 10);
      const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
      const ampm = timeMatch[3].toLowerCase();
      if (ampm === 'pm' && h < 12) h += 12;
      if (ampm === 'am' && h === 12) h = 0;
      if (h >= 0 && h < 24 && m >= 0 && m < 60) {
        dueTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        text = text.replace(timeMatch[0], ' ');
      }
    } else {
      const t24 = text.match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?=\s|$)/);
      if (t24) {
        dueTime = `${String(parseInt(t24[1], 10)).padStart(2, '0')}:${t24[2]}`;
        text = text.replace(t24[0], ' ');
      }
    }

    let duration = null;
    const durMatch = text.match(/(?:^|\s)(\d{1,3})\s*(m|min|mins|h|hr|hrs)(?=\s|$)/i);
    if (durMatch) {
      const val = parseInt(durMatch[1], 10);
      const unit = durMatch[2].toLowerCase();
      duration = unit.startsWith('h') ? val * 60 : val;
      text = text.replace(durMatch[0], ' ');
    }

    let energy = null;
    const enMatch = text.match(/(?:^|\s)@(deep|quick|low)(?=\s|$)/i);
    if (enMatch) {
      energy = enMatch[1].toLowerCase();
      text = text.replace(enMatch[0], ' ');
    }

    return {
      title: text.replace(/\s+/g, ' ').trim(),
      dueDate,
      dueTime,
      priority,
      listId,
      duration,
      energy
    };
  }

  // ---------- Filter Helpers ----------
  function matchesActiveFilter(task, filterKey) {
    const t = todayISO();
    if (filterKey === 'today') return !!task.dueDate && task.dueDate <= t;
    if (filterKey === 'upcoming') return !!task.dueDate && task.dueDate > t;
    if (filterKey === 'starred') return !!task.starred;
    if (filterKey === 'completed') return task.status === 'done';
    if (filterKey.startsWith('prio:')) return task.priority === filterKey.split(':')[1];
    if (filterKey.startsWith('list:')) return task.listId === filterKey.split(':')[1];
    return true; // 'all'
  }

  function getViewScopedTasks() {
    return state.tasks.filter(task => matchesActiveFilter(task, state.activeFilter));
  }

  function getFilteredTasks() {
    const q = state.search.trim().toLowerCase();

    let list = getViewScopedTasks().filter(task => {
      if (state.activeFilter !== 'completed') {
        if (state.statusFilter === 'pending' && task.status === 'done') return false;
        if (state.statusFilter === 'completed' && task.status !== 'done') return false;
      }
      if (q) {
        const listObj = state.lists.find(l => l.id === task.listId);
        const hay = `${task.title} ${task.notes || ''} ${listObj ? listObj.name : ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const prioWeight = { high: 0, medium: 1, low: 2 };
    list.sort((a, b) => {
      if (state.viewMode === 'list') {
        const ad = a.status === 'done' ? 1 : 0;
        const bd = b.status === 'done' ? 1 : 0;
        if (ad !== bd) return ad - bd;
      }
      if (state.sortBy === 'priority') return (prioWeight[a.priority] ?? 2) - (prioWeight[b.priority] ?? 2);
      if (state.sortBy === 'title') return a.title.localeCompare(b.title);
      if (state.sortBy === 'created') return (b.createdAt || 0) - (a.createdAt || 0);
      const da = a.dueDate || '9999-99-99';
      const db = b.dueDate || '9999-99-99';
      if (da !== db) return da.localeCompare(db);
      return (prioWeight[a.priority] ?? 2) - (prioWeight[b.priority] ?? 2);
    });

    return list;
  }

  // ---------- Icon Swap Helper (Lucide replaces <i> with <svg>) ----------
  function setWrapIcon(wrapId, iconName, cls = 'w-4 h-4') {
    const wrap = document.getElementById(wrapId);
    if (wrap) wrap.innerHTML = `<i data-lucide="${iconName}" class="${cls}"></i>`;
  }

  // ---------- Theme ----------
  function applyTheme() {
    const html = document.documentElement;
    if (state.theme === 'dark') html.classList.add('dark');
    else html.classList.remove('dark');
    setWrapIcon('themeIconWrap', state.theme === 'dark' ? 'sun' : 'moon', 'w-4 h-4');

    const root = document.documentElement;
    const from = (state.profile && state.profile.accentFrom) || '#6366f1';
    const to = (state.profile && state.profile.accentTo) || '#4338ca';
    root.style.setProperty('--accent-from', from);
    root.style.setProperty('--accent-to', to);
    root.style.setProperty('--accent-rgb', hexToRgbTuple(from));

    document.body.classList.toggle('density-compact', state.profile && state.profile.density === 'compact');

    const initials = getInitials(state.profile && state.profile.name);
    const displayName = (state.profile && state.profile.name.trim()) || 'Customize Profile';
    const sbAv = document.getElementById('sidebarAvatar');
    const sbNm = document.getElementById('sidebarProfileName');
    if (sbAv) renderAvatarInto(sbAv);
    if (sbNm) sbNm.textContent = displayName;
  }

  // ---------- Toast & Confirm ----------
  function showToast(message, actionLabel = null, onAction = null) {
    const container = document.getElementById('toastContainer');
    if (toastTimeout) clearTimeout(toastTimeout);
    container.innerHTML = '';

    const el = document.createElement('div');
    el.className = 'toast-enter pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-xl';
    el.innerHTML = `<span>${escapeHTML(message)}</span>`;
    if (actionLabel && onAction) {
      const btn = document.createElement('button');
      btn.className = 'px-2 py-0.5 rounded-md bg-brand-500 text-white font-semibold hover:bg-brand-400 transition-colors';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        onAction();
        container.innerHTML = '';
      });
      el.appendChild(btn);
    }
    container.appendChild(el);
    toastTimeout = setTimeout(() => { container.innerHTML = ''; }, 4500);
  }

  function openConfirm(title, message, onConfirm) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    confirmCallback = onConfirm;
    openModal('confirmModal');
  }

  function openModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.classList.add('flex');
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    el.classList.remove('flex');
  }

  // ---------- Task Mutations ----------
  function toggleTaskDone(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    const wasDone = task.status === 'done';

    if (wasDone) {
      task.status = 'todo';
      // If unchecking a recurring task, remove its auto-spawned next occurrence
      if (task.spawnedTaskId) {
        const idx = state.tasks.findIndex(x => x.id === task.spawnedTaskId && x.status !== 'done');
        if (idx !== -1) state.tasks.splice(idx, 1);
        delete task.spawnedTaskId;
      }
      saveState();
      renderAll();
      return;
    }

    task.status = 'done';
    if (task.recur && task.recur !== 'none') {
      const nextDate = nextOccurrence(task.dueDate, task.recur);
      const spawnedId = uid();
      const spawned = {
        ...task,
        id: spawnedId,
        status: 'todo',
        dueDate: nextDate,
        spawnedTaskId: undefined,
        subtasks: (task.subtasks || []).map(s => ({ ...s, id: uid(), done: false })),
        createdAt: Date.now()
      };
      delete spawned.spawnedTaskId;
      task.spawnedTaskId = spawnedId;
      state.tasks.push(spawned);
      saveState();
      renderAll();
      showToast(`Done! Next occurrence scheduled for ${formatDateLabel(nextDate)}`, 'Undo', () => {
        task.status = 'todo';
        const sIdx = state.tasks.findIndex(x => x.id === spawnedId);
        if (sIdx !== -1) state.tasks.splice(sIdx, 1);
        delete task.spawnedTaskId;
        saveState();
        renderAll();
      });
      return;
    }

    const todayTasks = state.tasks.filter(x => x.dueDate && x.dueDate <= todayISO());
    const allDone = todayTasks.length > 0 && todayTasks.every(x => x.status === 'done');
    if (allDone && typeof confetti === 'function') {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      showToast('All caught up for today!');
    }
    saveState();
    renderAll();
  }

  function deleteTask(taskId) {
    const idx = state.tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return;
    const [removed] = state.tasks.splice(idx, 1);
    undoStack = { task: removed, idx };
    if (state.selectedTaskId === taskId) closeDrawer();
    saveState();
    renderAll();
    showToast('Task deleted', 'Undo', () => {
      if (undoStack) {
        state.tasks.splice(undoStack.idx, 0, undoStack.task);
        undoStack = null;
        saveState();
        renderAll();
      }
    });
  }

  // ---------- Render Sidebar ----------
  function renderSidebar() {
    const t = todayISO();
    const counts = {
      today: state.tasks.filter(x => x.dueDate && x.dueDate <= t && x.status !== 'done').length,
      upcoming: state.tasks.filter(x => x.dueDate && x.dueDate > t && x.status !== 'done').length,
      starred: state.tasks.filter(x => x.starred && x.status !== 'done').length,
      all: state.tasks.filter(x => x.status !== 'done').length,
      completed: state.tasks.filter(x => x.status === 'done').length
    };

    const smartItems = [
      { id: 'today', label: 'Today', icon: 'sun', count: counts.today, accent: 'text-amber-500' },
      { id: 'upcoming', label: 'Upcoming', icon: 'calendar-range', count: counts.upcoming, accent: 'text-indigo-500' },
      { id: 'starred', label: 'Starred', icon: 'star', count: counts.starred, accent: 'text-yellow-500' },
      { id: 'all', label: 'All Tasks', icon: 'inbox', count: counts.all, accent: 'text-slate-500' },
      { id: 'completed', label: 'Completed', icon: 'check-circle-2', count: counts.completed, accent: 'text-emerald-500' }
    ];

    const navItemClass = (active) =>
      `w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
        active
          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
      }`;

    document.getElementById('smartNav').innerHTML = smartItems.map(item => `
      <button data-filter="${item.id}" class="nav-filter-btn ${navItemClass(state.activeFilter === item.id)}">
        <i data-lucide="${item.icon}" class="w-4 h-4 ${state.activeFilter === item.id ? 'text-brand-600 dark:text-brand-400' : item.accent}"></i>
        <span class="truncate">${item.label}</span>
        ${item.count > 0 ? `<span class="ml-auto text-[11px] px-1.5 py-0.5 rounded-full ${state.activeFilter === item.id ? 'bg-brand-100 dark:bg-brand-900/70 text-brand-700 dark:text-brand-200' : 'text-slate-400 dark:text-slate-500'}">${item.count}</span>` : ''}
      </button>
    `).join('');

    const prios = [
      { id: 'prio:high', label: 'High Priority', color: 'bg-red-500', count: state.tasks.filter(x => x.priority === 'high' && x.status !== 'done').length },
      { id: 'prio:medium', label: 'Medium', color: 'bg-amber-500', count: state.tasks.filter(x => x.priority === 'medium' && x.status !== 'done').length },
      { id: 'prio:low', label: 'Low', color: 'bg-blue-500', count: state.tasks.filter(x => x.priority === 'low' && x.status !== 'done').length }
    ];
    document.getElementById('priorityNav').innerHTML = prios.map(p => `
      <button data-filter="${p.id}" class="nav-filter-btn ${navItemClass(state.activeFilter === p.id)}">
        <span class="w-2.5 h-2.5 rounded-full ${p.color} ml-1 mr-0.5"></span>
        <span class="truncate">${p.label}</span>
        ${p.count > 0 ? `<span class="ml-auto text-[11px] text-slate-400 dark:text-slate-500">${p.count}</span>` : ''}
      </button>
    `).join('');

    document.getElementById('listNav').innerHTML = state.lists.map(l => {
      const c = state.tasks.filter(x => x.listId === l.id && x.status !== 'done').length;
      return `
        <button data-filter="list:${escapeHTML(l.id)}" class="nav-filter-btn ${navItemClass(state.activeFilter === 'list:' + l.id)}">
          <span class="w-2.5 h-2.5 rounded-full ml-1 mr-0.5 shrink-0" style="background:${escapeHTML(l.color)}"></span>
          <span class="truncate">${escapeHTML(l.name)}</span>
          ${c > 0 ? `<span class="ml-auto text-[11px] text-slate-400 dark:text-slate-500">${c}</span>` : ''}
        </button>
      `;
    }).join('');

    // Keep quickList / drawerList valid if lists changed (e.g. after JSON import)
    const qList = document.getElementById('quickList');
    if (qList && !state.lists.some(l => l.id === qList.value) && state.lists[0]) qList.value = state.lists[0].id;
    const dList = document.getElementById('drawerList');
    if (dList && !state.lists.some(l => l.id === dList.value) && state.lists[0]) dList.value = state.lists[0].id;
    if (typeof syncSelectLabels === 'function') syncSelectLabels();

    // Daily progress ring (Today's tasks)
    const todayAll = state.tasks.filter(x => x.dueDate && x.dueDate <= t);
    const todayDone = todayAll.filter(x => x.status === 'done').length;
    const pct = todayAll.length ? Math.round((todayDone / todayAll.length) * 100) : 0;
    const circumference = 94.25;
    document.getElementById('sidebarProgressCircle').style.strokeDashoffset = String(circumference - (circumference * pct) / 100);
    document.getElementById('sidebarProgressText').textContent = `${pct}%`;
    document.getElementById('sidebarProgressSub').textContent = `${todayDone} of ${todayAll.length} done today`;

    document.querySelectorAll('.nav-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeFilter = btn.dataset.filter;
        if (state.activeFilter.startsWith('list:')) {
          qList.value = state.activeFilter.split(':')[1];
        }
        closeMobileSidebar();
        renderAll();
      });
    });
  }

  // ---------- Render Header & View-Scoped Stats ----------
  function renderHeaderAndStats() {
    const titleMap = {
      today: 'Today',
      upcoming: 'Upcoming',
      starred: 'Starred',
      all: 'All Tasks',
      completed: 'Completed',
      'prio:high': 'High Priority',
      'prio:medium': 'Medium Priority',
      'prio:low': 'Low Priority'
    };
    let title = titleMap[state.activeFilter] || 'Tasks';
    if (state.activeFilter.startsWith('list:')) {
      const l = state.lists.find(x => x.id === state.activeFilter.split(':')[1]);
      title = l ? l.name : 'List';
    }
    document.getElementById('viewTitle').textContent = title;
    const dateLabel = new Date().toLocaleDateString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric'
    });
    document.getElementById('viewSubtitle').textContent = state.profile && state.profile.name.trim()
      ? `${getGreeting(state.profile.name)} · ${dateLabel}`
      : new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    document.querySelectorAll('.mode-btn').forEach(btn => {
      const active = btn.dataset.mode === state.viewMode;
      btn.className = `mode-btn p-1.5 rounded-md transition-all ${
        active
          ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm'
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
      }`;
    });

    document.querySelectorAll('.status-pill').forEach(btn => {
      const active = btn.dataset.status === state.statusFilter;
      btn.className = `status-pill px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
        active
          ? 'is-active'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`;
    });

    // Stats ALWAYS match the active view so counters immediately reflect what you add/complete!
    const scoped = getViewScopedTasks();
    const total = scoped.length;
    const completed = scoped.filter(x => x.status === 'done').length;
    const pending = total - completed;
    const overdue = scoped.filter(isOverdue).length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statPending').textContent = pending;
    document.getElementById('statOverdue').textContent = overdue;
    document.getElementById('statCompleted').textContent = completed;

    // Update calm Overdue Rollover banner
    const globalOverdue = state.tasks.filter(isOverdue);
    const rBanner = document.getElementById('rolloverBanner');
    if (rBanner) {
      if (globalOverdue.length > 0) {
        rBanner.classList.remove('hidden');
        rBanner.classList.add('flex');
        document.getElementById('rolloverBannerText').textContent =
          `${globalOverdue.length} overdue task${globalOverdue.length > 1 ? 's' : ''} from earlier — ready to reschedule?`;
      } else {
        rBanner.classList.add('hidden');
        rBanner.classList.remove('flex');
      }
    }

    const allCompletedCount = state.tasks.filter(x => x.status === 'done').length;
    const clearBtn = document.getElementById('clearCompletedBtn');
    clearBtn.disabled = allCompletedCount === 0;
    clearBtn.classList.toggle('opacity-40', allCompletedCount === 0);
  }

  // ---------- Task Card HTML ----------
  function taskCardHTML(task) {
    const listObj = state.lists.find(l => l.id === task.listId);
    const overdue = isOverdue(task);
    const done = task.status === 'done';
    const subTotal = (task.subtasks || []).length;
    const subDone = (task.subtasks || []).filter(s => s.done).length;
    const selected = state.selectedTaskId === task.id;

    const prioBadge = {
      high: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
      medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
      low: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
    }[task.priority] || '';

    return `
      <div data-task-id="${escapeHTML(task.id)}" draggable="${state.viewMode === 'board'}" class="task-card group bg-white dark:bg-slate-900 border ${selected ? 'border-brand-500 ring-1 ring-brand-500/30' : 'border-slate-200/80 dark:border-slate-800'} rounded-xl px-4 py-3 flex items-start gap-3 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all cursor-pointer">
        <input type="checkbox" data-action="toggle-done" class="task-check prio-${escapeHTML(task.priority)} mt-0.5" ${done ? 'checked' : ''} aria-label="Toggle ${escapeHTML(task.title)}" />
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <p class="text-sm font-medium leading-snug ${done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-slate-100'}">${escapeHTML(task.title)}</p>
            <div class="flex items-center gap-1 shrink-0">
              <button data-action="star" class="p-1 rounded-md ${task.starred ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600 sm:opacity-0 sm:group-hover:opacity-100'} hover:bg-slate-100 dark:hover:bg-slate-800 transition-all" aria-label="Star task">
                <i data-lucide="star" class="w-3.5 h-3.5 ${task.starred ? 'fill-current' : ''}"></i>
              </button>
              <button data-action="focus" class="p-1 rounded-md text-slate-300 dark:text-slate-600 sm:opacity-0 sm:group-hover:opacity-100 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 transition-all" title="Start focus timer" aria-label="Focus on task">
                <i data-lucide="play" class="w-3.5 h-3.5"></i>
              </button>
              <button data-action="delete" class="p-1 rounded-md text-slate-300 dark:text-slate-600 sm:opacity-0 sm:group-hover:opacity-100 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all" title="Delete task" aria-label="Delete task">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 mt-2">
            ${task.dueDate ? `
              <span class="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md ${overdue ? 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400' : task.dueDate === todayISO() && !done ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}">
                <i data-lucide="calendar" class="w-3 h-3"></i>
                ${escapeHTML(formatDateLabel(task.dueDate))}${task.dueTime ? ' · ' + escapeHTML(task.dueTime) : ''}
              </span>
            ` : ''}
            ${task.recur && task.recur !== 'none' ? `
              <span class="inline-flex items-center gap-0.5 text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400" title="Repeats ${escapeHTML(task.recur)}">
                <i data-lucide="repeat" class="w-3 h-3"></i>
              </span>
            ` : ''}
            <span class="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md ${prioBadge}">${escapeHTML(task.priority)}</span>
            ${listObj ? `
              <span class="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <span class="w-1.5 h-1.5 rounded-full" style="background:${escapeHTML(listObj.color)}"></span>
                ${escapeHTML(listObj.name)}
              </span>
            ` : ''}
            ${task.duration ? `
              <span class="inline-flex items-center gap-0.5 text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <i data-lucide="hourglass" class="w-3 h-3"></i>${task.duration >= 60 && task.duration % 60 === 0 ? (task.duration / 60) + 'h' : task.duration + 'm'}
              </span>
            ` : ''}
            ${task.energy ? `
              <span class="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                task.energy === 'deep' ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300'
                  : task.energy === 'quick' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }">${task.energy === 'deep' ? 'Deep' : task.energy === 'quick' ? 'Quick' : 'Low'}</span>
            ` : ''}
            ${subTotal > 0 ? `
              <span class="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                <i data-lucide="check-square" class="w-3 h-3"></i>
                ${subDone}/${subTotal}
              </span>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // ---------- Render Views ----------
  function renderListView(tasks) {
    const container = document.getElementById('viewContainer');
    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-12 text-center fade-in">
          <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <i data-lucide="check-circle" class="w-6 h-6"></i>
          </div>
          <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">Nothing here yet</p>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Use the quick-add bar above to capture your next task.</p>
        </div>
      `;
      return;
    }
    container.innerHTML = `<div class="space-y-2 fade-in">${tasks.map(taskCardHTML).join('')}</div>`;
    bindTaskCardEvents(container);
  }

  function renderBoardView(tasks) {
    const cols = [
      { id: 'todo', label: 'To Do', dot: 'bg-slate-400' },
      { id: 'in_progress', label: 'In Progress', dot: 'bg-amber-500' },
      { id: 'done', label: 'Done', dot: 'bg-emerald-500' }
    ];
    const container = document.getElementById('viewContainer');
    container.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 fade-in">
        ${cols.map(col => {
          const items = tasks.filter(t => (t.status || 'todo') === col.id);
          return `
            <div data-col="${col.id}" class="kanban-col bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 rounded-2xl p-3 flex flex-col min-h-[260px] transition-colors">
              <div class="flex items-center justify-between px-1 mb-3">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full ${col.dot}"></span>
                  <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">${col.label}</h3>
                </div>
                <span class="text-[11px] font-semibold text-slate-500 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-full">${items.length}</span>
              </div>
              <div class="space-y-2 flex-1">
                ${items.length ? items.map(taskCardHTML).join('') : `<p class="text-[11px] text-slate-400 text-center py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">Drop tasks here</p>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    bindTaskCardEvents(container);

    let draggedId = null;
    container.querySelectorAll('.task-card').forEach(card => {
      card.addEventListener('dragstart', e => {
        draggedId = card.dataset.taskId;
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        container.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drop-target'));
      });
    });
    container.querySelectorAll('.kanban-col').forEach(col => {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drop-target'); });
      col.addEventListener('dragleave', () => col.classList.remove('drop-target'));
      col.addEventListener('drop', e => {
        e.preventDefault();
        col.classList.remove('drop-target');
        if (!draggedId) return;
        const task = state.tasks.find(t => t.id === draggedId);
        if (task) {
          task.status = col.dataset.col;
          saveState();
          renderAll();
        }
      });
    });
  }

  function renderCalendarView(tasks) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + state.calendarOffset;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startWeekday = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    const monthLabel = firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const today = todayISO();

    // Desktop 7-column Month Grid
    let cells = '';
    for (let i = 0; i < startWeekday; i++) {
      cells += `<div class="min-h-[82px] bg-slate-50/60 dark:bg-slate-900/30 rounded-xl border border-slate-100 dark:border-slate-800/60"></div>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toISODate(new Date(year, month, d));
      const dayTasks = tasks.filter(t => t.dueDate === iso);
      const isToday = iso === today;
      cells += `
        <div class="min-h-[82px] bg-white dark:bg-slate-900 rounded-xl border ${isToday ? 'border-brand-500 ring-1 ring-brand-500/30' : 'border-slate-200/70 dark:border-slate-800'} p-1.5 flex flex-col gap-1">
          <div class="flex items-center justify-between px-0.5">
            <span class="text-[11px] font-semibold ${isToday ? 'text-brand-600 dark:text-brand-400' : 'text-slate-600 dark:text-slate-400'}">${d}</span>
            ${dayTasks.length ? `<span class="text-[10px] text-slate-400">${dayTasks.length}</span>` : ''}
          </div>
          <div class="space-y-1 overflow-y-auto max-h-[60px]">
            ${dayTasks.map(t => `
              <button data-cal-task="${escapeHTML(t.id)}" class="w-full text-left text-[10px] font-medium px-1.5 py-0.5 rounded truncate transition-colors ${
                t.status === 'done'
                  ? 'bg-emerald-50 text-emerald-700 line-through dark:bg-emerald-950/50 dark:text-emerald-300'
                  : t.priority === 'high'
                    ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                    : 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
              }">${escapeHTML(t.title)}</button>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Mobile Agenda View: scrollable day strip + full-width readable task list!
    const selectedISO = state.selectedCalDate || today;
    let stripHTML = '';
    for (let i = -2; i <= 11; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const iso = toISODate(d);
      const dayLabel = d.toLocaleDateString(undefined, { weekday: 'short' });
      const dayNum = d.getDate();
      const dayTasks = tasks.filter(t => t.dueDate === iso);
      const hasHigh = dayTasks.some(t => t.priority === 'high' && t.status !== 'done');
      const isSelected = iso === selectedISO;
      const isToday = iso === today;
      stripHTML += `
        <button type="button" data-mobile-day="${iso}" class="shrink-0 w-12 py-2 rounded-2xl flex flex-col items-center gap-1 transition-all border ${
          isSelected
            ? 'bg-brand-600 text-white border-brand-600 shadow-sm shadow-brand-600/30'
            : isToday
              ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 border-brand-200 dark:border-brand-800/60'
              : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-transparent'
        }">
          <span class="text-[10px] font-medium uppercase ${isSelected ? 'text-brand-100' : 'text-slate-400'}">${dayLabel}</span>
          <span class="text-sm font-bold tabular-nums">${dayNum}</span>
          <span class="flex items-center gap-0.5 h-1.5">
            ${dayTasks.length ? `<span class="w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : hasHigh ? 'bg-rose-500' : 'bg-brand-500'}"></span>` : ''}
            ${dayTasks.length > 1 ? `<span class="w-1 h-1 rounded-full ${isSelected ? 'bg-white/70' : 'bg-slate-400'}"></span>` : ''}
          </span>
        </button>
      `;
    }

    const selectedDayTasks = tasks.filter(t => t.dueDate === selectedISO);
    const selectedDayHeading = formatDateLabel(selectedISO) + ' · ' + new Date(selectedISO + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

    const container = document.getElementById('viewContainer');
    container.innerHTML = `
      <!-- Desktop Month Grid -->
      <div class="hidden md:block bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 fade-in">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">${monthLabel}</h3>
          <div class="flex items-center gap-1">
            <button id="calPrevBtn" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Previous month"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
            <button id="calTodayBtn" class="px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800">Today</button>
            <button id="calNextBtn" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Next month"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
          </div>
        </div>
        <div class="grid grid-cols-7 gap-1.5 text-center mb-1.5">
          ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w => `<div class="text-[11px] font-semibold text-slate-400">${w}</div>`).join('')}
        </div>
        <div class="grid grid-cols-7 gap-1.5">${cells}</div>
      </div>

      <!-- Mobile Agenda Calendar View -->
      <div class="md:hidden space-y-4 fade-in">
        <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3">
          <div class="flex items-center justify-between px-1 mb-2.5">
            <h3 class="text-xs font-bold text-slate-900 dark:text-white">${selectedDayHeading}</h3>
            <button type="button" id="mobileCalTodayBtn" class="text-[11px] font-semibold text-brand-600 dark:text-brand-400">Today</button>
          </div>
          <div class="flex items-center gap-2 overflow-x-auto pb-1">${stripHTML}</div>
        </div>

        <div class="space-y-2">
          ${selectedDayTasks.length
            ? selectedDayTasks.map(taskCardHTML).join('')
            : `<div class="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 text-center">
                <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">No tasks scheduled for ${escapeHTML(formatDateLabel(selectedISO))}</p>
                <button type="button" id="mobileCalAddBtn" class="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add task for this day
                </button>
              </div>`
          }
        </div>
      </div>
    `;

    const prev = document.getElementById('calPrevBtn');
    const next = document.getElementById('calNextBtn');
    const tdy = document.getElementById('calTodayBtn');
    if (prev) prev.addEventListener('click', () => { state.calendarOffset -= 1; renderAll(); });
    if (next) next.addEventListener('click', () => { state.calendarOffset += 1; renderAll(); });
    if (tdy) tdy.addEventListener('click', () => { state.calendarOffset = 0; renderAll(); });

    container.querySelectorAll('[data-cal-task]').forEach(btn => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.calTask));
    });
    container.querySelectorAll('[data-mobile-day]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedCalDate = btn.dataset.mobileDay; renderAll(); });
    });
    const mToday = document.getElementById('mobileCalTodayBtn');
    if (mToday) mToday.addEventListener('click', () => { state.selectedCalDate = today; renderAll(); });
    const mAdd = document.getElementById('mobileCalAddBtn');
    if (mAdd) mAdd.addEventListener('click', () => {
      document.getElementById('quickDate').value = selectedISO;
      syncPickerLabels();
      document.getElementById('quickAddInput').focus();
    });
    bindTaskCardEvents(container);
  }

  function bindTaskCardEvents(container) {
    container.querySelectorAll('.task-card').forEach(card => {
      const id = card.dataset.taskId;
      card.addEventListener('click', e => {
        const actionEl = e.target.closest('[data-action]');
        if (actionEl) {
          const action = actionEl.dataset.action;
          if (action === 'toggle-done') { e.stopPropagation(); toggleTaskDone(id); return; }
          if (action === 'star') {
            e.stopPropagation();
            const t = state.tasks.find(x => x.id === id);
            if (t) { t.starred = !t.starred; saveState(); renderAll(); }
            return;
          }
          if (action === 'delete') { e.stopPropagation(); deleteTask(id); return; }
          if (action === 'focus') { e.stopPropagation(); openFocusForTask(id); return; }
        }
        openDrawer(id);
      });
    });
  }

  // ---------- Detail Drawer ----------
  function openDrawer(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    state.selectedTaskId = taskId;
    const drawer = document.getElementById('detailDrawer');
    const overlay = document.getElementById('detailOverlay');
    drawer.classList.remove('hidden');
    drawer.classList.add('flex', 'drawer-enter');
    overlay.classList.remove('hidden');
    populateDrawer(task);
    renderAll(false);
  }

  function closeDrawer() {
    state.selectedTaskId = null;
    const drawer = document.getElementById('detailDrawer');
    const overlay = document.getElementById('detailOverlay');
    drawer.classList.add('hidden');
    drawer.classList.remove('flex', 'drawer-enter');
    overlay.classList.add('hidden');
    renderAll(false);
  }

  function populateDrawer(task) {
    document.getElementById('drawerDoneCheck').checked = task.status === 'done';
    document.getElementById('drawerTitle').value = task.title;
    document.getElementById('drawerNotes').value = task.notes || '';
    document.getElementById('drawerStatus').value = task.status || 'todo';
    document.getElementById('drawerPriority').value = task.priority || 'medium';
    document.getElementById('drawerDate').value = task.dueDate || '';
    document.getElementById('drawerTime').value = task.dueTime || '';
    syncPickerLabels();
    if (typeof syncSelectLabels === 'function') syncSelectLabels();
    document.getElementById('drawerList').value = task.listId || (state.lists[0] && state.lists[0].id);
    document.getElementById('drawerRecur').value = task.recur || 'none';
    document.getElementById('drawerDuration').value = task.duration ? String(task.duration) : '';
    document.getElementById('drawerEnergy').value = task.energy || '';

    const starBtn = document.getElementById('drawerStarBtn');
    starBtn.classList.toggle('text-amber-400', !!task.starred);
    starBtn.classList.toggle('text-slate-400', !task.starred);

    const subs = task.subtasks || [];
    const doneCount = subs.filter(s => s.done).length;
    document.getElementById('drawerSubtaskProgress').textContent = `${doneCount}/${subs.length}`;
    document.getElementById('drawerSubtaskBar').style.width = subs.length ? `${Math.round((doneCount / subs.length) * 100)}%` : '0%';
    document.getElementById('drawerSubtaskList').innerHTML = subs.map(s => `
      <div class="flex items-center gap-2 group bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 rounded-lg">
        <input type="checkbox" data-sub-toggle="${escapeHTML(s.id)}" ${s.done ? 'checked' : ''} class="w-3.5 h-3.5 accent-brand-600 cursor-pointer" />
        <span class="flex-1 text-xs ${s.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}">${escapeHTML(s.title)}</span>
        <button data-sub-del="${escapeHTML(s.id)}" class="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-0.5" aria-label="Remove subtask">
          <i data-lucide="x" class="w-3 h-3"></i>
        </button>
      </div>
    `).join('');

    document.querySelectorAll('[data-sub-toggle]').forEach(cb => {
      cb.addEventListener('change', () => {
        const st = task.subtasks.find(x => x.id === cb.dataset.subToggle);
        if (st) { st.done = cb.checked; saveState(); populateDrawer(task); renderAll(false); }
      });
    });
    document.querySelectorAll('[data-sub-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        task.subtasks = task.subtasks.filter(x => x.id !== btn.dataset.subDel);
        saveState(); populateDrawer(task); renderAll(false);
      });
    });

    document.getElementById('drawerMeta').textContent = `Created ${new Date(task.createdAt || Date.now()).toLocaleString()}`;
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Render Orchestrator ----------
  function renderAll(updateDrawer = true) {
    applyTheme();
    renderSidebar();
    renderHeaderAndStats();
    const tasks = getFilteredTasks();
    if (state.viewMode === 'list') renderListView(tasks);
    else if (state.viewMode === 'board') renderBoardView(tasks);
    else renderCalendarView(tasks);

    if (updateDrawer && state.selectedTaskId) {
      const t = state.tasks.find(x => x.id === state.selectedTaskId);
      if (t) populateDrawer(t);
    }
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Mobile Sidebar ----------
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.remove('-translate-x-full');
    document.getElementById('sidebarBackdrop').classList.remove('hidden');
  }
  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebarBackdrop').classList.add('hidden');
  }

  // ---------- Focus (Pomodoro) Timer ----------
  const TIMER_MODES = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  let timerMode = 'focus';
  let timerTotal = TIMER_MODES.focus;
  let timerLeft = TIMER_MODES.focus;
  let timerInterval = null;
  let timerMuted = false;
  let focusTaskId = null;

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function playChime() {
    if (timerMuted) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.1);
    } catch (e) { /* audio blocked */ }
  }
  function renderTimer() {
    const formatted = formatClock(timerLeft);
    document.getElementById('timerDisplay').textContent = formatted;
    const badge = document.getElementById('sidebarTimerBadge');
    badge.textContent = formatted;
    badge.classList.toggle('hidden', !timerInterval);

    const circ = 326.73;
    const progress = timerTotal ? timerLeft / timerTotal : 0;
    document.getElementById('timerRing').style.strokeDashoffset = String(circ * (1 - progress));
    document.getElementById('timerStartPauseBtn').textContent = timerInterval ? 'Pause' : 'Start';

    const task = state.tasks.find(x => x.id === focusTaskId);
    document.getElementById('timerTaskLabel').textContent = task ? task.title : 'General focus';

    document.querySelectorAll('.timer-mode-btn').forEach(btn => {
      const active = btn.dataset.timerMode === timerMode;
      btn.className = `timer-mode-btn py-1.5 rounded-lg text-xs font-medium transition-all ${
        active ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
      }`;
    });
  }
  function setTimerMode(mode) {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    timerMode = mode;
    timerTotal = TIMER_MODES[mode];
    timerLeft = timerTotal;
    renderTimer();
  }
  function toggleTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    } else {
      timerInterval = setInterval(() => {
        if (timerLeft > 0) {
          timerLeft -= 1;
          renderTimer();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          playChime();
          showToast(timerMode === 'focus' ? 'Focus session complete! Take a short break.' : 'Break finished! Ready to focus?');
          timerLeft = timerTotal;
          renderTimer();
        }
      }, 1000);
    }
    renderTimer();
  }
  function openFocusForTask(taskId) {
    focusTaskId = taskId;
    renderTimer();
    openModal('focusModal');
  }

  // ---------- Data Export / Import ----------
  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Event Listeners ----------
  document.getElementById('openSidebarBtn').addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  function toggleThemeWithWipe(event) {
    const btn = document.getElementById('themeToggleBtn');
    let x = window.innerWidth - 40;
    let y = 32;
    if (event && typeof event.clientX === 'number' && (event.clientX || event.clientY)) {
      x = event.clientX;
      y = event.clientY;
    } else if (btn) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const applyNextTheme = () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      renderAll(false);
    };

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion) {
      applyNextTheme();
      return;
    }

    const transition = document.startViewTransition(applyNextTheme);
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  }

  document.getElementById('themeToggleBtn').addEventListener('click', e => toggleThemeWithWipe(e));

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => { state.viewMode = btn.dataset.mode; renderAll(false); });
  });

  document.querySelectorAll('.status-pill').forEach(btn => {
    btn.addEventListener('click', () => { state.statusFilter = btn.dataset.status; renderAll(false); });
  });

  document.getElementById('sortSelect').addEventListener('change', e => {
    state.sortBy = e.target.value;
    renderAll(false);
  });

  const searchInput = document.getElementById('searchInput');
  const searchMobile = document.getElementById('searchInputMobile');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  function handleSearch(val) {
    state.search = val;
    if (searchInput.value !== val) searchInput.value = val;
    if (searchMobile.value !== val) searchMobile.value = val;
    clearSearchBtn.classList.toggle('hidden', !val);
    renderAll(false);
  }
  searchInput.addEventListener('input', e => handleSearch(e.target.value));
  searchMobile.addEventListener('input', e => handleSearch(e.target.value));
  clearSearchBtn.addEventListener('click', () => handleSearch(''));

  document.getElementById('clearCompletedBtn').addEventListener('click', () => {
    const count = state.tasks.filter(t => t.status === 'done').length;
    if (!count) return;
    openConfirm('Clear completed tasks?', `This will permanently remove ${count} completed task${count > 1 ? 's' : ''}.`, () => {
      state.tasks = state.tasks.filter(t => t.status !== 'done');
      saveState();
      renderAll();
      showToast(`Cleared ${count} completed task${count > 1 ? 's' : ''}`);
    });
  });

  // Live NLP preview in Quick Add
  const quickAddInput = document.getElementById('quickAddInput');
  const nlpPreview = document.getElementById('nlpPreview');
  quickAddInput.addEventListener('input', () => {
    const parsed = parseQuickInput(quickAddInput.value);
    const chips = [];
    if (parsed.dueDate) chips.push(`<span class="text-[10px] px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-medium">Due: ${formatDateLabel(parsed.dueDate)}</span>`);
    if (parsed.dueTime) chips.push(`<span class="text-[10px] px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-medium">Time: ${parsed.dueTime}</span>`);
    if (parsed.priority) chips.push(`<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-medium uppercase">${parsed.priority}</span>`);
    if (parsed.listId) {
      const l = state.lists.find(x => x.id === parsed.listId);
      if (l) chips.push(`<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-medium">#${escapeHTML(l.name)}</span>`);
    }
    if (parsed.duration) chips.push(`<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-medium">${parsed.duration >= 60 && parsed.duration % 60 === 0 ? (parsed.duration / 60) + 'h' : parsed.duration + 'm'}</span>`);
    if (parsed.energy) chips.push(`<span class="text-[10px] px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300 font-medium capitalize">${parsed.energy}</span>`);
    if (chips.length) {
      nlpPreview.innerHTML = chips.join('');
      nlpPreview.classList.remove('hidden');
      nlpPreview.classList.add('flex');
    } else {
      nlpPreview.classList.add('hidden');
      nlpPreview.classList.remove('flex');
    }
  });

  document.getElementById('quickAddForm').addEventListener('submit', e => {
    e.preventDefault();
    const raw = quickAddInput.value.trim();
    if (!raw) return;
    const parsed = parseQuickInput(raw);
    const title = parsed.title || raw;

    // Smart defaults matching the active sidebar view so newly added tasks ALWAYS show up!
    const pickedDate = document.getElementById('quickDate').value;
    let defaultDate = '';
    if (state.activeFilter === 'today') defaultDate = todayISO();
    else if (state.activeFilter === 'upcoming') defaultDate = offsetDateISO(1);

    let defaultPriority = document.getElementById('quickPriority').value || 'medium';
    if (state.activeFilter.startsWith('prio:')) defaultPriority = state.activeFilter.split(':')[1];

    const newTask = {
      id: uid(),
      title,
      notes: '',
      status: 'todo',
      priority: parsed.priority || defaultPriority,
      listId: parsed.listId || document.getElementById('quickList').value || (state.lists[0] && state.lists[0].id),
      dueDate: parsed.dueDate || pickedDate || defaultDate,
      dueTime: parsed.dueTime || document.getElementById('quickTime').value || '',
      recur: document.getElementById('quickRecur').value || 'none',
      duration: parsed.duration || '',
      energy: parsed.energy || '',
      starred: state.activeFilter === 'starred',
      subtasks: [],
      createdAt: Date.now()
    };

    state.tasks.unshift(newTask);
    quickAddInput.value = '';
    document.getElementById('quickDate').value = '';
    document.getElementById('quickTime').value = '';
    document.getElementById('quickPriority').value = state.activeFilter.startsWith('prio:') ? state.activeFilter.split(':')[1] : 'medium';
    document.getElementById('quickRecur').value = 'none';
    syncPickerLabels();
    if (typeof syncSelectLabels === 'function') syncSelectLabels();
    nlpPreview.classList.add('hidden');

    // Clear search if it would hide the new task
    if (state.search) handleSearch('');

    // Ensure new task is visible if user was on Completed filter/pill
    if (state.statusFilter === 'completed') state.statusFilter = 'all';
    if (state.activeFilter === 'completed') state.activeFilter = 'all';

    // If user explicitly added a task that doesn't match the current sidebar filter (e.g., typed "tomorrow" while on Today), notify with one-click Jump
    let toastMsg = 'Task added';
    let toastAction = null;
    let toastCb = null;
    if (!matchesActiveFilter(newTask, state.activeFilter)) {
      if (newTask.dueDate && newTask.dueDate > todayISO()) {
        toastMsg = `Added to Upcoming (${formatDateLabel(newTask.dueDate)})`;
        toastAction = 'View';
        toastCb = () => { state.activeFilter = 'upcoming'; renderAll(); };
      } else {
        toastMsg = 'Task added to All Tasks';
        toastAction = 'View';
        toastCb = () => { state.activeFilter = 'all'; renderAll(); };
      }
    }

    saveState();
    renderAll();
    showToast(toastMsg, toastAction, toastCb);
  });

  // Drawer bindings
  document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
  document.getElementById('detailOverlay').addEventListener('click', closeDrawer);
  document.getElementById('drawerDeleteBtn').addEventListener('click', () => {
    if (state.selectedTaskId) deleteTask(state.selectedTaskId);
  });
  document.getElementById('drawerFocusBtn').addEventListener('click', () => {
    if (state.selectedTaskId) openFocusForTask(state.selectedTaskId);
  });
  document.getElementById('drawerStarBtn').addEventListener('click', () => {
    const t = state.tasks.find(x => x.id === state.selectedTaskId);
    if (t) { t.starred = !t.starred; saveState(); populateDrawer(t); renderAll(false); }
  });
  document.getElementById('drawerDoneCheck').addEventListener('change', () => {
    if (state.selectedTaskId) toggleTaskDone(state.selectedTaskId);
  });

  ['drawerTitle', 'drawerNotes', 'drawerStatus', 'drawerPriority', 'drawerDate', 'drawerTime', 'drawerList', 'drawerRecur', 'drawerDuration', 'drawerEnergy'].forEach(elId => {
    const el = document.getElementById(elId);
    el.addEventListener(el.type === 'hidden' || el.tagName === 'SELECT' || el.type === 'date' || el.type === 'time' ? 'change' : 'input', () => {
      const t = state.tasks.find(x => x.id === state.selectedTaskId);
      if (!t) return;
      if (elId === 'drawerTitle') t.title = el.value;
      else if (elId === 'drawerNotes') t.notes = el.value;
      else if (elId === 'drawerStatus') t.status = el.value;
      else if (elId === 'drawerPriority') t.priority = el.value;
      else if (elId === 'drawerDate') t.dueDate = el.value;
      else if (elId === 'drawerTime') t.dueTime = el.value;
      else if (elId === 'drawerList') t.listId = el.value;
      else if (elId === 'drawerRecur') t.recur = el.value;
      else if (elId === 'drawerDuration') t.duration = el.value ? Number(el.value) : '';
      else if (elId === 'drawerEnergy') t.energy = el.value;
      if (elId === 'drawerStatus') document.getElementById('drawerDoneCheck').checked = t.status === 'done';
      saveState();
      renderAll(false);
    });
  });

  document.getElementById('addSubtaskForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = document.getElementById('newSubtaskInput');
    const val = inp.value.trim();
    if (!val || !state.selectedTaskId) return;
    const t = state.tasks.find(x => x.id === state.selectedTaskId);
    if (!t) return;
    if (!Array.isArray(t.subtasks)) t.subtasks = [];
    t.subtasks.push({ id: uid(), title: val, done: false });
    inp.value = '';
    saveState();
    populateDrawer(t);
    renderAll(false);
  });

  // Focus Timer controls
  document.getElementById('openFocusBtn').addEventListener('click', () => { renderTimer(); openModal('focusModal'); });
  document.getElementById('timerStartPauseBtn').addEventListener('click', toggleTimer);
  document.getElementById('timerResetBtn').addEventListener('click', () => setTimerMode(timerMode));
  document.getElementById('timerMuteBtn').addEventListener('click', () => {
    timerMuted = !timerMuted;
    setWrapIcon('timerMuteIconWrap', timerMuted ? 'volume-x' : 'volume-2', 'w-4 h-4');
    if (window.lucide) lucide.createIcons();
  });
  document.querySelectorAll('.timer-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setTimerMode(btn.dataset.timerMode));
  });

  // New List Modal
  function renderColorPicker() {
    document.getElementById('colorPicker').innerHTML = LIST_COLORS.map(c => `
      <button type="button" data-color="${c}" class="w-6 h-6 rounded-full transition-transform ${state.selectedNewListColor === c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''}" style="background:${c}" aria-label="Select color ${c}"></button>
    `).join('');
    document.querySelectorAll('#colorPicker button').forEach(b => {
      b.addEventListener('click', () => { state.selectedNewListColor = b.dataset.color; renderColorPicker(); });
    });
  }
  document.getElementById('openNewListBtn').addEventListener('click', () => {
    renderColorPicker();
    document.getElementById('newListNameInput').value = '';
    openModal('newListModal');
    setTimeout(() => document.getElementById('newListNameInput').focus(), 50);
  });
  document.getElementById('newListForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('newListNameInput').value.trim();
    if (!name) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).slice(2, 5);
    state.lists.push({ id, name, color: state.selectedNewListColor });
    state.activeFilter = 'list:' + id;
    saveState();
    closeModal('newListModal');
    renderAll();
    showToast(`Created list "${name}"`);
  });

  // Data Modal
  document.getElementById('openDataBtn').addEventListener('click', () => openModal('dataModal'));
  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    downloadFile(JSON.stringify({ theme: state.theme, profile: state.profile, lists: state.lists, tasks: state.tasks }, null, 2), `on-time-backup-${todayISO()}.json`, 'application/json');
    showToast('Exported JSON backup');
  });
  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const headers = ['Title', 'Status', 'Priority', 'List', 'Due Date', 'Due Time', 'Repeat', 'Starred', 'Notes'];
    const rows = state.tasks.map(t => {
      const l = state.lists.find(x => x.id === t.listId);
      return [t.title, t.status, t.priority, l ? l.name : '', t.dueDate || '', t.dueTime || '', t.recur || 'none', t.starred ? 'yes' : 'no', t.notes || '']
        .map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });
    downloadFile([headers.join(','), ...rows].join('\n'), `on-time-tasks-${todayISO()}.csv`, 'text/csv');
    showToast('Exported CSV');
  });
  document.getElementById('importJsonInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.tasks)) {
          if (parsed.profile && typeof parsed.profile === 'object') state.profile = { ...defaultProfile, ...parsed.profile, onboarded: true };
          if (parsed.theme) state.theme = parsed.theme;
          if (Array.isArray(parsed.lists) && parsed.lists.length) state.lists = parsed.lists;
          state.tasks = parsed.tasks;
          saveState();
          closeModal('dataModal');
          renderAll();
          showToast(`Imported ${parsed.tasks.length} tasks`);
        } else {
          showToast('Invalid backup file format');
        }
      } catch (err) {
        showToast('Could not parse JSON file');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });
  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    closeModal('dataModal');
    openConfirm('Reset sample tasks?', 'This replaces your current tasks with the default demo tasks.', () => {
      const seed = getSeedState();
      state.lists = seed.lists;
      state.tasks = seed.tasks;
      saveState();
      renderAll();
      showToast('Sample tasks restored');
    });
  });

  // Shortcuts Modal & Global Keys
  document.getElementById('openShortcutsBtn').addEventListener('click', () => openModal('shortcutsModal'));
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.getElementById('confirmActionBtn').addEventListener('click', () => {
    const cb = confirmCallback;
    confirmCallback = null;
    closeModal('confirmModal');
    if (cb) cb();
  });

  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (e.key === 'Escape') {
      if (!document.getElementById('tourPopover').classList.contains('hidden')) { endAppTour(); return; }
      const anyPickerOpen = !document.getElementById('customDatePopover').classList.contains('hidden')
        || !document.getElementById('customTimePopover').classList.contains('hidden')
        || !document.getElementById('customSelectPopover').classList.contains('hidden');
      if (anyPickerOpen) { closePickers(); return; }
      const anyModalOpen = ['focusModal', 'newListModal', 'dataModal', 'shortcutsModal', 'confirmModal', 'pickNextModal', 'rolloverModal', 'themeStudioModal']
        .some(id => !document.getElementById(id).classList.contains('hidden'));
      if (anyModalOpen) {
        ['focusModal', 'newListModal', 'dataModal', 'shortcutsModal', 'confirmModal', 'pickNextModal', 'rolloverModal', 'themeStudioModal'].forEach(closeModal);
        return;
      }
      if (state.selectedTaskId) { closeDrawer(); return; }
      closeMobileSidebar();
      return;
    }
    if (typing) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); quickAddInput.focus(); }
    else if (e.key === '/') { e.preventDefault(); searchInput.focus(); }
    else if (e.key === 't' || e.key === 'T') { toggleThemeWithWipe(); }
    else if (e.key === '1') { state.viewMode = 'list'; renderAll(false); }
    else if (e.key === '2') { state.viewMode = 'board'; renderAll(false); }
    else if (e.key === '3') { state.viewMode = 'calendar'; renderAll(false); }
  });


  // ---------- Custom Animated Date & Time Pickers ----------
  function formatTime12h(hhmm) {
    if (!hhmm) return '';
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10) || 0;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function syncPickerLabels() {
    const qd = document.getElementById('quickDate').value;
    const qt = document.getElementById('quickTime').value;
    const dd = document.getElementById('drawerDate').value;
    const dt = document.getElementById('drawerTime').value;

    const qdl = document.getElementById('quickDateLabel');
    const qtl = document.getElementById('quickTimeLabel');
    const ddl = document.getElementById('drawerDateLabel');
    const dtl = document.getElementById('drawerTimeLabel');

    if (qdl) qdl.textContent = qd ? formatDateLabel(qd) : 'Due date';
    if (qtl) qtl.textContent = qt ? formatTime12h(qt) : 'Time';
    if (ddl) ddl.textContent = dd ? formatDateLabel(dd) : 'Set date';
    if (dtl) dtl.textContent = dt ? formatTime12h(dt) : 'Set time';

    // Subtle accent highlight when a value is set
    const qdb = document.getElementById('quickDateBtn');
    const qtb = document.getElementById('quickTimeBtn');
    if (qdb) {
      qdb.classList.toggle('bg-brand-50', !!qd);
      qdb.classList.toggle('text-brand-700', !!qd);
      qdb.classList.toggle('dark:bg-brand-950/60', !!qd);
      qdb.classList.toggle('dark:text-brand-300', !!qd);
    }
    if (qtb) {
      qtb.classList.toggle('bg-brand-50', !!qt);
      qtb.classList.toggle('text-brand-700', !!qt);
      qtb.classList.toggle('dark:bg-brand-950/60', !!qt);
      qtb.classList.toggle('dark:text-brand-300', !!qt);
    }
  }

  const datePopover = document.getElementById('customDatePopover');
  const timePopover = document.getElementById('customTimePopover');
  let activeDateInputId = null;
  let activeTimeInputId = null;
  let dpMonthDate = new Date();
  let tpHour = 9;
  let tpMin = 0;
  let tpAmPm = 'AM';

  function positionPopover(popover, triggerEl) {
    const rect = triggerEl.getBoundingClientRect();
    const popW = popover.offsetWidth || 280;
    const popH = popover.offsetHeight || 330;
    let left = rect.left;
    let top = rect.bottom + 8;
    if (left + popW > window.innerWidth - 12) left = Math.max(12, window.innerWidth - popW - 12);
    if (top + popH > window.innerHeight - 12) top = Math.max(12, rect.top - popH - 8);
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  const selectPopover = document.getElementById('customSelectPopover');
  let activeSelectInputId = null;

  function closePickers() {
    datePopover.classList.add('hidden');
    timePopover.classList.add('hidden');
    if (selectPopover) selectPopover.classList.add('hidden');
    activeDateInputId = null;
    activeTimeInputId = null;
    activeSelectInputId = null;
    document.querySelectorAll('[aria-expanded="true"]').forEach(el => el.setAttribute('aria-expanded', 'false'));
  }

  function renderDatePopover(slideDir = null) {
    const y = dpMonthDate.getFullYear();
    const m = dpMonthDate.getMonth();
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    const startW = first.getDay();
    const daysCount = last.getDate();
    const prevLast = new Date(y, m, 0).getDate();

    document.getElementById('dpMonthLabel').textContent = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const selectedVal = activeDateInputId ? document.getElementById(activeDateInputId).value : '';
    const tISO = todayISO();

    let html = '';
    for (let i = startW - 1; i >= 0; i--) {
      html += `<div class="h-8 flex items-center justify-center text-[11px] text-slate-300 dark:text-slate-600">${prevLast - i}</div>`;
    }
    for (let d = 1; d <= daysCount; d++) {
      const iso = toISODate(new Date(y, m, d));
      const isSelected = iso === selectedVal;
      const isToday = iso === tISO;
      html += `<button type="button" data-dp-date="${iso}" class="picker-day h-8 w-full rounded-xl text-xs font-medium flex flex-col items-center justify-center relative ${
        isSelected
          ? 'selected font-bold'
          : isToday
            ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-bold ring-1 ring-brand-300/70 dark:ring-brand-700'
            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
      }">${d}</button>`;
    }
    const totalCells = startW + daysCount;
    const rem = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= rem; i++) {
      html += `<div class="h-8 flex items-center justify-center text-[11px] text-slate-300 dark:text-slate-600">${i}</div>`;
    }

    const grid = document.getElementById('dpDaysGrid');
    grid.classList.remove('cal-month-slide-next', 'cal-month-slide-prev');
    void grid.offsetWidth; // trigger reflow for smooth month slide
    if (slideDir === 'next') grid.classList.add('cal-month-slide-next');
    if (slideDir === 'prev') grid.classList.add('cal-month-slide-prev');
    grid.innerHTML = html;

    grid.querySelectorAll('[data-dp-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyPickedDate(btn.dataset.dpDate);
      });
    });
  }

  function applyPickedDate(iso) {
    if (!activeDateInputId) return;
    const input = document.getElementById(activeDateInputId);
    input.value = iso;
    input.dispatchEvent(new Event('change'));
    syncPickerLabels();
    closePickers();
  }

  function openDatePicker(inputId, triggerEl) {
    const wasSame = activeDateInputId === inputId && !datePopover.classList.contains('hidden');
    closePickers();
    if (wasSame) return;
    activeDateInputId = inputId;
    const curVal = document.getElementById(inputId).value;
    dpMonthDate = curVal ? new Date(curVal + 'T00:00:00') : new Date();
    dpMonthDate.setDate(1);
    datePopover.classList.remove('hidden');
    renderDatePopover();
    if (window.lucide) lucide.createIcons();
    positionPopover(datePopover, triggerEl);
  }

  function renderTimePopover() {
    document.getElementById('tpHourVal').textContent = String(tpHour).padStart(2, '0');
    document.getElementById('tpMinVal').textContent = String(tpMin).padStart(2, '0');
    const amBtn = document.getElementById('tpAmBtn');
    const pmBtn = document.getElementById('tpPmBtn');
    const onCls = 'px-2 py-1 rounded-md bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition-all';
    const offCls = 'px-2 py-1 rounded-md text-slate-500 dark:text-slate-400 transition-all';
    amBtn.className = tpAmPm === 'AM' ? onCls : offCls;
    pmBtn.className = tpAmPm === 'PM' ? onCls : offCls;
  }

  function applyPickedTime(hhmm) {
    if (!activeTimeInputId) return;
    const input = document.getElementById(activeTimeInputId);
    input.value = hhmm;
    input.dispatchEvent(new Event('change'));
    syncPickerLabels();
    closePickers();
  }

  function openTimePicker(inputId, triggerEl) {
    const wasSame = activeTimeInputId === inputId && !timePopover.classList.contains('hidden');
    closePickers();
    if (wasSame) return;
    activeTimeInputId = inputId;
    const curVal = document.getElementById(inputId).value;
    if (curVal) {
      const [hStr, mStr] = curVal.split(':');
      let h = parseInt(hStr, 10) || 9;
      tpMin = parseInt(mStr, 10) || 0;
      tpAmPm = h >= 12 ? 'PM' : 'AM';
      tpHour = h % 12 || 12;
    } else {
      tpHour = 9; tpMin = 0; tpAmPm = 'AM';
    }
    timePopover.classList.remove('hidden');
    renderTimePopover();
    if (window.lucide) lucide.createIcons();
    positionPopover(timePopover, triggerEl);
  }

  // Trigger bindings
  document.querySelectorAll('[data-date-trigger]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openDatePicker(btn.dataset.dateTrigger, btn);
    });
  });
  document.querySelectorAll('[data-time-trigger]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openTimePicker(btn.dataset.timeTrigger, btn);
    });
  });

  // Date popover controls
  document.getElementById('dpPrevMonth').addEventListener('click', () => {
    dpMonthDate.setMonth(dpMonthDate.getMonth() - 1);
    renderDatePopover('prev');
  });
  document.getElementById('dpNextMonth').addEventListener('click', () => {
    dpMonthDate.setMonth(dpMonthDate.getMonth() + 1);
    renderDatePopover('next');
  });
  document.querySelectorAll('[data-date-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.datePreset;
      if (p === 'today') applyPickedDate(todayISO());
      else if (p === 'tomorrow') applyPickedDate(offsetDateISO(1));
      else if (p === 'nextweek') applyPickedDate(offsetDateISO(7));
    });
  });
  document.getElementById('dpClearBtn').addEventListener('click', () => applyPickedDate(''));
  document.getElementById('dpCloseBtn').addEventListener('click', closePickers);

  // Time popover controls
  document.getElementById('tpAmBtn').addEventListener('click', () => { tpAmPm = 'AM'; renderTimePopover(); });
  document.getElementById('tpPmBtn').addEventListener('click', () => { tpAmPm = 'PM'; renderTimePopover(); });
  document.getElementById('tpHourUp').addEventListener('click', () => { tpHour = tpHour === 12 ? 1 : tpHour + 1; renderTimePopover(); });
  document.getElementById('tpHourDown').addEventListener('click', () => { tpHour = tpHour === 1 ? 12 : tpHour - 1; renderTimePopover(); });
  document.getElementById('tpMinUp').addEventListener('click', () => { tpMin = (tpMin + 15) % 60; renderTimePopover(); });
  document.getElementById('tpMinDown').addEventListener('click', () => { tpMin = (tpMin + 45) % 60; renderTimePopover(); });
  document.querySelectorAll('[data-time-preset]').forEach(btn => {
    btn.addEventListener('click', () => applyPickedTime(btn.dataset.timePreset));
  });
  document.getElementById('tpClearBtn').addEventListener('click', () => applyPickedTime(''));
  document.getElementById('tpApplyBtn').addEventListener('click', () => {
    let h24 = tpHour % 12;
    if (tpAmPm === 'PM') h24 += 12;
    applyPickedTime(`${String(h24).padStart(2, '0')}:${String(tpMin).padStart(2, '0')}`);
  });

  // Close popovers on outside click
  document.addEventListener('click', e => {
    if (!datePopover.classList.contains('hidden') && !datePopover.contains(e.target) && !e.target.closest('[data-date-trigger]')) {
      closePickers();
    }
    if (!timePopover.classList.contains('hidden') && !timePopover.contains(e.target) && !e.target.closest('[data-time-trigger]')) {
      closePickers();
    }
  });


  // ---------- Custom Animated Select Popover Engine ----------
  const SELECT_CONFIG = {
    sortSelect: () => [
      { value: 'due', label: 'Due date', icon: 'calendar' },
      { value: 'priority', label: 'Priority', icon: 'flag' },
      { value: 'created', label: 'Newest', icon: 'clock' },
      { value: 'title', label: 'Title A–Z', icon: 'arrow-down-a-z' }
    ],
    quickPriority: () => [
      { value: 'high', label: 'High', dot: '#ef4444' },
      { value: 'medium', label: 'Medium', dot: '#f59e0b' },
      { value: 'low', label: 'Low', dot: '#3b82f6' }
    ],
    drawerPriority: () => [
      { value: 'high', label: 'High', dot: '#ef4444' },
      { value: 'medium', label: 'Medium', dot: '#f59e0b' },
      { value: 'low', label: 'Low', dot: '#3b82f6' }
    ],
    drawerStatus: () => [
      { value: 'todo', label: 'To Do', dot: '#94a3b8' },
      { value: 'in_progress', label: 'In Progress', dot: '#f59e0b' },
      { value: 'done', label: 'Done', dot: '#10b981' }
    ],
    quickRecur: () => [
      { value: 'none', label: 'No repeat', icon: 'minus' },
      { value: 'daily', label: 'Daily', icon: 'repeat' },
      { value: 'weekly', label: 'Weekly', icon: 'repeat' },
      { value: 'monthly', label: 'Monthly', icon: 'repeat' }
    ],
    drawerRecur: () => [
      { value: 'none', label: 'Never', icon: 'minus' },
      { value: 'daily', label: 'Daily', icon: 'repeat' },
      { value: 'weekly', label: 'Weekly', icon: 'repeat' },
      { value: 'monthly', label: 'Monthly', icon: 'repeat' }
    ],
    drawerDuration: () => [
      { value: '', label: 'Unset', icon: 'minus' },
      { value: '5', label: '5 min', icon: 'clock' },
      { value: '15', label: '15 min', icon: 'clock' },
      { value: '30', label: '30 min', icon: 'clock' },
      { value: '60', label: '1 hour', icon: 'clock' },
      { value: '120', label: '2 hours', icon: 'clock' }
    ],
    drawerEnergy: () => [
      { value: '', label: 'Any', dot: '#94a3b8' },
      { value: 'deep', label: 'Deep Work', dot: '#8b5cf6' },
      { value: 'quick', label: 'Quick Win', dot: '#10b981' },
      { value: 'low', label: 'Low Energy', dot: '#64748b' }
    ],
    quickList: () => state.lists.map(l => ({ value: l.id, label: l.name, dot: l.color })),
    drawerList: () => state.lists.map(l => ({ value: l.id, label: l.name, dot: l.color }))
  };

  function syncSelectLabels() {
    Object.keys(SELECT_CONFIG).forEach(id => {
      const inp = document.getElementById(id);
      if (!inp) return;
      const opts = SELECT_CONFIG[id]();
      const match = opts.find(o => o.value === inp.value) || opts[0];
      if (!match) return;
      const lbl = document.getElementById(id + 'Label');
      const dot = document.getElementById(id + 'Dot');
      if (lbl) lbl.textContent = match.label;
      if (dot && match.dot) dot.style.backgroundColor = match.dot;
    });
  }

  function openSelectPopover(inputId, triggerEl) {
    const wasSame = activeSelectInputId === inputId && !selectPopover.classList.contains('hidden');
    closePickers();
    if (wasSame) return;
    const fn = SELECT_CONFIG[inputId];
    if (!fn) return;
    activeSelectInputId = inputId;
    triggerEl.setAttribute('aria-expanded', 'true');
    const currentVal = document.getElementById(inputId).value;
    const options = fn();

    selectPopover.innerHTML = options.map(opt => {
      const active = opt.value === currentVal;
      return `
        <button type="button" role="option" aria-selected="${active}" data-sel-val="${escapeHTML(opt.value)}" class="select-option w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-left ${
          active
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
        }">
          ${opt.dot ? `<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${escapeHTML(opt.dot)}"></span>` : ''}
          ${opt.icon ? `<i data-lucide="${opt.icon}" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>` : ''}
          <span class="flex-1 truncate">${escapeHTML(opt.label)}</span>
          ${active ? '<i data-lucide="check" class="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0"></i>' : ''}
        </button>
      `;
    }).join('');

    selectPopover.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
    positionPopover(selectPopover, triggerEl);

    selectPopover.querySelectorAll('[data-sel-val]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(inputId);
        inp.value = btn.dataset.selVal;
        inp.dispatchEvent(new Event('change'));
        syncSelectLabels();
        closePickers();
      });
    });
  }

  document.querySelectorAll('[data-select-trigger]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openSelectPopover(btn.dataset.selectTrigger, btn);
    });
  });

  document.addEventListener('click', e => {
    if (!selectPopover.classList.contains('hidden') && !selectPopover.contains(e.target) && !e.target.closest('[data-select-trigger]')) {
      closePickers();
    }
  });


  // ---------- Pick Next Task (Time + Energy Matcher) ----------
  let pickTimePref = 'any';
  let pickEnergyPref = 'any';
  let pickMatches = [];
  let pickIndex = 0;

  function computePickMatches() {
    const prioW = { high: 3, medium: 2, low: 1 };
    const candidates = state.tasks.filter(t => t.status !== 'done').filter(t => {
      if (pickTimePref !== 'any' && t.duration && Number(t.duration) > Number(pickTimePref)) return false;
      if (pickEnergyPref !== 'any' && t.energy && t.energy !== pickEnergyPref) return false;
      return true;
    });
    candidates.sort((a, b) => {
      const aOver = isOverdue(a) ? 2 : (a.dueDate === todayISO() ? 1 : 0);
      const bOver = isOverdue(b) ? 2 : (b.dueDate === todayISO() ? 1 : 0);
      if (bOver !== aOver) return bOver - aOver;
      const aExactEn = pickEnergyPref !== 'any' && a.energy === pickEnergyPref ? 1 : 0;
      const bExactEn = pickEnergyPref !== 'any' && b.energy === pickEnergyPref ? 1 : 0;
      if (bExactEn !== aExactEn) return bExactEn - aExactEn;
      return (prioW[b.priority] || 1) - (prioW[a.priority] || 1);
    });
    pickMatches = candidates;
    pickIndex = 0;
  }

  function renderPickNext() {
    document.querySelectorAll('.pick-time-btn').forEach(btn => {
      const active = btn.dataset.pickTime === pickTimePref;
      btn.className = `pick-time-btn py-1.5 rounded-xl text-xs font-medium border transition-all ${
        active
          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`;
    });
    document.querySelectorAll('.pick-energy-btn').forEach(btn => {
      const active = btn.dataset.pickEnergy === pickEnergyPref;
      btn.className = `pick-energy-btn py-1.5 rounded-xl text-xs font-medium border transition-all ${
        active
          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`;
    });

    const card = document.getElementById('pickResultCard');
    const openBtn = document.getElementById('pickOpenBtn');
    const focusBtn = document.getElementById('pickFocusBtn');
    const shuffleBtn = document.getElementById('pickShuffleBtn');
    const t = pickMatches[pickIndex];

    if (!t) {
      card.innerHTML = `<p class="text-xs text-center text-slate-500 dark:text-slate-400">No pending tasks match that filter. Try switching to <strong>Any</strong>.</p>`;
      openBtn.disabled = true; focusBtn.disabled = true; shuffleBtn.disabled = true;
      openBtn.classList.add('opacity-40'); focusBtn.classList.add('opacity-40'); shuffleBtn.classList.add('opacity-40');
      return;
    }
    openBtn.disabled = false; focusBtn.disabled = false; shuffleBtn.disabled = pickMatches.length <= 1;
    openBtn.classList.remove('opacity-40'); focusBtn.classList.remove('opacity-40');
    shuffleBtn.classList.toggle('opacity-40', pickMatches.length <= 1);

    const listObj = state.lists.find(l => l.id === t.listId);
    card.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <p class="text-sm font-semibold text-slate-900 dark:text-white leading-snug">${escapeHTML(t.title)}</p>
        <span class="text-[10px] font-semibold text-slate-400 shrink-0">${pickIndex + 1}/${pickMatches.length}</span>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 mt-2.5">
        ${t.dueDate ? `<span class="text-[10px] font-medium px-2 py-0.5 rounded-md ${isOverdue(t) ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}">${escapeHTML(formatDateLabel(t.dueDate))}</span>` : ''}
        <span class="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">${escapeHTML(t.priority)}</span>
        ${t.duration ? `<span class="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">${t.duration >= 60 && t.duration % 60 === 0 ? (t.duration / 60) + 'h' : t.duration + 'm'}</span>` : ''}
        ${t.energy ? `<span class="text-[10px] font-medium px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300 capitalize">${escapeHTML(t.energy)}</span>` : ''}
        ${listObj ? `<span class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"><span class="w-1.5 h-1.5 rounded-full" style="background:${escapeHTML(listObj.color)}"></span>${escapeHTML(listObj.name)}</span>` : ''}
      </div>
    `;
  }

  document.getElementById('openPickNextBtn').addEventListener('click', () => {
    closeMobileSidebar();
    computePickMatches();
    renderPickNext();
    openModal('pickNextModal');
    if (window.lucide) lucide.createIcons();
  });
  document.querySelectorAll('.pick-time-btn').forEach(btn => {
    btn.addEventListener('click', () => { pickTimePref = btn.dataset.pickTime; computePickMatches(); renderPickNext(); });
  });
  document.querySelectorAll('.pick-energy-btn').forEach(btn => {
    btn.addEventListener('click', () => { pickEnergyPref = btn.dataset.pickEnergy; computePickMatches(); renderPickNext(); });
  });
  document.getElementById('pickShuffleBtn').addEventListener('click', () => {
    if (pickMatches.length > 1) { pickIndex = (pickIndex + 1) % pickMatches.length; renderPickNext(); }
  });
  document.getElementById('pickOpenBtn').addEventListener('click', () => {
    const t = pickMatches[pickIndex];
    if (!t) return;
    closeModal('pickNextModal');
    openDrawer(t.id);
  });
  document.getElementById('pickFocusBtn').addEventListener('click', () => {
    const t = pickMatches[pickIndex];
    if (!t) return;
    closeModal('pickNextModal');
    openFocusForTask(t.id);
  });

  // ---------- Morning Overdue Rollover Triage ----------
  function renderRolloverModal() {
    const listEl = document.getElementById('rolloverList');
    const overdue = state.tasks.filter(isOverdue);
    if (overdue.length === 0) {
      listEl.innerHTML = `<div class="py-8 text-center text-xs text-slate-500 dark:text-slate-400">You're all caught up! No overdue tasks left.</div>`;
      return;
    }
    listEl.innerHTML = overdue.map(t => `
      <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div class="min-w-0">
          <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">${escapeHTML(t.title)}</p>
          <p class="text-[11px] text-rose-500 mt-0.5">Due ${escapeHTML(formatDateLabel(t.dueDate))}</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-rollover-today="${escapeHTML(t.id)}" class="px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-semibold">Today</button>
          <button type="button" data-rollover-tmrw="${escapeHTML(t.id)}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-800">Tomorrow</button>
          <button type="button" data-rollover-del="${escapeHTML(t.id)}" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40" aria-label="Delete task"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-rollover-today]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = state.tasks.find(x => x.id === btn.dataset.rolloverToday);
        if (t) { t.dueDate = todayISO(); saveState(); renderAll(); renderRolloverModal(); if (window.lucide) lucide.createIcons(); }
      });
    });
    listEl.querySelectorAll('[data-rollover-tmrw]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = state.tasks.find(x => x.id === btn.dataset.rolloverTmrw);
        if (t) { t.dueDate = offsetDateISO(1); saveState(); renderAll(); renderRolloverModal(); if (window.lucide) lucide.createIcons(); }
      });
    });
    listEl.querySelectorAll('[data-rollover-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        deleteTask(btn.dataset.rolloverDel);
        renderRolloverModal();
        if (window.lucide) lucide.createIcons();
      });
    });
  }

  document.getElementById('openRolloverBtn').addEventListener('click', () => {
    renderRolloverModal();
    openModal('rolloverModal');
    if (window.lucide) lucide.createIcons();
  });
  document.getElementById('rolloverAllTodayBtn').addEventListener('click', () => {
    state.tasks.filter(isOverdue).forEach(t => { t.dueDate = todayISO(); });
    saveState();
    renderAll();
    closeModal('rolloverModal');
    showToast('Moved all overdue tasks to Today');
  });

  // ---------- One-Click Copy Daily Standup Summary ----------
  function buildDailySummary() {
    const t = todayISO();
    const dateStr = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const done = state.tasks.filter(x => x.status === 'done' && (!x.dueDate || x.dueDate <= t));
    const inProg = state.tasks.filter(x => x.status === 'in_progress');
    const upNext = state.tasks.filter(x => x.status === 'todo' && x.dueDate && x.dueDate <= t);
    const owner = state.profile && state.profile.name.trim() ? `${state.profile.name.trim()} — ` : '';
    const lines = [`${owner}On-Time Daily Summary (${dateStr})`];
    if (done.length) lines.push('', 'Completed:', ...done.map(x => `  ✓ ${x.title}`));
    if (inProg.length) lines.push('', 'In Progress:', ...inProg.map(x => `  • ${x.title}`));
    if (upNext.length) lines.push('', 'Up Next:', ...upNext.map(x => `  ○ ${x.title}${x.dueDate < t ? ' (overdue)' : ''}`));
    if (!done.length && !inProg.length && !upNext.length) lines.push('', 'No tasks logged for today yet.');
    return lines.join('\n');
  }

  document.getElementById('copySummaryBtn').addEventListener('click', () => {
    const text = buildDailySummary();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Daily summary copied!')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  });
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Daily summary copied!'); }
    catch (e) { showToast('Could not copy summary'); }
    ta.remove();
  }


  // ---------- Onboarding, Customizing Transition & Theme Studio ----------
  let obPreset = state.profile.starterPreset || 'default';
  const obStepsDone = { profile: false, theme: false, workspace: false };

  function renderOnboardingPreviewChecklist() {
    const steps = [
      { key: 'profile', label: 'Set your name or avatar', badge: 'Profile' },
      { key: 'theme', label: 'Pick your theme gradient', badge: 'Color' },
      { key: 'workspace', label: 'Choose mode & lists', badge: 'Ready' }
    ];
    const doneCount = steps.filter(s => obStepsDone[s.key]).length;
    const pct = Math.round((doneCount / steps.length) * 100);
    const circ = 94.25;
    const circleEl = document.getElementById('obPreviewProgressCircle');
    const textEl = document.getElementById('obPreviewProgressText');
    if (circleEl) circleEl.style.strokeDashoffset = String(circ - (circ * pct) / 100);
    if (textEl) textEl.textContent = `${pct}%`;

    const listEl = document.getElementById('obPreviewTasks');
    if (!listEl) return;
    listEl.innerHTML = steps.map(s => {
      const done = obStepsDone[s.key];
      return `
        <div class="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 transition-all">
          ${done
            ? `<span class="ob-check-pop w-4 h-4 rounded-full accent-grad flex items-center justify-center shrink-0"><i data-lucide="check" class="w-2.5 h-2.5"></i></span>`
            : `<span class="w-4 h-4 rounded-full border-2 shrink-0" style="border-color: var(--accent-from); opacity: 0.55;"></span>`
          }
          <span class="text-[11px] font-medium truncate transition-all ${done ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}">${s.label}</span>
          <span class="ml-auto text-[9px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${done ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300' : 'accent-soft'}">${done ? 'Done' : s.badge}</span>
        </div>
      `;
    }).join('');
  }

  function renderGradientButtons(containerId, onPick) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = GRADIENT_PRESETS.map(p => {
      const active = state.profile.accentFrom.toLowerCase() === p.from.toLowerCase()
        && state.profile.accentTo.toLowerCase() === p.to.toLowerCase();
      return `
        <button type="button" data-grad-id="${p.id}" class="group p-2 rounded-xl border text-left transition-all active:scale-95 ${
          active
            ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800 shadow-sm'
            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
        }">
          <span class="block w-full h-6 rounded-lg mb-1.5" style="background:linear-gradient(135deg, ${p.from}, ${p.to})"></span>
          <span class="flex items-center justify-between text-[11px] font-medium text-slate-700 dark:text-slate-200">
            ${p.name}
            ${active ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}
          </span>
        </button>
      `;
    }).join('');
    el.querySelectorAll('[data-grad-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = GRADIENT_PRESETS.find(x => x.id === btn.dataset.gradId);
        if (preset) onPick(preset.from, preset.to);
      });
    });
  }

  function syncOnboardingUI() {
    const nm = (document.getElementById('obNameInput').value || '').trim();
    renderAvatarInto(document.getElementById('obAvatar'));
    document.getElementById('obGreetingPreview').textContent = nm ? getGreeting(nm) : 'Hello there';
    document.getElementById('obColorFrom').value = state.profile.accentFrom;
    document.getElementById('obColorTo').value = state.profile.accentTo;
    renderGradientButtons('obGradientGrid', (from, to) => {
      obStepsDone.theme = true;
      state.profile.accentFrom = from;
      state.profile.accentTo = to;
      applyTheme();
      syncOnboardingUI();
      if (window.lucide) lucide.createIcons();
    });
    document.querySelectorAll('.ob-mode-btn').forEach(btn => {
      const active = btn.dataset.obMode === state.theme;
      btn.className = `ob-mode-btn py-1.5 rounded-lg text-xs font-semibold transition-all ${
        active ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'
      }`;
    });
    document.querySelectorAll('.ob-preset-btn').forEach(btn => {
      const active = btn.dataset.obPreset === obPreset;
      btn.className = `ob-preset-btn py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
        active ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'
      }`;
    });
    renderOnboardingPreviewChecklist();
    renderAvatarPicker('obAvatarPicker', 'obPhotoInput', () => {
      obStepsDone.profile = true;
      applyTheme();
      syncOnboardingUI();
    });
    if (window.lucide) lucide.createIcons();
  }

  function showOnboarding() {
    obStepsDone.profile = false; obStepsDone.theme = false; obStepsDone.workspace = false;
    const el = document.getElementById('onboardingScreen');
    document.getElementById('obNameInput').value = state.profile.name || '';
    obPreset = state.profile.starterPreset || 'default';
    el.classList.remove('hidden');
    el.classList.add('flex');
    syncOnboardingUI();
  }

  function runCustomizingTransition(name, doneCb) {
    const screen = document.getElementById('customizingScreen');
    const title = document.getElementById('customizingTitle');
    const sub = document.getElementById('customizingSubtitle');
    const bar = document.getElementById('customizingBar');
    renderAvatarInto(document.getElementById('customizingAvatar'));

    title.textContent = 'Customizing your profile…';
    sub.textContent = 'Applying your color gradient';
    bar.style.width = '20%';
    screen.classList.remove('hidden');
    screen.classList.add('flex');

    setTimeout(() => {
      sub.textContent = 'Preparing your workspace';
      bar.style.width = '68%';
    }, 520);

    setTimeout(() => {
      const hr = new Date().getHours();
      const vibe = hr < 12 ? "Let's make today count." : hr < 17 ? 'Ready for a focused afternoon?' : "Let's wrap up the day calmly.";
      title.textContent = `${getGreeting(name)}!`;
      sub.textContent = vibe;
      bar.style.width = '100%';
    }, 1050);

    setTimeout(() => {
      screen.classList.add('hidden');
      screen.classList.remove('flex');
      if (doneCb) doneCb();
    }, 1580);
  }

  function applyStarterPreset(preset) {
    if (preset === 'student') {
      state.lists = [
        { id: 'classes', name: 'Classes', color: '#6366f1' },
        { id: 'assignments', name: 'Assignments', color: '#f59e0b' },
        { id: 'exams', name: 'Exams', color: '#ef4444' },
        { id: 'personal', name: 'Personal', color: '#10b981' }
      ];
      state.tasks.forEach(t => {
        if (t.listId === 'work') t.listId = 'assignments';
        if (t.listId === 'ideas') t.listId = 'classes';
        if (t.listId === 'errands') t.listId = 'personal';
      });
    }
  }

  document.getElementById('obNameInput').addEventListener('input', e => { state.profile.name = e.target.value; obStepsDone.profile = e.target.value.trim().length > 0 || state.profile.avatarType !== 'initials'; syncOnboardingUI(); });
  document.getElementById('obColorFrom').addEventListener('input', e => {
    obStepsDone.theme = true;
    state.profile.accentFrom = e.target.value;
    applyTheme();
    renderGradientButtons('obGradientGrid', (f, t) => { state.profile.accentFrom = f; state.profile.accentTo = t; applyTheme(); syncOnboardingUI(); });
  });
  document.getElementById('obColorTo').addEventListener('input', e => {
    obStepsDone.theme = true;
    state.profile.accentTo = e.target.value;
    applyTheme();
    renderGradientButtons('obGradientGrid', (f, t) => { state.profile.accentFrom = f; state.profile.accentTo = t; applyTheme(); syncOnboardingUI(); });
  });
  document.querySelectorAll('.ob-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => { obStepsDone.workspace = true; state.theme = btn.dataset.obMode; applyTheme(); syncOnboardingUI(); });
  });
  document.querySelectorAll('.ob-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => { obStepsDone.workspace = true; obPreset = btn.dataset.obPreset; syncOnboardingUI(); });
  });
  document.getElementById('obSkipBtn').addEventListener('click', () => {
    state.profile.onboarded = true;
    saveState();
    const ob = document.getElementById('onboardingScreen');
    ob.classList.add('hidden'); ob.classList.remove('flex');
    renderAll();
  });
  document.getElementById('obLaunchBtn').addEventListener('click', () => {
    const cleanName = document.getElementById('obNameInput').value.trim();
    state.profile.name = cleanName;
    state.profile.starterPreset = obPreset;
    state.profile.onboarded = true;
    if (obPreset === 'student' && !state.lists.some(l => l.id === 'classes')) {
      applyStarterPreset('student');
    }
    saveState();
    const ob = document.getElementById('onboardingScreen');
    ob.classList.add('hidden'); ob.classList.remove('flex');
    runCustomizingTransition(cleanName, () => {
      renderAll();
      if (!state.profile.tourDone) {
        setTimeout(() => startAppTour(), 260);
      }
    });
  });

  // ---------- In-App Profile & Theme Studio ----------
  function syncStudioUI() {
    const nm = state.profile.name || '';
    renderAvatarInto(document.getElementById('studioAvatar'));
    document.getElementById('studioColorFrom').value = state.profile.accentFrom;
    document.getElementById('studioColorTo').value = state.profile.accentTo;
    renderGradientButtons('studioGradientGrid', (from, to) => {
      state.profile.accentFrom = from;
      state.profile.accentTo = to;
      saveState();
      applyTheme();
      syncStudioUI();
      if (window.lucide) lucide.createIcons();
    });
    document.querySelectorAll('.studio-mode-btn').forEach(btn => {
      const active = btn.dataset.studioMode === state.theme;
      btn.className = `studio-mode-btn py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
        active ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'
      }`;
    });
    document.querySelectorAll('.studio-density-btn').forEach(btn => {
      const active = btn.dataset.studioDensity === (state.profile.density || 'cozy');
      btn.className = `studio-density-btn py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
        active ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'
      }`;
    });
    renderAvatarPicker('studioAvatarPicker', 'studioPhotoInput', () => {
      saveState();
      applyTheme();
      syncStudioUI();
    });
    if (window.lucide) lucide.createIcons();
  }

  document.getElementById('openThemeStudioBtn').addEventListener('click', () => {
    closeMobileSidebar();
    document.getElementById('studioNameInput').value = state.profile.name || '';
    syncStudioUI();
    openModal('themeStudioModal');
  });
  document.getElementById('studioNameInput').addEventListener('input', e => {
    state.profile.name = e.target.value;
    saveState();
    applyTheme();
    renderHeaderAndStats();
    renderAvatarInto(document.getElementById('studioAvatar'));
  });
  document.getElementById('studioColorFrom').addEventListener('input', e => {
    state.profile.accentFrom = e.target.value;
    saveState();
    applyTheme();
    renderGradientButtons('studioGradientGrid', (f, t) => { state.profile.accentFrom = f; state.profile.accentTo = t; saveState(); applyTheme(); syncStudioUI(); });
  });
  document.getElementById('studioColorTo').addEventListener('input', e => {
    state.profile.accentTo = e.target.value;
    saveState();
    applyTheme();
    renderGradientButtons('studioGradientGrid', (f, t) => { state.profile.accentFrom = f; state.profile.accentTo = t; saveState(); applyTheme(); syncStudioUI(); });
  });
  document.querySelectorAll('.studio-mode-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      if (btn.dataset.studioMode !== state.theme) {
        toggleThemeWithWipe(e);
        setTimeout(syncStudioUI, 30);
      }
    });
  });
  document.querySelectorAll('.studio-density-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.profile.density = btn.dataset.studioDensity;
      saveState();
      applyTheme();
      syncStudioUI();
    });
  });

  ['obPhotoInput', 'studioPhotoInput'].forEach(inputId => {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    inp.addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await resizeImageToDataURL(file, 160);
        state.profile.avatarType = 'upload';
        state.profile.avatarData = dataUrl;
        saveState();
        applyTheme();
        if (inputId === 'obPhotoInput') { obStepsDone.profile = true; syncOnboardingUI(); }
        else syncStudioUI();
        showToast('Profile photo updated');
      } catch (err) {
        showToast('Could not load image');
      }
      e.target.value = '';
    });
  });

  document.getElementById('replayOnboardingBtn').addEventListener('click', () => {
    closeModal('themeStudioModal');
    showOnboarding();
  });


  // ---------- Interactive 4-Step Product Tour ----------
  const TOUR_STEPS = [
    {
      selector: '#quickAddForm',
      title: 'Smart Quick-Add',
      body: 'Type naturally like "Renew SSL tomorrow 10am !high #Work 30m @deep" and On-Time extracts the date, time, priority, list, duration, and energy automatically.'
    },
    {
      selector: '#statsStrip',
      title: 'Live Counters & Views',
      body: 'Your counters always match the active view. Use the top bar buttons (or press 1, 2, 3) to switch between List, drag-and-drop Kanban Board, and Calendar.'
    },
    {
      selector: '#openPickNextBtn',
      title: 'Pick Next, Summary & Focus',
      body: 'Use Pick Next Task to match work to your time and energy, copy a one-click Daily Summary for chat, or start a built-in Pomodoro Focus Timer.'
    },
    {
      selector: '#openThemeStudioBtn',
      title: 'Profile & Gradient Studio',
      body: 'Tap your avatar anytime to upload a photo, switch default avatars, customize your 2-color gradient, toggle Dark Mode wipe, or change Cozy/Compact spacing.'
    }
  ];
  let tourIndex = 0;

  function clearTourHighlights() {
    document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
  }

  function positionTourCard(targetEl) {
    const card = document.getElementById('tourPopover');
    const isMobile = window.innerWidth < 768;
    if (isMobile || !targetEl) {
      card.style.left = '50%';
      card.style.top = 'auto';
      card.style.bottom = '20px';
      card.style.transform = 'translateX(-50%)';
      return;
    }
    card.style.transform = 'none';
    card.style.bottom = 'auto';
    const rect = targetEl.getBoundingClientRect();
    const cw = card.offsetWidth || 310;
    const ch = card.offsetHeight || 170;

    // Prefer right side for sidebar items, below for wide main-area elements
    if (rect.width < 280 && rect.right + cw + 24 < window.innerWidth) {
      card.style.left = `${rect.right + 16}px`;
      card.style.top = `${Math.max(16, Math.min(rect.top - 10, window.innerHeight - ch - 16))}px`;
    } else {
      const left = Math.max(16, Math.min(rect.left + 16, window.innerWidth - cw - 16));
      let top = rect.bottom + 14;
      if (top + ch > window.innerHeight - 16) top = Math.max(16, rect.top - ch - 14);
      card.style.left = `${left}px`;
      card.style.top = `${top}px`;
    }
  }

  function renderTourStep() {
    clearTourHighlights();
    const step = TOUR_STEPS[tourIndex];
    const pop = document.getElementById('tourPopover');
    if (!step) { endAppTour(); return; }

    // Ensure sidebar is open on mobile when highlighting sidebar steps
    if (window.innerWidth < 1024) {
      if (step.selector === '#openPickNextBtn' || step.selector === '#openThemeStudioBtn') openMobileSidebar();
      else closeMobileSidebar();
    }

    const target = document.querySelector(step.selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('tour-highlight');
    }

    document.getElementById('tourStepBadge').textContent = `Step ${tourIndex + 1} of ${TOUR_STEPS.length}`;
    document.getElementById('tourTitle').textContent = step.title;
    document.getElementById('tourBody').textContent = step.body;
    document.getElementById('tourPrevBtn').style.visibility = tourIndex === 0 ? 'hidden' : 'visible';
    document.getElementById('tourNextBtn').textContent = tourIndex === TOUR_STEPS.length - 1 ? 'Got it!' : 'Next';

    document.getElementById('tourDots').innerHTML = TOUR_STEPS.map((_, i) => `
      <span class="h-1.5 rounded-full transition-all ${i === tourIndex ? 'w-4 accent-grad' : 'w-1.5 bg-slate-200 dark:bg-slate-700'}"></span>
    `).join('');

    pop.classList.remove('hidden');
    requestAnimationFrame(() => positionTourCard(target));
  }

  function startAppTour() {
    tourIndex = 0;
    renderTourStep();
  }

  function endAppTour() {
    clearTourHighlights();
    document.getElementById('tourPopover').classList.add('hidden');
    closeMobileSidebar();
    state.profile.tourDone = true;
    saveState();
  }

  document.getElementById('tourSkipBtn').addEventListener('click', endAppTour);
  document.getElementById('tourPrevBtn').addEventListener('click', () => {
    if (tourIndex > 0) { tourIndex -= 1; renderTourStep(); }
  });
  document.getElementById('tourNextBtn').addEventListener('click', () => {
    if (tourIndex < TOUR_STEPS.length - 1) { tourIndex += 1; renderTourStep(); }
    else endAppTour();
  });
  document.getElementById('replayTourBtn').addEventListener('click', () => {
    closeModal('shortcutsModal');
    startAppTour();
  });

  syncSelectLabels();
  syncPickerLabels();
  renderTimer();
  renderAll();
  if (!state.profile.onboarded) showOnboarding();
})();

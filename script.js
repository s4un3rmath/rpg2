/* ========== Estado — Ordem Paranormal ========== */
const STORAGE_KEY = 'vitral-ficha-op-v2';

const RANK_LABELS = {
  0: 'Destreinado (+0)',
  5: 'Treinado (+5)',
  10: 'Veterano (+10)',
  15: 'Expert (+15)'
};

const defaultState = {
  name: 'Nome do personagem',
  virtue: 'Coragem',
  attributes: { agi: 1, for: 1, int: 1, pre: 1, fiel: 1, vig: 1 },
  powerName: 'Nome do poder',
  powerDescription: '',
  skills: [
    { name: 'Percepção', rank: 5 },
    { name: 'Investigação', rank: 5 },
    { name: 'Luta', rank: 0 },
    { name: 'Pontaria', rank: 0 },
    { name: 'Fortitude', rank: 5 },
    { name: 'Reflexos', rank: 0 },
    { name: 'Vontade', rank: 5 }
  ],
  status: {
    hpCurrent: 12,
    hpMax: 12,
    sanCurrent: 12,
    sanMax: 12,
    peCurrent: 6,
    peMax: 6,
    defense: 10,
    dodge: 0,
    nex: 5,
    movement: '9m',
    pePerTurn: 1,
    proficiencies: '',
    resistances: '',
    protection: [],
    notes: ''
  },
  inventory: {
    geral: [
      { name: 'Kit médico', qty: 1 },
      { name: 'Lanterna', qty: 1 }
    ],
    armas: [
      { name: 'Pistola', qty: 1 }
    ],
    armadura: [],
    paranormal: []
  }
};

let state = loadState();
let currentInvCategory = 'geral';

/* ========== DOM ========== */
const card = document.getElementById('characterCard');
const nameInput = document.getElementById('characterName');
const frontName = document.getElementById('frontName');
const frontVirtue = document.getElementById('frontVirtue');
const virtueSelect = document.getElementById('virtue');
const toast = document.getElementById('toast');
let toastTimer;

/* ========== Persistência ========== */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    // Merge profundo básico
    return {
      ...structuredClone(defaultState),
      ...parsed,
      attributes: { ...defaultState.attributes, ...(parsed.attributes || {}) },
      status: { ...defaultState.status, ...(parsed.status || {}) },
      inventory: {
        geral: parsed.inventory?.geral || [],
        armas: parsed.inventory?.armas || [],
        armadura: parsed.inventory?.armadura || [],
        paranormal: parsed.inventory?.paranormal || []
      },
      skills: parsed.skills || defaultState.skills
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ========== Inicialização ========== */
function applyStateToForm() {
  nameInput.value = state.name;
  frontName.textContent = state.name || 'Nome do personagem';
  virtueSelect.value = state.virtue;
  frontVirtue.textContent = state.virtue;

  ['agi', 'for', 'int', 'pre', 'fiel', 'vig'].forEach(key => {
    const el = document.getElementById(key);
    if (el) el.value = state.attributes[key] ?? 1;
  });

  document.getElementById('powerName').value = state.powerName || '';
  document.getElementById('powerDescription').value = state.powerDescription || '';

  // Status
  const s = state.status;
  document.getElementById('hpCurrent').value = s.hpCurrent;
  document.getElementById('hpMax').value = s.hpMax;
  document.getElementById('sanCurrent').value = s.sanCurrent;
  document.getElementById('sanMax').value = s.sanMax;
  document.getElementById('peCurrent').value = s.peCurrent;
  document.getElementById('peMax').value = s.peMax;
  document.getElementById('defense').value = s.defense;
  document.getElementById('dodge').value = s.dodge;
  document.getElementById('nex').value = s.nex;
  document.getElementById('movement').value = s.movement;
  document.getElementById('pePerTurn').value = s.pePerTurn;
  document.getElementById('proficiencies').value = s.proficiencies || '';
  document.getElementById('resistances').value = s.resistances || '';
  document.getElementById('conditionNotes').value = s.notes || '';
}

function collectMainForm() {
  state.name = nameInput.value.trim() || 'Nome do personagem';
  state.virtue = virtueSelect.value;
  state.attributes = {
    agi: num('agi'),
    for: num('for'),
    int: num('int'),
    pre: num('pre'),
    fiel: num('fiel'),
    vig: num('vig')
  };
  state.powerName = document.getElementById('powerName').value.trim();
  state.powerDescription = document.getElementById('powerDescription').value.trim();
  saveState();
}

function num(id) {
  const v = Number.parseInt(document.getElementById(id).value, 10);
  return Number.isFinite(v) ? Math.max(0, v) : 0;
}

/* ========== Flip ========== */
function flipCard(showBack) {
  card.classList.toggle('is-flipped', showBack);
  if (!showBack) collectMainForm();
}

document.getElementById('flipToBack').addEventListener('click', () => flipCard(true));
document.getElementById('flipToFront').addEventListener('click', () => flipCard(false));

/* ========== Nome & Virtude ========== */
nameInput.addEventListener('input', () => {
  const name = nameInput.value.trim();
  frontName.textContent = name || 'Nome do personagem';
  state.name = name || 'Nome do personagem';
  saveState();
});

virtueSelect.addEventListener('change', () => {
  frontVirtue.textContent = virtueSelect.value;
  state.virtue = virtueSelect.value;
  saveState();
});

document.querySelectorAll('.attribute input').forEach(input => {
  input.addEventListener('change', () => {
    const value = Number.parseInt(input.value, 10);
    input.value = Number.isFinite(value) ? Math.max(0, value) : 1;
    collectMainForm();
  });
});

['powerName', 'powerDescription'].forEach(id => {
  document.getElementById(id).addEventListener('change', collectMainForm);
});

/* ========== Toast ========== */
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ========== Modais ========== */
function openModal(name) {
  const overlay = document.getElementById(`modal-${name}`);
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal(name) {
  const overlay = document.getElementById(`modal-${name}`);
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.close));
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeModal(overlay.id.replace('modal-', ''));
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(o => {
      closeModal(o.id.replace('modal-', ''));
    });
  }
});

document.querySelectorAll('.section-button').forEach(button => {
  button.addEventListener('click', () => {
    const section = button.dataset.section;
    if (section === 'pericias') {
      renderSkills();
      openModal('pericias');
    } else if (section === 'status') {
      renderProtection();
      openModal('status');
    } else if (section === 'inventario') {
      currentInvCategory = 'geral';
      document.querySelectorAll('.inv-tab').forEach(t => {
        t.classList.toggle('active', t.dataset.cat === 'geral');
      });
      renderInventory();
      openModal('inventario');
    }
  });
});

/* ========== PERÍCIAS (ranks OP) ========== */
function renderSkills() {
  const list = document.getElementById('skillList');
  list.innerHTML = '';

  if (!state.skills.length) {
    list.innerHTML = '<p class="empty-msg">Nenhuma perícia registrada ainda.</p>';
    return;
  }

  state.skills.forEach((skill, index) => {
    const row = document.createElement('div');
    row.className = 'skill-row';
    row.innerHTML = `
      <input type="text" value="${escapeHtml(skill.name)}" data-index="${index}" data-field="name" maxlength="40">
      <select data-index="${index}" data-field="rank">
        <option value="0" ${skill.rank === 0 ? 'selected' : ''}>Destreinado (+0)</option>
        <option value="5" ${skill.rank === 5 ? 'selected' : ''}>Treinado (+5)</option>
        <option value="10" ${skill.rank === 10 ? 'selected' : ''}>Veterano (+10)</option>
        <option value="15" ${skill.rank === 15 ? 'selected' : ''}>Expert (+15)</option>
      </select>
      <button class="remove-btn" data-index="${index}" title="Remover">✕</button>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('input[data-field="name"]').forEach(input => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.index);
      state.skills[i].name = input.value.trim() || 'Perícia';
    });
  });

  list.querySelectorAll('select[data-field="rank"]').forEach(select => {
    select.addEventListener('change', () => {
      const i = Number(select.dataset.index);
      state.skills[i].rank = Number(select.value);
    });
  });

  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.skills.splice(Number(btn.dataset.index), 1);
      renderSkills();
    });
  });
}

document.getElementById('addSkill').addEventListener('click', () => {
  state.skills.push({ name: 'Nova perícia', rank: 0 });
  renderSkills();
});

document.getElementById('saveSkills').addEventListener('click', () => {
  document.querySelectorAll('#skillList input[data-field="name"]').forEach(input => {
    const i = Number(input.dataset.index);
    if (state.skills[i]) state.skills[i].name = input.value.trim() || 'Perícia';
  });
  document.querySelectorAll('#skillList select[data-field="rank"]').forEach(select => {
    const i = Number(select.dataset.index);
    if (state.skills[i]) state.skills[i].rank = Number(select.value);
  });
  saveState();
  showToast('Perícias salvas.');
  closeModal('pericias');
});

/* ========== STATUS + PROTEÇÃO ========== */
function renderProtection() {
  const list = document.getElementById('protectionList');
  list.innerHTML = '';
  const items = state.status.protection || [];

  if (!items.length) {
    list.innerHTML = '<p class="empty-msg" style="padding:8px 0">Nenhum item de proteção equipado.</p>';
  } else {
    items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'prot-item';
      row.innerHTML = `
        <span class="prot-name">${escapeHtml(item.name)}</span>
        <span class="prot-val">+${item.value}</span>
        <button class="remove-btn" data-index="${index}" title="Remover">✕</button>
      `;
      list.appendChild(row);
    });

    list.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.status.protection.splice(Number(btn.dataset.index), 1);
        renderProtection();
        updateProtectionTotal();
      });
    });
  }
  updateProtectionTotal();
}

function updateProtectionTotal() {
  const total = (state.status.protection || []).reduce((sum, i) => sum + (Number(i.value) || 0), 0);
  document.getElementById('protectionTotal').textContent = total;
}

document.getElementById('addProtection').addEventListener('click', () => {
  const nameEl = document.getElementById('newProtectionName');
  const valEl = document.getElementById('newProtectionValue');
  const name = nameEl.value.trim();
  if (!name) {
    nameEl.focus();
    showToast('Digite o nome do item de proteção.');
    return;
  }
  const value = Math.max(0, Number(valEl.value) || 0);
  if (!state.status.protection) state.status.protection = [];
  state.status.protection.push({ name, value });
  nameEl.value = '';
  valEl.value = 1;
  renderProtection();
});

document.getElementById('saveStatus').addEventListener('click', () => {
  state.status = {
    ...state.status,
    hpCurrent: Number(document.getElementById('hpCurrent').value) || 0,
    hpMax: Number(document.getElementById('hpMax').value) || 1,
    sanCurrent: Number(document.getElementById('sanCurrent').value) || 0,
    sanMax: Number(document.getElementById('sanMax').value) || 1,
    peCurrent: Number(document.getElementById('peCurrent').value) || 0,
    peMax: Number(document.getElementById('peMax').value) || 0,
    defense: Number(document.getElementById('defense').value) || 0,
    dodge: Number(document.getElementById('dodge').value) || 0,
    nex: Number(document.getElementById('nex').value) || 0,
    movement: document.getElementById('movement').value.trim() || '9m',
    pePerTurn: Number(document.getElementById('pePerTurn').value) || 0,
    proficiencies: document.getElementById('proficiencies').value.trim(),
    resistances: document.getElementById('resistances').value.trim(),
    notes: document.getElementById('conditionNotes').value.trim()
  };
  saveState();
  showToast('Status atualizado.');
  closeModal('status');
});

/* ========== INVENTÁRIO (categorias) ========== */
document.querySelectorAll('.inv-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    currentInvCategory = tab.dataset.cat;
    document.querySelectorAll('.inv-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderInventory();
  });
});

function renderInventory() {
  const list = document.getElementById('inventoryList');
  list.innerHTML = '';
  const items = state.inventory[currentInvCategory] || [];

  if (!items.length) {
    list.innerHTML = '<p class="empty-msg">Nenhum item nesta categoria.</p>';
    return;
  }

  items.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'inv-item';
    row.innerHTML = `
      <span class="inv-name">${escapeHtml(item.name)}</span>
      <input class="inv-qty" type="number" min="1" value="${item.qty}" data-index="${index}">
      <button class="remove-btn" data-index="${index}" title="Remover">✕</button>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('.inv-qty').forEach(input => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.index);
      state.inventory[currentInvCategory][i].qty = Math.max(1, Number(input.value) || 1);
      input.value = state.inventory[currentInvCategory][i].qty;
    });
  });

  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.inventory[currentInvCategory].splice(Number(btn.dataset.index), 1);
      renderInventory();
    });
  });
}

document.getElementById('addItem').addEventListener('click', () => {
  const nameEl = document.getElementById('newItemName');
  const name = nameEl.value.trim();
  if (!name) {
    nameEl.focus();
    showToast('Digite o nome do item.');
    return;
  }
  if (!state.inventory[currentInvCategory]) state.inventory[currentInvCategory] = [];
  state.inventory[currentInvCategory].push({ name, qty: 1 });
  nameEl.value = '';
  renderInventory();
});

document.getElementById('saveInventory').addEventListener('click', () => {
  document.querySelectorAll('#inventoryList .inv-qty').forEach(input => {
    const i = Number(input.dataset.index);
    if (state.inventory[currentInvCategory][i]) {
      state.inventory[currentInvCategory][i].qty = Math.max(1, Number(input.value) || 1);
    }
  });
  saveState();
  showToast('Inventário salvo.');
  closeModal('inventario');
});

/* ========== Helpers ========== */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ========== Start ========== */
applyStateToForm();

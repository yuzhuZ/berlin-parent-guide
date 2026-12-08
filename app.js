// ─── State ───────────────────────────────────────────────────────────────────
let user = JSON.parse(localStorage.getItem('bpg-user') || 'null');

// ─── Onboarding ───────────────────────────────────────────────────────────────
function showStep(n) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('step' + n).classList.add('active');
}

function nextStep(current) {
  showStep(current + 1);
}

function finishOnboarding() {
  const name = document.getElementById('input-name').value.trim() || 'you';
  const baby = document.getElementById('input-baby').value.trim();
  const due  = document.getElementById('input-due').value;

  if (!due) {
    alert('Please enter your due date.');
    return;
  }

  user = { name, baby, due };
  localStorage.setItem('bpg-user', JSON.stringify(user));
  launchApp();
}

// ─── App ─────────────────────────────────────────────────────────────────────
function launchApp() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('app').classList.add('active');

  const babyLabel = user.baby ? user.baby : 'your baby';
  document.getElementById('greeting').textContent =
    `Hi ${user.name} 👋 — ${daysUntilDue(user.due)} days until ${babyLabel} arrives`;

  buildTimeline();
  buildMasterChecklist();
  buildHospitalBag();
  buildBabyMustHaves();
}

function parseLocalDate(dueStr) {
  // Parse YYYY-MM-DD as local midnight (not UTC) to avoid timezone shift
  const [y, m, d] = dueStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysUntilDue(dueStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseLocalDate(dueStr);
  const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

function dateAtWeek(dueStr, weeksFromDue) {
  const due = parseLocalDate(dueStr);
  due.setDate(due.getDate() + weeksFromDue * 7);
  return due;
}

function gestationalDate(dueStr, gestationalWeek) {
  // Due date = 40 weeks; so gestational week X = due - (40 - X) weeks
  return dateAtWeek(dueStr, gestationalWeek - 40);
}

function fmt(date) {
  return date.toLocaleDateString('en-DE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isPast(date) {
  return date < new Date();
}

// ─── Timeline ─────────────────────────────────────────────────────────────────
const TIMELINE_EVENTS = [
  { week: 6,  title: 'Find a Frauenarzt',         desc: 'First appointment, Mutterpass issued' },
  { week: 8,  title: 'Start looking for a Hebamme', desc: 'Berlin Hebammen book up fast — start now' },
  { week: 12, title: 'First trimester check-up',  desc: 'Nuchal translucency screening (optional)' },
  { week: 16, title: 'Tell your employer',         desc: 'Required by law; Mutterschutz kicks in at week 34' },
  { week: 20, title: 'Book a Geburtsvorbereitungskurs', desc: 'Courses fill up — register early' },
  { week: 24, title: 'Choose your hospital',       desc: 'Attend hospital information evenings (Infoabend)' },
  { week: 28, title: 'Apply for Elterngeld',        desc: 'Can be submitted up to 3 months after birth' },
  { week: 32, title: 'Anmeldung zur Geburt',        desc: 'Register at your chosen hospital' },
  { week: 34, title: 'Mutterschutz begins',         desc: '6 weeks before due date — stop working' },
  { week: 36, title: 'Pack your hospital bag',      desc: 'Baby can arrive any time from now' },
  { week: 40, title: '🎉 Due date',                 desc: 'You got this!' },
  { week: 42, title: 'Register the birth',          desc: 'Standesamt — within one week of birth' },
  { week: 44, title: 'Add baby to health insurance', desc: 'Contact your Krankenkasse' },
  { week: 48, title: 'Apply for Kindergeld',         desc: 'Familienkasse — up to 4 years retroactive' },
  { week: 52, title: 'Start Kita search',            desc: 'Berlin waitlists are long — start early' },
];

function buildTimeline() {
  const container = document.getElementById('timeline-items');
  container.innerHTML = '';

  TIMELINE_EVENTS.forEach((ev, i) => {
    const date = gestationalDate(user.due, ev.week);
    const past = isPast(date);
    const isLast = i === TIMELINE_EVENTS.length - 1;

    container.innerHTML += `
      <div class="timeline-item">
        <div class="timeline-dot">
          <div class="dot ${past ? 'past' : 'future'}"></div>
          ${!isLast ? '<div class="timeline-line"></div>' : ''}
        </div>
        <div class="timeline-content">
          <div class="timeline-week">Week ${ev.week}</div>
          <div class="timeline-title">${ev.title}</div>
          <div class="timeline-desc">${ev.desc}</div>
          <div class="timeline-date">${fmt(date)}</div>
        </div>
      </div>`;
  });
}

// ─── Master Checklist ─────────────────────────────────────────────────────────
const MASTER_ITEMS = [
  { section: 'First trimester' },
  { id: 'mc1',  title: 'Register with a Frauenarzt',         deadline: 6 },
  { id: 'mc2',  title: 'Start looking for a Hebamme',        deadline: 8 },
  { id: 'mc3',  title: 'Check health insurance coverage',    deadline: 10 },
  { section: 'Second trimester' },
  { id: 'mc4',  title: 'Inform your employer',               deadline: 16 },
  { id: 'mc5',  title: 'Book Geburtsvorbereitungskurs',       deadline: 20 },
  { id: 'mc6',  title: 'Choose a hospital',                  deadline: 24 },
  { id: 'mc7',  title: 'Attend hospital Infoabend',          deadline: 26 },
  { section: 'Third trimester' },
  { id: 'mc8',  title: 'Anmeldung zur Geburt (hospital)',    deadline: 32 },
  { id: 'mc9',  title: 'Apply for Elterngeld in advance',    deadline: 34 },
  { id: 'mc10', title: 'Pack hospital bag',                  deadline: 36 },
  { id: 'mc11', title: 'Set up baby room basics',            deadline: 38 },
  { section: 'After birth' },
  { id: 'mc12', title: 'Register birth at Standesamt',       deadline: 42 },
  { id: 'mc13', title: 'Add baby to health insurance',       deadline: 44 },
  { id: 'mc14', title: 'Apply for Elterngeld',               deadline: 44 },
  { id: 'mc15', title: 'Apply for Kindergeld',               deadline: 48 },
  { id: 'mc16', title: 'Start Kita search',                  deadline: 52 },
  { id: 'mc17', title: 'Find a Kinderarzt',                  deadline: 52 },
];

function buildMasterChecklist() {
  buildChecklist('master-items', MASTER_ITEMS, 'mc');
}

// ─── Hospital Bag ─────────────────────────────────────────────────────────────
const HOSPITAL_BAG_ITEMS = [
  { section: 'Documents' },
  { id: 'hb1',  title: 'Mutterpass (pregnancy passport)' },
  { id: 'hb2',  title: 'Health insurance card (Krankenkassenkarte)' },
  { id: 'hb3',  title: 'ID / passport' },
  { id: 'hb4',  title: 'Birth plan (if you have one)' },
  { section: 'For you' },
  { id: 'hb5',  title: 'Comfortable nightgown / pyjamas (2x)' },
  { id: 'hb6',  title: 'Nursing bra (2x)' },
  { id: 'hb7',  title: 'Underwear (high-waist, 5x)' },
  { id: 'hb8',  title: 'Toiletries & shower items' },
  { id: 'hb9',  title: 'Phone charger & headphones' },
  { id: 'hb10', title: 'Snacks & drinks' },
  { id: 'hb11', title: 'Slippers & socks' },
  { id: 'hb12', title: 'Going-home outfit' },
  { section: 'For baby' },
  { id: 'hb13', title: 'Onesies (2–3x)' },
  { id: 'hb14', title: 'Baby hat & mittens' },
  { id: 'hb15', title: 'Blanket' },
  { id: 'hb16', title: 'Going-home outfit for baby' },
  { id: 'hb17', title: 'Car seat (installed in car)' },
];

function buildHospitalBag() {
  buildChecklist('hospital-bag-items', HOSPITAL_BAG_ITEMS, 'hb');
}

// ─── Baby Must-Haves ──────────────────────────────────────────────────────────
const BABY_MUST_HAVES = [
  { section: 'Sleeping' },
  { id: 'bm1',  title: 'Baby bed / crib with firm mattress' },
  { id: 'bm2',  title: 'Fitted sheets (3x)' },
  { id: 'bm3',  title: 'Sleep sack (Schlafsack)' },
  { section: 'Feeding' },
  { id: 'bm4',  title: 'Nursing pillow' },
  { id: 'bm5',  title: 'Breast pump (covered by health insurance!)' },
  { id: 'bm6',  title: 'Bottles (2–3x) + steriliser' },
  { id: 'bm7',  title: 'Burp cloths (5x)' },
  { section: 'Changing' },
  { id: 'bm8',  title: 'Changing mat' },
  { id: 'bm9',  title: 'Diapers (Windeln) — newborn size' },
  { id: 'bm10', title: 'Baby wipes (unscented)' },
  { id: 'bm11', title: 'Nappy cream' },
  { section: 'Getting around' },
  { id: 'bm12', title: 'Pram / stroller' },
  { id: 'bm13', title: 'Baby carrier / sling' },
  { id: 'bm14', title: 'Car seat (Group 0+)' },
  { section: 'Bathing & care' },
  { id: 'bm15', title: 'Baby bath tub' },
  { id: 'bm16', title: 'Baby thermometer' },
  { id: 'bm17', title: 'Nasal aspirator' },
  { section: 'You can wait on these' },
  { id: 'bm18', title: 'Baby bouncer — wait and see' },
  { id: 'bm19', title: 'Baby monitor — depends on flat size' },
  { id: 'bm20', title: 'High chair — not needed until ~6 months' },
];

function buildBabyMustHaves() {
  buildChecklist('baby-must-haves-items', BABY_MUST_HAVES, 'bm');
}

// ─── Shared checklist builder ─────────────────────────────────────────────────
function buildChecklist(containerId, items, storagePrefix) {
  const container = document.getElementById(containerId);
  const done = JSON.parse(localStorage.getItem('bpg-' + storagePrefix) || '{}');
  container.innerHTML = '';

  items.forEach(item => {
    if (item.section) {
      container.innerHTML += `<div class="checklist-section-title">${item.section}</div>`;
      return;
    }
    const isDone = done[item.id] || false;
    const deadline = item.deadline
      ? `<div class="item-deadline">Around week ${item.deadline} — ${fmt(gestationalDate(user.due, item.deadline))}</div>`
      : '';
    container.innerHTML += `
      <div class="checklist-item ${isDone ? 'done' : ''}" onclick="toggleItem('${containerId}', '${item.id}', '${storagePrefix}')">
        <div class="checkbox">${isDone ? '✓' : ''}</div>
        <div class="item-content">
          <div class="item-title">${item.title}</div>
          ${deadline}
        </div>
      </div>`;
  });
}

function toggleItem(containerId, itemId, prefix) {
  const key = 'bpg-' + prefix;
  const done = JSON.parse(localStorage.getItem(key) || '{}');
  done[itemId] = !done[itemId];
  localStorage.setItem(key, JSON.stringify(done));
  // Rebuild just this checklist
  const map = {
    'master-items': () => buildMasterChecklist(),
    'hospital-bag-items': () => buildHospitalBag(),
    'baby-must-haves-items': () => buildBabyMustHaves(),
  };
  if (map[containerId]) map[containerId]();
}

// ─── Edit modal ───────────────────────────────────────────────────────────────
function openEditModal() {
  document.getElementById('edit-name').value = user.name;
  document.getElementById('edit-baby').value = user.baby || '';
  document.getElementById('edit-due').value = user.due;
  document.getElementById('edit-modal').classList.add('active');
}

function closeEditModalDirect() {
  document.getElementById('edit-modal').classList.remove('active');
}

function closeEditModal(e) {
  if (e.target === document.getElementById('edit-modal')) closeEditModalDirect();
}

function saveEdit() {
  const name = document.getElementById('edit-name').value.trim() || 'you';
  const baby = document.getElementById('edit-baby').value.trim();
  const due  = document.getElementById('edit-due').value;
  if (!due) { alert('Please enter a due date.'); return; }
  user = { name, baby, due };
  localStorage.setItem('bpg-user', JSON.stringify(user));
  closeEditModalDirect();
  launchApp();
}

// ─── Navigation ───────────────────────────────────────────────────────────────
function showTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  event.target.classList.add('active');
}

// ─── Init ─────────────────────────────────────────────────────────────────────
if (user) {
  launchApp();
} else {
  document.getElementById('onboarding').classList.add('active');
}

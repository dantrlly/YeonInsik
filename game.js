const SUPABASE_URL = 'https://cimwajbomkxdlddtyhpo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_wt7jVK4BKCD0t-YtdMo41A_xY5KUlT7';
const sb = (typeof supabase !== 'undefined' && supabase?.createClient)
  ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const MAX_HP = 18;
const GAME_MIN_PER_REAL_SEC = 2.5;
const CLOSE_CYCLE_SEC = 210;
const CLOSE_WARN_SEC = 40;
const CLOSE_PER_STEP = 2;
const TARGET_HEADCOUNT = 32;
const MAX_ALLIES = 1;

let _itemUidSeq = 1;
function makeItemUid() {
  return `itm_${Date.now()}_${_itemUidSeq++}_${Math.floor(Math.random() * 1000)}`;
}
function ensureItemUid(it) {
  if (it && !it.uid) it.uid = makeItemUid();
  return it;
}

const _savedBgmVol = Math.max(0, Math.min(150, Number(localStorage.getItem('yeoninsiki_bgm_vol') ?? 75)));
const _savedSfxVol = Math.max(0, Math.min(150, Number(localStorage.getItem('yeoninsiki_sfx_vol') ?? 100)));

const sfx = {
  ctx: null,
  masterGain: null,
  enabled: true,
  volumeScale: _savedSfxVol / 100,
  getOut() {
    if (!this.enabled || this.volumeScale <= 0) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
    this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1.5, this.volumeScale)), this.ctx.currentTime);
    return this.masterGain;
  },
  click() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [0, 0.036].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const baseFreq = idx === 0 ? 520 : 660;
        osc.frequency.setValueAtTime(baseFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.52, now + offset + 0.032);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.036);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + 0.04);
      });
    } catch (e) {}
  },
  loot() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [660, 880, 1174.66].forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.15);
      });
    } catch (e) {}
  },
  attack() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch (e) {}
  },
  hurt() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [0, 0.05].forEach((off, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 0 ? 190 : 125, now + off);
        osc.frequency.exponentialRampToValueAtTime(65, now + off + 0.08);
        gain.gain.setValueAtTime(0.001, now + off);
        gain.gain.linearRampToValueAtTime(0.16, now + off + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.09);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + off);
        osc.stop(now + off + 0.1);
      });
    } catch (e) {}
  },
  flee() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [300, 420, 580].forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.06);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.08);
      });
    } catch (e) {}
  },
  battleStart() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [220, 330, 440, 587.33].forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    } catch (e) {}
  },
  death() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [240, 185, 135, 85].forEach((freq, idx) => {
        const t = now + idx * 0.11;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.14);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.17);
      });
    } catch (e) {}
  },
  deathAlert() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [0, 0.11, 0.22].forEach((off) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(980, now + off);
        gain.gain.setValueAtTime(0.001, now + off);
        gain.gain.linearRampToValueAtTime(0.11, now + off + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.075);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + off);
        osc.stop(now + off + 0.08);
      });
    } catch (e) {}
  },
  beep() {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      [0, 0.22, 0.44].forEach((off) => {
        const t = now + off;
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(680, t);
        osc.frequency.linearRampToValueAtTime(1180, t + 0.09);
        osc.frequency.linearRampToValueAtTime(760, t + 0.19);
        osc2.frequency.setValueAtTime(340, t);
        osc2.frequency.linearRampToValueAtTime(590, t + 0.09);
        osc2.frequency.linearRampToValueAtTime(380, t + 0.19);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.26, t + 0.012);
        gain.gain.setValueAtTime(0.24, t + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc2.start(t);
        osc.stop(t + 0.21);
        osc2.stop(t + 0.21);
      });
    } catch (e) {}
  },
  titleUnlock(isHidden = false) {
    try {
      const out = this.getOut();
      if (!out) return;
      const now = this.ctx.currentTime;
      const notes = isHidden
        ? [
            [783.99, 0.00, 0.13, 0.14], // G5
            [987.77, 0.08, 0.13, 0.14], // B5
            [1174.66, 0.16, 0.15, 0.15], // D6
            [1567.98, 0.25, 0.34, 0.17]  // G6 (반짝!)
          ]
        : [
            [659.25, 0.00, 0.11, 0.13], // E5
            [880.00, 0.08, 0.13, 0.14], // A5
            [1318.51, 0.17, 0.28, 0.15] // E6 (띠-리-링!)
          ];
      notes.forEach(([freq, off, dur, vol]) => {
        const t = now + off;
        const osc = this.ctx.createOscillator();
        const over = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        over.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        over.frequency.setValueAtTime(freq * 2, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        const overGain = this.ctx.createGain();
        overGain.gain.setValueAtTime(0.18, t);
        osc.connect(gain);
        over.connect(overGain);
        overGain.connect(gain);
        gain.connect(out);
        osc.start(t);
        over.start(t);
        osc.stop(t + dur + 0.02);
        over.stop(t + dur + 0.02);
      });
    } catch (e) {}
  }
};

document.addEventListener('pointerdown', (e) => {
  if (e.target && e.target.closest('button')) sfx.click();
}, true);

const bgm = {
  ctx: null, enabled: true, playing: false, timer: null, step: 0, mode: 'lobby', volumeScale: _savedBgmVol / 100,
  tracks: {
    lobby: { tempo: 460, wave: 'triangle', vol: 0.085, dur: 0.42, notes: [220.00, 261.63, 329.63, 392.00, 329.63, 261.63, 196.00, 246.94] },
    day: {
      tempo: 540, wave: 'sine', vol: 0.095, dur: 0.50,
      notes: [261.63, 0, 329.63, 293.66, 246.94, 0, 261.63, 0, 220.00, 0, 261.63, 246.94, 196.00, 0, 220.00, 0, 261.63, 0, 329.63, 392.00, 329.63, 293.66, 261.63, 0],
      bass: [130.81, 130.81, 123.47, 123.47, 110.00, 110.00, 98.00, 98.00]
    },
    night: {
      tempo: 480, wave: 'triangle', vol: 0.090, dur: 0.44,
      notes: [220.00, 0, 261.63, 246.94, 196.00, 0, 174.61, 196.00, 220.00, 0, 246.94, 261.63, 293.66, 261.63, 246.94, 196.00, 164.81, 0, 196.00, 174.61, 146.83, 0, 164.81, 130.81],
      bass: [110.00, 110.00, 98.00, 87.31, 110.00, 110.00, 82.41, 73.42]
    }
  },
  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  playStep() {
    if (!this.enabled || !this.playing || !this.ctx || (this.volumeScale ?? 0) <= 0) return;
    const tr = this.tracks[this.mode] || this.tracks.lobby;
    const now = this.ctx.currentTime;
    const idx = this.step++;
    const freq = tr.notes[idx % tr.notes.length];
    if (freq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = tr.wave;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(tr.vol * (this.volumeScale ?? 0.75), now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + tr.dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + tr.dur + 0.02);
    }
    if (tr.bass && idx % 2 === 0) {
      const bFreq = tr.bass[Math.floor(idx / 2) % tr.bass.length];
      if (bFreq > 0) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(bFreq, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(tr.vol * 0.85 * (this.volumeScale ?? 0.75), now + 0.03);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + tr.dur * 1.4);
        bOsc.connect(bGain); bGain.connect(this.ctx.destination);
        bOsc.start(now); bOsc.stop(now + tr.dur * 1.45);
      }
    }
  },
  setMode(nextMode) {
    if (this.mode === nextMode && this.playing) return;
    this.mode = nextMode;
    this.step = 0;
    if (this.playing) {
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      this.playing = false;
      this.start(nextMode);
    }
  },
  start(forceMode = null) {
    if (forceMode) this.mode = forceMode;
    if (!this.enabled) return;
    this.ensureCtx();
    if (this.playing) return;
    const tr = this.tracks[this.mode] || this.tracks.lobby;
    this.playing = true;
    this.playStep();
    this.timer = setInterval(() => this.playStep(), tr.tempo);
  },
  stop() {
    this.playing = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }
};

document.addEventListener('pointerdown', () => {
  const cur = document.querySelector('.view.active');
  if (!cur) return;
  if (cur.id === 'viewGame') {
    const h = Math.floor((play.minutes % 1440) / 60);
    bgm.start((h >= 6 && h < 18) ? 'day' : 'night');
  } else {
    bgm.start('lobby');
  }
}, { once: false });

function setBgmVolume(val) {
  const num = Math.max(0, Math.min(150, Number(val) || 0));
  bgm.volumeScale = num / 100;
  try { localStorage.setItem('yeoninsiki_bgm_vol', String(num)); } catch (e) {}
  ['lobbyBgmVol', 'modalBgmVol'].forEach(id => { const el = document.getElementById(id); if (el) el.value = String(num); });
  ['lobbyBgmVolTxt', 'modalBgmVolTxt'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = `${num}%`; });
}

function setSfxVolume(val) {
  const num = Math.max(0, Math.min(150, Number(val) || 0));
  sfx.volumeScale = num / 100;
  try { localStorage.setItem('yeoninsiki_sfx_vol', String(num)); } catch (e) {}
  ['lobbySfxVol', 'modalSfxVol'].forEach(id => { const el = document.getElementById(id); if (el) el.value = String(num); });
  ['lobbySfxVolTxt', 'modalSfxVolTxt'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = `${num}%`; });
}

function toggleBgm() {
  bgm.enabled = !bgm.enabled;
  const btn = document.getElementById('btnBgmToggle');
  const mBtn = document.getElementById('modalBgmToggle');
  const gBtn = document.getElementById('refBgmBtn');
  if (btn) btn.textContent = `BGM: ${bgm.enabled ? 'ON' : 'OFF'}`;
  if (mBtn) mBtn.textContent = `BGM: ${bgm.enabled ? 'ON' : 'OFF'}`;
  if (gBtn) gBtn.style.opacity = bgm.enabled ? '1' : '0.45';
  if (bgm.enabled) bgm.start();
  else bgm.stop();
}

function toggleSfx() {
  sfx.enabled = !sfx.enabled;
  const btn = document.getElementById('btnSfxToggle');
  const mBtn = document.getElementById('modalSfxToggle');
  if (btn) btn.textContent = `효과음: ${sfx.enabled ? 'ON' : 'OFF'}`;
  if (mBtn) mBtn.textContent = `효과음: ${sfx.enabled ? 'ON' : 'OFF'}`;
  if (sfx.enabled) sfx.click();
}

function openAudioSettingsModal() {
  if (modalState.mode && modalState.mode !== 'audio_cfg') return;
  const bgmPct = Math.round((bgm.volumeScale ?? 0.75) * 100);
  const sfxPct = Math.round((sfx.volumeScale ?? 1.0) * 100);
  modalState.mode = 'audio_cfg';
  openCenterModal(`
    <div class="modal-top-bar">음량 설정</div>
    <div class="enc-card" style="text-align:left; display:flex; flex-direction:column; gap:10px;">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <button type="button" class="ref-mini-btn" id="modalBgmToggle" onclick="toggleBgm()">BGM: ${bgm.enabled ? 'ON' : 'OFF'}</button>
        <input type="range" class="bgm-vol-slider" id="modalBgmVol" min="0" max="150" value="${bgmPct}" style="flex:1;" oninput="setBgmVolume(this.value)">
        <span id="modalBgmVolTxt" style="min-width:38px; text-align:right; font-size:12px;">${bgmPct}%</span>
      </div>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <button type="button" class="ref-mini-btn" id="modalSfxToggle" onclick="toggleSfx()">효과음: ${sfx.enabled ? 'ON' : 'OFF'}</button>
        <input type="range" class="bgm-vol-slider" id="modalSfxVol" min="0" max="150" value="${sfxPct}" style="flex:1;" oninput="setSfxVolume(this.value)">
        <span id="modalSfxVolTxt" style="min-width:38px; text-align:right; font-size:12px;">${sfxPct}%</span>
      </div>
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">닫기</button>
  `, true);
}

window.addEventListener('DOMContentLoaded', () => {
  setBgmVolume(_savedBgmVol);
  setSfxVolume(_savedSfxVol);
});

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

// 인라인 onclick="..." 내부 JS 문자열 리터럴 이스케이프 (HTML 엔티티 디코딩 후에도 SyntaxError 방지)
function jsArg(s) {
  return esc(
    String(s ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
  );
}

// 아바타 이미지 URL 스킴 검증 (XSS 방지)
function safeImgUrl(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^data:image\/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return esc(trimmed);
  return null;
}

function getStrBonus(strVal) {
  // 근력 2점 올릴 때마다 피해 +1 (근력 1~2: +0 / 3~4: +1 / 5~6: +2)
  return Math.floor(Math.max(0, (Number(strVal) || 1) - 1) * 0.5);
}

// 무기 피해: 표시된 공격력이 '최대치'. 최소는 절반(올림). 그 위에 근력 보정과 특기 보너스를 더한다.
function weaponDamageRange(maxAtk, strBonus = 0, extra = 0) {
  const hi = Math.max(1, Math.round(Number(maxAtk) || 1));
  const lo = Math.max(1, Math.ceil(hi / 2));
  return { lo: lo + strBonus + extra, hi: hi + strBonus + extra };
}

function rollWeaponDamage(maxAtk, strBonus = 0, extra = 0) {
  const hi = Math.max(1, Math.round(Number(maxAtk) || 1));
  const lo = Math.max(1, Math.ceil(hi / 2));
  return lo + Math.floor(Math.random() * (hi - lo + 1)) + strBonus + extra;
}

function getNpcStrBonus(name) {
  const meta = NPC_ROSTER.find(n => n.name === name);
  if (!meta) return 0;
  const str = (meta.club === '검도부' || meta.trait === '호전적' || meta.trait === '돌격형') ? 3 : 2;
  return getStrBonus(str);
}

function formatWeaponDesc(it) {
  if (!it) return '';
  const rarePrefix = it.rare ? '★ 희귀 · ' : '';
  const atkVal = it.baseAtk ?? it.atk ?? 2;
  const kindStr = it.kind || '근접';
  const effStr = (it.statusEffect && (it.statusChance || 0) > 0)
    ? ` · ${Math.round(it.statusChance * 100)}% ${it.statusEffect}`
    : '';
  const duraStr = it.dura != null ? ` · 내구 ${it.dura}/${it.maxDura || it.dura}` : '';
  return `${rarePrefix}공격력 ${atkVal} (${kindStr})${effStr}${duraStr}`;
}

const NPC_WEAPON_CATALOG = {
  '단도': { atk: 5, kind: '날붙이', dura: 7, statusEffect: '출혈', statusChance: 0.40 },
  '망원경봉': { atk: 4, kind: '근접', dura: 6, statusEffect: '부상', statusChance: 0.25 },
  '금속자': { atk: 3, kind: '근접', dura: 6 },
  '무채': { atk: 3, kind: '근접', dura: 5 },
  '대나무활': { atk: 5, kind: '원거리', dura: 7 },
  '사냥활': { atk: 6, kind: '원거리', dura: 7, statusEffect: '출혈', statusChance: 0.35 },
  '연출용단검': { atk: 4, kind: '날붙이', dura: 6, statusEffect: '출혈', statusChance: 0.35 },
  '메탈스틱': { atk: 4, kind: '근접', dura: 7, statusEffect: '부상', statusChance: 0.28 },
  '릴레이봉': { atk: 3, kind: '근접', dura: 7, statusEffect: '부상', statusChance: 0.25 },
  '핀셋': { atk: 3, kind: '근접', dura: 5 },
  '죽도': { atk: 5, kind: '근접', dura: 8, statusEffect: '부상', statusChance: 0.35 },
  '화살대': { atk: 4, kind: '원거리', dura: 6 },
  '스케치북': { atk: 2, kind: '근접', dura: 5 },
  '기타넥': { atk: 5, kind: '근접', dura: 6, statusEffect: '부상', statusChance: 0.35 },
  '구급함': { atk: 3, kind: '근접', dura: 6 },
  '중식도': { atk: 6, kind: '날붙이', dura: 6, statusEffect: '출혈', statusChance: 0.45 },
  '소품지팡이': { atk: 3, kind: '근접', dura: 6 },
  '사냥칼': { atk: 5, kind: '날붙이', dura: 7, statusEffect: '출혈', statusChance: 0.42 },
  '잉크펜': { atk: 3, kind: '근접', dura: 5 },
  '드럼채': { atk: 3, kind: '근접', dura: 6 },
  '스파이크슈즈': { atk: 4, kind: '근접', dura: 6, statusEffect: '부상', statusChance: 0.30 },
  '알코올솜': { atk: 2, kind: '근접', dura: 4 },
  '조리집게': { atk: 3, kind: '근접', dura: 6 },
  '가면소품': { atk: 2, kind: '근접', dura: 5 },
  '지휘봉': { atk: 3, kind: '근접', dura: 6 }
};

function getNpcWeaponSpec(npcName) {
  const meta = NPC_ROSTER.find(n => n.name === npcName);

  // 선물 등으로 교체된 무기가 있으면 우선 사용 (로컬 상태 → 서버 동기화 상태 → 기본 무기 순)
  const localWep = (typeof npcStateMap !== 'undefined' && npcStateMap[npcName]?.equippedWeapon) || null;
  const pRow = (typeof play !== 'undefined' && Array.isArray(play.players))
    ? play.players.find(p => p.is_npc && p.name === npcName)
    : null;
  const dbWep = (pRow?.combat_state && typeof pRow.combat_state === 'object' && pRow.combat_state.weapon && pRow.combat_state.weapon.name)
    ? pRow.combat_state.weapon
    : null;
  const activeWep = localWep || dbWep;

  if (activeWep && activeWep.name) {
    const baseAtk = Number(activeWep.baseAtk ?? activeWep.atk ?? 3);
    const dura = Number(activeWep.dura ?? 6);
    const maxDura = Number(activeWep.maxDura ?? dura);
    return {
      name: activeWep.name,
      baseAtk,
      atk: Math.max(2, baseAtk),
      kind: activeWep.kind || '근접',
      dura,
      maxDura,
      statusEffect: activeWep.statusEffect || null,
      statusChance: Number(activeWep.statusChance || 0)
    };
  }

  const wName = meta?.weapon || '단검';
  const base = LOOT_ITEMS.find(x => x.name === wName)
    || STARTER_WEAPONS.find(x => x.name === wName)
    || NPC_WEAPON_CATALOG[wName]
    || { atk: 3, kind: '근접', dura: 6 };
  return {
    name: wName,
    baseAtk: base.atk || 3,
    atk: Math.max(2, base.atk || 3),
    kind: base.kind || '근접',
    dura: base.dura || 6,
    maxDura: base.maxDura || base.dura || 6,
    statusEffect: base.statusEffect || null,
    statusChance: base.statusChance || 0
  };
}

async function syncNpcCombatStateToDb(npcName) {
  if (!sb || play.isSolo || !play.code) return;
  const pRow = play.players.find(p => p.is_npc && p.name === npcName);
  if (!pRow) return;
  const st = getNpcState(npcName);
  const spec = getNpcWeaponSpec(npcName);
  const prevCs = (pRow.combat_state && typeof pRow.combat_state === 'object') ? pRow.combat_state : {};
  const nextCs = {
    ...prevCs,
    weapon: {
      name: spec.name,
      atk: spec.atk,
      baseAtk: spec.baseAtk,
      kind: spec.kind,
      dura: spec.dura,
      maxDura: spec.maxDura,
      statusEffect: spec.statusEffect || null,
      statusChance: spec.statusChance || 0
    },
    shield: Math.max(0, Number(st.shield ?? prevCs.shield ?? 0))
  };
  pRow.combat_state = nextCs;
  try {
    await sb.from('room_players').update({ combat_state: nextCs }).eq('id', pRow.id);
  } catch (e) {}
}

async function equipGiftedItemOnNpc(npcName, it) {
  if (!it) return null;
  const st = getNpcState(npcName);
  if (it.type === 'weapon') {
    const curSpec = getNpcWeaponSpec(npcName);
    const newBaseAtk = Number(it.baseAtk ?? it.atk ?? 1);
    const curBaseAtk = Number(curSpec.baseAtk ?? curSpec.atk ?? 1);
    const isBetter = newBaseAtk > curBaseAtk
      || (newBaseAtk === curBaseAtk && Boolean(it.statusEffect) && !curSpec.statusEffect);
    if (isBetter) {
      st.equippedWeapon = {
        name: it.name,
        baseAtk: newBaseAtk,
        atk: newBaseAtk,
        kind: it.kind || '근접',
        dura: it.dura || 6,
        maxDura: it.maxDura || it.dura || 6,
        statusEffect: it.statusEffect || null,
        statusChance: it.statusChance || 0
      };
      await syncNpcCombatStateToDb(npcName);
      return `[무기 장착] ${npcName}이(가) 기존 '${curSpec.name}' 대신 더 강한 '${it.name}'(공격력 ${newBaseAtk})을(를) 장착했다!`;
    }
  } else if (it.type === 'armor') {
    const addShield = Number(it.shield || 2);
    st.shield = Math.max(0, Number(st.shield || 0)) + addShield;
    await syncNpcCombatStateToDb(npcName);
    return `[방어구 착용] ${npcName}이(가) '${it.name}'을(를) 착용했다! (보호 +${addShield})`;
  }
  return null;
}

function parsePlayerStats(row) {
  if (!row || !row.stats) return {};
  if (typeof row.stats === 'object') return row.stats;
  try {
    return JSON.parse(row.stats) || {};
  } catch (e) {
    return {};
  }
}

const CLUB_DATA = [
  { name: '검도부', story: '죽도 소리가 끊이지 않던 도장 출신이다. 같은 검도부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 근접 피격 시 25% 확률 즉시 반격 · 같은 동아리 초기 호감도 ♥1' },
  { name: '육상부', story: '트랙 위에서 바람을 가르던 주자다. 같은 육상부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 도주 성공률 +16%, 이동 시간 단축 · 같은 동아리 초기 호감도 ♥1' },
  { name: '보건부', story: '구급함과 소독약 냄새에 익숙하다. 같은 보건부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 자신 및 타인 치료 아이템 회복량 +2 추가 · 같은 동아리 초기 호감도 ♥1' },
  { name: '연극부', story: '무대 위 표정과 목소리를 다루는 데 능숙하다. 같은 연극부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 대화·협상 성공률 +15%, 성격 간파 · 같은 동아리 초기 호감도 ♥1' },
  { name: '천문부', story: '밤하늘을 세던 아이들. 이상하게 운이 좋은 학생이 많다. 같은 천문부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 탐색 성공률 +10%, 타 동아리 친밀도 보정 · 같은 동아리 초기 호감도 ♥1' },
  { name: '만화부', story: '노트 구석마다 액션 컷을 그려 넣던 창작자다. 같은 만화부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 무기 장착 시 22% 확률로 급소 포착(+1 피해) · 같은 동아리 초기 호감도 ♥1' },
  { name: '음악부', story: '합주실의 울림 속에서 리듬을 익혔다. 같은 음악부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 25% 확률로 리듬 콤보(+1 추가 피해) · 같은 동아리 초기 호감도 ♥1' },
  { name: '궁도부', story: '과녁을 향해 숨을 고르던 사수다. 같은 궁도부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 시작 시 원거리 무기 지급 · 원거리 공격력 +1 · 같은 동아리 초기 호감도 ♥1' },
  { name: '요리부', story: '불 앞에서 재료의 상태를 꿰뚫어 본다. 같은 요리부 학생들은 처음부터 당신에게 호감도 ♥1을 갖고 시작한다.', perk: '동아리 특기: 음식 섭취 시 허기 회복량 +12 추가 · 같은 동아리 초기 호감도 ♥1' }
];

const STARTER_WEAPONS = [
  { name: '커터칼', atk: 4, kind: '날붙이', statusEffect: '출혈', statusChance: 0.38, dura: 6, maxDura: 6, desc: '공격력 4 (날붙이) · 38% 출혈 · 내구 6/6' },
  { name: '목검', atk: 4, kind: '근접', dura: 7, maxDura: 7, desc: '공격력 4 (근접) · 내구 7/7' },
  { name: '쇠파이프', atk: 5, kind: '근접', dura: 5, maxDura: 5, desc: '공격력 5 (근접) · 내구 5/5' },
  { name: '우산', atk: 3, kind: '근접', dura: 6, maxDura: 6, desc: '공격력 3 (근접) · 내구 6/6' },
  { name: '프라이팬', atk: 4, kind: '근접', dura: 8, maxDura: 8, desc: '공격력 4 (근접) · 내구 8/8' },
  { name: '가위', atk: 4, kind: '날붙이', dura: 6, maxDura: 6, desc: '공격력 4 (날붙이) · 내구 6/6' },
  { name: '단검', atk: 5, kind: '날붙이', statusEffect: '출혈', statusChance: 0.45, dura: 8, maxDura: 8, desc: '공격력 5 (날붙이) · 45% 출혈 · 내구 8/8' },
  { name: '새총', atk: 4, kind: '원거리', dura: 8, maxDura: 8, desc: '공격력 4 (원거리) · 내구 8/8' },
  { name: '사냥 활', atk: 6, kind: '원거리', statusEffect: '출혈', statusChance: 0.35, dura: 7, maxDura: 7, desc: '공격력 6 (원거리) · 35% 출혈 · 내구 7/7' },
  { name: '돌멩이', atk: 2, kind: '원거리', dura: 3, maxDura: 3, desc: '공격력 2 (원거리) · 3회 사용' },
  { name: '야구배트', atk: 5, kind: '근접', dura: 6, maxDura: 6, desc: '공격력 5 (근접) · 내구 6/6' },
  { name: '국어사전', atk: 3, kind: '근접', dura: 7, maxDura: 7, desc: '공격력 3 (근접) · 내구 7/7' }
];

const STARTER_FOODS = [
  { name: '사과', type: 'food', val: 16, desc: '허기 +16' },
  { name: '야생 열매', type: 'food', val: 15, desc: '허기 +15' },
  { name: '초콜릿', type: 'food', val: 18, desc: '허기 +18' },
  { name: '멜론빵', type: 'food', val: 26, desc: '허기 +26' },
  { name: '빵', type: 'food', val: 28, desc: '허기 +28 · 굶주림 완화' },
  { name: '주먹밥', type: 'food', val: 32, desc: '허기 +32' }
];

const STARTER_UTILITIES = [
  { name: '반창고', type: 'heal', val: 3, cures: [], desc: 'HP +3 · 가벼운 상처 회복' },
  { name: '소독약', type: 'heal', val: 4, cures: ['출혈'], desc: 'HP +4 · 출혈 치료' },
  { name: '붕대', type: 'heal', val: 5, cures: ['출혈'], desc: 'HP +5 · 출혈 치료' },
  { name: '해독제', type: 'heal', val: 4, cures: ['중독'], desc: 'HP +4 · 중독 치료' },
  { name: '진통제', type: 'heal', val: 5, cures: ['부상'], desc: 'HP +5 · 부상 치료' },
  { name: '에너지 드링크', type: 'heal', val: 2, cures: ['피로'], desc: 'HP +2 · 피로 즉시 해제' },
  { name: '숫돌', type: 'repair', val: 3, desc: '장착 무기 내구 +3 수리' },
  { name: '손전등', type: 'gear', desc: '밤 시간대 탐색 가능 · 야간 시야 확보' }
];

const ISLAND_ZONES = [
  { id: 'lighthouse', name: '등대', x: 112, y: 66, edges: ['cliff', 'forest', 'west_coast'], pool: ["붕대", "지혈 거즈", "빵", "우산", "손전등", "손전등", "★ 조명탄", "★ 쌍안경", "★ 연막탄"], hint: '등대 주변에선 손전등과 붕대, 식량이 종종 발견된다.' },
  { id: 'cliff', name: '절벽', x: 215, y: 48, edges: ['lighthouse', 'sea_cave', 'old_school'], pool: ["사냥 활", "단검", "돌멩이", "곡괭이", "부목", "★ 화살 묶음", "★ 쌍안경"], hint: '절벽 바람이 세지만 무기류와 부목이 눈에 띈다.' },
  { id: 'sea_cave', name: '해안동굴', x: 318, y: 52, edges: ['cliff', 'pier'], pool: ["해독제", "복합 해독 캡슐", "단검", "독단검", "붕대", "손전등", "손전등", "돌멩이", "★ 바람총"], hint: '습한 동굴엔 해독제와 손전등, 독 무기가 떨어진다.' },
  { id: 'pier', name: '선착장', x: 382, y: 82, edges: ['sea_cave', 'dorm', 'power'], pool: ["빵", "우산", "단검", "멜론빵", "손전등", "방탄 헬멧", "★ 낚싯대", "★ 조명탄", "★ 찢긴 편지"], hint: '선착장 화물 더미엔 식량과 손전등, 잡동사니가 많다.' },
  { id: 'west_coast', name: '서쪽 해변', x: 78, y: 112, edges: ['lighthouse', 'marsh'], pool: ["붕대", "빵", "우산", "손전등", "사과", "생수", "★ 낚싯대"], hint: '서쪽 해변은 조용하지만 물자가 흩어져 있다.' },
  { id: 'forest', name: '숲', x: 138, y: 102, edges: ['lighthouse', 'old_school', 'greenhouse'], pool: ["사냥 활", "붕대", "해독제", "허브 연고", "새총", "야생 열매", "손전등", "★ 화살 묶음"], hint: '숲 속엔 약초·해독제와 활감이 있다.' },
  { id: 'old_school', name: '폐교', x: 216, y: 104, edges: ['cliff', 'forest', 'dorm', 'downtown'], pool: ["★ 목검", "★ 바람총", "국어사전", "대걸레", "리코더", "제도용 컴퍼스", "커터칼", "펜싱 마스크", "반창고", "붕대", "지혈 거즈", "소독약", "멜론빵", "빵", "손전등", "★ 배낭", "★ 찢긴 편지"], hint: '폐교 복도와 교실엔 기본 보급품과 손전등이 골고루 있다.' },
  { id: 'dorm', name: '기숙사', x: 292, y: 106, edges: ['old_school', 'pier', 'downtown'], pool: ["빵", "멜론빵", "초콜릿", "컵라면", "우산", "진통제", "핫팩", "손전등", "고농축 영양 링거", "★ 구급 상자", "★ 배낭", "★ 피 묻은 반지", "★ 찢긴 편지"], hint: '기숙사 방마다 식량과 구급용품이 남아 있다.' },
  { id: 'marsh', name: '습지', x: 105, y: 152, edges: ['west_coast', 'tomb', 'greenhouse'], pool: ["해독제", "복합 해독 캡슐", "붕대", "단검", "독단검", "야생 열매", "★ 지뢰", "★ 바람총"], hint: '습지는 발이 빠지고 중독 위험이 있으니 해독제를 챙기자.' },
  { id: 'greenhouse', name: '온실', x: 174, y: 146, edges: ['forest', 'marsh', 'downtown', 'ruins'], pool: ["사과", "야생 열매", "허브 연고", "해독제", "가위", "원예용 가위", "★ 구급 상자", "★ 피 묻은 반지"], hint: '온실엔 식량과 천연 치료제가 잘 나온다.' },
  { id: 'downtown', name: '상점가', x: 246, y: 144, edges: ['old_school', 'dorm', 'greenhouse', 'clinic', 'reservoir', 'shrine'], pool: ["빵", "멜론빵", "초콜릿", "주먹밥", "도시락 세트", "캔커피", "단검", "에너지 드링크", "손전등", "★ 배낭", "★ 피 묻은 반지"], hint: '상점가는 식량과 보급품이 풍부하지만 사람이 많다.' },
  { id: 'clinic', name: '진료소', x: 306, y: 152, edges: ['downtown', 'power'], pool: ["반창고", "소독약", "붕대", "지혈 거즈", "해독제", "복합 해독 캡슐", "진통제", "부목", "가위", "고농축 영양 링거", "★ 구급 상자", "★ 응급 수혈팩", "★ 만능 구급 키트", "★ 군용 외상 응급팩", "★ 생체 재생 앰플"], hint: '진료소는 각종 전문 의약품과 치료 도구의 핵심 거점이다.' },
  { id: 'power', name: '발전소', x: 374, y: 132, edges: ['pier', 'clinic', 'lab'], pool: ["단검", "쇠파이프", "녹슨 쇠파이프", "곡괭이", "장도리 망치", "숫돌", "손전등", "손전등", "★ 지뢰", "★ 소방도끼", "★ 고압 테이저건"], hint: '발전소 주변엔 공구와 손전등, 전기 장비가 있다.' },
  { id: 'tomb', name: '묘지', x: 76, y: 186, edges: ['marsh', 'pine_forest'], pool: ["해독제", "붕대", "단검", "곡괭이", "숫돌", "손전등", "★ 일본도 모형", "★ 피 묻은 반지", "★ 찢긴 편지"], hint: '묘지엔 기묘한 약품과 낡은 날붙이가 남는다.' },
  { id: 'ruins', name: '폐공장', x: 162, y: 184, edges: ['greenhouse', 'pine_forest', 'reservoir'], pool: ["단검", "쇠파이프", "녹슨 쇠파이프", "장도리 망치", "곡괭이", "부목", "★ 지뢰", "숫돌", "방탄 헬멧", "★ 방탄 조끼", "★ 군용 외상 응급팩"], hint: '폐공장엔 무기와 방어구, 거친 물자가 많다.' },
  { id: 'reservoir', name: '저수지', x: 222, y: 174, edges: ['downtown', 'ruins', 'shrine', 'south_coast'], pool: ["빵", "주먹밥", "생수", "붕대", "해독제", "★ 낚싯대", "★ 화살 묶음"], hint: '저수지 근처에선 식량과 치료 물자를 줍기 쉽다.' },
  { id: 'shrine', name: '신사', x: 282, y: 182, edges: ['downtown', 'reservoir', 'warehouse'], pool: ["반창고", "붕대", "허브 연고", "우산", "죽창", "★ 목검", "★ 일본도 모형", "★ 구급 상자", "★ 피 묻은 반지", "★ 찢긴 편지"], hint: '신사 경내엔 구급 물자와 정갈한 물건이 있다.' },
  { id: 'lab', name: '연구소', x: 356, y: 180, edges: ['power', 'warehouse'], pool: ["해독제", "복합 해독 캡슐", "진통제", "에너지 드링크", "고농축 영양 링거", "★ 연막탄", "★ 구급 상자", "★ 만능 구급 키트", "★ 생체 재생 앰플", "★ 고압 테이저건", "★ 석궁", "★ 방탄 조끼"], hint: '연구실엔 특수 약품과 첨단 장비가 섞여 있다.' },
  { id: 'pine_forest', name: '잣나무숲', x: 118, y: 214, edges: ['tomb', 'ruins', 'fishing_village'], pool: ["사냥 활", "새총", "죽창", "야생 열매", "사과", "★ 화살 묶음", "★ 석궁"], hint: '잣나무숲은 활과 창, 식량을 찾기 좋다.' },
  { id: 'fishing_village', name: '어촌', x: 164, y: 216, edges: ['pine_forest', 'south_coast'], pool: ["주먹밥", "도시락 세트", "식칼", "낫", "붕대", "★ 낚싯대"], hint: '어촌엔 건어물·주먹밥과 칼류가 종종 나온다.' },
  { id: 'south_coast', name: '남쪽 해변', x: 224, y: 216, edges: ['reservoir', 'fishing_village', 'warehouse'], pool: ["빵", "사과", "생수", "우산", "붕대", "손전등", "★ 낚싯대", "★ 쌍안경"], hint: '남쪽 해변은 시야가 트여 있어 움직이기 편하다.' },
  { id: 'warehouse', name: '창고', x: 318, y: 210, edges: ['shrine', 'lab', 'south_coast'], pool: ["빵", "주먹밥", "도시락 세트", "단검", "낫", "★ 지뢰", "★ 연막탄", "방탄 헬멧", "★ 배낭", "★ 비상 전투식량", "★ 소방도끼", "★ 군용 외상 응급팩", "★ 찢긴 편지"], hint: '창고엔 각종 보급품과 전투 물자가 가득 쌓여 있다.' }
];

const LOOT_ITEMS = [
  { name: "우산", type: "weapon", atk: 3, kind: "근접", dura: 6, maxDura: 6, rare: false, desc: "공격력 3 (근접) · 내구 6/6" },
  { name: "대걸레", type: "weapon", atk: 3, kind: "근접", dura: 5, maxDura: 5, rare: false, desc: "공격력 3 (근접) · 내구 5/5" },
  { name: "리코더", type: "weapon", atk: 2, kind: "근접", dura: 4, maxDura: 4, rare: false, desc: "공격력 2 (근접) · 내구 4/4" },
  { name: "국어사전", type: "weapon", atk: 3, kind: "근접", dura: 7, maxDura: 7, rare: false, desc: "공격력 3 (근접) · 내구 7/7" },
  { name: "프라이팬", type: "weapon", atk: 4, kind: "근접", statusEffect: "부상", statusChance: 0.3, dura: 8, maxDura: 8, rare: false, desc: "공격력 4 (근접) · 30% 부상 · 내구 8/8" },
  { name: "쇠파이프", type: "weapon", atk: 5, kind: "근접", statusEffect: "부상", statusChance: 0.35, dura: 5, maxDura: 5, rare: false, desc: "공격력 5 (근접) · 35% 부상 · 내구 5/5" },
  { name: "녹슨 쇠파이프", type: "weapon", atk: 5, kind: "근접", statusEffect: "중독", statusChance: 0.42, dura: 4, maxDura: 4, rare: false, desc: "공격력 5 (근접) · 42% 중독 · 내구 4/4" },
  { name: "장도리 망치", type: "weapon", atk: 6, kind: "근접", statusEffect: "부상", statusChance: 0.45, dura: 6, maxDura: 6, rare: false, desc: "공격력 6 (근접) · 45% 부상 · 내구 6/6" },
  { name: "야구배트", type: "weapon", atk: 5, kind: "근접", statusEffect: "부상", statusChance: 0.35, dura: 6, maxDura: 6, rare: false, desc: "공격력 5 (근접) · 35% 부상 · 내구 6/6" },
  { name: "곡괭이", type: "weapon", atk: 5, kind: "근접", statusEffect: "출혈", statusChance: 0.35, dura: 10, maxDura: 10, rare: false, desc: "공격력 5 (근접) · 35% 출혈 · 내구 10/10" },
  { name: "죽창", type: "weapon", atk: 5, kind: "근접", statusEffect: "출혈", statusChance: 0.4, dura: 4, maxDura: 4, rare: false, desc: "공격력 5 (근접) · 40% 출혈 · 내구 4/4" },
  { name: "★ 목검", type: "weapon", atk: 6, kind: "근접", statusEffect: "부상", statusChance: 0.4, dura: 8, maxDura: 8, rare: true, desc: "★ 희귀 · 공격력 6 (근접) · 40% 부상 · 내구 8/8" },
  { name: "★ 소방도끼", type: "weapon", atk: 7, kind: "근접", statusEffect: "출혈", statusChance: 0.5, dura: 6, maxDura: 6, rare: true, desc: "★ 희귀 · 공격력 7 (근접) · 50% 출혈 · 내구 6/6" },
  { name: "★ 고압 테이저건", type: "weapon", atk: 6, kind: "근접", statusEffect: "피로", statusChance: 0.65, dura: 5, maxDura: 5, rare: true, desc: "★ 희귀 · 공격력 6 (근접) · 65% 피로 · 내구 5/5" },
  { name: "커터칼", type: "weapon", atk: 4, kind: "날붙이", statusEffect: "출혈", statusChance: 0.38, dura: 6, maxDura: 6, rare: false, desc: "공격력 4 (날붙이) · 38% 출혈 · 내구 6/6" },
  { name: "가위", type: "weapon", atk: 4, kind: "날붙이", dura: 6, maxDura: 6, rare: false, desc: "공격력 4 (날붙이) · 내구 6/6" },
  { name: "원예용 가위", type: "weapon", atk: 5, kind: "날붙이", statusEffect: "출혈", statusChance: 0.45, dura: 6, maxDura: 6, rare: false, desc: "공격력 5 (날붙이) · 45% 출혈 · 내구 6/6" },
  { name: "제도용 컴퍼스", type: "weapon", atk: 3, kind: "날붙이", dura: 5, maxDura: 5, rare: false, desc: "공격력 3 (날붙이) · 내구 5/5" },
  { name: "단검", type: "weapon", atk: 5, kind: "날붙이", statusEffect: "출혈", statusChance: 0.45, dura: 8, maxDura: 8, rare: false, desc: "공격력 5 (날붙이) · 45% 출혈 · 내구 8/8" },
  { name: "독단검", type: "weapon", atk: 5, kind: "날붙이", statusEffect: "중독", statusChance: 0.55, dura: 6, maxDura: 6, rare: false, desc: "공격력 5 (날붙이) · 55% 중독 · 내구 6/6" },
  { name: "식칼", type: "weapon", atk: 6, kind: "날붙이", statusEffect: "출혈", statusChance: 0.48, dura: 6, maxDura: 6, rare: false, desc: "공격력 6 (날붙이) · 48% 출혈 · 내구 6/6" },
  { name: "낫", type: "weapon", atk: 6, kind: "날붙이", statusEffect: "출혈", statusChance: 0.5, dura: 7, maxDura: 7, rare: false, desc: "공격력 6 (날붙이) · 50% 출혈 · 내구 7/7" },
  { name: "★ 일본도 모형", type: "weapon", atk: 8, kind: "날붙이", statusEffect: "출혈", statusChance: 0.6, dura: 6, maxDura: 6, rare: true, desc: "★ 희귀 · 공격력 8 (날붙이) · 60% 출혈 · 내구 6/6" },
  { name: "돌멩이", type: "weapon", atk: 2, kind: "원거리", dura: 3, maxDura: 3, rare: false, desc: "공격력 2 (원거리) · 3회 사용" },
  { name: "새총", type: "weapon", atk: 4, kind: "원거리", dura: 8, maxDura: 8, rare: false, desc: "공격력 4 (원거리) · 내구 8/8" },
  { name: "사냥 활", type: "weapon", atk: 6, kind: "원거리", statusEffect: "출혈", statusChance: 0.35, dura: 7, maxDura: 7, rare: false, desc: "공격력 6 (원거리) · 35% 출혈 · 내구 7/7" },
  { name: "★ 바람총", type: "weapon", atk: 6, kind: "원거리", statusEffect: "중독", statusChance: 0.65, dura: 5, maxDura: 5, rare: true, desc: "★ 희귀 · 공격력 6 (원거리) · 65% 중독 · 내구 5/5" },
  { name: "★ 조명탄", type: "weapon", atk: 7, kind: "원거리", statusEffect: "부상", statusChance: 0.55, dura: 2, maxDura: 2, rare: true, desc: "★ 희귀 · 공격력 7 (원거리) · 55% 부상 · 2회" },
  { name: "★ 석궁", type: "weapon", atk: 8, kind: "원거리", statusEffect: "출혈", statusChance: 0.55, dura: 5, maxDura: 5, rare: true, desc: "★ 희귀 · 공격력 8 (원거리) · 55% 출혈 · 내구 5/5" },
  { name: "★ 화살 묶음", type: "repair", val: 5, rare: true, desc: "★ 희귀 · 장착 무기 내구 +5 보충" },
  { name: "숫돌", type: "repair", val: 3, rare: false, desc: "장착 무기 내구 +3 수리" },
  { name: "펜싱 마스크", type: "armor", shield: 2, rare: false, desc: "착용 시 피격 피해 경감 (보호 2)" },
  { name: "방탄 헬멧", type: "armor", shield: 3, rare: false, desc: "착용 시 피격 피해 경감 (보호 3)" },
  { name: "★ 방탄 조끼", type: "armor", shield: 4, rare: true, desc: "★ 희귀 · 착용 시 피격 피해 경감 (보호 4)" },
  { name: "반창고", type: "heal", val: 3, cures: [], rare: false, desc: "HP +3 · 가벼운 상처 회복" },
  { name: "소독약", type: "heal", val: 4, cures: ["출혈"], rare: false, desc: "HP +4 · 출혈 치료" },
  { name: "붕대", type: "heal", val: 5, cures: ["출혈"], rare: false, desc: "HP +5 · 출혈 치료" },
  { name: "지혈 거즈", type: "heal", val: 6, cures: ["출혈"], rare: false, desc: "HP +6 · 출혈 즉시 지혈" },
  { name: "해독제", type: "heal", val: 4, cures: ["중독"], rare: false, desc: "HP +4 · 중독 치료" },
  { name: "복합 해독 캡슐", type: "heal", val: 6, cures: ["중독", "피로"], rare: false, desc: "HP +6 · 중독 및 피로 해독" },
  { name: "진통제", type: "heal", val: 5, cures: ["부상"], rare: false, desc: "HP +5 · 부상 치료" },
  { name: "부목", type: "heal", val: 6, cures: ["부상"], rare: false, desc: "HP +6 · 골절/부상 고정 치료" },
  { name: "허브 연고", type: "heal", val: 5, cures: ["출혈", "중독"], rare: false, desc: "HP +5 · 출혈 및 가벼운 중독 완화" },
  { name: "에너지 드링크", type: "heal", val: 2, cures: ["피로"], rare: false, desc: "HP +2 · 피로 즉시 해제" },
  { name: "캔커피", type: "heal", val: 2, cures: ["피로"], rare: false, desc: "HP +2 · 각성 효과로 피로 해제" },
  { name: "핫팩", type: "heal", val: 3, cures: ["피로", "부상"], rare: false, desc: "HP +3 · 체온 유지로 피로·부상 완화" },
  { name: "고농축 영양 링거", type: "heal", val: 8, cures: ["피로", "굶주림"], rare: false, desc: "HP +8 · 피로 및 굶주림 완화" },
  { name: "★ 구급 상자", type: "heal", val: 9, cures: ["출혈", "중독", "부상"], rare: true, desc: "★ 희귀 · HP +9 · 출혈/중독/부상 치료" },
  { name: "★ 응급 수혈팩", type: "heal", val: 11, cures: ["출혈", "피로"], rare: true, desc: "★ 희귀 · HP +11 · 심각한 출혈 및 피로 회복" },
  { name: "★ 군용 외상 응급팩", type: "heal", val: 12, cures: ["출혈", "부상"], rare: true, desc: "★ 희귀 · HP +12 · 출혈/부상 전문 치료" },
  { name: "★ 만능 구급 키트", type: "heal", val: 18, cures: ["출혈", "중독", "부상", "피로"], rare: true, desc: "★ 희귀 · HP +18 (전량 회복) · 모든 상태이상 치료" },
  { name: "★ 생체 재생 앰플", type: "heal", val: 18, cures: ["출혈", "중독", "부상", "피로", "굶주림"], rare: true, desc: "★ 희귀 · HP +18 (전량 회복) · 모든 상태이상 해제" },
  { name: "사과", type: "food", val: 16, rare: false, desc: "허기 +16" },
  { name: "야생 열매", type: "food", val: 15, rare: false, desc: "허기 +15" },
  { name: "생수", type: "food", val: 14, rare: false, desc: "허기 +14 · 갈증 해소" },
  { name: "초콜릿", type: "food", val: 18, rare: false, desc: "허기 +18" },
  { name: "컵라면", type: "food", val: 24, rare: false, desc: "허기 +24" },
  { name: "멜론빵", type: "food", val: 26, rare: false, desc: "허기 +26" },
  { name: "빵", type: "food", val: 28, rare: false, desc: "허기 +28 · 굶주림 완화" },
  { name: "주먹밥", type: "food", val: 32, rare: false, desc: "허기 +32" },
  { name: "도시락 세트", type: "food", val: 38, rare: false, desc: "허기 +38 · 든든한 한 끼" },
  { name: "★ 비상 전투식량", type: "food", val: 45, rare: true, desc: "★ 희귀 · 허기 +45 · 굶주림/피로 완화" },
  { name: "손전등", type: "gear", rare: false, desc: "밤 시간대 탐색 가능 · 야간 시야 확보" },
  { name: "★ 연막탄", type: "smoke", rare: true, desc: "★ 희귀 · 전투 중 사용 시 동료/연인과 함께 100% 즉시 도주" },
  { name: "★ 배낭", type: "bag_expand", addSlots: 2, rare: true, desc: "★ 희귀 · 가방 최대 칸 +2 확장" },
  { name: "★ 지뢰", type: "mine", dmg: 3, rare: true, desc: "★ 희귀 · 설치 시 구역 매설 (본인·동료 제외 밟으면 HP -3)" },
  { name: "★ 낚싯대", type: "fishing", uses: 5, rare: true, desc: "★ 희귀 · 해변/선착장/저수지/어촌에서 낚시 (5회)" },
  { name: "★ 쌍안경", type: "binocular", rare: true, desc: "★ 희귀 · 인접 구역 생존자 위치 정찰" },
  { name: "호신용 스프레이", type: "spray", uses: 2, rare: false, desc: "전투 중 사용 시 도주 성공률 +45% (2회)" },
  { name: "★ 호소문", type: "persuade", uses: 2, rare: true, desc: "★ 희귀 · 전투 중 사용 시 설득 성공률 +40% (2회)" },
  { name: "수제 방패", type: "armor", shield: 3, rare: false, desc: "착용 시 피격 피해 경감 (보호 3)" },
  { name: "비상 무전기", type: "radio", uses: 2, rare: false, desc: "섬 전체 구역별 생존자 분포 스캔 (2회)" },
  { name: "고열량 초코바", type: "food", val: 22, cures: ["피로"], rare: false, desc: "허기 +22 · 피로 즉시 해제" },
  { name: "생선회", type: "food", val: 24, hpVal: 2, rare: false, desc: "허기 +24 · HP +2 · 갓 잡은 신선한 활어 회" },
  { name: "말린 생선", type: "food", val: 20, rare: false, desc: "허기 +20 · 짭짤한 건어물" },
  { name: "소라·조개 꾸러미", type: "food", val: 16, rare: false, desc: "허기 +16 · 갯바위에서 딴 해산물" },
  { name: "★ 피 묻은 반지", type: "break_ring", rare: true, desc: "★ 희귀 · 연인식 전용: 사용 시 연인 동의 없이 즉시 일방 파기" },
  { name: "★ 찢긴 편지", type: "break_letter", rare: true, desc: "★ 희귀 · 성인식 전용: 사용 시 동맹 동의 없이 즉시 일방 파기" },
  { name: "★ 선박 배터리", type: "escape_part", escapeGroup: "boat", rare: true, desc: "★ 희귀 · 낡은 소형 선박용 축전지" },
  { name: "★ 보트 연료통", type: "escape_part", escapeGroup: "boat", rare: true, desc: "★ 희귀 · 기름 냄새가 배어 있는 금속 연료통" },
  { name: "★ 전파 교란기", type: "escape_part", escapeGroup: "boat", rare: true, desc: "★ 희귀 · 짧은 주파수를 흩트리는 소형 장치" },
  { name: "★ 보안 키카드", type: "escape_part", escapeGroup: "hack", rare: true, desc: "★ 희귀 · 시설 출입용 마그네틱 카드" },
  { name: "★ 방송실 암호 메모", type: "escape_part", escapeGroup: "hack", rare: true, desc: "★ 희귀 · 숫자와 기호가 빼곡히 적힌 찢긴 메모" }
];

// 2일차 밤 긴급 보급 상자 전용 아이템 (성능은 우수하되 밸런스를 해치지 않는 전술 장비)
const SUPPLY_CRATE_ITEMS = [
  { name: "★ 전술 단검", type: "weapon", atk: 6, kind: "날붙이", dura: 8, maxDura: 8, rare: true, statusEffect: "출혈", statusChance: 0.38, desc: "★ 보급 · 공격력 6 (날붙이) · 38% 출혈 · 내구 8/8" },
  { name: "★ 컴포지트 보우", type: "weapon", atk: 6, kind: "원거리", dura: 8, maxDura: 8, rare: true, statusEffect: "부상", statusChance: 0.30, desc: "★ 보급 · 공격력 6 (원거리) · 30% 부상 · 내구 8/8" },
  { name: "★ 케블라 경량 조끼", type: "armor", shield: 3, rare: true, desc: "★ 보급 · 착용 시 전투 피격 3회 방어 (피해 -2)" },
  { name: "★ 야전 구급 팩", type: "heal", val: 7, cures: ["출혈", "부상", "중독"], rare: true, desc: "★ 보급 · HP +7 · 출혈/부상/중독 즉시 해제" },
  { name: "★ 군용 에너지 젤", type: "food", val: 35, hpVal: 2, cures: ["피로", "굶주림"], rare: true, desc: "★ 보급 · 허기 +35 · HP +2 · 피로/굶주림 해제" },
  { name: "★ 섬광 연막탄", type: "smoke", uses: 2, rare: true, desc: "★ 보급 · 전투 중 사용 시 동료/연인과 함께 즉시 도주 성공 (2회)" }
];

// 칭호 도감 (공개 24종 + 히든 26종 = 총 50종 · 히든 미획득 시 이름만 공개하고 조건은 ????)
const TITLE_CATALOG = [
  // 공개 칭호 (77종)
  // 1) 모드 우승 & 상위권
  { id: 'first_survivor',     name: '최후의 생존자',       hidden: false, desc: '성인식 모드에서 1위 우승 달성' },
  { id: 'lover_pair_win',     name: '비익련리',            hidden: false, desc: '연인식 모드에서 최후의 연인 공동 우승 달성' },
  { id: 'infection_dawn_win', name: '격리 해제',           hidden: false, desc: '감염식 모드에서 구조선 귀환 또는 감염자 전원 소탕 승리' },
  { id: 'infection_apex',     name: '붉은 밤의 지배자',    hidden: false, desc: '감염식 모드에서 감염자 진영으로 섬 장악 승리' },
  { id: 'lone_wolf',          name: '고독한 늑대',         hidden: false, desc: '동료 영입 없이 단독으로 최종 우승 달성' },
  { id: 'top_three',          name: '최후의 문턱',         hidden: false, desc: '최종 순위 3위 이내 달성' },
  { id: 'adult_win_3',        name: '성인의 증명',         hidden: false, desc: '성인식 모드 누적 우승 3회 달성' },
  { id: 'lover_win_3',        name: '영원한 연인',         hidden: false, desc: '연인식 모드 누적 우승 3회 달성' },
  // 2) 누적 참여 & 누적 우승
  { id: 'play_1',             name: '첫 발걸음',           hidden: false, desc: '시뮬레이션 첫 1회 참여' },
  { id: 'play_3',             name: '섬에 익숙한 자',      hidden: false, desc: '누적 시뮬레이션 3회 이상 참여' },
  { id: 'chronicler',         name: '섬의 기록자',         hidden: false, desc: '누적 시뮬레이션 5회 이상 참여' },
  { id: 'veteran',            name: '백전노장',            hidden: false, desc: '누적 시뮬레이션 10회 이상 참여' },
  { id: 'play_20',            name: '되풀이되는 실험',     hidden: false, desc: '누적 시뮬레이션 20회 이상 참여' },
  { id: 'play_30',            name: '섬의 단골손님',       hidden: false, desc: '누적 시뮬레이션 30회 이상 참여' },
  { id: 'play_50',            name: '오십 번의 계절',      hidden: false, desc: '누적 시뮬레이션 50회 이상 참여' },
  { id: 'play_75',            name: '끝없는 윤회',         hidden: false, desc: '누적 시뮬레이션 75회 이상 참여' },
  { id: 'play_100',           name: '백 번의 연인식',      hidden: false, desc: '누적 시뮬레이션 100회 이상 참여' },
  { id: 'win_2',              name: '재현된 승리',         hidden: false, desc: '누적 1위 우승 2회 달성' },
  { id: 'win_3',              name: '섬의 강자',           hidden: false, desc: '누적 1위 우승 3회 달성' },
  { id: 'win_streak_5',       name: '전설의 실험체',       hidden: false, desc: '누적 1위 우승 5회 달성' },
  { id: 'win_10',             name: '절대자의 왕관',       hidden: false, desc: '누적 1위 우승 10회 달성' },
  { id: 'win_20',             name: '신화가 된 실험체',    hidden: false, desc: '누적 1위 우승 20회 달성' },
  { id: 'win_50',             name: '섬의 지배자',         hidden: false, desc: '누적 1위 우승 50회 달성' },
  { id: 'top3_10',            name: '꾸준한 생존본능',     hidden: false, desc: '누적 TOP 3 진입 10회 달성' },
  { id: 'top5_20',            name: '질긴 생명력',         hidden: false, desc: '누적 TOP 5 진입 20회 달성' },
  // 3) 전투 & 무장
  { id: 'first_blood',        name: '첫 번째 피',          hidden: false, desc: '한 게임에서 처음으로 상대 1명 이상 직접 처치' },
  { id: 'kill_2',             name: '두 번째 손길',        hidden: false, desc: '한 게임에서 2명 이상 직접 처치' },
  { id: 'blood_class',        name: '피의 교실',           hidden: false, desc: '한 게임에서 4명 이상 직접 처치' },
  { id: 'island_predator',    name: '섬의 포식자',         hidden: false, desc: '한 게임에서 7명 이상 직접 처치' },
  { id: 'kill_10',            name: '학살의 밤',           hidden: false, desc: '한 게임에서 10명 이상 직접 처치' },
  { id: 'red_graduation',     name: '붉은 졸업식',         hidden: false, desc: '5명 이상 직접 처치한 뒤 단독 최종 우승 달성' },
  { id: 'iron_wall',          name: '강철의 방패',         hidden: false, desc: '한 게임에서 5회 이상 교전을 치르고 최종 우승 달성' },
  { id: 'brawler_8',          name: '싸움꾼',              hidden: false, desc: '한 게임에서 교전 8회 이상 치르기' },
  { id: 'sniper',             name: '명사수',              hidden: false, desc: '한 게임에서 원거리 무기로 2명 이상 처치' },
  { id: 'night_stalker',      name: '어둠의 사냥꾼',       hidden: false, desc: '야간 시간대(18:00~05:59)에 2명 이상 직접 처치' },
  { id: 'one_vs_many',        name: '일당백의 증명',       hidden: false, desc: '1대2 이상 다인 전투에서 도주 없이 격파 승리' },
  { id: 'mine_master',        name: '함정 마스터',         hidden: false, desc: '매설한 지뢰로 1명 이상 처치' },
  { id: 'counter_strike',     name: '반격의 일격',         hidden: false, desc: '피격 이후 역전 처치 또는 검도부 반격 처치 달성' },
  { id: 'status_killer',      name: '피의 낙인',           hidden: false, desc: '출혈·중독·부상 등 상태이상 부여 무기로 처치' },
  { id: 'broken_blade',       name: '부러진 검',           hidden: false, desc: '전투 중 장착 무기 내구도 완전 파손 경험' },
  { id: 'armored_victor',     name: '철벽의 무장',         hidden: false, desc: '방어구(보호)를 착용한 상태로 최종 우승 달성' },
  { id: 'ambush_survivor',    name: '기습 생존자',         hidden: false, desc: '야간 기습 또는 시비 걸기 전투에서 승리' },
  // 4) 탐색 · 파밍 · 생존
  { id: 'day2_dawn',          name: '첫날밤을 넘긴 자',    hidden: false, desc: '2일차 아침(06:00)까지 생존' },
  { id: 'dawn_watcher',       name: '새벽을 본 자',        hidden: false, desc: '3일차 아침(06:00)까지 생존' },
  { id: 'day4_dawn',          name: '사흘의 끝',           hidden: false, desc: '4일차 아침(06:00)까지 생존' },
  { id: 'search_5',           name: '초보 수색대',         hidden: false, desc: '한 게임에서 구역 탐색 5회 이상 수행' },
  { id: 'treasure_seeker',    name: '섬의 탐색가',         hidden: false, desc: '한 게임에서 구역 탐색 15회 이상 수행' },
  { id: 'search_30',          name: '샅샅이 뒤진자',       hidden: false, desc: '한 게임에서 구역 탐색 30회 이상 수행' },
  { id: 'hoarder_15',         name: '보부상',              hidden: false, desc: '한 게임에서 아이템 15개 이상 획득' },
  { id: 'field_medic',        name: '야전 의무관',         hidden: false, desc: '한 게임에서 아이템 사용 8회 이상 수행' },
  { id: 'master_user_15',     name: '만능 생존가',         hidden: false, desc: '한 게임에서 아이템 사용 15회 이상 수행' },
  { id: 'supply_hunter',      name: '하늘의 선물',         hidden: false, desc: '2일차 밤 긴급 보급 상자 개봉 성공' },
  { id: 'angler',             name: '강태공',              hidden: false, desc: '한 게임에서 낚시 3회 이상 성공' },
  { id: 'sea_master',         name: '바다의 주인',         hidden: false, desc: '한 게임에서 낚시 6회 이상 성공' },
  { id: 'night_watch',        name: '밤의 파수꾼',         hidden: false, desc: '불침번 경계로 야간 기습 방어 성공' },
  { id: 'wanderer',           name: '발이 부르트도록',     hidden: false, desc: '한 게임에서 구역 이동 18회 이상 달성' },
  { id: 'island_tour',        name: '섬 일주',             hidden: false, desc: '한 게임에서 구역 이동 30회 이상 달성' },
  { id: 'escape_artist',      name: '도주의 달인',         hidden: false, desc: '전투 도주 5회 이상 성공 후 최종 5위 이내 진입' },
  // 5) 교류 · 동료 · 감염식 활동
  { id: 'first_talk',         name: '처음 건넨 말',        hidden: false, desc: '한 게임에서 첫 교류(대화/선물) 성공' },
  { id: 'first_ally',         name: '함께 걷는 길',        hidden: false, desc: '한 게임에서 동료 또는 연인 영입 성공' },
  { id: 'silver_tongue',      name: '세 치 혀',            hidden: false, desc: '전투 중 설득으로 교전 종결 성공' },
  { id: 'eternal_vow',        name: '영원한 서약',         hidden: false, desc: 'NPC 호감도 ♥5(만렙) 달성' },
  { id: 'perfect_trust',      name: '완벽한 신뢰',         hidden: false, desc: '호감도 ♥5 동료·연인과 함께 최종 우승 달성' },
  { id: 'loyal_bond',         name: '끝없는 신뢰',         hidden: false, desc: '동료·연인과 함께 2일차 밤(18:00) 이후까지 생존' },
  { id: 'savior',             name: '구원자',              hidden: false, desc: '한 게임에서 구출 개입 2회 이상 수행' },
  { id: 'devotion',           name: '헌신의 손길',         hidden: false, desc: '동료·연인에게 먹여주기 또는 치료 3회 이상 수행' },
  { id: 'generous_giver',     name: '아낌없이 주는 나무',  hidden: false, desc: '한 게임에서 선물/건네주기 5회 이상 수행' },
  { id: 'social_butterfly',   name: '섬의 마당발',         hidden: false, desc: '서로 다른 6명 이상과 교류하고 총 교류 15회 이상 달성' },
  { id: 'dna_detective',      name: '진실의 감별사',       hidden: false, desc: '감염식에서 DNA 추출 키트로 바이러스 보균 여부 감별' },
  { id: 'fortress_builder',   name: '철통 봉쇄',           hidden: false, desc: '감염식에서 한 게임에 바리케이드 3회 이상 구축' },
  { id: 'midnight_hunter',    name: '한밤의 포식자',       hidden: false, desc: '감염자로 한 게임에서 3명 이상 사냥(물기) 성공' },
  // 6) 예능 · 성향 · 수집 · NPC · 누적 공개 칭호 (36종)
  { id: 'wasteful_healer',    name: '낭비벽',              hidden: false, desc: `HP가 가득 찬(${MAX_HP}/${MAX_HP}) 상태에서 회복 아이템 4회 이상 사용` },
  { id: 'full_belly_pig',     name: '배부른 돼지',         hidden: false, desc: '허기가 가득(100)인데도 음식을 5회 이상 먹음' },
  { id: 'chatty_ghost',       name: '말 많은 유령',        hidden: false, desc: '사망 후 유령 채팅을 20회 이상 입력' },
  { id: 'sleepyhead',         name: '잠꾸러기',            hidden: false, desc: '한 게임에서 누적 수면 12시간 이상 달성' },
  { id: 'pack_mule',          name: '짐꾼',                hidden: false, desc: '가방이 가득 찬 상태로 구역 이동 15회 이상' },
  { id: 'hikikomori',         name: '히키코모리',          hidden: false, desc: '시작 구역에서 단 한 번도 이동하지 않고 2일차 아침까지 생존' },
  { id: 'human_shield',       name: '인간 방패',           hidden: false, desc: '한 게임에서 받은 누적 피해 25 이상으로 최종 5위 이내' },
  { id: 'dark_fumbler',       name: '어둠 속의 삽질',      hidden: false, desc: '손전등 없이 밤에 탐색 시도 5회 이상' },
  { id: 'chatterbox_50',      name: '수다쟁이',            hidden: false, desc: '한 게임에서 대화 50회 이상' },
  { id: 'sealed_right_arm',   name: '봉인된 오른팔',       hidden: false, desc: '부상 또는 출혈 상태에서 상대를 직접 처치' },
  { id: 'final_opponent',     name: '마지막 상대',         hidden: false, desc: '최후의 2인 결투에서 패배(최종 2위)' },
  { id: 'tourist_12',         name: '관광객',              hidden: false, desc: '한 게임에서 서로 다른 구역 12곳 이상 방문' },
  { id: 'weapon_collector',   name: '무기 수집가',         hidden: false, desc: '한 게임에서 서로 다른 무기 6종 이상 획득' },
  { id: 'treasure_hunter_4',  name: '보물 사냥꾼',         hidden: false, desc: '한 게임에서 ★ 희귀 아이템 4개 이상 발견' },
  { id: 'trap_artisan',       name: '덫 장인',             hidden: false, desc: '한 게임에서 지뢰 3개 이상 매설' },
  { id: 'old_boot',           name: '낡은 장화',           hidden: false, desc: '낚시로 낡은 장화를 건져 올림' },
  { id: 'first_mover_4',      name: '선제공격자',          hidden: false, desc: '한 게임에서 먼저 싸움을 건 횟수 4회 이상' },
  { id: 'pacifist_top5',      name: '평화주의자',          hidden: false, desc: '처치 0명 · 선제공격 0회로 최종 5위 이내 진입' },
  { id: 'shadow_top8',        name: '그림자',              hidden: false, desc: '교전 1회 이하로 최종 8위 이내 진입' },
  { id: 'lone_top5',          name: '독고다이',            hidden: false, desc: '동료 영입 없이 최종 5위 이내 진입' },
  { id: 'feed_the_enemy',     name: '원수에게 밥을',       hidden: false, desc: '나를 공격했던 상대에게 음식을 선물' },
  { id: 'negotiator_8',       name: '협상가',              hidden: false, desc: '설득 2회 이상 성공 또는 교류 10회 이상 달성' },
  { id: 'philanthropist_8',   name: '자선가',              hidden: false, desc: '한 게임에서 물건 선물·건네주기 8회 이상' },
  { id: 'shared_meal_3',      name: '따뜻한 식탁',         hidden: false, desc: '동료·연인과 음식 나눠먹기 3회 이상 수행' },
  { id: 'npc_shizuka_duel',   name: '정면승부',            hidden: false, desc: '검도부 미나모토 시즈카를 직접 처치' },
  { id: 'npc_hinata_chef',    name: '지는 놈은 밥도 없다', hidden: false, desc: '요리부 타치바나 히나타를 직접 처치' },
  { id: 'npc_riko_bond',      name: '보건실 단골',         hidden: false, desc: '보건부 아마미야 리코와 호감도 ♥5 달성' },
  { id: 'npc_yuki_race',      name: '트랙 위의 승부',      hidden: false, desc: '육상부 키지마 유키를 직접 처치' },
  { id: 'npc_ren_archer',     name: '과녁 너머의 승부',    hidden: false, desc: '궁도부 쿠로사와 렌을 직접 처치' },
  { id: 'npc_soma_stage',     name: '주연 교체',           hidden: false, desc: '연극부 카미야 소마를 직접 처치' },
  { id: 'npc_mio_encore',     name: '박수 없는 퇴장',      hidden: false, desc: '음악부 사쿠라바 미오를 직접 처치' },
  { id: 'npc_akari_stars',    name: '별빛의 수호자',       hidden: false, desc: '천문부 호시노 아카리와 호감도 ♥5 달성' },
  { id: 'cum_death_30',       name: '불굴의 실험체',       hidden: false, desc: '누적 사망 30회 달성' },
  { id: 'cum_play_200',       name: '영원한 수험생',       hidden: false, desc: '누적 시뮬레이션 200회 이상 참여' },
  { id: 'cum_kill_50',        name: '피의 기록',           hidden: false, desc: '누적 처치 50명 달성' },
  { id: 'cum_kill_200',       name: '섬의 사신',           hidden: false, desc: '누적 처치 200명 달성' },
  // 히든 칭호 (43종 — 미획득 시 조건 ????)
  { id: 'infection_vaccine_win', name: '★ 백신의 구원자',  hidden: true,  desc: '감염식 모드에서 백신 완성 및 구조 헬기 탈출 승리' },
  { id: 'infection_mvp',      name: '★ 역병의 종결자',     hidden: true,  desc: '감염식 모드에서 최다 토벌·사냥 또는 직접 백신 호출로 1위(MVP) 달성' },
  { id: 'vaccine_maker',      name: '★ 백신 연구원',       hidden: true,  desc: '감염식 모드에서 백신 제조(70%) 성공' },
  { id: 'pain_is_youth',      name: '★ 아프니까 청춘이다', hidden: true,  desc: '한 게임에서 상태이상 4회 이상 걸리고도 최종 우승 달성' },
  { id: 'miracle_recovery',   name: '★ 기사회생',          hidden: true,  desc: '굶주림 상태로 6시간 이상 버틴 뒤 최종 우승 달성' },
  { id: 'dark_judge',         name: '★ 칠흑의 심판자',     hidden: true,  desc: '밤 시간대에만 3명 이상 처치하고 최종 우승 달성' },
  { id: 'smoke_master',       name: '★ 연막의 달인',       hidden: true,  desc: '★ 연막탄을 2회 이상 사용해 전투 도주' },
  { id: 'white_angel',        name: '★ 白衣天使',          hidden: true,  desc: '한 게임에서 동료·연인을 치료 또는 돌봄 6회 이상' },
  { id: 'former_ally_kill',   name: '★ 등을 맡겼던 적',    hidden: true,  desc: '동맹·연인이었던 상대와 결투해 직접 처치' },
  { id: 'betrayer_end',       name: '★ 배신자의 최후',     hidden: true,  desc: '일방 파기 아이템 사용 후 사망으로 실험 종료' },
  { id: 'escape_together',    name: '★ 결승선은 둘이서',   hidden: true,  desc: '연인·동료와 함께 비밀 탈출 성공' },
  { id: 'cum_death_108',      name: '★ 輪廻',              hidden: true,  desc: '누적 사망 108회 달성' },
  { id: 'cum_play_300',       name: '★ 地縛',              hidden: true,  desc: '누적 시뮬레이션 300회 이상 참여' },
  { id: 'cum_kill_500',       name: '★ 千人斬',            hidden: true,  desc: '누적 처치 500명 달성' },
  { id: 'cum_win_100',        name: '★ 天下無雙',          hidden: true,  desc: '누적 1위 우승 100회 달성' },
  { id: 'cum_bare_30',        name: '★ 徒手空拳',          hidden: true,  desc: '누적 맨손 처치 30명 달성' },
  { id: 'title_collector_50', name: '★ 칭호 수집가',       hidden: true,  desc: '칭호 50종 이상 해금 달성' },
  { id: 'escape_boat',        name: '★ 안개 너머의 항해',  hidden: true,  desc: '선착장에서 구명정 가동 탈출 성공' },
  { id: 'escape_hack',        name: '★ 규칙 파괴자',       hidden: true,  desc: '등대 송신탑 목걸이 제어 해킹 탈출 성공' },
  { id: 'escape_flare',       name: '★ 붉은 신호탄',       hidden: true,  desc: '3일차 이후 절벽/등대에서 헬기 구조 신호 탈출 성공' },
  { id: 'hp1_miracle',        name: '★ 실낱같은 숨결',     hidden: true,  desc: `HP가 정확히 1/${MAX_HP}인 상태로 최종 우승 달성` },
  { id: 'perfect_hp_win',     name: '★ 무결점의 생존',     hidden: true,  desc: `HP ${MAX_HP}/${MAX_HP} 풀체력 상태로 최종 우승 달성` },
  { id: 'phoenix_win',        name: '★ 불사조',            hidden: true,  desc: `HP 3 이하의 위기를 넘기고 풀체력(${MAX_HP}/${MAX_HP})으로 회복해 우승` },
  { id: 'bloodless_hand',     name: '★ 깨끗한 손',         hidden: true,  desc: '단 한 명도 직접 처치하지 않고(0킬) 최종 우승 달성' },
  { id: 'untouchable_zero',   name: '★ 무혈입성',          hidden: true,  desc: '교전 0회 · 0킬로 최종 우승 달성' },
  { id: 'barehand_miracle',   name: '★ 맨손의 기적',       hidden: true,  desc: '무기로 한 번도 공격하지 않고(맨손) 최종 우승 달성' },
  { id: 'cliff_gambler',      name: '★ 벼랑 끝의 도박사',  hidden: true,  desc: '전투 도주 3회 이상 성공한 뒤 최종 우승 달성' },
  { id: 'hell_returner',      name: '★ 지옥에서 돌아온 자', hidden: true, desc: '상태이상 2종 이상 동시 보유 상태로 최종 우승 달성' },
  { id: 'no_sleep_win',       name: '★ 잠들지 않는 눈',    hidden: true,  desc: '단 한 번도 잠들지 않고 끝까지 살아남아 최종 우승' },
  { id: 'darkness_endured',   name: '★ 어둠을 견딘 자',    hidden: true,  desc: '손전등 없이 1일차 밤을 넘겨 2일차 아침까지 생존' },
  { id: 'last_meal',          name: '★ 만찬의 생존자',     hidden: true,  desc: '허기 90 이상을 유지한 상태로 최종 우승 달성' },
  { id: 'starving_victor',    name: '★ 굶주린 승리자',     hidden: true,  desc: '허기 15 이하의 극한 굶주림 상태로 최종 우승 달성' },
  { id: 'flawless_quarantine', name: '★ 무결점 방역',      hidden: true,  desc: '감염식 생존자로 단 한 번도 물리지 않고 우승 달성' },
  { id: 'hundredth_miracle',  name: '★ 백 번째 기적',      hidden: true,  desc: '누적 100회 참여 이상 달성 후 1위 우승' },
  { id: 'betrayer_crown',     name: '★ 피 묻은 반지',      hidden: true,  desc: '일방 파기 아이템 사용 후 최종 우승 또는 고독사 처형' },
  { id: 'heartbreaker',       name: '★ 엇갈린 맹세',       hidden: true,  desc: '연인식에서 초기 연인과 헤어진 뒤 새 연인과 최후의 연인 공동 우승' },
  { id: 'solo_lover_end',     name: '★ 홀로 남은 신부',    hidden: true,  desc: '연인식에서 연인을 잃고 고독사 처형으로 실험 종료' },
  { id: 'falling_stars',      name: '★ 함께 지는 별',      hidden: true,  desc: '연인식 동반 자결(비익련리) 엔딩 도달' },
  { id: 'self_end',           name: '★ 스스로 내린 막',    hidden: true,  desc: '자결을 선택해 실험 종료' },
  { id: 'tragic_first',       name: '★ 첫 번째 희생양',    hidden: true,  desc: '32위(최초 탈락자)로 실험 종료' },
  { id: 'zone_ash',           name: '★ 금지구역의 재',     hidden: true,  desc: '폐쇄 구역 폭발로 사망' },
  { id: 'watch_your_step',    name: '★ 발밑을 조심해',     hidden: true,  desc: '지뢰 폭발로 사망' },
  { id: 'hungry_ghost',       name: '★ 배고픈 영혼',       hidden: true,  desc: '아사(굶주림)로 사망' }
];

const NPC_ROSTER = [
  { name: '아마미야 리코', club: '보건부', trait: '기회주의', zone: 'clinic', weapon: '낫', line: '상처는 금방 낫지 않아. 대신 조건만 맞으면 도와줄 수 있어.', scripts: ["여긴 소독약 냄새 대신 쇠비린내가 진동하네. 쓸 만한 약품이라도 있으면 먼저 챙기는 게 맞아.", "붕대 하나에 목숨이 갈리는데, 헛수고할 시간은 없어.", "날카로운 눈빛이네. 다친 데라도 숨기고 있는 거야?", "…말이 없네. 계산기 두드리는 소리만 머릿속에서 울린다.", "소독약 병 라벨을 닦으며 붕대 매듭을 꼼꼼히 묶고 있다.", "남을 살려둔 놈이 나중에 칼을 쥐는 꼴도 꽤 봤거든. 그래서 선을 긋는 거야.", "솔직히 말하면, 피 묻은 손으로 사람을 대하는 게 가끔 지겨워.", "네가 다쳤을 때 가장 먼저 붕대를 꺼내게 되는 게 왜인지 모르겠네.", "이 지옥 같은 섬에서 끝까지 믿을 수 있는 사람이 생길 줄은 몰랐어.", "…치사하게 굴지 마. 너한테 칼 들이대는 건, 이상하게 내키지가 않으니까."]},
  { name: '미나모토 시즈카', club: '검도부', trait: '호전적', zone: 'old_school', weapon: '목검', line: '섣불리 다가오지 마. 물러설 생각은 없으니까.', scripts: ["섣불리 다가오지 마. 망설이는 순간 간격이 무너져.", "시선은 좋군. 주저할 거면 처음부터 칼집에서 손을 떼.", "도장 밖에서도 기세는 죽이지 않았나 보네.", "입을 다문 채 목검 끝을 바닥에 살짝 찍고 숨을 고른다.", "주변 기척을 살피며 무게중심을 낮게 잡은 채 서 있다.", "승부에서 밀릴 때의 그 서늘한 감각… 아직도 몸이 기억해.", "항상 이겨야 한다는 압박감 속에서 살아남는 법만 배웠어.", "네가 뒤를 맡겨도 될 만큼 버텨 주니까, 나도 조금은 숨이 쉬어진다.", "싸움의 끝이 아니라, 같이 살아남는 쪽을 택하게 될 줄이야.", "빌어먹을… 너한테는 도저히 칼을 깊게 찌를 수가 없잖아. 너는 못 죽이겠다."]},
  { name: '키지마 유키', club: '육상부', trait: '기회주의', zone: 'forest', weapon: '단도', line: '다치는 건 조심해. 결승에서 내가 넘어진 거… 그 녀석이 밀었다는 소문이 있어.', scripts: ["다치는 건 조심해. 결승에서 내가 넘어진 거… 그 녀석이 밀었다는 소문이 있어.", "발이 빠르면 살 길도 넓어지지. 멈춰 서는 놈부터 밀려나.", "너도 누군가에게 떠밀려 본 적 있어? 그 기분, 꽤 더럽지.", "아무 말 없이 발목 테이핑을 다시 감으며 시선을 돌린다.", "주변 출입구를 곁눈질하며 발걸음 재료를 정리하고 있다.", "트랙 위에서 넘어진 날 이후로, 남을 믿느니 먼저 앞지르겠다고 다짐했어.", "사실 그날 바람이 세기도 했고… 내 욕심이 앞선 탓도 있었을지 몰라.", "이상하게 너랑 있으면 남 탓할 기운이 빠져. 그냥 같이 뛰고 싶어진다.", "도망치는 게 아니라, 끝까지 같이 살아남고 싶어졌어.", "젠장, 왜 하필 너냐… 너를 쓰러뜨리는 건 도저히 못 하겠어. 너는 못 죽이겠다."]},
  { name: '호시노 아카리', club: '천문부', trait: '겁쟁이', zone: 'lighthouse', weapon: '망원경봉', line: '밤이 오면 별빛 말고는 아무것도 안 보여서 무서워…', scripts: ["밤이 오면 별빛 말고는 아무것도 안 보여서 무서워… 여긴 하늘도 너무 낮아.", "그… 혹시 무서운 무기 같은 건 안 들고 있는 거지?", "작은 소리에도 심장이 철렁 내려앉아…", "작게 숨을 들이쉰 채 아무 말도 하지 못하고 손끝만 만지작거린다.", "손전등이나 작은 소품을 가슴에 품고 주변 그림자를 살피고 있다.", "어릴 때 망원경으로 별을 보던 밤이 제일 평화로웠는데…", "혼자 남겨지는 게 세상에서 제일 무서워. 그래서 늘 작아졌나 봐.", "네가 옆에 서 있으면… 어둠 속에서도 한 걸음쯤은 걸을 수 있을 것 같아.", "무서워서 떨기만 하던 내가, 이제는 너를 지키고 싶다고 생각해.", "싫어, 이런 싸움은 싫어… 너는 못 죽이겠어. 정말로 못 하겠단 말이야."]},
  { name: '사이온지 루카', club: '천문부', trait: '기회주의', zone: 'downtown', weapon: '금속자', line: '날 이용하려는 거지? 다 보여.', scripts: ["날 이용하려는 거지? 다 보여. 다정하게 굴수록 더 의심스럽거든.", "공짜 호의는 없어. 결국엔 다 대가를 치르게 돼 있어.", "너는 어떤 패를 쥐고 있는지 궁금하네.", "표정 변화 없이 턱을 괴고 가만히 침묵을 지킨다.", "주머니 속 물건들의 위치를 손끝으로 세어 보며 상황을 재고 있다.", "누구에게도 약점 잡히지 않으려고 늘 계산기를 두드리며 살았어.", "믿었다가 배신당하는 것보다, 처음부터 혼자 서는 게 편하다고 믿었지.", "이상하지. 너랑 있으면 손익 계산이 자꾸 엉망이 돼.", "네가 내 편이라면… 이번엔 한 번쯤 판을 걸어 봐도 좋겠어.", "제길… 계산이 안 서. 너한테는 칼을 겨눌 수가 없어. 너는 못 죽이겠다."]},
  { name: '유키무라 코토네', club: '천문부', trait: '겁쟁이', zone: 'greenhouse', weapon: '무채', line: '싸움 같은 건 정말 싫어… 조용히 지나갔으면 좋겠어.', scripts: ["싸움 같은 건 정말 싫어… 조용히 지나갔으면 좋겠어.", "부딪히지 않고 조용히 지나갈 수 있다면 그게 제일 좋잖아…", "목소리가 너무 크면 다른 곳에서도 들릴까 봐 걱정돼.", "조용히 고개를 숙인 채 한마디도 하지 않는다.", "마른 잎사귀나 작은 물건을 만지작거리며 가만히 숨을 고르고 있다.", "온실 안에서 식물을 돌볼 때가 제일 마음이 편했어. 다들 조용하니까.", "상처 주는 말도, 상처 받는 일도 가능하면 피하고 싶었어.", "네가 다정하게 말을 걸어 줄 때마다, 마음이 조금씩 녹는 기분이 들어.", "끝까지 살아남아서, 같이 조용한 아침을 맞이할 수 있으면 좋겠어.", "안 돼… 난 너를 해칠 수 없어. 너는 못 죽이겠다."]},
  { name: '쿠로사와 렌', club: '궁도부', trait: '냉정형', zone: 'cliff', weapon: '대나무활', line: '거리를 유지해. 시야 밖에서 무슨 일이 벌어질지 모르니.', scripts: ["거리를 유지해. 시야 밖에서 무슨 일이 벌어질지 모르니.", "불필요한 소음은 적을 부른다. 침착하게 움직여.", "시야 확보가 끝났다면 다음 동선을 생각해 둬.", "말없이 활대와 주변 지형을 차분하게 응시한다.", "활시위 장력과 바람 세기를 가늠하며 조용히 호흡을 고르고 있다.", "과녁을 맞히는 건 감정이 아니라 거리와 호흡의 문제야.", "감정을 드러내지 않는 습관이 사람들과의 거리를 멀게 만들었지.", "이상하게 네가 곁에 있으면 시야가 흐트러지지 않아.", "믿을 수 있는 단 한 명을 꼽으라면, 망설임 없이 너를 고르겠어.", "…화살을 당길 수 없다. 너는 못 죽이겠다."]},
  { name: '타치바나 히나타', club: '요리부', trait: '이타적', zone: 'warehouse', weapon: '식칼', line: '배고프면 다들 날카로워져. 먹을 거 있으면 챙겨뒀어.', scripts: ["배고프면 다들 날카로워져. 먹을 거 있으면 챙겨뒀어.", "빈속으로 버티는 건 생각보다 훨씬 고돼. 조금이라도 먹어 둬.", "잘 먹는 사람 얼굴 보면 괜히 기운이 나지 않아?", "조용히 입을 다문 채 배낭끈을 고쳐 쥔다.", "남은 식량 상태를 확인하며 상하지 않았는지 살피고 있다.", "사람들에게 따뜻한 밥을 챙겨 주는 게 내 유일한 자랑이었어.", "배고픈 시절을 겪어 봐서 그런지, 굶주린 사람을 보면 그냥 못 지나쳐.", "네가 내 음식을 받아 줄 때, 내가 살아 있는 실감이 난다.", "무슨 일이 있어도 너만큼은 굶기지 않고 끝까지 데려갈 거야.", "…손이 떨려. 너한테는 칼을 쓸 수 없어. 너는 못 죽이겠다."]},
  { name: '카미야 소마', club: '연극부', trait: '감정형', zone: 'dorm', weapon: '연출용단검', line: '이 무대의 막이 언제 내려올지, 아무도 모른다는 게 흥미롭지 않아?', scripts: ["이 무대의 막이 언제 내려올지, 아무도 모른다는 게 흥미롭지 않아?", "연극은 대본대로 흘러가지 않을 때가 제일 짜릿하지.", "지금 네 표정, 꽤 좋은 장면인데?", "아무 말 없이 한쪽 눈썹을 올린 채 너를 바라본다.", "소품 무기를 손가락으로 돌리며 무대 동선을 머릿속으로 그려 보고 있다.", "무대 위 조명이 꺼진 뒤에도 연기하는 습관이 지워지지 않아서 힘들어.", "진짜 내 감정이 뭔지조차 가끔은 연극 대사처럼 느껴질 때가 있어.", "네 앞에서는 억지로 꾸미지 않아도 말이 자연스럽게 나와.", "이 비극적인 무대 속에서, 너는 내가 만난 가장 진짜 같은 사람이야.", "막이 내려와도 좋아… 너한테는 칼을 내릴 수가 없어. 너는 못 죽이겠다."]},
  { name: '사쿠라바 미오', club: '음악부', trait: '자유형', zone: 'pier', weapon: '메탈스틱', line: '박자가 어긋나면 금방 꼬이잖아. 지금 섬 분위기가 딱 그래.', scripts: ["박자가 어긋나면 금방 꼬이잖아. 지금 섬 분위기가 딱 그래.", "리듬만 놓치지 않으면 의외로 길이 보일 때도 있어.", "오늘 공기 흐름, 묘하게 엇박자 타지 않아?", "말없이 스틱 끝으로 허공에 짧은 박자를 짚어 본다.", "주변 소음의 울림을 귀 기울여 들으며 발끝으로 박자를 맞추고 있다.", "음악이 끊기면 세상이 텅 빈 것처럼 느껴질 때가 많았어.", "제멋대로인 것처럼 보여도, 사실은 흔들리지 않으려고 발버둥 친 거야.", "너랑 같이 있으면 이상하게 템포가 딱 맞아떨어진다.", "끝까지 같이 연주하듯 살아남아 보자, 너랑 함께라면.", "이건 내 연주가 아니야… 너는 못 죽이겠다."]},
  { name: '모치즈키 카에데', club: '만화부', trait: '관찰형', zone: 'ruins', weapon: '커터칼', line: '사람들 표정만 봐도 다음 수를 대충 읽을 수 있어.', scripts: ["사람들 표정만 봐도 다음 수를 대충 읽을 수 있어.", "말보다 시선과 걸음걸이에 진짜 속내가 드러나지.", "지금 네 움직임, 꽤 흥미로운 구도인데?", "조용히 침묵한 채 주변 인물의 동선을 눈으로 쫓는다.", "수첩이나 손바닥에 짧은 메모를 남기듯 상황을 정리하고 있다.", "만화 속 인물들은 언제든 다시 그릴 수 있지만, 여긴 한 번뿐이잖아.", "관찰하는 척 뒤로 물러나기만 했던 게 후회될 때도 있어.", "네 선택을 지켜보는 게 어느새 내 가장 큰 관심사가 됐어.", "이 이야기의 마지막 페이지를 너와 함께 쓰고 싶어.", "…펜을 멈출게. 너는 못 죽이겠다."]},
  { name: '아오야마 츠바사', club: '육상부', trait: '돌격형', zone: 'west_coast', weapon: '릴레이봉', line: '망설이다간 늦어. 움직일 땐 한 번에 치고 빠져야지.', scripts: ["망설이다간 늦어. 움직일 땐 한 번에 치고 빠져야지.", "주저할 틈이 있으면 한 발짝이라도 더 뛰어.", "멈칫하는 순간 판은 기울어. 판단은 빠르게!", "말없이 숨을 고르며 언제든 튀어나갈 자세를 취한다.", "발목과 어깨를 가볍게 풀며 다음 이동 경로를 노리고 있다.", "트랙에서 뒤처질 때의 그 조급함… 여기서도 똑같아.", "앞만 보고 달리느라 주변을 돌아볼 여유가 없었어.", "네가 옆에서 보조를 맞춰 주니까 달리는 게 훨씬 가벼워.", "끝까지 같이 내달려서 둘 다 살아남자!", "…멈춰 서 버렸어. 너는 못 죽이겠다."]},
  { name: '시라카와 레이', club: '보건부', trait: '이타적', zone: 'clinic', weapon: '핀셋', line: '출혈이나 중독은 방치하면 위험해. 상태부터 확인해.', scripts: ["출혈이나 중독은 방치하면 위험해. 상태부터 확인해.", "작은 상처라도 제때 손보지 않으면 크게 번져.", "안색이 안 좋아 보이는데, 어디 다친 거 아니야?", "조용히 입을 다문 채 구급 가방 잠금쇠를 만진다.", "손끝을 소독하며 상처 부위를 살필 준비를 하고 있다.", "구급함을 쥐고 있어도 살리지 못할 때가 있다는 게 제일 괴로워.", "냉정해 보이려 애썼지만, 사실은 피만 봐도 가슴이 뛰어.", "네가 무사한지 확인하게 되는 순간, 마음이 한결 놓여.", "끝까지 네 컨디션을 지켜 주고 싶어. 다치지 마.", "…내 손이 떨려. 너는 못 죽이겠다."]},
  { name: '니시노 하루카', club: '요리부', trait: '겁쟁이', zone: 'shrine', weapon: '프라이팬', line: '여긴 너무 조용해서 오히려 심장이 뛰어…', scripts: ["여긴 너무 조용해서 오히려 심장이 뛰어…", "조용한 곳일수록 갑자기 무슨 일이 생길 것 같아서 불안해…", "혹시… 나랑 같이 있으면 덜 무서울까?", "말없이 두 손을 꼭 모은 채 조심스럽게 서 있다.", "주변 그림자를 살피며 조용히 숨을 죽이고 있다.", "겁이 많아서 늘 뒤처지기만 했어. 그게 너무 창피했지.", "조용한 방에서 혼자 울던 밤이 아직도 생생해.", "네가 옆에 있어 주니까, 처음으로 숨을 편하게 쉴 수 있어.", "끝까지 포기하지 않고 너랑 같이 살아남고 싶어.", "무서워… 하지만 너는 못 죽이겠다."]},
  { name: '후지모토 카이', club: '검도부', trait: '이타적', zone: 'old_school', weapon: '죽도', line: '같이 움직인다면 뒤는 내가 맡을게. 믿어도 돼.', scripts: ["같이 움직인다면 뒤는 내가 맡을게. 믿어도 돼.", "등 뒤가 비면 신경이 쓰이잖아. 그쪽은 내가 볼게.", "무리하지 마. 네가 쓰러지면 의미가 없으니까.", "묵묵히 침묵을 지키며 주변 경계를 늦추지 않는다.", "죽도를 고쳐 쥐며 주변 길목을 차분히 살피고 있다.", "누군가를 지키겠다고 다짐했지만, 지키지 못했던 기억도 있어.", "강한 척해도 나 역시 두려울 때가 많아. 다만 물러서지 않을 뿐이야.", "네가 내 옆에 있어 줘서, 검을 쥐는 이유가 더 분명해졌어.", "끝까지 네 방패가 되어 줄게. 약속할게.", "…검을 내릴게. 너는 못 죽이겠다."]},
  { name: '오오토리 시온', club: '연극부', trait: '기회주의', zone: 'downtown', weapon: '가위', line: '유리한 쪽에 서는 게 나쁜 건 아니잖아?', scripts: ["유리한 쪽에 서는 게 나쁜 건 아니잖아?", "판세가 어떻게 돌아가는지부터 보는 게 현명하지.", "이득이 되는 쪽으로 움직이는 건 본능이야.", "아무 말 없이 가볍게 미소 지으며 상황을 관망한다.", "주변 인물들의 거리와 소지품을 조용히 훑어보고 있다.", "늘 손해 보지 않으려고 계산했지만, 정작 진심은 숨겨 왔어.", "사람들을 재고 따지는 게 익숙해져서 외로웠던 적도 있지.", "이상하게 너한테는 이득 계산보다 마음이 먼저 가.", "이제는 네 편에 서는 게 내 가장 큰 진심이야.", "…계산 포기. 너는 못 죽이겠다."]},
  { name: '카와구치 아유무', club: '궁도부', trait: '신중형', zone: 'reservoir', weapon: '화살대', line: '폐쇄 시간과 남은 구역을 계산해 두는 게 편해.', scripts: ["폐쇄 시간과 남은 구역을 계산해 두는 게 편해.", "남은 시간과 구역 수를 맞춰 보면 다음 위험 지역이 보여.", "감정보다 계획이 흔들리지 않는 법이지.", "조용히 침묵하며 남은 시간과 구역 배치를 머릿속으로 정리한다.", "지형과 동선을 따져 보며 다음 이동 타이밍을 재고 있다.", "실수하지 않으려 늘 앞일을 계산했지만, 뜻대로 안 될 때도 많았어.", "완벽한 계획보다 중요한 건 함께 버텨 내는 끈기라는 걸 배웠어.", "네가 내 곁에 있으면 계획 밖의 일도 침착하게 마주할 수 있어.", "끝까지 계산을 놓지 않고 같이 살아남자.", "…조준할 수 없어. 너는 못 죽이겠다."]},
  { name: '나카무라 스즈', club: '만화부', trait: '겁쟁이', zone: 'pine_forest', weapon: '스케치북', line: '큰 소리 나면 바로 숨을 거야… 진짜로.', scripts: ["큰 소리 나면 바로 숨을 거야… 진짜로.", "갑작스런 소음만 들려도 몸이 먼저 굳어…", "여긴 너무 넓고 위험한 곳 같아…", "조용히 웅크린 채 아무 말도 하지 않는다.", "스케치북이나 작은 물건을 끌어안고 주위를 살피고 있다.", "사람들 사이에 끼면 금방 지쳐서 혼자만의 공간에 숨곤 했어.", "작은 실수 하나에도 크게 혼날까 봐 늘 눈치를 봤지.", "네가 다정하게 불러 줄 때면, 숨어 있던 마음이 밖으로 나와.", "조금만 더 용기 내서, 너랑 끝까지 같이 가고 싶어.", "싫어, 다치게 하고 싶지 않아… 너는 못 죽이겠다."]},
  { name: '야마자키 토라', club: '음악부', trait: '호전적', zone: 'power', weapon: '기타넥', line: '시끄럽게 굴지 말고 덤빌 거면 제대로 덤벼!', scripts: ["시끄럽게 굴지 말고 덤빌 거면 제대로 덤벼!", "어정쩡하게 잴 거면 아예 덤비지 마!", "피할 생각이면 확실히 피하고, 맞설 거면 끝까지 가!", "말없이 씩 웃으며 넥을 꽉 쥔 채 주변을 노려본다.", "주변 기척을 살피며 거친 숨을 고르고 있다.", "성질 급하고 거칠게 굴어서 주변에 상처 준 적도 많았어.", "사실은 약한 모습 보이기 싫어서 더 크게 소리쳤던 거야.", "너랑 같이 있으면 이상하게 화가 가라앉고 마음이 편해져.", "끝까지 같이 버텨 내면, 그때는 제대로 웃어 보자.", "칫… 너한테는 주먹도 칼도 못 쓰겠어. 너는 못 죽이겠다."]},
  { name: '사사키 메이', club: '보건부', trait: '냉정형', zone: 'lab', weapon: '구급함', line: '감정보다 수치가 정확해. 지금 HP 상태를 기준으로 판단해.', scripts: ["감정보다 수치가 정확해. 지금 HP 상태를 기준으로 판단해.", "체력과 허기 수치를 냉정하게 관리해야 생존율이 올라가.", "흥분하면 판단력이 흐려져. 수치부터 확인해.", "표정 없이 침묵하며 현재 상태와 주변 변수를 점검한다.", "손안의 물자와 상태 수치를 차분히 대조하고 있다.", "모든 걸 수치와 확률로만 나누려 했던 시절이 있었어.", "데이터로 설명되지 않는 감정이 생길 때, 사람이 흔들리더라.", "네 상태가 신경 쓰이는 건… 이미 단순한 계산을 넘어섰다는 뜻이겠지.", "최악의 상황에서도 너를 살릴 방법을 끝까지 찾을 거야.", "…확률 계산 불능. 너는 못 죽이겠다."]},
  { name: '타카하시 료', club: '요리부', trait: '호전적', zone: 'fishing_village', weapon: '중식도', line: '식량 앞에서는 양보 못 해. 살아남으려면 독해야지.', scripts: ["식량 앞에서는 양보 못 해. 살아남으려면 독해야지.", "배고픔을 참는 건 어리석은 짓이야. 먹을 건 확실히 챙겨.", "이 바닥에서 독한 놈이 살아남는 법이야.", "말없이 턱을 당긴 채 주변을 경계한다.", "식량과 무기의 상태를 확인하며 조용히 숨을 고르고 있다.", "뺏기지 않으려고 날을 세우다 보니 주변에 사람이 남지 않았어.", "사실은 따뜻한 밥을 함께 나눌 사람이 그리웠는지도 몰라.", "네가 내 곁에 있어 주니까, 날을 세우지 않아도 마음이 놓여.", "끝까지 살아남아서, 같이 배불리 먹을 날을 보자.", "…칼이 안 움직여. 너는 못 죽이겠다."]},
  { name: '이노우에 나나미', club: '연극부', trait: '이타적', zone: 'south_coast', weapon: '소품지팡이', line: '서로 적으로만 보지 않으면 조금은 나아지지 않을까?', scripts: ["서로 적으로만 보지 않으면 조금은 나아지지 않을까?", "한마디라도 따뜻하게 건네면 마음이 풀릴 때가 있잖아.", "서로 조금만 배려해도 분위기가 달라질 수 있어.", "조용히 미소 지으며 상대의 말을 차분히 기다린다.", "주변 상황을 살피며 차분하게 호흡을 고르고 있다.", "남을 다독이려 애쓰면서 정작 내 마음은 돌보지 못할 때가 많았어.", "상처 입은 사람들을 보며 나까지 무너질 뻔한 적도 있었지.", "네가 내 진심을 알아 줄 때, 비로소 숨통이 트이는 기분이 들어.", "끝까지 서로를 잃지 않고 살아남을 수 있으면 좋겠어.", "…너를 상처 입힐 수 없어. 너는 못 죽이겠다."]},
  { name: '요시다 켄토', club: '궁도부', trait: '기회주의', zone: 'marsh', weapon: '사냥칼', line: '둘이 싸우다 지치면 남는 건 내 몫이지.', scripts: ["둘이 싸우다 지치면 남는 건 내 몫이지.", "남들이 소모될 때 타이밍을 재는 게 가장 깔끔해.", "지금 상황, 꽤 재미있게 흘러가고 있네.", "말없이 눈을 가늘게 뜨고 주변 분위기를 살핀다.", "주변의 움직임과 거리를 계산하며 조용히 때를 기다리고 있다.", "혼자서만 유리한 위치를 선점하려 애쓰다 보니 늘 외로웠어.", "남의 불행을 발판 삼는 게 익숙해질수록 마음이 삭막해지더라.", "너와 함께 움직이면서 처음으로 '같이 살아남는 것'의 가치를 느꼈어.", "이제는 내 몫을 나누더라도 너와 끝까지 가고 싶어.", "…이건 내 몫이 아니야. 너는 못 죽이겠다."]},
  { name: '와타나베 에미', club: '만화부', trait: '이타적', zone: 'tomb', weapon: '잉크펜', line: '방금 본 동선이나 특이한 점 있으면 알려줄게.', scripts: ["방금 본 동선이나 특이한 점 있으면 알려줄게.", "작은 단서 하나가 생존을 가를 때도 있어.", "주변에서 본 것들을 정리해 두면 도움이 될 거야.", "조용히 침묵하며 주변의 흔적과 동선을 살핀다.", "관찰한 내용을 머릿속으로 정리하며 신중하게 움직이고 있다.", "남의 이야기를 기록하는 데 익숙했지만, 정작 내 이야기는 감춰 왔어.", "펜 끝으로 세상을 바라보던 시선이, 이제는 너를 향하고 있어.", "네가 내 기록을 믿어 줄 때, 가장 큰 힘이 생겨.", "이 기록의 마지막 장을 너와 함께 웃으며 덮고 싶어.", "…손이 멈췄어. 너는 못 죽이겠다."]},
  { name: '마츠모토 하야토', club: '음악부', trait: '신중형', zone: 'sea_cave', weapon: '드럼채', line: '발소리 하나에도 주위가 울리니까 조심해야 해.', scripts: ["발소리 하나에도 주위가 울리니까 조심해야 해.", "작은 발소리도 크게 울리는 곳이니 움직임을 줄여.", "소리를 죽이고 움직이면 기척을 감추기 쉬워.", "말없이 주변의 작은 소리까지 귀 기울여 듣는다.", "숨소리와 발걸음을 조율하며 주위 경계를 늦추지 않고 있다.", "소음 속에서 리듬을 잡는 게 익숙했지만, 고요 속의 긴장은 다르네.", "혼자서 조용히 버티는 시간이 길어질수록 생각이 많아졌어.", "네가 곁에 있으면 고요 속에서도 두렵지 않아.", "끝까지 침묵을 이겨 내고 너와 함께 살아남자.", "…소리를 낼 수 없어. 너는 못 죽이겠다."]},
  { name: '코바야시 유즈', club: '육상부', trait: '호전적', zone: 'forest', weapon: '스파이크슈즈', line: '도망쳐 봤자 금방 따라잡을 수 있어!', scripts: ["도망쳐 봤자 금방 따라잡을 수 있어!", "물러설 생각이면 처음부터 덤비지 마!", "기세에서 밀리면 끝까지 밀리게 돼 있어!", "말없이 눈빛을 번뜩이며 다음 움직임을 노린다.", "몸을 가볍게 움직이며 주변 상황을 예의주시하고 있다.", "항상 선두에서 내달리느라 멈추는 법을 잊고 살았어.", "남들보다 앞서야 한다는 집착이 때론 나를 몰아붙이기도 했지.", "너와 나란히 달릴 때, 비로소 숨이 트이는 것 같아.", "끝까지 밀어붙여서 둘 다 살아남자!", "…발이 안 떨어져. 너는 못 죽이겠다."]},
  { name: '스즈키 코하루', club: '보건부', trait: '겁쟁이', zone: 'greenhouse', weapon: '알코올솜', line: '피 냄새가 나면 너무 무서워… 다치지 않았으면 좋겠어.', scripts: ["피 냄새가 나면 너무 무서워… 다치지 않았으면 좋겠어.", "다치지 않고 조용히 버틸 수 있으면 얼마나 좋을까…", "상처 나는 일은 정말 겪고 싶지 않아…", "조용히 입술을 깨문 채 작은 손수건을 만진다.", "주변을 조심스럽게 살피며 상비품을 챙기고 있다.", "피를 보면 머릿속이 하얘져서 아무것도 못 할 때가 많았어.", "약한 모습만 보이는 것 같아서 스스로도 답답할 때가 있었지.", "네가 따뜻하게 챙겨 주니까, 나도 조금씩 단단해지는 기분이 들어.", "다치지 말고 끝까지 같이 살아남아 줘.", "무서워도… 너는 못 죽이겠다."]},
  { name: '하세가와 진', club: '검도부', trait: '신중형', zone: 'dorm', weapon: '목검', line: '불필요한 싸움은 피하는 게 상책이야.', scripts: ["불필요한 싸움은 피하는 게 상책이야.", "굳이 칼을 뽑지 않아도 해결할 수 있는 일은 피해야 해.", "냉정하게 거리를 재면서 움직이는 게 안전해.", "말없이 차분한 자세로 주변을 주시한다.", "검의 자세와 주변 지형을 조용히 살피고 있다.", "검을 쥐는 법보다 참는 법을 배우는 데 더 많은 시간이 걸렸어.", "불필요한 충돌을 피하려다 오해를 산 적도 적지 않지.", "네가 내 뜻을 이해해 줄 때, 검을 쥔 손에 힘이 빠져.", "끝까지 침착함을 잃지 않고 너와 함께 살아남고 싶어.", "…칼을 들 수 없어. 너는 못 죽이겠다."]},
  { name: '사토 아오이', club: '요리부', trait: '기회주의', zone: 'warehouse', weapon: '조리집게', line: '쓸 만한 물건만 챙겨 두면 언제든 버틸 수 있어.', scripts: ["쓸 만한 물건만 챙겨 두면 언제든 버틸 수 있어.", "당장 쓸 수 있는 물건부터 확보해 두는 게 현명해.", "준비가 되어 있으면 갑작스런 상황도 버틸 수 있지.", "말없이 눈썹을 살짝 찌푸린 채 주변 물자를 살핀다.", "주머니와 가방 속 물품 구성을 조용히 점검하고 있다.", "어릴 때부터 부족함을 겪어서 물건 하나도 쉽게 버리지 못했어.", "스스로 챙기지 않으면 아무도 챙겨 주지 않는다고 믿었거든.", "네가 내 곁에 있어 주면서부터, 혼자가 아니라는 걸 느끼게 됐어.", "필요한 건 다 챙겼으니, 이제 너와 끝까지 살아남아 볼게.", "…손이 멈췄어. 너는 못 죽이겠다."]},
  { name: '모리타 카나데', club: '연극부', trait: '겁쟁이', zone: 'shrine', weapon: '가면소품', line: '진짜 내 목소리가 나오질 않아… 여긴 어째서 이런 곳이지?', scripts: ["진짜 내 목소리가 나오질 않아… 여긴 어째서 이런 곳이지?", "목이 메인 것처럼 말이 잘 안 나올 때가 많아…", "여기가 현실인지 꿈인지 분간이 안 돼…", "조용히 시선을 내린 채 작은 숨소리만 낸다.", "주변 풍경을 멍하니 바라보며 마음을 진정시키려 하고 있다.", "무대 위에서도 내 진짜 목소리를 내는 게 늘 두려웠어.", "남들이 원하는 모습만 맞추려다 내 이름을 잊어버릴 뻔했지.", "네가 내 이름을 불러 줄 때, 내 목소리가 조금씩 돌아오는 것 같아.", "떨리는 목소리라도 좋으니, 끝까지 너와 함께 있고 싶어.", "…말이 안 나와. 너는 못 죽이겠다."]},
  { name: '키타가와 리쿠', club: '궁도부', trait: '이타적', zone: 'reservoir', weapon: '사냥활', line: '위험한 상황에 빠지면 불러. 할 수 있는 만큼은 도울게.', scripts: ["위험한 상황에 빠지면 불러. 할 수 있는 만큼은 도울게.", "혼자 버티기 힘들 땐 언제든 신호를 줘.", "주변에 위험한 기척이 없는지 먼저 살펴볼게.", "묵묵히 앞을 주시하며 주변 경계를 선다.", "주변 지형과 시야를 살피며 동료를 엄호할 준비를 하고 있다.", "남을 돕는 게 당연하다고 여겼지만, 가끔은 나도 기댈 곳이 필요했어.", "힘든 내색을 하지 않으려 애썼던 날들이 꽤 길었지.", "네가 내 도움을 고마워할 때, 가장 큰 보람을 느껴.", "끝까지 네 곁을 지키며 함께 살아남을게.", "…활시위를 풀게. 너는 못 죽이겠다."]},
  { name: '시노자키 린', club: '방송부', trait: '신중형', zone: 'old_school', weapon: '지휘봉', line: '방송이 울릴 때마다 규칙이 하나씩 조여 오는 느낌이야.', scripts: ["방송이 울릴 때마다 규칙이 하나씩 조여 오는 느낌이야.", "규칙과 안내 방송의 의도를 놓치지 않고 파악해야 해.", "상황이 바뀔 때마다 규칙의 틈을 잘 살펴야지.", "말없이 정면을 응시하며 방송 여파와 주변을 살핀다.", "규칙과 현재 상황을 대조하며 다음 행동을 가늠하고 있다.", "방송실 마이크 앞에서 규칙을 전하던 날들이 겹쳐 보여.", "규칙 뒤에 숨은 사람들의 진짜 마음을 읽으려 늘 애썼지.", "네가 곁에 있으면 차가운 규칙 속에서도 온기가 느껴져.", "이 규칙의 끝에서 너와 함께 살아남고 싶어.", "…지휘봉을 내릴게. 너는 못 죽이겠다."]}
];

function buildNpcRosterForRoom(playerCount = 1) {
  const safePlayers = Math.max(1, Math.min(TARGET_HEADCOUNT - 1, Number(playerCount) || 1));
  const needed = TARGET_HEADCOUNT - safePlayers;
  const shuffled = [...NPC_ROSTER].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, needed).map((n, idx) => ({
    ...n,
    exp_number: 100 + idx + 1
  }));
}

function getZoneHopDistance(fromId, toId) {
  if (fromId === toId) return 0;
  const visited = new Set([fromId]);
  const queue = [[fromId, 0]];
  while (queue.length) {
    const [cur, dist] = queue.shift();
    const z = ISLAND_ZONES.find(x => x.id === cur);
    if (!z) continue;
    for (const nxt of (z.edges || [])) {
      if (nxt === toId) return dist + 1;
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push([nxt, dist + 1]);
      }
    }
  }
  return 4;
}

function calcMoveSeconds(fromId, toId) {
  const hops = getZoneHopDistance(fromId, toId);
  const c = getPickedChar();
  const agiBonus = Math.min(2, Math.floor(((c?.agi || 1) - 1) / 3));
  const clubBonus = c?.club === '육상부' ? 1 : 0;
  const condPen = hasAnyCondition(['부상', '굶주림', '피로']) ? 2 : 0;
  const baseByHops = hops <= 1 ? 3 : (hops === 2 ? 7 : (hops === 3 ? 11 : 14));
  return Math.max(3, Math.min(16, baseByHops - agiBonus - clubBonus + condPen));
}

// =========================================================================
// 전역 상태 변수
// =========================================================================
let authMode = 'login';
let acct = null;
let charList = [];
let pickedCharId = null;
let editingCharId = null;
let friendList = [];
let chatTabMode = 'zone';
let lastDayPhase = 'day';
let currentUiTheme = localStorage.getItem('yeoninsiki_theme') || 'navy';

let draft = {
  expNo: 30, club: '천문부',
  stats: { str: 1, agi: 1, luk: 1, dex: 1 }, avatar: null
};

let affinityMap = {};
let affinityPointsMap = {};
let bondStreakMap = {};
let watchOvernight = false;
let guardState = { myGuard: null, guardingFor: null };
let npcAlliances = [];
let plantedMines = [];
let zoneDroppedItems = {};
let npcStateMap = {};
let allyBondEventCooldown = {};
let fullSessionChatLog = [];

const inBattlePlayersSet = new Set();
const closedBattleIds = new Set();
const renderedChatMsgIds = new Set();
const npcTalkCooldownMap = {};

let battleTurnRemainSec = 15;
let battleTurnTimer = null;
let waitRoomPollTimer = null;
let storyWaitPollTimer = null;
let storyWaitTimeout = null;
let networkSyncWatchdog = null;
let activeGameMainChan = null;
let _enteringWaitRoom = false;
let _transitioningToGame = false;
let _launchingPlay = false;

let activeServerBattles = {};
let renderedBattleSeqMap = {};
let renderedBattleLogCountMap = {};
let renderedBattleLastLogMap = {};
let _startingBattle = false;
let _lastMapRenderKey = '';
let lastExportReportPayload = null;
let rpcMissingWarned = false;
let lastWarnEvacuatedKey = '';
let pendingIncomingMoveReq = null;
let handledMoveReqIds = new Set();
let pendingGroupMoveRetryTimer = null;
let allyDriftSinceTs = {};
let activeSupplyDrop = null;
let day2SupplyTriggered = false;
let spectatingBattleId = null;

let lastPeacefulInteractTs = 0;
let lastPeacefulTarget = null;
let lastSuddenProvokeTs = 0;

let cutsceneQueue = [];
let cutsceneIdx = 0;
let cutsceneDoneCallback = null;
let cutsceneWaitingPeers = false;
let storyDonePeers = new Set();
let endgameTriggered = false;

let _confirmCallback = null;
let allyMenuExpanded = false;

let waitRoom = {
  code: null,
  host: false,
  hostName: '',
  title: '',
  maxPlayers: 4,
  isPrivate: false,
  gameMode: 'adult',
  spawnMode: 'random',
  ghostChat: 'ghost_only',
  durationMin: 35,
  ready: false,
  chan: null,
  members: []
};

let humanStateMap = {};
let pendingGroupMove = null;
let pendingAllyJoinVote = null;
let activeZoneClashes = {};

let modalState = {
  mode: null,
  battleId: null,
  targetId: null,
  enemyName: '',
  enemyClub: '',
  enemyTrait: '',
  enemyHp: MAX_HP,
  enemyMaxHp: MAX_HP,
  enemyWeapon: '단검 (내구 6/6)',
  allyFighters: [],
  enemyAllyFighter: null,
  turnQueue: [],
  turnIdx: 0,
  defending: false,
  ambush: false,
  sprayBonus: 0,
  persuadeBonus: 0,
  joinedLateMe: false,
  watchSaved: false,
  isPvp: false,
  isMultiBattle: false,
  mySide: 'A',
  sideA: [],
  sideB: [],
  myTurn: true,
  busy: false,
  rpcPending: false,
  lootItems: []
};

let play = {
  code: null,
  host: false,
  isSolo: false,
  speed: 1,
  pid: null,
  status: 'playing',
  finished: false,
  paused: false,
  day: 1,
  minutes: 8 * 60,
  hourTickCarry: 0,
  closeSec: CLOSE_CYCLE_SEC,
  banned: [],
  nextBanned: [],
  gameMode: 'adult',
  spawnMode: 'random',
  showNpcChat: true,
  ghostChat: 'ghost_only',
  durationMin: 35,
  hadInitialPartner: false,
  brokeInitialPartner: false,
  initialPartnerName: null,
  actionKind: null,
  actionTargetZone: null,
  actionSec: 0,
  actionTimer: null,
  tickTimer: null,
  chan: null,
  players: [],
  recordedFinish: false,
  deathReason: null,
  deathRank: null,
  nightSleepMinutes: 0,
  sessionStartMs: Date.now(),
  combatCount: 0,
  killCount: 0,
  searchCount: 0,
  itemGainCount: 0,
  itemUseCount: 0,
  moveCount: 0,
  socialCount: 0,
  allyCount: 0,
  me: {
    hp: MAX_HP, maxHp: MAX_HP,
    hunger: 100,
    zone: 'old_school',
    alive: true,
    condition: '양호',
    conditions: [],
    shield: 0,
    weapon: { name: '맨손', baseAtk: 1, atk: 1, kind: '근접', dura: null, maxDura: null, uid: null },
    bag: [],
    maxBag: 8,
    allies: [],
    selectedAlly: null,
    avatar: null
  }
};

// =========================================================================
// 커스텀 픽셀 확인 모달
// =========================================================================
function openConfirmModal(title, message, confirmLabel, cancelLabel, onConfirm) {
  _confirmCallback = typeof onConfirm === 'function' ? onConfirm : null;
  openCenterModal(`
    <div class="modal-top-bar">${esc(title)}</div>
    <div class="enc-card">
      <div style="font-size:14px;line-height:1.6;word-break:keep-all;">${esc(message)}</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="resolveConfirmModal(true)">${esc(confirmLabel || '확인')}</button>
      <button type="button" class="modal-act-btn" onclick="resolveConfirmModal(false)">${esc(cancelLabel || '취소')}</button>
    </div>
  `, true);
}

async function resolveConfirmModal(accepted) {
  const cb = _confirmCallback;
  _confirmCallback = null;
  closeCenterModal();
  if (accepted && cb) {
    await cb();
  }
}

// =========================================================================
// 테마 및 기본 유틸
// =========================================================================
function setGlobalTheme(theme) {
  currentUiTheme = theme === 'mono' ? 'mono' : 'navy';
  try { localStorage.setItem('yeoninsiki_theme', currentUiTheme); } catch (e) {}
  document.body.classList.toggle('theme-mono', currentUiTheme === 'mono');

  const btnN = document.getElementById('btnThemeNavy');
  const btnM = document.getElementById('btnThemeMono');
  if (btnN) btnN.classList.toggle('on', currentUiTheme === 'navy');
  if (btnM) btnM.classList.toggle('on', currentUiTheme === 'mono');

  const csModal = document.getElementById('cutsceneModal');
  if (csModal) {
    csModal.style.background = currentUiTheme === 'mono' ? '#E0E0DE' : '#182036';
  }
  if (typeof drawIslandMap === 'function') drawIslandMap();
}

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
  if (id === 'viewGame') {
    const h = Math.floor((play.minutes % 1440) / 60);
    bgm.setMode((h >= 6 && h < 18) ? 'day' : 'night');
    bgm.start();
    drawIslandMap();
  } else if (bgm.enabled && bgm.ctx) {
    bgm.setMode('lobby');
    bgm.start();
  }
}

function getScaledTimingConfig(durationMin) {
  const dur = Math.max(35, Number(durationMin) || 35);
  const scale = dur / 35;
  return {
    durationMin: dur,
    closeCycleSec: Math.round(CLOSE_CYCLE_SEC * scale),
    closeWarnSec: Math.round(CLOSE_WARN_SEC * scale),
    gameMinPerRealSec: GAME_MIN_PER_REAL_SEC / scale
  };
}

function cleanupAllInGameBackgroundTasks() {
  if (play.tickTimer) { clearInterval(play.tickTimer); play.tickTimer = null; }
  if (play.actionTimer) { clearInterval(play.actionTimer); play.actionTimer = null; }
  if (waitRoomPollTimer) { clearInterval(waitRoomPollTimer); waitRoomPollTimer = null; }
  if (storyWaitPollTimer) { clearInterval(storyWaitPollTimer); storyWaitPollTimer = null; }
  if (storyWaitTimeout) { clearTimeout(storyWaitTimeout); storyWaitTimeout = null; }
  if (networkSyncWatchdog) { clearInterval(networkSyncWatchdog); networkSyncWatchdog = null; }
  if (pendingGroupMoveRetryTimer) { clearInterval(pendingGroupMoveRetryTimer); pendingGroupMoveRetryTimer = null; }
  if (typeof _rtUiRedrawTimer !== 'undefined' && _rtUiRedrawTimer) { clearTimeout(_rtUiRedrawTimer); _rtUiRedrawTimer = null; }
  if (typeof _rtPlayersFetchTimer !== 'undefined' && _rtPlayersFetchTimer) { clearTimeout(_rtPlayersFetchTimer); _rtPlayersFetchTimer = null; }
  stopBattleTurnTimer();
  if (activeGameMainChan) { try { sb.removeChannel(activeGameMainChan); } catch (e) {} activeGameMainChan = null; }
  if (play.chan) { try { sb.removeChannel(play.chan); } catch (e) {} play.chan = null; }
  activeServerBattles = {};
  renderedBattleSeqMap = {};
  renderedBattleLogCountMap = {};
  renderedBattleLastLogMap = {};
  _startingBattle = false;
  _lastMapRenderKey = '';
  pendingGroupMove = null;
  pendingIncomingMoveReq = null;
  handledMoveReqIds.clear();
  allyDriftSinceTs = {};
  activeSupplyDrop = null;
  day2SupplyTriggered = false;
  spectatingBattleId = null;
  const mvBan = document.getElementById('refMoveReqBanner');
  if (mvBan) { mvBan.style.display = 'none'; mvBan.innerHTML = ''; }
  play.finished = true;
}

function logoutToTitle() {
  cleanupAllInGameBackgroundTasks();
  if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} waitRoom.chan = null; }
  waitRoom.code = null;
  waitRoom.members = [];
  acct = null;
  charList = [];
  pickedCharId = null;
  editingCharId = null;
  friendList = [];
  humanStateMap = {};
  showView('viewTitle');
}

const ZOMBIE_HIDDEN_ITEM_TYPES = new Set(['survivor_radar', 'zombie_pheromone', 'zombie_acid', 'zombie_carrion']);
const ZOMBIE_DECOY_ITEMS = [
  { name: '빵', type: 'food', val: 28, desc: '허기 +28 · 굶주림 완화' },
  { name: '생수', type: 'food', val: 14, desc: '허기 +14 · 갈증 해소' },
  { name: '붕대', type: 'heal', val: 5, cures: ['출혈'], desc: 'HP +5 · 출혈 치료' },
  { name: '사과', type: 'food', val: 16, desc: '허기 +16' },
  { name: '반창고', type: 'heal', val: 3, cures: [], desc: 'HP +3 · 가벼운 상처 회복' }
];

function sanitizeBagForExternalSync(bag, forceMask = false) {
  const arr = Array.isArray(bag) ? bag : [];
  const shouldMask = forceMask || (play.gameMode === 'infection');
  return arr.map((it, idx) => {
    if (!it) return null;
    if (shouldMask && ZOMBIE_HIDDEN_ITEM_TYPES.has(it.type)) {
      const seedStr = String(it.uid || it.name || idx);
      let hash = idx;
      for (let i = 0; i < seedStr.length; i++) hash = ((hash * 31) + seedStr.charCodeAt(i)) | 0;
      const decoy = ZOMBIE_DECOY_ITEMS[Math.abs(hash) % ZOMBIE_DECOY_ITEMS.length];
      return { uid: it.uid || `dec_${idx}`, ...decoy };
    }
    return {
      uid: it.uid, name: it.name, type: it.type, atk: it.atk, kind: it.kind,
      statusEffect: it.statusEffect || null, statusChance: it.statusChance || 0,
      val: it.val, dura: it.dura, maxDura: it.maxDura, shield: it.shield,
      uses: it.uses, cures: it.cures, desc: it.desc
    };
  }).filter(Boolean);
}

function buildMyCombatStatePayload() {
  const c = getPickedChar();
  const w = play.me.weapon || { name: '맨손', baseAtk: 1, atk: 1, kind: '근접' };
  return {
    str: c?.str || 1,
    agi: c?.agi || 1,
    luk: c?.luk || 1,
    dex: c?.dex || 1,
    club: c?.club || '천문부',
    weapon: {
      name: w.name || '맨손',
      baseAtk: w.baseAtk ?? w.atk ?? 1,
      atk: w.atk ?? w.baseAtk ?? 1,
      kind: w.kind || '근접',
      statusEffect: w.statusEffect || null,
      statusChance: w.statusChance || 0,
      dura: w.dura ?? null,
      maxDura: w.maxDura ?? null
    },
    shield: Math.max(0, play.me.shield || 0),
    conditions: getActiveConditions(play.me.conditions),
    allies: [...(play.me.allies || [])],
    hunger: play.me.hunger ?? 100,
    sleepMinutes: play.nightSleepMinutes || 0,
    sleeping: Boolean(isSleepingNow),
    actionKind: play.actionKind || null,
    bag: sanitizeBagForExternalSync(play.me.bag)
  };
}

async function syncMyCombatStateToDb() {
  if (!sb || !play.code || !play.pid || play.isSolo) return;
  const payload = buildMyCombatStatePayload();
  try {
    await sb.from('room_players').update({ combat_state: payload }).eq('id', play.pid);
  } catch (e) {}
}

async function callServerRpc(fnName, params) {
  if (!sb) return { ok: false, error: '서버에 연결되지 않았습니다.' };
  const { data, error } = await sb.rpc(fnName, params);
  if (error) {
    const msg = String(error.message || '');
    if ((error.code === '42883' || error.code === 'PGRST202' || msg.includes('Could not find the function')) && !rpcMissingWarned) {
      rpcMissingWarned = true;
      appendGameLog('[시스템] Supabase SQL 마이그레이션(supabase_migration.sql)이 아직 적용되지 않았습니다. SQL Editor에서 실행해 주세요.', true);
    }
    return { ok: false, error: msg, rpcMissing: error.code === '42883' || error.code === 'PGRST202' };
  }
  return data || { ok: false, error: '빈 서버 응답' };
}

function rebuildInBattleSetFromServerBattles() {
  inBattlePlayersSet.clear();
  Object.values(activeServerBattles || {}).forEach(b => {
    if (!b || b.status !== 'active') return;
    [...(b.side_a || []), ...(b.side_b || [])].forEach(f => {
      if (f && f.name && (f.hp ?? 0) > 0) inBattlePlayersSet.add(f.name);
    });
  });
}

function isAnyHumanAlly(npcName) {
  if (!npcName) return false;
  if ((play.me.allies || []).includes(npcName)) return true;
  for (const p of (play.players || [])) {
    if (!p.is_npc && p.alive) {
      const csAllies = Array.isArray(p.combat_state?.allies) ? p.combat_state.allies : [];
      if (csAllies.includes(npcName)) return true;
      const hAllies = Array.isArray(humanStateMap[p.name]?.allies) ? humanStateMap[p.name].allies : [];
      if (hAllies.includes(npcName)) return true;
    }
  }
  return false;
}

function getZoneEdgesMap() {
  const m = {};
  ISLAND_ZONES.forEach(z => { m[z.id] = z.edges || []; });
  return m;
}

const ROOM_PLAYERS_LITE_COLS = 'id, room_code, name, exp_number, club, zone, hp, alive, is_npc, combat_state';

async function reconcileRoomStateFromServer() {
  if (!sb || play.finished || play.isSolo || !play.code) return;
  if (!document.getElementById('viewGame')?.classList.contains('active')) return;
  try {
    const [{ data: latestPlayers }, { data: activeBattles }, { data: roomRow }, { data: supplyRows }] = await Promise.all([
      sb.from('room_players').select(ROOM_PLAYERS_LITE_COLS).eq('room_code', play.code),
      sb.from('room_battles').select('*').eq('room_code', play.code).eq('status', 'active'),
      sb.from('rooms').select('status, banned_zones, host_name').eq('code', play.code).maybeSingle(),
      sb.from('room_supply_drops').select('*').eq('room_code', play.code).order('created_at', { ascending: false }).limit(1)
    ]);

    const myName = getPickedChar()?.name;

    if (roomRow) {
      const rawBanned = Array.isArray(roomRow.banned_zones) ? roomRow.banned_zones : [];
      play.banned = rawBanned.filter(z => typeof z === 'string');

      // 연인식 초기 페어 누락 방지 (비방장이 실시간 이벤트를 놓쳤을 때 방 옵션에서 복구)
      const waitOpt = rawBanned.find(x => x && typeof x === 'object' && x.__waitOpt);
      if (play.gameMode === 'lover' && Array.isArray(waitOpt?.npcAlliances) && waitOpt.npcAlliances.length > 0 && npcAlliances.length === 0) {
        npcAlliances = waitOpt.npcAlliances.map(pair => [pair[0], pair[1]]);
      }
      if (play.gameMode === 'lover' && myName && !play.hadInitialPartner && play.me.allies.length === 0 && waitOpt?.loverPairs?.[myName]) {
        const myP = waitOpt.loverPairs[myName];
        play.me.allies = [myP];
        play.me.selectedAlly = myP;
        play.hadInitialPartner = true;
        play.initialPartnerName = myP;
        play.allyCount = Math.max(play.allyCount || 0, 1);
        const zId = waitOpt.loverZones?.[myName];
        if (zId && play.me.zone !== zId && !play.actionKind) {
          play.me.zone = zId;
          if (play.pid) await sb.from('room_players').update({ zone: zId }).eq('id', play.pid);
        }
        await syncMyCombatStateToDb();
      }

      if (roomRow.host_name && roomRow.host_name === myName) {
        play.host = true;
      }
      if (roomRow.status === 'finished' && !play.finished && !endgameTriggered) {
        if (Array.isArray(latestPlayers) && latestPlayers.length > 0) applySyncedPlayersSnapshot(latestPlayers);
        const aliveNow = (play.players || []).filter(p => p.alive);
        const myPartner = (play.me.allies || [])[0];
        if (play.me.alive && play.gameMode === 'lover' && aliveNow.length === 2 && myPartner && aliveNow.some(p => p.name === myPartner)) {
          await playLoverPairWinEnding(myPartner);
          return;
        }
        if (play.me.alive && play.gameMode !== 'lover' && aliveNow.length === 1 && String(aliveNow[0]?.id) === String(play.pid)) {
          await playAdultWinEnding();
          return;
        }
        if (play.me.alive) {
          const leftRank = Math.max(2, aliveNow.length);
          play.deathReason = '다른 참가자의 탈출로 실험 강제 종료';
          play.deathRank = leftRank;
          await recordCharResult(leftRank, false);
          await finishAndCleanupRoom('실험 강제 종료', play.deathReason, leftRank, true);
        } else {
          await finishAndCleanupRoom('관전 종료', play.deathReason || '관전 종료', play.deathRank || Math.max(2, aliveNow.length + 1), true);
        }
        return;
      }
    }

    if (Array.isArray(supplyRows) && supplyRows.length > 0) {
      activeSupplyDrop = supplyRows[0];
      if (Number(activeSupplyDrop.day_num) >= 2) day2SupplyTriggered = true;
    }

    if (Array.isArray(latestPlayers) && latestPlayers.length > 0) {
      applySyncedPlayersSnapshot(latestPlayers);
    }

    // 진행 중인 서버 전투 스냅샷 복구 (와이파이 재연결 / 모달 누락 보정)
    activeServerBattles = {};
    (activeBattles || []).forEach(b => {
      activeServerBattles[b.id] = b;
      syncLocalClashFromServerRow(b);
    });
    rebuildInBattleSetFromServerBattles();

    const myActiveBat = (activeBattles || []).find(b =>
      [...(b.side_a || []), ...(b.side_b || [])].some(f => (String(f.id) === String(play.pid) || f.name === myName) && (f.hp ?? 0) > 0)
    );
    if (myActiveBat && play.me.alive) {
      await applyServerBattleUpdate(myActiveBat, true);
    } else if (modalState.mode === 'battle' && modalState.isMultiBattle && modalState.battleId && !activeServerBattles[modalState.battleId]) {
      const { data: endedBat } = await sb.from('room_battles').select('*').eq('id', modalState.battleId).maybeSingle();
      if (endedBat) await applyServerBattleUpdate(endedBat, false);
      else closeCenterModal();
    } else if (modalState.mode === 'spectate_battle' && modalState.battleId) {
      const liveSpec = activeServerBattles[modalState.battleId];
      if (liveSpec) renderSpectatorBattleModal(syncLocalClashFromServerRow(liveSpec));
      else {
        const { data: endedSpec } = await sb.from('room_battles').select('*').eq('id', modalState.battleId).maybeSingle();
        if (endedSpec) renderSpectatorBattleModal(syncLocalClashFromServerRow(endedSpec));
      }
    }

    // 와이파이 끊김/지연 동안 놓친 일반·유령 채팅 복구 (renderedChatMsgIds 중복 제거)
    if (myName) {
      const chatSinceIso = new Date(Date.now() - 90000).toISOString();
      const { data: missedChats } = await sb.from('room_messages')
        .select('id, sender, zone, msg_type, content, created_at')
        .eq('room_code', play.code)
        .in('msg_type', ['normal', 'ghost'])
        .gte('created_at', chatSinceIso)
        .order('created_at', { ascending: true })
        .limit(35);
      (missedChats || []).forEach(m => {
        if (!m || (m.id && renderedChatMsgIds.has(m.id))) return;
        if (m.id) renderedChatMsgIds.add(m.id);
        if (String(m.sender || '').trim() === String(myName || '').trim()) return;
        const targetZone = String(m.zone || play.me.zone || '').trim();
        const zObj = ISLAND_ZONES.find(x => x.id === targetZone);
        const isGhost = m.msg_type === 'ghost';
        const senderLabel = isGhost ? `[사망] ${m.sender}` : m.sender;
        fullSessionChatLog.push({
          time: fmtClock(),
          zoneName: zObj ? zObj.name : (targetZone || '전체'),
          sender: senderLabel,
          text: m.content,
          isSys: false,
          isGhost,
          avatar: getParticipantAvatar(m.sender)
        });
        addChatMessage(senderLabel, m.content, null, false, targetZone, false, { isGhost });
      });
    }

    // 놓친 동행 이동 요청/응답 복구 (최근 45초 이내 p2p_evt 확인)
    if (play.me.alive && myName) {
      const sinceIso = new Date(Date.now() - 45000).toISOString();
      const { data: recentP2p } = await sb.from('room_messages')
        .select('sender, content, created_at')
        .eq('room_code', play.code)
        .eq('msg_type', 'p2p_evt')
        .gte('created_at', sinceIso)
        .order('created_at', { ascending: true })
        .limit(20);
      (recentP2p || []).forEach(m => {
        if (m.sender === myName) return;
        try {
          const ev = JSON.parse(m.content || '{}');
          if (ev.kind === 'lover_pairs' && ev.pairs && ev.pairs[myName] && !play.hadInitialPartner && play.me.allies.length === 0) {
            const pName = ev.pairs[myName];
            play.me.allies = [pName];
            play.me.selectedAlly = pName;
            play.hadInitialPartner = true;
            play.initialPartnerName = pName;
            play.allyCount = Math.max(play.allyCount || 0, 1);
            syncMyCombatStateToDb();
            return;
          }
          if (ev.to !== myName) return;
          if (ev.kind === 'move_req' && typeof handleIncomingGroupMoveRequest === 'function') {
            handleIncomingGroupMoveRequest(m.sender, ev.destId, ev.destName, ev.reqId, ev.reqSecs);
          } else if (ev.kind === 'move_res' && typeof handleIncomingGroupMoveResponse === 'function') {
            handleIncomingGroupMoveResponse(m.sender, ev);
          }
        } catch (e) {}
      });
    }

    refreshGameUI();
    drawIslandMap();
  } catch (e) {}
}

function applySyncedPlayersSnapshot(latestPlayers) {
  const prevById = new Map((play.players || []).map(p => [String(p.id), p]));
  play.players = latestPlayers.map(p => {
    const prev = prevById.get(String(p.id));
    return (p.stats == null && prev && prev.stats != null) ? { ...p, stats: prev.stats } : p;
  });
  const myName = getPickedChar()?.name;
  play.players.forEach(p => {
    const st = parsePlayerStats(p);
    const cs = (p.combat_state && typeof p.combat_state === 'object') ? p.combat_state : {};
    if (!p.is_npc) {
      const prev = humanStateMap[p.name] || {};
      humanStateMap[p.name] = {
        ...prev,
        hp: p.hp ?? prev.hp ?? MAX_HP,
        alive: p.alive !== false,
        zone: p.zone ?? prev.zone,
        hunger: cs.hunger ?? prev.hunger ?? 100,
        sleepMinutes: cs.sleepMinutes ?? prev.sleepMinutes ?? 0,
        conditions: Array.isArray(cs.conditions) ? cs.conditions : (prev.conditions || []),
        condition: formatConditionsText(Array.isArray(cs.conditions) ? cs.conditions : (prev.condition || '양호')),
        sleeping: cs.sleeping ?? prev.sleeping ?? false,
        actionKind: cs.actionKind ?? prev.actionKind ?? null,
        bag: Array.isArray(cs.bag) ? cs.bag : (prev.bag || []),
        allies: Array.isArray(cs.allies) ? cs.allies : (prev.allies || []),
        shield: cs.shield ?? prev.shield ?? 0,
        weapon: cs.weapon ?? prev.weapon ?? null,
        avatar: prev.avatar || st.avatar || p.avatar_data || null
      };
    } else if (npcStateMap[p.name]) {
      npcStateMap[p.name].hp = p.hp ?? npcStateMap[p.name].hp;
      if (Array.isArray(cs.conditions)) {
        npcStateMap[p.name].condition = formatConditionsText(cs.conditions);
      }
      if (cs.weapon && cs.weapon.name) {
        npcStateMap[p.name].equippedWeapon = cs.weapon;
      }
      if (typeof cs.shield === 'number') {
        npcStateMap[p.name].shield = Math.max(0, cs.shield);
      }
    }
  });

  const myRow = latestPlayers.find(p => String(p.id) === String(play.pid) || (!p.is_npc && p.name === myName));
  if (myRow) {
    const myCs = (myRow.combat_state && typeof myRow.combat_state === 'object') ? myRow.combat_state : {};
    if (typeof myRow.hp === 'number' && play.me.alive) {
      play.me.hp = Math.max(0, Math.min(play.me.maxHp, myRow.hp));
    }
    if (typeof myCs.shield === 'number') play.me.shield = Math.max(0, myCs.shield);
    if (Array.isArray(myCs.conditions)) {
      myCs.conditions.forEach(cn => addMyCondition(cn));
    }
    if (play.me.alive && (myRow.alive === false || (typeof myRow.hp === 'number' && myRow.hp <= 0))) {
      play.me.hp = 0;
      if (modalState.mode === 'battle') closeCenterModal();
      handleMeDead(play.deathReason || '교전/폭발로 치명상');
    }
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !play.finished && !play.isSolo && play.code) {
    reconcileRoomStateFromServer();
  }
});
window.addEventListener('online', () => {
  if (!play.finished && !play.isSolo && play.code) {
    reconcileRoomStateFromServer();
  }
});

// =========================================================================
// 인증 및 캐릭터 관리
// =========================================================================
const SAVED_ID_KEY = 'yeoninsiki_saved_id';

function openAuthView(m) {
  authMode = m;
  const savedId = (m === 'login') ? (localStorage.getItem(SAVED_ID_KEY) || '') : '';
  document.getElementById('authIdInput').value = savedId;
  document.getElementById('authPwInput').value = '';
  document.getElementById('authActionBtn').textContent = m === 'login' ? '로그인' : '회원가입';
  document.getElementById('authStatusMsg').textContent = '';
  showView('viewAuth');
}

async function submitAuthView() {
  const id = document.getElementById('authIdInput').value.trim();
  const pw = document.getElementById('authPwInput').value.trim();
  const msg = document.getElementById('authStatusMsg');
  if (!/^[A-Za-z0-9]+$/.test(id)) { msg.textContent = '아이디는 영문·숫자만 입력하세요.'; return; }
  if (!/^[0-9]{4}$/.test(pw)) { msg.textContent = '비밀번호는 숫자 4자리여야 합니다.'; return; }
  if (!sb) { msg.textContent = '서버 클라이언트를 불러오지 못했습니다. 새로고침해 주세요.'; return; }

  try {
    if (authMode === 'signup') {
      const { data: dup, error: dupErr } = await sb.from('game_users').select('id').eq('username', id).maybeSingle();
      if (dupErr) { msg.textContent = `서버 연결 오류: ${dupErr.message || 'Supabase 일시 정지 여부를 확인하세요.'}`; return; }
      if (dup) { msg.textContent = '이미 존재하는 아이디입니다.'; return; }
      const { data: created, error } = await sb.from('game_users').insert([{ username: id, password: pw }]).select().single();
      if (error) { msg.textContent = error.message; return; }
      acct = created;
      try { localStorage.setItem(SAVED_ID_KEY, id); } catch (e) {}
      await reloadAcct();
      openNewCreator();
    } else {
      const { data: found, error } = await sb.from('game_users').select('*').eq('username', id).eq('password', pw).maybeSingle();
      if (error) { msg.textContent = `서버 연결 오류: ${error.message || 'Supabase 일시 정지 여부를 확인하세요.'}`; return; }
      if (!found) { msg.textContent = '아이디 또는 비밀번호가 맞지 않습니다.'; return; }
      acct = found;
      try { localStorage.setItem(SAVED_ID_KEY, id); } catch (e) {}
      await reloadAcct();
      if (charList.length === 0) openNewCreator();
      else openPickerView();
    }
  } catch (e) {
    msg.textContent = '서버에 연결할 수 없습니다. Supabase 프로젝트가 일시 정지(Paused) 상태인지 확인해 주세요.';
  }
}

async function reloadAcct() {
  if (!acct) return;
  const { data: cs } = await sb.from('user_characters').select('*').eq('user_id', acct.id).order('created_at', { ascending: true });
  charList = cs || [];
  const { data: fs } = await sb.from('user_friends').select('*').eq('user_id', acct.id).order('created_at', { ascending: true });
  friendList = fs || [];
}

function openNewCreator() {
  editingCharId = null;
  draft.expNo = Math.floor(Math.random() * 89) + 11;
  draft.club = '천문부';
  draft.stats = { str: 1, agi: 1, luk: 1, dex: 1 };
  draft.avatar = null;
  const nameIn = document.getElementById('creatorNameInput');
  const msgEl = document.getElementById('creatorMsg');
  if (nameIn) nameIn.value = '';
  if (msgEl) msgEl.textContent = '';
  drawCreatorClubs();
  renderCreator();
  showView('viewCreator');
}

function editCurrentChar() {
  const c = getPickedChar();
  if (!c) return;
  editingCharId = c.id;
  draft.expNo = c.exp_number;
  draft.stats = {
    str: Math.min(6, Math.max(1, c.str || 1)),
    agi: Math.min(6, Math.max(1, c.agi || 1)),
    luk: Math.min(6, Math.max(1, c.luk || 1)),
    dex: Math.min(6, Math.max(1, c.dex || 1))
  };
  draft.avatar = c.avatar_data || null;
  const known = CLUB_DATA.some(x => x.name === c.club);
  draft.club = known ? c.club : '천문부';
  const nameIn = document.getElementById('creatorNameInput');
  const msgEl = document.getElementById('creatorMsg');
  if (nameIn) nameIn.value = c.name;
  if (msgEl) msgEl.textContent = '';
  drawCreatorClubs();
  renderCreator();
  showView('viewCreator');
}

function drawCreatorClubs() {
  const grid = document.getElementById('creatorClubGrid');
  if (!grid) return;
  grid.innerHTML = '';
  CLUB_DATA.forEach(cl => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'club-btn' + (draft.club === cl.name ? ' on' : '');
    b.textContent = cl.name;
    b.onclick = () => {
      draft.club = cl.name;
      drawCreatorClubs();
      renderCreator();
    };
    grid.appendChild(b);
  });
}

function usedExtraPts() {
  return (draft.stats.str - 1) + (draft.stats.agi - 1) + (draft.stats.luk - 1) + (draft.stats.dex - 1);
}

function adjStat(k, d) {
  const v = draft.stats[k] + d;
  if (v < 1 || v > 6) return;
  if (d > 0 && usedExtraPts() >= 8) return;
  draft.stats[k] = v;
  renderCreator();
}

function randomizeCreator() {
  draft.expNo = Math.floor(Math.random() * 89) + 11;
  draft.club = CLUB_DATA[Math.floor(Math.random() * CLUB_DATA.length)].name;
  draft.stats = { str: 1, agi: 1, luk: 1, dex: 1 };
  const keys = ['str', 'agi', 'luk', 'dex'];
  let rem = 8, guard = 0;
  while (rem > 0 && guard < 200) {
    guard++;
    const rk = keys[Math.floor(Math.random() * keys.length)];
    if (draft.stats[rk] < 6) { draft.stats[rk]++; rem--; }
  }
  drawCreatorClubs();
  renderCreator();
}

function onCreatorAvatar(ev) {
  const f = ev.target.files[0];
  if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width = 128;
        cv.height = 128;
        const ctx = cv.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
   ctx.clearRect(0, 0, 128, 128);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 128, 128);
        draft.avatar = cv.toDataURL('image/png');
      } catch (e) {
        draft.avatar = fr.result;
      }
      renderCreator();
    };
    img.onerror = () => {
      draft.avatar = fr.result;
      renderCreator();
    };
    img.src = fr.result;
  };
  fr.readAsDataURL(f);
}

function renderCreator() {
  const name = document.getElementById('creatorNameInput').value.trim();
  const rem = 8 - usedExtraPts();
  document.getElementById('creatorExpNo').textContent = draft.expNo;
  document.getElementById('creatorRemPts').textContent = rem;

  const avBox = document.getElementById('creatorAvatarBox');
  const safeCreatorAv = safeImgUrl(draft.avatar);
  avBox.innerHTML = safeCreatorAv ? `<img src="${safeCreatorAv}" alt="">` : '+';

  ['str', 'agi', 'luk', 'dex'].forEach(k => {
    const val = draft.stats[k];
    document.getElementById('cval-' + k).textContent = val;
    document.getElementById('btn-dec-' + k).disabled = val <= 1;
    document.getElementById('btn-inc-' + k).disabled = val >= 6 || rem <= 0;
    const pEl = document.getElementById('cpips-' + k);
    pEl.innerHTML = '';
    for (let i = 1; i <= 6; i++) {
      const sp = document.createElement('span');
      sp.className = 'sq-pip' + (i <= val ? ' fill' : '');
      pEl.appendChild(sp);
    }
  });

  const found = CLUB_DATA.find(c => c.name === draft.club) || CLUB_DATA[4];
  document.getElementById('clogName').textContent = name || '???';
  document.getElementById('clogSub').textContent = `실험체-${draft.expNo} · ${found.name}`;
  document.getElementById('clogClubStory').textContent = found.story;
  document.getElementById('clogClubPerk').textContent = found.perk;

  const s = draft.stats;
  document.getElementById('clogStatLines').innerHTML = `
    <div>근력 ${s.str} — 무기 공격력 보정 +${getStrBonus(s.str)}</div>
    <div>민첩 ${s.agi} — 회피율 ${Math.min(40, Math.max(3, (s.agi - 1) * 5))}%, 도주 및 선제 행동 보정</div>
    <div>운 ${s.luk} — 탐색 성공률 ${Math.min(92, 62 + (s.luk - 1) * 5)}%</div>
    <div>재주 ${s.dex} — 설득 및 교류 효율 보정</div>
  `;
}

async function saveCreator() {
  const msg = document.getElementById('creatorMsg');
  const name = document.getElementById('creatorNameInput').value.trim();
  if (!name) { msg.textContent = '이름을 입력하세요.'; return; }
  if (!editingCharId && charList.length >= 5) { msg.textContent = '최대 5명까지만 생성 가능합니다.'; return; }

  const payload = {
    user_id: acct.id, exp_number: draft.expNo, name, club: draft.club, custom_club_desc: null,
    str: draft.stats.str, agi: draft.stats.agi, luk: draft.stats.luk, dex: draft.stats.dex, avatar_data: draft.avatar
  };

  if (editingCharId) {
    const { error } = await sb.from('user_characters').update(payload).eq('id', editingCharId);
    if (error) { msg.textContent = error.message; return; }
    pickedCharId = editingCharId;
  } else {
    const { data, error } = await sb.from('user_characters').insert([payload]).select().single();
    if (error) { msg.textContent = error.message; return; }
    pickedCharId = data.id;
  }
  await reloadAcct();
  openDetailView(pickedCharId);
}

function openPickerView() {
  document.getElementById('pickerMsg').textContent = '';
  document.getElementById('pickerAcctInfo').textContent = acct ? `${acct.username} · ${charList.length}/5` : '';
  const list = document.getElementById('pickerCardList');
  list.innerHTML = '';

  charList.forEach(c => {
    const bestTxt = c.best_rank ? `${c.best_rank}위` : '-';
    const card = document.createElement('div');
    card.className = 'char-pick-card';
    card.onclick = () => openDetailView(c.id);
    const thumb = c.avatar_data ? `<img src="${c.avatar_data}" alt="">` : esc(c.name.slice(0, 1));
    card.innerHTML = `
      <div class="mini-portrait">${thumb}</div>
      <div>
        <div style="font-size:18px; font-weight:bold; color:#fff; margin-bottom:3px;">${esc(c.name)}</div>
        <div style="font-size:13px; color:#c7d6f5; margin-bottom:3px;">실험체-${c.exp_number} · ${esc(c.club)}</div>
        <div style="font-size:13px; color:#9ab4e6;">${c.plays || 0}회 · 1위 ${c.wins || 0} · 최고 ${bestTxt}</div>
      </div>`;
    list.appendChild(card);
  });

  if (charList.length < 5) {
    const addSlot = document.createElement('div');
    addSlot.className = 'dashed-add-slot';
    addSlot.textContent = '+ 새 캐릭터 만들기';
    addSlot.onclick = () => openNewCreator();
    list.appendChild(addSlot);
  }
  showView('viewPicker');
}

function getPickedChar() { return charList.find(c => String(c.id) === String(pickedCharId)) || null; }

function parseCharMeta(c) {
  const emptyCounts = { top3: 0, top5: 0, adultWins: 0, loverWins: 0, deaths: 0, totalKills: 0, bareKills: 0 };
  const empty = { ranks: [], titles: [], equipped: null, counts: { ...emptyCounts } };
  if (!c || !c.title) return empty;
  try {
    const parsed = JSON.parse(c.title);
    if (Array.isArray(parsed)) {
      return { ranks: parsed.map(Number).filter(n => n >= 1 && n <= 32), titles: [], equipped: null, counts: { ...emptyCounts } };
    }
    if (parsed && typeof parsed === 'object') {
      const ranks = Array.isArray(parsed.ranks) ? parsed.ranks.map(Number).filter(n => n >= 1 && n <= 32) : [];
      const validIds = new Set(TITLE_CATALOG.map(t => t.id));
      const titles = Array.isArray(parsed.titles) ? [...new Set(parsed.titles.filter(id => validIds.has(id)))] : [];
      const equipped = (parsed.equipped && titles.includes(parsed.equipped)) ? parsed.equipped : null;
      const rawC = parsed.counts && typeof parsed.counts === 'object' ? parsed.counts : {};
      const counts = {
        top3: Math.max(0, Number(rawC.top3 || 0)),
        top5: Math.max(0, Number(rawC.top5 || 0)),
        adultWins: Math.max(0, Number(rawC.adultWins || 0)),
        loverWins: Math.max(0, Number(rawC.loverWins || 0)),
        deaths: Math.max(0, Number(rawC.deaths || 0)),
        totalKills: Math.max(0, Number(rawC.totalKills || 0)),
        bareKills: Math.max(0, Number(rawC.bareKills || 0))
      };
      return { ranks, titles, equipped, counts };
    }
  } catch (e) {}
  return empty;
}

function serializeCharMeta(meta) {
  return JSON.stringify({
    ranks: (meta.ranks || []).slice(0, 15),
    titles: [...new Set(meta.titles || [])],
    equipped: meta.equipped || null,
    counts: meta.counts || { top3: 0, top5: 0, adultWins: 0, loverWins: 0, deaths: 0, totalKills: 0, bareKills: 0 }
  });
}

// 칭호 획득 알림 팝업 큐 (비차단 토스트 · DB 쓰기 0회)
let _titleToastQueue = [];
let _titleToastShowing = false;
function _drainTitleToastQueue() {
  if (_titleToastShowing || !_titleToastQueue.length || typeof document === 'undefined') return;
  _titleToastShowing = true;
  const t = _titleToastQueue.shift();
  const el = document.createElement('div');
  el.className = 'title-unlock-toast';
  const kindLbl = t.hidden ? '★ 히든 칭호 획득' : '■ 칭호 획득';
  el.innerHTML = `
    <div class="tut-head">${kindLbl}</div>
    <div class="tut-name">[${esc(t.name)}]</div>
    <div class="tut-desc">${esc(t.desc || '')}</div>`;
  document.body.appendChild(el);
  try { if (typeof sfx !== 'undefined' && sfx.titleUnlock) sfx.titleUnlock(Boolean(t.hidden)); } catch (e) {}
  setTimeout(() => el.classList.add('show'), 25);
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => {
      try { el.remove(); } catch (e) {}
      _titleToastShowing = false;
      _drainTitleToastQueue();
    }, 260);
  }, 2800);
}
function queueTitleUnlockToasts(titleObjs) {
  if (!Array.isArray(titleObjs) || !titleObjs.length) return;
  titleObjs.forEach(t => { if (t && t.name) _titleToastQueue.push(t); });
  _drainTitleToastQueue();
}
function triggerMidMatchTitleToast(titleId) {
  if (!titleId) return;
  play.toastedTitleIds = play.toastedTitleIds || [];
  if (play.toastedTitleIds.includes(titleId)) return;
  const infMidIds = new Set(['vaccine_maker', 'dna_detective', 'fortress_builder', 'midnight_hunter']);
  if (play.gameMode === 'infection' && !infMidIds.has(titleId)) return;
  const c = getPickedChar();
  if (!c) return;
  const owned = new Set(parseCharMeta(c).titles || []);
  play.toastedTitleIds.push(titleId);
  if (owned.has(titleId)) return;
  const obj = TITLE_CATALOG.find(t => t.id === titleId);
  if (!obj) return;
  queueTitleUnlockToasts([obj]);
  appendGameLog(`[${fmtClock()}] 【칭호 획득】 [${obj.name}] — ${obj.desc}`, true);
}

// 게임 중 달성 가능한 모든 칭호 자동 감지 (메모리 연산 · DB 쓰기 0회)
function checkMidMatchTitleToasts() {
  if (play.finished) return;
  if (play.gameMode === 'infection') {
    const infState = (typeof infectionState !== 'undefined' && infectionState) ? infectionState : null;
    if (play.vaccineCrafted) triggerMidMatchTitleToast('vaccine_maker');
    if (play.dnaScanned) triggerMidMatchTitleToast('dna_detective');
    if ((play.barricadeBuildCount || 0) >= 3) triggerMidMatchTitleToast('fortress_builder');
    if (infState && (infState.infectedKillCount || 0) >= 3) triggerMidMatchTitleToast('midnight_hunter');
    return;
  }

  const kills = play.killCount || 0;
  const combats = play.combatCount || 0;
  const searches = play.searchCount || 0;
  const itemGains = play.itemGainCount || 0;
  const itemUses = play.itemUseCount || 0;
  const moves = play.moveCount || 0;
  const socials = play.socialCount || 0;
  const distinctSocials = Array.isArray(play.socialTargets) ? play.socialTargets.length : 0;
  const allies = play.allyCount || 0;
  const maxAffHearts = Math.max(0, ...Object.values(affinityMap || {}).map(Number));
  const curHour = Math.floor((play.minutes % 1440) / 60);
  const killedNames = Array.isArray(play.killedNames) ? play.killedNames : [];

  // 전투 & 무장
  if (kills >= 1) triggerMidMatchTitleToast('first_blood');
  if (kills >= 2) triggerMidMatchTitleToast('kill_2');
  if (kills >= 4) triggerMidMatchTitleToast('blood_class');
  if (kills >= 7) triggerMidMatchTitleToast('island_predator');
  if (kills >= 10) triggerMidMatchTitleToast('kill_10');
  if (combats >= 8) triggerMidMatchTitleToast('brawler_8');
  if ((play.rangedKillCount || 0) >= 2) triggerMidMatchTitleToast('sniper');
  if ((play.nightKillCount || 0) >= 2) triggerMidMatchTitleToast('night_stalker');
  if (play.wonOutnumbered) triggerMidMatchTitleToast('one_vs_many');
  if ((play.mineKillCount || 0) >= 1) triggerMidMatchTitleToast('mine_master');
  if ((play.counterKillCount || 0) >= 1) triggerMidMatchTitleToast('counter_strike');
  if ((play.statusKillCount || 0) >= 1) triggerMidMatchTitleToast('status_killer');
  if ((play.weaponBrokeCount || 0) >= 1) triggerMidMatchTitleToast('broken_blade');
  if (play.ambushWin) triggerMidMatchTitleToast('ambush_survivor');
  if (play.sealedArmKill) triggerMidMatchTitleToast('sealed_right_arm');
  if ((play.firstStrikeCount || 0) >= 4) triggerMidMatchTitleToast('first_mover_4');
  if ((play.smokeUseCount || 0) >= 2) triggerMidMatchTitleToast('smoke_master');
  if (play.killedFormerAlly) triggerMidMatchTitleToast('former_ally_kill');

  // 탐색 · 파밍 · 생존
  if (play.reachedDay2Dawn || (play.day >= 2 && curHour >= 6)) triggerMidMatchTitleToast('day2_dawn');
  if (play.reachedDay3Dawn || (play.day >= 3 && curHour >= 6)) triggerMidMatchTitleToast('dawn_watcher');
  if (play.reachedDay4Dawn || (play.day >= 4 && curHour >= 6)) triggerMidMatchTitleToast('day4_dawn');
  if ((play.reachedDay2Dawn || (play.day >= 2 && curHour >= 6)) && !play.hadFlashlightInNight1) triggerMidMatchTitleToast('darkness_endured');
  if ((play.reachedDay2Dawn || (play.day >= 2 && curHour >= 6)) && moves === 0) triggerMidMatchTitleToast('hikikomori');
  if (searches >= 5) triggerMidMatchTitleToast('search_5');
  if (searches >= 15) triggerMidMatchTitleToast('treasure_seeker');
  if (searches >= 30) triggerMidMatchTitleToast('search_30');
  if (itemGains >= 15) triggerMidMatchTitleToast('hoarder_15');
  if (itemUses >= 8) triggerMidMatchTitleToast('field_medic');
  if (itemUses >= 15) triggerMidMatchTitleToast('master_user_15');
  if (play.supplyClaimed) triggerMidMatchTitleToast('supply_hunter');
  if ((play.fishCount || 0) >= 3) triggerMidMatchTitleToast('angler');
  if ((play.fishCount || 0) >= 6) triggerMidMatchTitleToast('sea_master');
  if (play.fishedOldBoot) triggerMidMatchTitleToast('old_boot');
  if (play.nightGuardBlocked) triggerMidMatchTitleToast('night_watch');
  if (moves >= 18) triggerMidMatchTitleToast('wanderer');
  if (moves >= 30) triggerMidMatchTitleToast('island_tour');
  if (Array.isArray(play.visitedZones) && play.visitedZones.length >= 12) triggerMidMatchTitleToast('tourist_12');
  if (Array.isArray(play.uniqueWeaponsObtained) && play.uniqueWeaponsObtained.length >= 6) triggerMidMatchTitleToast('weapon_collector');
  if ((play.rareFoundCount || 0) >= 4) triggerMidMatchTitleToast('treasure_hunter_4');
  if ((play.minePlantCount || 0) >= 3) triggerMidMatchTitleToast('trap_artisan');
  if ((play.wastefulHealCount || 0) >= 4) triggerMidMatchTitleToast('wasteful_healer');
  if ((play.fullBellyEatCount || 0) >= 5) triggerMidMatchTitleToast('full_belly_pig');
  if ((play.ghostChatCount || 0) >= 20) triggerMidMatchTitleToast('chatty_ghost');
  if ((play.totalSleepMinutesAll || 0) >= 720) triggerMidMatchTitleToast('sleepyhead');
  if ((play.fullBagMoveCount || 0) >= 15) triggerMidMatchTitleToast('pack_mule');
  if ((play.darkFumbleCount || 0) >= 5) triggerMidMatchTitleToast('dark_fumbler');
  if ((play.chatTalkCount || 0) >= 50) triggerMidMatchTitleToast('chatterbox_50');

  // 교류 · 동료 · NPC
  if (socials >= 1) triggerMidMatchTitleToast('first_talk');
  if (allies >= 1 || (play.me.allies || []).length >= 1) triggerMidMatchTitleToast('first_ally');
  if ((play.persuadeSuccessCount || 0) >= 1) triggerMidMatchTitleToast('silver_tongue');
  if ((play.persuadeSuccessCount || 0) >= 2 || socials >= 10) triggerMidMatchTitleToast('negotiator_8');
  if (maxAffHearts >= 5) triggerMidMatchTitleToast('eternal_vow');
  if (play.reachedDay2NightWithAlly) triggerMidMatchTitleToast('loyal_bond');
  if ((play.rescueCount || 0) >= 2) triggerMidMatchTitleToast('savior');
  if ((play.careCount || 0) >= 3) triggerMidMatchTitleToast('devotion');
  if ((play.careCount || 0) >= 6) triggerMidMatchTitleToast('white_angel');
  if ((play.giftGiveCount || 0) >= 5) triggerMidMatchTitleToast('generous_giver');
  if ((play.giftGiveCount || 0) >= 8) triggerMidMatchTitleToast('philanthropist_8');
  if ((play.sharedMealCount || 0) >= 3) triggerMidMatchTitleToast('shared_meal_3');
  if (play.fedEnemy) triggerMidMatchTitleToast('feed_the_enemy');
  if (distinctSocials >= 6 && socials >= 15) triggerMidMatchTitleToast('social_butterfly');
  if (killedNames.includes('미나모토 시즈카')) triggerMidMatchTitleToast('npc_shizuka_duel');
  if (killedNames.includes('타치바나 히나타')) triggerMidMatchTitleToast('npc_hinata_chef');
  if (getAffinity('아마미야 리코') >= 5) triggerMidMatchTitleToast('npc_riko_bond');
  if (killedNames.includes('키지마 유키')) triggerMidMatchTitleToast('npc_yuki_race');
  if (killedNames.includes('쿠로사와 렌')) triggerMidMatchTitleToast('npc_ren_archer');
  if (killedNames.includes('카미야 소마')) triggerMidMatchTitleToast('npc_soma_stage');
  if (killedNames.includes('사쿠라바 미오')) triggerMidMatchTitleToast('npc_mio_encore');
  if (getAffinity('호시노 아카리') >= 5) triggerMidMatchTitleToast('npc_akari_stars');
}

function parseCharRankHistory(c) {
  return parseCharMeta(c).ranks;
}

function getEquippedTitleObj(c) {
  const meta = parseCharMeta(c);
  if (!meta.equipped) return null;
  return TITLE_CATALOG.find(t => t.id === meta.equipped) || null;
}

function getEquippedTitleText(c) {
  const obj = getEquippedTitleObj(c);
  return obj ? obj.name : '';
}

async function equipCharTitle(titleId, currentFilter = 'all') {
  const c = getPickedChar();
  if (!c) return;
  const meta = parseCharMeta(c);
  if (titleId && !meta.titles.includes(titleId)) return;
  meta.equipped = (meta.equipped === titleId) ? null : (titleId || null);
  const serialized = serializeCharMeta(meta);
  c.title = serialized;
  if (sb) {
    try {
      await sb.from('user_characters').update({ title: serialized }).eq('id', c.id);
    } catch (e) {}
  }
  const inWaitRoom = document.getElementById('viewWaitRoom')?.classList.contains('active') && waitRoom.code && play.pid;
  if (inWaitRoom) {
    try {
      await sb.from('room_players').update({
        stats: {
          str: c.str, agi: c.agi, luk: c.luk, dex: c.dex,
          plays: c.plays || 0, wins: c.wins || 0, best_rank: c.best_rank || null,
          equipped_title: getEquippedTitleText(c) || '',
          ready: waitRoom.host ? true : Boolean(waitRoom.ready),
          is_host: Boolean(waitRoom.host),
          avatar: c.avatar_data || null
        }
      }).eq('id', play.pid);
      await reloadWaitRoomMembers();
    } catch (e) {}
  } else {
    openDetailView(c.id);
  }
  openTitleCatalogModal(currentFilter);
}

function openTitleCatalogModal(filterMode = 'all') {
  const c = getPickedChar();
  if (!c) return;
  const meta = parseCharMeta(c);
  const ownedSet = new Set(meta.titles || []);
  const totalCnt = TITLE_CATALOG.length;
  const ownedCnt = ownedSet.size;
  const unownedCnt = Math.max(0, totalCnt - ownedCnt);
  const hiddenCnt = TITLE_CATALOG.filter(t => t.hidden).length;

  const filtered = TITLE_CATALOG.filter(t => {
    if (filterMode === 'owned') return ownedSet.has(t.id);
    if (filterMode === 'unowned') return !ownedSet.has(t.id);
    if (filterMode === 'hidden') return t.hidden;
    return true;
  });

  const tabStyle = (mode) => filterMode === mode
    ? 'background:#eae2ce; color:#141c30; font-weight:bold; border:1px solid #090d18;'
    : 'background:#1b2642; color:#cfe0ff; border:1px solid #526a9c;';

  const rowsHtml = filtered.length
    ? filtered.map(t => {
        const owned = ownedSet.has(t.id);
        const equipped = meta.equipped === t.id;
        const condText = (t.hidden && !owned) ? '???? (히든 조건)' : t.desc;
        const badgeHtml = t.hidden
          ? `<span style="background:#141c30; color:#eae2ce; padding:1px 5px; font-size:10px; margin-right:4px;">히든</span>`
          : `<span style="background:#526a9c; color:#f5efe2; padding:1px 5px; font-size:10px; margin-right:4px;">공개</span>`;
        const rowBg = equipped
          ? 'background:#eae2ce; border:2px solid #141c30; color:#141c30;'
          : (owned ? 'background:#f5efe2; border:1px solid #141c30; color:#141c30;' : 'background:#dcd5c2; border:1px solid #8a8270; color:#4a4335; opacity:0.85;');
        const btnHtml = owned
          ? `<button type="button" class="modal-act-btn" style="padding:3px 9px; font-size:11px; flex-shrink:0; ${equipped ? 'background:#141c30; color:#eae2ce;' : ''}" onclick="equipCharTitle('${jsArg(t.id)}', '${jsArg(filterMode)}')">${equipped ? '장착 중 · 해제' : '장착하기'}</button>`
          : `<span style="font-size:11px; color:#5a5344; flex-shrink:0;">미획득</span>`;
        return `
          <div style="${rowBg} padding:7px 9px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div style="min-width:0; text-align:left;">
              <div style="font-size:13px; font-weight:bold; margin-bottom:2px;">${badgeHtml}${esc(t.name)}</div>
              <div style="font-size:11px; opacity:0.88;">${esc(condText)}</div>
            </div>
            ${btnHtml}
          </div>`;
      }).join('')
    : `<div style="padding:20px; text-align:center; font-size:12px; color:#555;">해당 분류에 표시할 칭호가 없습니다.</div>`;

  openCenterModal(`
    <div class="modal-top-bar" style="display:flex; justify-content:space-between; align-items:center;">
      <span>■ 칭호 도감 & 대표 칭호 선택 (${ownedCnt} / ${totalCnt})</span>
      <button type="button" class="ref-mini-btn" onclick="closeCenterModal()">닫기</button>
    </div>
    <div style="display:flex; gap:4px; margin-bottom:8px;">
      <button type="button" class="ref-mini-btn" style="flex:1; padding:5px 2px; font-size:11px; ${tabStyle('all')}" onclick="openTitleCatalogModal('all')">전체 (${totalCnt})</button>
      <button type="button" class="ref-mini-btn" style="flex:1; padding:5px 2px; font-size:11px; ${tabStyle('owned')}" onclick="openTitleCatalogModal('owned')">보유 (${ownedCnt})</button>
      <button type="button" class="ref-mini-btn" style="flex:1; padding:5px 2px; font-size:11px; ${tabStyle('unowned')}" onclick="openTitleCatalogModal('unowned')">미보유 (${unownedCnt})</button>
      <button type="button" class="ref-mini-btn" style="flex:1; padding:5px 2px; font-size:11px; ${tabStyle('hidden')}" onclick="openTitleCatalogModal('hidden')">히든 (${hiddenCnt})</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:5px; max-height:310px; overflow-y:auto; margin-bottom:8px; padding-right:2px;">
      ${rowsHtml}
    </div>
    <div style="display:flex; gap:6px;">
      ${meta.equipped ? `<button type="button" class="modal-act-btn" style="flex:1;" onclick="equipCharTitle(null, '${jsArg(filterMode)}')">대표 칭호 해제</button>` : ''}
      <button type="button" class="modal-act-btn" style="flex:1;" onclick="closeCenterModal()">완료</button>
    </div>
  `);
}

function openDetailView(id) {
  pickedCharId = id;
  const c = getPickedChar();
  if (!c) return openPickerView();
  const idx = charList.findIndex(x => x.id === id) + 1;
  const pBox = document.getElementById('detailPortrait');
  const safeDetailAv = safeImgUrl(c.avatar_data);
  pBox.innerHTML = safeDetailAv ? `<img src="${safeDetailAv}" alt="">` : esc(c.name.slice(0, 1));
  const eqTitle = getEquippedTitleText(c);
  document.getElementById('detailName').textContent = eqTitle ? `[${eqTitle}] ${c.name}` : c.name;
  document.getElementById('detailLine1').textContent = `실험체-${c.exp_number} · ${c.club} · 슬롯 ${idx}`;
  document.getElementById('detailStats').textContent = `근력 ${c.str} · 민첩 ${c.agi} · 운 ${c.luk} · 재주 ${c.dex}`;

  const meta = parseCharMeta(c);
  const eqEl = document.getElementById('detailEquippedTitle');
  if (eqEl) eqEl.textContent = eqTitle || '미장착';
  const catBtn = document.getElementById('detailTitleCatalogBtn');
  if (catBtn) catBtn.textContent = `칭호 선택 / 도감 (${meta.titles.length}/${TITLE_CATALOG.length})`;

  const hist = meta.ranks;
  const bestTxt = c.best_rank ? `${c.best_rank}위` : '-';
  const avgTxt = hist.length
    ? `${(hist.reduce((a, b) => a + b, 0) / hist.length).toFixed(1)}위`
    : (c.best_rank ? `${c.best_rank}위` : '-');

  document.getElementById('detailRecordLine').textContent =
    (c.plays || 0) === 0
      ? '첫 시뮬레이션을 앞두고 있다'
      : `총 ${c.plays}회 · 1위 ${c.wins || 0}회 · 최고 ${bestTxt} · 평균 ${avgTxt}`;

  const histEl = document.getElementById('detailRankHistoryVal');
  if (histEl) {
    if (hist.length > 0) {
      histEl.innerHTML = hist.map((r, i) => {
        const badgeStyle = r === 1
          ? 'background:#eae2ce;color:#141c30;padding:1px 5px;font-weight:bold;'
          : 'background:#1b2642;color:#dce8ff;border:1px solid #526a9c;padding:1px 5px;';
        return `<span style="display:inline-block;margin:2px 3px 2px 0;${badgeStyle}">${i === 0 ? '최근 ' : ''}${r}위</span>`;
      }).join('');
    } else if ((c.plays || 0) > 0 && c.best_rank) {
      histEl.textContent = `최고 기록 ${c.best_rank}위 (이전 버전 플레이 ${c.plays}회)`;
    } else {
      histEl.textContent = '아직 기록된 순위가 없습니다.';
    }
  }

  document.getElementById('detailAcctLine').textContent = `${acct.username} 계정으로 로그인됨`;
  document.getElementById('detailMsg').textContent = '';
  showView('viewDetail');
}

async function deleteCurrentChar() {
  const c = getPickedChar();
  if (!c) return;
  openConfirmModal('캐릭터 삭제', `'${c.name}' 캐릭터를 정말 삭제하시겠습니까?`, '삭제한다', '취소', async () => {
    await sb.from('user_characters').delete().eq('id', c.id);
    await reloadAcct();
    charList.length > 0 ? openPickerView() : openNewCreator();
  });
}

async function changePasswordPrompt() {
  openCenterModal(`
    <div class="modal-top-bar">비밀번호 변경</div>
    <div class="enc-card">
      <div style="font-size:13px;margin-bottom:8px;">새 비밀번호 (숫자 4자리)</div>
      <input type="password" inputmode="numeric" id="modalNewPwIn" class="txt-input" maxlength="4" placeholder="숫자 4자리" oninput="this.value=this.value.replace(/[^0-9]/g,'')">
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="submitModalNewPassword()">변경하기</button>
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">취소</button>
    </div>
  `, true);
}

async function submitModalNewPassword() {
  const inp = document.getElementById('modalNewPwIn');
  const nextPw = inp ? inp.value.trim() : '';
  closeCenterModal();
  if (!/^[0-9]{4}$/.test(nextPw)) {
    document.getElementById('detailMsg').textContent = '숫자 4자리만 가능합니다.';
    return;
  }
  await sb.from('game_users').update({ password: nextPw }).eq('id', acct.id);
  acct.password = nextPw;
  document.getElementById('detailMsg').textContent = '비밀번호가 변경되었습니다.';
}

async function startWithCurrentChar() {
  document.getElementById('reportModal').classList.remove('open');
  cleanupAllInGameBackgroundTasks();
  play.recordedFinish = false;
  if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} waitRoom.chan = null; }
  const c = getPickedChar();
  if (!c) return;
  const eqTitle = getEquippedTitleText(c);
  document.getElementById('lobbyCharBanner').textContent =
    `${eqTitle ? '[' + eqTitle + '] ' : ''}실험체-${c.exp_number} · ${c.name} (${c.club}) [${c.plays || 0}회 · 1위 ${c.wins || 0}]`;
  document.getElementById('lobbyMsg').textContent = '';
  document.getElementById('friendMsg').textContent = '';
  drawLobbyFriends();
  await refreshRooms();
  showView('viewLobby');
}

// =========================================================================
// 로비 및 대기실
// =========================================================================
async function refreshRooms() {
  const box = document.getElementById('lobbyRoomList');
  if (!sb) {
    box.innerHTML = '<div style="text-align:center; color:#ffb4a2; padding-top:46px;">서버 연결에 실패했습니다.</div>';
    return;
  }
  const { data } = await sb.from('rooms')
    .select('*').eq('is_private', false).eq('status', 'waiting')
    .order('created_at', { ascending: false }).limit(20);
  if (!data || !data.length) {
    box.innerHTML = '<div style="text-align:center; color:#8eb8ff; padding-top:46px;">열린 방이 없습니다. 방을 만들어 보세요.</div>';
    return;
  }
  const myCharName = getPickedChar()?.name;
  box.innerHTML = '';
  data.forEach(r => {
    const el = document.createElement('div');
    el.className = 'room-item';
    const delBtn = (myCharName && r.host_name === myCharName)
      ? `<button class="btn-navy" style="padding:4px 8px; font-size:12px; border-color:#ff7b7b; color:#ffb3b3;" onclick="deleteLobbyRoom('${jsArg(r.code)}')">삭제</button>`
      : '';
    el.innerHTML = `<span><strong>${esc(r.title)}</strong> <span style="color:#8eb8ff;">${esc(r.code)}</span> · ${esc(r.host_name)} (최대 ${r.max_players || 4}인)</span><span style="display:flex;gap:4px;"><button class="btn-ivory" style="padding:4px 9px; font-size:12px;" onclick="enterCode('${jsArg(r.code)}')">입장</button>${delBtn}</span>`;
    box.appendChild(el);
  });
}

async function deleteLobbyRoom(code) {
  if (!code || !sb) return;
  const myName = getPickedChar()?.name;
  const { data: roomRow } = await sb.from('rooms').select('host_name').eq('code', code).maybeSingle();
  if (roomRow && myName && roomRow.host_name !== myName) {
    document.getElementById('lobbyMsg').textContent = '방장만 방을 삭제할 수 있습니다.';
    return;
  }
  openConfirmModal('방 삭제', `방(${code})을 삭제하시겠습니까?`, '삭제한다', '취소', async () => {
    await sb.from('room_messages').insert([{
      room_code: code, sender: 'SYS', zone: 'wait', msg_type: 'room_deleted', content: 'deleted'
    }]);
    await sb.from('room_battles').delete().eq('room_code', code);
    await sb.from('room_mines').delete().eq('room_code', code);
    await sb.from('room_supply_drops').delete().eq('room_code', code);
    await sb.from('room_messages').delete().eq('room_code', code);
    await sb.from('room_players').delete().eq('room_code', code);
    await sb.from('rooms').delete().eq('code', code);
    await refreshRooms();
  });
}

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '#';
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

async function insertMatchedNpcs(code, playerCount = 1, modeNow = 'adult') {
  const safePlayers = Math.max(1, Math.min(TARGET_HEADCOUNT - 1, Number(playerCount) || 1));
  const needed = TARGET_HEADCOUNT - safePlayers;
  const shuffled = [...NPC_ROSTER].sort(() => Math.random() - 0.5);
  const roster = shuffled.slice(0, needed).map((n, idx) => ({
    ...n,
    exp_number: 100 + idx + 1
  }));

  const npcPairs = [];
  let soloPartnerName = null;
  if (modeNow === 'lover' && safePlayers === 1 && roster.length > 0) {
    // 솔로 연인식: 첫 NPC 1명만 플레이어와 폐교에서 연인으로 시작, 나머지 NPC는 모두 단독 행동
    roster[0].zone = 'old_school';
    soloPartnerName = roster[0].name;
  }

  await sb.from('room_players').insert(roster.map(n => {
    const wep = getNpcWeaponSpec(n.name);
    const isLoverSoloEnemy = (modeNow === 'lover' && n.name !== soloPartnerName);
    const agi = (n.club === '육상부' ? 4 : (n.club === '검도부' ? 3 : 2)) + (isLoverSoloEnemy ? 1 : 0);
    const str = ((n.club === '검도부' || n.trait === '호전적' || n.trait === '돌격형') ? 3 : 2) + (isLoverSoloEnemy ? 1 : 0);
    const dex = (n.club === '연극부' || n.club === '궁도부') ? 3 : 2;
    const wepBase = (wep.baseAtk ?? wep.atk ?? 2) + (isLoverSoloEnemy ? 1 : 0);
    const wepAtk = wepBase + getStrBonus(str);
    return {
      room_code: code,
      name: n.name,
      exp_number: n.exp_number,
      club: n.club,
      is_npc: true,
      zone: n.zone,
      hp: MAX_HP,
      alive: true,
      combat_state: {
        str, agi, dex, luk: 2,
        club: n.club,
        trait: n.trait,
        shield: isLoverSoloEnemy ? 2 : 0,
        conditions: [],
        allies: [],
        weapon: {
          name: wep.name,
          baseAtk: wepBase,
          atk: wepAtk,
          kind: wep.kind,
          dura: wep.dura,
          maxDura: wep.maxDura,
          statusEffect: wep.statusEffect,
          statusChance: wep.statusChance
        }
      }
    };
  }));
  return { count: roster.length, npcPairs, soloPartnerName };
}

async function createGameRoom() {
  const c = getPickedChar();
  const lMsg = document.getElementById('lobbyMsg');
  if (!c) { if (lMsg) lMsg.textContent = '캐릭터를 먼저 선택해 주세요.'; return; }
  const title = document.getElementById('roomTitleIn').value.trim() || `${c.name}의 방`;
  const isPriv = document.getElementById('roomPrivChk').checked;
  const maxCap = Math.max(2, Math.min(8, Number(document.getElementById('roomMaxCapIn').value) || 4));
  const code = genCode();
  if (lMsg) lMsg.textContent = '대기실을 생성하는 중...';

  const initOpt = [{
    __waitOpt: true,
    gameMode: 'adult',
    spawnMode: 'random',
    ghostChat: 'ghost_only',
    durationMin: 35
  }];

  const { error } = await sb.from('rooms').insert([{
    code, host_name: c.name, title, is_private: isPriv, max_players: maxCap, status: 'waiting', banned_zones: initOpt
  }]);
  if (error) { if (lMsg) lMsg.textContent = `방 생성 오류: ${error.message}`; return; }

  await enterWaitRoom(code, true, c.name, title, maxCap, isPriv);
}

async function joinRoomCode() {
  let code = document.getElementById('roomCodeIn').value.trim().toUpperCase();
  if (!code) return;
  if (!code.startsWith('#')) code = '#' + code;
  await enterCode(code);
}

async function enterCode(code) {
  const c = getPickedChar();
  if (!c) return;
  const { data: r } = await sb.from('rooms').select('*').eq('code', code).maybeSingle();
  if (!r || r.status === 'finished') {
    document.getElementById('lobbyMsg').textContent = '종료되었거나 없는 방입니다.';
    return;
  }
  if (r.status !== 'waiting') {
    document.getElementById('lobbyMsg').textContent = '이미 게임 중인 방에는 입장할 수 없습니다.';
    return;
  }
  const { data: curMembers } = await sb.from('room_players').select('*').eq('room_code', r.code).eq('is_npc', false);
  const existingSameName = (curMembers || []).find(m => m.name === c.name);
  if (existingSameName && r.host_name !== c.name) {
    document.getElementById('lobbyMsg').textContent = '이미 같은 이름의 캐릭터가 대기실에 입장해 있습니다.';
    return;
  }
  if (!existingSameName && (curMembers || []).length >= (r.max_players || 8)) {
    document.getElementById('lobbyMsg').textContent = '대기실 인원이 가득 찼습니다.';
    return;
  }
  const amIHost = (r.host_name === c.name);
  await enterWaitRoom(r.code, amIHost, r.host_name, r.title, r.max_players || 4, r.is_private);
}

async function enterWaitRoom(code, isHost, hostName, title, maxPlayers, isPrivate) {
  if (_enteringWaitRoom) return;
  const c = getPickedChar();
  if (!c) return;
  _enteringWaitRoom = true;
  try {
    cleanupAllInGameBackgroundTasks();
    await sb.from('room_players').delete().eq('room_code', code).eq('name', c.name);

    waitRoom.code = code;
    waitRoom.host = Boolean(isHost);
    waitRoom.hostName = hostName || (isHost ? c.name : '');
    waitRoom.title = title;
    waitRoom.maxPlayers = maxPlayers;
    waitRoom.isPrivate = isPrivate;
    waitRoom.gameMode = 'adult';
    waitRoom.spawnMode = 'random';
    waitRoom.ghostChat = 'ghost_only';
    waitRoom.durationMin = 35;
    waitRoom.ready = Boolean(isHost);
    waitRoom.members = [];

    humanStateMap[c.name] = { ...(humanStateMap[c.name] || {}), avatar: c.avatar_data || null };

    const { data: ins } = await sb.from('room_players').insert([{
      room_code: code,
      name: c.name,
      exp_number: c.exp_number,
      club: c.club,
      stats: {
        str: c.str, agi: c.agi, luk: c.luk, dex: c.dex,
        plays: c.plays || 0, wins: c.wins || 0, best_rank: c.best_rank || null,
        equipped_title: getEquippedTitleText(c) || '',
        ready: Boolean(isHost),
        is_host: Boolean(isHost),
        avatar: c.avatar_data || null
      },
      combat_state: {
        str: c.str, agi: c.agi, luk: c.luk, dex: c.dex, club: c.club,
        shield: 0, conditions: [], allies: [], bag: []
      },
      is_npc: false,
      zone: 'old_school',
      hp: MAX_HP,
      alive: true
    }]).select().single();
    play.pid = ins ? ins.id : null;

    document.getElementById('waitChatLog').innerHTML = '';
    appendWaitChat('SYS', `대기실에 입장했습니다. 방 코드 ${code}를 공유해 실험체를 모집하세요.`);

    bindWaitRoomRealtime();
    await reloadWaitRoomMembers();
    renderWaitRoomUI();
    showView('viewWaitRoom');
  } finally {
    _enteringWaitRoom = false;
  }
}

function appendWaitChat(sender, text) {
  const box = document.getElementById('waitChatLog');
  if (!box) return;
  const d = document.createElement('div');
  d.style.marginBottom = '4px';
  d.style.color = sender === 'SYS' ? '#8eb8ff' : '#eae2ce';
  d.textContent = sender === 'SYS' ? `※ ${text}` : `${sender}: ${text}`;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
}

async function postWaitChat() {
  const inp = document.getElementById('waitChatInput');
  const c = getPickedChar();
  if (!inp || !c || !waitRoom.code) return;
  const txt = inp.value.trim();
  if (!txt) return;
  inp.value = '';
  appendWaitChat(c.name, txt);
  await sb.from('room_messages').insert([{
    room_code: waitRoom.code, sender: c.name, zone: 'wait', msg_type: 'wait_chat', content: txt
  }]);
}

async function copyWaitRoomCode() {
  if (!waitRoom.code) return;
  try {
    await navigator.clipboard.writeText(waitRoom.code);
  } catch (e) {
    const tmp = document.createElement('input');
    tmp.value = waitRoom.code;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    document.body.removeChild(tmp);
  }
  appendWaitChat('SYS', `방 코드(${waitRoom.code})가 복사되었습니다.`);
}

async function setWaitOption(key, val) {
  if (!waitRoom.host || !waitRoom.code) return;
  waitRoom[key] = val;
  renderWaitRoomUI();
  const optPayload = {
    __waitOpt: true,
    gameMode: waitRoom.gameMode || 'adult',
    spawnMode: 'random',
    ghostChat: waitRoom.ghostChat || 'ghost_only',
    durationMin: Number(waitRoom.durationMin || 35)
  };
  await sb.from('rooms').update({ banned_zones: [optPayload] }).eq('code', waitRoom.code);
  await sb.from('room_messages').insert([{
    room_code: waitRoom.code,
    sender: 'SYS',
    zone: 'wait',
    msg_type: 'wait_opt',
    content: JSON.stringify(optPayload)
  }]);
}

async function toggleWaitReady() {
  if (waitRoom.host || !play.pid) return;
  const c = getPickedChar();
  if (!c) return;
  waitRoom.ready = !waitRoom.ready;
  await sb.from('room_players').update({
    stats: {
      str: c.str, agi: c.agi, luk: c.luk, dex: c.dex,
      plays: c.plays || 0, wins: c.wins || 0, best_rank: c.best_rank || null,
      equipped_title: getEquippedTitleText(c) || '',
      ready: waitRoom.ready,
      is_host: false,
      avatar: c.avatar_data || null
    }
  }).eq('id', play.pid);
  await reloadWaitRoomMembers();
}

async function leaveWaitRoom() {
  if (waitRoomPollTimer) { clearInterval(waitRoomPollTimer); waitRoomPollTimer = null; }
  const code = waitRoom.code;
  const pid = play.pid;
  const isHost = waitRoom.host;
  const myName = getPickedChar()?.name;

  if (pid) {
    await sb.from('room_players').delete().eq('id', pid);
    play.pid = null;
  }
  if (code && myName) {
    await sb.from('room_players').delete().eq('room_code', code).eq('name', myName);
  }
  if (isHost && code) {
    await sb.from('room_messages').insert([{
      room_code: code, sender: 'SYS', zone: 'wait', msg_type: 'room_deleted', content: 'deleted'
    }]);
    await sb.from('room_battles').delete().eq('room_code', code);
    await sb.from('room_mines').delete().eq('room_code', code);
    await sb.from('room_supply_drops').delete().eq('room_code', code);
    await sb.from('room_messages').delete().eq('room_code', code);
    await sb.from('room_players').delete().eq('room_code', code);
    await sb.from('rooms').delete().eq('code', code);
  }
  if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} waitRoom.chan = null; }
  waitRoom.code = null;
  await startWithCurrentChar();
}

window.addEventListener('beforeunload', () => {
  if (waitRoom.code && play.pid) {
    try {
      const url = `${SUPABASE_URL}/rest/v1/room_players?id=eq.${encodeURIComponent(play.pid)}`;
      fetch(url, {
        method: 'DELETE',
        keepalive: true,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
      });
    } catch (e) {}
  }
});

async function reloadWaitRoomMembers() {
  if (!waitRoom.code) return;
  const { data: roomInfo } = await sb.from('rooms').select('banned_zones').eq('code', waitRoom.code).maybeSingle();
  const savedOpt = Array.isArray(roomInfo?.banned_zones) ? roomInfo.banned_zones.find(x => x && x.__waitOpt) : null;
  if (savedOpt) {
    waitRoom.gameMode = savedOpt.gameMode || 'adult';
    waitRoom.spawnMode = 'random';
    waitRoom.ghostChat = savedOpt.ghostChat || 'ghost_only';
    waitRoom.durationMin = Number(savedOpt.durationMin || 35);
  }

  const { data } = await sb.from('room_players').select('*').eq('room_code', waitRoom.code).eq('is_npc', false).order('id', { ascending: true });
  const seen = new Set();
  waitRoom.members = (data || []).filter(m => {
    if (seen.has(m.name)) return false;
    seen.add(m.name);
    return true;
  });
  const hostEntry = waitRoom.members.find(m => Boolean(parsePlayerStats(m).is_host));
  if (hostEntry && !waitRoom.hostName) waitRoom.hostName = hostEntry.name;
  waitRoom.members.forEach(m => {
    const st = parsePlayerStats(m);
    const av = m.avatar_data || st.avatar;
    if (av) humanStateMap[m.name] = { ...(humanStateMap[m.name] || {}), avatar: av };
  });
  renderWaitRoomUI();
}

function isMemberHost(m) {
  if (!m) return false;
  const st = parsePlayerStats(m);
  if (Boolean(st.is_host)) return true;
  return Boolean(waitRoom.hostName && m.name === waitRoom.hostName);
}

function renderWaitRoomUI() {
  const banner = document.getElementById('waitRoomBanner');
  if (banner) {
    banner.textContent = `[${waitRoom.title}] · 방 코드 ${waitRoom.code} (${waitRoom.isPrivate ? '비공개' : '공개'} · 최대 ${waitRoom.maxPlayers}명)`;
  }

  const setOptBtn = (id, on) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('on', on);
    el.disabled = !waitRoom.host;
  };
  const mode = waitRoom.gameMode || 'adult';
  setOptBtn('optModeAdult', mode === 'adult');
  setOptBtn('optModeLover', mode === 'lover');
  setOptBtn('optModeInfection', mode === 'infection');
  setOptBtn('optGhostOnly', waitRoom.ghostChat === 'ghost_only');
  setOptBtn('optGhostPublic', waitRoom.ghostChat === 'public_ghost');

  const curDur = Number(waitRoom.durationMin || 35);
  [35, 40, 50, 60, 90, 120].forEach(m => {
    setOptBtn('optDur' + m, curDur === m);
  });

  const grid = document.getElementById('waitSlotGrid');
  if (grid) {
    grid.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const m = waitRoom.members[i];
      if (i >= waitRoom.maxPlayers) {
        grid.innerHTML += `<div class="wait-slot-closed">닫힌 자리</div>`;
        continue;
      }
      if (!m) {
        grid.innerHTML += `<div class="wait-slot-empty">+ 빈 자리<br><span style="font-size:10px;">참가자 대기 중</span></div>`;
        continue;
      }
      const st = parsePlayerStats(m);
      const avUrl = getParticipantAvatar(m.name) || st.avatar || null;
      const avHtml = avUrl ? `<img src="${avUrl}" alt="" style="width:100%;height:100%;object-fit:cover;">` : esc(m.name.slice(0, 1));
      const isHostMember = isMemberHost(m);
      const isReady = isHostMember || Boolean(st.ready);
      const bestTxt = st.best_rank ? `${st.best_rank}위` : '-';
      const eqTitle = String(st.equipped_title || '').trim();
      const titleLineHtml = eqTitle ? `<div class="wait-slot-title">[${esc(eqTitle)}]</div>` : '';
      const badgeHtml = isHostMember
        ? `<span class="wait-badge host">★ 방장</span>`
        : (isReady ? `<span class="wait-badge ready">준비완료</span>` : `<span class="wait-badge">대기중</span>`);
      grid.innerHTML += `
        <div class="wait-slot-card">
          <div class="wait-slot-left">
            ${badgeHtml}
            <div class="wait-slot-av">${avHtml}</div>
          </div>
          <div style="min-width:0;">
            ${titleLineHtml}
            <div style="font-size:12px;font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.name)}</div>
            <div style="font-size:10px;color:#c7d6f5;">실험체-${m.exp_number} · ${esc(m.club)}</div>
            <div style="font-size:10px;color:#9ab4e6;">근${st.str || 1} 민${st.agi || 1} 운${st.luk || 1} 재${st.dex || 1}</div>
            <div style="font-size:10px;color:#8eb8ff;">${st.plays || 0}회 · 1위 ${st.wins || 0} · 최고 ${bestTxt}</div>
          </div>
        </div>`;
    }
  }

  const subTxt = document.getElementById('waitStatusSub');
  const mainBtn = document.getElementById('waitMainActionBtn');
  const cnt = waitRoom.members.length;
  const guests = waitRoom.members.filter(m => !isMemberHost(m));
  const allGuestsReady = guests.length > 0 && guests.every(m => Boolean(parsePlayerStats(m).ready));
  const isLoverOdd = (mode === 'lover') && (cnt % 2 !== 0);

  if (waitRoom.host) {
    if (subTxt) {
      subTxt.textContent = isLoverOdd
        ? `연인식 모드는 짝수 인원(2·4·6·8명)만 시작할 수 있습니다. (현재 ${cnt}명)`
        : `다른 실험체를 기다리는 중... (현재 ${cnt}명 / 최소 2명, 최대 ${waitRoom.maxPlayers}명)`;
    }
    if (mainBtn) {
      if (isLoverOdd) {
        mainBtn.textContent = `연인식은 짝수 인원만 시작 가능 (${cnt}명)`;
        mainBtn.disabled = true;
      } else {
        mainBtn.textContent = allGuestsReady ? `시작하기 (${cnt}명)` : `시작하기 (전원 준비완료 필요)`;
        mainBtn.disabled = cnt < 2 || !allGuestsReady;
      }
      mainBtn.onclick = () => hostStartWaitRoomMatch();
    }
  } else {
    if (subTxt) subTxt.textContent = `방장이 게임을 시작하기를 기다리는 중... (${cnt}/${waitRoom.maxPlayers}명)`;
    if (mainBtn) {
      mainBtn.textContent = waitRoom.ready ? '준비 취소' : '준비완료';
      mainBtn.disabled = false;
      mainBtn.onclick = () => toggleWaitReady();
    }
  }
}

async function transitionWaitMemberToGame(roomRow) {
  if (!waitRoom.code || play.tickTimer || _transitioningToGame || _launchingPlay) return;
  const c = getPickedChar();
  if (!c) return;
  _transitioningToGame = true;
  try {
    const code = waitRoom.code;

    if (waitRoomPollTimer) { clearInterval(waitRoomPollTimer); waitRoomPollTimer = null; }
    if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} waitRoom.chan = null; }

    const { data: latestRoom } = await sb.from('rooms').select('*').eq('code', code).maybeSingle();
    const rData = latestRoom || roomRow;
    const savedOpt = Array.isArray(rData?.banned_zones) ? rData.banned_zones.find(x => x && x.__waitOpt) : null;
    if (savedOpt) {
      waitRoom.gameMode = savedOpt.gameMode || 'adult';
      waitRoom.spawnMode = savedOpt.spawnMode || 'random';
      waitRoom.ghostChat = savedOpt.ghostChat || 'ghost_only';
      waitRoom.durationMin = Number(savedOpt.durationMin || 35);
    }
    const amIHostNow = waitRoom.host || (rData && rData.host_name === c?.name);

    await launchPlay(code, amIHostNow, c, null, false, {
      existingPid: play.pid,
      spawnMode: waitRoom.spawnMode || 'random',
      ghostChat: waitRoom.ghostChat || 'ghost_only',
      gameMode: waitRoom.gameMode || 'adult',
      durationMin: Number(waitRoom.durationMin || 35),
      loverPairs: savedOpt?.loverPairs || null,
      loverZones: savedOpt?.loverZones || null
    });
  } finally {
    _transitioningToGame = false;
  }
}

function bindWaitRoomRealtime() {
  if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} }
  if (waitRoomPollTimer) { clearInterval(waitRoomPollTimer); waitRoomPollTimer = null; }

  waitRoom.chan = sb.channel('wait-' + waitRoom.code)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: `room_code=eq.${waitRoom.code}` }, async () => {
      await reloadWaitRoomMembers();
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_messages', filter: `room_code=eq.${waitRoom.code}` }, async p => {
      const msg = p.new;
      if (msg.msg_type === 'wait_chat' && msg.sender !== getPickedChar()?.name) {
        appendWaitChat(msg.sender, msg.content);
      } else if (msg.msg_type === 'wait_avatar' && msg.sender !== getPickedChar()?.name) {
        humanStateMap[msg.sender] = { ...(humanStateMap[msg.sender] || {}), avatar: msg.content };
        renderWaitRoomUI();
      } else if (msg.msg_type === 'wait_opt') {
        try {
          const parsed = JSON.parse(msg.content);
          waitRoom.gameMode = parsed.gameMode || 'adult';
          waitRoom.spawnMode = parsed.spawnMode || 'random';
          waitRoom.ghostChat = parsed.ghostChat || 'ghost_only';
          waitRoom.durationMin = Number(parsed.durationMin || 35);
          renderWaitRoomUI();
        } catch (e) {}
      } else if (msg.msg_type === 'game_start_signal') {
        await transitionWaitMemberToGame(null);
      } else if (msg.msg_type === 'room_deleted') {
        if (waitRoomPollTimer) { clearInterval(waitRoomPollTimer); waitRoomPollTimer = null; }
        if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} waitRoom.chan = null; }
        waitRoom.code = null; play.pid = null;
        openConfirmModal('대기실 종료', '방이 삭제되어 로비로 이동합니다.', '확인', '닫기', async () => {
          await startWithCurrentChar();
        });
      }
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `code=eq.${waitRoom.code}` }, async p => {
      if (p.new && Array.isArray(p.new.banned_zones)) {
        const savedOpt = p.new.banned_zones.find(x => x && x.__waitOpt);
        if (savedOpt) {
          waitRoom.gameMode = savedOpt.gameMode || 'adult';
          waitRoom.spawnMode = savedOpt.spawnMode || 'random';
          waitRoom.ghostChat = savedOpt.ghostChat || 'ghost_only';
          waitRoom.durationMin = Number(savedOpt.durationMin || 35);
          renderWaitRoomUI();
        }
      }
      if (p.new && p.new.status === 'playing') {
        await transitionWaitMemberToGame(p.new);
      }
    })
    .subscribe();

  waitRoomPollTimer = setInterval(async () => {
    if (!waitRoom.code || document.getElementById('viewWaitRoom')?.classList.contains('active') === false) {
      clearInterval(waitRoomPollTimer);
      waitRoomPollTimer = null;
      return;
    }
    const { data: rData } = await sb.from('rooms').select('status, host_name, banned_zones').eq('code', waitRoom.code).maybeSingle();
    if (rData && Array.isArray(rData.banned_zones)) {
      const savedOpt = rData.banned_zones.find(x => x && x.__waitOpt);
      if (savedOpt && !waitRoom.host) {
        waitRoom.gameMode = savedOpt.gameMode || 'adult';
        waitRoom.ghostChat = savedOpt.ghostChat || 'ghost_only';
        waitRoom.durationMin = Number(savedOpt.durationMin || 35);
        renderWaitRoomUI();
      }
    }
    if (rData && rData.status === 'playing') {
      await transitionWaitMemberToGame(rData);
    }
  }, 1500);
}

async function hostStartWaitRoomMatch() {
  if (!waitRoom.host || !waitRoom.code) return;
  const mainBtn = document.getElementById('waitMainActionBtn');
  if (mainBtn) {
    mainBtn.disabled = true;
    mainBtn.textContent = '시뮬레이션 시작 중...';
  }
  try {
    const c = getPickedChar();
    const code = waitRoom.code;
    const modeNow = waitRoom.gameMode || 'adult';
    const humanMembers = [...waitRoom.members];
    const humanCnt = Math.max(1, humanMembers.length);

    let prePairs = null;
    let preZones = null;
    if (modeNow === 'lover') {
      const shuffledHumans = [...humanMembers].sort(() => Math.random() - 0.5);
      const shuffledZones = [...ISLAND_ZONES].sort(() => Math.random() - 0.5);
      prePairs = {};
      preZones = {};
      for (let i = 0; i + 1 < shuffledHumans.length; i += 2) {
        const u1 = shuffledHumans[i].name;
        const u2 = shuffledHumans[i + 1].name;
        const pairZone = shuffledZones[Math.floor(i / 2) % shuffledZones.length].id;
        prePairs[u1] = u2;
        prePairs[u2] = u1;
        preZones[u1] = pairZone;
        preZones[u2] = pairZone;
      }
    }

    const { count: npcCnt, npcPairs } = await insertMatchedNpcs(code, humanCnt, modeNow);

    const optPayload = {
      __waitOpt: true,
      gameMode: modeNow,
      spawnMode: 'random',
      ghostChat: waitRoom.ghostChat || 'ghost_only',
      durationMin: Number(waitRoom.durationMin || 35),
      loverPairs: prePairs,
      loverZones: preZones,
      npcAlliances: modeNow === 'lover' ? npcPairs : null
    };

    await sb.from('rooms').update({ status: 'playing', banned_zones: [optPayload] }).eq('code', code);
    if (waitRoomPollTimer) { clearInterval(waitRoomPollTimer); waitRoomPollTimer = null; }
    if (waitRoom.chan) { try { sb.removeChannel(waitRoom.chan); } catch (e) {} waitRoom.chan = null; }

    await launchPlay(code, true, c, npcCnt, false, {
      existingPid: play.pid,
      spawnMode: 'random',
      ghostChat: waitRoom.ghostChat || 'ghost_only',
      gameMode: modeNow,
      durationMin: Number(waitRoom.durationMin || 35),
      loverPairs: prePairs,
      loverZones: preZones,
      npcAlliances: modeNow === 'lover' ? npcPairs : null
    });

    await sb.from('room_messages').insert([{
      room_code: code, sender: 'SYS', zone: 'wait', msg_type: 'game_start_signal', content: 'start'
    }]);
  } catch (err) {
    appendWaitChat('SYS', `시작 중 오류가 발생했습니다: ${err?.message || err}`);
    renderWaitRoomUI();
  }
}

async function startSoloMatch() {
  const c = getPickedChar();
  if (!c) return;
  const selMode = document.getElementById('soloGameModeIn')?.value || 'adult';
  const code = genCode();
  await sb.from('rooms').insert([{
    code, host_name: c.name, title: `${c.name} 솔로`, is_private: true, max_players: 1, status: 'playing', banned_zones: []
  }]);
  const { count: npcCnt, npcPairs, soloPartnerName } = await insertMatchedNpcs(code, 1, selMode);
  await launchPlay(code, true, c, npcCnt, true, {
    gameMode: selMode,
    durationMin: 35,
    npcAlliances: selMode === 'lover' ? npcPairs : null,
    soloPartnerName
  });
}

async function addFriendItem() {
  const fid = document.getElementById('friendIn').value.trim();
  const fMsg = document.getElementById('friendMsg');
  if (!fid || fid === acct.username) return;
  const { data: u } = await sb.from('game_users').select('username').eq('username', fid).maybeSingle();
  if (!u) { fMsg.textContent = '없는 아이디입니다.'; return; }
  const { error } = await sb.from('user_friends').insert([{ user_id: acct.id, friend_username: fid }]);
  if (error) { fMsg.textContent = '추가할 수 없습니다.'; return; }
  document.getElementById('friendIn').value = '';
  await reloadAcct();
  drawLobbyFriends();
}

async function delFriendItem(fid) {
  await sb.from('user_friends').delete().eq('user_id', acct.id).eq('friend_username', fid);
  await reloadAcct();
  drawLobbyFriends();
}

function drawLobbyFriends() {
  const box = document.getElementById('friendListEl');
  if (!box) return;
  if (!friendList.length) {
    box.innerHTML = '<div style="font-size:12px; color:#8eb8ff; text-align:center; padding:24px 0;">친구 없음</div>';
    return;
  }
  box.innerHTML = '';
  friendList.forEach(f => {
    const d = document.createElement('div');
    d.className = 'room-item';
    d.innerHTML = `<span>${esc(f.friend_username)}</span><button class="btn-navy" style="padding:3px 7px; font-size:11px;" onclick="delFriendItem('${esc(f.friend_username)}')">삭제</button>`;
    box.appendChild(d);
  });
}

// =========================================================================
// 인게임 상태, 호감도, 소지품 헬퍼
// =========================================================================
function getNpcAllyPairName(npcName) {
  const pair = (npcAlliances || []).find(([a, b]) => a === npcName || b === npcName);
  if (!pair) return null;
  const partnerName = pair[0] === npcName ? pair[1] : pair[0];
  const partnerRow = (play.players || []).find(p => p.name === partnerName && p.alive);
  return partnerRow ? partnerName : null;
}

function getActiveConditions(condList) {
  if (Array.isArray(condList)) return condList.filter(x => x && x !== '양호');
  if (typeof condList === 'string' && condList && condList !== '양호') {
    return condList.split('·').map(s => s.trim()).filter(x => x && x !== '양호');
  }
  return [];
}

function formatConditionsText(condList) {
  const arr = getActiveConditions(condList);
  return arr.length ? arr.join(' · ') : '양호';
}

function hasCondition(cond) {
  return getActiveConditions(play.me.conditions).includes(cond);
}

function hasAnyCondition(list) {
  const cur = getActiveConditions(play.me.conditions);
  return list.some(c => cur.includes(c));
}

function addMyCondition(cond) {
  if (!cond || cond === '양호') return false;
  if (!Array.isArray(play.me.conditions)) play.me.conditions = getActiveConditions(play.me.conditions);
  if (!play.me.conditions.includes(cond)) {
    play.me.conditions.push(cond);
    play.me.condition = formatConditionsText(play.me.conditions);
    play.statusInflictedCount = (play.statusInflictedCount || 0) + 1;
    return true;
  }
  return false;
}

function removeMyCondition(cond) {
  if (!Array.isArray(play.me.conditions)) play.me.conditions = getActiveConditions(play.me.conditions);
  const idx = play.me.conditions.indexOf(cond);
  if (idx >= 0) {
    play.me.conditions.splice(idx, 1);
    play.me.condition = formatConditionsText(play.me.conditions);
    return true;
  }
  return false;
}

function getAffinityPoints(name) {
  if (affinityPointsMap[name] === undefined) {
    const c = getPickedChar();
    const npc = NPC_ROSTER.find(n => n.name === name);
    let pts = 8;
    if (c && npc && c.club === npc.club) pts = 24;
    if (c && c.club === '천문부' && (!npc || c.club !== npc.club)) pts += 4;
    affinityPointsMap[name] = Math.min(100, Math.max(0, pts));
  }
  return affinityPointsMap[name];
}

function getAffinity(name) {
  const pts = getAffinityPoints(name);
  const hearts = Math.min(5, Math.max(0, Math.floor(pts / 20)));
  affinityMap[name] = hearts;
  return hearts;
}

function gainAffinityPoints(name, delta) {
  const cur = getAffinityPoints(name);
  const next = Math.min(100, Math.max(0, cur + delta));
  affinityPointsMap[name] = next;
  const h = getAffinity(name);
  return { prevPts: cur, nextPts: next, hearts: h };
}

function renderHearts(n) {
  const full = Math.max(0, Math.min(5, n));
  return '♥'.repeat(full) + '♡'.repeat(5 - full);
}

function getTraitAffinityMult(npcName) {
  const npc = NPC_ROSTER.find(n => n.name === npcName);
  const tr = npc ? npc.trait : '신중형';
  if (tr === '이타적' || tr === '겁쟁이' || tr === '감정형') return 1.35;
  if (tr === '자유형' || tr === '신중형' || tr === '관찰형') return 1.1;
  if (tr === '기회주의') return 0.9;
  return 0.78;
}

function getNpcScriptLine(npcName, idx, fallback = '') {
  const npc = NPC_ROSTER.find(n => n.name === npcName);
  if (npc && Array.isArray(npc.scripts) && npc.scripts[idx]) return npc.scripts[idx];
  return fallback || (npc ? npc.line : '…');
}

const TRAIT_LINES_5X3 = {
  "호전적": {
    "food": ["오, 먹을 거냐? 전투 전에 배 채워 두는 건 나쁘지 않지.", "생각보다 센스 있네. 힘내서 싸우라는 뜻인가?"],
    "weapon": ["호오, 나한테 이걸 넘긴다고? 쓸 줄 아는 녀석이네.", "손에 착 감기는군. 이 무기라면 앞길 막는 놈들쯤이야."],
    "rescue": ["크윽… 타이밍 딱 맞춰 들어왔네! 나쁘지 않았어.", "네가 끼어들 줄은 몰랐는데… 꽤 배짱이 있잖아?"],
    "chat": ["뭐야, 할 말 있으면 빙빙 돌리지 말고 바로 꺼내.", "이 섬에선 멍때리는 놈부터 당해. 넌 눈빛이 살아 있어서 마음에 들어."]
  },
  "겁쟁이": {
    "food": ["으, 응… 먹을 걸 주다니, 정말 고마워…", "배가 너무 고파서 손이 떨렸는데… 고마워…"],
    "weapon": ["우와… 이거 나한테 줘도 돼? 무섭지만… 꼭 쥐고 있을게…", "고마워… 혹시 위험해지면 나도 힘껏 휘둘러 볼게…"],
    "rescue": ["흑…! 정말 끝났다고 생각했는데… 구해 줘서 고마워…!", "무서워서 움직일 수도 없었는데… 네가 나타나 줘서 살았어…"],
    "chat": ["히익…! 아, 너구나… 갑자기 말 걸어서 깜짝 놀랐잖아…", "네 목소리 들으니까 조금 진정된다… 고마워, 말 걸어 줘서."]
  },
  "기회주의": {
    "food": ["어라, 공짜 식량인가? 일단 감사히 받아 두지.", "당장 허기를 때울 수 있다면 마다할 이유가 없지."],
    "weapon": ["오, 꽤 쓸 만한 장비잖아? 내 손에 들어온 이상 잘 써 주지.", "이거면 유리한 고지를 점하기 훨씬 수월해지겠네. 고마워."],
    "rescue": ["하마터면 큰 손해 볼 뻔했네. 타이밍 좋게 끼어들었어.", "이번엔 네 덕을 봤어. 조건만 맞으면 같이 움직여도 나쁘지 않겠네."],
    "chat": ["지금 이 구역에 누가 남아 있는지 대충 파악은 끝났어?", "너도 눈치 빠르게 움직이는 편이네. 오래 살아남겠어."]
  },
  "이타적": {
    "food": ["나까지 이렇게 챙겨 주다니… 고마워, 네 몫도 꼭 잘 챙겨야 해.", "서로 조금씩 나누면서 버티면 분명 길이 보일 거야."],
    "weapon": ["소중한 무기를 나한테 선뜻 내어 주다니… 고마워, 꼭 지킬게.", "든든한 장비를 쥐여 줘서 고마워. 무리하지 않고 잘 쓸게."],
    "rescue": ["위험한데 나 때문에 나서 주다니… 정말 고마워!", "네 덕분에 다시 숨을 쉴 수 있게 됐어. 진심으로 고마워."],
    "chat": ["어디 다친 데는 없어? 무리해서 돌아다니지 말고 쉴 땐 쉬어.", "혼자 짊어지려 하지 마. 내가 도울 수 있는 일이면 언제든 도울게."]
  },
  "냉정형": {
    "food": ["식량 보급인가. 효율적인 판단이다. 고맙다.", "허기 관리는 생존의 기본이지. 잘 챙겨 두겠다."],
    "weapon": ["실전용 장비로군. 무장 상태가 한층 안정되겠다.", "제때 무장을 보충해 줘서 고맙다. 방심하지 않겠다."],
    "rescue": ["개입 타이밍이 정확했다. 덕분에 불리한 교전을 끊었군.", "위기 상황에서 흔들리지 않고 구해 줘서 고맙게 생각한다."],
    "chat": ["현재 남은 인원과 폐쇄 주기를 계산해 두면 동선 낭비가 줄어든다.", "체력과 허기 수치를 일정선 이상으로 유지하는 게 최우선이다."]
  },
  "신중형": {
    "food": ["음식을 건네주다니… 고마워. 잘 먹을게.", "지금 같은 상황에선 식량 하나가 큰 힘이 돼. 고마워."],
    "weapon": ["신중하게 고른 무기 같네. 조심스레 쓸게.", "갑작스런 습격에 대비할 수단이 생겼네. 고마워."],
    "rescue": ["위험한 순간에 침착하게 구해 줘서 정말 고마워…", "설마 제때 나타나 줄 줄은 몰랐어. 덕분에 살았어."],
    "chat": ["주변에 다른 기척이 없는지 먼저 살피고 얘기하자.", "밤에는 시야가 좁아지니까 무리한 이동은 피하는 게 안전해."]
  },
  "감정형": {
    "food": ["으응… 먹을 거 챙겨 주는 거, 괜히 가슴이 뭉클하잖아. 고마워!", "잘 먹을게! 덕분에 기운이 확 살아났어!"],
    "weapon": ["네가 이걸 건네주니까 마음이 확 뜨거워지네. 고마워!", "고마워! 감정 실어서 제대로 한 방 날려 줄게!"],
    "rescue": ["하아… 심장이 터질 것 같았는데 네가 나타나서 구해 줬어…!", "극적인 구출이잖아…! 정말 고마워!"],
    "chat": ["이 섬 분위기 너무 숨 막히지 않아? 너랑 얘기하니까 이제야 숨통이 트여.", "우리 꼭 끝까지 버텨서 이 지긋지긋한 무대에서 살아남자!"]
  },
  "자유형": {
    "food": ["오, 땡큐! 배고팠는데 딱 타이밍 좋게 들어왔네.", "잘 먹었어! 이제 다시 가볍게 움직여 볼까?"],
    "weapon": ["오호, 이거 꽤 쿨한데? 내 스타일대로 자유롭게 써 볼게!", "고마워, 좋은 장난감 하나 생긴 기분이야!"],
    "rescue": ["어이쿠, 꽤 아슬아슬했네! 구해 줘서 고마워!", "위기 속에서 툭 튀어나와 구해 주다니, 영화 같은데?"],
    "chat": ["여어, 잘 버티고 있네? 바람 쐬는 셈 치고 잠깐 수다나 떨까.", "피곤하면 잠깐 쉬었다 가. 억지로 몰아붙인다고 능사는 아니니까."]
  },
  "관찰형": {
    "food": ["식량을 건네는 행동에서 네 성향이 조금 보이네. 고마워.", "이 식량, 요긴하게 쓰면서 주변 동선도 잘 살펴볼게."],
    "weapon": ["상대 움직임을 읽으면서 쓰기에 나쁘지 않은 장비네.", "네가 건네준 무기, 빈틈없이 잘 다뤄 볼게."],
    "rescue": ["공격 타이밍과 시야 사각을 정확히 노렸네. 구해 줘서 고마워.", "기록해 두고 싶을 만큼 든든한 지원이었어. 고마워."],
    "chat": ["방금 전까지 네가 움직인 동선, 꽤 흥미롭게 지켜보고 있었어.", "너와 대화를 나누다 보면 새로운 단서가 하나씩 정리되는 기분이야."]
  },
  "돌격형": {
    "food": ["좋아, 밥심으로 밀어붙이는 거지! 고맙다!", "든든하게 먹었으니 앞장서서 달려 볼까!"],
    "weapon": ["오, 바로 이거지! 무장 갖췄으니 망설일 게 없군!", "고맙다! 주저하지 않고 끝까지 밀어붙여 볼게!"],
    "rescue": ["크하, 뒤치기 당할 뻔했는데 네가 치고 들어왔네! 고맙다!", "망설임 없이 달려들어 구해 준 그 배짱, 끝내주는데!"],
    "chat": ["우물쭈물할 시간 없어! 지금 기세 좋으니까 바로 밀고 나가자고!", "말 주고받으니까 몸이 근질거리네. 다음 구역도 한 번에 돌파하자!"]
  }
};

function getTraitSituationalLine(npcName, kind) {
  const npc = NPC_ROSTER.find(n => n.name === npcName);
  const tr = npc && TRAIT_LINES_5X3[npc.trait] ? npc.trait : '신중형';
  const pool = (TRAIT_LINES_5X3[tr] && TRAIT_LINES_5X3[tr][kind]) ? TRAIT_LINES_5X3[tr][kind] : TRAIT_LINES_5X3['신중형'][kind];
  return pool[Math.floor(Math.random() * pool.length)];
}

function findHumanPlayerRow(name) {
  if (!name) return null;
  const target = String(name).trim();
  const isHumanFlag = (val) => val === false || val === 'false' || val === 0 || val === '0' || val == null;
  return play.players.find(p => isHumanFlag(p.is_npc) && String(p.name || '').trim() === target) || null;
}

function isHumanPlayerName(name) {
  if (!name) return false;
  if (findHumanPlayerRow(name)) return true;
  if (humanStateMap[name]) return true;
  if (!NPC_ROSTER.some(n => n.name === name) && waitRoom.members.some(m => m.name === name)) return true;
  return false;
}

function getParticipantAvatar(name) {
  const myName = getPickedChar()?.name;
  if (name === myName) return play.me.avatar || null;
  if (humanStateMap[name]?.avatar) return humanStateMap[name].avatar;
  const pRow = play.players.find(p => String(p.name || '').trim() === String(name || '').trim());
  if (pRow?.avatar_data) return pRow.avatar_data;
  const pSt = parsePlayerStats(pRow);
  if (pSt.avatar) return pSt.avatar;
  const wMem = waitRoom.members.find(m => m.name === name);
  if (wMem?.avatar_data) return wMem.avatar_data;
  const wSt = parsePlayerStats(wMem);
  if (wSt.avatar) return wSt.avatar;
  return null;
}

function getParticipantState(name) {
  const pRow = findHumanPlayerRow(name);
  if (pRow || isHumanPlayerName(name)) {
    const h = humanStateMap[name] || {};
    const inBat = inBattlePlayersSet.has(name) || Boolean(h.inBattle);
    let liveCond = formatConditionsText(h.conditions || h.condition || '양호');
    if (inBat) liveCond = '교전중';
    else if (h.actionKind === 'move') liveCond = '이동중';
    else if (h.actionKind === 'search') liveCond = '탐색중';
    else if (h.sleeping) liveCond = '수면중';

    return {
      isHuman: true,
      hp: pRow?.hp ?? h.hp ?? MAX_HP,
      maxHp: MAX_HP,
      hunger: h.hunger ?? 100,
      sleepMinutes: h.sleepMinutes ?? 0,
      condition: liveCond,
      rawCondition: formatConditionsText(h.conditions || h.condition || '양호'),
      sleeping: Boolean(h.sleeping),
      inBattle: inBat,
      actionKind: h.actionKind || null,
      bag: Array.isArray(h.bag) ? h.bag : [],
      avatar: getParticipantAvatar(name)
    };
  }
  const npcSt = getNpcState(name);
  const npcInBat = inBattlePlayersSet.has(name);
  return {
    ...npcSt,
    condition: npcInBat ? '교전중' : (npcSt.sleeping ? '수면중' : (npcSt.condition || '양호')),
    inBattle: npcInBat
  };
}

function getNpcState(npcName) {
  if (!npcStateMap[npcName]) {
    const pRow = play.players.find(p => p.name === npcName);
    const wep = getNpcWeaponSpec(npcName);
    npcStateMap[npcName] = {
      isHuman: false,
      hp: pRow ? (pRow.hp ?? MAX_HP) : MAX_HP,
      maxHp: MAX_HP,
      maxBag: 8,
      hunger: 78 + Math.floor(Math.random() * 18),
      sleepMinutes: 180,
      condition: '양호',
      sleeping: false,
      lastFarmAt: Date.now() - 15000,
      bag: [
        ensureItemUid({
          name: wep.name, type: 'weapon', atk: wep.baseAtk, kind: wep.kind,
          dura: wep.dura, maxDura: wep.maxDura,
          statusEffect: wep.statusEffect, statusChance: wep.statusChance,
          desc: formatWeaponDesc({ name: wep.name, atk: wep.baseAtk, kind: wep.kind, dura: wep.dura, maxDura: wep.maxDura, statusEffect: wep.statusEffect, statusChance: wep.statusChance })
        }),
        ensureItemUid({ name: '빵', type: 'food', val: 28, desc: '허기 +28 · 굶주림 완화' }),
        ensureItemUid({ name: '붕대', type: 'heal', val: 5, cures: ['출혈'], desc: 'HP +5 · 출혈 치료' })
      ]
    };
  }
  const pRow = play.players.find(p => p.name === npcName);
  if (pRow && typeof pRow.hp === 'number') {
    npcStateMap[npcName].hp = pRow.hp;
  }
  return npcStateMap[npcName];
}

function getItemDesc(it) {
  if (!it) return '';
  if (it.desc) return it.desc;
  const ref = LOOT_ITEMS.find(x => x.name === it.name)
    || STARTER_WEAPONS.find(x => x.name === it.name)
    || STARTER_FOODS.find(x => x.name === it.name)
    || STARTER_UTILITIES.find(x => x.name === it.name);
  if (ref && ref.desc) return ref.desc;
  if (it.type === 'weapon') return formatWeaponDesc(it);
  if (it.type === 'food') return `허기 +${it.val || 20}`;
  if (it.type === 'heal') {
    const cStr = Array.isArray(it.cures) && it.cures.length ? ` · ${it.cures.join('/')} 치료` : '';
    return `HP +${it.val || 3}${cStr}`;
  }
  return '';
}

function consumeEquippedWeaponDurability(c) {
  const w = play.me.weapon;
  if (!w || w.name === '맨손' || w.dura == null) return { broke: false };

  w.dura = Math.max(0, w.dura - 1);
  let eqIdx = w.uid ? play.me.bag.findIndex(b => b.uid === w.uid) : -1;
  if (eqIdx < 0) eqIdx = play.me.bag.findIndex(b => b.type === 'weapon' && b.name === w.name);

  if (eqIdx >= 0 && play.me.bag[eqIdx]) {
    play.me.bag[eqIdx].dura = w.dura;
    play.me.bag[eqIdx].desc = formatWeaponDesc({ ...play.me.bag[eqIdx], dura: w.dura, maxDura: w.maxDura });
  }

  const prevDura = w.dura;
  const prevMax = w.maxDura;
  const prevName = w.name;

  if (w.dura <= 0) {
    play.weaponBrokeCount = (play.weaponBrokeCount || 0) + 1;
    if (eqIdx >= 0) play.me.bag.splice(eqIdx, 1);
    const sBon = getStrBonus(c?.str || 1);
    play.me.weapon = { name: '맨손', baseAtk: 1, atk: 1 + sBon, kind: '근접', statusEffect: null, statusChance: 0, dura: null, maxDura: null, uid: null };
    return { broke: true, brokenName: prevName, dura: 0, maxDura: prevMax };
  }
  return { broke: false, name: prevName, dura: prevDura, maxDura: prevMax };
}

function unequipWeaponIfRemoved(removedItem) {
  if (!removedItem || removedItem.type !== 'weapon') return;
  const w = play.me.weapon;
  if (!w || w.name === '맨손') return;
  const stillHas = (w.uid && play.me.bag.some(b => b.uid === w.uid))
    || (!w.uid && play.me.bag.some(b => b.type === 'weapon' && b.name === w.name));
  if (!stillHas) {
    const c = getPickedChar();
    const sBon = getStrBonus(c?.str || 1);
    play.me.weapon = { name: '맨손', baseAtk: 1, atk: 1 + sBon, kind: '근접', statusEffect: null, statusChance: 0, dura: null, maxDura: null, uid: null };
  }
}

async function broadcastMyStateSync() {
  if (!play.code || !play.pid || play.isSolo) return;
  const c = getPickedChar();
  if (!c) return;
  play.me.condition = formatConditionsText(play.me.conditions);
  // 1. 개별 장비/방어구/동료/상태이상을 DB 정본(room_players.combat_state)에 저장 (아바타 base64 제외)
  await syncMyCombatStateToDb();
  // 2. 경량 실시간 UI 동기화는 DB INSERT 대신 Realtime Broadcast 사용
  if (activeGameMainChan) {
    try {
      await activeGameMainChan.send({
        type: 'broadcast',
        event: 'state_sync',
        payload: {
          sender: c.name,
          hp: play.me.hp,
          alive: play.me.alive,
          zone: play.me.zone,
          hunger: play.me.hunger,
          sleepMinutes: play.nightSleepMinutes || 0,
          condition: play.me.condition,
          conditions: getActiveConditions(play.me.conditions),
          sleeping: isSleepingNow,
          inBattle: modalState.mode === 'battle',
          actionKind: play.actionKind || null,
          bag: sanitizeBagForExternalSync(play.me.bag),
          allies: play.me.allies || [],
          shield: play.me.shield || 0
        }
      });
    } catch (e) {}
  }
}

// =========================================================================
// 채팅 및 로그 시스템
// =========================================================================
function toggleNpcChatVisibility() {
  play.showNpcChat = !play.showNpcChat;
  const btn = document.getElementById('btnNpcLineToggle');
  if (btn) {
    btn.textContent = `NPC 대사: ${play.showNpcChat ? 'ON' : 'OFF'}`;
    btn.classList.toggle('on', play.showNpcChat);
  }
  applyChatVisibilityFilter();
}

function isBoxNearBottom(box, threshold = 48) {
  if (!box) return true;
  return (box.scrollHeight - box.scrollTop - box.clientHeight) <= threshold;
}

function onRefChatScroll() {
  const box = document.getElementById('refChatLog');
  const btn = document.getElementById('refChatNewBtn');
  if (!box || !btn) return;
  if (isBoxNearBottom(box, 36)) {
    btn.style.display = 'none';
  }
}

function scrollRefChatToBottom() {
  const box = document.getElementById('refChatLog');
  const btn = document.getElementById('refChatNewBtn');
  if (box) box.scrollTop = box.scrollHeight;
  if (btn) btn.style.display = 'none';
}

function applyChatVisibilityFilter() {
  const box = document.getElementById('refChatLog');
  if (!box) return;
  const wasBottom = isBoxNearBottom(box);
  const curZone = String(play.me.zone || '').trim();
  const isSpectator = !play.me.alive;
  Array.from(box.children).forEach(el => {
    const z = String(el.dataset.zone || 'all').trim();
    const isNpc = el.dataset.npc === '1';
    const isGhost = el.dataset.ghost === '1';
    const ghostAllowed = !isGhost || isSpectator || play.ghostChat === 'public_ghost';
    const zoneMatch = isSpectator || (isGhost && play.ghostChat === 'public_ghost') || (z === 'all' || z === curZone);
    const npcMatch = (!isNpc || play.showNpcChat);
    el.style.display = (ghostAllowed && zoneMatch && npcMatch) ? '' : 'none';
  });
  if (wasBottom) {
    box.scrollTop = box.scrollHeight;
    const btn = document.getElementById('refChatNewBtn');
    if (btn) btn.style.display = 'none';
  }
}

async function pushDialogueToChat(speaker, text, opts = {}) {
  const zone = opts.zone || play.me.zone || 'zone';
  addChatMessage(speaker, text, opts.avatar || null, false, zone, true);
  if (play.isSolo || !opts.broadcast) {
    const zObj = ISLAND_ZONES.find(x => x.id === zone);
    fullSessionChatLog.push({
      time: fmtClock(),
      zoneName: zObj ? zObj.name : '섬 전체',
      sender: speaker,
      text,
      isSys: false,
      avatar: null
    });
  }
  if (opts.broadcast && !play.isSolo && play.code) {
    const myName = getPickedChar()?.name || '';
    const { data: insRows } = await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: speaker,
      zone,
      msg_type: 'npc_say',
      content: JSON.stringify({ actor: myName, text })
    }]).select('id');
    if (insRows && insRows[0]?.id) renderedChatMsgIds.add(insRows[0].id);
  }
}

function addChatMessage(sender, text, avatarData, isSys = false, zone = 'zone', isNpcLine = false, opts = {}) {
  const box = document.getElementById('refChatLog');
  if (!box) return;
  const wasNearBottom = isBoxNearBottom(box);
  const forceScroll = Boolean(opts.forceScroll);

  if (isSys) {
    const d = document.createElement('div');
    d.className = 'ref-chat-sys';
    d.dataset.zone = 'all';
    d.dataset.npc = '0';
    d.dataset.ghost = '0';
    d.textContent = `※ ${text}`;
    box.appendChild(d);
    while (box.children.length > 200) box.removeChild(box.firstChild);
    if (wasNearBottom || forceScroll) {
      box.scrollTop = box.scrollHeight;
    } else {
      const btn = document.getElementById('refChatNewBtn');
      if (btn) btn.style.display = 'block';
    }
    return;
  }

  const curZone = String(play.me.zone || '').trim();
  const rawZone = String(zone || '').trim();
  const isGhost = Boolean(opts.isGhost) || String(sender || '').startsWith('[사망]');
  const effectiveZone = (!rawZone || rawZone === 'all' || rawZone === 'zone') ? curZone : rawZone;
  const isSpectator = !play.me.alive;
  const ghostAllowed = !isGhost || isSpectator || play.ghostChat === 'public_ghost';
  if (!ghostAllowed) return;

  const isVisibleNow = (isSpectator || (isGhost && play.ghostChat === 'public_ghost') || effectiveZone === curZone)
    && (!isNpcLine || play.showNpcChat);

  const nowStr = opts.timeStr || (fmtClock().split(' ')[1] || '08:00');
  const zObj = ISLAND_ZONES.find(x => x.id === effectiveZone);
  const zoneBadge = zObj ? ` [${zObj.name}]` : '';
  const row = document.createElement('div');
  row.className = 'ref-chat-row';
  row.dataset.zone = effectiveZone;
  row.dataset.npc = isNpcLine ? '1' : '0';
  row.dataset.ghost = isGhost ? '1' : '0';
  if (!isVisibleNow) row.style.display = 'none';

  const cleanName = String(sender || '').replace(/^\[사망\]\s*/, '').trim();
  const resolvedAvatar = safeImgUrl(avatarData || (!isNpcLine ? getParticipantAvatar(cleanName) : null));
  const avHtml = resolvedAvatar ? `<img src="${resolvedAvatar}" alt="">` : esc(cleanName.slice(0, 1));
  row.innerHTML = `
    <div class="ref-chat-av">${avHtml}</div>
    <div>
      <div class="ref-chat-meta">${esc(sender)}${esc(zoneBadge)} · ${esc(nowStr)}</div>
      <div class="ref-chat-bubble">${esc(text)}</div>
    </div>`;
  box.appendChild(row);
  while (box.children.length > 200) box.removeChild(box.firstChild);

  if (isVisibleNow) {
    if (wasNearBottom || forceScroll) {
      box.scrollTop = box.scrollHeight;
      const btn = document.getElementById('refChatNewBtn');
      if (btn) btn.style.display = 'none';
    } else {
      const btn = document.getElementById('refChatNewBtn');
      if (btn) btn.style.display = 'block';
    }
  }
}

async function postRefChat() {
  const c = getPickedChar();
  if (play.finished || !c) return;
  if (!play.me.alive && !isSpectatingNow) return;
  const inp = document.getElementById('refChatInput');
  const txt = inp.value.trim();
  if (!txt) return;
  inp.value = '';
  const z = String(play.me.zone || '').trim();
  const msgType = play.me.alive ? 'normal' : 'ghost';
  if (play.me.alive) {
    play.chatTalkCount = (play.chatTalkCount || 0) + 1;
    if (play.chatTalkCount >= 50) triggerMidMatchTitleToast('chatterbox_50');
  } else {
    play.ghostChatCount = (play.ghostChatCount || 0) + 1;
    if (play.ghostChatCount >= 20) triggerMidMatchTitleToast('chatty_ghost');
  }
  const zObj = ISLAND_ZONES.find(x => x.id === z);

  fullSessionChatLog.push({
    time: fmtClock(),
    zoneName: zObj ? zObj.name : '섬 전체',
    sender: play.me.alive ? c.name : `[사망] ${c.name}`,
    text: txt,
    isSys: false,
    isGhost: !play.me.alive,
    avatar: play.me.avatar || null
  });

  addChatMessage(
    play.me.alive ? c.name : `[사망] ${c.name}`,
    txt,
    play.me.avatar,
    false,
    z,
    false,
    { isGhost: !play.me.alive, forceScroll: true }
  );
  if (!play.isSolo && play.code) {
    const { data: insRows } = await sb.from('room_messages').insert([{
      room_code: play.code, sender: c.name, zone: z, msg_type: msgType, content: txt
    }]).select('id');
    if (insRows && insRows[0]?.id) renderedChatMsgIds.add(insRows[0].id);
  }
}

async function appendGameLog(text, isSys = false) {
  const box = document.getElementById('refGameLog');
  if (!box) return;
  const wasNearBottom = isBoxNearBottom(box);
  const d = document.createElement('div');
  d.style.color = isSys ? '#8eb8ff' : '#eae2ce';
  d.style.marginBottom = '3px';
  d.textContent = text;
  box.appendChild(d);
  while (box.children.length > 160) box.removeChild(box.firstChild);
  if (wasNearBottom) box.scrollTop = box.scrollHeight;
}

// =========================================================================
// 동료 / 연인 아코디언 상호작용 & 동맹 시스템
// =========================================================================
function toggleAllyAccordionMenu(name) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  if (allyMenuExpanded && play.me.selectedAlly === name) {
    closeAllyMenu();
    refreshGameUI();
    return;
  }
  allyMenuExpanded = true;
  openAllyInteractionMenu(name);
}

function openAllyInteractionMenu(name) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  play.me.selectedAlly = name;
  allyMenuExpanded = true;
  const c = getPickedChar();
  const isLover = play.gameMode === 'lover';
  const isHuman = isHumanPlayerName(name);
  const st = getParticipantState(name);
  const visibleBag = sanitizeBagForExternalSync(st.bag);
  const bagNames = visibleBag.length ? visibleBag.map(b => b.name).join(', ') : '없음';
  const sleepTxt = `수면 ${Math.floor((st.sleepMinutes || 0) / 60)}/3h`;
  const condTxt = st.condition || '양호';
  const medicBtn = (c && c.club === '보건부')
    ? `<button type="button" class="ref-ally-act-btn" style="grid-column:1/-1;background:#eae2ce;font-weight:bold;" onclick="openMedicHealModal('${esc(name)}')">치료해주기 (+2)</button>`
    : '';
  const eatBtnLabel = isLover ? '먹여주기' : '나눠먹기';
  const guardBtnLabel = isLover ? '지켜주기' : '불침번 서주기';
  const giveBtnLabel = isLover ? '선물하기' : '건네주기';
  const breakBtnLabel = isLover ? '헤어지기' : '동맹 해제';

  const menu = document.getElementById('refAllyMenu');
  if (!menu) return;
  menu.style.display = 'block';

  if (isHuman) {
    menu.innerHTML = `
      <div class="ref-ally-stat-box">
        <div>HP ${st.hp}/${st.maxHp} · 허기 ${st.hunger}/100</div>
        <div>${esc(sleepTxt)} · 상태: <strong>${esc(condTxt)}</strong></div>
        <div>소지품 (${st.bag.length}/${st.maxBag || 8}): ${esc(bagNames)}</div>
      </div>
      <div class="ref-ally-grid">
        ${medicBtn}
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('eat')">${eatBtnLabel}</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('guard_for_ally')">${guardBtnLabel}</button>
        <button type="button" class="ref-ally-act-btn" onclick="openAllyGiveModal('${esc(name)}')">${giveBtnLabel}</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('break')">${breakBtnLabel}</button>
      </div>`;
  } else {
    menu.innerHTML = `
      <div class="ref-ally-stat-box">
        <div>HP ${st.hp}/${st.maxHp} · 허기 ${st.hunger}/100</div>
        <div>${esc(sleepTxt)} · 상태: <strong>${esc(condTxt)}</strong></div>
        <div>소지품 (${st.bag.length}/${st.maxBag || 8}): ${esc(bagNames)}</div>
      </div>
      <div class="ref-ally-grid">
        ${medicBtn}
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('advise_eat')">음식 권유</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('advise_sleep')">${st.sleeping ? '깨우기' : '잠자기 권유'}</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('eat')">${eatBtnLabel}</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('watch')">불침번 부탁</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('story')">이야기 듣기</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('info')">정보 묻기</button>
        <button type="button" class="ref-ally-act-btn" onclick="openAllyGiveModal('${esc(name)}')">${giveBtnLabel}</button>
        <button type="button" class="ref-ally-act-btn" onclick="doAllyAction('break')">${breakBtnLabel}</button>
      </div>`;
  }
  refreshGameUI();
}

function closeAllyMenu() {
  allyMenuExpanded = false;
  const menu = document.getElementById('refAllyMenu');
  if (menu) menu.style.display = 'none';
}

function openAllyGiveModal(allyName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const isLover = play.gameMode === 'lover';
  const isHuman = isHumanPlayerName(allyName);
  const st = getParticipantState(allyName);
  const actLabel = isLover ? '선물하기' : '건네주기';
  const modalTitle = isLover ? '연인에게 선물하기' : '동료에게 건네주기';
  const roleTag = isLover ? '[연인]' : '[유저 동료]';

  const bagBtns = play.me.bag.length
    ? play.me.bag.map((it, i) => `
        <button type="button" class="modal-act-btn" style="text-align:left;display:flex;justify-content:space-between;" onclick="giveSelectedItemToAlly('${esc(allyName)}', ${i})">
          <span>${esc(it.name)} (${esc(getItemDesc(it) || it.type)})</span>
          <span>${actLabel} ▶</span>
        </button>`).join('')
    : `<div style="font-size:12px;color:#4a4335;padding:8px 0;">가방에 건네줄 아이템이 없다.</div>`;

  openCenterModal(`
    <div class="modal-top-bar">${modalTitle}</div>
    <div class="enc-card" style="text-align:left;">
      <div style="font-size:14px;font-weight:bold;margin-bottom:4px;">${esc(allyName)} ${isHuman ? roleTag : renderHearts(getAffinity(allyName))}</div>
      <div style="font-size:11px;color:#3d382d;">현재 소지품(${st.bag.length}개): ${esc(sanitizeBagForExternalSync(st.bag).map(x => x.name).join(', ') || '없음')}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto;margin-bottom:8px;">
      ${bagBtns}
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">닫기</button>
  `);
}

async function giveSelectedItemToAlly(allyName, bagIdx) {
  const it = play.me.bag[bagIdx];
  if (!it) return closeCenterModal();
  if (!isHumanPlayerName(allyName)) {
    const chkSt = getNpcState(allyName);
    if ((chkSt.bag || []).length >= (chkSt.maxBag || 8)) {
      closeCenterModal();
      await appendGameLog(`[${fmtClock()}] ${allyName}의 주머니가 가득 차(${chkSt.bag.length}/8) 더 줄 수 없다.`, true);
      return;
    }
  }
  play.me.bag.splice(bagIdx, 1);
  play.giftGiveCount = (play.giftGiveCount || 0) + 1;
  if (play.giftGiveCount >= 5) triggerMidMatchTitleToast('generous_giver');
  if (play.giftGiveCount >= 8) triggerMidMatchTitleToast('philanthropist_8');
  unequipWeaponIfRemoved(it);
  closeCenterModal();

  const isLover = play.gameMode === 'lover';
  const c = getPickedChar();
  if (isHumanPlayerName(allyName)) {
    const h = humanStateMap[allyName] || { bag: [] };
    h.bag = [...(h.bag || []), { ...it }];
    humanStateMap[allyName] = h;
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'give_item', to: allyName, item: it })
    }]);
    await broadcastMyStateSync();
    await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${allyName}에게 '${it.name}'을(를) ${isLover ? '선물했다' : '건네주었다'}.`, true);
    openAllyInteractionMenu(allyName);
    return;
  }

  const st = getNpcState(allyName);
  st.bag.push({ ...it });
  const equipNotice = await equipGiftedItemOnNpc(allyName, it);

  const mult = getTraitAffinityMult(allyName);
  const basePt = it.type === 'weapon' ? 11 : (it.type === 'heal' ? 9 : 8);
  const gainPt = Math.max(4, Math.round(basePt * mult));
  const res = gainAffinityPoints(allyName, gainPt);
  play.socialCount = (play.socialCount || 0) + 1;
  const kindKey = it.type === 'weapon' ? 'weapon' : 'food';
  const reply = getTraitSituationalLine(allyName, kindKey);

  await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${allyName}에게 '${it.name}'을(를) ${isLover ? '선물했다' : '건네주었다'}. (${allyName} 소지품 ${st.bag.length}개)`, true);
  if (equipNotice) await appendGameLog(`[${fmtClock()}] ${equipNotice}`, true);
  pushDialogueToChat(`${allyName} (${renderHearts(res.hearts)})`, reply, { zone: play.me.zone, broadcast: true });
  openAllyInteractionMenu(allyName);
}

async function requestPartnerStateSync(targetName) {
  await broadcastMyStateSync();
  if (!play.code || play.isSolo) return;
  const c = getPickedChar();
  await sb.from('room_messages').insert([{
    room_code: play.code,
    sender: c?.name || '유저',
    zone: play.me.zone,
    msg_type: 'p2p_evt',
    content: JSON.stringify({ kind: 'req_state', to: targetName })
  }]);
  openAllyInteractionMenu(targetName);
}

async function executeUnilateralBreakWithItem(ally, itemIdx, itemName) {
  play.me.bag.splice(itemIdx, 1);
  play.me.allies = play.me.allies.filter(n => n !== ally);
  play.me.selectedAlly = play.me.allies[0] || null;
  play.usedUnilateralBreak = true;
  if (play.gameMode === 'lover') play.brokeInitialPartner = true;
  closeAllyMenu();

  const isLover = play.gameMode === 'lover';
  const c = getPickedChar();
  if (isHumanPlayerName(ally)) {
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'break_ally_forced', to: ally, itemName })
    }]);
  } else {
    gainAffinityPoints(ally, -35);
    pushDialogueToChat(`${ally} (${renderHearts(getAffinity(ally))})`, isLover ? '…피 묻은 반지를 내밀다니, 정말 끝이구나.' : '찢긴 편지… 그래, 이젠 완전히 남남이야.', { zone: play.me.zone, broadcast: true });
  }
  await broadcastMyStateSync();
  await appendGameLog(`[${fmtClock()}] '${itemName}'을(를) 사용해 ${ally}과(와)의 관계를 일방적으로 파기했다!`, true);
  refreshGameUI();
}

async function requestMutualBreakup(ally) {
  const isLover = play.gameMode === 'lover';
  const c = getPickedChar();

  if (isHumanPlayerName(ally)) {
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'break_req', to: ally, isLover })
    }]);
    await appendGameLog(`[${fmtClock()}] ${ally}님에게 ${isLover ? '헤어지자고' : '동맹을 깨자고'} 요청했습니다. 상대의 동의를 기다리는 중...`, true);
    return;
  }

  const aff = getAffinity(ally);
  const acceptProb = isLover ? (aff >= 4 ? 0.15 : 0.45) : (aff >= 4 ? 0.25 : 0.55);
  if (Math.random() < acceptProb) {
    play.me.allies = play.me.allies.filter(n => n !== ally);
    play.me.selectedAlly = play.me.allies[0] || null;
    if (isLover) play.brokeInitialPartner = true;
    closeAllyMenu();
    const res = gainAffinityPoints(ally, -18);
    pushDialogueToChat(`${ally} (${renderHearts(res.hearts)})`, isLover ? '…네 뜻이 그렇다면 받아들일게. 잘 지내.' : '알겠어… 서로 각자의 길로 가자.', { zone: play.me.zone, broadcast: true });
    await appendGameLog(`[${fmtClock()}] ${ally}이(가) 동의하여 ${isLover ? '연인 관계를 정리했다' : '동맹을 해제했다'}.`, true);
  } else {
    pushDialogueToChat(`${ally} (${renderHearts(aff)})`, isLover ? '싫어, 아직 너랑 헤어질 수 없어!' : '안 돼, 지금은 혼자 움직일 수 없어.', { zone: play.me.zone, broadcast: true });
    await appendGameLog(`[${fmtClock()}] ${ally}이(가) ${isLover ? '헤어지기를' : '동맹 해제를'} 거절하여 관계가 유지되었다.`, true);
  }
  refreshGameUI();
}

function openBreakupChoiceModal(ally) {
  const isLover = play.gameMode === 'lover';
  const specialItemName = isLover ? '★ 피 묻은 반지' : '★ 찢긴 편지';
  const specialIdx = play.me.bag.findIndex(it => it.name === specialItemName);
  const titleTxt = isLover ? '연인 헤어지기' : '동맹 해제';
  const reqLabel = isLover ? '헤어지기 요청 (상대 동의 필요)' : '동맹 깨기 요청 (상대 동의 필요)';
  const descTxt = isLover
    ? `${ally}님과 헤어지려면 상대방의 동의가 필요합니다.`
    : `${ally}님과의 동맹을 깨려면 상대방의 동의가 필요합니다.`;

  const specialBtn = specialIdx >= 0
    ? `<button type="button" class="modal-act-btn" style="background:#141c30;color:#eae2ce;margin-top:6px;width:100%;" onclick="closeCenterModal();executeUnilateralBreakWithItem('${esc(ally)}', ${specialIdx}, '${esc(specialItemName)}')">${esc(specialItemName)} 사용 (동의 없이 즉시 일방 파기)</button>`
    : '';

  openCenterModal(`
    <div class="modal-top-bar">${titleTxt}</div>
    <div class="enc-card">
      <div style="font-size:13px;line-height:1.6;">${esc(descTxt)}</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="closeCenterModal();requestMutualBreakup('${esc(ally)}')">${reqLabel}</button>
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">취소</button>
    </div>
    ${specialBtn}
  `, true);
}

async function doAllyAction(kind) {
  const ally = play.me.selectedAlly || play.me.allies[0];
  if (!ally) return closeAllyMenu();
  const isHuman = isHumanPlayerName(ally);
  const isLover = play.gameMode === 'lover';
  const c = getPickedChar();

  if (kind === 'break') {
    openBreakupChoiceModal(ally);
    return;
  }

  if (isHuman) {
    if (kind === 'advise_eat' || kind === 'advise_sleep' || kind === 'watch' || kind === 'guard_for_ally') {
      if (kind === 'watch') guardState.myGuard = ally;
      if (kind === 'guard_for_ally') guardState.guardingFor = ally;
      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: c?.name || '유저',
        zone: play.me.zone,
        msg_type: 'p2p_evt',
        content: JSON.stringify({ kind, to: ally, isLover })
      }]);
      const guardSelfMsg = isLover ? '지켜주겠다고 알렸다.' : '불침번을 서주겠다고 알렸다.';
      const labelMap = {
        advise_eat: '음식을 먹으라고 권유했다.',
        advise_sleep: '잠을 자라고 권유했다.',
        watch: '불침번을 부탁했다.',
        guard_for_ally: guardSelfMsg
      };
      await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${ally}에게 ${labelMap[kind]}`, true);
    } else if (kind === 'eat') {
      const foodEntries = play.me.bag.map((item, idx) => ({ item, idx })).filter(x => x.item.type === 'food');
      if (!foodEntries.length) {
        await appendGameLog(`[${fmtClock()}] ${isLover ? '먹여줄' : '나눠 먹을'} 음식이 없다.`, true);
        refreshGameUI();
        return;
      }
      const foodTitle = isLover ? '먹여주기 · 나눠먹기 선택' : '나눠먹기 · 음식 선택';
      const foodSub = isLover ? `${esc(ally)}님에게 음식을 먹여주거나 반씩 나눠 먹을 수 있습니다` : `${esc(ally)}님과 나눠 먹을 음식을 선택하세요`;
      const foodBtns = foodEntries.map(({ item, idx }) => {
        const fullVal = item.val || 25;
        const halfVal = Math.max(1, Math.floor(fullVal / 2));
        if (isLover) {
          return `
            <div style="background:#f5f0e3;border:1px solid #141c30;padding:5px 7px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:12px;font-weight:bold;">${esc(item.name)} (전체 +${fullVal})</span>
              <span style="display:flex;gap:4px;">
                <button type="button" class="ref-mini-btn" style="padding:3px 6px;" onclick="confirmShareFoodWithAlly('${esc(ally)}', ${idx}, 'feed')">먹여주기 (+${fullVal})</button>
                <button type="button" class="ref-mini-btn on" style="padding:3px 6px;" onclick="confirmShareFoodWithAlly('${esc(ally)}', ${idx}, 'share')">나눠먹기 (+${halfVal})</button>
              </span>
            </div>`;
        }
        return `<button type="button" class="modal-act-btn" style="text-align:left;display:flex;justify-content:space-between;" onclick="confirmShareFoodWithAlly('${esc(ally)}', ${idx}, 'share')"><span>${esc(item.name)} (허기 +${fullVal})</span><span>각자 +${halfVal} 나누기 ▶</span></button>`;
      }).join('');
      openCenterModal(`
        <div class="modal-top-bar">${foodTitle}</div>
        <div class="enc-card" style="text-align:left;"><div style="font-size:13px;font-weight:bold;margin-bottom:4px;">${foodSub}</div></div>
        <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto;margin-bottom:8px;">${foodBtns}</div>
        <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">취소</button>
      `);
      return;
    }
    refreshGameUI();
    return;
  }

  const st = getNpcState(ally);
  if (kind === 'advise_eat') {
    const npcFoodIdx = st.bag.findIndex(i => i.type === 'food');
    if (npcFoodIdx >= 0) {
      const f = st.bag.splice(npcFoodIdx, 1)[0];
      st.hunger = Math.min(100, st.hunger + (f.val || 25));
      if (st.hunger >= 30 && st.condition === '굶주림') st.condition = '양호';
      gainAffinityPoints(ally, 5);
      await appendGameLog(`[${fmtClock()}] ${ally}에게 음식을 먹으라고 권유해 '${f.name}'을(를) 먹었다. (${ally} 허기 ${st.hunger}/100)`, true);
      pushDialogueToChat(ally, `고마워, 챙겨 줘서. '${f.name}' 먹고 나니까 한결 낫네.`, { zone: play.me.zone, broadcast: true });
    } else {
      const myFoodIdx = play.me.bag.findIndex(i => i.type === 'food');
      if (myFoodIdx >= 0) {
        const mf = play.me.bag.splice(myFoodIdx, 1)[0];
        st.hunger = Math.min(100, st.hunger + (mf.val || 25));
        gainAffinityPoints(ally, 8);
        await appendGameLog(`[${fmtClock()}] 소지 음식이 없는 ${ally}에게 내 '${mf.name}'을(를) 건네 먹였다.`, true);
        pushDialogueToChat(ally, `네 몫까지 내어 주다니… 정말 고마워. 꼭 보답할게!`, { zone: play.me.zone, broadcast: true });
      } else {
        await appendGameLog(`[${fmtClock()}] ${ally}도 당신도 먹일 음식이 없다.`, true);
      }
    }
    openAllyInteractionMenu(ally);
  } else if (kind === 'advise_sleep') {
    st.sleeping = !st.sleeping;
    if (st.sleeping) {
      gainAffinityPoints(ally, 5);
      await appendGameLog(`[${fmtClock()}] ${ally}에게 잠을 자라고 권유했다.`, true);
      pushDialogueToChat(ally, '알겠어, 네가 곁에 있으니까 마음 놓고 잠깐 눈 붙일게.', { zone: play.me.zone, broadcast: true });
    } else {
      await appendGameLog(`[${fmtClock()}] ${ally}을(를) 깨웠다.`, true);
    }
    openAllyInteractionMenu(ally);
  } else if (kind === 'eat') {
    const foodEntries = play.me.bag.map((item, idx) => ({ item, idx })).filter(x => x.item.type === 'food');
    if (!foodEntries.length) {
      await appendGameLog(`[${fmtClock()}] ${isLover ? '먹여줄' : '나눠 먹을'} 음식이 없다.`, true);
      return;
    }
    const foodTitle = isLover ? '먹여주기 · 나눠먹기 선택' : '나눠먹기 · 음식 선택';
    const foodSub = isLover ? `${esc(ally)}에게 음식을 먹여주거나 반씩 나눠 먹을 수 있습니다` : `${esc(ally)}님과 나눠 먹을 음식을 선택하세요`;
    const foodBtns = foodEntries.map(({ item, idx }) => {
      const fullVal = item.val || 25;
      const halfVal = Math.max(1, Math.floor(fullVal / 2));
      if (isLover) {
        return `
          <div style="background:#f5f0e3;border:1px solid #141c30;padding:5px 7px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span style="font-size:12px;font-weight:bold;">${esc(item.name)} (전체 +${fullVal})</span>
            <span style="display:flex;gap:4px;">
              <button type="button" class="ref-mini-btn" style="padding:3px 6px;" onclick="confirmShareFoodWithAlly('${esc(ally)}', ${idx}, 'feed')">먹여주기 (+${fullVal})</button>
              <button type="button" class="ref-mini-btn on" style="padding:3px 6px;" onclick="confirmShareFoodWithAlly('${esc(ally)}', ${idx}, 'share')">나눠먹기 (+${halfVal})</button>
            </span>
          </div>`;
      }
      return `<button type="button" class="modal-act-btn" style="text-align:left;display:flex;justify-content:space-between;" onclick="confirmShareFoodWithAlly('${esc(ally)}', ${idx}, 'share')"><span>${esc(item.name)} (허기 +${fullVal})</span><span>각자 +${halfVal} 나누기 ▶</span></button>`;
    }).join('');
    openCenterModal(`
      <div class="modal-top-bar">${foodTitle}</div>
      <div class="enc-card" style="text-align:left;"><div style="font-size:13px;font-weight:bold;margin-bottom:4px;">${foodSub}</div></div>
      <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto;margin-bottom:8px;">${foodBtns}</div>
      <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">취소</button>
    `);
    return;
  } else if (kind === 'watch') {
    watchOvernight = true;
    guardState.myGuard = ally;
    gainAffinityPoints(ally, 3);
    await appendGameLog(`[${fmtClock()}] ${ally}에게 불침번을 부탁했다.`, true);
    pushDialogueToChat(ally, '내가 주변 지켜볼게. 편하게 쉬어.', { zone: play.me.zone, broadcast: true });
  } else if (kind === 'story') {
    const npc = NPC_ROSTER.find(n => n.name === ally);
    gainAffinityPoints(ally, 5);
    pushDialogueToChat(ally, getNpcScriptLine(ally, 6, npc ? npc.line : '이 섬의 규칙은 늘 조심해야 해.'), { zone: play.me.zone, broadcast: true });
  } else if (kind === 'info') {
    const safeZones = ISLAND_ZONES.filter(z => !play.banned.includes(z.id));
    const sample = safeZones[Math.floor(Math.random() * safeZones.length)] || ISLAND_ZONES[6];
    pushDialogueToChat(ally, `${sample.name} 쪽 얘기인데, ${sample.hint}`, { zone: play.me.zone, broadcast: true });
    await appendGameLog(`[${fmtClock()}] ${ally}에게 ${sample.name} 구역 정보를 들었다.`, true);
  }
  refreshGameUI();
}

async function confirmShareFoodWithAlly(allyName, bagIdx, mode = null) {
  const f = play.me.bag[bagIdx];
  if (!f || f.type !== 'food') return closeCenterModal();
  play.sharedMealCount = (play.sharedMealCount || 0) + 1;
  if (play.sharedMealCount >= 3) triggerMidMatchTitleToast('shared_meal_3');
  play.me.bag.splice(bagIdx, 1);
  closeCenterModal();

  const isLover = play.gameMode === 'lover';
  const eatMode = mode || (isLover ? 'feed' : 'share');
  const fullVal = f.val || 25;
  const halfVal = Math.max(1, Math.floor(fullVal / 2));
  play.itemUseCount = (play.itemUseCount || 0) + 1;

  if (eatMode === 'feed') {
    play.careCount = (play.careCount || 0) + 1;
    if (isHumanPlayerName(allyName)) {
      const c = getPickedChar();
      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: c?.name || '유저',
        zone: play.me.zone,
        msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'feed_food', to: allyName, foodName: f.name, val: fullVal })
      }]);
      await broadcastMyStateSync();
      await appendGameLog(`[${fmtClock()}] 연인 ${allyName}에게 '${f.name}'을(를) 직접 먹여주었다. (${allyName} 허기 +${fullVal})`, true);
    } else {
      const st = getNpcState(allyName);
      st.hunger = Math.min(100, st.hunger + fullVal);
      if (st.hunger >= 30 && st.condition === '굶주림') st.condition = '양호';
      const res = gainAffinityPoints(allyName, 10);
      await appendGameLog(`[${fmtClock()}] 연인 ${allyName}에게 '${f.name}'을(를) 직접 먹여주었다. (${allyName} 허기 +${fullVal})`, true);
      pushDialogueToChat(`${allyName} (${renderHearts(res.hearts)})`, '고마워… 직접 챙겨 주니까 더 든든하고 힘이 나.', { zone: play.me.zone, broadcast: true });
    }
    refreshGameUI();
    return;
  }

  play.me.hunger = Math.min(100, play.me.hunger + halfVal);
  if (play.me.hunger >= 30) removeMyCondition('굶주림');

  if (isHumanPlayerName(allyName)) {
    const c = getPickedChar();
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'share_food', to: allyName, foodName: f.name, val: halfVal })
    }]);
    await broadcastMyStateSync();
    await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${allyName}과(와) '${f.name}'을(를) 절반씩 나눠 먹었다. (각자 허기 +${halfVal})`, true);
  } else {
    const st = getNpcState(allyName);
    st.hunger = Math.min(100, st.hunger + halfVal);
    gainAffinityPoints(allyName, 6);
    await appendGameLog(`[${fmtClock()}] ${allyName}과(와) '${f.name}'을(를) 절반씩 나눠 먹었다. (각자 허기 +${halfVal})`);
    pushDialogueToChat(allyName, '고마워. 절반씩 나눠 먹으니까 조금 안심이 되네.', { zone: play.me.zone, broadcast: true });
  }
  refreshGameUI();
}

// =========================================================================
// 보건부 타인 치료
// =========================================================================
function openMedicHealModal(targetName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  if (!c || c.club !== '보건부') return;
  const st = getParticipantState(targetName);
  const healItems = play.me.bag.map((it, idx) => ({ it, idx })).filter(x => x.it.type === 'heal');

  const itemBtns = healItems.length
    ? healItems.map(({ it, idx }) => `
        <button type="button" class="modal-act-btn" style="text-align:left;display:flex;justify-content:space-between;" onclick="executeMedicHeal('${esc(targetName)}', ${idx})">
          <span>${esc(it.name)} (기본 +${it.val || 3} → 보건부 +${(it.val || 3) + 2})</span>
          <span>치료하기 ▶</span>
        </button>`).join('')
    : `<div style="font-size:12px;color:#4a4335;padding:8px 0;">가방에 사용할 치료 아이템이 없다.</div>`;

  openCenterModal(`
    <div class="modal-top-bar">보건부 응급 치료 (+2 보너스)</div>
    <div class="enc-card" style="text-align:left;">
      <div style="font-size:14px;font-weight:bold;margin-bottom:4px;">대상: ${esc(targetName)} (현재 HP ${st.hp}/${st.maxHp} · 상태: ${esc(st.condition || '양호')})</div>
      <div style="font-size:11px;color:#3d382d;">보건부 특기로 회복량이 +2 증가하며 선택한 약품의 상태이상 치료 효과가 함께 적용됩니다.</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto;margin-bottom:8px;">
      ${itemBtns}
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">닫기</button>
  `);
}

async function executeMedicHeal(targetName, bagIdx) {
  const it = play.me.bag[bagIdx];
  if (!it || it.type !== 'heal') return closeCenterModal();
  play.me.bag.splice(bagIdx, 1);
  play.itemUseCount = (play.itemUseCount || 0) + 1;
  play.careCount = (play.careCount || 0) + 1;
  closeCenterModal();

  const healAmt = (it.val || 3) + 2;
  const cures = Array.isArray(it.cures) ? it.cures : [];
  const c = getPickedChar();

  if (isHumanPlayerName(targetName)) {
    const h = humanStateMap[targetName] || {};
    const targetRow = play.players.find(p => p.name === targetName);
    let nextHp = Math.min(MAX_HP, (targetRow?.hp ?? h.hp ?? MAX_HP) + healAmt);
    if (!play.isSolo && targetRow) {
      const res = await callServerRpc('rpc_apply_player_hp_delta', {
        p_player_id: String(targetRow.id),
        p_delta: healAmt,
        p_max_hp: MAX_HP
      });
      if (res && res.ok) nextHp = res.hp;
    }
    h.hp = nextHp;
    humanStateMap[targetName] = h;
    if (targetRow) targetRow.hp = nextHp;
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '보건부',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'medic_heal', to: targetName, healAmt, cures, itemName: it.name, serverApplied: true })
    }]);
    await appendGameLog(`[${fmtClock()}] 【보건부 치료】 ${targetName}에게 '${it.name}'을(를) 사용해 치료해주었다! (HP +${healAmt})`, true);
  } else {
    const st = getNpcState(targetName);
    const pRow = play.players.find(p => p.name === targetName);
    const curHp = pRow ? (pRow.hp ?? st.hp ?? MAX_HP) : (st.hp ?? MAX_HP);
    let nextHp = Math.min(MAX_HP, curHp + healAmt);
    if (!play.isSolo && pRow) {
      const res = await callServerRpc('rpc_apply_player_hp_delta', {
        p_player_id: String(pRow.id),
        p_delta: healAmt,
        p_max_hp: MAX_HP
      });
      if (res && res.ok) nextHp = res.hp;
    } else if (pRow) {
      await sb.from('room_players').update({ hp: nextHp }).eq('id', pRow.id);
    }
    st.hp = nextHp;
    if (cures.includes(st.condition)) st.condition = '양호';
    if (pRow) pRow.hp = nextHp;
    const resAff = gainAffinityPoints(targetName, 16);
    play.socialCount = (play.socialCount || 0) + 1;
    await appendGameLog(`[${fmtClock()}] 【보건부 치료】 ${targetName}에게 '${it.name}'을(를) 사용해 상처를 치료했다! (HP ${nextHp}/${MAX_HP} · ${renderHearts(resAff.hearts)})`, true);
    pushDialogueToChat(`${targetName} (${renderHearts(resAff.hearts)})`, '고마워… 손길이 정말 능숙하네. 덕분에 살 것 같아!', { zone: play.me.zone, broadcast: true });
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

// =========================================================================
// 주변 인물 교류 & 동맹 / 고백 제안
// =========================================================================
function openNearGiftExchange(npcName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const isLover = play.gameMode === 'lover';
  const isHuman = isHumanPlayerName(npcName);
  const npc = NPC_ROSTER.find(n => n.name === npcName);
  const pRow = play.players.find(p => p.name === npcName);
  const c = getPickedChar();
  const isDrama = (c && c.club === '연극부');
  const traitLbl = (!isHuman && isDrama && npc?.trait) ? ` · ${npc.trait}` : (isHuman ? ' · 유저' : '');
  const aff = getAffinity(npcName);
  const actLabel = isLover ? '선물하기' : '건네주기';

  const bagBtns = play.me.bag.length
    ? play.me.bag.map((it, i) => `
        <button type="button" class="modal-act-btn" style="text-align:left;display:flex;justify-content:space-between;" onclick="giveItemToNearNpc('${esc(npcName)}', ${i})">
          <span>${esc(it.name)} (${it.type === 'food' ? '음식' : (it.type === 'heal' ? '약품' : '물건')})</span>
          <span>${actLabel} ▶</span>
        </button>`).join('')
    : `<div style="font-size:12px;color:#4a4335;padding:8px 0;">건네줄 물건이나 먹을 것이 가방에 없다.</div>`;

  openCenterModal(`
    <div class="modal-top-bar">교류 · 물건/음식 ${actLabel}</div>
    <div class="enc-card" style="text-align:left;">
      <div style="font-size:14px;font-weight:bold;margin-bottom:4px;">${esc(npcName)} (${esc(pRow?.club || npc?.club || '참가자')}${esc(traitLbl)}) ${!isHuman ? '· ' + renderHearts(aff) : ''}</div>
      <div style="font-size:11px;color:#3d382d;">음식이나 회복 아이템을 건네주면 호감도가 크게 오르고 상대 소지품에 들어간다.</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto;margin-bottom:8px;">
      ${bagBtns}
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">닫기</button>
  `);
}

async function giveItemToNearNpc(npcName, bagIdx) {
  const it = play.me.bag[bagIdx];
  if (!it) return closeCenterModal();
  if (!isHumanPlayerName(npcName)) {
    const chkSt = getNpcState(npcName);
    if ((chkSt.bag || []).length >= (chkSt.maxBag || 8)) {
      closeCenterModal();
      await appendGameLog(`[${fmtClock()}] ${npcName}의 주머니가 가득 차(${chkSt.bag.length}/8) 더 줄 수 없다.`, true);
      return;
    }
  }
  play.me.bag.splice(bagIdx, 1);
  play.giftGiveCount = (play.giftGiveCount || 0) + 1;
  if (play.giftGiveCount >= 5) triggerMidMatchTitleToast('generous_giver');
  if (play.giftGiveCount >= 8) triggerMidMatchTitleToast('philanthropist_8');
  if (it.type === 'food' && Array.isArray(play.attackedByNames) && play.attackedByNames.includes(npcName)) {
    play.fedEnemy = true;
    triggerMidMatchTitleToast('feed_the_enemy');
  }
  unequipWeaponIfRemoved(it);
  closeCenterModal();

  const isLover = play.gameMode === 'lover';
  const c = getPickedChar();
  if (isHumanPlayerName(npcName)) {
    const h = humanStateMap[npcName] || { bag: [] };
    h.bag = [...(h.bag || []), { ...it }];
    humanStateMap[npcName] = h;
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'give_item', to: npcName, item: it })
    }]);
    await broadcastMyStateSync();
    await appendGameLog(`[${fmtClock()}] ${npcName}에게 '${it.name}'을(를) ${isLover ? '선물했다' : '건네주었다'}.`, true);
    refreshGameUI();
    return;
  }

  const st = getNpcState(npcName);
  st.bag.push({ ...it });
  const equipNotice = await equipGiftedItemOnNpc(npcName, it);

  const isDrama = (c && c.club === '연극부');
  const mult = getTraitAffinityMult(npcName);
  let basePt = it.type === 'weapon' ? 11 : (it.type === 'heal' ? 9 : 7);
  let kindKey = it.type === 'weapon' ? 'weapon' : 'food';
  let gainPt = Math.max(3, Math.round(basePt * mult + (isDrama ? 3 : 0)));

  const reply = getTraitSituationalLine(npcName, kindKey);
  const res = gainAffinityPoints(npcName, gainPt);
  play.socialCount = (play.socialCount || 0) + 1;
  pushDialogueToChat(`${npcName} (${renderHearts(res.hearts)})`, reply, { zone: play.me.zone, broadcast: true });
  await appendGameLog(`[${fmtClock()}] ${npcName}에게 '${it.name}'을(를) ${isLover ? '선물하며' : '건네며'} 교류했다. (${renderHearts(res.hearts)})`, true);
  if (equipNotice) await appendGameLog(`[${fmtClock()}] ${equipNotice}`, true);
  refreshGameUI();
}

async function interactNearNpc(npcName, askJoin = false) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  lastPeacefulInteractTs = Date.now();
  lastPeacefulTarget = npcName;
  const isLover = play.gameMode === 'lover';

  if (play.me.allies.includes(npcName)) {
    toggleAllyAccordionMenu(npcName);
    return;
  }

  if (!askJoin) {
    openNearGiftExchange(npcName);
    return;
  }

  if (play.me.allies.length >= MAX_ALLIES) {
    await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'}은 최대 ${MAX_ALLIES}명까지만 함께할 수 있다.`, true);
    return;
  }

  if (!isHumanPlayerName(npcName)) {
    const curNpcPartner = getNpcAllyPairName(npcName);
    if (curNpcPartner) {
      await appendGameLog(`[${fmtClock()}] ${npcName}은(는) 이미 ${curNpcPartner}과(와) ${isLover ? '연인' : '동료'} 관계다.`, true);
      return;
    }
  }

  if (isLover && !isHumanPlayerName(npcName)) {
    const curAff = getAffinity(npcName);
    const reqHearts = play.brokeInitialPartner ? 3 : 2;
    if (curAff < reqHearts) {
      await appendGameLog(`[${fmtClock()}] 연인식 규칙에서는 깊은 신뢰가 필요하다. (호감도 ♥${reqHearts} 이상 필요 · 현재 ${renderHearts(curAff)})`, true);
      pushDialogueToChat(`${npcName} (${renderHearts(curAff)})`, '아직 서로를 믿고 목숨을 맡길 사이는 아닌 것 같아.', { zone: play.me.zone, broadcast: true });
      return;
    }
  }

  if (isHumanPlayerName(npcName)) {
    const c = getPickedChar();
    await broadcastMyStateSync();
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({
        kind: 'ally_req',
        to: npcName,
        club: c?.club || '실험체',
        isLover,
        state: {
          hp: play.me.hp,
          hunger: play.me.hunger,
          sleepMinutes: play.nightSleepMinutes || 0,
          condition: formatConditionsText(play.me.conditions),
          conditions: getActiveConditions(play.me.conditions),
          sleeping: isSleepingNow,
          bag: sanitizeBagForExternalSync(play.me.bag),
          allies: play.me.allies || [],
          avatar: play.me.avatar || null
        }
      })
    }]);
    await appendGameLog(`[${fmtClock()}] ${npcName}님에게 ${isLover ? '고백을 전했습니다' : '동맹 제안을 보냈습니다'}. 응답을 기다리는 중...`, true);
    return;
  }

  const npc = NPC_ROSTER.find(n => n.name === npcName);
  const trait = npc ? npc.trait : '신중형';
  const aff = getAffinity(npcName);
  const c = getPickedChar();
  const isDrama = (c && c.club === '연극부');
  const dex = c?.dex || 1;

  let reqAff = 2;
  if (trait === '호전적' || trait === '냉정형' || trait === '기회주의') reqAff = 3;
  if (trait === '이타적' || trait === '겁쟁이') reqAff = 1;
  if (c && npc && c.club === npc.club) reqAff = Math.max(1, reqAff - 1);

  const lowAffBonus = aff < reqAff ? (0.08 + (isDrama ? 0.08 : 0) + (dex - 1) * 0.025) : 0.34;
  const prob = Math.min(0.88, Math.max(0.05, lowAffBonus + (aff - reqAff) * 0.22 + (dex - 1) * 0.05));

  if (Math.random() < prob) {
    play.me.allies.push(npcName);
    play.me.selectedAlly = npcName;
    play.allyCount++;
    play.socialCount = (play.socialCount || 0) + 1;
    await broadcastMyStateSync();
    const joinLine = getNpcScriptLine(npcName, 8, isLover ? '좋아… 나도 네 곁에서 끝까지 함께할게.' : '좋아, 같이 가자. 서로 등 뒤를 지켜 주자고.');
    pushDialogueToChat(`${npcName} (${renderHearts(aff)})`, joinLine, { zone: play.me.zone, broadcast: true });
    await appendGameLog(`[${fmtClock()}] ${npcName}과(와) ${isLover ? '연인이 되었다' : '동맹을 맺었다'}! (${isLover ? '연인' : '동료'} ${play.me.allies.length}/${MAX_ALLIES})`, true);
    openAllyInteractionMenu(npcName);
  } else {
    play.socialCount = (play.socialCount || 0) + 1;
    const refuseLine = getNpcScriptLine(npcName, 2, '아직은 조금 더 지켜보고 싶어.');
    pushDialogueToChat(`${npcName} (${renderHearts(aff)})`, refuseLine, { zone: play.me.zone, broadcast: true });
    await appendGameLog(`[${fmtClock()}] ${npcName}에게 ${isLover ? '고백했지만' : '동료 제안을 했지만'} 거절당했다. (호감도 ${renderHearts(aff)})`, true);
  }
  refreshGameUI();
}

function trackSocialTarget(name) {
  if (!name) return;
  if (!Array.isArray(play.socialTargets)) play.socialTargets = [];
  if (!play.socialTargets.includes(name)) play.socialTargets.push(name);
}

async function talkNearNpc(npcName) {
  if (isSleepingNow || isHumanPlayerName(npcName)) return;
  lastPeacefulInteractTs = Date.now();
  lastPeacefulTarget = npcName;
  play.chatTalkCount = (play.chatTalkCount || 0) + 1;
  if (play.chatTalkCount >= 50) triggerMidMatchTitleToast('chatterbox_50');

  const now = Date.now();
  const until = npcTalkCooldownMap[npcName] || 0;
  if (now < until) {
    const leftSec = Math.ceil((until - now) / 1000);
    await appendGameLog(`[${fmtClock()}] ${npcName}과(와)는 잠시 숨을 고른 뒤 대화할 수 있다. (${leftSec}초 대기)`, true);
    return;
  }
  npcTalkCooldownMap[npcName] = now + 4000;

  const npc = NPC_ROSTER.find(n => n.name === npcName);
  const c = getPickedChar();
  const isDrama = (c && c.club === '연극부');
  const pts = getAffinityPoints(npcName);
  const cnt = (bondStreakMap[npcName] || 0);
  bondStreakMap[npcName] = cnt + 1;

  const ESCAPE_RUMOR_LINES = [
    '선착장 구석에 아직 쓸 만한 구명정이 묶여 있대. 근데 배터리랑 기름이 빠진 데다, 전파를 끊지 않으면 바다로 나가자마자 목걸이가 터진다는 소문이 있어.',
    '발전소 쪽에 묵직한 선박용 축전지가 굴러다니는 걸 봤다는 얘기가 들리던데… 진짜일까?',
    '창고나 어촌 근처에 기름통이 남아 있을지도 몰라. 굳이 왜 찾냐고? 글쎄, 배라도 띄울 생각 아니면 쓸 데 없겠지.',
    '연구소 보안 카드랑 폐교 방송실에 남은 암호 메모를 들고 등대 꼭대기에 올라가면… 목걸이 신호를 건드릴 수 있다는 소문을 들었어.',
    '연구소나 등대 쪽에 짧은 전파를 흩트리는 이상한 장치가 있다는 얘기가 있더라.',
    '사흘째쯤 되면 섬 밖으로 구조 주파수가 잠시 열린대. 절벽이나 등대처럼 높은 곳에서 무전기랑 밝은 신호탄이라도 띄울 수 있으면 모를까…'
  ];

  let chosen = '';
  const rumorProb = (play.day || 1) >= 2 ? 0.18 : 0.10;
  if (Math.random() < rumorProb) {
    chosen = ESCAPE_RUMOR_LINES[Math.floor(Math.random() * ESCAPE_RUMOR_LINES.length)];
  } else if (cnt % 2 === 1) {
    chosen = getTraitSituationalLine(npcName, 'chat');
  } else {
    let idx = cnt % 3;
    if (pts >= 70) idx = 6 + (cnt % 3);
    else if (pts >= 40) idx = 5 + (cnt % 2);
    chosen = getNpcScriptLine(npcName, idx, npc ? npc.line : '조심해.');
  }

  const gainAmt = isDrama ? 4 : 3;
  const res = gainAffinityPoints(npcName, gainAmt);
  play.socialCount = (play.socialCount || 0) + 1;
  trackSocialTarget(npcName);
  await pushDialogueToChat(`${npcName} (${renderHearts(res.hearts)})`, chosen, { zone: play.me.zone, broadcast: true });
  refreshGameUI();
}

function openHumanAllyRequestModal(fromName, fromClub) {
  if (!play.me.alive || play.finished || modalState.mode) return;
  const isLover = play.gameMode === 'lover';
  modalState.mode = 'ally_req';
  modalState.enemyName = fromName;
  const topTitle = isLover ? '연인 고백 도착' : '동맹 제안 도착';
  const msgLine = isLover
    ? `${esc(fromName)} (${esc(fromClub)})님이 당신에게 고백했습니다!`
    : `${esc(fromName)} (${esc(fromClub)})님이 동맹을 제안했습니다!`;
  const subDesc = isLover
    ? '연인이 되면 체력·허기·소지품을 실시간으로 공유하고, 구역 이동 시 반드시 함께 움직이게 됩니다.'
    : '동료가 되면 체력·허기·소지품을 실시간으로 공유하고, 구역 이동 시 반드시 함께 움직이게 됩니다.';

  openCenterModal(`
    <div class="modal-top-bar">${topTitle}</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">${msgLine}</div>
      <div style="font-size:12px;color:#333;">${subDesc}</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="respondHumanAllyRequest(true)">수락한다</button>
      <button type="button" class="modal-act-btn" onclick="respondHumanAllyRequest(false)">거절한다</button>
    </div>`);
}

async function respondHumanAllyRequest(accept) {
  const fromName = modalState.enemyName;
  const isLover = play.gameMode === 'lover';
  closeCenterModal();
  const c = getPickedChar();
  const myStatePayload = {
    hp: play.me.hp,
    hunger: play.me.hunger,
    sleepMinutes: play.nightSleepMinutes || 0,
    condition: formatConditionsText(play.me.conditions),
    conditions: getActiveConditions(play.me.conditions),
    sleeping: isSleepingNow,
    bag: sanitizeBagForExternalSync(play.me.bag),
    allies: play.me.allies || [],
    avatar: play.me.avatar || null
  };
  if (accept && play.me.allies.length < MAX_ALLIES && !play.me.allies.includes(fromName)) {
    play.me.allies.push(fromName);
    play.me.selectedAlly = fromName;
    play.allyCount++;
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({
        kind: 'ally_res',
        to: fromName,
        accept: true,
        state: myStatePayload,
        partyMembers: [c?.name, ...play.me.allies].filter(Boolean)
      })
    }]);
    await broadcastMyStateSync();
    await appendGameLog(`[${fmtClock()}] ${fromName}님과 ${isLover ? '연인이 되었습니다' : '동맹을 맺었습니다'}! (${isLover ? '연인' : '동료'} ${play.me.allies.length}/${MAX_ALLIES})`, true);
  } else {
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'ally_res', to: fromName, accept: false })
    }]);
    await appendGameLog(`[${fmtClock()}] ${fromName}님의 ${isLover ? '고백을' : '동맹 제안을'} 거절했습니다.`, true);
  }
  refreshGameUI();
}

// =========================================================================
// 중앙 모달 & 전투 시스템 (실시간 다인 전투 & 난입 통합 엔진)
// =========================================================================
function stopBattleTurnTimer() {
  if (battleTurnTimer) {
    clearInterval(battleTurnTimer);
    battleTurnTimer = null;
  }
  battleTurnRemainSec = 15;
}

function startBattleTurnTimer() {
  stopBattleTurnTimer();
  battleTurnRemainSec = 15;
  battleTurnTimer = setInterval(async () => {
    if (modalState.mode !== 'battle' || play.finished || play.paused) {
      stopBattleTurnTimer();
      return;
    }
    battleTurnRemainSec--;
    const turnEl = document.getElementById('mTurnTxt');
    if (turnEl) {
      const baseTxt = modalState.busy ? '상대 행동 대기 중' : '당신의 턴!';
      turnEl.textContent = `${baseTxt} (${Math.max(0, battleTurnRemainSec)}초)`;
    }

    if (battleTurnRemainSec <= 0) {
      battleTurnRemainSec = 15;
      if (modalState.rpcPending) return;
      if (!modalState.busy) {
        appendModalBattleLog('⏱ 15초 시간 초과! 자동으로 [방어] 자세를 취하고 턴을 넘깁니다.');
        await mBattleCmd('def');
      } else if (modalState.isMultiBattle) {
        await forceAdvanceStalledMultiTurn(true);
      }
    }
  }, 1000);
}

function openCenterModal(html, isSmallConfirm = false) {
  // 전투/돌발 조우일 때만 이동·탈출 중단 (동료 메뉴·가방 등 일반 팝업이 동행 이동을 끊지 않도록 보호)
  if (play.actionTimer && (play.actionKind === 'move' || play.actionKind === 'escape') && (modalState.mode === 'battle' || modalState.mode === 'encounter')) {
    const wasEscape = play.actionKind === 'escape';
    clearInterval(play.actionTimer);
    play.actionTimer = null;
    play.actionKind = null;
    play.actionTargetZone = null;
    play.actionSec = 0;
    if (wasEscape) {
      appendGameLog(`[${fmtClock()}] 【탈출 중단】 교전에 휘말려 탈출 시도가 중단되었다! (부품은 유지됨)`, true);
    }
  }
  const box = document.getElementById('centerModalBox');
  box.classList.toggle('confirm-sm', Boolean(isSmallConfirm));
  box.innerHTML = html;
  document.getElementById('centerModal').classList.add('open');
}

function closeCenterModal() {
  const c = getPickedChar();
  const prevEnemy = modalState.enemyName;
  const wasBattle = modalState.mode === 'battle';
  const wasLoot = modalState.mode === 'loot';
  const wasMoveReq = modalState.mode === 'move_req';
  const wasProvokeOrEnc = modalState.mode === 'provoke' || modalState.mode === 'encounter' || modalState.mode === 'sudden_rescue';
  if (wasBattle || wasLoot || wasProvokeOrEnc) {
    lastSuddenProvokeTs = Date.now();
  }

  if (modalState.battleId && (wasBattle || wasLoot)) {
    const clashRef = activeZoneClashes[modalState.battleId];
    if (!clashRef || clashRef.ended) {
      closedBattleIds.add(modalState.battleId);
    }
  }
  stopBattleTurnTimer();

  if ((wasBattle || wasLoot) && c) {
    inBattlePlayersSet.delete(c.name);
    if (prevEnemy) inBattlePlayersSet.delete(prevEnemy);
    if (!play.isSolo && play.code) {
      rebuildInBattleSetFromServerBattles();
    }
  }

  document.getElementById('centerModal').classList.remove('open');
  const b = document.getElementById('centerModalBox');
  if (b) { b.style.transform = ''; b.classList.remove('bat-shake'); b.classList.remove('confirm-sm'); }
  if (_dragMoveHandler) { window.removeEventListener('pointermove', _dragMoveHandler); _dragMoveHandler = null; }
  if (_dragUpHandler) { window.removeEventListener('pointerup', _dragUpHandler); _dragUpHandler = null; }
  modalState.mode = null;
  modalState.isPvp = false;
  modalState.isMultiBattle = false;
  modalState.joinedLateMe = false;
  modalState.busy = false;
  modalState.rpcPending = false;
  spectatingBattleId = null;
  broadcastMyStateSync();
  refreshGameUI();

  // 다른 모달이 열려 있어 대기 중이던 동행 이동 요청이 있다면 닫힘과 동시에 즉시 팝업 표시
  if (!wasMoveReq && pendingIncomingMoveReq && play.me.alive && !play.finished) {
    if (Date.now() - (pendingIncomingMoveReq.ts || 0) < 90000) {
      const req = pendingIncomingMoveReq;
      openGroupMoveRequestModal(req.fromName, req.destId, req.destName, req.reqId);
    } else {
      pendingIncomingMoveReq = null;
      if (typeof renderMoveReqBanner === 'function') renderMoveReqBanner();
    }
  }
}

let _dragMoveHandler = null;
let _dragUpHandler = null;

function triggerBattleShake() {
  const mBoxEl = document.getElementById('centerModalBox');
  if (!mBoxEl) return;
  mBoxEl.classList.remove('bat-shake');
  void mBoxEl.offsetWidth;
  mBoxEl.classList.add('bat-shake');
}

function appendModalBattleLog(msg, mirrorToMainLog = true) {
  const box = document.getElementById('mBatLog');
  if (box) {
    const d = document.createElement('div');
    d.textContent = msg;
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
  }
  if (mirrorToMainLog && msg && !String(msg).startsWith('[채팅]')) {
    const clean = String(msg).replace(/^—\s*|\s*—$/g, '').trim();
    if (clean) {
      appendGameLog(`[${fmtClock()}] [전투] ${clean}`, false);
    }
  }
}

function initBattleModalDrag() {
  const bar = document.getElementById('batDragBar');
  const box = document.getElementById('centerModalBox');
  if (!bar || !box) return;
  box.style.transform = 'translate(0px, 0px)';
  let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
  bar.onpointerdown = (e) => {
    dragging = true;
    sx = e.clientX - ox;
    sy = e.clientY - oy;
  };
  if (_dragMoveHandler) window.removeEventListener('pointermove', _dragMoveHandler);
  if (_dragUpHandler) window.removeEventListener('pointerup', _dragUpHandler);
  _dragMoveHandler = (e) => {
    if (!dragging) return;
    ox = e.clientX - sx;
    oy = e.clientY - sy;
    box.style.transform = `translate(${ox}px, ${oy}px)`;
  };
  _dragUpHandler = () => { dragging = false; };
  window.addEventListener('pointermove', _dragMoveHandler);
  window.addEventListener('pointerup', _dragUpHandler);
}

function getBattleTeamCounts() {
  let myCount = 1;
  let enCount = 1;
  if (modalState.mode === 'battle') {
    if (modalState.isMultiBattle && modalState.battleId) {
      const clash = activeZoneClashes[modalState.battleId];
      if (clash) {
        const myTeam = modalState.mySide === 'A' ? clash.sideA : clash.sideB;
        const enTeam = modalState.mySide === 'A' ? clash.sideB : clash.sideA;
        myCount = myTeam.filter(x => x.hp > 0).length;
        enCount = enTeam.filter(x => x.hp > 0).length;
      }
    } else {
      myCount = 1 + (modalState.allyFighters || []).filter(a => a.hp > 0).length;
      enCount = (modalState.enemyHp > 0 ? 1 : 0) + (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0 ? 1 : 0);
    }
  }
  return { myCount, enCount };
}

function getEffectiveWeaponDamage(c) {
  const strVal = c?.str || 1;
  const w = play.me.weapon;
  const hasWeapon = w && w.name && w.name !== '맨손';
  const strBonus = getStrBonus(strVal);
  let res = {
    baseAtk: 1,
    strBonus,
    clubBonus: 0,
    dmg: Math.max(1, 1 + strBonus),
    minDmg: Math.max(1, 1 + strBonus),
    maxDmg: Math.max(1, 1 + strBonus),
    clubAtkMsg: ''
  };

  if (hasWeapon) {
    const baseAtk = w.baseAtk ?? w.atk ?? 2;
    let clubAtkBonus = 0;
    let clubAtkMsg = '';
    if (c?.club === '궁도부' && w.kind === '원거리') {
      clubAtkBonus += 1;
      clubAtkMsg = ' [궁도부 특기: 정밀 사격 +1]';
    } else if (c?.club === '만화부' && Math.random() < 0.22) {
      clubAtkBonus += 1;
      clubAtkMsg = ' [만화부 특기: 급소 포착 +1]';
    } else if (c?.club === '음악부' && Math.random() < 0.25) {
      clubAtkBonus += 1;
      clubAtkMsg = ' [음악부 특기: 리듬 콤보 +1]';
    }
    // 표시 공격력(무기 기본 + 근력보정) 그대로 피해 적용 (+ 동아리 특기 발동 시 +1)
    res = {
      baseAtk,
      strBonus,
      clubBonus: clubAtkBonus,
      dmg: rollWeaponDamage(baseAtk, strBonus, clubAtkBonus),
      minDmg: weaponDamageRange(baseAtk, strBonus, 0).lo,
      maxDmg: weaponDamageRange(baseAtk, strBonus, 0).hi,
      clubAtkMsg
    };
  } else if (c?.club === '음악부' && Math.random() < 0.25) {
    res.clubBonus = 1;
    res.dmg += 1;
    res.clubAtkMsg = ' [음악부 특기: 리듬 콤보 +1]';
  }
  return res;
}

function getBattleFleeProb(c) {
  const agi = c?.agi || 1;
  const clubBonus = c?.club === '육상부' ? 0.16 : 0;
  const tiredPen = hasCondition('피로') ? 0.12 : 0;
  const dayDecay = Math.max(0, (play.day - 2) * 0.06);
  const supportFleeBonus = modalState.joinedLateMe ? 0.22 : 0;
  const sprayFleeBonus = modalState.sprayBonus || 0;
  const { myCount, enCount } = getBattleTeamCounts();
  const outnumberedFleeBonus = (modalState.mode === 'battle' && myCount === 1 && enCount >= 2) ? 0.10 : 0;
  return Math.max(0.10, Math.min(0.95, 0.40 + (agi - 1) * 0.05 + clubBonus + supportFleeBonus + sprayFleeBonus + outnumberedFleeBonus - tiredPen - dayDecay));
}

function getBattleHitProb(c) {
  const hAtk = Math.floor((play.minutes % 1440) / 60);
  const nightAtk = !(hAtk >= 6 && hAtk < 18);
  const tiredAtkPen = (hasCondition('피로') || (nightAtk && (play.nightSleepMinutes || 0) < 120)) ? 0.14 : 0;
  let prob = Math.max(0.30, Math.min(0.95, 0.78 + ((c?.dex || 1) - 1) * 0.03 - tiredAtkPen));

  if (modalState.mode === 'battle') {
    const { myCount, enCount } = getBattleTeamCounts();
    if (myCount === 1 && enCount >= 2) {
      prob = Math.min(0.95, prob + 0.05);
    }
  }
  return prob;
}

function getBattlePersuadeProb(c, enemyName, isPvp = false) {
  const curH = isPvp ? 0 : getAffinity(enemyName);
  const base = curH >= 3 ? 0.62 : 0.36;
  const dexBonus = ((c?.dex || 1) - 1) * 0.04;
  const dramaBonus = (c?.club === '연극부') ? 0.15 : 0;
  const itemBonus = modalState.persuadeBonus || 0;
  const dayDecay = Math.max(0, (play.day - 2) * 0.06);
  return Math.max(0.10, Math.min(0.95, base + dexBonus + dramaBonus + itemBonus - dayDecay));
}

function getNpcWeaponPower(npcName) {
  const spec = getNpcWeaponSpec(npcName);
  return {
    weaponName: spec.name,
    atk: spec.atk,
    baseAtk: spec.baseAtk,
    kind: spec.kind,
    statusEffect: spec.statusEffect,
    statusChance: spec.statusChance
  };
}

function makeCombatantFromPlayerRow(pRow, side) {
  const nMeta = pRow.is_npc ? NPC_ROSTER.find(n => n.name === pRow.name) : null;
  const st = parsePlayerStats(pRow);
  const cs = (pRow.combat_state && typeof pRow.combat_state === 'object') ? pRow.combat_state : {};
  const defaultAgi = nMeta?.club === '육상부' ? 4 : (nMeta?.club === '검도부' ? 3 : 2);
  const wPow = pRow.is_npc ? getNpcWeaponPower(pRow.name) : { weaponName: cs.weapon?.name || '무장', atk: cs.weapon?.baseAtk || (2 + getStrBonus(st.str || 2)), kind: cs.weapon?.kind || '근접' };
  return {
    id: String(pRow.id),
    name: pRow.name,
    club: pRow.club || nMeta?.club || '참가자',
    trait: nMeta ? nMeta.trait : (pRow.is_npc ? '생존자' : '유저'),
    hp: pRow.hp ?? MAX_HP,
    maxHp: MAX_HP,
    agi: cs.agi || st.agi || defaultAgi,
    str: cs.str || st.str || 2,
    isNpc: Boolean(pRow.is_npc),
    side,
    weaponAtk: wPow.atk,
    _origAtk: wPow.atk,
    weaponKind: wPow.kind || '근접',
    weapon: nMeta ? `${wPow.weaponName} (공격 ${wPow.atk})` : (wPow.weaponName || '무장')
  };
}

function rebuildMultiTurnQueue(sideA, sideB) {
  const all = [...sideA, ...sideB].filter(f => f && f.hp > 0);
  all.sort((a, b) => {
    const aJoin = a.joinedLate ? 1 : 0;
    const bJoin = b.joinedLate ? 1 : 0;
    if (aJoin !== bJoin) return aJoin - bJoin;
    if (b.agi !== a.agi) return b.agi - a.agi;
    return String(a.name).localeCompare(String(b.name));
  });
  return all;
}

function advanceMultiTurnCursor(clash, justActedName) {
  if (!clash) return;
  const fullOrder = [...clash.sideA, ...clash.sideB];
  fullOrder.sort((a, b) => {
    const aJoin = a.joinedLate ? 1 : 0;
    const bJoin = b.joinedLate ? 1 : 0;
    if (aJoin !== bJoin) return aJoin - bJoin;
    if (b.agi !== a.agi) return b.agi - a.agi;
    return String(a.name).localeCompare(String(b.name));
  });
  const aliveQ = fullOrder.filter(f => f.hp > 0);
  clash.turnQueue = aliveQ;
  if (!aliveQ.length) {
    clash.turnIdx = 0;
    clash.activeActorName = null;
    return;
  }
  const fullPos = justActedName ? fullOrder.findIndex(f => f.name === justActedName) : -1;
  if (fullPos >= 0) {
    for (let step = 1; step <= fullOrder.length; step++) {
      const cand = fullOrder[(fullPos + step) % fullOrder.length];
      if (cand && cand.hp > 0) {
        const nextIdx = aliveQ.findIndex(f => f.name === cand.name);
        clash.turnIdx = nextIdx >= 0 ? nextIdx : 0;
        clash.activeActorName = aliveQ[clash.turnIdx].name;
        return;
      }
    }
  }
  clash.turnIdx = (clash.turnIdx + 1) % aliveQ.length;
  clash.activeActorName = aliveQ[clash.turnIdx].name;
}

function renderMiniCombatantsHtml(fighters, primaryName, isEnemySide = false) {
  const subList = (fighters || []).filter(f => f && f.name !== primaryName);
  if (!subList.length) return '';
  return `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px;">` + subList.map(f => {
    const hpVal = Math.max(0, f.hp ?? 0);
    const maxVal = f.maxHp || MAX_HP;
    const pct = Math.round((hpVal / maxVal) * 100);
    const av = safeImgUrl(getParticipantAvatar(f.name));
    const avInner = av ? `<img src="${av}" alt="" style="width:100%;height:100%;object-fit:cover;">` : esc(f.name.slice(0, 1));
    const deadTag = hpVal <= 0 ? ' (전투불능)' : '';
    const pickAttr = (isEnemySide && hpVal > 0 && modalState.isMultiBattle)
      ? ` onclick="selectMultiTarget('${jsArg(f.id)}')" title="클릭하여 공격 대상으로 전환"` : '';
    const cursorStyle = (isEnemySide && hpVal > 0 && modalState.isMultiBattle) ? 'cursor:pointer;' : '';
    return `
      <div${pickAttr} style="flex:1 1 115px;background:#eae2ce;border:1px solid #141c30;padding:3px 5px;display:flex;align-items:center;gap:5px;${cursorStyle}${hpVal <= 0 ? 'opacity:0.5;' : ''}">
        <div style="width:22px;height:22px;background:#141c30;color:#eae2ce;font-size:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;">${avInner}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:10px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(f.name)}${deadTag}</div>
          <div style="display:flex;align-items:center;gap:4px;margin-top:2px;">
            <div style="flex:1;height:5px;background:#cfc6b2;border:1px solid #141c30;"><div style="width:${pct}%;height:100%;background:#141c30;"></div></div>
            <span style="font-size:9px;">${hpVal}/${maxVal}</span>
          </div>
        </div>
      </div>`;
  }).join('') + `</div>`;
}

// =========================================================================
// 교전 로그 & 실시간 난입(끼어들기)
// =========================================================================
async function reportZoneClashToLog(clashInfo) {
  if (!clashInfo || !clashInfo.battleId) return;
  clashInfo.ended = false;
  closedBattleIds.delete(clashInfo.battleId);
  activeZoneClashes[clashInfo.battleId] = clashInfo;
  if (!play.me.alive || play.finished || clashInfo.zone !== play.me.zone) return;
  const myName = getPickedChar()?.name;
  const alreadyIn = [...(clashInfo.sideA || []), ...(clashInfo.sideB || [])].some(x => x.name === myName);
  if (alreadyIn) return;

  const box = document.getElementById('refGameLog');
  if (!box) return;
  const d = document.createElement('div');
  d.style.color = '#8eb8ff';
  d.style.marginBottom = '4px';
  const aNames = (clashInfo.sideA || []).map(x => x.name).join('·');
  const bNames = (clashInfo.sideB || []).map(x => x.name).join('·');
  const isLover = play.gameMode === 'lover';
  const isAllyInvolved = [...(clashInfo.sideA || []), ...(clashInfo.sideB || [])].some(x => (play.me.allies || []).includes(x.name));
  const tag = isAllyInvolved ? (isLover ? '【연인 교전 시작】' : '【동료 교전 시작】') : '【교전 시작】';
  d.innerHTML = `[${fmtClock()}] ${tag} <strong>${esc(aNames)}</strong>와(과) <strong>${esc(bNames)}</strong>가 전투를 시작했다! <button type="button" class="ref-mini-btn" style="margin-left:4px;background:#eae2ce;color:#141c30;" onclick="onClickSupportClash('${esc(clashInfo.battleId)}')">도와주기</button>`;
  box.appendChild(d);
  while (box.children.length > 140) box.removeChild(box.firstChild);
  box.scrollTop = box.scrollHeight;
}

async function onClickSupportClash(battleId) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  if (modalState.mode) {
    await appendGameLog(`[${fmtClock()}] 이미 다른 행동이나 전투를 진행 중이다.`, true);
    return;
  }
  const clash = activeZoneClashes[battleId];
  if (!clash) {
    await appendGameLog(`[${fmtClock()}] 교전 정보를 찾을 수 없다.`, true);
    return;
  }
  const aAliveCnt = (clash.sideA || []).filter(x => x.hp > 0).length;
  const bAliveCnt = (clash.sideB || []).filter(x => x.hp > 0).length;
  if (clash.ended || aAliveCnt === 0 || bAliveCnt === 0) {
    await appendGameLog(`[${fmtClock()}] 이미 교전이 종료되어 개입할 수 없다.`, true);
    return;
  }
  if (clash.zone !== play.me.zone) {
    await appendGameLog(`[${fmtClock()}] 다른 구역에서 벌어지는 교전이라 도울 수 없다.`, true);
    return;
  }

  const aAlly = (clash.sideA || []).find(x => (play.me.allies || []).includes(x.name));
  const bAlly = (clash.sideB || []).find(x => (play.me.allies || []).includes(x.name));

  if (aAlly && !bAlly) {
    await joinMultiBattleAsSupport(battleId, 'A');
    return;
  }
  if (bAlly && !aAlly) {
    await joinMultiBattleAsSupport(battleId, 'B');
    return;
  }

  const aLead = clash.sideA[0];
  const bLead = clash.sideB[0];
  if (!aLead || !bLead) return;

  modalState.mode = 'support_pick';
  modalState.battleId = battleId;
  openCenterModal(`
    <div class="modal-top-bar">교전 서포트 · 진영 선택</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">${esc(aLead.name)} vs ${esc(bLead.name)} 교전 중!</div>
      <div style="font-size:12px;color:#333;">어느 쪽 편에 서서 실시간 전투에 난입할까요? (기존 참전자 행동 후 후순위로 행동하며 도주 성공률 +22%)</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="chooseSupportSide('${esc(battleId)}', 'A')">${esc(aLead.name)} 쪽을 돕는다</button>
      <button type="button" class="modal-act-btn" onclick="chooseSupportSide('${esc(battleId)}', 'B')">${esc(bLead.name)} 쪽을 돕는다</button>
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;margin-top:6px;" onclick="closeCenterModal()">개입하지 않는다</button>
  `);
}

async function chooseSupportSide(battleId, side) {
  closeCenterModal();
  await joinMultiBattleAsSupport(battleId, side);
}

function syncLocalClashFromServerRow(bRow) {
  if (!bRow || !bRow.id) return null;
  const sideA = Array.isArray(bRow.side_a) ? bRow.side_a : [];
  const sideB = Array.isArray(bRow.side_b) ? bRow.side_b : [];
  const serverQueue = Array.isArray(bRow.turn_queue) ? bRow.turn_queue.filter(f => f && (f.hp ?? 0) > 0) : [];
  const queue = serverQueue.length ? serverQueue : rebuildMultiTurnQueue(sideA, sideB);
  const clash = {
    battleId: bRow.id,
    zone: bRow.zone,
    sideA,
    sideB,
    turnQueue: queue,
    turnIdx: 0,
    activeActorId: bRow.active_actor_id || null,
    activeActorName: bRow.active_actor_name || null,
    seq: Number(bRow.seq || 0),
    ended: bRow.status !== 'active',
    endSummary: bRow.end_summary || '',
    winnerSide: bRow.winner_side || null,
    logs: Array.isArray(bRow.logs) ? bRow.logs : [],
    updatedAt: bRow.updated_at || null,
    isServerBattle: true
  };
  const aliveQ = queue.filter(f => (f.hp ?? 0) > 0);
  if (aliveQ.length) {
    let idx = -1;
    if (clash.activeActorId) idx = aliveQ.findIndex(f => String(f.id) === String(clash.activeActorId));
    if (idx < 0 && clash.activeActorName) idx = aliveQ.findIndex(f => f.name === clash.activeActorName);
    clash.turnIdx = idx >= 0 ? idx : 0;
  }
  activeZoneClashes[bRow.id] = clash;
  return clash;
}

const _reportedZoneBattleIds = new Set();

async function applyServerBattleUpdate(bRow, autoOpenIfParticipant = true) {
  if (!bRow || !bRow.id) return;
  const prevSeq = renderedBattleSeqMap[bRow.id] ?? -1;
  const curSeq = Number(bRow.seq || 0);
  const alreadyRendered = curSeq <= prevSeq;
  // 비동기 await 진입 전에 즉시 시퀀스 선반영하여 Realtime + RPC 응답 동시 도착 중복 차단
  if (!alreadyRendered) {
    renderedBattleSeqMap[bRow.id] = curSeq;
    battleTurnRemainSec = 15;
    if (modalState.battleId === bRow.id) modalState.rpcPending = false;
  }

  if (bRow.status === 'active') activeServerBattles[bRow.id] = bRow;
  else delete activeServerBattles[bRow.id];

  const clash = syncLocalClashFromServerRow(bRow);
  rebuildInBattleSetFromServerBattles();

  // 모든 전투원의 HP/생존/상태를 로컬 play.players에 즉시 반영
  [...(clash.sideA || []), ...(clash.sideB || [])].forEach(f => {
    const pRow = play.players.find(p => String(p.id) === String(f.id) || p.name === f.name);
    if (pRow) {
      pRow.hp = Math.max(0, Number(f.hp ?? pRow.hp));
      pRow.alive = pRow.hp > 0;
    }
    if (!f.isNpc && humanStateMap[f.name]) {
      humanStateMap[f.name].hp = Math.max(0, Number(f.hp ?? MAX_HP));
      humanStateMap[f.name].alive = (f.hp ?? 0) > 0;
      if (typeof f.shield === 'number') humanStateMap[f.name].shield = f.shield;
      if (Array.isArray(f.conditions)) {
        humanStateMap[f.name].conditions = f.conditions;
        humanStateMap[f.name].condition = formatConditionsText(f.conditions);
      }
    }
  });

  const c = getPickedChar();
  const myName = c?.name;
  const meInA = (clash.sideA || []).find(x => String(x.id) === String(play.pid) || x.name === myName);
  const meInB = (clash.sideB || []).find(x => String(x.id) === String(play.pid) || x.name === myName);
  const meFighter = meInA || meInB;
  const mySide = meInA ? 'A' : (meInB ? 'B' : null);

  if (meFighter && mySide) {
    const prevHp = play.me.hp;
    play.me.hp = Math.max(0, Number(meFighter.hp ?? play.me.hp));
    if (typeof meFighter.shield === 'number') play.me.shield = Math.max(0, meFighter.shield);
    if (Array.isArray(meFighter.conditions)) {
      play.me.conditions = [...meFighter.conditions];
      play.me.condition = formatConditionsText(play.me.conditions);
    }
    if (play.me.hp < prevHp) {
      sfx.hurt();
      triggerBattleShake();
    }

    if (play.me.hp === 0 && play.me.alive) {
      const enTeam = mySide === 'A' ? clash.sideB : clash.sideA;
      const killer = enTeam.find(x => (x.hp ?? 0) > 0)?.name || enTeam[0]?.name || '상대';
      play.deathReason = `${killer}과의 교전`;
      if (modalState.mode === 'battle' && modalState.battleId === bRow.id) closeCenterModal();
      await handleMeDead(play.deathReason);
      return;
    }

    const isOpenNow = (modalState.mode === 'battle' && modalState.battleId === bRow.id);
    if (!isOpenNow && autoOpenIfParticipant && bRow.status === 'active' && play.me.alive && !closedBattleIds.has(bRow.id)) {
      isSleepingNow = false;
      play.combatCount = (play.combatCount || 0) + 1;
      await openLiveMultiBattleModal(clash, mySide, { fromServerRow: true });
    } else if (isOpenNow) {
      modalState.sideA = clash.sideA;
      modalState.sideB = clash.sideB;
      modalState.turnQueue = clash.turnQueue;
      modalState.turnIdx = clash.turnIdx;

      if (!alreadyRendered) {
        const logBox = document.getElementById('mBatLog');
        const allLogs = clash.logs || [];
        const prevLogCount = renderedBattleLogCountMap[bRow.id] ?? 0;
        const prevLastTxt = renderedBattleLastLogMap[bRow.id] || '';
        let freshLogs = [];
        if (allLogs.length > prevLogCount) {
          freshLogs = allLogs.slice(prevLogCount);
        } else if (allLogs.length >= 40 && bRow.last_log && bRow.last_log !== prevLastTxt) {
          // 서버 logs 40줄 상한 트리밍 구간에서는 마지막 문구가 바뀐 경우에만 1회 출력
          freshLogs = [bRow.last_log];
        }
        renderedBattleLogCountMap[bRow.id] = allLogs.length;
        if (allLogs.length > 0) renderedBattleLastLogMap[bRow.id] = allLogs[allLogs.length - 1];
        else if (bRow.last_log) renderedBattleLastLogMap[bRow.id] = bRow.last_log;

        freshLogs.forEach(line => {
          if (line && logBox) {
            appendModalBattleLog(line);
            if (line.includes('피해')) triggerBattleShake();
          }
        });
      }
      renderMultiBattleUI();
    }

    if (bRow.status !== 'active' && !alreadyRendered) {
      if (play.gameMode === 'infection' && typeof onInfectionServerBattleEnd === 'function') {
        await onInfectionServerBattleEnd(bRow, clash);
      }
      closedBattleIds.add(bRow.id);
      const enTeam = mySide === 'A' ? clash.sideB : clash.sideA;
      const didWinByKill = (bRow.winner_side === mySide) && enTeam.length > 0 && enTeam.every(x => (x.hp ?? 0) <= 0);
      if (isOpenNow) {
        const lastPrinted = renderedBattleLastLogMap[bRow.id] || '';
        if (bRow.end_summary && bRow.end_summary !== lastPrinted) {
          appendModalBattleLog(bRow.end_summary, false);
        }
        await new Promise(r => setTimeout(r, 420));
        if (didWinByKill) {
          play.killCount = (play.killCount || 0) + enTeam.length;
          if (Math.floor((play.minutes % 1440) / 60) < 6 || Math.floor((play.minutes % 1440) / 60) >= 18) {
            play.nightKillCount = (play.nightKillCount || 0) + enTeam.length;
          }
          if (play.me.weapon?.kind === '원거리') {
            play.rangedKillCount = (play.rangedKillCount || 0) + enTeam.length;
          }
          const myTeamSnap = mySide === 'A' ? (clash.sideA || []) : (clash.sideB || []);
          if (myTeamSnap.length === 1 && enTeam.length >= 2) {
            play.wonOutnumbered = true;
          }
          modalState.isMultiBattle = false;
          openLootModal(enTeam[0].name);
        } else {
          closeCenterModal();
          if (bRow.end_summary && bRow.end_summary !== lastPrinted) {
            await appendGameLog(`[${fmtClock()}] ${bRow.end_summary}`, true);
          }
        }
      } else if (bRow.end_summary) {
        await appendGameLog(`[${fmtClock()}] ${bRow.end_summary}`, true);
      }
      refreshGameUI();
      return;
    }
  } else if (modalState.mode === 'battle' && modalState.battleId === bRow.id) {
    // 동료의 연막탄/도주 등으로 전투 배열에서 제외된 경우 모달을 안전하게 닫음
    closedBattleIds.add(bRow.id);
    sfx.flee();
    closeCenterModal();
    const exitMsg = bRow.end_summary || bRow.last_log || '교전에서 이탈했다.';
    await appendGameLog(`[${fmtClock()}] ${exitMsg}`, true);
    refreshGameUI();
    drawIslandMap();
    return;
  } else if (modalState.mode === 'spectate_battle' && modalState.battleId === bRow.id) {
    renderSpectatorBattleModal(clash);
  } else if (bRow.zone === play.me.zone) {
    // 내가 참전하지 않았지만 같은 구역에서 벌어지는 교전
    if (bRow.status === 'active' && !_reportedZoneBattleIds.has(bRow.id)) {
      _reportedZoneBattleIds.add(bRow.id);
      await reportZoneClashToLog(clash);
    } else if (!alreadyRendered) {
      const prevLast = renderedBattleLastLogMap[bRow.id] || '';
      if (bRow.status === 'active' && bRow.last_log && bRow.last_log !== prevLast) {
        renderedBattleLastLogMap[bRow.id] = bRow.last_log;
        await appendGameLog(`[${fmtClock()}] [전투] ${bRow.last_log}`, false);
      } else if (bRow.status !== 'active' && bRow.end_summary && bRow.end_summary !== prevLast) {
        renderedBattleLastLogMap[bRow.id] = bRow.end_summary;
        await appendGameLog(`[${fmtClock()}] ${bRow.end_summary}`, true);
      }
    }
  }

  refreshGameUI();
  drawIslandMap();
}

function openSpectatorBattleModal(battleId) {
  if (play.me.alive || play.finished) return;
  const bRow = activeServerBattles[battleId];
  const clash = bRow ? syncLocalClashFromServerRow(bRow) : activeZoneClashes[battleId];
  if (!clash) return;
  spectatingBattleId = battleId;
  modalState.mode = 'spectate_battle';
  modalState.battleId = battleId;
  renderSpectatorBattleModal(clash);
}

function renderSpectatorBattleModal(clash) {
  if (!clash) return;
  const zName = ISLAND_ZONES.find(z => z.id === clash.zone)?.name || clash.zone || '섬';
  const aAlive = (clash.sideA || []).filter(f => (f.hp ?? 0) > 0).length;
  const bAlive = (clash.sideB || []).filter(f => (f.hp ?? 0) > 0).length;
  const renderTeamCards = (team) => (team || []).map(f => {
    const maxHp = f.maxHp || MAX_HP;
    const hp = Math.max(0, Number(f.hp ?? 0));
    const pct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
    const isAct = !clash.ended && clash.activeActorName === f.name;
    const wep = f.weaponName ? ` · ${f.weaponName}` : '';
    const sh = (f.shield || 0) > 0 ? ` · 보호 ${f.shield}` : '';
    return `
      <div style="border:1px solid ${isAct ? '#f0e6c8' : '#536895'}; background:${hp > 0 ? '#182036' : '#2a2a32'}; padding:5px 7px; margin-bottom:4px; opacity:${hp > 0 ? 1 : 0.55};">
        <div style="display:flex; justify-content:space-between; font-size:12px; color:#fff; font-weight:bold;">
          <span>${isAct ? '▶ ' : ''}${esc(f.name)}${f.isNpc ? ' (NPC)' : ''}</span>
          <span style="color:#8eb8ff;">HP ${hp}/${maxHp}</span>
        </div>
        <div style="font-size:10px; color:#b8cae8; margin:2px 0;">${esc(f.club || '참가자')}${esc(wep)}${esc(sh)}</div>
        <div style="height:5px; background:#0d1322; border:1px solid #445880;">
          <div style="height:100%; width:${pct}%; background:${hp > 0 ? '#6ca0ff' : '#777'};"></div>
        </div>
      </div>`;
  }).join('');

  const logsHtml = (clash.logs || []).slice(-25).map(l => `<div>${esc(l)}</div>`).join('')
    || `<div style="color:#777;">교전 기록을 불러오는 중...</div>`;
  const statusLine = clash.ended
    ? `종료됨 · ${clash.endSummary || '교전 종료'}`
    : (clash.activeActorName ? `현재 턴: ${clash.activeActorName}` : '진행 중');

  openCenterModal(`
    <div class="modal-top-bar" style="display:flex; justify-content:space-between; align-items:center;">
      <span>[관전] 실시간 교전 · ${esc(zName)} (${aAlive} VS ${bAlive})</span>
      <button type="button" class="ref-mini-btn" onclick="closeCenterModal()">관전 닫기</button>
    </div>
    <div style="font-size:11px; color:#141c30; font-weight:bold; margin-bottom:6px; text-align:center;">${esc(statusLine)}</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
      <div>
        <div style="font-size:11px; font-weight:bold; margin-bottom:3px; color:#141c30;">A 측</div>
        ${renderTeamCards(clash.sideA)}
      </div>
      <div>
        <div style="font-size:11px; font-weight:bold; margin-bottom:3px; color:#141c30;">B 측</div>
        ${renderTeamCards(clash.sideB)}
      </div>
    </div>
    <div id="mSpecBatLog" style="height:135px; overflow-y:auto; border:2px solid #141c30; background:#f7f3e6; padding:6px 8px; font-size:11px; line-height:1.5; color:#141c30; margin-bottom:8px;">
      ${logsHtml}
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">관전 창 닫기</button>
  `);
  const logEl = document.getElementById('mSpecBatLog');
  if (logEl) logEl.scrollTop = logEl.scrollHeight;
}

async function joinMultiBattleAsSupport(battleId, side) {
  const clash = activeZoneClashes[battleId];
  if (!clash || clash.ended) {
    await appendGameLog(`[${fmtClock()}] 이미 교전이 종료되었다.`, true);
    return;
  }
  const c = getPickedChar();
  if (!c) return;

  closedBattleIds.delete(battleId);
  const helpedSide = side === 'A' ? clash.sideA : clash.sideB;
  const enemySide = side === 'A' ? clash.sideB : clash.sideA;
  helpedSide.forEach(f => {
    if (f.isNpc) gainAffinityPoints(f.name, 12);
  });
  play.socialCount = (play.socialCount || 0) + 1;
  modalState.joinedLateMe = true;

  if (!play.isSolo && play.code && play.pid) {
    await syncMyCombatStateToDb();
    let res;
    if (clash.isNpcSkirmish) {
      const helpedLead = helpedSide[0];
      const enemyLead = enemySide[0];
      if (!enemyLead) return;
      const newBatId = `bat_${Date.now()}_${Math.floor(Math.random() * 999)}`;
      res = await callServerRpc('rpc_start_battle', {
        p_room_code: play.code,
        p_battle_id: newBatId,
        p_attacker_id: String(play.pid),
        p_target_id: String(enemyLead.id),
        p_zone: play.me.zone,
        p_ambush: false,
        p_npc_pairs: npcAlliances || [],
        p_extra_ally_id: helpedLead ? String(helpedLead.id) : null
      });
    } else {
      res = await callServerRpc('rpc_join_battle', {
        p_battle_id: battleId,
        p_player_id: String(play.pid),
        p_side: side
      });
    }
    if (!res || !res.ok) {
      await appendGameLog(`[${fmtClock()}] 난입 실패: ${res?.error || '이미 종료된 교전입니다.'}`, true);
      return;
    }
    await appendGameLog(`[${fmtClock()}] 【난입】 ${helpedSide.map(x => x.name).join('·')} 측을 돕기 위해 실시간 전투에 합류했다! (도주 성공률 +22%)`, true);
    if (res.battle) {
      await applyServerBattleUpdate(res.battle, true);
    }
    return;
  }

  // 솔로 모드 NPC 교전 난입
  const enemyLead = enemySide[0];
  if (enemyLead) {
    await startBattleModal(enemyLead.id, { joinedLate: true });
  }
}

function selectMultiTarget(targetId) {
  if (!modalState.isMultiBattle || !modalState.battleId) return;
  const clash = activeZoneClashes[modalState.battleId];
  if (!clash) return;
  const enTeam = modalState.mySide === 'A' ? clash.sideB : clash.sideA;
  const picked = enTeam.find(x => String(x.id) === String(targetId) && x.hp > 0);
  if (!picked) return;
  modalState.targetId = picked.id;
  modalState.enemyName = picked.name;
  modalState.enemyHp = picked.hp;
  renderMultiBattleUI();
}

function cycleMultiTarget() {
  if (!modalState.isMultiBattle || !modalState.battleId) return;
  const clash = activeZoneClashes[modalState.battleId];
  if (!clash) return;
  const enTeam = (modalState.mySide === 'A' ? clash.sideB : clash.sideA).filter(x => x.hp > 0);
  if (enTeam.length <= 1) return;
  const curIdx = enTeam.findIndex(x => String(x.id) === String(modalState.targetId));
  const next = enTeam[(curIdx + 1) % enTeam.length];
  if (next) selectMultiTarget(next.id);
}

async function openLiveMultiBattleModal(clash, mySide, opts = {}) {
  if (!play.me.alive || play.finished) return;
  if (clash && clash.ended) return;
  if (clash) closedBattleIds.delete(clash.battleId);
  const c = getPickedChar();
  const myName = c?.name || '실험체';

  const serverAliveQ = Array.isArray(clash.turnQueue) ? clash.turnQueue.filter(f => f && (f.hp ?? 0) > 0) : [];
  clash.turnQueue = serverAliveQ.length ? serverAliveQ : rebuildMultiTurnQueue(clash.sideA, clash.sideB);
  const initAliveQ = clash.turnQueue;
  if (initAliveQ.length) {
    let foundIdx = -1;
    if (clash.activeActorId) foundIdx = initAliveQ.findIndex(f => String(f.id) === String(clash.activeActorId));
    if (foundIdx < 0 && clash.activeActorName) foundIdx = initAliveQ.findIndex(f => f.name === clash.activeActorName);
    if (foundIdx >= 0) clash.turnIdx = foundIdx;
  }

  const myTeam = mySide === 'A' ? clash.sideA : clash.sideB;
  const enTeam = mySide === 'A' ? clash.sideB : clash.sideA;
  const leadEnemy = enTeam.find(x => (x.hp ?? 0) > 0) || enTeam[0];

  modalState.mode = 'battle';
  modalState.battleId = clash.battleId;
  modalState.isMultiBattle = true;
  modalState.isPvp = true;
  modalState.mySide = mySide;
  modalState.sideA = clash.sideA;
  modalState.sideB = clash.sideB;
  modalState.turnQueue = clash.turnQueue;
  modalState.turnIdx = clash.turnIdx || 0;
  modalState.targetId = leadEnemy?.id || null;
  modalState.enemyName = leadEnemy?.name || '상대';
  modalState.enemyClub = leadEnemy?.club || '참가자';
  modalState.enemyTrait = leadEnemy?.trait || '생존자';
  modalState.enemyHp = leadEnemy?.hp ?? MAX_HP;
  modalState.enemyMaxHp = MAX_HP;
  modalState.defending = false;
  modalState.ambush = Boolean(opts.ambush);
  modalState.sprayBonus = 0;
  modalState.persuadeBonus = 0;
  modalState.rpcPending = false;
  if (opts.joinedLate) modalState.joinedLateMe = true;

  const curActor = (clash.activeActorId && initAliveQ.find(f => String(f.id) === String(clash.activeActorId)))
    || (clash.activeActorName && initAliveQ.find(f => f.name === clash.activeActorName))
    || initAliveQ[0];
  modalState.busy = !(curActor && (String(curActor.id) === String(play.pid) || curActor.name === myName));

  const scaleTag = `${myTeam.filter(x => x.hp > 0).length} VS ${enTeam.filter(x => x.hp > 0).length}`;
  const speedOrderTxt = clash.turnQueue.map(t => `${t.name}(${t.joinedLate ? '후순위' : '민첩 ' + t.agi})`).join(' → ');
  const mySafeAv = safeImgUrl(play.me.avatar);
  const myAvHtml = mySafeAv ? `<img src="${mySafeAv}" alt="">` : esc(myName.slice(0, 1));
  const enAvUrl = leadEnemy ? safeImgUrl(getParticipantAvatar(leadEnemy.name)) : null;
  const enAvHtml = enAvUrl ? `<img src="${enAvUrl}" alt="">` : esc((leadEnemy?.name || '?').slice(0, 1));
  const myMiniHtml = renderMiniCombatantsHtml(myTeam, myName, false);
  const enMiniHtml = renderMiniCombatantsHtml(enTeam, leadEnemy?.name, true);
  const aliveEnemiesCnt = enTeam.filter(x => x.hp > 0).length;
  const initLogs = Array.isArray(clash.logs) ? clash.logs : [];
  const initLogsHtml = initLogs.length
    ? initLogs.map(l => `<div>${esc(l)}</div>`).join('')
    : `<div>— 실시간 다인 전투 개시 (${scaleTag}) —</div>`;
  renderedBattleLogCountMap[clash.battleId] = initLogs.length;
  if (initLogs.length > 0) renderedBattleLastLogMap[clash.battleId] = initLogs[initLogs.length - 1];

  openCenterModal(`
    <div class="modal-top-bar" id="batDragBar" style="cursor:move;">실시간 서버 동기화 전투 (${scaleTag})</div>
    <div class="bat-pop-vs">
      <div>
        <div class="bat-pop-side">
          <div class="ref-portrait-sq" style="width:52px;height:52px;font-size:18px;">${myAvHtml}</div>
          <div>
            <div style="font-size:13px;font-weight:bold;">${esc(myName)}</div>
            <div style="font-size:10px;color:#3d382d;" id="mMySubTitle">${esc(c?.club || '실험체')} · ${esc(formatConditionsText(play.me.conditions))}</div>
            <div class="bat-pop-segs" id="mSegMy"></div>
            <div style="font-size:10px;margin-top:2px;" id="mHpMy">HP ${play.me.hp}/${play.me.maxHp}</div>
          </div>
        </div>
        <div id="mMiniMyTeam">${myMiniHtml}</div>
      </div>
      <div style="text-align:center;font-size:15px;font-weight:bold;" id="mScaleTag">${scaleTag}</div>
      <div>
        <div class="bat-pop-side">
          <div class="ref-portrait-sq" id="mEnAvBox" style="width:52px;height:52px;font-size:18px;">${enAvHtml}</div>
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
              <span style="font-size:13px;font-weight:bold;" id="mEnNameTitle">${esc(leadEnemy?.name || '상대')}</span>
              <button type="button" class="ref-mini-btn" id="mBtnSwitchTarget" style="${aliveEnemiesCnt > 1 ? '' : 'display:none;'}" onclick="cycleMultiTarget()">타겟 전환</button>
            </div>
            <div style="font-size:10px;color:#3d382d;" id="mEnSubTitle">${esc(leadEnemy?.club || '참가자')} · ${esc(leadEnemy?.trait || '생존자')}</div>
            <div class="bat-pop-segs" id="mSegEn"></div>
            <div style="font-size:10px;margin-top:2px;" id="mHpEn">HP ${leadEnemy?.hp ?? 0}/${MAX_HP}</div>
          </div>
        </div>
        <div id="mMiniEnTeam">${enMiniHtml}</div>
      </div>
    </div>
    <div class="bat-pop-log" id="mBatLog">
      <div>행동 순서: ${esc(speedOrderTxt)}</div>
      ${initLogsHtml}
    </div>
    <div class="bat-pop-grid">
      <button type="button" class="modal-act-btn" id="mBtnAtk" onclick="mBattleCmd('atk')">공격</button>
      <button type="button" class="modal-act-btn" id="mBtnDef" onclick="mBattleCmd('def')">방어</button>
      <button type="button" class="modal-act-btn" id="mBtnItem" onclick="mBattleCmd('item')">아이템</button>
      <button type="button" class="modal-act-btn" id="mBtnPersuade" onclick="mBattleCmd('persuade')">설득</button>
      <button type="button" class="modal-act-btn" id="mBtnGiveUp" onclick="mBattleCmd('giveup')">포기 (무기를 내려놓는다)</button>
      <button type="button" class="modal-act-btn" id="mBtnFlee" onclick="mBattleCmd('flee')">도주</button>
    </div>
    <div id="mBatItemPicker" style="display:none;background:#e2dac8;border:2px solid #141c30;padding:6px;margin-bottom:6px;"></div>
    <div style="display:flex;gap:4px;margin-bottom:6px;">
      <input type="text" id="mBatChatIn" placeholder="전투 중 한마디 / 채팅 전송..." style="flex:1;background:#f5f0e3;color:#141c30;border:1px solid #141c30;padding:4px 7px;font-size:11px;outline:none;" onkeydown="if(event.key==='Enter') sendBattleChat()">
      <button type="button" class="ref-mini-btn" onclick="sendBattleChat()">채팅</button>
    </div>
    <div class="bat-pop-foot">
      <span id="mTurnTxt">${curActor ? (curActor.name === myName ? '당신의 턴!' : `${curActor.name}의 행동 대기 중...`) : '전투 진행 중'}</span>
      <button type="button" class="ref-mini-btn" onclick="forceAdvanceStalledMultiTurn()">▶ 서버 동기화 / 재개</button>
    </div>`);
  initBattleModalDrag();
  renderMultiBattleUI();
  startBattleTurnTimer();
}

async function forceAdvanceStalledMultiTurn(isAutoTimer = false) {
  if (!modalState.isMultiBattle || !modalState.battleId || modalState.rpcPending) return;
  modalState.rpcPending = true;
  renderMultiBattleUI();
  try {
    const res = await callServerRpc('rpc_battle_action', {
      p_battle_id: modalState.battleId,
      p_actor_id: String(play.pid || ''),
      p_cmd: 'timeout_skip',
      p_target_id: null,
      p_extra: { day: play.day }
    });
    if (res && res.battle) {
      await applyServerBattleUpdate(res.battle, true);
    } else if (res && res.error && String(res.error).includes('이미 종료된 전투')) {
      closedBattleIds.add(modalState.battleId);
      closeCenterModal();
      await reconcileRoomStateFromServer();
    } else {
      if (!isAutoTimer && res?.error) appendModalBattleLog(`※ ${res.error}`, false);
      await reconcileRoomStateFromServer();
    }
  } finally {
    modalState.rpcPending = false;
    if (modalState.mode === 'battle' && modalState.isMultiBattle) renderMultiBattleUI();
  }
}

function renderMultiBattleUI() {
  if (!modalState.isMultiBattle) return renderModalBattleHp();
  const c = getPickedChar();
  const myName = c?.name || '실험체';
  const myTeam = modalState.mySide === 'A' ? modalState.sideA : modalState.sideB;
  const enTeam = modalState.mySide === 'A' ? modalState.sideB : modalState.sideA;
  const pickedEnemy = enTeam.find(x => String(x.id) === String(modalState.targetId) && x.hp > 0);
  const leadEnemy = pickedEnemy || enTeam.find(x => x.hp > 0) || enTeam[0];

  if (leadEnemy) {
    modalState.targetId = leadEnemy.id;
    modalState.enemyName = leadEnemy.name;
    modalState.enemyHp = leadEnemy.hp;
  }

  const hitP = Math.round(getBattleHitProb(c) * 100);
  const perP = Math.round(getBattlePersuadeProb(c, modalState.enemyName, !leadEnemy?.isNpc) * 100);
  const fleeP = Math.round(getBattleFleeProb(c) * 100);

  const drawSeg = (id, cur, max) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    for (let i = 1; i <= max; i++) {
      const s = document.createElement('span');
      s.className = 'bat-pop-seg' + (i <= cur ? ' on' : '');
      el.appendChild(s);
    }
  };
  drawSeg('mSegMy', play.me.hp, play.me.maxHp);
  drawSeg('mSegEn', leadEnemy ? leadEnemy.hp : 0, MAX_HP);

  const scEl = document.getElementById('mScaleTag');
  if (scEl) {
    const myCnt = myTeam.filter(x => x.hp > 0).length;
    const enCnt = enTeam.filter(x => x.hp > 0).length;
    const buffTag = (myCnt === 1 && enCnt >= 2) ? ' · 1인 버프(회피+5% 명중+5% 도주+10%)' : ((enCnt === 1 && myCnt >= 2) ? ' · 상대 1인 버프' : '');
    scEl.textContent = `${myCnt} VS ${enCnt}${buffTag}`;
  }
  const myTxt = document.getElementById('mHpMy');
  if (myTxt) myTxt.textContent = `HP ${play.me.hp}/${play.me.maxHp}`;
  const mySub = document.getElementById('mMySubTitle');
  if (mySub) mySub.textContent = `${c?.club || '실험체'} · ${formatConditionsText(play.me.conditions)}${(play.me.shield || 0) > 0 ? ' · 보호 ' + play.me.shield : ''}`;

  const enTitleEl = document.getElementById('mEnNameTitle');
  if (enTitleEl && leadEnemy) enTitleEl.textContent = leadEnemy.name;
  const enSubEl = document.getElementById('mEnSubTitle');
  if (enSubEl && leadEnemy) enSubEl.textContent = `${leadEnemy.club || '참가자'} · ${leadEnemy.trait || '생존자'}`;
  const enAvEl = document.getElementById('mEnAvBox');
  if (enAvEl && leadEnemy) {
    const avUrl = safeImgUrl(getParticipantAvatar(leadEnemy.name));
    enAvEl.innerHTML = avUrl ? `<img src="${avUrl}" alt="">` : esc(leadEnemy.name.slice(0, 1));
  }
  const enTxt = document.getElementById('mHpEn');
  if (enTxt && leadEnemy) enTxt.textContent = `HP ${leadEnemy.hp}/${MAX_HP}`;

  const swBtn = document.getElementById('mBtnSwitchTarget');
  if (swBtn) swBtn.style.display = enTeam.filter(x => x.hp > 0).length > 1 ? '' : 'none';

  const miniMyEl = document.getElementById('mMiniMyTeam');
  if (miniMyEl) miniMyEl.innerHTML = renderMiniCombatantsHtml(myTeam, myName, false);
  const miniEnEl = document.getElementById('mMiniEnTeam');
  if (miniEnEl) miniEnEl.innerHTML = renderMiniCombatantsHtml(enTeam, leadEnemy?.name, true);

  const clashRef = modalState.battleId ? activeZoneClashes[modalState.battleId] : null;
  const serverQ = (clashRef && Array.isArray(clashRef.turnQueue))
    ? clashRef.turnQueue.filter(f => f && (f.hp ?? 0) > 0)
    : [];
  const aliveQ = serverQ.length ? serverQ : rebuildMultiTurnQueue(modalState.sideA, modalState.sideB);
  modalState.turnQueue = aliveQ;
  if (clashRef) clashRef.turnQueue = aliveQ;

  // 서버가 지정한 activeActorId / activeActorName을 정본으로 신뢰 (로컬 임의 덮어쓰기 금지)
  let curActor = null;
  if (clashRef?.activeActorId) {
    curActor = aliveQ.find(f => String(f.id) === String(clashRef.activeActorId)) || null;
  }
  if (!curActor && clashRef?.activeActorName) {
    curActor = aliveQ.find(f => f.name === clashRef.activeActorName) || null;
  }
  if (!curActor && aliveQ.length) {
    curActor = aliveQ[modalState.turnIdx % aliveQ.length];
  }
  const isMyTurnNow = Boolean(curActor && (String(curActor.id) === String(play.pid) || curActor.name === myName));
  modalState.busy = Boolean(modalState.rpcPending) || !isMyTurnNow;

  const turnEl = document.getElementById('mTurnTxt');
  if (turnEl) {
    if (modalState.rpcPending) {
      turnEl.textContent = '서버 처리 중...';
    } else if (curActor) {
      turnEl.textContent = isMyTurnNow ? '당신의 턴!' : `${curActor.name}의 행동 대기 중...`;
    }
  }

  const setBtn = (id, txt, dis) => {
    const b = document.getElementById(id);
    if (b) { b.textContent = txt; b.disabled = dis; }
  };
  const hasUsableBatItem = play.me.bag.some(i => ['heal', 'food', 'smoke', 'spray', 'persuade', 'repair', 'armor'].includes(i.type));
  setBtn('mBtnAtk', `공격 (${hitP}%)`, modalState.busy);
  setBtn('mBtnDef', '방어', modalState.busy);
  setBtn('mBtnItem', '아이템', modalState.busy || !hasUsableBatItem);
  setBtn('mBtnPersuade', `설득 (${perP}%)`, modalState.busy);
  setBtn('mBtnGiveUp', '포기 (무기를 내려놓는다)', modalState.busy);
  setBtn('mBtnFlee', `도주 (${fleeP}%)`, modalState.busy);
}

async function runNpcTurnsIfHostInMultiBattle(clash, forceTakeControl = false) {
  if (!clash || clash.ended || clash._npcLoopRunning) return;
  const myName = getPickedChar()?.name;
  const allHumans = [...clash.sideA, ...clash.sideB].filter(f => !f.isNpc && f.hp > 0);
  const isDesignatedCtrl = clash.controllerName
    ? (clash.controllerName === myName || (play.host && !allHumans.some(h => h.name === clash.controllerName)))
    : (play.host || (allHumans.length > 0 && allHumans[0].name === myName));
  if (!forceTakeControl && !isDesignatedCtrl) return;
  if (forceTakeControl) clash.controllerName = myName;

  clash._npcLoopRunning = true;
  if (!clash._seenStepIds) clash._seenStepIds = new Set();

  try {
    let guard = 0;
    while (!clash.ended && guard < 12) {
      guard++;
      const aAliveList = (clash.sideA || []).filter(x => x.hp > 0);
      const bAliveList = (clash.sideB || []).filter(x => x.hp > 0);
      aAliveList.forEach(f => { if (f.isNpc) f.weaponAtk = (f._origAtk ?? f.weaponAtk) + (aAliveList.length === 1 && bAliveList.length >= 2 ? 1 : 0); });
      bAliveList.forEach(f => { if (f.isNpc) f.weaponAtk = (f._origAtk ?? f.weaponAtk) + (bAliveList.length === 1 && aAliveList.length >= 2 ? 1 : 0); });

      const aliveQ = rebuildMultiTurnQueue(clash.sideA, clash.sideB);
      clash.turnQueue = aliveQ;
      if (!aliveQ.length) break;
      let actor = aliveQ[clash.turnIdx % aliveQ.length];
      if (clash.activeActorName) {
        const matched = aliveQ.find(f => f.name === clash.activeActorName);
        if (matched) actor = matched;
        else {
          actor = aliveQ[0];
          clash.turnIdx = 0;
          clash.activeActorName = actor.name;
        }
      }
      if (!actor || !actor.isNpc) break;

      await new Promise(r => setTimeout(r, 420));
      if (clash.ended) return;

      const enemies = (actor.side === 'A' ? clash.sideB : clash.sideA).filter(f => f.hp > 0);
      if (!enemies.length) break;
      const victim = enemies[Math.floor(Math.random() * enemies.length)];
      const dmg = rollWeaponDamage(actor.weaponAtk || 3, getNpcStrBonus(actor.name));
      victim.hp = Math.max(0, victim.hp - dmg);
      if (victim.isNpc) {
        const vRow = play.players.find(p => String(p.id) === String(victim.id) || p.name === victim.name);
        if (vRow) { vRow.hp = victim.hp; vRow.alive = victim.hp > 0; }
        await sb.from('room_players').update({ hp: victim.hp, alive: victim.hp > 0 }).eq('id', victim.id);
      }
      advanceMultiTurnCursor(clash, actor.name);
      clash.seq = (clash.seq || 0) + 1;
      const stepId = `npc_${clash.battleId}_${clash.seq}`;
      clash._seenStepIds.add(stepId);

      const logText = `[NPC ${actor.name}] ${victim.name}에게 ${dmg} 피해! (남은 HP ${victim.hp})`;
      if (modalState.mode === 'battle' && modalState.battleId === clash.battleId) {
        appendModalBattleLog(logText);
        triggerBattleShake();
        if (victim.name === myName) {
          play.me.hp = victim.hp;
          sfx.hurt();
          if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: play.me.hp > 0 }).eq('id', play.pid);
          if (play.me.hp === 0) {
            clash.ended = true;
            closeCenterModal();
            await handleMeDead(`${actor.name}과의 전투`);
            return;
          }
        }
        renderMultiBattleUI();
      } else if (clash.zone === play.me.zone) {
        await appendGameLog(`[${fmtClock()}] [전투] ${logText}`, false);
      }

      if (!play.isSolo && play.code) {
        await sb.from('room_messages').insert([{
          room_code: play.code,
          sender: myName || 'SYS',
          zone: clash.zone,
          msg_type: 'p2p_evt',
          content: JSON.stringify({
            kind: 'clash_state',
            battleId: clash.battleId,
            seq: clash.seq,
            stepId,
            sideA: clash.sideA,
            sideB: clash.sideB,
            turnIdx: clash.turnIdx,
            activeActorName: clash.activeActorName,
            logText
          })
        }]);
      }

      const aAlive = clash.sideA.some(x => x.hp > 0);
      const bAlive = clash.sideB.some(x => x.hp > 0);
      if (!aAlive || !bAlive) {
        clash.ended = true;
        const winTeam = aAlive ? clash.sideA : clash.sideB;
        const loseTeam = aAlive ? clash.sideB : clash.sideA;
        const killerNames = winTeam.filter(x => x.hp > 0).map(x => x.name).join('·') || winTeam.map(x => x.name).join('·');
        const deadNames = loseTeam.map(x => x.name).join('·');
        loseTeam.forEach(lt => {
          const dRow = play.players.find(p => String(p.id) === String(lt.id) || p.name === lt.name);
          if (dRow) { dRow.alive = false; dRow.hp = 0; }
        });
        const remCnt = Math.max(1, play.players.filter(p => p.alive).length);
        const killNews = `[속보] ${deadNames}이(가) ${killerNames}에게 살해당했습니다. (생존 ${remCnt}명)`;
        const endSummary = `【교전 종료】 ${killerNames} 측이 ${deadNames} 측을 제압하고 싸움이 종료되었다.`;
        sfx.deathAlert();
        setMarqueeAlert(`${deadNames} 사망!! (생존 ${remCnt}명)`);
        if (clash.zone === play.me.zone) {
          await appendGameLog(`[${fmtClock()}] ${endSummary}`, true);
        }
        if (!play.isSolo && play.code) {
          await sb.from('room_messages').insert([{
            room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'sys', content: killNews
          }]);
          await sb.from('room_messages').insert([{
            room_code: play.code,
            sender: myName || 'SYS',
            zone: clash.zone,
            msg_type: 'p2p_evt',
            content: JSON.stringify({
              kind: 'clash_state',
              battleId: clash.battleId,
              seq: (clash.seq || 0) + 1,
              sideA: clash.sideA,
              sideB: clash.sideB,
              turnIdx: clash.turnIdx,
              activeActorName: clash.activeActorName,
              ended: true,
              endSummary
            })
          }]);
        }
        if (modalState.mode === 'battle' && modalState.battleId === clash.battleId) {
          appendModalBattleLog(endSummary);
          await new Promise(r => setTimeout(r, 450));
          closeCenterModal();
        }
        break;
      }
    }
  } finally {
    clash._npcLoopRunning = false;
  }
}

function buildSpeedTurnQueue(c, allyFighters, enemyObj, enemyAllyFighter, meJoinedLate = false) {
  const list = [];
  list.push({ role: 'me', name: c?.name || '실험체', agi: c?.agi || 1, joinedLate: Boolean(meJoinedLate) });
  (allyFighters || []).forEach((af, idx) => {
    list.push({ role: 'ally', allyIdx: idx, name: af.name, agi: af.agi || 2, joinedLate: Boolean(af.joinedLate) });
  });
  list.push({ role: 'enemy', name: enemyObj.name, agi: enemyObj.agi || 2, joinedLate: false });
  if (enemyAllyFighter) {
    list.push({ role: 'enemy_ally', name: enemyAllyFighter.name, agi: enemyAllyFighter.agi || 2, joinedLate: false });
  }
  list.sort((a, b) => {
    const aJoin = a.joinedLate ? 1 : 0;
    const bJoin = b.joinedLate ? 1 : 0;
    if (aJoin !== bJoin) return aJoin - bJoin;
    return (b.agi + Math.random() * 0.35) - (a.agi + Math.random() * 0.35);
  });
  return list;
}

async function startBattleModal(targetId, opts = {}) {
  if (!play.me.alive || play.finished) return;
  const target = play.players.find(p => String(p.id) === String(targetId) && p.alive);
  if (!target) return;
  const isLover = play.gameMode === 'lover';

  if ((play.me.allies || []).includes(target.name)) {
    await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'}(${target.name})는 공격할 수 없다.`, true);
    return;
  }

  const c = getPickedChar();
  if (!c) return;

  if (Date.now() - lastPeacefulInteractTs < 900 && lastPeacefulTarget === target.name) return;

  if (inBattlePlayersSet.has(target.name) || Boolean(humanStateMap[target.name]?.inBattle)) {
    await appendGameLog(`[${fmtClock()}] ${target.name}은(는) 이미 다른 대상과 교전 중이어서 직접 공격할 수 없다. (교전 로그의 [도와주기]로 난입 가능)`, true);
    return;
  }

  const isPvp = !target.is_npc;
  const npc = NPC_ROSTER.find(n => n.name === target.name);
  if (opts.joinedLate) modalState.joinedLateMe = true;
  if (!opts.ambush && !opts.joinedLate && !opts.skipMultiInit) {
    play.firstStrikeCount = (play.firstStrikeCount || 0) + 1;
    if (play.firstStrikeCount >= 4) triggerMidMatchTitleToast('first_mover_4');
  } else if (opts.ambush) {
    play.attackedByNames = play.attackedByNames || [];
    if (!play.attackedByNames.includes(target.name)) play.attackedByNames.push(target.name);
  }

  // 멀티플레이: Supabase 서버 RPC(rpc_start_battle)로 단일 권한 전투 생성
  if (!play.isSolo && play.code && !opts.skipMultiInit && play.pid) {
    if (_startingBattle) return;
    _startingBattle = true;
    try {
      await syncMyCombatStateToDb();
      const battleId = opts.battleId || `bat_${Date.now()}_${Math.floor(Math.random() * 999)}`;
      const res = await callServerRpc('rpc_start_battle', {
        p_room_code: play.code,
        p_battle_id: battleId,
        p_attacker_id: String(play.pid),
        p_target_id: String(target.id),
        p_zone: play.me.zone,
        p_ambush: Boolean(opts.ambush),
        p_npc_pairs: npcAlliances || [],
        p_extra_ally_id: opts.extraAllyId ? String(opts.extraAllyId) : null
      });
      if (!res || !res.ok || !res.battle) {
        await appendGameLog(`[${fmtClock()}] 교전을 시작할 수 없다: ${res?.error || '서버 응답 오류'}`, true);
        await reconcileRoomStateFromServer();
        return;
      }
      sfx.battleStart();
      await applyServerBattleUpdate(res.battle, true);
      return;
    } finally {
      _startingBattle = false;
    }
  }

  sfx.battleStart();
  inBattlePlayersSet.add(c.name);
  inBattlePlayersSet.add(target.name);

  const sameZoneAllyNames = (play.me.allies || []).filter(aName =>
    play.players.some(p => p.name === aName && p.alive && p.zone === play.me.zone)
  );
  const allyFighters = sameZoneAllyNames.slice(0, MAX_ALLIES).map(aName => {
    const pRow = play.players.find(p => p.name === aName && p.alive);
    const st = parsePlayerStats(pRow);
    const nMeta = NPC_ROSTER.find(n => n.name === aName);
    const defaultAgi = nMeta?.club === '육상부' ? 4 : (nMeta?.club === '검도부' ? 3 : 2);
    const wPow = pRow.is_npc ? getNpcWeaponPower(pRow.name) : { weaponName: '무장', atk: 4 };
    return {
      id: pRow.id,
      name: pRow.name,
      hp: pRow.hp ?? MAX_HP,
      maxHp: MAX_HP,
      agi: st.agi || defaultAgi,
      str: st.str || 3,
      weaponAtk: wPow.atk,
      weaponName: wPow.weaponName,
      isNpc: pRow.is_npc,
      joinedLate: false
    };
  });

  let enemyAllyFighter = null;
  if (target.is_npc) {
    const enPairName = getNpcAllyPairName(target.name);
    const enPairRow = enPairName ? play.players.find(p => p.name === enPairName && p.alive && p.zone === play.me.zone) : null;
    if (enPairRow) {
      const ewPow = getNpcWeaponPower(enPairRow.name);
      enemyAllyFighter = {
        id: enPairRow.id,
        name: enPairRow.name,
        hp: enPairRow.hp ?? MAX_HP,
        maxHp: MAX_HP,
        agi: 3,
        weaponAtk: ewPow.atk,
        weaponName: ewPow.weaponName
      };
      pushDialogueToChat(enPairRow.name, `${target.name} 혼자 두지 않아! 나도 같이 싸운다!`, { zone: play.me.zone });
    }
  }

  const targetSt = parsePlayerStats(target);
  const enemyAgi = targetSt.agi || (npc?.club === '육상부' ? 4 : 2);
  const turnQueue = buildSpeedTurnQueue(c, allyFighters, { name: target.name, agi: enemyAgi }, enemyAllyFighter, opts.joinedLate);
  const myTeamCnt = 1 + allyFighters.length;
  const enTeamCnt = 1 + (enemyAllyFighter ? 1 : 0);
  const scaleTag = `${myTeamCnt} VS ${enTeamCnt}`;

  modalState.mode = 'battle';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;
  modalState.enemyClub = target.club || '참가자';
  modalState.enemyTrait = npc ? npc.trait : (isPvp ? '유저' : '생존자');
  modalState.enemyHp = target.hp ?? MAX_HP;
  modalState.enemyMaxHp = MAX_HP;
  const targetWepPow = npc ? getNpcWeaponPower(target.name) : null;
  modalState.enemyWeapon = targetWepPow ? `${targetWepPow.weaponName} (공격 ${targetWepPow.atk})` : '무장 (유저)';
  modalState.allyFighters = allyFighters;
  modalState.enemyAllyFighter = enemyAllyFighter;
  modalState.turnQueue = turnQueue;
  modalState.turnIdx = 0;
  modalState.defending = false;
  modalState.ambush = Boolean(opts.ambush);
  modalState.sprayBonus = 0;
  modalState.persuadeBonus = 0;
  modalState.isPvp = false;
  modalState.isMultiBattle = false;
  modalState.myTurn = true;
  modalState.busy = false;
  play.combatCount++;

  const speedOrderTxt = turnQueue.map(t => `${t.name}(${t.joinedLate ? '후순위' : '민첩 ' + t.agi})`).join(' → ');
  const effInfo = getEffectiveWeaponDamage(c);
  const wEffTag = (play.me.weapon?.statusEffect && (play.me.weapon?.statusChance || 0) > 0)
    ? ` · ${Math.round(play.me.weapon.statusChance * 100)}% ${play.me.weapon.statusEffect}`
    : '';
  const wInfo = play.me.weapon?.name && play.me.weapon.name !== '맨손'
    ? `장착 무기: ${play.me.weapon.name} (피해 ${effInfo.minDmg}~${effInfo.maxDmg} = 무기 ${weaponDamageRange(effInfo.baseAtk, 0).lo}~${effInfo.baseAtk} 중 랜덤 + 근력 ${effInfo.strBonus}, ${play.me.weapon.kind}${wEffTag})`
    : `장착 무기: 맨손 (피해 ${effInfo.minDmg} = 기본 1 + 근력 ${effInfo.strBonus} · 무기 장착 권장)`;

  const mySafeAv = safeImgUrl(play.me.avatar);
  const myAvHtml = mySafeAv ? `<img src="${mySafeAv}" alt="">` : esc((c?.name || '실').slice(0, 1));
  const enAvUrl = safeImgUrl(getParticipantAvatar(modalState.enemyName));
  const enAvHtml = enAvUrl ? `<img src="${enAvUrl}" alt="">` : esc(modalState.enemyName.slice(0, 1));
  const soloMyMini = renderMiniCombatantsHtml(allyFighters, '', false);
  const soloEnMini = enemyAllyFighter ? renderMiniCombatantsHtml([enemyAllyFighter], '', false) : '';

  openCenterModal(`
    <div class="modal-top-bar" id="batDragBar" style="cursor:move;">전투 (${scaleTag})</div>
    <div class="bat-pop-vs">
      <div>
        <div class="bat-pop-side">
          <div class="ref-portrait-sq" style="width:52px;height:52px;font-size:18px;">${myAvHtml}</div>
          <div>
            <div style="font-size:13px;font-weight:bold;">${esc(c?.name || '실험체')}</div>
            <div style="font-size:10px;color:#3d382d;" id="mMySubTitle">${esc(c?.club || '천문부')} · ${esc(formatConditionsText(play.me.conditions))}</div>
            <div class="bat-pop-segs" id="mSegMy"></div>
            <div style="font-size:10px;margin-top:2px;" id="mHpMy">${play.me.hp}/${play.me.maxHp}</div>
          </div>
        </div>
        <div id="mSoloMiniMy">${soloMyMini}</div>
      </div>
      <div style="text-align:center;font-size:16px;font-weight:bold;">${scaleTag}</div>
      <div>
        <div class="bat-pop-side">
          <div class="ref-portrait-sq" id="mEnAvBox" style="width:52px;height:52px;font-size:18px;">${enAvHtml}</div>
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
              <span style="font-size:13px;font-weight:bold;" id="mEnNameTitle">${esc(modalState.enemyName)}</span>
              ${enemyAllyFighter ? `<button type="button" class="ref-mini-btn" id="mBtnSoloSwap" onclick="swapSoloEnemyTarget()">타겟 전환</button>` : ''}
            </div>
            <div style="font-size:10px;color:#3d382d;" id="mEnSubTitle">${esc(modalState.enemyClub)} · ${esc(modalState.enemyTrait)}</div>
            <div class="bat-pop-segs" id="mSegEn"></div>
            <div style="font-size:10px;margin-top:2px;" id="mHpEn">${modalState.enemyHp}/${modalState.enemyMaxHp}</div>
          </div>
        </div>
        <div id="mSoloMiniEn">${soloEnMini}</div>
      </div>
    </div>
    <div class="bat-pop-log" id="mBatLog">
      <div>— ${esc(c?.name || '실험체')} VS ${esc(modalState.enemyName)}${enemyAllyFighter ? `·${esc(enemyAllyFighter.name)}` : ''} —</div>
      <div>행동 순서: ${esc(speedOrderTxt)}</div>
      <div>${esc(wInfo)}</div>
    </div>
    <div class="bat-pop-grid">
      <button type="button" class="modal-act-btn" id="mBtnAtk" onclick="mBattleCmd('atk')">공격</button>
      <button type="button" class="modal-act-btn" id="mBtnDef" onclick="mBattleCmd('def')">방어</button>
      <button type="button" class="modal-act-btn" id="mBtnItem" onclick="mBattleCmd('item')">아이템</button>
      <button type="button" class="modal-act-btn" id="mBtnPersuade" onclick="mBattleCmd('persuade')">설득</button>
      <button type="button" class="modal-act-btn" id="mBtnGiveUp" onclick="mBattleCmd('giveup')">포기 (무기를 내려놓는다)</button>
      <button type="button" class="modal-act-btn" id="mBtnFlee" onclick="mBattleCmd('flee')">도주</button>
    </div>
    <div id="mBatItemPicker" style="display:none;background:#e2dac8;border:2px solid #141c30;padding:6px;margin-bottom:6px;"></div>
    <div style="display:flex;gap:4px;margin-bottom:6px;">
      <input type="text" id="mBatChatIn" placeholder="전투 중 한마디 / 채팅 전송..." style="flex:1;background:#f5f0e3;color:#141c30;border:1px solid #141c30;padding:4px 7px;font-size:11px;outline:none;" onkeydown="if(event.key==='Enter') sendBattleChat()">
      <button type="button" class="ref-mini-btn" onclick="sendBattleChat()">채팅</button>
    </div>
    <div class="bat-pop-foot">
      <span id="mTurnTxt">민첩 속도 순 턴 진행</span>
      <button type="button" class="ref-mini-btn" onclick="mBattleCmd('next')">▶ 다음 턴</button>
    </div>`);
  initBattleModalDrag();
  renderModalBattleHp();
  startBattleTurnTimer();

  await appendGameLog(`[${fmtClock()}] [전투] ${c?.name || '실험체'} VS ${modalState.enemyName} 교전 개시!`, false);

  if (modalState.ambush) {
    modalState.busy = true;
    renderModalBattleHp();
    await mEnemyTurn(false);
    if (modalState.mode === 'battle') {
      await advanceSpeedTurnsUntilMyTurn();
    }
  } else {
    await advanceSpeedTurnsUntilMyTurn();
  }
}

function swapSoloEnemyTarget(forceOnDeadMain = false) {
  if (!modalState.enemyAllyFighter || modalState.enemyAllyFighter.hp <= 0) return;
  if (!forceOnDeadMain && modalState.enemyHp <= 0) return;
  const oldMain = {
    id: modalState.targetId,
    name: modalState.enemyName,
    hp: modalState.enemyHp,
    maxHp: modalState.enemyMaxHp,
    weaponAtk: getNpcWeaponPower(modalState.enemyName).atk,
    weaponName: getNpcWeaponPower(modalState.enemyName).weaponName
  };
  const newMain = modalState.enemyAllyFighter;
  const nMeta = NPC_ROSTER.find(n => n.name === newMain.name);

  modalState.targetId = newMain.id;
  modalState.enemyName = newMain.name;
  modalState.enemyClub = nMeta?.club || '참가자';
  modalState.enemyTrait = nMeta?.trait || '생존자';
  modalState.enemyHp = newMain.hp;
  modalState.enemyMaxHp = newMain.maxHp || MAX_HP;
  modalState.enemyWeapon = `${newMain.weaponName || '무장'} (공격 ${newMain.weaponAtk || 4})`;
  modalState.enemyAllyFighter = forceOnDeadMain ? null : oldMain;

  appendModalBattleLog(`공격 대상을 ${modalState.enemyName}(으)로 전환했다!`);
  renderModalBattleHp();
}

async function advanceSpeedTurnsUntilMyTurn() {
  if (modalState.mode !== 'battle' || modalState.isMultiBattle) return;
  const c = getPickedChar();
  const isLover = play.gameMode === 'lover';
  while (modalState.mode === 'battle') {
    const curActor = modalState.turnQueue[modalState.turnIdx % modalState.turnQueue.length];
    if (!curActor) break;
    if (curActor.role === 'me') {
      modalState.busy = false;
      renderModalBattleHp();
      return;
    }
    modalState.busy = true;
    renderModalBattleHp();
    if (curActor.role === 'ally') {
      const af = (modalState.allyFighters || [])[curActor.allyIdx];
      if (af && af.hp > 0) {
        await new Promise(r => setTimeout(r, 320));
        if (modalState.mode !== 'battle') return;
        const allyDmg = rollWeaponDamage(af.weaponAtk || 3, getNpcStrBonus(af.name));
        const roleTag = isLover ? '연인' : '동료';
        if (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0 && Math.random() < 0.45) {
          modalState.enemyAllyFighter.hp = Math.max(0, modalState.enemyAllyFighter.hp - allyDmg);
          sfx.attack();
          triggerBattleShake();
          appendModalBattleLog(`[${roleTag} ${af.name}] 적 동료 ${modalState.enemyAllyFighter.name}에게 ${allyDmg} 피해!`);
          if (modalState.enemyAllyFighter.hp === 0) {
            const deadEAllyRow = play.players.find(p => String(p.id) === String(modalState.enemyAllyFighter.id));
            if (deadEAllyRow) { deadEAllyRow.alive = false; deadEAllyRow.hp = 0; }
            await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', modalState.enemyAllyFighter.id);
            appendModalBattleLog(`${modalState.enemyAllyFighter.name}이(가) 쓰러졌다!`);
          }
        } else {
          modalState.enemyHp = Math.max(0, modalState.enemyHp - allyDmg);
          sfx.attack();
          triggerBattleShake();
          appendModalBattleLog(`[${roleTag} ${af.name}] ${modalState.enemyName}에게 ${allyDmg} 협동 피해!`);
          if (modalState.enemyHp === 0) {
            const deadEnRow = play.players.find(p => String(p.id) === String(modalState.targetId));
            if (deadEnRow) { deadEnRow.alive = false; deadEnRow.hp = 0; }
            await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', modalState.targetId);
            play.killCount = (play.killCount || 0) + 1;
            if (Math.floor((play.minutes % 1440) / 60) < 6 || Math.floor((play.minutes % 1440) / 60) >= 18) play.nightKillCount = (play.nightKillCount || 0) + 1;
            const remCnt = Math.max(1, play.players.filter(p => p.alive).length);
            const killNews = `[속보] ${modalState.enemyName}이(가) ${af.name}(${c?.name || '실험체'} ${roleTag})에게 살해당했습니다. (생존 ${remCnt}명)`;
            sfx.deathAlert();
            setMarqueeAlert(`${modalState.enemyName} 사망!! (생존 ${remCnt}명)`);
            await appendGameLog(`[${fmtClock()}] ${killNews}`, true);
            fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: killNews, isSys: true, avatar: null });
            if (!play.isSolo) {
              await sb.from('room_messages').insert([{
                room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'sys', content: killNews
              }]);
            }
            appendModalBattleLog(`${modalState.enemyName}이(가) 쓰러졌다!`);
            if (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0) {
              swapSoloEnemyTarget(true);
            } else {
              await new Promise(r => setTimeout(r, 420));
              openLootModal(modalState.enemyName);
              return;
            }
          }
        }
        renderModalBattleHp();
      }
    } else if (curActor.role === 'enemy' && modalState.enemyHp > 0) {
      await mEnemyTurn(false);
      if (modalState.mode !== 'battle') return;
    } else if (curActor.role === 'enemy_ally' && modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0) {
      await new Promise(r => setTimeout(r, 320));
      if (modalState.mode !== 'battle') return;
      const myAliveNow = 1 + (modalState.allyFighters || []).filter(a => a.hp > 0).length;
      const enAliveNow = (modalState.enemyHp > 0 ? 1 : 0) + 1;
      const outDodge = (myAliveNow === 1 && enAliveNow >= 2) ? 0.05 : 0;
      const eAllyDodgeP = Math.max(0.03, Math.min(0.45, ((c?.agi || 1) - 1) * 0.05 + outDodge));
      if (Math.random() < eAllyDodgeP) {
        sfx.flee();
        appendModalBattleLog(`[적 동료 ${modalState.enemyAllyFighter.name}] 협공을 재빨리 피했다!`);
        renderModalBattleHp();
        modalState.turnIdx++;
        continue;
      }
      let eAllyDmg = rollWeaponDamage(modalState.enemyAllyFighter.weaponAtk || 3, getNpcStrBonus(modalState.enemyAllyFighter.name));
      if ((play.me.shield || 0) > 0) {
        play.me.shield--;
        eAllyDmg = Math.max(0, eAllyDmg - 2);
      }
      if (modalState.defending) {
        eAllyDmg = Math.max(0, Math.min(eAllyDmg - 2, Math.floor(eAllyDmg * 0.5)));
      }
      play.me.hp = Math.max(0, play.me.hp - eAllyDmg);
      sfx.hurt();
      triggerBattleShake();
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: play.me.hp > 0 }).eq('id', play.pid);
      appendModalBattleLog(`[적 동료 ${modalState.enemyAllyFighter.name}] 기습 타격! HP -${eAllyDmg}`);
      renderModalBattleHp();
      if (play.me.hp === 0) {
        const eAllyKillCause = `${modalState.enemyAllyFighter.name}의 협공`;
        play.deathReason = eAllyKillCause;
        await new Promise(r => setTimeout(r, 420));
        closeCenterModal();
        await handleMeDead(eAllyKillCause);
        return;
      }
    }
    modalState.turnIdx++;
  }
}

function renderModalBattleHp() {
  const c = getPickedChar();
  const hitP = Math.round(getBattleHitProb(c) * 100);
  const perP = Math.round(getBattlePersuadeProb(c, modalState.enemyName, modalState.isPvp) * 100);
  const fleeP = Math.round(getBattleFleeProb(c) * 100);

  const drawSeg = (id, cur, max) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    for (let i = 1; i <= max; i++) {
      const s = document.createElement('span');
      s.className = 'bat-pop-seg' + (i <= cur ? ' on' : '');
      el.appendChild(s);
    }
  };
  drawSeg('mSegMy', play.me.hp, play.me.maxHp);
  drawSeg('mSegEn', modalState.enemyHp, modalState.enemyMaxHp);
  const myTxt = document.getElementById('mHpMy');
  const enTxt = document.getElementById('mHpEn');
  if (myTxt) myTxt.textContent = `${play.me.hp}/${play.me.maxHp}`;
  if (enTxt) enTxt.textContent = `${modalState.enemyHp}/${modalState.enemyMaxHp}`;

  const mySub = document.getElementById('mMySubTitle');
  if (mySub) mySub.textContent = `${c?.club || '천문부'} · ${formatConditionsText(play.me.conditions)}${(play.me.shield || 0) > 0 ? ' · 보호 ' + play.me.shield : ''}`;
  const enNameEl = document.getElementById('mEnNameTitle');
  if (enNameEl) enNameEl.textContent = modalState.enemyName;
  const enSubEl = document.getElementById('mEnSubTitle');
  if (enSubEl) enSubEl.textContent = `${modalState.enemyClub} · ${modalState.enemyTrait}`;
  const enAvEl = document.getElementById('mEnAvBox');
  if (enAvEl) {
    const avUrl = safeImgUrl(getParticipantAvatar(modalState.enemyName));
    enAvEl.innerHTML = avUrl ? `<img src="${avUrl}" alt="">` : esc((modalState.enemyName || '?').slice(0, 1));
  }
  const swapBtn = document.getElementById('mBtnSoloSwap');
  if (swapBtn) swapBtn.style.display = (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0) ? '' : 'none';

  const soloMyMiniEl = document.getElementById('mSoloMiniMy');
  if (soloMyMiniEl) soloMyMiniEl.innerHTML = renderMiniCombatantsHtml(modalState.allyFighters || [], '', false);
  const soloEnMiniEl = document.getElementById('mSoloMiniEn');
  if (soloEnMiniEl) {
    soloEnMiniEl.innerHTML = modalState.enemyAllyFighter
      ? renderMiniCombatantsHtml([modalState.enemyAllyFighter], '', false)
      : '';
  }

  const setBtn = (id, txt, dis) => {
    const b = document.getElementById(id);
    if (b) { b.textContent = txt; b.disabled = dis; }
  };
  const hasUsableBatItem = play.me.bag.some(i => ['heal', 'food', 'smoke', 'spray', 'persuade', 'repair', 'armor'].includes(i.type));
  setBtn('mBtnAtk', `공격 (${hitP}%)`, modalState.busy);
  setBtn('mBtnDef', '방어', modalState.busy);
  setBtn('mBtnItem', '아이템', modalState.busy || !hasUsableBatItem);
  setBtn('mBtnPersuade', `설득 (${perP}%)`, modalState.busy);
  setBtn('mBtnGiveUp', '포기 (무기를 내려놓는다)', modalState.busy);
  setBtn('mBtnFlee', `도주 (${fleeP}%)`, modalState.busy);
}

async function mEnemyTurn(singleStep = true) {
  if (modalState.mode !== 'battle' || modalState.isMultiBattle) return;
  const isLover = play.gameMode === 'lover';

  const enNpcSt = getNpcState(modalState.enemyName);
  const npcWeakCond = enNpcSt && ['부상', '피로'].includes(enNpcSt.condition);
  const npcHitP = npcWeakCond ? 0.76 : 0.84;

  const aliveAllies = (modalState.allyFighters || []).filter(a => a && a.hp > 0);
  if (aliveAllies.length > 0 && modalState.enemyHp > 0 && Math.random() < 0.35) {
    await new Promise(r => setTimeout(r, 380));
    if (modalState.mode !== 'battle') return;
    const targetAlly = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
    if (Math.random() > npcHitP) {
      appendModalBattleLog(`${modalState.enemyName}이(가) ${isLover ? '연인' : '동료'} ${targetAlly.name}을(를) 노렸지만 빗나갔다!`);
      renderModalBattleHp();
      if (singleStep) {
        modalState.busy = false;
        renderModalBattleHp();
      }
      return;
    }
    const enWepPow = getNpcWeaponPower(modalState.enemyName);
    const dmg = rollWeaponDamage(enWepPow.atk || 3, getNpcStrBonus(modalState.enemyName));
    targetAlly.hp = Math.max(0, targetAlly.hp - dmg);
    const st = getNpcState(targetAlly.name);
    if (st) st.hp = targetAlly.hp;
    const pRow = play.players.find(p => p.name === targetAlly.name && p.alive);

    sfx.hurt();
    triggerBattleShake();
    appendModalBattleLog(`${modalState.enemyName}이(가) ${isLover ? '연인' : '동료'} ${targetAlly.name}을(를) '${enWepPow.weaponName}'(으)로 강타! (-${dmg}, 남은 HP ${targetAlly.hp}/${MAX_HP})`);

    if (targetAlly.hp === 0) {
      if (pRow) {
        pRow.hp = 0;
        pRow.alive = false;
        await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', pRow.id);
      }
      play.me.allies = (play.me.allies || []).filter(n => n !== targetAlly.name);
      if (play.me.selectedAlly === targetAlly.name) play.me.selectedAlly = play.me.allies[0] || null;
      const remCnt = Math.max(1, play.players.filter(pl => pl.alive).length);
      const deathNews = `[속보] ${targetAlly.name}이(가) ${modalState.enemyName}와(과)의 교전 중 사망했습니다. (생존 ${remCnt}명)`;
      sfx.deathAlert();
      setMarqueeAlert(`${targetAlly.name} 전사!! (생존 ${remCnt}명)`);
      appendModalBattleLog(`★ ${isLover ? '연인' : '동료'} ${targetAlly.name}이(가) 치명상을 입고 쓰러졌다!`);
      await appendGameLog(`[${fmtClock()}] ${deathNews}`, true);
      fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: deathNews, isSys: true, avatar: null });
      refreshGameUI();
    } else if (pRow) {
      await sb.from('room_players').update({ hp: targetAlly.hp }).eq('id', pRow.id);
    }
    renderModalBattleHp();
    if (singleStep) {
      modalState.busy = false;
      renderModalBattleHp();
    }
    return;
  }

  await new Promise(r => setTimeout(r, 380));
  if (modalState.mode !== 'battle') return;

  const c = getPickedChar();
  const myAliveCnt = 1 + (modalState.allyFighters || []).filter(a => a.hp > 0).length;
  const enAliveCnt = (modalState.enemyHp > 0 ? 1 : 0) + (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0 ? 1 : 0);
  const myOutnumberedDodge = (myAliveCnt === 1 && enAliveCnt >= 2) ? 0.05 : 0;
  const dodgeP = modalState.ambush ? 0 : Math.max(0.03, Math.min(0.45, ((c?.agi || 1) - 1) * 0.05 + myOutnumberedDodge));
  if (Math.random() < dodgeP) {
    sfx.flee();
    appendModalBattleLog(`${modalState.enemyName}의 공격을 재빨리 피했다!`);
    modalState.defending = false;
    if (singleStep) modalState.busy = false;
    renderModalBattleHp();
    return;
  }

  if (!modalState.ambush && Math.random() > npcHitP) {
    appendModalBattleLog(`${modalState.enemyName}의 공격이 빗나갔다!`);
    modalState.defending = false;
    if (singleStep) modalState.busy = false;
    renderModalBattleHp();
    return;
  }

  const enWep = getNpcWeaponPower(modalState.enemyName);
  let dmg = rollWeaponDamage(enWep.atk || 3, getNpcStrBonus(modalState.enemyName));
  if ((play.me.shield || 0) > 0) {
    play.me.shield--;
    dmg = Math.max(0, dmg - 2);
    appendModalBattleLog(`방어구가 충격을 흡수했다! (남은 보호 ${play.me.shield})`);
  }
  if (modalState.defending) {
    dmg = Math.max(0, Math.min(dmg - 2, Math.floor(dmg * 0.5)));
    appendModalBattleLog(`방어 자세로 피해를 줄였다! (피해 ${dmg})`);
  }
  modalState.defending = false;
  modalState.ambush = false;
  play.me.hp = Math.max(0, play.me.hp - dmg);
  sfx.hurt();
  triggerBattleShake();

  let statusTag = '';
  if (play.me.hp > 0 && dmg > 0 && enWep.statusEffect && Math.random() < (enWep.statusChance || 0) * 0.5) {
    if (addMyCondition(enWep.statusEffect)) {
      statusTag = ` [${enWep.statusEffect} 발생!]`;
    }
  }

  if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: play.me.hp > 0 }).eq('id', play.pid);
  appendModalBattleLog(`${modalState.enemyName}의 ${enWep.weaponName} 공격! HP -${dmg}${statusTag}`);
  renderModalBattleHp();

  if (play.me.hp === 0) {
    const batKillCause = `${modalState.enemyName}과의 전투`;
    play.deathReason = batKillCause;
    await new Promise(r => setTimeout(r, 420));
    closeCenterModal();
    await handleMeDead(batKillCause);
    return;
  }

  if (c && c.club === '검도부' && enWep.kind !== '원거리' && modalState.enemyHp > 0 && Math.random() < 0.25) {
    const counterDmg = 2 + Math.floor(((c.str || 1) - 1) * 0.4);
    modalState.enemyHp = Math.max(0, modalState.enemyHp - counterDmg);
    sfx.attack();
    triggerBattleShake();
    appendModalBattleLog(`[검도부 특기: 즉시 반격!] ${modalState.enemyName}에게 ${counterDmg} 반격 피해.`);
    if (modalState.enemyHp === 0) {
      const deadEnRow = play.players.find(p => String(p.id) === String(modalState.targetId));
      if (deadEnRow) { deadEnRow.alive = false; deadEnRow.hp = 0; }
      await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', modalState.targetId);
      play.killCount = (play.killCount || 0) + 1;
      if (Math.floor((play.minutes % 1440) / 60) < 6 || Math.floor((play.minutes % 1440) / 60) >= 18) play.nightKillCount = (play.nightKillCount || 0) + 1;
      if (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0) {
        swapSoloEnemyTarget(true);
      } else {
        await new Promise(r => setTimeout(r, 420));
        openLootModal(modalState.enemyName);
        return;
      }
    }
  }

  if (singleStep) {
    modalState.busy = false;
    renderModalBattleHp();
  }
}

async function broadcastMultiBattleStep(clash, logText, endSummary = '') {
  // Option B: 서버 RPC(room_battles)가 정본이므로 별도 p2p_evt를 중복 전송하지 않습니다.
  return;
}

async function mBattleCmd(cmd) {
  if (modalState.mode !== 'battle' || modalState.busy) return;
  battleTurnRemainSec = 15;

  if (cmd === 'next') {
    if (!modalState.isMultiBattle && !modalState.busy) {
      modalState.busy = true;
      renderModalBattleHp();
      modalState.turnIdx++;
      await advanceSpeedTurnsUntilMyTurn();
    }
    return;
  }

  if (cmd === 'item') {
    openBattleItemPicker();
    return;
  }

  // 멀티플레이: Supabase 서버 RPC(rpc_battle_action) 단일 권한 처리
  if (modalState.isMultiBattle && modalState.battleId && !play.isSolo) {
    if (modalState.rpcPending) return;
    const clash = activeZoneClashes[modalState.battleId];
    if (!clash || clash.ended) {
      closeCenterModal();
      return;
    }
    modalState.rpcPending = true;
    modalState.busy = true;
    renderMultiBattleUI();
    const c = getPickedChar();
    const myName = c?.name || '실험체';
    const hNow = Math.floor((play.minutes % 1440) / 60);
    const isNight = !(hNow >= 6 && hNow < 18);

    try {
      await syncMyCombatStateToDb();
      const res = await callServerRpc('rpc_battle_action', {
        p_battle_id: modalState.battleId,
        p_actor_id: String(play.pid || ''),
        p_cmd: cmd,
        p_target_id: modalState.targetId ? String(modalState.targetId) : null,
        p_extra: {
          isNight,
          day: play.day,
          sleepMinutes: play.nightSleepMinutes || 0,
          affinity: getAffinity(modalState.enemyName)
        }
      });

      modalState.rpcPending = false;
      if (!res || !res.ok) {
        if (res?.error) appendModalBattleLog(`※ ${res.error}`, false);
        if (res?.error && String(res.error).includes('이미 종료된 전투')) {
          closedBattleIds.add(modalState.battleId);
          closeCenterModal();
          await reconcileRoomStateFromServer();
          return;
        }
        if (res?.battle) await applyServerBattleUpdate(res.battle, true);
        else {
          renderMultiBattleUI();
          await reconcileRoomStateFromServer();
        }
        return;
      }

      if (cmd === 'atk') {
        if (play.me.weapon && play.me.weapon.name && play.me.weapon.name !== '맨손') {
          play.usedWeaponInCombat = true;
        }
        sfx.attack();
        triggerBattleShake();
        if (res.dura_used) {
          const duraRes = consumeEquippedWeaponDurability(c);
          if (duraRes.broke) {
            appendModalBattleLog(`'${duraRes.brokenName}'의 내구도가 다해 부서졌다! 맨손이 되었다.`);
            appendGameLog(`[${fmtClock()}] '${duraRes.brokenName}'의 내구도가 소진되어 파괴되었다.`, true);
          } else if (duraRes.dura != null) {
            appendModalBattleLog(`(${duraRes.name} 내구도 ${duraRes.dura}/${duraRes.maxDura})`, false);
          }
          await syncMyCombatStateToDb();
          refreshGameUI();
        }
      }

      if (res.battle) {
        // 도주 성공 시 전투원 배열에서 내가 빠졌는지 확인
        const stillIn = [...(res.battle.side_a || []), ...(res.battle.side_b || [])]
          .some(x => String(x.id) === String(play.pid) || x.name === myName);
        await applyServerBattleUpdate(res.battle, true);
        if (cmd === 'flee' && !stillIn) {
          play.fleeCount = (play.fleeCount || 0) + 1;
          sfx.flee();
          closedBattleIds.add(modalState.battleId);
          closeCenterModal();
          await appendGameLog(`[${fmtClock()}] 교전에서 도주에 성공했다.`);
        } else if (cmd === 'giveup' && play.me.alive) {
          play.deathReason = `${modalState.enemyName} 앞에서 저항 포기`;
          closeCenterModal();
          await handleMeDead(play.deathReason);
        }
      }
    } finally {
      modalState.rpcPending = false;
      if (modalState.mode === 'battle' && modalState.isMultiBattle) renderMultiBattleUI();
    }
    return;
  }

  modalState.busy = true;
  renderModalBattleHp();
  const c = getPickedChar();

  if (cmd === 'atk') {
    const hitP = getBattleHitProb(c);
    if (Math.random() > hitP) {
      appendModalBattleLog(`${c?.name || '실험체'}의 공격이 빗나갔다!`);
      modalState.turnIdx++;
      await advanceSpeedTurnsUntilMyTurn();
      return;
    }
    const eff = getEffectiveWeaponDamage(c);
    const dmg = eff.dmg;
    const wObj = play.me.weapon;
    const wName = wObj?.name || '맨손';
    if (wName !== '맨손') play.usedWeaponInCombat = true;

    const duraRes = consumeEquippedWeaponDurability(c);
    if (duraRes.broke) {
      appendModalBattleLog(`'${duraRes.brokenName}'의 내구도가 다해 부서졌다! 맨손이 되었다.`);
    } else if (duraRes.dura != null) {
      appendModalBattleLog(`(${duraRes.name} 내구도 ${duraRes.dura}/${duraRes.maxDura})`);
    }
    refreshGameUI();

    modalState.enemyHp = Math.max(0, modalState.enemyHp - dmg);
    sfx.attack();
    triggerBattleShake();

    let statusLog = '';
    if (modalState.enemyHp > 0 && wObj?.statusEffect && Math.random() < (wObj.statusChance || 0)) {
      const enSt = getNpcState(modalState.enemyName);
      if (enSt) enSt.condition = wObj.statusEffect;
      statusLog = ` [${wObj.statusEffect} 부여!]`;
    }

    appendModalBattleLog(`${c?.name || '실험체'}의 ${wName} 공격! ${modalState.enemyName}에게 ${dmg} 피해.${eff.clubAtkMsg || ''}${statusLog}`);
    renderModalBattleHp();

    if (modalState.enemyHp === 0) {
      const deadEnRow = play.players.find(p => String(p.id) === String(modalState.targetId));
      if (deadEnRow) { deadEnRow.alive = false; deadEnRow.hp = 0; }
      await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', modalState.targetId);
      play.killCount = (play.killCount || 0) + 1;
      if (Math.floor((play.minutes % 1440) / 60) < 6 || Math.floor((play.minutes % 1440) / 60) >= 18) play.nightKillCount = (play.nightKillCount || 0) + 1;
      if (wObj?.kind === '원거리') play.rangedKillCount = (play.rangedKillCount || 0) + 1;
      if (wObj?.statusEffect) play.statusKillCount = (play.statusKillCount || 0) + 1;
      if (play.me.hp < play.me.maxHp) play.counterKillCount = (play.counterKillCount || 0) + 1;
      if (modalState.ambush || modalState.fromProvoke) play.ambushWin = true;
      if (!wObj || wObj.name === '맨손') play.bareKillCount = (play.bareKillCount || 0) + 1;
      if (hasAnyCondition(['부상', '출혈'])) {
        play.sealedArmKill = true;
        triggerMidMatchTitleToast('sealed_right_arm');
      }
      play.killedNames = play.killedNames || [];
      if (modalState.enemyName && !play.killedNames.includes(modalState.enemyName)) {
        play.killedNames.push(modalState.enemyName);
        if ((play.formerAllyNames || []).includes(modalState.enemyName)) {
          play.killedFormerAlly = true;
          triggerMidMatchTitleToast('former_ally_kill');
        }
      }
      const killerName = c?.name || '실험체';
      const remCnt = Math.max(1, play.players.filter(p => p.alive).length);
      const killNews = `[속보] ${modalState.enemyName}이(가) ${killerName}에게 살해당했습니다. (생존 ${remCnt}명)`;
      sfx.deathAlert();
      setMarqueeAlert(`${modalState.enemyName} 사망!! (생존 ${remCnt}명)`);
      await appendGameLog(`[${fmtClock()}] ${killNews}`, true);
      fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: killNews, isSys: true, avatar: null });
      appendModalBattleLog(`${modalState.enemyName}이(가) 쓰러졌다!`);
      if (modalState.enemyAllyFighter && modalState.enemyAllyFighter.hp > 0) {
        modalState._wasOutnumberedSolo = (modalState.allyFighters || []).length === 0;
        swapSoloEnemyTarget(true);
        modalState.turnIdx++;
        await advanceSpeedTurnsUntilMyTurn();
        return;
      }
      if (modalState._wasOutnumberedSolo) {
        play.wonOutnumbered = true;
        modalState._wasOutnumberedSolo = false;
      }
      await new Promise(r => setTimeout(r, 420));
      openLootModal(modalState.enemyName);
      return;
    }
    modalState.turnIdx++;
    await advanceSpeedTurnsUntilMyTurn();
  } else if (cmd === 'def') {
    modalState.defending = true;
    appendModalBattleLog(`${c?.name || '실험체'}이(가) 방어 자세를 취했다.`);
    modalState.turnIdx++;
    await advanceSpeedTurnsUntilMyTurn();
  } else if (cmd === 'persuade') {
    const perP = getBattlePersuadeProb(c, modalState.enemyName, false);
    if (Math.random() < perP) {
      play.persuadeSuccessCount = (play.persuadeSuccessCount || 0) + 1;
      gainAffinityPoints(modalState.enemyName, 6);
      appendModalBattleLog(`설득 성공! 교전을 멈췄다.`);
      await new Promise(r => setTimeout(r, 420));
      closeCenterModal();
      await appendGameLog(`[${fmtClock()}] ${modalState.enemyName}을(를) 설득해 교전을 멈췄다.`);
      return;
    }
    appendModalBattleLog(`설득이 통하지 않았다.`);
    modalState.turnIdx++;
    await advanceSpeedTurnsUntilMyTurn();
  } else if (cmd === 'giveup') {
    const giveUpCause = `${modalState.enemyName} 앞에서 저항 포기`;
    play.deathReason = giveUpCause;
    await new Promise(r => setTimeout(r, 450));
    closeCenterModal();
    await handleMeDead(giveUpCause);
    return;
  } else if (cmd === 'flee') {
    const fleeP = getBattleFleeProb(c);
    if (Math.random() < fleeP) {
      play.fleeCount = (play.fleeCount || 0) + 1;
      sfx.flee();
      appendModalBattleLog(`도주에 성공했다!`);
      await new Promise(r => setTimeout(r, 380));
      closeCenterModal();
      await appendGameLog(`[${fmtClock()}] ${modalState.enemyName}에게서 도주했다.`);
      return;
    }
    appendModalBattleLog(`도주에 실패했다!`);
    modalState.turnIdx++;
    await advanceSpeedTurnsUntilMyTurn();
  }
}

function openBattleItemPicker() {
  const picker = document.getElementById('mBatItemPicker');
  if (!picker) return;
  const usable = play.me.bag
    .map((it, idx) => ({ it, idx }))
    .filter(x => ['heal', 'food', 'smoke', 'spray', 'persuade', 'repair', 'armor'].includes(x.it.type));

  if (!usable.length) {
    picker.style.display = 'block';
    picker.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;"><span>전투 중 사용할 수 있는 아이템이 없다.</span><button type="button" class="ref-mini-btn" onclick="closeBattleItemPicker()">닫기</button></div>`;
    return;
  }

  const btns = usable.map(({ it, idx }) => `
    <button type="button" class="modal-act-btn" style="text-align:left;padding:4px 7px;font-size:11px;display:flex;justify-content:space-between;" onclick="confirmUseBattleItem(${idx})">
      <span>${esc(it.name)} (${esc(getItemDesc(it) || it.type)})</span>
      <span>사용 ▶</span>
    </button>`).join('');

  picker.style.display = 'block';
  picker.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:bold;margin-bottom:4px;">
      <span>전투 중 사용할 아이템 선택</span>
      <button type="button" class="ref-mini-btn" onclick="closeBattleItemPicker()">취소</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:4px;max-height:110px;overflow-y:auto;">
      ${btns}
    </div>`;
}

function closeBattleItemPicker() {
  const picker = document.getElementById('mBatItemPicker');
  if (picker) { picker.style.display = 'none'; picker.innerHTML = ''; }
}

async function confirmUseBattleItem(bagIdx) {
  closeBattleItemPicker();
  if (modalState.mode !== 'battle' || modalState.busy) return;
  const it = play.me.bag[bagIdx];
  if (!it) return;

  modalState.busy = true;
  const usedName = it.name;
  const usedType = it.type;

  // 멀티플레이: 가방 소비 후 서버 RPC(rpc_battle_action, 'item')로 턴 진행
  if (modalState.isMultiBattle && modalState.battleId && !play.isSolo) {
    if (modalState.rpcPending) return;
    const clash = activeZoneClashes[modalState.battleId];
    if (!clash || clash.ended) { closeCenterModal(); return; }
    modalState.rpcPending = true;
    renderMultiBattleUI();

    try {
      if (usedType === 'smoke') {
        if (it.uses && it.uses > 1) {
          it.uses--;
          it.desc = `★ 보급 · 전투 중 사용 시 동료/연인과 함께 즉시 도주 성공 (${it.uses}회)`;
        } else {
          play.me.bag.splice(bagIdx, 1);
        }
        play.itemUseCount = (play.itemUseCount || 0) + 1;
        play.smokeUseCount = (play.smokeUseCount || 0) + 1;
        if (play.smokeUseCount >= 2) triggerMidMatchTitleToast('smoke_master');
        const myTeamAllies = (modalState.mySide === 'A' ? (clash.sideA || []) : (clash.sideB || []))
          .filter(x => x && (x.hp ?? 0) > 0 && String(x.id) !== String(play.pid) && (play.me.allies || []).includes(x.name))
          .map(x => x.name);
        await syncMyCombatStateToDb();
        const res = await callServerRpc('rpc_battle_action', {
          p_battle_id: modalState.battleId,
          p_actor_id: String(play.pid || ''),
          p_cmd: 'item',
          p_target_id: null,
          p_extra: {
            itemType: 'smoke',
            itemName: usedName,
            day: play.day,
            fleeWithTeam: true,
            allyNames: play.me.allies || []
          }
        });
        sfx.flee();
        closedBattleIds.add(modalState.battleId);
        if (res?.battle) await applyServerBattleUpdate(res.battle, false);
        closeCenterModal();
        const roleLblSm = play.gameMode === 'lover' ? '연인' : '동료';
        const teamTxt = myTeamAllies.length ? `${roleLblSm}(${myTeamAllies.join('·')})과(와) 함께 ` : '';
        await appendGameLog(`[${fmtClock()}] '${usedName}'을(를) 터뜨려 ${teamTxt}즉시 도주했다!`, true);
        return;
      }

      if (usedType === 'spray') {
        modalState.sprayBonus = 0.45;
        it.uses = (it.uses ?? 2) - 1;
        play.itemUseCount = (play.itemUseCount || 0) + 1;
        if (it.uses <= 0) play.me.bag.splice(bagIdx, 1);
        else it.desc = `전투 중 사용 시 도주 성공률 +45% (${it.uses}회)`;
        await syncMyCombatStateToDb();
        const res = await callServerRpc('rpc_battle_action', {
          p_battle_id: modalState.battleId,
          p_actor_id: String(play.pid || ''),
          p_cmd: 'item',
          p_target_id: null,
          p_extra: { itemType: 'spray', itemName: usedName, day: play.day }
        });
        if (res?.battle) await applyServerBattleUpdate(res.battle, true);
        return;
      }

      if (usedType === 'persuade') {
        modalState.persuadeBonus = 0.40;
        it.uses = (it.uses ?? 2) - 1;
        play.itemUseCount = (play.itemUseCount || 0) + 1;
        if (it.uses <= 0) play.me.bag.splice(bagIdx, 1);
        else it.desc = `전투 중 사용 시 설득 성공률 +40% (${it.uses}회)`;
        await syncMyCombatStateToDb();
        const res = await callServerRpc('rpc_battle_action', {
          p_battle_id: modalState.battleId,
          p_actor_id: String(play.pid || ''),
          p_cmd: 'item',
          p_target_id: null,
          p_extra: { itemType: 'persuade', itemName: usedName, day: play.day }
        });
        if (res?.battle) await applyServerBattleUpdate(res.battle, true);
        return;
      }

      await useBagItem(bagIdx);
      const res = await callServerRpc('rpc_battle_action', {
        p_battle_id: modalState.battleId,
        p_actor_id: String(play.pid || ''),
        p_cmd: 'item',
        p_target_id: null,
        p_extra: { itemType: usedType, itemName: usedName, day: play.day }
      });
      if (res?.battle) await applyServerBattleUpdate(res.battle, true);
    } finally {
      modalState.rpcPending = false;
      if (modalState.mode === 'battle' && modalState.isMultiBattle) renderMultiBattleUI();
    }
    return;
  }

  renderModalBattleHp();
  if (usedType === 'smoke') {
    const smName = it.name;
    if (it.uses && it.uses > 1) {
      it.uses--;
      it.desc = `★ 보급 · 전투 중 사용 시 동료/연인과 함께 즉시 도주 성공 (${it.uses}회)`;
    } else {
      play.me.bag.splice(bagIdx, 1);
    }
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    play.smokeUseCount = (play.smokeUseCount || 0) + 1;
    if (play.smokeUseCount >= 2) triggerMidMatchTitleToast('smoke_master');
    const aliveTeamNames = (modalState.allyFighters || []).filter(a => a && a.hp > 0).map(a => a.name);
    const roleLblSm = play.gameMode === 'lover' ? '연인' : '동료';
    const teamTxt = aliveTeamNames.length ? `${roleLblSm}(${aliveTeamNames.join('·')})과(와) 함께 ` : '';
    sfx.flee();
    appendModalBattleLog(`'${smName}'을(를) 터뜨려 ${teamTxt}즉시 도주했다!`);
    await new Promise(r => setTimeout(r, 380));
    closeCenterModal();
    return;
  }

  if (usedType === 'spray') {
    modalState.sprayBonus = 0.45;
    it.uses = (it.uses ?? 2) - 1;
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    if (it.uses <= 0) play.me.bag.splice(bagIdx, 1);
    else it.desc = `전투 중 사용 시 도주 성공률 +45% (${it.uses}회)`;
    appendModalBattleLog(`'${usedName}'을(를) 분사해 상대 시야를 가렸다! (도주 성공률 +45%)`);
    renderModalBattleHp();
    modalState.turnIdx++;
    await advanceSpeedTurnsUntilMyTurn();
    return;
  }

  if (usedType === 'persuade') {
    modalState.persuadeBonus = 0.40;
    it.uses = (it.uses ?? 2) - 1;
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    if (it.uses <= 0) play.me.bag.splice(bagIdx, 1);
    else it.desc = `전투 중 사용 시 설득 성공률 +40% (${it.uses}회)`;
    appendModalBattleLog(`'${usedName}'을(를) 내밀며 진심을 호소했다! (설득 성공률 +40%)`);
    renderModalBattleHp();
    modalState.turnIdx++;
    await advanceSpeedTurnsUntilMyTurn();
    return;
  }

  await useBagItem(bagIdx);
  appendModalBattleLog(`'${usedName}'을(를) 사용해 컨디션을 회복했다.`);
  renderModalBattleHp();
  modalState.turnIdx++;
  await advanceSpeedTurnsUntilMyTurn();
}

async function sendBattleChat() {
  const inp = document.getElementById('mBatChatIn');
  const c = getPickedChar();
  if (!inp || !c) return;
  const txt = inp.value.trim();
  if (!txt) return;
  inp.value = '';

  appendModalBattleLog(`[채팅] ${c.name}: ${txt}`, false);
  const z = play.me.zone || 'all';
  const zObj = ISLAND_ZONES.find(x => x.id === z);
  fullSessionChatLog.push({
    time: fmtClock(),
    zoneName: `${zObj ? zObj.name : '섬'}·교전`,
    sender: c.name,
    text: txt,
    isSys: false,
    avatar: play.me.avatar || null
  });
  addChatMessage(c.name, txt, play.me.avatar, false, z);

  if (play.code && !play.isSolo) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: c.name, zone: z, msg_type: 'normal', content: txt
    }]);
    if (modalState.isMultiBattle && modalState.battleId && activeGameMainChan) {
      try {
        await activeGameMainChan.send({
          type: 'broadcast',
          event: 'bat_chat',
          payload: { sender: c.name, battleId: modalState.battleId, text: txt }
        });
      } catch (e) {}
    }
  }
}

// =========================================================================
// 전리품 루팅
// =========================================================================
function openLootModal(enemyName) {
  stopBattleTurnTimer();
  const myName = getPickedChar()?.name;
  if (myName) inBattlePlayersSet.delete(myName);
  if (enemyName) inBattlePlayersSet.delete(enemyName);
  if (!play.isSolo) rebuildInBattleSetFromServerBattles();

  modalState.mode = 'loot';
  modalState.enemyName = enemyName;
  modalState.busy = false;
  modalState.lootTakeMax = (enemyName === '긴급 보급 상자') ? 99 : 2;
  modalState.lootTakenCount = 0;
  const st = getParticipantState(enemyName);
  const normalPool = LOOT_ITEMS.filter(x => x.type !== 'escape_part');
  modalState.lootItems = st.bag.length > 0
    ? st.bag.map(x => ensureItemUid({ ...x }))
    : [
        ensureItemUid({ ...normalPool[Math.floor(Math.random() * normalPool.length)] }),
        ensureItemUid({ ...normalPool[Math.floor(Math.random() * normalPool.length)] })
      ];
  modalState.lootOriginUids = new Set(modalState.lootItems.map(it => it.uid));
  if (!st.isHuman) st.bag = [];
  renderLootModal(enemyName);
}

function getLootTakenCount() {
  if (!modalState.lootOriginUids) return modalState.lootTakenCount || 0;
  return (play.me.bag || []).filter(it => it && modalState.lootOriginUids.has(it.uid)).length;
}

function renderLootModal(enemyName) {
  const fmtLootTag = (it) => {
    const duraStr = (it.type === 'weapon' && it.dura != null) ? ` · 내구 ${it.dura}/${it.maxDura}` : '';
    const sub = it.desc ? ` (${it.desc}${duraStr && !it.desc.includes('내구') ? duraStr : ''})` : duraStr;
    return `${it.name}${sub}`;
  };
  const takeMax = modalState.lootTakeMax ?? 2;
  const takenCnt = getLootTakenCount();
  modalState.lootTakenCount = takenCnt;
  const limitReached = takenCnt >= takeMax;
  const limitLabel = takeMax < 99 ? ` (최대 ${takeMax}개 · ${takenCnt}/${takeMax})` : '';

  const myHtml = play.me.bag.length
    ? play.me.bag.map((it, i) => {
        const isPickedLoot = modalState.lootOriginUids?.has(it.uid);
        const tagPrefix = isPickedLoot ? '[전리품] ' : '';
        return `<div class="loot-slot" onclick="moveItemBagToLoot(${i})"><span>${tagPrefix}${esc(fmtLootTag(it))}</span><span>→</span></div>`;
      }).join('')
    : `<div style="font-size:11px;color:#555;">비어 있음</div>`;
  const enHtml = modalState.lootItems.length
    ? modalState.lootItems.map((it, i) => {
        const isEnemyOrigin = modalState.lootOriginUids?.has(it.uid);
        const blocked = limitReached && isEnemyOrigin;
        return `<div class="loot-slot" style="${blocked ? 'opacity:0.45;cursor:not-allowed;' : ''}" onclick="takeLootItem(${i}, '${jsArg(enemyName)}')"><span>←</span><span>${esc(fmtLootTag(it))}</span></div>`;
      }).join('')
    : `<div style="font-size:11px;color:#555;">남은 물건 없음</div>`;

  openCenterModal(`
    <div class="modal-top-bar">전리품${limitLabel}</div>
    <div class="loot-2col">
      <div class="loot-pane">
        <div style="font-size:12px;font-weight:bold;margin-bottom:6px;">내 가방 (${play.me.bag.length}/${play.me.maxBag})</div>
        ${myHtml}
      </div>
      <div class="loot-pane">
        <div style="font-size:12px;font-weight:bold;margin-bottom:6px;">${esc(enemyName)}의 소지품</div>
        ${enHtml}
      </div>
    </div>
    ${limitReached ? `<div style="font-size:11px;color:#3d382d;text-align:center;margin-bottom:6px;">전리품은 최대 ${takeMax}개까지 챙길 수 있습니다. 내 가방의 [전리품]을 클릭하면 취소하고 다시 고를 수 있습니다.</div>` : ''}
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="finishLootAndCheckWin('${jsArg(enemyName)}')">다 챙겼다 · 자리를 떠난다</button>`);
}

function takeLootItem(idx, enemyName) {
  const takeMax = modalState.lootTakeMax ?? 2;
  const cand = modalState.lootItems[idx];
  if (!cand) return;
  const isEnemyOrigin = modalState.lootOriginUids?.has(cand.uid);
  if (isEnemyOrigin && getLootTakenCount() >= takeMax) return;
  if (play.me.bag.length >= play.me.maxBag) return;
  const it = modalState.lootItems.splice(idx, 1)[0];
  if (it) {
    play.me.bag.push(ensureItemUid(it));
    modalState.lootTakenCount = getLootTakenCount();
  }
  renderLootModal(enemyName);
}

function moveItemBagToLoot(idx) {
  const it = play.me.bag.splice(idx, 1)[0];
  if (it) {
    unequipWeaponIfRemoved(it);
    modalState.lootItems.push(it);
    modalState.lootTakenCount = getLootTakenCount();
  }
  renderLootModal(modalState.enemyName);
}

async function finishLootAndCheckWin(enemyName) {
  const finalTaken = getLootTakenCount();
  if (finalTaken > 0) {
    play.itemGainCount = (play.itemGainCount || 0) + finalTaken;
  }
  modalState.lootOriginUids = null;
  if (modalState.lootItems.length > 0) {
    if (!zoneDroppedItems[play.me.zone]) zoneDroppedItems[play.me.zone] = [];
    zoneDroppedItems[play.me.zone].push(...modalState.lootItems);
    modalState.lootItems = [];
  }
  closeCenterModal();
  await broadcastMyStateSync();
  await appendGameLog(`[${fmtClock()}] ${enemyName}과의 교전을 마치고 전리품을 정리했다.`, true);
  refreshGameUI();
}

// =========================================================================
// 시간, 탐색, 이동, 수면, 사망 처리
// =========================================================================
function fmtClock() {
  const h = Math.floor((play.minutes % 1440) / 60);
  const m = Math.floor(play.minutes % 60);
  const period = (h >= 6 && h < 18) ? '낮' : '밤';
  return `${play.day}일차 ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')} (${period})`;
}

function fmtCloseRemain() {
  const sec = Math.max(0, Math.ceil(play.closeSec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const leftZones = ISLAND_ZONES.length - play.banned.length;
  return `다음 폐쇄 ${String(m).padStart(2,'0')}분 ${String(s).padStart(2,'0')}초 (남은 구역 ${leftZones})`;
}

let marqueeAlertTimer = null;
function setMarqueeAlert(msg) {
  const box = document.getElementById('refMarqueeBox');
  const trk = document.getElementById('refMarqueeTrack');
  if (!box || !trk) return;
  box.classList.add('alert-mode');
  const unit = `★ ${msg} ★     `;
  const half = unit.repeat(4).trimEnd();
  trk.innerHTML = `<span>${esc(half)}</span><span>${esc(half)}</span>`;
  if (marqueeAlertTimer) clearTimeout(marqueeAlertTimer);
  marqueeAlertTimer = setTimeout(() => {
    box.classList.remove('alert-mode');
    const idleHalf = '■ 연인식 프로젝트 ■ 戀人式 ■ 연인식 프로젝트 ■ 戀人式 ■ 연인식 프로젝트 ■ 戀人式 ■ 연인식 프로젝트 ■ 戀人式';
    trk.innerHTML = `<span>${idleHalf}</span><span>${idleHalf}</span>`;
  }, 14000);
}

function triggerPhaseFlash(phase) {
  const el = document.getElementById('phaseFlash');
  if (!el) return;
  el.textContent = phase === 'night' ? '밤이 찾아왔다' : '아침이 밝았다';
  el.className = 'phase-flash ' + phase;
  setTimeout(() => { el.className = 'phase-flash'; }, 1100);
}

async function applyHourlyConditions() {
  if (!play.me.alive || play.finished) return;
  const m = play.me;
  m.hunger = Math.max(0, Math.round(m.hunger - 3));
  if (m.hunger < 30) {
    if (addMyCondition('굶주림')) {
      await appendGameLog(`[${fmtClock()}] 허기가 30 미만으로 떨어져 '굶주림' 상태가 되었다.`, true);
    }
  } else {
    removeMyCondition('굶주림');
  }

  if (hasCondition('출혈') || hasCondition('중독')) {
    const activeDot = ['출혈', '중독'].filter(x => hasCondition(x)).join('·');
    if (!play.isSolo && play.pid) {
      const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(play.pid), p_delta: -1, p_max_hp: MAX_HP });
      if (r && r.ok) m.hp = r.hp;
      else m.hp = Math.max(0, m.hp - 1);
    } else {
      m.hp = Math.max(0, m.hp - 1);
      if (play.pid) await sb.from('room_players').update({ hp: m.hp, alive: m.hp > 0 }).eq('id', play.pid);
    }
    await appendGameLog(`[${fmtClock()}] ${activeDot} 영향으로 HP -1 (HP ${m.hp}/${m.maxHp})`, true);
    if (m.hp === 0) {
      play.deathReason = activeDot;
      await handleMeDead(activeDot);
    }
  } else if (m.hunger === 0) {
    if (!play.isSolo && play.pid) {
      const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(play.pid), p_delta: -2, p_max_hp: MAX_HP });
      if (r && r.ok) m.hp = r.hp;
      else m.hp = Math.max(0, m.hp - 2);
    } else {
      m.hp = Math.max(0, m.hp - 2);
      if (play.pid) await sb.from('room_players').update({ hp: m.hp, alive: m.hp > 0 }).eq('id', play.pid);
    }
    await appendGameLog(`[${fmtClock()}] 극심한 허기로 HP -2 (HP ${m.hp}/${m.maxHp})`, true);
    if (m.hp === 0) {
      play.deathReason = '아사';
      await handleMeDead('아사');
    }
  }

  await broadcastMyStateSync();

  if (play.host || play.isSolo) {
    for (const p of play.players.filter(x => x.is_npc && x.alive)) {
      const st = getNpcState(p.name);
      st.hunger = Math.max(0, st.hunger - 3);
      if (st.hunger < 35) {
        const fIdx = st.bag.findIndex(i => i.type === 'food');
        if (fIdx >= 0) {
          const eaten = st.bag.splice(fIdx, 1)[0];
          st.hunger = Math.min(100, st.hunger + (eaten.val || 25));
        }
      }
      if ((p.hp ?? MAX_HP) <= 12) {
        const hIdx = st.bag.findIndex(i => i.type === 'heal');
        if (hIdx >= 0) {
          const med = st.bag.splice(hIdx, 1)[0];
          const healV = med.val || 5;
          if (!play.isSolo) {
            const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(p.id), p_delta: healV, p_max_hp: MAX_HP });
            if (r && r.ok) p.hp = r.hp;
          } else {
            p.hp = Math.min(MAX_HP, (p.hp ?? MAX_HP) + healV);
            await sb.from('room_players').update({ hp: p.hp }).eq('id', p.id);
          }
          st.hp = p.hp;
        }
      }
    }
  }
}

async function evacuateNpcsFromWarnZones(warnIds) {
  if (!Array.isArray(warnIds) || !warnIds.length) return;
  const safeZones = ISLAND_ZONES
    .filter(z => !play.banned.includes(z.id) && !warnIds.includes(z.id))
    .map(z => z.id);
  if (!safeZones.length) return;

  if (!play.isSolo && play.code) {
    await callServerRpc('rpc_evacuate_npcs_from_warn', {
      p_room_code: play.code,
      p_warn_zones: warnIds,
      p_zone_edges: getZoneEdgesMap(),
      p_safe_zones: safeZones,
      p_evac_prob: 0.85,
      p_npc_pairs: npcAlliances || []
    });
    return;
  }

  // 솔로 모드 NPC 스마트 대피 (85% 확률로 인접 안전 구역 우선 이동)
  const warnSet = new Set(warnIds);
  const safeSet = new Set(safeZones);
  const aliveNpcs = play.players.filter(p => p.is_npc && p.alive && warnSet.has(p.zone));
  for (const npc of aliveNpcs) {
    if ((play.me.allies || []).includes(npc.name) || inBattlePlayersSet.has(npc.name)) continue;
    if (Math.random() < 0.85) {
      const zObj = ISLAND_ZONES.find(z => z.id === npc.zone);
      const adjSafe = (zObj?.edges || []).filter(id => safeSet.has(id));
      const dest = adjSafe.length
        ? adjSafe[Math.floor(Math.random() * adjSafe.length)]
        : safeZones[Math.floor(Math.random() * safeZones.length)];
      npc.zone = dest;
      await sb.from('room_players').update({ zone: dest }).eq('id', npc.id);

      const pairNpcName = getNpcAllyPairName(npc.name);
      if (pairNpcName) {
        const pairRow = play.players.find(p => p.name === pairNpcName && p.is_npc && p.alive && !(play.me.allies || []).includes(p.name) && !inBattlePlayersSet.has(p.name));
        if (pairRow) {
          pairRow.zone = dest;
          await sb.from('room_players').update({ zone: dest }).eq('id', pairRow.id);
        }
      }
    }
  }
}

function pickSupplyCratePair() {
  const gearPool = SUPPLY_CRATE_ITEMS.filter(i => i.type === 'weapon' || i.type === 'armor');
  const utilPool = SUPPLY_CRATE_ITEMS.filter(i => i.type !== 'weapon' && i.type !== 'armor');
  const g = gearPool[Math.floor(Math.random() * gearPool.length)];
  const u = utilPool[Math.floor(Math.random() * utilPool.length)];
  return [ensureItemUid({ ...g }), ensureItemUid({ ...u })];
}

async function triggerDay2NightSupplyDrop() {
  if (day2SupplyTriggered || play.finished) return;
  if (!play.isSolo && !play.host) return;
  const openSafe = ISLAND_ZONES.filter(z => !play.banned.includes(z.id) && !play.nextBanned.includes(z.id));
  const pool = openSafe.length > 0 ? openSafe : ISLAND_ZONES.filter(z => !play.banned.includes(z.id));
  if (!pool.length) return;

  day2SupplyTriggered = true;
  const targetZone = pool[Math.floor(Math.random() * pool.length)];
  const items = pickSupplyCratePair();

  if (!play.isSolo && play.code) {
    const res = await callServerRpc('rpc_spawn_supply_drop', {
      p_room_code: play.code,
      p_zone: targetZone.id,
      p_zone_name: targetZone.name,
      p_day_num: play.day,
      p_items: items
    });
    if (res && res.drop) {
      activeSupplyDrop = res.drop;
      sfx.beep();
      setMarqueeAlert(`【긴급 보급 투하】 ${targetZone.name} 구역에 보급 상자가 떨어졌습니다!`);
      if (Math.floor(play.closeSec) % 2 === 0) checkMidMatchTitleToasts();
      refreshGameUI();
      drawIslandMap();
    }
    return;
  }

  activeSupplyDrop = {
    id: `sup_solo_d${play.day}`,
    room_code: play.code || 'SOLO',
    zone: targetZone.id,
    zone_name: targetZone.name,
    day_num: play.day,
    items,
    claimed_by: null
  };
  const dropNews = `[속보] 【긴급 보급 투하】 ${targetZone.name} 구역에 긴급 보급 상자가 투하되었습니다! (선착순 1회 개봉)`;
  sfx.beep();
  setMarqueeAlert(`【긴급 보급 투하】 ${targetZone.name} 구역에 보급 상자 투하!`);
  await appendGameLog(`[${fmtClock()}] ${dropNews}`, true);
  fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: dropNews, isSys: true, avatar: null });
  refreshGameUI();
  drawIslandMap();
}

async function claimActiveSupplyDrop() {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  if (!activeSupplyDrop || activeSupplyDrop.claimed_by || activeSupplyDrop.zone !== play.me.zone) return;
  const c = getPickedChar();
  const myName = c?.name || '실험체';
  let grantedItems = [];

  if (!play.isSolo && play.code) {
    const res = await callServerRpc('rpc_claim_supply_drop', {
      p_drop_id: activeSupplyDrop.id,
      p_claimer_name: myName
    });
    if (!res || !res.ok) {
      if (res?.drop) activeSupplyDrop = res.drop;
      await appendGameLog(`[${fmtClock()}] ${res?.error || '이미 다른 참가자가 보급 상자를 챙겼다.'}`, true);
      if (Math.floor(play.closeSec) % 2 === 0) checkMidMatchTitleToasts();
      refreshGameUI();
      drawIslandMap();
      return;
    }
    activeSupplyDrop = res.drop || { ...activeSupplyDrop, claimed_by: myName };
    grantedItems = Array.isArray(res.items) ? res.items.map(it => ensureItemUid({ ...it })) : [];
  } else {
    activeSupplyDrop.claimed_by = myName;
    grantedItems = (activeSupplyDrop.items || []).map(it => ensureItemUid({ ...it }));
    const claimNews = `[속보] 【긴급 보급 회수】 ${myName}이(가) ${activeSupplyDrop.zone_name} 구역의 긴급 보급 상자를 개봉했습니다!`;
    await appendGameLog(`[${fmtClock()}] ${claimNews}`, true);
    fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: claimNews, isSys: true, avatar: null });
  }

  play.supplyClaimed = true;
  sfx.loot();
  const takenNames = [];
  const overflow = [];
  grantedItems.forEach(it => {
    if (play.me.bag.length < play.me.maxBag) {
      play.me.bag.push(it);
      play.itemGainCount = (play.itemGainCount || 0) + 1;
      takenNames.push(it.name);
    } else {
      overflow.push(it);
    }
  });

  if (takenNames.length) {
    await appendGameLog(`[${fmtClock()}] 【긴급 보급 획득】 ${takenNames.join(', ')}을(를) 챙겼다!`, true);
  }
  await broadcastMyStateSync();
  refreshGameUI();
  drawIslandMap();

  if (overflow.length) {
    modalState.mode = 'loot';
    modalState.enemyName = '긴급 보급 상자';
    modalState.lootTakeMax = 99;
    modalState.lootTakenCount = 0;
    modalState.lootItems = overflow;
    renderLootModal('긴급 보급 상자');
  }
}

function startGameLoops() {
  if (play.tickTimer) clearInterval(play.tickTimer);
  if (networkSyncWatchdog) clearInterval(networkSyncWatchdog);

  let tickBusy = false;
  play.tickTimer = setInterval(async () => {
    if (play.paused || play.finished || tickBusy) return;
    tickBusy = true;
    try {
      const cfg = getScaledTimingConfig(play.isSolo ? 35 : (play.durationMin || 35));
      const mult = play.isSolo ? play.speed : 1;
      const minDelta = cfg.gameMinPerRealSec * mult;
      play.minutes += minDelta;
      play.hourTickCarry += minDelta;
      while (play.minutes >= 1440) {
        play.minutes -= 1440;
        play.day++;
      }
      while (play.hourTickCarry >= 60) {
        play.hourTickCarry -= 60;
        await applyHourlyConditions();
        if (play.finished) return;
      }

      const h = Math.floor((play.minutes % 1440) / 60);
      const curPhase = (h >= 6 && h < 18) ? 'day' : 'night';

      if (isSleepingNow && play.me.alive) {
        play.totalSleepTicks = (play.totalSleepTicks || 0) + 1;
        if (curPhase === 'night') {
          play.nightSleepMinutes = Math.min(180, (play.nightSleepMinutes || 0) + minDelta);
        }
        sleepHealCarry += minDelta;
        if (sleepHealCarry >= 60) {
          sleepHealCarry -= 60;
          if (play.me.hp < play.me.maxHp) {
            if (!play.isSolo && play.pid) {
              const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(play.pid), p_delta: 1, p_max_hp: MAX_HP });
              if (r && r.ok) play.me.hp = r.hp;
              else play.me.hp = Math.min(play.me.maxHp, play.me.hp + 1);
            } else {
              play.me.hp = Math.min(play.me.maxHp, play.me.hp + 1);
              if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
            }
          }
          if (play.nightSleepMinutes >= 180) removeMyCondition('피로');
          await broadcastMyStateSync();
        }

        // 야간 수면 중 기습 판정 (불침번 서주는 동료/연인이 있으면 완벽 방어!)
        if (curPhase === 'night' && play.day >= 2 && !modalState.mode && Math.random() < 0.012) {
          const raiders = play.players.filter(p => p.is_npc && p.alive && p.zone === play.me.zone && !(play.me.allies || []).includes(p.name) && !inBattlePlayersSet.has(p.name));
          if (raiders.length > 0) {
            const raider = raiders[Math.floor(Math.random() * raiders.length)];
            if (watchOvernight && guardState.myGuard) {
              play.nightGuardBlocked = true;
              const myNmForGuard = getPickedChar()?.name || '동료';
              await appendGameLog(`[${fmtClock()}] 【불침번 경계】 ${guardState.myGuard}이(가) 잠든 사이 접근하던 ${raider.name}을(를) 쫓아냈다!`, true);
              if (!play.isSolo && play.code && isHumanPlayerName(guardState.myGuard)) {
                await sb.from('room_messages').insert([{
                  room_code: play.code,
                  sender: myNmForGuard,
                  zone: play.me.zone,
                  msg_type: 'p2p_evt',
                  content: JSON.stringify({
                    kind: 'guard_repelled',
                    to: guardState.myGuard,
                    sleeper: myNmForGuard,
                    raider: raider.name,
                    isLover: play.gameMode === 'lover'
                  })
                }]);
              }
            } else {
              isSleepingNow = false;
              await appendGameLog(`[${fmtClock()}] 【야간 기습】 잠든 사이 ${raider.name}이(가) 덮쳐왔다!`, true);
              await startBattleModal(raider.id, { ambush: true });
            }
          }
        }
      }

      if (play.me.alive) {
        if (play.me.hp <= 3) play.hitLowHp3 = true;
        if (typeof play._prevHpForDmg === 'number' && play.me.hp < play._prevHpForDmg) {
          play.totalDamageTaken = (play.totalDamageTaken || 0) + (play._prevHpForDmg - play.me.hp);
        }
        play._prevHpForDmg = play.me.hp;
        if (play.me.zone) {
          play.visitedZones = play.visitedZones || [];
          if (!play.visitedZones.includes(play.me.zone)) {
            play.visitedZones.push(play.me.zone);
            if (play.visitedZones.length >= 12) triggerMidMatchTitleToast('tourist_12');
          }
        }
        play.formerAllyNames = play.formerAllyNames || [];
        (play.me.allies || []).forEach(nm => { if (!play.formerAllyNames.includes(nm)) play.formerAllyNames.push(nm); });
        play._seenItemUids = play._seenItemUids || {};
        play.uniqueWeaponsObtained = play.uniqueWeaponsObtained || [];
        (play.me.bag || []).forEach(it => {
          if (!it) return;
          const k = it.uid || `${it.name}_${it.type}`;
          if (!play._seenItemUids[k]) {
            play._seenItemUids[k] = true;
            if (it.type === 'weapon' && !play.uniqueWeaponsObtained.includes(it.name)) {
              play.uniqueWeaponsObtained.push(it.name);
              if (play.uniqueWeaponsObtained.length >= 6) triggerMidMatchTitleToast('weapon_collector');
            }
            if (it.rare || (it.name && it.name.startsWith('★'))) {
              play.rareFoundCount = (play.rareFoundCount || 0) + 1;
              if (play.rareFoundCount >= 4) triggerMidMatchTitleToast('treasure_hunter_4');
            }
          }
        });
        if (isSleepingNow) {
          play.totalSleepMinutesAll = (play.totalSleepMinutesAll || 0) + minDelta;
          if (play.totalSleepMinutesAll >= 720) triggerMidMatchTitleToast('sleepyhead');
        }
        if (hasAnyCondition(['굶주림'])) {
          play.starvingMinutesAll = (play.starvingMinutesAll || 0) + minDelta;
        }
        if (play.day === 1 && curPhase === 'night' && (play.me.bag || []).some(i => i?.name === '손전등')) {
          play.hadFlashlightInNight1 = true;
        }
        if (play.day >= 2 && curPhase === 'day') play.reachedDay2Dawn = true;
        if (play.day >= 3 && curPhase === 'day') play.reachedDay3Dawn = true;
        if (play.day >= 4 && curPhase === 'day') play.reachedDay4Dawn = true;
      }
      if (play.me.alive && (play.day >= 3 || (play.day === 2 && curPhase === 'night')) && (play.me.allies || []).length > 0) {
        play.reachedDay2NightWithAlly = true;
      }

      // NPC 야간 수면 진행 (일반 NPC는 높은 확률로 3시간 채워 수면 · 동료 NPC는 유저가 직접 재우고 깨워 관리)
      if (curPhase === 'night') {
        for (const npc of (play.players || []).filter(p => p.is_npc && p.alive)) {
          const st = getNpcState(npc.name);
          if (!st) continue;
          const isAllyNpc = isAnyHumanAlly(npc.name);
          if (st.sleeping) {
            st.sleepMinutes = (st.sleepMinutes || 0) + minDelta;
            if (st.sleepMinutes >= 180) {
              if (st.condition === '피로') st.condition = '양호';
              if (!isAllyNpc) st.sleeping = false;
            }
          } else if (!isAllyNpc && !inBattlePlayersSet.has(npc.name) && (st.sleepMinutes || 0) < 180) {
            // 일반 NPC는 밤에 매우 높은 확률로 잠들어 3시간 수면을 채움
            if (Math.random() < 0.045) {
              st.sleeping = true;
            }
          }
        }
      }

      if (curPhase !== lastDayPhase) {
        const prevPhase = lastDayPhase;
        lastDayPhase = curPhase;
        triggerPhaseFlash(curPhase);
        bgm.setMode(curPhase);
        if (curPhase === 'night') {
          play.nightSleepMinutes = 0;
          for (const npc of (play.players || []).filter(p => p.is_npc && p.alive)) {
            const st = getNpcState(npc.name);
            if (st) st.sleepMinutes = 0;
          }
          await appendGameLog(`[${fmtClock()}] 밤이 찾아왔다. 아침이 오기 전까지 3시간 수면이 필요하다.`, true);
          if (play.day >= 2 && !day2SupplyTriggered) {
            await triggerDay2NightSupplyDrop();
          }
        } else if (curPhase === 'day' && prevPhase === 'night') {
          if (play.me.alive) {
            if (play.nightSleepMinutes < 180) {
              addMyCondition('피로');
              await appendGameLog(`[${fmtClock()}] 밤 수면 3시간을 채우지 못해 '피로' 상태가 되었다!`, true);
            } else {
              removeMyCondition('피로');
              await appendGameLog(`[${fmtClock()}] 밤 3시간 수면을 채워 '피로'가 풀렸다.`, true);
            }
            await broadcastMyStateSync();
          }
          const roleLblDawn = play.gameMode === 'lover' ? '연인' : '동료';
          for (const npc of (play.players || []).filter(p => p.is_npc && p.alive)) {
            const st = getNpcState(npc.name);
            if (!st) continue;
            if ((st.sleepMinutes || 0) < 180) {
              st.condition = '피로';
              if ((play.me.allies || []).includes(npc.name)) {
                await appendGameLog(`[${fmtClock()}] ${roleLblDawn} ${npc.name}이(가) 밤 수면 3시간을 채우지 못해 '피로' 상태가 되었다!`, true);
              }
            } else if (st.condition === '피로') {
              st.condition = '양호';
            }
            st.sleeping = false;
          }
          watchOvernight = false;
          guardState = { myGuard: null, guardingFor: null };
          isSleepingNow = false;
          sleepHealCarry = 0;
          await appendGameLog(`[${fmtClock()}] 날이 밝았다.`, true);
        }
      }

      if (play.day >= 2 && curPhase === 'night' && !day2SupplyTriggered) {
        await triggerDay2NightSupplyDrop();
      }

      play.closeSec -= (play.isSolo ? play.speed : 1);

      // time_sync는 DB INSERT 대신 경량 Realtime Broadcast 사용
      if (play.host && !play.isSolo && activeGameMainChan && Math.floor(play.closeSec) % 3 === 0) {
        try {
          activeGameMainChan.send({
            type: 'broadcast',
            event: 'time_sync',
            payload: {
              day: play.day,
              minutes: play.minutes,
              closeSec: play.closeSec,
              nextBanned: play.nextBanned,
              banned: play.banned,
              durationMin: play.durationMin
            }
          });
        } catch (e) {}
      }

      if (play.host && play.closeSec <= cfg.closeWarnSec && play.nextBanned.length === 0) {
        const openAll = ISLAND_ZONES.filter(z => !play.banned.includes(z.id));
        if (openAll.length > CLOSE_PER_STEP) {
          const pickedIds = [...openAll].sort(() => Math.random() - 0.5).slice(0, CLOSE_PER_STEP).map(z => z.id);
          play.nextBanned = pickedIds;
          const warnNames = play.nextBanned.map(id => ISLAND_ZONES.find(z => z.id === id)?.name).filter(Boolean);
          if (warnNames.length) {
            const alertMsg = `잠시 후 ${warnNames.join(', ')} 구역 폐쇄 예정!`;
            sfx.beep();
            setMarqueeAlert(alertMsg);
            await appendGameLog(`[${fmtClock()}] 【경고】 ${alertMsg}`, true);
            if (!play.isSolo) {
              await sb.from('room_messages').insert([{
                room_code: play.code,
                sender: 'SYS',
                zone: 'all',
                msg_type: 'close_warn',
                content: JSON.stringify({ nextBanned: play.nextBanned, alertMsg })
              }]);
            }
            // 폭발 예고 구역의 NPC들이 높은 확률(85%)로 안전 구역으로 스마트 대피!
            const evacKey = play.nextBanned.slice().sort().join(',');
            if (lastWarnEvacuatedKey !== evacKey) {
              lastWarnEvacuatedKey = evacKey;
              await evacuateNpcsFromWarnZones(play.nextBanned);
            }
          }
        }
      }

      if (play.host && play.closeSec <= 0) {
        await triggerZoneClosure();
        play.closeSec = cfg.closeCycleSec;
      }

      if (play.me.alive) {
        const myNameNow = getPickedChar()?.name || '';
        for (const aName of (play.me.allies || [])) {
          const allyRow = play.players.find(p => p.name === aName && p.alive);
          if (!allyRow) continue;
          if (allyRow.is_npc) {
            if (allyRow.zone !== play.me.zone && !inBattlePlayersSet.has(allyRow.name)) {
              allyRow.zone = play.me.zone;
              await sb.from('room_players').update({ zone: play.me.zone }).eq('id', allyRow.id);
            }
            // 동료/연인 NPC 주기적 파밍 (수면·교전·이동·불침번 중 제외 · 50초 쿨다운으로 1개씩 · 최대 5개까지 파밍 / 주머니 8칸)
            const aSt = getNpcState(allyRow.name);
            const isOnWatchDuty = guardState.myGuard === allyRow.name && (watchOvernight || isSleepingNow);
            const farmNowMs = Date.now();
            if (aSt && !aSt.sleeping && !isOnWatchDuty && !inBattlePlayersSet.has(allyRow.name) && play.actionKind !== 'move') {
              const allyBag = Array.isArray(aSt.bag) ? aSt.bag : (aSt.bag = []);
              const hasLight = allyBag.some(i => i?.name === '손전등') || (play.me.bag || []).some(i => i?.name === '손전등');
              const allyFarmProb = curPhase === 'day' ? 0.04 : (hasLight ? 0.015 : 0.006);
              const cdReady = (farmNowMs - (aSt.lastFarmAt || 0)) >= 50000;
              if (allyBag.length < 5 && cdReady && Math.random() < allyFarmProb) {
                const picked = pickNpcFarmItem(allyRow.zone || play.me.zone);
                if (picked) {
                  aSt.lastFarmAt = farmNowMs;
                  allyBag.push(picked);
                  const equipMsg = (picked.type === 'weapon' || picked.type === 'armor')
                    ? await equipGiftedItemOnNpc(allyRow.name, picked)
                    : null;
                  const roleLbl = play.gameMode === 'lover' ? '연인' : '동료';
                  await appendGameLog(`[${fmtClock()}] ${roleLbl} ${allyRow.name}이(가) 주변을 탐색해 '${picked.name}'을(를) 챙겼다. (${allyBag.length}/8)`, true);
                  if (equipMsg) await appendGameLog(`[${fmtClock()}] ${equipMsg}`, true);
                }
              }

              // 허기가 낮으면(45 이하) 동료/연인 NPC가 보유 식량을 반으로 나눠먹기 제안·공유 (60초 쿨다운)
              const canInteractMe = !isSleepingNow && !modalState.mode && !inBattlePlayersSet.has(myNameNow);
              const isInfectedMe = play.gameMode === 'infection' && typeof infectionState !== 'undefined' && infectionState?.myRole === 'infected';
              if (canInteractMe && !isInfectedMe && play.me.hunger <= 45 && (farmNowMs - (aSt.lastShareAt || 0)) >= 60000) {
                const shareFoodIdx = allyBag.findIndex(i => i && i.type === 'food');
                if (shareFoodIdx >= 0 && Math.random() < 0.08) {
                  const sFood = allyBag.splice(shareFoodIdx, 1)[0];
                  aSt.lastShareAt = farmNowMs;
                  const halfVal = Math.max(8, Math.floor((sFood.val || 24) / 2));
                  play.me.hunger = Math.min(100, play.me.hunger + halfVal);
                  aSt.hunger = Math.min(100, (aSt.hunger ?? 80) + halfVal);
                  if (play.me.hunger >= 30) removeMyCondition('굶주림');
                  const roleLbl = play.gameMode === 'lover' ? '연인' : '동료';
                  await appendGameLog(`[${fmtClock()}] 【나눠먹기】 ${roleLbl} ${allyRow.name}이(가) 배고파 보이는 당신과 '${sFood.name}'을(를) 나눠 먹었다! (허기 +${halfVal})`, true);
                  pushDialogueToChat(allyRow.name, '배고프지? 이거 반씩 나눠 먹자.', { zone: play.me.zone, broadcast: true });
                  await broadcastMyStateSync();
                }
              }

              // 호감도가 높으면(♥3 이상) 동료/연인 NPC가 여유 소지품을 선물 (90초 쿨다운, 본인 무기 1개는 유지)
              const allyHearts = getAffinity(allyRow.name);
              if (canInteractMe && allyHearts >= 3 && (play.me.bag || []).length < play.me.maxBag && (farmNowMs - (aSt.lastGiftAt || 0)) >= 90000) {
                const wepCnt = allyBag.filter(i => i && i.type === 'weapon').length;
                const giftIdx = allyBag.findIndex(i => i && (i.type !== 'weapon' || wepCnt > 1));
                const giftProb = allyHearts >= 5 ? 0.04 : (allyHearts >= 4 ? 0.03 : 0.02);
                if (giftIdx >= 0 && Math.random() < giftProb) {
                  const gifted = allyBag.splice(giftIdx, 1)[0];
                  aSt.lastGiftAt = farmNowMs;
                  play.me.bag.push(ensureItemUid({ ...gifted }));
                  play.itemGainCount = (play.itemGainCount || 0) + 1;
                  const roleLbl = play.gameMode === 'lover' ? '연인' : '동료';
                  await appendGameLog(`[${fmtClock()}] 【선물】 ${roleLbl} ${allyRow.name}이(가) '${gifted.name}'을(를) 챙겨 당신에게 건네주었다!`, true);
                  pushDialogueToChat(allyRow.name, `이거 필요할 것 같아서 챙겨뒀어. 받아 줘.`, { zone: play.me.zone, broadcast: true });
                  await broadcastMyStateSync();
                }
              }
            }
          } else if (!play.isSolo && allyRow.zone && allyRow.zone !== play.me.zone) {
            // 인간 동료가 통신 지연 등으로 떨어졌을 때 양쪽이 대기 중이면 자동 합류 (동료는 항상 같은 구역 유지)
            const allyState = humanStateMap[aName] || {};
            const bothIdle = !play.actionKind && !allyState.actionKind
              && !pendingGroupMove && !pendingIncomingMoveReq
              && modalState.mode !== 'battle' && !inBattlePlayersSet.has(aName) && !inBattlePlayersSet.has(myNameNow);
            if (bothIdle && !play.banned.includes(allyRow.zone)) {
              if (!allyDriftSinceTs[aName]) allyDriftSinceTs[aName] = Date.now();
              if (Date.now() - allyDriftSinceTs[aName] >= 8000 && myNameNow > aName) {
                allyDriftSinceTs[aName] = 0;
                play.me.zone = allyRow.zone;
                if (play.pid) {
                  await sb.from('room_players').update({ zone: play.me.zone }).eq('id', play.pid);
                }
                for (const subAlly of (play.me.allies || [])) {
                  const subNpc = play.players.find(p => p.name === subAlly && p.alive && p.is_npc);
                  if (subNpc && subNpc.zone !== play.me.zone) {
                    subNpc.zone = play.me.zone;
                    await sb.from('room_players').update({ zone: play.me.zone }).eq('id', subNpc.id);
                  }
                }
                const zNm = ISLAND_ZONES.find(z => z.id === play.me.zone)?.name || play.me.zone;
                await broadcastMyStateSync();
                await appendGameLog(`[${fmtClock()}] 【동료 합류】 떨어져 있던 ${play.gameMode === 'lover' ? '연인' : '동료'} ${aName}의 위치(${zNm})로 자동 합류했습니다.`, true);
                applyChatVisibilityFilter();
                refreshGameUI();
                drawIslandMap();
              }
            } else {
              allyDriftSinceTs[aName] = 0;
            }
          } else {
            allyDriftSinceTs[aName] = 0;
          }
        }
      }

      if (play.host) {
        // 안전 구역 우선 (폐쇄 예정 구역도 가급적 피해서 이동)
        const strictlySafe = ISLAND_ZONES.filter(z => !play.banned.includes(z.id) && !play.nextBanned.includes(z.id));
        const safe = strictlySafe.length > 0 ? strictlySafe : ISLAND_ZONES.filter(z => !play.banned.includes(z.id));
        const aliveNpcs = play.players.filter(p => p.is_npc && p.alive);
        const lateGame = safe.length <= 10;

        // 폐쇄 예정 구역에 남은 NPC가 있으면 추가 대피 기회 부여 (모든 유저 동료 제외!)
        const warnNpcs = play.nextBanned.length
          ? aliveNpcs.filter(n => play.nextBanned.includes(n.zone) && !isAnyHumanAlly(n.name) && !inBattlePlayersSet.has(n.name))
          : [];
        if (warnNpcs.length && safe.length > 0 && Math.random() < 0.45) {
          const fleeingNpc = warnNpcs[Math.floor(Math.random() * warnNpcs.length)];
          const zObj = ISLAND_ZONES.find(z => z.id === fleeingNpc.zone);
          const adjSafe = (zObj?.edges || []).filter(eid => safe.some(sz => sz.id === eid));
          const dest = adjSafe.length
            ? adjSafe[Math.floor(Math.random() * adjSafe.length)]
            : safe[Math.floor(Math.random() * safe.length)].id;
          fleeingNpc.zone = dest;
          if (!play.isSolo) await sb.from('room_players').update({ zone: dest }).eq('id', fleeingNpc.id);
          const fleeingPairName = getNpcAllyPairName(fleeingNpc.name);
          if (fleeingPairName) {
            const pairRow = aliveNpcs.find(p => p.name === fleeingPairName && !isAnyHumanAlly(p.name) && !inBattlePlayersSet.has(p.name));
            if (pairRow) {
              pairRow.zone = dest;
              if (!play.isSolo) await sb.from('room_players').update({ zone: dest }).eq('id', pairRow.id);
            }
          }
        }

        const npcMoveProb = play.day === 1 ? 0.14 : (lateGame ? 0.28 : 0.20);
        if (aliveNpcs.length && safe.length > 0 && Math.random() < npcMoveProb) {
          const npc = aliveNpcs[Math.floor(Math.random() * aliveNpcs.length)];
          if (!isAnyHumanAlly(npc.name) && !inBattlePlayersSet.has(npc.name) && !getNpcState(npc.name)?.sleeping) {
            const zObj = ISLAND_ZONES.find(z => z.id === npc.zone);
            const adjSafe = (zObj?.edges || []).filter(eid => safe.some(sz => sz.id === eid));
            let dest = (adjSafe.length && Math.random() < 0.75)
              ? adjSafe[Math.floor(Math.random() * adjSafe.length)]
              : safe[Math.floor(Math.random() * safe.length)].id;
            // 미개봉 보급 상자가 있으면 일부 NPC가 보급 구역으로 자연스럽게 모임
            if (activeSupplyDrop && !activeSupplyDrop.claimed_by && !play.banned.includes(activeSupplyDrop.zone) && Math.random() < 0.25) {
              dest = activeSupplyDrop.zone;
            }
            npc.zone = dest;
            if (!play.isSolo) await sb.from('room_players').update({ zone: dest }).eq('id', npc.id);

            // 이동한 NPC가 매설된 지뢰를 밟는지 체크 (솔로·멀티 모두 동작!)
            if (!play.isSolo && play.code) {
              const mRes = await callServerRpc('rpc_check_mine', {
                p_room_code: play.code,
                p_zone: dest,
                p_mover_id: String(npc.id)
              });
              if (mRes && mRes.triggered) {
                npc.hp = mRes.next_hp;
                npc.alive = !mRes.dead;
                if (dest === play.me.zone) {
                  await appendGameLog(`[${fmtClock()}] 【지뢰 폭발】 ${npc.name}이(가) 매설된 지뢰를 밟았다! (HP -${mRes.dmg})`, true);
                }
              }
            } else {
              const mIdx = plantedMines.findIndex(m => m.zone === dest && m.owner !== npc.name);
              if (mIdx >= 0) {
                const hitM = plantedMines.splice(mIdx, 1)[0];
                const mDmg = hitM.dmg || 3;
                npc.hp = Math.max(0, (npc.hp ?? MAX_HP) - mDmg);
                if (npc.hp === 0) {
                  npc.alive = false;
                  await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', npc.id);
                  const remCnt = Math.max(1, play.players.filter(p => p.alive).length);
                  if (hitM.owner === getPickedChar()?.name) play.mineKillCount = (play.mineKillCount || 0) + 1;
                  const mineNews = `[속보] ${npc.name}이(가) ${hitM.owner}의 지뢰를 밟고 사망했습니다. (생존 ${remCnt}명)`;
                  sfx.deathAlert();
                  setMarqueeAlert(`${npc.name} 지뢰 사망!! (생존 ${remCnt}명)`);
                  await appendGameLog(`[${fmtClock()}] ${mineNews}`, true);
                  fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: mineNews, isSys: true, avatar: null });
                } else {
                  await sb.from('room_players').update({ hp: npc.hp }).eq('id', npc.id);
                  await appendGameLog(`[${fmtClock()}] 【지뢰 발동】 ${npc.name}이(가) 지뢰를 밟아 피해를 입었다! (HP -${mDmg})`, true);
                }
              }
            }

            const pairNpcName = getNpcAllyPairName(npc.name);
            if (pairNpcName && npc.alive) {
              const pairRow = aliveNpcs.find(p => p.name === pairNpcName && !isAnyHumanAlly(p.name) && !inBattlePlayersSet.has(p.name));
              if (pairRow) {
                pairRow.zone = dest;
                await sb.from('room_players').update({ zone: dest }).eq('id', pairRow.id);
              }
            }
          }
        }

        // 일반 NPC 주기적 파밍 + 자가 식사/회복 (전투·수면 중 제외, 50초 쿨다운 1개씩, 최대 5개까지 파밍 / 주머니 8칸)
        const freeNpcs = aliveNpcs.filter(n => !isAnyHumanAlly(n.name) && !inBattlePlayersSet.has(n.name) && !getNpcState(n.name)?.sleeping);
        const npcFarmProb = play.gameMode === 'lover'
          ? (curPhase === 'day' ? 0.26 : 0.09)
          : (curPhase === 'day' ? 0.20 : 0.07);
        if (freeNpcs.length && Math.random() < npcFarmProb) {
          const farmer = freeNpcs[Math.floor(Math.random() * freeNpcs.length)];
          const fSt = getNpcState(farmer.name);
          if (fSt) {
            const fBag = Array.isArray(fSt.bag) ? fSt.bag : (fSt.bag = []);
            const nowMs = Date.now();
            if (fBag.length < 5 && (nowMs - (fSt.lastFarmAt || 0)) >= 50000) {
              const picked = pickNpcFarmItem(farmer.zone);
              if (picked) {
                fSt.lastFarmAt = nowMs;
                fBag.push(picked);
                if (picked.type === 'weapon' || picked.type === 'armor') {
                  await equipGiftedItemOnNpc(farmer.name, picked);
                }
              }
            }
            // 허기 60 미만이면 보유 식량 섭취, HP 5 이상 감소 시 보유 회복템 사용
            if ((fSt.hunger ?? 100) < 60) {
              const foodIdx = fBag.findIndex(i => i && i.type === 'food');
              if (foodIdx >= 0) {
                const fItem = fBag.splice(foodIdx, 1)[0];
                fSt.hunger = Math.min(100, (fSt.hunger ?? 60) + (fItem.val || 22));
              }
            }
            if ((farmer.hp ?? MAX_HP) <= MAX_HP - 5) {
              const healIdx = fBag.findIndex(i => i && i.type === 'heal');
              if (healIdx >= 0) {
                const hItem = fBag.splice(healIdx, 1)[0];
                const healAmt = hItem.val || 5;
                if (!play.isSolo) {
                  const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(farmer.id), p_delta: healAmt, p_max_hp: MAX_HP });
                  if (r && r.ok) farmer.hp = r.hp;
                } else {
                  farmer.hp = Math.min(MAX_HP, (farmer.hp ?? MAX_HP) + healAmt);
                  await sb.from('room_players').update({ hp: farmer.hp }).eq('id', farmer.id);
                }
                fSt.hp = farmer.hp;
              }
            }
          }
        }

        // NPC 간 랜덤 교전 (피해량·즉사 확률 대폭 완화 + 연인식 단독 NPC 과도한 자멸 방지)
        const humanAliveCnt = play.players.filter(p => !p.is_npc && p.alive).length;
        const baseClashProb = play.day === 1 ? 0.012 : (lateGame ? 0.065 : 0.032);
        const loverClashScale = play.gameMode === 'lover' ? 0.65 : 1;
        const randomClashProb = (humanAliveCnt >= 4 ? baseClashProb * 0.45 : baseClashProb) * loverClashScale;

        if (aliveNpcs.length >= 2 && Math.random() < randomClashProb) {
          const attacker = aliveNpcs[Math.floor(Math.random() * aliveNpcs.length)];
          if (!inBattlePlayersSet.has(attacker.name)) {
            const attackerPair = getNpcAllyPairName(attacker.name);
            const coPresent = play.players.filter(p => p.alive && p.zone === attacker.zone && p.id !== attacker.id && p.name !== attackerPair && p.is_npc && !inBattlePlayersSet.has(p.name));
            if (coPresent.length > 0) {
              const victim = coPresent[Math.floor(Math.random() * coPresent.length)];
              const lethalProb = (play.day === 1 ? 0.0 : (lateGame ? 0.14 : 0.06)) * loverClashScale;
              const dmg = Math.random() < lethalProb ? (victim.hp ?? MAX_HP) : (2 + Math.floor(Math.random() * 3));
              let nextHp = Math.max(0, (victim.hp ?? MAX_HP) - dmg);

              if (!play.isSolo) {
                const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(victim.id), p_delta: -dmg, p_max_hp: MAX_HP });
                if (r && r.ok) nextHp = r.hp;
              } else {
                await sb.from('room_players').update({ hp: nextHp, alive: nextHp > 0 }).eq('id', victim.id);
              }
              victim.hp = nextHp;

              if (nextHp === 0) {
                victim.alive = false;
                const remCnt = Math.max(1, play.players.filter(p => p.alive).length);
                const news = `[속보] ${victim.name}이(가) ${attacker.name}에게 살해당했습니다. (생존 ${remCnt}명)`;
                sfx.deathAlert();
                setMarqueeAlert(`${victim.name} 사망!! (생존 ${remCnt}명)`);
                await appendGameLog(`[${fmtClock()}] ${news}`, true);
                fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: news, isSys: true, avatar: null });
                if (!play.isSolo) {
                  await sb.from('room_messages').insert([{
                    room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'sys', content: news
                  }]);
                }
              } else {
                // NPC 간 소규모 교전 알림 (inBattlePlayersSet에 영구 잠그지 않고 25초간 [도와주기] 난입 허용)
                const clashId = `npc_skirmish_${Date.now()}_${Math.floor(Math.random() * 999)}`;
                const sideA = [makeCombatantFromPlayerRow(victim, 'A')];
                const sideB = [makeCombatantFromPlayerRow(attacker, 'B')];
                const clashObj = {
                  battleId: clashId,
                  zone: victim.zone,
                  sideA,
                  sideB,
                  turnQueue: rebuildMultiTurnQueue(sideA, sideB),
                  turnIdx: 0,
                  activeActorName: sideA[0]?.name || null,
                  seq: 0,
                  ended: false,
                  isNpcSkirmish: true
                };
                setTimeout(() => {
                  if (activeZoneClashes[clashId]?.isNpcSkirmish) activeZoneClashes[clashId].ended = true;
                }, 25000);

                if (victim.zone === play.me.zone && play.me.alive && !isSleepingNow && !modalState.mode) {
                  await reportZoneClashToLog(clashObj);
                }
                if (!play.isSolo && activeGameMainChan) {
                  try {
                    activeGameMainChan.send({
                      type: 'broadcast',
                      event: 'npc_skirmish',
                      payload: { battleId: clashId, zone: victim.zone, sideA, sideB }
                    });
                  } catch (e) {}
                }
              }
            }
          }
        }
      }

      // 돌발 시비 걸기 이벤트 (1일차 억제, 2일차 이후 완만한 상승 + 75초 쿨다운 + 공격적 성향/낮은 호감도 NPC만)
      if (play.day >= 2 && play.me.alive && !isSleepingNow && !modalState.mode && (Date.now() - lastSuddenProvokeTs >= 75000)) {
        const aliveNowForProvoke = Math.max(1, play.players.filter(p => p.alive).length);
        const lateSparseBoost = aliveNowForProvoke <= 10 ? 0.004 : 0;
        const dayScale = Math.min(0.014, 0.002 + (play.day - 2) * 0.003 + lateSparseBoost);
        if (Math.random() < dayScale) {
          const bullies = play.players.filter(p => {
            if (!p.is_npc || !p.alive || p.zone !== play.me.zone || play.me.allies.includes(p.name) || inBattlePlayersSet.has(p.name)) return false;
            if (getAffinity(p.name) >= 2) return false;
            const meta = NPC_ROSTER.find(n => n.name === p.name);
            if (meta && (meta.trait === '겁쟁이' || meta.trait === '이타적')) return false;
            return true;
          });
          if (bullies.length > 0) {
            lastSuddenProvokeTs = Date.now();
            const bNpc = bullies[Math.floor(Math.random() * bullies.length)];
            openProvokeModal(bNpc.id);
          }
        }
      }

      // 성인식 / 연인식 최종 국면 감시
      if (!endgameTriggered && play.me.alive && play.code) {
        const aliveList = play.players.filter(p => p.alive);
        const totalAlive = aliveList.length;

        if (play.gameMode !== 'lover') {
          if (totalAlive === 1 && String(aliveList[0]?.id) === String(play.pid)) {
            await playAdultWinEnding();
            return;
          } else if (totalAlive === 2 && play.me.allies.length === 1) {
            const allyName = play.me.allies[0];
            const allyAlive = aliveList.some(p => p.name === allyName);
            if (allyAlive && !isHumanPlayerName(allyName)) {
              const pts = getAffinityPoints(allyName);
              if (pts >= 100 || getAffinity(allyName) >= 5) {
                await playAdultSacrificeEnding(allyName);
                return;
              } else {
                play.me.allies = [];
                play.me.selectedAlly = null;
                await syncMyCombatStateToDb();
                const allyRow = aliveList.find(p => p.name === allyName);
                await appendGameLog(`[${fmtClock()}] 【배신】 최후의 2인이 되자 ${allyName}이(가) 동맹을 파기하고 칼을 겨눴다!`, true);
                if (allyRow && !modalState.mode) {
                  await startBattleModal(allyRow.id, { ambush: true });
                }
              }
            }
          }
        } else {
          const partnerName = play.me.allies[0];
          const partnerAlive = partnerName && aliveList.some(p => p.name === partnerName);
          if (totalAlive === 2 && partnerAlive) {
            await playLoverPairWinEnding(partnerName);
            return;
          } else if (totalAlive === 1 && String(aliveList[0]?.id) === String(play.pid) && !partnerAlive) {
            await playLoverSolitudeDeathEnding();
            return;
          }
        }
      }

      if (Math.floor(play.closeSec) % 2 === 0) checkMidMatchTitleToasts();
      refreshGameUI();
      drawIslandMap();
    } catch (tickErr) {
      console.error('[gameTick]', tickErr);
      try { refreshGameUI(); } catch (e) {}
    } finally {
      tickBusy = false;
    }
  }, 1000);

  if (!play.isSolo) {
    networkSyncWatchdog = setInterval(async () => {
      await reconcileRoomStateFromServer();
    }, 25000);
  }
}

async function triggerZoneClosure() {
  const open = ISLAND_ZONES.filter(z => !play.banned.includes(z.id));
  if (open.length <= 2) return;

  const toClose = play.nextBanned.length
    ? play.nextBanned.filter(id => !play.banned.includes(id))
    : [...open].sort(() => Math.random() - 0.5).slice(0, CLOSE_PER_STEP).map(z => z.id);

  const maxClosable = Math.max(0, open.length - 2);
  const added = toClose.slice(0, Math.min(CLOSE_PER_STEP, maxClosable));
  if (!added.length) return;

  play.banned = [...play.banned, ...added];
  play.nextBanned = [];
  lastWarnEvacuatedKey = '';

  const names = added.map(id => (ISLAND_ZONES.find(z => z.id === id) || {}).name).filter(Boolean);
  if (names.length) {
    sfx.beep();
    await appendGameLog(`[${fmtClock()}] 【폐쇄】 ${names.join(', ')} 구역이 폐쇄되었습니다!`, true);

    if (play.host && !play.isSolo) {
      // 서버 RPC로 구역 폐쇄 및 미대피 잔류자(유저·NPC) 일괄 확정 사망 처리
      const res = await callServerRpc('rpc_trigger_zone_closure', {
        p_room_code: play.code,
        p_zones_to_close: added
      });
      if (res && res.ok && Array.isArray(res.banned)) {
        play.banned = res.banned;
      } else {
        await sb.from('rooms').update({ banned_zones: play.banned }).eq('code', play.code);
      }
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'sys',
        content: `[폐쇄] ${names.join(', ')} 구역 폐쇄`
      }]);
      await reconcileRoomStateFromServer();
    } else if (play.isSolo) {
      // 솔로 모드: 대피하지 못하고 폐쇄 구역에 남은 NPC 폭발 사망 처리
      const trappedNpcs = play.players.filter(p => p.is_npc && p.alive && added.includes(p.zone));
      for (const tn of trappedNpcs) {
        tn.alive = false;
        tn.hp = 0;
        await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', tn.id);
        const remCnt = Math.max(1, play.players.filter(p => p.alive).length);
        const boomNews = `[속보] ${tn.name}이(가) 폐쇄 구역 폭발로 사망했습니다. (생존 ${remCnt}명)`;
        await appendGameLog(`[${fmtClock()}] ${boomNews}`, true);
        fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: boomNews, isSys: true, avatar: null });
      }
    }

    const movingIntoClosed = play.actionKind === 'move' && play.actionTargetZone && added.includes(play.actionTargetZone);
    if (play.me.alive && (added.includes(play.me.zone) || movingIntoClosed)) {
      if (play.actionTimer) { clearInterval(play.actionTimer); play.actionTimer = null; }
      play.actionKind = null;
      play.actionTargetZone = null;
      play.actionSec = 0;
      const closeCause = movingIntoClosed ? '폐쇄 구역 진입 폭발' : '폐쇄 구역 폭발';
      play.deathReason = closeCause;
      sfx.hurt();
      sfx.death();
      await appendGameLog(`[${fmtClock()}] 【폭발】 폐쇄된 구역에 남아 폭발에 휘말렸습니다!`, true);
      await handleMeDead(closeCause);
    }
  }
}

// =========================================================================
// 돌발 시비 걸기 (4지선다 + 개인별 확률) & 돌발 조우
// =========================================================================
function calcDayNegotiateProb(c, npc) {
  const isDrama = !!(c && c.club === '연극부');
  const dex = c?.dex || 1;
  const trait = npc ? npc.trait : '';
  const traitMod = (trait === '겁쟁이' || trait === '이타적') ? 8 : ((trait === '호전적' || trait === '냉정형') ? -8 : 0);
  const dayDecay = Math.max(0, (play.day - 2) * 4);
  const raw = (isDrama ? 63 : 48) + (dex - 1) * 5 + traitMod - dayDecay;
  return Math.max(16, Math.min(92, raw));
}

function calcDayFleeProb(c) {
  const agi = c?.agi || 1;
  const clubBonus = c?.club === '육상부' ? 16 : 0;
  const tiredPen = hasCondition('피로') ? 12 : 0;
  const dayDecay = Math.max(0, (play.day - 2) * 4);
  const raw = 46 + (agi - 1) * 5 + clubBonus - tiredPen - dayDecay;
  return Math.max(14, Math.min(90, raw));
}

function openProvokeModal(targetId) {
  if (!play.me.alive || play.finished || modalState.mode || isSleepingNow) return;
  const target = play.players.find(p => String(p.id) === String(targetId) && p.alive);
  if (!target) return;
  const npc = NPC_ROSTER.find(n => n.name === target.name);
  const c = getPickedChar();
  const negPct = calcDayNegotiateProb(c, npc);
  const fleePct = calcDayFleeProb(c);

  const demandModes = [
    ['시비 걸기', '야, 길 막지 말고 눈치껏 비켜. 꼴 보기 싫으니까.'],
    ['물건 요구', '가방에 쓸 만한 거 있지? 하나만 내놓고 지나가.'],
    ['가진 거 다 내놔', '지금 가진 거 싹 다 바닥에 내려놔. 안 그러면 피 좀 봐야겠어.']
  ];
  const [kindTitle, demandLine] = demandModes[Math.floor(Math.random() * demandModes.length)];

  modalState.mode = 'provoke';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;
  modalState.enemyClub = target.club || '참가자';
  modalState.enemyTrait = npc ? npc.trait : '도발형';

  openCenterModal(`
    <div class="modal-top-bar">${esc(kindTitle)}</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">${esc(target.name)} (${esc(modalState.enemyClub)})이(가) 다가왔다!</div>
      <div style="font-size:13px;color:#141c30;margin-bottom:6px;">"${esc(demandLine)}"</div>
      <div style="font-size:11px;color:#4a4335;">호감도 ${renderHearts(getAffinity(target.name))}</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="provokeChoice('negotiate')">대화로 해결 (${negPct}%)</button>
      <button type="button" class="modal-act-btn" onclick="provokeChoice('handover')">요구 들어주기</button>
      <button type="button" class="modal-act-btn" onclick="provokeChoice('flee')">도주하기 (${fleePct}%)</button>
      <button type="button" class="modal-act-btn" onclick="provokeChoice('fight')">싸우기</button>
    </div>`);
}

async function provokeChoice(choice) {
  const name = modalState.enemyName;
  const tid = modalState.targetId;
  closeCenterModal();
  const c = getPickedChar();
  const npc = NPC_ROSTER.find(n => n.name === name);
  const isDrama = (c && c.club === '연극부');

  if (choice === 'negotiate') {
    const negProb = calcDayNegotiateProb(c, npc) / 100;
    if (Math.random() < negProb) {
      gainAffinityPoints(name, isDrama ? 6 : 4);
      play.socialCount = (play.socialCount || 0) + 1;
      const dramaTag = isDrama ? ' [연극부 특기 발동: 무대 화술 협상]' : '';
      await appendGameLog(`[${fmtClock()}] ${name}과(와) 대화로 해결에 성공해 갈등을 풀었다.${dramaTag}`, true);
      pushDialogueToChat(name, '…말은 꽤 통하네. 오늘은 그냥 넘어가 주지.', { zone: play.me.zone, broadcast: true });
    } else {
      await appendGameLog(`[${fmtClock()}] ${name}과의 대화 해결에 실패해 즉시 교전에 돌입했다!`, true);
      await startBattleModal(tid);
    }
  } else if (choice === 'handover') {
    if (play.me.bag.length > 0) {
      const taken = play.me.bag.pop();
      unequipWeaponIfRemoved(taken);
      getNpcState(name).bag.push(taken);
      await appendGameLog(`[${fmtClock()}] ${name}의 요구대로 '${taken.name}'을(를) 내어주고 자리를 피했다.`, true);
    } else {
      play.me.hunger = Math.max(0, play.me.hunger - 10);
      await appendGameLog(`[${fmtClock()}] 내줄 물건이 없어 진땀을 빼며 물러났다. (허기 -10)`, true);
    }
  } else if (choice === 'flee') {
    const fleeP = calcDayFleeProb(c) / 100;
    if (Math.random() < fleeP) {
      sfx.flee();
      await appendGameLog(`[${fmtClock()}] ${name}에게서 재빠르게 도주했다.`);
    } else {
      await appendGameLog(`[${fmtClock()}] 도주하려다 길이 막혀 교전에 휘말렸다!`, true);
      await startBattleModal(tid);
    }
  } else {
    await startBattleModal(tid);
  }
  refreshGameUI();
}

function openEncounterModal(targetId, factionLabel = '') {
  if (!play.me.alive || play.finished || modalState.mode || isSleepingNow) return;
  const target = play.players.find(p => String(p.id) === String(targetId) && p.alive);
  if (!target) return;
  const npc = NPC_ROSTER.find(n => n.name === target.name);
  const c = getPickedChar();
  const negPct = calcDayNegotiateProb(c, npc);
  const avoidPct = calcDayFleeProb(c);

  modalState.mode = 'encounter';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;
  modalState.enemyClub = target.club || '참가자';
  modalState.enemyTrait = npc ? npc.trait : (target.is_npc ? '생존자' : '유저');
  modalState.enemyHp = Number.isFinite(target.hp) ? target.hp : MAX_HP;
  modalState.enemyMaxHp = MAX_HP;

  const subTag = factionLabel ? ` · ${factionLabel}` : '';
  openCenterModal(`
    <div class="modal-top-bar">돌발</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">${esc(target.name)} (${esc(modalState.enemyClub)} · ${esc(modalState.enemyTrait)}${esc(subTag)})과(와) 마주쳤다!</div>
      <div style="font-size:12px;color:#333;">HP ${modalState.enemyHp}/${modalState.enemyMaxHp} ${target.is_npc ? '· 호감도 ' + renderHearts(getAffinity(target.name)) : ''}</div>
    </div>
    <div class="enc-btns">
      <button type="button" class="modal-act-btn" onclick="encounterChoice('avoid')">싸움을 피한다 (${avoidPct}%)</button>
      <button type="button" class="modal-act-btn" onclick="encounterChoice('talk')">대화로 해결 (${negPct}%)</button>
      <button type="button" class="modal-act-btn" onclick="encounterChoice('fight')">공격한다 (교전)</button>
    </div>`);
}

async function encounterChoice(choice) {
  const name = modalState.enemyName;
  const tid = modalState.targetId;
  closeCenterModal();
  const c = getPickedChar();
  const npc = NPC_ROSTER.find(n => n.name === name);

  if (choice === 'avoid') {
    const avoidP = calcDayFleeProb(c) / 100;
    if (Math.random() < avoidP) {
      await appendGameLog(`[${fmtClock()}] ${name}과(와) 마주쳤지만 조용히 자리를 피했다.`);
    } else {
      await appendGameLog(`[${fmtClock()}] 피하려다 들켜 ${name}과(와) 교전에 돌입했다!`, true);
      await startBattleModal(tid);
    }
  } else if (choice === 'talk') {
    const negProb = calcDayNegotiateProb(c, npc) / 100;
    if (Math.random() < negProb) {
      if (!isHumanPlayerName(name)) await talkNearNpc(name);
      await appendGameLog(`[${fmtClock()}] ${name}과(와) 대화로 해결에 성공했다.`);
    } else {
      await appendGameLog(`[${fmtClock()}] ${name}과의 대화 해결에 실패해 즉시 교전에 돌입했다!`, true);
      await startBattleModal(tid);
    }
  } else {
    await startBattleModal(tid);
  }
}

function triggerSuddenEncounterEvent(hereOthers) {
  if (!play.me.alive || play.finished || modalState.mode || !hereOthers.length) return;
  const target = hereOthers[Math.floor(Math.random() * hereOthers.length)];
  const zName = ISLAND_ZONES.find(z => z.id === play.me.zone)?.name || '이 구역';

  const tNpcMeta = target.is_npc ? NPC_ROSTER.find(n => n.name === target.name) : null;
  const canProvokeTarget = target.is_npc && play.day >= 2 && getAffinity(target.name) < 2 && !(tNpcMeta && (tNpcMeta.trait === '겁쟁이' || tNpcMeta.trait === '이타적'));
  lastSuddenProvokeTs = Date.now();
  if (hereOthers.length >= 2 && Math.random() < 0.40) {
    const others = hereOthers.filter(p => p.id !== target.id);
    const aggressor = others[Math.floor(Math.random() * others.length)];
    modalState.mode = 'sudden_rescue';
    modalState.targetId = aggressor.id;
    modalState.enemyName = target.name;
    openCenterModal(`
      <div class="modal-top-bar">돌발 사건 · 위기 목격</div>
      <div class="enc-card">
        <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">${esc(zName)}에서 ${esc(aggressor.name)}이(가) ${esc(target.name)}을(를) 몰아붙이고 있다!</div>
        <div style="font-size:12px;color:#333;">끼어들어 ${esc(target.name)}을(를) 구출할까요? (구출 시 호감도 대폭 상승 + 교전 돌입)</div>
      </div>
      <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
        <button type="button" class="modal-act-btn" onclick="resolveSuddenRescue(true)">구출한다 (교전 돌입)</button>
        <button type="button" class="modal-act-btn" onclick="resolveSuddenRescue(false)">조용히 물러난다</button>
      </div>
    `);
  } else if (canProvokeTarget && Math.random() < 0.35) {
    openProvokeModal(target.id);
  } else {
    const pairName = getNpcAllyPairName(target.name);
    const pairAlive = pairName ? play.players.find(p => p.name === pairName && p.alive && p.zone === play.me.zone) : null;
    openEncounterModal(target.id, pairAlive ? `${target.name}·${pairAlive.name} 동맹` : '');
  }
}

async function resolveSuddenRescue(doRescue) {
  const aggressorId = modalState.targetId;
  const victimName = modalState.enemyName;
  closeCenterModal();
  if (!doRescue) {
    await appendGameLog(`[${fmtClock()}] 싸움에 휘말리지 않기 위해 조용히 몸을 숨겼다.`);
    return;
  }
  if (!isHumanPlayerName(victimName)) {
    const res = gainAffinityPoints(victimName, 22);
    const line = getTraitSituationalLine(victimName, 'rescue');
    pushDialogueToChat(`${victimName} (${renderHearts(res.hearts)})`, line, { zone: play.me.zone, broadcast: true });
  }
  play.socialCount = (play.socialCount || 0) + 1;
  play.rescueCount = (play.rescueCount || 0) + 1;
  trackSocialTarget(victimName);
  await appendGameLog(`[${fmtClock()}] 【구출 개입】 위기에 처한 ${victimName}을(를) 감싸며 앞으로 나섰다!`, true);
  await startBattleModal(aggressorId);
}

// =========================================================================
// 탐색, 이동, 가방, 사망, 결과 보고서
// =========================================================================
function pickZoneLootItem(zoneId) {
  // 2일차 이후 지정 구역에서 전용 탈출 부품 발견 (10% · 이미 팀이 보유한 부품은 중복 제외)
  if ((play.day || 1) >= 2) {
    const zoneEscapeMap = {
      power: ['★ 선박 배터리'],
      warehouse: ['★ 보트 연료통'],
      fishing_village: ['★ 보트 연료통'],
      lab: ['★ 전파 교란기', '★ 보안 키카드'],
      lighthouse: ['★ 전파 교란기'],
      old_school: ['★ 방송실 암호 메모']
    };
    const cands = zoneEscapeMap[zoneId] || [];
    if (cands.length) {
      const teamItems = (typeof getTeamCombinedBagItems === 'function') ? getTeamCombinedBagItems() : (play.me.bag || []);
      const heldNames = new Set(teamItems.map(i => i?.name));
      const missing = cands.filter(nm => !heldNames.has(nm));
      if (missing.length && Math.random() < 0.10) {
        const pickNm = missing[Math.floor(Math.random() * missing.length)];
        const partRef = LOOT_ITEMS.find(i => i.name === pickNm);
        if (partRef) return ensureItemUid({ ...partRef });
      }
    }
  }

  const z = ISLAND_ZONES.find(x => x.id === zoneId);
  const nameList = (z && z.pool && z.pool.length) ? [...z.pool] : LOOT_ITEMS.map(i => i.name);
  if (['downtown', 'dorm', 'warehouse'].includes(zoneId)) nameList.push('고열량 초코바', '호신용 스프레이');
  if (['power', 'ruins', 'warehouse'].includes(zoneId)) nameList.push('수제 방패', '비상 무전기');
  if (['lighthouse', 'lab', 'clinic'].includes(zoneId)) nameList.push('비상 무전기', '호신용 스프레이');
  if (['old_school', 'dorm', 'shrine'].includes(zoneId)) nameList.push('★ 호소문');
  // 식량이 전혀 없는 7개 구역에도 가벼운 식량 1종 소량 편입
  if (['cliff', 'sea_cave', 'tomb'].includes(zoneId)) nameList.push('생수');
  if (['clinic', 'lab'].includes(zoneId)) nameList.push('초콜릿');
  if (['power', 'ruins'].includes(zoneId)) nameList.push('빵');

  const weighted = [];
  nameList.forEach(nm => {
    const meta = LOOT_ITEMS.find(i => i.name === nm);
    if (meta && meta.type === 'break_letter' && play.gameMode !== 'adult') return;
    if (meta && meta.type === 'break_ring' && play.gameMode !== 'lover') return;
    const isRare = nm.startsWith('★');
    let weight = 7;
    if (nm === '손전등') weight = 4;
    else if (isRare) weight = 1;
    else if (meta && meta.type === 'food') weight = 9;
    else if (meta && meta.type === 'weapon') weight = 3;
    else if (meta && meta.type === 'heal') weight = 4;

    for (let k = 0; k < weight; k++) weighted.push(nm);
  });

  const chosenName = weighted[Math.floor(Math.random() * weighted.length)] || nameList[0];
  const found = LOOT_ITEMS.find(i => i.name === chosenName) || LOOT_ITEMS[0];
  return ensureItemUid({ ...found });
}

function pickNpcFarmItem(zoneId) {
  const allowedTypes = new Set(['weapon', 'food', 'heal', 'armor', 'gear', 'spray', 'repair']);
  const z = ISLAND_ZONES.find(x => x.id === zoneId);
  const rawNames = (z && z.pool && z.pool.length) ? [...z.pool] : LOOT_ITEMS.map(i => i.name);
  const weighted = [];
  rawNames.forEach(nm => {
    const meta = LOOT_ITEMS.find(i => i.name === nm);
    if (!meta || !allowedTypes.has(meta.type)) return;
    const isRare = nm.startsWith('★') || Boolean(meta.rare);
    let weight = 4;
    if (isRare) weight = 1;
    else if (meta.type === 'food') weight = 6;
    else if (meta.type === 'heal') weight = 4;
    else if (meta.type === 'weapon') weight = 3;
    else if (meta.type === 'armor') weight = 2;
    for (let k = 0; k < weight; k++) weighted.push(nm);
  });
  const chosenName = weighted.length
    ? weighted[Math.floor(Math.random() * weighted.length)]
    : '빵';
  const found = LOOT_ITEMS.find(i => i.name === chosenName) || LOOT_ITEMS.find(i => i.name === '빵') || LOOT_ITEMS[0];
  return ensureItemUid({ ...found });
}

function clearPendingGroupMove() {
  pendingGroupMove = null;
  if (pendingGroupMoveRetryTimer) {
    clearInterval(pendingGroupMoveRetryTimer);
    pendingGroupMoveRetryTimer = null;
  }
}

function renderMoveReqBanner() {
  const bar = document.getElementById('refMoveReqBanner');
  if (!bar) return;
  if (!pendingIncomingMoveReq || !play.me.alive || play.finished) {
    bar.style.display = 'none';
    bar.innerHTML = '';
    return;
  }
  const req = pendingIncomingMoveReq;
  const roleLabel = play.gameMode === 'lover' ? '연인' : '동료';
  bar.style.display = 'flex';
  bar.innerHTML = `
    <span>[동행 요청] <strong>${esc(roleLabel)} ${esc(req.fromName)}</strong>님이 <strong>'${esc(req.destName)}'</strong> 구역으로 함께 이동하자고 합니다.</span>
    <span style="display:flex; gap:5px; flex-shrink:0;">
      <button type="button" class="ref-mini-btn" style="background:#eae2ce; color:#141c30; font-weight:bold;" onclick="respondGroupMoveRequest(true, '${jsArg(req.destName)}')">함께 이동</button>
      <button type="button" class="ref-mini-btn" onclick="respondGroupMoveRequest(false, '${jsArg(req.destName)}')">머무르기</button>
    </span>`;
}

function cancelCurrentAction() {
  if (play.actionTimer) {
    clearInterval(play.actionTimer);
    play.actionTimer = null;
  }
  play.actionKind = null;
  play.actionTargetZone = null;
  play.actionSec = 0;
  broadcastMyStateSync();
  appendGameLog(`[${fmtClock()}] 현재 행동을 취소했다.`, true);
  refreshGameUI();
}

async function startMoveToZone(nearest, skipGroupCheck = false, overrideSecs = null) {
  if (!nearest || nearest.id === play.me.zone) return;
  if (!play.me.alive || play.finished || play.paused) return;
  if (!skipGroupCheck && (play.actionSec > 0 || isSleepingNow)) return;
  if (play.banned.includes(nearest.id)) return;
  const isLover = play.gameMode === 'lover';

  // 동행 이동 수락/확정 시 탐색·수면 중이었다면 즉시 정리해 한쪽만 남는 오류 방지
  if (skipGroupCheck) {
    isSleepingNow = false;
    if (play.actionTimer && play.actionKind === 'search') {
      clearInterval(play.actionTimer);
      play.actionTimer = null;
      play.actionKind = null;
      play.actionTargetZone = null;
      play.actionSec = 0;
    } else if (play.actionSec > 0 && play.actionKind === 'move') {
      if (play.actionTargetZone === nearest.id) return;
      clearInterval(play.actionTimer);
      play.actionTimer = null;
      play.actionKind = null;
      play.actionTargetZone = null;
      play.actionSec = 0;
    }
  }

  const humanAllies = (play.me.allies || []).filter(aName =>
    isHumanPlayerName(aName) && play.players.some(p => p.name === aName && p.alive)
  );
  if (!skipGroupCheck && humanAllies.length > 0) {
    const c = getPickedChar();
    const myName = c?.name || '유저';
    const reqId = `mv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const reqSecs = calcMoveSeconds(play.me.zone, nearest.id);
    clearPendingGroupMove();
    pendingGroupMove = { reqId, destId: nearest.id, destName: nearest.name, pendingFrom: [...humanAllies], reqSecs, maxSecs: reqSecs, createdAt: Date.now(), retries: 0 };

    const sendMoveReqToAllies = async (isRetry = false) => {
      if (!pendingGroupMove || pendingGroupMove.reqId !== reqId) return;
      for (const aName of pendingGroupMove.pendingFrom) {
        if (!isRetry) {
          await sb.from('room_messages').insert([{
            room_code: play.code,
            sender: myName,
            zone: play.me.zone,
            msg_type: 'p2p_evt',
            content: JSON.stringify({ kind: 'move_req', reqId, to: aName, destId: nearest.id, destName: nearest.name, reqSecs })
          }]);
        }
        if (activeGameMainChan) {
          try {
            await activeGameMainChan.send({
              type: 'broadcast',
              event: 'move_req',
              payload: { reqId, from: myName, to: aName, destId: nearest.id, destName: nearest.name, reqSecs }
            });
          } catch (e) {}
        }
      }
    };

    await sendMoveReqToAllies(false);
    // 와이파이 일시 지연 대비 6초 간격 최대 3회 조용히 재전송 (수신측 reqId 중복 제거)
    pendingGroupMoveRetryTimer = setInterval(async () => {
      if (!pendingGroupMove || pendingGroupMove.reqId !== reqId || play.finished || !play.me.alive) {
        clearPendingGroupMove();
        return;
      }
      pendingGroupMove.retries++;
      if (pendingGroupMove.retries > 3) {
        clearInterval(pendingGroupMoveRetryTimer);
        pendingGroupMoveRetryTimer = null;
        return;
      }
      await sendMoveReqToAllies(true);
    }, 6000);

    await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'}(${humanAllies.join(', ')})에게 '${nearest.name}' 구역 동행 이동을 요청했습니다.`, true);
    return;
  }

  const baseSecs = calcMoveSeconds(play.me.zone, nearest.id);
  const secs = (Number.isFinite(overrideSecs) && overrideSecs > 0) ? Math.max(baseSecs, Math.round(overrideSecs)) : baseSecs;
  const paceNote = secs > baseSecs ? `${isLover ? '연인' : '동료'} 보폭 맞춤 · ` : '';
  play.actionKind = 'move';
  play.actionTargetZone = nearest.id;
  play.actionSec = secs;
  if ((play.me.bag || []).length >= (play.me.maxBag || 8)) {
    play.fullBagMoveCount = (play.fullBagMoveCount || 0) + 1;
    if (play.fullBagMoveCount >= 15) triggerMidMatchTitleToast('pack_mule');
  }
  await broadcastMyStateSync();
  await appendGameLog(`[${fmtClock()}] ${nearest.name}(으)로 이동을 시작했다. (${paceNote}${secs}초 소요)`);
  refreshGameUI();

  if (play.actionTimer) clearInterval(play.actionTimer);
  play.actionTimer = setInterval(async () => {
    if (play.paused || play.finished) return;
    play.actionSec--;
    refreshGameUI();

    if (play.actionSec <= 0) {
      clearInterval(play.actionTimer);
      play.actionTimer = null;
      const destId = play.actionTargetZone;
      play.actionKind = null;
      play.actionTargetZone = null;
      play.actionSec = 0;

      if (play.banned.includes(destId)) {
        play.deathReason = '폐쇄 구역 진입 폭발';
        await handleMeDead('폐쇄 구역 진입 폭발');
        return;
      }

      const c = getPickedChar();
      const agi = c ? (c.agi || 1) : 1;
      const hungerLoss = Math.max(1, 2 - Math.floor(agi / 3));
      play.me.zone = destId;
      play.moveCount = (play.moveCount || 0) + 1;
      play.me.hunger = Math.max(0, play.me.hunger - hungerLoss);
      if (play.me.hunger < 30) addMyCondition('굶주림');
      else removeMyCondition('굶주림');

      for (const aName of (play.me.allies || [])) {
        const npcAllyRow = play.players.find(p => p.name === aName && p.alive && p.is_npc);
        if (npcAllyRow) {
          npcAllyRow.zone = destId;
          await sb.from('room_players').update({ zone: destId }).eq('id', npcAllyRow.id);
        }
      }

      if (play.pid) {
        await sb.from('room_players').update({ zone: destId, hp: play.me.hp, alive: play.me.alive }).eq('id', play.pid);
      }
      await broadcastMyStateSync();
      const zObj = ISLAND_ZONES.find(z => z.id === destId);
      await appendGameLog(`[${fmtClock()}] ${zObj ? zObj.name : destId} 구역에 도착했다.`);

      const myNm = getPickedChar()?.name;
      if (!play.isSolo && play.code && play.pid) {
        const mRes = await callServerRpc('rpc_check_mine', {
          p_room_code: play.code,
          p_zone: destId,
          p_mover_id: String(play.pid)
        });
        if (mRes && mRes.triggered) {
          play.me.hp = Math.max(0, Number(mRes.next_hp ?? play.me.hp));
          sfx.hurt();
          if (mRes.injured) addMyCondition('부상');
          await appendGameLog(`[${fmtClock()}] 【지뢰 폭발】 ${mRes.owner_name}이(가) 숨겨둔 지뢰를 밟았다! (HP -${mRes.dmg}, 남은 HP ${play.me.hp}/${play.me.maxHp})`, true);
          if (mRes.dead || play.me.hp === 0) {
            play.deathReason = `${mRes.owner_name}의 지뢰 폭발`;
            await handleMeDead(play.deathReason);
            return;
          }
          await broadcastMyStateSync();
        }
      } else {
        const mineIdx = plantedMines.findIndex(m => m.zone === destId && m.owner !== myNm && !(play.me.allies || []).includes(m.owner));
        if (mineIdx >= 0) {
          const hitMine = plantedMines.splice(mineIdx, 1)[0];
          const mDmg = hitMine.dmg || 3;
          play.me.hp = Math.max(0, play.me.hp - mDmg);
          sfx.hurt();
          if (Math.random() < 0.5) addMyCondition('부상');
          if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: play.me.hp > 0 }).eq('id', play.pid);
          await appendGameLog(`[${fmtClock()}] 【지뢰 폭발】 바닥에 숨겨진 지뢰를 밟았다! (HP -${mDmg})`, true);
          if (play.me.hp === 0) {
            play.deathReason = `${hitMine.owner}의 지뢰 폭발`;
            await handleMeDead(play.deathReason);
            return;
          }
        }
      }

      const hereOthers = play.players.filter(p => p.alive && p.zone === destId && p.id !== play.pid && !inBattlePlayersSet.has(p.name) && !play.me.allies.includes(p.name));
      const moveEncProb = play.day === 1 ? 0.02 : Math.min(0.24, 0.11 + (play.day - 2) * 0.04);
      if (hereOthers.length >= 1 && !modalState.mode && (Date.now() - lastSuddenProvokeTs >= 35000) && Math.random() < moveEncProb) {
        triggerSuddenEncounterEvent(hereOthers);
      }

      applyChatVisibilityFilter();
      if (Math.floor(play.closeSec) % 2 === 0) checkMidMatchTitleToasts();
      refreshGameUI();
      drawIslandMap();
    }
  }, 1000);
}

function handleIncomingGroupMoveRequest(fromName, destId, destName, reqId, reqSecs = null) {
  if (!play.me.alive || play.finished || !destId) return;
  const resolvedName = destName || ISLAND_ZONES.find(z => z.id === destId)?.name || destId;
  const key = reqId || `${fromName}_${destId}`;
  if (handledMoveReqIds.has(key)) return;
  if (pendingIncomingMoveReq && pendingIncomingMoveReq.reqId === key) return;

  pendingIncomingMoveReq = { reqId: key, fromName, destId, destName: resolvedName, reqSecs: Number(reqSecs || 0), ts: Date.now() };
  sfx.beep();
  renderMoveReqBanner();

  // 다른 모달이 열려 있지 않으면 즉시 팝업, 열려 있으면 상단 배너 + 닫힘 즉시 자동 팝업
  if (!modalState.mode) {
    openGroupMoveRequestModal(fromName, destId, resolvedName, key);
  } else {
    appendGameLog(`[${fmtClock()}] 【동행 요청】 ${fromName}님이 '${resolvedName}'(으)로 함께 이동하자고 요청했습니다. (상단 알림에서 바로 수락 가능)`, true);
  }
}

async function handleIncomingGroupMoveResponse(senderName, ev) {
  if (!ev || !pendingGroupMove) return;
  if (ev.reqId && pendingGroupMove.reqId && ev.reqId !== pendingGroupMove.reqId) return;
  if (pendingGroupMove.destId !== ev.destId) return;

  if (ev.accept) {
    if (Number.isFinite(Number(ev.syncSecs)) && Number(ev.syncSecs) > 0) {
      pendingGroupMove.maxSecs = Math.max(pendingGroupMove.maxSecs || 0, Number(ev.syncSecs));
    }
    pendingGroupMove.pendingFrom = pendingGroupMove.pendingFrom.filter(n => n !== senderName);
    if (pendingGroupMove.pendingFrom.length === 0) {
      const zObj = ISLAND_ZONES.find(z => z.id === pendingGroupMove.destId);
      const agreedSecs = pendingGroupMove.maxSecs || null;
      clearPendingGroupMove();
      if (zObj) await startMoveToZone(zObj, true, agreedSecs);
    }
  } else {
    const rejZoneName = ev.destName || ISLAND_ZONES.find(z => z.id === ev.destId)?.name || '해당 구역';
    clearPendingGroupMove();
    await appendGameLog(`[${fmtClock()}] ${senderName}님이 '${rejZoneName}' 동행 이동을 거절하여 함께 현재 구역에 머물렀습니다.`, true);
    refreshGameUI();
  }
}

function openGroupMoveRequestModal(fromName, destId, destName, reqId = null) {
  if (!play.me.alive || play.finished) return;
  if (modalState.mode && modalState.mode !== 'move_req') return;
  const isLover = play.gameMode === 'lover';
  const resolvedDestName = destName || ISLAND_ZONES.find(z => z.id === destId)?.name || destId;
  modalState.mode = 'move_req';
  modalState.enemyName = fromName;
  modalState.targetId = destId;
  if (!pendingIncomingMoveReq) {
    pendingIncomingMoveReq = { reqId: reqId || `${fromName}_${destId}`, fromName, destId, destName: resolvedDestName, reqSecs: 0, ts: Date.now() };
  }
  const roleLabel = isLover ? '연인' : '동료';
  openCenterModal(`
    <div class="modal-top-bar">${roleLabel} 동행 이동 요청</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">${roleLabel} ${esc(fromName)}님이 '${esc(resolvedDestName)}' 구역으로 함께 이동하자고 합니다!</div>
      <div style="font-size:12px;color:#333;">거절하면 이동하지 않고 현재 구역에 함께 머무릅니다.</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="respondGroupMoveRequest(true, '${jsArg(resolvedDestName)}')">함께 이동한다</button>
      <button type="button" class="modal-act-btn" onclick="respondGroupMoveRequest(false, '${jsArg(resolvedDestName)}')">여기에 머무른다</button>
    </div>`, true);
}

async function respondGroupMoveRequest(accept, destName) {
  const req = pendingIncomingMoveReq;
  const fromName = req?.fromName || modalState.enemyName;
  const destId = req?.destId || modalState.targetId;
  const reqId = req?.reqId || null;
  const isLover = play.gameMode === 'lover';
  if (reqId) handledMoveReqIds.add(reqId);
  pendingIncomingMoveReq = null;
  renderMoveReqBanner();
  if (modalState.mode === 'move_req') closeCenterModal();
  if (!fromName || !destId) return;

  const c = getPickedChar();
  const myName = c?.name || '유저';
  const resolvedDestName = destName || req?.destName || ISLAND_ZONES.find(z => z.id === destId)?.name || destId;
  const mySecs = play.me.zone !== destId ? calcMoveSeconds(play.me.zone, destId) : 0;
  const syncSecs = Math.max(Number(req?.reqSecs || 0), mySecs);
  const payload = { kind: 'move_res', reqId, to: fromName, accept: Boolean(accept), destId, destName: resolvedDestName, syncSecs };

  await sb.from('room_messages').insert([{
    room_code: play.code,
    sender: myName,
    zone: play.me.zone,
    msg_type: 'p2p_evt',
    content: JSON.stringify(payload)
  }]);
  if (activeGameMainChan) {
    try {
      await activeGameMainChan.send({
        type: 'broadcast',
        event: 'move_res',
        payload: { ...payload, from: myName }
      });
    } catch (e) {}
  }

  if (accept) {
    isSleepingNow = false;
    const zObj = ISLAND_ZONES.find(z => z.id === destId);
    if (zObj && play.me.zone !== destId) {
      await startMoveToZone(zObj, true, syncSecs);
    } else {
      await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${fromName}님의 '${resolvedDestName}' 합류 이동을 수락했습니다.`, true);
      refreshGameUI();
    }
  } else {
    await appendGameLog(`[${fmtClock()}] '${resolvedDestName}' 동행 이동을 거절해 ${isLover ? '연인' : '동료'} ${fromName}님과 함께 현재 구역에 머물렀습니다.`, true);
    refreshGameUI();
  }
}

async function onIslandClick(ev) {
  if (!play.me.alive || play.finished || play.actionSec > 0 || play.paused || isSleepingNow) return;
  const cv = document.getElementById('islandCanvas');
  const rect = cv.getBoundingClientRect();
  const mx = (ev.clientX - rect.left) * (460 / (rect.width || 460));
  const my = (ev.clientY - rect.top) * (244 / (rect.height || 244));

  let nearest = null, bestDist = 34;
  ISLAND_ZONES.forEach(z => {
    const dist = Math.hypot(z.x - mx, z.y - my);
    if (dist < bestDist) { bestDist = dist; nearest = z; }
  });

  if (!nearest || nearest.id === play.me.zone) return;
  if (play.banned.includes(nearest.id)) return;
  await startMoveToZone(nearest);
}

async function actRefSearch() {
  if (!play.me.alive || play.finished || play.actionSec > 0 || isSleepingNow) return;
  const hNow = Math.floor((play.minutes % 1440) / 60);
  const isNightNow = !(hNow >= 6 && hNow < 18);
  const hasFlashlight = play.me.bag.some(it => it.name === '손전등');

  if (isNightNow && !hasFlashlight) {
    play.darkFumbleCount = (play.darkFumbleCount || 0) + 1;
    if (play.darkFumbleCount >= 5) triggerMidMatchTitleToast('dark_fumbler');
    await appendGameLog(`[${fmtClock()}] 너무 어둡다. 손전등 없이는 밤에 탐색할 수 없다.`, true);
    return;
  }

  const c = getPickedChar();
  const baseSec = hasAnyCondition(['부상', '피로']) ? 12 : 10;
  play.actionKind = 'search';
  play.actionSec = Math.max(5, baseSec - Math.floor(((c?.agi || 1) - 1) / 2));
  await broadcastMyStateSync();
  refreshGameUI();

  if (play.actionTimer) clearInterval(play.actionTimer);
  play.actionTimer = setInterval(async () => {
    if (play.paused || play.finished) return;
    play.actionSec--;
    refreshGameUI();

    if (play.actionSec <= 0) {
      clearInterval(play.actionTimer);
      play.actionTimer = null;
      play.actionKind = null;
      play.actionSec = 0;
      play.searchCount = (play.searchCount || 0) + 1;
      await broadcastMyStateSync();

      const luk = c ? (c.luk || 1) : 1;
      play.me.hunger = Math.max(0, play.me.hunger - 2);
      if (play.me.hunger < 30) addMyCondition('굶주림');

      const hereOthers = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && !inBattlePlayersSet.has(p.name) && !play.me.allies.includes(p.name));
      const searchEncProb = play.day === 1 ? 0.02 : Math.min(0.20, 0.09 + (play.day - 2) * 0.03);
      if (hereOthers.length >= 1 && !modalState.mode && (Date.now() - lastSuddenProvokeTs >= 35000) && Math.random() < searchEncProb) {
        triggerSuddenEncounterEvent(hereOthers);
        refreshGameUI();
        return;
      }

      const astroBonus = (c && c.club === '천문부') ? 0.10 : 0;
      const successProb = Math.min(0.92, 0.62 + (luk - 1) * 0.05 + astroBonus);

      if (Math.random() < successProb) {
        const droppedPool = zoneDroppedItems[play.me.zone];
        const fromFloor = Array.isArray(droppedPool) && droppedPool.length > 0 && Math.random() < 0.20;
        const picked = fromFloor ? ensureItemUid(droppedPool.pop()) : pickZoneLootItem(play.me.zone);
        if (play.me.bag.length < play.me.maxBag) {
          play.me.bag.push(picked);
          play.itemGainCount = (play.itemGainCount || 0) + 1;
          sfx.loot();
          await appendGameLog(`[${fmtClock()}] 탐색 완료: ${fromFloor ? '바닥에 떨어져 있던 ' : ''}'${picked.name}'을(를) 획득했다.`);
          await broadcastMyStateSync();
        } else {
          if (fromFloor) droppedPool.push(picked);
          await appendGameLog(`[${fmtClock()}] 가방이 가득 차 '${picked.name}'을(를) 두고 왔다.`, true);
        }
      } else {
        await appendGameLog(`[${fmtClock()}] 주변을 뒤졌지만 유용한 물건을 찾지 못했다.`);
      }
      refreshGameUI();
    }
  }, 1000);
}

let isSleepingNow = false;
let sleepHealCarry = 0;

async function actRefSleep() {
  if (!play.me.alive || play.finished || play.actionSec > 0) return;
  isSleepingNow = !isSleepingNow;
  if (isSleepingNow) {
    closeAllyMenu();
    await appendGameLog(`[${fmtClock()}] 잠자리에 들었다.`, true);
  } else {
    await appendGameLog(`[${fmtClock()}] 잠에서 깨어났다.`, true);
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

async function actRefSuicide() {
  if (!play.me.alive || play.finished) return;
  if (!play.me.weapon || play.me.weapon.name === '맨손') {
    await appendGameLog(`[${fmtClock()}] 무기를 장착해야 자결할 수 있다.`, true);
    return;
  }
  const wepName = play.me.weapon.name;
  openConfirmModal('자결 확인', `${wepName}을(를) 사용해 자결하시겠습니까?`, '예, 자결한다', '아니오', async () => {
    const suicideCause = `${wepName}(으)로 자결`;
    play.deathReason = suicideCause;
    await handleMeDead(suicideCause);
  });
}

async function useBagItem(idx) {
  if (!play.me.alive || play.finished) return;
  const it = play.me.bag[idx];
  if (!it) return;
  const c = getPickedChar();
  const str = c ? (c.str || 1) : 1;

  if (it.type === 'gear' || it.type === 'smoke' || it.type === 'spray' || it.type === 'persuade') {
    await appendGameLog(`[${fmtClock()}] '${it.name}'은(는) ${it.type === 'gear' ? '가방에 휴대 중이면 자동 적용된다.' : '전투 중 [아이템] 메뉴에서 사용할 수 있다.'}`, true);
    return;
  }

  if (it.type === 'break_ring') {
    const partner = play.me.allies[0];
    if (play.gameMode !== 'lover' || !partner) {
      await appendGameLog(`[${fmtClock()}] 연인식에서 연인이 있을 때만 사용할 수 있다.`, true);
      return;
    }
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    await executeUnilateralBreakWithItem(partner, idx, it.name);
    return;
  }

  if (it.type === 'break_letter') {
    const ally = play.me.allies[0];
    if (play.gameMode === 'lover' || !ally) {
      await appendGameLog(`[${fmtClock()}] 성인식에서 동료가 있을 때만 사용할 수 있다.`, true);
      return;
    }
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    await executeUnilateralBreakWithItem(ally, idx, it.name);
    return;
  }

  if (it.type === 'heal') {
    if (play.me.hp >= play.me.maxHp) {
      play.wastefulHealCount = (play.wastefulHealCount || 0) + 1;
      if (play.wastefulHealCount >= 4) triggerMidMatchTitleToast('wasteful_healer');
    }
    const bonus = (c && c.club === '보건부') ? 2 : 0;
    const healDelta = (it.val || 3) + bonus;
    if (!play.isSolo && play.pid) {
      const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(play.pid), p_delta: healDelta, p_max_hp: MAX_HP });
      if (r && r.ok) play.me.hp = r.hp;
      else play.me.hp = Math.min(play.me.maxHp, play.me.hp + healDelta);
    } else {
      play.me.hp = Math.min(play.me.maxHp, play.me.hp + healDelta);
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
    }
    if (Array.isArray(it.cures)) it.cures.forEach(cName => removeMyCondition(cName));
    const healTag = bonus > 0 ? ' [보건부 특기: 회복량 +2]' : '';
    await appendGameLog(`[${fmtClock()}] '${it.name}' 사용 (HP ${play.me.hp}/${play.me.maxHp})${healTag}`);
    play.me.bag.splice(idx, 1);
    play.itemUseCount = (play.itemUseCount || 0) + 1;
  } else if (it.type === 'food') {
    if (play.me.hunger >= 100) {
      play.fullBellyEatCount = (play.fullBellyEatCount || 0) + 1;
      if (play.fullBellyEatCount >= 5) triggerMidMatchTitleToast('full_belly_pig');
    }
    const bonus = (c && c.club === '요리부') ? 12 : 0;
    play.me.hunger = Math.min(100, play.me.hunger + (it.val || 20) + bonus);
    if (it.hpVal) {
      if (!play.isSolo && play.pid) {
        const r = await callServerRpc('rpc_apply_player_hp_delta', { p_player_id: String(play.pid), p_delta: it.hpVal, p_max_hp: MAX_HP });
        if (r && r.ok) play.me.hp = r.hp;
        else play.me.hp = Math.min(play.me.maxHp, play.me.hp + it.hpVal);
      } else {
        play.me.hp = Math.min(play.me.maxHp, play.me.hp + it.hpVal);
        if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
      }
    }
    if (Array.isArray(it.cures)) it.cures.forEach(cName => removeMyCondition(cName));
    if (play.me.hunger >= 30) removeMyCondition('굶주림');
    if (it.name && it.name.includes('전투식량')) removeMyCondition('피로');
    const foodTag = bonus > 0 ? ' [요리부 특기: 허기 +12]' : '';
    await appendGameLog(`[${fmtClock()}] '${it.name}' 섭취 (허기 ${play.me.hunger}/100)${foodTag}`);
    play.me.bag.splice(idx, 1);
    play.itemUseCount = (play.itemUseCount || 0) + 1;
  } else if (it.type === 'weapon') {
    ensureItemUid(it);
    const strBonus = getStrBonus(str);
    const baseAtk = it.atk || 2;
    play.me.weapon = {
      name: it.name,
      baseAtk,
      atk: baseAtk + strBonus,
      kind: it.kind || '근접',
      statusEffect: it.statusEffect || null,
      statusChance: it.statusChance || 0,
      dura: it.dura ?? 6,
      maxDura: it.maxDura ?? 6,
      uid: it.uid
    };
    play.everEquippedWeapon = true;
    const effTag = (it.statusEffect && (it.statusChance || 0) > 0) ? `, ${Math.round(it.statusChance * 100)}% ${it.statusEffect}` : '';
    await appendGameLog(`[${fmtClock()}] '${it.name}' 장착 (피해 ${weaponDamageRange(baseAtk, strBonus).lo}~${weaponDamageRange(baseAtk, strBonus).hi} = 무기 ${weaponDamageRange(baseAtk, 0).lo}~${baseAtk}+근력 ${strBonus}${effTag}, 내구 ${play.me.weapon.dura}/${play.me.weapon.maxDura})`);
  } else if (it.type === 'repair') {
    if (!play.me.weapon || play.me.weapon.name === '맨손' || play.me.weapon.dura == null) {
      await appendGameLog(`[${fmtClock()}] 수리할 무기를 먼저 장착해야 한다.`, true);
      return;
    }
    const addD = it.val || 3;
    play.me.weapon.dura = Math.min(play.me.weapon.maxDura, play.me.weapon.dura + addD);
    // 가방 안의 장착 무기 객체 내구도도 함께 동기화
    const wBagItem = play.me.weapon.uid
      ? play.me.bag.find(b => b.uid === play.me.weapon.uid)
      : play.me.bag.find(b => b.type === 'weapon' && b.name === play.me.weapon.name);
    if (wBagItem) {
      wBagItem.dura = play.me.weapon.dura;
      wBagItem.desc = formatWeaponDesc({ ...wBagItem, dura: play.me.weapon.dura, maxDura: play.me.weapon.maxDura });
    }
    play.me.bag.splice(idx, 1);
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    await appendGameLog(`[${fmtClock()}] '${it.name}' 사용: '${play.me.weapon.name}' 내구도 회복 (${play.me.weapon.dura}/${play.me.weapon.maxDura}).`, true);
  } else if (it.type === 'armor') {
    play.me.shield = (play.me.shield || 0) + (it.shield || 2);
    play.me.bag.splice(idx, 1);
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    await appendGameLog(`[${fmtClock()}] '${it.name}' 착용! 보호막 +${it.shield || 2} (현재 보호 ${play.me.shield})`, true);
  } else if (it.type === 'bag_expand') {
    play.me.maxBag = (play.me.maxBag || 8) + (it.addSlots || 2);
    play.me.bag.splice(idx, 1);
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    await appendGameLog(`[${fmtClock()}] '${it.name}' 사용! 가방 최대 용량이 ${play.me.maxBag}칸으로 늘었다.`, true);
  } else if (it.type === 'mine') {
    const zObj = ISLAND_ZONES.find(z => z.id === play.me.zone);
    const dmgVal = it.dmg || 3;
    play.me.bag.splice(idx, 1);
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    play.minePlantCount = (play.minePlantCount || 0) + 1;
    if (play.minePlantCount >= 3) triggerMidMatchTitleToast('trap_artisan');
    if (!play.isSolo && play.code) {
      await callServerRpc('rpc_plant_mine', {
        p_room_code: play.code,
        p_zone: play.me.zone,
        p_owner_name: c?.name || '실험체',
        p_dmg: dmgVal
      });
    } else {
      plantedMines.push({ zone: play.me.zone, owner: c?.name || '실험체', dmg: dmgVal });
    }
    await appendGameLog(`[${fmtClock()}] 【지뢰 매설】 ${zObj ? zObj.name : '현재 구역'} 바닥에 지뢰를 숨겨 설치했다! (밟으면 HP -${dmgVal})`, true);
  } else if (it.type === 'fishing') {
    const waterZones = ['west_coast', 'south_coast', 'pier', 'reservoir', 'fishing_village', 'marsh'];
    if (!waterZones.includes(play.me.zone)) {
      await appendGameLog(`[${fmtClock()}] 이곳에는 낚싯대를 드리울 물가가 없다. (해변·선착장·저수지·어촌·습지에서 사용 가능)`, true);
      return;
    }
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    it.uses = (it.uses ?? 5) - 1;
    const catchTable = [
      { item: '생선회', msg: '싱싱한 활어를 낚아 즉시 손질했다!' },
      { item: '말린 생선', msg: '물가에 걸려 있던 건어물 꾸러미를 건져 올렸다!' },
      { item: '소라·조개 꾸러미', msg: '갯바위 틈에서 큼직한 소라와 조개를 낚아 올렸다!' },
      { item: '붕대', msg: '물속에 가라앉아 있던 방수 구급 주머니에서 붕대를 건졌다!' },
      { item: '녹슨 쇠파이프', msg: '묵직한 입질 끝에 녹슨 쇠파이프를 건져 올렸다!' },
      { item: null, msg: '찌가 흔들렸지만 젖은 해초와 낡은 장화만 걸려 올라왔다…' }
    ];
    const roll = catchTable[Math.floor(Math.random() * catchTable.length)];
    if (roll.item) {
      const ref = LOOT_ITEMS.find(x => x.name === roll.item);
      if (ref && play.me.bag.length < play.me.maxBag) {
        play.me.bag.push(ensureItemUid({ ...ref }));
        play.itemGainCount = (play.itemGainCount || 0) + 1;
        play.fishCount = (play.fishCount || 0) + 1;
        sfx.loot();
        await appendGameLog(`[${fmtClock()}] 【낚시 성공】 ${roll.msg} ('${ref.name}' 획득 · 남은 내구 ${Math.max(0, it.uses)}회)`, true);
      } else {
        play.fishCount = (play.fishCount || 0) + 1;
        await appendGameLog(`[${fmtClock()}] 【낚시】 '${roll.item}'을(를) 낚았지만 가방이 가득 차 놓아주었다.`, true);
      }
    } else {
      play.fishedOldBoot = true;
      triggerMidMatchTitleToast('old_boot');
      await appendGameLog(`[${fmtClock()}] 【낚시】 ${roll.msg} (남은 내구 ${Math.max(0, it.uses)}회)`, true);
    }
    if (it.uses <= 0) {
      play.me.bag.splice(idx, 1);
      await appendGameLog(`[${fmtClock()}] '★ 낚싯대'의 낚싯줄이 끊어져 부서졌다.`, true);
    } else {
      it.desc = `★ 희귀 · 해변/선착장/저수지/어촌에서 낚시 (${it.uses}회)`;
    }
  } else if (it.type === 'binocular') {
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
    const adjIds = curZ?.edges || [];
    const reports = adjIds.map(zid => {
      const zName = ISLAND_ZONES.find(z => z.id === zid)?.name || zid;
      const people = play.players.filter(p => p.alive && p.zone === zid).map(p => p.name);
      return `${zName}(${people.length ? people.join(', ') : '인기척 없음'})`;
    });
    await appendGameLog(`[${fmtClock()}] 【쌍안경 정찰】 인접 구역 시야 확보 → ${reports.join(' / ')}`, true);
  } else if (it.type === 'radio') {
    play.itemUseCount = (play.itemUseCount || 0) + 1;
    it.uses = (it.uses ?? 2) - 1;
    const activeZones = ISLAND_ZONES.map(z => {
      const cnt = play.players.filter(p => p.alive && p.zone === z.id).length;
      return cnt > 0 ? `${z.name}(${cnt}명)` : null;
    }).filter(Boolean);
    await appendGameLog(`[${fmtClock()}] 【비상 무전기 스캔】 현재 생존자 분포 → ${activeZones.join(', ') || '감지된 신호 없음'} (남은 배터리 ${Math.max(0, it.uses)}회)`, true);
    if (it.uses <= 0) {
      play.me.bag.splice(idx, 1);
      await appendGameLog(`[${fmtClock()}] '비상 무전기'의 배터리가 방전되어 버렸다.`, true);
    } else {
      it.desc = `섬 전체 구역별 생존자 분포 스캔 (${it.uses}회)`;
    }
  } else if (it.type === 'escape_part') {
    await appendGameLog(`[${fmtClock()}] '${it.name}'을(를) 살펴보았다. 어딘가 특별한 장소에서 쓰일 법한 물건이다.`, true);
    return;
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

async function dropBagItem(idx) {
  if (!play.me.alive || play.finished) return;
  const it = play.me.bag[idx];
  if (!it) return;
  play.me.bag.splice(idx, 1);
  unequipWeaponIfRemoved(it);
  await broadcastMyStateSync();
  await appendGameLog(`[${fmtClock()}] '${it.name}'을(를) 버렸다.`);
  refreshGameUI();
}

// =========================================================================
// 사망, 관전, 결과 보고서, HTML 로그 출력
// =========================================================================
let isSpectatingNow = false;

function resetChatInputForNewMatch() {
  const chatInp = document.getElementById('refChatInput');
  const sendBtn = document.querySelector('.ref-send-btn');
  if (chatInp) {
    chatInp.placeholder = '같은 구역 채팅 입력';
    chatInp.value = '';
    chatInp.disabled = false;
  }
  if (sendBtn) {
    sendBtn.textContent = '전송';
    sendBtn.disabled = false;
  }
}

async function handleMeDead(reason) {
  if (play.deadHandled) return;
  play.deadHandled = true;
  play.me.alive = false;
  play.me.hp = 0;
  const finalCause = reason || play.deathReason || '사망';
  play.deathReason = finalCause;
  if (play.actionTimer) { clearInterval(play.actionTimer); play.actionTimer = null; play.actionSec = 0; play.actionKind = null; }
  isSleepingNow = false;

  if (play.pid) {
    await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', play.pid);
  }
  await broadcastMyStateSync();

  sfx.death();
  sfx.deathAlert();
  const myCharName = getPickedChar()?.name || '참가자';
  const remCnt = Math.max(0, play.players.filter(p => p.alive && p.id !== play.pid).length);
  setMarqueeAlert(`${myCharName} 사망!! (${finalCause} · 생존 ${remCnt}명)`);
  await appendGameLog(`[${fmtClock()}] 【사망】 ${finalCause}(으)로 사망했습니다.`, true);
  await sb.from('room_messages').insert([{
    room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'sys',
    content: `[속보] ${myCharName} 사망 (${finalCause}) · 남은 생존 ${remCnt}명`
  }]);

  if (play.host && !play.isSolo && play.code) {
    const nextHost = play.players.find(p => !p.is_npc && p.alive && p.id !== play.pid);
    if (nextHost) {
      play.host = false;
      await sb.from('rooms').update({ host_name: nextHost.name }).eq('code', play.code);
      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: 'SYS',
        zone: 'all',
        msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'host_transfer', to: nextHost.name })
      }]);
    }
  }

  const aliveCount = play.players.filter(p => p.alive && p.id !== play.pid).length + 1;
  play.deathRank = aliveCount;
  await recordCharResult(aliveCount, false);

  if (play.isSolo) {
    await finishAndCleanupRoom('사망 종료', finalCause, aliveCount);
  } else {
    isSpectatingNow = true;
    const chatHead = document.getElementById('refChatHeadTitle');
    if (chatHead) chatHead.textContent = '채팅 (관전 · 전체 구역)';
    const chatInp = document.getElementById('refChatInput');
    if (chatInp) {
      chatInp.placeholder = play.ghostChat === 'public_ghost' ? '관전 채팅 (생존자에게도 보임)' : '유령 채팅 (사망자끼리만 보임)';
      chatInp.disabled = false;
    }
    document.getElementById('refResultActionWrap').innerHTML =
      `<button type="button" class="btn-navy" style="padding:3px 8px; font-size:11px;" onclick="openResultReport('${jsArg(finalCause)}', ${aliveCount})">내 결과 보기</button>`;
    applyChatVisibilityFilter();
    await appendGameLog(`[${fmtClock()}] 【관전 모드】 사망하여 남은 참가자들을 관전합니다.`, true);
    refreshGameUI();
    await checkMultiSpectatorEnd(finalCause);
  }
}

async function checkMultiSpectatorEnd(lastCause = '생존 종료') {
  if (play.isSolo || play.finished) return;
  const stillAliveHumans = play.players.filter(p => !p.is_npc && p.alive && p.id !== play.pid);
  const stillAliveAny = play.players.filter(p => p.alive && p.id !== play.pid);
  const actualCause = play.deathReason || lastCause;
  const actualRank = play.deathRank || Math.max(1, stillAliveAny.length + 1);
  if (stillAliveHumans.length === 0 || stillAliveAny.length <= 1) {
    await finishAndCleanupRoom('관전 종료', actualCause, actualRank, true);
  }
}

function evaluateUnlockedTitleIds(rankNum, isWin, finalCause, nextPlays, nextWins, nextCounts = {}) {
  const earned = [];
  const cause = String(finalCause || play.deathReason || '');
  const kills = play.killCount || 0;
  const combats = play.combatCount || 0;
  const searches = play.searchCount || 0;
  const itemGains = play.itemGainCount || 0;
  const itemUses = play.itemUseCount || 0;
  const moves = play.moveCount || 0;
  const socials = play.socialCount || 0;
  const distinctSocials = Array.isArray(play.socialTargets) ? play.socialTargets.length : 0;
  const allies = play.allyCount || 0;
  const hpNow = Number(play.me.hp ?? 0);
  const maxHpNow = Number(play.me.maxHp ?? MAX_HP);
  const hungerNow = Number(play.me.hunger ?? 100);
  const activeConds = (play.me.conditions || []).filter(cn => cn && cn !== '양호');
  const maxAffHearts = Math.max(0, ...Object.values(affinityMap || {}).map(Number));
  const curHour = Math.floor((play.minutes % 1440) / 60);
  const infState = (typeof infectionState !== 'undefined' && infectionState) ? infectionState : null;
  const isInfSurvWin = isWin && play.gameMode === 'infection' && (!infState || infState.myRole !== 'infected') && !cause.includes('장악 승리');

  // 감염식 모드: 감염식 전용 칭호만 판정 (성인식/연인식 일반 업적과 분리)
  if (play.gameMode === 'infection') {
    if (isWin && cause.includes('백신')) earned.push('infection_vaccine_win');
    if (isWin && (cause.includes('구조선') || cause.includes('소탕'))) earned.push('infection_dawn_win');
    if (isWin && cause.includes('장악 승리')) earned.push('infection_apex');
    if (isWin && rankNum === 1) earned.push('infection_mvp');
    if (play.vaccineCrafted) earned.push('vaccine_maker');
    if (play.dnaScanned) earned.push('dna_detective');
    if ((play.barricadeBuildCount || 0) >= 3) earned.push('fortress_builder');
    if (infState && (infState.infectedKillCount || 0) >= 3) earned.push('midnight_hunter');
    if (isInfSurvWin && !play.bittenInInfection) earned.push('flawless_quarantine');
    return [...new Set(earned)];
  }

  // 1) 모드 우승 & 상위권
  if (isWin && play.gameMode === 'adult' && !play.escapeRouteWon) earned.push('first_survivor');
  if (isWin && play.gameMode === 'lover' && !play.escapeRouteWon) earned.push('lover_pair_win');
  if (isWin && allies === 0 && (play.me.allies || []).length === 0) earned.push('lone_wolf');
  if (rankNum <= 3) earned.push('top_three');
  if (play.escapeRouteWon === 'boat') earned.push('escape_boat');
  if (play.escapeRouteWon === 'hack') earned.push('escape_hack');
  if (play.escapeRouteWon === 'flare') earned.push('escape_flare');
  if ((nextCounts.adultWins || 0) >= 3) earned.push('adult_win_3');
  if ((nextCounts.loverWins || 0) >= 3) earned.push('lover_win_3');

  // 2) 누적 참여 & 누적 우승
  if (nextPlays >= 1) earned.push('play_1');
  if (nextPlays >= 3) earned.push('play_3');
  if (nextPlays >= 5) earned.push('chronicler');
  if (nextPlays >= 10) earned.push('veteran');
  if (nextPlays >= 20) earned.push('play_20');
  if (nextPlays >= 30) earned.push('play_30');
  if (nextPlays >= 50) earned.push('play_50');
  if (nextPlays >= 75) earned.push('play_75');
  if (nextPlays >= 100) earned.push('play_100');
  if (nextWins >= 2) earned.push('win_2');
  if (nextWins >= 3) earned.push('win_3');
  if (nextWins >= 5) earned.push('win_streak_5');
  if (nextWins >= 10) earned.push('win_10');
  if (nextWins >= 20) earned.push('win_20');
  if (nextWins >= 50) earned.push('win_50');
  if ((nextCounts.top3 || 0) >= 10) earned.push('top3_10');
  if ((nextCounts.top5 || 0) >= 20) earned.push('top5_20');

  // 3) 전투 & 무장
  if (kills >= 1) earned.push('first_blood');
  if (kills >= 2) earned.push('kill_2');
  if (kills >= 4) earned.push('blood_class');
  if (kills >= 7) earned.push('island_predator');
  if (kills >= 10) earned.push('kill_10');
  if (isWin && kills >= 5 && (play.me.allies || []).length === 0) earned.push('red_graduation');
  if (isWin && combats >= 5) earned.push('iron_wall');
  if (combats >= 8) earned.push('brawler_8');
  if ((play.rangedKillCount || 0) >= 2) earned.push('sniper');
  if ((play.nightKillCount || 0) >= 2) earned.push('night_stalker');
  if (play.wonOutnumbered) earned.push('one_vs_many');
  if ((play.mineKillCount || 0) >= 1) earned.push('mine_master');
  if ((play.counterKillCount || 0) >= 1) earned.push('counter_strike');
  if ((play.statusKillCount || 0) >= 1) earned.push('status_killer');
  if ((play.weaponBrokeCount || 0) >= 1) earned.push('broken_blade');
  if (isWin && (play.me.shield || 0) > 0) earned.push('armored_victor');
  if (play.ambushWin) earned.push('ambush_survivor');

  // 4) 탐색 · 파밍 · 생존
  if (play.reachedDay2Dawn || (play.day >= 2 && curHour >= 6)) earned.push('day2_dawn');
  if (play.reachedDay3Dawn || (play.day >= 3 && curHour >= 6)) earned.push('dawn_watcher');
  if (play.reachedDay4Dawn || (play.day >= 4 && curHour >= 6)) earned.push('day4_dawn');
  if (searches >= 5) earned.push('search_5');
  if (searches >= 15) earned.push('treasure_seeker');
  if (searches >= 30) earned.push('search_30');
  if (itemGains >= 15) earned.push('hoarder_15');
  if (itemUses >= 8) earned.push('field_medic');
  if (itemUses >= 15) earned.push('master_user_15');
  if (play.supplyClaimed) earned.push('supply_hunter');
  if ((play.fishCount || 0) >= 3) earned.push('angler');
  if ((play.fishCount || 0) >= 6) earned.push('sea_master');
  if (play.nightGuardBlocked) earned.push('night_watch');
  if (moves >= 18) earned.push('wanderer');
  if (moves >= 30) earned.push('island_tour');
  if ((play.fleeCount || 0) >= 5 && rankNum <= 5) earned.push('escape_artist');

  // 5) 교류 · 동료 · 감염식 활동
  if (socials >= 1) earned.push('first_talk');
  if (allies >= 1 || (play.me.allies || []).length >= 1) earned.push('first_ally');
  if ((play.persuadeSuccessCount || 0) >= 1) earned.push('silver_tongue');
  if (maxAffHearts >= 5) earned.push('eternal_vow');
  if (isWin && (play.me.allies || []).some(a => getAffinity(a) >= 5)) earned.push('perfect_trust');
  if (play.reachedDay2NightWithAlly) earned.push('loyal_bond');
  if ((play.rescueCount || 0) >= 2) earned.push('savior');
  if ((play.careCount || 0) >= 3) earned.push('devotion');
  if ((play.giftGiveCount || 0) >= 5) earned.push('generous_giver');
  if (distinctSocials >= 6 && socials >= 15) earned.push('social_butterfly');
  if (play.vaccineCrafted) earned.push('vaccine_maker');
  if (play.dnaScanned) earned.push('dna_detective');
  if ((play.barricadeBuildCount || 0) >= 3) earned.push('fortress_builder');
  if (infState && (infState.infectedKillCount || 0) >= 3) earned.push('midnight_hunter');

  // 6) 예능 · 성향 · 수집 · NPC · 누적 공개 칭호 (36종)
  const killedNames = Array.isArray(play.killedNames) ? play.killedNames : [];
  if ((play.wastefulHealCount || 0) >= 4) earned.push('wasteful_healer');
  if ((play.fullBellyEatCount || 0) >= 5) earned.push('full_belly_pig');
  if ((play.ghostChatCount || 0) >= 20) earned.push('chatty_ghost');
  if ((play.totalSleepMinutesAll || 0) >= 720) earned.push('sleepyhead');
  if ((play.fullBagMoveCount || 0) >= 15) earned.push('pack_mule');
  if ((play.reachedDay2Dawn || (play.day >= 2 && curHour >= 6)) && moves === 0) earned.push('hikikomori');
  if ((play.totalDamageTaken || 0) >= 25 && rankNum <= 5) earned.push('human_shield');
  if ((play.darkFumbleCount || 0) >= 5) earned.push('dark_fumbler');
  if ((play.chatTalkCount || 0) >= 50) earned.push('chatterbox_50');
  if (play.sealedArmKill) earned.push('sealed_right_arm');
  if (!isWin && rankNum === 2) earned.push('final_opponent');
  if (Array.isArray(play.visitedZones) && play.visitedZones.length >= 12) earned.push('tourist_12');
  if (Array.isArray(play.uniqueWeaponsObtained) && play.uniqueWeaponsObtained.length >= 6) earned.push('weapon_collector');
  if ((play.rareFoundCount || 0) >= 4) earned.push('treasure_hunter_4');
  if ((play.minePlantCount || 0) >= 3) earned.push('trap_artisan');
  if (play.fishedOldBoot) earned.push('old_boot');
  if ((play.firstStrikeCount || 0) >= 4) earned.push('first_mover_4');
  if (kills === 0 && (play.firstStrikeCount || 0) === 0 && rankNum <= 5) earned.push('pacifist_top5');
  if (combats <= 1 && rankNum <= 8) earned.push('shadow_top8');
  if (allies === 0 && (play.me.allies || []).length === 0 && rankNum <= 5) earned.push('lone_top5');
  if (play.fedEnemy) earned.push('feed_the_enemy');
  if ((play.persuadeSuccessCount || 0) >= 2 || socials >= 10) earned.push('negotiator_8');
  if ((play.giftGiveCount || 0) >= 8) earned.push('philanthropist_8');
  if ((play.sharedMealCount || 0) >= 3) earned.push('shared_meal_3');
  if (killedNames.includes('미나모토 시즈카')) earned.push('npc_shizuka_duel');
  if (killedNames.includes('타치바나 히나타')) earned.push('npc_hinata_chef');
  if (getAffinity('아마미야 리코') >= 5) earned.push('npc_riko_bond');
  if (killedNames.includes('키지마 유키')) earned.push('npc_yuki_race');
  if (killedNames.includes('쿠로사와 렌')) earned.push('npc_ren_archer');
  if (killedNames.includes('카미야 소마')) earned.push('npc_soma_stage');
  if (killedNames.includes('사쿠라바 미오')) earned.push('npc_mio_encore');
  if (getAffinity('호시노 아카리') >= 5) earned.push('npc_akari_stars');
  if ((nextCounts.deaths || 0) >= 30) earned.push('cum_death_30');
  if (nextPlays >= 200) earned.push('cum_play_200');
  if ((nextCounts.totalKills || 0) >= 50) earned.push('cum_kill_50');
  if ((nextCounts.totalKills || 0) >= 200) earned.push('cum_kill_200');

  // 히든 칭호 판정 (43종)
  if (isWin && hpNow === 1) earned.push('hp1_miracle');
  if (isWin && hpNow >= maxHpNow) earned.push('perfect_hp_win');
  if (isWin && play.hitLowHp3 && hpNow >= maxHpNow) earned.push('phoenix_win');
  if (isWin && kills === 0) earned.push('bloodless_hand');
  if (isWin && kills === 0 && combats === 0) earned.push('untouchable_zero');
  if (isWin && !play.usedWeaponInCombat) earned.push('barehand_miracle');
  if (isWin && (play.fleeCount || 0) >= 3) earned.push('cliff_gambler');
  if (isWin && activeConds.length >= 2) earned.push('hell_returner');
  if (isWin && (play.totalSleepTicks || 0) === 0) earned.push('no_sleep_win');
  if ((play.reachedDay2Dawn || (play.day >= 2 && curHour >= 6)) && !play.hadFlashlightInNight1) earned.push('darkness_endured');
  if (isWin && hungerNow >= 90) earned.push('last_meal');
  if (isWin && hungerNow <= 15) earned.push('starving_victor');
  if (isInfSurvWin && !play.bittenInInfection) earned.push('flawless_quarantine');
  if (isWin && nextPlays >= 100) earned.push('hundredth_miracle');
  if (play.usedUnilateralBreak && (isWin || cause.includes('고독한 신부'))) earned.push('betrayer_crown');
  if (isWin && play.gameMode === 'lover' && !play.escapeRouteWon && play.brokeInitialPartner) earned.push('heartbreaker');
  if (!isWin && cause.includes('고독한 신부')) earned.push('solo_lover_end');
  if (cause.includes('비익련리') || cause.includes('동반 자결')) earned.push('falling_stars');
  if (!isWin && cause.includes('자결') && !cause.includes('비익련리') && !cause.includes('동반 자결')) earned.push('self_end');
  if (!isWin && rankNum >= TARGET_HEADCOUNT) earned.push('tragic_first');
  if (!isWin && cause.includes('폐쇄 구역')) earned.push('zone_ash');
  if (!isWin && cause.includes('지뢰')) earned.push('watch_your_step');
  if (!isWin && cause.includes('아사')) earned.push('hungry_ghost');
  if (isWin && (play.statusInflictedCount || 0) >= 4) earned.push('pain_is_youth');
  if (isWin && (play.starvingMinutesAll || 0) >= 360) earned.push('miracle_recovery');
  if (isWin && (play.nightKillCount || 0) >= 3 && kills === (play.nightKillCount || 0)) earned.push('dark_judge');
  if ((play.smokeUseCount || 0) >= 2) earned.push('smoke_master');
  if ((play.careCount || 0) >= 6) earned.push('white_angel');
  if (play.killedFormerAlly) earned.push('former_ally_kill');
  if (!isWin && play.usedUnilateralBreak) earned.push('betrayer_end');
  if (play.escapeRouteWon && (play.me.allies || []).length >= 1) earned.push('escape_together');
  if ((nextCounts.deaths || 0) >= 108) earned.push('cum_death_108');
  if (nextPlays >= 300) earned.push('cum_play_300');
  if ((nextCounts.totalKills || 0) >= 500) earned.push('cum_kill_500');
  if (nextWins >= 100) earned.push('cum_win_100');
  if ((nextCounts.bareKills || 0) >= 30) earned.push('cum_bare_30');

  return [...new Set(earned)];
}

async function recordCharResult(rankNum, isWin) {
  if (play.recordedFinish) return;
  play.recordedFinish = true;
  const c = getPickedChar();
  if (!c) {
    console.warn('[recordCharResult] picked character not found:', pickedCharId);
    return;
  }

  const safeRank = Math.max(1, Math.min(TARGET_HEADCOUNT, Math.round(Number(rankNum) || TARGET_HEADCOUNT)));
  const isInfNonFirst = (play.gameMode === 'infection' && !(isWin && safeRank === 1));
  const nextPlays = isInfNonFirst ? (c.plays || 0) : ((c.plays || 0) + 1);
  const nextWins = isInfNonFirst ? (c.wins || 0) : ((c.wins || 0) + (isWin ? 1 : 0));
  const nextBest = isInfNonFirst
    ? (c.best_rank || null)
    : (c.best_rank ? Math.min(c.best_rank, safeRank) : safeRank);

  const meta = parseCharMeta(c);
  if (!isInfNonFirst) {
    meta.ranks.unshift(safeRank);
    meta.counts = meta.counts || { top3: 0, top5: 0, adultWins: 0, loverWins: 0, deaths: 0, totalKills: 0, bareKills: 0 };
    if (safeRank <= 3) meta.counts.top3 = (meta.counts.top3 || 0) + 1;
    if (safeRank <= 5) meta.counts.top5 = (meta.counts.top5 || 0) + 1;
    if (isWin && play.gameMode === 'adult') meta.counts.adultWins = (meta.counts.adultWins || 0) + 1;
    if (isWin && play.gameMode === 'lover') meta.counts.loverWins = (meta.counts.loverWins || 0) + 1;
    if (!isWin) meta.counts.deaths = (meta.counts.deaths || 0) + 1;
    meta.counts.totalKills = (meta.counts.totalKills || 0) + (play.killCount || 0);
    meta.counts.bareKills = (meta.counts.bareKills || 0) + (play.bareKillCount || 0);
  }

  const prevOwned = new Set(meta.titles || []);
  const newlyEarned = evaluateUnlockedTitleIds(safeRank, isWin, play.deathReason, nextPlays, nextWins, meta.counts);
  const mergedTitles = new Set([...(meta.titles || []), ...newlyEarned]);
  if (mergedTitles.size >= 50 && !mergedTitles.has('title_collector_50')) {
    mergedTitles.add('title_collector_50');
    newlyEarned.push('title_collector_50');
  }
  const brandNew = newlyEarned.filter(id => !prevOwned.has(id));
  play.newUnlockedTitles = brandNew.map(id => TITLE_CATALOG.find(t => t.id === id)).filter(Boolean);
  meta.titles = [...mergedTitles];

  // 게임 중 이미 토스트를 띄운 칭호는 중복 팝업 제외하고 나머지만 팝업 표시
  const alreadyToasted = new Set(play.toastedTitleIds || []);
  const toToastNow = play.newUnlockedTitles.filter(t => !alreadyToasted.has(t.id));
  if (toToastNow.length > 0) queueTitleUnlockToasts(toToastNow);

  const serializedMeta = serializeCharMeta(meta);

  if (isInfNonFirst) {
    if (brandNew.length > 0) {
      let { error } = await sb.from('user_characters').update({ title: serializedMeta }).eq('id', c.id);
      if (error) {
        console.error('[recordCharResult:infTitle]', error);
        const retry = await sb.from('user_characters').update({ title: serializedMeta }).eq('id', c.id);
        error = retry.error;
      }
      if (!error) c.title = serializedMeta;
    }
    return;
  }

  const savePayload = {
    plays: nextPlays,
    wins: nextWins,
    best_rank: nextBest,
    title: serializedMeta
  };
  let { error } = await sb.from('user_characters').update(savePayload).eq('id', c.id);
  if (error) {
    console.error('[recordCharResult]', error);
    const retry = await sb.from('user_characters').update(savePayload).eq('id', c.id);
    error = retry.error;
    if (error) console.error('[recordCharResult:retry]', error);
  }

  c.plays = nextPlays;
  c.wins = nextWins;
  c.best_rank = nextBest;
  c.title = serializedMeta;
}

async function finishAndCleanupRoom(label, cause = '생존 종료', rankNum = 1, openReportNow = true) {
  if (play.finished) return;
  const finalCausePre = play.deathReason || cause;
  const finalRankPre = play.deathRank || rankNum;
  if (!play.recordedFinish) {
    const inferredWin = (finalRankPre === 1 && play.me.alive && !String(finalCausePre).includes('고독한 신부') && !String(finalCausePre).includes('패배'));
    await recordCharResult(finalRankPre, inferredWin);
  }
  const codeSnap = play.code;
  const wasSolo = play.isSolo;
  const wasHost = play.host;
  cleanupAllInGameBackgroundTasks();

  if (codeSnap && wasSolo) {
    await sb.from('room_battles').delete().eq('room_code', codeSnap);
    await sb.from('room_mines').delete().eq('room_code', codeSnap);
    await sb.from('room_messages').delete().eq('room_code', codeSnap);
    await sb.from('room_players').delete().eq('room_code', codeSnap);
    await sb.from('rooms').delete().eq('code', codeSnap);
  } else if (codeSnap && wasHost) {
    // 멀티플레이: 다른 참가자·연인·관전자가 엔딩/보고서를 안전히 받을 수 있도록 즉시 삭제 대신 status='finished'로 확정
    await sb.from('rooms').update({ status: 'finished' }).eq('code', codeSnap);
    await sb.from('room_battles').delete().eq('room_code', codeSnap);
    await sb.from('room_mines').delete().eq('room_code', codeSnap);
  }

  const finalCause = play.deathReason || cause;
  const finalRank = play.deathRank || rankNum;

  document.getElementById('refCodeInfo').textContent = `방 코드: ${play.code || '-'} · ${label}`;
  document.getElementById('refResultActionWrap').innerHTML =
    `<button type="button" class="btn-ivory" style="padding:4px 10px; font-size:11px;" onclick="openResultReport('${jsArg(finalCause)}', ${finalRank})">실험 결과 보고서</button>`;

  resetChatInputForNewMatch();
  if (openReportNow && document.getElementById('viewGame')?.classList.contains('active')) {
    openResultReport(finalCause, finalRank);
  }
  refreshGameUI();
  drawIslandMap();
}

let reportLogExported = false;

function dismissResultReportModal() {
  document.getElementById('reportModal').classList.remove('open');
}

function openResultReport(cause, rankNum) {
  const c = getPickedChar();
  if (!c) return;
  const isLover = play.gameMode === 'lover';
  const roleLbl = isLover ? '연인' : '동료';
  const finalCause = play.deathReason || cause;
  const finalRank = Math.max(1, Math.min(TARGET_HEADCOUNT, Number(play.deathRank || rankNum || 32)));
  const elapsedSec = Math.max(1, Math.floor((Date.now() - play.sessionStartMs) / 1000));
  const mm = Math.floor(elapsedSec / 60);
  const ss = elapsedSec % 60;
  const kills = play.killCount || 0;
  const combats = play.combatCount || 0;
  const searches = play.searchCount || 0;
  const itemGains = play.itemGainCount || 0;
  const itemUses = play.itemUseCount || 0;
  const moves = play.moveCount || 0;
  const socials = play.socialCount || 0;
  const allies = play.allyCount || 0;
  const affSum = Object.values(affinityPointsMap || {}).reduce((acc, v) => acc + Math.max(0, v - 8), 0);

  const rankRatio = (TARGET_HEADCOUNT - finalRank) / (TARGET_HEADCOUNT - 1);
  const combatScore = Math.min(100, Math.round(kills * 15 + combats * 4 + rankRatio * 10));
  const surviveScore = Math.min(100, Math.round(Math.pow(rankRatio, 1.35) * 75 + Math.min(25, (elapsedSec / 900) * 25)));
  const allyScore = Math.min(100, Math.round(allies * 18 + Math.min(35, affSum * 0.12) + rankRatio * 10));
  const socialScore = Math.min(100, Math.round(socials * 4 + Math.min(30, affSum * 0.10) + rankRatio * 8));
  const judgeScore = Math.min(100, Math.round(searches * 4 + moves * 3 + rankRatio * 15));
  const agilityScore = Math.min(100, Math.round(moves * 3.5 + Math.max(0, combats - kills) * 4 + rankRatio * 20));
  const witScore = Math.min(100, Math.round(itemGains * 4.5 + itemUses * 5.5 + rankRatio * 12));
  const actionScore = Math.min(100, Math.round((searches + moves + combats + socials + itemUses) * 2.2 + rankRatio * 12));
  const copeScore = Math.min(100, Math.round(itemUses * 6 + kills * 8 + (play.me.hp > 0 ? play.me.hp * 1.2 : 0) + rankRatio * 15));

  const avgMetric = (combatScore + surviveScore + allyScore + socialScore + judgeScore + agilityScore + witScore + actionScore + copeScore) / 9;
  const totalScore = Math.round(rankRatio * 40 + avgMetric * 0.60);

  let grade = 'D';
  if (finalRank === 1 && totalScore >= 85) grade = 'S';
  else if (finalRank <= 3 && totalScore >= 72) grade = 'A';
  else if (finalRank <= 10 && totalScore >= 52) grade = 'B';
  else if (finalRank <= 20 && totalScore >= 34) grade = 'C';
  else grade = 'D';

  // 상세 사후 분석 총평 생성 (행동 패턴 · 전투 · 유대 · 자원 · 최후 원인 종합 분석)
  const comments = [];

  // 1. 순위 및 생존 기간 평가
  if (finalRank === 1) {
    comments.push(isLover
      ? `제 57회 연인식의 최후의 연인으로 기록되며 지옥 같은 섬의 문을 함께 열었다.`
      : `제 57회 성인식의 최후의 1인으로 살아남아 압도적인 생존력을 증명했다.`);
  } else if (finalRank <= 3) {
    comments.push(`${play.day}일차(${mm}분 ${ss}초)까지 최후반부 접전을 버텨내며 최상위권(${finalRank}위)에 올랐으나 우승 문턱에서 아쉽게 발걸음을 멈췄다.`);
  } else if (finalRank <= 10) {
    comments.push(`${play.day}일차까지 침착하게 국면을 풀어나가며 상위 10위권(${finalRank}위)에 안착하는 준수한 성과를 거두었다.`);
  } else if (finalRank >= 25) {
    comments.push(`시뮬레이션 초반부(${finalRank}위)에 너무 이르게 탈락하면서 준비된 기량과 전략을 미처 펼쳐 보이지 못했다.`);
  } else {
    comments.push(`${play.day}일차(${mm}분 ${ss}초)까지 생존하며 ${finalRank}위로 실험을 마감했다.`);
  }

  // 2. 전투 및 교전 성향 분석
  if (kills >= 4) {
    comments.push(`직접 ${kills}명을 제압하고 ${combats}회의 교전을 주도하며 섬 전체를 위협하는 최상위 포식자로 군림했다.`);
  } else if (kills >= 1) {
    comments.push(`총 ${combats}회의 교전 끝에 ${kills}명을 직접 쓰러뜨리며 결정적인 순간마다 날카로운 전투 감각을 발휘했다.`);
  } else if (combats === 0) {
    comments.push(`단 한 차례의 정면 교전도 허용하지 않고 철저히 기척을 숨기는 은신·회피 위주의 플레이를 펼쳤다.`);
  } else {
    comments.push(`${combats}차례의 위기 상황 속에서도 무리한 살상 대신 도주와 설득으로 활로를 모색하는 신중함을 보였다.`);
  }

  // 3. 대인 관계 · 유대 및 사교성 분석
  if (allies >= 1 && affSum >= 60) {
    comments.push(`${roleLbl}와(과) 깊은 신뢰를 쌓고 주변 인물들과도 두루 교류(${socials}회)하며 정서적·전술적 유대를 극대화했다.`);
  } else if (allies >= 1) {
    comments.push(`고립을 피하고 ${roleLbl}와(과) 손을 맞잡아 서로의 빈틈을 보완하는 협력 생존 전략을 택했다.`);
  } else if (socials >= 6) {
    comments.push(`고정된 ${roleLbl} 없이도 여러 참가자와 적극적으로 대화·교류(${socials}회)하며 호감도와 정보를 폭넓게 확보했다.`);
  } else {
    comments.push(`타인과의 접촉을 극도로 절제한 채 처음부터 끝까지 냉철한 단독 행동을 고수했다.`);
  }

  // 4. 탐색 · 기동 및 자원 대처력 분석
  if (searches >= 7 && itemUses >= 4) {
    comments.push(`부지런한 구역 탐색(${searches}회, 획득 ${itemGains}개)과 적재적소의 소모품 활용(${itemUses}회)으로 위기 관리 능력이 빛났다.`);
  } else if (moves >= 6) {
    comments.push(`폐쇄 구역을 피해 섬 전역(${moves}회 이동)을 기민하게 누비며 유리한 위치를 선점하려 애썼다.`);
  } else if (searches <= 1 && itemUses === 0) {
    comments.push(`물자 확보와 보급품 활용이 부족해 후반 소모전에서 불리한 조건을 안고 싸워야 했다.`);
  }

  // 5. 최후 종료 사유 코멘트
  if (finalCause.includes('폭발')) {
    comments.push(`최후에는 금지 구역 폐쇄 타이밍을 놓치며 목걸이 폭발이라는 비극적 결말을 맞았다.`);
  } else if (finalCause.includes('출혈') || finalCause.includes('중독')) {
    comments.push(`전투 후 남은 '${finalCause}' 상태이상을 제때 치료하지 못해 서서히 체력이 소진되었다.`);
  } else if (finalCause.includes('아사')) {
    comments.push(`식량 고갈로 인한 극심한 굶주림을 이기지 못하고 쓰러졌다.`);
  } else if (finalCause.includes('자결') || finalCause.includes('비익련리')) {
    comments.push(`타인의 손이 아닌 스스로의 의지로 마지막 선택을 내리며 실험의 막을 내렸다.`);
  }

  const finalComment = comments.join(' ');

  const metrics = [
    ['전투력', combatScore, `처치 ${kills}명 · 교전 ${combats}회`],
    ['생존력', surviveScore, `${finalRank}위 · ${play.day}일차 (${mm}분 ${ss}초)`],
    ['교류력', allyScore, `${roleLbl} 영입 ${allies}명`],
    ['사교성', socialScore, `대화·교류 ${socials}회`],
    ['판단력', judgeScore, `탐색 ${searches}회 · 이동 ${moves}회`],
    ['순발력', agilityScore, `위기 회피·기동 대응`],
    ['기지력', witScore, `획득 ${itemGains}개 · 사용 ${itemUses}회`],
    ['행동력', actionScore, `총 유효 행동 ${searches + moves + combats + socials + itemUses}회`],
    ['대처력', copeScore, `종료 시 HP ${play.me.hp}/${play.me.maxHp} · 허기 ${play.me.hunger}`]
  ];

  lastExportReportPayload = { cause: finalCause, rankNum: finalRank, grade, totalScore, finalComment };
  const safeRepAv = safeImgUrl(play.me.avatar);
  const eqTitleTxt = getEquippedTitleText(c);
  const newTitles = Array.isArray(play.newUnlockedTitles) ? play.newUnlockedTitles : [];
  const newTitlesHtml = newTitles.length
    ? `<div style="border:2px solid currentColor;padding:7px 9px;font-size:11px;line-height:1.5;margin-bottom:8px;max-height:110px;overflow-y:auto;">
         <div style="font-weight:bold;margin-bottom:3px;">[신규 칭호 획득 · ${newTitles.length}종]</div>
         ${newTitles.map(t => `<div>· <strong>${esc(t.name)}</strong> — ${esc(t.desc)}</div>`).join('')}
       </div>`
    : '';

  const card = document.getElementById('reportCard');
  card.innerHTML = `
    <button type="button" class="report-close-x" title="보고서 닫고 관전 계속하기" onclick="dismissResultReportModal()">✕</button>
    <div class="report-title">실험 결과 보고서 - 제 ${c.plays || 1}회</div>
    <div class="report-top">
      <div class="report-portrait">${safeRepAv ? `<img src="${safeRepAv}" alt="">` : esc(c.name.slice(0, 1))}</div>
      <div>
        <div style="font-size:15px;font-weight:bold;">${eqTitleTxt ? `<span style="font-size:11px;opacity:0.85;">[${esc(eqTitleTxt)}]</span> ` : ''}${esc(c.name)}</div>
        <div style="font-size:12px;">실험체-${c.exp_number} · ${esc(c.club)}</div>
        <div style="font-size:12px;">${finalRank}위 / ${TARGET_HEADCOUNT}명 · ${mm}분 ${ss}초 생존 (종합 ${totalScore}점)</div>
        <div style="font-size:11px;opacity:0.8;margin-top:3px;">사유: ${esc(finalCause)}</div>
      </div>
    </div>
    <div class="report-grade-stamp">
      <span style="font-size:9px;">등급</span>
      <span style="font-size:24px;line-height:1;">${grade}</span>
    </div>
    <div class="report-bars">
      ${metrics.map(([k, v, desc]) => `
        <div class="report-bar-row">
          <span>${esc(k)}</span>
          <div class="report-bar-track"><div class="report-bar-fill" data-w="${v}%"></div></div>
          <span style="opacity:0.85;font-size:10px;">${esc(desc)}</span>
        </div>`).join('')}
    </div>
    ${newTitlesHtml}
    <div style="border:2px solid currentColor;padding:8px;font-size:11px;line-height:1.55;margin-bottom:8px;max-height:92px;overflow-y:auto;">
      <strong>[사후 분석 총평]</strong> ${esc(finalComment)}
    </div>
    <input type="text" class="txt-input" id="reportMemoIn" placeholder="한줄 소감을 남기세요 (선택)" maxlength="60" style="margin-bottom:8px;">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
      <button type="button" class="btn-navy" style="width:100%;font-weight:bold;" onclick="exportTistoryHtmlLog()">로그 출력하기 (HTML)</button>
      <button type="button" class="btn-ivory" style="width:100%;" onclick="closeReportToLobby()">다음 시뮬레이션으로 ▶</button>
    </div>`;

  document.getElementById('reportModal').classList.add('open');
  requestAnimationFrame(() => {
    card.querySelectorAll('.report-bar-fill').forEach(el => { el.style.width = el.dataset.w; });
  });
}

function exportTistoryHtmlLog() {
  const payload = lastExportReportPayload || {};
  const cause = payload.cause || '실험 종료';
  const rankNum = payload.rankNum || 1;
  const grade = payload.grade || 'B';
  const totalScore = payload.totalScore || 0;
  const finalComment = payload.finalComment || '';

  const c = getPickedChar();
  if (!c) return;
  const memo = (document.getElementById('reportMemoIn')?.value || '').trim();
  const nowDate = new Date().toLocaleString('ko-KR');
  const rawLogs = Array.isArray(fullSessionChatLog) ? fullSessionChatLog : [];
  const isGhostEntry = (item) => Boolean(item && (item.isGhost || String(item.sender || '').startsWith('[사망]')));
  const isMono = currentUiTheme === 'mono';

  const zoneGroups = new Map();
  const ghostLogs = [];
  rawLogs.forEach(item => {
    if (isGhostEntry(item)) {
      ghostLogs.push(item);
      return;
    }
    const zKey = item.zoneName || '섬 전체';
    if (!zoneGroups.has(zKey)) zoneGroups.set(zKey, []);
    zoneGroups.get(zKey).push(item);
  });
  if (ghostLogs.length > 0) {
    zoneGroups.set('사망자 대화', ghostLogs);
  }

  let zonesSectionHtml = '';
  if (zoneGroups.size === 0) {
    zonesSectionHtml = `<div class="empty-note">기록된 구역별 대화 내역이 없습니다.</div>`;
  } else {
    zoneGroups.forEach((items, zName) => {
      const isGhostSection = zName === '사망자 대화';
      const rowsHtml = items.map(item => {
        if (item.isSys) {
          return `<div class="sys-line"><span class="sys-badge">방송</span> [${esc(item.time)}] ${esc(item.text)}</div>`;
        }
        const cleanName = String(item.sender || '').replace(/^\[사망\]\s*/, '').trim();
        const isGhost = isGhostEntry(item);
        const safeAv = safeImgUrl(item.avatar);
        const avHtml = safeAv ? `<img src="${safeAv}" alt="">` : `<span>${esc(cleanName.slice(0, 1) || '?')}</span>`;
        const ghostZoneMeta = isGhostSection && item.zoneName ? ` <span class="chat-time">[${esc(item.zoneName)}]</span>` : '';

        return `
          <div class="chat-row ${isGhost ? 'is-ghost' : ''}">
            <div class="chat-av">${avHtml}</div>
            <div class="chat-body">
              <div class="chat-meta"><strong>${esc(item.sender)}</strong>${ghostZoneMeta} <span class="chat-time">${esc(item.time)}</span></div>
              <div class="chat-bubble">${esc(item.text)}</div>
            </div>
          </div>`;
      }).join('');

      zonesSectionHtml += `
        <section class="zone-block">
          <div class="zone-header"><span>■ ${esc(zName)}</span><span class="zone-count">대화 ${items.length}건</span></div>
          <div class="zone-body">${rowsHtml}</div>
        </section>`;
    });
  }

  const themeCss = isMono ? `
    body { background: #E0E0DE; color: #2D2D2D; }
    .archive-sheet { background: #E0E0DE; border: 3px solid #2D2D2D; box-shadow: 0 0 0 3px #E0E0DE, inset 0 0 0 2px #2D2D2D; }
    .doc-header { border-bottom: 2px solid #2D2D2D; }
    .doc-sub { color: #555553; }
    .doc-stamp { background: #2D2D2D; color: #E0E0DE; border: 2px solid #2D2D2D; }
    .summary-grid { background: #EBEBE9; border: 2px solid #2D2D2D; }
    .summary-item span.lbl { background: #2D2D2D; color: #E0E0DE; }
    .comment-box { background: #D6D6D3; border: 2px solid #2D2D2D; }
    .section-bar { background: #2D2D2D; color: #E0E0DE; }
    .zone-block { background: #EBEBE9; border: 2px solid #2D2D2D; }
    .zone-header { background: #D6D6D3; border-bottom: 2px solid #2D2D2D; color: #2D2D2D; }
    .chat-av { background: #2D2D2D; color: #E0E0DE; border: 1px solid #2D2D2D; }
    .chat-meta { color: #555553; }
    .chat-bubble { background: #E0E0DE; color: #2D2D2D; border: 1px solid #2D2D2D; }
    .sys-line { background: #D6D6D3; border-left: 3px solid #2D2D2D; color: #2D2D2D; }
    .sys-badge { background: #2D2D2D; color: #E0E0DE; }
  ` : `
    body { background: #182036; color: #eae2ce; }
    .archive-sheet {
      background: #141c30;
      border: 3px solid #eae2ce;
      box-shadow: 0 0 0 3px #090d18, inset 0 0 0 2px #090d18, inset 0 0 0 4px #2c3e68;
    }
    .doc-header { border-bottom: 2px solid #6f89bd; }
    .doc-title-main { color: #f5efe2; text-shadow: 2px 2px 0 #090d18; }
    .doc-sub { color: #9ab4e6; }
    .doc-stamp { background: #eae2ce; color: #141c30; border: 2px solid #090d18; box-shadow: inset 1px 1px 0 #ffffff; }
    .summary-grid { background: #101729; border: 2px solid #6f89bd; }
    .summary-item span.lbl { background: #eae2ce; color: #141c30; }
    .comment-box { background: #1b2642; border: 2px solid #8ea3cc; color: #dce8ff; }
    .section-bar { background: #eae2ce; color: #141c30; border: 2px solid #090d18; }
    .zone-block { background: #101729; border: 2px solid #6f89bd; }
    .zone-header { background: #1d2947; border-bottom: 2px solid #6f89bd; color: #f5efe2; }
    .chat-av { background: #18233d; color: #eae2ce; border: 1px solid #8ea3cc; }
    .chat-meta { color: #8eb8ff; }
    .chat-bubble { background: #192642; color: #e8effc; border: 1px solid #526a9c; }
    .sys-line { background: #152038; border-left: 3px solid #8eb8ff; color: #9ec2ff; }
    .sys-badge { background: #eae2ce; color: #141c30; }
  `;

  const doc = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>戀人式 기록부 — ${esc(c.name)} (제 ${c.plays || 1}회)</title>
<style>
  @import url('https://cdn.jsdelivr.net/npm/galmuri@latest/dist/galmuri.css');
  @font-face {
    font-family: 'DungGeunMo';
    src: url('https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/DungGeunMo.woff') format('woff'),
         url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/DungGeunMo.woff') format('woff');
    font-weight: normal; font-style: normal; font-display: swap;
  }
  * { box-sizing: border-box; font-family: 'DungGeunMo', 'Galmuri11', monospace; image-rendering: pixelated; }
  body { margin: 0; padding: 28px 16px; line-height: 1.65; }
  .archive-sheet { max-width: 820px; margin: 0 auto; padding: 26px; }
  .doc-header { padding-bottom: 14px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px; }
  .doc-title-main { font-size: 23px; font-weight: bold; letter-spacing: 2px; }
  .doc-sub { font-size: 12px; margin-top: 4px; }
  .doc-stamp { padding: 6px 14px; font-size: 14px; font-weight: bold; }
  .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; padding: 14px; margin-bottom: 14px; font-size: 13px; }
  .summary-item span.lbl { display: inline-block; padding: 1px 6px; font-size: 11px; margin-right: 6px; font-weight: bold; }
  .comment-box { padding: 12px 14px; font-size: 13px; margin-bottom: 22px; line-height: 1.65; }
  .section-bar { padding: 7px 14px; font-size: 14px; margin-bottom: 14px; display: flex; justify-content: space-between; font-weight: bold; letter-spacing: 1px; }
  .zone-block { margin-bottom: 16px; }
  .zone-header { padding: 6px 12px; display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; }
  .zone-body { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
  .chat-row { display: flex; gap: 10px; align-items: flex-start; }
  .chat-row.is-ghost { opacity: 0.72; }
  .chat-av { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
  .chat-av img { width: 100%; height: 100%; object-fit: cover; }
  .chat-meta { font-size: 11px; margin-bottom: 3px; }
  .chat-bubble { padding: 6px 10px; font-size: 13px; word-break: break-word; }
  .sys-line { padding: 5px 10px; font-size: 12px; }
  .sys-badge { display: inline-block; padding: 0 5px; font-size: 10px; font-weight: bold; margin-right: 4px; }
  .empty-note { text-align: center; padding: 24px; opacity: 0.7; font-size: 13px; }
  ${themeCss}
</style>
</head>
<body>
<div class="archive-sheet">
  <header class="doc-header">
    <div>
      <div class="doc-title-main">戀人式 · 實驗現場 대화 기록부</div>
      <div class="doc-sub">제 57 회 시뮬레이션 아카이브 · ${esc(nowDate)}</div>
    </div>
    <div class="doc-stamp">최종 ${rankNum}위 · 등급 ${esc(grade)} (${totalScore}점)</div>
  </header>
  <div class="summary-grid">
    <div class="summary-item"><span class="lbl">실험체</span>${esc(c.name)} (No.${c.exp_number})</div>
    <div class="summary-item"><span class="lbl">소속</span>${esc(c.club)}</div>
    <div class="summary-item"><span class="lbl">종료 사유</span>${esc(cause)}</div>
    <div class="summary-item"><span class="lbl">누적 회차</span>제 ${c.plays || 1}회차 실험</div>
  </div>
  <div class="comment-box">
    <div><strong>[사후 분석 총평]</strong> ${esc(finalComment)}</div>
    ${memo ? `<div style="margin-top:6px;font-weight:bold;">[실험체 한줄 소감] "${esc(memo)}"</div>` : ''}
  </div>
  ${typeof buildInfectionExportSummaryHtml === 'function' ? buildInfectionExportSummaryHtml(cause) : ''}
  <div class="section-bar"><span>■ 구역별 현장 대화 아카이브</span><span>총 ${zoneGroups.size}개 섹션 · ${rawLogs.length}건</span></div>
  ${zonesSectionHtml}
</div>
</body>
</html>`;

  const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `연인식_${c.name}_${c.plays || 1}회차_장소별기록부.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  reportLogExported = true;
}
async function closeReportToLobby() {
  if (!reportLogExported) {
    openConfirmModal(
      '로그 미출력 확인',
      '로그를 아직 출력하지 않았습니다. 출력하지 않고 다음 시뮬레이션으로 이동할까요?',
      '출력 안 하고 이동',
      '돌아가기',
      async () => {
        document.getElementById('reportModal').classList.remove('open');
        play.code = null;
        play.pid = null;
        await startWithCurrentChar();
      }
    );
    return;
  }
  document.getElementById('reportModal').classList.remove('open');
  play.code = null;
  play.pid = null;
  await startWithCurrentChar();
}

// =========================================================================
// 컷신 & 성인식/연인식 엔딩
// =========================================================================
function startCutscene(slides, onComplete, headerTag = '第 57 回') {
  cutsceneQueue = Array.isArray(slides) ? slides : [];
  cutsceneIdx = 0;
  cutsceneDoneCallback = onComplete || null;
  cutsceneWaitingPeers = false;

  const modal = document.getElementById('cutsceneModal');
  const hTag = document.getElementById('cutsceneHeaderTag');
  const skipBtn = document.getElementById('cutsceneSkipBtn');
  if (!modal || !cutsceneQueue.length) {
    if (cutsceneDoneCallback) cutsceneDoneCallback();
    return;
  }
  if (hTag) hTag.textContent = headerTag;
  if (skipBtn) skipBtn.style.display = '';
  play.paused = true;
  modal.classList.add('open');
  renderCutsceneSlide();
}

function renderCutsceneSlide() {
  const slide = cutsceneQueue[cutsceneIdx];
  if (!slide) return finishCutscene();
  const visBox = document.getElementById('cutsceneVisualBox');
  const dlgBox = document.getElementById('cutsceneDialogue');
  const curEl = document.getElementById('cutsceneCursor');
  if (visBox) visBox.innerHTML = slide.visual || '';
  if (dlgBox) dlgBox.innerHTML = slide.text || '';
  if (curEl) curEl.textContent = (cutsceneIdx >= cutsceneQueue.length - 1) ? '■' : '▼';
}

function advanceCutscene() {
  if (cutsceneWaitingPeers) return;
  sfx.click();
  cutsceneIdx++;
  if (cutsceneIdx >= cutsceneQueue.length) finishCutscene();
  else renderCutsceneSlide();
}

function skipCutscene() {
  if (cutsceneWaitingPeers) return;
  sfx.click();
  finishCutscene();
}

async function finishCutscene() {
  const modal = document.getElementById('cutsceneModal');
  if (modal) modal.classList.remove('open');
  play.paused = false;
  const cb = cutsceneDoneCallback;
  cutsceneDoneCallback = null;
  if (cb) await cb();
}

function buildOpeningCutscenes(c) {
  const wepName = play.me.bag[0]?.name || '무기';
  const foodName = play.me.bag[1]?.name || '식량';
  const utilName = play.me.bag[2]?.name || '도구';

  const fixedVisual = play.gameMode === 'lover'
    ? `<div style="font-size:28px;letter-spacing:6px;color:#eae2ce;">第 57 回 · 戀人式</div><div style="font-size:12px;color:#8eb8ff;margin-top:8px;">— 연인식 프로젝트 —</div>`
    : `<div style="font-size:28px;letter-spacing:6px;color:#eae2ce;">第 57 回 · 成人式</div><div style="font-size:12px;color:#8eb8ff;margin-top:8px;">— 성인식 프로젝트 —</div>`;

  const bagSlide = {
    visual: fixedVisual,
    text: `가방을 열어보니 <strong>[${esc(wepName)}]</strong>, <strong>[${esc(foodName)}]</strong>, <strong>[${esc(utilName)}]</strong>이(가) 들어 있었다.`
  };

  if (play.gameMode === 'lover') {
    const pName = play.initialPartnerName || play.me.allies[0] || '반려';
    return [
      { visual: fixedVisual, text: `차가운 철문이 닫히고, 목에 채워진 쇠목걸이에서 낮은 전자음이 울린다.` },
      { visual: fixedVisual, text: `목걸이가 붉게 점멸하며 당신의 반려로 <strong>[${esc(pName)}]</strong>을(를) 지정했다.` },
      { visual: fixedVisual, text: `이 섬을 나갈 수 있는 것은 오직 <strong>살아남은 한 연인</strong>뿐. 제 57회 연인식이 시작된다.` },
      bagSlide
    ];
  }

  return [
    { visual: fixedVisual, text: `눈을 뜨자 낯선 섬의 서늘한 바닷바람과 함께 목걸이의 잠금장치가 맞물렸다.` },
    { visual: fixedVisual, text: `<strong>"오직 1명만이 어른이 되어 섬을 나간다."</strong> 동맹을 맺더라도 마지막 순간엔 단 한 명만 남는다.` },
    { visual: fixedVisual, text: `시간마다 금지 구역이 늘어난다. 살아남아 섬의 문을 열어라.` },
    bagSlide
  ];
}

async function playAdultWinEnding() {
  if (endgameTriggered) return;
  endgameTriggered = true;
  closeCenterModal();
  play.deathReason = '제 57회 성인식 최후의 1인 우승';
  play.deathRank = 1;
  await recordCharResult(1, true);
  const c = getPickedChar();
  startCutscene([
    { visual: `<div style="font-size:22px;">【 成人式 · 최후의 1인 】</div>`, text: `섬의 모든 소음이 멎었다. 살아남은 숨결은 오직 <strong>${esc(c?.name || '당신')}</strong> 하나뿐이다.` },
    { visual: `<div style="font-size:20px;font-weight:bold;">생존자 : ${esc(c?.name || '실험체')} (1위)</div>`, text: `제 57회 성인식 종료. 당신은 홀로 바깥세상으로 걸어 나갔다.` }
  ], async () => {
    await finishAndCleanupRoom('성인식 우승', play.deathReason, 1, true);
  }, '第 57 回 · 成人式 終幕');
}

async function playAdultSacrificeEnding(allyName) {
  if (endgameTriggered) return;
  endgameTriggered = true;
  closeCenterModal();
  play.deathReason = `${allyName}의 희생으로 성인식 최종 생존`;
  play.deathRank = 1;
  await recordCharResult(1, true);
  const allyRow = play.players.find(p => p.name === allyName);
  if (allyRow) {
    allyRow.alive = false;
    allyRow.hp = 0;
    await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', allyRow.id);
  }
  startCutscene([
    { visual: `<div style="font-size:18px;">【 최종 국면 · 2인 생존 】</div>`, text: `남은 사람은 당신과 <strong>${esc(allyName)}</strong> 단 두 명뿐. ${esc(allyName)}이(가) 무기를 내려놓고 당신을 향해 웃어 보였다.` },
    { visual: `<div style="font-size:20px;font-weight:bold;">엔딩 · 남겨진 자의 걸음</div>`, text: `총성과 함께 ${esc(allyName)}의 목걸이가 멈췄다. 당신은 그 희생을 가슴에 품은 채 열린 문 밖으로 걸어 나갔다.` }
  ], async () => {
    await finishAndCleanupRoom('동료 희생 엔딩', play.deathReason, 1, true);
  }, '第 57 回 · 犧牲 終幕');
}

async function playLoverPairWinEnding(partnerName) {
  if (endgameTriggered) return;
  endgameTriggered = true;
  closeCenterModal();
  play.deathReason = `${partnerName}과(와) 함께 제 57회 연인식 공동 우승`;
  play.deathRank = 1;
  await recordCharResult(1, true);
  const c = getPickedChar();
  startCutscene([
    { visual: `<div style="font-size:22px;">【 戀人式 · 최후의 연인 】</div>`, text: `섬에는 <strong>${esc(c?.name || '당신')}</strong>과(와) <strong>${esc(partnerName)}</strong> 단 두 사람만이 남았다.` },
    { visual: `<div style="font-size:20px;font-weight:bold;">공동 우승 : ${esc(c?.name || '당신')} & ${esc(partnerName)}</div>`, text: `제 57회 연인식 종료. 두 사람은 서로의 손을 맞잡은 채 함께 걸어 나갔다.` }
  ], async () => {
    await finishAndCleanupRoom('연인식 공동 우승', play.deathReason, 1, true);
  }, '第 57 回 · 戀人式 終幕');
}

async function playLoverSolitudeDeathEnding() {
  if (endgameTriggered) return;
  endgameTriggered = true;
  closeCenterModal();
  play.deathReason = '연인식 규칙 위반 처형 (고독한 신부)';
  play.deathRank = 1;
  await recordCharResult(1, false);
  startCutscene([
    { visual: `<div style="font-size:20px;">【 경고 · 반려 부재 】</div>`, text: `최후의 1인이 되었지만, 당신의 곁에는 함께할 짝이 남아 있지 않다.` },
    { visual: `<div style="font-size:20px;font-weight:bold;">엔딩 · 고독한 신부</div>`, text: `붉은 경고음과 함께 목걸이가 폭발했다.` }
  ], async () => {
    play.me.alive = false;
    play.me.hp = 0;
    if (play.pid) await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', play.pid);
    await finishAndCleanupRoom('고독사 처형', play.deathReason, 1, true);
  }, '第 57 回 · 規則 違反');
}

async function triggerLoverDoubleSuicide(partnerName) {
  if (endgameTriggered || !play.me.alive) return;
  openConfirmModal(
    '동반 자결 확인',
    `${partnerName}과(와) 목걸이를 맞대고 함께 생을 마감하시겠습니까?`,
    '함께 끝낸다',
    '취소',
    async () => {
      if (!play.isSolo && play.code && isHumanPlayerName(partnerName)) {
        const c = getPickedChar();
        await sb.from('room_messages').insert([{
          room_code: play.code,
          sender: c?.name || '유저',
          zone: play.me.zone,
          msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'lover_pact_end', to: partnerName })
        }]);
      }
      await playDoubleSuicideEnding(partnerName);
    }
  );
}

async function playDoubleSuicideEnding(partnerName) {
  if (endgameTriggered) return;
  endgameTriggered = true;
  closeCenterModal();
  const aliveCnt = Math.max(2, play.players.filter(p => p.alive).length);
  play.deathReason = `${partnerName}과(와) 동반 자결 (비익련리)`;
  play.deathRank = aliveCnt;
  await recordCharResult(aliveCnt, false);
  startCutscene([
    { visual: `<div style="font-size:20px;">【 맹세의 끝 】</div>`, text: `당신과 <strong>${esc(partnerName)}</strong>은(는) 서로를 해치는 대신 같은 선택을 내렸다.` },
    { visual: `<div style="font-size:20px;font-weight:bold;">엔딩 · 비익련리 (比翼連理)</div>`, text: `눈부신 섬광과 함께 두 사람의 시간이 동시에 멈췄다.` }
  ], async () => {
    play.me.alive = false;
    play.me.hp = 0;
    if (play.pid) await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', play.pid);
    await finishAndCleanupRoom('비익련리 엔딩', play.deathReason, aliveCnt, true);
  }, '第 57 回 · 比翼連理');
}

// =========================================================================
// 탈출 루트 3종 (구명정 / 목걸이 해킹 / 3일차 헬기 구조 신호)
// =========================================================================
function getTeamCombinedBagItems() {
  const list = [...(play.me.bag || [])];
  for (const aName of (play.me.allies || [])) {
    const aRow = play.players.find(p => p.name === aName && p.alive && p.zone === play.me.zone);
    if (!aRow) continue;
    const st = getParticipantState(aName);
    if (Array.isArray(st?.bag)) list.push(...st.bag);
  }
  return list;
}

function getAvailableEscapeRoute() {
  if (!play.me.alive || play.finished) return null;
  const z = play.me.zone;
  const c = getPickedChar();
  const names = new Set(getTeamCombinedBagItems().map(i => i?.name));

  // 루트 ① 선착장 구명정 탈출 (배터리 + 연료통 + 전파 교란기)
  if (z === 'pier' && names.has('★ 선박 배터리') && names.has('★ 보트 연료통') && names.has('★ 전파 교란기')) {
    return {
      key: 'boat',
      secs: 20,
      btnText: '구명정 시동 걸기 (20초)',
      alertText: '선착장에서 구명정 시동음이 울립니다!!',
      title: '선착장 구명정 탈출',
      zoneName: '선착장'
    };
  }

  // 루트 ② 등대 송신탑 목걸이 제어 해킹 (보안 키카드 + 방송실 암호 메모 · 재주 비례 시간 단축)
  if (z === 'lighthouse' && names.has('★ 보안 키카드') && names.has('★ 방송실 암호 메모')) {
    const hackSecs = Math.max(12, 22 - ((c?.dex || 1) * 2));
    return {
      key: 'hack',
      secs: hackSecs,
      btnText: `송신탑 단말기 조작 (${hackSecs}초)`,
      alertText: '등대 송신탑에서 목걸이 제어 해킹 신호가 감지되었습니다!!',
      title: '등대 목걸이 제어 해킹',
      zoneName: '등대'
    };
  }

  // 루트 ③ 3일차 이후 절벽/등대 헬기 구조 신호 발신 (비상 무전기 + 조명탄/연막탄)
  const hasFlare = names.has('★ 조명탄') || names.has('★ 섬광 연막탄') || names.has('★ 연막탄');
  if ((play.day || 1) >= 3 && (z === 'cliff' || z === 'lighthouse') && names.has('비상 무전기') && hasFlare) {
    const zNm = z === 'cliff' ? '절벽' : '등대';
    return {
      key: 'flare',
      secs: 25,
      btnText: `구조 신호 발신 (25초)`,
      alertText: `${zNm} 상공에 붉은 구조 신호탄과 무전 신호가 포착되었습니다!!`,
      title: `${zNm} 헬기 구조 신호 탈출`,
      zoneName: zNm
    };
  }

  return null;
}

async function startEscapeRoute(routeKey) {
  if (!play.me.alive || play.finished || play.actionSec > 0 || play.paused || isSleepingNow) return;
  const route = getAvailableEscapeRoute();
  if (!route || route.key !== routeKey) {
    await appendGameLog(`[${fmtClock()}] 조건이 맞지 않아 작동시킬 수 없다.`, true);
    return;
  }

  const c = getPickedChar();
  const myName = c?.name || '실험체';
  play.actionKind = 'escape';
  play.actionTargetZone = route.key;
  play.actionSec = route.secs;

  const alertNews = `[속보] 【탈출 감지】 ${route.alertText} (${route.secs}초 후 이탈)`;
  sfx.beep();
  setMarqueeAlert(`【탈출 감지】 ${route.alertText}`);
  await appendGameLog(`[${fmtClock()}] 【탈출 시도】 ${route.title}을(를) 시작했다! (${route.secs}초간 버텨야 합니다)`, true);
  if (!play.isSolo && play.code) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'sys', content: alertNews
    }]);
  } else {
    fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: alertNews, isSys: true, avatar: null });
  }
  await broadcastMyStateSync();
  refreshGameUI();

  if (play.actionTimer) clearInterval(play.actionTimer);
  play.actionTimer = setInterval(async () => {
    if (play.paused || play.finished) return;
    play.actionSec--;
    refreshGameUI();

    if (play.actionSec <= 0) {
      clearInterval(play.actionTimer);
      play.actionTimer = null;
      const doneKey = play.actionTargetZone;
      play.actionKind = null;
      play.actionTargetZone = null;
      play.actionSec = 0;

      if (!play.me.alive || play.finished) return;

      const sameZoneAllies = (play.me.allies || []).filter(aName =>
        play.players.some(p => p.name === aName && p.alive && p.zone === play.me.zone)
      );
      const escapedNames = [myName, ...sameZoneAllies];

      if (!play.isSolo && play.code) {
        for (const aName of sameZoneAllies) {
          if (isHumanPlayerName(aName)) {
            await sb.from('room_messages').insert([{
              room_code: play.code,
              sender: myName,
              zone: play.me.zone,
              msg_type: 'p2p_evt',
              content: JSON.stringify({ kind: 'escape_win', to: aName, routeKey: doneKey, escapedNames })
            }]);
          }
        }
        await sb.from('room_messages').insert([{
          room_code: play.code,
          sender: 'SYS',
          zone: 'all',
          msg_type: 'sys',
          content: `[속보] 【탈출 성공】 ${escapedNames.join(' · ')}이(가) ${route.title}로 섬을 빠져나갔습니다!`
        }]);
        // 방장이 아니어도 탈출 성공 시 즉시 방을 종료 확정해 남은 참가자들도 정상 마감 처리
        await sb.from('rooms').update({ status: 'finished' }).eq('code', play.code);
      }

      await playEscapeWinEnding(doneKey, escapedNames);
    }
  }, 1000);
}

async function playEscapeWinEnding(routeKey, escapedNames = []) {
  if (endgameTriggered) return;
  endgameTriggered = true;
  closeCenterModal();
  const c = getPickedChar();
  const namesStr = (escapedNames && escapedNames.length) ? escapedNames.join(' & ') : (c?.name || '당신');
  const routeMeta = {
    boat: {
      head: '【 탈출 성공 · 안개 너머의 항해 】',
      cause: '선착장 구명정 탈출 성공',
      text1: `전파 교란기가 목걸이 신호를 차단하자, 구명정 엔진이 힘차게 포효하며 안개 낀 바다로 미끄러져 나갔다.`,
      text2: `탈출자 : ${namesStr} — 지옥 같은 섬의 규칙을 비웃듯 수평선 너머로 사라졌다.`
    },
    hack: {
      head: '【 탈출 성공 · 규칙 파괴자 】',
      cause: '등대 송신탑 목걸이 제어 해킹 탈출 성공',
      text1: `등대 송신탑 단말기에 암호를 입력하자, 목걸이의 붉은 램프가 초록빛으로 바뀌며 일제히 잠금이 해제되었다.`,
      text2: `탈출자 : ${namesStr} — 제 57회 시뮬레이션 제어망을 무력화하고 자유를 되찾았다.`
    },
    flare: {
      head: '【 탈출 성공 · 붉은 신호탄 】',
      cause: '3일차 헬기 구조 신호 탈출 성공',
      text1: `밤하늘을 가른 구조 신호를 따라 나타난 외부 구조 헬기가 거센 바람과 함께 로프를 내려 보냈다.`,
      text2: `탈출자 : ${namesStr} — 끝까지 버텨낸 끝에 마침내 섬 상공으로 비상했다.`
    }
  }[routeKey] || {
    head: '【 탈출 성공 】',
    cause: '특수 탈출 루트 성공',
    text1: `모든 방해를 뿌리치고 섬의 경계를 넘어섰다.`,
    text2: `탈출자 : ${namesStr}`
  };

  play.escapeRouteWon = routeKey;
  play.deathReason = routeMeta.cause;
  play.deathRank = 1;
  await recordCharResult(1, true);

  startCutscene([
    { visual: `<div style="font-size:20px;">${routeMeta.head}</div>`, text: routeMeta.text1 },
    { visual: `<div style="font-size:18px;font-weight:bold;">${esc(namesStr)} · 탈출 승리 (1위)</div>`, text: routeMeta.text2 }
  ], async () => {
    await finishAndCleanupRoom('탈출 승리', play.deathReason, 1, true);
  }, '第 57 回 · 脫出 成功');
}

// =========================================================================
// 게임 시작 (launchPlay) & 단일 통합 실시간 채널 (bindGameRealtime)
// =========================================================================
let lastStarterNames = { wep: '', food: '', util: '' };
function pickDistinctRandom(pool, prevName) {
  const filtered = pool.length > 1 ? pool.filter(x => x.name !== prevName) : pool;
  return ensureItemUid({ ...filtered[Math.floor(Math.random() * filtered.length)] });
}
function pickRandomStarterGear(c) {
  const rangedPool = STARTER_WEAPONS.filter(w => w.kind === '원거리');
  const wepPool = (c.club === '궁도부' && rangedPool.length) ? rangedPool : STARTER_WEAPONS;
  const starterWep = pickDistinctRandom(wepPool, lastStarterNames.wep);
  const starterFood = pickDistinctRandom(STARTER_FOODS, lastStarterNames.food);
  const starterUtil = pickDistinctRandom(STARTER_UTILITIES, lastStarterNames.util);
  lastStarterNames = { wep: starterWep.name, food: starterFood.name, util: starterUtil.name };
  return { starterWep, starterFood, starterUtil };
}

async function launchPlay(code, isHost, c, spawnNpcCount = null, isSolo = false, opts = {}) {
  if (_launchingPlay) return;
  _launchingPlay = true;
  try {
    closeCenterModal();
  document.getElementById('reportModal').classList.remove('open');
  closeAllyMenu();
  resetChatInputForNewMatch();
  isSpectatingNow = false;
  endgameTriggered = false;
  reportLogExported = false;
  storyDonePeers = new Set();
  fullSessionChatLog = [];
  inBattlePlayersSet.clear();
  closedBattleIds.clear();
  _reportedZoneBattleIds.clear();
  activeZoneClashes = {};
  activeServerBattles = {};
  renderedBattleSeqMap = {};
  renderedBattleLogCountMap = {};
  renderedBattleLastLogMap = {};
  _startingBattle = false;
  _lastMapRenderKey = '';
  lastWarnEvacuatedKey = '';
  clearPendingGroupMove();
  pendingIncomingMoveReq = null;
  handledMoveReqIds.clear();
  allyDriftSinceTs = {};
  activeSupplyDrop = null;
  day2SupplyTriggered = false;
  spectatingBattleId = null;
  renderMoveReqBanner();
  affinityMap = {};
  affinityPointsMap = {};
  bondStreakMap = {};
  plantedMines = [];
  zoneDroppedItems = {};

  let resolvedGameMode = opts.gameMode || waitRoom.gameMode || 'adult';
  let resolvedGhostChat = opts.ghostChat || waitRoom.ghostChat || 'ghost_only';
  let resolvedDurMin = isSolo ? 35 : Number(opts.durationMin || waitRoom.durationMin || 35);
  let resolvedPairs = opts.loverPairs || null;
  let resolvedZones = opts.loverZones || null;
  let resolvedNpcAlliances = Array.isArray(opts.npcAlliances) ? opts.npcAlliances : null;

  if (!isSolo && code) {
    const { data: rRow } = await sb.from('rooms').select('banned_zones').eq('code', code).maybeSingle();
    const savedOpt = Array.isArray(rRow?.banned_zones) ? rRow.banned_zones.find(x => x && x.__waitOpt) : null;
    if (savedOpt) {
      resolvedGameMode = savedOpt.gameMode || resolvedGameMode;
      resolvedGhostChat = savedOpt.ghostChat || resolvedGhostChat;
      resolvedDurMin = Number(savedOpt.durationMin || resolvedDurMin);
      if (savedOpt.loverPairs) resolvedPairs = savedOpt.loverPairs;
      if (savedOpt.loverZones) resolvedZones = savedOpt.loverZones;
      if (Array.isArray(savedOpt.npcAlliances)) resolvedNpcAlliances = savedOpt.npcAlliances;
    }
  }

  let startZone = isSolo
    ? 'old_school'
    : ISLAND_ZONES[Math.floor(Math.random() * ISLAND_ZONES.length)].id;

  if (!isSolo && resolvedGameMode === 'lover' && resolvedZones && c?.name && resolvedZones[c.name]) {
    startZone = resolvedZones[c.name];
  }

  const cfg = getScaledTimingConfig(resolvedDurMin);

  play.code = code;
  play.host = Boolean(isHost);
  play.isSolo = Boolean(isSolo);
  play.speed = 1;
  play.status = 'playing';
  play.finished = false;
  play.paused = false;
  play.day = 1;
  play.minutes = 8 * 60;
  play.hourTickCarry = 0;
  play.closeSec = cfg.closeCycleSec;
  play.banned = [];
  play.nextBanned = [];
  play.gameMode = resolvedGameMode;
  play.spawnMode = 'random';
  play.showNpcChat = true;
  play.ghostChat = resolvedGhostChat;
  play.durationMin = resolvedDurMin;
  play.hadInitialPartner = false;
  play.brokeInitialPartner = false;
  play.initialPartnerName = null;
  play.actionKind = null;
  play.actionTargetZone = null;
  play.actionSec = 0;
  play.recordedFinish = false;
  play.deadHandled = false;
  play.deathReason = null;
  play.deathRank = null;
  play.nightSleepMinutes = 0;
  play.sessionStartMs = Date.now();
  play.combatCount = 0;
  play.killCount = 0;
  play.searchCount = 0;
  play.itemGainCount = 0;
  play.itemUseCount = 0;
  play.moveCount = 0;
  play.socialCount = 0;
  play.allyCount = 0;
  play.rangedKillCount = 0;
  play.nightKillCount = 0;
  play.rescueCount = 0;
  play.careCount = 0;
  play.socialTargets = [];
  play.supplyClaimed = false;
  play.fishCount = 0;
  play.nightGuardBlocked = false;
  play.fleeCount = 0;
  play.reachedDay2Dawn = false;
  play.reachedDay3Dawn = false;
  play.reachedDay4Dawn = false;
  play.reachedDay2NightWithAlly = false;
  play.everEquippedWeapon = false;
  play.usedWeaponInCombat = false;
  play.wonOutnumbered = false;
  play.totalSleepTicks = 0;
  play.mineKillCount = 0;
  play.usedUnilateralBreak = false;
  play.escapeRouteWon = null;
  play.newUnlockedTitles = [];
  play.persuadeSuccessCount = 0;
  play.giftGiveCount = 0;
  play.weaponBrokeCount = 0;
  play.statusKillCount = 0;
  play.counterKillCount = 0;
  play.ambushWin = false;
  play.hadFlashlightInNight1 = false;
  play.hitLowHp3 = false;
  play.vaccineCrafted = false;
  play.dnaScanned = false;
  play.barricadeBuildCount = 0;
  play.bittenInInfection = false;
  play.toastedTitleIds = [];
  play.wastefulHealCount = 0;
  play.fullBellyEatCount = 0;
  play.ghostChatCount = 0;
  play.chatTalkCount = 0;
  play.totalSleepMinutesAll = 0;
  play.starvingMinutesAll = 0;
  play.fullBagMoveCount = 0;
  play.totalDamageTaken = 0;
  play._prevHpForDmg = MAX_HP;
  play.darkFumbleCount = 0;
  play.sealedArmKill = false;
  play.visitedZones = [startZone];
  play.uniqueWeaponsObtained = [];
  play.rareFoundCount = 0;
  play._seenItemUids = {};
  play.minePlantCount = 0;
  play.fishedOldBoot = false;
  play.firstStrikeCount = 0;
  play.attackedByNames = [];
  play.fedEnemy = false;
  play.sharedMealCount = 0;
  play.killedNames = [];
  play.bareKillCount = 0;
  play.formerAllyNames = [];
  play.killedFormerAlly = false;
  play.smokeUseCount = 0;
  play.statusInflictedCount = 0;
  watchOvernight = false;
  isSleepingNow = false;
  sleepHealCarry = 0;
  lastDayPhase = 'day';
  lastSuddenProvokeTs = 0;

  const { starterWep, starterFood, starterUtil } = pickRandomStarterGear(c);
  const startBag = [
    ensureItemUid({ ...starterWep, type: 'weapon' }),
    ensureItemUid({ ...starterFood }),
    ensureItemUid({ ...starterUtil })
  ];
  // 감염식(좀비모드)은 기본적으로 손전등 확정 지급
  let grantedInfFlashlight = false;
  if (play.gameMode === 'infection' && !startBag.some(it => it && it.name === '손전등')) {
    const flRef = LOOT_ITEMS.find(x => x.name === '손전등') || { name: '손전등', type: 'gear', rare: false, desc: '밤 시간대 탐색 가능 · 야간 시야 확보' };
    startBag.push(ensureItemUid({ ...flRef }));
    grantedInfFlashlight = true;
  }

  const strBonus = getStrBonus(c.str || 1);
  play.me = {
    hp: MAX_HP, maxHp: MAX_HP,
    hunger: 100,
    zone: startZone,
    alive: true,
    condition: '양호',
    conditions: [],
    shield: 0,
    weapon: {
      name: starterWep.name,
      baseAtk: starterWep.atk,
      atk: starterWep.atk + strBonus,
      kind: starterWep.kind,
      statusEffect: starterWep.statusEffect || null,
      statusChance: starterWep.statusChance || 0,
      dura: starterWep.dura,
      maxDura: starterWep.maxDura,
      uid: startBag[0].uid
    },
    bag: startBag,
    maxBag: 8,
    allies: [],
    selectedAlly: null,
    avatar: c.avatar_data || null
  };

  document.getElementById('refChatLog').innerHTML = '';
  document.getElementById('refGameLog').innerHTML = '';
  document.getElementById('refResultActionWrap').innerHTML = '';
  const modeStripLabel = play.gameMode === 'lover' ? '연인식' : (play.gameMode === 'infection' ? '감염식' : '성인식');
  document.getElementById('refCodeInfo').innerHTML = `방 코드: <strong>${esc(code)}</strong> <button type="button" class="ref-mini-btn" onclick="copyRoomCode()" style="margin-left:3px;">복사</button> · ${play.isSolo ? '솔로 ' + modeStripLabel : '멀티 ' + modeStripLabel + ' (서버 동기화)'}`;

  const initCombatState = buildMyCombatStatePayload();
  const eqTitleNow = getEquippedTitleText(c) || '';
  if (opts.existingPid) {
    play.pid = opts.existingPid;
    await sb.from('room_players').update({
      zone: startZone, hp: MAX_HP, alive: true,
      stats: { str: c.str, agi: c.agi, luk: c.luk, dex: c.dex, equipped_title: eqTitleNow, avatar: c.avatar_data || null },
      combat_state: initCombatState
    }).eq('id', play.pid);
  } else {
    const { data: ins } = await sb.from('room_players').insert([{
      room_code: code, name: c.name, exp_number: c.exp_number, club: c.club,
      stats: { str: c.str, agi: c.agi, luk: c.luk, dex: c.dex, equipped_title: eqTitleNow, avatar: c.avatar_data || null },
      combat_state: initCombatState,
      is_npc: false, zone: startZone, hp: MAX_HP, alive: true
    }]).select().single();
    play.pid = ins ? ins.id : null;
  }

  const { data: ps } = await sb.from('room_players').select('*').eq('room_code', code);
  play.players = ps || [];
  play.players.forEach(p => {
    const st = parsePlayerStats(p);
    if (!p.is_npc && st.avatar) {
      humanStateMap[p.name] = { ...(humanStateMap[p.name] || {}), avatar: st.avatar };
    }
  });

  npcAlliances = [];
  npcStateMap = {};
  const npcs = play.players.filter(p => p.is_npc && p.alive).map(p => p.name);
  if (play.gameMode !== 'lover') {
    for (let i = 0; i + 1 < npcs.length; i += 6) npcAlliances.push([npcs[i], npcs[i + 1]]);
  }

  const startZoneName = ISLAND_ZONES.find(z => z.id === startZone)?.name || '폐교';
  await appendGameLog(`[${fmtClock()}] 【방송】 제 57회 ${modeStripLabel} 시뮬레이션을 시작합니다. (${startZoneName} 출발)`, true);
  const starterNamesTxt = `'${starterWep.name}', '${starterFood.name}', '${starterUtil.name}'${grantedInfFlashlight ? ", '손전등'" : ''}`;
  await appendGameLog(`[${fmtClock()}] 지급품: ${starterNamesTxt}을(를) 챙겼다.`);

  if (play.gameMode === 'lover') {
    if (play.isSolo) {
      const npcsOnly = play.players.filter(p => p.alive && p.id !== play.pid);
      if (npcsOnly.length > 0) {
        const partner = (opts.soloPartnerName && npcsOnly.find(p => p.name === opts.soloPartnerName))
          || npcsOnly[Math.floor(Math.random() * npcsOnly.length)];
        if (partner.zone !== 'old_school') {
          partner.zone = 'old_school';
          if (!play.isSolo) await sb.from('room_players').update({ zone: 'old_school' }).eq('id', partner.id);
        }
        npcAlliances = [];

        play.me.allies = [partner.name];
        play.me.selectedAlly = partner.name;
        play.hadInitialPartner = true;
        play.initialPartnerName = partner.name;
        play.allyCount = 1;
        affinityPointsMap[partner.name] = Math.max(getAffinityPoints(partner.name), 45);
        getAffinity(partner.name);
        await appendGameLog(`[${fmtClock()}] 【반려 서약】 '${partner.name}'(${partner.club})와(과) 폐교에서 함께 눈을 떴습니다!`, true);
      }
    } else {
      let pairs = resolvedPairs;
      let pairZones = resolvedZones;

      if (!pairs && play.host) {
        const humans = play.players.filter(p => !p.is_npc && p.alive).sort(() => Math.random() - 0.5);
        const shuffledZones = [...ISLAND_ZONES].sort(() => Math.random() - 0.5);
        pairs = {};
        pairZones = {};
        for (let i = 0; i + 1 < humans.length; i += 2) {
          const h1 = humans[i];
          const h2 = humans[i + 1];
          const zId = shuffledZones[Math.floor(i / 2) % shuffledZones.length].id;
          pairs[h1.name] = h2.name;
          pairs[h2.name] = h1.name;
          pairZones[h1.name] = zId;
          pairZones[h2.name] = zId;
          h1.zone = zId;
          h2.zone = zId;
          await sb.from('room_players').update({ zone: zId }).eq('id', h1.id);
          await sb.from('room_players').update({ zone: zId }).eq('id', h2.id);
        }
      }

      if (pairs && pairs[c.name]) {
        const myPartnerName = pairs[c.name];
        const myPairZone = (pairZones && pairZones[c.name]) ? pairZones[c.name] : play.me.zone;
        play.me.zone = myPairZone;
        if (play.pid) {
          await sb.from('room_players').update({ zone: myPairZone }).eq('id', play.pid);
        }
        play.me.allies = [myPartnerName];
        play.me.selectedAlly = myPartnerName;
        play.hadInitialPartner = true;
        play.initialPartnerName = myPartnerName;
        play.allyCount = 1;
        const pZoneObj = ISLAND_ZONES.find(z => z.id === myPairZone);
        await appendGameLog(`[${fmtClock()}] 【반려 서약】 연인 '${myPartnerName}'님과 [${pZoneObj ? pZoneObj.name : myPairZone}]에서 함께 시작합니다!`, true);
      }

      if (play.host && pairs) {
        try {
          const { data: rCur } = await sb.from('rooms').select('banned_zones').eq('code', code).maybeSingle();
          const curArr = Array.isArray(rCur?.banned_zones) ? [...rCur.banned_zones] : [];
          const optIdx = curArr.findIndex(x => x && typeof x === 'object' && x.__waitOpt);
          const nextOpt = { ...(optIdx >= 0 ? curArr[optIdx] : { __waitOpt: true }), loverPairs: pairs, loverZones: pairZones, npcAlliances };
          if (optIdx >= 0) curArr[optIdx] = nextOpt;
          else curArr.push(nextOpt);
          await sb.from('rooms').update({ banned_zones: curArr }).eq('code', code);
        } catch (e) {}
        await sb.from('room_messages').insert([{
          room_code: code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'lover_pairs', pairs, zoneMap: pairZones, npcAlliances })
        }]);
      }
    }
  }

  if (typeof onInfectionMatchSetup === 'function') {
    await onInfectionMatchSetup(code, isHost, c, isSolo, opts);
  }

  bindGameRealtime();
  await broadcastMyStateSync();
  startGameLoops();
  refreshGameUI();
  showView('viewGame');

  const slides = buildOpeningCutscenes(c);
  const headerTag = play.gameMode === 'lover' ? '第 57 回 · 戀人式' : (play.gameMode === 'infection' ? '第 57 回 · 感染式' : '第 57 回 · 成人式');
  startCutscene(slides, async () => {
    if (play.isSolo) return;
    const myName = c?.name || '실험체';
    storyDonePeers.add(myName);

    const resolvePeerStories = async () => {
      const { data: doneMsgs } = await sb.from('room_messages')
        .select('sender, content')
        .eq('room_code', play.code)
        .eq('msg_type', 'story_done');
      (doneMsgs || []).forEach(r => {
        const nm = String(r.content || r.sender || '').trim();
        if (nm) storyDonePeers.add(nm);
      });
      const aliveHumanNames = play.players.filter(p => !p.is_npc && p.alive).map(p => p.name);
      const totalHumans = Math.max(1, aliveHumanNames.length || play.players.filter(p => !p.is_npc).length);
      const doneCnt = aliveHumanNames.length
        ? aliveHumanNames.filter(nm => storyDonePeers.has(nm)).length
        : storyDonePeers.size;
      return { doneCnt, totalHumans, allDone: doneCnt >= totalHumans };
    };

    await sb.from('room_messages').insert([{
      room_code: play.code, sender: myName, zone: 'all', msg_type: 'story_done', content: myName
    }]);

    const initialCheck = await resolvePeerStories();
    if (!initialCheck.allDone) {
      cutsceneWaitingPeers = true;
      play.paused = true;
      const modal = document.getElementById('cutsceneModal');
      const skipBtn = document.getElementById('cutsceneSkipBtn');
      const visBox = document.getElementById('cutsceneVisualBox');
      const dlgBox = document.getElementById('cutsceneDialogue');
      if (skipBtn) skipBtn.style.display = 'none';
      if (visBox) visBox.innerHTML = `<div style="font-size:16px;color:#8eb8ff;">【 대기 중 】</div>`;
      if (dlgBox) dlgBox.innerHTML = `다른 실험체들이 이야기를 마칠 때까지 대기하는 중입니다... (${initialCheck.doneCnt} / ${initialCheck.totalHumans}명 완료)`;
      if (modal) modal.classList.add('open');

      if (storyWaitPollTimer) clearInterval(storyWaitPollTimer);
      storyWaitPollTimer = setInterval(async () => {
        if (!cutsceneWaitingPeers || play.finished) {
          clearInterval(storyWaitPollTimer);
          storyWaitPollTimer = null;
          return;
        }
        const status = await resolvePeerStories();
        if (dlgBox) {
          dlgBox.innerHTML = `다른 실험체들이 이야기를 마칠 때까지 대기하는 중입니다... (${status.doneCnt} / ${status.totalHumans}명 완료)`;
        }
        if (status.allDone) {
          clearInterval(storyWaitPollTimer);
          storyWaitPollTimer = null;
          cutsceneWaitingPeers = false;
          play.paused = false;
          if (modal) modal.classList.remove('open');
        }
      }, 1500);

      if (storyWaitTimeout) clearTimeout(storyWaitTimeout);
      storyWaitTimeout = setTimeout(() => {
        storyWaitTimeout = null;
        if (storyWaitPollTimer) { clearInterval(storyWaitPollTimer); storyWaitPollTimer = null; }
        if (cutsceneWaitingPeers) {
          cutsceneWaitingPeers = false;
          play.paused = false;
          if (modal) modal.classList.remove('open');
        }
      }, 18000);
    }
  }, headerTag);
  } finally {
    _launchingPlay = false;
  }
}

async function copyRoomCode() {
  if (!play.code) return;
  try {
    await navigator.clipboard.writeText(play.code);
    await appendGameLog(`[${fmtClock()}] 방 코드(${play.code})가 복사되었습니다.`, true);
  } catch (e) {}
}

function openIncomingBreakupModal(fromName, isLover) {
  if (!play.me.alive || play.finished || modalState.mode) return;
  modalState.mode = 'break_req';
  modalState.enemyName = fromName;
  const titleTxt = isLover ? '이별 요청 도착' : '동맹 해제 요청 도착';
  const msgTxt = isLover
    ? `${esc(fromName)}님이 헤어지자고 합니다. 수락하시겠습니까?`
    : `${esc(fromName)}님이 동맹을 깨자고 합니다. 수락하시겠습니까?`;
  openCenterModal(`
    <div class="modal-top-bar">${titleTxt}</div>
    <div class="enc-card">
      <div style="font-size:14px;line-height:1.6;">${msgTxt}</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" onclick="respondIncomingBreakup(true, ${Boolean(isLover)})">수락한다</button>
      <button type="button" class="modal-act-btn" onclick="respondIncomingBreakup(false, ${Boolean(isLover)})">거절한다</button>
    </div>
  `, true);
}

async function respondIncomingBreakup(accept, isLover) {
  const fromName = modalState.enemyName;
  closeCenterModal();
  const c = getPickedChar();
  if (accept) {
    play.me.allies = play.me.allies.filter(n => n !== fromName);
    if (play.me.selectedAlly === fromName) play.me.selectedAlly = play.me.allies[0] || null;
    if (isLover) play.brokeInitialPartner = true;
    closeAllyMenu();
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'break_res', to: fromName, accept: true, isLover })
    }]);
    await broadcastMyStateSync();
    await appendGameLog(`[${fmtClock()}] ${fromName}님의 요청을 수락하여 ${isLover ? '연인 관계를 정리했습니다' : '동맹을 해제했습니다'}.`, true);
  } else {
    await sb.from('room_messages').insert([{
      room_code: play.code,
      sender: c?.name || '유저',
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'break_res', to: fromName, accept: false, isLover })
    }]);
    await appendGameLog(`[${fmtClock()}] ${fromName}님의 ${isLover ? '이별 요청을' : '동맹 해제 요청을'} 거절했습니다.`, true);
  }
  refreshGameUI();
}

let _rtUiRedrawTimer = null;
let _rtPlayersFetchTimer = null;
function scheduleRealtimeUiRedraw() {
  if (_rtUiRedrawTimer) return;
  _rtUiRedrawTimer = setTimeout(() => {
    _rtUiRedrawTimer = null;
    if (play.finished) return;
    refreshGameUI();
    drawIslandMap();
  }, 150);
}

function bindGameRealtime() {
  if (!play.code || !sb || play.isSolo) return;
  if (activeGameMainChan) { try { sb.removeChannel(activeGameMainChan); } catch (e) {} }
  renderedChatMsgIds.clear();

  activeGameMainChan = sb.channel('game-unified-' + play.code, {
    config: { broadcast: { self: false } }
  })
    // 1. 서버 전투 정본 테이블 실시간 구독 (모든 참가자·관전자 동일 스냅샷 동기화)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_battles', filter: `room_code=eq.${play.code}` }, async p => {
      if (play.finished) return;
      if (p.eventType === 'DELETE' && p.old?.id) {
        delete activeServerBattles[p.old.id];
        rebuildInBattleSetFromServerBattles();
        refreshGameUI();
        drawIslandMap();
        return;
      }
      if (p.new && p.new.id) {
        await applyServerBattleUpdate(p.new, true);
      }
    })
    // 1-b. 긴급 보급 상자 실시간 구독 (선착순 1회 개봉 동기화)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_supply_drops', filter: `room_code=eq.${play.code}` }, p => {
      if (play.finished) return;
      if (p.new && p.new.id) {
        const wasUnclaimed = !activeSupplyDrop || activeSupplyDrop.id !== p.new.id;
        activeSupplyDrop = p.new;
        if (Number(p.new.day_num) >= 2) day2SupplyTriggered = true;
        if (wasUnclaimed && !p.new.claimed_by) {
          sfx.beep();
          setMarqueeAlert(`【긴급 보급 투하】 ${p.new.zone_name || p.new.zone} 구역에 보급 상자가 떨어졌습니다!`);
        }
        refreshGameUI();
        drawIslandMap();
      }
    })
    // 2. 경량 Broadcast 수신 (time_sync, state_sync, npc_skirmish, bat_chat, move_req, move_res)
    .on('broadcast', { event: 'move_req' }, ({ payload }) => {
      if (play.finished || !payload) return;
      const myName = getPickedChar()?.name;
      if (!myName || payload.to !== myName || payload.from === myName) return;
      handleIncomingGroupMoveRequest(payload.from, payload.destId, payload.destName, payload.reqId, payload.reqSecs);
    })
    .on('broadcast', { event: 'move_res' }, async ({ payload }) => {
      if (play.finished || !payload) return;
      const myName = getPickedChar()?.name;
      if (!myName || payload.to !== myName || payload.from === myName) return;
      await handleIncomingGroupMoveResponse(payload.from, payload);
    })
    .on('broadcast', { event: 'time_sync' }, async ({ payload }) => {
      if (play.finished || play.host || !payload) return;
      play.day = payload.day ?? play.day;
      play.minutes = payload.minutes ?? play.minutes;
      play.closeSec = payload.closeSec ?? play.closeSec;
      play.nextBanned = payload.nextBanned ?? play.nextBanned;
      if (Array.isArray(payload.banned)) {
        play.banned = payload.banned.filter(z => typeof z === 'string');
        if (play.me.alive && play.banned.includes(play.me.zone)) {
          await reconcileRoomStateFromServer();
          return;
        }
      }
      if (Math.floor(play.closeSec) % 2 === 0) checkMidMatchTitleToasts();
      refreshGameUI();
      drawIslandMap();
    })
    .on('broadcast', { event: 'state_sync' }, ({ payload }) => {
      if (play.finished || !payload || !payload.sender) return;
      const myName = getPickedChar()?.name;
      if (payload.sender === myName) return;
      humanStateMap[payload.sender] = { ...(humanStateMap[payload.sender] || {}), ...payload };
      if (allyMenuExpanded && play.me.selectedAlly === payload.sender && document.getElementById('refAllyMenu')?.style.display === 'block') {
        openAllyInteractionMenu(payload.sender);
      } else {
        refreshGameUI();
      }
    })
    .on('broadcast', { event: 'npc_skirmish' }, async ({ payload }) => {
      if (play.finished || !payload || !payload.battleId) return;
      const clashObj = {
        battleId: payload.battleId,
        zone: payload.zone,
        sideA: payload.sideA || [],
        sideB: payload.sideB || [],
        turnQueue: rebuildMultiTurnQueue(payload.sideA || [], payload.sideB || []),
        turnIdx: 0,
        activeActorName: payload.sideA?.[0]?.name || null,
        seq: 0,
        ended: false,
        isNpcSkirmish: true
      };
      setTimeout(() => {
        if (activeZoneClashes[payload.battleId]?.isNpcSkirmish) activeZoneClashes[payload.battleId].ended = true;
      }, 25000);
      await reportZoneClashToLog(clashObj);
    })
    .on('broadcast', { event: 'bat_chat' }, ({ payload }) => {
      if (!payload || modalState.mode !== 'battle' || modalState.battleId !== payload.battleId) return;
      appendModalBattleLog(`[채팅] ${payload.sender}: ${payload.text}`, false);
    })
    .on('broadcast', { event: 'inf_evt' }, async ({ payload }) => {
      if (play.finished || !payload) return;
      if (typeof handleIncomingInfectionEvent === 'function') {
        await handleIncomingInfectionEvent(payload);
      }
    })
    // 3. room_players 정본 동기화 (UPDATE는 p.new 인메모리 즉시 반영으로 DB SELECT 0회 · 버스트 150ms 병합!)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: `room_code=eq.${play.code}` }, async p => {
      if (play.finished) return;
      if (p.eventType === 'UPDATE' && p.new && p.new.id) {
        const idx = (play.players || []).findIndex(pl => String(pl.id) === String(p.new.id));
        if (idx >= 0) {
          const cur = play.players[idx];
          const updated = {
            ...cur,
            zone: p.new.zone ?? cur.zone,
            hp: typeof p.new.hp === 'number' ? p.new.hp : cur.hp,
            alive: typeof p.new.alive === 'boolean' ? p.new.alive : cur.alive,
            combat_state: p.new.combat_state !== undefined ? p.new.combat_state : cur.combat_state
          };
          play.players[idx] = updated;
          if (String(updated.id) === String(play.pid)) {
            if (typeof updated.hp === 'number') play.me.hp = updated.hp;
            if (typeof updated.alive === 'boolean' && !updated.alive && !play.deadHandled && !play.finished) {
              await handleMeDead(play.deathReason || '치명상');
              return;
            }
          }
          if (!play.me.alive && !play.finished) {
            await checkMultiSpectatorEnd(play.deathReason || '관전 종료');
          }
          scheduleRealtimeUiRedraw();
          return;
        }
      }
      if (_rtPlayersFetchTimer) return;
      _rtPlayersFetchTimer = setTimeout(async () => {
        _rtPlayersFetchTimer = null;
        if (play.finished || !play.code) return;
        const { data } = await sb.from('room_players').select(ROOM_PLAYERS_LITE_COLS).eq('room_code', play.code);
        if (data) {
          applySyncedPlayersSnapshot(data);
          if (!play.me.alive && !play.finished) {
            await checkMultiSpectatorEnd(play.deathReason || '관전 종료');
          }
          scheduleRealtimeUiRedraw();
        }
      }, 600);
    })
    // 4. 채팅 및 P2P 이벤트(동맹/고백/동행이동/선물 등)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_messages', filter: `room_code=eq.${play.code}` }, async p => {
      const msg = p.new;
      if (!msg || play.finished) return;
      if (msg.id) {
        if (renderedChatMsgIds.has(msg.id)) return;
        renderedChatMsgIds.add(msg.id);
        if (renderedChatMsgIds.size > 500) {
          const firstKey = renderedChatMsgIds.values().next().value;
          if (firstKey !== undefined) renderedChatMsgIds.delete(firstKey);
        }
      }

      const myName = getPickedChar()?.name;
      const myZone = String(play.me.zone || '').trim();
      const msgZone = String(msg.zone || '').trim();

      if (msg.msg_type === 'sys') {
        fullSessionChatLog.push({ time: fmtClock(), zoneName: '전체 방송', sender: 'SYS', text: msg.content, isSys: true, avatar: null });
        addChatMessage('SYS', msg.content, null, true, 'all');
        if (typeof msg.content === 'string') {
          if (myName && msg.content.includes(`${myName}의 지뢰를 밟고 사망`)) {
            play.mineKillCount = (play.mineKillCount || 0) + 1;
          }
          if (msg.content.includes('[속보]') && (msg.content.includes('사망') || msg.content.includes('살해') || msg.content.includes('긴급 보급') || msg.content.includes('탈출 감지') || msg.content.includes('탈출 성공'))) {
            const cleanBanner = msg.content.replace(/^\[속보\]\s*/, '').trim();
            if (msg.content.includes('긴급 보급') || msg.content.includes('탈출')) sfx.beep();
            else sfx.deathAlert();
            setMarqueeAlert(cleanBanner);
            await appendGameLog(`[${fmtClock()}] ${msg.content}`, true);
            refreshGameUI();
          }
        }
        return;
      }

      if (msg.msg_type === 'close_warn') {
        if (!play.host) {
          try {
            const w = JSON.parse(msg.content);
            play.nextBanned = w.nextBanned || [];
            sfx.beep();
            setMarqueeAlert(w.alertMsg);
            await appendGameLog(`[${fmtClock()}] 【경고】 ${w.alertMsg}`, true);
          } catch (e) {}
        }
        return;
      }

      if (msg.msg_type === 'npc_say') {
        try {
          const parsed = JSON.parse(msg.content);
          const zObj = ISLAND_ZONES.find(x => x.id === msg.zone);
          fullSessionChatLog.push({
            time: fmtClock(),
            zoneName: zObj ? zObj.name : '섬 전체',
            sender: msg.sender,
            text: parsed.text || msg.content,
            isSys: false,
            avatar: null
          });
          if (parsed.actor === myName) return;
          addChatMessage(msg.sender, parsed.text, null, false, msg.zone, true);
        } catch (e) {}
        return;
      }

      if (msg.msg_type === 'p2p_evt') {
        if (msg.sender === myName) return;
        try {
          const ev = JSON.parse(msg.content);

          if (ev && ev._inf) {
            if (typeof handleIncomingInfectionEvent === 'function') {
              await handleIncomingInfectionEvent(ev);
            }
            return;
          }

          // 전체 대상 브로드캐스트형 P2P 이벤트는 ev.to 체크보다 먼저 처리!
          if (ev.kind === 'lover_pairs') {
            if (Array.isArray(ev.npcAlliances) && ev.npcAlliances.length > 0) {
              npcAlliances = ev.npcAlliances.map(pair => [pair[0], pair[1]]);
            }
            if (ev.pairs && myName && ev.pairs[myName]) {
              const partnerName = ev.pairs[myName];
              const assignedZone = (ev.zoneMap && ev.zoneMap[myName]) ? ev.zoneMap[myName] : play.me.zone;
              play.me.zone = assignedZone;
              if (play.pid) {
                await sb.from('room_players').update({ zone: assignedZone }).eq('id', play.pid);
              }
              play.me.allies = [partnerName];
              play.me.selectedAlly = partnerName;
              play.hadInitialPartner = true;
              play.initialPartnerName = partnerName;
              play.allyCount = 1;
              const zObj = ISLAND_ZONES.find(z => z.id === assignedZone);
              await appendGameLog(`[${fmtClock()}] 【반려 서약】 연인 '${partnerName}'님과 [${zObj ? zObj.name : assignedZone}]에서 함께 시작합니다!`, true);
              await broadcastMyStateSync();
            }
            refreshGameUI();
            drawIslandMap();
            return;
          }

          if (ev.kind === 'bat_chat' && modalState.mode === 'battle' && modalState.battleId === ev.battleId) {
            appendModalBattleLog(`[채팅] ${msg.sender}: ${ev.text}`, false);
            return;
          }

          if (ev.to !== myName) return;
          const isLover = play.gameMode === 'lover';
          if (ev.kind === 'req_state') {
            await broadcastMyStateSync();
          } else if (ev.kind === 'medic_heal') {
            if (!ev.serverApplied) {
              play.me.hp = Math.min(play.me.maxHp, play.me.hp + (ev.healAmt || 5));
              if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
            } else {
              play.me.hp = Math.min(play.me.maxHp, play.me.hp + (ev.healAmt || 5));
            }
            if (Array.isArray(ev.cures)) ev.cures.forEach(cn => removeMyCondition(cn));
            await appendGameLog(`[${fmtClock()}] 【보건부 치료】 ${msg.sender}님이 '${ev.itemName}'(으)로 치료해 주었습니다! (HP ${play.me.hp}/${play.me.maxHp})`, true);
            await broadcastMyStateSync();
            refreshGameUI();
          } else if (ev.kind === 'ally_req') {
            if (ev.state) humanStateMap[msg.sender] = { ...(humanStateMap[msg.sender] || {}), ...ev.state };
            openHumanAllyRequestModal(msg.sender, ev.club || '실험체');
          } else if (ev.kind === 'ally_res') {
            if (ev.state) humanStateMap[msg.sender] = { ...(humanStateMap[msg.sender] || {}), ...ev.state };
            if (ev.accept) {
              if (!play.me.allies.includes(msg.sender) && play.me.allies.length < MAX_ALLIES) play.me.allies.push(msg.sender);
              play.me.selectedAlly = msg.sender;
              play.allyCount++;
              await broadcastMyStateSync();
              await appendGameLog(`[${fmtClock()}] ${msg.sender}님이 ${isLover ? '고백을 수락해 연인이 되었습니다' : '동맹 제안을 수락했습니다'}!`, true);
            } else {
              await appendGameLog(`[${fmtClock()}] ${msg.sender}님이 ${isLover ? '고백을' : '동맹 제안을'} 거절했습니다.`, true);
            }
            refreshGameUI();
          } else if (ev.kind === 'move_req') {
            handleIncomingGroupMoveRequest(msg.sender, ev.destId, ev.destName, ev.reqId, ev.reqSecs);
          } else if (ev.kind === 'move_res') {
            await handleIncomingGroupMoveResponse(msg.sender, ev);
          } else if (ev.kind === 'give_item' && ev.item) {
            if (play.me.bag.length < play.me.maxBag) {
              play.me.bag.push(ensureItemUid(ev.item));
              sfx.loot();
              await appendGameLog(`[${fmtClock()}] ${msg.sender}님이 '${ev.item.name}'을(를) ${isLover ? '선물했습니다' : '건네주었습니다'}.`, true);
            } else {
              // 가방이 가득 찼으면 아이템을 보낸 사람에게 안전하게 반환!
              await appendGameLog(`[${fmtClock()}] 가방이 가득 차 ${msg.sender}님의 '${ev.item.name}'을(를) 받지 못해 돌려보냈다.`, true);
              await sb.from('room_messages').insert([{
                room_code: play.code,
                sender: myName || '유저',
                zone: play.me.zone,
                msg_type: 'p2p_evt',
                content: JSON.stringify({ kind: 'give_item_reject', to: msg.sender, item: ev.item })
              }]);
            }
            await broadcastMyStateSync();
            refreshGameUI();
          } else if (ev.kind === 'give_item_reject' && ev.item) {
            play.me.bag.push(ensureItemUid(ev.item));
            await appendGameLog(`[${fmtClock()}] ${msg.sender}님의 가방이 가득 차 '${ev.item.name}'이(가) 되돌아왔다.`, true);
            await broadcastMyStateSync();
            refreshGameUI();
          } else if (ev.kind === 'feed_food') {
            play.me.hunger = Math.min(100, play.me.hunger + (ev.val || 25));
            if (play.me.hunger >= 30) removeMyCondition('굶주림');
            await appendGameLog(`[${fmtClock()}] 연인 ${msg.sender}님이 '${ev.foodName}'을(를) 먹여주어 허기가 회복되었습니다! (+${ev.val || 25})`, true);
            await broadcastMyStateSync();
            refreshGameUI();
          } else if (ev.kind === 'share_food') {
            play.me.hunger = Math.min(100, play.me.hunger + (ev.val || 15));
            if (play.me.hunger >= 30) removeMyCondition('굶주림');
            await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${msg.sender}님이 '${ev.foodName}'을(를) 절반 나누어 주어 허기가 회복되었습니다.`, true);
            await broadcastMyStateSync();
            refreshGameUI();
          } else if (ev.kind === 'watch') {
            guardState.guardingFor = msg.sender;
            await appendGameLog(`[${fmtClock()}] ${isLover ? '연인' : '동료'} ${msg.sender}님이 불침번을 부탁했습니다.`, true);
          } else if (ev.kind === 'guard_for_ally') {
            watchOvernight = true;
            guardState.myGuard = msg.sender;
            const guardRecvTxt = (ev.isLover || isLover)
              ? `연인 ${msg.sender}님이 곁에서 지켜주기로 했습니다!`
              : `동료 ${msg.sender}님이 불침번을 서주기로 했습니다!`;
            await appendGameLog(`[${fmtClock()}] ${guardRecvTxt}`, true);
          } else if (ev.kind === 'guard_repelled') {
            play.nightGuardBlocked = true;
            sfx.beep();
            const sleeperNm = ev.sleeper || msg.sender || '동료';
            const raiderNm = ev.raider || '습격자';
            const repelMsg = ev.isInfection
              ? `【불침번 경고】 잠든 ${sleeperNm}님에게 접근한 감염자 [${raiderNm}]을(를) 발견하고 깨워 쫓아냈다!`
              : `【불침번 경계】 잠든 ${sleeperNm}님에게 접근하던 ${raiderNm}을(를) 쫓아냈다!`;
            await appendGameLog(`[${fmtClock()}] ${repelMsg}`, true);
            refreshGameUI();
          } else if (ev.kind === 'break_req') {
            openIncomingBreakupModal(msg.sender, Boolean(ev.isLover));
          } else if (ev.kind === 'break_res') {
            if (ev.accept) {
              play.me.allies = play.me.allies.filter(n => n !== msg.sender);
              if (play.me.selectedAlly === msg.sender) play.me.selectedAlly = play.me.allies[0] || null;
              if (ev.isLover || isLover) play.brokeInitialPartner = true;
              closeAllyMenu();
              await broadcastMyStateSync();
              await appendGameLog(`[${fmtClock()}] ${msg.sender}님이 동의하여 ${ev.isLover || isLover ? '연인 관계를 정리했습니다' : '동맹을 해제했습니다'}.`, true);
            } else {
              await appendGameLog(`[${fmtClock()}] ${msg.sender}님이 ${ev.isLover || isLover ? '헤어지기를' : '동맹 해제를'} 거절하여 관계가 유지됩니다.`, true);
            }
            refreshGameUI();
          } else if (ev.kind === 'break_ally_forced' || ev.kind === 'break_ally') {
            play.me.allies = play.me.allies.filter(n => n !== msg.sender);
            if (play.me.selectedAlly === msg.sender) play.me.selectedAlly = play.me.allies[0] || null;
            if (isLover) play.brokeInitialPartner = true;
            closeAllyMenu();
            await broadcastMyStateSync();
            const itemTxt = ev.itemName ? `'${ev.itemName}'을(를) 사용해 ` : '';
            await appendGameLog(`[${fmtClock()}] ${msg.sender}님이 ${itemTxt}${isLover ? '일방적으로 헤어졌습니다' : '동맹을 일방 파기했습니다'}.`, true);
            refreshGameUI();
          } else if (ev.kind === 'lover_pact_end' && !endgameTriggered) {
            await playDoubleSuicideEnding(msg.sender);
          } else if (ev.kind === 'escape_win' && !endgameTriggered && play.me.alive) {
            await playEscapeWinEnding(ev.routeKey, ev.escapedNames || [msg.sender, myName]);
          } else if (ev.kind === 'host_transfer' && ev.to === myName) {
            play.host = true;
            await appendGameLog(`[${fmtClock()}] 【시스템】 이전 방장의 사망/이탈로 방장 권한을 위임받았습니다.`, true);
          }
        } catch (e) {}
        return;
      }

      if (msg.msg_type === 'story_done') {
        if (!play.isSolo) {
          const doneName = String(msg.content || msg.sender || '').trim();
          if (doneName) storyDonePeers.add(doneName);
          const aliveHumanNames = play.players.filter(pl => !pl.is_npc && pl.alive).map(pl => pl.name);
          const totalHumans = Math.max(1, aliveHumanNames.length || play.players.filter(pl => !pl.is_npc).length);
          const doneCnt = aliveHumanNames.length
            ? aliveHumanNames.filter(nm => storyDonePeers.has(nm)).length
            : storyDonePeers.size;
          const dlgBox = document.getElementById('cutsceneDialogue');
          if (cutsceneWaitingPeers && dlgBox) {
            dlgBox.innerHTML = `다른 실험체들이 이야기를 마칠 때까지 대기하는 중입니다... (${doneCnt} / ${totalHumans}명 완료)`;
          }
          if (cutsceneWaitingPeers && doneCnt >= totalHumans) {
            if (storyWaitPollTimer) { clearInterval(storyWaitPollTimer); storyWaitPollTimer = null; }
            if (storyWaitTimeout) { clearTimeout(storyWaitTimeout); storyWaitTimeout = null; }
            cutsceneWaitingPeers = false;
            play.paused = false;
            const modal = document.getElementById('cutsceneModal');
            if (modal) modal.classList.remove('open');
          }
        }
        return;
      }

      // 일반/유령 채팅 외의 시스템·대기실·내부 이벤트 메시지가 기록부에 JSON 코드로 섞이지 않도록 엄격 차단
      if (msg.msg_type && msg.msg_type !== 'normal' && msg.msg_type !== 'ghost') return;

      if (String(msg.sender || '').trim() !== String(myName || '').trim()) {
        const targetZone = msgZone || myZone;
        const zObj = ISLAND_ZONES.find(x => x.id === targetZone);
        const isGhost = msg.msg_type === 'ghost';
        const senderLabel = isGhost ? `[사망] ${msg.sender}` : msg.sender;
        fullSessionChatLog.push({
          time: fmtClock(),
          zoneName: zObj ? zObj.name : (targetZone || '전체'),
          sender: senderLabel,
          text: msg.content,
          isSys: false,
          isGhost,
          avatar: getParticipantAvatar(msg.sender)
        });

        addChatMessage(senderLabel, msg.content, null, false, targetZone, false, { isGhost });
      }
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `code=eq.${play.code}` }, async p => {
      if (!p.new) return;
      const rawBanned = p.new.banned_zones || [];
      play.banned = rawBanned.filter(z => typeof z === 'string');
      if (play.me.alive && play.banned.includes(play.me.zone)) {
        play.deathReason = '폐쇄 구역 폭발';
        sfx.hurt();
        sfx.death();
        await appendGameLog(`[${fmtClock()}] 【폭발】 폐쇄된 구역에 남아 폭발에 휘말렸습니다!`, true);
        await handleMeDead('폐쇄 구역 폭발');
        return;
      }
      if (p.new.status === 'finished' && !play.finished && !endgameTriggered) {
        const aliveNow = (play.players || []).filter(pl => pl.alive);
        const myPartner = (play.me.allies || [])[0];
        if (play.me.alive && play.gameMode === 'lover' && aliveNow.length === 2 && myPartner && aliveNow.some(pl => pl.name === myPartner)) {
          await playLoverPairWinEnding(myPartner);
          return;
        }
        if (play.me.alive && play.gameMode !== 'lover' && aliveNow.length === 1 && String(aliveNow[0]?.id) === String(play.pid)) {
          await playAdultWinEnding();
          return;
        }
        if (play.me.alive) {
          const leftRank = Math.max(2, aliveNow.length);
          play.deathReason = '다른 참가자의 탈출로 실험 강제 종료';
          play.deathRank = leftRank;
          await recordCharResult(leftRank, false);
          await finishAndCleanupRoom('실험 강제 종료', play.deathReason, leftRank, true);
        } else {
          await finishAndCleanupRoom('관전 종료', play.deathReason || '관전 종료', play.deathRank || Math.max(2, aliveNow.length + 1), true);
        }
        return;
      }
      if (Math.floor(play.closeSec) % 2 === 0) checkMidMatchTitleToasts();
      refreshGameUI();
      drawIslandMap();
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED' && !play.isSolo && !play.finished) {
        reconcileRoomStateFromServer();
      }
    });
}

// =========================================================================
// UI 갱신 & 지도 렌더링
// =========================================================================
function refreshGameUI() {
  const c = getPickedChar();
  const m = play.me;
  const isLover = play.gameMode === 'lover';
  const roleLbl = isLover ? '연인' : '동료';
  const aliveCount = Math.max(0, play.players.filter(p => p.alive).length);
  const zoneObj = ISLAND_ZONES.find(z => z.id === m.zone) || ISLAND_ZONES[6];
  const targetObj = play.actionTargetZone ? ISLAND_ZONES.find(z => z.id === play.actionTargetZone) : null;

  document.getElementById('refAliveBanner').textContent = `남은 인원수 : ${aliveCount}명`;
  const hNow = Math.floor((play.minutes % 1440) / 60);
  const nightNow = !(hNow >= 6 && hNow < 18);
  const sleepTag = nightNow ? ` [수면 ${Math.floor((play.nightSleepMinutes || 0) / 60)}/3h]` : '';
  document.getElementById('refClockText').textContent = fmtClock() + sleepTag;
  document.getElementById('refCloseBanner').textContent = fmtCloseRemain();

  if (play.actionKind === 'move' && targetObj) {
    document.getElementById('refLocTag').innerHTML = `이동 중 → ${esc(targetObj.name)} (${play.actionSec}초) <button type="button" class="ref-mini-btn" onclick="event.stopPropagation();cancelCurrentAction()">취소</button>`;
  } else if (play.actionKind === 'search') {
    document.getElementById('refLocTag').innerHTML = `위치: ${esc(zoneObj.name)} (탐색 ${play.actionSec}초) <button type="button" class="ref-mini-btn" onclick="event.stopPropagation();cancelCurrentAction()">취소</button>`;
  } else if (play.actionKind === 'escape') {
    document.getElementById('refLocTag').innerHTML = `탈출 진행 중 (${play.actionSec}초) <button type="button" class="ref-mini-btn" onclick="event.stopPropagation();cancelCurrentAction()">중단</button>`;
  } else {
    document.getElementById('refLocTag').textContent = `위치: ${zoneObj.name}`;
  }

  const pBox = document.getElementById('refMyPortrait');
  const safeMyAv = safeImgUrl(m.avatar);
  const myAvKey = `${safeMyAv ? safeMyAv.length + ':' + safeMyAv.slice(0, 32) : ''}|${c?.name || '실'}`;
  if (pBox && pBox.dataset.avKey !== myAvKey) {
    pBox.dataset.avKey = myAvKey;
    pBox.innerHTML = safeMyAv ? `<img src="${safeMyAv}" alt="">` : esc((c?.name || '실').slice(0, 1));
  }
  const myEqTitle = c ? getEquippedTitleText(c) : '';
  document.getElementById('refMyName').textContent = c ? c.name : '실험체';
  const myClubEl = document.getElementById('refMyClub');
  if (myClubEl) {
    const clubLabel = c ? (myEqTitle ? `${c.club} · [${myEqTitle}]` : c.club) : '천문부';
    myClubEl.textContent = clubLabel;
    myClubEl.title = clubLabel;
  }

  const hpPct = Math.max(0, Math.min(100, (m.hp / m.maxHp) * 100));
  const hgPct = Math.max(0, Math.min(100, (m.hunger / 100) * 100));
  document.getElementById('refHpTxt').textContent = `${m.hp} / ${m.maxHp}`;
  document.getElementById('refHgTxt').textContent = `${m.hunger} / 100`;
  document.getElementById('refHpBar').style.width = `${hpPct}%`;
  document.getElementById('refHgBar').style.width = `${hgPct}%`;

  document.getElementById('refMyStats').textContent =
    c ? `근력 ${c.str} · 민첩 ${c.agi} · 운 ${c.luk} · 재주 ${c.dex}` : '근력 1 · 민첩 1 · 운 1 · 재주 1';

  m.condition = formatConditionsText(m.conditions);
  const shieldPart = (m.shield || 0) > 0 ? ` · 보호 ${m.shield}` : '';
  const myCondDisplay = (isSleepingNow ? `수면 중 · ${m.condition}` : m.condition) + shieldPart;
  const duraTxt = m.weapon.dura != null ? `, 내구 ${m.weapon.dura}/${m.weapon.maxDura}` : '';
  const effTxt = (m.weapon.statusEffect && (m.weapon.statusChance || 0) > 0)
    ? `, ${Math.round(m.weapon.statusChance * 100)}% ${m.weapon.statusEffect}`
    : '';
  const baseAtkVal = m.weapon.baseAtk ?? m.weapon.atk ?? 1;
  const strBonVal = Math.max(0, (m.weapon.atk || baseAtkVal) - baseAtkVal);
  const isBare = !m.weapon.name || m.weapon.name === '맨손';
  const dRange = isBare ? { lo: 1 + strBonVal, hi: 1 + strBonVal } : weaponDamageRange(baseAtkVal, strBonVal);
  const atkLabel = dRange.lo === dRange.hi ? `피해 ${dRange.hi}` : `피해 ${dRange.lo}~${dRange.hi}`;
  const gearEl = document.getElementById('refMyGearState');
  const gearHtml = `
    <div>무기: ${esc(m.weapon.name)} (${atkLabel}, ${esc(m.weapon.kind)}${esc(effTxt)}${duraTxt})</div>
    <div>상태: ${esc(myCondDisplay)}</div>`;
  if (gearEl && gearEl.dataset.baseKey !== gearHtml) {
    gearEl.dataset.baseKey = gearHtml;
    gearEl.innerHTML = gearHtml;
  }

  document.getElementById('refBagTitle').textContent = `가방 (${m.bag.length}/${m.maxBag})`;
  const bagEl = document.getElementById('refBagList');
  const bagDisabled = !m.alive || play.finished;
  const bagRenderKey = `${bagDisabled ? '1' : '0'}|${m.bag.map(it => `${it.uid || ''}:${it.name}:${it.type}:${it.dura ?? ''}:${it.uses ?? ''}:${getItemDesc(it)}`).join('||')}`;
  if (bagEl && bagEl.dataset.renderKey !== bagRenderKey) {
    bagEl.dataset.renderKey = bagRenderKey;
    bagEl.innerHTML = '';
    m.bag.forEach((it, idx) => {
      const actLabel = it.type === 'food' ? '먹기'
        : (it.type === 'weapon' ? '장착'
        : (it.type === 'bag_expand' ? '확장'
        : (it.type === 'mine' ? '설치'
        : (it.type === 'escape_part' ? '안내'
        : ((it.type === 'break_ring' || it.type === 'break_letter') ? '파기'
        : (it.type === 'gear' || it.type === 'smoke' || it.type === 'spray' || it.type === 'persuade' ? '휴대중' : '사용'))))));
      const descTxt = getItemDesc(it);
      const row = document.createElement('div');
      row.className = 'ref-bag-item';
      row.innerHTML = `
        <div class="ref-bag-top">
          <span>${esc(it.name)}</span>
          <span class="ref-bag-btns">
            <button type="button" class="ref-mini-btn" ${bagDisabled ? 'disabled' : ''} onclick="useBagItem(${idx})">${actLabel}</button>
            <button type="button" class="ref-mini-btn" ${bagDisabled ? 'disabled' : ''} onclick="dropBagItem(${idx})">버림</button>
          </span>
        </div>
        <div style="color:#4a4335;">${esc(descTxt)}</div>`;
      bagEl.appendChild(row);
    });
  }

  const allyPanelTitle = document.getElementById('refAllyPanelTitle');
  if (allyPanelTitle) {
    if (play.isSolo) {
      allyPanelTitle.textContent = isLover ? '연인' : '동료';
    } else {
      allyPanelTitle.textContent = isLover ? '참가자 · 연인' : '참가자 · 동료';
    }
  }

  m.allies = (m.allies || []).filter(aName => play.players.some(p => p.name === aName && p.alive)).slice(0, MAX_ALLIES);
  if (m.selectedAlly && !m.allies.includes(m.selectedAlly)) m.selectedAlly = m.allies[0] || null;

  const allyEl = document.getElementById('refAllyList');
  if (!m.allies.length) {
    const emptyKey = `empty|${play.isSolo ? '1' : '0'}|${roleLbl}`;
    if (allyEl.dataset.renderKey !== emptyKey) {
      allyEl.dataset.renderKey = emptyKey;
      if (play.isSolo) {
        allyEl.innerHTML = `<div class="ref-ally-empty">아직 ${roleLbl}이 없다 (최대 ${MAX_ALLIES}명)</div>`;
      } else {
        allyEl.innerHTML = `<div class="ref-ally-empty" style="margin-bottom:4px;">아직 ${roleLbl}이 없다</div>`;
      }
    }
    closeAllyMenu();
  } else {
    const allyRenderKey = m.allies.map(aName => {
      const st = getParticipantState(aName);
      const isOpen = allyMenuExpanded && m.selectedAlly === aName;
      const wepNm = !isHumanPlayerName(aName) ? getNpcWeaponSpec(aName).name : '';
      return `${aName}:${isOpen ? 1 : 0}:${st.hp}/${st.maxHp}:${st.hunger}:${st.bag.length}:${st.condition}:${getAffinity(aName)}:${wepNm}`;
    }).join('|');
    if (allyEl.dataset.renderKey !== allyRenderKey) {
      allyEl.dataset.renderKey = allyRenderKey;
      allyEl.innerHTML = m.allies.map(aName => {
        const isHuman = isHumanPlayerName(aName);
        const pRow = play.players.find(p => p.name === aName);
        const npcInfo = NPC_ROSTER.find(n => n.name === aName);
        const st = getParticipantState(aName);
        const isOpen = allyMenuExpanded && m.selectedAlly === aName;
        const selCls = isOpen ? ' selected' : '';
        const avUrl = safeImgUrl(getParticipantAvatar(aName));
        const avHtml = avUrl ? `<img src="${avUrl}" alt="">` : esc(aName.slice(0, 1));
        const condBadge = (st.condition && st.condition !== '양호')
          ? ` <span class="ref-cond-badge">${esc(st.condition)}</span>`
          : '';
        const npcWepTag = !isHuman ? ` · ${getNpcWeaponSpec(aName).name}` : '';
        const subRow = isHuman
          ? `<div style="color:#8eb8ff;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(roleLbl)} · ${esc(st.condition)}</div>`
          : `<div style="color:#c7d6f5;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">호감도 ${renderHearts(getAffinity(aName))}${esc(npcWepTag)} · ${esc(st.condition)}</div>`;
        return `
          <div class="ref-ally-card${selCls}" onclick="toggleAllyAccordionMenu('${jsArg(aName)}')">
            <div class="ref-chat-av" style="width:34px;height:34px;">${avHtml}</div>
            <div style="min-width:0;">
              <div style="font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(aName)}${condBadge} <span style="font-size:10px;color:#8eb8ff;">HP ${st.hp}/${st.maxHp}</span></div>
              <div style="color:#9ab4e6;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pRow?.club || npcInfo?.club || roleLbl)} · 허기 ${st.hunger} · 소지 ${st.bag.length}개</div>
              ${subRow}
            </div>
          </div>`;
      }).join('');
    }
  }

  const actCol = document.getElementById('refActionCol');
  if (actCol) {
    // 긴급 보급 상자 개봉 버튼 (2일차 밤 투하 구역에 있을 때 표시)
    let supBtn = document.getElementById('refBtnSupplyCrate');
    const canClaimSupply = play.me.alive && !play.finished && activeSupplyDrop && !activeSupplyDrop.claimed_by && activeSupplyDrop.zone === play.me.zone;
    if (canClaimSupply) {
      if (!supBtn) {
        supBtn = document.createElement('button');
        supBtn.type = 'button';
        supBtn.id = 'refBtnSupplyCrate';
        supBtn.className = 'ref-act-btn';
        supBtn.style.background = '#eae2ce';
        supBtn.style.color = '#141c30';
        supBtn.style.fontWeight = 'bold';
        supBtn.textContent = '★ 긴급 보급 상자 개봉';
        actCol.insertBefore(supBtn, actCol.firstChild);
      }
      supBtn.onclick = () => claimActiveSupplyDrop();
      supBtn.disabled = isSleepingNow || play.actionSec > 0;
    } else if (supBtn) {
      supBtn.remove();
    }

    // 탈출 루트 3종 버튼 (조건 충족 시 해당 구역에서만 표시)
    let escBtn = document.getElementById('refBtnEscapeRoute');
    const availEsc = getAvailableEscapeRoute();
    const isEscapingNow = play.actionKind === 'escape';
    if (availEsc || isEscapingNow) {
      if (!escBtn) {
        escBtn = document.createElement('button');
        escBtn.type = 'button';
        escBtn.id = 'refBtnEscapeRoute';
        escBtn.className = 'ref-act-btn';
        escBtn.style.background = '#141c30';
        escBtn.style.color = '#eae2ce';
        escBtn.style.fontWeight = 'bold';
        actCol.insertBefore(escBtn, actCol.firstChild);
      }
      if (isEscapingNow) {
        escBtn.textContent = `탈출 진행 중 (${play.actionSec}초)`;
        escBtn.disabled = true;
      } else {
        escBtn.textContent = availEsc.btnText;
        escBtn.onclick = () => startEscapeRoute(availEsc.key);
        escBtn.disabled = isSleepingNow || play.actionSec > 0;
      }
    } else if (escBtn) {
      escBtn.remove();
    }

    let pactBtn = document.getElementById('refBtnLoverPact');
    const leftZones = ISLAND_ZONES.length - (play.banned || []).length;
    const partnerName = (play.me.allies || [])[0];
    const partnerAlive = partnerName && play.players.some(p => p.name === partnerName && p.alive);
    const maxBond = partnerName && !isHumanPlayerName(partnerName) && getAffinity(partnerName) >= 5;
    const showPact = play.me.alive && !play.finished && isLover && partnerAlive && (leftZones <= 4 || maxBond);

    if (showPact) {
      if (!pactBtn) {
        pactBtn = document.createElement('button');
        pactBtn.type = 'button';
        pactBtn.id = 'refBtnLoverPact';
        pactBtn.className = 'ref-act-btn';
        pactBtn.style.background = '#141c30';
        pactBtn.style.color = '#eae2ce';
        pactBtn.textContent = '목걸이를 맞대고 함께 끝낸다';
        const nearTitle = actCol.querySelector('.ref-panel-bar');
        if (nearTitle) actCol.insertBefore(pactBtn, nearTitle);
        else actCol.appendChild(pactBtn);
      }
      pactBtn.onclick = () => triggerLoverDoubleSuicide(partnerName);
      pactBtn.disabled = isSleepingNow || play.actionSec > 0;
    } else if (pactBtn) {
      pactBtn.remove();
    }
  }

  const locked = !m.alive || play.finished || isSleepingNow;
  const btnSearch = document.getElementById('refBtnSearch');
  btnSearch.disabled = locked || play.actionSec > 0;
  btnSearch.textContent = play.actionKind === 'search' ? `탐색 중 (${play.actionSec}초)` : '탐색 (10초)';
  const btnSleep = document.getElementById('refBtnSleep');
  btnSleep.disabled = (!m.alive || play.finished || play.actionSec > 0) && !isSleepingNow;
  btnSleep.textContent = isSleepingNow ? '잠에서 깨기' : '잠자기';
  document.getElementById('refBtnSuicide').disabled = !m.alive || play.finished || !m.weapon || m.weapon.name === '맨손';

  const nearEl = document.getElementById('refNearList');

  // 사망 후 실시간 관전 패널: 진행 중인 서버 전투 관전 + 전체 생존자 위치 현황
  if (!m.alive && !play.finished) {
    const liveBats = Object.values(activeServerBattles || {}).filter(b => b && b.status === 'active');
    const aliveAll = play.players
      .filter(p => p.alive && p.id !== play.pid)
      .sort((a, b) => Number(Boolean(a.is_npc)) - Number(Boolean(b.is_npc)));
    const specKey = `spec|${liveBats.map(b => `${b.id}:${b.seq}`).join(',')}|${aliveAll.map(p => `${p.id}:${p.zone}:${p.hp}:${inBattlePlayersSet.has(p.name) ? 1 : 0}`).join(',')}`;
    if (nearEl.dataset.renderKey !== specKey) {
      nearEl.dataset.renderKey = specKey;
      const batHtml = liveBats.length
        ? liveBats.map(b => {
            const zNm = ISLAND_ZONES.find(z => z.id === b.zone)?.name || b.zone || '섬';
            const aNames = (b.side_a || []).filter(x => (x.hp ?? 0) > 0).map(x => x.name).join('·') || 'A측';
            const bNames = (b.side_b || []).filter(x => (x.hp ?? 0) > 0).map(x => x.name).join('·') || 'B측';
            return `
              <div class="ref-near-entry" style="border-color:#eae2ce; background:#1b2642;">
                <div class="ref-near-name" style="color:#eae2ce;">[교전] ${esc(zNm)}</div>
                <div class="ref-near-sub" style="color:#c7d6f5;">${esc(aNames)} vs ${esc(bNames)}</div>
                <div class="ref-near-btns">
                  <button type="button" class="ref-mini-btn" style="background:#eae2ce; color:#141c30; font-weight:bold;" onclick="openSpectatorBattleModal('${jsArg(b.id)}')">실시간 관전</button>
                </div>
              </div>`;
          }).join('')
        : `<div style="color:#8eb8ff;font-size:11px;margin-bottom:6px;">현재 진행 중인 교전이 없습니다.</div>`;

      const survHtml = aliveAll.map(p => {
        const zNm = ISLAND_ZONES.find(z => z.id === p.zone)?.name || p.zone || '?';
        const uTag = !p.is_npc ? ` <span style="color:#f5efe2;background:#293b66;padding:0 3px;font-size:9px;">유저</span>` : '';
        const fTag = inBattlePlayersSet.has(p.name) ? ` <span style="color:#eae2ce;font-size:9px;">[교전]</span>` : '';
        return `
          <div class="ref-near-entry">
            <div class="ref-near-name">${esc(p.name)}${uTag}${fTag} <span style="font-size:10px;color:#8eb8ff;">HP ${p.hp}/${MAX_HP}</span></div>
            <div class="ref-near-sub">위치: ${esc(zNm)} · ${esc(p.club || '참가자')}</div>
          </div>`;
      }).join('');

      nearEl.innerHTML = `
        <div style="font-size:11px;font-weight:bold;color:#eae2ce;margin-bottom:4px;">■ 관전 · 진행 중인 교전 (${liveBats.length})</div>
        ${batHtml}
        <div style="font-size:11px;font-weight:bold;color:#8eb8ff;margin:6px 0 4px;">생존자 위치 (${aliveAll.length}명)</div>
        ${survHtml || '<div style="color:#7d95c7;font-size:11px;">남은 생존자 없음</div>'}`;
    }
    if (typeof renderTopUserStatusStrip === 'function') renderTopUserStatusStrip();
    return;
  }

  const hereList = play.players
    .filter(p => p.alive && p.zone === m.zone && p.id !== play.pid)
    .sort((a, b) => Number(Boolean(a.is_npc)) - Number(Boolean(b.is_npc)));
  const isMedic = Boolean(c && c.club === '보건부');
  const isDramaClub = Boolean(c && c.club === '연극부');
  const nearKey = `alive|${play.gameMode}|${nightNow ? 1 : 0}|${m.zone}|${locked ? 1 : 0}|${isLover ? 1 : 0}|${m.allies.join(',')}|${hereList.map(p => {
    const isH = !p.is_npc;
    const isF = inBattlePlayersSet.has(p.name) || Boolean(humanStateMap[p.name]?.inBattle);
    const pairNm = !isH ? (getNpcAllyPairName(p.name) || '') : '';
    const hasAl = Boolean((humanStateMap[p.name]?.allies?.length) || pairNm);
    return `${p.id}:${p.hp}:${isF ? 1 : 0}:${!isH ? getAffinity(p.name) : 0}:${hasAl ? 1 : 0}:${pairNm}`;
  }).join('|')}`;

  if (nearEl.dataset.renderKey !== nearKey) {
    nearEl.dataset.renderKey = nearKey;
    nearEl.innerHTML = '';
    if (!hereList.length) {
      nearEl.innerHTML = '<div style="color:#7d95c7;font-size:11px;">아무도 없다</div>';
    } else {
      const joinBtnText = isLover ? '고백하기' : '동료 제안';
      const frag = document.createDocumentFragment();
      hereList.forEach(p => {
        const isHuman = !p.is_npc;
        const npcMeta = NPC_ROSTER.find(n => n.name === p.name);
        const isAlly = m.allies.includes(p.name);
        const traitPart = (!isHuman && isDramaClub && npcMeta?.trait) ? ` · 성격 ${npcMeta.trait}` : '';
        const userTag = isHuman ? ` <span style="color:#f5efe2;background:#293b66;padding:0 3px;font-size:9px;">유저</span>` : '';
        const heartHtml = !isHuman ? `<span class="ref-hearts-dark">${renderHearts(getAffinity(p.name))}</span>` : '';
        const avUrl = safeImgUrl(getParticipantAvatar(p.name));
        const avMini = avUrl ? `<img src="${avUrl}" alt="" style="width:18px;height:18px;object-fit:cover;vertical-align:middle;margin-right:4px;border:1px solid #6f89bd;">` : '';
        const isFighting = inBattlePlayersSet.has(p.name) || Boolean(humanStateMap[p.name]?.inBattle);
        const npcPairName = !isHuman ? getNpcAllyPairName(p.name) : null;
        const npcPairPart = (isLover && !isHuman && npcPairName) ? ` · 연인 ${npcPairName}` : '';
        const targetHasAlly = Boolean((humanStateMap[p.name]?.allies?.length) || npcPairName);
        const canProposeAlly = !isAlly && m.allies.length < MAX_ALLIES && !targetHasAlly;

        const div = document.createElement('div');
        div.className = 'ref-near-entry';
        div.dataset.playerName = p.name;
        div.innerHTML = `
          <div class="ref-near-name">${avMini}${esc(p.name)}${userTag} <span style="font-size:10px;color:#8eb8ff;">HP ${p.hp}/${MAX_HP}</span></div>
          <div class="ref-near-sub">${esc(p.club || '참가자')}${esc(traitPart)}${esc(npcPairPart)} ${heartHtml}</div>
          <div class="ref-near-btns">
            ${!isHuman ? `<button type="button" class="ref-mini-btn" ${locked ? 'disabled' : ''} onclick="talkNearNpc('${jsArg(p.name)}')">대화</button>` : ''}
            <button type="button" class="ref-mini-btn" ${locked ? 'disabled' : ''} onclick="interactNearNpc('${jsArg(p.name)}', false)">${isAlly ? '메뉴' : '교류'}</button>
            ${isMedic ? `<button type="button" class="ref-mini-btn" ${locked ? 'disabled' : ''} onclick="openMedicHealModal('${jsArg(p.name)}')">치료</button>` : ''}
            ${canProposeAlly ? `<button type="button" class="ref-mini-btn" ${locked ? 'disabled' : ''} onclick="interactNearNpc('${jsArg(p.name)}', true)">${joinBtnText}</button>` : ''}
            ${!isAlly ? `<button type="button" class="ref-mini-btn" ${locked || isFighting ? 'disabled' : ''} style="${isFighting ? 'opacity:0.45;cursor:not-allowed;' : ''}" onclick="startBattleModal('${jsArg(p.id)}')">${isFighting ? '교전중' : '공격'}</button>` : ''}
          </div>`;
        frag.appendChild(div);
      });
      nearEl.appendChild(frag);
    }
  }
  if (typeof renderTopUserStatusStrip === 'function') renderTopUserStatusStrip();
}

function drawIslandMap(force = false) {
  const cv = document.getElementById('islandCanvas');
  if (!cv) return;
  const dpr = window.devicePixelRatio || 1;
  const cssW = cv.clientWidth || 460;
  const cssH = cv.clientHeight || 254;
  const isMono = currentUiTheme === 'mono';
  const curH = Math.floor((play.minutes % 1440) / 60);
  const isNight = !(curH >= 6 && curH < 18);
  const activeBatZoneList = Object.values(activeServerBattles || {}).filter(b => b && b.status === 'active').map(b => b.zone).sort();
  const supplyKey = (activeSupplyDrop && !activeSupplyDrop.claimed_by) ? activeSupplyDrop.zone : '';
  const specCounts = !play.me.alive
    ? ISLAND_ZONES.map(z => play.players.filter(p => p.alive && p.zone === z.id).length).join(',')
    : '';
  const mapKey = `${cssW}x${cssH}@${dpr}|${isMono ? 1 : 0}|${isNight ? 1 : 0}|${play.me.alive ? 1 : 0}|${play.me.zone}|${(play.banned || []).join(',')}|${(play.nextBanned || []).join(',')}|${supplyKey}|${activeBatZoneList.join(',')}|${specCounts}`;
  if (!force && _lastMapRenderKey === mapKey && cv.width === Math.round(cssW * dpr) && cv.height === Math.round(cssH * dpr)) {
    return;
  }
  _lastMapRenderKey = mapKey;
  if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
  }

  const cx = cv.getContext('2d');
  cx.save();
  cx.scale(dpr, dpr);
  cx.imageSmoothingEnabled = false;

  const sx = cssW / 460;
  const sy = cssH / 244;
  const sMin = Math.min(sx, sy);

  cx.fillStyle = isMono ? '#E0E0DE' : (isNight ? '#eae2ce' : '#121a2e');
  cx.fillRect(0, 0, cssW, cssH);

  cx.fillStyle = isMono ? '#2D2D2D' : '#5c78ad';
  cx.font = '11px DungGeunMo, monospace';
  cx.textAlign = 'left';
  cx.fillText('~~~', 24 * sx, 226 * sy);
  cx.fillText('~~', 416 * sx, 34 * sy);
  cx.fillText('▲N', 426 * sx, 20 * sy);

  cx.fillStyle = isMono ? '#2D2D2D' : (isNight ? '#182036' : '#eae2ce');
  cx.beginPath();
  cx.ellipse(230 * sx, 132 * sy, 182 * sx, 88 * sy, -0.03, 0, Math.PI * 2);
  cx.fill();
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
    cx.beginPath();
    cx.arc((230 + Math.cos(a) * 170) * sx, (132 + Math.sin(a) * 78) * sy, 23 * sMin, 0, Math.PI * 2);
    cx.fill();
  }

  cx.strokeStyle = isMono ? '#9E9E9B' : '#6f695c';
  cx.lineWidth = 1.1;
  cx.setLineDash([2.5, 3]);
  const drawn = new Set();
  ISLAND_ZONES.forEach(z => {
    (z.edges || []).forEach(tid => {
      const target = ISLAND_ZONES.find(x => x.id === tid);
      if (!target) return;
      const key = [z.id, target.id].sort().join('--');
      if (drawn.has(key)) return;
      drawn.add(key);
      cx.beginPath();
      cx.moveTo(z.x * sx, z.y * sy);
      cx.lineTo(target.x * sx, target.y * sy);
      cx.stroke();
    });
  });
  cx.setLineDash([]);

  ISLAND_ZONES.forEach(z => {
    const zx = z.x * sx, zy = z.y * sy, rad = 15 * sMin;
    if (play.nextBanned.includes(z.id) && !play.banned.includes(z.id)) {
      cx.save();
      cx.strokeStyle = isMono ? '#E0E0DE' : '#141c30';
      cx.lineWidth = 1.6;
      cx.setLineDash([3, 3]);
      cx.beginPath();
      cx.arc(zx, zy, rad, 0, Math.PI * 2);
      cx.stroke();
      cx.restore();
    }
    if (play.banned.includes(z.id)) {
      cx.save();
      cx.beginPath();
      cx.arc(zx, zy, rad, 0, Math.PI * 2);
      cx.fillStyle = isMono ? '#555553' : '#2d3861';
      cx.fill();
      cx.clip();
      cx.strokeStyle = isMono ? '#E0E0DE' : '#eae2ce';
      cx.lineWidth = 1.5;
      for (let d = -24; d <= 24; d += 5) {
        cx.beginPath();
        cx.moveTo(zx - rad + d, zy - rad);
        cx.lineTo(zx - rad + d + rad * 1.4, zy + rad);
        cx.stroke();
      }
      cx.restore();
    }
  });

  const activeBatZones = new Set(
    Object.values(activeServerBattles || {}).filter(b => b && b.status === 'active').map(b => b.zone)
  );

  ISLAND_ZONES.forEach(z => {
    const zx = z.x * sx, zy = z.y * sy;
    const isMe = play.me.alive && play.me.zone === z.id;
    const isBan = play.banned.includes(z.id);
    const hasSupply = Boolean(activeSupplyDrop && !activeSupplyDrop.claimed_by && activeSupplyDrop.zone === z.id && !isBan);

    cx.fillStyle = isMono
      ? (isMe ? '#FFFFFF' : (isBan ? '#7A7A78' : '#E0E0DE'))
      : (hasSupply ? '#eae2ce' : (isMe ? (isNight ? '#8eb8ff' : '#1d4ed8') : (isBan ? '#526a9c' : (isNight ? '#eae2ce' : '#141c30'))));
    cx.fillRect(zx - 3.5, zy - 3.5, 7, 7);

    cx.font = '11px DungGeunMo, monospace';
    cx.textAlign = 'center';
    const labelY = zy + 13 * sy;
    cx.strokeStyle = isMono ? '#2D2D2D' : (isNight ? '#141c30' : '#eae2ce');
    cx.lineWidth = 2.5;
    cx.strokeText(z.name, zx, labelY);
    cx.fillStyle = isMono
      ? (isBan ? '#9A9A98' : '#E0E0DE')
      : (isBan ? '#7d95c7' : (isNight ? '#eae2ce' : '#141c30'));
    cx.fillText(z.name, zx, labelY);

    let topOffset = 7;
    if (isMe) {
      cx.fillStyle = isMono ? '#FFFFFF' : (isNight ? '#8eb8ff' : '#141c30');
      cx.fillText('▼ 나', zx, zy - topOffset * sy);
      topOffset += 11;
    }
    if (hasSupply) {
      cx.strokeStyle = isMono ? '#2D2D2D' : '#141c30';
      cx.lineWidth = 2.5;
      cx.strokeText('★보급', zx, zy - topOffset * sy);
      cx.fillStyle = isMono ? '#FFFFFF' : '#eae2ce';
      cx.fillText('★보급', zx, zy - topOffset * sy);
      topOffset += 11;
    }
    // 관전 모드: 구역별 생존자 수 및 진행 중 교전 마커 표시
    if (!play.me.alive && !isBan) {
      const aliveHere = play.players.filter(p => p.alive && p.zone === z.id).length;
      const isBatHere = activeBatZones.has(z.id);
      if (isBatHere || aliveHere > 0) {
        const badge = isBatHere ? `교전(${aliveHere})` : `${aliveHere}명`;
        cx.strokeStyle = isMono ? '#2D2D2D' : '#141c30';
        cx.lineWidth = 2.5;
        cx.strokeText(badge, zx, zy - topOffset * sy);
        cx.fillStyle = isMono ? '#FFFFFF' : (isBatHere ? '#eae2ce' : '#8eb8ff');
        cx.fillText(badge, zx, zy - topOffset * sy);
      }
    }
  });

  cx.restore();
}

function renderTopUserStatusStrip() {
  const strip = document.getElementById('refUserStatusStrip');
  if (!strip) return;
  if (play.isSolo) {
    if (strip.dataset.renderKey !== 'solo') {
      strip.dataset.renderKey = 'solo';
      strip.innerHTML = '';
    }
    return;
  }
  const c = getPickedChar();
  const myName = c?.name;
  const myAllies = play.me.allies || [];
  const otherHumans = play.players.filter(p => !p.is_npc && p.name !== myName && !myAllies.includes(p.name));
  if (!otherHumans.length) {
    if (strip.dataset.renderKey !== 'empty') {
      strip.dataset.renderKey = 'empty';
      strip.innerHTML = '';
    }
    return;
  }

  const stripKey = otherHumans.map(p => {
    const st = getParticipantState(p.name);
    const hp = typeof p.hp === 'number' ? p.hp : st.hp;
    const alive = p.alive !== false && hp > 0;
    const av = getParticipantAvatar(p.name);
    return `${p.id}:${hp}:${alive ? 1 : 0}:${st.condition}:${av ? av.length : 0}`;
  }).join('|');
  if (strip.dataset.renderKey === stripKey) return;
  strip.dataset.renderKey = stripKey;

  strip.innerHTML = otherHumans.map(p => {
    const st = getParticipantState(p.name);
    const hp = typeof p.hp === 'number' ? p.hp : st.hp;
    const alive = p.alive !== false && hp > 0;
    const avUrl = safeImgUrl(getParticipantAvatar(p.name));
    const avHtml = avUrl ? `<img src="${avUrl}" alt="">` : esc(p.name.slice(0, 1));
    const pct = Math.max(0, Math.min(100, Math.round((hp / MAX_HP) * 100)));
    const deadCls = alive ? '' : ' dead';
    const stateLabel = alive ? `${st.condition} · HP ${hp}/${MAX_HP}` : '사망 (탈락)';

    return `
      <div class="ref-user-pill${deadCls}">
        <div class="ref-user-pill-av">${avHtml}</div>
        <div style="min-width:0;">
          <div class="ref-user-pill-top">
            <span style="overflow:hidden;text-overflow:ellipsis;">${esc(p.name)}</span>
            <span class="ref-user-seal">No.${p.exp_number || '?'}</span>
          </div>
          <div class="ref-user-pill-bar"><div class="ref-user-pill-fill" style="width:${pct}%;"></div></div>
          <div class="ref-user-pill-sub"><span>${esc(stateLabel)}</span></div>
        </div>
      </div>`;
  }).join('');
}

// 초기 초기화 실행
setGlobalTheme(currentUiTheme);
drawCreatorClubs();
renderCreator();
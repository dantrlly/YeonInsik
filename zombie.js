// =========================================================================
// 제 57회 감염식 (좀비 모드) v6.0 — zombie.js (전체 통합본)
// =========================================================================

// 1. 감염식 전용 신규 아이템 등록
(function registerInfectionItemsAndZones() {
  const survivorItems = [
    { name: '★ 항바이러스제', type: 'antivirus', val: 5, cures: ['감염', '잠복기', '중독'], rare: true, desc: '★ 희귀 · [감염/잠복기/변이체] 즉시 완치 + HP +5' },
    { name: '★ 백신 연구 일지', type: 'vaccine_note', rare: true, desc: '★ 희귀 · 2개 수집 후 진료소/연구소에서 백신 제조 시도 (성공률 40%)' },
    { name: '★ 완성된 백신', type: 'vaccine_cure', rare: true, desc: '★ 희귀 · 선착장/등대에서 사용 시 구조 헬기 호출' },
    { name: '★ DNA 추출 키트', type: 'dna_kit', rare: true, desc: '★ 희귀 · [보건부 전용] 사용 시 같은 구역 인물의 바이러스 보균 여부 감별' },
    { name: '★ 방호 목보호대', type: 'bite_guard', uses: 1, rare: true, desc: '★ 희귀 · 좀비에게 물릴 위기 시 1회 물림·감염을 완전히 막아내고 파손' },
    { name: '압박 지혈 패드', type: 'heal', val: 6, cures: ['출혈'], rare: false, desc: '[생존자 전용] HP +6 · [출혈] 즉시 치료' },
    { name: '지혈 스프레이', type: 'heal', val: 4, cures: ['출혈'], rare: false, desc: '[생존자 전용] HP +4 · [출혈] 치료' },
    { name: '★ 화염병', type: 'molotov', dmg: 10, rare: true, desc: '★ 희귀 · 좀비 조우 시 투척하여 좀비 1~2마리 즉시 소각 처치' },
    { name: '★ 수제 소이탄', type: 'incendiary_bomb', rare: true, desc: '★ 희귀 · 현재 구역의 좀비 최대 3마리를 한 번에 화염 소각' },
    { name: '★ 열화상 감지기', type: 'zombie_radar', uses: 3, rare: true, desc: '★ 희귀 · 섬 전체의 구역별 각성 좀비 분포 스캔 (3회)' },
    { name: '★ 밧줄', type: 'rope', rare: true, desc: '★ 희귀 · 좀비 조우 시 3시간 동안 포박하여 이동·습격 봉쇄' },
    { name: '★ 쇠사슬·자물쇠', type: 'barricade', rare: true, desc: '★ 희귀 · 현재 구역에 바리케이드 설치 (좀비 침입 차단)' }
  ];

  const zombieOnlyItems = [
    { name: '★ 생체 파동 감지기', type: 'survivor_radar', uses: 3, rare: true, desc: '★ 희귀 · [감염자 전용] 섬 전체의 구역별 생존자 분포 스캔 (3회)' },
    { name: '변이 페로몬 캡슐', type: 'zombie_pheromone', val: 30, rare: false, desc: '[감염자 전용] 사용 시 변이 허기 +30 회복' },
    { name: '부식성 점액병', type: 'zombie_acid', rare: false, desc: '[감염자 전용] 현재 구역의 바리케이드 즉시 부식 파괴' },
    { name: '들짐승의 사체', type: 'zombie_carrion', val: 8, rare: false, desc: '[감염자 전용] 숲속 짐승의 사체 · 변이 허기 +8 회복' },
    { name: '피 묻은 붕대 뭉치', type: 'zombie_carrion', val: 5, rare: false, desc: '[감염자 전용] 핏물이 밴 붕대 · 변이 허기 +5 회복' },
    { name: '부패한 내장 조각', type: 'zombie_carrion', val: 12, rare: false, desc: '[감염자 전용] 썩어가는 조직 · 변이 허기 +12 회복' },
    { name: '응고된 혈액 팩', type: 'zombie_carrion', val: 15, rare: false, desc: '[감염자 전용] 붉게 굳은 혈액 · 변이 허기 +15 회복' }
  ];

  if (Array.isArray(LOOT_ITEMS)) {
    [...survivorItems, ...zombieOnlyItems].forEach(item => {
      const existingIdx = LOOT_ITEMS.findIndex(x => x.name === item.name || x.name === '★ ' + item.name);
      if (existingIdx >= 0) {
        LOOT_ITEMS[existingIdx] = item;
      } else {
        LOOT_ITEMS.push(item);
      }
    });
  }

  const zoneBoosts = {
    lab: ['★ 백신 연구 일지', '★ 백신 연구 일지', '★ DNA 추출 키트', '★ 열화상 감지기', '★ 방호 목보호대'],
    clinic: ['★ 항바이러스제', '★ 백신 연구 일지', '★ 백신 연구 일지', '★ DNA 추출 키트', '압박 지혈 패드', '지혈 스프레이'],
    old_school: ['★ 백신 연구 일지', '★ 쇠사슬·자물쇠', '★ 밧줄', '★ DNA 추출 키트', '지혈 스프레이'],
    dorm: ['★ 백신 연구 일지', '★ 화염병', '★ 밧줄', '★ 방호 목보호대'],
    power: ['★ 화염병', '★ 수제 소이탄', '★ 쇠사슬·자물쇠', '★ 열화상 감지기'],
    warehouse: ['★ 화염병', '★ 수제 소이탄', '★ 쇠사슬·자물쇠', '★ 밧줄', '★ 방호 목보호대', '압박 지혈 패드'],
    ruins: ['★ 쇠사슬·자물쇠', '★ 화염병', '★ 수제 소이탄', '★ 밧줄', '★ 방호 목보호대'],
    downtown: ['★ 화염병', '★ 밧줄', '★ DNA 추출 키트', '지혈 스프레이'],
    pier: ['★ 밧줄', '★ 쇠사슬·자물쇠', '★ 열화상 감지기', '압박 지혈 패드'],
    fishing_village: ['★ 밧줄', '★ 밧줄', '지혈 스프레이'],
    lighthouse: ['★ 열화상 감지기', '★ 화염병', '★ 방호 목보호대']
  };

  if (Array.isArray(ISLAND_ZONES)) {
    ISLAND_ZONES.forEach(z => {
      if (zoneBoosts[z.id] && Array.isArray(z.pool)) {
        z.pool.push(...zoneBoosts[z.id]);
      }
    });
  }
})();

// =========================================================================
// [감염식 전용 오디오 엔진]
// =========================================================================
const zSfx = {
  playTone(notes) {
    try {
      if (!sfx.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        sfx.ctx = new AC();
      }
      if (sfx.ctx.state === 'suspended') sfx.ctx.resume();
      const now = sfx.ctx.currentTime;
      notes.forEach(([freq, endFreq, type, off, dur, vol]) => {
        const t = now + off;
        const osc = sfx.ctx.createOscillator();
        const gain = sfx.ctx.createGain();
        osc.type = type || 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
        }
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(vol || 0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(sfx.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      });
    } catch (e) {}
  },
  ambush() {
    this.playTone([
      [115, 72, 'sawtooth', 0.00, 0.22, 0.19],
      [98, 55, 'sawtooth', 0.14, 0.28, 0.22],
      [293.66, 277.18, 'square', 0.05, 0.14, 0.09]
    ]);
  },
  bite() {
    this.playTone([
      [210, 58, 'sawtooth', 0.00, 0.14, 0.22],
      [140, 42, 'square', 0.07, 0.18, 0.20]
    ]);
  },
  mutate() {
    this.playTone([
      [246.94, 185.00, 'sawtooth', 0.00, 0.18, 0.17],
      [185.00, 138.59, 'sawtooth', 0.16, 0.20, 0.19],
      [138.59, 65.41, 'triangle', 0.34, 0.36, 0.22]
    ]);
  },
  barricade() {
    this.playTone([
      [420, 310, 'square', 0.00, 0.07, 0.14],
      [620, 520, 'triangle', 0.08, 0.09, 0.16],
      [840, 780, 'triangle', 0.18, 0.11, 0.14]
    ]);
  },
  barricadeHit() {
    this.playTone([
      [165, 62, 'square', 0.00, 0.16, 0.20],
      [110, 45, 'sawtooth', 0.08, 0.22, 0.18]
    ]);
  },
  guardBlock() {
    this.playTone([
      [330, 520, 'triangle', 0.00, 0.10, 0.18],
      [660, 440, 'square', 0.09, 0.14, 0.15]
    ]);
  },
  cure() {
    this.playTone([
      [523.25, 523.25, 'sine', 0.00, 0.14, 0.14],
      [659.25, 659.25, 'sine', 0.10, 0.14, 0.15],
      [783.99, 1046.50, 'triangle', 0.20, 0.24, 0.16]
    ]);
  }
};

(function registerInfectionBgmTracks() {
  if (typeof bgm !== 'undefined' && bgm.tracks) {
    if (bgm.tracks.lobby) bgm.tracks.lobby.vol = 0.052;
    if (bgm.tracks.day) bgm.tracks.day.vol = 0.078;
    if (bgm.tracks.night) bgm.tracks.night.vol = 0.058;

    bgm.tracks.infection_day = {
      tempo: 560,
      wave: 'triangle',
      vol: 0.082,
      dur: 0.50,
      notes: [
        220.00, 0, 233.08, 0, 196.00, 0, 220.00, 0,
        261.63, 0, 246.94, 0, 220.00, 0, 185.00, 0,
        196.00, 0, 220.00, 0, 174.61, 0, 164.81, 0
      ],
      bass: [110.00, 110.00, 103.83, 103.83, 98.00, 98.00, 82.41, 82.41]
    };

    bgm.tracks.infection_night = {
      tempo: 270,
      wave: 'sawtooth',
      vol: 0.058,
      dur: 0.23,
      notes: [
        220.00, 233.08, 220.00, 164.81, 220.00, 246.94, 233.08, 174.61,
        261.63, 277.18, 261.63, 196.00, 246.94, 233.08, 220.00, 164.81
      ],
      bass: [110.00, 0, 110.00, 116.54, 98.00, 0, 98.00, 82.41]
    };

    const _origBgmSetMode = bgm.setMode.bind(bgm);
    bgm.setMode = function (nextMode) {
      if (typeof play !== 'undefined' && play.gameMode === 'infection') {
        if (nextMode === 'day') nextMode = 'infection_day';
        else if (nextMode === 'night') nextMode = 'infection_night';
      }
      _origBgmSetMode(nextMode);
    };

    const _origBgmStart = bgm.start.bind(bgm);
    bgm.start = function (forceMode = null) {
      if (typeof play !== 'undefined' && play.gameMode === 'infection') {
        if (forceMode === 'day') forceMode = 'infection_day';
        else if (forceMode === 'night') forceMode = 'infection_night';
        else if (!forceMode && (this.mode === 'day' || this.mode === 'night')) {
          this.mode = this.mode === 'day' ? 'infection_day' : 'infection_night';
        }
      }
      _origBgmStart(forceMode);
    };
  }
})();

// 폐쇄 경고 효과음(sfx.beep) 볼륨 하향
if (typeof sfx !== 'undefined' && typeof sfx.beep === 'function') {
  sfx.beep = function () {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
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
        gain.gain.linearRampToValueAtTime(0.09, t + 0.012);
        gain.gain.setValueAtTime(0.08, t + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc2.start(t);
        osc.stop(t + 0.21);
        osc2.stop(t + 0.21);
      });
    } catch (e) {}
  };
}

// 2. 진영별 탐색 드랍 분리 & 단서폐기 글로벌 확률 감소(회당 5%, 최대 60%) & 좀비 손전등 획득 금지
const CURE_CLUE_TYPES = new Set(['vaccine_note', 'antivirus', 'dna_kit']);

if (typeof pickZoneLootItem === 'function') {
  const _origPickZoneLootItem = pickZoneLootItem;
  pickZoneLootItem = function (zoneId) {
    if (play.gameMode === 'infection') {
      const destroyPenalty = Math.min(0.60, (infectionState.destroyedCureCount || 0) * 0.05);

      if (infectionState.myRole === 'infected') {
        const zPoolNames = [
          '들짐승의 사체', '들짐승의 사체',
          '피 묻은 붕대 뭉치', '피 묻은 붕대 뭉치',
          '부패한 내장 조각',
          '응고된 혈액 팩',
          '변이 페로몬 캡슐',
          '부식성 점액병',
          '★ 생체 파동 감지기',
          '★ 백신 연구 일지',
          '★ DNA 추출 키트'
        ];
        if (Math.random() < 0.25) {
          zPoolNames.push('★ 항바이러스제');
        }
        if (zoneId === 'lab' || zoneId === 'clinic') {
          zPoolNames.push('★ 백신 연구 일지', '★ DNA 추출 키트');
        }
        const pickNm = zPoolNames[Math.floor(Math.random() * zPoolNames.length)];
        const found = LOOT_ITEMS.find(i => i.name === pickNm) || {
          name: '들짐승의 사체', type: 'zombie_carrion', val: 8, rare: false, desc: '[감염자 전용] 숲속 짐승의 사체 · 변이 허기 +8 회복'
        };
        return ensureItemUid({ ...found });
      } else {
        const zombieExclusiveTypes = new Set(['survivor_radar', 'zombie_pheromone', 'zombie_acid', 'zombie_carrion']);
        const weightedPool = [];
        const zObj = ISLAND_ZONES.find(x => x.id === zoneId);
        const rawNames = (zObj && zObj.pool && zObj.pool.length) ? [...zObj.pool] : LOOT_ITEMS.map(i => i.name);

        const extraFoods = ['빵', '주먹밥', '멜론빵', '도시락 세트', '초콜릿', '사과'];
        const combinedNames = [...rawNames, ...extraFoods];

        combinedNames.forEach(nm => {
          const meta = LOOT_ITEMS.find(i => i.name === nm);
          if (!meta || zombieExclusiveTypes.has(meta.type)) return;

          if (CURE_CLUE_TYPES.has(meta.type) && destroyPenalty > 0) {
            if (Math.random() < destroyPenalty) return;
          }

          if (meta.type === 'antivirus' && Math.random() > 0.35) return;

          let w = 5;
          if (meta.type === 'food') w = 15;
          else if (nm === '압박 지혈 패드' || nm === '지혈 스프레이') w = 5;
          else if (meta.type === 'heal') w = 3;
          else if (nm === '★ 백신 연구 일지' && (zoneId === 'lab' || zoneId === 'clinic')) w = 4;
          else if (nm === '★ 방호 목보호대') w = 2;
          else if (meta.rare) w = 1;
          else if (meta.type === 'weapon') w = 1;

          for (let k = 0; k < w; k++) weightedPool.push(meta);
        });

        if (weightedPool.length > 0) {
          const pickedMeta = weightedPool[Math.floor(Math.random() * weightedPool.length)];
          return ensureItemUid({ ...pickedMeta });
        }
        const cand = _origPickZoneLootItem(zoneId);
        if (cand && !zombieExclusiveTypes.has(cand.type)) return cand;
      }
    }
    return _origPickZoneLootItem(zoneId);
  };
}

// 좀비는 전리품 루팅 시에도 손전등 획득 차단
if (typeof takeLootItem === 'function') {
  const _origTakeLootItem = takeLootItem;
  takeLootItem = function (idx, enemyName) {
    if (play.gameMode === 'infection' && infectionState.myRole === 'infected') {
      const targetIt = modalState.lootItems?.[idx];
      if (targetIt && targetIt.name === '손전등') {
        appendGameLog(`[${fmtClock()}] 변이된 시야를 가진 감염자에게는 손전등이 필요하지 않습니다.`, true);
        return;
      }
    }
    _origTakeLootItem(idx, enemyName);
  };
}

const ANTI_ZOMBIE_WEAPONS = new Set([
  '★ 소방도끼', '★ 일본도 모형', '★ 석궁', '★ 고압 테이저건',
  '곡괭이', '식칼', '낫', '사냥 활', '장도리 망치', '쇠파이프'
]);

function canKillZombieWithEquippedWeapon() {
  const w = play.me.weapon;
  if (!w || w.name === '맨손') return false;
  return ANTI_ZOMBIE_WEAPONS.has(w.name) || (w.atk || 0) >= 6;
}

function getZombieSlayItemInBag() {
  const idx = play.me.bag.findIndex(it => it && (it.type === 'incendiary_bomb' || it.type === 'molotov'));
  return idx >= 0 ? { item: play.me.bag[idx], idx } : null;
}

// 3. 감염식 전용 전역 상태
let infectionState = {
  active: false,
  firstNightReached: false,
  infectedPool: new Set(),
  revealedInfected: new Set(),
  fleeingUsers: new Set(),
  deadAsZombie: new Set(),
  slainLoggedNames: new Set(),
  initialInfectedCount: 0,
  slainZombieCount: 0,
  slainHandled: false,
  destroyedCureCount: 0,
  incubating: {},
  boundZombies: {},
  barricades: {},
  sabotagedZones: {},
  weakenedZonesVisitLock: {},
  trapCharges: 0,
  huntProgressCount: 0,
  formerAllies: new Set(),
  attackCooldowns: {},
  allySuspicionShown: {},
  npcZombieHunger: {},
  myRole: 'survivor',
  myIncubationHours: 0,
  zombieHunger: 100,
  infectedKillCount: 0,
  activePvpChase: null,
  zombieAmbientTimer: null,
  hostSyncRetryTimer: null,
  chaseTimer: null,
  chaseRemainSec: 6,
  dayBattleContext: null // 낮 시간대 대결 맥락 저장
};

let activeZombieSyncChan = null;
const processedZombieEvtIds = new Set();

function stopZombieChaseTimer() {
  if (infectionState.chaseTimer) {
    clearInterval(infectionState.chaseTimer);
    infectionState.chaseTimer = null;
  }
  infectionState.chaseRemainSec = 6;
}

function resetInfectionState() {
  if (infectionState.zombieAmbientTimer) {
    clearInterval(infectionState.zombieAmbientTimer);
    infectionState.zombieAmbientTimer = null;
  }
  if (infectionState.hostSyncRetryTimer) {
    clearInterval(infectionState.hostSyncRetryTimer);
    infectionState.hostSyncRetryTimer = null;
  }
  stopZombieChaseTimer();
  processedZombieEvtIds.clear();
  infectionState = {
    active: play.gameMode === 'infection',
    firstNightReached: false,
    infectedPool: new Set(),
    revealedInfected: new Set(),
    fleeingUsers: new Set(),
    deadAsZombie: new Set(),
    slainLoggedNames: new Set(),
    initialInfectedCount: 0,
    slainZombieCount: 0,
    slainHandled: false,
    destroyedCureCount: 0,
    incubating: {},
    boundZombies: {},
    barricades: {},
    sabotagedZones: {},
    weakenedZonesVisitLock: {},
    trapCharges: 0,
    huntProgressCount: 0,
    formerAllies: new Set(),
    attackCooldowns: {},
    allySuspicionShown: {},
    npcZombieHunger: {},
    myRole: 'survivor',
    myIncubationHours: 0,
    zombieHunger: 100,
    infectedKillCount: 0,
    activePvpChase: null,
    zombieAmbientTimer: null,
    hostSyncRetryTimer: null,
    chaseTimer: null,
    chaseRemainSec: 6,
    dayBattleContext: null
  };
}

if (typeof cleanupAllInGameBackgroundTasks === 'function') {
  const _origCleanupAll = cleanupAllInGameBackgroundTasks;
  cleanupAllInGameBackgroundTasks = function () {
    _origCleanupAll();
    if (infectionState.zombieAmbientTimer) {
      clearInterval(infectionState.zombieAmbientTimer);
      infectionState.zombieAmbientTimer = null;
    }
    if (infectionState.hostSyncRetryTimer) {
      clearInterval(infectionState.hostSyncRetryTimer);
      infectionState.hostSyncRetryTimer = null;
    }
    stopZombieChaseTimer();
    if (activeZombieSyncChan) {
      try { sb.removeChannel(activeZombieSyncChan); } catch (e) {}
      activeZombieSyncChan = null;
    }
  };
}

// =========================================================================
// [버그 수정 #2] 모달 데드락 방지 — closeCenterModal 후킹 및 잔여 추격 상태 정리
// =========================================================================
if (typeof closeCenterModal === 'function') {
  const _origCloseCenterModal = closeCenterModal;
  closeCenterModal = function () {
    stopZombieChaseTimer();
    if (infectionState.activePvpChase && !infectionState.activePvpChase.resolved) {
      infectionState.activePvpChase.resolved = true;
      infectionState.activePvpChase = null;
    }
    setFleeingStatus(false);
    modalState.zombiePredictedZoneId = null;
    _origCloseCenterModal();
  };
}

// =========================================================================
// [버그 수정 #3] 아이템 버리기/사용하기 클릭 유실 방지 (1초 UI 리렌더 중 클릭 증발 차단)
// =========================================================================
let _bagActionLockTs = 0;

if (typeof dropBagItem === 'function') {
  const _origDropBagItem = dropBagItem;
  dropBagItem = async function (idx) {
    if (!play.me.alive || play.finished || isSleepingNow) return;
    const now = Date.now();
    if (now - _bagActionLockTs < 180) return;
    _bagActionLockTs = now;
    await _origDropBagItem(idx);
  };
}

// 가방 목록 DOM에 pointerdown 위임을 걸어 1초 리렌더링 직전 클릭이 증발하지 않도록 보호
(function bindSafeBagDelegation() {
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target?.closest?.('#refBagList .ref-mini-btn');
    if (!btn || btn.disabled) return;
    const onclickAttr = btn.getAttribute('onclick') || '';
    const dropMatch = onclickAttr.match(/dropBagItem\((\d+)\)/);
    if (dropMatch) {
      e.preventDefault();
      e.stopPropagation();
      dropBagItem(Number(dropMatch[1]));
      return;
    }
    const useMatch = onclickAttr.match(/useBagItem\((\d+)\)/);
    if (useMatch) {
      e.preventDefault();
      e.stopPropagation();
      useBagItem(Number(useMatch[1]));
    }
  }, true);
})();

function isNightTimeNow() {
  const h = Math.floor((play.minutes % 1440) / 60);
  return !(h >= 6 && h < 18);
}

function isActiveZombieNow(name) {
  if (!name || play.gameMode !== 'infection') return false;
  if (!isNightTimeNow()) return false;
  return infectionState.infectedPool.has(name);
}

function amIActiveZombieNow() {
  return play.gameMode === 'infection' && infectionState.myRole === 'infected' && isNightTimeNow();
}

function isZombieBound(name) {
  return (infectionState.boundZombies[name] || 0) > 0;
}

function isVirusPositive(name) {
  if (!name) return false;
  if (infectionState.infectedPool.has(name)) return true;
  if ((infectionState.incubating[name] || 0) > 0) return true;
  const myName = getPickedChar()?.name;
  if (name === myName && (infectionState.myRole === 'infected' || infectionState.myIncubationHours > 0)) return true;
  const hSt = humanStateMap[name];
  if (hSt && hSt.isVirusPositive) return true;
  return false;
}

function hasActiveNightGuardInZone(zoneId, sleeperName) {
  if (guardState.myGuard) {
    const gRow = play.players.find(p => p.alive && p.name === guardState.myGuard && p.zone === zoneId && !infectionState.infectedPool.has(p.name));
    if (gRow) return gRow.name;
  }
  const sameZoneSurvivors = play.players.filter(p =>
    p.alive && p.zone === zoneId && p.name !== sleeperName && !infectionState.infectedPool.has(p.name)
  );
  for (const s of sameZoneSurvivors) {
    if (!s.is_npc && humanStateMap[s.name]?.guardingFor === sleeperName) {
      return s.name;
    }
    if (s.is_npc && getAffinity(s.name) >= 2) {
      const nSt = getNpcState(s.name);
      if (!nSt.sleeping && Math.random() < 0.45) {
        return s.name;
      }
    }
  }
  return null;
}

// 잠에서 깨어나면 NPC 불침번 서주기 자동 종료
if (typeof actRefSleep === 'function') {
  const _origActRefSleep = actRefSleep;
  actRefSleep = async function () {
    const wasSleeping = isSleepingNow;
    await _origActRefSleep();
    if (wasSleeping && !isSleepingNow && guardState.myGuard) {
      const endedGuard = guardState.myGuard;
      guardState.myGuard = null;
      watchOvernight = false;
      if (!isHumanPlayerName(endedGuard)) {
        await appendGameLog(`[${fmtClock()}] 잠에서 깨어나자 [${endedGuard}]이(가) 불침번 교대를 마치고 경계를 해제했다.`, true);
      }
      await broadcastMyStateSync();
      refreshGameUI();
    }
  };
}

// 감염자(좀비/보균자)는 무기 장착 없이도 자결(스스로 육체 붕괴) 가능
if (typeof actRefSuicide === 'function') {
  const _origActRefSuicide = actRefSuicide;
  actRefSuicide = async function () {
    if (play.gameMode === 'infection' && infectionState.myRole === 'infected') {
      if (!play.me.alive || play.finished) return;
      openConfirmModal('감염체 자결 확인', '변이된 육체를 스스로 붕괴시켜 소멸하시겠습니까?', '예, 소멸한다', '아니오', async () => {
        const suicideCause = '변이 본능을 거부하고 스스로 자결(소멸)';
        play.deathReason = suicideCause;
        await handleMeDead(suicideCause);
      });
      return;
    }
    await _origActRefSuicide();
  };
}

function setFleeingStatus(active) {
  const myName = getPickedChar()?.name;
  if (!myName) return;
  if (active) infectionState.fleeingUsers.add(myName);
  else infectionState.fleeingUsers.delete(myName);

  if (!play.isSolo && play.code) {
    sb.from('room_messages').insert([{
      room_code: play.code,
      sender: myName,
      zone: play.me.zone,
      msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'flee_sync', name: myName, fleeing: Boolean(active) })
    }]);
  }
  broadcastMyStateSync();
}

if (typeof startMoveToZone === 'function') {
  const _origStartMoveToZone = startMoveToZone;
  startMoveToZone = async function (nearest, skipGroupCheck = false) {
    if (!play.me.alive || play.finished || isSleepingNow) return;
    await _origStartMoveToZone(nearest, skipGroupCheck);
  };
}

// 5. 비동료 불침번 요청 & 서주기 지원
async function requestNonAllyGuard(targetName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  if (isHumanPlayerName(targetName)) {
    guardState.myGuard = targetName;
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: c?.name || '유저',
        zone: play.me.zone,
        msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'watch', to: targetName, isLover: false })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] 같은 구역의 [${targetName}]에게 불침번을 부탁했다.`, true);
  } else {
    const aff = getAffinity(targetName);
    const acceptProb = aff >= 2 ? 0.90 : (aff === 1 ? 0.12 : 0.0);

    if (Math.random() < acceptProb) {
      guardState.myGuard = targetName;
      const nSt = getNpcState(targetName);
      nSt.sleeping = false;
      watchOvernight = true;
      gainAffinityPoints(targetName, 3);
      await appendGameLog(`[${fmtClock()}] [${targetName}]에게 불침번을 부탁해 수락받았다. (호감도 ${renderHearts(aff)})`, true);
      await pushDialogueToChat(targetName, '알겠어, 네가 자는 동안 내가 주변 경계를 서 줄게.', { zone: play.me.zone, broadcast: true });
    } else {
      const refuseMsg = aff === 1
        ? '미안하지만 아직 남의 잠자리까지 지켜줄 여유는 없어.'
        : '내가 왜 네 불침번을 서줘야 하지? 각자 알아서 살아남자.';
      await appendGameLog(`[${fmtClock()}] [${targetName}]에게 불침번을 부탁했지만 거절당했다. (호감도 ♥2 이상 필요 · 현재 ${renderHearts(aff)})`, true);
      await pushDialogueToChat(targetName, refuseMsg, { zone: play.me.zone, broadcast: true });
    }
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

async function offerNonAllyGuard(targetName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  guardState.guardingFor = targetName;
  if (isHumanPlayerName(targetName)) {
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: c?.name || '유저',
        zone: play.me.zone,
        msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'guard_for_ally', to: targetName, isLover: false })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] [${targetName}]의 곁에서 불침번을 서주겠다고 알렸다.`, true);
  } else {
    gainAffinityPoints(targetName, 5);
    await appendGameLog(`[${fmtClock()}] [${targetName}]의 곁에서 불침번을 서주기로 했다.`, true);
    await pushDialogueToChat(targetName, '고마워… 네가 지켜봐 준다니 한결 마음이 놓여.', { zone: play.me.zone, broadcast: true });
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

// 6. 대기실 UI & 방장↔게스트 모드 동기화 후킹
const _origRenderWaitRoomUI = renderWaitRoomUI;
renderWaitRoomUI = function () {
  _origRenderWaitRoomUI();
  const btnInf = document.getElementById('optModeInfection');
  const mode = waitRoom.gameMode || 'adult';
  if (btnInf) {
    btnInf.classList.toggle('on', mode === 'infection');
    btnInf.disabled = !waitRoom.host;
  }
  const mainBtn = document.getElementById('waitMainActionBtn');
  const subTxt = document.getElementById('waitStatusSub');
  const cnt = waitRoom.members.length;
  const guests = waitRoom.members.filter(m => !isMemberHost(m));
  const allGuestsReady = guests.length > 0 && guests.every(m => Boolean(parsePlayerStats(m).ready));

  if (mode === 'infection' && waitRoom.host) {
    if (subTxt) {
      subTxt.textContent = `[감염식 모드] 실험체 모집 중... (현재 ${cnt}명 / 최소 2명, 최대 ${waitRoom.maxPlayers}명)`;
    }
    if (mainBtn) {
      mainBtn.textContent = allGuestsReady ? `감염식 시작하기 (${cnt}명)` : `시작하기 (전원 준비완료 필요)`;
      mainBtn.disabled = cnt < 2 || !allGuestsReady;
    }
  }
};

const _origReloadWaitRoomMembers = reloadWaitRoomMembers;
reloadWaitRoomMembers = async function () {
  await _origReloadWaitRoomMembers();
  if (waitRoom.code) {
    const { data: roomInfo } = await sb.from('rooms').select('banned_zones').eq('code', waitRoom.code).maybeSingle();
    const savedOpt = Array.isArray(roomInfo?.banned_zones) ? roomInfo.banned_zones.find(x => x && x.__waitOpt) : null;
    if (savedOpt && savedOpt.gameMode) {
      waitRoom.gameMode = savedOpt.gameMode;
      renderWaitRoomUI();
    }
  }
};

// 7. 감염식 전용 돌발 이벤트 (일반 시비 걸기 차단)
if (typeof openProvokeModal === 'function') {
  const _origOpenProvokeModal = openProvokeModal;
  openProvokeModal = function (targetId) {
    if (play.gameMode === 'infection') {
      triggerInfectionFlavorEvent();
      return;
    }
    _origOpenProvokeModal(targetId);
  };
}

if (typeof triggerSuddenEncounterEvent === 'function') {
  const _origTriggerSuddenEncounterEvent = triggerSuddenEncounterEvent;
  triggerSuddenEncounterEvent = function (hereOthers) {
    if (play.gameMode === 'infection') {
      if (Math.random() < 0.65) triggerInfectionFlavorEvent();
      return;
    }
    _origTriggerSuddenEncounterEvent(hereOthers);
  };
}

function triggerInfectionFlavorEvent() {
  if (!play.me.alive || play.finished || modalState.mode || isSleepingNow) return;
  const zName = ISLAND_ZONES.find(z => z.id === play.me.zone)?.name || '이 구역';
  const events = [
    {
      title: '돌발 상황 · 붉은 혈흔의 단서',
      desc: `${zName} 구석에서 급히 도망친 듯한 발자국과 방역 상자 흔적을 발견했습니다. 살펴볼까요?`,
      yesTxt: '흔적을 조사한다',
      noTxt: '위험하니 지나친다',
      onYes: async () => {
        if (Math.random() < 0.70 && play.me.bag.length < play.me.maxBag) {
          const picked = pickZoneLootItem(play.me.zone);
          if (picked) {
            play.me.bag.push(picked);
            sfx.loot();
            await appendGameLog(`[${fmtClock()}] [돌발 조사] 혈흔 옆 잔해에서 '${picked.name}'을(를) 찾아냈다!`, true);
          }
        } else {
          if (infectionState.myRole !== 'infected') {
            play.me.hunger = Math.max(0, play.me.hunger - 4);
            await appendGameLog(`[${fmtClock()}] [돌발 조사] 이미 누군가 쓸어가고 빈 약병만 굴러다니고 있었다. (허기 -4)`, true);
          } else {
            await appendGameLog(`[${fmtClock()}] [돌발 조사] 이미 누군가 쓸어가고 빈 상자만 남아 있다.`, true);
          }
        }
        refreshGameUI();
      }
    },
    {
      title: '돌발 상황 · 무너진 격리 방벽',
      desc: `${zName}의 철문이 반쯤 뜯겨 나가 기괴한 긁힌 자국이 남아 있습니다.`,
      yesTxt: '주변 경계를 강화한다',
      noTxt: '조용히 몸을 낮춘다',
      onYes: async () => {
        await appendGameLog(`[${fmtClock()}] 사방이 뚫려 있어 밤이 오기 전에 안전한 곳으로 피해야 할 것 같다.`, true);
      }
    }
  ];
  const ev = events[Math.floor(Math.random() * events.length)];
  openConfirmModal(ev.title, ev.desc, ev.yesTxt, ev.noTxt, ev.onYes);
}

// 8. 구역 폐쇄 보호 (탈출 거점 & 백신 연구 거점 최소 1곳씩 영구 보호)
const _origTriggerZoneClosure = triggerZoneClosure;
triggerZoneClosure = async function () {
  if (play.gameMode === 'infection') {
    const escapeZones = ['pier', 'lighthouse'];
    const labZones = ['lab', 'clinic'];
    const openEscapes = escapeZones.filter(id => !play.banned.includes(id));
    const openLabs = labZones.filter(id => !play.banned.includes(id));

    const protectedIds = new Set();
    if (openEscapes.length === 1) protectedIds.add(openEscapes[0]);
    if (openLabs.length === 1) protectedIds.add(openLabs[0]);

    if (play.nextBanned.length) {
      play.nextBanned = play.nextBanned.filter(id => !protectedIds.has(id));
    }
  }
  await _origTriggerZoneClosure();
};

// 9. 탐색 후킹
const _origActRefSearch = actRefSearch;
actRefSearch = async function () {
  if (play.gameMode === 'infection' && play.me.alive && !play.finished && play.actionSec <= 0 && !isSleepingNow) {
    const zId = play.me.zone;
    const myName = getPickedChar()?.name;
    if (infectionState.myRole !== 'infected' && infectionState.sabotagedZones[zId]) {
      const setter = infectionState.sabotagedZones[zId];
      delete infectionState.sabotagedZones[zId];
      sfx.hurt();
      addMyCondition('출혈');
      play.me.hp = Math.max(1, play.me.hp - 2);
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
      await appendGameLog(`[${fmtClock()}] [보급품 함정] 누군가 몰래 날카롭게 훼손해 둔 상자에 손을 베였다! (HP -2 · 【출혈】 발생)`, true);
      if (!play.isSolo && play.code) {
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: myName || '생존자', zone: zId, msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'sabotage_triggered', zoneId: zId, setter })
        }]);
      }
      await broadcastMyStateSync();
      refreshGameUI();
      drawIslandMap();
      return;
    }

    if (infectionState.myRole !== 'infected' && isNightTimeNow() && !play.me.bag.some(it => it && it.name === '손전등')) {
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
        if (infectionState.myRole !== 'infected') {
          play.me.hunger = Math.max(0, play.me.hunger - 2);
          if (play.me.hunger < 30) addMyCondition('굶주림');
        }

        const astroBonus = (c && c.club === '천문부') ? 0.08 : 0;
        const successProb = Math.min(0.96, 0.82 + (luk - 1) * 0.03 + astroBonus);

        if (Math.random() < successProb) {
          const picked = pickZoneLootItem(play.me.zone);
          if (play.me.bag.length < play.me.maxBag) {
            play.me.bag.push(picked);
            play.itemGainCount = (play.itemGainCount || 0) + 1;
            sfx.loot();
            await appendGameLog(`[${fmtClock()}] 탐색 완료: '${picked.name}'을(를) 획득했다.`);
            await broadcastMyStateSync();
          } else {
            await appendGameLog(`[${fmtClock()}] 가방이 가득 차 '${picked.name}'을(를) 두고 왔다.`, true);
          }
        } else {
          await appendGameLog(`[${fmtClock()}] 주변을 뒤졌지만 유용한 물건을 찾지 못했다.`);
        }
        refreshGameUI();
      }
    }, 1000);
    return;
  }
  await _origActRefSearch();
};

// =========================================================================
// [버그 수정 #1] 게임 시작(launchPlay) 후킹 — 게스트 진영 누락 방지 재시도 폴링 및 즉시 UI 강제 반영
// =========================================================================
const _origLaunchPlay = launchPlay;
launchPlay = async function (code, isHost, c, spawnNpcCount = null, isSolo = false, opts = {}) {
  resetInfectionState();

  const soloSelectVal = isSolo ? (document.getElementById('soloGameModeIn')?.value || opts.gameMode) : null;
  const effectiveOpts = { ...opts };
  if (isSolo && soloSelectVal === 'infection') {
    effectiveOpts.gameMode = 'infection';
  }

  await _origLaunchPlay(code, isHost, c, spawnNpcCount, isSolo, effectiveOpts);

  if (isSolo && soloSelectVal === 'infection') {
    play.gameMode = 'infection';
  }

  if (play.gameMode !== 'infection') {
    resetInfectionState();
    return;
  }

  resetInfectionState();
  infectionState.active = true;
  const myName = c?.name || '실험체';

  if (typeof bgm !== 'undefined' && bgm.enabled) {
    bgm.setMode('infection_day');
    bgm.start('infection_day');
  }

  document.getElementById('refCodeInfo').innerHTML =
    `방 코드: <strong>${esc(code)}</strong> <button type="button" class="ref-mini-btn" onclick="copyRoomCode()" style="margin-left:3px;">복사</button> · ${isSolo ? '솔로 감염식' : '멀티 감염식 (밤/낮 잠입 생존)'}`;

  if (isSolo || isHost) {
    const aliveHumans = play.players.filter(p => !p.is_npc && p.alive);
    const aliveNpcs = play.players.filter(p => p.is_npc && p.alive).sort(() => Math.random() - 0.5);
    const chosenHosts = [];

    if (isSolo) {
      if (Math.random() < 0.28) chosenHosts.push(myName);
      aliveNpcs.slice(0, 3).forEach(n => chosenHosts.push(n.name));
    } else {
      const randHuman = aliveHumans[Math.floor(Math.random() * aliveHumans.length)];
      if (randHuman) chosenHosts.push(randHuman.name);
      aliveNpcs.slice(0, 2).forEach(n => chosenHosts.push(n.name));
    }

    applyHostAssignments(chosenHosts, false);

    if (!isSolo && code) {
      const optSync = {
        __waitOpt: true,
        gameMode: 'infection',
        spawnMode: 'random',
        ghostChat: play.ghostChat || 'ghost_only',
        durationMin: Number(play.durationMin || 35),
        infectionHosts: chosenHosts
      };
      await sb.from('rooms').update({ banned_zones: [optSync] }).eq('code', code);
      await sb.from('room_messages').insert([{
        room_code: code,
        sender: 'SYS',
        zone: 'all',
        msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'infection_init', hosts: chosenHosts })
      }]);
    }
  } else if (!isSolo && code) {
    // 게스트는 즉시 생존자 기본 진영을 표기하면서, 방장의 숙주 배정 데이터를 최대 10초간 재조회하여 누락 원천 차단
    infectionState.myRole = 'survivor';
    const syncGuestHostInfo = async () => {
      const { data: rSync } = await sb.from('rooms').select('banned_zones').eq('code', code).maybeSingle();
      const savedOpt = Array.isArray(rSync?.banned_zones) ? rSync.banned_zones.find(x => x && x.__waitOpt) : null;
      if (savedOpt && Array.isArray(savedOpt.infectionHosts) && savedOpt.infectionHosts.length > 0) {
        applyHostAssignments(savedOpt.infectionHosts, false);
        return true;
      }
      const { data: initMsgs } = await sb.from('room_messages')
        .select('content')
        .eq('room_code', code)
        .eq('msg_type', 'p2p_evt')
        .limit(30);
      for (const m of (initMsgs || [])) {
        try {
          const parsed = JSON.parse(m.content);
          if (parsed && parsed.kind === 'infection_init' && Array.isArray(parsed.hosts) && parsed.hosts.length > 0) {
            applyHostAssignments(parsed.hosts, false);
            return true;
          }
        } catch (e) {}
      }
      return false;
    };

    const syncedImmediately = await syncGuestHostInfo();
    if (!syncedImmediately) {
      let tries = 0;
      infectionState.hostSyncRetryTimer = setInterval(async () => {
        tries++;
        if (play.finished || infectionState.infectedPool.size > 0 || tries > 15) {
          clearInterval(infectionState.hostSyncRetryTimer);
          infectionState.hostSyncRetryTimer = null;
          return;
        }
        const ok = await syncGuestHostInfo();
        if (ok) {
          clearInterval(infectionState.hostSyncRetryTimer);
          infectionState.hostSyncRetryTimer = null;
        }
      }, 700);
    }
  }

  startZombieAmbientLoop();
  refreshGameUI();
  drawIslandMap();
};

function applyHostAssignments(hostNames, silent = false) {
  if (!Array.isArray(hostNames) || hostNames.length === 0) return;
  const alreadyAssigned = infectionState.infectedPool.size > 0;
  const myName = getPickedChar()?.name;
  infectionState.infectedPool = new Set(hostNames);
  infectionState.initialInfectedCount = hostNames.length;
  hostNames.forEach(nm => {
    if (infectionState.npcZombieHunger[nm] === undefined) {
      infectionState.npcZombieHunger[nm] = 85;
    }
  });

  if (myName && infectionState.infectedPool.has(myName)) {
    const wasAlreadyInfected = infectionState.myRole === 'infected';
    infectionState.myRole = 'infected';
    if (!wasAlreadyInfected) {
      infectionState.trapCharges = 1;
      infectionState.huntProgressCount = 0;
      const c = getPickedChar();
      const sBon = Math.floor(((c?.str || 1) - 1) * 0.5);
      play.me.weapon = { name: '맨손', baseAtk: 1, atk: 1 + sBon, kind: '근접', dura: null, maxDura: null, uid: null };
      removeMyCondition('피로');
      removeMyCondition('굶주림');
      play.me.bag = [
        ensureItemUid({ name: '★ 생체 파동 감지기', type: 'survivor_radar', uses: 3, rare: true, desc: '★ 희귀 · [감염자 전용] 섬 전체의 구역별 생존자 분포 스캔 (3회)' }),
        ensureItemUid({ name: '들짐승의 사체', type: 'zombie_carrion', val: 8, rare: false, desc: '[감염자 전용] 숲속 짐승의 사체 · 변이 허기 +8 회복' }),
        ensureItemUid({ name: '부식성 점액병', type: 'zombie_acid', rare: false, desc: '[감염자 전용] 현재 구역의 바리케이드 즉시 부식 파괴' })
      ];
      if (!silent) {
        appendGameLog(`[${fmtClock()}] 【비밀 지령】 당신은 변이 바이러스 [보균자]입니다. 낮에는 인간처럼 위장하며 공작을 펼치고, 밤(18:00)에 각성하세요.`, true);
      }
    }
  } else {
    infectionState.myRole = 'survivor';
    if (!silent && !alreadyAssigned) {
      appendGameLog(`[${fmtClock()}] 【감염식 규칙】 낮에는 모두가 평범한 인간처럼 보입니다. 밤(18:00)이 되면 감염자들이 각성하니 대비하세요.`, true);
    }
  }
  broadcastMyStateSync();
  refreshGameUI();
  drawIslandMap();
}

// 11. 오프닝 컷신 감염식 전용 분기
const _origBuildOpeningCutscenes = buildOpeningCutscenes;
buildOpeningCutscenes = function (c) {
  if (play.gameMode !== 'infection') return _origBuildOpeningCutscenes(c);

  const wepName = play.me.bag[0]?.name || '물품';
  const foodName = play.me.bag[1]?.name || '물품';
  const utilName = play.me.bag[2]?.name || '도구';
  const visual = `<div style="font-size:28px;letter-spacing:6px;color:#ff6b6b;">第 57 回 · 感染式</div><div style="font-size:12px;color:#eae2ce;margin-top:8px;">— 밤에만 깨어나는 그림자 —</div>`;
  const isHostMe = infectionState.myRole === 'infected';

  return [
    { visual, text: `목걸이에서 기괴한 경고음이 울린다. 섬 전체에 <strong>야행성 변이 바이러스</strong>가 살포되었다.` },
    {
      visual,
      text: isHostMe
        ? `당신의 혈관 속에서 바이러스가 꿈틀거린다. <strong>당신은 최초 보균자(숙주)다.</strong> 낮에는 위장 공작으로 생존자들을 방해하고, 밤(18:00)이 되면 본능을 깨워 사냥하라.`
        : `낮 동안은 감염자조차 평범한 인간처럼 위장한다. <strong>해가 지는 18:00가 되면 감염자들이 각성한다.</strong> 백신을 완성해 탈출하거나 4일차 저녁(18:00)까지 버텨라.`
    },
    { visual, text: `가방을 열어보니 <strong>[${esc(wepName)}]</strong>, <strong>[${esc(foodName)}]</strong>, <strong>[${esc(utilName)}]</strong>이(가) 들어 있었다.` }
  ];
};

// =========================================================================
// [감염식 전용 NPC 대사 & 현장 심리전 후킹]
// =========================================================================
const INFECTION_NPC_LINES = {
  survivorDay: [
    '어젯밤에 숲 쪽에서 사람이 아닌 것 같은 비명소리를 들었어… 다들 멀쩡한 척하고 있는 게 더 소름 돋아.',
    '진료소랑 연구소 쪽에 백신 연구 일지가 남아 있다는 소문이 있어. 밤이 오기 전에 찾아야 해.',
    '이상하네… 넌 어젯밤에 어디서 뭘 하고 있었어? 피 냄새가 나는 것 같은 기분 탓인가.',
    '해가 지면 절대 혼자 자지 마. 불침번을 세워 두지 않으면 자는 사이에 당할 수도 있어.',
    '보건부 애들이 DNA 추출 키트를 찾고 있대. 혈액만 검사하면 누가 보균자인지 바로 알 수 있다더군.',
    '서로 의심하다가 흩어지면 밤에 하나씩 당할 뿐이야. 단서를 모아서 꼭 빠져나가자.'
  ],
  infectedDisguiseDay: [
    '난 밤새 구석에 숨어 있어서 아무것도 못 봤어. 오히려 네가 좀 수상해 보이는데?',
    '연구소 쪽엔 이미 물자가 다 털렸대. 굳이 위험하게 거기까지 갈 필요 없을걸?',
    '오늘 밤엔 바리케이드 같은 건 믿지 마. 어차피 다 뚫리게 돼 있으니까.',
    '글쎄, 감염자 같은 게 정말 있긴 한 걸까? 다들 피곤해서 헛것을 본 거 아니야?'
  ],
  incubatingDay: [
    '으… 머리가 깨질 듯이 아프고 식은땀이 멈추질 않아. 감기라도 걸린 걸까…',
    '이상하게 자꾸 목이 타고… 옆에 있는 네 심장 소리가 너무 크게 들려… 가까이 오지 마!',
    '해가 지는 게 무서워… 내 몸이 내 것이 아닌 것처럼 뜨거워지고 있어…'
  ],
  survivorNightPanic: [
    '저, 저거 눈빛 봐! 사람이 아니야, 도망쳐!!',
    '살려줘! 여기 감염자가 나타났어!!',
    '누가 바리케이드 좀 막아줘! 문밖에서 긁는 소리가 들려!'
  ],
  zombieNightGrowl: [
    '…배고파… 따뜻한 피 냄새가 나…',
    '어디로 도망치려고… 전부 똑같이 만들어 줄게…',
    '크르륵… 도망칠 곳은 없어…'
  ]
};

if (typeof talkNearNpc === 'function') {
  const _origTalkNearNpc = talkNearNpc;
  talkNearNpc = async function (npcName) {
    if (play.gameMode === 'infection') {
      if (!play.me.alive || play.finished || isSleepingNow || isHumanPlayerName(npcName)) return;
      const now = Date.now();
      const until = npcTalkCooldownMap[npcName] || 0;
      if (now < until) {
        const leftSec = Math.ceil((until - now) / 1000);
        await appendGameLog(`[${fmtClock()}] ${npcName}과(와)는 잠시 숨을 고른 뒤 대화할 수 있다. (${leftSec}초 대기)`, true);
        return;
      }
      npcTalkCooldownMap[npcName] = now + 4000;

      const isNight = isNightTimeNow();
      const isZ = infectionState.infectedPool.has(npcName);
      const isInc = (infectionState.incubating[npcName] || 0) > 0;

      let pool = INFECTION_NPC_LINES.survivorDay;
      if (isNight && isZ) pool = INFECTION_NPC_LINES.zombieNightGrowl;
      else if (isNight) pool = INFECTION_NPC_LINES.survivorNightPanic;
      else if (isZ) pool = INFECTION_NPC_LINES.infectedDisguiseDay;
      else if (isInc) pool = INFECTION_NPC_LINES.incubatingDay;

      let line = pool[Math.floor(Math.random() * pool.length)];

      if (!isNight && !isZ && !isInc && Math.random() < 0.40) {
        const activeZList = play.players.filter(p => p.alive && infectionState.infectedPool.has(p.name));
        if (activeZList.length > 0 && Math.random() < 0.5) {
          const sampleZ = activeZList[Math.floor(Math.random() * activeZList.length)];
          const zName = ISLAND_ZONES.find(z => z.id === sampleZ.zone)?.name || '섬 어딘가';
          line += ` (속삭임: 방금 [${zName}] 쪽에서 수상한 기척이 느껴졌어…)`;
        } else {
          const cureZone = Math.random() < 0.5 ? '연구소' : '진료소';
          line += ` (속삭임: [${cureZone}]에 백신 일지가 남아 있을 확률이 높대.)`;
        }
      }

      const res = gainAffinityPoints(npcName, 3);
      play.socialCount = (play.socialCount || 0) + 1;
      await pushDialogueToChat(`${npcName} (${renderHearts(res.hearts)})`, line, { zone: play.me.zone, broadcast: true });
      refreshGameUI();
      return;
    }
    await _origTalkNearNpc(npcName);
  };
}

// 12. 낮 시간대 좀비 전용 비밀 공작(사보타주) 액션 3종
async function doZombieDaySabotage(kind) {
  if (play.gameMode !== 'infection' || infectionState.myRole !== 'infected' || isNightTimeNow()) return;
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  const zId = play.me.zone;
  const zName = ISLAND_ZONES.find(z => z.id === zId)?.name || zId;

  if (kind === 'trap') {
    if ((infectionState.trapCharges || 0) <= 0) {
      await appendGameLog(`[${fmtClock()}] 보급품 오염 함정 충전 횟수가 없습니다. 밤에 생존자를 2회 사냥할 때마다 1회씩 충전됩니다. (현재 진행도 ${infectionState.huntProgressCount || 0}/2)`, true);
      return;
    }
    if (infectionState.sabotagedZones[zId]) {
      await appendGameLog(`[${fmtClock()}] 이미 [${zName}] 구역의 보급품에 오염 함정이 설치되어 있습니다.`, true);
      return;
    }
    infectionState.trapCharges = Math.max(0, infectionState.trapCharges - 1);
    infectionState.sabotagedZones[zId] = c?.name || '보균자';
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: c?.name || '보균자', zone: zId, msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'sabotage_set', zoneId: zId, setter: c?.name || '보균자' })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] [비밀 공작] [${zName}]의 보급 상자에 오염 함정을 심었다. (다음 탐색자 출혈 유발 · 남은 함정 ${infectionState.trapCharges}회)`, true);
  } else if (kind === 'unlock') {
    const curDur = infectionState.barricades[zId] || 0;
    if (curDur <= 0) {
      await appendGameLog(`[${fmtClock()}] 현재 구역에는 약화시킬 바리케이드가 설치되어 있지 않습니다.`, true);
      return;
    }
    if (infectionState.weakenedZonesVisitLock[zId]) {
      await appendGameLog(`[${fmtClock()}] 이미 이 구역의 바리케이드를 손상시켰습니다. 다른 구역으로 이동했다가 다시 와야 재사용할 수 있습니다.`, true);
      return;
    }
    infectionState.weakenedZonesVisitLock[zId] = true;
    const nextDur = Math.max(0, curDur - 1);
    infectionState.barricades[zId] = nextDur;
    zSfx.barricadeHit();

    if (nextDur === 0) {
      const destroyMsg = `[바리케이드 파괴] [${zName}]의 바리케이드가 부서졌다.`;
      if (!play.isSolo && play.code) {
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'barricade_sync', zoneId: zId, left: 0, destroyed: true, logMsg: destroyMsg })
        }]);
      }
      await appendGameLog(`[${fmtClock()}] ${destroyMsg}`, true);
    } else {
      if (!play.isSolo && play.code) {
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'barricade_sync', zoneId: zId, left: nextDur, destroyed: false, logMsg: '' })
        }]);
      }
      await appendGameLog(`[${fmtClock()}] [비밀 공작] 아무도 보지 않는 틈을 타 [${zName}]의 바리케이드를 몰래 훼손했다.`, true);
    }
    drawIslandMap();
  } else if (kind === 'destroy_cure') {
    const targetIdx = play.me.bag.findIndex(it => it && (it.type === 'vaccine_note' || it.type === 'antivirus' || it.type === 'vaccine_cure' || it.type === 'dna_kit'));
    if (targetIdx < 0) {
      await appendGameLog(`[${fmtClock()}] 가방에 은밀히 폐기할 백신 단서나 치료·검사 키트가 없습니다.`, true);
      return;
    }
    const removed = play.me.bag.splice(targetIdx, 1)[0];
    infectionState.destroyedCureCount = Math.min(12, (infectionState.destroyedCureCount || 0) + 1);
    const totalReductionPct = infectionState.destroyedCureCount * 5;

    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: c?.name || '보균자', zone: 'all', msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'cure_clue_destroyed', count: infectionState.destroyedCureCount })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] [증거 인멸] '${removed.name}'을(를) 완전히 소각 폐기했습니다. (섬 전체 치료/백신 단서 출현율 누적 -${totalReductionPct}% 감소)`, true);
  }
  refreshGameUI();
}

// 13. 좀비/생존자 NPC 실시간 행동 루프 (물려야만 감염 원칙 적용 & 비동기 병렬 처리로 프리징 방지)
let _ambientLoopBusy = false;

function startZombieAmbientLoop() {
  if (infectionState.zombieAmbientTimer) clearInterval(infectionState.zombieAmbientTimer);
  infectionState.zombieAmbientTimer = setInterval(async () => {
    if (!infectionState.active || play.finished || play.paused || _ambientLoopBusy) {
      if (play.finished && infectionState.zombieAmbientTimer) {
        clearInterval(infectionState.zombieAmbientTimer);
        infectionState.zombieAmbientTimer = null;
      }
      return;
    }
    _ambientLoopBusy = true;

    try {
      if (!isNightTimeNow() && (play.me.allies || []).length > 0) {
        play.me.allies.forEach(a => infectionState.formerAllies.add(a));
      }

      const alreadyPresentZombies = play.players.filter(p =>
        p.alive && p.is_npc && p.zone === play.me.zone && isActiveZombieNow(p.name) && !isZombieBound(p.name)
      );

      if (play.host) {
        const aliveNpcs = play.players.filter(p => p.is_npc && p.alive);
        const aliveHumans = play.players.filter(p => p.alive && !infectionState.infectedPool.has(p.name));
        const humanNpcs = aliveNpcs.filter(p => !infectionState.infectedPool.has(p.name));
        const humanPlayerCnt = play.players.filter(p => !p.is_npc && p.alive).length;
        const isMultiMatch = !play.isSolo && humanPlayerCnt >= 2;
        const dbUpdates = [];

        // 생존자 NPC 바리케이드 구축
        const activeBarricadeCount = Object.values(infectionState.barricades).filter(v => v > 0).length;
        const npcBarricadeProb = play.day >= 2
          ? (isNightTimeNow() ? 0.135 : 0.085)
          : (isNightTimeNow() ? 0.09 : 0.05);

        if (humanNpcs.length > 0 && activeBarricadeCount < 6 && Math.random() < npcBarricadeProb) {
          const builder = humanNpcs[Math.floor(Math.random() * humanNpcs.length)];
          const bZone = builder.zone;
          if (bZone && !play.banned.includes(bZone) && (infectionState.barricades[bZone] || 0) === 0) {
            const dur = builder.club === '요리부' ? 3 : 2;
            infectionState.barricades[bZone] = dur;
            const zName = ISLAND_ZONES.find(z => z.id === bZone)?.name || bZone;
            const buildMsg = `[바리케이드 구축] 누군가 [${zName}] 출입구를 단단히 봉쇄했다.`;
            if (bZone === play.me.zone) zSfx.barricade();
            await appendGameLog(`[${fmtClock()}] ${buildMsg}`, true);
            if (!play.isSolo && play.code) {
              dbUpdates.push(sb.from('room_messages').insert([{
                room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
                content: JSON.stringify({ kind: 'barricade_sync', zoneId: bZone, left: dur, destroyed: false, logMsg: buildMsg })
              }]));
            }
            drawIslandMap();
          }
        }

        // 야간 좀비 NPC 이동 및 사냥(직접 물기 추격 판정)
        if (isNightTimeNow()) {
          const zombieNpcs = aliveNpcs.filter(p => isActiveZombieNow(p.name) && !isZombieBound(p.name));
          const zombieNpcMoveProb = isMultiMatch ? 0.14 : 0.32;

          for (const zNpc of zombieNpcs) {
            const zSt = getNpcState(zNpc.name);
            const curZHunger = infectionState.npcZombieHunger[zNpc.name] ?? 70;
            if (zSt && curZHunger <= 55) {
              const carIdx = zSt.bag.findIndex(i => i.type === 'zombie_carrion' || i.type === 'zombie_pheromone');
              if (carIdx >= 0) {
                const eaten = zSt.bag.splice(carIdx, 1)[0];
                infectionState.npcZombieHunger[zNpc.name] = Math.min(100, curZHunger + (eaten.val || 10));
              }
            }

            // [물려야만 감염] 같은 구역에 있더라도 자동으로 감염되지 않고, 좀비가 직접 덮쳐 추격/물기 판정에 성공했을 때만 감염
            const sameZonePreys = humanNpcs.filter(hNpc => hNpc.alive && hNpc.zone === zNpc.zone && !infectionState.incubating[hNpc.name]);
            const biteAttemptProb = isMultiMatch ? 0.08 : 0.18;
            if (sameZonePreys.length > 0 && Math.random() < biteAttemptProb) {
              const prey = sameZonePreys[Math.floor(Math.random() * sameZonePreys.length)];
              const preyMeta = NPC_ROSTER.find(n => n.name === prey.name);
              const preyAgi = preyMeta?.club === '육상부' ? 5 : 3;
              // 생존자 NPC가 도주에 성공하면 물리지 않고 인접 구역으로 도망침
              const escapeProb = Math.min(0.65, 0.35 + (preyAgi - 1) * 0.06);
              if (Math.random() < escapeProb) {
                const pCurZ = ISLAND_ZONES.find(z => z.id === prey.zone);
                const pOpenEdges = (pCurZ?.edges || []).filter(eid => !play.banned.includes(eid));
                if (pOpenEdges.length > 0) {
                  const escId = pOpenEdges[Math.floor(Math.random() * pOpenEdges.length)];
                  prey.zone = escId;
                  prey.hp = Math.max(1, (prey.hp || 15) - 2);
                  dbUpdates.push(sb.from('room_players').update({ zone: escId, hp: prey.hp }).eq('id', prey.id));
                }
              } else {
                // 추격 차단 실패 → 직접 물림 판정!
                const hasSpecialWep = preyMeta && ANTI_ZOMBIE_WEAPONS.has(preyMeta.weapon);
                if (hasSpecialWep && Math.random() < 0.05) {
                  await killZombiePermanent(zNpc.id, zNpc.name, `${prey.name}의 ${preyMeta.weapon} 저항`);
                } else {
                  infectionState.incubating[prey.name] = 4;
                  infectionState.npcZombieHunger[zNpc.name] = Math.min(100, (infectionState.npcZombieHunger[zNpc.name] ?? 70) + 35);
                  prey.hp = Math.max(1, (prey.hp || 15) - 4);
                  dbUpdates.push(sb.from('room_players').update({ hp: prey.hp }).eq('id', prey.id));
                  if (prey.zone === play.me.zone && play.me.alive) {
                    const panicLine = INFECTION_NPC_LINES.survivorNightPanic[Math.floor(Math.random() * INFECTION_NPC_LINES.survivorNightPanic.length)];
                    await pushDialogueToChat(prey.name, panicLine, { zone: prey.zone, broadcast: false });
                  }
                }
              }
              continue;
            }

            if (Math.random() > zombieNpcMoveProb) continue;
            const curZ = ISLAND_ZONES.find(z => z.id === zNpc.zone);
            if (!curZ || !Array.isArray(curZ.edges) || !curZ.edges.length) continue;

            const openEdges = curZ.edges.filter(eid => !play.banned.includes(eid));
            if (!openEdges.length) continue;

            const preyZones = openEdges.filter(eid => aliveHumans.some(h => h.zone === eid));
            const nextZoneId = preyZones.length
              ? preyZones[Math.floor(Math.random() * preyZones.length)]
              : openEdges[Math.floor(Math.random() * openEdges.length)];

            if ((infectionState.barricades[nextZoneId] || 0) > 0) {
              infectionState.barricades[nextZoneId]--;
              const zName = ISLAND_ZONES.find(z => z.id === nextZoneId)?.name || nextZoneId;
              const bLeft = infectionState.barricades[nextZoneId];
              if (nextZoneId === play.me.zone) zSfx.barricadeHit();

              if (bLeft <= 0) {
                const bMsg = `[바리케이드 파괴] ${zName}의 바리케이드가 부서졌다.`;
                await appendGameLog(`[${fmtClock()}] ${bMsg}`, true);
                if (!play.isSolo && play.code) {
                  dbUpdates.push(sb.from('room_messages').insert([{
                    room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
                    content: JSON.stringify({ kind: 'barricade_sync', zoneId: nextZoneId, left: 0, destroyed: true, logMsg: bMsg })
                  }]));
                }
              } else if (!play.isSolo && play.code) {
                dbUpdates.push(sb.from('room_messages').insert([{
                  room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
                  content: JSON.stringify({ kind: 'barricade_sync', zoneId: nextZoneId, left: bLeft, destroyed: false, logMsg: '' })
                }]));
              }
              drawIslandMap();
              refreshGameUI();
              continue;
            }

            zNpc.zone = nextZoneId;
            dbUpdates.push(sb.from('room_players').update({ zone: nextZoneId }).eq('id', zNpc.id));
          }
        }

        if (dbUpdates.length > 0) {
          await Promise.allSettled(dbUpdates);
        }
      }

      refreshGameUI();

      // 유저가 생존자일 때 같은 구역에 각성 좀비가 있어도 자동 감염되지 않고, 확률적으로 '습격 추격전'이 발생해야만 물림 판정
      if (play.me.alive && infectionState.myRole !== 'infected' && !modalState.mode && isNightTimeNow()) {
        if (alreadyPresentZombies.length > 0) {
          const hasBarricade = (infectionState.barricades[play.me.zone] || 0) > 0;
          const humanPlayerCnt = play.players.filter(p => !p.is_npc && p.alive).length;
          const isMultiMatch = !play.isSolo && humanPlayerCnt >= 2;
          const ambushProb = isMultiMatch
            ? (hasBarricade ? 0.05 : 0.14)
            : (hasBarricade ? 0.12 : 0.28);

          if (Math.random() < ambushProb) {
            const attackerZombie = alreadyPresentZombies[Math.floor(Math.random() * alreadyPresentZombies.length)];
            if (isSleepingNow) {
              await handleSleepAmbushAgainstMe(attackerZombie.name);
            } else {
              await openNpcZombieChaseModal(attackerZombie);
            }
          }
        }
      }
    } finally {
      _ambientLoopBusy = false;
    }
  }, 6000);
}

// =========================================================================
// [수면 중 좀비 습격 판정 — 85% 물림 감염 / 불침번 시 도주 가능]
// =========================================================================
async function handleSleepAmbushAgainstMe(zombieName) {
  const myName = getPickedChar()?.name || '실험체';
  const guardName = hasActiveNightGuardInZone(play.me.zone, myName);

  isSleepingNow = false;
  if (guardState.myGuard && !isHumanPlayerName(guardState.myGuard)) {
    guardState.myGuard = null;
    watchOvernight = false;
  }
  await broadcastMyStateSync();

  if (guardName) {
    zSfx.ambush();
    await appendGameLog(`[${fmtClock()}] 【불침번 경고】 잠든 사이 감염자 [${zombieName}]이(가) 덮쳤으나, 불침번 [${guardName}]이(가) 급히 깨워 도주할 틈을 벌었다!`, true);
    const zRow = play.players.find(p => p.name === zombieName && p.alive);
    if (zRow) {
      await openNpcZombieChaseModal(zRow);
    }
    return;
  }

  zSfx.bite();
  if (Math.random() < 0.85) {
    await appendGameLog(`[${fmtClock()}] 【수면 습격】 무방비로 잠든 사이 감염자 [${zombieName}]에게 목덜미를 깊게 물려 바이러스가 즉시 전신에 퍼졌다!`, true);
    await completeMyInfectionConversion(`수면 중 [${zombieName}]에게 물려 즉시 감염`);
  } else {
    await appendGameLog(`[${fmtClock()}] 【수면 기습】 인기척에 간신히 눈을 떴다! 비틀거리며 도주 경로를 찾는다!`, true);
    const zRow = play.players.find(p => p.name === zombieName && p.alive);
    if (zRow) {
      await openNpcZombieChaseModal(zRow);
    }
  }
}

// 14. 매 시간 경과 처리 (같은 공간 자동 감염 완전 제거 — 물려야만 감염)
const _origApplyHourlyConditions = applyHourlyConditions;
applyHourlyConditions = async function () {
  if (infectionState.active) {
    if (infectionState.myRole === 'infected') {
      const savedHumanHunger = play.me.hunger;
      await _origApplyHourlyConditions();
      play.me.hunger = savedHumanHunger;
      removeMyCondition('피로');
      removeMyCondition('굶주림');
    } else {
      await _origApplyHourlyConditions();
    }
  } else {
    await _origApplyHourlyConditions();
  }

  if (!infectionState.active || play.finished) return;

  const h = Math.floor((play.minutes % 1440) / 60);
  const isNight = isNightTimeNow();
  const myName = getPickedChar()?.name;
  const c = getPickedChar();

  for (const zName of Object.keys(infectionState.boundZombies)) {
    if (infectionState.boundZombies[zName] > 0) {
      infectionState.boundZombies[zName]--;
      if (infectionState.boundZombies[zName] <= 0) {
        delete infectionState.boundZombies[zName];
        const zRow = play.players.find(p => p.name === zName && p.alive);
        if (zRow && zRow.zone === play.me.zone && isNight) {
          await appendGameLog(`[${fmtClock()}] 묶여 있던 좀비 [${zName}]이(가) 밧줄을 끊고 다시 풀려났다.`, true);
        }
      }
    }
  }

  // ① 4일차 18:00 구조선 도착 승리
  if (play.day >= 4 && h >= 18 && !endgameTriggered) {
    endgameTriggered = true;
    const amIInfected = infectionState.myRole === 'infected';
    startCutscene([
      {
        visual: `<div style="font-size:22px;color:#8eb8ff;">【 4일차 18:00 · 격리 해제 구조선 도착 】</div>`,
        text: `붉게 물든 황혼의 안개를 가르는 웅장한 뱃고동 소리와 함께 섬 외곽에 대형 구조 함정이 접안했다.`
      },
      {
        visual: `<div style="font-size:20px;font-weight:bold;color:#eae2ce;">인류 생환 성공</div>`,
        text: `끝까지 바이러스의 공포를 이겨내고 살아남은 실험체들이 구조선에 올랐다. 제 57회 감염식이 종료된다.`
      }
    ], async () => {
      play.deathReason = amIInfected ? '제한 시간 초과 — 생존자 구조 성공 (감염자 패배)' : '4일차 저녁(18:00)까지 생존 및 구조선 귀환 승리';
      play.deathRank = amIInfected ? 2 : 1;
      await recordCharResult(play.deathRank, !amIInfected);
      await finishAndCleanupRoom('감염식 시간 종료', play.deathReason, play.deathRank, true);
    }, '第 57 回 · 歸還 終幕');
    return;
  }

  // ② 밤(18:00) 시작 시 감염자 각성 + 야간 BGM 전환
  if (isNight && h === 18) {
    if (typeof bgm !== 'undefined' && bgm.enabled) {
      bgm.setMode('infection_night');
    }
    if (!infectionState.firstNightReached) {
      infectionState.firstNightReached = true;
      sfx.deathAlert();
      setMarqueeAlert('【야간 경보】 어둠이 내렸습니다. 숨어 있던 감염자들의 본능이 깨어납니다.');
      await appendGameLog(`[${fmtClock()}] 【야간 경보】 해가 지고 어둠이 내렸습니다. 잠복해 있던 감염자들이 본능을 드러납니다.`, true);
    }

    if (infectionState.myRole === 'infected' && play.me.alive) {
      if ((play.me.allies || []).length > 0) {
        const oldAlly = play.me.allies[0];
        infectionState.formerAllies.add(oldAlly);
        play.me.allies = [];
        play.me.selectedAlly = null;
        closeAllyMenu();
        await appendGameLog(`[${fmtClock()}] 어둠과 함께 억눌렀던 식인 본능이 깨어나 '${oldAlly}'와의 동맹이 끊어졌다.`, true);
      }
      await appendGameLog(`[${fmtClock()}] [야간 각성] 좀비 본능이 깨어났습니다. (허기 ${infectionState.zombieHunger}/100)`, true);
    } else if (play.me.alive && (play.me.allies || []).length > 0) {
      const allyNm = play.me.allies[0];
      if (infectionState.infectedPool.has(allyNm)) {
        play.me.allies = [];
        play.me.selectedAlly = null;
        closeAllyMenu();
        sfx.deathAlert();
        await appendGameLog(`[${fmtClock()}] 곁에 있던 동료 [${allyNm}]의 눈동자가 붉게 뒤집히며 좀비로 돌변했다.`, true);
      }
    }
  }

  // ③ 아침(06:00) 시작 시 위장 전환 + 생존자 3시간 수면 미달 피로 재검증
  if (!isNight && h === 6 && infectionState.firstNightReached) {
    if (typeof bgm !== 'undefined' && bgm.enabled) {
      bgm.setMode('infection_day');
    }
    if (infectionState.myRole === 'infected' && play.me.alive) {
      removeMyCondition('피로');
      await appendGameLog(`[${fmtClock()}] 날이 밝자 변이 증상이 가라앉았습니다. 낮 동안 비밀 공작으로 생존자들을 방해하세요.`, true);
    } else if (play.me.alive) {
      if ((play.nightSleepMinutes || 0) < 180) {
        addMyCondition('피로');
        await appendGameLog(`[${fmtClock()}] 수면 부족(${Math.floor((play.nightSleepMinutes || 0) / 60)}/3시간)으로 피로가 누적된 채 아침을 맞았습니다.`, true);
      }
      await appendGameLog(`[${fmtClock()}] 아침이 밝았습니다. 감염자들이 다시 평범한 인간 틈에 섞여 들었습니다.`, true);
    }
  }

  if (!isNight && play.me.alive && infectionState.myRole === 'survivor' && (play.nightSleepMinutes || 0) < 180 && h === 6) {
    addMyCondition('피로');
    await broadcastMyStateSync();
  }

  // ④ 좀비 허기 소멸 시스템 (밤 -7.5/h, 낮 -3.5/h 감소, 0이 되면 소멸)
  if (play.me.alive && infectionState.myRole === 'infected') {
    const drain = isNight ? 7.5 : 3.5;
    infectionState.zombieHunger = Math.max(0, Number((infectionState.zombieHunger - drain).toFixed(1)));
    play.me.hunger = Math.round(infectionState.zombieHunger);
    if (infectionState.zombieHunger <= 25 && infectionState.zombieHunger > 0) {
      await appendGameLog(`[${fmtClock()}] 굶주림으로 육체가 썩어 들어간다. 먹잇감이나 사체를 섭취하지 않으면 소멸합니다. (허기 ${play.me.hunger}/100)`, true);
    }
    if (infectionState.zombieHunger <= 0) {
      await appendGameLog(`[${fmtClock()}] 오랜 기아를 견디지 못하고 변이된 육체가 완전히 붕괴하여 소멸했습니다...`, true);
      play.deathReason = '감염체 기아로 인한 육체 붕괴(소멸)';
      await handleMeDead(play.deathReason);
      return;
    }
  }

  // ⑤ 내 잠복기 카운트다운 (직접 물렸을 때만 시작됨)
  if (play.me.alive && infectionState.myRole === 'survivor' && infectionState.myIncubationHours > 0) {
    infectionState.myIncubationHours--;
    play.me.hunger = Math.max(0, play.me.hunger - 3);

    if (infectionState.myIncubationHours <= 2 && infectionState.myIncubationHours > 0) {
      removeMyCondition('잠복기');
      addMyCondition('감염');
      await appendGameLog(`[${fmtClock()}] [감염 징후] 식은땀이 흐르고 시야가 흔들린다... (완전 감염까지 ${infectionState.myIncubationHours}시간)`, true);

      const isDrama = c?.club === '연극부';
      if (!isDrama && (play.me.allies || []).length > 0 && !play.isSolo && play.code) {
        for (const allyNm of play.me.allies) {
          if (isHumanPlayerName(allyNm)) {
            await sb.from('room_messages').insert([{
              room_code: play.code, sender: myName || '동료', zone: play.me.zone, msg_type: 'p2p_evt',
              content: JSON.stringify({ kind: 'ally_infection_hint', to: allyNm, suspectName: myName })
            }]);
          }
        }
      }
    } else if (infectionState.myIncubationHours <= 0) {
      await completeMyInfectionConversion('잠복기 만료로 인한 바이러스 정착');
    } else {
      await appendGameLog(`[${fmtClock()}] [잠복기] 몸 안에서 묘한 한기가 돈다... (완전 감염까지 ${infectionState.myIncubationHours}시간)`, true);
    }
    await broadcastMyStateSync();
  }

  // ⑥ 호스트 NPC 관리 (같은 구역 자동 감염 제거! 물린 NPC 잠복기만 진행)
  if (play.host) {
    const aliveNpcs = play.players.filter(p => p.is_npc && p.alive);
    const humanNpcs = aliveNpcs.filter(p => !infectionState.infectedPool.has(p.name));

    for (const hNpc of humanNpcs) {
      if ((hNpc.hp ?? 15) <= 10) {
        const hSt = getNpcState(hNpc.name);
        const healIdx = hSt.bag.findIndex(i => i && i.type === 'heal');
        if (healIdx >= 0) {
          const med = hSt.bag.splice(healIdx, 1)[0];
          const bonus = hNpc.club === '보건부' ? 2 : 0;
          const nextHp = Math.min(15, (hNpc.hp ?? 15) + (med.val || 4) + bonus);
          hNpc.hp = nextHp;
          hSt.hp = nextHp;
          await sb.from('room_players').update({ hp: nextHp }).eq('id', hNpc.id);
        }
      }

      // 물려서 잠복기(incubating)에 들어간 NPC만 카운트다운 후 감염
      if ((infectionState.incubating[hNpc.name] || 0) > 0) {
        if (Math.random() < 0.35) {
          delete infectionState.incubating[hNpc.name];
          continue;
        }
        infectionState.incubating[hNpc.name]--;
        if (infectionState.incubating[hNpc.name] <= 2 && (play.me.allies || []).includes(hNpc.name) && !infectionState.allySuspicionShown[hNpc.name]) {
          infectionState.allySuspicionShown[hNpc.name] = true;
          openAllySuspicionEscapeModal(hNpc.name);
        }
        if (infectionState.incubating[hNpc.name] <= 0) {
          delete infectionState.incubating[hNpc.name];
          infectionState.infectedPool.add(hNpc.name);
          infectionState.npcZombieHunger[hNpc.name] = 85;
          if (!play.isSolo && play.code) {
            await sb.from('room_messages').insert([{
              room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
              content: JSON.stringify({ kind: 'infected_pool_add', name: hNpc.name })
            }]);
          }
        }
      }
    }

    if (!isNight && humanNpcs.length >= 2 && Math.random() < 0.12) {
      const talker = humanNpcs[Math.floor(Math.random() * humanNpcs.length)];
      const sameZoneOther = humanNpcs.find(h => h.id !== talker.id && h.zone === talker.zone);
      if (sameZoneOther && talker.zone === play.me.zone && play.me.alive) {
        const line = INFECTION_NPC_LINES.survivorDay[Math.floor(Math.random() * INFECTION_NPC_LINES.survivorDay.length)];
        await pushDialogueToChat(talker.name, line, { zone: talker.zone, broadcast: false });
      }
    }

    const allZombieNpcs = aliveNpcs.filter(p => infectionState.infectedPool.has(p.name));
    const npcDrain = isNight ? 7.5 : 3.5;
    for (const zNpc of allZombieNpcs) {
      if (!zNpc.alive) continue;
      const curH = (infectionState.npcZombieHunger[zNpc.name] ?? 75) - npcDrain;
      infectionState.npcZombieHunger[zNpc.name] = curH;
      if (curH <= 0) {
        delete infectionState.npcZombieHunger[zNpc.name];
        await killZombiePermanent(zNpc.id, zNpc.name, '감염체 기아 소멸');
      }
    }
  }

  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
};

// 15. 동료 이상 징후 모달 & 즉시 파기
function openAllySuspicionEscapeModal(allyName) {
  if (!play.me.alive || play.finished || modalState.mode) return;
  modalState.mode = 'ally_suspicion';
  modalState.enemyName = allyName;

  openCenterModal(`
    <div class="modal-top-bar" style="background:#5c1919;color:#fff;">동료의 이상 징후 포착</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;color:#7a1c1c;margin-bottom:6px;">동료 [${esc(allyName)}]의 안색이 창백해지고 거친 숨을 몰아쉰다...</div>
      <div style="font-size:12px;color:#222;line-height:1.5;">
        바이러스에 감염된 것이 분명합니다. 밤이 오면 당신을 덮칠지도 모릅니다.<br>
        <strong>지금 즉시 동맹을 일방 파기하고 인접 구역으로 도망칠까요?</strong> (상대 동의 불필요)
      </div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn" style="background:#5c1919;color:#fff;" onclick="executeSuspicionBetrayAndFlee('${esc(allyName)}')">즉시 동맹 파기 후 도주</button>
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">모른 척하고 곁에 남는다</button>
    </div>
  `);
}

async function executeSuspicionBetrayAndFlee(allyName) {
  closeCenterModal();
  const c = getPickedChar();
  play.me.allies = (play.me.allies || []).filter(n => n !== allyName);
  if (play.me.selectedAlly === allyName) play.me.selectedAlly = play.me.allies[0] || null;
  closeAllyMenu();

  if (!play.isSolo && play.code && isHumanPlayerName(allyName)) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: c?.name || '유저', zone: play.me.zone, msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'break_ally_forced', to: allyName, itemName: '감염 의심 직감' })
    }]);
  }
  await broadcastMyStateSync();
  await appendGameLog(`[${fmtClock()}] [${allyName}]의 감염 징후를 눈치채고 동의 없이 동맹을 즉시 파기한 뒤 자리를 피했다.`, true);

  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const openAdj = (curZ?.edges || []).map(id => ISLAND_ZONES.find(z => z.id === id)).filter(z => z && !play.banned.includes(z.id));
  if (openAdj.length > 0) {
    const dest = openAdj[Math.floor(Math.random() * openAdj.length)];
    play.me.zone = dest.id;
    if (play.pid) await sb.from('room_players').update({ zone: dest.id }).eq('id', play.pid);
    await appendGameLog(`[${fmtClock()}] [${dest.name}] 구역으로 재빨리 몸을 피했다.`, true);
  }
  refreshGameUI();
  drawIslandMap();
}

// 16. 바이러스 정착 완료 (감염 시 HP 15/15 복구 + 피로/굶주림 면역)
async function completeMyInfectionConversion(reason) {
  const myName = getPickedChar()?.name || '실험체';
  if (infectionState.myRole === 'infected') return;

  infectionState.myRole = 'infected';
  infectionState.myIncubationHours = 0;
  infectionState.zombieHunger = 100;
  infectionState.trapCharges = (infectionState.trapCharges || 0) + 1;
  infectionState.huntProgressCount = 0;
  infectionState.infectedPool.add(myName);

  play.me.hp = 15;
  play.me.maxHp = 15;
  play.me.alive = true;
  if (play.pid) {
    await sb.from('room_players').update({ hp: 15, alive: true }).eq('id', play.pid);
  }

  const c = getPickedChar();
  const sBon = Math.floor(((c?.str || 1) - 1) * 0.5);
  play.me.weapon = { name: '맨손', baseAtk: 1, atk: 1 + sBon, kind: '근접', dura: null, maxDura: null, uid: null };

  removeMyCondition('잠복기');
  removeMyCondition('감염');
  removeMyCondition('피로');
  removeMyCondition('굶주림');
  addMyCondition('보균자');

  await broadcastMyStateSync();
  if (!play.isSolo && play.code) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'infected_pool_add', name: myName })
    }]);
  }

  zSfx.mutate();
  const isNight = isNightTimeNow();
  startCutscene([
    {
      visual: `<div style="font-size:24px;color:#ff6b6b;">【 바 이 러 스   정 착 】</div>`,
      text: `온몸을 휩쓸던 고열이 가라앉으며 서늘한 감각이 찾아온다. <strong>이제 당신은 감염자 진영이다.</strong>`
    },
    {
      visual: `<div style="font-size:17px;color:#ff8e8e;">${isNight ? '야간 각성 상태 — 지금 바로 사냥 가능' : '주간 위장 상태 — 밤(18:00)이 되면 각성합니다'}</div>`,
      text: `밤 시간대에는 생존자를 습격해 감염시키며 허기를 채워야 합니다.`
    }
  ], () => {
    refreshGameUI();
    drawIslandMap();
  }, '第 57 回 · 感染者');
}

// =========================================================================
// [버그 수정 #7] 낮 시간대 대결(인간 vs 위장 좀비 / DNA 적발 좀비) 패배 시 정체 탄로 및 토벌/도주 처리
// =========================================================================
async function resolveDaytimeBattleOutcome(loserName, winnerName, defeatType = 'slain') {
  if (play.gameMode !== 'infection' || isNightTimeNow()) return false;
  if (!infectionState.infectedPool.has(loserName)) return false;

  const myName = getPickedChar()?.name;
  const loserRow = play.players.find(p => p.name === loserName);

  // 낮 시간대 대결에서 패배(HP 0 또는 항복)한 쪽이 잠복해 있던 좀비(보균자)인 경우
  if (defeatType === 'slain') {
    // 1) 내가 보균자인데 낮 대결에서 패배한 경우 → 정체가 드러나며 소멸 처리
    if (loserName === myName && infectionState.myRole === 'infected') {
      await appendGameLog(`[${fmtClock()}] 【정체 탄로 · 토벌】 낮 시간대 대결에서 패배하여 변이 바이러스 보균자임이 드러난 채 치명상을 입고 소멸했습니다!`, true);
      await handleMeDead(`${winnerName}과의 주간 대결 패배 (정체 발각 후 토벌)`);
      return true;
    }

    // 2) 상대방(NPC 또는 타 유저)이 보균자인데 낮 대결에서 제압(HP 0)한 경우 → 정체 발각 + 영구 토벌 소멸!
    infectionState.revealedInfected.add(loserName);
    await appendGameLog(`[${fmtClock()}] 【정체 탄로】 쓰러진 [${loserName}]의 혈관에서 검은 변이 조직이 드러났다! 숨어 있던 감염자였다!`, true);

    if (loserRow) {
      await killZombiePermanent(loserRow.id, loserName, `${winnerName}의 주간 대결 토벌`);
    } else {
      infectionState.deadAsZombie.add(loserName);
      infectionState.infectedPool.delete(loserName);
      infectionState.slainZombieCount++;
    }
    checkInfectionEndConditions();
    refreshGameUI();
    drawIslandMap();
    return true;
  }

  return false;
}

// 기존 일반 전투(mBattleCmd)의 패배/처치 순간을 가로채서 낮 시간대 좀비 정체 탄로·토벌 분기 연결
if (typeof mBattleCmd === 'function') {
  const _origMBattleCmd = mBattleCmd;
  mBattleCmd = async function (cmd) {
    if (play.gameMode === 'infection' && !isNightTimeNow() && modalState.mode === 'battle') {
      const targetName = modalState.enemyName;
      const targetId = modalState.targetId;
      const myName = getPickedChar()?.name;

      // 낮 대결 중 내가 [포기]를 누른 경우: 내가 보균자라면 정체가 탄로 나며 소멸
      if (cmd === 'giveup' && infectionState.myRole === 'infected') {
        closeCenterModal();
        await resolveDaytimeBattleOutcome(myName, targetName, 'slain');
        return;
      }

      // 기존 전투 로직 실행
      await _origMBattleCmd(cmd);

      // 공격 후 상대방(좀비) HP가 0이 되어 전리품(loot) 모달로 넘어갔거나 쓰러진 경우
      if (targetName && infectionState.infectedPool.has(targetName) && !infectionState.deadAsZombie.has(targetName)) {
        const tRow = play.players.find(p => String(p.id) === String(targetId) || p.name === targetName);
        if ((tRow && (!tRow.alive || (tRow.hp ?? 15) <= 0)) || modalState.enemyHp <= 0) {
          await resolveDaytimeBattleOutcome(targetName, myName, 'slain');
        }
      }
      return;
    }
    await _origMBattleCmd(cmd);
  };
}

// 17. 사망 vs 소멸 처리 후킹
const _origHandleMeDead = handleMeDead;
handleMeDead = async function (reason) {
  if (play.gameMode === 'infection') {
    const myName = getPickedChar()?.name;
    if (infectionState.slainHandled) return;

    if (infectionState.myRole === 'infected') {
      infectionState.slainHandled = true;
      if (myName) {
        infectionState.deadAsZombie.add(myName);
        infectionState.infectedPool.delete(myName);
      }
      const finalCause = reason || '감염체 소멸';
      play.deathReason = finalCause;
      if (!play.isSolo && play.code) {
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: myName || 'SYS', zone: 'all', msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'zombie_slain', targetName: myName, causeLabel: finalCause })
        }]);
      }
      await _origHandleMeDead(finalCause);
      return;
    } else if (myName) {
      infectionState.slainHandled = true;
      infectionState.deadAsZombie.delete(myName);
    }
  }
  await _origHandleMeDead(reason);
};

// =========================================================================
// [버그 수정 #7] 좀비 조우 및 낮/밤 대결 분기 통합
// - 밤(Night): 좀비 추격/사냥 전용 모달
// - 낮(Day): 일반 대인 전투(_origStartBattleModal)로 대결 가능!
//   단, 보균자끼리는 낮에도 본능적으로 아군임을 알기 때문에 서로 공격 불가.
//   생존자는 의심 가는 대상 또는 DNA 추출 키트로 발각된 [감염체]에게 낮에 싸움을 걸어 토벌 가능!
// =========================================================================
const _origStartBattleModal = startBattleModal;
startBattleModal = async function (targetId, opts = {}) {
  if (play.gameMode === 'infection') {
    if (!play.me.alive || play.finished || isSleepingNow) return;
    const target = play.players.find(p => String(p.id) === String(targetId) && p.alive);
    if (!target) return;
    const amIZombieNow = amIActiveZombieNow();
    const isTargetZombieNow = isActiveZombieNow(target.name);
    const amIInfectedTeam = infectionState.myRole === 'infected';
    const isTargetInfectedTeam = infectionState.infectedPool.has(target.name);

    // 같은 감염자 진영끼리는 밤낮 불문 공격 불가
    if (amIInfectedTeam && isTargetInfectedTeam) {
      await appendGameLog(`[${fmtClock()}] 같은 감염자 진영 [${target.name}]에게는 공격할 수 없습니다.`, true);
      return;
    }

    if (amIZombieNow && isZombieBound(target.name)) {
      await appendGameLog(`[${fmtClock()}] 밧줄에 묶여 꼼짝 못 하는 상태입니다.`, true);
      return;
    }

    // [밤 시간대] 각성 좀비 습격/추격 전용 분기
    if (amIZombieNow || isTargetZombieNow) {
      if (!target.is_npc && !play.isSolo) {
        await initiatePvpZombieChase(target, amIZombieNow);
        return;
      }
      if (amIZombieNow) {
        await openZombieHunterVsNpcModal(target);
      } else {
        await openNpcZombieChaseModal(target);
      }
      return;
    }

    // [낮 시간대] 정체 의심 또는 DNA 적발 대상과의 주간 대인 전투 진입!
    if (infectionState.revealedInfected.has(target.name)) {
      await appendGameLog(`[${fmtClock()}] 【주간 토벌 개시】 정체가 발각된 감염체 [${target.name}]을(를) 제압하기 위해 전투에 돌입했다!`, true);
    } else if (amIInfectedTeam) {
      await appendGameLog(`[${fmtClock()}] 【위장 교전】 낮의 인간의 모습으로 [${target.name}]와(과) 교전에 돌입했다. (패배 시 정체가 탄로 납니다)`, true);
    } else {
      await appendGameLog(`[${fmtClock()}] 【주간 대결】 [${target.name}]에게 싸움을 걸어 교전에 돌입했다!`, true);
    }
    await _origStartBattleModal(targetId, opts);
    return;
  }
  await _origStartBattleModal(targetId, opts);
};

// =========================================================================
// [유저 vs 유저] 실시간 양방향 추격 심리전 (도주 구역 비노출 + 추격 연동)
// =========================================================================
async function initiatePvpZombieChase(target, amIZombie) {
  const c = getPickedChar();
  const myName = c?.name || '실험체';

  if (amIZombie) {
    const cdUntil = infectionState.attackCooldowns[target.name] || 0;
    if (Date.now() < cdUntil) {
      const left = Math.ceil((cdUntil - Date.now()) / 1000);
      await appendGameLog(`[${fmtClock()}] 숨을 고르는 중입니다. [${target.name}] 재습격까지 ${left}초 대기`, true);
      return;
    }
    if (isZombieBound(myName)) {
      await appendGameLog(`[${fmtClock()}] 밧줄에 포박되어 습격할 수 없다.`, true);
      return;
    }
    infectionState.attackCooldowns[target.name] = Date.now() + 14000;

    const targetSt = humanStateMap[target.name];
    if (targetSt && targetSt.sleeping) {
      const guardName = hasActiveNightGuardInZone(play.me.zone, target.name);
      if (!guardName && Math.random() < 0.85) {
        zSfx.bite();
        infectionState.zombieHunger = Math.min(100, infectionState.zombieHunger + 35);
        play.me.hunger = Math.round(infectionState.zombieHunger);
        infectionState.infectedKillCount++;
        infectionState.huntProgressCount = (infectionState.huntProgressCount || 0) + 1;
        let chargeBonusMsg = '';
        if (infectionState.huntProgressCount >= 2) {
          infectionState.huntProgressCount = 0;
          infectionState.trapCharges = (infectionState.trapCharges || 0) + 1;
          chargeBonusMsg = ` · 주간 함정 스킬 +1회 충전(보유 ${infectionState.trapCharges}회)`;
        } else {
          chargeBonusMsg = ` · 함정 충전까지 ${infectionState.huntProgressCount}/2회`;
        }
        infectionState.infectedPool.add(target.name);
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: myName, zone: play.me.zone, msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'zombie_sleep_infect', to: target.name, by: myName })
        }]);
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'infected_pool_add', name: target.name })
        }]);
        await appendGameLog(`[${fmtClock()}] 【수면 기습 성공】 불침번 없이 잠들어 있던 [${target.name}]을(를) 단숨에 물어 즉시 감염시켰다! (좀비 허기 +35${chargeBonusMsg})`, true);
        checkInfectionEndConditions();
        refreshGameUI();
        drawIslandMap();
        return;
      }
    }
  } else {
    infectionState.revealedInfected.add(target.name);
    setFleeingStatus(true);
  }

  zSfx.ambush();

  const zombieName = amIZombie ? myName : target.name;
  const survivorName = amIZombie ? target.name : myName;
  const chaseId = `zchase_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const adjZones = (curZ?.edges || [])
    .map(id => ISLAND_ZONES.find(z => z.id === id))
    .filter(z => z && !play.banned.includes(z.id))
    .slice(0, 3);
  const adjIds = adjZones.map(z => z.id);

  const session = {
    chaseId,
    zoneId: play.me.zone,
    zombieName,
    survivorName,
    adjIds,
    zombiePick: null,
    survivorPick: null,
    resolved: false
  };
  infectionState.activePvpChase = session;

  await sb.from('room_messages').insert([{
    room_code: play.code,
    sender: myName,
    zone: play.me.zone,
    msg_type: 'p2p_evt',
    content: JSON.stringify({
      kind: 'pvp_zchase_start',
      chaseId,
      zoneId: play.me.zone,
      zombieName,
      survivorName,
      adjIds
    })
  }]);

  openPvpZombieChaseModal(session);
}

function openPvpZombieChaseModal(session) {
  stopZombieChaseTimer();
  const c = getPickedChar();
  const myName = c?.name || '실험체';
  const amIZombie = session.zombieName === myName;
  const adjZones = (session.adjIds || []).map(id => ISLAND_ZONES.find(z => z.id === id)).filter(Boolean);

  if (!amIZombie) {
    infectionState.revealedInfected.add(session.zombieName);
    setFleeingStatus(true);
  }

  modalState.mode = 'pvp_zchase';
  modalState.enemyName = amIZombie ? session.survivorName : session.zombieName;

  if (amIZombie) {
    const dirBtns = adjZones.map(z =>
      `<button type="button" class="modal-act-btn" style="background:#5c1919;color:#fff;" onclick="submitPvpChaseChoice('${esc(z.id)}')">[${esc(z.name)}] 길목 차단</button>`
    ).join('');

    openCenterModal(`
      <div class="modal-top-bar" style="background:#5c1919;color:#fff;display:flex;justify-content:space-between;">
        <span>실시간 추격전 — 길목 선택</span>
        <span id="pvpChaseTimerTxt" style="background:#eae2ce;color:#5c1919;padding:1px 6px;font-weight:bold;">6초</span>
      </div>
      <div class="enc-card">
        <div style="font-size:14px;font-weight:bold;margin-bottom:5px;">생존자 [${esc(session.survivorName)}]이(가) 도주 경로를 고르고 있습니다.</div>
        <div style="font-size:12px;color:#333;">상대가 도망칠 구역을 선택하세요. 놓치더라도 냄새를 쫓아 계속 추격할 수 있습니다.</div>
      </div>
      <div class="enc-btns" id="pvpChaseBtnWrap" style="grid-template-columns:1fr;">
        ${dirBtns}
      </div>
    `, true);
  } else {
    const slayItemInfo = getZombieSlayItemInBag();
    const hasRope = play.me.bag.some(it => it.type === 'rope');

    const fleeBtns = adjZones.map(z =>
      `<button type="button" class="modal-act-btn" onclick="submitPvpChaseChoice('${esc(z.id)}')">[${esc(z.name)}] 쪽으로 뛴다</button>`
    ).join('');

    let specialBtn = '';
    if (slayItemInfo) {
      specialBtn = `<button type="button" class="modal-act-btn" style="background:#7a1c1c;color:#fff;font-weight:bold;" onclick="submitPvpChaseChoice('item_${esc(slayItemInfo.item.type)}')">[${esc(slayItemInfo.item.name)}] 투척 (즉시 소각)</button>`;
    } else if (hasRope) {
      specialBtn = `<button type="button" class="modal-act-btn" style="background:#2d4a22;color:#fff;" onclick="submitPvpChaseChoice('item_rope')">[★ 밧줄]로 포박</button>`;
    }

    openCenterModal(`
      <div class="modal-top-bar" style="background:#5c1919;color:#fff;display:flex;justify-content:space-between;">
        <span>감염자 [${esc(session.zombieName)}] 습격</span>
        <span id="pvpChaseTimerTxt" style="background:#eae2ce;color:#5c1919;padding:1px 6px;font-weight:bold;">6초</span>
      </div>
      <div class="enc-card">
        <div style="font-size:15px;font-weight:bold;color:#7a1c1c;margin-bottom:5px;">좀비가 당신의 도주 경로를 노리고 있습니다.</div>
        <div style="font-size:12px;color:#222;">6초 안에 도망칠 인접 구역을 선택하세요.</div>
      </div>
      <div class="enc-btns" id="pvpChaseBtnWrap" style="grid-template-columns:1fr;">
        ${fleeBtns}
        ${specialBtn}
        <button type="button" class="modal-act-btn" style="background:#2d2d2d;color:#ccc;" onclick="submitPvpChaseChoice('surrender')">저항 포기 · 그냥 물린다</button>
      </div>
    `, true);
  }

  infectionState.chaseRemainSec = 6;
  infectionState.chaseTimer = setInterval(async () => {
    const s = infectionState.activePvpChase;
    if (!s || s.resolved || modalState.mode !== 'pvp_zchase') {
      stopZombieChaseTimer();
      return;
    }
    infectionState.chaseRemainSec--;
    const tEl = document.getElementById('pvpChaseTimerTxt');
    if (tEl) tEl.textContent = `${Math.max(0, infectionState.chaseRemainSec)}초`;

    if (infectionState.chaseRemainSec <= 0) {
      stopZombieChaseTimer();
      const autoPick = amIZombie
        ? (s.adjIds[0] || 'stay')
        : 'timeout';
      await submitPvpChaseChoice(autoPick);
    }
  }, 1000);
}

async function submitPvpChaseChoice(pickVal) {
  const s = infectionState.activePvpChase;
  if (!s || s.resolved) return;
  const myName = getPickedChar()?.name;
  const amIZombie = s.zombieName === myName;

  if (amIZombie) {
    if (s.zombiePick) return;
    s.zombiePick = pickVal;
  } else {
    if (s.survivorPick) return;
    s.survivorPick = pickVal;
  }

  await sb.from('room_messages').insert([{
    room_code: play.code,
    sender: myName || '실험체',
    zone: s.zoneId,
    msg_type: 'p2p_evt',
    content: JSON.stringify({
      kind: 'pvp_zchase_pick',
      chaseId: s.chaseId,
      role: amIZombie ? 'zombie' : 'survivor',
      pick: pickVal
    })
  }]);

  if (!s.zombiePick || !s.survivorPick) {
    const wrap = document.getElementById('pvpChaseBtnWrap');
    if (wrap) {
      wrap.innerHTML = `<div style="text-align:center;padding:14px 8px;font-size:13px;font-weight:bold;color:#141c30;background:#eae2ce;border:1px solid #141c30;">상대가 선택할 때까지 기다리는 중...</div>`;
    }
    return;
  }

  await finalizePvpZombieChase(s);
}

async function finalizePvpZombieChase(s) {
  if (!s || s.resolved) return;
  s.resolved = true;
  stopZombieChaseTimer();
  infectionState.activePvpChase = null;
  setFleeingStatus(false);
  closeCenterModal();

  const myName = getPickedChar()?.name;
  const amIZombie = s.zombieName === myName;
  const sPick = s.survivorPick;
  const zPick = s.zombiePick;

  if (sPick && sPick.startsWith('item_')) {
    const itemMode = sPick.replace('item_', '');
    if (!amIZombie) {
      await resolveSurvivorInstantKillItem(itemMode);
    } else {
      await appendGameLog(`[${fmtClock()}] [${s.survivorName}]이(가) 화염·구속 도구로 반격하여 습격이 저지되었다.`, true);
    }
    refreshGameUI();
    drawIslandMap();
    return;
  }

  let movedZoneObj = null;
  if (sPick && sPick !== 'surrender' && sPick !== 'timeout') {
    movedZoneObj = ISLAND_ZONES.find(z => z.id === sPick) || null;
    if (!amIZombie && movedZoneObj && !play.banned.includes(movedZoneObj.id)) {
      play.me.zone = movedZoneObj.id;
      play.moveCount = (play.moveCount || 0) + 1;
      if (play.pid) await sb.from('room_players').update({ zone: movedZoneObj.id }).eq('id', play.pid);
      await broadcastMyStateSync();
      applyChatVisibilityFilter();
    }
  }

  const caught = (sPick === 'surrender' || sPick === 'timeout' || sPick === zPick);
  const destName = movedZoneObj ? movedZoneObj.name : '어둠 속';

  if (caught) {
    if (amIZombie) {
      zSfx.bite();
      infectionState.zombieHunger = Math.min(100, infectionState.zombieHunger + 35);
      play.me.hunger = Math.round(infectionState.zombieHunger);
      infectionState.infectedKillCount++;
      infectionState.huntProgressCount = (infectionState.huntProgressCount || 0) + 1;
      let chargeBonusMsg = '';
      if (infectionState.huntProgressCount >= 2) {
        infectionState.huntProgressCount = 0;
        infectionState.trapCharges = (infectionState.trapCharges || 0) + 1;
        chargeBonusMsg = ` · 주간 함정 스킬 +1회 충전(보유 ${infectionState.trapCharges}회)`;
      } else {
        chargeBonusMsg = ` · 함정 충전까지 ${infectionState.huntProgressCount}/2회`;
      }
      infectionState.infectedPool.add(s.survivorName);
      await appendGameLog(`[${fmtClock()}] 도주 경로를 정확히 차단하여 [${s.survivorName}]을(를) 덮치고 바이러스를 심었다! (좀비 허기 +35${chargeBonusMsg})`, true);
    } else {
      const reasonPrefix = sPick === 'surrender'
        ? '저항을 포기하고 '
        : (sPick === 'timeout' ? '시간 초과(6초)로 ' : `[${destName}] 방면으로 도망쳤으나 길목을 차단당한 `);
      await applyBiteDamageToMe(s.zombieName, reasonPrefix);
    }
  } else {
    sfx.flee();
    if (amIZombie) {
      infectionState.chaseTargetName = s.survivorName;
      await appendGameLog(`[${fmtClock()}] [${s.survivorName}]이(가) 어둠 속으로 몸을 날려 일시적으로 거리를 벌렸다! (피 냄새 추격 대상 등록)`, true);
    } else {
      play.me.hp = Math.max(1, play.me.hp - 2);
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
      await broadcastMyStateSync();
      await appendGameLog(`[${fmtClock()}] [${destName}] 방면으로 몸을 던져 일시적으로 따돌렸으나, 추격이 계속 이어지고 있습니다! (찰과상 HP -2 → ${play.me.hp}/${play.me.maxHp})`, true);
    }
  }

  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
}

// =========================================================================
// [유저 vs NPC] 추격 모달
// =========================================================================
async function openZombieHunterVsNpcModal(target) {
  zSfx.ambush();
  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  let adjZones = (curZ?.edges || [])
    .map(id => ISLAND_ZONES.find(z => z.id === id))
    .filter(z => z && !play.banned.includes(z.id));

  if (adjZones.length < 3) {
    const fallbackZones = ISLAND_ZONES.filter(z =>
      z.id !== play.me.zone && !play.banned.includes(z.id) && !adjZones.some(a => a.id === z.id)
    ).sort(() => Math.random() - 0.5);
    adjZones = [...adjZones, ...fallbackZones].slice(0, 3);
  } else {
    adjZones = adjZones.slice(0, 3);
  }

  modalState.mode = 'zombie_chase';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;

  const dirBtns = adjZones.length
    ? adjZones.map(z =>
        `<button type="button" class="modal-act-btn" style="background:#5c1919;color:#fff;" onclick="resolveZombieHunterPredict('${esc(z.id)}')">[${esc(z.name)}] 방면 길목 차단</button>`
      ).join('')
    : `<button type="button" class="modal-act-btn" style="background:#5c1919;color:#fff;" onclick="resolveZombieHunterPredict('stay')">정면으로 덮치기</button>`;

  openCenterModal(`
    <div class="modal-top-bar" style="background:#5c1919;color:#fff;">야간 사냥 — 도주 경로 예측 추격</div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">생존자 [${esc(target.name)}]을(를) 궁지에 몰았다.</div>
      <div style="font-size:12px;color:#333;">먹잇감이 도망칠 것 같은 <strong>인접 구역 길목</strong>을 예측해 덮치세요.</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr;">
      ${dirBtns}
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">기척을 숨기고 물러난다</button>
    </div>
  `);
}

async function openNpcZombieChaseModal(target) {
  stopZombieChaseTimer();
  zSfx.ambush();
  infectionState.revealedInfected.add(target.name);
  setFleeingStatus(true);

  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  let adjZones = (curZ?.edges || [])
    .map(id => ISLAND_ZONES.find(z => z.id === id))
    .filter(z => z && !play.banned.includes(z.id));

  if (adjZones.length < 3) {
    const fallbackZones = ISLAND_ZONES.filter(z =>
      z.id !== play.me.zone && !play.banned.includes(z.id) && !adjZones.some(a => a.id === z.id)
    ).sort(() => Math.random() - 0.5);
    adjZones = [...adjZones, ...fallbackZones].slice(0, 3);
  } else {
    adjZones = adjZones.slice(0, 3);
  }

  const zombiePredictedZoneId = adjZones.length > 0
    ? adjZones[Math.floor(Math.random() * adjZones.length)].id
    : null;

  modalState.mode = 'zombie_chase';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;
  modalState.zombiePredictedZoneId = zombiePredictedZoneId;

  const fleeZoneBtns = adjZones.map(z =>
    `<button type="button" class="modal-act-btn" onclick="resolveSurvivorDirectionalFlee('${esc(z.id)}')">[${esc(z.name)}] 쪽으로 뛴다</button>`
  ).join('');

  const slayItemInfo = getZombieSlayItemInBag();
  const hasRope = play.me.bag.some(it => it.type === 'rope');
  const canKillWithWep = canKillZombieWithEquippedWeapon();

  let specialKillBtn = '';
  if (slayItemInfo) {
    const it = slayItemInfo.item;
    const isMulti = it.type === 'incendiary_bomb';
    specialKillBtn = `<button type="button" class="modal-act-btn" style="background:#7a1c1c;color:#fff;font-weight:bold;" onclick="resolveSurvivorInstantKillItem('${esc(it.type)}')">[${esc(it.name)}] 투척 (${isMulti ? '주변 좀비 최대 3마리 즉사' : '즉시 소각 처치'})</button>`;
  } else if (hasRope) {
    specialKillBtn = `<button type="button" class="modal-act-btn" style="background:#2d4a22;color:#fff;" onclick="resolveSurvivorInstantKillItem('rope')">[★ 밧줄]로 3시간 포박</button>`;
  } else if (canKillWithWep) {
    specialKillBtn = `<button type="button" class="modal-act-btn" style="background:#3b2718;color:#fff;" onclick="resolveSurvivorInstantKillItem('weapon_slay')">[${esc(play.me.weapon.name)}]로 급소 처치</button>`;
  }

  openCenterModal(`
    <div class="modal-top-bar" style="background:#5c1919;color:#fff;display:flex;justify-content:space-between;align-items:center;">
      <span>감염자 습격 — 도주 경로 선택</span>
      <span id="zChaseTimerTxt" style="background:#eae2ce;color:#5c1919;padding:1px 6px;font-weight:bold;">6초</span>
    </div>
    <div class="enc-card">
      <div style="font-size:15px;font-weight:bold;color:#7a1c1c;margin-bottom:6px;">변이된 [${esc(target.name)}]이(가) 어둠 속에서 덮쳐온다.</div>
      <div style="font-size:12px;color:#222;line-height:1.5;">
        <strong>6초 안에 도망칠 구역을 선택하세요.</strong> (도주에 성공해도 찰과상으로 HP가 2 감소합니다)
      </div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr;">
      ${fleeZoneBtns}
      ${specialKillBtn}
      <button type="button" class="modal-act-btn" style="background:#2d2d2d;color:#ccc;" onclick="resolveSurvivorDirectionalFlee('surrender')">저항 포기 · 그냥 물린다</button>
    </div>
  `);

  infectionState.chaseRemainSec = 6;
  infectionState.chaseTimer = setInterval(async () => {
    if (modalState.mode !== 'zombie_chase' || play.finished || play.paused) {
      stopZombieChaseTimer();
      return;
    }
    infectionState.chaseRemainSec--;
    const tEl = document.getElementById('zChaseTimerTxt');
    if (tEl) tEl.textContent = `${Math.max(0, infectionState.chaseRemainSec)}초`;

    if (infectionState.chaseRemainSec <= 0) {
      stopZombieChaseTimer();
      await resolveSurvivorDirectionalFlee('timeout');
    }
  }, 1000);
}

async function resolveSurvivorDirectionalFlee(choiceZoneId) {
  stopZombieChaseTimer();
  setFleeingStatus(false);
  const targetName = modalState.enemyName;
  const predictedId = modalState.zombiePredictedZoneId;
  closeCenterModal();

  if (choiceZoneId === 'surrender' || choiceZoneId === 'timeout') {
    const tag = choiceZoneId === 'timeout' ? '대응 시간 초과(6초)로 ' : '저항을 포기하고 ';
    await applyBiteDamageToMe(targetName, tag);
    return;
  }

  const destZoneObj = ISLAND_ZONES.find(z => z.id === choiceZoneId);
  if (destZoneObj && !play.banned.includes(destZoneObj.id)) {
    play.me.zone = destZoneObj.id;
    play.moveCount = (play.moveCount || 0) + 1;
    if (play.pid) {
      await sb.from('room_players').update({ zone: destZoneObj.id }).eq('id', play.pid);
    }
    for (const aName of (play.me.allies || [])) {
      const npcAllyRow = play.players.find(p => p.name === aName && p.alive && p.is_npc);
      if (npcAllyRow) {
        npcAllyRow.zone = destZoneObj.id;
        await sb.from('room_players').update({ zone: destZoneObj.id }).eq('id', npcAllyRow.id);
      }
    }
  }

  const caughtOnRoute = Boolean(predictedId && predictedId === choiceZoneId);

  if (caughtOnRoute) {
    await applyBiteDamageToMe(targetName, `[${destZoneObj?.name || '인접 구역'}] 방면으로 도망쳤으나 따라온 `);
  } else {
    sfx.flee();
    play.me.hp = Math.max(1, play.me.hp - 2);
    if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
    await appendGameLog(`[${fmtClock()}] [${destZoneObj?.name || '인접 구역'}] 방면으로 몸을 던져 추격을 따돌렸으나, 도주 과정에 찰과상을 입었다. (HP -2 → ${play.me.hp}/${play.me.maxHp})`, true);
    await broadcastMyStateSync();
    applyChatVisibilityFilter();
    refreshGameUI();
    drawIslandMap();
  }
}

// 19. 좀비 물림 피격 처리 (오직 물렸을 때만 잠복기/감염 진입)
async function applyBiteDamageToMe(attackerName, prefixMsg = '') {
  infectionState.revealedInfected.add(attackerName);

  const guardIdx = play.me.bag.findIndex(it => it && it.type === 'bite_guard');
  if (guardIdx >= 0) {
    const guardItem = play.me.bag.splice(guardIdx, 1)[0];
    zSfx.guardBlock();
    await appendGameLog(`[${fmtClock()}] 【물림 방어 성공】 ${prefixMsg}[${attackerName}]의 이빨이 목을 노렸으나, [${guardItem.name}]가 충격을 막아내며 부서졌다! (피해·감염 무효)`, true);
    await broadcastMyStateSync();
    refreshGameUI();
    drawIslandMap();
    return;
  }

  zSfx.bite();
  play.me.hp = Math.max(0, play.me.hp - 4);
  if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: play.me.hp > 0 }).eq('id', play.pid);

  if (play.me.hp === 0) {
    await completeMyInfectionConversion(`${attackerName}에게 물려 치명상`);
    return;
  }

  if (infectionState.myIncubationHours <= 0) {
    infectionState.myIncubationHours = 4;
    addMyCondition('잠복기');
    await appendGameLog(`[${fmtClock()}] ${prefixMsg}[${attackerName}]에게 물렸다. (HP -4 · 4시간 내 항바이러스제 필요)`, true);
  } else {
    infectionState.myIncubationHours = Math.max(1, infectionState.myIncubationHours - 1);
    await appendGameLog(`[${fmtClock()}] ${prefixMsg}추가 교상으로 바이러스 진행이 빨라졌다. (HP -4 · 완전 감염까지 ${infectionState.myIncubationHours}시간)`, true);
  }
  await broadcastMyStateSync();
  refreshGameUI();
  drawIslandMap();
}

async function resolveSurvivorInstantKillItem(mode) {
  stopZombieChaseTimer();
  setFleeingStatus(false);
  const targetName = modalState.enemyName;
  const targetId = modalState.targetId;
  closeCenterModal();
  const c = getPickedChar();

  if (mode === 'incendiary_bomb') {
    const idx = play.me.bag.findIndex(it => it.type === 'incendiary_bomb');
    if (idx >= 0) play.me.bag.splice(idx, 1);
    sfx.attack();
    const localZombies = play.players
      .filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name))
      .slice(0, 3);
    for (const lz of localZombies) {
      await killZombiePermanent(lz.id, lz.name, '수제 소이탄 광역 소각');
    }
    await appendGameLog(`[${fmtClock()}] [★ 수제 소이탄] 투척! 현재 구역의 감염자 ${localZombies.length}명(${localZombies.map(x => x.name).join(', ')})을 한 번에 소각했다.`, true);
  } else if (mode === 'molotov') {
    const idx = play.me.bag.findIndex(it => it.type === 'molotov');
    if (idx >= 0) play.me.bag.splice(idx, 1);
    sfx.attack();
    const extraZombies = play.players
      .filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name) && p.name !== targetName)
      .slice(0, 1);
    await killZombiePermanent(targetId, targetName, '화염병 소각');
    for (const ez of extraZombies) {
      await killZombiePermanent(ez.id, ez.name, '화염병 연쇄 소각');
    }
    const extraTxt = extraZombies.length ? ` 및 주변의 [${extraZombies[0].name}]까지` : '';
    await appendGameLog(`[${fmtClock()}] [★ 화염병] 투척! 감염자 [${targetName}]${extraTxt} 불길 속에 즉시 소각했다.`, true);
  } else if (mode === 'rope') {
    const idx = play.me.bag.findIndex(it => it.type === 'rope');
    if (idx >= 0) play.me.bag.splice(idx, 1);
    sfx.flee();
    infectionState.boundZombies[targetName] = 3;
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: c?.name || '생존자', zone: play.me.zone, msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'zombie_bound', targetName, hours: 3 })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] 밧줄로 감염자 [${targetName}]의 사지를 단단히 포박했다. (3시간 동안 이동·습격 불가)`, true);
  } else if (mode === 'weapon_slay') {
    consumeEquippedWeaponDurability(c);
    const killProb = Math.min(92, 55 + ((c?.str || 1) - 1) * 6 + (c?.club === '검도부' || c?.club === '궁도부' ? 15 : 0));
    if (Math.random() * 100 < killProb) {
      sfx.attack();
      await killZombiePermanent(targetId, targetName, `${play.me.weapon?.name || '무기'} 급소 처치`);
      await appendGameLog(`[${fmtClock()}] [${play.me.weapon?.name || '무기'}]로 감염자 [${targetName}]의 급소를 꿰뚫어 즉시 처치했다.`, true);
    } else {
      await applyBiteDamageToMe(targetName, '급소 일격이 빗나가 반격당해 ');
      return;
    }
  }

  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
}

async function resolveZombieHunterPredict(predictedZoneId) {
  const targetName = modalState.enemyName;
  const targetId = modalState.targetId;
  closeCenterModal();

  infectionState.attackCooldowns[targetName] = Date.now() + 12000;

  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const adjIds = (curZ?.edges || []).filter(id => !play.banned.includes(id));
  const aiEscapeZone = adjIds.length ? adjIds[Math.floor(Math.random() * adjIds.length)] : 'stay';

  const c = getPickedChar();
  const caught = (predictedZoneId === aiEscapeZone || predictedZoneId === 'stay');

  if (caught) {
    zSfx.bite();
    infectionState.zombieHunger = Math.min(100, infectionState.zombieHunger + 35);
    play.me.hunger = Math.round(infectionState.zombieHunger);
    infectionState.infectedKillCount++;
    infectionState.huntProgressCount = (infectionState.huntProgressCount || 0) + 1;
    let chargeBonusMsg = '';
    if (infectionState.huntProgressCount >= 2) {
      infectionState.huntProgressCount = 0;
      infectionState.trapCharges = (infectionState.trapCharges || 0) + 1;
      chargeBonusMsg = ` · 주간 함정 스킬 +1회 충전(보유 ${infectionState.trapCharges}회)`;
    } else {
      chargeBonusMsg = ` · 함정 충전까지 ${infectionState.huntProgressCount}/2회`;
    }
    infectionState.infectedPool.add(targetName);

    const tRow = play.players.find(p => String(p.id) === String(targetId));
    if (tRow && tRow.is_npc) {
      await sb.from('room_players').update({ hp: 15 }).eq('id', tRow.id);
    }
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: c?.name || '감염자', zone: play.me.zone, msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'zombie_bite_hit', to: targetName, by: c?.name })
      }]);
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'infected_pool_add', name: targetName })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] 길목을 차단해 [${targetName}]을(를) 덮치고 바이러스를 심었다. (좀비 허기 +35${chargeBonusMsg})`, true);
  } else {
    sfx.flee();
    const escObj = ISLAND_ZONES.find(z => z.id === aiEscapeZone);
    const tRow = play.players.find(p => String(p.id) === String(targetId));
    if (tRow && tRow.is_npc && escObj) {
      tRow.zone = escObj.id;
      await sb.from('room_players').update({ zone: escObj.id }).eq('id', tRow.id);
    }
    infectionState.chaseTargetName = targetName;
    await appendGameLog(`[${fmtClock()}] [${targetName}]이(가) 어둠 속으로 몸을 날려 사냥을 피했습니다! 피 냄새가 추격 대상으로 등록되었습니다.`, true);
  }
  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
}

// 토벌 소멸 로그 중복 방지 및 참가자 창 즉시 소등 동기화
async function killZombiePermanent(targetId, targetName, causeLabel) {
  if (infectionState.deadAsZombie.has(targetName)) return;
  infectionState.deadAsZombie.add(targetName);

  const zRow = play.players.find(p => String(p.id) === String(targetId) || p.name === targetName);
  if (zRow) {
    zRow.alive = false;
    zRow.hp = 0;
    await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', zRow.id);
  }
  if (infectionState.infectedPool.has(targetName)) {
    infectionState.infectedPool.delete(targetName);
    infectionState.slainZombieCount++;
  }
  delete infectionState.boundZombies[targetName];
  delete infectionState.npcZombieHunger[targetName];
  play.killCount = (play.killCount || 0) + 1;

  if (!infectionState.slainLoggedNames.has(targetName)) {
    infectionState.slainLoggedNames.add(targetName);
    await appendGameLog(`[${fmtClock()}] 감염자 [${targetName}]이(가) 토벌되어 완전히 소멸했습니다.`, true);
  }

  if (!play.isSolo && play.code) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: getPickedChar()?.name || '생존자', zone: play.me.zone, msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'zombie_slain', targetName, causeLabel })
    }]);
  }
  refreshGameUI();
}

// 20. 보건부 전용 아이템 [★ DNA 추출 키트]
function openDnaKitTargetModal(bagIdx) {
  const c = getPickedChar();
  if (!c || c.club !== '보건부') {
    appendGameLog(`[${fmtClock()}] [★ DNA 추출 키트]는 전문 지식이 있는 [보건부] 실험체만 다룰 수 있습니다.`, true);
    return;
  }
  const hereOthers = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid);
  if (!hereOthers.length) {
    appendGameLog(`[${fmtClock()}] 현재 구역에 혈액을 채취할 다른 실험체가 없습니다.`, true);
    return;
  }
  const btns = hereOthers.map(p =>
    `<button type="button" class="modal-act-btn" onclick="executeDnaKitScan(${bagIdx}, '${esc(p.name)}')">${esc(p.name)} 혈액 채취 및 검사</button>`
  ).join('');

  openCenterModal(`
    <div class="modal-top-bar">보건부 전용 · DNA 추출 키트 사용</div>
    <div class="enc-card">
      <div style="font-size:13px;color:#222;">바이러스 항원을 정밀 검사할 대상을 선택하세요. (1회 소모품)</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr;">
      ${btns}
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">취소</button>
    </div>
  `, true);
}

async function executeDnaKitScan(bagIdx, targetName) {
  closeCenterModal();
  if (play.me.bag[bagIdx] && play.me.bag[bagIdx].type === 'dna_kit') {
    play.me.bag.splice(bagIdx, 1);
  }
  const positive = isVirusPositive(targetName);
  if (positive) {
    infectionState.revealedInfected.add(targetName);
  }
  const verdict = positive
    ? `【양성 반응】 ${targetName}의 혈액에서 변이 바이러스 항원이 검출되었습니다. (숙주 또는 잠복기 감염자 · 낮에도 공격으로 제압/토벌 가능)`
    : `【음성 반응】 ${targetName}의 혈액은 정상입니다. (비감염 생존자)`;

  await appendGameLog(`[${fmtClock()}] [DNA 추출 키트 검사] ${verdict}`, true);
  openCenterModal(`
    <div class="modal-top-bar">DNA 항원 정밀 분석 결과</div>
    <div class="enc-card">
      <div style="font-size:14px;font-weight:bold;margin-bottom:6px;color:${positive ? '#8b1a1a' : '#1b4d2e'};">${esc(verdict)}</div>
    </div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">확인</button>
  `, true);
  refreshGameUI();
}

// =========================================================================
// [버그 수정 #6] 가방 아이템 사용 후킹 — 좀비에서 인간 복귀(항바이러스제) 완전 정합화
// =========================================================================
const _origUseBagItem = useBagItem;
useBagItem = async function (idx) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const it = play.me.bag[idx];
  if (!it) return;

  // [★ 항바이러스제] 사용 시 감염자(완전 변이 좀비) 및 잠복기 보균자 모두 인간으로 완전 복귀
  if (it.type === 'antivirus') {
    const myName = getPickedChar()?.name;
    play.me.bag.splice(idx, 1);
    play.me.hp = Math.min(play.me.maxHp, play.me.hp + (it.val || 5));
    infectionState.myIncubationHours = 0;

    const wasInfected = infectionState.myRole === 'infected';
    if (wasInfected) {
      infectionState.myRole = 'survivor';
      infectionState.slainHandled = false;
      infectionState.trapCharges = 0;
      infectionState.huntProgressCount = 0;
      if (myName) {
        infectionState.infectedPool.delete(myName);
        infectionState.revealedInfected.delete(myName);
        infectionState.deadAsZombie.delete(myName);
      }
      play.me.hunger = 80;
      play.nightSleepMinutes = 180; // 복귀 직후 아침 피로 페널티 방지

      // 가방에 남아 있던 좀비 전용 쓰레기 아이템(사체/점액/파동감지기) 자동 정리
      const zombieTrashTypes = new Set(['survivor_radar', 'zombie_pheromone', 'zombie_acid', 'zombie_carrion']);
      play.me.bag = play.me.bag.filter(b => b && !zombieTrashTypes.has(b.type));
    }

    removeMyCondition('잠복기');
    removeMyCondition('감염');
    removeMyCondition('보균자');
    removeMyCondition('중독');
    removeMyCondition('피로');
    removeMyCondition('굶주림');
    if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: true }).eq('id', play.pid);

    if (wasInfected && !play.isSolo && play.code && myName) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: myName, zone: 'all', msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'infected_cured', name: myName })
      }]);
    }

    zSfx.cure();
    await appendGameLog(
      `[${fmtClock()}] '${it.name}'을(를) 투여해 변이 바이러스를 완전히 해독하고 인간으로 돌아왔습니다! (HP ${play.me.hp}/${play.me.maxHp} · 허기 ${play.me.hunger}/100)`,
      true
    );
    await broadcastMyStateSync();
    refreshGameUI();
    drawIslandMap();
    return;
  }

  if (play.gameMode === 'infection' && infectionState.myRole === 'infected') {
    if (it.type === 'food') {
      await appendGameLog(`[${fmtClock()}] 변이된 신체에는 일반 음식이 소용없다. 이것으로는 허기가 채워지지 않습니다.`, true);
      return;
    }
    if (it.type === 'heal') {
      await appendGameLog(`[${fmtClock()}] 변이된 육체에는 일반 의약품이 작용하지 않습니다.`, true);
      return;
    }
    if (it.type === 'weapon') {
      await appendGameLog(`[${fmtClock()}] 변이된 본능이 도구를 거부합니다. 감염자는 무기를 장착할 수 없습니다.`, true);
      return;
    }
    if (it.type === 'bite_guard') {
      await appendGameLog(`[${fmtClock()}] 감염자에게는 방호 목보호대가 필요하지 않습니다.`, true);
      return;
    }
    if (it.type === 'zombie_carrion' || it.type === 'zombie_pheromone') {
      play.me.bag.splice(idx, 1);
      const gainVal = it.val || 10;
      infectionState.zombieHunger = Math.min(100, Number((infectionState.zombieHunger + gainVal).toFixed(1)));
      play.me.hunger = Math.round(infectionState.zombieHunger);
      await appendGameLog(`[${fmtClock()}] [${it.name}] 섭취! 변이체의 굶주림이 가라앉았다. (허기 +${gainVal} → ${play.me.hunger}/100)`, true);
      refreshGameUI();
      return;
    }
    if (it.type === 'survivor_radar') {
      it.uses = (it.uses ?? 3) - 1;
      const aliveZones = ISLAND_ZONES.filter(z => !play.banned.includes(z.id)).map(z => {
        const sCnt = play.players.filter(p =>
          p.alive && (p.hp ?? 15) > 0 && p.zone === z.id && !infectionState.infectedPool.has(p.name)
        ).length;
        return sCnt > 0 ? `${z.name}(생존자 ${sCnt}명)` : null;
      }).filter(Boolean);
      await appendGameLog(`[${fmtClock()}] [★ 생체 파동 감지기] 생존자 위치 포착 → ${aliveZones.join(', ') || '감지된 생존자 없음'} (남은 배터리 ${Math.max(0, it.uses)}회)`, true);
      if (it.uses <= 0) {
        play.me.bag.splice(idx, 1);
        await appendGameLog(`[${fmtClock()}] '★ 생체 파동 감지기'의 배터리가 모두 소진되었다.`, true);
      } else {
        it.desc = `★ 희귀 · [감염자 전용] 섬 전체의 구역별 생존자 분포 스캔 (${it.uses}회)`;
      }
      refreshGameUI();
      return;
    }
    if (it.type === 'zombie_acid') {
      if (!isNightTimeNow()) {
        await appendGameLog(`[${fmtClock()}] [부식성 점액병]은 본능이 깨어나는 밤 시간대(18:00~06:00)에만 분비해 사용할 수 있습니다. 낮에는 [방벽약화] 공작을 이용하세요.`, true);
        return;
      }
      const zId = play.me.zone;
      const zName = ISLAND_ZONES.find(z => z.id === zId)?.name || zId;
      if ((infectionState.barricades[zId] || 0) <= 0) {
        await appendGameLog(`[${fmtClock()}] 현재 구역에는 부식시킬 바리케이드가 설치되어 있지 않습니다.`, true);
        return;
      }
      play.me.bag.splice(idx, 1);
      infectionState.barricades[zId] = 0;
      zSfx.barricadeHit();
      const destroyMsg = `[바리케이드 파괴] [${zName}]의 바리케이드가 부서졌다.`;
      if (!play.isSolo && play.code) {
        await sb.from('room_messages').insert([{
          room_code: play.code, sender: 'SYS', zone: 'all', msg_type: 'p2p_evt',
          content: JSON.stringify({ kind: 'barricade_sync', zoneId: zId, left: 0, destroyed: true, logMsg: destroyMsg })
        }]);
      }
      await appendGameLog(`[${fmtClock()}] ${destroyMsg}`, true);
      refreshGameUI();
      drawIslandMap();
      return;
    }
    if (it.type === 'vaccine_note' || it.type === 'vaccine_cure' || it.type === 'dna_kit') {
      await appendGameLog(`[${fmtClock()}] 감염자는 이 물품을 사용할 수 없습니다. 낮 시간대 [단서폐기] 공작으로 인멸할 수 있습니다.`, true);
      return;
    }
  }

  if (it.type === 'bite_guard') {
    await appendGameLog(`[${fmtClock()}] [★ 방호 목보호대]는 가방에 보유하고 있으면 좀비에게 물릴 위기 시 자동으로 1회 방어합니다.`, true);
    return;
  }

  if (it.type === 'dna_kit') {
    openDnaKitTargetModal(idx);
    return;
  }

  if (it.type === 'zombie_radar') {
    it.uses = (it.uses ?? 3) - 1;
    const isNight = isNightTimeNow();
    if (!isNight) {
      await appendGameLog(`[${fmtClock()}] [★ 열화상 감지기] 낮 시간대에는 변이체의 체온이 일반인과 동일하여 감지되지 않습니다. (밤 18:00 이후 사용 권장 · 남은 배터리 ${Math.max(0, it.uses)}회)`, true);
    } else {
      const activeZones = ISLAND_ZONES.filter(z => !play.banned.includes(z.id)).map(z => {
        const zCnt = play.players.filter(p => p.alive && (p.hp ?? 15) > 0 && p.zone === z.id && isActiveZombieNow(p.name)).length;
        return zCnt > 0 ? `${z.name}(좀비 ${zCnt}체)` : null;
      }).filter(Boolean);
      await appendGameLog(`[${fmtClock()}] [★ 열화상 감지기 스캔] 현재 각성한 좀비 위치 → ${activeZones.join(', ') || '감지된 변이 반응 없음'} (남은 배터리 ${Math.max(0, it.uses)}회)`, true);
    }
    if (it.uses <= 0) {
      play.me.bag.splice(idx, 1);
      await appendGameLog(`[${fmtClock()}] '★ 열화상 감지기'의 배터리가 모두 소진되었다.`, true);
    } else {
      it.desc = `★ 희귀 · 섬 전체의 구역별 각성 좀비 분포 스캔 (${it.uses}회)`;
    }
    refreshGameUI();
    return;
  }

  if (it.type === 'incendiary_bomb' || it.type === 'molotov') {
    if (!isNightTimeNow()) {
      await appendGameLog(`[${fmtClock()}] 낮 시간대에는 각성한 좀비가 드러나지 않아 투척할 대상이 없습니다.`, true);
      return;
    }
    const localZombies = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name));
    if (!localZombies.length) {
      await appendGameLog(`[${fmtClock()}] 현재 구역에 소각할 좀비가 없습니다.`, true);
      return;
    }
    play.me.bag.splice(idx, 1);
    sfx.attack();
    const maxTargets = it.type === 'incendiary_bomb' ? 3 : 2;
    const targets = localZombies.slice(0, maxTargets);
    for (const t of targets) {
      await killZombiePermanent(t.id, t.name, `${it.name} 소각`);
    }
    await appendGameLog(`[${fmtClock()}] [${it.name}] 투척! 현재 구역의 감염자 ${targets.length}명(${targets.map(x => x.name).join(', ')})을 한 번에 소각 처치했다.`, true);
    checkInfectionEndConditions();
    refreshGameUI();
    drawIslandMap();
    return;
  }

  if (play.gameMode === 'infection' && it.name === '복합 해독 캡슐' && infectionState.myIncubationHours > 0) {
    const disIdx = play.me.bag.findIndex(x => x.name === '소독약');
    if (disIdx >= 0) {
      const keepDis = play.me.bag[disIdx];
      play.me.bag = play.me.bag.filter((_, i) => i !== idx && i !== disIdx);
      infectionState.myIncubationHours = 0;
      removeMyCondition('잠복기');
      removeMyCondition('감염');
      play.me.hp = Math.min(play.me.maxHp, play.me.hp + 6);
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
      zSfx.cure();
      await appendGameLog(`[${fmtClock()}] [복합 해독 캡슐 + ${keepDis.name}] 응급 처치로 초기 바이러스를 억제하고 완치했다.`, true);
      await broadcastMyStateSync();
      refreshGameUI();
      return;
    }
  }

  if (it.type === 'vaccine_note') {
    const notes = play.me.bag.filter(x => x.type === 'vaccine_note');
    if (notes.length < 2 || !['lab', 'clinic'].includes(play.me.zone)) {
      await appendGameLog(`[${fmtClock()}] 백신 연구 일지 2장을 모은 뒤 [연구소] 또는 [진료소]에서 사용하면 백신 제조를 시도할 수 있습니다. (성공률 40% · 현재 ${notes.length}/2장)`, true);
      return;
    }
    let removed = 0;
    play.me.bag = play.me.bag.filter(x => {
      if (x.type === 'vaccine_note' && removed < 2) { removed++; return false; }
      return true;
    });

    if (Math.random() < 0.40) {
      play.me.bag.push(ensureItemUid({
        name: '★ 완성된 백신', type: 'vaccine_cure', rare: true,
        desc: '★ 희귀 · 선착장/등대에서 사용 시 구조 헬기 호출'
      }));
      zSfx.cure();
      await appendGameLog(`[${fmtClock()}] 【백신 제조 성공 (40%)】 연구 데이터를 결합해 [★ 완성된 백신]을 제조했다! 이제 [선착장]이나 [등대]에서 탈출 신호를 보내세요.`, true);
    } else {
      sfx.hurt();
      await appendGameLog(`[${fmtClock()}] 【백신 제조 실패】 배양 반응이 불안정하게 폭주하여 실험이 실패했습니다... 사용한 백신 연구 일지 2장이 불타 소실되었습니다!`, true);
    }
    refreshGameUI();
    return;
  }

  if (it.type === 'vaccine_cure') {
    if (!['pier', 'lighthouse'].includes(play.me.zone)) {
      await appendGameLog(`[${fmtClock()}] 구조 헬기가 착륙할 수 있는 [선착장] 또는 [등대]에서만 사용할 수 있습니다.`, true);
      return;
    }
    await triggerInfectionSurvivorEscapeWin();
    return;
  }

  if (it.type === 'rope') {
    const localZombie = play.players.find(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name) && !isZombieBound(p.name));
    if (!localZombie) {
      await appendGameLog(`[${fmtClock()}] 현재 구역에 포박할 수 있는 각성 좀비가 없습니다.`, true);
      return;
    }
    play.me.bag.splice(idx, 1);
    infectionState.boundZombies[localZombie.name] = 3;
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: getPickedChar()?.name || '생존자', zone: play.me.zone, msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'zombie_bound', targetName: localZombie.name, hours: 3 })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] 밧줄로 감염자 [${localZombie.name}]을(를) 묶어 3시간 동안 움직임을 봉쇄했다.`, true);
    refreshGameUI();
    return;
  }

  if (it.type === 'barricade') {
    play.me.bag.splice(idx, 1);
    const zId = play.me.zone;
    const zName = ISLAND_ZONES.find(z => z.id === zId)?.name || zId;
    const c = getPickedChar();
    const durBonus = (c?.club === '요리부') ? 3 : 2;
    infectionState.barricades[zId] = (infectionState.barricades[zId] || 0) + durBonus;
    zSfx.barricade();
    await appendGameLog(`[${fmtClock()}] [${zName}] 출입구에 쇠사슬·자물쇠로 바리케이드를 구축했다. (방어 내구 ${infectionState.barricades[zId]})`, true);
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: c?.name || '유저', zone: zId, msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'barricade_sync', zoneId: zId, left: infectionState.barricades[zId], destroyed: false, logMsg: '' })
      }]);
    }
    refreshGameUI();
    drawIslandMap();
    return;
  }

  await _origUseBagItem(idx);
};

// =========================================================================
// [버그 수정 #4] 좀비가 죽으면 참가자 창에 불이 확실히 꺼지도록 강제 동기화
// =========================================================================
if (typeof broadcastMyStateSync === 'function') {
  const _origBroadcastMyStateSync = broadcastMyStateSync;
  broadcastMyStateSync = async function () {
    if (play.gameMode === 'infection') {
      if (!play.code || !play.pid || play.isSolo) return;
      const c = getPickedChar();
      if (!c) return;
      const safeConditions = getActiveConditions(play.me.conditions).filter(
        cn => cn !== '감염' && cn !== '잠복기' && cn !== '보균자'
      );
      const isFleeing = infectionState.fleeingUsers.has(c.name);
      const dispCond = isFleeing ? '도주중' : (safeConditions.length ? safeConditions.join(' · ') : '양호');
      const isDeadAsZ = infectionState.deadAsZombie.has(c.name) || (!play.me.alive && infectionState.myRole === 'infected');

      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: c.name,
        zone: play.me.zone,
        msg_type: 'state_sync',
        content: JSON.stringify({
          hp: play.me.alive ? play.me.hp : 0,
          alive: Boolean(play.me.alive),
          zone: play.me.zone,
          hunger: infectionState.myRole === 'infected' ? Math.round(infectionState.zombieHunger) : play.me.hunger,
          sleepMinutes: play.nightSleepMinutes || 0,
          condition: dispCond,
          conditions: safeConditions,
          sleeping: isSleepingNow,
          guardingFor: guardState.guardingFor || null,
          inBattle: modalState.mode === 'battle',
          actionKind: play.actionKind || null,
          isFleeing,
          isVirusPositive: infectionState.myRole === 'infected' || infectionState.myIncubationHours > 0,
          deadAsZombie: isDeadAsZ,
          bag: play.me.bag,
          allies: play.me.allies || [],
          avatar: play.me.avatar || null
        })
      }]);
      return;
    }
    await _origBroadcastMyStateSync();
  };
}

if (typeof getParticipantState === 'function') {
  const _origGetParticipantState = getParticipantState;
  getParticipantState = function (name) {
    const base = _origGetParticipantState(name);
    if (play.gameMode !== 'infection') return base;

    const myName = getPickedChar()?.name;
    const isInfectedTeamViewer = infectionState.myRole === 'infected' || (myName && infectionState.infectedPool.has(myName));

    if ((isInfectedTeamViewer && infectionState.infectedPool.has(name)) || infectionState.revealedInfected.has(name)) {
      const h = humanStateMap[name] || {};
      let actDetail = '';
      if (base.inBattle || h.inBattle || (modalState.mode === 'pvp_zchase' && modalState.enemyName === name)) {
        actDetail = ' · 교전중';
      } else if (infectionState.fleeingUsers.has(name) || h.isFleeing) {
        actDetail = ' · 도주중';
      } else if (h.actionKind === 'move') {
        actDetail = ' · 이동중';
      } else if (h.actionKind === 'search') {
        actDetail = ' · 탐색중';
      } else if (h.sleeping) {
        actDetail = ' · 수면중';
      }
      const zHunger = humanStateMap[name]?.hunger ?? infectionState.npcZombieHunger[name] ?? base.hunger ?? 100;
      return {
        ...base,
        isRevealedInfected: true,
        hunger: Math.round(zHunger),
        condition: `감염체${actDetail}`,
        rawCondition: `감염체${actDetail}`
      };
    }

    if (infectionState.fleeingUsers.has(name) || humanStateMap[name]?.isFleeing) {
      return { ...base, condition: '도주중', rawCondition: '도주중' };
    }

    const clean = String(base.condition || '양호')
      .split('·')
      .map(s => s.trim())
      .filter(s => s && s !== '감염' && s !== '잠복기' && s !== '보균자')
      .join(' · ') || '양호';

    return { ...base, condition: clean, rawCondition: clean };
  };
}

if (typeof renderTopUserStatusStrip === 'function') {
  const _origRenderTopUserStatusStrip = renderTopUserStatusStrip;
  renderTopUserStatusStrip = function () {
    if (play.gameMode !== 'infection') {
      _origRenderTopUserStatusStrip();
      return;
    }
    const strip = document.getElementById('refUserStatusStrip');
    if (!strip) return;
    if (play.isSolo) {
      strip.innerHTML = '';
      return;
    }
    const c = getPickedChar();
    const myName = c?.name;
    const myAllies = play.me.allies || [];
    const otherHumans = play.players.filter(p => !p.is_npc && p.name !== myName && !myAllies.includes(p.name));
    if (!otherHumans.length) {
      strip.innerHTML = '';
      return;
    }

    strip.innerHTML = otherHumans.map(p => {
      const st = getParticipantState(p.name);
      const hSync = humanStateMap[p.name] || {};
      const isExtinct = infectionState.deadAsZombie.has(p.name) || Boolean(hSync.deadAsZombie);
      const hp = typeof p.hp === 'number' ? p.hp : (typeof hSync.hp === 'number' ? hSync.hp : st.hp);
      const alive = !isExtinct && p.alive !== false && hSync.alive !== false && hp > 0;
      const avUrl = getParticipantAvatar(p.name);
      const avHtml = avUrl ? `<img src="${avUrl}" alt="">` : esc(p.name.slice(0, 1));
      const deadCls = alive ? '' : ' dead';

      let pct = Math.max(0, Math.min(100, Math.round((hp / 15) * 100)));
      let barStyle = `width:${pct}%;`;
      let stateLabel = '';

      if (!alive) {
        pct = 0;
        barStyle = 'width:0%;';
        stateLabel = isExtinct ? '소멸 (탈락)' : '사망 (탈락)';
      } else if (st.isRevealedInfected) {
        const hungerVal = Math.max(0, Math.min(100, Number(st.hunger ?? 100)));
        pct = hungerVal;
        barStyle = `width:${pct}%;background:#8b1a1a;`;
        stateLabel = `${st.condition} · 허기 ${hungerVal}/100`;
      } else {
        stateLabel = `${st.condition} · HP ${hp}/15`;
      }

      return `
        <div class="ref-user-pill${deadCls}">
          <div class="ref-user-pill-av">${avHtml}</div>
          <div style="min-width:0;">
            <div class="ref-user-pill-top">
              <span style="overflow:hidden;text-overflow:ellipsis;">${esc(p.name)}</span>
              <span class="ref-user-seal">No.${p.exp_number || '?'}</span>
            </div>
            <div class="ref-user-pill-bar"><div class="ref-user-pill-fill" style="${barStyle}"></div></div>
            <div class="ref-user-pill-sub"><span>${esc(stateLabel)}</span></div>
          </div>
        </div>`;
    }).join('');
  };
}

// 23. 감염식 전용 승리 판정 및 장문 엔딩 컷신
function checkInfectionEndConditions() {
  if (!infectionState.active || endgameTriggered || play.finished) return;
  const aliveList = play.players.filter(p => p.alive && !infectionState.deadAsZombie.has(p.name));
  if (!aliveList.length) return;

  const aliveSurvivors = aliveList.filter(p => !infectionState.infectedPool.has(p.name));
  const aliveInfected = aliveList.filter(p => infectionState.infectedPool.has(p.name));

  if (aliveSurvivors.length === 0) {
    endgameTriggered = true;
    const amIInfected = infectionState.myRole === 'infected';
    startCutscene([
      {
        visual: `<div style="font-size:22px;color:#ff6b6b;">【 感染式 · 마지막 불빛의 소멸 】</div>`,
        text: `섬의 모든 구역에서 인간의 발소리가 끊겼다. 마지막까지 저항하던 생존자마저 차가운 어둠 속으로 쓰러졌다.`
      },
      {
        visual: `<div style="font-size:18px;color:#ff8e8e;">붉게 물든 고립된 낙원</div>`,
        text: `목걸이의 경고등이 일제히 붉은빛으로 점멸한다. 이제 이 섬은 이성을 잃은 변이체들만이 배회하는 침묵의 땅이 되었다.`
      },
      {
        visual: `<div style="font-size:20px;font-weight:bold;color:#eae2ce;">${amIInfected ? '감염자 진영 완전 장악 승리' : '인류 전멸 · 실험 실패'}</div>`,
        text: amIInfected
          ? `굶주림과 본능 끝에 당신은 섬 전체를 집어삼켰다. 제 57회 감염식이 감염자의 승리로 막을 내린다.`
          : `결국 누구도 백신을 완성하지 못한 채 섬 전체가 바이러스에 잠식되었다. 제 57회 감염식 종료.`
      }
    ], async () => {
      play.deathReason = amIInfected ? '감염자 진영 섬 장악 승리' : '변이 바이러스 전원 감염 패배';
      play.deathRank = amIInfected ? 1 : 2;
      await recordCharResult(play.deathRank, amIInfected);
      await finishAndCleanupRoom('감염식 종료', play.deathReason, play.deathRank, true);
    }, '第 57 回 · 感染式 終幕');
    return;
  }

  if (infectionState.firstNightReached && aliveInfected.length === 0) {
    endgameTriggered = true;
    startCutscene([
      {
        visual: `<div style="font-size:22px;color:#8eb8ff;">【 感染式 · 어둠의 종식 】</div>`,
        text: `마지막 변이체가 쓰러지며 섬을 뒤덮었던 기괴한 울음소리가 마침내 멎었다.`
      },
      {
        visual: `<div style="font-size:18px;color:#c7d6f5;">격리 해제 프로토콜 가동</div>`,
        text: `생체 신호 스캔 결과 섬 내부의 모든 바이러스 숙주 소멸이 확인되었다. 잠겨 있던 항구의 철문이 육중한 소리를 내며 열린다.`
      },
      {
        visual: `<div style="font-size:20px;font-weight:bold;color:#eae2ce;">생존자 진영 완전 소탕 승리</div>`,
        text: `지옥 같은 밤을 버텨낸 생존자들은 서로를 부축하며 밝아오는 수평선을 향해 걸어 나갔다.`
      }
    ], async () => {
      play.deathReason = '모든 감염자 소탕 및 생존자 생환';
      play.deathRank = 1;
      await recordCharResult(1, true);
      await finishAndCleanupRoom('감염식 생존 승리', play.deathReason, 1, true);
    }, '第 57 回 · 生還 終幕');
  }
}

async function triggerInfectionSurvivorEscapeWin() {
  if (endgameTriggered) return;
  endgameTriggered = true;
  if (!play.isSolo && play.code) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: getPickedChar()?.name || '생존자', zone: 'all', msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'infection_vaccine_win', hero: getPickedChar()?.name })
    }]);
  }
  startCutscene([
    {
      visual: `<div style="font-size:22px;color:#8eb8ff;">【 構造 헬기 호출 · 백신 확보 】</div>`,
      text: `푸른 신호탄이 밤하늘을 가르고, 완성된 백신 샘플의 생체 인증 코드가 본부 수신기에 전송되었다.`
    },
    {
      visual: `<div style="font-size:18px;color:#c7d6f5;">거센 프로펠러 바람과 함께 내려온 사다리</div>`,
      text: `어둠 속에서 몰려드는 감염자들의 발소리를 뒤로한 채, 구조 헬기가 굉음을 울리며 해안 상공에 하강했다.`
    },
    {
      visual: `<div style="font-size:20px;font-weight:bold;color:#eae2ce;">백신 탈출 성공 · 생존자 진영 승리</div>`,
      text: `손에 쥔 작은 백신 앰플이 희망의 빛을 발한다. 살아남은 실험체들은 무사히 헬기에 올라 저주받은 섬을 벗어났다.`
    }
  ], async () => {
    play.deathReason = '완성된 백신 확보 및 구조 헬기 탈출 승리';
    play.deathRank = 1;
    await recordCharResult(1, true);
    await finishAndCleanupRoom('백신 탈출 승리', play.deathReason, 1, true);
  }, '第 57 回 · 脫出 終幕');
}

// 24. 실험 결과 보고서 + 다운로드 HTML 보고서
const _origOpenResultReport = openResultReport;
openResultReport = function (cause, rankNum) {
  _origOpenResultReport(cause, rankNum);
  if (play.gameMode !== 'infection') return;

  const card = document.getElementById('reportCard');
  if (!card) return;
  const commentEl = Array.from(card.querySelectorAll('div')).find(el => el.textContent && el.textContent.includes('[사후 분석 총평]'));
  if (!commentEl) return;

  const kills = infectionState.infectedKillCount || play.killCount || 0;
  const finalCause = play.deathReason || cause || '';

  if (infectionState.myRole === 'infected') {
    let zComment = '';
    if (finalCause.includes('기아') || finalCause.includes('붕괴')) {
      zComment = `변이 바이러스의 숙주로서 어둠 속에서 사냥을 이어갔으나, 끝내 굶주림을 채우지 못하고 육체가 붕괴하며 소멸했다. (감염시킨 생존자 ${kills}명)`;
    } else if (finalCause.includes('소각') || finalCause.includes('토벌')) {
      zComment = `인간의 위장을 벗고 밤의 포식자로 군림하려 했으나, 생존자들의 반격에 정체가 탄로 나며 완전히 토벌당했다. (감염시킨 생존자 ${kills}명)`;
    } else if (finalCause.includes('장악 승리')) {
      zComment = `낮에는 완벽한 연기와 비밀 공작으로 의심을 피하고, 밤마다 어둠을 틈타 총 ${kills}명의 생존자를 감염시키며 섬 전체를 변이체의 낙원으로 탈바꿈시켰다.`;
    } else {
      zComment = `바이러스 숙주로서 총 ${kills}명의 생존자를 감염시키며 공포를 퍼뜨렸으나, 생존자들의 탈출을 끝내 저지하지 못하고 실험이 종료되었다.`;
    }
    commentEl.innerHTML = `<strong>[사후 분석 총평 · 감염체 기록]</strong> ${esc(zComment)}`;
  } else {
    let sComment = '';
    if (finalCause.includes('백신')) {
      sComment = `누가 감염자인지 알 수 없는 극한의 의심 속에서도 단서를 모아 백신을 완성하고 구조 헬기를 호출해 인류의 생환을 이끌었다.`;
    } else if (finalCause.includes('구조선')) {
      sComment = `끝없는 밤의 습격과 배신의 공포 속에서도 4일차 18:00까지 이성을 잃지 않고 버텨내며 구조선에 올랐다.`;
    } else if (finalCause.includes('소탕')) {
      sComment = `숨어 있던 모든 변이체를 추적해 섬에서 완전히 소탕하며 스스로의 힘으로 격리를 해제시켰다.`;
    }
    if (sComment) {
      commentEl.innerHTML = `<strong>[사후 분석 총평 · 생존자 기록]</strong> ${esc(sComment)}`;
    }
  }
};

if (typeof exportTistoryHtmlLog === 'function') {
  const _origExportTistoryHtmlLog = exportTistoryHtmlLog;
  exportTistoryHtmlLog = function (cause, rankNum, grade, totalScore, finalComment) {
    if (play.gameMode !== 'infection') {
      _origExportTistoryHtmlLog(cause, rankNum, grade, totalScore, finalComment);
      return;
    }

    const c = getPickedChar();
    if (!c) return;
    const memo = (document.getElementById('reportMemoIn')?.value || '').trim();
    const nowDate = new Date().toLocaleString('ko-KR');
    const rawLogs = (Array.isArray(fullSessionChatLog) ? fullSessionChatLog : []).filter(item =>
      item && item.zoneName !== 'wait' && !String(item.text || '').startsWith('data:image/')
    );
    const isMono = currentUiTheme === 'mono';

    const finalCauseStr = String(play.deathReason || cause || '');
    const winnerTeam = (finalCauseStr.includes('장악 승리') || finalCauseStr.includes('전원 감염'))
      ? '감염자(좀비) 진영 승리'
      : '생존자(인간) 진영 승리';

    const allParticipants = play.players || [];
    const survivorMembers = allParticipants.filter(p => !infectionState.infectedPool.has(p.name) && !infectionState.deadAsZombie.has(p.name));
    const infectedMembers = allParticipants.filter(p => infectionState.infectedPool.has(p.name) || infectionState.deadAsZombie.has(p.name));

    const formatMemberLine = (p) => {
      const zObj = ISLAND_ZONES.find(z => z.id === p.zone);
      const zName = zObj ? zObj.name : (p.zone || '불명');
      const roleTag = p.is_npc ? 'NPC' : '유저';
      const stateTag = p.alive ? `생존 · 최종 위치 [${zName}]` : `사망/소멸 · 마지막 위치 [${zName}]`;
      return `<li><strong>${esc(p.name)}</strong> (${roleTag} · ${esc(p.club || '-')}) — ${esc(stateTag)}</li>`;
    };

    const infectionSummaryHtml = `
      <section class="zone-block" style="margin-bottom:18px;">
        <div class="zone-header">
          <span>■ 제 57 회 감염식 최종 진영 및 생존자 위치 기록</span>
          <span>${esc(winnerTeam)}</span>
        </div>
        <div class="zone-body" style="font-size:13px;line-height:1.7;">
          <div><strong>[최종 승리 진영]</strong> ${esc(winnerTeam)} (${esc(finalCauseStr)})</div>
          <div style="margin-top:6px;"><strong>[생존자(인간) 진영 명단 (${survivorMembers.length}명)]</strong></div>
          <ul style="margin:4px 0 8px 18px;padding:0;">
            ${survivorMembers.length ? survivorMembers.map(formatMemberLine).join('') : '<li>기록 없음</li>'}
          </ul>
          <div><strong>[감염자(좀비) 진영 명단 (${infectedMembers.length}명)]</strong></div>
          <ul style="margin:4px 0 0 18px;padding:0;">
            ${infectedMembers.length ? infectedMembers.map(formatMemberLine).join('') : '<li>기록 없음</li>'}
          </ul>
        </div>
      </section>
    `;

    const zoneGroups = new Map();
    rawLogs.forEach(item => {
      const zKey = item.zoneName || '섬 전체';
      if (!zoneGroups.has(zKey)) zoneGroups.set(zKey, []);
      zoneGroups.get(zKey).push(item);
    });

    let zonesSectionHtml = '';
    if (zoneGroups.size === 0) {
      zonesSectionHtml = `<div class="empty-note">기록된 구역별 대화 내역이 없습니다.</div>`;
    } else {
      zoneGroups.forEach((items, zName) => {
        const rowsHtml = items.map(item => {
          if (item.isSys) {
            return `<div class="sys-line"><span class="sys-badge">방송</span> [${esc(item.time)}] ${esc(item.text)}</div>`;
          }
          const cleanName = String(item.sender || '').replace(/^\[사망\]\s*/, '').trim();
          const isGhost = String(item.sender || '').startsWith('[사망]');
          const avHtml = item.avatar ? `<img src="${item.avatar}" alt="">` : `<span>${esc(cleanName.slice(0, 1) || '?')}</span>`;

          return `
            <div class="chat-row ${isGhost ? 'is-ghost' : ''}">
              <div class="chat-av">${avHtml}</div>
              <div class="chat-body">
                <div class="chat-meta"><strong>${esc(item.sender)}</strong> <span class="chat-time">${esc(item.time)}</span></div>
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
<title>感染式 기록부 — ${esc(c.name)} (제 ${c.plays || 1}회)</title>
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
  .comment-box { padding: 12px 14px; font-size: 13px; margin-bottom: 18px; line-height: 1.65; }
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
      <div class="doc-title-main">感染式 · 實驗現場 대화 기록부</div>
      <div class="doc-sub">제 57 회 감염식 시뮬레이션 아카이브 · ${esc(nowDate)}</div>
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
  ${infectionSummaryHtml}
  <div class="section-bar"><span>■ 구역별 현장 대화 아카이브</span><span>총 ${zoneGroups.size}개 구역 · ${rawLogs.length}건</span></div>
  ${zonesSectionHtml}
</div>
</body>
</html>`;

    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `감염식_${c.name}_${c.plays || 1}회차_장소별기록부.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    reportLogExported = true;
  };
}

// 25. 실시간 메시지 수신 확장 (좀비 사망 즉시 소등 처리 포함)
const _origBindGameRealtime = bindGameRealtime;
bindGameRealtime = function () {
  _origBindGameRealtime();
  if (!play.code) return;

  if (activeZombieSyncChan) {
    try { sb.removeChannel(activeZombieSyncChan); } catch (e) {}
    activeZombieSyncChan = null;
  }

  activeZombieSyncChan = sb.channel('zombie-sync-' + play.code)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_messages', filter: `room_code=eq.${play.code}` }, async p => {
      const msg = p.new;
      if (!msg || msg.msg_type !== 'p2p_evt' || play.finished) return;
      if (msg.id) {
        if (processedZombieEvtIds.has(msg.id)) return;
        processedZombieEvtIds.add(msg.id);
      }

      try {
        const ev = JSON.parse(msg.content);
        const myName = getPickedChar()?.name;

        if (ev.kind === 'infection_init' && Array.isArray(ev.hosts)) {
          if (infectionState.infectedPool.size === 0) {
            applyHostAssignments(ev.hosts, false);
          }
        } else if (ev.kind === 'infected_pool_add' && ev.name) {
          infectionState.infectedPool.add(ev.name);
          checkInfectionEndConditions();
          refreshGameUI();
          drawIslandMap();
        } else if (ev.kind === 'infected_cured' && ev.name) {
          infectionState.infectedPool.delete(ev.name);
          infectionState.revealedInfected.delete(ev.name);
          infectionState.deadAsZombie.delete(ev.name);
          refreshGameUI();
          drawIslandMap();
        } else if (ev.kind === 'cure_clue_destroyed' && typeof ev.count === 'number') {
          infectionState.destroyedCureCount = Math.max(infectionState.destroyedCureCount || 0, Math.min(12, ev.count));
        } else if (ev.kind === 'flee_sync' && ev.name && ev.name !== myName) {
          if (ev.fleeing) infectionState.fleeingUsers.add(ev.name);
          else infectionState.fleeingUsers.delete(ev.name);
          refreshGameUI();
        } else if (ev.kind === 'zombie_sleep_infect' && ev.to === myName && infectionState.myRole === 'survivor') {
          isSleepingNow = false;
          await appendGameLog(`[${fmtClock()}] 【수면 습격】 불침번 없이 잠든 사이 감염자 [${ev.by}]에게 물려 즉시 감염되었습니다!`, true);
          await completeMyInfectionConversion(`수면 중 [${ev.by}]에게 물려 즉시 감염`);
        } else if (ev.kind === 'pvp_zchase_start' && ev.chaseId) {
          if ((ev.zombieName === myName || ev.survivorName === myName) && !infectionState.activePvpChase) {
            isSleepingNow = false;
            infectionState.activePvpChase = {
              chaseId: ev.chaseId,
              zoneId: ev.zoneId,
              zombieName: ev.zombieName,
              survivorName: ev.survivorName,
              adjIds: ev.adjIds || [],
              zombiePick: null,
              survivorPick: null,
              resolved: false
            };
            openPvpZombieChaseModal(infectionState.activePvpChase);
          }
        } else if (ev.kind === 'pvp_zchase_pick' && ev.chaseId) {
          const s = infectionState.activePvpChase;
          if (s && s.chaseId === ev.chaseId && !s.resolved) {
            if (ev.role === 'zombie') s.zombiePick = ev.pick;
            if (ev.role === 'survivor') s.survivorPick = ev.pick;
            if (s.zombiePick && s.survivorPick) {
              await finalizePvpZombieChase(s);
            }
          }
        } else if (ev.kind === 'sabotage_set' && ev.zoneId) {
          infectionState.sabotagedZones[ev.zoneId] = ev.setter || '보균자';
        } else if (ev.kind === 'sabotage_triggered' && ev.zoneId) {
          delete infectionState.sabotagedZones[ev.zoneId];
          if (ev.setter === myName) {
            await appendGameLog(`[${fmtClock()}] 낮에 설치해 둔 보급품 함정에 누군가 걸려 [출혈]을 입었습니다.`, true);
          }
        } else if (ev.kind === 'ally_infection_hint' && ev.to === myName && ev.suspectName) {
          if (!infectionState.allySuspicionShown[ev.suspectName]) {
            infectionState.allySuspicionShown[ev.suspectName] = true;
            openAllySuspicionEscapeModal(ev.suspectName);
          }
        } else if (ev.kind === 'zombie_bound' && ev.targetName && msg.sender !== myName) {
          infectionState.boundZombies[ev.targetName] = ev.hours || 3;
          await appendGameLog(`[${fmtClock()}] 감염자 [${ev.targetName}]이(가) 밧줄에 포박되었습니다.`, true);
          refreshGameUI();
        } else if (ev.kind === 'zombie_slain' && ev.targetName) {
          if (msg.sender === myName) return;
          if (infectionState.deadAsZombie.has(ev.targetName)) return;

          infectionState.deadAsZombie.add(ev.targetName);
          if (infectionState.infectedPool.has(ev.targetName)) {
            infectionState.infectedPool.delete(ev.targetName);
            infectionState.slainZombieCount++;
          }
          delete infectionState.boundZombies[ev.targetName];
          delete infectionState.npcZombieHunger[ev.targetName];

          // 참가자 목록(play.players) 및 실시간 상태 맵(humanStateMap) 모두 즉시 사망 처리하여 불 꺼짐 보장
          const deadZ = play.players.find(pl => pl.name === ev.targetName);
          if (deadZ) { deadZ.alive = false; deadZ.hp = 0; }
          if (humanStateMap[ev.targetName]) {
            humanStateMap[ev.targetName].alive = false;
            humanStateMap[ev.targetName].hp = 0;
            humanStateMap[ev.targetName].deadAsZombie = true;
          }

          if (ev.targetName === myName && infectionState.myRole === 'infected' && !infectionState.slainHandled) {
            await handleMeDead(`${msg.sender}의 ${ev.causeLabel || '대좀비 토벌'}`);
            return;
          }
          if (!infectionState.slainLoggedNames.has(ev.targetName)) {
            infectionState.slainLoggedNames.add(ev.targetName);
            await appendGameLog(`[${fmtClock()}] 감염자 [${ev.targetName}]이(가) 토벌되어 완전히 소멸했습니다.`, true);
          }
          checkInfectionEndConditions();
          refreshGameUI();
        } else if (ev.kind === 'barricade_sync' && ev.zoneId) {
          infectionState.barricades[ev.zoneId] = Math.max(0, Number(ev.left || 0));
          if (ev.destroyed) {
            zSfx.barricadeHit();
            if (ev.logMsg && msg.sender !== myName) {
              await appendGameLog(`[${fmtClock()}] ${ev.logMsg}`, true);
            }
          }
          drawIslandMap();
          refreshGameUI();
        } else if (ev.kind === 'zombie_bite_hit' && ev.to === myName && infectionState.myRole === 'survivor') {
          await applyBiteDamageToMe(ev.by || '감염자', '');
        } else if (ev.kind === 'infection_vaccine_win' && !endgameTriggered) {
          if (infectionState.myRole !== 'infected') {
            await triggerInfectionSurvivorEscapeWin();
          } else {
            endgameTriggered = true;
            play.deathReason = '생존자 진영 백신 탈출 성공 (감염자 패배)';
            play.deathRank = 2;
            await recordCharResult(2, false);
            await finishAndCleanupRoom('감염식 종료', play.deathReason, 2, true);
          }
        }
      } catch (e) {}
    })
    .subscribe();
};

// 26. 지도 렌더링 후킹
const _origDrawIslandMap = drawIslandMap;
drawIslandMap = function () {
  _origDrawIslandMap();
  if (play.gameMode !== 'infection') return;

  const cv = document.getElementById('islandCanvas');
  if (!cv) return;
  const dpr = window.devicePixelRatio || 1;
  const cssW = cv.clientWidth || 460;
  const cssH = cv.clientHeight || 254;
  const sx = cssW / 460;
  const sy = cssH / 244;

  const cx = cv.getContext('2d');
  cx.save();
  cx.scale(dpr, dpr);

  ISLAND_ZONES.forEach(z => {
    if ((infectionState.barricades[z.id] || 0) > 0 && !play.banned.includes(z.id)) {
      const zx = z.x * sx;
      const zy = z.y * sy;
      cx.strokeStyle = '#3b82f6';
      cx.lineWidth = 2;
      cx.strokeRect(zx - 7, zy - 7, 14, 14);
    }
  });

  if (amIActiveZombieNow()) {
    const myName = getPickedChar()?.name;
    const bleedingZones = new Set();

    play.players.forEach(p => {
      if (!p.alive || (p.hp ?? 15) <= 0 || p.name === myName || infectionState.infectedPool.has(p.name)) return;
      const isCriticalHp = (p.hp ?? 15) <= 4;
      if (isCriticalHp) {
        bleedingZones.add(p.zone);
      }
    });

    bleedingZones.forEach(zid => {
      const z = ISLAND_ZONES.find(x => x.id === zid);
      if (!z || play.banned.includes(z.id)) return;
      const zx = z.x * sx;
      const zy = z.y * sy;

      cx.strokeStyle = '#e05252';
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(zx, zy, 16, 0, Math.PI * 2);
      cx.stroke();

      cx.fillStyle = '#ff6b6b';
      cx.font = 'bold 10px DungGeunMo, monospace';
      cx.textAlign = 'center';
      cx.fillText('피냄새', zx, zy - 12 * sy);
    });
  }

  cx.restore();
};

// =========================================================================
// [버그 수정 #1 & #7] UI 갱신 후킹 — 진영 표시 100% 보장 & 낮 시간대 공격/토벌 버튼 표시
// =========================================================================
const _origRefreshGameUI = refreshGameUI;
refreshGameUI = function () {
  _origRefreshGameUI();
  if (play.gameMode !== 'infection') return;

  const c = getPickedChar();
  const myName = c?.name;
  const isNight = isNightTimeNow();
  const amIActiveZ = amIActiveZombieNow();

  Object.keys(infectionState.weakenedZonesVisitLock).forEach(zid => {
    if (zid !== play.me.zone) {
      delete infectionState.weakenedZonesVisitLock[zid];
    }
  });

  const humanAliveCnt = Math.max(0, play.players.filter(p => p.alive && !infectionState.deadAsZombie.has(p.name) && (p.hp ?? 15) > 0 && !infectionState.infectedPool.has(p.name)).length);
  const aliveZombieCnt = Math.max(0, play.players.filter(p => p.alive && !infectionState.deadAsZombie.has(p.name) && (p.hp ?? 15) > 0 && infectionState.infectedPool.has(p.name)).length);
  const deadZombieCnt = infectionState.slainZombieCount || 0;

  const aliveBanner = document.getElementById('refAliveBanner');
  if (aliveBanner) {
    if (infectionState.myRole === 'infected') {
      aliveBanner.textContent = `생존자 ${humanAliveCnt}명 · 감염자 ${aliveZombieCnt}체 (소멸 ${deadZombieCnt}체)`;
    } else {
      aliveBanner.textContent = `남은 생존자 : ${humanAliveCnt}명`;
    }
  }

  const locTag = document.getElementById('refLocTag');
  const curBarDur = infectionState.barricades[play.me.zone] || 0;
  if (locTag && curBarDur > 0 && !play.actionKind) {
    const zObj = ISLAND_ZONES.find(z => z.id === play.me.zone);
    locTag.textContent = `위치: ${zObj ? zObj.name : play.me.zone} [봉쇄:${curBarDur}]`;
  }

  const hpTxtEl = document.getElementById('refHpTxt');
  const hpBarEl = document.getElementById('refHpBar');
  const hgTxtEl = document.getElementById('refHgTxt');
  const hgBarEl = document.getElementById('refHgBar');

  if (infectionState.myRole === 'infected') {
    const zHungerVal = Math.max(0, Math.min(100, Number(infectionState.zombieHunger ?? 100)));
    play.me.hunger = Math.round(zHungerVal);
    if (hpTxtEl) hpTxtEl.textContent = '변이체';
    if (hpBarEl) {
      hpBarEl.style.width = '100%';
      hpBarEl.style.background = '#5c1919';
    }
    if (hgTxtEl) hgTxtEl.textContent = `${Math.round(zHungerVal)} / 100`;
    if (hgBarEl) {
      hgBarEl.style.width = `${zHungerVal}%`;
      hgBarEl.style.background = '#8b1a1a';
    }
  } else {
    if (hpBarEl) hpBarEl.style.background = '';
    if (hgBarEl) hgBarEl.style.background = '';
  }

  // 진영 배지를 실험체 정보 카드 최상단과 상태 줄에 모두 명시하여 누락 원천 차단
  const gearEl = document.getElementById('refMyGearState');
  if (gearEl) {
    const isInfectedMe = infectionState.myRole === 'infected' || (myName && infectionState.infectedPool.has(myName));
    if (isInfectedMe && infectionState.myRole !== 'infected') {
      infectionState.myRole = 'infected';
    }
    const roleTag = isInfectedMe
      ? (isNight
        ? '<span style="color:#d93838;font-weight:bold;">[감염자 · 야간 각성중]</span>'
        : '<span style="color:#a82424;font-weight:bold;">[보균자 · 주간 위장중]</span>')
      : '<span style="color:#2b579a;font-weight:bold;">[생존자 · 인간]</span>';
    const incTxt = infectionState.myIncubationHours > 0 ? ` · 감염 정착까지 ${infectionState.myIncubationHours}h` : '';
    const barDur = infectionState.barricades[play.me.zone] || 0;
    const barTxt = barDur > 0 ? ` · 구역 봉쇄(${barDur})` : '';
    const guardTxt = guardState.myGuard ? ` · 불침번(${guardState.myGuard})` : '';
    const boundLeft = myName ? (infectionState.boundZombies[myName] || 0) : 0;
    const boundTxt = boundLeft > 0 ? ` · 포박됨(${boundLeft}h)` : '';

    if (amIActiveZ) {
      gearEl.innerHTML = `
        <div>본능: 야간 변이체</div>
        <div>진영: ${roleTag}${boundTxt}</div>`;
    } else {
      const baseHtml = gearEl.innerHTML.replace(/<div[^>]*>진영:[\s\S]*?<\/div>/g, '');
      gearEl.innerHTML = `<div style="margin-bottom:2px;">진영: ${roleTag}${incTxt}${barTxt}${guardTxt}</div>` + baseHtml;
    }
  }

  const btnSleep = document.getElementById('refBtnSleep');
  const btnSuicide = document.getElementById('refBtnSuicide');
  const halfRow = btnSleep ? btnSleep.closest('.ref-act-half-row') : null;
  const actCol = document.getElementById('refActionCol');

  if (actCol) {
    actCol.style.overflowY = 'auto';
    let sabBox = document.getElementById('refZombieDaySabotageBox');
    const isInfectedMe = play.me.alive && !play.finished && infectionState.myRole === 'infected';

    if (isInfectedMe) {
      if (halfRow) halfRow.style.display = 'none';
      const charges = infectionState.trapCharges || 0;
      const prog = infectionState.huntProgressCount || 0;
      const isWeakenLocked = Boolean(infectionState.weakenedZonesVisitLock[play.me.zone]);
      const dayDisAttr = isNight ? 'disabled style="font-size:11px;padding:4px 2px;opacity:0.45;"' : 'style="font-size:11px;padding:4px 2px;"';
      const trapDisAttr = (isNight || charges <= 0) ? 'disabled style="font-size:11px;padding:4px 2px;opacity:0.45;"' : 'style="font-size:11px;padding:4px 2px;"';
      const weakenDisAttr = (isNight || isWeakenLocked) ? 'disabled style="font-size:11px;padding:4px 2px;opacity:0.45;"' : 'style="font-size:11px;padding:4px 2px;"';
      const weakenLabel = isWeakenLocked ? '방벽약화(대기)' : '방벽약화';

      const htmlContent = `
        <button type="button" class="ref-act-btn" ${trapDisAttr} onclick="doZombieDaySabotage('trap')">함정(${charges} · ${prog}/2)</button>
        <button type="button" class="ref-act-btn" ${weakenDisAttr} onclick="doZombieDaySabotage('unlock')">${weakenLabel}</button>
        <button type="button" class="ref-act-btn" ${dayDisAttr} onclick="doZombieDaySabotage('destroy_cure')">단서폐기</button>
        <button type="button" class="ref-act-btn" style="font-size:11px;padding:4px 2px;" onclick="actRefSuicide()">자결</button>
      `;

      if (!sabBox) {
        sabBox = document.createElement('div');
        sabBox.id = 'refZombieDaySabotageBox';
        sabBox.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:4px;flex-shrink:0;';
        sabBox.innerHTML = htmlContent;
        const nearBar = actCol.querySelector('.ref-panel-bar');
        if (nearBar) actCol.insertBefore(sabBox, nearBar);
        else actCol.appendChild(sabBox);
      } else {
        sabBox.innerHTML = htmlContent;
      }
    } else {
      if (halfRow) halfRow.style.display = '';
      if (sabBox) sabBox.remove();
    }
  }

  if (!play.me.alive || play.finished) {
    const btnSearch = document.getElementById('refBtnSearch');
    if (btnSearch) btnSearch.disabled = true;
    if (btnSleep) btnSleep.disabled = true;
    if (btnSuicide) btnSuicide.disabled = true;
    document.querySelectorAll('#refBagList button, #refNearList button, #refAllyMenu button').forEach(b => {
      b.disabled = true;
    });
    return;
  }

  const nearEl = document.getElementById('refNearList');
  if (!nearEl) return;
  const entries = nearEl.querySelectorAll('.ref-near-entry');
  entries.forEach(entry => {
    const nameDiv = entry.querySelector('.ref-near-name');
    if (!nameDiv) return;
    const rawText = nameDiv.textContent || '';
    const matchedPlayer = play.players.find(p => p.alive && !infectionState.deadAsZombie.has(p.name) && p.zone === play.me.zone && rawText.includes(p.name));
    if (!matchedPlayer) return;

    const btns = entry.querySelector('.ref-near-btns');
    const amIInfectedRole = infectionState.myRole === 'infected';
    const targetIsInfectedTeam = infectionState.infectedPool.has(matchedPlayer.name);
    const targetIsActiveZ = isActiveZombieNow(matchedPlayer.name);
    const isRevealedZ = infectionState.revealedInfected.has(matchedPlayer.name);

    if (amIInfectedRole && targetIsInfectedTeam) {
      const boundHrs = infectionState.boundZombies[matchedPlayer.name] || 0;
      const boundBadge = boundHrs > 0 ? ` <span style="background:#5c1919;color:#eae2ce;padding:0 3px;font-size:9px;">포박(${boundHrs}h)</span>` : '';
      const phaseTag = isNight ? '[감염자 · 아군]' : '[보균자 · 아군]';
      nameDiv.innerHTML = `<span style="color:#ff7b7b;font-weight:bold;">${esc(matchedPlayer.name)} ${phaseTag}</span>${boundBadge}`;

      if (btns) {
        btns.innerHTML = `<span style="font-size:10px;color:#ff9e9e;">같은 감염자 진영</span>`;
      }
    } else if (isRevealedZ) {
      // DNA 추출 키트나 이전 교전으로 정체가 발각된 감염자는 밤낮 구분 없이 [감염자] 표시 및 토벌 공격 가능
      const boundHrs = infectionState.boundZombies[matchedPlayer.name] || 0;
      const boundBadge = boundHrs > 0 ? ` <span style="background:#5c1919;color:#eae2ce;padding:0 3px;font-size:9px;">포박(${boundHrs}h)</span>` : '';
      nameDiv.innerHTML = `<span style="color:#ff7b7b;font-weight:bold;">${esc(matchedPlayer.name)} [감염자]</span>${boundBadge}`;

      if (btns) {
        if (!isNight) {
          // 낮 시간대에는 정체 발각 대상에게 즉시 주간 토벌(일반 대결) 버튼 제공
          btns.innerHTML = `<button type="button" class="ref-mini-btn" style="background:#7a1c1c;color:#fff;font-weight:bold;" onclick="startBattleModal('${esc(matchedPlayer.id)}')">정체 발각 토벌 (공격)</button>`;
        } else if (boundHrs > 0 && (canKillZombieWithEquippedWeapon() || getZombieSlayItemInBag())) {
          btns.innerHTML = `<button type="button" class="ref-mini-btn" style="background:#5c1919;color:#fff;" onclick="startBattleModal('${esc(matchedPlayer.id)}')">포박된 좀비 처치</button>`;
        } else if (boundHrs > 0) {
          btns.innerHTML = `<span style="font-size:10px;color:#c7d6f5;">밧줄에 묶여 움직이지 못한다</span>`;
        } else if (targetIsActiveZ) {
          const slayInfo = getZombieSlayItemInBag();
          const quickSlayBtn = slayInfo
            ? `<button type="button" class="ref-mini-btn" style="background:#7a1c1c;color:#fff;" onclick="useBagItem(${slayInfo.idx})">${esc(slayInfo.item.name)} 즉사</button>`
            : '';
          btns.innerHTML = `<button type="button" class="ref-mini-btn" style="background:#5c1919;color:#fff;" onclick="startBattleModal('${esc(matchedPlayer.id)}')">도주 / 대응</button> ${quickSlayBtn}`;
        }
      }
    } else if (amIActiveZ) {
      const cdLeft = Math.max(0, Math.ceil(((infectionState.attackCooldowns[matchedPlayer.name] || 0) - Date.now()) / 1000));
      const isChasePrey = infectionState.chaseTargetName === matchedPlayer.name;
      const chaseBadge = isChasePrey ? ` <span style="background:#8b1a1a;color:#fff;padding:0 3px;font-size:9px;">추격대상</span>` : '';
      if (isChasePrey) {
        nameDiv.innerHTML = `<span style="color:#ffb3b3;font-weight:bold;">${esc(matchedPlayer.name)}</span>${chaseBadge}`;
      }
      if (btns) {
        btns.innerHTML = cdLeft > 0
          ? `<button type="button" class="ref-mini-btn" disabled style="opacity:0.5;">숨 고르기 (${cdLeft}s)</button>`
          : `<button type="button" class="ref-mini-btn" style="background:#5c1919;color:#fff;" onclick="startBattleModal('${esc(matchedPlayer.id)}')">${isChasePrey ? '추격 덮치기' : '덮치기'}</button>`;
      }
    } else if (!isSleepingNow) {
      if (btns && !btns.querySelector('.z-guard-btn')) {
        const gReqBtn = document.createElement('button');
        gReqBtn.type = 'button';
        gReqBtn.className = 'ref-mini-btn z-guard-btn';
        gReqBtn.textContent = guardState.myGuard === matchedPlayer.name ? '불침번 중' : '불침번 부탁';
        gReqBtn.disabled = guardState.myGuard === matchedPlayer.name;
        gReqBtn.onclick = () => requestNonAllyGuard(matchedPlayer.name);
        btns.appendChild(gReqBtn);

        if (isHumanPlayerName(matchedPlayer.name)) {
          const gOfferBtn = document.createElement('button');
          gOfferBtn.type = 'button';
          gOfferBtn.className = 'ref-mini-btn z-guard-btn';
          gOfferBtn.textContent = '불침번 서주기';
          gOfferBtn.onclick = () => offerNonAllyGuard(matchedPlayer.name);
          btns.appendChild(gOfferBtn);
        }
      }
    }
  });
};
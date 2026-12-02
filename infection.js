// =========================================================================
// 제 57 회 감염식 (좀비 생존 · 마피아 심리전 모드) — infection.js
// - 일반 모드(성인식/연인식) 전역 오염 0% (감염식 전용 아이템·로직 완전 격리)
// - MAX_HP(18), 새 무기 피해 공식, 서버 RPC, 경량 Broadcast, 음량/모노 테마 완전 호환
// =========================================================================

const INFECTION_SURVIVOR_ITEMS = [
  { name: '★ 항바이러스제', type: 'antivirus', val: 5, cures: ['감염', '잠복기', '중독'], rare: true, desc: '★ 희귀 · [잠복기/감염] 완치 + HP +5 (후천 감염자는 인간 복귀 가능)' },
  { name: '★ 백신 연구 일지', type: 'vaccine_note', rare: true, desc: '★ 희귀 · 2장 수집 후 연구소/진료소에서 백신 제조 시도 (성공률 70%)' },
  { name: '★ 완성된 백신', type: 'vaccine_cure', rare: true, desc: '★ 희귀 · 선착장/등대에서 사용 시 구조 헬기 호출' },
  { name: '★ DNA 추출 키트', type: 'dna_kit', rare: true, desc: '★ 희귀 · [보건부 전용] 같은 구역 인물의 바이러스 보균 여부 감별' },
  { name: '★ 방호 목보호대', type: 'bite_guard', uses: 1, rare: true, desc: '★ 희귀 · 좀비에게 물릴 위기 시 1회 물림·감염을 완전히 막아내고 파손' },
  { name: '압박 지혈 패드', type: 'heal', val: 6, cures: ['출혈'], rare: false, desc: 'HP +6 · 출혈 즉시 치료' },
  { name: '지혈 스프레이', type: 'heal', val: 4, cures: ['출혈'], rare: false, desc: 'HP +4 · 출혈 치료' },
  { name: '★ 화염병', type: 'molotov', rare: true, desc: '★ 희귀 · 야간 좀비 조우/구역 사용 시 좀비 1~2체 즉시 소각' },
  { name: '★ 수제 소이탄', type: 'incendiary_bomb', rare: true, desc: '★ 희귀 · 현재 구역의 각성 좀비 최대 3체를 한 번에 소각' },
  { name: '★ 열화상 감지기', type: 'zombie_radar', uses: 3, rare: true, desc: '★ 희귀 · 섬 전체의 구역별 각성 좀비 분포 스캔 (3회)' },
  { name: '★ 밧줄', type: 'rope', rare: true, desc: '★ 희귀 · 각성 좀비를 3시간 동안 포박하여 이동·습격 봉쇄' },
  { name: '★ 쇠사슬·자물쇠', type: 'barricade', rare: true, desc: '★ 희귀 · 현재 구역에 바리케이드 설치 (좀비 침입 차단)' }
];

const INFECTION_ZOMBIE_ITEMS = [
  { name: '★ 생체 파동 감지기', type: 'survivor_radar', uses: 3, rare: true, desc: '★ 희귀 · [감염자 전용] 섬 전체의 구역별 생존자 분포 스캔 (3회)' },
  { name: '변이 페로몬 캡슐', type: 'zombie_pheromone', val: 30, rare: false, desc: '[감염자 전용] 사용 시 변이 허기 +30 회복' },
  { name: '부식성 점액병', type: 'zombie_acid', rare: false, desc: '[감염자 전용] 야간에 현재 구역 바리케이드 즉시 파괴' },
  { name: '들짐승의 사체', type: 'zombie_carrion', val: 12, rare: false, desc: '[감염자 전용] 숲속 짐승의 사체 · 변이 허기 +12 회복' },
  { name: '피 묻은 붕대 뭉치', type: 'zombie_carrion', val: 8, rare: false, desc: '[감염자 전용] 핏물이 밴 붕대 · 변이 허기 +8 회복' },
  { name: '부패한 내장 조각', type: 'zombie_carrion', val: 15, rare: false, desc: '[감염자 전용] 썩어가는 조직 · 변이 허기 +15 회복' },
  { name: '응고된 혈액 팩', type: 'zombie_carrion', val: 18, rare: false, desc: '[감염자 전용] 붉게 굳은 혈액 · 변이 허기 +18 회복' }
];

const INFECTION_ZONE_BOOSTS = {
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

const INFECTION_ALL_ITEMS = [...INFECTION_SURVIVOR_ITEMS, ...INFECTION_ZOMBIE_ITEMS];
const INFECTION_CURE_CLUE_TYPES = new Set(['vaccine_note', 'antivirus', 'dna_kit']);
const INFECTION_ZOMBIE_TRASH_TYPES = new Set(['survivor_radar', 'zombie_pheromone', 'zombie_acid', 'zombie_carrion']);
const ANTI_ZOMBIE_WEAPONS = new Set([
  '★ 소방도끼', '★ 일본도 모형', '★ 석궁', '★ 고압 테이저건',
  '곡괭이', '식칼', '낫', '사냥 활', '장도리 망치', '쇠파이프', '★ 전술 단검', '★ 컴포지트 보우'
]);

function findInfectionItemMeta(name) {
  return INFECTION_ALL_ITEMS.find(x => x.name === name)
    || (Array.isArray(LOOT_ITEMS) ? LOOT_ITEMS.find(x => x.name === name) : null);
}

// =========================================================================
// 1. 감염식 전용 효과음 & BGM (기존 음량 슬라이더·음소거 설정 100% 존중)
// =========================================================================
const zSfx = {
  playTone(notes) {
    try {
      if (typeof sfx === 'undefined' || sfx.muted) return;
      const scale = Math.max(0, Number(sfx.volumeScale ?? 1));
      if (scale <= 0) return;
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
        const peak = Math.max(0.002, (vol || 0.14) * scale);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.015);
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
      [115, 72, 'sawtooth', 0.00, 0.22, 0.16],
      [98, 55, 'sawtooth', 0.14, 0.28, 0.18],
      [293.66, 277.18, 'square', 0.05, 0.14, 0.08]
    ]);
  },
  bite() {
    this.playTone([
      [210, 58, 'sawtooth', 0.00, 0.14, 0.18],
      [140, 42, 'square', 0.07, 0.18, 0.16]
    ]);
  },
  mutate() {
    this.playTone([
      [246.94, 185.00, 'sawtooth', 0.00, 0.18, 0.15],
      [185.00, 138.59, 'sawtooth', 0.16, 0.20, 0.16],
      [138.59, 65.41, 'triangle', 0.34, 0.36, 0.18]
    ]);
  },
  barricade() {
    this.playTone([
      [420, 310, 'square', 0.00, 0.07, 0.12],
      [620, 520, 'triangle', 0.08, 0.09, 0.14],
      [840, 780, 'triangle', 0.18, 0.11, 0.12]
    ]);
  },
  barricadeHit() {
    this.playTone([
      [165, 62, 'square', 0.00, 0.16, 0.16],
      [110, 45, 'sawtooth', 0.08, 0.22, 0.14]
    ]);
  },
  guardBlock() {
    this.playTone([
      [330, 520, 'triangle', 0.00, 0.10, 0.15],
      [660, 440, 'square', 0.09, 0.14, 0.13]
    ]);
  },
  cure() {
    this.playTone([
      [523.25, 523.25, 'sine', 0.00, 0.14, 0.13],
      [659.25, 659.25, 'sine', 0.10, 0.14, 0.14],
      [783.99, 1046.50, 'triangle', 0.20, 0.24, 0.15]
    ]);
  }
};

(function registerInfectionBgmOnly() {
  if (typeof bgm === 'undefined' || !bgm.tracks) return;
  bgm.tracks.infection_day = {
    tempo: 540,
    wave: 'triangle',
    vol: 0.092,
    dur: 0.48,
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
    vol: 0.075,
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
})();

// =========================================================================
// 2. 감염식 전용 전역 상태
// =========================================================================
let infectionState = null;
const processedInfEvtIds = new Set();

function resetInfectionState() {
  if (infectionState) {
    if (infectionState.ambientTimer) clearInterval(infectionState.ambientTimer);
    if (infectionState.chaseTimer) clearInterval(infectionState.chaseTimer);
    if (infectionState.pvpWaitTimeout) clearTimeout(infectionState.pvpWaitTimeout);
    if (infectionState.hostSyncTimer) clearInterval(infectionState.hostSyncTimer);
  }
  processedInfEvtIds.clear();
  infectionState = {
    active: typeof play !== 'undefined' && play.gameMode === 'infection',
    firstNightReached: false,
    initialHosts: new Set(),
    infectedPool: new Set(),
    revealedInfected: new Set(),
    fleeingUsers: new Set(),
    deadAsZombie: new Set(),
    slainLoggedNames: new Set(),
    slainZombieCount: 0,
    slainHandled: false,
    destroyedCureCount: 0,
    incubating: {},
    boundZombies: {},
    barricades: {},
    barricadeHitPending: {},
    sabotagedZones: {},
    weakenedZonesVisitLock: {},
    trapCharges: 0,
    huntProgressCount: 0,
    attackCooldowns: {},
    globalHuntCooldownUntil: 0,
    allySuspicionShown: {},
    npcZombieHunger: {},
    lastNightSightings: [],
    myRole: 'survivor',
    myIncubationHours: 0,
    zombieHunger: 100,
    infectedKillCount: 0,
    myZombieSlainCount: 0,
    survivorSlainByName: {},
    infectedHuntByName: {},
    chaseTargetName: null,
    activePvpChase: null,
    ambientTimer: null,
    chaseTimer: null,
    pvpWaitTimeout: null,
    hostSyncTimer: null,
    chaseRemainSec: 6
  };
}
resetInfectionState();

function stopInfectionChaseTimers() {
  if (infectionState.chaseTimer) { clearInterval(infectionState.chaseTimer); infectionState.chaseTimer = null; }
  if (infectionState.pvpWaitTimeout) { clearTimeout(infectionState.pvpWaitTimeout); infectionState.pvpWaitTimeout = null; }
  infectionState.chaseRemainSec = 6;
}

function isInfectionNightNow() {
  const h = Math.floor((play.minutes % 1440) / 60);
  return !(h >= 6 && h < 18);
}

function isActiveZombieNow(name) {
  if (!name || play.gameMode !== 'infection' || !isInfectionNightNow()) return false;
  return infectionState.infectedPool.has(name) && !infectionState.deadAsZombie.has(name);
}

function amIActiveZombieNow() {
  return play.gameMode === 'infection' && infectionState.myRole === 'infected' && isInfectionNightNow() && play.me.alive;
}

function isZombieBound(name) {
  return (infectionState.boundZombies[name] || 0) > 0;
}

function isVirusPositive(name) {
  if (!name) return false;
  if (infectionState.infectedPool.has(name) && !infectionState.deadAsZombie.has(name)) return true;
  if ((infectionState.incubating[name] || 0) > 0) return true;
  const myName = getPickedChar()?.name;
  if (name === myName && (infectionState.myRole === 'infected' || infectionState.myIncubationHours > 0)) return true;
  if (humanStateMap[name]?.isVirusPositive) return true;
  return false;
}

function canKillZombieWithEquippedWeapon() {
  const w = play.me.weapon;
  if (!w || w.name === '맨손') return false;
  return ANTI_ZOMBIE_WEAPONS.has(w.name) || (w.baseAtk ?? w.atk ?? 0) >= 6;
}

function getZombieSlayItemInBag() {
  const idx = (play.me.bag || []).findIndex(it => it && (it.type === 'incendiary_bomb' || it.type === 'molotov'));
  return idx >= 0 ? { item: play.me.bag[idx], idx } : null;
}

function getAliveInfectedCount() {
  return (play.players || []).filter(p =>
    p.alive && (p.hp ?? MAX_HP) > 0 && infectionState.infectedPool.has(p.name) && !infectionState.deadAsZombie.has(p.name)
  ).length;
}

function sendInfectionEvent(payload, persistDb = false) {
  if (play.isSolo || !play.code) return;
  const evtId = `inf_${Date.now()}_${Math.floor(Math.random() * 999999)}`;
  const full = { ...payload, evtId, sender: getPickedChar()?.name || 'SYS' };
  processedInfEvtIds.add(evtId);

  if (typeof activeGameMainChan !== 'undefined' && activeGameMainChan) {
    try {
      activeGameMainChan.send({ type: 'broadcast', event: 'inf_evt', payload: full });
    } catch (e) {}
  }
  if (persistDb) {
    Promise.resolve(
      sb.from('room_messages').insert([{
        room_code: play.code,
        sender: full.sender,
        zone: play.me.zone || 'all',
        msg_type: 'p2p_evt',
        content: JSON.stringify({ ...full, _inf: true })
      }])
    ).catch(() => {});
  }
}

// =========================================================================
// 3. 매치 초기화 훅 (launchPlay에서 오프닝 컷신 직전에 실행됨!)
// =========================================================================
async function onInfectionMatchSetup(code, isHost, c, isSolo, opts = {}) {
  resetInfectionState();
  if (play.gameMode !== 'infection') return;

  infectionState.active = true;
  const myName = c?.name || '실험체';

  if (typeof bgm !== 'undefined' && bgm.enabled) {
    bgm.setMode('infection_day');
    bgm.start('infection_day');
  }

  if (isSolo || isHost) {
    const aliveHumans = (play.players || []).filter(p => !p.is_npc && p.alive);
    const aliveNpcs = (play.players || []).filter(p => p.is_npc && p.alive).sort(() => Math.random() - 0.5);
    const chosenHosts = [];

    if (isSolo) {
      // 솔로 1인: 낮은 확률(28%)로 유저가 최초 숙주, 아니면 전원 NPC 숙주
      if (Math.random() < 0.28) chosenHosts.push(myName);
      aliveNpcs.slice(0, chosenHosts.length ? 2 : 3).forEach(n => chosenHosts.push(n.name));
    } else if (aliveHumans.length <= 2) {
      // 멀티 2인: 1인 솔로처럼 낮은 확률(30%)로 유저 중 1명이 최초 숙주일 수도, 둘 다 생존자일 수도 있음
      if (aliveHumans.length > 0 && Math.random() < 0.30) {
        const randH = aliveHumans[Math.floor(Math.random() * aliveHumans.length)];
        chosenHosts.push(randH.name);
        aliveNpcs.slice(0, 2).forEach(n => chosenHosts.push(n.name));
      } else {
        aliveNpcs.slice(0, 3).forEach(n => chosenHosts.push(n.name));
      }
    } else {
      // 멀티 3인 이상: 유저 중 1명은 무조건 최초 숙주 + NPC 2명
      const randH = aliveHumans[Math.floor(Math.random() * aliveHumans.length)];
      if (randH) chosenHosts.push(randH.name);
      aliveNpcs.slice(0, 2).forEach(n => chosenHosts.push(n.name));
    }

    applyInfectionHosts(chosenHosts, chosenHosts, false);

    if (!isSolo && code) {
      try {
        const { data: rCur } = await sb.from('rooms').select('banned_zones').eq('code', code).maybeSingle();
        const curArr = Array.isArray(rCur?.banned_zones) ? [...rCur.banned_zones] : [];
        const optIdx = curArr.findIndex(x => x && typeof x === 'object' && x.__waitOpt);
        const nextOpt = {
          ...(optIdx >= 0 ? curArr[optIdx] : { __waitOpt: true }),
          gameMode: 'infection',
          infectionHosts: chosenHosts,
          initialHosts: chosenHosts
        };
        if (optIdx >= 0) curArr[optIdx] = nextOpt;
        else curArr.push(nextOpt);
        await sb.from('rooms').update({ banned_zones: curArr }).eq('code', code);
      } catch (e) {}
      sendInfectionEvent({ kind: 'infection_init', hosts: chosenHosts, initialHosts: chosenHosts }, true);
    }
  } else if (!isSolo && code) {
    // 게스트: 오프닝 컷신이 뜨기 전에 rooms.banned_zones에서 확정 숙주 명단 동기화 (최대 2.5초 대기 후 백그라운드 폴링)
    const pullHostsOnce = async () => {
      try {
        const { data: rSync } = await sb.from('rooms').select('banned_zones').eq('code', code).maybeSingle();
        const savedOpt = Array.isArray(rSync?.banned_zones) ? rSync.banned_zones.find(x => x && x.__waitOpt) : null;
        if (savedOpt && Array.isArray(savedOpt.infectionHosts) && savedOpt.infectionHosts.length > 0) {
          applyInfectionHosts(savedOpt.infectionHosts, savedOpt.initialHosts || savedOpt.infectionHosts, false);
          return true;
        }
      } catch (e) {}
      return false;
    };

    let ok = await pullHostsOnce();
    for (let i = 0; !ok && i < 5; i++) {
      await new Promise(r => setTimeout(r, 450));
      ok = await pullHostsOnce();
    }
    if (!ok) {
      let tries = 0;
      infectionState.hostSyncTimer = setInterval(async () => {
        tries++;
        if (play.finished || infectionState.infectedPool.size > 0 || tries > 15) {
          clearInterval(infectionState.hostSyncTimer);
          infectionState.hostSyncTimer = null;
          return;
        }
        const synced = await pullHostsOnce();
        if (synced) {
          clearInterval(infectionState.hostSyncTimer);
          infectionState.hostSyncTimer = null;
        }
      }, 700);
    }
  }

  startInfectionAmbientLoop();
}

function applyInfectionHosts(hostNames, initialList = null, silent = false) {
  if (!Array.isArray(hostNames) || !hostNames.length) return;
  const alreadyHad = infectionState.infectedPool.size > 0;
  const myName = getPickedChar()?.name;

  infectionState.infectedPool = new Set(hostNames);
  if (Array.isArray(initialList) && initialList.length > 0) {
    infectionState.initialHosts = new Set(initialList);
  } else if (infectionState.initialHosts.size === 0) {
    infectionState.initialHosts = new Set(hostNames);
  }

  hostNames.forEach(nm => {
    if (infectionState.npcZombieHunger[nm] === undefined) infectionState.npcZombieHunger[nm] = 90;
  });

  if (myName && infectionState.infectedPool.has(myName)) {
    const wasInf = infectionState.myRole === 'infected';
    infectionState.myRole = 'infected';
    if (!wasInf) {
      infectionState.trapCharges = 1;
      infectionState.huntProgressCount = 0;
      infectionState.zombieHunger = 100;
      removeMyCondition('피로');
      removeMyCondition('굶주림');
      // 낮에는 인간처럼 무기로 싸울 수 있도록 시작 무기 + 기본 손전등은 유지하되, 좀비 전용 유틸 추가 지급
      const starterWepItem = (play.me.bag || []).find(it => it && it.type === 'weapon');
      const flMeta = (Array.isArray(LOOT_ITEMS) && LOOT_ITEMS.find(x => x.name === '손전등'))
        || { name: '손전등', type: 'gear', rare: false, desc: '밤 시간대 탐색 가능 · 야간 시야 확보' };
      play.me.bag = [
        ...(starterWepItem ? [starterWepItem] : []),
        ensureItemUid({ ...flMeta }),
        ensureItemUid({ ...INFECTION_ZOMBIE_ITEMS[0] }),
        ensureItemUid({ ...INFECTION_ZOMBIE_ITEMS[3] }),
        ensureItemUid({ ...INFECTION_ZOMBIE_ITEMS[2] })
      ];
      if (!silent) {
        appendGameLog(`[${fmtClock()}] 【비밀 지령】 당신은 변이 바이러스 [최초 숙주]입니다. 낮에는 인간처럼 위장·무장하며 심리전을 펼치고, 밤(18:00)에 각성하세요.`, true);
      }
    }
  } else {
    infectionState.myRole = 'survivor';
    if (!silent && !alreadyHad) {
      appendGameLog(`[${fmtClock()}] 【감염식 규칙】 낮에는 모두가 인간처럼 위장합니다. 단서를 모아 백신을 만들거나(70%), 밤(18:00)의 습격을 버텨 4일차 18:00까지 생존하세요.`, true);
    }
  }
  refreshGameUI();
  drawIslandMap();
}

// =========================================================================
// 4. 감염식 전용 탐색 드랍 (일반 모드 100% 무영향!)
// =========================================================================
if (typeof pickZoneLootItem === 'function') {
  const _origPickZoneLootItem = pickZoneLootItem;
  pickZoneLootItem = function (zoneId) {
    if (play.gameMode !== 'infection') return _origPickZoneLootItem(zoneId);

    const destroyPenalty = Math.min(0.50, (infectionState.destroyedCureCount || 0) * 0.05);

    if (infectionState.myRole === 'infected') {
      const zPoolNames = [
        '들짐승의 사체', '들짐승의 사체',
        '피 묻은 붕대 뭉치', '피 묻은 붕대 뭉치',
        '부패한 내장 조각', '응고된 혈액 팩',
        '변이 페로몬 캡슐', '부식성 점액병',
        '★ 생체 파동 감지기', '★ 백신 연구 일지', '★ DNA 추출 키트',
        '단검', '쇠파이프', '가위'
      ];
      if (zoneId === 'lab' || zoneId === 'clinic') {
        zPoolNames.push('★ 백신 연구 일지', '★ DNA 추출 키트');
      }
      // 후천 감염자만 항바이러스제 드랍 가능 (최초 숙주에게는 불필요하므로 확률 낮춤)
      const myName = getPickedChar()?.name;
      if (myName && !infectionState.initialHosts.has(myName) && Math.random() < 0.22) {
        zPoolNames.push('★ 항바이러스제');
      }
      const pickNm = zPoolNames[Math.floor(Math.random() * zPoolNames.length)];
      const found = findInfectionItemMeta(pickNm) || INFECTION_ZOMBIE_ITEMS[3];
      return ensureItemUid({ ...found });
    }

    // 생존자 탐색 풀: 기존 구역 풀 + 감염식 생존자 보강 풀 (좀비 전용 아이템 완전 제외)
    const zObj = ISLAND_ZONES.find(x => x.id === zoneId);
    const baseNames = (zObj && Array.isArray(zObj.pool)) ? [...zObj.pool] : [];
    const boostNames = INFECTION_ZONE_BOOSTS[zoneId] || [];
    const combined = [...baseNames, ...boostNames, '빵', '주먹밥', '붕대'];
    const weighted = [];

    combined.forEach(nm => {
      const meta = findInfectionItemMeta(nm);
      if (!meta || INFECTION_ZOMBIE_TRASH_TYPES.has(meta.type) || meta.type === 'escape_part' || meta.type === 'break_ring' || meta.type === 'break_letter') return;
      if (INFECTION_CURE_CLUE_TYPES.has(meta.type) && destroyPenalty > 0 && Math.random() < destroyPenalty) return;
      if (meta.type === 'antivirus' && Math.random() > 0.35) return;

      let w = 4;
      if (meta.type === 'food') w = 9;
      else if (nm === '압박 지혈 패드' || nm === '지혈 스프레이') w = 4;
      else if (meta.type === 'heal') w = 3;
      else if (nm === '★ 백신 연구 일지' && (zoneId === 'lab' || zoneId === 'clinic')) w = 4;
      else if (nm === '★ 방호 목보호대') w = 2;
      else if (meta.rare) w = 1;
      for (let i = 0; i < w; i++) weighted.push(meta);
    });

    if (weighted.length > 0) {
      return ensureItemUid({ ...weighted[Math.floor(Math.random() * weighted.length)] });
    }
    return _origPickZoneLootItem(zoneId);
  };
}

// =========================================================================
// 5. 오프닝 컷신, 마피아 심리전 대화, 구역 폐쇄 보호, 대기실 동기화
// =========================================================================
const _origBuildOpeningCutscenesInf = buildOpeningCutscenes;
buildOpeningCutscenes = function (c) {
  if (play.gameMode !== 'infection') return _origBuildOpeningCutscenesInf(c);
  const bagNamesHtml = (play.me.bag || []).filter(Boolean).map(it => `<strong>[${esc(it.name)}]</strong>`).join(', ') || '<strong>[기본 보급품]</strong>';
  const visual = `<div style="font-size:26px;letter-spacing:5px;">第 57 回 · 感染式</div><div style="font-size:12px;opacity:0.85;margin-top:6px;">— 밤에만 깨어나는 그림자 —</div>`;
  const isHostMe = infectionState.myRole === 'infected';

  return [
    { visual, text: `목걸이에서 낮고 불길한 경고음이 울린다. 섬 전체에 <strong>야행성 변이 바이러스</strong>가 살포되었다.` },
    {
      visual,
      text: isHostMe
        ? `혈관 속에서 차가운 변이가 꿈틀거린다. <strong>당신은 최초 숙주(보균자)다.</strong> 낮에는 인간처럼 위장·무장하며 심리전과 비밀 공작을 펼치고, 밤(18:00)이 되면 각성해 사냥하라.`
        : `낮에는 감염자조차 평범한 인간처럼 보인다. <strong>해가 지는 18:00에 감염자가 각성한다.</strong> 단서를 모아 백신을 완성하거나 4일차 저녁(18:00)까지 버텨라.`
    },
    { visual, text: `가방을 확인하니 ${bagNamesHtml}이(가) 들어 있었다.` }
  ];
};

function scheduleBarricadeWear(zoneId, attackerLabel = '감염자') {
  if (!zoneId || (infectionState.barricades[zoneId] || 0) <= 0) return;
  if (infectionState.barricadeHitPending[zoneId]) return;
  infectionState.barricadeHitPending[zoneId] = true;
  const zName = ISLAND_ZONES.find(z => z.id === zoneId)?.name || zoneId;
  if (zoneId === play.me.zone) {
    zSfx.barricadeHit();
    appendGameLog(`[${fmtClock()}] 【바리케이드 방어】 ${attackerLabel}이(가) [${zName}] 바리케이드에 막혀 진입하지 못했다! (잠시 후 내구도 감소)`, true);
  }
  setTimeout(async () => {
    infectionState.barricadeHitPending[zoneId] = false;
    if (play.finished || !infectionState.active) return;
    if ((infectionState.barricades[zoneId] || 0) <= 0) return;
    infectionState.barricades[zoneId]--;
    const bLeft = infectionState.barricades[zoneId];
    const bMsg = bLeft <= 0
      ? `[바리케이드 파괴] [${zName}]의 바리케이드가 충격으로 무너졌다!`
      : `[바리케이드 손상] [${zName}]의 바리케이드 내구도가 깎였다. (남은 내구 ${bLeft})`;
    if (zoneId === play.me.zone || bLeft <= 0) {
      zSfx.barricadeHit();
      await appendGameLog(`[${fmtClock()}] ${bMsg}`, true);
    }
    sendInfectionEvent({ kind: 'barricade_sync', zoneId, left: bLeft, destroyed: bLeft <= 0, logMsg: bMsg }, false);
    drawIslandMap();
    refreshGameUI();
  }, 4000);
}

if (typeof startMoveToZone === 'function') {
  const _origStartMoveInf = startMoveToZone;
  startMoveToZone = async function (nearest, skipGroupCheck = false, overrideSecs = null) {
    if (play.gameMode === 'infection' && nearest && amIActiveZombieNow() && (infectionState.barricades[nearest.id] || 0) > 0) {
      const zName = nearest.name || nearest.id;
      zSfx.barricadeHit();
      await appendGameLog(`[${fmtClock()}] 【진입 불가】 [${zName}] 출입구가 바리케이드로 봉쇄되어 밤에는 들어갈 수 없다! 강하게 두드려 내구를 약화시킨다…`, true);
      scheduleBarricadeWear(nearest.id, getPickedChar()?.name || '감염자');
      refreshGameUI();
      return;
    }
    return _origStartMoveInf(nearest, skipGroupCheck, overrideSecs);
  };
}

const INFECTION_NPC_LINES = {
  survivorDay: [
    '어젯밤 어둠 속에서 기괴한 숨소리를 들었어… 다들 아무렇지 않은 척하는 게 더 무섭네.',
    '연구소랑 진료소에 백신 연구 일지가 남아 있대. 밤이 오기 전에 꼭 챙겨야 해.',
    '잠깐, 너 어젯밤엔 어느 구역에 있었어? 괜히 의심하는 건 아니지만 서로 알리바이는 알아둬야지.',
    '밤에 혼자 잠들면 끝장이야. 불침번 없이는 절대 눈 붙이지 마.',
    '보건부라면 DNA 추출 키트로 혈액 검사를 할 수 있다더군. 누가 거짓말하는지 밝혀내야 해.',
    '괜히 아무나 의심해서 낮에 싸움 붙였다가 무고한 사람만 잃으면 감염자 좋은 일만 시키는 거야.'
  ],
  infectedDisguiseDay: [
    '난 밤새 문 걸어 잠그고 숨어 있었어. 오히려 네가 너무 여유로워 보이는데?',
    '연구소 쪽엔 이미 물건이 다 털렸다는 소문이 돌던데, 굳이 거기까지 갈 필요 있을까?',
    '바리케이드 쳐 봐야 어차피 밤엔 뚫려. 차라리 흩어져 있는 게 낫지 않아?',
    '정말 우리 중에 감염자가 있긴 한 거야? 다들 너무 예민해져서 서로 몰아가는 거 아니야?'
  ],
  incubatingDay: [
    '으… 머리가 깨질 듯이 아프고 식은땀이 멈추질 않아… 감기겠지?',
    '이상하게 자꾸 갈증이 나고… 옆 사람 맥박 소리가 너무 크게 들려… 가까이 오지 마.',
    '해가 지는 게 무서워… 몸이 내 것이 아닌 것처럼 뜨거워지고 있어…'
  ],
  survivorNightPanic: [
    '저 눈빛 봐! 사람이 아니야, 도망쳐!',
    '살려줘! 여기 감염자가 나타났어!',
    '문밖에서 긁는 소리가 들려! 누가 바리케이드 좀 막아줘!'
  ],
  zombieNightGrowl: [
    '…배고파… 따뜻한 피 냄새가 나…',
    '어디로 도망치려고… 똑같이 만들어 줄게…',
    '크르륵… 숨을 곳은 없어…'
  ]
};

if (typeof talkNearNpc === 'function') {
  const _origTalkNearNpcInf = talkNearNpc;
  talkNearNpc = async function (npcName) {
    if (play.gameMode !== 'infection') return _origTalkNearNpcInf(npcName);
    if (!play.me.alive || play.finished || isSleepingNow || isHumanPlayerName(npcName)) return;

    const now = Date.now();
    const until = npcTalkCooldownMap[npcName] || 0;
    if (now < until) {
      const leftSec = Math.ceil((until - now) / 1000);
      await appendGameLog(`[${fmtClock()}] ${npcName}과(와)는 잠시 숨을 고른 뒤 대화할 수 있다. (${leftSec}초 대기)`, true);
      return;
    }
    npcTalkCooldownMap[npcName] = now + 4000;

    const isNight = isInfectionNightNow();
    const isZ = infectionState.infectedPool.has(npcName) && !infectionState.deadAsZombie.has(npcName);
    const isInc = (infectionState.incubating[npcName] || 0) > 0;

    let pool = INFECTION_NPC_LINES.survivorDay;
    if (isNight && isZ) pool = INFECTION_NPC_LINES.zombieNightGrowl;
    else if (isNight) pool = INFECTION_NPC_LINES.survivorNightPanic;
    else if (isZ) pool = INFECTION_NPC_LINES.infectedDisguiseDay;
    else if (isInc) pool = INFECTION_NPC_LINES.incubatingDay;

    let line = pool[Math.floor(Math.random() * pool.length)];

    // 마피아 심리전: 낮 시간대 비감염 NPC가 전날 밤 목격담이나 의심 단서를 흘림
    if (!isNight && !isZ && !isInc && Math.random() < 0.48) {
      const sightings = infectionState.lastNightSightings || [];
      if (sightings.length > 0 && Math.random() < 0.60) {
        const s = sightings[Math.floor(Math.random() * sightings.length)];
        line += ` (속삭임: ${s})`;
      } else {
        const activeZ = play.players.filter(p => p.alive && infectionState.infectedPool.has(p.name) && !infectionState.deadAsZombie.has(p.name));
        if (activeZ.length > 0 && Math.random() < 0.50) {
          const sampleZ = activeZ[Math.floor(Math.random() * activeZ.length)];
          const zName = ISLAND_ZONES.find(z => z.id === sampleZ.zone)?.name || '섬 어딘가';
          line += ` (속삭임: 방금 [${zName}] 쪽에서 수상한 인기척을 봤다는 얘기가 있어…)`;
        } else {
          const cureZone = Math.random() < 0.5 ? '연구소' : '진료소';
          line += ` (속삭임: [${cureZone}]에 백신 일지가 남아 있을 확률이 높대.)`;
        }
      }
    }

    const res = gainAffinityPoints(npcName, 3);
    play.socialCount = (play.socialCount || 0) + 1;
    await pushDialogueToChat(`${npcName} (${renderHearts(res.hearts)})`, line, { zone: play.me.zone, broadcast: true });
    refreshGameUI();
  };
}

if (typeof triggerZoneClosure === 'function') {
  const _origTriggerZoneClosureInf = triggerZoneClosure;
  triggerZoneClosure = async function () {
    if (play.gameMode === 'infection') {
      const openEsc = ['pier', 'lighthouse'].filter(id => !play.banned.includes(id));
      const openLab = ['lab', 'clinic'].filter(id => !play.banned.includes(id));
      const protect = new Set();
      if (openEsc.length === 1) protect.add(openEsc[0]);
      if (openLab.length === 1) protect.add(openLab[0]);
      if (play.nextBanned.length) play.nextBanned = play.nextBanned.filter(id => !protect.has(id));
    }
    await _origTriggerZoneClosureInf();
  };
}

if (typeof openProvokeModal === 'function') {
  const _origOpenProvokeInf = openProvokeModal;
  openProvokeModal = function (targetId) {
    if (play.gameMode === 'infection') return;
    _origOpenProvokeInf(targetId);
  };
}

if (typeof triggerSuddenEncounterEvent === 'function') {
  const _origSuddenEncInf = triggerSuddenEncounterEvent;
  triggerSuddenEncounterEvent = function (hereOthers) {
    if (play.gameMode === 'infection') return;
    _origSuddenEncInf(hereOthers);
  };
}

// =========================================================================
// 6. 감염자 자결 & 탐색 함정 & 비동료 불침번
// =========================================================================
if (typeof actRefSuicide === 'function') {
  const _origActRefSuicideInf = actRefSuicide;
  actRefSuicide = async function () {
    if (play.gameMode === 'infection' && infectionState.myRole === 'infected') {
      if (!play.me.alive || play.finished) return;
      openConfirmModal('감염체 자결 확인', '변이된 육체를 스스로 붕괴시켜 소멸하시겠습니까?', '예, 소멸한다', '아니오', async () => {
        const cause = '변이 본능을 거부하고 스스로 자결(소멸)';
        play.deathReason = cause;
        await handleMeDead(cause);
      });
      return;
    }
    await _origActRefSuicideInf();
  };
}

if (typeof actRefSearch === 'function') {
  const _origActRefSearchInf = actRefSearch;
  actRefSearch = async function () {
    if (play.gameMode === 'infection' && play.me.alive && !play.finished && play.actionSec <= 0 && !isSleepingNow) {
      const zId = play.me.zone;
      if (infectionState.myRole !== 'infected' && infectionState.sabotagedZones[zId]) {
        const setter = infectionState.sabotagedZones[zId];
        delete infectionState.sabotagedZones[zId];
        sfx.hurt();
        addMyCondition('출혈');
        play.me.hp = Math.max(1, play.me.hp - 2);
        if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
        await appendGameLog(`[${fmtClock()}] [보급품 함정] 누군가 몰래 훼손해 둔 상자에 손을 베였다! (HP -2 · 출혈 발생)`, true);
        sendInfectionEvent({ kind: 'sabotage_triggered', zoneId: zId, setter }, false);
        await broadcastMyStateSync();
        refreshGameUI();
        return;
      }
      // 감염자는 밤에도 손전등 없이 탐색 가능
      if (infectionState.myRole === 'infected' && isInfectionNightNow() && !play.me.bag.some(it => it && it.name === '손전등')) {
        const dummy = ensureItemUid({ name: '손전등', type: 'gear', _tempNightVision: true });
        play.me.bag.push(dummy);
        await _origActRefSearchInf();
        play.me.bag = play.me.bag.filter(it => !it._tempNightVision);
        return;
      }
    }
    await _origActRefSearchInf();
  };
}

function hasActiveNightGuardInZone(zoneId, sleeperName) {
  if (guardState.myGuard) {
    const gRow = play.players.find(p => p.alive && p.name === guardState.myGuard && p.zone === zoneId && !infectionState.infectedPool.has(p.name));
    if (gRow) return gRow.name;
  }
  const sameZone = play.players.filter(p =>
    p.alive && p.zone === zoneId && p.name !== sleeperName && !infectionState.infectedPool.has(p.name)
  );
  for (const s of sameZone) {
    if (!s.is_npc && humanStateMap[s.name]?.guardingFor === sleeperName) return s.name;
    if (s.is_npc && getAffinity(s.name) >= 2 && !getNpcState(s.name)?.sleeping && Math.random() < 0.45) return s.name;
  }
  return null;
}

async function requestNonAllyGuard(targetName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  if (isHumanPlayerName(targetName)) {
    guardState.myGuard = targetName;
    if (!play.isSolo && play.code) {
      await sb.from('room_messages').insert([{
        room_code: play.code, sender: c?.name || '유저', zone: play.me.zone, msg_type: 'p2p_evt',
        content: JSON.stringify({ kind: 'watch', to: targetName, isLover: false })
      }]);
    }
    await appendGameLog(`[${fmtClock()}] 같은 구역의 [${targetName}]에게 불침번을 부탁했다.`, true);
  } else {
    const aff = getAffinity(targetName);
    const acceptProb = aff >= 2 ? 0.90 : (aff === 1 ? 0.15 : 0.0);
    if (Math.random() < acceptProb) {
      guardState.myGuard = targetName;
      const nSt = getNpcState(targetName);
      if (nSt) nSt.sleeping = false;
      watchOvernight = true;
      gainAffinityPoints(targetName, 3);
      await appendGameLog(`[${fmtClock()}] [${targetName}]이(가) 불침번을 수락했다. (호감도 ${renderHearts(aff)})`, true);
      await pushDialogueToChat(targetName, '알겠어, 네가 자는 동안 내가 주변 경계를 서 줄게.', { zone: play.me.zone, broadcast: true });
    } else {
      await appendGameLog(`[${fmtClock()}] [${targetName}]이(가) 불침번을 거절했다. (호감도 ♥2 이상 권장 · 현재 ${renderHearts(aff)})`, true);
      await pushDialogueToChat(targetName, '미안하지만 아직 남의 잠자리까지 지켜줄 여유는 없어.', { zone: play.me.zone, broadcast: true });
    }
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

async function offerNonAllyGuard(targetName) {
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  guardState.guardingFor = targetName;
  if (isHumanPlayerName(targetName) && !play.isSolo && play.code) {
    await sb.from('room_messages').insert([{
      room_code: play.code, sender: c?.name || '유저', zone: play.me.zone, msg_type: 'p2p_evt',
      content: JSON.stringify({ kind: 'guard_for_ally', to: targetName, isLover: false })
    }]);
  }
  await appendGameLog(`[${fmtClock()}] [${targetName}]의 곁에서 불침번을 서주기로 했다.`, true);
  await broadcastMyStateSync();
  refreshGameUI();
}

// =========================================================================
// 7. 감염자 낮 비밀 공작 3종
// =========================================================================
async function doZombieDaySabotage(kind) {
  if (play.gameMode !== 'infection' || infectionState.myRole !== 'infected' || isInfectionNightNow()) return;
  if (!play.me.alive || play.finished || isSleepingNow) return;
  const c = getPickedChar();
  const zId = play.me.zone;
  const zName = ISLAND_ZONES.find(z => z.id === zId)?.name || zId;

  if (kind === 'trap') {
    if ((infectionState.trapCharges || 0) <= 0) {
      await appendGameLog(`[${fmtClock()}] 보급품 함정 충전이 없습니다. 야간 사냥 2회당 1회 충전됩니다. (${infectionState.huntProgressCount || 0}/2)`, true);
      return;
    }
    if (infectionState.sabotagedZones[zId]) {
      await appendGameLog(`[${fmtClock()}] 이미 [${zName}]에 보급품 함정이 설치되어 있습니다.`, true);
      return;
    }
    infectionState.trapCharges--;
    infectionState.sabotagedZones[zId] = c?.name || '보균자';
    sendInfectionEvent({ kind: 'sabotage_set', zoneId: zId, setter: c?.name || '보균자' }, false);
    await appendGameLog(`[${fmtClock()}] [비밀 공작] [${zName}] 보급 상자에 오염 함정을 심었다. (남은 함정 ${infectionState.trapCharges}회)`, true);
  } else if (kind === 'unlock') {
    const curDur = infectionState.barricades[zId] || 0;
    if (curDur <= 0) {
      await appendGameLog(`[${fmtClock()}] 현재 구역에 약화시킬 바리케이드가 없습니다.`, true);
      return;
    }
    if (infectionState.weakenedZonesVisitLock[zId]) {
      await appendGameLog(`[${fmtClock()}] 이미 이 구역 바리케이드를 손상시켰습니다. 이동 후 재방문 시 다시 사용 가능합니다.`, true);
      return;
    }
    infectionState.weakenedZonesVisitLock[zId] = true;
    const nextDur = Math.max(0, curDur - 1);
    infectionState.barricades[zId] = nextDur;
    zSfx.barricadeHit();
    const msg = nextDur === 0 ? `[바리케이드 파괴] [${zName}]의 바리케이드가 부서졌다.` : '';
    sendInfectionEvent({ kind: 'barricade_sync', zoneId: zId, left: nextDur, destroyed: nextDur === 0, logMsg: msg }, false);
    await appendGameLog(`[${fmtClock()}] ${msg || `[비밀 공작] [${zName}]의 바리케이드를 몰래 훼손했다. (남은 내구 ${nextDur})`}`, true);
    drawIslandMap();
  } else if (kind === 'destroy_cure') {
    const idx = play.me.bag.findIndex(it => it && (it.type === 'vaccine_note' || it.type === 'antivirus' || it.type === 'vaccine_cure' || it.type === 'dna_kit'));
    if (idx < 0) {
      await appendGameLog(`[${fmtClock()}] 가방에 폐기할 백신 단서나 치료·검사 키트가 없습니다.`, true);
      return;
    }
    const removed = play.me.bag.splice(idx, 1)[0];
    infectionState.destroyedCureCount = Math.min(10, (infectionState.destroyedCureCount || 0) + 1);
    sendInfectionEvent({ kind: 'cure_clue_destroyed', count: infectionState.destroyedCureCount }, false);
    await appendGameLog(`[${fmtClock()}] [증거 인멸] '${removed.name}'을(를) 폐기했다. (섬 전체 단서 출현율 -${infectionState.destroyedCureCount * 5}%)`, true);
  }
  refreshGameUI();
}

// =========================================================================
// 8. NPC 야간 행동 루프 (10초 주기 · 완만한 감염 템포 · 물려야만 감염)
// =========================================================================
let _infAmbientBusy = false;

function startInfectionAmbientLoop() {
  if (infectionState.ambientTimer) clearInterval(infectionState.ambientTimer);
  infectionState.ambientTimer = setInterval(async () => {
    if (!infectionState.active || play.finished || play.paused || _infAmbientBusy) {
      if (play.finished && infectionState.ambientTimer) {
        clearInterval(infectionState.ambientTimer);
        infectionState.ambientTimer = null;
      }
      return;
    }
    _infAmbientBusy = true;
    try {
      const isNight = isInfectionNightNow();
      const myName = getPickedChar()?.name;

      if (play.host) {
        const aliveNpcs = play.players.filter(p => p.is_npc && p.alive);
        const humanNpcs = aliveNpcs.filter(p => !infectionState.infectedPool.has(p.name));
        const aliveSurvivorsAll = play.players.filter(p => p.alive && !infectionState.infectedPool.has(p.name));
        const humanCnt = play.players.filter(p => !p.is_npc && p.alive).length;
        const isMulti = !play.isSolo && humanCnt >= 2;
        const dbUpdates = [];

        // 생존자 NPC 바리케이드 구축
        const barCount = Object.values(infectionState.barricades).filter(v => v > 0).length;
        if (humanNpcs.length > 0 && barCount < 5 && Math.random() < (isNight ? 0.10 : 0.05)) {
          const builder = humanNpcs[Math.floor(Math.random() * humanNpcs.length)];
          if (builder.zone && !play.banned.includes(builder.zone) && (infectionState.barricades[builder.zone] || 0) === 0) {
            const dur = builder.club === '요리부' ? 3 : 2;
            infectionState.barricades[builder.zone] = dur;
            const zName = ISLAND_ZONES.find(z => z.id === builder.zone)?.name || builder.zone;
            const bMsg = `[바리케이드 구축] 누군가 [${zName}] 출입구를 단단히 봉쇄했다.`;
            if (builder.zone === play.me.zone) zSfx.barricade();
            await appendGameLog(`[${fmtClock()}] ${bMsg}`, true);
            sendInfectionEvent({ kind: 'barricade_sync', zoneId: builder.zone, left: dur, destroyed: false, logMsg: bMsg }, false);
            drawIslandMap();
          }
        }

        // 야간 좀비 NPC 이동 & 완만한 물기 판정
        if (isNight) {
          const zombieNpcs = aliveNpcs.filter(p => isActiveZombieNow(p.name) && !isZombieBound(p.name));
          const moveProb = isMulti ? 0.18 : 0.30;
          const biteProb = isMulti ? 0.05 : 0.09;

          for (const zNpc of zombieNpcs) {
            const zSt = getNpcState(zNpc.name);
            const curH = infectionState.npcZombieHunger[zNpc.name] ?? 80;
            if (zSt && curH <= 55) {
              const cIdx = zSt.bag.findIndex(i => i && (i.type === 'zombie_carrion' || i.type === 'zombie_pheromone'));
              if (cIdx >= 0) {
                const eaten = zSt.bag.splice(cIdx, 1)[0];
                infectionState.npcZombieHunger[zNpc.name] = Math.min(100, curH + (eaten.val || 12));
              }
            }

            const preys = humanNpcs.filter(h => h.alive && h.zone === zNpc.zone && !infectionState.incubating[h.name]);
            if (preys.length > 0 && Math.random() < biteProb) {
              const prey = preys[Math.floor(Math.random() * preys.length)];
              const preyMeta = NPC_ROSTER.find(n => n.name === prey.name);
              const escProb = preyMeta?.club === '육상부' ? 0.65 : 0.48;
              const zName = ISLAND_ZONES.find(z => z.id === zNpc.zone)?.name || zNpc.zone;

              if (Math.random() < escProb) {
                const curZ = ISLAND_ZONES.find(z => z.id === prey.zone);
                const edges = (curZ?.edges || []).filter(id => !play.banned.includes(id));
                if (edges.length > 0) {
                  const escId = edges[Math.floor(Math.random() * edges.length)];
                  prey.zone = escId;
                  prey.hp = Math.max(1, (prey.hp ?? MAX_HP) - 2);
                  dbUpdates.push(sb.from('room_players').update({ zone: escId, hp: prey.hp }).eq('id', prey.id));
                  if (infectionState.lastNightSightings.length < 6) {
                    infectionState.lastNightSightings.push(`어젯밤 [${zName}]에서 누군가 필사적으로 도망치는 걸 봤어.`);
                  }
                }
              } else {
                const hasAntiWep = preyMeta && ANTI_ZOMBIE_WEAPONS.has(preyMeta.weapon);
                if (hasAntiWep && Math.random() < 0.08) {
                  await killZombiePermanent(zNpc.id, zNpc.name, `${prey.name}의 반격`);
                } else {
                  infectionState.incubating[prey.name] = 4;
                  infectionState.npcZombieHunger[zNpc.name] = Math.min(100, (infectionState.npcZombieHunger[zNpc.name] ?? 80) + 35);
                  prey.hp = Math.max(1, (prey.hp ?? MAX_HP) - 2);
                  dbUpdates.push(sb.from('room_players').update({ hp: prey.hp }).eq('id', prey.id));
                  if (infectionState.lastNightSightings.length < 6) {
                    infectionState.lastNightSightings.push(`어젯밤 [${zName}] 쪽에서 비명 소리가 들렸어… [${zNpc.name}] 근처가 수상했지.`);
                  }
                  if (prey.zone === play.me.zone && play.me.alive) {
                    const panic = INFECTION_NPC_LINES.survivorNightPanic[Math.floor(Math.random() * INFECTION_NPC_LINES.survivorNightPanic.length)];
                    await pushDialogueToChat(prey.name, panic, { zone: prey.zone, broadcast: false });
                  }
                }
              }
              continue;
            }

            if (Math.random() > moveProb) continue;
            const curZ = ISLAND_ZONES.find(z => z.id === zNpc.zone);
            const openEdges = (curZ?.edges || []).filter(eid => !play.banned.includes(eid));
            if (!openEdges.length) continue;

            const preyEdges = openEdges.filter(eid => aliveSurvivorsAll.some(h => h.zone === eid));
            const nextZoneId = preyEdges.length
              ? preyEdges[Math.floor(Math.random() * preyEdges.length)]
              : openEdges[Math.floor(Math.random() * openEdges.length)];

            if ((infectionState.barricades[nextZoneId] || 0) > 0) {
              scheduleBarricadeWear(nextZoneId, zNpc.name);
              continue;
            }

            zNpc.zone = nextZoneId;
            if (!play.isSolo) dbUpdates.push(sb.from('room_players').update({ zone: nextZoneId }).eq('id', zNpc.id));
          }
        }
        if (!play.isSolo && dbUpdates.length) await Promise.allSettled(dbUpdates);
      }

      // 생존자 유저 야간 습격 체크 (물려야만 감염 · 불침번 없는 수면 시 85% 즉시 감염)
      if (play.me.alive && infectionState.myRole !== 'infected' && !modalState.mode && isNight) {
        const localZombies = play.players.filter(p =>
          p.alive && p.is_npc && p.zone === play.me.zone && isActiveZombieNow(p.name) && !isZombieBound(p.name)
        );
        if (localZombies.length > 0) {
          const hasBar = (infectionState.barricades[play.me.zone] || 0) > 0;
          const ambushProb = hasBar ? 0.08 : 0.20;
          if (Math.random() < ambushProb) {
            const att = localZombies[Math.floor(Math.random() * localZombies.length)];
            if (isSleepingNow) {
              await handleSleepAmbushAgainstMe(att.name);
            } else {
              await openNpcZombieChaseModal(att);
            }
          }
        }
      }

      refreshGameUI();
    } catch (infLoopErr) {
      console.error('[infAmbient]', infLoopErr);
    } finally {
      _infAmbientBusy = false;
    }
  }, 10000);
}

// 수면 중 습격: 불침번 있으면 추격전(도주 기회), 불침번 없으면 85% 즉시 감염!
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
    await appendGameLog(`[${fmtClock()}] 【불침번 경고】 잠든 사이 감염자 [${zombieName}]이(가) 덮쳤으나, 불침번 [${guardName}]이(가) 깨워 대응할 틈을 벌었다!`, true);
    if (!play.isSolo && play.code && isHumanPlayerName(guardName)) {
      await sb.from('room_messages').insert([{
        room_code: play.code,
        sender: myName,
        zone: play.me.zone,
        msg_type: 'p2p_evt',
        content: JSON.stringify({
          kind: 'guard_repelled',
          to: guardName,
          sleeper: myName,
          raider: zombieName,
          isInfection: true
        })
      }]);
    }
    const zRow = play.players.find(p => p.name === zombieName && p.alive);
    if (zRow) await openNpcZombieChaseModal(zRow);
    return;
  }

  // 방호 목보호대가 있으면 수면 중 물림도 1회 방어!
  const guardIdx = play.me.bag.findIndex(it => it && it.type === 'bite_guard');
  if (guardIdx >= 0) {
    const gItem = play.me.bag.splice(guardIdx, 1)[0];
    zSfx.guardBlock();
    await appendGameLog(`[${fmtClock()}] 【수면 방어】 잠든 사이 [${zombieName}]에게 습격당했으나 [${gItem.name}]가 물림을 막아내고 파손되었다!`, true);
    await broadcastMyStateSync();
    refreshGameUI();
    return;
  }

  zSfx.bite();
  if (Math.random() < 0.85) {
    await appendGameLog(`[${fmtClock()}] 【수면 습격】 불침번 없이 잠든 사이 감염자 [${zombieName}]에게 목덜미를 깊게 물려 즉시 감염되었다!`, true);
    await completeMyInfectionConversion(`수면 중 [${zombieName}]에게 물려 즉시 감염`);
  } else {
    await appendGameLog(`[${fmtClock()}] 【수면 기습】 인기척에 간신히 눈을 떴다! 급히 도주 경로를 찾는다!`, true);
    const zRow = play.players.find(p => p.name === zombieName && p.alive);
    if (zRow) await openNpcZombieChaseModal(zRow);
  }
}

// =========================================================================
// 9. 매 시간 경과 처리 (현실화된 좀비 허기, 잠복기, 낮/밤 전환, 4일차 구조선 승리)
// =========================================================================
if (typeof applyHourlyConditions === 'function') {
  const _origApplyHourlyInf = applyHourlyConditions;
  applyHourlyConditions = async function () {
    if (play.gameMode === 'infection' && infectionState.myRole === 'infected') {
      const savedH = play.me.hunger;
      await _origApplyHourlyInf();
      play.me.hunger = savedH;
      removeMyCondition('피로');
      removeMyCondition('굶주림');
    } else {
      await _origApplyHourlyInf();
    }

    if (!infectionState.active || play.finished) return;

    const h = Math.floor((play.minutes % 1440) / 60);
    const isNight = isInfectionNightNow();
    const myName = getPickedChar()?.name;
    const c = getPickedChar();

    for (const zName of Object.keys(infectionState.boundZombies)) {
      if (infectionState.boundZombies[zName] > 0) {
        infectionState.boundZombies[zName]--;
        if (infectionState.boundZombies[zName] <= 0) {
          delete infectionState.boundZombies[zName];
          const zRow = play.players.find(p => p.name === zName && p.alive);
          if (zRow && zRow.zone === play.me.zone && isNight) {
            await appendGameLog(`[${fmtClock()}] 포박되어 있던 감염자 [${zName}]이(가) 밧줄을 끊고 풀려났다.`, true);
          }
        }
      }
    }

    // 4일차 18:00 구조선 도착 승리 (최다 토벌 생존자만 1위 MVP · 나머지는 생존 승리)
    if (play.day >= 4 && h >= 18 && !endgameTriggered) {
      endgameTriggered = true;
      const amIInf = infectionState.myRole === 'infected';
      const isMvp = !amIInf && amIInfectionMvp('surv_end');
      const finalRank = isMvp ? 1 : 2;
      const winTag = amIInf
        ? '제한 시간 초과 — 생존자 구조선 귀환 (감염자 패배)'
        : (isMvp ? '최다 감염체 토벌 1위(MVP) · 4일차 구조선 귀환 승리' : '4일차 저녁(18:00) 생존 및 구조선 귀환 승리');
      startCutscene([
        { visual: `<div style="font-size:20px;">【 4일차 18:00 · 격리 해제 구조선 도착 】</div>`, text: `황혼의 안개를 가르는 뱃고동 소리와 함께 섬 외곽에 구조 함정이 접안했다.` },
        { visual: `<div style="font-size:20px;font-weight:bold;">${esc(amIInf ? '생존자 귀환 성공' : winTag)}</div>`, text: `끝까지 바이러스의 공포를 이겨낸 생존자들이 구조선에 올랐다. 제 57회 감염식이 종료된다.` }
      ], async () => {
        play.deathReason = winTag;
        play.deathRank = finalRank;
        await recordCharResult(finalRank, !amIInf);
        await finishAndCleanupRoom('감염식 시간 종료', play.deathReason, finalRank, true);
      }, '第 57 回 · 歸還 終幕');
      return;
    }

    // 밤(18:00) 각성
    if (isNight && h === 18) {
      if (typeof bgm !== 'undefined' && bgm.enabled) bgm.setMode('infection_night');
      infectionState.lastNightSightings = [];
      if (!infectionState.firstNightReached) {
        infectionState.firstNightReached = true;
        sfx.deathAlert();
        setMarqueeAlert('【야간 경보】 해가 졌습니다. 숨어 있던 감염자들이 각성합니다.');
        await appendGameLog(`[${fmtClock()}] 【야간 경보】 어둠이 내려 감염자들의 본능이 깨어납니다.`, true);
      }
      if (infectionState.myRole === 'infected' && play.me.alive) {
        if ((play.me.allies || []).length > 0) {
          const oldAlly = play.me.allies[0];
          play.me.allies = [];
          play.me.selectedAlly = null;
          closeAllyMenu();
          await appendGameLog(`[${fmtClock()}] 야간 각성과 함께 '${oldAlly}'와의 동맹이 끊어졌다.`, true);
        }
        await appendGameLog(`[${fmtClock()}] [야간 각성] 좀비 본능이 깨어났습니다. (허기 ${Math.round(infectionState.zombieHunger)}/100)`, true);
      } else if (play.me.alive && (play.me.allies || []).length > 0) {
        const allyNm = play.me.allies[0];
        if (infectionState.infectedPool.has(allyNm)) {
          play.me.allies = [];
          play.me.selectedAlly = null;
          closeAllyMenu();
          sfx.deathAlert();
          await appendGameLog(`[${fmtClock()}] 곁에 있던 동료 [${allyNm}]의 눈빛이 돌변하며 감염자로 각성했다!`, true);
        }
      }
    }

    // 아침(06:00) 위장 복귀
    if (!isNight && h === 6 && infectionState.firstNightReached) {
      if (typeof bgm !== 'undefined' && bgm.enabled) bgm.setMode('infection_day');
      if (infectionState.myRole === 'infected' && play.me.alive) {
        removeMyCondition('피로');
        await appendGameLog(`[${fmtClock()}] 날이 밝아 인간의 모습으로 위장했습니다. 낮에는 무기 전투·비밀 공작이 가능합니다.`, true);
      } else if (play.me.alive) {
        await appendGameLog(`[${fmtClock()}] 아침이 밝았습니다. 감염자들이 다시 생존자 틈에 섞여 들었습니다.`, true);
      }
    }

    // 좀비 허기 감소 (밤 -5.2/h, 낮 -2.0/h → 하루 -86.4 · 적당한 긴장감)
    if (play.me.alive && infectionState.myRole === 'infected') {
      const drain = isNight ? 5.2 : 2.0;
      infectionState.zombieHunger = Math.max(0, Number((infectionState.zombieHunger - drain).toFixed(1)));
      play.me.hunger = Math.round(infectionState.zombieHunger);
      if (infectionState.zombieHunger <= 25 && infectionState.zombieHunger > 0) {
        await appendGameLog(`[${fmtClock()}] 굶주림이 심해집니다. 먹잇감이나 사체를 섭취하지 않으면 소멸합니다. (허기 ${play.me.hunger}/100)`, true);
      }
      if (infectionState.zombieHunger <= 0) {
        play.deathReason = '감염체 기아로 인한 육체 붕괴(소멸)';
        await handleMeDead(play.deathReason);
        return;
      }
    }

    // 내 잠복기 카운트다운
    if (play.me.alive && infectionState.myRole === 'survivor' && infectionState.myIncubationHours > 0) {
      infectionState.myIncubationHours--;
      play.me.hunger = Math.max(0, play.me.hunger - 3);
      if (infectionState.myIncubationHours <= 2 && infectionState.myIncubationHours > 0) {
        removeMyCondition('잠복기');
        addMyCondition('감염');
        await appendGameLog(`[${fmtClock()}] [감염 징후] 식은땀과 고열이 심해진다… (완전 감염까지 ${infectionState.myIncubationHours}시간)`, true);
        if (c?.club !== '연극부' && (play.me.allies || []).length > 0 && !play.isSolo) {
          for (const allyNm of play.me.allies) {
            if (isHumanPlayerName(allyNm)) {
              sendInfectionEvent({ kind: 'ally_infection_hint', to: allyNm, suspectName: myName }, false);
            }
          }
        }
      } else if (infectionState.myIncubationHours <= 0) {
        await completeMyInfectionConversion('잠복기 만료로 인한 바이러스 정착');
      } else {
        await appendGameLog(`[${fmtClock()}] [잠복기] 몸 안에서 서늘한 한기가 돈다… (완전 감염까지 ${infectionState.myIncubationHours}시간)`, true);
      }
      await broadcastMyStateSync();
    }

    // 호스트 NPC 잠복기 & 좀비 NPC 허기 관리
    if (play.host) {
      const aliveNpcs = play.players.filter(p => p.is_npc && p.alive);
      for (const hNpc of aliveNpcs.filter(p => !infectionState.infectedPool.has(p.name))) {
        if ((infectionState.incubating[hNpc.name] || 0) > 0) {
          infectionState.incubating[hNpc.name]--;
          if (infectionState.incubating[hNpc.name] <= 2 && (play.me.allies || []).includes(hNpc.name) && !infectionState.allySuspicionShown[hNpc.name]) {
            infectionState.allySuspicionShown[hNpc.name] = true;
            openAllySuspicionEscapeModal(hNpc.name);
          }
          if (infectionState.incubating[hNpc.name] <= 0) {
            delete infectionState.incubating[hNpc.name];
            infectionState.infectedPool.add(hNpc.name);
            infectionState.npcZombieHunger[hNpc.name] = 90;
            sendInfectionEvent({ kind: 'infected_pool_add', name: hNpc.name }, true);
          }
        }
      }
      const npcDrain = isNight ? 4.0 : 1.5;
      for (const zNpc of aliveNpcs.filter(p => infectionState.infectedPool.has(p.name) && !infectionState.deadAsZombie.has(p.name))) {
        const nextH = (infectionState.npcZombieHunger[zNpc.name] ?? 85) - npcDrain;
        infectionState.npcZombieHunger[zNpc.name] = nextH;
        if (nextH <= 0) {
          delete infectionState.npcZombieHunger[zNpc.name];
          await killZombiePermanent(zNpc.id, zNpc.name, '감염체 기아 소멸');
        }
      }
    }

    checkInfectionEndConditions();
    refreshGameUI();
    drawIslandMap();
  };
}

// =========================================================================
// 10. 동료 이상 징후 & 바이러스 정착
// =========================================================================
function openAllySuspicionEscapeModal(allyName) {
  if (!play.me.alive || play.finished || modalState.mode) return;
  modalState.mode = 'ally_suspicion';
  modalState.enemyName = allyName;
  openCenterModal(`
    <div class="modal-top-bar inf-modal-bar">동료의 이상 징후 포착</div>
    <div class="enc-card">
      <div style="font-size:14px;font-weight:bold;margin-bottom:6px;">동료 [${esc(allyName)}]의 안색이 창백해지고 거친 숨을 몰아쉰다…</div>
      <div style="font-size:12px;line-height:1.5;">바이러스 잠복기일 가능성이 높습니다. 지금 즉시 동맹을 일방 파기하고 인접 구역으로 피할까요?</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr 1fr;">
      <button type="button" class="modal-act-btn inf-btn-alert" onclick="executeSuspicionBetrayAndFlee('${jsArg(allyName)}')">즉시 파기 후 도주</button>
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">곁에 남는다</button>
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
  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const openAdj = (curZ?.edges || []).map(id => ISLAND_ZONES.find(z => z.id === id)).filter(z => z && !play.banned.includes(z.id));
  if (openAdj.length > 0) {
    const dest = openAdj[Math.floor(Math.random() * openAdj.length)];
    play.me.zone = dest.id;
    if (play.pid) await sb.from('room_players').update({ zone: dest.id }).eq('id', play.pid);
    await appendGameLog(`[${fmtClock()}] [${allyName}]의 감염 징후를 감지해 동맹을 파기하고 [${dest.name}](으)로 몸을 피했다.`, true);
  }
  refreshGameUI();
  drawIslandMap();
}

async function completeMyInfectionConversion(reason) {
  const myName = getPickedChar()?.name || '실험체';
  if (infectionState.myRole === 'infected') return;

  infectionState.myRole = 'infected';
  infectionState.myIncubationHours = 0;
  infectionState.zombieHunger = 100;
  infectionState.trapCharges = (infectionState.trapCharges || 0) + 1;
  infectionState.huntProgressCount = 0;
  infectionState.infectedPool.add(myName);

  play.me.hp = MAX_HP;
  play.me.maxHp = MAX_HP;
  play.me.alive = true;
  if (play.pid) await sb.from('room_players').update({ hp: MAX_HP, alive: true }).eq('id', play.pid);

  removeMyCondition('잠복기');
  removeMyCondition('감염');
  removeMyCondition('피로');
  removeMyCondition('굶주림');
  addMyCondition('보균자');

  await broadcastMyStateSync();
  sendInfectionEvent({ kind: 'infected_pool_add', name: myName }, true);

  zSfx.mutate();
  const isNight = isInfectionNightNow();
  startCutscene([
    { visual: `<div style="font-size:22px;">【 바 이 러 스   정 착 】</div>`, text: `고열이 가라앉으며 서늘한 본능이 깨어난다. <strong>이제 당신은 감염자 진영이다.</strong>` },
    { visual: `<div style="font-size:16px;">${isNight ? '야간 각성 상태 — 지금 바로 사냥 가능' : '주간 위장 상태 — 낮에는 인간처럼 싸울 수 있습니다'}</div>`, text: `밤(18:00)에는 생존자를 습격해 허기를 채우고, 낮에는 위장·비밀 공작을 펼치세요.` }
  ], () => {
    refreshGameUI();
    drawIslandMap();
  }, '第 57 回 · 感染者');
}

// =========================================================================
// 11. 낮 대결(솔로 + 멀티 서버 전투 모두 정체 탄로·영구 토벌 처리!) & 밤 추격전
// =========================================================================
async function resolveDaytimeBattleOutcome(loserName, winnerName) {
  if (play.gameMode !== 'infection' || isInfectionNightNow()) return false;
  if (!loserName || !infectionState.infectedPool.has(loserName) || infectionState.deadAsZombie.has(loserName)) return false;

  const myName = getPickedChar()?.name;
  const loserRow = play.players.find(p => p.name === loserName);

  if (loserName === myName && infectionState.myRole === 'infected') {
    await appendGameLog(`[${fmtClock()}] 【정체 탄로 · 토벌】 주간 대결에서 패배해 보균자임이 드러난 채 소멸했습니다!`, true);
    await handleMeDead(`${winnerName || '상대'}과의 주간 대결 패배 (정체 발각 토벌)`);
    return true;
  }

  infectionState.revealedInfected.add(loserName);
  await appendGameLog(`[${fmtClock()}] 【정체 탄로】 쓰러진 [${loserName}]의 혈관에서 검은 변이 조직이 드러났다! 숨어 있던 감염자였다!`, true);
  if (loserRow) {
    await killZombiePermanent(loserRow.id, loserName, `${winnerName || '생존자'}의 주간 대결 토벌`);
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

// 멀티플레이 서버 전투 종료 훅 (game.js applyServerBattleUpdate에서 호출됨!)
async function onInfectionServerBattleEnd(bRow, clash) {
  if (play.gameMode !== 'infection' || isInfectionNightNow()) return;
  const allFighters = [...(clash.sideA || []), ...(clash.sideB || [])];
  const winners = bRow.winner_side === 'A' ? (clash.sideA || []) : (clash.sideB || []);
  const winnerName = winners[0]?.name || '생존자';
  for (const f of allFighters) {
    if ((f.hp ?? 0) <= 0 && infectionState.infectedPool.has(f.name) && !infectionState.deadAsZombie.has(f.name)) {
      await resolveDaytimeBattleOutcome(f.name, winnerName);
    }
  }
}

if (typeof mBattleCmd === 'function') {
  const _origMBattleCmdInf = mBattleCmd;
  mBattleCmd = async function (cmd) {
    if (play.gameMode === 'infection' && !isInfectionNightNow() && modalState.mode === 'battle') {
      const targetName = modalState.enemyName;
      const targetId = modalState.targetId;
      const myName = getPickedChar()?.name;
      if (cmd === 'giveup' && infectionState.myRole === 'infected') {
        closeCenterModal();
        await resolveDaytimeBattleOutcome(myName, targetName);
        return;
      }
      await _origMBattleCmdInf(cmd);
      if (!modalState.isMultiBattle && targetName && infectionState.infectedPool.has(targetName) && !infectionState.deadAsZombie.has(targetName)) {
        const tRow = play.players.find(p => String(p.id) === String(targetId) || p.name === targetName);
        if ((tRow && (!tRow.alive || (tRow.hp ?? MAX_HP) <= 0)) || modalState.enemyHp <= 0) {
          await resolveDaytimeBattleOutcome(targetName, myName);
        }
      }
      return;
    }
    await _origMBattleCmdInf(cmd);
  };
}

if (typeof handleMeDead === 'function') {
  const _origHandleMeDeadInf = handleMeDead;
  handleMeDead = async function (reason) {
    if (play.gameMode === 'infection') {
      const myName = getPickedChar()?.name;
      if (infectionState.slainHandled) return;
      infectionState.slainHandled = true;
      if (infectionState.myRole === 'infected') {
        if (myName) {
          infectionState.deadAsZombie.add(myName);
          infectionState.infectedPool.delete(myName);
        }
        const finalCause = reason || '감염체 소멸';
        play.deathReason = finalCause;
        sendInfectionEvent({ kind: 'zombie_slain', targetName: myName, causeLabel: finalCause }, true);
        await _origHandleMeDeadInf(finalCause);
        return;
      }
    }
    await _origHandleMeDeadInf(reason);
  };
}

if (typeof startBattleModal === 'function') {
  const _origStartBattleInf = startBattleModal;
  startBattleModal = async function (targetId, opts = {}) {
    if (play.gameMode !== 'infection') return _origStartBattleInf(targetId, opts);
    if (!play.me.alive || play.finished || isSleepingNow) return;
    const target = play.players.find(p => String(p.id) === String(targetId) && p.alive);
    if (!target) return;

    const amIZNow = amIActiveZombieNow();
    const isTgtZNow = isActiveZombieNow(target.name);
    const amIInfTeam = infectionState.myRole === 'infected';
    const isTgtInfTeam = infectionState.infectedPool.has(target.name) && !infectionState.deadAsZombie.has(target.name);

    if (amIInfTeam && isTgtInfTeam) {
      await appendGameLog(`[${fmtClock()}] 같은 감염자 진영 [${target.name}]에게는 공격할 수 없습니다.`, true);
      return;
    }
    const myNmNow = getPickedChar()?.name;
    if (amIZNow && myNmNow && isZombieBound(myNmNow)) {
      await appendGameLog(`[${fmtClock()}] 밧줄에 포박된 상태라 덮칠 수 없습니다.`, true);
      return;
    }
    if (amIZNow) {
      const cdUntil = Math.max(infectionState.globalHuntCooldownUntil || 0, infectionState.attackCooldowns[target.name] || 0);
      const cdLeft = Math.ceil((cdUntil - Date.now()) / 1000);
      if (cdLeft > 0) {
        await appendGameLog(`[${fmtClock()}] 아직 숨을 고르는 중입니다. (${cdLeft}초 후 다시 덮치기 가능)`, true);
        return;
      }
    }

    // 밤: 각성 좀비 전용 추격전
    if (amIZNow || isTgtZNow) {
      if (!target.is_npc && !play.isSolo) {
        await initiatePvpZombieChase(target, amIZNow);
        return;
      }
      if (amIZNow) await openZombieHunterVsNpcModal(target);
      else await openNpcZombieChaseModal(target);
      return;
    }

    // 낮: 인간처럼 일반 무기 전투 (위장 좀비 패배 시 정체 탄로+소멸!)
    if (infectionState.revealedInfected.has(target.name)) {
      await appendGameLog(`[${fmtClock()}] 【주간 토벌】 정체가 발각된 감염체 [${target.name}]와(과) 교전에 돌입했다!`, true);
    } else if (amIInfTeam) {
      await appendGameLog(`[${fmtClock()}] 【위장 교전】 인간의 모습으로 [${target.name}]와(과) 교전에 돌입했다. (패배 시 정체가 탄로 납니다)`, true);
    }
    await _origStartBattleInf(targetId, opts);
  };
}

// PvP 추격전 (8초 무응답 자동 해소 안전장치 포함 — 무한 대기 0%!)
function setInfectionFleeing(active) {
  const myName = getPickedChar()?.name;
  if (!myName) return;
  if (active) infectionState.fleeingUsers.add(myName);
  else infectionState.fleeingUsers.delete(myName);
  sendInfectionEvent({ kind: 'flee_sync', name: myName, fleeing: Boolean(active) }, false);
  broadcastMyStateSync();
}

async function initiatePvpZombieChase(target, amIZombie) {
  const myName = getPickedChar()?.name || '실험체';
  if (amIZombie) {
    const cd = infectionState.attackCooldowns[target.name] || 0;
    if (Date.now() < cd) {
      await appendGameLog(`[${fmtClock()}] 숨을 고르는 중입니다. (${Math.ceil((cd - Date.now()) / 1000)}초 대기)`, true);
      return;
    }
    if (isZombieBound(myName)) {
      await appendGameLog(`[${fmtClock()}] 밧줄에 포박되어 습격할 수 없다.`, true);
      return;
    }
    infectionState.attackCooldowns[target.name] = Date.now() + 14000;

    if (humanStateMap[target.name]?.sleeping) {
      const guardName = hasActiveNightGuardInZone(play.me.zone, target.name);
      if (!guardName && Math.random() < 0.85) {
        zSfx.bite();
        onZombieHuntSuccess(target.name);
        sendInfectionEvent({ kind: 'zombie_sleep_infect', to: target.name, by: myName }, true);
        sendInfectionEvent({ kind: 'infected_pool_add', name: target.name }, true);
        await appendGameLog(`[${fmtClock()}] 【수면 기습】 불침번 없이 잠든 [${target.name}]을(를) 물어 즉시 감염시켰다!`, true);
        checkInfectionEndConditions();
        refreshGameUI();
        return;
      }
    }
  } else {
    infectionState.revealedInfected.add(target.name);
    setInfectionFleeing(true);
  }

  zSfx.ambush();
  const chaseId = `zchase_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const adjIds = (curZ?.edges || []).filter(id => !play.banned.includes(id)).slice(0, 3);
  const session = {
    chaseId, zoneId: play.me.zone,
    zombieName: amIZombie ? myName : target.name,
    survivorName: amIZombie ? target.name : myName,
    adjIds, zombiePick: null, survivorPick: null, resolved: false
  };
  infectionState.activePvpChase = session;
  sendInfectionEvent({ kind: 'pvp_zchase_start', ...session }, true);
  openPvpZombieChaseModal(session);
}

function openPvpZombieChaseModal(session) {
  stopInfectionChaseTimers();
  const myName = getPickedChar()?.name || '실험체';
  const amIZombie = session.zombieName === myName;
  const adjZones = (session.adjIds || []).map(id => ISLAND_ZONES.find(z => z.id === id)).filter(Boolean);

  if (!amIZombie) {
    infectionState.revealedInfected.add(session.zombieName);
    setInfectionFleeing(true);
  }
  modalState.mode = 'pvp_zchase';
  modalState.enemyName = amIZombie ? session.survivorName : session.zombieName;

  if (amIZombie) {
    const dirBtns = adjZones.map(z =>
      `<button type="button" class="modal-act-btn inf-btn-alert" onclick="submitPvpChaseChoice('${jsArg(z.id)}')">[${esc(z.name)}] 길목 차단</button>`
    ).join('');
    openCenterModal(`
      <div class="modal-top-bar inf-modal-bar" style="display:flex;justify-content:space-between;">
        <span>실시간 추격전 — 길목 선택</span>
        <span id="pvpChaseTimerTxt" style="padding:0 6px;font-weight:bold;">6초</span>
      </div>
      <div class="enc-card">
        <div style="font-size:14px;font-weight:bold;margin-bottom:4px;">생존자 [${esc(session.survivorName)}]이(가) 도주 경로를 고르고 있습니다.</div>
        <div style="font-size:12px;">상대가 도망칠 구역을 예측해 차단하세요.</div>
      </div>
      <div class="enc-btns" id="pvpChaseBtnWrap" style="grid-template-columns:1fr;">${dirBtns}</div>
    `, true);
  } else {
    const slayItem = getZombieSlayItemInBag();
    const hasRope = play.me.bag.some(it => it && it.type === 'rope');
    const fleeBtns = adjZones.map(z =>
      `<button type="button" class="modal-act-btn" onclick="submitPvpChaseChoice('${jsArg(z.id)}')">[${esc(z.name)}] 쪽으로 뛴다</button>`
    ).join('');
    let specialBtn = '';
    if (slayItem) {
      specialBtn = `<button type="button" class="modal-act-btn inf-btn-alert" onclick="submitPvpChaseChoice('item_${jsArg(slayItem.item.type)}')">[${esc(slayItem.item.name)}] 투척 (즉시 소각)</button>`;
    } else if (hasRope) {
      specialBtn = `<button type="button" class="modal-act-btn" onclick="submitPvpChaseChoice('item_rope')">[★ 밧줄]로 3시간 포박</button>`;
    }
    openCenterModal(`
      <div class="modal-top-bar inf-modal-bar" style="display:flex;justify-content:space-between;">
        <span>감염자 [${esc(session.zombieName)}] 습격</span>
        <span id="pvpChaseTimerTxt" style="padding:0 6px;font-weight:bold;">6초</span>
      </div>
      <div class="enc-card">
        <div style="font-size:14px;font-weight:bold;margin-bottom:4px;">감염자가 도주 경로를 노리고 있습니다!</div>
        <div style="font-size:12px;">6초 안에 도망칠 구역을 선택하세요.</div>
      </div>
      <div class="enc-btns" id="pvpChaseBtnWrap" style="grid-template-columns:1fr;">
        ${fleeBtns}
        ${specialBtn}
        <button type="button" class="modal-act-btn" onclick="submitPvpChaseChoice('surrender')">저항 포기</button>
      </div>
    `, true);
  }

  infectionState.chaseRemainSec = 6;
  infectionState.chaseTimer = setInterval(async () => {
    const s = infectionState.activePvpChase;
    if (!s || s.resolved || modalState.mode !== 'pvp_zchase') { stopInfectionChaseTimers(); return; }
    infectionState.chaseRemainSec--;
    const tEl = document.getElementById('pvpChaseTimerTxt');
    if (tEl) tEl.textContent = `${Math.max(0, infectionState.chaseRemainSec)}초`;
    if (infectionState.chaseRemainSec <= 0) {
      stopInfectionChaseTimers();
      await submitPvpChaseChoice(amIZombie ? (s.adjIds[0] || 'stay') : 'timeout');
    }
  }, 1000);
}

async function submitPvpChaseChoice(pickVal) {
  const s = infectionState.activePvpChase;
  if (!s || s.resolved) return;
  const myName = getPickedChar()?.name;
  const amIZombie = s.zombieName === myName;

  if (amIZombie) { if (s.zombiePick) return; s.zombiePick = pickVal; }
  else { if (s.survivorPick) return; s.survivorPick = pickVal; }

  sendInfectionEvent({ kind: 'pvp_zchase_pick', chaseId: s.chaseId, role: amIZombie ? 'zombie' : 'survivor', pick: pickVal }, true);

  if (!s.zombiePick || !s.survivorPick) {
    const wrap = document.getElementById('pvpChaseBtnWrap');
    if (wrap) wrap.innerHTML = `<div style="text-align:center;padding:12px 8px;font-size:12px;font-weight:bold;">상대의 선택을 기다리는 중… (최대 8초)</div>`;
    // 무한 대기 방지 안전장치 (8초 내 상대 응답 없으면 자동 해소!)
    if (infectionState.pvpWaitTimeout) clearTimeout(infectionState.pvpWaitTimeout);
    infectionState.pvpWaitTimeout = setTimeout(async () => {
      const cur = infectionState.activePvpChase;
      if (cur && cur.chaseId === s.chaseId && !cur.resolved) {
        if (!cur.zombiePick) cur.zombiePick = cur.adjIds[0] || 'stay';
        if (!cur.survivorPick) cur.survivorPick = 'timeout';
        await finalizePvpZombieChase(cur);
      }
    }, 8000);
    return;
  }
  await finalizePvpZombieChase(s);
}

function onZombieHuntSuccess(victimName, instantConvert = false) {
  infectionState.zombieHunger = Math.min(100, infectionState.zombieHunger + 28);
  play.me.hunger = Math.round(infectionState.zombieHunger);
  infectionState.infectedKillCount++;
  infectionState.huntProgressCount = (infectionState.huntProgressCount || 0) + 1;
  let bonusMsg = ` · 함정 충전 ${infectionState.huntProgressCount}/2`;
  if (infectionState.huntProgressCount >= 2) {
    infectionState.huntProgressCount = 0;
    infectionState.trapCharges = (infectionState.trapCharges || 0) + 1;
    bonusMsg = ` · 주간 함정 +1 충전(보유 ${infectionState.trapCharges})`;
  }
  if (instantConvert) {
    infectionState.infectedPool.add(victimName);
  }
  return bonusMsg;
}

async function finalizePvpZombieChase(s) {
  if (!s || s.resolved) return;
  s.resolved = true;
  stopInfectionChaseTimers();
  infectionState.activePvpChase = null;
  setInfectionFleeing(false);
  closeCenterModal();

  const myName = getPickedChar()?.name;
  const amIZombie = s.zombieName === myName;
  const sPick = s.survivorPick;
  const zPick = s.zombiePick;

  if (sPick && sPick.startsWith('item_')) {
    const mode = sPick.replace('item_', '');
    if (!amIZombie) await resolveSurvivorInstantKillItem(mode);
    else await appendGameLog(`[${fmtClock()}] [${s.survivorName}]의 반격 도구로 습격이 저지되었다.`, true);
    refreshGameUI();
    drawIslandMap();
    return;
  }

  let destObj = null;
  if (sPick && sPick !== 'surrender' && sPick !== 'timeout') {
    destObj = ISLAND_ZONES.find(z => z.id === sPick) || null;
    if (!amIZombie && destObj && !play.banned.includes(destObj.id)) {
      play.me.zone = destObj.id;
      play.moveCount = (play.moveCount || 0) + 1;
      if (play.pid) await sb.from('room_players').update({ zone: destObj.id }).eq('id', play.pid);
      await broadcastMyStateSync();
      applyChatVisibilityFilter();
    }
  }

  const caught = (sPick === 'surrender' || sPick === 'timeout' || sPick === zPick);
  const destName = destObj ? destObj.name : '어둠 속';

  if (caught) {
    if (amIZombie) {
      infectionState.globalHuntCooldownUntil = Date.now() + 10000;
      infectionState.attackCooldowns[s.survivorName] = Date.now() + 18000;
      zSfx.bite();
      const bonusMsg = onZombieHuntSuccess(s.survivorName, false);
      await appendGameLog(`[${fmtClock()}] 도주 경로를 차단해 [${s.survivorName}]을(를) 덮치고 바이러스를 심었다! (허기 +28${bonusMsg})`, true);
    } else {
      const prefix = sPick === 'surrender' ? '저항을 포기하고 ' : (sPick === 'timeout' ? '시간 초과로 ' : `[${destName}] 길목을 차단당한 `);
      await applyBiteDamageToMe(s.zombieName, prefix);
    }
  } else {
    sfx.flee();
    if (amIZombie) {
      infectionState.globalHuntCooldownUntil = Date.now() + 10000;
      infectionState.attackCooldowns[s.survivorName] = Date.now() + 18000;
      infectionState.zombieHunger = Math.max(0, Number((infectionState.zombieHunger - 3).toFixed(1)));
      play.me.hunger = Math.round(infectionState.zombieHunger);
      infectionState.chaseTargetName = s.survivorName;
      await appendGameLog(`[${fmtClock()}] [${s.survivorName}]이(가) 어둠 속으로 도주했다! (변이 허기 -3 → ${play.me.hunger}/100)`, true);
    } else {
      play.me.hp = Math.max(1, play.me.hp - 2);
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
      await broadcastMyStateSync();
      await appendGameLog(`[${fmtClock()}] [${destName}](으)로 몸을 던져 추격을 따돌렸다! (찰과상 HP -2 → ${play.me.hp}/${MAX_HP})`, true);
    }
  }
  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
}

// NPC 추격전 (솔로/멀티 공통)
async function openZombieHunterVsNpcModal(target) {
  zSfx.ambush();
  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const adjZones = (curZ?.edges || []).map(id => ISLAND_ZONES.find(z => z.id === id)).filter(z => z && !play.banned.includes(z.id)).slice(0, 3);
  modalState.mode = 'zombie_chase';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;
  const dirBtns = adjZones.length
    ? adjZones.map(z => `<button type="button" class="modal-act-btn inf-btn-alert" onclick="resolveZombieHunterPredict('${jsArg(z.id)}')">[${esc(z.name)}] 길목 차단</button>`).join('')
    : `<button type="button" class="modal-act-btn inf-btn-alert" onclick="resolveZombieHunterPredict('stay')">정면 덮치기</button>`;

  openCenterModal(`
    <div class="modal-top-bar inf-modal-bar">야간 사냥 — 도주 경로 예측</div>
    <div class="enc-card">
      <div style="font-size:14px;font-weight:bold;margin-bottom:5px;">생존자 [${esc(target.name)}]을(를) 궁지에 몰았다.</div>
      <div style="font-size:12px;">도망칠 것 같은 인접 구역을 예측해 덮치세요.</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr;">
      ${dirBtns}
      <button type="button" class="modal-act-btn" onclick="closeCenterModal()">물러난다</button>
    </div>
  `);
}

async function resolveZombieHunterPredict(predictedZoneId) {
  const targetName = modalState.enemyName;
  const targetId = modalState.targetId;
  closeCenterModal();
  const nowMs = Date.now();
  infectionState.globalHuntCooldownUntil = nowMs + 10000;
  infectionState.attackCooldowns[targetName] = nowMs + 18000;

  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const adjIds = (curZ?.edges || []).filter(id => !play.banned.includes(id));
  const aiEscape = adjIds.length ? adjIds[Math.floor(Math.random() * adjIds.length)] : 'stay';
  const tRow = play.players.find(p => String(p.id) === String(targetId));

  // 무장한 NPC 생존자는 12% 확률로 반격해 습격을 저지 (좀비 허기 -6)
  const npcWep = (typeof getNpcWeaponSpec === 'function') ? getNpcWeaponSpec(targetName) : null;
  const isArmedAnti = npcWep && (ANTI_ZOMBIE_WEAPONS.has(npcWep.name) || (npcWep.baseAtk ?? npcWep.atk ?? 0) >= 5);
  if (tRow && tRow.is_npc && isArmedAnti && Math.random() < 0.12) {
    zSfx.guardBlock();
    infectionState.zombieHunger = Math.max(0, Number((infectionState.zombieHunger - 6).toFixed(1)));
    play.me.hunger = Math.round(infectionState.zombieHunger);
    await appendGameLog(`[${fmtClock()}] 【무장 반격】 [${targetName}]이(가) '${npcWep.name}'(으)로 반격해 습격을 막아냈다! (변이 허기 -6 → ${play.me.hunger}/100)`, true);
    if (infectionState.zombieHunger <= 0) {
      play.deathReason = '반격 피해와 기아로 인한 육체 붕괴(소멸)';
      await handleMeDead(play.deathReason);
      return;
    }
    refreshGameUI();
    drawIslandMap();
    return;
  }

  if (predictedZoneId === aiEscape || predictedZoneId === 'stay') {
    zSfx.bite();
    const bonusMsg = onZombieHuntSuccess(targetName, false);
    if (tRow && tRow.is_npc) {
      tRow.hp = Math.max(1, (tRow.hp ?? MAX_HP) - 2);
      await sb.from('room_players').update({ hp: tRow.hp }).eq('id', tRow.id);
      if (!infectionState.infectedPool.has(targetName)) {
        infectionState.incubating[targetName] = infectionState.incubating[targetName]
          ? Math.max(1, infectionState.incubating[targetName] - 1)
          : 2;
      }
    }
    await appendGameLog(`[${fmtClock()}] 길목을 차단해 [${targetName}]을(를) 물었다! (대상 HP -2 · 잠복기 ${infectionState.incubating[targetName] || 2}h · 허기 +28${bonusMsg})`, true);
  } else {
    sfx.flee();
    infectionState.zombieHunger = Math.max(0, Number((infectionState.zombieHunger - 3).toFixed(1)));
    play.me.hunger = Math.round(infectionState.zombieHunger);
    const escObj = ISLAND_ZONES.find(z => z.id === aiEscape);
    if (tRow && tRow.is_npc) {
      tRow.hp = Math.max(1, (tRow.hp ?? MAX_HP) - 2);
      if (escObj) {
        tRow.zone = escObj.id;
        await sb.from('room_players').update({ zone: escObj.id, hp: tRow.hp }).eq('id', tRow.id);
      } else {
        await sb.from('room_players').update({ hp: tRow.hp }).eq('id', tRow.id);
      }
    }
    infectionState.chaseTargetName = targetName;
    await appendGameLog(`[${fmtClock()}] [${targetName}]이(가) 찰과상(HP -2)을 입고 도주했다! (변이 허기 -3 → ${play.me.hunger}/100)`, true);
    if (infectionState.zombieHunger <= 0) {
      play.deathReason = '감염체 기아로 인한 육체 붕괴(소멸)';
      await handleMeDead(play.deathReason);
      return;
    }
  }
  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
}

async function openNpcZombieChaseModal(target) {
  stopInfectionChaseTimers();
  zSfx.ambush();
  infectionState.revealedInfected.add(target.name);
  setInfectionFleeing(true);

  const curZ = ISLAND_ZONES.find(z => z.id === play.me.zone);
  const adjZones = (curZ?.edges || []).map(id => ISLAND_ZONES.find(z => z.id === id)).filter(z => z && !play.banned.includes(z.id)).slice(0, 3);
  modalState.mode = 'zombie_chase';
  modalState.targetId = target.id;
  modalState.enemyName = target.name;
  modalState.zombiePredictedZoneId = adjZones.length ? adjZones[Math.floor(Math.random() * adjZones.length)].id : null;
  modalState._chaseResolved = false;

  const fleeBtns = adjZones.map(z =>
    `<button type="button" class="modal-act-btn" onclick="resolveSurvivorDirectionalFlee('${jsArg(z.id)}')">[${esc(z.name)}] 쪽으로 뛴다</button>`
  ).join('');
  const slayItem = getZombieSlayItemInBag();
  const hasRope = play.me.bag.some(it => it && it.type === 'rope');
  let specialBtn = '';
  if (slayItem) {
    specialBtn = `<button type="button" class="modal-act-btn inf-btn-alert" onclick="resolveSurvivorInstantKillItem('${jsArg(slayItem.item.type)}')">[${esc(slayItem.item.name)}] 투척 (즉시 소각)</button>`;
  } else if (hasRope) {
    specialBtn = `<button type="button" class="modal-act-btn" onclick="resolveSurvivorInstantKillItem('rope')">[★ 밧줄]로 3시간 포박</button>`;
  } else if (canKillZombieWithEquippedWeapon()) {
    specialBtn = `<button type="button" class="modal-act-btn inf-btn-alert" onclick="resolveSurvivorInstantKillItem('weapon_slay')">[${esc(play.me.weapon.name)}]로 급소 처치</button>`;
  }

  openCenterModal(`
    <div class="modal-top-bar inf-modal-bar" style="display:flex;justify-content:space-between;">
      <span>감염자 습격 — 도주 경로 선택</span>
      <span id="zChaseTimerTxt" style="padding:0 6px;font-weight:bold;">6초</span>
    </div>
    <div class="enc-card">
      <div style="font-size:14px;font-weight:bold;margin-bottom:5px;">변이된 [${esc(target.name)}]이(가) 어둠 속에서 덮쳐온다!</div>
      <div style="font-size:12px;">6초 안에 도망칠 구역을 선택하세요. (도주 성공 시 찰과상 HP -2)</div>
    </div>
    <div class="enc-btns" style="grid-template-columns:1fr;">
      ${fleeBtns}
      ${specialBtn}
      <button type="button" class="modal-act-btn" onclick="resolveSurvivorDirectionalFlee('surrender')">저항 포기</button>
    </div>
  `);

  infectionState.chaseRemainSec = 6;
  infectionState.chaseTimer = setInterval(async () => {
    if (modalState.mode !== 'zombie_chase' || modalState._chaseResolved || play.finished || play.paused) {
      stopInfectionChaseTimers();
      return;
    }
    infectionState.chaseRemainSec--;
    const tEl = document.getElementById('zChaseTimerTxt');
    if (tEl) tEl.textContent = `${Math.max(0, infectionState.chaseRemainSec)}초`;
    if (infectionState.chaseRemainSec <= 0) {
      stopInfectionChaseTimers();
      await resolveSurvivorDirectionalFlee('timeout');
    }
  }, 1000);
}

async function resolveSurvivorDirectionalFlee(choiceZoneId) {
  if (modalState._chaseResolved) return;
  modalState._chaseResolved = true;
  stopInfectionChaseTimers();
  setInfectionFleeing(false);
  const targetName = modalState.enemyName;
  const predictedId = modalState.zombiePredictedZoneId;
  closeCenterModal();

  if (choiceZoneId === 'surrender' || choiceZoneId === 'timeout') {
    await applyBiteDamageToMe(targetName, choiceZoneId === 'timeout' ? '대응 시간 초과로 ' : '저항을 포기하고 ');
    return;
  }

  const destObj = ISLAND_ZONES.find(z => z.id === choiceZoneId);
  if (destObj && !play.banned.includes(destObj.id)) {
    play.me.zone = destObj.id;
    play.moveCount = (play.moveCount || 0) + 1;
    if (play.pid) await sb.from('room_players').update({ zone: destObj.id }).eq('id', play.pid);
    for (const aName of (play.me.allies || [])) {
      const npcRow = play.players.find(p => p.name === aName && p.alive && p.is_npc);
      if (npcRow) {
        npcRow.zone = destObj.id;
        await sb.from('room_players').update({ zone: destObj.id }).eq('id', npcRow.id);
      }
    }
  }

  if (predictedId && predictedId === choiceZoneId) {
    await applyBiteDamageToMe(targetName, `[${destObj?.name || '인접 구역'}] 길목을 차단당한 `);
  } else {
    sfx.flee();
    play.me.hp = Math.max(1, play.me.hp - 2);
    if (play.pid) await sb.from('room_players').update({ hp: play.me.hp }).eq('id', play.pid);
    await appendGameLog(`[${fmtClock()}] [${destObj?.name || '인접 구역'}](으)로 추격을 따돌렸다! (찰과상 HP -2 → ${play.me.hp}/${MAX_HP})`, true);
    await broadcastMyStateSync();
    applyChatVisibilityFilter();
    refreshGameUI();
    drawIslandMap();
  }
}

async function applyBiteDamageToMe(attackerName, prefixMsg = '') {
  infectionState.revealedInfected.add(attackerName);
  const guardIdx = play.me.bag.findIndex(it => it && it.type === 'bite_guard');
  if (guardIdx >= 0) {
    const gItem = play.me.bag.splice(guardIdx, 1)[0];
    zSfx.guardBlock();
    await appendGameLog(`[${fmtClock()}] 【물림 방어】 ${prefixMsg}[${attackerName}]의 공격을 [${gItem.name}]가 막아내고 파손되었다!`, true);
    await broadcastMyStateSync();
    refreshGameUI();
    return;
  }

  zSfx.bite();
  play.bittenInInfection = true;
  play.me.hp = Math.max(0, play.me.hp - 2);
  if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: play.me.hp > 0 }).eq('id', play.pid);

  if (play.me.hp === 0) {
    await completeMyInfectionConversion(`${attackerName}에게 물려 치명상`);
    return;
  }
  if (infectionState.myIncubationHours <= 0) {
    infectionState.myIncubationHours = 4;
    addMyCondition('잠복기');
    await appendGameLog(`[${fmtClock()}] ${prefixMsg}[${attackerName}]에게 물렸다! (HP -2 · 4시간 내 항바이러스제 필요)`, true);
  } else {
    infectionState.myIncubationHours = Math.max(1, infectionState.myIncubationHours - 1);
    await appendGameLog(`[${fmtClock()}] ${prefixMsg}추가 교상으로 감염이 빨라졌다! (HP -2 · 완전 감염까지 ${infectionState.myIncubationHours}시간)`, true);
  }
  await broadcastMyStateSync();
  refreshGameUI();
}

async function resolveSurvivorInstantKillItem(mode) {
  modalState._chaseResolved = true;
  stopInfectionChaseTimers();
  setInfectionFleeing(false);
  const targetName = modalState.enemyName;
  const targetId = modalState.targetId;
  closeCenterModal();
  const c = getPickedChar();

  if (mode === 'incendiary_bomb') {
    const idx = play.me.bag.findIndex(it => it && it.type === 'incendiary_bomb');
    if (idx >= 0) play.me.bag.splice(idx, 1);
    sfx.attack();
    const list = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name)).slice(0, 3);
    for (const lz of list) await killZombiePermanent(lz.id, lz.name, '수제 소이탄 소각');
    await appendGameLog(`[${fmtClock()}] [★ 수제 소이탄] 투척! 감염자 ${list.length}체를 한 번에 소각했다.`, true);
  } else if (mode === 'molotov') {
    const idx = play.me.bag.findIndex(it => it && it.type === 'molotov');
    if (idx >= 0) play.me.bag.splice(idx, 1);
    sfx.attack();
    const extra = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name) && p.name !== targetName).slice(0, 1);
    await killZombiePermanent(targetId, targetName, '화염병 소각');
    for (const ez of extra) await killZombiePermanent(ez.id, ez.name, '화염병 연쇄 소각');
    await appendGameLog(`[${fmtClock()}] [★ 화염병] 투척! 감염자 [${targetName}]${extra.length ? ` 및 [${extra[0].name}]` : ''}을(를) 소각했다.`, true);
  } else if (mode === 'rope') {
    const idx = play.me.bag.findIndex(it => it && it.type === 'rope');
    if (idx >= 0) play.me.bag.splice(idx, 1);
    sfx.flee();
    infectionState.boundZombies[targetName] = 3;
    sendInfectionEvent({ kind: 'zombie_bound', targetName, hours: 3 }, false);
    await appendGameLog(`[${fmtClock()}] 밧줄로 감염자 [${targetName}]을(를) 3시간 동안 포박했다.`, true);
  } else if (mode === 'weapon_slay') {
    consumeEquippedWeaponDurability(c);
    const killProb = Math.min(90, 55 + ((c?.str || 1) - 1) * 5 + (c?.club === '검도부' || c?.club === '궁도부' ? 15 : 0));
    if (Math.random() * 100 < killProb) {
      sfx.attack();
      await killZombiePermanent(targetId, targetName, `${play.me.weapon?.name || '무기'} 급소 처치`);
    } else {
      await applyBiteDamageToMe(targetName, '급소 일격이 빗나가 반격당해 ');
      return;
    }
  }
  checkInfectionEndConditions();
  refreshGameUI();
  drawIslandMap();
}

async function killZombiePermanent(targetId, targetName, causeLabel) {
  if (infectionState.deadAsZombie.has(targetName)) return;
  infectionState.deadAsZombie.add(targetName);
  const zRow = play.players.find(p => String(p.id) === String(targetId) || p.name === targetName);
  if (zRow) {
    zRow.alive = false;
    zRow.hp = 0;
    await sb.from('room_players').update({ hp: 0, alive: false }).eq('id', zRow.id);
  }
  if (humanStateMap[targetName]) {
    humanStateMap[targetName].alive = false;
    humanStateMap[targetName].hp = 0;
    humanStateMap[targetName].deadAsZombie = true;
  }
  if (infectionState.infectedPool.has(targetName)) {
    infectionState.infectedPool.delete(targetName);
    infectionState.slainZombieCount++;
  }
  delete infectionState.boundZombies[targetName];
  delete infectionState.npcZombieHunger[targetName];
  const isNpcAutoCounter = typeof causeLabel === 'string' && causeLabel.includes('의 반격');
  if (!isNpcAutoCounter) {
    play.killCount = (play.killCount || 0) + 1;
    infectionState.myZombieSlainCount = (infectionState.myZombieSlainCount || 0) + 1;
    const myNm = getPickedChar()?.name;
    if (myNm) infectionState.survivorSlainByName[myNm] = infectionState.myZombieSlainCount;
  }

  if (!infectionState.slainLoggedNames.has(targetName)) {
    infectionState.slainLoggedNames.add(targetName);
    await appendGameLog(`[${fmtClock()}] 감염자 [${targetName}]이(가) 토벌되어 완전히 소멸했습니다.`, true);
  }
  sendInfectionEvent({ kind: 'zombie_slain', targetName, causeLabel }, true);
  refreshGameUI();
}

// =========================================================================
// 12. 감염식 전용 아이템 사용 (항바이러스제 복귀 규칙 + 백신 70% + DNA 키트)
// =========================================================================
function openDnaKitTargetModal(bagIdx) {
  const c = getPickedChar();
  if (!c || c.club !== '보건부') {
    appendGameLog(`[${fmtClock()}] [★ DNA 추출 키트]는 [보건부] 실험체만 사용할 수 있습니다.`, true);
    return;
  }
  const here = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid);
  if (!here.length) {
    appendGameLog(`[${fmtClock()}] 현재 구역에 검사할 다른 실험체가 없습니다.`, true);
    return;
  }
  const btns = here.map(p => `<button type="button" class="modal-act-btn" onclick="executeDnaKitScan(${bagIdx}, '${jsArg(p.name)}')">${esc(p.name)} 혈액 검사</button>`).join('');
  openCenterModal(`
    <div class="modal-top-bar">보건부 전용 · DNA 추출 키트</div>
    <div class="enc-card"><div style="font-size:12px;">바이러스 항원을 검사할 대상을 선택하세요. (1회 소모)</div></div>
    <div class="enc-btns" style="grid-template-columns:1fr;">${btns}<button type="button" class="modal-act-btn" onclick="closeCenterModal()">취소</button></div>
  `, true);
}

async function executeDnaKitScan(bagIdx, targetName) {
  closeCenterModal();
  if (play.me.bag[bagIdx]?.type === 'dna_kit') play.me.bag.splice(bagIdx, 1);
  play.dnaScanned = true;
  const pos = isVirusPositive(targetName);
  if (pos) infectionState.revealedInfected.add(targetName);
  const verdict = pos
    ? `【양성 반응】 ${targetName}의 혈액에서 변이 바이러스 항원이 검출되었습니다! (낮에도 토벌 공격 가능)`
    : `【음성 반응】 ${targetName}의 혈액은 정상입니다. (비감염 생존자)`;
  await appendGameLog(`[${fmtClock()}] [DNA 검사] ${verdict}`, true);
  openCenterModal(`
    <div class="modal-top-bar">DNA 항원 분석 결과</div>
    <div class="enc-card"><div style="font-size:13px;font-weight:bold;">${esc(verdict)}</div></div>
    <button type="button" class="modal-act-btn" style="width:100%;" onclick="closeCenterModal()">확인</button>
  `, true);
  refreshGameUI();
}

if (typeof useBagItem === 'function') {
  const _origUseBagItemInf = useBagItem;
  useBagItem = async function (idx) {
    if (play.gameMode !== 'infection') return _origUseBagItemInf(idx);
    if (!play.me.alive || play.finished || isSleepingNow) return;
    const it = play.me.bag[idx];
    if (!it) return;

    // [★ 항바이러스제]: 최초 숙주 불가 & 마지막 남은 좀비 불가, 후천 감염자 복귀 시 기본 보급 지급!
    if (it.type === 'antivirus') {
      const myName = getPickedChar()?.name;
      const wasInf = infectionState.myRole === 'infected';
      if (wasInf) {
        if (myName && infectionState.initialHosts.has(myName)) {
          await appendGameLog(`[${fmtClock()}] 최초 숙주는 변이가 너무 깊어 [★ 항바이러스제]로 되돌아갈 수 없습니다.`, true);
          return;
        }
        if (getAliveInfectedCount() <= 1) {
          await appendGameLog(`[${fmtClock()}] 섬에 남은 마지막 감염자는 [★ 항바이러스제]를 사용할 수 없습니다.`, true);
          return;
        }
      }

      play.me.bag.splice(idx, 1);
      play.me.hp = wasInf ? MAX_HP : Math.min(play.me.maxHp, play.me.hp + (it.val || 5));
      infectionState.myIncubationHours = 0;

      if (wasInf) {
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
        play.nightSleepMinutes = 180;
        play.me.bag = play.me.bag.filter(b => b && !INFECTION_ZOMBIE_TRASH_TYPES.has(b.type));

        // 인간 복귀 시 기본 생존 보급 지급 (가방 여유 칸에 맞춰 단검/빵/붕대 지급)
        const starterSupplies = ['단검', '빵', '붕대', '손전등'].map(nm => LOOT_ITEMS.find(x => x.name === nm)).filter(Boolean);
        for (const sup of starterSupplies) {
          if (play.me.bag.length < play.me.maxBag) play.me.bag.push(ensureItemUid({ ...sup }));
        }
        sendInfectionEvent({ kind: 'infected_cured', name: myName }, true);
      }

      removeMyCondition('잠복기');
      removeMyCondition('감염');
      removeMyCondition('보균자');
      removeMyCondition('중독');
      removeMyCondition('피로');
      removeMyCondition('굶주림');
      if (play.pid) await sb.from('room_players').update({ hp: play.me.hp, alive: true }).eq('id', play.pid);
      zSfx.cure();
      await appendGameLog(
        `[${fmtClock()}] '${it.name}' 투여! ${wasInf ? '바이러스를 완전히 해독해 인간으로 복귀하고 기본 보급을 챙겼다!' : '초기 감염을 완치했다!'} (HP ${play.me.hp}/${MAX_HP})`,
        true
      );
      await broadcastMyStateSync();
      refreshGameUI();
      drawIslandMap();
      return;
    }

    // 감염자 전용 아이템 처리 (낮에는 무기 장착 허용! 밤에는 무기/음식/의약품 제한)
    if (infectionState.myRole === 'infected') {
      if (it.type === 'weapon' && isInfectionNightNow()) {
        await appendGameLog(`[${fmtClock()}] 야간 각성 중에는 무기를 장착할 수 없습니다. 낮에 위장 상태일 때 장착하세요.`, true);
        return;
      }
      if (it.type === 'food') {
        await appendGameLog(`[${fmtClock()}] 변이된 신체에는 일반 음식이 소용없습니다.`, true);
        return;
      }
      if (it.type === 'heal') {
        await appendGameLog(`[${fmtClock()}] 변이된 육체에는 일반 의약품이 작용하지 않습니다.`, true);
        return;
      }
      if (it.type === 'zombie_carrion' || it.type === 'zombie_pheromone') {
        play.me.bag.splice(idx, 1);
        const gainVal = it.val || 12;
        infectionState.zombieHunger = Math.min(100, Number((infectionState.zombieHunger + gainVal).toFixed(1)));
        play.me.hunger = Math.round(infectionState.zombieHunger);
        await appendGameLog(`[${fmtClock()}] [${it.name}] 섭취! 변이 허기 +${gainVal} → ${play.me.hunger}/100`, true);
        refreshGameUI();
        return;
      }
      if (it.type === 'survivor_radar') {
        it.uses = (it.uses ?? 3) - 1;
        const list = ISLAND_ZONES.filter(z => !play.banned.includes(z.id)).map(z => {
          const cnt = play.players.filter(p => p.alive && (p.hp ?? MAX_HP) > 0 && p.zone === z.id && !infectionState.infectedPool.has(p.name)).length;
          return cnt > 0 ? `${z.name}(${cnt}명)` : null;
        }).filter(Boolean);
        await appendGameLog(`[${fmtClock()}] [★ 생체 파동 감지기] 생존자 위치 → ${list.join(', ') || '없음'} (남은 ${Math.max(0, it.uses)}회)`, true);
        if (it.uses <= 0) play.me.bag.splice(idx, 1);
        else it.desc = `★ 희귀 · [감염자 전용] 섬 전체의 구역별 생존자 분포 스캔 (${it.uses}회)`;
        refreshGameUI();
        return;
      }
      if (it.type === 'zombie_acid') {
        if (!isInfectionNightNow()) {
          await appendGameLog(`[${fmtClock()}] [부식성 점액병]은 밤(18:00~06:00)에만 사용할 수 있습니다.`, true);
          return;
        }
        const curZObj = ISLAND_ZONES.find(z => z.id === play.me.zone);
        let targetZId = (infectionState.barricades[play.me.zone] || 0) > 0 ? play.me.zone : null;
        if (!targetZId && curZObj && Array.isArray(curZObj.edges)) {
          targetZId = curZObj.edges.find(eid => (infectionState.barricades[eid] || 0) > 0) || null;
        }
        if (!targetZId) {
          await appendGameLog(`[${fmtClock()}] 현재 구역이나 인접 구역에 부식시킬 바리케이드가 없습니다.`, true);
          return;
        }
        const zName = ISLAND_ZONES.find(z => z.id === targetZId)?.name || targetZId;
        play.me.bag.splice(idx, 1);
        infectionState.barricades[targetZId] = 0;
        zSfx.barricadeHit();
        const msg = `[바리케이드 파괴] [${zName}]의 바리케이드가 부식성 점액으로 완전히 녹아내렸다!`;
        sendInfectionEvent({ kind: 'barricade_sync', zoneId: targetZId, left: 0, destroyed: true, logMsg: msg }, false);
        await appendGameLog(`[${fmtClock()}] ${msg}`, true);
        refreshGameUI();
        drawIslandMap();
        return;
      }
      if (it.type === 'vaccine_note' || it.type === 'vaccine_cure' || it.type === 'dna_kit') {
        await appendGameLog(`[${fmtClock()}] 감염자는 사용할 수 없습니다. 낮에 [단서폐기] 공작으로 없앨 수 있습니다.`, true);
        return;
      }
    }

    if (it.type === 'bite_guard') {
      await appendGameLog(`[${fmtClock()}] [★ 방호 목보호대]는 보유 중이면 좀비 물림을 자동으로 1회 방어합니다.`, true);
      return;
    }
    if (it.type === 'dna_kit') { openDnaKitTargetModal(idx); return; }
    if (it.type === 'zombie_radar') {
      it.uses = (it.uses ?? 3) - 1;
      if (!isInfectionNightNow()) {
        await appendGameLog(`[${fmtClock()}] [★ 열화상 감지기] 낮에는 변이체 체온이 일반인과 같아 감지되지 않습니다. (남은 ${Math.max(0, it.uses)}회)`, true);
      } else {
        const list = ISLAND_ZONES.filter(z => !play.banned.includes(z.id)).map(z => {
          const cnt = play.players.filter(p => p.alive && (p.hp ?? MAX_HP) > 0 && p.zone === z.id && isActiveZombieNow(p.name)).length;
          return cnt > 0 ? `${z.name}(${cnt}체)` : null;
        }).filter(Boolean);
        await appendGameLog(`[${fmtClock()}] [★ 열화상 감지기] 각성 좀비 위치 → ${list.join(', ') || '없음'} (남은 ${Math.max(0, it.uses)}회)`, true);
      }
      if (it.uses <= 0) play.me.bag.splice(idx, 1);
      else it.desc = `★ 희귀 · 섬 전체의 구역별 각성 좀비 분포 스캔 (${it.uses}회)`;
      refreshGameUI();
      return;
    }
    if (it.type === 'incendiary_bomb' || it.type === 'molotov') {
      if (!isInfectionNightNow()) {
        await appendGameLog(`[${fmtClock()}] 낮에는 각성한 좀비가 없어 투척할 대상이 없습니다.`, true);
        return;
      }
      const list = play.players.filter(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name));
      if (!list.length) {
        await appendGameLog(`[${fmtClock()}] 현재 구역에 소각할 좀비가 없습니다.`, true);
        return;
      }
      play.me.bag.splice(idx, 1);
      sfx.attack();
      const targets = list.slice(0, it.type === 'incendiary_bomb' ? 3 : 2);
      for (const t of targets) await killZombiePermanent(t.id, t.name, `${it.name} 소각`);
      await appendGameLog(`[${fmtClock()}] [${it.name}] 투척! 감염자 ${targets.length}체를 소각했다.`, true);
      checkInfectionEndConditions();
      refreshGameUI();
      drawIslandMap();
      return;
    }
    if (it.type === 'vaccine_note') {
      const notes = play.me.bag.filter(x => x && x.type === 'vaccine_note');
      if (notes.length < 2 || !['lab', 'clinic'].includes(play.me.zone)) {
        await appendGameLog(`[${fmtClock()}] 백신 연구 일지 2장을 모아 [연구소] 또는 [진료소]에서 사용하세요. (성공률 70% · 보유 ${notes.length}/2)`, true);
        return;
      }
      let rem = 0;
      play.me.bag = play.me.bag.filter(x => {
        if (x && x.type === 'vaccine_note' && rem < 2) { rem++; return false; }
        return true;
      });
      // 백신 제조 성공률 70%!
      if (Math.random() < 0.70) {
        play.vaccineCrafted = true;
        play.me.bag.push(ensureItemUid({ ...INFECTION_SURVIVOR_ITEMS[2] }));
        zSfx.cure();
        await appendGameLog(`[${fmtClock()}] 【백신 제조 성공 (70%)】 [★ 완성된 백신]을 제조했다! [선착장] 또는 [등대]에서 구조 헬기를 호출하세요.`, true);
      } else {
        sfx.hurt();
        await appendGameLog(`[${fmtClock()}] 【백신 제조 실패】 배양 반응이 불안정해 실험이 실패했습니다… (일지 2장 소실)`, true);
      }
      refreshGameUI();
      return;
    }
    if (it.type === 'vaccine_cure') {
      if (!['pier', 'lighthouse'].includes(play.me.zone)) {
        await appendGameLog(`[${fmtClock()}] [선착장] 또는 [등대]에서만 구조 헬기를 호출할 수 있습니다.`, true);
        return;
      }
      await triggerInfectionSurvivorEscapeWin();
      return;
    }
    if (it.type === 'rope') {
      const localZ = play.players.find(p => p.alive && p.zone === play.me.zone && p.id !== play.pid && isActiveZombieNow(p.name) && !isZombieBound(p.name));
      if (!localZ) {
        await appendGameLog(`[${fmtClock()}] 현재 구역에 포박할 각성 좀비가 없습니다.`, true);
        return;
      }
      play.me.bag.splice(idx, 1);
      infectionState.boundZombies[localZ.name] = 3;
      sendInfectionEvent({ kind: 'zombie_bound', targetName: localZ.name, hours: 3 }, false);
      await appendGameLog(`[${fmtClock()}] 밧줄로 감염자 [${localZ.name}]을(를) 3시간 동안 포박했다.`, true);
      refreshGameUI();
      return;
    }
    if (it.type === 'barricade') {
      play.me.bag.splice(idx, 1);
      const zId = play.me.zone;
      const zName = ISLAND_ZONES.find(z => z.id === zId)?.name || zId;
      const dur = getPickedChar()?.club === '요리부' ? 3 : 2;
      infectionState.barricades[zId] = (infectionState.barricades[zId] || 0) + dur;
      play.barricadeBuildCount = (play.barricadeBuildCount || 0) + 1;
      zSfx.barricade();
      sendInfectionEvent({ kind: 'barricade_sync', zoneId: zId, left: infectionState.barricades[zId], destroyed: false, logMsg: '' }, false);
      await appendGameLog(`[${fmtClock()}] [${zName}]에 바리케이드를 구축했다. (방어 내구 ${infectionState.barricades[zId]})`, true);
      refreshGameUI();
      drawIslandMap();
      return;
    }

    await _origUseBagItemInf(idx);
  };
}

// =========================================================================
// 13. 경량 Broadcast 동기화 (Base64 DB INSERT 없음!) & 실시간 수신
// =========================================================================
if (typeof broadcastMyStateSync === 'function') {
  const _origBroadcastInf = broadcastMyStateSync;
  broadcastMyStateSync = async function () {
    await _origBroadcastInf();
    if (play.gameMode === 'infection' && !play.isSolo && play.code) {
      const myName = getPickedChar()?.name;
      if (!myName) return;
      sendInfectionEvent({
        kind: 'inf_meta',
        name: myName,
        hp: play.me.alive ? play.me.hp : 0,
        alive: Boolean(play.me.alive),
        isFleeing: infectionState.fleeingUsers.has(myName),
        isVirusPositive: infectionState.myRole === 'infected' || infectionState.myIncubationHours > 0,
        deadAsZombie: infectionState.deadAsZombie.has(myName) || (!play.me.alive && infectionState.myRole === 'infected'),
        zombieHunger: Math.round(infectionState.zombieHunger || 0),
        guardingFor: guardState.guardingFor || null,
        myZombieSlainCount: infectionState.myZombieSlainCount || 0,
        infectedKillCount: infectionState.infectedKillCount || 0
      }, false);
    }
  };
}

async function handleIncomingInfectionEvent(ev) {
  if (!ev || !ev.kind || play.gameMode !== 'infection' || play.finished) return;
  if (ev.evtId) {
    if (processedInfEvtIds.has(ev.evtId)) return;
    processedInfEvtIds.add(ev.evtId);
    if (processedInfEvtIds.size > 500) {
      const oldest = processedInfEvtIds.values().next().value;
      if (oldest !== undefined) processedInfEvtIds.delete(oldest);
    }
  }
  const myName = getPickedChar()?.name;

  if (ev.kind === 'infection_init' && Array.isArray(ev.hosts)) {
    if (infectionState.infectedPool.size === 0) applyInfectionHosts(ev.hosts, ev.initialHosts || ev.hosts, false);
  } else if (ev.kind === 'inf_meta' && ev.name && ev.name !== myName) {
    humanStateMap[ev.name] = {
      ...(humanStateMap[ev.name] || {}),
      hp: ev.hp, alive: ev.alive, isFleeing: ev.isFleeing,
      isVirusPositive: ev.isVirusPositive, deadAsZombie: ev.deadAsZombie,
      zombieHunger: ev.deadAsZombie ? 0 : (ev.zombieHunger ?? humanStateMap[ev.name]?.zombieHunger),
      guardingFor: ev.guardingFor
    };
    if (typeof ev.myZombieSlainCount === 'number') {
      infectionState.survivorSlainByName[ev.name] = ev.myZombieSlainCount;
    }
    if (typeof ev.infectedKillCount === 'number') {
      infectionState.infectedHuntByName[ev.name] = ev.infectedKillCount;
    }
    if (ev.deadAsZombie) {
      infectionState.deadAsZombie.add(ev.name);
      infectionState.infectedPool.delete(ev.name);
    }
    const pRow = play.players.find(p => p.name === ev.name);
    if (pRow) {
      if (typeof ev.hp === 'number') pRow.hp = ev.hp;
      if (typeof ev.alive === 'boolean') pRow.alive = ev.alive;
    }
    refreshGameUI();
  } else if (ev.kind === 'infected_pool_add' && ev.name) {
    infectionState.infectedPool.add(ev.name);
    infectionState.deadAsZombie.delete(ev.name);
    checkInfectionEndConditions();
    refreshGameUI();
    drawIslandMap();
  } else if (ev.kind === 'infected_cured' && ev.name) {
    infectionState.infectedPool.delete(ev.name);
    infectionState.revealedInfected.delete(ev.name);
    infectionState.deadAsZombie.delete(ev.name);
    if (humanStateMap[ev.name]) {
      humanStateMap[ev.name].isVirusPositive = false;
      humanStateMap[ev.name].deadAsZombie = false;
    }
    refreshGameUI();
    drawIslandMap();
  } else if (ev.kind === 'cure_clue_destroyed' && typeof ev.count === 'number') {
    infectionState.destroyedCureCount = Math.max(infectionState.destroyedCureCount || 0, Math.min(10, ev.count));
  } else if (ev.kind === 'flee_sync' && ev.name && ev.name !== myName) {
    if (ev.fleeing) infectionState.fleeingUsers.add(ev.name);
    else infectionState.fleeingUsers.delete(ev.name);
    refreshGameUI();
  } else if (ev.kind === 'zombie_sleep_infect' && ev.to === myName && infectionState.myRole === 'survivor') {
    isSleepingNow = false;
    await appendGameLog(`[${fmtClock()}] 【수면 습격】 불침번 없이 잠든 사이 감염자 [${ev.by}]에게 물려 즉시 감염되었다!`, true);
    await completeMyInfectionConversion(`수면 중 [${ev.by}]에게 물려 즉시 감염`);
  } else if (ev.kind === 'pvp_zchase_start' && ev.chaseId) {
    if ((ev.zombieName === myName || ev.survivorName === myName) && !infectionState.activePvpChase) {
      isSleepingNow = false;
      infectionState.activePvpChase = {
        chaseId: ev.chaseId, zoneId: ev.zoneId,
        zombieName: ev.zombieName, survivorName: ev.survivorName,
        adjIds: ev.adjIds || [], zombiePick: null, survivorPick: null, resolved: false
      };
      openPvpZombieChaseModal(infectionState.activePvpChase);
    }
  } else if (ev.kind === 'pvp_zchase_pick' && ev.chaseId) {
    const s = infectionState.activePvpChase;
    if (s && s.chaseId === ev.chaseId && !s.resolved) {
      if (ev.role === 'zombie') s.zombiePick = ev.pick;
      if (ev.role === 'survivor') s.survivorPick = ev.pick;
      if (s.zombiePick && s.survivorPick) await finalizePvpZombieChase(s);
    }
  } else if (ev.kind === 'sabotage_set' && ev.zoneId) {
    infectionState.sabotagedZones[ev.zoneId] = ev.setter || '보균자';
  } else if (ev.kind === 'sabotage_triggered' && ev.zoneId) {
    delete infectionState.sabotagedZones[ev.zoneId];
    if (ev.setter === myName) await appendGameLog(`[${fmtClock()}] 설치해 둔 보급품 함정에 누군가 걸려 [출혈]을 입었다.`, true);
  } else if (ev.kind === 'ally_infection_hint' && ev.to === myName && ev.suspectName) {
    if (!infectionState.allySuspicionShown[ev.suspectName]) {
      infectionState.allySuspicionShown[ev.suspectName] = true;
      openAllySuspicionEscapeModal(ev.suspectName);
    }
  } else if (ev.kind === 'zombie_bound' && ev.targetName && ev.sender !== myName) {
    infectionState.boundZombies[ev.targetName] = ev.hours || 3;
    refreshGameUI();
  } else if (ev.kind === 'zombie_slain' && ev.targetName) {
    infectionState.deadAsZombie.add(ev.targetName);
    if (infectionState.infectedPool.has(ev.targetName)) {
      infectionState.infectedPool.delete(ev.targetName);
      infectionState.slainZombieCount++;
    }
    delete infectionState.boundZombies[ev.targetName];
    delete infectionState.npcZombieHunger[ev.targetName];
    const deadZ = play.players.find(pl => pl.name === ev.targetName);
    if (deadZ) { deadZ.alive = false; deadZ.hp = 0; }
    if (humanStateMap[ev.targetName]) {
      humanStateMap[ev.targetName].alive = false;
      humanStateMap[ev.targetName].hp = 0;
      humanStateMap[ev.targetName].deadAsZombie = true;
    }
    if (ev.targetName === myName && infectionState.myRole === 'infected' && !infectionState.slainHandled) {
      await handleMeDead(`${ev.sender || '생존자'}의 ${ev.causeLabel || '대좀비 토벌'}`);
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
      if (ev.logMsg && ev.sender !== myName) await appendGameLog(`[${fmtClock()}] ${ev.logMsg}`, true);
    }
    drawIslandMap();
    refreshGameUI();
  } else if (ev.kind === 'infection_vaccine_win' && !endgameTriggered) {
    if (infectionState.myRole !== 'infected') {
      await triggerInfectionSurvivorEscapeWin(ev.hero || null);
    } else {
      endgameTriggered = true;
      play.deathReason = '생존자 진영 백신 탈출 성공 (감염자 패배)';
      play.deathRank = 2;
      await recordCharResult(2, false);
      await finishAndCleanupRoom('감염식 종료', play.deathReason, 2, true);
    }
  }
}

// (감염식 실시간 수신은 game.js bindGameRealtime()에서 subscribe() 전에 직접 연결됨)

if (typeof cleanupAllInGameBackgroundTasks === 'function') {
  const _origCleanupInf = cleanupAllInGameBackgroundTasks;
  cleanupAllInGameBackgroundTasks = function () {
    _origCleanupInf();
    stopInfectionChaseTimers();
    if (infectionState?.ambientTimer) { clearInterval(infectionState.ambientTimer); infectionState.ambientTimer = null; }
    if (infectionState?.hostSyncTimer) { clearInterval(infectionState.hostSyncTimer); infectionState.hostSyncTimer = null; }
  };
}

if (typeof closeCenterModal === 'function') {
  const _origCloseModalInf = closeCenterModal;
  closeCenterModal = function () {
    stopInfectionChaseTimers();
    if (infectionState?.activePvpChase && !infectionState.activePvpChase.resolved) {
      infectionState.activePvpChase.resolved = true;
      infectionState.activePvpChase = null;
    }
    if (play.gameMode === 'infection') setInfectionFleeing(false);
    _origCloseModalInf();
  };
}

// =========================================================================
// 14. 승리 판정, 결과 보고서 요약 & HTML 기록부 통합
// =========================================================================
function amIInfectionMvp(winType, vaccineHeroName = null) {
  const myName = getPickedChar()?.name;
  if (!play.me.alive) return false;
  if (winType === 'vaccine') {
    return Boolean((vaccineHeroName && vaccineHeroName === myName) || play.vaccineCrafted);
  }
  if (winType === 'surv_end') {
    const mySlain = infectionState.myZombieSlainCount || 0;
    if (mySlain <= 0) return false;
    const otherMax = Math.max(0, ...Object.entries(infectionState.survivorSlainByName || {})
      .filter(([nm]) => nm !== myName)
      .map(([, v]) => Number(v || 0)));
    return mySlain >= otherMax;
  }
  if (winType === 'zombie_win') {
    const myHunt = infectionState.infectedKillCount || 0;
    if (myHunt <= 0) return false;
    const otherMax = Math.max(0, ...Object.entries(infectionState.infectedHuntByName || {})
      .filter(([nm]) => nm !== myName)
      .map(([, v]) => Number(v || 0)));
    return myHunt >= otherMax;
  }
  return false;
}

function checkInfectionEndConditions() {
  if (!infectionState.active || endgameTriggered || play.finished) return;
  const aliveList = (play.players || []).filter(p => p.alive && (p.hp ?? MAX_HP) > 0 && !infectionState.deadAsZombie.has(p.name));
  if (!aliveList.length) return;

  const aliveSurv = aliveList.filter(p => !infectionState.infectedPool.has(p.name));
  const aliveInf = aliveList.filter(p => infectionState.infectedPool.has(p.name));

  if (aliveSurv.length === 0) {
    endgameTriggered = true;
    const amIInf = infectionState.myRole === 'infected';
    const isMvp = amIInf && amIInfectionMvp('zombie_win');
    const finalRank = isMvp ? 1 : 2;
    const winTag = isMvp ? '감염자 최다 사냥 1위(MVP) · 섬 장악 승리' : (amIInf ? '감염자 진영 섬 장악 승리' : '변이 바이러스 전원 감염 패배');
    startCutscene([
      { visual: `<div style="font-size:22px;">【 感染式 · 마지막 불빛의 소멸 】</div>`, text: `섬의 모든 구역에서 생존자의 발소리가 끊겼다.` },
      { visual: `<div style="font-size:20px;font-weight:bold;">${esc(winTag)}</div>`, text: amIInf ? `섬 전체가 변이체의 영역이 되었다. 제 57회 감염식 종료.` : `결국 누구도 백신을 완성하지 못한 채 섬이 잠식되었다.` }
    ], async () => {
      play.deathReason = winTag;
      play.deathRank = finalRank;
      await recordCharResult(finalRank, amIInf);
      await finishAndCleanupRoom('감염식 종료', play.deathReason, finalRank, true);
    }, '第 57 回 · 感染式 終幕');
    return;
  }

  if (infectionState.firstNightReached && aliveInf.length === 0) {
    endgameTriggered = true;
    const isMvp = infectionState.myRole !== 'infected' && amIInfectionMvp('surv_end');
    const finalRank = isMvp ? 1 : 2;
    const winTag = isMvp ? '최다 감염체 토벌 1위(MVP) · 모든 감염자 소탕 생환' : '모든 감염자 소탕 및 생존자 진영 승리';
    startCutscene([
      { visual: `<div style="font-size:22px;">【 感染式 · 어둠의 종식 】</div>`, text: `마지막 변이체가 쓰러지며 섬을 뒤덮었던 어둠이 걷혔다.` },
      { visual: `<div style="font-size:20px;font-weight:bold;">${esc(winTag)}</div>`, text: `모든 감염자가 소탕되어 격리가 해제되었다.` }
    ], async () => {
      play.deathReason = winTag;
      play.deathRank = finalRank;
      await recordCharResult(finalRank, true);
      await finishAndCleanupRoom('감염식 생존 승리', play.deathReason, finalRank, true);
    }, '第 57 回 · 生還 終幕');
  }
}

async function triggerInfectionSurvivorEscapeWin(remoteHeroName = null) {
  if (endgameTriggered) return;
  endgameTriggered = true;
  const myName = getPickedChar()?.name;
  const heroName = remoteHeroName || myName;
  if (!remoteHeroName) {
    sendInfectionEvent({ kind: 'infection_vaccine_win', hero: myName }, true);
  }
  const isMvp = amIInfectionMvp('vaccine', heroName);
  const finalRank = isMvp ? 1 : 2;
  const winTag = isMvp ? '백신 제조·호출 1위(MVP) · 구조 헬기 탈출 승리' : '완성된 백신 확보 및 생존자 진영 탈출 승리';
  startCutscene([
    { visual: `<div style="font-size:22px;">【 構造 헬기 호출 · 백신 확보 】</div>`, text: `완성된 백신의 생체 인증 코드가 전송되며 구조 헬기가 해안 상공에 하강했다.` },
    { visual: `<div style="font-size:20px;font-weight:bold;">${esc(winTag)}</div>`, text: `살아남은 실험체들은 무사히 헬기에 올라 섬을 벗어났다.` }
  ], async () => {
    play.deathReason = winTag;
    play.deathRank = finalRank;
    await recordCharResult(finalRank, true);
    await finishAndCleanupRoom('백신 탈출 승리', play.deathReason, finalRank, true);
  }, '第 57 回 · 脫出 終幕');
}

function buildInfectionExportSummaryHtml(cause) {
  if (play.gameMode !== 'infection') return '';
  const finalCauseStr = String(play.deathReason || cause || '');
  const winnerTeam = (finalCauseStr.includes('장악 승리') || finalCauseStr.includes('전원 감염'))
    ? '감염자(좀비) 진영 승리' : '생존자(인간) 진영 승리';
  const allP = play.players || [];
  const surv = allP.filter(p => !infectionState.infectedPool.has(p.name) && !infectionState.deadAsZombie.has(p.name));
  const inf = allP.filter(p => infectionState.infectedPool.has(p.name) || infectionState.deadAsZombie.has(p.name));
  const fmtLine = (p) => {
    const zName = ISLAND_ZONES.find(z => z.id === p.zone)?.name || p.zone || '불명';
    const isExt = infectionState.deadAsZombie.has(p.name);
    const stTxt = p.alive && !isExt ? `생존 · [${zName}]` : `${isExt ? '소멸' : '사망'} · [${zName}]`;
    return `<li><strong>${esc(p.name)}</strong> (${p.is_npc ? 'NPC' : '유저'} · ${esc(p.club || '-')}) — ${esc(stTxt)}</li>`;
  };
  return `
    <section class="zone-block" style="margin-bottom:16px;">
      <div class="zone-header"><span>■ 제 57 회 감염식 최종 진영 기록</span><span>${esc(winnerTeam)}</span></div>
      <div class="zone-body" style="font-size:12px;line-height:1.65;">
        <div><strong>[생존자 진영 (${surv.length}명)]</strong></div>
        <ul style="margin:2px 0 8px 18px;padding:0;">${surv.length ? surv.map(fmtLine).join('') : '<li>없음</li>'}</ul>
        <div><strong>[감염자 진영 (${inf.length}명)]</strong></div>
        <ul style="margin:2px 0 0 18px;padding:0;">${inf.length ? inf.map(fmtLine).join('') : '<li>없음</li>'}</ul>
      </div>
    </section>`;
}

// =========================================================================
// 15. 지도·상단 참가자 창·인게임 UI 통합 렌더링 (네이비/모노 완벽 호환!)
// =========================================================================
if (typeof drawIslandMap === 'function') {
  const _origDrawMapInf = drawIslandMap;
  let _lastInfMapOverlayKey = '';
  drawIslandMap = function (force = false) {
    if (play.gameMode !== 'infection') {
      _lastInfMapOverlayKey = '';
      return _origDrawMapInf(force);
    }
    const cv = document.getElementById('islandCanvas');
    if (!cv) return;
    const isMono = document.body.classList.contains('theme-mono');
    const amIZ = amIActiveZombieNow();
    const myName = getPickedChar()?.name;
    const smellZones = new Set();
    if (amIZ) {
      play.players.forEach(p => {
        if (!p.alive || (p.hp ?? MAX_HP) <= 0 || p.name === myName || infectionState.infectedPool.has(p.name)) return;
        if ((p.hp ?? MAX_HP) <= 4) smellZones.add(p.zone);
      });
    }
    const barKey = Object.entries(infectionState.barricades || {}).filter(([, v]) => v > 0).map(([k, v]) => `${k}:${v}`).sort().join(',');
    const smellKey = Array.from(smellZones).sort().join(',');
    const curH = Math.floor((play.minutes % 1440) / 60);
    const isNight = !(curH >= 6 && curH < 18);
    const infKey = `${cv.clientWidth || 460}x${cv.clientHeight || 254}|${isMono ? 1 : 0}|${isNight ? 1 : 0}|${play.me.alive ? 1 : 0}|${play.me.zone}|${(play.banned || []).join(',')}|${(play.nextBanned || []).join(',')}|${barKey}|${amIZ ? 1 : 0}|${smellKey}`;
    if (!force && _lastInfMapOverlayKey === infKey) return;
    _lastInfMapOverlayKey = infKey;

    _origDrawMapInf(true);
    const dpr = window.devicePixelRatio || 1;
    const sx = (cv.clientWidth || 460) / 460;
    const sy = (cv.clientHeight || 254) / 244;
    const cx = cv.getContext('2d');
    cx.save();
    cx.scale(dpr, dpr);

    ISLAND_ZONES.forEach(z => {
      if ((infectionState.barricades[z.id] || 0) > 0 && !play.banned.includes(z.id)) {
        cx.strokeStyle = isMono ? '#2D2D2D' : '#8eb8ff';
        cx.lineWidth = 2;
        cx.strokeRect(z.x * sx - 7, z.y * sy - 7, 14, 14);
      }
    });

    if (amIZ) {
      smellZones.forEach(zid => {
        const z = ISLAND_ZONES.find(x => x.id === zid);
        if (!z || play.banned.includes(z.id)) return;
        cx.strokeStyle = isMono ? '#2D2D2D' : '#b84a4a';
        cx.lineWidth = 2;
        cx.beginPath();
        cx.arc(z.x * sx, z.y * sy, 15, 0, Math.PI * 2);
        cx.stroke();
        cx.fillStyle = isMono ? '#2D2D2D' : '#e07a7a';
        cx.font = 'bold 10px DungGeunMo, monospace';
        cx.textAlign = 'center';
        cx.fillText('피냄새', z.x * sx, z.y * sy - 11 * sy);
      });
    }
    cx.restore();
  };
}

if (typeof renderTopUserStatusStrip === 'function') {
  const _origRenderStripInf = renderTopUserStatusStrip;
  renderTopUserStatusStrip = function () {
    if (play.gameMode !== 'infection') return _origRenderStripInf();
    const strip = document.getElementById('refUserStatusStrip');
    if (!strip) return;
    if (play.isSolo) {
      if (strip.dataset.renderKey !== 'inf_solo') { strip.dataset.renderKey = 'inf_solo'; strip.innerHTML = ''; }
      return;
    }
    const myName = getPickedChar()?.name;
    const myAllies = play.me.allies || [];
    const others = (play.players || []).filter(p => !p.is_npc && p.name !== myName && !myAllies.includes(p.name));
    if (!others.length) {
      if (strip.dataset.renderKey !== 'inf_empty') { strip.dataset.renderKey = 'inf_empty'; strip.innerHTML = ''; }
      return;
    }

    const amIInfViewer = infectionState.myRole === 'infected';
    const infStripKey = `inf|${amIInfViewer ? 1 : 0}|` + others.map(p => {
      const hSync = humanStateMap[p.name] || {};
      const isExt = infectionState.deadAsZombie.has(p.name) || Boolean(hSync.deadAsZombie);
      const hp = typeof p.hp === 'number' ? p.hp : (typeof hSync.hp === 'number' ? hSync.hp : MAX_HP);
      const alive = !isExt && p.alive !== false && hSync.alive !== false && hp > 0;
      const isRev = (amIInfViewer && infectionState.infectedPool.has(p.name)) || infectionState.revealedInfected.has(p.name);
      const isFl = infectionState.fleeingUsers.has(p.name) || Boolean(hSync.isFleeing);
      const zH = isRev ? Math.max(0, Math.min(100, Number(hSync.zombieHunger ?? hSync.hunger ?? 100))) : 0;
      return `${p.id}:${hp}:${alive ? 1 : 0}:${isExt ? 1 : 0}:${isRev ? 1 : 0}:${isFl ? 1 : 0}:${zH}`;
    }).join('|');
    if (strip.dataset.renderKey === infStripKey) return;
    strip.dataset.renderKey = infStripKey;

    strip.innerHTML = others.map(p => {
      const hSync = humanStateMap[p.name] || {};
      const isExt = infectionState.deadAsZombie.has(p.name) || Boolean(hSync.deadAsZombie);
      const hp = typeof p.hp === 'number' ? p.hp : (typeof hSync.hp === 'number' ? hSync.hp : MAX_HP);
      const alive = !isExt && p.alive !== false && hSync.alive !== false && hp > 0;
      const avUrl = safeImgUrl(getParticipantAvatar(p.name));
      const avHtml = avUrl ? `<img src="${avUrl}" alt="">` : esc(p.name.slice(0, 1));
      const isRevealedZ = (amIInfViewer && infectionState.infectedPool.has(p.name)) || infectionState.revealedInfected.has(p.name);

      let pct = Math.max(0, Math.min(100, Math.round((hp / MAX_HP) * 100)));
      let fillCls = 'ref-user-pill-fill';
      let label = `HP ${hp}/${MAX_HP}`;

      if (!alive) {
        pct = 0;
        label = isExt ? '소멸 (탈락)' : '사망 (탈락)';
      } else if (isRevealedZ) {
        const zH = Math.max(0, Math.min(100, Number(hSync.zombieHunger ?? hSync.hunger ?? 100)));
        pct = zH;
        fillCls = 'ref-user-pill-fill inf-zomb-pill';
        label = `감염체 · 허기 ${zH}/100`;
      } else if (infectionState.fleeingUsers.has(p.name) || hSync.isFleeing) {
        label = `도주중 · HP ${hp}/${MAX_HP}`;
      }

      return `
        <div class="ref-user-pill${alive ? '' : ' dead'}">
          <div class="ref-user-pill-av">${avHtml}</div>
          <div style="min-width:0;">
            <div class="ref-user-pill-top">
              <span style="overflow:hidden;text-overflow:ellipsis;">${esc(p.name)}</span>
              <span class="ref-user-seal">No.${p.exp_number || '?'}</span>
            </div>
            <div class="ref-user-pill-bar"><div class="${fillCls}" style="width:${pct}%;"></div></div>
            <div class="ref-user-pill-sub"><span>${esc(label)}</span></div>
          </div>
        </div>`;
    }).join('');
  };
}

if (typeof refreshGameUI === 'function') {
  const _origRefreshUIInf = refreshGameUI;
  refreshGameUI = function () {
    _origRefreshUIInf();
    if (play.gameMode !== 'infection') return;

    const myName = getPickedChar()?.name;
    const isNight = isInfectionNightNow();
    const amIInf = infectionState.myRole === 'infected';
    const amIActiveZ = amIActiveZombieNow();

    Object.keys(infectionState.weakenedZonesVisitLock).forEach(zid => {
      if (zid !== play.me.zone) delete infectionState.weakenedZonesVisitLock[zid];
    });

    const survCnt = (play.players || []).filter(p => p.alive && (p.hp ?? MAX_HP) > 0 && !infectionState.deadAsZombie.has(p.name) && !infectionState.infectedPool.has(p.name)).length;
    const zombCnt = getAliveInfectedCount();
    const aliveBanner = document.getElementById('refAliveBanner');
    if (aliveBanner) {
      aliveBanner.textContent = amIInf
        ? `생존자 ${survCnt}명 · 감염자 ${zombCnt}체 (소멸 ${infectionState.slainZombieCount || 0}체)`
        : `남은 생존자 : ${survCnt}명`;
    }

    const locTag = document.getElementById('refLocTag');
    const curBar = infectionState.barricades[play.me.zone] || 0;
    if (locTag && curBar > 0 && !play.actionKind) {
      const zObj = ISLAND_ZONES.find(z => z.id === play.me.zone);
      locTag.textContent = `위치: ${zObj ? zObj.name : play.me.zone} [봉쇄:${curBar}]`;
    }

    const hpTxtEl = document.getElementById('refHpTxt');
    const hpBarEl = document.getElementById('refHpBar');
    const hgTxtEl = document.getElementById('refHgTxt');
    const hgBarEl = document.getElementById('refHgBar');
    if (amIInf) {
      const zH = Math.max(0, Math.min(100, Number(infectionState.zombieHunger ?? 100)));
      play.me.hunger = Math.round(zH);
      if (hpTxtEl) hpTxtEl.textContent = isNight ? '변이체' : `${play.me.hp} / ${MAX_HP}`;
      if (hpBarEl) {
        hpBarEl.classList.toggle('inf-zomb-hp', isNight);
        if (isNight) hpBarEl.style.width = '100%';
      }
      if (hgTxtEl) hgTxtEl.textContent = `${Math.round(zH)} / 100`;
      if (hgBarEl) {
        hgBarEl.classList.add('inf-zomb-hg');
        hgBarEl.style.width = `${zH}%`;
      }
    } else {
      if (hpBarEl) hpBarEl.classList.remove('inf-zomb-hp');
      if (hgBarEl) hgBarEl.classList.remove('inf-zomb-hg');
    }

    const gearEl = document.getElementById('refMyGearState');
    if (gearEl) {
      const roleSpan = amIInf
        ? `<span class="inf-role-zomb">${isNight ? '[감염자 · 야간 각성]' : '[보균자 · 주간 위장]'}</span>`
        : `<span class="inf-role-surv">[생존자 · 인간]</span>`;
      const incTxt = infectionState.myIncubationHours > 0 ? ` · 정착까지 ${infectionState.myIncubationHours}h` : '';
      const barTxt = curBar > 0 ? ` · 봉쇄(${curBar})` : '';
      const guardTxt = guardState.myGuard ? ` · 불침번(${guardState.myGuard})` : '';
      const boundLeft = myName ? (infectionState.boundZombies[myName] || 0) : 0;
      const boundTxt = boundLeft > 0 ? ` · 포박(${boundLeft}h)` : '';

      const nextGearHtml = amIActiveZ
        ? `<div>진영: ${roleSpan}${boundTxt}</div><div>상태: 야간 변이체</div>`
        : `<div>진영: ${roleSpan}${incTxt}${barTxt}${guardTxt}</div>` + (gearEl.dataset.baseKey || gearEl.innerHTML.replace(/<div[^>]*>진영:[\s\S]*?<\/div>/g, ''));
      if (gearEl.dataset.infKey !== nextGearHtml) {
        gearEl.dataset.infKey = nextGearHtml;
        gearEl.innerHTML = nextGearHtml;
      }
    }

    // 감염자 비밀 공작 패널 (잠자기/자결 줄 대체)
    const btnSleep = document.getElementById('refBtnSleep');
    const halfRow = btnSleep ? btnSleep.closest('.ref-act-half-row') : null;
    const actCol = document.getElementById('refActionCol');
    if (actCol) {
      let sabBox = document.getElementById('refZombieDaySabotageBox');
      if (play.me.alive && !play.finished && amIInf) {
        if (halfRow) halfRow.style.display = 'none';
        const charges = infectionState.trapCharges || 0;
        const prog = infectionState.huntProgressCount || 0;
        const lockedWeaken = Boolean(infectionState.weakenedZonesVisitLock[play.me.zone]);
        const html = `
          <button type="button" class="ref-act-btn" ${isNight || charges <= 0 ? 'disabled' : ''} style="font-size:11px;padding:4px 2px;" onclick="doZombieDaySabotage('trap')">함정(${charges} · ${prog}/2)</button>
          <button type="button" class="ref-act-btn" ${isNight || lockedWeaken ? 'disabled' : ''} style="font-size:11px;padding:4px 2px;" onclick="doZombieDaySabotage('unlock')">${lockedWeaken ? '방벽약화(대기)' : '방벽약화'}</button>
          <button type="button" class="ref-act-btn" ${isNight ? 'disabled' : ''} style="font-size:11px;padding:4px 2px;" onclick="doZombieDaySabotage('destroy_cure')">단서폐기</button>
          <button type="button" class="ref-act-btn" style="font-size:11px;padding:4px 2px;" onclick="actRefSuicide()">자결</button>`;
        if (!sabBox) {
          sabBox = document.createElement('div');
          sabBox.id = 'refZombieDaySabotageBox';
          sabBox.className = 'inf-sab-grid';
          const nearBar = actCol.querySelector('.ref-panel-bar');
          if (nearBar) actCol.insertBefore(sabBox, nearBar);
          else actCol.appendChild(sabBox);
        }
        if (sabBox.dataset.key !== html) {
          sabBox.dataset.key = html;
          sabBox.innerHTML = html;
        }
      } else {
        if (halfRow) halfRow.style.display = '';
        if (sabBox) sabBox.remove();
      }
    }

    if (!play.me.alive || play.finished) return;

    // 같은 구역 목록: data-player-name 정확 매칭!
    const nearEl = document.getElementById('refNearList');
    if (!nearEl) return;
    nearEl.querySelectorAll('.ref-near-entry').forEach(entry => {
      const pName = entry.dataset.playerName;
      if (!pName) return;
      const p = play.players.find(pl => pl.alive && pl.name === pName && pl.zone === play.me.zone);
      if (!p) return;

      const nameDiv = entry.querySelector('.ref-near-name');
      const btns = entry.querySelector('.ref-near-btns');
      const isTgtInf = infectionState.infectedPool.has(p.name) && !infectionState.deadAsZombie.has(p.name);
      const isTgtActiveZ = isActiveZombieNow(p.name);
      const isRevealed = infectionState.revealedInfected.has(p.name);
      const boundHrs = infectionState.boundZombies[p.name] || 0;
      const boundBadge = boundHrs > 0 ? `<span class="inf-badge">포박 ${boundHrs}h</span>` : '';

      if (amIInf && isTgtInf) {
        if (nameDiv) nameDiv.innerHTML = `${esc(p.name)} <span class="inf-badge">${isNight ? '감염자·아군' : '보균자·아군'}</span>${boundBadge}`;
        if (btns) btns.innerHTML = `<span style="font-size:10px;opacity:0.8;">같은 감염자 진영</span>`;
      } else if (isRevealed) {
        if (nameDiv) nameDiv.innerHTML = `${esc(p.name)} <span class="inf-badge">감염자</span>${boundBadge}`;
        if (btns) {
          if (!isNight) {
            btns.innerHTML = `<button type="button" class="ref-mini-btn inf-btn-alert" onclick="startBattleModal('${jsArg(p.id)}')">정체 발각 토벌</button>`;
          } else if (boundHrs > 0) {
            btns.innerHTML = (canKillZombieWithEquippedWeapon() || getZombieSlayItemInBag())
              ? `<button type="button" class="ref-mini-btn inf-btn-alert" onclick="startBattleModal('${jsArg(p.id)}')">포박 좀비 처치</button>`
              : `<span style="font-size:10px;opacity:0.8;">포박됨</span>`;
          } else if (isTgtActiveZ) {
            const slay = getZombieSlayItemInBag();
            btns.innerHTML = `<button type="button" class="ref-mini-btn inf-btn-alert" onclick="startBattleModal('${jsArg(p.id)}')">도주 / 대응</button>`
              + (slay ? ` <button type="button" class="ref-mini-btn inf-btn-alert" onclick="useBagItem(${slay.idx})">${esc(slay.item.name)}</button>` : '');
          }
        }
      } else if (amIActiveZ) {
        const cdUntil = Math.max(infectionState.globalHuntCooldownUntil || 0, infectionState.attackCooldowns[p.name] || 0);
        const cdLeft = Math.max(0, Math.ceil((cdUntil - Date.now()) / 1000));
        const isChase = infectionState.chaseTargetName === p.name;
        if (isChase && nameDiv) nameDiv.innerHTML = `${esc(p.name)} <span class="inf-badge">추격대상</span>`;
        if (btns) {
          btns.innerHTML = cdLeft > 0
            ? `<button type="button" class="ref-mini-btn" disabled style="opacity:0.5;">숨 고르기 (${cdLeft}s)</button>`
            : `<button type="button" class="ref-mini-btn inf-btn-alert" onclick="startBattleModal('${jsArg(p.id)}')">${isChase ? '추격 덮치기' : '덮치기'}</button>`;
        }
      } else if (!isSleepingNow && btns) {
        let gReq = btns.querySelector('.z-guard-req-btn');
        if (!gReq) {
          gReq = document.createElement('button');
          gReq.type = 'button';
          gReq.className = 'ref-mini-btn z-guard-btn z-guard-req-btn';
          gReq.onclick = () => requestNonAllyGuard(p.name);
          btns.appendChild(gReq);
          if (isHumanPlayerName(p.name)) {
            const gOff = document.createElement('button');
            gOff.type = 'button';
            gOff.className = 'ref-mini-btn z-guard-btn z-guard-off-btn';
            gOff.textContent = '불침번 서주기';
            gOff.onclick = () => offerNonAllyGuard(p.name);
            btns.appendChild(gOff);
          }
        }
        gReq.textContent = guardState.myGuard === p.name ? '불침번 중' : '불침번 부탁';
        gReq.disabled = guardState.myGuard === p.name;
      }
    });
  };
}
const DISTRACTION_HOSTS = [
  "youtube.com",
  "netflix.com",
  "tiktok.com",
  "instagram.com",
  "twitch.tv"
];

function isDistractionHost(hostname = "") {
  const h = hostname.toLowerCase();
  return DISTRACTION_HOSTS.some((d) => h.includes(d));
}

function getDefaultConfig(hostname = "") {
  return {
    focusMin: isDistractionHost(hostname) ? 15 : 25,
    breakMin: 5
  };
}

function getXpForNextLevel(level) {
  return level * 100;
}

const bgState = {
  xp: 0,
  level: 1,
  completedPomos: 0,
  siteTimers: {},
  position: null,
  timer: {
    running: false,
    phase: "focus", // 'focus' | 'break'
    hostname: "",
    focusMin: 25,
    breakMin: 5,
    remainingSec: 25 * 60,
    lastTickMs: Date.now()
  }
};

let stateLoaded = false;

function persistAll() {
  chrome.storage.local.set({
    cozyPetState: {
      xp: bgState.xp,
      level: bgState.level,
      completedPomos: bgState.completedPomos,
      siteTimers: bgState.siteTimers,
      position: bgState.position
    },
    cozyBgTimer: bgState.timer
  });
}

function broadcastTimer() {
  const payload = getSnapshot();
  chrome.tabs.query({}, (tabs) => {
    for (const tab of tabs) {
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { type: "TIMER_SYNC", data: payload }).catch(() => {});
      }
    }
  });
}

function getSnapshot() {
  return {
    xp: bgState.xp,
    level: bgState.level,
    completedPomos: bgState.completedPomos,
    siteTimers: bgState.siteTimers,
    position: bgState.position,
    timer: { ...bgState.timer },
    isDistraction: isDistractionHost(bgState.timer.hostname)
  };
}

function addXp(amount) {
  bgState.xp += amount;
  let leveledUp = false;
  while (bgState.xp >= getXpForNextLevel(bgState.level)) {
    bgState.xp -= getXpForNextLevel(bgState.level);
    bgState.level++;
    leveledUp = true;
  }
  return leveledUp;
}

function showCompletionNotification(title, message) {
  if (!chrome.notifications) return;
  chrome.notifications.create({
    type: "basic",
    iconUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    title,
    message,
    priority: 1
  });
}

function advanceTimerByElapsed() {
  const t = bgState.timer;
  const now = Date.now();
  const elapsedSec = Math.floor((now - (t.lastTickMs || now)) / 1000);

  if (!t.running) {
    t.lastTickMs = now;
    return false;
  }

  if (elapsedSec <= 0) return false;
  t.lastTickMs += elapsedSec * 1000;

  let remaining = elapsedSec;
  let changed = false;

  while (remaining > 0 && t.running) {
    if (t.remainingSec > remaining) {
      t.remainingSec -= remaining;
      remaining = 0;
      changed = true;
    } else {
      remaining -= t.remainingSec;
      changed = true;

      if (t.phase === "focus") {
        bgState.completedPomos++;
        const leveledUp = addXp(35);
        t.phase = "break";
        t.remainingSec = Math.max(1, t.breakMin) * 60;
        showCompletionNotification(
          leveledUp ? `🎉 레벨 업! Lv.${bgState.level} 달성` : "🍅 집중 세션 완료!",
          leveledUp
            ? `도트 고양이가 Lv.${bgState.level}이 되었어요! ${t.breakMin}분간 휴식해요.`
            : `${t.breakMin}분 휴식 타이머가 시작되었습니다. 스트레칭 한 번 해요!`
        );
      } else {
        addXp(15);
        t.phase = "focus";
        t.remainingSec = Math.max(1, t.focusMin) * 60;
        showCompletionNotification(
          "☕ 휴식 종료!",
          `다시 ${t.focusMin}분 집중 타임 시작! 오늘도 잘 해내고 있어요.`
        );
      }
    }
  }

  if (changed) {
    persistAll();
    broadcastTimer();
  }
  return changed;
}

// 초기 로드
chrome.storage.local.get(["cozyPetState", "cozyBgTimer"], (res) => {
  if (res?.cozyPetState) {
    bgState.xp = res.cozyPetState.xp || 0;
    bgState.level = res.cozyPetState.level || 1;
    bgState.completedPomos = res.cozyPetState.completedPomos || 0;
    bgState.siteTimers = { ...(res.cozyPetState.siteTimers || {}) };
    bgState.position = res.cozyPetState.position || null;
  }
  if (res?.cozyBgTimer) {
    Object.assign(bgState.timer, res.cozyBgTimer);
  }
  stateLoaded = true;
  advanceTimerByElapsed();
  persistAll();
});

// 1초 간격 백그라운드 틱 + 알람 백업
setInterval(() => {
  if (!stateLoaded) return;
  advanceTimerByElapsed();
}, 1000);

chrome.alarms.create("cozyPetKeepAlive", { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "cozyPetKeepAlive" && stateLoaded) {
    advanceTimerByElapsed();
  }
});

// 메시지 핸들러
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!stateLoaded) {
    sendResponse(getSnapshot());
    return true;
  }

  advanceTimerByElapsed();

  if (msg.type === "INIT_SITE") {
    const hostname = (msg.hostname || "").toLowerCase();
    const savedCfg = bgState.siteTimers[hostname];
    const cfg = savedCfg || getDefaultConfig(hostname);

    if (!bgState.timer.running) {
      bgState.timer.hostname = hostname;
      bgState.timer.focusMin = cfg.focusMin;
      bgState.timer.breakMin = cfg.breakMin;
      bgState.timer.phase = "focus";
      bgState.timer.remainingSec = cfg.focusMin * 60;
      bgState.timer.lastTickMs = Date.now();

      // 딴짓 사이트 첫 방문 시 자동 시작
      if (msg.autoStartDistraction && isDistractionHost(hostname) && !savedCfg) {
        bgState.timer.running = true;
      }
      persistAll();
    }
    sendResponse(getSnapshot());
    return true;
  }

  if (msg.type === "TOGGLE_TIMER") {
    const t = bgState.timer;
    t.running = !t.running;
    t.lastTickMs = Date.now();
    persistAll();
    broadcastTimer();
    sendResponse(getSnapshot());
    return true;
  }

  if (msg.type === "RESET_TIMER") {
    const t = bgState.timer;
    const hostname = (msg.hostname || t.hostname || "").toLowerCase();
    const cfg = bgState.siteTimers[hostname] || getDefaultConfig(hostname);
    t.running = false;
    t.phase = "focus";
    t.hostname = hostname;
    t.focusMin = cfg.focusMin;
    t.breakMin = cfg.breakMin;
    t.remainingSec = cfg.focusMin * 60;
    t.lastTickMs = Date.now();
    persistAll();
    broadcastTimer();
    sendResponse(getSnapshot());
    return true;
  }

  if (msg.type === "SAVE_SITE_TIMER") {
    const hostname = (msg.hostname || bgState.timer.hostname || "").toLowerCase();
    const focusMin = Math.max(1, Math.min(180, parseInt(msg.focusMin, 10) || 25));
    const breakMin = Math.max(1, Math.min(60, parseInt(msg.breakMin, 10) || 5));

    bgState.siteTimers[hostname] = { focusMin, breakMin };
    const t = bgState.timer;
    t.hostname = hostname;
    t.focusMin = focusMin;
    t.breakMin = breakMin;
    if (!t.running) {
      t.phase = "focus";
      t.remainingSec = focusMin * 60;
    }
    t.lastTickMs = Date.now();
    persistAll();
    broadcastTimer();
    sendResponse(getSnapshot());
    return true;
  }

  if (msg.type === "GAIN_XP") {
    const amount = Math.max(1, parseInt(msg.amount, 10) || 5);
    const prevLevel = bgState.level;
    const leveledUp = addXp(amount);
    persistAll();
    broadcastTimer();
    sendResponse({
      snapshot: getSnapshot(),
      leveledUp,
      newLevel: bgState.level,
      prevLevel
    });
    return true;
  }

  if (msg.type === "SAVE_POSITION") {
    bgState.position = msg.position;
    persistAll();
    sendResponse(getSnapshot());
    return true;
  }

  sendResponse(getSnapshot());
  return true;
});
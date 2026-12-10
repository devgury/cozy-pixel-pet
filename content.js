(() => {
  if (document.getElementById("cozy-pet-host")) return;

  const hostname = location.hostname.toLowerCase();
  const isDistractionDefault =
    hostname.includes("youtube.com") ||
    hostname.includes("netflix.com") ||
    hostname.includes("tiktok.com") ||
    hostname.includes("instagram.com") ||
    hostname.includes("twitch.tv");

  const defaultSiteConfig = {
    focusMin: isDistractionDefault ? 15 : 25,
    breakMin: 5
  };

  // ==========================================
  // 1. Shadow DOM 컨테이너 및 스타일
  // ==========================================
  const host = document.createElement("div");
  host.id = "cozy-pet-host";
  host.style.cssText = `
    position: fixed;
    z-index: 2147483647;
    bottom: 24px;
    right: 24px;
    pointer-events: none;
  `;
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      * {
        box-sizing: border-box;
      }
      .wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        pointer-events: auto;
        user-select: none;
        font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
        position: relative;
      }
      .bubble {
        background: #fffdf9;
        color: #4a3f35;
        border: 2px solid #d4c4b5;
        border-radius: 12px;
        padding: 8px 12px;
        font-size: 12px;
        line-height: 1.45;
        max-width: 220px;
        margin-bottom: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        opacity: 0;
        transform: translateY(6px);
        transition: opacity 0.25s ease, transform 0.25s ease;
        text-align: center;
        word-break: keep-all;
      }
      .bubble.show {
        opacity: 1;
        transform: translateY(0);
      }
      .status-row {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-bottom: 6px;
      }
      .lv-badge {
        background: #fffdf9;
        color: #4a3f35;
        border: 1.5px solid #d4c4b5;
        font-size: 10px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 999px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.08);
      }
      .pomo-badge {
        background: #4a3f35;
        color: #fff8ee;
        font-size: 11px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.15);
        letter-spacing: 0.4px;
        display: none;
      }
      .pomo-badge.active {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .pomo-badge.distraction {
        background: #c94a4a;
      }
      .pet-box {
        width: 64px;
        height: 64px;
        background: #f6eadc;
        border: 2px solid #d4c4b5;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: grab;
        box-shadow: 0 6px 16px rgba(74, 63, 53, 0.18);
        transition: transform 0.12s ease;
      }
      .pet-box:active {
        cursor: grabbing;
        transform: scale(0.95);
      }
      canvas.pixel-pet {
        width: 64px;
        height: 64px;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
      }
      .xp-bar-wrap {
        width: 64px;
        height: 5px;
        background: #ead9c6;
        border-radius: 999px;
        overflow: hidden;
        margin-top: 6px;
        border: 1px solid #d4c4b5;
      }
      .xp-bar-fill {
        height: 100%;
        width: 0%;
        background: #e08a53;
        transition: width 0.3s ease;
      }
      .controls {
        margin-top: 6px;
        display: flex;
        gap: 4px;
        opacity: 0;
        transition: opacity 0.2s ease;
      }
      .wrapper:hover .controls {
        opacity: 1;
      }
      .ctrl-btn {
        background: #fffdf9;
        color: #4a3f35;
        border: 1.5px solid #d4c4b5;
        border-radius: 8px;
        padding: 2px 7px;
        font-size: 10px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 2px 5px rgba(0,0,0,0.08);
      }
      .ctrl-btn:hover {
        background: #f3e5d4;
      }
      .settings-modal {
        position: fixed;
        bottom: 110px;
        right: 24px;
        width: 240px;
        background: #fffdf9;
        color: #4a3f35;
        border: 2px solid #d4c4b5;
        border-radius: 14px;
        padding: 12px;
        box-shadow: 0 10px 24px rgba(74, 63, 53, 0.2);
        display: none;
        z-index: 2147483647;
        pointer-events: auto;
      }
      .settings-modal.open {
        display: block;
      }
      .modal-title {
        font-size: 13px;
        font-weight: 800;
        margin-bottom: 4px;
      }
      .site-tag {
        font-size: 10px;
        color: #8c7662;
        background: #f6eadc;
        padding: 2px 6px;
        border-radius: 6px;
        margin-bottom: 10px;
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .field {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        margin-bottom: 8px;
      }
      .field input {
        width: 64px;
        padding: 4px 6px;
        border: 1.5px solid #d4c4b5;
        border-radius: 6px;
        font-size: 12px;
        color: #4a3f35;
        background: #fff;
        text-align: right;
      }
      .modal-actions {
        display: flex;
        gap: 6px;
        margin-top: 10px;
      }
      .save-btn {
        flex: 1;
        background: #4a3f35;
        color: #fffdf9;
        border: none;
        border-radius: 8px;
        padding: 6px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .close-btn {
        background: #f3e5d4;
        color: #4a3f35;
        border: 1px solid #d4c4b5;
        border-radius: 8px;
        padding: 6px 8px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }
      .stat-info {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed #e3d5c5;
        font-size: 11px;
        color: #7c6855;
        display: flex;
        justify-content: space-between;
      }
    </style>

    <div class="wrapper" id="wrapper">
      <div class="bubble" id="bubble"></div>
      <div class="status-row">
        <span class="lv-badge" id="lvBadge">Lv.1</span>
        <span class="pomo-badge" id="pomoBadge">🍅 25:00</span>
      </div>
      <div class="pet-box" id="petBox" title="좌클릭: 말걸기 | 우클릭: 사이트별 설정 | 드래그: 이동">
        <canvas class="pixel-pet" id="petCanvas" width="64" height="64"></canvas>
      </div>
      <div class="xp-bar-wrap" title="경험치">
        <div class="xp-bar-fill" id="xpBarFill"></div>
      </div>
      <div class="controls">
        <button class="ctrl-btn" id="togglePomoBtn">시작</button>
        <button class="ctrl-btn" id="resetPomoBtn">리셋</button>
        <button class="ctrl-btn" id="openSettingsBtn">설정</button>
      </div>
    </div>

    <div class="settings-modal" id="settingsModal">
      <div class="modal-title">⚙️ 사이트별 타이머 설정</div>
      <div class="site-tag" id="siteTag"></div>
      <div class="field">
        <label for="focusMinInput">집중/시청 시간 (분)</label>
        <input type="number" id="focusMinInput" min="1" max="180" />
      </div>
      <div class="field">
        <label for="breakMinInput">휴식 시간 (분)</label>
        <input type="number" id="breakMinInput" min="1" max="60" />
      </div>
      <div class="modal-actions">
        <button class="save-btn" id="saveSettingsBtn">저장하기</button>
        <button class="close-btn" id="closeSettingsBtn">닫기</button>
      </div>
      <div class="stat-info">
        <span id="xpText">XP: 0 / 100</span>
        <span id="doneCountText">완료: 0회</span>
      </div>
    </div>
  `;

  // ==========================================
  // 2. DOM 참조 및 동기화 상태
  // ==========================================
  const lvBadge = shadow.getElementById("lvBadge");
  const pomoBadge = shadow.getElementById("pomoBadge");
  const bubble = shadow.getElementById("bubble");
  const petBox = shadow.getElementById("petBox");
  const canvas = shadow.getElementById("petCanvas");
  const ctx = canvas.getContext("2d");
  const xpBarFill = shadow.getElementById("xpBarFill");
  const togglePomoBtn = shadow.getElementById("togglePomoBtn");
  const resetPomoBtn = shadow.getElementById("resetPomoBtn");
  const openSettingsBtn = shadow.getElementById("openSettingsBtn");

  const settingsModal = shadow.getElementById("settingsModal");
  const siteTag = shadow.getElementById("siteTag");
  const focusMinInput = shadow.getElementById("focusMinInput");
  const breakMinInput = shadow.getElementById("breakMinInput");
  const saveSettingsBtn = shadow.getElementById("saveSettingsBtn");
  const closeSettingsBtn = shadow.getElementById("closeSettingsBtn");
  const xpText = shadow.getElementById("xpText");
  const doneCountText = shadow.getElementById("doneCountText");

  let viewState = {
    xp: 0,
    level: 1,
    completedPomos: 0,
    siteTimers: {},
    position: null,
    isDistraction: isDistractionDefault,
    timer: {
      running: false,
      phase: "focus",
      hostname,
      focusMin: defaultSiteConfig.focusMin,
      breakMin: defaultSiteConfig.breakMin,
      remainingSec: defaultSiteConfig.focusMin * 60
    }
  };

  function getXpForNextLevel(level) {
    return level * 100;
  }

  function formatTime(sec) {
    const safeSec = Math.max(0, sec);
    const m = Math.floor(safeSec / 60).toString().padStart(2, "0");
    const s = (safeSec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  function applySavedPosition(pos) {
    if (!pos) return;
    host.style.bottom = "auto";
    host.style.right = "auto";
    host.style.left = `${pos.left}px`;
    host.style.top = `${pos.top}px`;
  }

  function renderUI() {
    const needed = getXpForNextLevel(viewState.level);
    const pct = Math.min(100, Math.round((viewState.xp / needed) * 100));
    lvBadge.textContent = `Lv.${viewState.level}`;
    xpBarFill.style.width = `${pct}%`;
    xpText.textContent = `XP: ${viewState.xp} / ${needed}`;
    doneCountText.textContent = `완료: ${viewState.completedPomos}회`;

    const t = viewState.timer;
    const baseSec = (t.phase === "focus" ? t.focusMin : t.breakMin) * 60;
    const isInitialIdle = !t.running && t.phase === "focus" && t.remainingSec === baseSec;

    if (isInitialIdle) {
      pomoBadge.classList.remove("active", "distraction");
      togglePomoBtn.textContent = "시작";
    } else {
      pomoBadge.classList.add("active");
      pomoBadge.classList.toggle("distraction", isDistractionDefault && t.phase === "focus");
      const icon = t.phase === "focus" ? (isDistractionDefault ? "👀" : "🍅") : "☕";
      pomoBadge.textContent = `${icon} ${formatTime(t.remainingSec)}`;
      togglePomoBtn.textContent = t.running ? "일시정지" : "계속";
    }
  }

  // ==========================================
  // 3. 64x64 도트 스프라이트 렌더러
  // ==========================================
  const S = 4;
  const PALETTE = {
    ".": null,
    "O": "#4a3f35",
    "W": "#fffdf9",
    "C": "#e8a87c",
    "D": "#c97b52",
    "P": "#f29cb3",
    "E": "#2b241e",
    "B": "#78b159",
    "R": "#e05a47",
    "Y": "#f5c542"
  };

  const CAT_IDLE_1 = [
    "..OO........OO..",
    ".OPPO......OPPO.",
    ".OCWOO....OOWCO.",
    ".OCWWOOOOOOWWCO.",
    ".OCCWWWWWWWWCCO.",
    ".OCWCEWWWWECWCO.",
    ".OCWWWWPPWWWWCO.",
    "..OCWWWOOWWWCO..",
    "...OCCCCCCCCO...",
    "..ODCCCCCCCCDO..",
    "..ODCCWCCWCCDO..",
    "..ODCCCCCCCCDO..",
    "...OOCCCCCCOO...",
    "....OO....OO....",
    "................",
    "................"
  ];

  const CAT_IDLE_2 = [
    "................",
    "..OO........OO..",
    ".OPPO......OPPO.",
    ".OCWOO....OOWCO.",
    ".OCWWOOOOOOWWCO.",
    ".OCCWWWWWWWWCCO.",
    ".OCWCEWWWWECWCO.",
    ".OCWWWWPPWWWWCO.",
    "..OCWWWOOWWWCO..",
    "...OCCCCCCCCO...",
    "..ODCCCCCCCCDO..",
    "..ODCCWCCWCCDO..",
    "..ODCCCCCCCCDO..",
    "...OOCCCCCCOO...",
    "....OO....OO....",
    "................"
  ];

  const CAT_WORK = [
    "..OO........OO..",
    ".OPPO......OPPO.",
    ".OCWOO....OOWCO.",
    ".OCWWOOOOOOWWCO.",
    ".OCCWWWWWWWWCCO.",
    ".OCW-WWWWWW-WCO.",
    ".OCWWWWPPWWWWCO.",
    "..OCWWWOOWWWCO..",
    "...OCCCCCCCCO...",
    "..ODCCRRRRCCDO..",
    "..ODCCCCCCCCDO..",
    ".OOWCCCCCCCCWOO.",
    "..OO.OO..OO.OO..",
    "................",
    "................",
    "................"
  ];

  const CAT_SLEEP = [
    "................",
    ".............RR.",
    "..OO........OO..",
    ".OPPO......OPPO.",
    ".OCWOO....OOWCO.",
    ".OCWWOOOOOOWWCO.",
    ".OCCWWWWWWWWCCO.",
    ".OCW-WWWWWW-WCO.",
    ".OCWWWWPPWWWWCO.",
    "..OCWWWOOWWWCO..",
    "...OCCCCCCCCO...",
    "..ODCCCCCCCCDO..",
    "...OOCCCCCCOO...",
    "................",
    "................",
    "................"
  ];

  let petMood = "idle";
  let animFrame = 0;

  function drawPixelGrid(grid, offsetY = 0) {
    ctx.clearRect(0, 0, 64, 64);
    for (let y = 0; y < 16; y++) {
      const row = grid[y] || "";
      for (let x = 0; x < 16; x++) {
        const ch = row[x];
        if (ch === "-") {
          ctx.fillStyle = PALETTE["E"];
          ctx.fillRect(x * S, y * S + 1 + offsetY, S, 2);
          continue;
        }
        const color = PALETTE[ch];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x * S, y * S + offsetY, S, S);
        }
      }
    }

    if (viewState.level >= 2) {
      ctx.fillStyle = PALETTE["B"];
      ctx.fillRect(4, 52, 4, 4);
      ctx.fillRect(8, 48, 4, 4);
      ctx.fillStyle = PALETTE["O"];
      ctx.fillRect(6, 56, 4, 4);
    }

    if (viewState.level >= 3) {
      ctx.fillStyle = PALETTE["Y"];
      ctx.fillRect(8, 6, 4, 12);
      ctx.fillRect(4, 10, 12, 4);
    }

    if (viewState.timer.running) {
      ctx.fillStyle = PALETTE["R"];
      ctx.fillRect(52, 4, 8, 8);
      ctx.fillStyle = PALETTE["B"];
      ctx.fillRect(54, 2, 4, 2);
    }
  }

  setInterval(() => {
    animFrame++;
    const activeMood = viewState.timer.running && viewState.timer.phase === "focus" ? "focus" : petMood;
    if (activeMood === "sleep") {
      drawPixelGrid(CAT_SLEEP, animFrame % 2 === 0 ? 0 : 1);
    } else if (activeMood === "working" || activeMood === "focus") {
      drawPixelGrid(CAT_WORK, animFrame % 2 === 0 ? 0 : -2);
    } else {
      drawPixelGrid(animFrame % 2 === 0 ? CAT_IDLE_1 : CAT_IDLE_2, 0);
    }
  }, 450);

  // ==========================================
  // 4. 재치 있는 대사
  // ==========================================
  const DIALOGUES = {
    idle: [
      "마우스가 숨을 안 쉬네요... 혹시 모니터랑 눈싸움 중이신가요? 👀",
      "멍때리는 것도 재충전이라지만, 제 간식 값은 안 나오잖아요! 🐾",
      "목 한 번 꺾고 물 한 잔! 오늘도 살아남아 봅시다 💧",
      "조용하니까 제가 먼저 말 걸어봅니다. 심심해서 그런 거 맞아요 😼"
    ],
    working: [
      "타닥타닥! 키보드 부서지는 거 아니죠? 살살 다뤄주세요 ⌨️",
      "오~ 제법 진지한데요? 지금 모습 꽤 멋있어요 ✨",
      "손가락 워밍업 끝났네요! 이 기세 그대로 가보죠 🔥",
      "집중력 발동! 옆에서 조용히 꼬리만 흔들고 있을게요 🐈"
    ],
    click: [
      "어딜 만지시는 거예요! 고양이 젤리는 유료입니다 🐾",
      "백그라운드 타이머가 돌아가고 있으니 탭을 옮겨도 안전해요! ⏱️",
      "우클릭하면 이 사이트 타이머 설정도 바꿀 수 있어요! ⚙️"
    ],
    lateNight: [
      "이 시간까지 깨어 있다니... 내일의 내가 빚을 지고 있어요 🌙",
      "밤샘은 낭만이지만 다음 날 아침은 현실입니다. 슬슬 마무리해요! 🦉"
    ],
    distractionStart: [
      "유튜브 입장 확인! 너무 오래는 보지 마세요! 백그라운드 타이머 ON 👀",
      "알고리즘의 늪에 빠지기 전에 시간 세팅 완료! 탭을 닫아도 시간이 가요 ⏱️"
    ]
  };

  let bubbleTimer = null;
  function say(text, duration = 4500) {
    bubble.textContent = text;
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.classList.remove("show");
    }, duration);
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // ==========================================
  // 5. 백그라운드 동기화 및 컨트롤
  // ==========================================
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "TIMER_SYNC" && msg.data) {
      const prevLevel = viewState.level;
      viewState = msg.data;
      renderUI();
      if (viewState.level > prevLevel) {
        say(`🎉 레벨 업! 이제 Lv.${viewState.level} 도트 고양이예요! ✨`, 5500);
      }
    }
  });

  togglePomoBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    chrome.runtime.sendMessage({ type: "TOGGLE_TIMER" }, (data) => {
      if (!data) return;
      viewState = data;
      renderUI();
      say(
        viewState.timer.running
          ? "백그라운드 타이머 시작! 다른 탭으로 가도 계속 흘러가요 ⏱️"
          : "타이머를 살짝 멈췄어요. 잠깐 숨 고르기! ⏸️",
        3500
      );
    });
  });

  resetPomoBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    chrome.runtime.sendMessage({ type: "RESET_TIMER", hostname }, (data) => {
      if (!data) return;
      viewState = data;
      renderUI();
      say(`타이머를 ${viewState.timer.focusMin}분으로 다시 세팅했어요! 🔄`, 3000);
    });
  });

  // ==========================================
  // 6. 우클릭 사이트별 설정 모달
  // ==========================================
  function openSettingsModal() {
    const saved = viewState.siteTimers?.[hostname] || defaultSiteConfig;
    siteTag.textContent = hostname || "현재 페이지";
    focusMinInput.value = saved.focusMin;
    breakMinInput.value = saved.breakMin;
    renderUI();
    settingsModal.classList.add("open");
  }

  function closeSettingsModal() {
    settingsModal.classList.remove("open");
  }

  petBox.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (settingsModal.classList.contains("open")) {
      closeSettingsModal();
    } else {
      openSettingsModal();
    }
  });

  openSettingsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openSettingsModal();
  });

  closeSettingsBtn.addEventListener("click", () => {
    closeSettingsModal();
  });

  saveSettingsBtn.addEventListener("click", () => {
    const focusMin = Math.max(1, Math.min(180, parseInt(focusMinInput.value, 10) || defaultSiteConfig.focusMin));
    const breakMin = Math.max(1, Math.min(60, parseInt(breakMinInput.value, 10) || defaultSiteConfig.breakMin));

    chrome.runtime.sendMessage(
      { type: "SAVE_SITE_TIMER", hostname, focusMin, breakMin },
      (data) => {
        if (!data) return;
        viewState = data;
        renderUI();
        closeSettingsModal();
        say(`${hostname} 맞춤 설정 저장 완료! (${focusMin}분 / ${breakMin}분) ⚙️`, 4000);
      }
    );
  });

  // ==========================================
  // 7. 작업/유휴 감지 & 드래그/클릭
  // ==========================================
  let idleTimer = null;
  let actionCount = 0;
  let workAnimTimer = null;

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (petMood === "sleep") petMood = "idle";
    idleTimer = setTimeout(() => {
      if (!viewState.timer.running) petMood = "sleep";
      say(pickRandom(DIALOGUES.idle), 5000);
    }, 20000);
  }

  function handleWorkActivity() {
    resetIdleTimer();
    actionCount++;

    if (!viewState.timer.running) {
      petMood = "working";
      clearTimeout(workAnimTimer);
      workAnimTimer = setTimeout(() => {
        if (!viewState.timer.running) petMood = "idle";
      }, 800);
    }

    if (actionCount >= 50) {
      actionCount = 0;
      chrome.runtime.sendMessage({ type: "GAIN_XP", amount: 10 }, (res) => {
        if (res?.snapshot) {
          viewState = res.snapshot;
          renderUI();
        }
        if (res?.leveledUp) {
          say(`🎉 레벨 업! 이제 Lv.${res.newLevel} 도트 고양이예요! ✨`, 5500);
          return;
        }
        const hour = new Date().getHours();
        say(pickRandom(hour >= 23 || hour < 5 ? DIALOGUES.lateNight : DIALOGUES.working), 4500);
      });
    }
  }

  window.addEventListener("mousemove", resetIdleTimer, { passive: true });
  window.addEventListener("keydown", handleWorkActivity, { passive: true });
  window.addEventListener("click", (e) => {
    if (e.target !== host) resetIdleTimer();
  }, { passive: true });

  let isDragging = false;
  let movedDuringDrag = false;
  let offsetX = 0;
  let offsetY = 0;

  petBox.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    isDragging = true;
    movedDuringDrag = false;
    const rect = host.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    host.style.bottom = "auto";
    host.style.right = "auto";
    host.style.left = `${rect.left}px`;
    host.style.top = `${rect.top}px`;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    movedDuringDrag = true;
    const maxX = Math.max(0, window.innerWidth - 80);
    const maxY = Math.max(0, window.innerHeight - 100);
    const nextX = Math.max(0, Math.min(maxX, e.clientX - offsetX));
    const nextY = Math.max(0, Math.min(maxY, e.clientY - offsetY));
    host.style.left = `${nextX}px`;
    host.style.top = `${nextY}px`;
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    const left = parseFloat(host.style.left);
    const top = parseFloat(host.style.top);
    if (!Number.isNaN(left) && !Number.isNaN(top)) {
      chrome.runtime.sendMessage({ type: "SAVE_POSITION", position: { left, top } });
    }
  });

  petBox.addEventListener("click", () => {
    if (movedDuringDrag) return;
    chrome.runtime.sendMessage({ type: "GAIN_XP", amount: 5 }, (res) => {
      if (res?.snapshot) {
        viewState = res.snapshot;
        renderUI();
      }
      if (res?.leveledUp) {
        say(`🎉 레벨 업! 이제 Lv.${res.newLevel} 도트 고양이예요! ✨`, 5500);
      } else {
        say(pickRandom(DIALOGUES.click), 4000);
      }
    });
  });

  // ==========================================
  // 8. 백그라운드 초기 동기화
  // ==========================================
  drawPixelGrid(CAT_IDLE_1, 0);
  resetIdleTimer();

  chrome.runtime.sendMessage(
    { type: "INIT_SITE", hostname, autoStartDistraction: true },
    (data) => {
      if (data) {
        viewState = data;
        applySavedPosition(viewState.position);
        renderUI();
      }
      setTimeout(() => {
        if (isDistractionDefault && !viewState.siteTimers?.[hostname]) {
          say(pickRandom(DIALOGUES.distractionStart), 5500);
        } else {
          const hour = new Date().getHours();
          if (hour >= 23 || hour < 5) {
            say(pickRandom(DIALOGUES.lateNight), 5000);
          } else {
            say(`Lv.${viewState.level} 도트 고양이 백그라운드 출근 완료! 🐾`, 4500);
          }
        }
      }, 600);
    }
  );
})();
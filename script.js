const scoreValue = document.querySelector("#scoreValue");
const verdictTitle = document.querySelector("#verdictTitle");
const insightText = document.querySelector("#insightText");
const toast = document.querySelector("#toast");
const canvas = document.querySelector("#confetti");
const ctx = canvas.getContext("2d");
const sharedModeNotice = document.querySelector("#sharedModeNotice");
const accountChip = document.querySelector("#accountChip");
const accountEmail = document.querySelector("#accountEmail");
const authGate = document.querySelector("#authGate");
const loginForm = document.querySelector("#loginForm");
const loginEmail = document.querySelector("#loginEmail");
const loginPassword = document.querySelector("#loginPassword");
const loginButton = document.querySelector("#loginButton");
const authStatus = document.querySelector("#authStatus");
const sceneCaption = document.querySelector("#sceneCaption");
const littlePigButton = document.querySelector("#littlePigButton");
const littlePigCaption = document.querySelector("#littlePigCaption");
const pigPuffLayer = document.querySelector("#pigPuffLayer");
const littleDogButton = document.querySelector("#littleDogButton");
const littleDogCaption = document.querySelector("#littleDogCaption");
const dogSparkleLayer = document.querySelector("#dogSparkleLayer");
const surpriseButton = document.querySelector("#surpriseButton");
const surpriseMetricButton = document.querySelector("#surpriseMetricButton");
const heartbeatMetricButton = document.querySelector("#heartbeatMetricButton");
const heartbeatCount = document.querySelector("#heartbeatCount");
const heartBurstLayer = document.querySelector("#heartBurstLayer");
const clearHeartbeatsDialog = document.querySelector("#clearHeartbeatsDialog");
const isLocalPreview = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
const sharedConfig = window.SHARED_APP_CONFIG || {};
const sharedClient = window.supabase && sharedConfig.supabaseUrl && sharedConfig.supabaseAnonKey
  ? window.supabase.createClient(sharedConfig.supabaseUrl, sharedConfig.supabaseAnonKey)
  : null;
let sharedUser = null;
let recordsChannel = null;
let activatingUserId = null;
let recordLoadSequence = 0;
let lastSavedAt = null;
const dailyScenes = [
  { caption: "今天的相处时光" },
  { caption: "一起分享平凡日常" },
  { caption: "并肩走过的好日子" },
  { caption: "属于我们的温柔瞬间" }
];

const insights = [
  "罗先生今天不仅靠谱，还特别会制造快乐。何女士表示：继续保持，并可考虑获得今日最佳陪伴奖。",
  "今日观察显示，罗先生的出现让普通时光也变得值得收藏。何女士的满意度稳居本日榜首。",
  "罗先生今天的表现堪称标准答案：幽默、贴心、还带一点让人心动的意外。",
  "综合今天的对话、陪伴与心情指数，结论只有一个：何女士今天很开心。"
];

let insightIndex = 0;
let surpriseIndex = 0;
let comfortIndex = 0;
let pigReactionIndex = 0;
let dogReactionIndex = 0;
let toastTimeoutId = null;
let heartPulseTimeoutId = null;
let pigCaptionTimeoutId = null;
let dogCaptionTimeoutId = null;
let recordSaveQueue = Promise.resolve();
let activeHeartbeatCount = 0;
const pigReactions = [
  { caption: "心碎了…", message: "小猪的心碎成两半了，先陪你安静一会儿。" },
  { caption: "呜呜，难过", message: "小猪低下头：今天真的有点难过。" },
  { caption: "碎了一颗心", message: "一颗碎心落下，希望罗先生能听见这份委屈。" },
  { caption: "小猪委屈", message: "小猪默默抱住自己，也把这份难过交给罗先生看见。" },
  { caption: "真的伤心", message: "小猪叹了口气：期待下一次被认真对待。" },
  { caption: "抱抱小猪", message: "小猪心碎了，给何女士一个安静的抱抱。" }
];
const dogReactions = [
  { caption: "汪！好运到", message: "小狗叼来今日好运：愿你被温柔包围。", mode: "hearts" },
  { caption: "发现小星星", message: "小狗在旁边刨出了一颗闪闪发亮的小星星！", mode: "stars" },
  { caption: "尾巴摇摇", message: "小狗摇摇尾巴，送你一个甜甜的泡泡惊喜。", mode: "bubbles" },
  { caption: "幸运骨头！", message: "小狗把幸运骨头送来啦，今天也会有好事发生！", mode: "confetti" },
  { caption: "贴贴时间", message: "小狗蹭蹭你：辛苦啦，给你一个温柔抱抱。", mode: "hearts" },
  { caption: "汪！心动加倍", message: "小狗找到一颗闪光爱心，送给今天的你！", mode: "confetti" }
];
const comfortEggs = [
  {
    message: "抱抱何女士：今天不开心没关系，我会认真听你、陪着你，把明天过得更好。",
    label: "再来一次暖心彩蛋",
    mode: "hearts"
  },
  {
    message: "何女士别急：今天的难过不代表罗先生不在乎你，我想陪你一起慢慢度过。",
    label: "听听罗先生的悄悄话",
    mode: "bubbles"
  },
  {
    message: "暖心小卡：不需要什么都完美，只要你愿意告诉我，我就会一直在。",
    label: "再送一个暖心彩蛋",
    mode: "stars"
  }
];
const surpriseEggs = [
  {
    label: "拆开今日彩蛋",
    message: "今日彩蛋：罗先生今日获得「让何女士开心一次」成就！",
    mode: "confetti"
  },
  {
    label: "打开幸运小卡",
    message: "幸运小卡：今天也要记得抬头看看，对方也正在想你。",
    mode: "hearts"
  },
  {
    label: "触发浪漫提示",
    message: "浪漫提示：今晚的主题是——好好夸夸对方。",
    mode: "stars"
  },
  {
    label: "领取今日心意",
    message: "今日心意：普通的今天，因为有罗先生而不普通。",
    mode: "bubbles"
  }
];
const recordDate = document.querySelector("#recordDate");
const satisfactionRange = document.querySelector("#satisfactionRange");
const editableScore = document.querySelector("#editableScore");
const satisfactionReason = document.querySelector("#satisfactionReason");
const EDITABLE_FIELDS = [satisfactionReason, satisfactionRange];
const reasonCount = document.querySelector("#reasonCount");
const ringValue = document.querySelector(".ring-value");
const ratingRow = document.querySelector("#ratingRow");
const bgMusic = document.querySelector("#bgMusic");
const musicButton = document.querySelector("#musicButton");
const musicFile = document.querySelector("#musicFile");
const musicLibraryToggle = document.querySelector("#musicLibraryToggle");
const musicMenu = document.querySelector("#musicMenu");
const localMusicList = document.querySelector("#localMusicList");
const bundledMusicTracks = [
  { id: "the-best-of-me", name: "最好的我", url: "assets/the-best-of-me.mp3", bundled: true },
  { id: "special-person", name: "特别的人 - 方大同", url: "assets/special-person.mp3", bundled: true },
  { id: "marry-you", name: "今天你要嫁给我 - 蔡依林/陶喆", url: "assets/marry-you.mp3", bundled: true },
  { id: "mai-en-li", name: "麦恩莉 - 方大同", url: "assets/mai-en-li.mp3", bundled: true },
  { id: "love-me-or-him", name: "爱我还是他 - 陶喆", url: "assets/love-me-or-him.mp3", bundled: true },
  { id: "love-song", name: "Love Song - 方大同", url: "assets/love-song.mp3", bundled: true },
  { id: "alive-blue", name: "Alive Blue", url: "assets/alive-blue.mp3", bundled: true }
];
let uploadedMusicTracks = [];
let musicQueue = [];
let currentTrackIndex = -1;

function openMusicDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("daily-satisfaction-music", 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("tracks")) {
        database.createObjectStore("tracks", { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getStoredMusicTracks() {
  try {
    const database = await openMusicDatabase();
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("tracks", "readonly");
      const request = transaction.objectStore("tracks").getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return [];
  }
}

async function storeMusicTrack(track) {
  const database = await openMusicDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction("tracks", "readwrite");
    transaction.objectStore("tracks").put(track);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function removeStoredMusicTrack(id) {
  const database = await openMusicDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction("tracks", "readwrite");
    transaction.objectStore("tracks").delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

function getDisabledBundledMusicIds() {
  try {
    return JSON.parse(localStorage.getItem("disabledBundledMusicIds") || "[]");
  } catch {
    return [];
  }
}

function setBundledMusicDisabled(id, disabled) {
  const disabledIds = new Set(getDisabledBundledMusicIds());
  if (disabled) disabledIds.add(id);
  else disabledIds.delete(id);
  localStorage.setItem("disabledBundledMusicIds", JSON.stringify([...disabledIds]));
}

const todayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
let activeDay = todayKey();
recordDate.value = activeDay;

function getRecords() {
  try {
    return JSON.parse(localStorage.getItem("satisfactionRecords") || "{}");
  } catch {
    return {};
  }
}

function getHeartbeatCounts() {
  try {
    const counts = JSON.parse(localStorage.getItem("heartbeatCounts") || "{}");
    return counts && typeof counts === "object" ? counts : {};
  } catch {
    return {};
  }
}

function saveRecordData(date, score, reason, heartbeats = activeHeartbeatCount) {
  const save = recordSaveQueue.then(async () => {
    if (sharedClient) {
      if (!sharedUser) throw new Error("请先使用受邀邮箱登录。");
      const savedAt = new Date().toISOString();
      const { error } = await sharedClient.from("satisfaction_records").upsert({
        record_date: date,
        score,
        reason,
        heartbeats,
        updated_by: sharedUser.id,
        updated_at: savedAt
      }, { onConflict: "record_date" });
      if (error) throw new Error(`保存共享记录失败：${error.message}`);
      lastSavedAt = savedAt;
      return;
    }

    const records = getRecords();
    records[date] = { score, reason, heartbeats };
    localStorage.setItem("satisfactionRecords", JSON.stringify(records));
    const savedHeartbeats = getHeartbeatCounts();
    delete savedHeartbeats[date];
    localStorage.setItem("heartbeatCounts", JSON.stringify(savedHeartbeats));
  });
  recordSaveQueue = save.catch(() => {});
  return save;
}

function showToast(message, duration = 4200) {
  clearTimeout(toastTimeoutId);
  toast.querySelector("span").textContent = message;
  toast.classList.add("show");
  toastTimeoutId = setTimeout(() => toast.classList.remove("show"), duration);
}

function verdictFromScore(score) {
  if (score >= 90) return "超级满意";
  if (score >= 70) return "今天很满意";
  if (score >= 50) return "有点满意";
  if (score >= 30) return "需要多努力";
  return "今天不太满意";
}

function setDailyScene(date) {
  const [year, month, day] = date.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const sceneIndex = ((dayNumber % dailyScenes.length) + dailyScenes.length) % dailyScenes.length;
  sceneCaption.textContent = dailyScenes[sceneIndex].caption;
}

function scheduleDayRollover() {
  const now = new Date();
  const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  setTimeout(() => {
    const previousDay = activeDay;
    activeDay = todayKey();
    if (recordDate.value === previousDay) {
      recordDate.value = activeDay;
      loadRecord(activeDay);
    }
    scheduleDayRollover();
  }, nextDay.getTime() - now.getTime());
}

function applyScore(score) {
  editableScore.textContent = score;
  scoreValue.textContent = score;
  verdictTitle.textContent = verdictFromScore(score);
  littlePigButton.hidden = score >= 60;
  littleDogButton.hidden = score <= 60;
  ringValue.style.strokeDashoffset = String(326.73 * (1 - score / 100));
  const fullStars = Math.round(score / 20);
  ratingRow.innerHTML = Array.from({ length: 5 }, (_, index) =>
    `<span style="color:${index < fullStars ? "#f3c95d" : "#ddd7cb"}">★</span>`
  ).join("");
}

async function loadRecord(date) {
  const loadSequence = ++recordLoadSequence;
  setDailyScene(date);
  let record;
  if (sharedClient) {
    if (!sharedUser) return;
    const { data, error } = await sharedClient
      .from("satisfaction_records")
      .select("score, reason, heartbeats, updated_at")
      .eq("record_date", date)
      .maybeSingle();
    if (error) {
      showToast(`读取共享记录失败：${error.message}`);
      return;
    }
    record = data;
  } else {
    record = getRecords()[date];
  }
  if (loadSequence !== recordLoadSequence || date !== recordDate.value) return;
  const score = record ? Number(record.score) : 70;
  // 他人正在输入时，不被实时回包打断：焦点落在可编辑控件上则只更新分数/心动数，保留当前文案
  const editorFocused = EDITABLE_FIELDS.some((field) => field && document.activeElement === field);
  if (!editorFocused) satisfactionReason.value = record?.reason || "";
  else satisfactionReason.dataset.remoteReason = record?.reason || "";
  satisfactionRange.value = score;
  const savedHeartbeats = Number(record?.heartbeats ?? getHeartbeatCounts()[date] ?? 0);
  activeHeartbeatCount = Number.isSafeInteger(savedHeartbeats) && savedHeartbeats > 0 ? savedHeartbeats : 0;
  heartbeatCount.textContent = String(activeHeartbeatCount);
  reasonCount.textContent = satisfactionReason.value.length;
  applyScore(score);
  document.querySelector("#dateText").textContent =
    date === todayKey() ? "今日" : date.slice(5).replace("-", "月") + "日";
}

satisfactionRange.addEventListener("input", () => {
  applyScore(Number(satisfactionRange.value));
});

satisfactionReason.addEventListener("input", () => {
  reasonCount.textContent = satisfactionReason.value.length;
});

satisfactionReason.addEventListener("blur", () => {
  // 失焦后若云端有他人更新的文案，拉取最新版本覆盖本地草稿
  if (sharedClient && sharedUser && satisfactionReason.dataset.remoteReason !== undefined) {
    satisfactionReason.value = satisfactionReason.dataset.remoteReason;
    reasonCount.textContent = satisfactionReason.value.length;
    delete satisfactionReason.dataset.remoteReason;
  }
});

recordDate.addEventListener("change", () => {
  loadRecord(recordDate.value);
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!sharedClient) return;

  const email = loginEmail.value.trim();
  const password = loginPassword.value;
  loginButton.disabled = true;
  authStatus.textContent = "正在登录…";
  const { error } = await sharedClient.auth.signInWithPassword({ email, password });
  loginButton.disabled = false;
  if (error) {
    authStatus.textContent = `登录失败：${error.message}`;
  } else {
    authStatus.textContent = "";
    loginPassword.value = "";
  }
});

document.querySelector("#signOutButton").addEventListener("click", async () => {
  if (!sharedClient) return;
  const { error } = await sharedClient.auth.signOut();
  if (error) showToast(`退出登录失败：${error.message}`);
  else unsubscribeRecords();
});

async function activateSharedSession(user) {
  if (sharedUser?.id === user.id || activatingUserId === user.id) return;
  activatingUserId = user.id;
  const { data: isAllowed, error: accessError } = await sharedClient.rpc("is_allowed_user");
  if (accessError || !isAllowed) {
    authStatus.textContent = accessError
      ? "共享数据库尚未完成配置，请检查项目设置。"
      : "这个邮箱不在两人访问名单中。";
    activatingUserId = null;
    await sharedClient.auth.signOut();
    return;
  }

  activatingUserId = null;
  sharedUser = user;
  authGate.hidden = true;
  accountChip.hidden = false;
  accountEmail.textContent = user.email || "已登录";
  await loadRecord(recordDate.value);

  await subscribeRecords();
}

async function unsubscribeRecords() {
  if (recordsChannel) {
    try {
      await sharedClient.removeChannel(recordsChannel);
    } catch {
      /* 断开时忽略异常 */
    }
    recordsChannel = null;
  }
}

async function subscribeRecords() {
  if (!sharedClient) return;
  await unsubscribeRecords();

  recordsChannel = sharedClient
    .channel("shared-satisfaction-records")
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "satisfaction_records"
    }, (payload) => {
      const changedDate = payload.new?.record_date || payload.old?.record_date;
      if (changedDate !== recordDate.value) return;
      // 忽略自己刚写入后回传的镜像事件，避免一次保存触发多余刷新
      if (lastSavedAt && payload.new?.updated_at &&
        new Date(payload.new.updated_at).getTime() === new Date(lastSavedAt).getTime()) {
        return;
      }
      loadRecord(recordDate.value);
    })
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
        // 订阅异常/掉线：稍后自动重连，保证两人记录持续同步
        setTimeout(() => {
          if (sharedUser && recordsChannel) subscribeRecords();
        }, 3000);
      }
    });
}

async function initializeSharedAccess() {
  if (!sharedClient) {
    sharedModeNotice.hidden = false;
    await loadRecord(recordDate.value);
    return;
  }

  sharedModeNotice.hidden = true;
  authGate.hidden = false;
  sharedClient.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
      if (session?.user) {
        activateSharedSession(session.user);
      } else {
        sharedUser = null;
        activatingUserId = null;
        unsubscribeRecords();
        accountChip.hidden = true;
        authGate.hidden = false;
      }
    }, 0);
  });

  const { data, error } = await sharedClient.auth.getSession();
  if (error) {
    authStatus.textContent = `登录状态读取失败：${error.message}`;
    return;
  }
  if (data.session?.user) await activateSharedSession(data.session.user);
}

// ===== 开场欢迎：黑屏 0→100 加载 → 黄色动物欢迎页 → 点击任意处进入 =====
(function playWelcomeSplash() {
  const splash = document.querySelector("#welcomeSplash");
  if (!splash) return;
  const loader = document.querySelector("#wsLoader");
  const welcome = document.querySelector("#wsWelcome");
  const countEl = document.querySelector("#wsCount");
  const barEl = document.querySelector("#wsBar");
  if (!loader || !welcome || !countEl || !barEl) return;

  const TOTAL = 100;
  const LOAD_DURATION = 1400; // 进度 0→100 的时长（毫秒）
  const startedAt = Date.now();
  let entered = false;

  const enter = () => {
    if (entered) return;
    entered = true;
    splash.classList.add("done");
    setTimeout(() => splash.remove(), 520);
  };

  const tick = () => {
    const ratio = Math.min(1, (Date.now() - startedAt) / LOAD_DURATION);
    const value = Math.round(ratio * TOTAL);
    countEl.textContent = value;
    barEl.style.width = `${value}%`;
    if (ratio < 1) {
      requestAnimationFrame(tick);
      return;
    }
    loader.hidden = true;
    welcome.hidden = false;
    // 等待用户点击（或触摸）任意处后再进入主界面
    splash.addEventListener("click", enter);
    splash.addEventListener("touchstart", enter, { passive: true });
  };
  requestAnimationFrame(tick);
})();

initializeSharedAccess();
scheduleDayRollover();

document.querySelector("#saveRecord").addEventListener("click", async () => {
  const date = recordDate.value;
  const score = Number(satisfactionRange.value);
  const reason = satisfactionReason.value.trim();

  try {
    await saveRecordData(date, score, reason, activeHeartbeatCount);
  } catch (error) {
    showToast(error.message);
    return;
  }

  applyScore(score);
  showToast(`${date} 的满意度已保存：${score}%`);
  launchConfetti();
});

document.querySelector("#refreshButton").addEventListener("click", () => {
  insightIndex = (insightIndex + 1) % insights.length;
  insightText.style.opacity = "0";
  insightText.style.transform = "translateY(4px)";
  setTimeout(() => {
    insightText.textContent = insights[insightIndex];
    insightText.style.transition = ".25s ease";
    insightText.style.opacity = "1";
    insightText.style.transform = "translateY(0)";
  }, 180);
});

document.querySelector("#closeToast").addEventListener("click", () => {
  clearTimeout(toastTimeoutId);
  toast.classList.remove("show");
});

/* ===== 抽奖转盘彩蛋 ===== */
const wheelMask = document.querySelector("#wheelMask");
const wheel = document.querySelector("#wheel");
const hub = document.querySelector("#hub");
const wheelResult = document.querySelector("#wheelResult");
const againBtn = document.querySelector("#againBtn");
const wheelClose = document.querySelector("#wheelClose");
const wheelPrizes = [
  { emoji: "🧋", name: "奶茶" },
  { emoji: "🍰", name: "小蛋糕" },
  { emoji: "🍿", name: "小零食" },
  { emoji: "🌹", name: "玫瑰花" },
  { emoji: "🧸", name: "小玩偶" },
  { emoji: "🎁", name: "盲盒" }
];
const WHEEL_SEG = 360 / wheelPrizes.length;

wheelPrizes.forEach((prize, i) => {
  const slice = document.createElement("div");
  slice.className = "slice";
  slice.style.transform = `rotate(${i * WHEEL_SEG}deg)`;
  slice.innerHTML = `<div class="tag"><span class="emoji">${prize.emoji}</span><span class="name">${prize.name}</span></div>`;
  wheel.appendChild(slice);
});

let wheelRotation = 0;
let wheelSpinning = false;

function openWheel() { wheelMask.hidden = false; }
function closeWheel() { wheelMask.hidden = true; }

function spinWheel() {
  if (wheelSpinning) return;
  wheelSpinning = true;
  hub.disabled = true;
  againBtn.hidden = true;
  wheelResult.textContent = "转盘转动中…";

  const idx = Math.floor(Math.random() * wheelPrizes.length);
  wheelRotation += 360 * 5 + (360 - (idx * WHEEL_SEG + WHEEL_SEG / 2));
  wheel.style.transform = `rotate(${wheelRotation}deg)`;

  setTimeout(() => {
    wheelSpinning = false;
    hub.disabled = false;
    const win = wheelPrizes[idx];
    wheelResult.textContent = `恭喜你抽到 ${win.emoji} ${win.name}！`;
    againBtn.hidden = false;
    launchEggEffect("confetti");
  }, 6200);
}

hub.addEventListener("click", spinWheel);
againBtn.addEventListener("click", spinWheel);
wheelClose.addEventListener("click", closeWheel);
wheelMask.addEventListener("click", (event) => {
  if (event.target === wheelMask) closeWheel();
});

function revealSurprise() { openWheel(); }
surpriseButton.addEventListener("click", revealSurprise);
surpriseMetricButton.addEventListener("click", revealSurprise);

function launchHeartBurst() {
  clearTimeout(heartPulseTimeoutId);
  heartBurstLayer.replaceChildren();
  heartbeatMetricButton.classList.remove("heart-burst");
  void heartbeatMetricButton.offsetWidth;
  heartbeatMetricButton.classList.add("heart-burst");
  heartPulseTimeoutId = setTimeout(() => heartbeatMetricButton.classList.remove("heart-burst"), 700);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const symbols = ["♥", "♡", "✦", "❤", "✧", "♥", "♡", "✦"];
  const colors = ["#d9786e", "#c77b8b", "#f0bd63", "#71829a", "#e99589"];
  symbols.forEach((symbol, index) => {
    const particle = document.createElement("span");
    const drift = Math.round((Math.random() - .5) * 90);
    const rise = Math.round(54 + Math.random() * 62);
    particle.className = "heart-burst-particle";
    particle.textContent = symbol;
    particle.style.left = `${22 + Math.random() * 56}%`;
    particle.style.setProperty("--heart-drift", `${drift}px`);
    particle.style.setProperty("--heart-rise", `-${rise}px`);
    particle.style.setProperty("--heart-turn", `${Math.round((Math.random() - .5) * 55)}deg`);
    particle.style.setProperty("--heart-delay", `${index * 35}ms`);
    particle.style.setProperty("--heart-size", `${14 + Math.round(Math.random() * 12)}px`);
    particle.style.setProperty("--heart-color", colors[index % colors.length]);
    particle.addEventListener("animationend", () => particle.remove(), { once: true });
    heartBurstLayer.append(particle);
  });
}

function launchPigPuffs() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  pigPuffLayer.replaceChildren();
  ["💔", "💧", "💔", "💔"].forEach((symbol, index) => {
    const puff = document.createElement("span");
    puff.className = "pig-heartbreak";
    puff.textContent = symbol;
    puff.style.left = `${18 + index * 19}%`;
    puff.style.setProperty("--puff-delay", `${index * 55}ms`);
    pigPuffLayer.append(puff);
    puff.addEventListener("animationend", () => puff.remove(), { once: true });
  });
}

littlePigButton.addEventListener("click", () => {
  clearTimeout(pigCaptionTimeoutId);
  littlePigButton.classList.remove("pig-heartbroken");
  void littlePigButton.offsetWidth;
  littlePigButton.classList.add("pig-heartbroken");
  const reaction = pigReactions[pigReactionIndex];
  pigReactionIndex = (pigReactionIndex + 1) % pigReactions.length;
  littlePigCaption.textContent = reaction.caption;
  launchPigPuffs();
  showToast(reaction.message);
  pigCaptionTimeoutId = setTimeout(() => {
    littlePigCaption.textContent = "点我出气";
    littlePigButton.classList.remove("pig-heartbroken");
  }, 1400);
});

function launchDogSparkles() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  dogSparkleLayer.replaceChildren();
  ["★", "✦", "♡", "✧"].forEach((symbol, index) => {
    const sparkle = document.createElement("span");
    sparkle.className = "dog-sparkle";
    sparkle.textContent = symbol;
    sparkle.style.left = `${14 + index * 21}%`;
    sparkle.style.setProperty("--sparkle-delay", `${index * 60}ms`);
    dogSparkleLayer.append(sparkle);
    sparkle.addEventListener("animationend", () => sparkle.remove(), { once: true });
  });
}

littleDogButton.addEventListener("click", () => {
  clearTimeout(dogCaptionTimeoutId);
  littleDogButton.classList.remove("dog-bounce");
  void littleDogButton.offsetWidth;
  littleDogButton.classList.add("dog-bounce");
  const reaction = dogReactions[dogReactionIndex];
  dogReactionIndex = (dogReactionIndex + 1) % dogReactions.length;
  littleDogCaption.textContent = reaction.caption;
  launchDogSparkles();
  launchEggEffect(reaction.mode);
  showToast(reaction.message, 7000);
  dogCaptionTimeoutId = setTimeout(() => {
    littleDogCaption.textContent = "点我拆彩蛋";
    littleDogButton.classList.remove("dog-bounce");
  }, 1400);
});

async function recordHeartbeat() {
  if (sharedClient && !sharedUser) {
    showToast("请先使用受邀邮箱登录。");
    return;
  }

  const date = recordDate.value;
  const score = Number(satisfactionRange.value);
  const nextScore = Math.min(100, score + 1);
  const nextCount = activeHeartbeatCount + 1;
  activeHeartbeatCount = nextCount;
  heartbeatCount.textContent = String(nextCount);

  launchHeartBurst();
  satisfactionRange.value = String(nextScore);
  applyScore(nextScore);

  try {
    await saveRecordData(date, nextScore, satisfactionReason.value.trim(), nextCount);
    showToast(nextScore === score
      ? `今日满意度已满100分，心动次数已记为${nextCount}次。`
      : `心动 +1，${date} 满意度：${nextScore}%`);
  } catch (error) {
    showToast(error.message);
  }
}

let longPressTimer = null;
let suppressHeartbeatClick = false;
const openClearHeartbeatsDialog = () => {
  if (!clearHeartbeatsDialog.open) clearHeartbeatsDialog.showModal();
};

function cancelHeartbeatLongPress() {
  clearTimeout(longPressTimer);
  longPressTimer = null;
}

heartbeatMetricButton.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse") return;
  clearTimeout(longPressTimer);
  longPressTimer = setTimeout(() => {
    longPressTimer = null;
    suppressHeartbeatClick = true;
    openClearHeartbeatsDialog();
  }, 650);
});
heartbeatMetricButton.addEventListener("pointerup", cancelHeartbeatLongPress);
heartbeatMetricButton.addEventListener("pointercancel", cancelHeartbeatLongPress);
heartbeatMetricButton.addEventListener("pointerleave", cancelHeartbeatLongPress);
heartbeatMetricButton.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  openClearHeartbeatsDialog();
});
heartbeatMetricButton.addEventListener("keydown", (event) => {
  if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
    event.preventDefault();
    openClearHeartbeatsDialog();
  }
});
heartbeatMetricButton.addEventListener("click", (event) => {
  if (suppressHeartbeatClick) {
    event.preventDefault();
    suppressHeartbeatClick = false;
    return;
  }
  recordHeartbeat();
});
clearHeartbeatsDialog.addEventListener("close", () => {
  suppressHeartbeatClick = false;
});

document.querySelector("#cancelClearHeartbeats").addEventListener("click", () => {
  clearHeartbeatsDialog.close();
});
document.querySelector("#confirmClearHeartbeats").addEventListener("click", async () => {
  const date = recordDate.value;
  try {
    await saveRecordData(date, Number(satisfactionRange.value), satisfactionReason.value.trim(), 0);
  } catch (error) {
    showToast(`清空心动次数失败：${error.message}`);
    clearHeartbeatsDialog.close();
    return;
  }
  activeHeartbeatCount = 0;
  heartbeatCount.textContent = "0";
  clearHeartbeatsDialog.close();
  showToast(`已清空${date}的心动次数，满意度保持不变。`);
});

document.querySelector("#dateButton").addEventListener("click", () => {
  recordDate.showPicker?.();
});

musicFile.addEventListener("change", async () => {
  const selectedFiles = Array.from(musicFile.files || []);
  if (!selectedFiles.length) return;
  const unsupportedFiles = selectedFiles.filter((file) => file.name.toLowerCase().endsWith(".ncm"));
  const playableFiles = selectedFiles.filter((file) => !file.name.toLowerCase().endsWith(".ncm"));
  let savedCount = 0;
  for (const file of playableFiles) {
    await storeMusicTrack({
      id: `${Date.now()}-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`,
      name: file.name,
      blob: file
    });
    savedCount += 1;
  }
  await rebuildMusicQueue();

  if (savedCount) {
    const lastAddedIndex = musicQueue.findIndex((track) => track.name === playableFiles[playableFiles.length - 1].name);
    if (lastAddedIndex >= 0) playTrack(lastAddedIndex);
  }

  const skippedText = unsupportedFiles.length
    ? `；${unsupportedFiles.length} 个 .ncm 加密文件无法直接播放`
    : "";
  showToast(savedCount
    ? `已永久保存 ${savedCount} 首歌曲${skippedText}`
    : `没有可直接播放的音频文件${skippedText}`);
});

musicButton.addEventListener("click", () => {
  if (!bgMusic.src) {
    if (musicQueue.length) {
      playTrack(currentTrackIndex >= 0 ? currentTrackIndex : 0);
      return;
    }
    showToast("请点右侧 ♪ 添加本地歌曲后播放", 3500);
    return;
  }
  if (bgMusic.paused) {
    bgMusic.play();
    musicButton.textContent = "Ⅱ";
  } else {
    bgMusic.pause();
    musicButton.textContent = "▶";
  }
  renderLocalMusicList();
});

function renderLocalMusicList() {
  localMusicList.replaceChildren();
  if (!musicQueue.length) {
    const emptyState = document.createElement("span");
    emptyState.textContent = "点左侧 ♪ 添加歌曲，永久保存";
    localMusicList.append(emptyState);
    return;
  }

  musicQueue.forEach((track, index) => {
    const row = document.createElement("div");
    row.className = "music-track-row";
    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "music-track-play";
    playButton.classList.toggle("active", index === currentTrackIndex);
    const title = document.createElement("span");
    title.textContent = track.name;
    const status = document.createElement("b");
    status.textContent = index === currentTrackIndex && !bgMusic.paused ? "播放中" : "▶";
    playButton.append(title, status);
    playButton.addEventListener("click", () => playTrack(index));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "music-track-delete";
    deleteButton.textContent = "删除";
    deleteButton.setAttribute("aria-label", `删除 ${track.name}`);
    deleteButton.addEventListener("click", () => deleteMusicTrack(track));
    row.append(playButton, deleteButton);
    localMusicList.append(row);
  });
}

async function rebuildMusicQueue() {
  uploadedMusicTracks = await getStoredMusicTracks();
  const disabledIds = new Set(getDisabledBundledMusicIds());
  const activeBundledTracks = bundledMusicTracks.filter((track) => !disabledIds.has(track.id));
  const reusableUploadedTracks = uploadedMusicTracks.map((track) => ({
    id: track.id,
    name: track.name,
    url: URL.createObjectURL(track.blob),
    objectUrl: true,
    bundled: false
  }));
  musicQueue.filter((track) => track.objectUrl).forEach((track) => URL.revokeObjectURL(track.url));
  musicQueue = [...activeBundledTracks, ...reusableUploadedTracks];
  if (currentTrackIndex >= musicQueue.length) currentTrackIndex = -1;
  renderLocalMusicList();
}

async function deleteMusicTrack(track) {
  if (track.bundled) {
    setBundledMusicDisabled(track.id, true);
  } else {
    await removeStoredMusicTrack(track.id);
  }
  if (currentTrackIndex >= 0 && musicQueue[currentTrackIndex]?.id === track.id) {
    bgMusic.pause();
    bgMusic.removeAttribute("src");
    bgMusic.load();
    musicButton.textContent = "▶";
    currentTrackIndex = -1;
  }
  await rebuildMusicQueue();
  showToast(`已删除「${track.name}」`, 2500);
}

function playTrack(index) {
  const track = musicQueue[index];
  if (!track) return;
  currentTrackIndex = index;
  bgMusic.src = track.url;
  bgMusic.play().then(() => {
    musicButton.textContent = "Ⅱ";
    renderLocalMusicList();
  }).catch(() => {
    musicButton.textContent = "▶";
    showToast(`此浏览器无法播放「${track.name}」格式`, 3500);
    renderLocalMusicList();
  });
}

bgMusic.addEventListener("ended", () => {
  if (!musicQueue.length) return;
  playTrack((currentTrackIndex + 1) % musicQueue.length);
});

rebuildMusicQueue().then(() => {
  if (musicQueue.length) playTrack(0);
});

musicLibraryToggle.addEventListener("click", () => {
  const isExpanded = musicLibraryToggle.getAttribute("aria-expanded") === "true";
  musicLibraryToggle.setAttribute("aria-expanded", String(!isExpanded));
  musicMenu.hidden = isExpanded;
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".music-library")) {
    musicMenu.hidden = true;
    musicLibraryToggle.setAttribute("aria-expanded", "false");
  }
});

function launchConfetti() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#ef8e78", "#f3c95d", "#7187a6", "#f5ddd4", "#fffdf7"];
  const pieces = Array.from({ length: 110 }, () => ({
    x: canvas.width / 2 + (Math.random() - .5) * 180,
    y: canvas.height * .72,
    vx: (Math.random() - .5) * 12,
    vy: -Math.random() * 10 - 4,
    gravity: .22 + Math.random() * .12,
    size: 5 + Math.random() * 8,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - .5) * .25
  }));

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((piece) => {
      piece.vy += piece.gravity;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.rotation += piece.spin;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rotation);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * .65);
      ctx.restore();
    });
    frame += 1;
    if (frame < 150) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

function launchEggEffect(mode) {
  if (mode === "confetti") {
    launchConfetti();
    return;
  }

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const symbols = mode === "hearts"
    ? ["♥", "♡", "♥"]
    : mode === "stars"
      ? ["★", "✦", "✧"]
      : ["●", "○", "◉"];
  const colors = ["#ef8e78", "#f3c95d", "#7187a6", "#f5ddd4", "#fffdf7"];
  const pieces = Array.from({ length: 75 }, () => ({
    x: canvas.width / 2 + (Math.random() - .5) * 220,
    y: canvas.height * .78,
    vx: (Math.random() - .5) * 8,
    vy: -Math.random() * 9 - 3,
    gravity: .16 + Math.random() * .1,
    size: 16 + Math.random() * 18,
    symbol: symbols[Math.floor(Math.random() * symbols.length)],
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - .5) * .12
  }));

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((piece) => {
      piece.vy += piece.gravity;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.rotation += piece.spin;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rotation);
      ctx.fillStyle = piece.color;
      ctx.font = `800 ${piece.size}px Nunito, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(piece.symbol, 0, 0);
      ctx.restore();
    });
    frame += 1;
    if (frame < 150) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

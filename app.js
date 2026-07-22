const scenes = {
  london: {
    label: "伦敦街头",
    lens: "1x 或 2x",
    side: "right",
    tips: ["人站画面右三分之一，给街道延伸线留空间", "雨天用橱窗和路面反光，身体侧 30 度", "2x/长焦更适合红砖、街灯和街角压缩感"],
    cue: "人靠右一点，街道留出来"
  },
  museum: {
    label: "大英博物馆",
    lens: "0.5x 或 1x",
    side: "left",
    tips: ["穹顶和柱廊要留顶部空间", "人不要站在建筑中心点，避免挡住结构", "室内不要开闪光，轻点脸部锁定曝光"],
    cue: "头顶多留一点穹顶"
  },
  oxford: {
    label: "牛津",
    lens: "1x 或 2x",
    side: "right",
    tips: ["站在门洞或拱形线条下", "侧身回头比正站更有学院感", "石墙场景用 2x 拍半身更稳"],
    cue: "侧身回头，别挡住门洞"
  },
  edinburgh: {
    label: "爱丁堡",
    lens: "0.5x 或长焦",
    side: "left",
    tips: ["城堡和旧城街道不要被人物压住", "阴天保留天空层次，曝光略降一点", "风大时用大衣或围巾制造动感"],
    cue: "人物靠左，城堡留完整"
  },
  york: {
    label: "约克",
    lens: "1x 或 2x",
    side: "right",
    tips: ["小巷里让路面线条通向远处", "轻靠墙、慢走、回头看镜头更自然", "York Minster 场景要给尖顶留空间"],
    cue: "让小巷线条穿过画面"
  }
};

const shotModes = {
  half: {
    label: "半身人像",
    minHeight: 0.32,
    maxHeight: 0.72,
    wantsFeet: false,
    target: "upper",
    cue: "肩膀侧一点，脸放上三分线"
  },
  full: {
    label: "全身人像",
    minHeight: 0.58,
    maxHeight: 0.92,
    wantsFeet: true,
    target: "full",
    cue: "脚尖入画，头顶留空气"
  },
  street: {
    label: "街拍行走",
    minHeight: 0.46,
    maxHeight: 0.82,
    wantsFeet: true,
    target: "motion",
    cue: "一只脚向前，身体侧 30 度"
  },
  personLandscape: {
    label: "风景带人",
    minHeight: 0.22,
    maxHeight: 0.58,
    wantsFeet: false,
    target: "small-person",
    cue: "人小一点，风景做主角"
  },
  landscape: {
    label: "纯风景",
    minHeight: 0,
    maxHeight: 1,
    wantsFeet: false,
    target: "landscape",
    cue: "地平线避开正中，主体放三分线"
  }
};

const lensTips = {
  auto: "跟随场景建议",
  wide: "0.5x：建筑、大厅、城堡和窄巷",
  main: "1x：最自然，适合旅行记录",
  tele: "2x/长焦：人像、街景压缩、背景更干净"
};

const state = {
  scene: "london",
  shot: "half",
  lens: "auto",
  facingMode: "environment",
  stream: null,
  pose: null,
  cameraActive: false,
  busy: false,
  lastAnalysis: null,
  reviewingPhoto: false,
  deferredInstallPrompt: null
};

const els = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  renderSceneButtons();
  bindEvents();
  renderStaticAdvice();
  registerServiceWorker();
});

function cacheElements() {
  els.body = document.body;
  els.viewfinder = document.querySelector(".viewfinder");
  els.video = document.getElementById("camera");
  els.canvas = document.getElementById("overlay");
  els.statusText = document.getElementById("statusText");
  els.primaryCue = document.getElementById("primaryCue");
  els.sceneButtons = document.getElementById("sceneButtons");
  els.shotSelect = document.getElementById("shotSelect");
  els.lensSelect = document.getElementById("lensSelect");
  els.startButton = document.getElementById("startButton");
  els.switchButton = document.getElementById("switchButton");
  els.snapButton = document.getElementById("snapButton");
  els.cueList = document.getElementById("cueList");
  els.liveScore = document.getElementById("liveScore");
  els.poseScore = document.getElementById("poseScore");
  els.frameScore = document.getElementById("frameScore");
  els.sceneScore = document.getElementById("sceneScore");
  els.sceneName = document.getElementById("sceneName");
  els.lensTip = document.getElementById("lensTip");
  els.sceneTips = document.getElementById("sceneTips");
  els.photoInput = document.getElementById("photoInput");
  els.reviewPanel = document.getElementById("reviewPanel");
  els.reviewTitle = document.getElementById("reviewTitle");
  els.reviewList = document.getElementById("reviewList");
  els.reviewImage = document.getElementById("reviewImage");
  els.downloadLink = document.getElementById("downloadLink");
  els.installButton = document.getElementById("installButton");
}

function renderSceneButtons() {
  els.sceneButtons.innerHTML = "";
  Object.entries(scenes).forEach(([key, scene]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scene-button";
    button.textContent = scene.label;
    button.dataset.scene = key;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", key === state.scene ? "true" : "false");
    els.sceneButtons.appendChild(button);
  });
}

function bindEvents() {
  els.sceneButtons.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-scene]");
    if (!button) return;
    state.scene = button.dataset.scene;
    renderSceneButtons();
    renderStaticAdvice();
    renderLiveAdvice(state.lastAnalysis);
  });

  els.shotSelect.addEventListener("change", () => {
    state.shot = els.shotSelect.value;
    renderStaticAdvice();
    renderLiveAdvice(state.lastAnalysis);
  });

  els.lensSelect.addEventListener("change", () => {
    state.lens = els.lensSelect.value;
    renderStaticAdvice();
  });

  els.startButton.addEventListener("click", startCamera);
  els.switchButton.addEventListener("click", switchCamera);
  els.snapButton.addEventListener("click", captureFrame);
  els.photoInput.addEventListener("change", analyzeUploadedPhoto);

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    els.installButton.hidden = false;
  });
  els.installButton.addEventListener("click", async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    els.installButton.hidden = true;
  });
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setError("这个浏览器不能打开实时相机");
    return;
  }

  if (!window.isSecureContext && !["localhost", "127.0.0.1"].includes(location.hostname)) {
    setError("iPhone 实时相机需要 HTTPS 页面");
    return;
  }

  try {
    els.startButton.disabled = true;
    setStatus("正在加载姿势模型");
    await ensurePoseModel();
    await openCameraStream();
    state.cameraActive = true;
    els.viewfinder.classList.add("camera-on");
    els.viewfinder.classList.toggle("is-front", state.facingMode === "user");
    els.snapButton.disabled = false;
    els.startButton.textContent = "识别中";
    setStatus("正在寻找人体姿势");
    requestAnimationFrame(runPoseLoop);
  } catch (error) {
    console.error(error);
    setError(getFriendlyCameraError(error));
    els.startButton.disabled = false;
    els.startButton.textContent = "开启实时识别";
  }
}

async function ensurePoseModel() {
  if (state.pose) return state.pose;

  if (typeof Pose === "undefined") {
    throw new Error("POSE_SCRIPT_NOT_READY");
  }

  const pose = new Pose({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/${file}`
  });

  pose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    enableSegmentation: false,
    minDetectionConfidence: 0.55,
    minTrackingConfidence: 0.55
  });

  pose.onResults(handlePoseResults);
  state.pose = pose;
  return pose;
}

async function openCameraStream() {
  stopCameraStream();
  const constraints = {
    audio: false,
    video: {
      facingMode: { ideal: state.facingMode },
      width: { ideal: 1920 },
      height: { ideal: 1080 }
    }
  };
  state.stream = await navigator.mediaDevices.getUserMedia(constraints);
  els.video.srcObject = state.stream;
  await els.video.play();
  resizeCanvas();
}

function stopCameraStream() {
  if (!state.stream) return;
  state.stream.getTracks().forEach((track) => track.stop());
  state.stream = null;
}

async function switchCamera() {
  state.facingMode = state.facingMode === "environment" ? "user" : "environment";
  if (!state.cameraActive) {
    els.viewfinder.classList.toggle("is-front", state.facingMode === "user");
    setStatus(state.facingMode === "user" ? "前置镜头" : "后置镜头");
    return;
  }
  setStatus("正在切换镜头");
  await openCameraStream();
  els.viewfinder.classList.toggle("is-front", state.facingMode === "user");
}

async function runPoseLoop() {
  if (!state.cameraActive || !state.pose) return;
  if (!state.busy && els.video.readyState >= 2) {
    state.busy = true;
    try {
      await state.pose.send({ image: els.video });
    } catch (error) {
      console.error(error);
      setError("姿势识别暂停，重新开启试试");
    } finally {
      state.busy = false;
    }
  }
  requestAnimationFrame(runPoseLoop);
}

function handlePoseResults(results) {
  if (state.reviewingPhoto) {
    const reviewAnalysis = analyzePose(results.poseLandmarks, true);
    renderReview(reviewAnalysis, null);
    return;
  }

  drawPose(results.poseLandmarks);
  const analysis = analyzePose(results.poseLandmarks, false);
  state.lastAnalysis = analysis;
  renderLiveAdvice(analysis);
}

function drawPose(landmarks) {
  resizeCanvas();
  const canvas = els.canvas;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!landmarks || !landmarks.length || typeof drawConnectors === "undefined") return;

  ctx.save();
  drawConnectors(ctx, landmarks, POSE_CONNECTIONS, {
    color: "rgba(102, 198, 160, 0.95)",
    lineWidth: 4
  });
  drawLandmarks(ctx, landmarks, {
    color: "rgba(244, 155, 69, 0.96)",
    lineWidth: 2,
    radius: 4
  });
  ctx.restore();
}

function resizeCanvas() {
  let width;
  let height;
  if (!els.video.videoWidth || !els.video.videoHeight) {
    const rect = els.viewfinder.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
  } else {
    width = els.video.videoWidth;
    height = els.video.videoHeight;
  }

  if (els.canvas.width !== width || els.canvas.height !== height) {
    els.canvas.width = width;
    els.canvas.height = height;
  }
}

function analyzePose(landmarks, isPhoto) {
  const scene = scenes[state.scene];
  const mode = shotModes[state.shot];
  const cues = [];
  const metrics = {
    pose: 84,
    frame: 82,
    scene: 86
  };

  if (mode.target === "landscape") {
    cues.push("主体放左或右三分之一，别把地平线放正中");
    cues.push(scene.tips[0]);
    cues.push(getLensAdvice());
    return {
      detected: false,
      title: "先稳住构图",
      cues,
      metrics: { pose: null, frame: 86, scene: 88 },
      primary: "主体放三分线，天空或地面只选一个做主角"
    };
  }

  if (!landmarks || !hasEnoughVisibility(landmarks)) {
    return {
      detected: false,
      title: isPhoto ? "没有识别到完整人体" : "把人放进画面",
      cues: ["后退半步或把手机拿远一点", "让肩膀和手进入画面", scene.cue],
      metrics: { pose: 42, frame: 48, scene: 72 },
      primary: "让肩膀和上半身进入画面"
    };
  }

  const box = getLandmarkBox(landmarks);
  const centerX = (box.minX + box.maxX) / 2;
  const bodyHeight = box.maxY - box.minY;
  const shoulderLeft = landmarks[11];
  const shoulderRight = landmarks[12];
  const hipLeft = landmarks[23];
  const hipRight = landmarks[24];
  const wristLeft = landmarks[15];
  const wristRight = landmarks[16];
  const ankleLeft = landmarks[27];
  const ankleRight = landmarks[28];
  const nose = landmarks[0];
  const shoulderTilt = Math.abs(shoulderLeft.y - shoulderRight.y);
  const shoulderWidth = Math.abs(shoulderLeft.x - shoulderRight.x);
  const hipWidth = Math.abs(hipLeft.x - hipRight.x);
  const handsLow = visible(wristLeft) && visible(wristRight) && wristLeft.y > hipLeft.y && wristRight.y > hipRight.y;
  const feetVisible = visible(ankleLeft) && visible(ankleRight) && box.maxY > 0.84;

  if (bodyHeight < mode.minHeight) {
    cues.push(mode.target === "small-person" ? "人可以稍微靠近一点，但别压过风景" : "人靠近一点，脸和姿势会更清楚");
    metrics.frame -= 12;
  }

  if (bodyHeight > mode.maxHeight) {
    cues.push(mode.target === "small-person" ? "人再小一点，让建筑或街景做主角" : "后退半步，给身体留出完整轮廓");
    metrics.frame -= 12;
  }

  if (nose && nose.y < 0.08) {
    cues.push("头顶太紧，给上方多留一点空间");
    metrics.frame -= 10;
  }

  if (mode.wantsFeet && !feetVisible) {
    cues.push("全身照把脚尖放进画面，鞋底别被切掉");
    metrics.pose -= 14;
    metrics.frame -= 10;
  }

  if (scene.side === "right" && centerX < 0.54) {
    cues.push("人往画面右侧一点，背景线条会更好看");
    metrics.scene -= 10;
  }

  if (scene.side === "left" && centerX > 0.46) {
    cues.push("人往画面左侧一点，把主体建筑露出来");
    metrics.scene -= 10;
  }

  if (shoulderTilt > 0.055) {
    cues.push("肩膀放平一点，脖子会更舒展");
    metrics.pose -= 8;
  } else if (shoulderWidth > hipWidth * 1.12 && mode.target !== "motion") {
    cues.push("肩膀别完全正对镜头，身体侧 30 度");
    metrics.pose -= 7;
  }

  if (handsLow && mode.target !== "small-person") {
    cues.push("手别都贴在身侧，一只手扶包带或插口袋");
    metrics.pose -= 8;
  }

  if (mode.target === "motion") {
    cues.push("前脚落地时按快门，身体自然向前");
  }

  cues.push(scene.cue);
  cues.push(getLensAdvice());

  const uniqueCues = [...new Set(cues)].slice(0, 4);
  const metricsRounded = {
    pose: clampScore(metrics.pose),
    frame: clampScore(metrics.frame),
    scene: clampScore(metrics.scene)
  };

  return {
    detected: true,
    title: uniqueCues[0] || mode.cue,
    cues: uniqueCues,
    metrics: metricsRounded,
    primary: uniqueCues[0] || mode.cue
  };
}

function hasEnoughVisibility(landmarks) {
  const required = [0, 11, 12, 23, 24];
  return required.filter((index) => visible(landmarks[index])).length >= 4;
}

function visible(point) {
  return point && (point.visibility === undefined || point.visibility > 0.45);
}

function getLandmarkBox(landmarks) {
  const visiblePoints = landmarks.filter(visible);
  const xs = visiblePoints.map((point) => point.x);
  const ys = visiblePoints.map((point) => point.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys)
  };
}

function clampScore(score) {
  return Math.max(38, Math.min(96, Math.round(score)));
}

function getLensAdvice() {
  if (state.lens !== "auto") return lensTips[state.lens];
  return `镜头：${scenes[state.scene].lens}`;
}

function renderStaticAdvice() {
  const scene = scenes[state.scene];
  els.sceneName.textContent = scene.label;
  els.lensTip.textContent = state.lens === "auto" ? scene.lens : lensTips[state.lens];
  els.sceneTips.innerHTML = scene.tips.map((tip) => `<li>${tip}</li>`).join("");
  els.primaryCue.textContent = shotModes[state.shot].cue;
  els.cueList.innerHTML = [
    shotModes[state.shot].cue,
    scene.cue,
    getLensAdvice()
  ].map((cue) => `<li>${cue}</li>`).join("");
}

function renderLiveAdvice(analysis) {
  const live = analysis || {
    primary: shotModes[state.shot].cue,
    cues: [shotModes[state.shot].cue, scenes[state.scene].cue, getLensAdvice()],
    metrics: { pose: null, frame: null, scene: null }
  };

  els.primaryCue.textContent = live.primary;
  els.cueList.innerHTML = live.cues.map((cue) => `<li>${cue}</li>`).join("");
  renderScores(live.metrics);
  if (analysis && analysis.detected) {
    setStatus("已识别人体姿势");
  } else if (state.cameraActive && state.shot !== "landscape") {
    setStatus("正在寻找人体姿势");
  }
}

function renderScores(metrics) {
  const pose = metrics.pose === null ? "--" : `${metrics.pose}`;
  const frame = metrics.frame === null ? "--" : `${metrics.frame}`;
  const scene = metrics.scene === null ? "--" : `${metrics.scene}`;
  els.poseScore.textContent = pose;
  els.frameScore.textContent = frame;
  els.sceneScore.textContent = scene;

  const scores = [metrics.pose, metrics.frame, metrics.scene].filter((score) => typeof score === "number");
  els.liveScore.textContent = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : "--";
}

function setStatus(message) {
  els.statusText.classList.remove("error");
  els.statusText.textContent = message;
}

function setError(message) {
  els.statusText.classList.add("error");
  els.statusText.textContent = message;
}

function getFriendlyCameraError(error) {
  if (error.message === "POSE_SCRIPT_NOT_READY") return "姿势模型还没加载好，网络稳定后再试";
  if (error.name === "NotAllowedError") return "相机权限被拒绝，请在 Safari 地址栏允许相机";
  if (error.name === "NotFoundError") return "没有找到可用摄像头";
  if (error.name === "NotReadableError") return "摄像头被其他应用占用";
  return "相机启动失败，刷新页面再试";
}

function captureFrame() {
  if (!els.video.videoWidth || !els.video.videoHeight) return;
  const canvas = document.createElement("canvas");
  canvas.width = els.video.videoWidth;
  canvas.height = els.video.videoHeight;
  const ctx = canvas.getContext("2d");

  if (state.facingMode === "user") {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(els.video, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL("image/png");
  renderReview(state.lastAnalysis, dataUrl);
}

function renderReview(analysis, imageUrl) {
  const live = analysis || {
    title: "这张先看构图",
    cues: [shotModes[state.shot].cue, scenes[state.scene].cue, getLensAdvice()]
  };

  els.reviewPanel.hidden = false;
  els.reviewTitle.textContent = live.title || "这张可以再稳一点";
  els.reviewList.innerHTML = live.cues.slice(0, 3).map((cue) => `<li>${cue}</li>`).join("");

  if (imageUrl) {
    els.reviewImage.src = imageUrl;
    els.downloadLink.href = imageUrl;
    els.downloadLink.hidden = false;
  } else {
    els.downloadLink.hidden = true;
  }

  els.reviewPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function analyzeUploadedPhoto() {
  const file = els.photoInput.files && els.photoInput.files[0];
  if (!file) return;

  const imageUrl = URL.createObjectURL(file);
  els.reviewImage.src = imageUrl;
  els.reviewPanel.hidden = false;
  els.reviewTitle.textContent = "正在点评这张照片";
  els.reviewList.innerHTML = "<li>读取照片姿势和构图</li>";
  els.downloadLink.hidden = true;

  const wasCameraActive = state.cameraActive;

  try {
    state.cameraActive = false;
    await waitForPoseIdle();
    await ensurePoseModel();
    const image = await loadImage(imageUrl);
    state.reviewingPhoto = true;
    state.busy = true;
    await state.pose.send({ image });
    state.busy = false;
    state.reviewingPhoto = false;
  } catch (error) {
    console.error(error);
    state.busy = false;
    state.reviewingPhoto = false;
    renderReview({
      title: "先按场景重拍一张",
      cues: [shotModes[state.shot].cue, scenes[state.scene].cue, getLensAdvice()]
    }, null);
    els.reviewImage.src = imageUrl;
  } finally {
    state.cameraActive = wasCameraActive;
    if (wasCameraActive) requestAnimationFrame(runPoseLoop);
  }
}

function waitForPoseIdle() {
  return new Promise((resolve) => {
    const check = () => {
      if (!state.busy) {
        resolve();
        return;
      }
      setTimeout(check, 30);
    };
    check();
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

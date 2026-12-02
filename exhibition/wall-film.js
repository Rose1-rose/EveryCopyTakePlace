const wallFilmFile = "exhibition/film/digital-physical.mp4";

function createWallFilm(getViewer, translate) {
  const video = document.querySelector("#wall-video");
  const controls = document.querySelector("#wall-controls");
  const play = document.querySelector("#wall-play");
  const seek = document.querySelector("#wall-seek");
  const time = document.querySelector("#wall-time");
  const sound = document.querySelector("#wall-sound");
  const fullFrame = document.querySelector("#wall-full-frame");
  const filmViewer = document.querySelector("#film-viewer");
  const filmViewerMedia = document.querySelector("#film-viewer-media");
  const status = document.querySelector("#wall-status");
  const fallback = document.querySelector("#wall-fallback");
  const maps = new Map();
  let view;
  let attached = false;
  let revision = 0;
  let frame;
  let drawnTime;
  let bufferedFile;
  let buffering = false;

  fallback.href = wallFilmFile;

  function mapFor(id) {
    if (!maps.has(id)) {
      const map = new Image();
      map.fetchPriority = "low";
      const ready = new Promise((resolve, reject) => {
        map.onload = () => resolve(map);
        map.onerror = () => reject(new Error("Wall map unavailable"));
        map.src = "exhibition/film/" + id + "-uv.png";
      }).catch((error) => {
        maps.delete(id);
        throw error;
      });
      maps.set(id, ready);
    }
    return maps.get(id);
  }

  function playing() {
    return !video.paused && !video.ended;
  }

  function syncPlay() {
    const active = playing();
    const text = translate(active ? "pauseFilm" : "playFilm");
    play.textContent = text;
    for (const pin of document.querySelectorAll("[data-wall-trigger]")) {
      pin.dataset.playing = String(active);
      pin.setAttribute("aria-label", text);
      pin.title = text;
    }
  }

  function syncTime() {
    const duration = video.duration;
    const elapsed = Math.floor(video.currentTime);
    seek.disabled = !Number.isFinite(duration);
    if (!seek.disabled) seek.max = String(duration);
    seek.value = String(video.currentTime);
    time.textContent = Math.floor(elapsed / 60) + ":" + String(elapsed % 60).padStart(2, "0");
  }

  function cancelFrame() {
    if (frame === undefined) return;
    if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frame);
    else cancelAnimationFrame(frame);
    frame = undefined;
  }

  function fail() {
    video.pause();
    cancelFrame();
    status.textContent = translate("filmUnavailable");
    status.hidden = false;
    fallback.hidden = false;
  }

  async function bufferFile() {
    if (controls.hidden || buffering) return;
    if (bufferedFile && video.getAttribute("src") === bufferedFile) {
      fail();
      return;
    }
    const stamp = revision;
    const resumeAt = video.currentTime;
    buffering = true;
    play.disabled = true;
    status.textContent = translate("filmLoading");
    status.hidden = false;
    try {
      // Some mobile players need byte ranges. A local object URL provides seeking
      // even when the host returns the whole file to media requests.
      if (!bufferedFile) {
        const response = await fetch(wallFilmFile);
        if (!response.ok) throw new Error("Video unavailable");
        bufferedFile = URL.createObjectURL(await response.blob());
      }
      if (stamp !== revision) return;
      if (resumeAt > 0) {
        video.addEventListener("loadedmetadata", () => { video.currentTime = resumeAt; }, { once: true });
      }
      drawnTime = undefined;
      video.src = bufferedFile;
      try {
        await video.play();
        if (stamp === revision) status.hidden = true;
      } catch (error) {
        if (stamp !== revision) return;
        if (error.name === "NotAllowedError") status.textContent = translate("filmReady");
        else fail();
      }
    } catch {
      if (stamp === revision) fail();
    } finally {
      buffering = false;
      play.disabled = false;
    }
  }

  function draw() {
    if (!attached || filmViewer.open || video.readyState < 2 || drawnTime === video.currentTime) return;
    const viewer = getViewer();
    if (!viewer?.isLoaded() || viewer.getScene() !== view) return;
    try {
      if (viewer.getRenderer().setWallFrame(video)) {
        drawnTime = video.currentTime;
        viewer.redrawWall();
      }
    } catch {
      fail();
    }
  }

  function keepDrawing() {
    if (!attached || filmViewer.open || !playing() || frame !== undefined) return;
    const next = () => {
      frame = undefined;
      draw();
      keepDrawing();
    };
    frame = video.requestVideoFrameCallback ? video.requestVideoFrameCallback(next) : requestAnimationFrame(next);
  }

  async function attachMap(id, stamp) {
    if (attached) return;
    try {
      const mask = await mapFor(id);
      if (stamp !== revision || attached) return;
      attached = getViewer().getRenderer().setWallMap(mask, wallProjection.views[id].rect, wallProjection.fit);
      if (!attached) throw new Error("Surface rendering unavailable");
      draw();
      keepDrawing();
    } catch {
      if (stamp === revision) fail();
    }
  }

  async function toggle() {
    if (!getViewer()?.isLoaded() || !wallProjection.views[view]) return;
    controls.hidden = false;
    if (buffering) {
      status.textContent = translate("filmLoading");
      status.hidden = false;
      return;
    }
    if (playing()) {
      video.pause();
      return;
    }

    status.hidden = true;
    fallback.hidden = true;
    if (!video.getAttribute("src")) video.src = wallFilmFile;
    if (bufferedFile && video.getAttribute("src") !== bufferedFile) video.src = bufferedFile;
    if (video.ended) video.currentTime = 0;
    const requestedView = view;
    const stamp = revision;

    // Start in the click event to preserve mobile playback permission.
    const playback = video.play().catch((error) => {
      if (stamp !== revision || error.name === "AbortError") return;
      if (error.name === "NotSupportedError") bufferFile();
      else fail();
    });
    await attachMap(requestedView, stamp);
    await playback;
  }

  function changeView(id) {
    revision++;
    if (id !== "screening") video.pause();
    cancelFrame();
    attached = false;
    drawnTime = undefined;
    view = id;
    controls.hidden = true;
    status.hidden = true;
    fallback.hidden = true;
  }

  play.addEventListener("click", toggle);
  fullFrame.addEventListener("click", () => {
    cancelFrame();
    video.controls = true;
    video.poster = "exhibition/film/poster.webp";
    video.removeAttribute("aria-hidden");
    filmViewerMedia.append(video, status, fallback);
    filmViewer.showModal();
    if (!playing()) toggle();
  });
  filmViewer.addEventListener("close", () => {
    video.controls = false;
    video.setAttribute("aria-hidden", "true");
    controls.before(video);
    controls.append(status, fallback);
    drawnTime = undefined;
    draw();
    keepDrawing();
  });
  video.addEventListener("play", () => { syncPlay(); keepDrawing(); });
  video.addEventListener("pause", () => { syncPlay(); cancelFrame(); });
  video.addEventListener("ended", () => { syncPlay(); cancelFrame(); });
  video.addEventListener("loadeddata", draw);
  video.addEventListener("seeked", () => { drawnTime = undefined; draw(); syncTime(); });
  video.addEventListener("loadedmetadata", syncTime);
  video.addEventListener("timeupdate", syncTime);
  video.addEventListener("error", bufferFile);
  seek.addEventListener("change", () => { video.currentTime = Number(seek.value); });
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.textContent = translate(video.muted ? "unmuteFilm" : "muteFilm");
  });

  return {
    toggle,
    changeView,
    pause: () => video.pause(),
    ready: (id) => {
      if (!wallProjection.views[id]) return;
      fullFrame.hidden = id !== "screening";
      if (id === "screening") {
        controls.hidden = false;
        syncPlay();
        syncTime();
        if (video.getAttribute("src")) {
          attachMap(id, revision);
          return;
        }
      }
      mapFor(id).catch(() => {});
    },
  };
}

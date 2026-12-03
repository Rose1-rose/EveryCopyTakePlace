function gameLauncher(entry, language, beforeOpen) {
  const title = entry.title[language];
  const trigger = document.createElement("button");
  trigger.className = "game-launch";
  trigger.type = "button";
  trigger.textContent = (language ? "试玩 " : "Play ") + title;
  trigger.setAttribute("aria-haspopup", "dialog");

  trigger.addEventListener("click", () => {
    beforeOpen?.();
    const dialog = document.createElement("dialog");
    dialog.className = "game-viewer";
    dialog.setAttribute("aria-labelledby", "game-viewer-title");
    dialog.innerHTML = `
      <div class="game-viewer-bar">
        <h2 id="game-viewer-title"></h2>
        <a class="underlined" target="_blank" rel="noopener noreferrer"></a>
        <form method="dialog">
          <button type="submit" class="close-button" autofocus>×</button>
        </form>
      </div>
    `;
    dialog.querySelector("h2").textContent = title;
    const external = dialog.querySelector("a");
    external.href = entry.gameUrl;
    external.textContent = language ? "在新标签页打开" : "Open in new tab";
    dialog.querySelector("button").setAttribute("aria-label", language ? "关闭游戏" : "Close game");

    const frame = document.createElement("iframe");
    frame.title = title;
    frame.src = entry.gameUrl;
    frame.allow = "camera; fullscreen";
    frame.allowFullscreen = true;
    dialog.append(frame);
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  });
  return trigger;
}

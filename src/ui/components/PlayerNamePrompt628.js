import { PLAYER_NAME_MAX_LENGTH, normalizePlayerName } from "../../core/PlayerNameSystem.js?v=3.1.43-build363";

// This is deliberately page-lifetime memory, separate from saved player data.
export function createPlayerNamePromptSession628() {
  let finished = false;
  return Object.freeze({
    shouldShow(value) {
      const name = normalizePlayerName(value);
      return !finished && (!name || name === "冒険者");
    },
    finish() { finished = true; },
  });
}

export function validatePromptPlayerName628(value) {
  const name = normalizePlayerName(value);
  if (!name) return { ok: false, message: "プレイヤー名を入力してください。" };
  if (name === "冒険者") return { ok: false, message: "「冒険者」以外の名前を入力してください。" };
  if (name.length > PLAYER_NAME_MAX_LENGTH) return { ok: false, message: "プレイヤー名は16文字以内で入力してください。" };
  return { ok: true, name };
}

export function PlayerNamePrompt628() {
  return `<div class="game-modal player-name-prompt628" role="dialog" aria-modal="true" aria-labelledby="playerNamePromptTitle628" aria-describedby="playerNamePromptDescription628">
    <section class="game-modal-card">
      <div class="game-modal-body">
        <header class="player-name-prompt-heading628">
          <small>ABYSS DOMINION</small>
          <span class="player-name-prompt-divider628" aria-hidden="true">◆</span>
          <h2 id="playerNamePromptTitle628" tabindex="-1">冒険者名を決めよう</h2>
          <p id="playerNamePromptDescription628">フレンドやランキングに表示される、あなたの名前を決めてください。</p>
        </header>
        <form class="player-name-prompt-form628" data-player-name-form novalidate>
          <label for="homePlayerName628">プレイヤー名</label>
          <input id="homePlayerName628" data-player-name-input type="text" value="" placeholder="名前を入力" maxlength="${PLAYER_NAME_MAX_LENGTH}" autocomplete="nickname" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-describedby="homePlayerNameHelp628 homePlayerNameStatus628">
          <small id="homePlayerNameHelp628">16文字まで・あとから設定で変更できます</small>
          <p id="homePlayerNameStatus628" data-player-name-status role="status" aria-live="polite"></p>
          <button type="submit" class="player-name-prompt-submit628" data-name-prompt-submit628>この名前で冒険する</button>
        </form>
      </div>
      <button type="button" class="modal-primary player-name-prompt-later628" data-modal-primary data-name-prompt-later628>あとで決める</button>
    </section>
  </div>`;
}

// Saving stays in the existing player-name form/controller path. This binder
// owns only dismissal, focus and the keyboard-sized viewport of this dialog.
export function bindPlayerNamePrompt628(modal, onFinish) {
  const doc = modal.ownerDocument, view = doc.defaultView, previousFocus = doc.activeElement;
  const viewport = view.visualViewport;
  let closed = false, composing = false, viewportFrame = 0, focusFrame = 0;
  const fitViewport = () => {
    viewportFrame = 0;
    if (!modal.isConnected) return;
    if (viewport) {
      modal.style.setProperty("--name-prompt-height628", `${viewport.height}px`);
      modal.style.setProperty("--name-prompt-top628", `${viewport.offsetTop}px`);
    }
  };
  const queueViewportFit = () => {
    if (!viewportFrame) viewportFrame = view.requestAnimationFrame(fitViewport);
  };
  const observer = new view.MutationObserver(() => {
    if (!modal.isConnected) cleanup();
  });
  const cleanup = () => {
    viewport?.removeEventListener("resize", queueViewportFit);
    viewport?.removeEventListener("scroll", queueViewportFit);
    view.cancelAnimationFrame(viewportFrame);
    view.cancelAnimationFrame(focusFrame);
    observer.disconnect();
  };
  const close = () => {
    if (closed) return;
    closed = true;
    const restoreFocus = modal.contains(doc.activeElement);
    cleanup();
    modal.remove();
    onFinish?.();
    if (restoreFocus && previousFocus?.isConnected) previousFocus.focus?.({ preventScroll: true });
  };
  modal._onDismiss = close;
  modal.querySelector("[data-name-prompt-later628]").addEventListener("click", close);
  modal.addEventListener("compositionstart", () => { composing = true; });
  modal.addEventListener("compositionend", () => { composing = false; });
  modal.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.stopPropagation();
      if (composing || event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...modal.querySelectorAll("input:not([disabled]),button:not([disabled])")]
      .filter(control => control.getClientRects().length > 0);
    const first = controls[0], last = controls.at(-1);
    if (!first) return;
    if (!controls.includes(doc.activeElement) || (event.shiftKey && doc.activeElement === first) || (!event.shiftKey && doc.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  if (modal.parentNode) observer.observe(modal.parentNode, { childList: true });
  viewport?.addEventListener("resize", queueViewportFit);
  viewport?.addEventListener("scroll", queueViewportFit);
  fitViewport();
  focusFrame = view.requestAnimationFrame(() => {
    if (modal.isConnected && !closed) modal.querySelector("#playerNamePromptTitle628")?.focus({ preventScroll: true });
  });
  return close;
}

/// The launch film's centre control. One click plays, one click pauses.
///
/// State follows the video's own events rather than the clicks, so the button
/// stays honest when playback is driven from the native bar or the keyboard.

const LABELS = { play: "Play the film", pause: "Pause the film" } as const;

export function startFilm(wrap: HTMLElement): void {
  const video = wrap.querySelector("video");
  const toggle = wrap.querySelector<HTMLButtonElement>("[data-film-toggle]");
  const spoken = wrap.querySelector<HTMLElement>("[data-film-sr]");
  if (!video || !toggle) return;

  toggle.addEventListener("click", () => {
    if (video.paused) void video.play();
    else video.pause();
  });

  const sync = (): void => {
    const playing = !video.paused && !video.ended;
    toggle.dataset["playing"] = String(playing);
    const label = playing ? LABELS.pause : LABELS.play;
    toggle.setAttribute("aria-label", label);
    if (spoken) spoken.textContent = label;
  };

  for (const event of ["play", "pause", "ended"]) video.addEventListener(event, sync);
  sync();
}

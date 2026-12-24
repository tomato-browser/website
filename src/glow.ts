export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

/** The pointer in the button's own pixels. */
export function glowPoint(clientX: number, clientY: number, box: Box, layoutWidth: number): { x: number; y: number } {
  // A zoomed ancestor scales the box but not offsetWidth.
  const zoom = layoutWidth > 0 ? box.width / layoutWidth : 1;
  return { x: (clientX - box.left) / zoom, y: (clientY - box.top) / zoom };
}

/** Listens only while the pointer is over the button, one style write per frame. */
export function attachGlow(link: HTMLElement): void {
  let frame = 0;
  let clientX = 0;
  let clientY = 0;

  const paint = (): void => {
    frame = 0;
    const point = glowPoint(clientX, clientY, link.getBoundingClientRect(), link.offsetWidth);
    link.style.setProperty("--px", `${point.x.toFixed(1)}px`);
    link.style.setProperty("--py", `${point.y.toFixed(1)}px`);
  };
  const move = (event: PointerEvent): void => {
    clientX = event.clientX;
    clientY = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  };

  link.addEventListener("pointerenter", (event) => {
    move(event);
    link.addEventListener("pointermove", move);
  });
  link.addEventListener("pointerleave", () => {
    link.removeEventListener("pointermove", move);
    cancelAnimationFrame(frame);
    frame = 0;
  });
}

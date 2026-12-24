/// iPads report "MacIntel" too, but only an iPad has a touch screen.
export function isMac(platform: string, touchPoints: number): boolean {
  return /mac/i.test(platform) && touchPoints < 2;
}

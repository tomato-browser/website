"""Turn the app's mascot rig into inline SVG + CSS keyframes for the web.

Mirrors Sources/Mascot/MascotPlayer.swift lines 172-175, which compose
translate, then rotate, then scale. CA post-concatenates, so geometry gets
scale first, then rotate, then translate. CSS applies its list rightmost
first, so `translate() rotate() scale()` is the same order.

Signs: the app flips y because CALayer is y-up and the art is y-down. SVG is
already y-down, so y passes straight through. Rotation is clockwise in both.
"""
import json, re, sys
from pathlib import Path

ROOT = Path("/Users/vishalpatil/Study/Projects/tomato")
SVG = ROOT / "design/mascot/tomato.svg"
ANIM = ROOT / "Sources/Mascot/Resources/animations"

REST = {"x": 0.0, "y": 0.0, "rotate": 0.0, "scaleX": 1.0, "scaleY": 1.0}


def lerp(a, b, f):
    return a + (b - a) * f


def sample(keys, t):
    """A track's values at t, straight between the keys either side."""
    if t <= keys[0]["t"]:
        return keys[0]
    if t >= keys[-1]["t"]:
        return keys[-1]
    for lo, hi in zip(keys, keys[1:]):
        if lo["t"] <= t <= hi["t"]:
            span = hi["t"] - lo["t"]
            f = 0 if span == 0 else (t - lo["t"]) / span
            out = {"t": t}
            for prop in ("x", "y", "rotate", "scaleX", "scaleY", "opacity"):
                if prop in lo or prop in hi:
                    rest = REST.get(prop, 1.0)
                    out[prop] = lerp(lo.get(prop, rest), hi.get(prop, rest), f)
            return out
    return keys[-1]


def declare(key):
    x, y = key.get("x", 0), key.get("y", 0)
    rot = key.get("rotate", 0)
    sx, sy = key.get("scaleX", 1), key.get("scaleY", 1)
    bits = [f"transform: translate({x:g}px, {y:g}px) rotate({rot:g}deg) scale({sx:g}, {sy:g})"]
    if "opacity" in key:
        bits.append(f"opacity: {key['opacity']:g}")
    return "; ".join(bits)


def build(name):
    raw = SVG.read_text()
    origins = dict(re.findall(r'id="([a-z-]+)" data-origin="([^"]+)"', raw))
    # The whole tomato turns about the middle of its base (MascotRig.swift:24).
    head = re.search(r'viewBox="0 0 (\d+) (\d+)"', raw)
    width, height = int(head.group(1)), int(head.group(2))
    origins["tomato"] = f"{width / 2:g} {height}"

    inner = raw.split(">", 1)[1].rsplit("</svg>", 1)[0]
    # Ids would collide with the page's own; the CSS keys off data-p instead.
    inner = re.sub(r'<g id="([a-z-]+)"', r'<g data-p="\1"', inner)

    anim = json.loads((ANIM / f"{name}.json").read_text())
    dur, pose = anim["duration"], anim.get("pose", 1)
    loop = "infinite" if anim["loops"] else "1"

    rules, frames, still = [], [], []
    for track in anim["tracks"]:
        part = track["part"]
        ox, oy = origins[part].split()
        sel = ".mascot [data-p='%s']" % part
        rules.append(
            f"{sel} {{ transform-box: view-box; transform-origin: {ox}px {oy}px;"
            f" animation: m-{part} {dur}s linear {loop}; }}"
        )
        stops = []
        for key in track["keys"]:
            stops.append(f"  {key['t'] * 100:g}% {{ {declare(key)}; }}")
        frames.append("@keyframes m-%s {\n%s\n}" % (part, "\n".join(stops)))
        frozen = declare(sample(track["keys"], pose))
        still.append((sel, frozen))

    inside = "\n".join(f"  {sel} {{ animation: none; {frozen}; }}" for sel, frozen in still)
    # The same pose under a class, so the mock can show it on demand.
    classed = "\n".join(
        f"{sel.replace('.mascot', '.mascot.is-still')} {{ animation: none; {frozen}; }}"
        for sel, frozen in still
    )
    css = (
        "\n".join(rules) + "\n\n" + "\n".join(frames)
        + "\n\n@media (prefers-reduced-motion: reduce) {\n" + inside + "\n}\n\n" + classed
    )
    svg = (
        f'<svg class="mascot" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'role="img" aria-label="The Tomato mascot, looking puzzled">\n'
        f'<g data-p="tomato">{inner}</g>\n</svg>'
    )
    return svg, css


if __name__ == "__main__":
    name = sys.argv[1] if len(sys.argv) > 1 else "mood-asks"
    svg, css = build(name)
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(".")
    (out / "mascot.svg.html").write_text(svg)
    (out / "mascot.css").write_text(css)
    print(f"{name}: svg {len(svg)} bytes, css {len(css)} bytes")
    print(css[:600])

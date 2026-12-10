"""Builds assets/codecraft-logo.svg: the codecraft mark beside its wordmark, the words drawn as outlines
(no font to load). Same measures as the logo on codecraft.it: mark 30px high, 10px gap, "code" in Geist Mono 500
at 17.6px and 62% opacity, "craft" in Archivo 800 at 22px with -1.1px letter spacing, on one baseline.
Colours: currentColor, and #FF7511 for the right arch. Fonts: SIL OFL 1.1, from github.com/google/fonts.

Usage, from landing/:  python src/logo_codecraft.py   (needs fontTools)
"""
import io
import urllib.request
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

GF = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
MARK = ('M8 44V30Q40 18 74 16V30H92V44Z M8 90V50H92V90Z M13 90V68A10 10 0 0 1 33 68V90Z '
        'M40 90V68A10 10 0 0 1 60 68V90Z')
ARCH = 'M67 90V68A10 10 0 0 1 87 68V90Z'


def font(path, axes):
    data = urllib.request.urlopen(GF + path, timeout=60).read()
    return instancer.instantiateVariableFont(TTFont(io.BytesIO(data)), axes)


def outline(f, text, size, x, baseline, spacing=0.0):
    """Outlines of text at font size `size`, starting at x on baseline; returns (path d, x after)."""
    upm = f["head"].unitsPerEm
    s = size / upm
    cmap, gs = f.getBestCmap(), f.getGlyphSet()
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    for ch in text:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, baseline)))
        x += gs[g].width * s + spacing
    return pen.getCommands(), x - spacing


def main() -> None:
    archivo = font("archivo/Archivo%5Bwdth,wght%5D.ttf", {"wght": 800, "wdth": 100})
    geist = font("geistmono/GeistMono%5Bwght%5D.ttf", {"wght": 500})

    h = 30.0                                  # the mark's height, as on the site
    mw = 88 / 78 * h                          # its width (viewBox 6 14 88 78)
    gap = 10.0
    # one baseline for both words: Archivo's cap-and-x box centred on the mark, as the site's flex row does
    a_upm = archivo["head"].unitsPerEm
    asc, desc = archivo["hhea"].ascent / a_upm * 22, -archivo["hhea"].descent / a_upm * 22
    line = 23.0                               # the words' line box on the site
    baseline = (h - line) / 2 + (line - (asc + desc)) / 2 + asc
    code, x = outline(geist, "code", 17.6, mw + gap, baseline)
    craft, x = outline(archivo, "craft", 22, x, baseline, spacing=-1.1)
    w = x + 1

    sm = h / 78
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.0f}" width="{w:.1f}" height="{h:.0f}" '
           f'role="img" aria-label="codecraft">'
           f'<g transform="scale({sm:.5f}) translate(-6 -14)"><path d="{MARK}" fill="currentColor" fill-rule="evenodd"/>'
           f'<path d="{ARCH}" fill="#FF7511"/></g>'
           f'<path d="{code}" fill="currentColor" opacity=".62"/><path d="{craft}" fill="currentColor"/></svg>\n')
    out = Path(__file__).resolve().parent.parent / "assets" / "codecraft-logo.svg"
    out.write_text(svg, encoding="utf-8")
    print(f"{out.name}: {w:.1f} x {h:.0f}, {len(svg)} byte")


if __name__ == "__main__":
    main()

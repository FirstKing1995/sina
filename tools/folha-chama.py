"""Herói novo (04/12/2026): o primeiro homem de barro cozido, cabelo de chama viva, olhos acesos.
As animações vêm do PixelLab (personagem "FIRST Heroi Chama", 100x100, só para a direita) e ficam em
arte-pixel/chama/anim/<anim>/<i>.png. Este script:
  - limpa os arcos de fogo que a IA desenhou nos golpes (o jogo tem o rastro dele);
  - monta a folha base (lateral/assets/barro/barro.png) e as roupas recoloridas por cima do corpo novo,
    sem tocar no fogo (cabelo, olhos, rachaduras) — o fogo é a marca do herói em qualquer roupa;
  - faz as peles dos reinos (brasa, ferro, ruína) de cada roupa;
  - grava barro.js com as animações, o olho de cada quadro (para o rastro de luz) e as fases de cada golpe.
     C:\\Stack\\ia\\.venv\\Scripts\\python.exe tools/folha-chama.py
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent.parent
ANIM = RAIZ / "arte-pixel" / "chama" / "anim"
import os
SAIDA = Path(os.environ.get("SAIDA_CHAMA", RAIZ / "lateral" / "assets" / "barro"))
Q, COLS = 100, 10

# animação do jogo -> (pasta, quadros usados). A ordem dos quadros é a do PixelLab.
ANIMS = [
    ("parado", "parado", list(range(8))),
    ("correr", "correr", list(range(12))),
    ("golpe1", "golpe1b", list(range(12))),
    ("golpe2", "golpe2", list(range(12))),
    ("golpe3", "golpe3", list(range(12))),
    ("pulo", "pulo", list(range(12))),
    ("rola", "rola", list(range(12))),
    ("magia", "magia", list(range(12))),
    ("dor", "dor", list(range(8))),
    ("morte", "morte", list(range(12))),
    ("colher", "colher", list(range(8))),
    ("cima", "cima", list(range(12))),
    ("baixo", "golpe3", [6, 7]),
    ("arco", "arco", list(range(8))),
    ("dormir", "dormir", list(range(8))),
    ("nascer", "nascer", list(range(12))),
    ("cavar", "cavar", list(range(8))),
    ("subir", "subir", list(range(8))),
]
LIMPA = {"golpe1", "golpe1b", "golpe2", "golpe3", "cima", "dor", "baixo"}


def mascaras(a):
    al = a[..., 3] > 40
    r, g, b = (a[..., i].astype(int) for i in range(3))
    fogo = al & (((r > 120) & (b <= 30)) | ((r > 190) & (g > 110)) | ((r > 150) & (r - b > 100)))
    return al, fogo, al & ~fogo


def limpa(a, arcos):
    a = a.copy(); al, fogo, corpo = mascaras(a); a[~al] = 0
    if arcos:
        lab, n = ndimage.label(ndimage.binary_dilation(corpo, iterations=1))
        if n:
            sz = ndimage.sum(corpo, lab, range(1, n + 1)); corpo &= np.isin(lab, np.nonzero(sz > 40)[0] + 1)
        d = ndimage.distance_transform_edt(~corpo)
        if (fogo & (d > 8)).sum() >= 140:   # quadro com arco: o fogo longe do corpo sai
            a[fogo & (d > 8)] = 0
    # fagulhas soltas
    al = a[..., 3] > 0; lab, n = ndimage.label(al, structure=np.ones((3, 3)))
    if n:
        sz = ndimage.sum(al, lab, range(1, n + 1)); a[~np.isin(lab, np.nonzero(sz >= 14)[0] + 1)] = 0
    return a


def olho(a):
    """O olho aceso: ponto claro do fogo cercado de rosto (barro), na frente da cabeça, logo abaixo do alto da pele."""
    al, fogo, corpo = mascaras(a)
    pele = corpo & ((a[..., 0].astype(int) + a[..., 1] + a[..., 2]) > 120)
    cy, cx = np.nonzero(pele)
    if not len(cy): return None
    top = cy.min(); zona = np.zeros_like(fogo); zona[max(0, top - 2):top + 12] = True
    viz = sum(np.roll(np.roll(corpo, dy, 0), dx, 1).astype(int) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1)))
    lum = a[..., 0].astype(int) + a[..., 1].astype(int)
    for c in (fogo & zona & (viz >= 4) & (lum > 300), fogo & zona & (viz >= 3)):
        ys, xs = np.nonzero(c)
        if len(ys):
            i = int(np.argmax(xs * 4 - ys + lum[ys, xs] / 200)); return [int(xs[i]), int(ys[i])]
    hy, hx = np.nonzero(pele & zona); return [int(hx.max() - 2), int(top + 5)]


def segue(fs, ini):
    """Segue a cabeça de quadro a quadro: o pedaço em volta do olho no quadro anterior é procurado no seguinte."""
    R = 7; out = [list(ini)]
    for k in range(1, len(fs)):
        a0, a1 = fs[k - 1].astype(int), fs[k].astype(int); x0, y0 = out[-1]
        t = a0[y0 - R:y0 + R + 1, x0 - R:x0 + R + 1]
        if t.shape[:2] != (2 * R + 1, 2 * R + 1): out.append([x0, y0]); continue
        tm = t[..., 3] > 40; melhor, onde = 1e18, (x0, y0)
        for dy in range(-14, 15):
            for dx in range(-16, 17):
                x, y = x0 + dx, y0 + dy
                if y - R < 0 or x - R < 0 or y + R + 1 > a1.shape[0] or x + R + 1 > a1.shape[1]: continue
                c = a1[y - R:y + R + 1, x - R:x + R + 1]
                cm = c[..., 3] > 40
                cus = np.abs(c[..., :3] - t[..., :3]).sum(2)[tm & cm].sum() + 300 * (tm ^ cm).sum() + (dx * dx + dy * dy) * 6
                if cus < melhor: melhor, onde = cus, (x, y)
        x, y = onde; c = a1[y - R:y + R + 1, x - R:x + R + 1]; cm = c[..., 3] > 40
        if cm.sum() < tm.sum() * 0.45 or melhor / max(1, tm.sum()) > 160:   # perdeu a cabeça: volta a procurar o olho
            o = olho(fs[k]); onde = tuple(o) if o else onde
        out.append(list(onde))
    return out


def suaviza(ol):
    """Quadro que escapa muito dos vizinhos (pegou o punho, não o olho) vira a média deles."""
    o = [list(p) for p in ol]
    for i in range(1, len(o) - 1):
        m = [(o[i - 1][0] + o[i + 1][0]) / 2, (o[i - 1][1] + o[i + 1][1]) / 2]
        if abs(o[i][0] - m[0]) + abs(o[i][1] - m[1]) > 12: o[i] = [round(m[0]), round(m[1])]
    return o


# roupas: cor do material, quanto cobre ("tunica" = do pescoço à coxa, "cheia" = tudo abaixo do pescoço), mistura, textura
ROUPAS = {
    "couro": ((118, 74, 42), "tunica", 0.85, "costura"),
    "folhas": ((84, 128, 44), "tunica", 0.85, "folha"),
    "osso": ((226, 214, 186), "peito", 0.9, "costela"),
    "pele": ((166, 118, 66), "tunica", 0.85, "pelo"),
    "prata": ((150, 190, 222), "cheia", 0.92, "placa"),
    "peles": ((204, 172, 116), "tunica", 0.85, "pelo"),
    "casca": ((142, 86, 44), "tunica", 0.85, "casca"),
    "ferro": ((132, 132, 136), "cheia", 0.92, "placa"),
    "caco": ((216, 140, 84), "peito", 0.88, "caco"),
    "placas": ((120, 170, 210), "cheia", 0.95, "placa"),
}


def textura(tipo, x, y):
    h = (x * 73856093 ^ y * 19349663) & 1023
    if tipo == "placa": return 1.22 if y % 6 == 0 else 0.82 if y % 6 == 1 else 1.0
    if tipo == "costura": return 0.75 if (x + y) % 9 == 0 else 1.0
    if tipo == "folha": return 1.25 if h < 180 else 0.8 if h > 900 else 1.0
    if tipo == "costela": return 0.62 if y % 4 == 0 else 1.08
    if tipo == "pelo": return 1.18 if (x * 3 + y) % 5 == 0 else 0.9 if h > 800 else 1.0
    if tipo == "casca": return 0.7 if x % 4 == 0 or h > 950 else 1.05
    if tipo == "caco": return 1.3 if (x + 2 * y) % 7 == 0 else 0.85 if (2 * x - y) % 9 == 0 else 1.0
    return 1.0


def veste(a, roupa):
    cor, cobre, mix, tex = ROUPAS[roupa]
    a = a.copy(); al, fogo, corpo = mascaras(a); cy, _ = np.nonzero(corpo)
    if not len(cy): return a
    top, base = cy.min(), cy.max(); pesc = top + 13
    r, g, b = (a[..., i].astype(int) for i in range(3))
    escuro = (r + g + b) < 60   # contorno fica
    calca = al & (b > r) & (b > 50)
    ys = np.arange(a.shape[0])[:, None]
    if cobre == "cheia": area = corpo & (ys >= pesc)
    elif cobre == "peito": area = corpo & (ys >= pesc) & (ys < pesc + (base - pesc) * 0.42)
    else: area = (corpo & (ys >= pesc) & (ys < pesc + (base - pesc) * 0.62)) | calca
    if cobre == "cheia":   # armadura cobre as rachaduras do corpo (o cabelo e os olhos ficam)
        area |= fogo & (ys >= pesc + 2)
    area &= ~escuro
    lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255.0
    lum = np.clip(lum * 2.3 + 0.22, 0, 1.3)
    c = np.array(cor, float)
    yy, xx = np.nonzero(area)
    for y, x in zip(yy, xx):
        t = textura(tex, x, y); v = c * lum[y, x] * t
        o = a[y, x, :3] * (1 - mix) + v * mix
        a[y, x, :3] = np.clip(o, 0, 255)
    # borda da peça: um tom escuro onde a roupa encontra a pele, para ler como roupa
    viz = ndimage.binary_dilation(corpo & ~area & ~escuro) & area
    a[viz, :3] = (np.array(cor, float) * 0.38).astype(np.uint8)
    return a


# peles dos reinos: o barro muda (o fogo fica)
PELES = {"brasa": ((150, 60, 30), 1.0, 1.25), "ferro": ((70, 62, 64), 0.9, 1.0), "ruina": ((170, 160, 150), 0.95, 0.85)}


def pele(a, reino):
    cor, mix, brilho = PELES[reino]
    a = a.copy(); al, fogo, corpo = mascaras(a)
    r, g, b = (a[..., i].astype(int) for i in range(3))
    calca = al & (b > r) & (b > 50); esc = (r + g + b) < 60
    sk = corpo & ~calca & ~esc
    lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255.0
    o = a[..., :3].astype(float); c = np.array(cor, float)
    mixv = (c[None, None, :] * np.clip(lum * 2.2, 0, 1.3)[..., None])
    o[sk] = o[sk] * (1 - mix * 0.8) + mixv[sk] * mix * 0.8
    if brilho != 1.0:
        f = fogo & (ys_grid(a) > 0); o[f] = np.clip(o[f] * brilho, 0, 255)
    a[..., :3] = np.clip(o, 0, 255).astype(np.uint8)
    return a


def ys_grid(a): return np.arange(a.shape[0])[:, None] * np.ones((1, a.shape[1]), int)


def main():
    meta = {"q": Q, "cols": COLS, "anims": {}, "roupas": ["barro"] + list(ROUPAS), "chama": 1, "olho": [], "pe": 85}
    quadros = []
    for nome, pasta, ids in ANIMS:
        d = ANIM / pasta
        if not d.exists(): print("falta", nome); continue
        meta["anims"][nome] = [len(quadros), len(ids)]
        ols = []
        for i in ids:
            a = np.array(Image.open(d / f"{i}.png").convert("RGBA"))
            a = limpa(a, nome in LIMPA or pasta in LIMPA)
            quadros.append(a); ols.append(olho(a))
        meta["olho"] += [None] * len(ids) if nome == "rola" else suaviza(segue(quadros[-len(ids):], ols[0]))
    print(len(quadros), "quadros")
    linhas = (len(quadros) + COLS - 1) // COLS

    def grava(fs, nome):
        W = Image.new("RGBA", (COLS * Q, linhas * Q))
        for k, f in enumerate(fs):
            im = Image.fromarray(f.astype(np.uint8), "RGBA"); W.paste(im, ((k % COLS) * Q, (k // COLS) * Q), im)
        W.save(SAIDA / f"{nome}.png", optimize=True)
    grava(quadros, "barro")
    for reino in PELES: grava([pele(f, reino) for f in quadros], f"barro_{reino}")
    for roupa in ROUPAS:
        vs = [veste(f, roupa) for f in quadros]; grava(vs, roupa)
        for reino in PELES: grava([pele(f, reino) for f in vs], f"{roupa}_{reino}")
        print(roupa, "ok")
    (SAIDA / "barro.js").write_text("window.BARRO=" + json.dumps(meta) + ";\n", encoding="utf-8")
    # prévia: um quadro de cada roupa
    pv = Image.new("RGBA", (Q * 11, Q), (60, 70, 60, 255))
    k = meta["anims"]["correr"][0] + 5
    for i, r in enumerate(meta["roupas"]):
        im = Image.open(SAIDA / f"{r}.png").crop(((k % COLS) * Q, (k // COLS) * Q, (k % COLS) * Q + Q, (k // COLS) * Q + Q)); pv.paste(im, (i * Q, 0), im)
    pv.resize((pv.width * 2, pv.height * 2), Image.NEAREST).save(RAIZ / "arte-pixel" / "chama" / "previa_roupas.png")


if __name__ == "__main__":
    main()

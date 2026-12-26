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
import os, multiprocessing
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
    ("subir", "../subir2", list(range(7)))   # 26/12: refeita sem corda (tools/subir-poses.py),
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


# as roupas são costuradas por tools/roupas-chama.py (fora do repositório do jogo, junto da arte), presas às juntas de cada quadro
import importlib.util, sys
_s = importlib.util.spec_from_file_location("roupas_chama", RAIZ / "tools" / "roupas-chama.py"); RC = importlib.util.module_from_spec(_s); sys.modules["roupas_chama"] = RC; _s.loader.exec_module(RC)
ROUPAS = RC.ROUPAS
# quadros em que o arco de fogo confundiu a marcação: usa as juntas do vizinho
VIZINHO = {("golpe1b", 6): 7}


def juntas(pasta, ids):
    if pasta == "../subir2": g = dict(enumerate(json.loads((RAIZ / "arte-pixel" / "chama" / "subir2" / "poses.json").read_text())))
    else: g = {int(k): v for k, v in json.loads((RAIZ / "arte-pixel" / "chama" / "esqueleto" / f"{pasta}.json").read_text()).items()}
    out = []
    for i in ids:
        i = VIZINHO.get((pasta, i), i)
        if i in g: out.append(RC.ponto(g[i])); continue
        a, b = max(k for k in g if k < i), min(k for k in g if k > i); w = (i - a) / (b - a); pa, pb = RC.ponto(g[a]), RC.ponto(g[b]); out.append({n: pa[n] * (1 - w) + pb[n] * w for n in pa})
    return out


def sem_arco(a, j):
    """fogo longe dos ossos e da cabeça é resto do arco desenhado pela IA: sai"""
    al, fogo, corpo = mascaras(a); D = np.full(al.shape, 1e9)
    for p, q in (("NECK", "RIGHT HIP"), ("RIGHT SHOULDER", "RIGHT ELBOW"), ("RIGHT ELBOW", "RIGHT ARM"), ("LEFT SHOULDER", "LEFT ELBOW"), ("LEFT ELBOW", "LEFT ARM"), ("RIGHT HIP", "RIGHT KNEE"), ("RIGHT KNEE", "RIGHT LEG"), ("LEFT HIP", "LEFT KNEE"), ("LEFT KNEE", "LEFT LEG")):
        D = np.minimum(D, RC.seg(j[p], j[q])[0])
    D = np.minimum(D, np.hypot(RC.X - j["NOSE"][0], RC.Y - j["NOSE"][1]) - 24)
    m = fogo & (D > 6.5)
    if m.sum() > 12: a = a.copy(); a[m] = 0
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


def grava(fs, nome):
    W = Image.new("RGBA", (COLS * Q, (len(fs) + COLS - 1) // COLS * Q))
    for k, f in enumerate(fs):
        im = Image.fromarray(f.astype(np.uint8), "RGBA"); W.paste(im, ((k % COLS) * Q, (k // COLS) * Q), im)
    W.save(SAIDA / f"{nome}.png", compress_level=6)


def costura(t):
    roupa, alf, quadros, peles = t; vs = [al.veste(roupa, k) for al, k in alf]; grava(vs, roupa)
    for reino, ps in peles.items():
        out = []
        for v, nu, p in zip(vs, quadros, ps): v = v.copy(); m = (v == nu).all(-1); v[m] = p[m]; out.append(v)   # onde ficou corpo, entra a pele do reino
        grava(out, f"{roupa}_{reino}")
    return roupa


def main():
    meta = {"q": Q, "cols": COLS, "anims": {}, "roupas": ["barro"] + list(ROUPAS), "chama": 1, "olho": [], "pe": 85}
    quadros, alf = [], []
    for nome, pasta, ids in ANIMS:
        d = ANIM / pasta
        if not d.exists(): print("falta", nome); continue
        meta["anims"][nome] = [len(quadros), len(ids)]
        ols, js, ini = [], juntas(pasta, ids), len(quadros)
        for i in ids:
            a = np.array(Image.open(d / f"{i}.png").convert("RGBA"))
            a = limpa(a, nome in LIMPA or pasta in LIMPA)
            if nome in LIMPA or pasta in LIMPA: a = sem_arco(a, js[len(quadros) - ini])
            quadros.append(a); ols.append(olho(a))
        meta["olho"] += [None] * len(ids) if nome == "rola" else suaviza(segue(quadros[-len(ids):], ols[0]))
    # um alfaiate por animação (a capa precisa da sequência)
    for nome, pasta, ids in ANIMS:
        a0, n = meta["anims"][nome]; al = RC.Alfaiate(nome, quadros[a0:a0 + n], juntas(pasta, ids)); alf += [(al, k) for k in range(n)]
    print(len(quadros), "quadros")
    grava(quadros, "barro")
    peles = {r: [pele(f, r) for f in quadros] for r in PELES}   # a pele muda, a roupa fica com a mesma cor em todo reino
    for reino in PELES: grava(peles[reino], f"barro_{reino}")
    so = [r for r in os.environ.get("SO", "").split(",") if r] or list(ROUPAS)   # SO=couro,prata refaz só essas
    with multiprocessing.Pool(3) as p:
        for r in p.imap_unordered(costura, [(r, alf, quadros, peles) for r in so]): print(r, "ok", flush=True)
    (SAIDA / "barro.js").write_text("window.BARRO=" + json.dumps(meta) + ";\n", encoding="utf-8")
    # prévia: um quadro de cada roupa
    pv = Image.new("RGBA", (Q * 11, Q), (60, 70, 60, 255))
    k = meta["anims"]["correr"][0] + 5
    for i, r in enumerate(meta["roupas"]):
        im = Image.open(SAIDA / f"{r}.png").crop(((k % COLS) * Q, (k // COLS) * Q, (k % COLS) * Q + Q, (k // COLS) * Q + Q)); pv.paste(im, (i * Q, 0), im)
    pv.resize((pv.width * 2, pv.height * 2), Image.NEAREST).save(RAIZ / "arte-pixel" / "chama" / "previa_roupas.png")


if __name__ == "__main__":
    main()

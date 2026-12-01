"""Armas novas (01/12/2026): folha do Gemini sina_armas2.png (grade 4x5, peças na diagonal) vira
o atlas armas.webp (peças deitadas, cabo à esquerda) e ícones 34x34 em itens.webp.
     C:\\Stack\\ia\\.venv\\Scripts\\python.exe tools/lateral-armas2.py
Guarda em meta.json: armas[n] = [x, y, w, h] e pega[n] = [x, y] (onde a mão segura)."""
import importlib.util, json, math
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

AQUI = Path(__file__).parent
sp = importlib.util.spec_from_file_location("lm", AQUI / "lateral-minas.py")
lm = importlib.util.module_from_spec(sp)
sp.loader.exec_module(lm)
la, IA, DEST = lm.la, lm.IA, lm.DEST

ORDEM = ["machado", "machado_osso", "machado_ferro", "machado_prata",
         "porrete", "osso_clava", "maca_ferro", "faca",
         "adaga", "adaga_presa", "espada_osso", "espada",
         "espada_prata", "lanca", "arpao", "lanca_prata",
         "pa", "picareta", "pa_ferro", "picareta_ferro"]
LARG = {"machado": 34, "machado_osso": 36, "machado_ferro": 38, "machado_prata": 42, "porrete": 30, "osso_clava": 34, "maca_ferro": 36, "faca": 17,
        "adaga": 21, "adaga_presa": 22, "espada_osso": 34, "espada": 37, "espada_prata": 41, "lanca": 48, "arpao": 50, "lanca_prata": 50,
        "pa": 34, "picareta": 32, "pa_ferro": 36, "picareta_ferro": 34}
BANDAS = [0, 216, 432, 576, 866, 9999]


def pecas():
    S = la.tira_magenta(Image.open(IA / "sina_armas2.png")).convert("RGBA")
    a = np.array(S); al = a[..., 3] > 120
    # as linhas da grade: escuras, finas e compridas
    lab, n = ndimage.label(al)
    grupos = {k: [] for k in range(20)}
    W = a.shape[1]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == i; h, w = m.shape
        if m.sum() < 40 or (w > 150 and h < 9) or (h > 150 and w < 9) or (m.sum() < 0.08 * w * h and max(w, h) > 120): continue
        ys, xs = np.nonzero(m); cy, cx = ys.mean() + sl[0].start, xs.mean() + sl[1].start
        r = next(k for k in range(5) if cy < BANDAS[k + 1]); c = min(3, int(cx // (W / 4)))
        grupos[r * 4 + c].append((i, sl))
    out = {}
    for k, nome in enumerate(ORDEM):
        b = a.copy(); mask = np.zeros(al.shape, bool)
        for i, sl in grupos[k]: mask[sl] |= lab[sl] == i
        b[~mask, 3] = 0
        im = Image.fromarray(b); out[nome] = im.crop(im.getbbox())
    return out


def deita(im):
    """gira a peça para o eixo maior ficar na horizontal, com o cabo (ponta de baixo à esquerda) à esquerda"""
    a = np.array(im); ys, xs = np.nonzero(a[..., 3] > 120)
    cx, cy = xs.mean(), ys.mean(); cov = np.cov(np.vstack([xs - cx, ys - cy])); w, v = np.linalg.eigh(cov); ax = v[:, np.argmax(w)]
    proj = (xs - cx) * ax[0] + (ys - cy) * ax[1]
    p0 = (xs[proj.argmin()], ys[proj.argmin()]); p1 = (xs[proj.argmax()], ys[proj.argmax()])
    cabo, ponta = (p0, p1) if (p0[0] - p0[1]) < (p1[0] - p1[1]) else (p1, p0)  # o cabo é a ponta de baixo e da esquerda
    ang = math.degrees(math.atan2(ponta[1] - cabo[1], ponta[0] - cabo[0]))
    r = im.rotate(ang, resample=Image.BICUBIC, expand=True)
    return r.crop(r.getbbox())


def main():
    meta = json.loads((DEST / "meta.json").read_text())
    P = pecas(); velho = Image.open(DEST / "armas.webp").convert("RGBA")
    corta = lambda n: velho.crop((meta["armas"][n][0], meta["armas"][n][1], meta["armas"][n][0] + meta["armas"][n][2], meta["armas"][n][1] + meta["armas"][n][3]))
    deitadas = {}
    for n in ORDEM:
        d = deita(P[n]); e = LARG[n] / d.width
        q = la.reduz(d, e); q = q.crop(q.getbbox()); deitadas[n] = q
    # o arco e a flecha continuam; o arco de chifre é o arco em osso
    arco, flecha = corta("arco"), corta("flecha")
    a = np.array(arco).astype(int); op = a[..., 3] > 0; l = a[..., :3].mean(2)
    a[op, 0] = np.clip(l[op] * 1.18, 0, 255); a[op, 1] = np.clip(l[op] * 1.08, 0, 255); a[op, 2] = np.clip(l[op] * 0.86, 0, 255)
    deitadas.update({"arco": arco, "flecha": flecha, "arco_osso": Image.fromarray(a.astype(np.uint8))})
    # monta o atlas
    W, x, y, lh, pos = 420, 0, 0, 0, {}
    for n, im in sorted(deitadas.items(), key=lambda t: -t[1].height):
        if x + im.width > W: x, y, lh = 0, y + lh + 2, 0
        pos[n] = [x, y, im.width, im.height]; x += im.width + 2; lh = max(lh, im.height)
    at = Image.new("RGBA", (W, y + lh))
    for n, im in deitadas.items(): at.paste(im, tuple(pos[n][:2]))
    at.save(DEST / "armas.webp", lossless=True, method=6)
    meta["armas"] = pos
    # onde a mão segura: a 14% do comprimento (machados, maça e ferramentas um pouco mais atrás), no meio da altura do cabo ali
    pega = {}
    for n, im in deitadas.items():
        if n in ("arco", "flecha", "arco_osso"): continue
        al = np.array(im)[..., 3] > 60; gx = max(2, int(im.width * (0.1 if n.startswith(("machado", "maca", "pa", "picareta", "porrete", "osso_clava")) else 0.16)))
        col = np.nonzero(al[:, gx])[0]; gy = int(col.mean()) if len(col) else im.height // 2
        pega[n] = [gx, gy]
    meta["pega"] = pega
    # ícones 34x34: a peça original, na diagonal
    if "itens0" not in meta:  # a primeira vez guarda os ícones de antes, para poder rodar de novo
        meta["itens0"] = dict(meta["itens"]); Image.open(DEST / "itens.webp").save(IA / "itens_antes.webp", lossless=True)
    meta["itens"] = dict(meta["itens0"])
    it = Image.open(IA / "itens_antes.webp").convert("RGBA"); IW = it.width
    novos = []
    for n in ORDEM + ["arco_osso"]:
        src = P[n] if n in P else deitadas[n].rotate(45, expand=True)
        e = 31 / max(src.width, src.height); ic = la.reduz(src, e); ic = ic.crop(ic.getbbox())
        c = Image.new("RGBA", (34, 34)); c.paste(ic, ((34 - ic.width) // 2, (34 - ic.height) // 2), ic); novos.append((n, c))
    por = IW // 34; linhas = (len(novos) + por - 1) // por
    base_h = max(v[1] + v[3] for v in meta["itens"].values())
    novo = Image.new("RGBA", (IW, base_h + linhas * 34)); novo.paste(it.crop((0, 0, IW, base_h)), (0, 0))
    for k, (n, c) in enumerate(novos):
        px, py = (k % por) * 34, base_h + (k // por) * 34; novo.paste(c, (px, py)); meta["itens"][n] = [px, py, 34, 34]
    novo.save(DEST / "itens.webp", lossless=True, method=6)
    (DEST / "meta.json").write_text(json.dumps(meta))
    (DEST / "arte.js").write_text("window.ARTE2=" + json.dumps(meta) + ";\n", encoding="utf-8")
    print({n: pos[n][2:] for n in pos})


if __name__ == "__main__":
    main()

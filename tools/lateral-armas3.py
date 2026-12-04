"""Armas que evoluem com a perícia (04/12/2026). Cinco folhas do Gemini (arte-ia/lateral/armas3_*.png,
fundo magenta, grade 4x4: cada linha uma arma, cada coluna um estágio) viram:
  - no atlas armas.webp: n (estágio 0) e n@1, n@2, n@3, deitadas com o cabo à esquerda, e pega[...] de cada uma;
  - nos ícones itens.webp: o ícone de n trocado pelo estágio 0 novo, e n@1..n@3 acrescentados no fim.
Rodar depois de lateral-armas2 -> lateral-roupas2 -> lateral-amuletos2:
     C:\\Stack\\ia\\.venv\\Scripts\\python.exe tools/lateral-armas3.py"""
import importlib.util, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

AQUI = Path(__file__).parent
sp = importlib.util.spec_from_file_location("a2", AQUI / "lateral-armas2.py")
a2 = importlib.util.module_from_spec(sp)
sp.loader.exec_module(a2)
la, IA, DEST, deita = a2.la, a2.IA, a2.DEST, a2.deita

FOLHAS = {
    "machados": ["machado", "machado_osso", "machado_ferro", "machado_prata"],
    "porretes": ["porrete", "osso_clava", "maca_ferro", "faca"],
    "laminas": ["adaga", "adaga_presa", "espada_osso", "espada"],
    "lancas": ["espada_prata", "lanca", "arpao", "lanca_prata"],
    "ferramentas": ["pa", "picareta", "pa_ferro", "picareta_ferro"],
}
# um pouco maiores que as de antes: a arte nova tem mais o que mostrar
CRESCE = 1.15


def pecas(folha):
    S = la.tira_magenta(Image.open(IA / f"armas3_{folha}.png")).convert("RGBA")
    a = np.array(S); al = a[..., 3] > 110
    # junta faíscas e pedaços soltos da mesma peça
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=7))
    blobs = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        m = (lab[sl] == i) & al[sl]
        if m.sum() < 300: continue
        ys, xs = np.nonzero(m)
        blobs.append((ys.mean() + sl[0].start, xs.mean() + sl[1].start, i, sl, m.sum()))
    blobs.sort(key=lambda b: -b[4]); blobs = blobs[:16]
    if len(blobs) != 16: raise SystemExit(f"{folha}: achei {len(blobs)} peças")
    blobs.sort(key=lambda b: b[0]); grade = []
    for r in range(4): grade.append(sorted(blobs[r * 4:r * 4 + 4], key=lambda b: b[1]))
    out = {}
    for r, nome in enumerate(FOLHAS[folha]):
        for c, (cy, cx, i, sl, _) in enumerate(grade[r]):
            b = a.copy(); mask = np.zeros(al.shape, bool); mask[sl] = (lab[sl] == i)
            b[~mask, 3] = 0
            im = Image.fromarray(b); out[nome if c == 0 else f"{nome}@{c}"] = im.crop(im.getbbox())
    return out


def main():
    meta = json.loads((DEST / "meta.json").read_text())
    velho = Image.open(DEST / "armas.webp").convert("RGBA")
    corta = lambda n: velho.crop((meta["armas"][n][0], meta["armas"][n][1], meta["armas"][n][0] + meta["armas"][n][2], meta["armas"][n][1] + meta["armas"][n][3]))
    P = {}
    for f in FOLHAS: P.update(pecas(f))
    deitadas = {}
    for n, im in P.items():
        base = n.split("@")[0]; d = deita(im); e = a2.LARG[base] * CRESCE / d.width
        q = la.reduz(d, e); q = q.crop(q.getbbox())
        # a cabeça (lâmina do machado, ponta da picareta) fica para cima, como no atlas de antes
        al = np.array(q)[..., 3] > 60; hh = al.shape[0]; gx = max(2, int(q.width * 0.16)); col = np.nonzero(al[:, gx])[0]
        cabo_y = col.mean() if len(col) else hh / 2; ys = np.nonzero(al[:, int(q.width * 0.62):])[0]
        if len(ys) and ys.mean() > cabo_y + 1.5: q = q.transpose(Image.FLIP_TOP_BOTTOM)
        deitadas[n] = q
    for n in ("arco", "flecha", "arco_osso"): deitadas[n] = corta(n)
    W, x, y, lh, pos = 512, 0, 0, 0, {}
    for n, im in sorted(deitadas.items(), key=lambda t: -t[1].height):
        if x + im.width > W: x, y, lh = 0, y + lh + 2, 0
        pos[n] = [x, y, im.width, im.height]; x += im.width + 2; lh = max(lh, im.height)
    at = Image.new("RGBA", (W, y + lh))
    for n, im in deitadas.items(): at.paste(im, tuple(pos[n][:2]))
    at.save(DEST / "armas.webp", lossless=True, method=6)
    meta["armas"] = pos
    pega = dict(meta.get("pega", {}))
    for n, im in deitadas.items():
        if n in ("arco", "flecha", "arco_osso"): continue
        al = np.array(im)[..., 3] > 60
        gx = max(2, int(im.width * (0.1 if n.startswith(("machado", "maca", "pa", "picareta", "porrete", "osso_clava")) else 0.16)))
        col = np.nonzero(al[:, gx])[0]; gy = int(col.mean()) if len(col) else im.height // 2
        pega[n] = [gx, gy]
    meta["pega"] = pega
    # ícones: troca os de estágio 0 no lugar e acrescenta os outros estágios numa faixa nova embaixo
    it = Image.open(DEST / "itens.webp").convert("RGBA"); IW = it.width; por = IW // 34
    def icone(src):
        e = 31 / max(src.width, src.height); ic = la.reduz(src, e); ic = ic.crop(ic.getbbox())
        c = Image.new("RGBA", (34, 34)); c.paste(ic, ((34 - ic.width) // 2, (34 - ic.height) // 2), ic); return c
    for n in [k for k in P if "@" not in k]:
        if n in meta["itens"]:
            px, py = meta["itens"][n][:2]; it.paste(Image.new("RGBA", (34, 34)), (px, py)); it.paste(icone(P[n]), (px, py))
    novos = [k for k in P if "@" in k]
    ja = [k for k in novos if k in meta["itens"]]
    if len(ja) == len(novos):
        for k in novos:
            px, py = meta["itens"][k][:2]; it.paste(Image.new("RGBA", (34, 34)), (px, py)); it.paste(icone(P[k]), (px, py))
        novo = it
    else:
        base_h = it.height; linhas = (len(novos) + por - 1) // por
        novo = Image.new("RGBA", (IW, base_h + linhas * 34)); novo.paste(it, (0, 0))
        for k, n in enumerate(novos):
            px, py = (k % por) * 34, base_h + (k // por) * 34; novo.paste(icone(P[n]), (px, py)); meta["itens"][n] = [px, py, 34, 34]
    novo.save(DEST / "itens.webp", lossless=True, method=6)
    (DEST / "meta.json").write_text(json.dumps(meta))
    (DEST / "arte.js").write_text("window.ARTE2=" + json.dumps(meta) + ";\n", encoding="utf-8")
    print(len(pos), "peças no atlas", at.size)
    # prévia: todas as armas deitadas, por estágio
    nomes = [n for f in FOLHAS.values() for n in f]
    pv = Image.new("RGBA", (4 * 80, len(nomes) * 30), (40, 36, 34, 255))
    for r, n in enumerate(nomes):
        for c in range(4):
            k = n if c == 0 else f"{n}@{c}"; im = deitadas[k]; pv.paste(im, (c * 80 + 4, r * 30 + (30 - im.height) // 2), im)
    pv.resize((pv.width * 2, pv.height * 2), Image.NEAREST).save(IA / "armas3_previa.png")


if __name__ == "__main__":
    main()

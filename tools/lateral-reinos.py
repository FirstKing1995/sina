"""O corpo muda a cada reino (HISTORIA.md): gera, para cada folha de roupa, a pele de Brasa, Ferro e Ruína.
- Brasa: as rachaduras do barro brilham por dentro.
- Ferro: as rachaduras fecham e a pele fica lisa, cor de gente.
- Ruína: pele lisa com linhas finas de luz ciano.
Também marca onde fica a cabeça em cada quadro (BARRO.cabeca) para o cabelo crescer no jogo.
     C:\\Stack\\ia\\.venv\\Scripts\\python.exe tools/lateral-reinos.py"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

B = Path(__file__).parent.parent / "assets" / "barro"
REINOS = ("brasa", "ferro", "ruina")


def pele_e_rachas(nu):
    """pele = barro avermelhado; racha = pixel escuro cercado de pele (o contorno encosta no transparente)"""
    rgb = nu[..., :3].astype(np.float32); a = nu[..., 3]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; l = rgb.mean(2)
    pele = (a > 200) & (r > g * 1.15) & (r > b * 1.25) & (l > 45)
    op = a > 200
    viz = np.zeros(op.shape, int); pv = np.zeros(op.shape, int)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        viz += np.roll(np.roll(op, dy, 0), dx, 1); pv += np.roll(np.roll(pele, dy, 0), dx, 1)
    racha = op & (l < 70) & (viz == 4) & (pv >= 2) & ~pele
    return pele, racha


def media_vizinha(rgb, mask, fonte):
    out = rgb.copy(); soma = np.zeros_like(rgb); n = np.zeros(mask.shape, np.float32)
    for dy in (-2, -1, 0, 1, 2):
        for dx in (-2, -1, 0, 1, 2):
            f = np.roll(np.roll(fonte, dy, 0), dx, 1); c = np.roll(np.roll(rgb, dy, 0), dx, 1)
            soma += c * f[..., None]; n += f
    ok = mask & (n > 0)
    out[ok] = soma[ok] / n[ok][:, None]
    return out


def main():
    nu = np.asarray(Image.open(B / "barro.png").convert("RGBA"))
    pele, racha = pele_e_rachas(nu)
    js = (B / "barro.js").read_text(encoding="utf-8"); m = json.loads(js[js.index("{"):js.rstrip().rstrip(";").rindex("}") + 1])
    for roupa in [r for r in m["roupas"] if "_" not in r]:
        a = np.asarray(Image.open(B / (roupa + ".png")).convert("RGBA")).astype(np.float32)
        igual = np.abs(a[..., :3] - nu[..., :3].astype(np.float32)).sum(2) < 40
        pl, rc = pele & igual, racha & igual
        for reino in REINOS:
            o = a.copy(); rgb = o[..., :3]
            if reino == "brasa":
                k = np.random.default_rng(1).random(rc.shape) < 0.8
                rgb[rc & k] = rgb[rc & k] * 0.25 + np.array([255, 140, 50]) * 0.75
            else:
                cor = a[..., :3]; brilho = igual & (cor[..., 0] > 170) & (cor[..., 2] < 100) & (cor[..., 1] > 70) & (cor[..., 0] - cor[..., 2] > 110)
                lisa = pl & ~brilho
                rgb[:] = media_vizinha(rgb, rc | brilho, lisa)   # as rachaduras (escuras e acesas) fecham
                rgb[:] = media_vizinha(rgb, rc | brilho, lisa)
                tom = np.array([1.2, 0.94, 0.8])   # do barro vermelho para cor de gente
                l = rgb[pl].mean(1, keepdims=True)
                rgb[pl] = np.clip(rgb[pl] * 0.3 + l * tom * 0.9 + np.array([26, 18, 12]), 0, 255)
                if reino == "ruina":
                    k = np.random.default_rng(2).random(rc.shape) < 0.45
                    rgb[rc & k] = rgb[rc & k] * 0.4 + np.array([90, 230, 215]) * 0.6
            Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), "RGBA").save(B / f"{roupa}_{reino}.png", optimize=True)
    # a cabeça em cada quadro (folha de frente para a direita): topo e nuca
    q, cols = m["q"], m["cols"]; cab = []
    n = (nu.shape[0] // q) * cols
    for k in range(n):
        f = nu[(k // cols) * q:(k // cols + 1) * q, (k % cols) * q:(k % cols + 1) * q, 3] > 120
        ys = np.nonzero(f.any(1))[0]
        if not len(ys): cab.append(None); continue
        # o centro do tronco (metade de cima do corpo, sem braços esticados): a coluna mais cheia
        meio = f[ys[0]:ys[0] + (ys[-1] - ys[0]) // 2]; cx = int(np.argmax(meio.sum(0)))
        jan = np.zeros_like(f); jan[:, max(0, cx - 9):cx + 10] = f[:, max(0, cx - 9):cx + 10]
        yy = np.nonzero(jan.any(1))[0]; y0 = int(yy[0]); xs = np.nonzero(jan[y0:y0 + 10].any(0))[0]
        cab.append([int(xs[0]), y0, int(xs[-1])])
    m["cabeca"] = cab
    (B / "barro.js").write_text("window.BARRO=" + json.dumps(m) + ";\n", encoding="utf-8")
    print("rachas:", int(racha.sum()), "pele:", int(pele.sum()))


if __name__ == "__main__":
    main()

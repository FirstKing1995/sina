"""Roupas novas (01/12/2026): manto de peles, couraça de casca, cota de ferro, armadura de cacos e placas da máquina.
Cada uma nasce de uma folha de roupa que já existe: só a roupa (o que difere do corpo nu de barro) é retingida.
     C:\\Stack\\ia\\.venv\\Scripts\\python.exe tools/lateral-roupas2.py
Gera assets/barro/<roupa>.png, põe a roupa em BARRO.roupas e cria o ícone r_<roupa> em itens.webp."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

AQUI = Path(__file__).parent
B = AQUI.parent / "assets" / "barro"
D = AQUI.parent / "assets" / "floresta"
# nova: (de qual folha, cor, mistura, brilho)
NOVAS = {"peles": ("couro", (150, 104, 62), 0.9, 1.2), "casca": ("pele", (206, 96, 54), 0.78, 1.0), "ferro": ("prata", (112, 96, 86), 0.9, 0.72),
         "caco": ("osso", (192, 104, 62), 0.8, 0.95), "placas": ("prata", (84, 150, 160), 0.62, 0.92)}


def main():
    nu = np.asarray(Image.open(B / "barro.png").convert("RGBA")).astype(np.float32)
    for nome, (de, cor, mix, br) in NOVAS.items():
        a = np.asarray(Image.open(B / (de + ".png")).convert("RGBA")).astype(np.float32).copy()
        dif = np.abs(a[..., :3] - nu[..., :3]).sum(2) + np.abs(a[..., 3] - nu[..., 3]) * 3
        roupa = (dif > 60) & (a[..., 3] > 40)
        l = a[..., :3].mean(2)
        c = np.array(cor, np.float32) / (sum(cor) / 3)
        novo = (a[..., :3] * (1 - mix) + l[..., None] * c * mix) * br
        a[roupa, :3] = np.clip(novo[roupa], 0, 255)
        Image.fromarray(a.astype(np.uint8), "RGBA").save(B / (nome + ".png"), optimize=True)
    # BARRO.roupas
    js = (B / "barro.js").read_text(encoding="utf-8"); m = json.loads(js[js.index("{"):js.rstrip().rstrip(";").rindex("}") + 1])
    for n in NOVAS:
        if n not in m["roupas"]: m["roupas"].append(n)
    (B / "barro.js").write_text("window.BARRO=" + json.dumps(m) + ";\n", encoding="utf-8")
    # ícones: o primeiro quadro parado, cortado no corpo
    meta = json.loads((D / "meta.json").read_text()); it = Image.open(D / "itens.webp").convert("RGBA")
    q = m["q"]; base_h = it.height; W = it.width
    ja = all("r_" + n in meta["itens"] for n in NOVAS)
    novo = Image.new("RGBA", (W, base_h + (0 if ja else 34))); novo.paste(it, (0, 0))
    x = 0
    for n in NOVAS:
        f = Image.open(B / (n + ".png")).convert("RGBA").crop((0, 0, q, q)); f = f.crop(f.getbbox())
        e = 33 / max(f.width, f.height); f = f.resize((max(1, round(f.width * e)), max(1, round(f.height * e))), Image.LANCZOS)
        c = Image.new("RGBA", (34, 34)); c.paste(f, ((34 - f.width) // 2, 34 - f.height), f)
        px, py = meta["itens"]["r_" + n][:2] if ja else (x, base_h); novo.paste(Image.new("RGBA", (34, 34)), (px, py)); novo.paste(c, (px, py)); meta["itens"]["r_" + n] = [px, py, 34, 34]; x += 34
    if x:
        novo.save(D / "itens.webp", lossless=True, method=6)
        (D / "meta.json").write_text(json.dumps(meta)); (D / "arte.js").write_text("window.ARTE2=" + json.dumps(meta) + ";\n", encoding="utf-8")
    print(m["roupas"])


if __name__ == "__main__":
    main()

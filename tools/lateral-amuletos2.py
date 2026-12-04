"""Ícones dos amuletos novos (03/12/2026), recoloridos dos que já existem. Rodar por último:
     tools/lateral-armas2.py -> tools/lateral-roupas2.py -> tools/lateral-amuletos2.py
(o armas2 refaz o atlas de ícones do zero; os outros dois acrescentam linhas)."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

D = Path(__file__).parent.parent / "assets" / "floresta"
NOVOS = {"a_garra": ("a_presas", (226, 214, 186), 0.85, 1.1), "a_concha": ("a_escama", (214, 110, 60), 0.85, 1.0),
         "a_engrenagem": ("a_olho", (110, 210, 200), 0.8, 1.0), "a_lua": ("a_escama", (200, 214, 240), 0.9, 1.15)}


def main():
    meta = json.loads((D / "meta.json").read_text()); it = Image.open(D / "itens.webp").convert("RGBA")
    ja = all(k in meta["itens"] for k in NOVOS); W = it.width
    novo = Image.new("RGBA", (W, it.height + (0 if ja else 34))); novo.paste(it, (0, 0)); x = 0
    for k, (de, cor, mix, br) in NOVOS.items():
        px, py, w, h = meta["itens"][de]; a = np.asarray(it.crop((px, py, px + w, py + h))).astype(np.float32).copy()
        l = a[..., :3].mean(2, keepdims=True); c = np.array(cor, np.float32) / (sum(cor) / 3)
        a[..., :3] = np.clip((a[..., :3] * (1 - mix) + l * c * mix) * br, 0, 255)
        ic = Image.fromarray(a.astype(np.uint8), "RGBA")
        qx, qy = meta["itens"][k][:2] if ja else (x, it.height)
        novo.paste(Image.new("RGBA", (34, 34)), (qx, qy)); novo.paste(ic, (qx, qy)); meta["itens"][k] = [qx, qy, w, h]; x += 34
    novo.save(D / "itens.webp", lossless=True, method=6)
    (D / "meta.json").write_text(json.dumps(meta)); (D / "arte.js").write_text("window.ARTE2=" + json.dumps(meta) + ";\n", encoding="utf-8")
    print({k: meta["itens"][k] for k in NOVOS})


if __name__ == "__main__":
    main()

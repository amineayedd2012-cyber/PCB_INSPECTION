import io
import os
import random
import torch
from PIL import Image
from dotenv import load_dotenv

# 🔥 Charger les variables .env
load_dotenv()

# ─── Patch torch.load pour PyTorch 2.6+ ─────────────────────────
_original_torch_load = torch.load

def _safe_torch_load(*args, **kwargs):
    kwargs.setdefault('weights_only', False)
    return _original_torch_load(*args, **kwargs)

torch.load = _safe_torch_load

# ─── Configuration ──────────────────────────────────────────────
MODEL_COMPOSANT = os.getenv("MODEL_COMPOSANT")
MODEL_SOUDURE   = os.getenv("MODEL_SOUDURE")

print("[DEBUG] MODEL_COMPOSANT =", MODEL_COMPOSANT)
print("[DEBUG] MODEL_SOUDURE =", MODEL_SOUDURE)

# Vérifier existence fichiers
print("[DEBUG] EXISTS COMPOSANT =", os.path.exists(MODEL_COMPOSANT) if MODEL_COMPOSANT else False)
print("[DEBUG] EXISTS SOUDURE =", os.path.exists(MODEL_SOUDURE) if MODEL_SOUDURE else False)

# Mode simulation
SIMULATION_MODE = not (
    MODEL_COMPOSANT and MODEL_SOUDURE and
    os.path.exists(MODEL_COMPOSANT) and
    os.path.exists(MODEL_SOUDURE)
)

# Défauts simulés
DEFAUTS_COMPOSANT = [
    "composant_manquant", "composant_mal_place", "composant_inverse",
    "court_circuit", "condensateur_defectueux", "resistance_brulee", "ci_endommage"
]

DEFAUTS_SOUDURE = [
    "soudure_froide", "soudure_insuffisante", "pont_soudure",
    "soudure_oxydee", "via_bouche", "piste_coupee", "soudure_excessive"
]

# ─── Chargement des modèles ─────────────────────────────────────
models = {}

if not SIMULATION_MODE:
    try:
        from ultralytics import YOLO

        print(f"[MODEL] Chargement modèle composant: {MODEL_COMPOSANT}")
        models['composant'] = YOLO(MODEL_COMPOSANT)
        print("[MODEL] ✅ Modèle composant chargé")

        print(f"[MODEL] Chargement modèle soudure: {MODEL_SOUDURE}")
        models['soudure'] = YOLO(MODEL_SOUDURE)
        print("[MODEL] ✅ Modèle soudure chargé")

        print("[MODEL] 🚀 MODE IA ACTIF")

    except ImportError:
        print("[MODEL] ❌ Ultralytics non installé → pip install ultralytics")
        SIMULATION_MODE = True

    except Exception as e:
        print(f"[MODEL] ❌ Erreur chargement modèles: {e}")
        SIMULATION_MODE = True

if SIMULATION_MODE:
    print("[MODEL] ⚠️ MODE SIMULATION ACTIF")
    print("[MODEL] → Vérifiez .env et chemins des modèles")

# ─── Vérification état ──────────────────────────────────────────
def models_loaded() -> bool:
    return not SIMULATION_MODE and 'composant' in models and 'soudure' in models

# ─── Simulation ─────────────────────────────────────────────────
def _simulate_defects(image_bytes: bytes, face: str, confidence: float) -> list:
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        w, h = img.size
    except:
        w, h = 640, 480

    defauts = DEFAUTS_COMPOSANT if face == "composant" else DEFAUTS_SOUDURE
    defects = []

    if random.random() < 0.4:
        for _ in range(random.randint(1, 3)):
            bw = random.randint(30, 90)
            bh = random.randint(20, 60)
            bx = random.randint(0, max(1, w - bw))
            by = random.randint(0, max(1, h - bh))

            defects.append({
                "face": face,
                "name": random.choice(defauts),
                "confidence": round(random.uniform(confidence * 100, 98.0), 1),
                "x": bx,
                "y": by,
                "width": bw,
                "height": bh,
            })

    return defects

# ─── Analyse YOLO ───────────────────────────────────────────────
def _analyze_with_model(model, image_bytes, face, confidence):
    defects = []
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    results = model(img, conf=confidence, verbose=False)[0]

    if results.boxes is None:
        return defects

    for box in results.boxes:
        cls_id = int(box.cls[0])
        conf_val = float(box.conf[0])
        x1, y1, x2, y2 = box.xyxy[0].tolist()

        defects.append({
            "face": face,
            "name": results.names.get(cls_id, str(cls_id)),
            "confidence": round(conf_val * 100, 1),
            "x": int(x1),
            "y": int(y1),
            "width": int(x2 - x1),
            "height": int(y2 - y1),
        })

    return defects

# ─── Fonction principale ────────────────────────────────────────
def analyze_card(comp_bytes, sold_bytes, confidence=0.5):

    # 🔵 MODE SIMULATION
    if SIMULATION_MODE:
        print("[MODEL] 🔵 Simulation active")

        comp_defects = _simulate_defects(comp_bytes, "composant", confidence)
        sold_defects = _simulate_defects(sold_bytes, "soudure", confidence)

    # 🚀 MODE IA
    else:
        comp_defects = _analyze_with_model(models['composant'], comp_bytes, "composant", confidence)
        sold_defects = _analyze_with_model(models['soudure'], sold_bytes, "soudure", confidence)

    all_defects = comp_defects + sold_defects

    status = "REJETEE" if len(all_defects) > 0 else "BONNE"

    print(f"[MODEL] Résultat: {status} | C:{len(comp_defects)} S:{len(sold_defects)}")

    return status, all_defects, len(comp_defects), len(sold_defects)
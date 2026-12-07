from io import BytesIO

import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image
from transformers import CLIPModel, CLIPProcessor

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading model... (first run downloads about 600 MB)")
model = CLIPModel.from_pretrained(MODEL_NAME)
processor = CLIPProcessor.from_pretrained(MODEL_NAME)
model.eval()

# category key -> description the photo is compared against
LABELS = {
    "ROAD_DAMAGE": "a photo of a damaged road with potholes or cracks",
    "GARBAGE": "a photo of garbage, litter or overflowing waste bins",
    "STREETLIGHT": "a photo of a broken or non-working street light pole",
    "DRAINAGE": "a photo of a blocked drain, flooded street or sewage overflow",
    "WATER_LEAK": "a photo of a burst water pipe or leaking water",
    "OTHER": "a photo of an ordinary street scene",
}

KEYS = list(LABELS.keys())
TEXTS = list(LABELS.values())

app = FastAPI(title="CivicFix LK AI Service")


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME}


@app.post("/classify")
def classify(image: UploadFile = File(...)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        img = Image.open(BytesIO(image.file.read())).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    inputs = processor(text=TEXTS, images=img, return_tensors="pt", padding=True)

    with torch.no_grad():
        outputs = model(**inputs)
        probs = outputs.logits_per_image.softmax(dim=1)[0]

    scores = {key: round(float(p), 4) for key, p in zip(KEYS, probs)}
    best = max(scores, key=scores.get)

    return {"category": best, "confidence": scores[best], "scores": scores}
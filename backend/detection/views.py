import json
import logging
import threading
from pathlib import Path

import numpy as np
from PIL import Image
from asgiref.sync import sync_to_async
from adrf.decorators import api_view
from rest_framework.decorators import (
    authentication_classes, parser_classes, permission_classes,
)
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from ai_edge_litert.interpreter import Interpreter

from .utils import success, error   # your helpers (small versions at the bottom)
from store.models import Product
from store.serializers import ProductSerializer

logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).resolve().parent / "ml_models"
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE = 5 * 1024 * 1024        # 5 MB
LOW_CONFIDENCE = 60               # percent

CLASS_NAMES = json.loads((MODELS_DIR / "class_names.json").read_text(encoding="utf-8"))
DISEASE_INFO = json.loads((MODELS_DIR / "disease_info.json").read_text(encoding="utf-8"))

_missing = [c for c in CLASS_NAMES if c not in DISEASE_INFO]
if _missing:
    logger.warning("disease_info.json has no entry for: %s", _missing)

interpreter = Interpreter(model_path=str(MODELS_DIR / "my_model.tflite"))
interpreter.allocate_tensors()
input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()
_lock = threading.Lock()          # one interpreter must not run two images at once


def preprocess_image(image: Image.Image) -> np.ndarray:
    height, width = input_details[0]["shape"][1:3]
    image = image.convert("RGB").resize((int(width), int(height)))
    arr = np.array(image, dtype=np.float32) / 255.0   # must match training
    return np.expand_dims(arr, axis=0)


def run_inference(image: Image.Image) -> np.ndarray:
    arr = preprocess_image(image)
    with _lock:
        interpreter.set_tensor(input_details[0]["index"], arr)
        interpreter.invoke()
        return np.squeeze(interpreter.get_tensor(output_details[0]["index"])).copy()


TYPE_KEYWORDS = {
    "fungal": [
        "fungicide", "fungal", "fungus", "mildew", "rust", "blight", "spot",
        "azoxystrobin", "mancozeb", "copper", "propiconazole", "tebuconazole",
        "carbendazim", "sulfur", "chlorothalonil",
    ],
    "bacterial": [
        "bactericide", "bacterial", "bacteria", "copper", "streptomycin",
        "kasugamycin", "blight", "canker", "spot", "oxychloride",
    ],
    "pest": [
        "insecticide", "pesticide", "miticide", "pest", "aphid", "mite",
        "imidacloprid", "neem", "abamectin", "thiamethoxam",
    ],
    "viral": [
        "viral", "virus", "vector", "aphid", "whitefly", "insecticide", "neem",
    ],
}

_STOP_WORDS = {
    "apply", "recommended", "disease", "early", "plant", "leaf", "leaves",
    "crop", "crops", "product", "dose", "local", "agriculture", "office",
    "spreading", "check", "field", "with", "from", "that", "this", "your",
}


def recommend_products_for_disease(crop, disease, disease_type, treatment_steps, request, limit=4):
    """Match published store products to the detected crop/disease/pathogen type."""
    qs = (
        Product.objects.filter(is_active=True, status=Product.Status.PUBLISHED)
        .select_related("category", "vendor")
        .prefetch_related("images")
    )

    crop_lower = (crop or "").strip().lower()
    disease_lower = (disease or "").strip().lower()
    type_lower = (disease_type or "").strip().lower()

    type_terms = []
    for key, terms in TYPE_KEYWORDS.items():
        if key in type_lower:
            type_terms.extend(terms)

    extra_words = set()
    for text in [disease_lower, *(treatment_steps or [])]:
        for word in (text or "").lower().replace(",", " ").replace(".", " ").split():
            if len(word) > 3 and word not in _STOP_WORDS:
                extra_words.add(word)

    scored = []
    for product in qs:
        haystack = " ".join(
            filter(
                None,
                [
                    product.name,
                    product.brand,
                    product.short_description,
                    product.description,
                    product.active_ingredient,
                    product.usage_instructions,
                    product.category.name if product.category else "",
                ],
            )
        ).lower()

        score = 0
        if disease_lower and disease_lower in haystack:
            score += 6
        if crop_lower and crop_lower in haystack:
            score += 3
        for term in type_terms:
            if term in haystack:
                score += 2
        for word in extra_words:
            if word in haystack:
                score += 1

        if score > 0:
            if product.stock and product.stock > 0:
                score += 2
            scored.append((score, product.stock or 0, product.id, product))

    scored.sort(key=lambda item: (-item[0], -item[1], -item[2]))
    top_products = [item[3] for item in scored[:limit]]
    return ProductSerializer(top_products, many=True, context={"request": request}).data


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser])
async def predict_view(request):
    try:
        file = request.FILES.get("image")
        if file is None:
            return error("No image provided (field name: image)", 400)
        if file.content_type not in ALLOWED_TYPES:
            return error("Only JPG, PNG or WEBP images are allowed", 400)
        if file.size > MAX_SIZE:
            return error("Image must be under 5 MB", 400)

        try:
            img = Image.open(file)
            img.load()
        except Exception:
            return error("Invalid image file", 400)

        probs = await sync_to_async(run_inference)(img)

        top = np.argsort(probs)[::-1][:3]
        top3 = [
            {"label": CLASS_NAMES[int(i)], "confidence": round(float(probs[i]) * 100, 2)}
            for i in top
        ]
        label = top3[0]["label"]
        confidence = top3[0]["confidence"]
        crop = label.partition("_")[0]

        # Low confidence: don't give treatment advice for a guess
        if confidence < LOW_CONFIDENCE:
            return success(
                {
                    "low_confidence": True,
                    "confidence": confidence,
                    "possible_matches": top3,
                },
                message="Not sure about this image. Please upload a clear photo of a single leaf.",
            )

        info = DISEASE_INFO.get(label, {})
        is_healthy = info.get("type") == "Healthy"
        crop_name = info.get("crop", crop)
        disease_name = info.get("name", label)
        disease_type = info.get("type")
        treatment_steps = info.get("treatment", [])

        recommended_products = (
            []
            if is_healthy
            else await sync_to_async(recommend_products_for_disease)(
                crop_name, disease_name, disease_type, treatment_steps, request
            )
        )

        data = {
            "low_confidence": False,
            "crop": crop_name,
            "disease": disease_name,
            "is_healthy": is_healthy,
            "confidence": confidence,
            "type": disease_type,
            "symptoms": info.get("symptoms", []),
            "causes": info.get("causes", ""),
            "treatment": treatment_steps,
            "prevention": info.get("prevention", []),
            "other_possibilities": top3[1:],
            "recommended_products": recommended_products,
            "disclaimer": "This is an AI suggestion, not a confirmed diagnosis. "
                          "For treatment and dosage, ask your local agriculture office.",
        }
        message = "Leaf looks healthy" if is_healthy else f"{data['disease']} detected in {data['crop']}"
        return success(data, message=message)

    except Exception:
        logger.exception("Prediction failed")
        return error("Something went wrong while analysing the image", 500)
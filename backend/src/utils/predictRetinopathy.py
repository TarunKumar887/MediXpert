from __future__ import annotations

import argparse
import json
from pathlib import Path

import torch
from PIL import Image
from torchvision import transforms


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run MediXpert diabetic retinopathy inference.")
    parser.add_argument("--image", required=True, help="Path to input retinal image")
    parser.add_argument("--model", required=True, help="Path to exported TorchScript model")
    parser.add_argument("--metadata", required=True, help="Path to model metadata JSON")
    return parser.parse_args()


def load_metadata(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def build_transform(image_size: int, mean: list[float], std: list[float]) -> transforms.Compose:
    return transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=mean, std=std),
        ]
    )


def main() -> None:
    args = parse_args()
    image_path = Path(args.image)
    model_path = Path(args.model)
    metadata_path = Path(args.metadata)

    if not image_path.exists():
        raise FileNotFoundError(f"Image not found: {image_path}")
    if not model_path.exists():
        raise FileNotFoundError(f"Model file not found: {model_path}")
    if not metadata_path.exists():
        raise FileNotFoundError(f"Metadata file not found: {metadata_path}")

    metadata = load_metadata(metadata_path)
    image_size = int(metadata.get("input_shape", [1, 3, 224, 224])[-1])
    normalization = metadata.get("normalization", {})
    class_names = metadata.get(
        "class_names",
        ["No DR", "Mild DR", "Moderate DR", "Severe DR", "Proliferative DR"],
    )

    transform = build_transform(
        image_size=image_size,
        mean=normalization.get("mean", [0.485, 0.456, 0.406]),
        std=normalization.get("std", [0.229, 0.224, 0.225]),
    )

    image = Image.open(image_path).convert("RGB")
    input_tensor = transform(image).unsqueeze(0)

    model = torch.jit.load(str(model_path), map_location="cpu")
    model.eval()

    with torch.no_grad():
        logits = model(input_tensor)
        probabilities = torch.softmax(logits, dim=1)[0]

    predicted_index = int(torch.argmax(probabilities).item())
    predicted_probability = float(probabilities[predicted_index].item())

    result = {
        "predictedIndex": predicted_index,
        "predictedClass": class_names[predicted_index],
        "confidence": round(predicted_probability * 100, 2),
        "probabilities": [
            {"className": class_name, "probability": round(float(probability.item()) * 100, 2)}
            for class_name, probability in zip(class_names, probabilities)
        ],
        "classNames": class_names,
        "inputShape": metadata.get("input_shape", [1, 3, image_size, image_size]),
    }

    print(json.dumps(result))


if __name__ == "__main__":
    main()

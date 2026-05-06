from __future__ import annotations

import base64
from dataclasses import dataclass

import cv2
import numpy as np
import pytesseract


class OCRProcessingError(ValueError):
    pass


@dataclass
class OCRFallbackResult:
    text: str
    confidence: float


def decode_image(image_b64: str) -> bytes:
    try:
        return base64.b64decode(image_b64, validate=True)
    except Exception as exc:
        raise OCRProcessingError("Invalid base64 image payload.") from exc


def run_fallback_ocr(image_b64: str) -> OCRFallbackResult:
    try:
        image_bytes = decode_image(image_b64)
        np_arr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise OCRProcessingError("Could not decode image bytes into an image.")

        # Preprocessing chain
        # 1. Grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # 2. Denoise (Bilateral Filter)
        denoised = cv2.bilateralFilter(gray, 9, 75, 75)
        
        # 3. Adaptive Threshold
        thresh = cv2.adaptiveThreshold(
            denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
        )
        
        # Note: Skew detection/correction and bounding box cropping are complex and 
        # highly dependent on image structure, so they are kept basic here for the MVP.
        # Ensure we have a high-contrast image.
        
        # Run Tesseract with custom config
        custom_config = r'--oem 1 --psm 6'
        
        # We also get dict data to calculate an average confidence
        data = pytesseract.image_to_data(thresh, config=custom_config, output_type=pytesseract.Output.DICT)
        
        text = pytesseract.image_to_string(thresh, config=custom_config)
        
        # Calculate confidence
        confidences = [int(c) for c in data['conf'] if str(c) != '-1']
        avg_confidence = sum(confidences) / len(confidences) / 100.0 if confidences else 0.0

        if not text.strip():
            raise OCRProcessingError("No text found in image.")

        return OCRFallbackResult(text=text.strip(), confidence=avg_confidence)
    except OCRProcessingError:
        raise
    except Exception as exc:
        raise OCRProcessingError(f"Backend OCR processing failed: {str(exc)}") from exc

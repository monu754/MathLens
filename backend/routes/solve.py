from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from models.request import SolveRequest
from models.response import SolveResponse
from services.ocr import OCRProcessingError, run_fallback_ocr
from services.parser import ParseError, parse_problem
from services.solver import SolveError, solve_problem


router = APIRouter()


@router.post("/solve", response_model=SolveResponse)
async def solve(request: SolveRequest) -> SolveResponse:
    ocr_text = request.ocr_text
    confidence = request.confidence

    if not ocr_text and request.image_b64:
        try:
            fallback_result = run_fallback_ocr(request.image_b64)
        except OCRProcessingError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail={"error": "parse_failed", "message": str(exc)},
            ) from exc
        ocr_text = fallback_result.text
        confidence = fallback_result.confidence

    if not ocr_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": "invalid_input", "message": "Missing OCR text or image payload."},
        )

    try:
        parsed = parse_problem(ocr_text)
    except ParseError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"error": "parse_failed", "message": str(exc)},
        ) from exc

    try:
        solved = await solve_problem(parsed)
    except SolveError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"error": "unsolvable", "message": str(exc)},
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": "server_error", "message": "Unexpected internal server error."},
        ) from exc

    return SolveResponse(
        equation=parsed.equation,
        solve_type=parsed.solve_type,
        steps=solved.steps,
        answer=solved.answer,
        confidence=confidence,
    )

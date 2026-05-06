from pydantic import BaseModel, Field, model_validator


class SolveRequest(BaseModel):
    ocr_text: str | None = Field(default=None, min_length=1)
    image_b64: str | None = None
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)

    @model_validator(mode="after")
    def validate_input(self) -> "SolveRequest":
        if not self.ocr_text and not self.image_b64:
            raise ValueError("Either ocr_text or image_b64 must be present.")
        return self

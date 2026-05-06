from pydantic import BaseModel, Field


class SolveResponse(BaseModel):
    equation: str
    solve_type: str
    steps: list[str] = Field(default_factory=list)
    answer: str
    confidence: float | None = None

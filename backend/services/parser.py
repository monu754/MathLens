from __future__ import annotations

import re
from dataclasses import dataclass

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)


TRANSFORMATIONS = standard_transformations + (
    implicit_multiplication_application,
    convert_xor,
)

SUPPORTED_SOLVE_TYPES = {
    "linear",
    "quadratic",
    "simultaneous",
    "ratio",
    "percentage",
    "arithmetic",
}


class ParseError(ValueError):
    pass


@dataclass
class ParsedProblem:
    equation: str
    solve_type: str
    expressions: list[sp.Expr]
    symbols: list[sp.Symbol]
    original_text: str


def normalize_ocr_text(raw_text: str) -> str:
    text = raw_text.strip()
    substitutions = {
        "×": "*",
        "÷": "/",
        "−": "-",
        "–": "-",
        "—": "-",
        "＝": "=",
        "²": "^2",
        "³": "^3",
        ",": "",
    }
    for old, new in substitutions.items():
        text = text.replace(old, new)

    text = re.sub(r"(\d+)\s*%\s*of\s*([A-Za-z]\w*)", r"(\1/100)*\2", text, flags=re.IGNORECASE)
    text = re.sub(r"(\d+)\s*%", r"(\1/100)", text)
    text = re.sub(r"(?<=\b[a-zA-Z])(\d+)", r"^\1", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _parse_side(side: str) -> sp.Expr:
    try:
        return parse_expr(side, transformations=TRANSFORMATIONS, evaluate=True)
    except Exception as exc:
        raise ParseError(f"Could not parse expression side: {side}") from exc


def _extract_symbols(expressions: list[sp.Expr]) -> list[sp.Symbol]:
    symbol_set: set[sp.Symbol] = set()
    for expr in expressions:
        symbol_set.update(expr.free_symbols)
    return sorted(symbol_set, key=lambda symbol: symbol.name)


def _detect_solve_type(expressions: list[sp.Expr], normalized: str, raw_text: str) -> str:
    if len(expressions) > 1:
        return "simultaneous"

    expr = expressions[0]
    symbols = sorted(expr.free_symbols, key=lambda symbol: symbol.name)
    if not symbols:
        return "arithmetic"

    raw_lower = raw_text.lower()
    normalized_lower = normalized.lower()
    if "%" in raw_lower or " of " in raw_lower or "%" in normalized_lower:
        return "percentage"

    if len(symbols) == 1:
        symbol = symbols[0]
        polynomial = sp.Poly(expr, symbol)
        if polynomial.degree() == 1:
            return "linear"
        if polynomial.degree() == 2:
            return "quadratic"

    if "/" in normalized and "=" in normalized:
        return "ratio"

    raise ParseError("Unsupported equation type for MVP.")


def parse_problem(raw_text: str) -> ParsedProblem:
    normalized = normalize_ocr_text(raw_text)
    if not normalized:
        raise ParseError("Empty OCR text.")

    segments = [segment.strip() for segment in re.split(r"[;\n]+", normalized) if segment.strip()]
    expressions: list[sp.Expr] = []
    rendered_segments: list[str] = []

    for segment in segments:
        if "=" in segment:
            left, right = segment.split("=", 1)
            left_expr = _parse_side(left)
            right_expr = _parse_side(right)
            rendered_segments.append(f"{sp.sstr(left_expr)} = {sp.sstr(right_expr)}")
            expressions.append(sp.expand(left_expr - right_expr))
        else:
            expr = _parse_side(segment)
            rendered_segments.append(sp.sstr(expr))
            expressions.append(expr)

    solve_type = _detect_solve_type(expressions, normalized, raw_text)
    if solve_type not in SUPPORTED_SOLVE_TYPES:
        raise ParseError("Unsupported equation type.")

    return ParsedProblem(
        equation="; ".join(rendered_segments),
        solve_type=solve_type,
        expressions=expressions,
        symbols=_extract_symbols(expressions),
        original_text=normalized,
    )

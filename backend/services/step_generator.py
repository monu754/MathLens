from __future__ import annotations

from typing import Any

import sympy as sp


def format_value(value: Any) -> str:
    if isinstance(value, (int, float)):
        return str(value)
    return sp.sstr(sp.simplify(value))


def generate_linear_steps(expression: sp.Expr, symbol: sp.Symbol, solution: sp.Expr) -> list[str]:
    a = sp.expand(expression).coeff(symbol)
    b = sp.expand(expression).subs(symbol, 0)
    rhs = -b
    return [
        f"Start with the equation arranged as {sp.sstr(sp.expand(expression))} = 0.",
        f"Move the constant term to the right side: {format_value(a)}*{symbol} = {format_value(rhs)}.",
        f"Divide both sides by {format_value(a)} to isolate {symbol}.",
        f"{symbol} = {format_value(solution)}",
    ]


def generate_quadratic_steps(expression: sp.Expr, symbol: sp.Symbol, solutions: list[sp.Expr]) -> list[str]:
    factored = sp.factor(expression)
    steps = [
        f"Rewrite the equation in standard form: {sp.sstr(sp.expand(expression))} = 0.",
    ]
    if factored != expression:
        steps.append(f"Factor the quadratic: {sp.sstr(factored)} = 0.")
        steps.append("Set each factor equal to zero and solve for the variable.")
    else:
        steps.append("Apply the quadratic formula because the expression does not factor neatly.")
    steps.append(
        "The roots are "
        + ", ".join(f"{symbol} = {format_value(solution)}" for solution in solutions)
        + "."
    )
    return steps


def generate_simultaneous_steps(
    equations_text: str,
    symbols: list[sp.Symbol],
    solution_map: dict[sp.Symbol, sp.Expr],
) -> list[str]:
    return [
        f"Start with the system {equations_text}.",
        "Use substitution or elimination to reduce the system to one variable.",
        "Solve the reduced equation, then substitute back into the other equation.",
        ", ".join(f"{symbol} = {format_value(value)}" for symbol, value in solution_map.items()),
    ]


def generate_arithmetic_steps(expression: sp.Expr, value: sp.Expr) -> list[str]:
    return [
        f"Evaluate the expression {sp.sstr(expression)} using order of operations.",
        f"The simplified value is {format_value(value)}.",
    ]


def generate_ratio_steps(expression: sp.Expr, symbol: sp.Symbol, solution: sp.Expr) -> list[str]:
    return [
        "Treat the proportion as an equation and cross-multiply if needed.",
        f"Simplify the resulting linear equation: {sp.sstr(sp.expand(expression))} = 0.",
        f"Solve for {symbol}.",
        f"{symbol} = {format_value(solution)}",
    ]


def generate_percentage_steps(expression: sp.Expr, symbol: sp.Symbol, solution: sp.Expr) -> list[str]:
    return [
        "Convert the percentage into a fraction or decimal.",
        f"Simplify the equation to {sp.sstr(sp.expand(expression))} = 0.",
        f"Rearrange to isolate {symbol}.",
        f"{symbol} = {format_value(solution)}",
    ]

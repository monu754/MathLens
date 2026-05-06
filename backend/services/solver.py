from __future__ import annotations

import asyncio
from dataclasses import dataclass

import sympy as sp

from services.parser import ParsedProblem
from services.step_generator import (
    format_value,
    generate_arithmetic_steps,
    generate_linear_steps,
    generate_percentage_steps,
    generate_quadratic_steps,
    generate_ratio_steps,
    generate_simultaneous_steps,
)


class SolveError(ValueError):
    pass


@dataclass
class SolvedProblem:
    answer: str
    steps: list[str]


def _solve_sync(parsed: ParsedProblem) -> SolvedProblem:
    if parsed.solve_type == "arithmetic":
        value = sp.simplify(parsed.expressions[0])
        return SolvedProblem(
            answer=format_value(value),
            steps=generate_arithmetic_steps(parsed.expressions[0], value),
        )

    if not parsed.symbols:
        raise SolveError("No symbols found for symbolic solve.")

    if parsed.solve_type in {"linear", "ratio", "percentage"}:
        symbol = parsed.symbols[0]
        solutions = sp.solve(parsed.expressions[0], symbol)
        if not solutions:
            raise SolveError("No solution found.")
        solution = solutions[0]
        if parsed.solve_type == "linear":
            steps = generate_linear_steps(parsed.expressions[0], symbol, solution)
        elif parsed.solve_type == "ratio":
            steps = generate_ratio_steps(parsed.expressions[0], symbol, solution)
        else:
            steps = generate_percentage_steps(parsed.expressions[0], symbol, solution)
        return SolvedProblem(answer=f"{symbol} = {format_value(solution)}", steps=steps)

    if parsed.solve_type == "quadratic":
        symbol = parsed.symbols[0]
        solutions = sp.solve(parsed.expressions[0], symbol)
        if not solutions:
            raise SolveError("No roots found.")
        return SolvedProblem(
            answer=", ".join(f"{symbol} = {format_value(solution)}" for solution in solutions),
            steps=generate_quadratic_steps(parsed.expressions[0], symbol, solutions),
        )

    if parsed.solve_type == "simultaneous":
        solution = sp.solve(parsed.expressions, parsed.symbols, dict=True)
        if not solution:
            raise SolveError("No solution found for simultaneous system.")
        solution_map = solution[0]
        answer = ", ".join(
            f"{symbol} = {format_value(solution_map[symbol])}" for symbol in parsed.symbols
        )
        steps = generate_simultaneous_steps(parsed.equation, parsed.symbols, solution_map)
        return SolvedProblem(answer=answer, steps=steps)

    raise SolveError(f"Unsupported solve type: {parsed.solve_type}")


async def solve_problem(parsed: ParsedProblem, timeout_seconds: float = 5.0) -> SolvedProblem:
    try:
        return await asyncio.wait_for(asyncio.to_thread(_solve_sync, parsed), timeout_seconds)
    except TimeoutError as exc:
        raise SolveError("Solve request timed out.") from exc

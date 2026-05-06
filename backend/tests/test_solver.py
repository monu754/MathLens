import pytest
import asyncio

from services.parser import parse_problem
from services.solver import solve_problem


def test_solve_linear_problem() -> None:
    solved = asyncio.run(solve_problem(parse_problem("2x + 5 = 15")))
    assert solved.answer == "x = 5"
    assert len(solved.steps) >= 3


def test_solve_quadratic_problem() -> None:
    solved = asyncio.run(solve_problem(parse_problem("x^2 - 5x + 6 = 0")))
    assert "x = 2" in solved.answer
    assert "x = 3" in solved.answer


def test_solve_simultaneous_problem() -> None:
    solved = asyncio.run(solve_problem(parse_problem("x + y = 10; x - y = 2")))
    assert solved.answer == "x = 6, y = 4"


def test_solve_arithmetic_problem() -> None:
    solved = asyncio.run(solve_problem(parse_problem("(3 + 4) * 2 - 1")))
    assert solved.answer == "13"

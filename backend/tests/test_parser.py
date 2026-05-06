from services.parser import parse_problem


def test_parse_linear_problem() -> None:
    parsed = parse_problem("2x + 5 = 15")
    assert parsed.solve_type == "linear"
    assert parsed.equation == "2*x + 5 = 15"


def test_parse_quadratic_problem() -> None:
    parsed = parse_problem("x² - 5x + 6 = 0")
    assert parsed.solve_type == "quadratic"


def test_parse_simultaneous_problem() -> None:
    parsed = parse_problem("x + y = 10; x - y = 2")
    assert parsed.solve_type == "simultaneous"


def test_parse_percentage_problem() -> None:
    parsed = parse_problem("20% of x = 50")
    assert parsed.solve_type == "percentage"


def test_parse_arithmetic_problem() -> None:
    parsed = parse_problem("(3 + 4) × 2 - 1")
    assert parsed.solve_type == "arithmetic"

from fastapi.testclient import TestClient

from main import create_app


client = TestClient(create_app())


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_solve_linear() -> None:
    response = client.post("/solve", json={"ocr_text": "2x + 5 = 15", "confidence": 0.96})
    assert response.status_code == 200
    payload = response.json()
    assert payload["solve_type"] == "linear"
    assert payload["answer"] == "x = 5"


def test_solve_requires_input() -> None:
    response = client.post("/solve", json={})
    assert response.status_code == 422

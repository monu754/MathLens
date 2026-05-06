from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.solve import router as solve_router


def create_app() -> FastAPI:
    app = FastAPI(
        title="MathLens API",
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.on_event("startup")
    async def startup_event():
        # Warmup SymPy
        from services.parser import parse_problem
        from services.solver import solve_problem
        try:
            # Solve a simple linear equation to trigger module loads and jit/caching
            parsed = parse_problem("x + 1 = 2")
            await solve_problem(parsed)
            print("SymPy solver warmed up successfully.")
        except Exception:
            print("SymPy warmup failed (non-critical).")

    app.include_router(solve_router)
    return app


app = create_app()

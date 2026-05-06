# MathLens

MathLens is an Android-first React Native + FastAPI product for scanning printed math problems and returning guided, step-by-step solutions.

This repository starts from the PRD in `PhotoMath_PRD.docx` and is organized into:

- `backend/`: FastAPI API, parser, solver, OCR service stubs, and tests
- `PhotoMathApp/`: React Native app scaffold aligned with the PRD screens and services
- `docs/`: implementation notes and delivery guardrails

## Current Status

This first build focuses on a production-ready foundation:

- Strong backend API contract for `/solve`
- Parser and solver support for the core MVP math types
- Error handling aligned with the PRD
- React Native project structure and screen-level architecture
- Storage, API, and state contracts ready for native integration

## Next Priorities

1. Install dependencies for backend and mobile app
2. Generate the React Native CLI native shell (`android/`)
3. Integrate ML Kit OCR and Vision Camera in the app
4. Replace OCR placeholder logic with real OpenCV + Tesseract pipeline
5. Add analytics, QA fixtures, and performance profiling

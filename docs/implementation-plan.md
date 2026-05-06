# Implementation Plan

## Product Guardrails

- Build only the MVP scope defined in the PRD
- Optimize for printed math, not handwriting
- Keep Learning Mode as the default pedagogical path
- Preserve the editable equation correction flow
- Treat backend API contracts as stable interfaces

## Delivery Strategy

### Phase 1

- Backend-first contract and math engine foundation
- React Native app architecture and UX states
- Shared types for API and local history storage

### Phase 2

- Native camera, OCR, image crop, and gallery upload
- Real preprocessing and Tesseract fallback
- Learning Mode interaction model and persistence

### Phase 3

- Analytics, QA fixtures, performance tuning, and release hardening

## Known Gaps In This Initial Build

- No generated React Native native shell yet
- OCR service is scaffolded but not production-integrated
- No Android ML Kit / Vision Camera native bindings yet
- No release CI or deployment configuration yet

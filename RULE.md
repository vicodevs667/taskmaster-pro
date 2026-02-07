# Taskmaster Pro — Project Rules

This project follows **clean architecture** (lightweight), **strong typing where possible** (JSDoc), and **professional documentation** standards. Stay production-minded and avoid over-engineering.

## Architecture

- **Layers**: Routes → Services → Repositories (add when you have DB/external APIs). Inner layers do not depend on outer layers.
- **Responsibilities**: Routes handle HTTP only; services hold business logic; no `req`/`res` in services.
- **Composition**: Wire app in `app.js`; use env vars for config and secrets.

## Code

- **Typing**: Use JSDoc (`@param`, `@returns`, `@typedef`) for all public APIs and complex shapes.
- **APIs**: Consistent JSON responses; standard HTTP status codes; central error middleware with a predictable error shape.
- **Style**: One main concern per file; `const`/`let`; `async`/`await` preferred.

## Documentation

- **README.md**: Accurate setup, run instructions, and list of public routes and env vars.
- **Modules**: Brief JSDoc for non-obvious modules; document public function contracts.
- **API**: Document request/response and status codes for non-trivial endpoints.

## Where to Look

- Detailed AI rules: `.cursor/rules/*.mdc`
- Entry point: `app.js`
- Routes: `routes/`; add `services/` (and later `repositories/`, `config/`) as the app grows.

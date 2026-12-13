# Security Policy

## Reporting a Vulnerability

Please report security issues responsibly via GitHub Security Advisories for `Nexartis/ocme-player` rather than opening a public issue.

## Security Boundaries Enforced in CI

1. **Zero Settlement Authority:** Public player surfaces and `apps/embed-edge` emit strictly non-settlement QoE telemetry only.
2. **Cookieless Embed Isolation:** `apps/embed-edge` hosts `/ch/*` and `/w/*` on an isolated origin with zero auth cookies and strict Content-Security-Policy (`default-src 'none'; script-src 'self'; style-src 'self'; worker-src 'self'; frame-src 'none'; object-src 'none'`).
3. **SSRF & Token Hygiene:** All channel/stream/asset/oEmbed URLs are validated against strict public-HTTPS host rules (`isPublicHostname`), and `OcmeSkinV2` prohibits raw CSS and SVG strings.
4. **C2PA Honesty:** Players distinguish `verified_cryptographic`, `registry_attested`, `self_asserted_unverified`, and `failed` states without promoting unverified claims.
5. **Default-Off WebMCP:** `navigator.modelContext` registration defaults to `off` and requires explicit host opt-in.

# Solid SSR Hydration Map

## Purpose
Define deterministic server output and hydration-safe startup rules for Motion components.

## Contracts
- Hydration requires client output to match server-rendered DOM.
- `createEffect` does not run during SSR or initial hydration.
- `onMount` is client-only startup boundary.
- `createRenderEffect` may run during SSR and must avoid browser-only APIs.

## Deterministic Style Serialization Matrix
- `initial` object + `animate`: server emits `initial` style.
- `initial={false}` + `animate`: server emits animate-equivalent or neutral deterministic style.
- `animate` only: server emits deterministic animate-compatible style.
- `exit` only: ignored for server output.

## Hydration Fence Policy
- During server render:
  - no animation startup
  - no layout reads
  - no browser-only APIs
- During hydration:
  - no pre-mount DOM mutation by Motion runtime
- After mount:
  - initialize motion state
  - start transitions/animations

## Hard Acceptance Gate
Zero hydration mismatch warnings across:
- `initial` object path
- `initial={false}` path
- animate-only path
- reduced-motion branch with identical server DOM shape

## Adapter Implications
- Startup requiring ref/DOM attachment must be mount-gated.
- SSR serialization logic must be pure and deterministic.
- Reduced motion cannot branch server markup shape.

## Open Risks
- Streaming/hydration timing in SolidStart variants.
- Solid 2 hydration lifecycle differences.

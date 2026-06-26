# Solid 2 Risk Register

## Purpose
Track Solid 2 compatibility uncertainty without blocking Solid 1 milestone progress.

## Classification Legend
- Stable enough now
- Needs adapter isolation
- Needs prototype
- Defer until Solid 2 RC/stable

## Risks
1. Effect timing semantics (`createEffect`, `createRenderEffect`)
- Classification: Needs prototype
- Why: timing boundaries directly affect startup, layout, and hydration behavior.

2. Hydration lifecycle timing
- Classification: Needs prototype
- Why: mount/start fences depend on hydration completion semantics.

3. Owner disposal and root retention behavior
- Classification: Needs adapter isolation
- Why: presence retention depends on cleanup/disposal guarantees.

4. JSX typing and intrinsic element mapping behavior
- Classification: Needs adapter isolation
- Why: `motion.div` and `motion.create` typing must stay stable across versions.

5. SolidStart v2 routing/streaming behavior impact
- Classification: Needs prototype
- Why: route transitions and hydration boundaries may shift.

6. Internal scheduler/queue behavior changes
- Classification: Defer until Solid 2 RC/stable
- Why: adapter must avoid private assumptions.

## Milestone Policy
- Solid 1 remains production target.
- Solid 2 work ships behind isolated experimental entry.
- No Solid 2 dependency can block Milestone 0 completion for Solid 1.

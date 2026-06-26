import { getResolvedElements } from "@solid-primitives/refs";
import type { JSX } from "solid-js";

/**
 * Semantic key values that can identify one logical presence record.
 *
 * `AnimatePresence` needs a caller-controlled key whenever a direct child array recreates JSX
 * values across reactive passes. This type mirrors the current public `presenceKey` prop and keeps
 * the internal identity contract narrow and explicit.
 */
export type PresenceKey = string | number;

const presenceKeyByChild = new WeakMap<object, PresenceKey>();

/**
 * Check whether one unknown value is a valid semantic presence key.
 *
 * Presence identity is intentionally limited to string and number because those values are stable
 * across serialization boundaries and match the existing public prop contract.
 */
function isPresenceKey(value: unknown): value is PresenceKey {
	return typeof value === "string" || typeof value === "number";
}

/**
 * Check whether one value can own registry metadata.
 *
 * The registry uses `WeakMap`, so only object-like values can carry stored presence metadata.
 */
function canTrackChild(value: unknown): value is object {
	return (typeof value === "object" && value !== null) || typeof value === "function";
}

/**
 * Match the object-like child values that the registry can safely tag.
 *
 * `@solid-primitives/refs` exposes `getResolvedElements()`, which already knows how to walk Solid's
 * nested child shapes and zero-argument child functions. This predicate lets the registry reuse
 * that traversal logic without pretending every resolved value is a DOM element.
 */
function isTrackableResolvedChild(value: JSX.Element | object): value is object {
	return canTrackChild(value);
}

/**
 * Tag every resolved child object that belongs to one outer JSX value.
 *
 * This is the only part of the registry that understands nested arrays and zero-argument child
 * functions. Everything else only reads or writes one `WeakMap` entry.
 */
function trackResolvedChildren(child: JSX.Element, presenceKey: PresenceKey): void {
	const resolvedChildren = getResolvedElements(child, isTrackableResolvedChild);
	if (!resolvedChildren) return;

	if (Array.isArray(resolvedChildren)) {
		for (const resolvedChild of resolvedChildren) {
			presenceKeyByChild.set(resolvedChild, presenceKey);
		}
		return;
	}

	presenceKeyByChild.set(resolvedChildren, presenceKey);
}

/**
 * Associate a child value with one semantic `presenceKey`.
 *
 * The returned value preserves the caller's runtime shape. For plain object children that means a
 * simple `WeakMap` write. For zero-argument child functions, the helper returns a wrapper that tags
 * the concrete resolved child values at the same time Solid resolves them later.
 *
 * @example Tag one direct motion child
 * ```tsx
 * const child = trackPresenceKey(<motion.div />, "card-a");
 * ```
 *
 * @example Tag a zero-argument child function
 * ```tsx
 * const child = trackPresenceKey(() => <motion.div />, "card-a");
 * ```
 */
export function trackPresenceKey<T>(child: T, presenceKey: unknown): T {
	if (!isPresenceKey(presenceKey)) return child;

	if (typeof child === "function" && child.length === 0) {
		return (() => {
			const resolvedChild = (child as () => JSX.Element)();
			trackResolvedChildren(resolvedChild, presenceKey);
			return resolvedChild;
		}) as unknown as T;
	}

	if (canTrackChild(child)) {
		presenceKeyByChild.set(child, presenceKey);
	}

	return child;
}

/**
 * Read the semantic `presenceKey` associated with one resolved child value.
 *
 * The list diff uses this to join a freshly resolved child back to the retained record that should
 * own it. When the value is not object-like, the registry intentionally returns `undefined` so the
 * caller can fall back to its non-keyed identity rules.
 *
 * @example Read a tracked child key
 * ```ts
 * const key = readPresenceKey(child);
 * ```
 *
 * @example Fall back when no key was tracked
 * ```ts
 * const key = readPresenceKey("plain text");
 * // key === undefined
 * ```
 */
export function readPresenceKey(child: unknown): PresenceKey | undefined {
	if (!canTrackChild(child)) return undefined;

	return presenceKeyByChild.get(child);
}
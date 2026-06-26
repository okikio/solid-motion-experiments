import {
	For,
	Show,
 	batch,
	children,
	createContext,
	createEffect,
	createMemo,
	createRenderEffect,
	createRoot,
	createSignal,
	getOwner,
	mergeProps,
	onCleanup,
	onMount,
	runWithOwner,
	splitProps,
	untrack,
	useContext,
} from "solid-js";
import { isServer } from "solid-js/web";

import type { SolidMotionAdapter } from "./types.ts";

/**
 * Maps the first Motion adapter contract directly onto Solid 1's public primitives.
 *
 * This keeps the runtime honest about where Solid owns lifecycle and where Motion is
 * allowed to attach DOM-backed animation state. The adapter intentionally exposes only
 * public Solid APIs so Milestone 0 can validate behavior without depending on private
 * scheduler or owner internals.
 *
 * @example Mount-gated startup
 * ```ts
 * solid1Adapter.onClientMount(() => {
 * 	// create DOM-backed Motion state here
 * });
 * ```
 *
 * @example Tracked prop observation
 * ```ts
 * solid1Adapter.createTrackedEffect(() => {
 * 	const nextTarget = props.animate?.();
 * 	// update Motion target here
 * });
 * ```
 */
export const solid1Adapter: SolidMotionAdapter = {
	version: "solid1",
	isServer,
	createSignal,
	createMemo,
	children,
	For,
	Show,
	splitProps,
	mergeProps,
	onClientMount: onMount,
	onDispose: onCleanup,
	createTrackedEffect: createEffect,
	createRenderTrackedEffect: createRenderEffect,
	batch,
	untrack,
	createOwnedRoot: createRoot,
	getOwner,
	runWithOwner,
	createContext,
	useContext,
};

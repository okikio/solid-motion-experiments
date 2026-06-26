import type { SolidMotionAdapter } from "../adapter/types.ts";
import type { MaybeAccessor } from "../motion/resolve-motion-prop.ts";
import { solid1Adapter } from "../adapter/solid1.ts";

/**
 * Runtime hooks that let a retained presence wrapper coordinate one motion descendant.
 *
	 * The wrapper does not need the component instance itself. It only needs an identity plus two
	 * imperative hooks: one to trigger exit after Solid has removed the child from the source tree, and one to
 * release any remaining Motion-owned resources once retention is no longer needed.
 */
export interface PresenceMotionHandle {
	/**
	 * Stable identity for one motion component inside a presence wrapper.
	 */
	id: symbol;

	/**
	 * Optional semantic key for list-shaped presence wrappers.
	 *
	 * Direct child arrays can recreate JSX values every reactive pass. Forwarding `presenceKey`
	 * through the registration handle lets a retained list wrapper match the newly resolved child to
	 * the retained record that should enter, exit, or cancel exit.
	 */
	presenceKey?: string | number | undefined;

	/**
	 * Starts this motion component's exit path from outside Solid's owner effects.
	 *
	 * This matters because Solid may dispose the component owner before the retained
	 * DOM value has finished animating out.
	 */
	startExit(): void;

	/**
	 * Fully releases Motion-owned resources.
	 *
	 * This is called when there is no presence wrapper, or after the presence wrapper
	 * has completed the retained exit.
	 */
	dispose(): void;
}

/**
 * Describes the presence contract shared between retained parents and motion descendants.
 *
	 * Motion components read the present-or-exiting flag from this context. Retained parents
 * such as `PresenceChild` also use it as the bookkeeping channel for "this descendant can
 * exit", "Solid already removed its owner", and "its exit animation is now finished".
 *
 * @example Exit-aware provider value
 * ```ts
 * const value: PresenceContextValue = {
 * 	isPresent: () => open(),
 * 	initial: false,
 * 	custom: 48,
 * };
 * ```
 *
 * @example Retained-child registration hooks
 * ```ts
 * const value: PresenceContextValue = {
 * 	isPresent: false,
 * 	register: (handle) => () => registry.delete(handle.id),
 * 	retainOnOwnerDispose: (id) => retained.add(id),
 * 	onExitComplete: (id) => registry.markComplete(id),
 * };
 * ```
 */
export interface PresenceContextValue {
	/**
	 * Indicates whether the surrounding presence wrapper still considers this child present.
	 */
	isPresent: MaybeAccessor<boolean>;

	/**
	 * Allows a presence wrapper to suppress entry animations for its descendants.
	 */
	initial?: boolean | undefined;

	/**
	 * Optional custom payload that exit and variant resolution can inherit.
	 */
	custom?: unknown;

	/**
	 * Register one motion descendant that can participate in exit.
	 */
	register?: (handle: PresenceMotionHandle) => VoidFunction;

	/**
	 * Tell the wrapper that Solid disposed the component owner.
	 *
	 * Returns true when the wrapper will keep the Motion state alive until exit completion.
	 */
	retainOnOwnerDispose?: (id: symbol) => boolean;

	/**
	 * Report that one registered motion descendant completed exit.
	 */
	onExitComplete?: (id: symbol) => void;
}

/**
 * Holds presence data for motion descendants.
 *
 * `AnimatePresence` and `PresenceChild` both provide this context today. Keeping the
 * shared contract here lets the retained-parent layer evolve without changing how motion
 * components read presence.
 */
export const PresenceContext = solid1Adapter.createContext<PresenceContextValue>();

/**
	 * Read the nearest presence wrapper through the active Solid adapter.
 *
	 * Keeping this helper small makes the adapter seam explicit at the call site while
 * still centralizing the actual context object in one module.
 */
export function usePresenceContext(
	adapter: SolidMotionAdapter = solid1Adapter,
): PresenceContextValue | undefined {
	return adapter.useContext(PresenceContext);
}

/**
 * Re-export the provider as a small internal convenience for demos and future presence
 * primitives.
 */
export const PresenceProvider = PresenceContext.Provider;
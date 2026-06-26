import type { ParentComponent, ParentProps } from "solid-js";

import { solid1Adapter } from "../adapter/solid1.ts";
import { resolveMaybeAccessor } from "../motion/resolve-motion-prop.ts";

import {
	PresenceProvider,
	usePresenceContext,
} from "./presence-context.tsx";

import type { SolidMotionAdapter } from "../adapter/types.ts";
import type { MaybeAccessor } from "../motion/resolve-motion-prop.ts";
import type { PresenceContextValue, PresenceMotionHandle } from "./presence-context.tsx";

/**
 * Props for one retained presence record.
 *
 * `PresenceChild` is the aggregation wrapper between many exiting motion descendants and
 * one parent completion callback. A retained parent such as `AnimatePresence` can render
 * one `PresenceChild` per keyed record and wait until every registered descendant reports
 * exit completion.
 *
 * In this file, a "wrapper" just means the local provider + bookkeeping component that answers
 * three questions for the subtree below it:
 *
 * 1. is this subtree still present according to the parent?
 * 2. who should collect descendant exit completion?
 * 3. when is the subtree finally allowed to disappear?
 */
export interface PresenceChildOptions {
	/**
	 * Optional externally owned exit controller for this retained wrapper.
	 *
	 * `PresenceChild` normally creates its own controller, which is the right default for ordinary
	 * retained subtrees. List-shaped retained parents can pass an existing controller when the record
	 * lifetime is already tracked elsewhere and this component should only provide the local presence
	 * context plus the child-resolution owner.
	 */
	exitController?: PresenceExitController | undefined;

	/**
	 * Whether the retained record is still present according to the parent.
	 *
	 * When omitted, `PresenceChild` falls back to the nearest inherited presence context.
	 */
	isPresent?: MaybeAccessor<boolean>;

	/**
	 * Optional flag that suppresses entry animations for descendants.
	 *
	 * When omitted, `PresenceChild` keeps the nearest inherited presence default.
	 */
	initial?: boolean | undefined;

	/**
	 * Optional custom payload inherited by descendant variant resolution.
	 *
	 * When omitted, `PresenceChild` reuses the nearest inherited presence payload.
	 */
	custom?: unknown;

	/**
	 * Called once all registered descendants have completed the current exit cycle.
	 */
	onExitComplete?: VoidFunction;

	/**
	 * Optional lazy child resolver.
	 *
	 * This exists for retained-list use cases where the parent wants the subtree to be resolved under
	 * this `PresenceChild` provider owner instead of resolving it earlier in some broader list owner.
	 * When omitted, `PresenceChild` renders its normal `children` prop unchanged.
	 */
	resolveChildren?: (() => ParentProps["children"]) | undefined;
}

/**
 * Props for one retained presence record.
 *
 * Solid already models child-bearing components with `ParentProps`, so this type only
 * declares the presence-specific fields and lets Solid provide the `children` contract.
 */
export type PresenceChildProps = ParentProps<PresenceChildOptions>;

/**
 * Resolve `PresenceChild` content under the local provider owner.
 *
 * This tiny helper exists to move child resolution one owner layer deeper. When callers pass a
 * lazy child resolver, evaluating it here means descendant motion components can observe the local
 * `PresenceChild` context instead of the wider owner that produced the retained list.
 *
 * "Owner" is Solid's internal notion of which subtree currently owns context lookup and cleanup.
 * For this feature, the practical reading is simpler: whichever owner resolves the child decides
 * which presence wrapper that child sees and which cleanup chain it joins.
 */
function PresenceChildContent(props: {
	/**
	 * Local adapter used for Solid child normalization.
	 */
	adapter: SolidMotionAdapter;

	/**
	 * Ordinary eager child payload from the caller.
	 */
	children: ParentProps["children"];

	/**
	 * Optional deferred child resolver.
	 */
	resolveChildren?: (() => ParentProps["children"]) | undefined;
}): ParentProps["children"] {
	const resolvedChildren = props.adapter.children(() => {
		return props.resolveChildren ? props.resolveChildren() : props.children;
	});

	return resolvedChildren();
}

/**
 * Internal controller for one retained child's exit bookkeeping.
 *
 * `AnimatePresence` only wants one completion signal per retained slot, but a single
 * slot can contain many motion descendants that each start and finish exit at different
 * times. This controller collapses that fan-out back into one retained lifetime that the
 * parent wrapper can wait on.
 *
 * A "lifetime" here means one contiguous present-or-exiting ownership period for one
 * retained wrapper. If a parent keeps the same `PresenceChild` instance and flips it back
 * to present, `reset()` starts a fresh lifetime on that same wrapper. If the parent creates
 * a brand new `PresenceChild`, that is a brand new lifetime with a brand new controller.
 *
 * Read "lifetime" as the full span from "this subtree is currently present" through any retained
 * exit work until the wrapper finally lets the subtree go.
 */
export interface PresenceExitController {
	/**
	 * Add one motion descendant to the current retained slot.
	 *
	 * The returned disposer lets descendants unregister when they unmount without forcing
	 * the parent wrapper to know whether that happened because of normal removal, owner
	 * disposal, or a later re-entry.
	 */
	register(handle: PresenceMotionHandle): VoidFunction;

	/**
	 * Mark that Solid already disposed the descendant owner.
	 *
	 * Returning `true` tells the descendant to keep its Motion-owned state alive because the
	 * retained parent still needs that state to finish the exit outside the disposed owner.
	 */
	retainOnOwnerDispose(id: symbol): boolean;

	/**
	 * Report that one descendant finished its exit animation.
	 */
	reportExitComplete(id: symbol): void;

	/**
	 * Start the current retained exit cycle.
	 */
	startExit(): void;

	/**
	 * Clear completion state when the retained wrapper becomes present again.
	 *
	 * This is the "same wrapper, new lifetime" path. Parents use it when they keep the current
	 * `PresenceChild` instance alive and want to forget the previous exit cycle before starting a
	 * fresh present lifetime.
	 */
	reset(): void;
	
	/**
	 * Fully release every registered descendant when the retained slot is no longer needed.
	 */
	dispose(): void;
}

/**
 * Create the local exit bookkeeping for one retained presence record.
 *
 * The retained child needs one small state machine:
 *
 * ```text
 * present ─► exiting ─► completed
 *            │    │
 *            │    └─ every registered descendant finished
 *            └────── no descendants registered for exit
 * ```
 *
 * Descendants opt into the current exit cycle by registering a `PresenceMotionHandle`.
 * Solid may dispose those descendants before Motion finishes animating, so this controller
 * also tracks which handles must stay alive until the retained parent declares the cycle done.
 *
 * The important lifetime rule is that this controller does not try to merge two retained
	 * lifetimes together. Either the same wrapper calls `reset()` and starts over, or the parent
 * creates a fresh controller for a fresh retained record.
 */
export function createPresenceExitController(onExitComplete: VoidFunction): PresenceExitController {
	const registeredChildren = new Map<symbol, PresenceMotionHandle>();
	const completedChildren = new Set<symbol>();
	const ownerDisposedChildren = new Set<symbol>();

	let hasStartedCurrentExit = false;
	let hasCompletedCurrentExit = false;

	function disposeOwnerDisposedChildren(): void {
		// Once the parent wrapper declares the retained slot finished, any descendants whose
		// Solid owners already disappeared can finally release their Motion state as well.
		for (const id of ownerDisposedChildren) {
			const handle = registeredChildren.get(id);

			handle?.dispose();
			registeredChildren.delete(id);
			completedChildren.delete(id);
		}

		ownerDisposedChildren.clear();
	}

	function finishExit(): void {
		// The controller can reach completion from several paths: no descendants were registered,
		// every descendant reported completion, or unregistering the last descendant emptied the set.
		// Guarding here keeps the parent completion callback single-fire across all of them.
		if (hasCompletedCurrentExit) return;

		hasCompletedCurrentExit = true;
		onExitComplete();
		disposeOwnerDisposedChildren();
	}

	function maybeCompleteExit(): void {
		// Exit completion is only meaningful after the retained slot has actually entered an exit
		// cycle. Before that, registration churn should not flush the parent record.
		if (!hasStartedCurrentExit) return;
		if (registeredChildren.size === 0) {
			// A retained slot with no exit-aware descendants should complete immediately so the
			// parent wrapper does not wait on bookkeeping that never opted in.
			finishExit();
			return;
		}

		if (registeredChildren.size === completedChildren.size) {
			finishExit();
		}
	}

	return {
		register(handle: PresenceMotionHandle): VoidFunction {
			// Re-registration can happen across retained renders or owner recreation. Treat the new
			// handle as authoritative and clear any stale completion/retention markers from older cycles.
			registeredChildren.set(handle.id, handle);
			completedChildren.delete(handle.id);
			ownerDisposedChildren.delete(handle.id);
			hasCompletedCurrentExit = false;

			return () => {
				registeredChildren.delete(handle.id);
				completedChildren.delete(handle.id);
				ownerDisposedChildren.delete(handle.id);
				// Unregistering the last outstanding descendant can be the final signal that lets the
				// retained slot complete, especially when a child disappears without needing exit work.
				maybeCompleteExit();
			};
		},
		retainOnOwnerDispose(id: symbol): boolean {
			if (!registeredChildren.has(id)) return false;

			ownerDisposedChildren.add(id);

			// The retained parent, not the disposed component owner, now owns the remainder of the exit.
			return true;
		},
		reportExitComplete(id: symbol): void {
			if (!registeredChildren.has(id)) return;

			completedChildren.add(id);
			maybeCompleteExit();
		},
		startExit(): void {
			if (hasStartedCurrentExit) return;

			hasStartedCurrentExit = true;
			hasCompletedCurrentExit = false;
			completedChildren.clear();

			// Every registered descendant gets the same exit edge. Individual animations may
			// finish later, but they all become "exiting" together when the retained slot disappears.
			for (const handle of registeredChildren.values()) {
				handle.startExit();
			}

			maybeCompleteExit();
		},
		reset(): void {
			// Becoming present again starts a fresh retained lifetime for this retained slot.
			disposeOwnerDisposedChildren();
			hasStartedCurrentExit = false;
			hasCompletedCurrentExit = false;
			completedChildren.clear();
		},
		dispose(): void {
			for (const handle of registeredChildren.values()) {
				handle.dispose();
			}

			registeredChildren.clear();
			completedChildren.clear();
			ownerDisposedChildren.clear();
		},
	};
}

/**
 * Aggregate descendant exit completion into one retained-child completion signal.
 *
 * The important distinction is that this component does not animate anything itself. It
 * only keeps count of which descendants said they participate in the current exit cycle
 * and which of those descendants have finished. That gives a future `AnimatePresence`
 * implementation one stable callback per retained child record instead of forcing it to
 * understand every nested motion node directly.
 *
 * `PresenceChild` owns exactly one retained wrapper lifetime at a time. Parents can either:
 *
 * 1. keep this component mounted and call it present again, which starts a fresh lifetime on the
	 *    same wrapper via `reset()`
 * 2. create a brand new `PresenceChild`, which starts a fresh lifetime with a fresh controller
 */
export const PresenceChild: ParentComponent<PresenceChildOptions> = (
	props: PresenceChildProps,
	adapter: SolidMotionAdapter = solid1Adapter,
) => {
	const parentPresence = usePresenceContext(adapter);
	const currentIsPresent = () => props.isPresent ?? parentPresence?.isPresent ?? true;
	const currentInitial = () => props.initial ?? parentPresence?.initial;
	const currentCustom = () => props.custom ?? parentPresence?.custom;
	const childId = Symbol("presence-child");
	const exitController = props.exitController ?? createPresenceExitController(() => {
		props.onExitComplete?.();
		parentPresence?.onExitComplete?.(childId);
	});

	const unregisterFromParent = props.exitController
		? undefined
		: parentPresence?.register?.({
			id: childId,
			startExit() {
				exitController.startExit();
			},
			dispose() {
				exitController.dispose();
			},
		});

	const contextValue: PresenceContextValue = {
		get isPresent() {
			return currentIsPresent();
		},
		get initial() {
			return currentInitial();
		},
		get custom() {
			return currentCustom();
		},
		register(handle: PresenceMotionHandle): VoidFunction {
			return exitController.register(handle);
		},
		retainOnOwnerDispose(id: symbol): boolean {
			return exitController.retainOnOwnerDispose(id);
		},
		onExitComplete(id: symbol): void {
			exitController.reportExitComplete(id);
		},
	};

	adapter.createTrackedEffect(() => {
		// This effect is the bridge between the parent retained slot and the descendant exit graph.
		// `AnimatePresence` flips one parent-owned "is this slot still present?" flag, and this wrapper
		// turns that single edge into the descendant-level exit cycle managed by `register()`.
		if (resolveMaybeAccessor(currentIsPresent())) {
			// A record becoming present again starts a new retained cycle. Completed descendant state
			// from the previous exit must not leak into the next one.
			exitController.reset();
			return;
		}

		exitController.startExit();
	});

	adapter.onDispose(() => {
		unregisterFromParent?.();
		if (!props.exitController) {
			exitController.dispose();
		}
	});

	return (
		<PresenceProvider value={contextValue}>
			{props.resolveChildren
				? (
					<PresenceChildContent
						adapter={adapter}
						children={props.children}
						resolveChildren={props.resolveChildren}
					/>
				)
				: props.children}
		</PresenceProvider>
	);
};
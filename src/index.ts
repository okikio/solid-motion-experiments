/**
 * Public package surface for the Solid Motion prototype.
 *
 * Re-exporting through one barrel keeps consumer imports stable while the internal module layout
 * continues to change during Milestone 0.
 */
export { motion } from "./component/motion.ts";
export { createMotionComponent } from "./component/create-motion-component.tsx";
export type {
	MotionComponent,
	MotionComponentProps,
	MotionCreateOptions,
	MotionLocalProps,
	MotionNamespace,
} from "./component/motion-component-types.ts";

export { solid1Adapter } from "./adapter/solid1.ts";
export type { SolidMotionAdapter } from "./adapter/types.ts";

export {
	AnimatePresence,
	AnimatePresence as Presence,
} from "./presence/animate-presence.tsx";
export { PresenceChild } from "./presence/presence-child.tsx";
export {
	PresenceContext,
	PresenceProvider,
	usePresenceContext,
} from "./presence/presence-context.tsx";
export type {
	AnimatePresenceMode,
	AnimatePresenceProps,
} from "./presence/animate-presence.tsx";
export type { PresenceChildProps } from "./presence/presence-child.tsx";
export type {
	PresenceContextValue,
} from "./presence/presence-context.tsx";

export { resolveMaybeAccessor } from "./motion/resolve-motion-prop.ts";
export type { MaybeAccessor } from "./motion/resolve-motion-prop.ts";

export { MOTION_PROP_KEYS, splitMotionProps } from "./motion/split-motion-props.ts";
export type { MotionProps } from "./motion/split-motion-props.ts";

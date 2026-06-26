import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("motion-dom", () => import("../test/motion-dom-mock.ts"));

import { createMotionState } from "./create-motion-state.ts";

function createBox(): HTMLElement {
	return document.createElement("div");
}

function rect(left: number, top: number, width: number, height: number): DOMRect {
	return {
		left,
		top,
		width,
		height,
		x: left,
		y: top,
		right: left + width,
		bottom: top + height,
		toJSON: () => ({}),
	} as DOMRect;
}

afterEach(() => {
	vi.useRealTimers();
});

describe("createMotionState", () => {
	it("mounts a DOM renderer and applies the active animate target", () => {
		const element = createBox();
		const state = createMotionState();

		state.updateOptions({
			style: { opacity: 0.2 },
			animate: { opacity: 1 },
			transition: { duration: 0 },
		});
		state.mount(element);

		expect(state.isMounted).toBe(true);
		expect(state.activeTarget).toBe("animate");
		expect(element.style.opacity).toBe("1");
	});

	it("promotes higher-priority lanes over animate", () => {
		const element = createBox();
		const state = createMotionState();

		state.updateOptions({
			animate: { opacity: 0.4 },
			whileHover: { opacity: 0.6 },
			whileTap: { opacity: 0.8 },
			exit: { opacity: 0 },
			transition: { duration: 0 },
		});
		state.mount(element);

		expect(state.activeTarget).toBe("animate");
		expect(element.style.opacity).toBe("0.4");

		state.setActive("whileHover", true);
		expect(state.activeTarget).toBe("whileHover");
		expect(element.style.opacity).toBe("0.6");

		state.setActive("whileTap", true);
		expect(state.activeTarget).toBe("whileTap");
		expect(element.style.opacity).toBe("0.8");

		state.setIsPresent(false);
		expect(state.activeTarget).toBe("exit");
		expect(element.style.opacity).toBe("0");
	});

	it("notifies exit completion after the exit target settles", async () => {
		vi.useFakeTimers();
		const element = createBox();
		const state = createMotionState();
		const onExitComplete = vi.fn();

		state.onExitComplete(onExitComplete);
		state.updateOptions({
			animate: { opacity: 1 },
			exit: { opacity: 0 },
			transition: { duration: 0.1 },
		});
		state.mount(element);
		state.setIsPresent(false);

		expect(onExitComplete).not.toHaveBeenCalled();
		vi.runAllTimers();
		await Promise.resolve();
		expect(onExitComplete).toHaveBeenCalledTimes(1);
	});

	it("uses layoutDependency to trigger the Milestone 0 FLIP layout probe", () => {
		const element = createBox();
		const state = createMotionState();
		const onLayoutAnimationStart = vi.fn();
		const onLayoutAnimationComplete = vi.fn();
		let currentRect = rect(0, 0, 100, 50);

		vi.spyOn(element, "getBoundingClientRect").mockImplementation(() => currentRect);

		state.updateOptions({
			layout: true,
			layoutDependency: 0,
			animate: { opacity: 1 },
			transition: { duration: 0 },
			onLayoutAnimationStart,
			onLayoutAnimationComplete,
		});
		state.mount(element);

		currentRect = rect(24, 12, 50, 100);
		state.updateOptions({
			layout: true,
			layoutDependency: 1,
			animate: { opacity: 1 },
			transition: { duration: 0 },
			onLayoutAnimationStart,
			onLayoutAnimationComplete,
		});

		expect(onLayoutAnimationStart).toHaveBeenCalledTimes(1);
		expect(onLayoutAnimationComplete).toHaveBeenCalledTimes(1);
	});
});

import { createSignal, onCleanup, onMount, type Component } from "solid-js";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PresenceChild } from "./presence-child.tsx";
import { usePresenceContext, type PresenceMotionHandle } from "./presence-context.tsx";

function createRoot() {
	const root = document.createElement("div");
	document.body.append(root);
	return root;
}

async function flushEffects() {
	await Promise.resolve();
	await Promise.resolve();
}

afterEach(() => {
	document.body.textContent = "";
});

describe("PresenceChild", () => {
	it("completes immediately when no descendants register for exit", async () => {
		const root = createRoot();
		const [present, setPresent] = createSignal(true);
		const onExitComplete = vi.fn();
		const dispose = render(
			() => (
				<PresenceChild isPresent={present} onExitComplete={onExitComplete}>
					<div />
				</PresenceChild>
			),
			root,
		);

		await flushEffects();
		setPresent(false);
		await flushEffects();

		expect(onExitComplete).toHaveBeenCalledTimes(1);
		dispose();
	});

	it("waits for all registered descendants to report exit completion", async () => {
		const root = createRoot();
		const [present, setPresent] = createSignal(true);
		const onExitComplete = vi.fn();
		const startExitA = vi.fn();
		const startExitB = vi.fn();
		let handleAComplete: (() => void) | undefined;
		let handleBComplete: (() => void) | undefined;

		const RegisteringChild: Component<{
			id: symbol;
			startExit: () => void;
			onReady: (complete: () => void) => void;
		}> = (props) => {
			const context = usePresenceContext();

			onMount(() => {
				const handle: PresenceMotionHandle = {
					id: props.id,
					startExit: props.startExit,
					dispose: vi.fn(),
				};
				const unregister = context?.register?.(handle);
				props.onReady(() => context?.onExitComplete?.(props.id));
				onCleanup(() => unregister?.());
			});

			return <div />;
		};

		const dispose = render(
			() => (
				<PresenceChild isPresent={present} onExitComplete={onExitComplete}>
					<RegisteringChild
						id={Symbol.for("a")}
						startExit={startExitA}
						onReady={(complete) => {
							handleAComplete = complete;
						}}
					/>
					<RegisteringChild
						id={Symbol.for("b")}
						startExit={startExitB}
						onReady={(complete) => {
							handleBComplete = complete;
						}}
					/>
				</PresenceChild>
			),
			root,
		);

		await flushEffects();
		setPresent(false);
		await flushEffects();

		expect(startExitA).toHaveBeenCalledTimes(1);
		expect(startExitB).toHaveBeenCalledTimes(1);
		expect(onExitComplete).not.toHaveBeenCalled();

		handleAComplete?.();
		expect(onExitComplete).not.toHaveBeenCalled();

		handleBComplete?.();
		expect(onExitComplete).toHaveBeenCalledTimes(1);

		dispose();
	});
});

import { Title } from "@solidjs/meta";
import { For, Show, createMemo, createSignal } from "solid-js";

import { AnimatePresence, PresenceChild, motion } from "../../../src/index.ts";

const RELAY_SCENES = [
	{ id: "aurora", title: "Aurora relay", copy: "Wait mode keeps this scene resident until its exit lane has settled.", className: "scene-card scene-card--aurora", initialY: -12, exitY: 16 },
	{ id: "ember", title: "Ember relay", copy: "The next scene waits offstage until the current record is safe to replace.", className: "scene-card scene-card--ember", initialY: 12, exitY: -16 },
	{ id: "tide", title: "Tide relay", copy: "A third scene keeps the slot under sustained replacement pressure instead of a one-off swap.", className: "scene-card scene-card--tide", initialY: 0, exitY: 22 },
] as const;

const EXIT_STORM_SEGMENTS = [
	{ id: "north", label: "north lane", className: "storm-node storm-node--north", initialX: -48, initialY: -14, initialRotate: -4, exitX: -120, exitY: -24, rotate: -5 },
	{ id: "signal", label: "signal core", className: "storm-node storm-node--signal", initialX: 0, initialY: -28, initialRotate: 0, exitX: 0, exitY: -64, rotate: 0 },
	{ id: "south", label: "south lane", className: "storm-node storm-node--south", initialX: 48, initialY: 14, initialRotate: 4, exitX: 120, exitY: 24, rotate: 5 },
	{ id: "echo", label: "echo rail", className: "storm-node storm-node--echo", initialX: -32, initialY: 26, initialRotate: -6, exitX: -72, exitY: 44, rotate: -8 },
	{ id: "flare", label: "flare rail", className: "storm-node storm-node--flare", initialX: 32, initialY: -26, initialRotate: 6, exitX: 72, exitY: -44, rotate: 8 },
] as const;

const WORKFLOW_STAGES = [
	{ id: "intake", title: "Intake vault", copy: "Signals enter the retained shell here before the workflow routes them deeper into the stack.", shellClass: "workflow-stage workflow-stage--cyan", initialX: 58, initialY: -12, exitX: -76, exitY: 18 },
	{ id: "verify", title: "Verification lane", copy: "The middle stage stays isolated inside its own wait-mode slot so validation can exit before approval enters.", shellClass: "workflow-stage workflow-stage--violet", initialX: 62, initialY: 0, exitX: -72, exitY: -12 },
	{ id: "release", title: "Release deck", copy: "The last stage proves the nested slot can keep sequencing after the parent shell has already mounted and stabilized.", shellClass: "workflow-stage workflow-stage--amber", initialX: 54, initialY: 14, exitX: -70, exitY: 16 },
] as const;

const ALERT_STATES = [
	{ id: "watch", title: "Watch lane", copy: "Inner alerts can rotate independently while the outer shell remains present.", className: "workflow-alert workflow-alert--sky", initialY: -18, exitY: 16 },
	{ id: "contain", title: "Contain lane", copy: "The inner boundary keeps one alert resident until the next banner is safe to admit.", className: "workflow-alert workflow-alert--rose", initialY: 16, exitY: -14 },
	{ id: "stabilize", title: "Stabilize lane", copy: "This is still one direct-child slot, but it is nested inside a second retained presence shell.", className: "workflow-alert workflow-alert--mint", initialY: -10, exitY: 18 },
] as const;

const FOR_QUEUE_LANES = [
	{ id: "capture", title: "Capture rail", copy: "This keyed For child should stay visible until its own exit lane settles.", className: "for-presence-card for-presence-card--capture", initialX: -24, initialY: -10, exitX: -82, exitY: 12, rotate: -4 },
	{ id: "review", title: "Review rail", copy: "Siblings should remain present while a removed For item exits inside the same boundary.", className: "for-presence-card for-presence-card--review", initialX: 0, initialY: 18, exitX: 0, exitY: -58, rotate: 0 },
	{ id: "ship", title: "Ship rail", copy: "The demo keeps the real shape: AnimatePresence owns the For list directly.", className: "for-presence-card for-presence-card--ship", initialX: 24, initialY: -10, exitX: 82, exitY: 12, rotate: 4 },
] as const;

/**
 * Smallest manual retained-exit probe on the page.
 *
 * This keeps the orchestration fully local so the route can show the contract that
 * `PresenceChild` exposes without involving `AnimatePresence` at all.
 */
function PresenceExitDemo() {
	const [isMounted, setIsMounted] = createSignal(true);
	const [isPresent, setIsPresent] = createSignal(true);
	const [completedCycles, setCompletedCycles] = createSignal(0);

	function resetCard(): void {
		setIsMounted(true);
		setIsPresent(true);
	}

	function handleToggle(): void {
		if (!isMounted()) {
			resetCard();
			return;
		}

		if (isPresent()) {
			setIsPresent(false);
			return;
		}

		resetCard();
	}

	return (
		<article class="panel presence-demo presence-demo--peach">
			<div class="presence-demo__header">
				<div>
					<h2>Manual retained exit</h2>
					<p>
						The subtree stays mounted while Motion resolves the exit lane, then the demo removes
						it in <code>onExitComplete</code>.
					</p>
				</div>
				<span class="status-pill">
					{isMounted() ? (isPresent() ? "present" : "exiting") : "removed"}
				</span>
			</div>

			<div class="controls">
				<button type="button" onClick={handleToggle}>
					{isMounted() ? (isPresent() ? "Start exit" : "Re-open") : "Mount again"}
				</button>
				<button type="button" onClick={resetCard}>
					Reset
				</button>
			</div>

			<p class="presence-meta">Completed exits: {completedCycles()}</p>

			<div class="presence-demo__body">
				{isMounted() && (
					<PresenceChild
						isPresent={isPresent}
						onExitComplete={() => {
							setCompletedCycles((count) => count + 1);
							setIsMounted(false);
							setIsPresent(true);
						}}
					>
						<motion.article
							class="presence-card"
							style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
							animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
							exit={{ opacity: 0, x: 120, y: -10, rotate: 5 }}
						>
							<strong>Retained child</strong>
							<span>Logical removal drives the exit lane before unmount.</span>
						</motion.article>
					</PresenceChild>
				)}
			</div>
		</article>
	);
}

/**
 * Demonstrates that one retained boundary waits for every registered descendant.
 *
 * The interesting behavior here is not the individual chip exits. It is the aggregation rule:
 * the parent should not release until both descendants have reported completion.
 */
function PresenceAggregationDemo() {
	const [isMounted, setIsMounted] = createSignal(true);
	const [isPresent, setIsPresent] = createSignal(true);
	const [completedCycles, setCompletedCycles] = createSignal(0);
	const [lastEvent, setLastEvent] = createSignal("Waiting for the next exit cycle.");

	function armChildren(): void {
		setIsMounted(true);
		setIsPresent(true);
		setLastEvent("Children are present and ready.");
	}

	function toggleChildren(): void {
		if (!isMounted()) {
			armChildren();
			return;
		}

		if (isPresent()) {
			setLastEvent("Exit started. Waiting for both descendants to finish.");
			setIsPresent(false);
			return;
		}

		armChildren();
	}

	return (
		<article class="panel presence-demo presence-demo--sky">
			<div class="presence-demo__header">
				<div>
					<h2>Nested exit aggregation</h2>
					<p>
						One <code>PresenceChild</code> waits until every motion descendant with an exit target
						finishes before it reports completion.
					</p>
				</div>
				<span class="status-pill status-pill--dark">cycles {completedCycles()}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={toggleChildren}>
					{isMounted() ? (isPresent() ? "Exit descendants" : "Restore descendants") : "Mount descendants"}
				</button>
				<button type="button" onClick={armChildren}>
					Reset
				</button>
			</div>

			<p class="presence-meta">{lastEvent()}</p>

			<div class="presence-demo__body presence-demo__body--cluster">
				{isMounted() && (
					<PresenceChild
						isPresent={isPresent}
						onExitComplete={() => {
							setCompletedCycles((count) => count + 1);
							setLastEvent("All registered descendants completed exit.");
							setIsMounted(false);
							setIsPresent(true);
						}}
					>
						<div class="presence-chip-row">
							<motion.div
								class="presence-chip presence-chip--left"
								style={{ opacity: 1, x: 0, y: 0 }}
								animate={{ opacity: 1, x: 0, y: 0 }}
								exit={{ opacity: 0, x: -96, y: -18 }}
							>
								left chip
							</motion.div>
							<motion.div
								class="presence-chip presence-chip--right"
								style={{ opacity: 1, x: 0, y: 0 }}
								animate={{ opacity: 1, x: 0, y: 0 }}
								exit={{ opacity: 0, x: 96, y: 18 }}
							>
								right chip
							</motion.div>
						</div>
					</PresenceChild>
				)}
			</div>
		</article>
	);
}

/**
 * Single-slot `AnimatePresence` probe.
 *
 * This route-level demo exists to show the higher-level retained boundary after the manual
 * `PresenceChild` examples above have already established the lower-level contract.
 */
function AnimatePresenceDemo() {
	const [isVisible, setIsVisible] = createSignal(true);

	return (
		<article class="panel presence-demo presence-demo--peach">
			<div class="presence-demo__header">
				<div>
					<h2>Single-slot AnimatePresence</h2>
					<p>
						The boundary now owns one retained child record and removes it only after descendant
						exit completion reports back through the presence tree.
					</p>
				</div>
				<span class="status-pill">{isVisible() ? "visible" : "exit"}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={() => setIsVisible((value) => !value)}>
					Toggle retained child
				</button>
			</div>

			<div class="presence-demo__body">
				<AnimatePresence initial={false} mode="wait" custom={64}>
					{isVisible() && (
						<motion.article
							class="presence-card"
							initial={{ opacity: 0, x: 48, y: 12, rotate: 2 }}
							style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
							animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
							exit={{ opacity: 0, x: -72, y: -12, rotate: -4 }}
						>
							<strong>Retained by AnimatePresence</strong>
							<span>
								The boundary owns the bookkeeping instead of asking the demo to keep the subtree
								alive manually.
							</span>
						</motion.article>
					)}
				</AnimatePresence>
			</div>
		</article>
	);
}

function AuroraSceneCard() {
	return (
		<motion.article
			class="scene-card scene-card--aurora"
			initial={{ opacity: 0, x: 54, y: -12, rotate: 4 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -64, y: 16, rotate: -5 }}
		>
			<strong>Aurora relay</strong>
			<span>Wait mode keeps this scene resident until its exit lane has settled.</span>
		</motion.article>
	);
}

function EmberSceneCard() {
	return (
		<motion.article
			class="scene-card scene-card--ember"
			initial={{ opacity: 0, x: 54, y: 12, rotate: -4 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -64, y: -16, rotate: 5 }}
		>
			<strong>Ember relay</strong>
			<span>The next scene waits offstage until the current record is safe to replace.</span>
		</motion.article>
	);
}

function TideSceneCard() {
	return (
		<motion.article
			class="scene-card scene-card--tide"
			initial={{ opacity: 0, x: 54, y: 0, rotate: 4 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -64, y: 22, rotate: -5 }}
		>
			<strong>Tide relay</strong>
			<span>A third scene keeps the slot under sustained replacement pressure instead of a one-off swap.</span>
		</motion.article>
	);
	}

/**
 * Minimal wait-mode replacement probe.
 *
 * Two scenes are enough to show the key sequencing rule: the incoming child waits offstage
 * until the previous retained record finishes exit and clears the direct slot.
 */
function WaitModeSwapDemo() {
	const [scene, setScene] = createSignal<"aurora" | "ember">("aurora");

	return (
		<article class="panel presence-demo presence-demo--midnight">
			<div class="presence-demo__header">
				<div>
					<h2>Wait-mode scene swap</h2>
					<p>
						This is the prototype sequencing surface: one direct child record exits, then the next
						one enters after the retained slot clears.
					</p>
				</div>
				<span class="status-pill status-pill--dark">{scene()}</span>
			</div>

			<div class="controls">
				<button
					type="button"
					onClick={() => setScene((current) => current === "aurora" ? "ember" : "aurora")}
				>
					Swap scenes
				</button>
			</div>

			<div class="presence-demo__body">
				<AnimatePresence initial={false} mode="wait">
					{scene() === "aurora" ? <AuroraSceneCard /> : <EmberSceneCard />}
				</AnimatePresence>
			</div>
		</article>
	);
}

/**
 * Sustained wait-mode replacement probe.
 *
 * Rotating through three scenes stresses the same direct slot repeatedly so the route can show
 * that the retained-slot bookkeeping holds under continued replacement pressure, not just one swap.
 */
function RelayDeckDemo() {
	const [sceneIndex, setSceneIndex] = createSignal(0);
	const [completedDecks, setCompletedDecks] = createSignal(0);
	const currentScene = createMemo(() => RELAY_SCENES[sceneIndex()] ?? RELAY_SCENES[0]);

	return (
		<article class="panel presence-demo presence-demo--midnight">
			<div class="presence-demo__header">
				<div>
					<h2>Queued relay deck</h2>
					<p>
						This keeps the same direct slot under sustained wait-mode pressure by rotating through
						three scenes instead of a single back-and-forth swap.
					</p>
				</div>
				<span class="status-pill status-pill--dark">deck {completedDecks()}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={() => {
					setSceneIndex((current) => {
						const next = (current + 1) % RELAY_SCENES.length;
						if (next === 0) {
							setCompletedDecks((count) => count + 1);
						}
						return next;
					});
				}}>
					Advance scene deck
				</button>
			</div>

			<div class="presence-demo__body">
				<AnimatePresence initial={false} mode="wait" custom={currentScene().id}>
					{currentScene().id === "aurora"
						? <AuroraSceneCard />
						: currentScene().id === "ember"
							? <EmberSceneCard />
							: <TideSceneCard />}
				</AnimatePresence>
			</div>
		</article>
	);
}

function IntakeStageCard() {
	return (
		<motion.article
			class="workflow-stage workflow-stage--cyan"
			initial={{ opacity: 0, x: 58, y: -12, rotate: 4 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -76, y: 18, rotate: -5 }}
		>
			<strong>Intake vault</strong>
			<span>Signals enter the retained shell here before the workflow routes them deeper into the stack.</span>
		</motion.article>
	);
}

function VerifyStageCard() {
	return (
		<motion.article
			class="workflow-stage workflow-stage--violet"
			initial={{ opacity: 0, x: 62, y: 0, rotate: 4 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -72, y: -12, rotate: -5 }}
		>
			<strong>Verification lane</strong>
			<span>The middle stage stays isolated inside its own wait-mode slot so validation can exit before approval enters.</span>
		</motion.article>
	);
}

function ReleaseStageCard() {
	return (
		<motion.article
			class="workflow-stage workflow-stage--amber"
			initial={{ opacity: 0, x: 54, y: 14, rotate: 4 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -70, y: 16, rotate: -5 }}
		>
			<strong>Release deck</strong>
			<span>The last stage proves the nested slot can keep sequencing after the parent shell has already mounted and stabilized.</span>
		</motion.article>
	);
}

function IntakeStageBadge() {
	return <motion.span class="workflow-shell__badge workflow-shell__badge--cyan">intake lane</motion.span>;
}

function VerifyStageBadge() {
	return <motion.span class="workflow-shell__badge workflow-shell__badge--violet">verify lane</motion.span>;
}

function ReleaseStageBadge() {
	return <motion.span class="workflow-shell__badge workflow-shell__badge--amber">release lane</motion.span>;
}

function WatchAlertCard() {
	return (
		<motion.div
			class="workflow-alert workflow-alert--sky"
			initial={{ opacity: 0, x: 28, y: -18, rotate: 2 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -34, y: 16, rotate: -2 }}
		>
			<strong>Watch lane</strong>
			<span>Inner alerts can rotate independently while the outer shell remains present.</span>
		</motion.div>
	);
}

function ContainAlertCard() {
	return (
		<motion.div
			class="workflow-alert workflow-alert--rose"
			initial={{ opacity: 0, x: 28, y: 16, rotate: -2 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -34, y: -14, rotate: 2 }}
		>
			<strong>Contain lane</strong>
			<span>The inner boundary keeps one alert resident until the next banner is safe to admit.</span>
		</motion.div>
	);
}

function StabilizeAlertCard() {
	return (
		<motion.div
			class="workflow-alert workflow-alert--mint"
			initial={{ opacity: 0, x: 28, y: -10, rotate: 2 }}
			style={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
			exit={{ opacity: 0, x: -34, y: 18, rotate: -2 }}
		>
			<strong>Stabilize lane</strong>
			<span>This is still one direct-child slot, but it is nested inside a second retained presence shell.</span>
		</motion.div>
	);
}

function WatchAlertBadge() {
	return <motion.span class="workflow-shell__badge workflow-shell__badge--sky">watch rail</motion.span>;
}

function ContainAlertBadge() {
	return <motion.span class="workflow-shell__badge workflow-shell__badge--rose">contain rail</motion.span>;
}

function StabilizeAlertBadge() {
	return <motion.span class="workflow-shell__badge workflow-shell__badge--mint">stabilize rail</motion.span>;
}

/**
 * Nested wait-mode shell with an inner wait-mode stage track.
 *
 * This mirrors the documentation's slideshow and modal sequencing patterns, but keeps the repo
 * honest by using a single retained outer slot and a single retained inner slot instead of a list.
 */
function NestedWorkflowDemo() {
	const [stageIndex, setStageIndex] = createSignal(0);
	const currentStage = createMemo(() => WORKFLOW_STAGES[stageIndex()] ?? WORKFLOW_STAGES[0]);

	function resetWorkflow(): void {
		setStageIndex(0);
	}

	return (
		<article class="panel presence-demo presence-demo--storm">
			<div class="presence-demo__header">
				<div>
					<h2>Nested workflow shell</h2>
					<p>
						An outer retained shell can stay alive while an inner wait-mode stage slot keeps
						sequencing its own replacements. This is the first genuinely nested workflow on the route.
					</p>
				</div>
				<span class="status-pill status-pill--dark">{currentStage().id}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={() => setStageIndex((value) => (value + 1) % WORKFLOW_STAGES.length)}>
					Advance stage
				</button>
				<button type="button" onClick={resetWorkflow}>
					Reset workflow
				</button>
			</div>

			<div class="presence-demo__body presence-demo__body--cluster">
				<section class="workflow-shell">
					<div class="workflow-shell__header">
						<div>
							<strong>Operator shell</strong>
							<span>Stable retained workspace</span>
						</div>
						<AnimatePresence initial={false} mode="wait" custom={currentStage().id}>
							{currentStage().id === "intake"
								? <IntakeStageBadge />
								: currentStage().id === "verify"
									? <VerifyStageBadge />
									: <ReleaseStageBadge />}
						</AnimatePresence>
					</div>
					<p class="workflow-shell__summary">
						This version keeps the shell stable and pushes the nested pressure into two inner wait-mode lanes:
						a status badge and the active workflow card.
					</p>
					<AnimatePresence initial={false} mode="wait" custom={currentStage().id}>
						{currentStage().id === "intake"
							? <IntakeStageCard />
							: currentStage().id === "verify"
								? <VerifyStageCard />
								: <ReleaseStageCard />}
					</AnimatePresence>
				</section>
			</div>
		</article>
	);
}

/**
 * Nested retained shell with an independent inner alert track.
 *
 * The outer shell can disappear entirely, while the inner alert boundary still demonstrates
 * direct-child replacement rules whenever the shell is present.
 */
function NestedAlertDeckDemo() {
	const [alertIndex, setAlertIndex] = createSignal(0);
	const currentAlert = createMemo(() => ALERT_STATES[alertIndex()] ?? ALERT_STATES[0]);

	function resetDeck(): void {
		setAlertIndex(0);
	}

	return (
		<article class="panel presence-demo presence-demo--midnight">
			<div class="presence-demo__header">
				<div>
					<h2>Nested alert deck</h2>
					<p>
						This uses one outer retained shell and one inner alert slot so the page can stress
						independent nested sequencing without pretending keyed list presence already exists.
					</p>
				</div>
				<span class="status-pill status-pill--dark">{currentAlert().id}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={() => setAlertIndex((value) => (value + 1) % ALERT_STATES.length)}>
					Cycle alert
				</button>
				<button type="button" onClick={resetDeck}>
					Reset deck
				</button>
			</div>

			<div class="presence-demo__body presence-demo__body--cluster">
				<section class="workflow-shell workflow-shell--deep">
					<div class="workflow-shell__header">
						<div>
							<strong>Command deck</strong>
							<span>Stable retained workspace</span>
						</div>
						<AnimatePresence initial={false} mode="wait" custom={currentAlert().id}>
							{currentAlert().id === "watch"
								? <WatchAlertBadge />
								: currentAlert().id === "contain"
									? <ContainAlertBadge />
									: <StabilizeAlertBadge />}
						</AnimatePresence>
					</div>
					<div class="workflow-shell__body">
						<p>
							Each alert swap now stresses two nested wait-mode lanes inside one stable shell: the alert rail
							badge and the active command card.
						</p>
						<AnimatePresence initial={false} mode="wait" custom={currentAlert().id}>
							{currentAlert().id === "watch"
								? <WatchAlertCard />
								: currentAlert().id === "contain"
									? <ContainAlertCard />
									: <StabilizeAlertCard />}
						</AnimatePresence>
					</div>
				</section>
			</div>
		</article>
	);
}

/**
 * For-driven list probe for the real public shape.
 *
 * The important part is the nesting: `AnimatePresence` owns a Solid `<For />` directly,
 * so removing one item exercises keyed-list retention inside a single presence boundary.
 */
function ForPresenceListDemo() {
	const [lanes, setLanes] = createSignal([...FOR_QUEUE_LANES]);
	const [lastEvent, setLastEvent] = createSignal("All For lanes are present and ready.");

	function releaseNextLane(): void {
		const [lane] = lanes();

		if (!lane) {
			restoreLanes();
			return;
		}

		setLanes((current) => current.filter((entry) => entry !== lane));
		setLastEvent(`${lane.title} left the For source and should stay retained until exit completes.`);
	}

	function releaseAllLanes(): void {
		if (lanes().length === 0) {
			restoreLanes();
			return;
		}

		setLanes([]);
		setLastEvent("Every For child left the source list inside one AnimatePresence boundary.");
	}

	function restoreLanes(): void {
		setLanes([...FOR_QUEUE_LANES]);
		setLastEvent("All For lanes are present and ready.");
	}

	return (
		<article class="panel presence-demo presence-demo--sky presence-demo--for">
			<div class="presence-demo__header">
				<div>
					<h2>For lane presence</h2>
					<p>
						One <code>AnimatePresence</code> wraps the Solid <code>{"<For />"}</code> list so
						removing a keyed child exercises list retention inside the boundary.
					</p>
				</div>
				<span class="status-pill">{lanes().length} / {FOR_QUEUE_LANES.length}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={releaseNextLane}>
					Release next lane
				</button>
				<button type="button" onClick={releaseAllLanes}>
					Release all lanes
				</button>
				<button type="button" onClick={restoreLanes}>
					Restore lanes
				</button>
			</div>

			<p class="presence-meta">{lastEvent()}</p>

			<div class="presence-demo__body presence-demo__body--cluster">
				<div class="for-presence-board">
					<AnimatePresence initial={false} mode="sync" custom={lanes().length}>
						<For each={lanes()}>
							{(lane) => (
								<motion.article
									class={lane.className}
									presenceKey={lane.id}
									initial={{ opacity: 0, x: lane.initialX, y: lane.initialY, rotate: lane.rotate, scale: 0.92 }}
									style={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
									animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
									exit={{ opacity: 0, x: lane.exitX, y: lane.exitY, rotate: lane.rotate, scale: 0.82 }}
								>
									<strong>{lane.title}</strong>
									<span>{lane.copy}</span>
								</motion.article>
							)}
						</For>
					</AnimatePresence>
				</div>
			</div>
		</article>
	);
}

/**
 * Large descendant aggregation probe.
 *
 * This intentionally scales the descendant tree up so the completion signal is visibly tied to
 * "last descendant finished" rather than to the first exiting node.
 */
function ExitStormDemo() {
	const [isMounted, setIsMounted] = createSignal(true);
	const [isPresent, setIsPresent] = createSignal(true);
	const [stormCycles, setStormCycles] = createSignal(0);
	const [lastEvent, setLastEvent] = createSignal("All lanes are armed and waiting.");

	function armStorm(): void {
		setIsMounted(true);
		setIsPresent(true);
		setLastEvent("All lanes are armed and waiting.");
	}

	function triggerStorm(): void {
		if (!isMounted()) {
			armStorm();
			return;
		}

		if (isPresent()) {
			setLastEvent("Exit storm started. Waiting for every descendant lane to report completion.");
			setIsPresent(false);
			return;
		}

		armStorm();
	}

	return (
		<article class="panel presence-demo presence-demo--storm">
			<div class="presence-demo__header">
				<div>
					<h2>Exit storm chamber</h2>
					<p>
						This pushes one retained child through a larger descendant tree so completion only
						fires after the last motion lane settles.
					</p>
				</div>
				<span class="status-pill status-pill--dark">storms {stormCycles()}</span>
			</div>

			<div class="controls">
				<button type="button" onClick={triggerStorm}>
					{isMounted() ? (isPresent() ? "Trigger exit storm" : "Re-arm chamber") : "Mount chamber"}
				</button>
				<button type="button" onClick={armStorm}>
					Reset
				</button>
			</div>

			<p class="presence-meta">{lastEvent()}</p>

			<div class="presence-demo__body presence-demo__body--cluster">
				{isMounted() && (
					<PresenceChild
						isPresent={isPresent}
						onExitComplete={() => {
							setStormCycles((count) => count + 1);
							setLastEvent("The retained child released after the last descendant lane completed.");
							setIsMounted(false);
							setIsPresent(true);
						}}
					>
						<div class="storm-grid">
							<For each={EXIT_STORM_SEGMENTS}>
								{(segment) => (
									<motion.div
										class={segment.className}
										initial={{ opacity: 0, x: segment.initialX, y: segment.initialY, rotate: segment.initialRotate, scale: 0.74 }}
										style={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
										animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
										exit={{ opacity: 0, x: segment.exitX, y: segment.exitY, rotate: segment.rotate, scale: 0.82 }}
									>
										{segment.label}
									</motion.div>
								)}
							</For>
						</div>
					</PresenceChild>
				)}
			</div>
		</article>
	);
}

/**
 * Capability page for the retained-child presence prototype.
 *
 * This route keeps the current Milestone 0 boundary honest by demonstrating exactly the
 * retained-child and descendant-aggregation behavior that the repo documents today.
 */
export default function PresenceRoute() {
	return (
		<main class="demo-shell demo-page">
			<Title>Presence Demos</Title>
			<section class="hero hero--wide">
				<div class="eyebrow">Presence capability</div>
				<h1>Retained exit laboratory</h1>
				<p class="lede">
					The current prototype does not pretend to solve keyed-list presence yet. It proves the
					more local contract first: retained child ownership, descendant completion aggregation,
					and wait-mode sequencing for one direct child slot.
				</p>
			</section>

			<section class="presence-grid presence-grid--wide" aria-label="Presence capability demos">
				<PresenceExitDemo />
				<PresenceAggregationDemo />
				<AnimatePresenceDemo />
				<WaitModeSwapDemo />
				<RelayDeckDemo />
				<NestedWorkflowDemo />
				<NestedAlertDeckDemo />
				<ExitStormDemo />
				<ForPresenceListDemo />
			</section>
		</main>
	);
}
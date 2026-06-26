import { Title } from "@solidjs/meta";
import { For, createMemo, createSignal } from "solid-js";

import { motion } from "../../../src/index.ts";

type DemoItem = {
	id: string;
	label: string;
	hue: string;
};

const TABS = [
	{ id: "overview", label: "Overview", left: 0, width: 112 },
	{ id: "metrics", label: "Metrics", left: 126, width: 94 },
	{ id: "activity", label: "Activity", left: 234, width: 106 },
] as const;

const INITIAL_ITEMS: DemoItem[] = [
	{ id: "a", label: "Alpha", hue: "linear-gradient(145deg, rgba(14, 165, 233, 0.9), rgba(56, 189, 248, 0.7))" },
	{ id: "b", label: "Bravo", hue: "linear-gradient(145deg, rgba(16, 185, 129, 0.92), rgba(45, 212, 191, 0.7))" },
	{ id: "c", label: "Charlie", hue: "linear-gradient(145deg, rgba(249, 115, 22, 0.92), rgba(251, 191, 36, 0.72))" },
	{ id: "d", label: "Delta", hue: "linear-gradient(145deg, rgba(99, 102, 241, 0.94), rgba(129, 140, 248, 0.76))" },
] as const;

const STATIONS = [
	{ id: "north", label: "North rail", left: 24, top: 22, width: 110, height: 40 },
	{ id: "apex", label: "Apex bay", left: 172, top: 66, width: 146, height: 56 },
	{ id: "south", label: "South pier", left: 84, top: 164, width: 188, height: 48 },
] as const;

const MATRIX_FORMATIONS = [
	[
		{ id: "a", label: "Atlas", hue: "linear-gradient(145deg, rgba(14, 165, 233, 0.94), rgba(56, 189, 248, 0.72))", left: 24, top: 26, width: 110, height: 62 },
		{ id: "b", label: "Bloom", hue: "linear-gradient(145deg, rgba(45, 212, 191, 0.94), rgba(13, 148, 136, 0.72))", left: 156, top: 40, width: 152, height: 78 },
		{ id: "c", label: "Cinder", hue: "linear-gradient(145deg, rgba(251, 191, 36, 0.94), rgba(245, 158, 11, 0.78))", left: 86, top: 142, width: 120, height: 58 },
		{ id: "d", label: "Delta", hue: "linear-gradient(145deg, rgba(129, 140, 248, 0.94), rgba(79, 70, 229, 0.76))", left: 222, top: 162, width: 136, height: 82 },
	],
	[
		{ id: "a", label: "Atlas", hue: "linear-gradient(145deg, rgba(14, 165, 233, 0.94), rgba(56, 189, 248, 0.72))", left: 192, top: 20, width: 158, height: 62 },
		{ id: "b", label: "Bloom", hue: "linear-gradient(145deg, rgba(45, 212, 191, 0.94), rgba(13, 148, 136, 0.72))", left: 28, top: 54, width: 124, height: 96 },
		{ id: "c", label: "Cinder", hue: "linear-gradient(145deg, rgba(251, 191, 36, 0.94), rgba(245, 158, 11, 0.78))", left: 170, top: 112, width: 100, height: 54 },
		{ id: "d", label: "Delta", hue: "linear-gradient(145deg, rgba(129, 140, 248, 0.94), rgba(79, 70, 229, 0.76))", left: 88, top: 198, width: 196, height: 58 },
	],
	[
		{ id: "a", label: "Atlas", hue: "linear-gradient(145deg, rgba(14, 165, 233, 0.94), rgba(56, 189, 248, 0.72))", left: 34, top: 28, width: 92, height: 102 },
		{ id: "b", label: "Bloom", hue: "linear-gradient(145deg, rgba(45, 212, 191, 0.94), rgba(13, 148, 136, 0.72))", left: 150, top: 26, width: 208, height: 58 },
		{ id: "c", label: "Cinder", hue: "linear-gradient(145deg, rgba(251, 191, 36, 0.94), rgba(245, 158, 11, 0.78))", left: 148, top: 106, width: 96, height: 118 },
		{ id: "d", label: "Delta", hue: "linear-gradient(145deg, rgba(129, 140, 248, 0.94), rgba(79, 70, 229, 0.76))", left: 268, top: 124, width: 90, height: 96 },
	],
] as const;

const STACK_PANELS = [
	{ id: "core", label: "Core relay", color: "linear-gradient(145deg, rgba(6, 182, 212, 0.92), rgba(14, 116, 144, 0.76))" },
	{ id: "sync", label: "Sync ledger", color: "linear-gradient(145deg, rgba(249, 115, 22, 0.92), rgba(190, 24, 93, 0.74))" },
	{ id: "echo", label: "Echo deck", color: "linear-gradient(145deg, rgba(129, 140, 248, 0.94), rgba(79, 70, 229, 0.76))" },
] as const;

/**
 * Rotate one list left without remounting entries.
 *
 * The layout probes use reorder helpers instead of creating fresh items so the runtime is tested
 * against committed geometry changes on stable nodes, which is the behavior layout animation needs.
 */
function rotateLeft<T>(items: readonly T[]): T[] {
	if (items.length < 2) {
		return [...items];
	}

	const [first, ...rest] = items;

	if (first === undefined) {
		return rest;
	}

	return [...rest, first];
}

/**
 * Reverse the current list while preserving item identity.
 */
function reverseItems<T>(items: readonly T[]): T[] {
	return [...items].reverse();
}

/**
 * Smallest single-node layout probe on the gallery page.
 *
 * The underline stays mounted while only its committed box changes, which makes it the clearest
 * local proof that `layoutDependency` is bridging previous and next measurements correctly.
 */
function LayoutTabsProbe() {
	const [activeTab, setActiveTab] = createSignal<(typeof TABS)[number]["id"]>("overview");
	const activeLayout = createMemo(() => {
		return TABS.find((tab) => tab.id === activeTab()) ?? TABS[0];
	});

	return (
		<article class="panel layout-probe layout-probe--amber">
			<div class="layout-probe__header">
				<div>
					<h2>Underline bridge</h2>
					<p>
						One underline node stays mounted while its measured box changes. Motion should bridge
						from the old layout box into the new committed box.
					</p>
				</div>
				<span class="status-pill">{activeLayout().label}</span>
			</div>

			<div class="layout-tabs" role="tablist" aria-label="Layout tabs demo">
				<For each={TABS}>
					{(tab) => (
						<button
							type="button"
							classList={{ "layout-tabs__tab": true, "layout-tabs__tab--active": activeTab() === tab.id }}
							onClick={() => setActiveTab(tab.id)}
						>
							{tab.label}
						</button>
					)}
				</For>

				<motion.div
					class="layout-tabs__underline"
					layout
					layoutDependency={activeTab()}
					style={{
						left: activeLayout().left,
						width: activeLayout().width,
						height: 4,
						x: 0,
						y: 0,
						scaleX: 1,
						scaleY: 1,
					}}
				/>
			</div>

			<p class="layout-note">Expected behavior: the underline visibly bridges instead of jumping.</p>
		</article>
	);
}

/**
 * Multi-row reorder probe for stable list items.
 */
function LayoutListProbe() {
	const [items, setItems] = createSignal(INITIAL_ITEMS);
	const layoutDependency = createMemo(() => items().map((item) => item.id).join("|"));
	const orderSummary = createMemo(() => items().map((item) => item.label).join(" -> "));

	return (
		<article class="panel layout-probe layout-probe--sky">
			<div class="layout-probe__header">
				<div>
					<h2>Reorder corridor</h2>
					<p>
						Rotate or reverse the array while every row stays mounted. The explicit dependency gate
						should let each row animate from its previous box to its new one.
					</p>
				</div>
				<span class="status-pill status-pill--dark">{items().length} items</span>
			</div>

			<div class="controls">
				<button type="button" onClick={() => setItems((current) => rotateLeft(current))}>
					Rotate
				</button>
				<button type="button" onClick={() => setItems((current) => reverseItems(current))}>
					Reverse
				</button>
				<button type="button" onClick={() => setItems([...INITIAL_ITEMS])}>
					Reset
				</button>
			</div>

			<div class="layout-list">
				<For each={items()}>
					{(item, index) => (
						<motion.div
							class="layout-list__item"
							layout
							layoutDependency={layoutDependency()}
							style={{
								background: item.hue,
								x: 0,
								y: 0,
								scaleX: 1,
								scaleY: 1,
							}}
						>
							<div>
								<strong>{item.label}</strong>
								<span>row {index() + 1}</span>
							</div>
							<code>{item.id}</code>
						</motion.div>
					)}
				</For>
			</div>

			<dl class="layout-debug" aria-label="List probe debug state">
				<div>
					<dt>Dependency</dt>
					<dd><code>{layoutDependency()}</code></dd>
				</div>
				<div>
					<dt>Rendered order</dt>
					<dd><code>{orderSummary()}</code></dd>
				</div>
			</dl>
		</article>
	);
}

/**
 * Single shared plate moving across several fixed stations.
 */
function LayoutStageProbe() {
	const [station, setStation] = createSignal<(typeof STATIONS)[number]["id"]>("north");
	const activeStation = createMemo(() => {
		return STATIONS.find((entry) => entry.id === station()) ?? STATIONS[0];
	});

	return (
		<article class="panel layout-probe layout-probe--violet">
			<div class="layout-probe__header">
				<div>
					<h2>Stage transfer</h2>
					<p>
						This keeps one highlight plate mounted and moves its committed layout across three zones.
						The runtime should read the old box, commit the new box, then animate the difference away.
					</p>
				</div>
				<span class="status-pill">{activeStation().label}</span>
			</div>

			<div class="controls layout-stage__controls">
				<For each={STATIONS}>
					{(entry) => (
						<button type="button" onClick={() => setStation(entry.id)}>
							{entry.label}
						</button>
					)}
				</For>
			</div>

			<div class="layout-stage__arena" aria-label="Layout stage transfer demo">
				<For each={STATIONS}>
					{(entry) => (
						<div
							class="layout-stage__marker"
							style={{
								left: `${entry.left}px`,
								top: `${entry.top}px`,
								width: `${entry.width}px`,
								height: `${entry.height}px`,
							}}
						>
							<span>{entry.label}</span>
						</div>
					)}
				</For>

				<motion.div
					class="layout-stage__spark"
					layout
					layoutDependency={station()}
					style={{
						left: activeStation().left,
						top: activeStation().top,
						width: activeStation().width,
						height: activeStation().height,
						x: 0,
						y: 0,
						scaleX: 1,
						scaleY: 1,
					}}
				/>
			</div>
		</article>
	);
}

/**
 * Multi-node formation probe for explicit layout invalidation.
 *
 * Every node stays mounted while the formation signature changes, so the runtime has to bridge
 * a batch of committed box changes instead of a single moving highlight.
 */
function LayoutMatrixProbe() {
	const [formation, setFormation] = createSignal(0);
	const activeFormation = createMemo(() => MATRIX_FORMATIONS[formation()] ?? MATRIX_FORMATIONS[0]);
	const formationSignature = createMemo(() => {
		return activeFormation().map((entry) => {
			return `${entry.id}:${entry.left}:${entry.top}:${entry.width}:${entry.height}`;
		}).join("|");
	});

	return (
		<article class="panel layout-probe layout-probe--matrix">
			<div class="layout-probe__header">
				<div>
					<h2>Command matrix</h2>
					<p>
						A four-node control matrix jumps between distinct formations while every node stays
						mounted. The explicit dependency signature forces Motion to bridge each committed box.
					</p>
				</div>
				<span class="status-pill">formation {formation() + 1}</span>
			</div>

			<div class="controls layout-stage__controls">
				<For each={MATRIX_FORMATIONS}>
					{(_entry, index) => (
						<button type="button" onClick={() => setFormation(index())}>
							Load formation {index() + 1}
						</button>
					)}
				</For>
			</div>

			<div class="layout-matrix__arena" aria-label="Command matrix layout demo">
				<For each={activeFormation()}>
					{(entry) => (
						<motion.div
							class="layout-matrix__node"
							layout
							layoutDependency={formationSignature()}
							style={{
								left: entry.left,
								top: entry.top,
								width: entry.width,
								height: entry.height,
								background: entry.hue,
								x: 0,
								y: 0,
								scaleX: 1,
								scaleY: 1,
							}}
						>
							<strong>{entry.label}</strong>
							<span>{entry.id}</span>
						</motion.div>
					)}
				</For>
			</div>
		</article>
	);
}

/**
 * Vertical stack probe where height changes and sibling compression happen together.
 */
function LayoutStackProbe() {
	const [activePanel, setActivePanel] = createSignal<(typeof STACK_PANELS)[number]["id"]>("core");
	const stackSignature = createMemo(() => activePanel());

	return (
		<article class="panel layout-probe layout-probe--stack">
			<div class="layout-probe__header">
				<div>
					<h2>Accordion stack</h2>
					<p>
						Each panel stays mounted while its committed height changes. This stresses the explicit
						invalidation path across a vertical stack instead of a single moving badge.
					</p>
				</div>
				<span class="status-pill">{activePanel()}</span>
			</div>

			<div class="controls">
				<For each={STACK_PANELS}>
					{(panel) => (
						<button type="button" onClick={() => setActivePanel(panel.id)}>
							Open {panel.label}
						</button>
					)}
				</For>
			</div>

			<div class="layout-stack" aria-label="Accordion stack demo">
				<For each={STACK_PANELS}>
					{(panel, index) => {
						const isActive = () => activePanel() === panel.id;

						return (
							<motion.article
								class="layout-stack__panel"
								layout
								layoutDependency={stackSignature()}
								style={{
									background: panel.color,
									height: isActive() ? 178 : 90,
									x: 0,
									y: 0,
									scaleX: 1,
									scaleY: 1,
								}}
							>
								<div>
									<strong>{panel.label}</strong>
									<span>track {index() + 1}</span>
								</div>
								<p>
									{isActive()
										? "Expanded geometry gives the current panel more vertical room while its siblings compress around it."
										: "Inactive panels stay mounted so the stack can measure from previous boxes instead of remounting fresh nodes."}
								</p>
							</motion.article>
						);
					}}
				</For>
			</div>
		</article>
	);
}

/**
 * Capability page for explicit layout invalidation.
 *
 * Milestone 0 layout work is intentionally dependency-first, so these probes keep the node
 * mounted, change its committed layout, and use layoutDependency to trigger measurement.
 */
export default function LayoutRoute() {
	return (
		<main class="demo-shell demo-page layout-page">
			<Title>Layout Demos</Title>
			<section class="hero hero--wide">
				<div class="eyebrow">Layout capability</div>
				<h1>Explicit invalidation gallery</h1>
				<p class="lede">
					Layout work is still deliberately narrow in this milestone. The demos keep their nodes
					mounted, change committed geometry, and then rely on <code>layoutDependency</code> to
					invalidate measurement at the right moment. The focused tabs and list probes now live
					here as part of the single layout proof surface instead of as separate routes.
				</p>
			</section>

			<section class="layout-probe-grid" aria-label="Layout capability demos">
				<LayoutTabsProbe />
				<LayoutStageProbe />
				<LayoutListProbe />
				<LayoutMatrixProbe />
				<LayoutStackProbe />
			</section>
		</main>
	);
}
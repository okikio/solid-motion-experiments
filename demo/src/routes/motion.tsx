import { Title } from "@solidjs/meta";
import { For, createMemo, createSignal } from "solid-js";

import { motion } from "../../../src/index.ts";

const ORBS = [
	{ id: "drift", label: "Drift", glow: "linear-gradient(145deg, rgba(45, 212, 191, 0.96), rgba(16, 185, 129, 0.72))" },
	{ id: "flare", label: "Flare", glow: "linear-gradient(145deg, rgba(96, 165, 250, 0.96), rgba(37, 99, 235, 0.72))" },
	{ id: "ember", label: "Ember", glow: "linear-gradient(145deg, rgba(251, 146, 60, 0.96), rgba(244, 63, 94, 0.74))" },
] as const;

const BEACONS = ["alpha", "beta", "gamma"] as const;

const LATTICE_NODES = [
	{ id: "n1", label: "N1", hue: "linear-gradient(145deg, rgba(45, 212, 191, 0.94), rgba(13, 148, 136, 0.72))" },
	{ id: "n2", label: "N2", hue: "linear-gradient(145deg, rgba(59, 130, 246, 0.94), rgba(37, 99, 235, 0.76))" },
	{ id: "n3", label: "N3", hue: "linear-gradient(145deg, rgba(244, 114, 182, 0.94), rgba(219, 39, 119, 0.74))" },
	{ id: "n4", label: "N4", hue: "linear-gradient(145deg, rgba(251, 191, 36, 0.96), rgba(245, 158, 11, 0.78))" },
	{ id: "n5", label: "N5", hue: "linear-gradient(145deg, rgba(129, 140, 248, 0.96), rgba(79, 70, 229, 0.74))" },
	{ id: "n6", label: "N6", hue: "linear-gradient(145deg, rgba(248, 113, 113, 0.96), rgba(220, 38, 38, 0.74))" },
] as const;

const TELEMETRY_CHANNELS = [
	"vector flux",
	"render cadence",
	"style ownership",
	"svg relay",
] as const;

/**
 * Capability page for the base motion bridge.
 *
 * The demos on this route stay inside the Milestone 0 contract: reactive scalar targets,
 * style layering, cached wrapper creation, and SVG writes through the current DOM adapter.
 */
export default function MotionRoute() {
	const MotionArticle = motion.create("article");
	const [cardsActive, setCardsActive] = createSignal(false);
	const [svgActive, setSvgActive] = createSignal(false);
	const [phase, setPhase] = createSignal(0);
	const [stressLevel, setStressLevel] = createSignal(0);
	const phaseLabel = createMemo(() => {
		return ["glow", "drift", "surge"][phase()] ?? "glow";
	});
	const stressLabel = createMemo(() => {
		return ["idle", "vector", "overdrive"][stressLevel()] ?? "idle";
	});

	return (
		<main class="demo-shell demo-page">
			<Title>Motion Demos</Title>
			<section class="hero hero--wide">
				<div class="eyebrow">Motion capability</div>
				<h1>Reactive motion observatory</h1>
				<p class="lede">
					These probes stay on the narrowest part of the Solid bridge: the wrapper reads reactive
					targets, Motion owns the frame loop, and DOM effects update without rerender-driven
					animation bookkeeping.
				</p>
				<div class="controls hero-actions">
					<button type="button" onClick={() => setCardsActive((value) => !value)}>
						Toggle cards
					</button>
					<button type="button" onClick={() => setSvgActive((value) => !value)}>
						Toggle SVG orbit
					</button>
					<button type="button" onClick={() => setPhase((value) => (value + 1) % 3)}>
						Cycle beacon phase
					</button>
					<button type="button" onClick={() => setStressLevel((value) => (value + 1) % 3)}>
						Escalate lattice
					</button>
				</div>
				<div class="stat-row" aria-label="Motion route state summary">
					<div class="stat-pill">
						<strong>Reactive cards</strong>
						<span>{cardsActive() ? "armed" : "resting"}</span>
					</div>
					<div class="stat-pill">
						<strong>SVG state</strong>
						<span>{svgActive() ? "orbiting" : "docked"}</span>
					</div>
					<div class="stat-pill">
						<strong>Beacon phase</strong>
						<span>{phaseLabel()}</span>
					</div>
					<div class="stat-pill">
						<strong>Stress lane</strong>
						<span>{stressLabel()}</span>
					</div>
				</div>
			</section>

			<section class="demo-grid demo-grid--dense" aria-label="Motion capability demos">
				<motion.div
					class="panel motion-card motion-card--teal"
					style={{
						opacity: 0.55,
						scale: 1,
						x: 0,
						rotate: 0,
					}}
					animate={() => ({
						opacity: cardsActive() ? 1 : 0.55,
						scale: cardsActive() ? 1.08 : 1,
						x: cardsActive() ? 132 : 0,
						rotate: cardsActive() ? 8 : 0,
					})}
				>
					<h2>Reactive animate</h2>
					<p>Signal reads become Motion-owned DOM updates without rerender loops.</p>
				</motion.div>

				<motion.div
					class="panel motion-card motion-card--ink"
					style={{
						opacity: 0.72,
						x: 0,
					}}
					animate={() => ({
						opacity: cardsActive() ? 1 : 0.72,
						x: cardsActive() ? 92 : 0,
					})}
				>
					<h2>Style plus animate</h2>
					<p>The base style layer stays honest while animate temporarily owns the same keys.</p>
				</motion.div>

				<MotionArticle
					class="panel motion-card motion-card--amber"
					style={{
						opacity: 0.8,
						y: 0,
						rotate: 0,
					}}
					animate={() => ({
						opacity: cardsActive() ? 1 : 0.8,
						y: cardsActive() ? -12 : 0,
						rotate: cardsActive() ? -3 : 0,
					})}
				>
					<h2>motion.create()</h2>
					<p>A cached factory-built wrapper behaves like the member namespace.</p>
				</MotionArticle>

				<article class="panel orbital-panel">
					<div class="orbital-panel__copy">
						<h2>Constellation drift</h2>
						<p>
							Several motion nodes can read the same Solid state while Motion still owns the actual
							animation work for each element.
						</p>
					</div>
					<div class="orbital-track" aria-label="Constellation drift demo">
						<For each={ORBS}>
							{(orb, index) => (
								<motion.div
									class="orbital-orb"
									style={{
										background: orb.glow,
										x: 0,
										y: 0,
										scale: 1,
										rotate: 0,
									}}
									animate={() => {
										const direction = phase() === 1 ? -1 : 1;
										const xStep = 30 + index() * 24;
										const yStep = (index() - 1) * 18;

										return {
											x: cardsActive() ? xStep * direction : 0,
											y: cardsActive() ? yStep : 0,
											scale: cardsActive() ? 1.05 + index() * 0.08 : 1,
											rotate: cardsActive() ? direction * (index() + 1) * 9 : 0,
										};
									}}
								>
									<span>{orb.label}</span>
								</motion.div>
							)}
						</For>
					</div>
				</article>

				<article class="panel beacon-panel">
					<div class="orbital-panel__copy">
						<h2>Phase beacons</h2>
						<p>
							The wrapper can read different animation targets per child without giving up static DOM
							style ownership between transitions.
						</p>
					</div>
					<div class="beacon-strip" aria-label="Phase beacon demo">
						<For each={BEACONS}>
							{(beacon, index) => (
								<motion.div
									class="beacon-pill"
									style={{ opacity: 0.56, x: 0, y: 0, scaleX: 1 }}
									animate={() => {
										const isHot = phase() === index();

										return {
											opacity: isHot ? 1 : cardsActive() ? 0.82 : 0.56,
											x: cardsActive() ? index() * 16 : 0,
											y: isHot ? -10 : 0,
											scaleX: isHot ? 1.18 : 1,
										};
									}}
								>
									<span>{beacon}</span>
								</motion.div>
							)}
						</For>
					</div>
				</article>

				<article class="panel lattice-panel">
					<div class="orbital-panel__copy">
						<h2>Signal lattice</h2>
						<p>
							Six retained nodes read the same route state, but each resolves a different target
							vector. This stresses the wrapper's reactive reads without asking Solid to animate
							per frame.
						</p>
					</div>
					<div class="lattice-grid" aria-label="Signal lattice demo">
						<For each={LATTICE_NODES}>
							{(node, index) => (
								<motion.div
									class="lattice-node"
									style={{
										background: node.hue,
										x: 0,
										y: 0,
										scale: 1,
										rotate: 0,
										opacity: 0.7,
									}}
									animate={() => {
										const tier = stressLevel();
										const direction = (phase() + index()) % 2 === 0 ? 1 : -1;
										const column = index() % 3;
										const row = Math.floor(index() / 3);

										return {
											x: cardsActive() ? direction * (18 + column * (14 + tier * 10)) : 0,
											y: cardsActive() ? (row - 0.5) * (20 + tier * 12) : 0,
											scale: 1 + tier * 0.06 + (phase() === column ? 0.08 : 0),
											rotate: cardsActive() ? direction * (tier * 7 + index() * 2) : 0,
											opacity: tier === 0 ? 0.7 : phase() === column ? 1 : 0.8,
										};
									}}
								>
									<span>{node.label}</span>
								</motion.div>
							)}
						</For>
					</div>
				</article>

				<article class="panel telemetry-panel">
					<div class="orbital-panel__copy">
						<h2>Telemetry ribbon</h2>
						<p>
							This stacks several scalar channels that all react to the same signals while preserving
							base styles underneath the active animate lane.
						</p>
					</div>
					<div class="telemetry-board" aria-label="Telemetry ribbon demo">
						<For each={TELEMETRY_CHANNELS}>
							{(channel, index) => (
								<div class="telemetry-row">
									<span>{channel}</span>
									<motion.div
										class="telemetry-bar"
										style={{ opacity: 0.56, scaleX: 0.28, x: 0, y: 0 }}
										animate={() => {
											const tier = stressLevel();
											const hot = phase() === (index() % 3);

											return {
												opacity: hot ? 1 : cardsActive() ? 0.84 : 0.56,
												scaleX: 0.28 + tier * 0.22 + (hot ? 0.22 : index() * 0.08),
												x: cardsActive() ? index() * 10 : 0,
												y: hot ? -6 : tier === 2 ? 4 : 0,
											};
										}}
									/>
								</div>
							)}
						</For>
					</div>
				</article>

				<div class="panel svg-panel svg-panel--deep">
					<div class="svg-copy">
						<h2>SVG orbit</h2>
						<p>The same bridge writes scalar values through the SVG effect path.</p>
					</div>
					<svg viewBox="0 0 160 120" aria-label="Motion SVG orbit demo">
						<circle cx="80" cy="60" r="34" class="svg-orbit-path" />
						<motion.circle
							cy="60"
							r="16"
							fill="#2563eb"
							style={{
								opacity: 0.78,
								cx: 46,
							}}
							animate={() => ({
								opacity: svgActive() ? 1 : 0.78,
								cx: svgActive() ? 114 : 46,
							})}
						/>
					</svg>
				</div>
			</section>
		</main>
	);
}
import { Title } from "@solidjs/meta";
import { A } from "@solidjs/router";
import { For } from "solid-js";

const PROOF_POINTS = [
	"motion.div returns a stable Solid wrapper instead of recreating components on every property read.",
	"motion.create(...) caches wrappers and keeps the prop-forwarding boundary honest.",
	"Deterministic initial styles can be resolved before client mount for SSR-safe startup.",
	"PresenceChild and AnimatePresence cover retained-child exit completion for the current prototype scope.",
	"layoutDependency can explicitly invalidate layout measurements for reorder and single-node layout probes.",
] as const;

const DEFERRED_POINTS = [
	"Keyed-list AnimatePresence and broader list orchestration.",
	"Shared layout, layout groups, and deeper projection work.",
	"Gestures, drag, viewport semantics, and the rest of the wider Motion surface.",
	"Solid 2-specific runtime isolation and any public prop that still lacks local proof.",
] as const;

const CAPABILITY_PAGES = [
	{
		href: "/motion",
		label: "Motion",
		description: "Reactive scalar targets, base style layering, wrapper caching, and SVG updates.",
	},
	{
		href: "/presence",
		label: "Presence",
		description: "Retained-child exit flow, descendant completion aggregation, and wait-mode sequencing.",
	},
	{
		href: "/layout",
		label: "Layout",
		description: "Explicit invalidation probes that bridge committed layout changes into motion.",
	},
] as const;

/**
 * Demo directory for the Milestone 0 proof app.
 *
 * This route now acts as the operator-facing map for the prototype: what the current runtime
 * proves, what stays intentionally deferred, and which capability page to open next.
 */
export default function Home() {
	return (
		<main class="demo-shell demo-page">
			<Title>Solid Motion Demo Directory</Title>
			<section class="hero hero--wide">
				<div class="eyebrow">Milestone 0 directory</div>
				<h1>Solid Motion proof atlas</h1>
				<p class="lede">
					The runtime proof surface is complete at prototype scope. This directory separates the
					visual checks by capability so motion, presence, and layout can each stay honest about
					what the current Solid bridge really owns today.
				</p>
				<div class="hero-actions">
					<A href="/motion">Open motion demos</A>
					<A href="/presence">Open presence demos</A>
					<A href="/layout">Open layout demos</A>
				</div>
				<div class="stat-row" aria-label="Milestone 0 status summary">
					<div class="stat-pill">
						<strong>Runtime status</strong>
						<span>Complete for prototype scope</span>
					</div>
					<div class="stat-pill">
						<strong>Route split</strong>
						<span>Motion, presence, and layout now have dedicated pages</span>
					</div>
					<div class="stat-pill">
						<strong>Next milestone rule</strong>
						<span>Only widen behavior when it has a documented contract and local proof</span>
					</div>
				</div>
			</section>

			<section class="directory-section" aria-labelledby="directory-heading">
				<div class="section-copy">
					<div class="eyebrow">Capability routes</div>
					<h2 id="directory-heading">Choose the behavior you want to inspect</h2>
					<p class="lede">
						Each route groups demos around one contract boundary instead of stacking every probe
						onto the same page. That keeps failures easier to read and makes the current milestone
						story easier to verify.
					</p>
				</div>

				<div class="directory-grid">
					<For each={CAPABILITY_PAGES}>
						{(page) => (
							<A class="panel directory-card" href={page.href}>
								<div class="directory-card__eyebrow">{page.label}</div>
								<h3>{page.label}</h3>
								<p>{page.description}</p>
								<span>Open route</span>
							</A>
						)}
					</For>
				</div>
			</section>

			<section class="overview-grid" aria-label="Milestone 0 audit summary">
				<article class="panel overview-card">
					<div class="eyebrow">Accomplished</div>
					<h2>What Milestone 0 proves</h2>
					<ul class="capability-list">
						<For each={PROOF_POINTS}>{(item) => <li>{item}</li>}</For>
					</ul>
				</article>

				<article class="panel overview-card overview-card--muted">
					<div class="eyebrow">Deferred</div>
					<h2>What still waits for later milestones</h2>
					<ul class="capability-list capability-list--muted">
						<For each={DEFERRED_POINTS}>{(item) => <li>{item}</li>}</For>
					</ul>
				</article>
			</section>
		</main>
	);
}

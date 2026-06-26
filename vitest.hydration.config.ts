import { defineConfig } from "vitest/config";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
	plugins: [
		solidPlugin({
			ssr: true,
			hot: false,
			solid: {
				generate: "dom",
				hydratable: true,
			},
		}),
	],
	resolve: {
		conditions: ["browser", "development", "solid"],
	},
	test: {
		environment: "happy-dom",
		include: ["src/test/ssr-hydration.test.tsx"],
		server: {
			deps: {
				inline: [/solid-js/],
			},
		},
	},
});

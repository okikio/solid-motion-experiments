type MotionValueListener<T> = (value: T) => void;

type MockMotionValue<T> = {
	get(): T;
	set(value: T): void;
	on(eventName: "change", listener: MotionValueListener<T>): VoidFunction;
	destroy(): void;
};

type RenderedValues = Record<string, MockMotionValue<unknown>>;

type AnimationControl = PromiseLike<void> & {
	stop(): void;
};

const TRANSFORM_KEYS = new Set(["x", "y", "scale", "scaleX", "scaleY", "rotate"]);

function formatTransformValue(key: string, value: unknown): string {
	if (key === "x") return `translateX(${typeof value === "number" ? `${value}px` : value})`;
	if (key === "y") return `translateY(${typeof value === "number" ? `${value}px` : value})`;
	if (key === "rotate") return `rotate(${typeof value === "number" ? `${value}deg` : value})`;
	if (key === "scale") return `scale(${value})`;
	if (key === "scaleX") return `scaleX(${value})`;
	if (key === "scaleY") return `scaleY(${value})`;
	return `${key}(${value})`;
}

function buildTransform(values: RenderedValues | Record<string, unknown>): string {
	const parts: string[] = [];

	for (const key of ["x", "y", "scale", "scaleX", "scaleY", "rotate"]) {
		const entry = values[key];
		const value = typeof entry === "object" && entry !== null && "get" in entry
			? (entry as MockMotionValue<unknown>).get()
			: entry;

		if (value === undefined) continue;
		parts.push(formatTransformValue(key, value));
	}

	return parts.join(" ");
}

function applyValues(element: HTMLElement | SVGElement, values: RenderedValues): void {
	const transform = buildTransform(values);

	for (const [key, value] of Object.entries(values)) {
		if (TRANSFORM_KEYS.has(key)) continue;

		const latest = value.get();

		if (key.startsWith("--")) {
			(element as HTMLElement).style.setProperty(key, String(latest));
		} else if (element instanceof SVGElement) {
			element.setAttribute(key, String(latest));
		} else {
			(element as HTMLElement).style.setProperty(key, String(latest));
		}
	}

	if (transform) {
		(element as HTMLElement).style.transform = transform;
	}
}

export function motionValue<T>(initial: T): MockMotionValue<T> {
	let current = initial;
	const listeners = new Set<MotionValueListener<T>>();

	return {
		get() {
			return current;
		},
		set(value: T) {
			current = value;
			for (const listener of listeners) listener(value);
		},
		on(eventName: "change", listener: MotionValueListener<T>) {
			if (eventName !== "change") return () => undefined;
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		destroy() {
			listeners.clear();
		},
	};
}

export function styleEffect(element: HTMLElement, values: RenderedValues): VoidFunction {
	applyValues(element, values);
	const cleanups = Object.values(values).map((value) =>
		value.on("change", () => applyValues(element, values))
	);

	return () => {
		for (const cleanup of cleanups) cleanup();
	};
}

export function svgEffect(element: SVGElement, values: RenderedValues): VoidFunction {
	applyValues(element, values);
	const cleanups = Object.values(values).map((value) =>
		value.on("change", () => applyValues(element, values))
	);

	return () => {
		for (const cleanup of cleanups) cleanup();
	};
}

export function animateSingleValue<T>(
	value: MockMotionValue<T>,
	target: T,
	transition?: { duration?: number },
): AnimationControl | undefined {
	const duration = transition?.duration ?? 0;

	if (duration === 0) {
		value.set(target);
		return undefined;
	}

	let stopped = false;
	let timeout: ReturnType<typeof setTimeout> | undefined;

	const promise = new Promise<void>((resolve) => {
		timeout = setTimeout(() => {
			if (!stopped) value.set(target);
			resolve();
		}, Math.max(0, duration * 1000));
	});

	return {
		then(onfulfilled, onrejected) {
			return promise.then(onfulfilled, onrejected);
		},
		stop() {
			stopped = true;
			if (timeout !== undefined) clearTimeout(timeout);
		},
	};
}

export function buildHTMLStyles(
	renderState: {
		style: Record<string, unknown>;
		vars: Record<string, unknown>;
	},
	latestValues: Record<string, unknown>,
): void {
	const transform = buildTransform(latestValues);

	for (const [key, value] of Object.entries(latestValues)) {
		if (TRANSFORM_KEYS.has(key)) continue;

		if (key.startsWith("--")) {
			renderState.vars[key] = value;
		} else {
			renderState.style[key] = value;
		}
	}

	if (transform) {
		renderState.style.transform = transform;
	}
}

export function isVariantLabel(value: unknown): value is string | string[] {
	return typeof value === "string" || Array.isArray(value);
}

export function resolveVariantFromProps(
	props: { variants?: Record<string, unknown>; custom?: unknown },
	definition: unknown,
	custom?: unknown,
): unknown {
	if (typeof definition === "string") {
		const variant = props.variants?.[definition];
		return typeof variant === "function"
			? (variant as (custom: unknown) => unknown)(custom ?? props.custom)
			: variant;
	}

	if (typeof definition === "function") {
		return (definition as (custom: unknown) => unknown)(custom ?? props.custom);
	}

	return definition;
}

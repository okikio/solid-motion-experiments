/**
 * Merge one or more plain records into a fresh null-prototype object.
 *
 * Motion's runtime state often wants cheap dictionary-style objects that do not inherit from
 * `Object.prototype`. This helper keeps that shape consistent without forcing every call site to
 * repeat `Object.assign(Object.create(null), ...)`.
 */
export function merge<T extends {}, U>(source: T, source1: U): T & U;

/**
 * Merge three plain records into a fresh null-prototype object.
 */
export function merge<T extends {}, U, V>(source: T, source1: U, source2: V): T & U & V;

/**
 * Merge four plain records into a fresh null-prototype object.
 */
export function merge<T extends {}, U, V, W>(source: T, source1: U, source2: V, source3: W): T & U & V & W;

/**
 * Clone one plain record into a fresh null-prototype object.
 */
export function merge<T extends {}>(source: T): T;

/**
 * Merge plain records left to right into a fresh null-prototype object.
 */
export function merge(source: object, ...sources: any[]): any {
	return Object.assign(Object.create(null), source, ...sources);
}
    
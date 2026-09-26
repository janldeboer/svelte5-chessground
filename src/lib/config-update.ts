import type { Config } from 'chessground/config';

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
}

/** Keep Chessground's mutations away from caller-owned arrays, Maps and objects. */
export function copyConfig<T>(value: T): T {
	if (value instanceof Map) return new Map([...value].map(([k, v]) => [k, copyConfig(v)])) as T;
	if (Array.isArray(value)) return value.map(copyConfig) as T;
	if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, copyConfig(v)])) as T;
	return value;
}

function equal(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (a instanceof Map && b instanceof Map) {
		return a.size === b.size && [...a].every(([k, v]) => b.has(k) && equal(v, b.get(k)));
	}
	if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => equal(v, b[i]));
	if (isRecord(a) && isRecord(b)) {
		return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && equal(a[k], b[k]));
	}
	return false;
}

/** Send only changed options: replaying FEN would undo moves and erase drawings. */
export function buildUpdateConfig(next: Config, previous: Config, defaults: unknown): Config {
	function diff(next: Record<string, unknown>, previous: Record<string, unknown>, defaults: unknown): Record<string, unknown> {
		const updates: Record<string, unknown> = {};
		for (const key of new Set([...Object.keys(previous), ...Object.keys(next)])) {
			const value = next[key];
			const old = previous[key];
			const fallback = isRecord(defaults) ? defaults[key] : undefined;
			if (isRecord(value) && (old === undefined || isRecord(old))) {
				const nested = diff(value, old ?? {}, fallback);
				if (Object.keys(nested).length) updates[key] = nested;
			} else if (!equal(value, old) || Object.hasOwn(next, key) !== Object.hasOwn(previous, key)) {
				updates[key] = copyConfig(Object.hasOwn(next, key) ? value : fallback);
			}
		}
		return updates;
	}
	const updates = diff(next as Record<string, unknown>, previous as Record<string, unknown>, defaults) as Config;
	// A new FEN clears drawings upstream; retain explicitly controlled shapes.
	if (updates.fen && next.drawable?.shapes) {
		updates.drawable = { ...updates.drawable, shapes: copyConfig(next.drawable.shapes) };
	}
	// Upstream disables short animations; changing duration must also restore enabled.
	if (updates.animation && isRecord(defaults) && isRecord(defaults.animation)) {
		updates.animation = { ...defaults.animation, ...next.animation };
	}
	return updates;
}

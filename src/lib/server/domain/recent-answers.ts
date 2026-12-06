/**
 * Keeps a Dictionary's recent answers in memory, the oldest leaving first once there are `size`: the
 * returned function loads a key's answer the first time and gives the same one after. A failed load
 * isn't kept, so the next lookup tries again.
 */
export function recentAnswers(size: number): <T>(key: string, load: () => Promise<T>) => Promise<T> {
	const cache = new Map<string, Promise<unknown>>();
	return <T>(key: string, load: () => Promise<T>): Promise<T> => {
		let hit = cache.get(key) as Promise<T> | undefined;
		if (!hit) {
			hit = load();
			hit.catch(() => cache.delete(key));
			cache.set(key, hit);
			if (cache.size > size) cache.delete(cache.keys().next().value!);
		}
		return hit;
	};
}

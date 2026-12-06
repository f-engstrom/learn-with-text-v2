import { page } from '$app/state';

/** A screen's story `beforeEach`: the screen is at `path`, as `page.url` from `$app/state` says. */
export const at = (path: string) => () => {
	page.url = new URL(path, location.origin);
};

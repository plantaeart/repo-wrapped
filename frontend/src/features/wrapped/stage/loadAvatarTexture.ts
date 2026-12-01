import { Assets, type Texture } from 'pixi.js';

/** The picture at `url` as a texture, or `undefined` if it cannot be loaded (blocked, missing, offline): scenes then draw initials. */
export async function loadAvatarTexture(url: string): Promise<Texture | undefined> {
	try {
		return await Assets.load<Texture>({ src: url, data: { crossOrigin: 'anonymous' } });
	} catch {
		return undefined;
	}
}

/** The theme colors a scene may use, as numbers Pixi understands; read from the CSS variables of the theme. */
export type SceneColors = {
	from: number;
	to: number;
	accent: number;
	accent2: number;
	text: number;
	muted: number;
	ice: number;
	languages: readonly number[];
	other: number;
};

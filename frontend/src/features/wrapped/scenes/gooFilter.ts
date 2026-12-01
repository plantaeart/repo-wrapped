import { defaultFilterVert, Filter, GlProgram } from 'pixi.js';

const LOW = '0.47';
const HIGH = '0.53';
// Not a color matrix: that one lets the alpha gain overshoot and washes every color out to white.
const FRAGMENT = `
in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
void main(void) {
	vec4 sampled = texture(uTexture, vTextureCoord);
	float edge = smoothstep(${LOW}, ${HIGH}, sampled.a);
	vec3 color = sampled.a > 0.0 ? sampled.rgb / sampled.a : vec3(0.0);
	finalColor = vec4(color * edge, edge);
}
`;

/** Turns soft, translucent discs into crisp shapes whose touching edges fuse like liquid drops. */
export const createGooFilter = (): Filter =>
	new Filter({
		glProgram: GlProgram.from({
			vertex: defaultFilterVert,
			fragment: FRAGMENT,
			name: 'goo-filter'
		}),
		resources: {}
	});

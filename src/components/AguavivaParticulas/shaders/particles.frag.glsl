uniform vec3 uCyan;
uniform vec3 uPink;

varying float vMix;
varying float vAlpha;

void main() {
  float distanceFromCenter = length(gl_PointCoord - 0.5) * 2.0;
  if (distanceFromCenter > 1.0) discard;

  float edge = 1.0 - smoothstep(0.65, 1.0, distanceFromCenter);
  gl_FragColor = vec4(mix(uCyan, uPink, vMix), vAlpha * edge);
  #include <colorspace_fragment>
}

uniform vec3 uCyan;
uniform vec3 uPink;
varying float vMix;
varying float vAlpha;

void main() {
  float radius = length(gl_PointCoord - 0.5) * 2.0;
  if (radius > 1.0) discard;
  float core = 1.0 - smoothstep(0.15, 0.5, radius);
  float glow = pow(1.0 - radius, 2.0) * 0.45;
  gl_FragColor = vec4(mix(uCyan, uPink, vMix), (core + glow) * vAlpha);
  #include <colorspace_fragment>
}

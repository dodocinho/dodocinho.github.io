uniform float uDpr;
attribute float pointSize;
attribute float alpha;
varying float vMix;
varying float vAlpha;

void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = pointSize * uDpr;
  vMix = sceneColor(viewPosition.xyz);
  vAlpha = alpha;
}

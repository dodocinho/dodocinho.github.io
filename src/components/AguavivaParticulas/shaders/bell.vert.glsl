uniform float uDpr;
uniform float uCameraDistance;

varying float vMix;
varying float vAlpha;

void main() {
  vec3 point = deformBell(position);
  vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
  float perspective = clamp(uCameraDistance / max(0.01, -viewPosition.z), 0.85, 1.15);
  float centerDepth = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
  float front = clamp(0.5 + (viewPosition.z - centerDepth), 0.0, 1.0);

  gl_PointSize = (1.7 + front * 0.6) * perspective * uDpr * uTamanhoPonto;
  gl_Position = projectJellyfish(point);
  vMix = sceneColor(viewPosition.xyz);
  vAlpha = 0.62 + front * 0.28;
}

uniform float uDpr;
uniform float uCameraDistance;
uniform vec3 uSpine[SPINE_SAMPLES];

attribute vec3 root;
attribute float strandLength;
attribute float seed;
attribute float strandWidth;

varying float vMix;
varying float vAlpha;

vec3 spineAt(float distance) {
  float samplePosition = clamp(distance / SPINE_LENGTH, 0.0, 1.0) * float(SPINE_SAMPLES - 1);
  int index = min(int(floor(samplePosition)), SPINE_SAMPLES - 2);
  float t = samplePosition - float(index);
  vec3 p0 = uSpine[max(index - 1, 0)];
  vec3 p1 = uSpine[index];
  vec3 p2 = uSpine[index + 1];
  vec3 p3 = uSpine[min(index + 2, SPINE_SAMPLES - 1)];
  // Catmull–Rom evita quinas visíveis entre os pontos da cadeia com inércia.
  return 0.5 * ((2.0 * p1) + (-p0 + p2) * t
    + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t * t
    + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t * t * t);
}

vec3 spineNormal(float distance) {
  vec3 tangent = spineAt(distance + 0.01) - spineAt(max(0.0, distance - 0.01));
  return normalize(vec3(-tangent.y + 0.00001, tangent.x, 0.0));
}

vec3 strandCenter(float progress) {
  vec3 anchor = deformBell(root);
  float distance = progress * strandLength;
  vec3 normal = spineNormal(distance);
  vec3 rootNormal = spineNormal(0.0);
  float attachment = 1.0 - smoothstep(0.0, 0.3, progress);
  // Uma faixa mais larga continua a deformação da cúpula pelos tentáculos.
  // A ondulação livre mantém seu relógio independente.
  float impulso = ondaImpulso(uBellLag + distance * 3.0);
  float envelopeImpulso = smoothstep(0.0, 0.2, progress);
  // Uma cintura de compressão percorre todos os fios, seguida da reabertura.
  float raio = 1.0 - impulso * (0.2 + uActivity * 0.45) * envelopeImpulso;
  float rootX = mix(root.x, anchor.x, attachment) * raio;
  float rootZ = mix(root.z, anchor.z, attachment) * raio;
  vec3 point = spineAt(distance - impulso * 0.14 * envelopeImpulso)
    + normal * rootX + vec3(0.0, 0.0, rootZ);
  // A correção mantém cada raiz presa à cúpula, mesmo quando a cadeia curva.
  point += (vec3(anchor.x, 0.0, 0.0) - rootNormal * anchor.x) * attachment;
  point.y += (anchor.y - root.y) * attachment;

  // Relógio próprio contínuo: os impulsos da cabeça nunca reiniciam as pontas.
  float phase = uTime * 1.65 - progress * 7.0 + seed;
  float amplitude = 0.065 + uActivity * mix(0.13, 0.36, uWave);
  float envelope = smoothstep(0.0, 0.8, progress);
  float lateral = sin(phase) * amplitude;
  float depth = cos(uTime * 1.37 - progress * 5.8 + seed * 1.83) * amplitude * 0.7;
  lateral += sin(uTime * 0.83 - progress * 11.0 + seed) * 0.05 * uWave;
  point += normal * (lateral * envelope + impulso * 0.16 * envelopeImpulso * uActivity);
  point.z += depth * envelope;
  // O avanço estica o fio e a desaceleração solta a ponta: a flexão viaja
  // com atraso e ganha amplitude, como um chicote, sem reiniciar o relógio.
  float retorno = ondaImpulso(uBellLag + distance * 3.0 + 0.9);
  float chicote = (impulso - retorno) * pow(progress, 1.7)
    * min(uVelocidade, 1.8) * 0.85;
  point += normal * chicote * cos(seed * 0.4);
  point.z += chicote * sin(seed * 0.4) * 0.7;
  point += normal * root.x * progress * 0.12;
  point.z += root.z * progress * 0.12;
  return point;
}

void main() {
  float progress = position.x;
  vec3 point = strandCenter(progress);
  float thickness = strandWidth * (1.0 - progress * 0.82);
  point += (spineNormal(progress * strandLength) * position.y + vec3(0.0, 0.0, position.z))
    * thickness * smoothstep(0.0, 0.08, progress);

  vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
  float perspective = clamp(uCameraDistance / max(0.01, -viewPosition.z), 0.85, 1.15);
  float centerDepth = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
  float front = clamp(0.5 + (viewPosition.z - centerDepth), 0.0, 1.0);
  gl_PointSize = (1.6 + front * 0.3) * perspective * uDpr * uTamanhoPonto;
  gl_Position = projectJellyfish(point);
  vMix = sceneColor(viewPosition.xyz);
  vAlpha = (0.68 + front * 0.2) * (1.0 - 0.55 * smoothstep(0.85, 1.0, progress));
}

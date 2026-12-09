// A mesma faixa de cor acompanha todas as partículas no enquadramento:
// ciano à esquerda, rosa à direita, inclusive ao orbitar a câmera.
float sceneColor(vec3 viewPosition) {
  return clamp(0.45 + viewPosition.x * 0.4, 0.0, 1.0);
}

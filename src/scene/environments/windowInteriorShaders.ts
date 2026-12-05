export const windowInteriorVertex = `
  #include <fog_pars_vertex>
  varying vec2 paneUv;
  varying vec3 roomTint;
  varying vec3 paneView;
  varying float roomStyle;
  varying float viewDepth;

  void main() {
    paneUv = uv;
    roomTint = instanceColor;
    mat4 paneTransform = modelMatrix * instanceMatrix;
    vec3 panePosition = (paneTransform * vec4(position, 1.0)).xyz;
    vec3 right = normalize(paneTransform[0].xyz);
    vec3 up = normalize(paneTransform[1].xyz);
    vec3 eye = normalize(cameraPosition - panePosition);
    paneView = vec3(dot(eye, right), dot(eye, up), dot(eye, cross(right, up)));
    roomStyle = fract(sin(dot(instanceMatrix[3].xyz, vec3(5.312, 61.173, 29.119))) * 9791.573);

    vec4 mvPosition = viewMatrix * vec4(panePosition, 1.0);
    viewDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

export const windowInteriorFragment = `
  #include <fog_pars_fragment>
  uniform float nightStrength;
  varying vec2 paneUv;
  varying vec3 roomTint;
  varying vec3 paneView;
  varying float roomStyle;
  varying float viewDepth;

  float softRectangle(vec2 p, vec2 center, vec2 halfSize) {
    vec2 edge = abs(p - center) - halfSize;
    return 1.0 - smoothstep(-0.018, 0.018, max(edge.x, edge.y));
  }

  void main() {
    float night = clamp((nightStrength - 0.025) / 0.855, 0.0, 1.0);
    float angle = clamp(paneView.z, 0.0, 1.0);
    float detail = 1.0 - smoothstep(39.0, 96.0, viewDepth);
    float reflection = 1.0 - smoothstep(0.12, 0.84, angle);
    vec2 direction = clamp(-paneView.xy / max(angle, 0.07), -2.3, 2.3) * vec2(0.61, 0.41);

    // Project the view ray onto the first surface inside the room.
    vec2 wallDistance = mix(paneUv, 1.0 - paneUv, step(0.0, direction)) / max(abs(direction), vec2(0.001));
    float travel = min(1.0, min(wallDistance.x, wallDistance.y));
    vec2 hit = paneUv + travel * direction;
    float backWall = smoothstep(0.97, 1.0, travel);
    float sideWall = (1.0 - backWall) * step(wallDistance.x, wallDistance.y);
    float ceiling = (1.0 - backWall - sideWall) * step(0.0, direction.y);
    float floor = 1.0 - backWall - sideWall - ceiling;

    float roomLight = backWall * mix(0.20, 0.64, smoothstep(0.15, 0.98, hit.y));
    roomLight += sideWall * (0.20 + 0.30 * exp(-2.4 * travel));
    roomLight += floor * (0.13 + 0.12 * travel) + ceiling * (0.42 + 0.14 * travel);
    float fixtureX = mix(0.32, 0.67, fract(roomStyle * 7.8));
    float ceilingPanel = softRectangle(vec2(hit.x, travel), vec2(fixtureX, 0.68), vec2(0.21, 0.086));
    float wallWash = softRectangle(hit, vec2(fixtureX, 0.81), vec2(0.25, 0.075));
    roomLight += ceiling * ceilingPanel * 0.88 + backWall * wallWash * 0.15;

    float desk = softRectangle(hit, vec2(fixtureX, 0.27), vec2(0.18, 0.042));
    float chair = softRectangle(hit, vec2(1.0 - fixtureX, 0.15), vec2(0.072, 0.16));
    roomLight *= 1.0 - backWall * max(desk, chair * 0.82) * 0.56;

    float blindEdge = mix(0.47, 0.84, fract(roomStyle * 4.0));
    float blinds = step(roomStyle, 0.36) * smoothstep(blindEdge - 0.015, blindEdge + 0.015, paneUv.y);
    float slats = 0.88 + 0.12 * sin(paneUv.y * 147.0) * (1.0 - smoothstep(0.011, 0.029, fwidth(paneUv.y)));
    roomLight = mix(roomLight, 0.39 * slats, blinds * 0.89);

    vec2 paneEdge = min(paneUv, 1.0 - paneUv);
    float edge = min(paneEdge.x, paneEdge.y);
    float clear = smoothstep(0.018, 0.043, edge);
    float mullion = smoothstep(0.009, 0.022, abs(paneUv.x - mix(0.43, 0.57, roomStyle)));
    float sill = smoothstep(0.048, 0.074, paneUv.y);
    float framing = mix(0.115, 1.0, clear * mullion * sill);
    float paneLight = mix(0.38 + 0.15 * roomStyle, roomLight * framing, detail);
    vec3 interior = roomTint * paneLight * 1.37;
    vec3 sky = vec3(0.076, 0.092, 0.15) * (0.68 + paneUv.y * 0.32);
    vec3 glass = mix(interior, sky, 0.09 + reflection * 0.35);

    gl_FragColor = vec4(glass, night * (0.94 - reflection * 0.14));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

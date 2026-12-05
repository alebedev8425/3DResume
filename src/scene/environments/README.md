# Environments

`StreetBlockoutEnvironment` is the active environment. Its street towers, distant skyline, road dimensions, and sidewalk route are in `streetBlockoutLayout.ts`. `streetBlockoutGeometry.ts` builds the instanced façades, neon fixtures, and glows. `StreetLighting.tsx` applies the sunset and night palettes while the shared camera handles the glide.

`DiagnosticEnvironment` is the Phase 3 reference with a curved route, ground grid, and landmarks. Both environments use the same canvas inputs and camera glide.

## Detailed street sample

`streetFrontages.ts` models the opening storefronts and entries. `StreetDetails.tsx` builds the palms and storefront lettering. `StreetSurfaces.tsx` applies the pavement and road textures, served with the app.

`StreetTraffic.tsx` moves cars, rolling wheels, and road-level light spill through two lanes. The original car meshes live in `supercarGeometry.ts`. Traffic and the palm breeze share the environment's reduced-motion setting and run independently of the scroll camera.

`assets/opening-night.webp` and `assets/opening-sunset.webp` capture this scene's opening camera view. `SceneStill.tsx` loads the selected still while the canvas initializes and keeps it available for the WebGL fallback. Update the stills with the camera view when replacing the environment.

### Asset credits

Both albedo textures were downloaded from Poly Haven at 1K and resized and encoded as 768px WebP files. Poly Haven permits modification, commercial use, and redistribution under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Poly Haven asset license](https://polyhaven.com/license)

- `assets/asphalt.webp` uses [Asphalt 02 by Rob Tuytel](https://polyhaven.com/a/asphalt_02).
- `assets/concrete-pavement.webp` uses [Concrete Pavement 02 by Charlotte Baglioni](https://polyhaven.com/a/concrete_pavement_02).

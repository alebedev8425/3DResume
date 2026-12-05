# Scene boundary

`SceneHost` loads the React Three Fiber canvas separately from the résumé. `sceneInputs.ts` defines the inputs shared by environments: the journey snapshot, motion preference, and lighting selection.

`GlideCamera` smooths the route position over time and takes a function that samples the scene's camera position and look target. The diagnostic environment uses that interface with a curved route at pedestrian height.

Each environment owns its geometry, camera route, and lighting. The diagnostic preview holds a still camera for reduced motion and uses the page gradient when WebGL fails to initialize.

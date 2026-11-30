# Scene boundary

Reserved for Phase 3 onward: the shared React Three Fiber scene host and replaceable environments. No canvas or scene behavior is implemented in Phase 1.

Each environment will own its geometry/models, camera route, lighting, environmental animation, and mobile settings. It must not depend on resume text or DOM layout.

The shared input contract will be discussed before implementation. See `PROJECT_PLAN.md` at the project root.

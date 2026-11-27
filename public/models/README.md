# Models Directory

Drop your `.glb` assets here when ready:

- `doctor.glb` — Mixamo doctor character (automatically swaps in for the sculpted clay placeholder in `src/components/Doctor.jsx` on dev server restart or build).
- Additional hospital pack props (optional, per scene).

## Compressing GLBs

Run:

```bash
npm run models:compress
```

This runs `@gltf-transform/cli` (`optimize --compress draco`) across `.glb` files in `public/models/`.

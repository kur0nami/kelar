# Offsheet. Design System (V4.5 - Soft Tonal Editorial Studio)

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Design Read
Interactive corporate-Excel flagship learning studio (**Offsheet.**) for Indonesian college students preparing for internships, featuring a Floating Pill Nav, GLSL Silk Shader + Interactive `<|>` Split-Slider Hero, smooth tonal section blending (`#FAF9F5` -> `#EDF3EE` -> `#FAF9F5` -> `#F2EFE7` in Light; `#0A0C0B` -> `#0E1512` -> `#0A0C0B` -> `#101512` in Dark), and a 60fps virtualized 1,000-row spreadsheet IDE.

## Palette (Smooth Tonal Transitions)
### Light (Warm Cream, Soft Sage & Linen)
- `--bg-canvas`: `#FAF9F5`
- `--band-sage`: `#EDF3EE`
- `--band-linen`: `#F2EFE7`
- `--band-card`: `#FFFFFF`
- `--band-border`: `#D9E2DC`
- `--tone-1`: `#FFFFFF`
- `--tone-2`: `#F4F2EB`
- `--tone-3`: `#EBE7DC`
- `--text-primary`: `#121513`
- `--text-secondary`: `#525954`
- `--text-muted`: `#6C746E`
- `--brand-primary`: `#115E38`
- `--accent-amber`: `#A1520B`

### Dark (Obsidian Tonal Steps)
- `--bg-canvas`: `#0A0C0B`
- `--band-sage`: `#0E1512`
- `--band-linen`: `#101512`
- `--band-card`: `#141C18`
- `--band-border`: `#233029`
- `--tone-1`: `#111513`
- `--tone-2`: `#171C19`
- `--tone-3`: `#1E2521`
- `--text-primary`: `#F3F2ED`
- `--text-secondary`: `#A2ABA5`
- `--text-muted`: `#848E87`
- `--brand-primary`: `#34D399`
- `--accent-amber`: `#FBBF24`

## Craft Rules
- Single blurred floating pill navbar (`backdrop-blur-md`, R-10 compliant).
- Smooth gradient section blends (`.section-blend-sage`, `.section-blend-linen`) eliminate jarring hard color jumps.
- Dataset scale: 850-1,000 real corporate rows per module with 60fps virtualized grid and relative `Fill Down`.

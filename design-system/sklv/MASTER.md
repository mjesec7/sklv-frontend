# SKLV Design System

## Direction

Editorial Swiss-modern product studio: warm gridded beige, a dominant black presentation stage, oversized grotesk typography, product cutouts, restrained deep-burgundy accents, and generous whitespace.

Avoid sticker-book neo-brutalism, hard offset shadows, bright multi-color blocks, ornamental gradients, and crowded navigation.

## Tokens

- Background: `#F1E9DC`
- Surface: `#FBF7F0`
- Ink: `#151312`
- Muted text: `#6E6157`
- Accent: `#6D1F2A`
- Accent dark: `#4D121B`
- Display: Syne 700
- Body: Manrope 400–800
- Grid: 56px desktop / 40px mobile
- Corner radii: 12px controls, 18–28px cards, 24–48px hero stage
- Motion: 180–300ms controls; 650ms restrained scroll reveals

## Layout

- Desktop content max-width: 1440px
- Responsive gutters: `clamp(18px, 4vw, 64px)`
- Use strong single-column section rhythm with occasional two-column editorial splits.
- Preserve one primary CTA per view.
- On mobile, content comes before decorative product compositions.

## Interaction and accessibility

- Maintain visible burgundy focus rings.
- Interactive targets are at least 44px.
- Never rely on hover alone.
- Keep normal text contrast at WCAG AA or better.
- Respect `prefers-reduced-motion`.
- Use semantic links, buttons, labels, and dialog roles.

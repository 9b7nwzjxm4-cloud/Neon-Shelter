# NEON_SHELTER Design Guidelines
## Dark Cyberpunk Noir Communication Platform

---

## Design Approach
**Reference-Based Approach**: Drawing from cyberpunk aesthetics (Cyberpunk 2077 UI, Blade Runner interfaces) combined with modern glassmorphism and terminal-inspired design systems. This is a utility-focused platform with strong visual identity that must completely differentiate from Discord.

---

## Core Design Principles

### Visual Identity
- **Cyberpunk Noir Aesthetic**: Gritty, futuristic, high-tech dystopian feel
- **Glassmorphism**: Translucent panels with backdrop blur effects throughout
- **Terminal Heritage**: Monospace typography, command-line inspired elements
- **Glitch Aesthetics**: Subtle distortion effects on hover states

### Critical Differentiation
- **NO Discord Visual Patterns**: Eliminate round server icons, avoid left sidebar with circular elements
- **Unique Navigation**: Vertical hexagonal tabs or futuristic angular navigation elements
- **Custom Terminology**: Hubs (spaces), Nodes (channels), Pulses (messages)

---

## Color System

### Primary Palette
```
Deep Black: #0a0a0b (backgrounds, base surfaces)
Electric Blue: #00d9ff (primary actions, links, active states)
Neon Purple: #b537f2 (accents, notifications, highlights)
Muted Gray: #2a2a2e (secondary surfaces, borders)
```

### Functional Colors
```
Success: #00ff9f (neon green)
Warning: #ffb800 (amber glow)
Error: #ff3366 (neon red)
Text Primary: #e0e0e5
Text Secondary: #8a8a95
```

### Glass Effects
- Background opacity: 10-20% white on dark surfaces
- Backdrop blur: 12-24px for depth
- Borders: 1px subtle glow with electric blue/purple at 20% opacity

---

## Typography

### Font Families
```
Primary (UI): 'JetBrains Mono', 'Fira Code', monospace
Display/Headers: 'Share Tech Mono', 'Orbitron', monospace
Body Fallback: 'Roboto Mono', monospace
```

### Type Scale
```
Hero/Display: 48px (3rem) - bold
H1: 32px (2rem) - semibold
H2: 24px (1.5rem) - medium
H3: 20px (1.25rem) - medium
Body: 14px (0.875rem) - regular
Small/Meta: 12px (0.75rem) - regular
Code/Terminal: 13px (0.8125rem) - regular
```

### Typography Treatments
- Letter spacing: +0.5px for headers (tech aesthetic)
- Line height: 1.6 for readability
- Glowing text effect for headers using text-shadow with electric blue
- Monospace for all user-generated content (messages, usernames)

---

## Layout System

### Spacing Units
Use Tailwind units: **2, 3, 4, 6, 8, 12, 16** for consistent rhythm
- Micro spacing: 2-3 (8-12px)
- Component padding: 4-6 (16-24px)
- Section spacing: 8-12 (32-48px)
- Major sections: 16 (64px)

### Grid Structure
**Three-Column Layout** (replacing Discord's pattern):

**Left Panel (16-20% width)**: Hexagonal Hub selector
- Vertical stack of hexagonal/angular containers
- Active hub: electric blue glow border
- Hover: subtle purple pulse animation

**Middle Panel (25-30% width)**: Node navigation
- Vertical list of Nodes (channels)
- Glass panels with category headers
- Icon + text layout with monospace font
- Active node: background glow effect

**Right Panel (50-60% width)**: Main content area
- Pulse (message) stream
- Input terminal at bottom
- Full glassmorphism treatment

### Container Constraints
```
Max content width: Full viewport (no centering)
Panel min-width: 200px
Panel max-width: Hub panel: 280px, Node panel: 320px
Responsive: Stack panels on mobile (< 768px)
```

---

## Component Library

### Navigation Elements
**Hexagonal Hub Tabs**:
- Geometric hexagon or angular diamond shapes
- 60-80px height
- Icon centered with subtle animation
- Active: electric blue border glow (2px, 80% opacity)
- Hover: scale(1.05) + purple shadow

**Node List Items**:
- Glass panel with 8px padding
- Hashtag icon (#) before Node name
- Hover: background brightness increase + glitch effect
- Active: electric blue left border (4px thick)

### Message Components (Pulses)
**Message Container**:
- Glass panel with 12px padding
- Avatar: small hexagonal frame (40x40px)
- Username in electric blue
- Timestamp in muted gray
- Content in white monospace
- Hover: subtle glow around entire message

**Input Terminal**:
- Full-width glass panel at bottom
- Monospace input field
- Placeholder: "> Type your pulse..."
- Send button: hexagonal shape with electric blue fill
- File upload: paperclip icon with purple accent

### Profile Cards
**User Profile**:
- Large hexagonal avatar (120x120px)
- Animated banner background (gradient shifting)
- Username in glowing text
- Status indicator: small colored dot (green/purple/red)
- Glass bio panel below

### Modals & Overlays
**Settings/Create Hub Modals**:
- Centered glass panel (max-width: 600px)
- Backdrop: dark overlay (80% opacity) + blur
- Border: electric blue glow (1px)
- Close button: X with glitch effect on hover

---

## Interactive States

### Hover Effects
- Buttons: brightness increase + subtle glow
- Navigation items: scale(1.02) + background shift
- Links: underline with electric blue
- Cards: border glow intensifies

### Active/Focus States
- Inputs: electric blue border (2px)
- Buttons: purple glow shadow
- Selected items: persistent blue glow

### Glitch Effects (Hover Only)
- Text shift by 1-2px horizontally
- Brief RGB split effect (0.2s duration)
- Applied to: buttons, navigation items, headers

---

## Animations

### Sparingly Used
- Page transitions: 200ms fade
- Panel slides: 300ms ease-out
- Glitch effects: 200ms on hover
- Glow pulses: 2s infinite for notifications

### Performance
- Use CSS transforms (translate, scale)
- Avoid animating layout properties
- Limit simultaneous animations to 3 elements

---

## Iconography
**Library**: Heroicons via CDN
**Style**: Outline style for consistency
**Size**: 20px standard, 24px for headers, 16px for inline
**Color**: Inherit from parent, electric blue for active states

---

## Images

### Hero Section
**Main Landing**: Full-viewport cyberpunk cityscape
- Dimensions: 1920x1080 minimum
- Treatment: Dark overlay (60% opacity) + subtle scanline effect
- Placement: Background of hero with glassmorphic CTA panel overlay
- CTA buttons: Blurred background, no hover interactions

### Profile Banners
- Aspect ratio: 16:5
- Animated gradients: Electric blue → neon purple shifting
- Alternative: Abstract geometric patterns with neon accents

### Hub Icons
- Hexagonal frames
- Simple geometric symbols or minimal logos
- Size: 48x48px displayed
- Background: Dark with subtle glow

---

## Accessibility
- Contrast ratio: Minimum 4.5:1 for all text
- Focus indicators: 2px electric blue outline
- Keyboard navigation: Full support with visible states
- Screen reader labels: All interactive elements
- Monospace fonts ensure consistent character width for readability

---

## Responsive Behavior
**Desktop (1024px+)**: Three-panel layout
**Tablet (768-1023px)**: Two-panel (Hub+Node combined as drawer)
**Mobile (<768px)**: Single panel with slide-out navigation

### Mobile Adjustments
- Hub selector: Bottom navigation bar
- Nodes: Slide-in drawer from left
- Typography: Reduce by 10-15%
- Touch targets: Minimum 44x44px
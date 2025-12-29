# Dramabox API Documentation & Playground Design Guidelines

## Design Approach
**Framework**: Hybrid approach drawing from Stripe's documentation clarity + Linear's dark UI refinement + Postman's interactive testing interface

**Core Principles**: Developer efficiency, visual hierarchy through contrast, reduced cognitive load, instant value delivery

## Typography System
- **Primary Font**: Inter (Google Fonts) - body, UI elements
- **Code Font**: JetBrains Mono - all code blocks, endpoints, JSON
- **Hierarchy**:
  - H1: text-4xl font-bold (page titles)
  - H2: text-2xl font-semibold (section headers)
  - H3: text-xl font-medium (subsections)
  - Body: text-base (documentation content)
  - Code inline: text-sm font-mono
  - Labels: text-xs uppercase tracking-wide

## Layout & Spacing System
**Spacing Scale**: Use Tailwind units 2, 4, 6, 8, 12, 16, 24 consistently
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-16
- Card gaps: gap-6
- Grid columns: Desktop 3-column (sidebar, content, code examples)

## Component Architecture

### Hero Section (with Image)
Full-width treatment (100vh) with:
- Large background image: Abstract code visualization or developer workspace aesthetic (60% opacity overlay for text readability)
- Centered content: H1 title, subtitle, primary CTA ("Explore API"), secondary CTA ("Quick Start")
- Buttons with backdrop-blur-md bg-white/10 treatment
- Live API status indicator badge (green dot + "All Systems Operational")

### Navigation Header
Sticky top navigation:
- Logo left, main nav center (Docs, Playground, Reference, Examples), auth buttons right
- Secondary sticky sub-nav below main: breadcrumb trail + search bar + version dropdown

### Three-Column Layout
**Left Sidebar (280px fixed)**:
- Collapsible endpoint categories tree
- Active state highlighting with accent border-left
- Smooth expand/collapse animations

**Center Content (flexible)**:
- Endpoint documentation cards
- Request/response examples
- Code snippets with copy button
- Parameter tables with required/optional badges

**Right Panel (400px sticky)**:
- Live code editor for request customization
- Language selector tabs (cURL, JavaScript, Python, Ruby)
- "Send Request" prominent button
- Response viewer with JSON syntax highlighting

### Interactive Playground Components
**Request Builder Card**:
- Method badge (GET/POST/PUT/DELETE with color coding)
- Endpoint URL input with variable highlighting
- Collapsible sections: Headers, Parameters, Body
- Key-value pair inputs with add/remove controls

**Response Display**:
- Status code badge (200 success green, 400s yellow, 500s red)
- Response time indicator
- Tabbed interface: Body, Headers, Cookies
- Formatted JSON with collapsible nested objects
- Copy response button

### Mobile Optimization
- Collapse to single column stack
- Bottom sheet drawer for code examples
- Hamburger menu for sidebar navigation
- Sticky floating "Test API" button

## Visual Treatments
- Card backgrounds: Subtle borders, no heavy shadows
- Syntax highlighting: Use VSCode Dark+ color scheme
- Accent colors: Single vibrant accent (electric blue/cyan) for interactive elements
- Depth: Layered panels with 1px borders instead of shadows

## Additional Sections
**Features Showcase**: 4-column grid highlighting authentication, rate limiting, webhooks, SDKs
**Integration Examples**: 2-column cards showing real implementation patterns
**Footer**: Multi-column with API status, changelog link, support resources, social links

## Images
**Hero Image**: Developer workspace aesthetic - laptop with code editor, coffee, plant. Modern, clean photography with slight blur effect. Full-width, 100vh height, dark overlay (opacity-60).

**No additional images needed** - documentation relies on code examples and UI clarity.
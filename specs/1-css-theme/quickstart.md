# Quickstart: Docusaurus CSS Theme Improvements

## Setup for Development

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager
- Git

### Initial Setup
1. Clone the repository:
   ```bash
   git clone [repository-url]
   cd text-book
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Navigate to the documentation site directory:
   ```bash
   cd text-book
   ```

### Running the Development Server
```bash
npm run start
# or
yarn start
```

This will start the Docusaurus development server at `http://localhost:3000` with live reloading.

## Theme Development

### File Structure
```
text-book/
├── src/
│   ├── css/
│   │   ├── custom.css      # Main custom CSS file
│   │   └── themes/
│   │       ├── light.css   # Light theme styles
│   │       └── dark.css    # Dark theme styles
│   └── components/
│       └── ThemeToggle/    # Theme switching component
├── static/
└── docusaurus.config.js
```

### Adding New Theme Styles
1. Edit the appropriate theme file in `src/css/themes/`
2. Use CSS custom properties for theme-specific values
3. Test both light and dark modes to ensure consistency
4. Verify accessibility contrast ratios

### Testing Theme Changes
1. Run the development server: `npm run start`
2. Navigate to different pages to verify consistent styling
3. Toggle between light and dark themes using the theme switcher
4. Verify all UI elements maintain proper contrast and readability

## Deployment

### Building for Production
```bash
npm run build
# or
yarn build
```

### Serving the Built Site
```bash
npm run serve
# or
yarn serve
```

## Key Configuration

### Docusaurus Theme Settings
The theme is configured in `docusaurus.config.js` under the `themeConfig` section:

```javascript
themeConfig: {
  colorMode: {
    defaultMode: 'light',
    disableSwitch: false,
    respectPrefersColorScheme: true,
  },
  // Additional theme settings...
}
```

### CSS Custom Properties
Theme-specific values are defined using CSS custom properties:

```css
:root {
  --ifm-color-background: #FAFAFA;
  --ifm-color-text-primary: #292929;
}

html[data-theme='dark'] {
  --ifm-color-background: #1A1A1A;
  --ifm-color-text-primary: #F0F0F0;
}
```
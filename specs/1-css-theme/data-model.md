# Data Model: Docusaurus CSS Theme Configuration

## Theme Configuration

### Theme Settings
- **themeName**: String (light | dark) - Current active theme
- **colors**: Object - Color palette for the active theme
  - **background**: String - Background color
  - **textPrimary**: String - Primary text color
  - **textSecondary**: String - Secondary text color
  - **border**: String - Border color
  - **codeBackground**: String - Code block background
  - **codeText**: String - Code text color
- **typography**: Object - Typography settings
  - **fontFamily**: String - Font family stack
  - **fontSize**: Number - Base font size in pixels
  - **lineHeight**: Number - Line height ratio
- **spacing**: Object - Spacing scale
  - **scale**: Array - Spacing values in rem units

### Theme State
- **currentTheme**: String (light | dark) - User's current theme preference
- **systemTheme**: String (light | dark) - System's default theme
- **hasUserPreference**: Boolean - Whether user has explicitly set a preference
- **lastUpdated**: Date - When theme was last changed

## CSS Custom Properties

### Light Theme Variables
- **--ifm-color-background**: #FAFAFA (soft off-white)
- **--ifm-color-text-primary**: #292929 (dark gray)
- **--ifm-color-text-secondary**: #666666 (medium gray)
- **--ifm-color-border**: #E0E0E0 (light gray)
- **--ifm-color-code-background**: #F6F6F6 (light gray)
- **--ifm-color-shadow**: rgba(0, 0, 0, 0.1)

### Dark Theme Variables
- **--ifm-color-background**: #1A1A1A (dark neutral)
- **--ifm-color-text-primary**: #F0F0F0 (soft white)
- **--ifm-color-text-secondary**: #CCCCCC (light gray)
- **--ifm-color-border**: #333333 (dark gray)
- **--ifm-color-code-background**: #2A2A2A (dark gray)
- **--ifm-color-shadow**: rgba(0, 0, 0, 0.3)

## Validation Rules

### Color Contrast Requirements
- Normal text must have at least 4.5:1 contrast ratio against background
- Large text (18pt+) must have at least 3:1 contrast ratio against background
- User interface components must have at least 3:1 contrast ratio

### Accessibility Compliance
- Support for reduced motion preferences
- Proper focus indicators for keyboard navigation
- Semantic HTML structure preservation
- Screen reader compatibility

## State Transitions

### Theme Change Process
1. **Initial State**: Theme determined by system preference or stored user preference
2. **User Action**: User toggles theme via theme switcher component
3. **Update Process**:
   - Update CSS custom properties
   - Update theme context
   - Store preference in local storage
   - Apply transition effects (if enabled)
4. **Final State**: New theme is active and persisted

### Theme Persistence
- User preference stored in local storage
- System preference detected via `prefers-color-scheme` media query
- Preference applied on page load
- Preference preserved across sessions
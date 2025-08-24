// AutoGrader Design System
// Modern, professional styling with HSL-based color scheme
import { StyleSheet } from 'react-native';

// Color Palette - HSL Based
export const colors = {
  // Primary Dark Colors
  darkBluishGray: 'hsl(240, 1%, 25%)', // Dark bluish-gray
  veryDarkGray: 'hsl(0, 0%, 19%)', // Very dark gray
  darkGray: 'hsl(0, 0%, 22%)', // Dark gray
  deepBluishBlack: 'hsl(240, 1%, 17%)', // Deep bluish-black
  almostBlack: 'hsl(240, 2%, 13%)', // Almost black
  nearBlack: 'hsl(0, 0%, 7%)', // Near-black
  
  // Light Colors
  white: 'hsl(0, 0%, 100%)', // Pure white
  offWhite: 'hsl(0, 0%, 98%)', // Off-white
  
  // Accent Colors
  orangeYellow: 'hsl(45, 100%, 72%)', // Orange-yellow
  vegasGold: 'hsl(45, 54%, 58%)', // Vegas gold
  yellowHighlight: 'hsl(45, 100%, 71%)', // Yellow highlight
  yellowAccent: '#ffe066', // Yellow accent
  
  // Status Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Legacy aliases for backward compatibility
  jet: 'hsl(0, 0%, 22%)',
  onyx: 'hsl(240, 1%, 17%)',
  eerieBlack: 'hsl(240, 2%, 13%)',
  eerieBlack1: 'hsl(0, 0%, 19%)',
  smokyBlack: 'hsl(0, 0%, 7%)',
  white1: 'hsl(0, 0%, 100%)',
  white2: 'hsl(0, 0%, 98%)',
  orangeYellowCrayola: 'hsl(45, 100%, 72%)',
  
  // Gradients
  gradients: {
    // Background gradients
    darkBluish: ['hsl(240, 1%, 25%)', 'hsl(0, 0%, 19%)'], // Dark bluish-gray to very dark gray
    semiTransparent: ['hsla(240, 1%, 18%, 0.25)', 'hsla(0, 0%, 0%, 0)'], // Semi-transparent layered
    
    // Highlight gradients
    yellowTones: ['hsl(45, 100%, 71%)', '#ffe066'], // Yellow tones
    yellowDiagonal: ['hsla(45, 100%, 71%, 0.25)', 'hsla(35, 100%, 68%, 0)'], // 135-degree gradient
    
    // Standard gradients
    onyx: ['hsl(240, 1%, 17%)', 'hsl(0, 0%, 22%)'],
    jet: ['hsl(0, 0%, 22%)', 'hsl(240, 2%, 13%)'],
    orangeYellow: ['hsl(45, 100%, 72%)', 'hsl(45, 54%, 58%)'],
    yellowGold: ['hsl(45, 100%, 72%)', 'hsl(45, 54%, 58%)'],
    dark: ['hsl(0, 0%, 19%)', 'hsl(0, 0%, 7%)'],
    light: ['hsl(0, 0%, 100%)', 'hsl(0, 0%, 98%)'],
  }
};

// Gradients
export const gradients = {
  onyx: colors.gradients.onyx,
  jet: colors.gradients.jet,
  yellow1: colors.gradients.yellowTones,
  yellow2: colors.gradients.yellowGold,
};

// Typography - HSL Specification Based
export const typography = {
  fontFamily: 'Poppins',
  fontSize: {
    // Main headings: 24px (32px on larger screens)
    mainHeading: 24,
    mainHeadingLarge: 32,
    
    // Secondary headings: 18px (24px)
    secondaryHeading: 18,
    secondaryHeadingLarge: 24,
    
    // Body headings: 17px (26px)
    bodyHeading: 17,
    bodyHeadingLarge: 26,
    
    // Standard body text: 16px (18px)
    body: 16,
    bodyLarge: 18,
    
    // Fine print: 11px (12px)
    finePrint: 11,
    finePrintLarge: 12,
    
    // Legacy sizes for compatibility
    fs1: 32,
    fs2: 28,
    fs3: 24,
    fs4: 20,
    fs5: 18,
    fs6: 16,
    fs7: 14,
    fs8: 12,
  },
  fontWeight: {
    // Light to semi-bold range as specified
    light: '300',
    regular: '400',
    medium: '500',
    semiBold: '600',
    
    // Legacy weights for compatibility
    fw300: '300',
    fw400: '400',
    fw500: '500',
    fw600: '600',
  },
};

// Spacing
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border Radius
export const borderRadius = {
  small: 8,
  medium: 14,
  card: 14,
  avatar: 20,
  avatarLarge: 30,
  large: 20,
  container: 20,
};

// Shadows
export const shadows = {
  subtle: {
    shadowColor: '#000',
    shadowOffset: {
      width: -4,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 6,
  },
  emphasis: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 24,
    },
    shadowOpacity: 0.25,
    shadowRadius: 80,
    elevation: 20,
  },
  shadow1: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  shadow2: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  shadow3: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  shadow4: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  shadow5: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 16,
    },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 16,
  },
};

// Transitions
export const transitions = {
  short: {
    duration: 250,
    easing: 'ease-in-out',
  },
  significant: {
    duration: 500,
    easing: 'ease-in-out',
  },
  fade: {
    duration: 300,
    easing: 'ease-out',
  },
  scaleUp: {
    duration: 200,
    easing: 'ease-out',
    transform: [{ scale: 0.5 }], // Starting scale
  },
  transition1: {
    duration: 250,
    easing: 'ease-in-out',
  },
  transition2: {
    duration: 500,
    easing: 'ease-in-out',
  },
};

// Common Styles
export const commonStyles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
  },
  gradientText: {
    // Note: Text gradients require additional libraries in React Native
    color: colors.orangeYellow,
  },
  darkGradientBackground: {
    flex: 1,
    // Use with LinearGradient component: colors.gradients.darkBluish
  },
  highlightGradientBackground: {
    flex: 1,
    // Use with LinearGradient component: colors.gradients.yellowTones
  },
  borderGradientOnyx: {
    borderColor: colors.onyx,
    borderWidth: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.almostBlack,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: colors.deepBluishBlack,
    borderRadius: borderRadius.card,
    ...shadows.shadow2,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  button: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  buttonSecondary: {
    backgroundColor: colors.jet,
  },
  buttonText: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.fs6,
    fontWeight: typography.fontWeight.fw500,
    color: colors.white,
  },
  mainHeading: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.mainHeading,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.white,
  },
  secondaryHeading: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.secondaryHeading,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.white,
  },
  bodyHeading: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.bodyHeading,
    fontWeight: typography.fontWeight.medium,
    color: colors.white,
  },
  body: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.regular,
    color: colors.offWhite,
  },
  finePrint: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.finePrint,
    fontWeight: typography.fontWeight.light,
    color: colors.offWhite,
  },
  heading1: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.fs1,
    fontWeight: typography.fontWeight.fw600,
    color: colors.white,
  },
  heading2: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.fs3,
    fontWeight: typography.fontWeight.fw600,
    color: colors.white,
  },
  heading3: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.fs4,
    fontWeight: typography.fontWeight.fw500,
    color: colors.white,
  },
  caption: {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.fs8,
    fontWeight: typography.fontWeight.fw400,
    color: colors.offWhite,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    justifyContent: 'space-between',
  },
  fadeIn: {
    opacity: 1,
  },
  fadeOut: {
    opacity: 0,
  },
});

export default {
  colors,
  gradients,
  typography,
  spacing,
  borderRadius,
  shadows,
  transitions,
  commonStyles,
};

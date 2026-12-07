const COLORS = {
  primary: "#2563EB",
  primaryDark: "#1D4ED8",
  primaryLight: "#3B82F6",
  primarySoft: "#EFF6FF",
  primaryBorder: "#BFDBFE",

  accent: "#7C3AED",
  accentSoft: "#F5F3FF",
  accentBorder: "#DDD6FE",

  secondary: "#0F172A",
  ink: "#0F172A",

  background: "#F4F7FB",
  surface: "#FFFFFF",
  surfaceAlt: "#F8FAFC",
  white: "#FFFFFF",

  text: "#1E293B",
  textSecondary: "#475569",
  muted: "#64748B",
  subtle: "#94A3B8",

  success: "#16A34A",
  successSoft: "#DCFCE7",
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  info: "#0284C7",
  infoSoft: "#E0F2FE",

  border: "#E2E8F0",
  borderLight: "#F1F5F9",
};

const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
};

const SHADOWS = {
  sm: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  md: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  lg: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  primary: {
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
};

const STATUS_META = {
  PENDING: {
    label: "Pending",
    color: "#DC2626",
    bg: "#FEE2E2",
    icon: "alert-circle-outline",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    color: "#7C3AED",
    bg: "#F3E8FF",
    icon: "eye-outline",
  },
  IN_PROGRESS: {
    label: "In Progress",
    color: "#D97706",
    bg: "#FEF3C7",
    icon: "construct-outline",
  },
  RESOLVED: {
    label: "Resolved",
    color: "#16A34A",
    bg: "#DCFCE7",
    icon: "checkmark-circle-outline",
  },
};

const CATEGORY_META = {
  ROAD_DAMAGE: {
    label: "Road Damage",
    shortLabel: "Road",
    icon: "warning-outline",
    color: "#EA580C",
    bg: "#FFEDD5",
  },
  GARBAGE: {
    label: "Garbage",
    shortLabel: "Garbage",
    icon: "trash-outline",
    color: "#16A34A",
    bg: "#DCFCE7",
  },
  STREETLIGHT: {
    label: "Streetlight",
    shortLabel: "Streetlight",
    icon: "bulb-outline",
    color: "#D97706",
    bg: "#FEF3C7",
  },
  DRAINAGE: {
    label: "Drainage",
    shortLabel: "Drainage",
    icon: "water-outline",
    color: "#0284C7",
    bg: "#E0F2FE",
  },
  WATER_LEAK: {
    label: "Water Leak",
    shortLabel: "Water leak",
    icon: "rainy-outline",
    color: "#2563EB",
    bg: "#DBEAFE",
  },
  OTHER: {
    label: "Other",
    shortLabel: "Other",
    icon: "help-circle-outline",
    color: "#64748B",
    bg: "#F1F5F9",
  },
};

const PRIORITY_META = {
  LOW: {
    label: "Low Priority",
    color: "#16A34A",
    bg: "#DCFCE7",
  },
  MEDIUM: {
    label: "Medium Priority",
    color: "#D97706",
    bg: "#FEF3C7",
  },
  HIGH: {
    label: "High Priority",
    color: "#DC2626",
    bg: "#FEE2E2",
  },
};

export {
  COLORS,
  SPACING,
  RADIUS,
  SHADOWS,
  STATUS_META,
  CATEGORY_META,
  PRIORITY_META,
};

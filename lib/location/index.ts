/**
 * Location module barrel export
 */

export {
  requestLocationPermission,
  isLocationPermissionGranted,
  getCurrentLocation,
  getQuickLocation,
} from "./locationService";

export type { UserCoordinates } from "./locationService";

export {
  calculateDistance,
  formatDistance,
  sortByDistance,
} from "./distanceCalculator";

export {
  getNearbyCenters,
  getAllCentersWithDistance,
  getNearestCenter,
  searchCenters,
  isCenterOpen,
  getOpenStatusText,
  CENTER_TYPE_ICONS,
  CENTER_TYPE_LABELS,
  CENTER_TYPE_COLORS,
} from "./nearbyCenters";

export type { CenterWithDistance, OpenStatus } from "./nearbyCenters";

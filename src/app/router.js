/**
 * Hash-based router. Routes map to component render functions.
 */

export const ROUTES = Object.freeze({
  dashboard: '#/dashboard',
  calendar: '#/calendar',
  calculator: '#/calculator',
  recommendations: '#/recommendations',
  settings: '#/settings',
  privacy: '#/privacy',
});

export const DEFAULT_ROUTE = 'dashboard';

/**
 * @param {string} hash current location hash
 * @returns {string} route name
 */
export function getRouteFromHash(hash) {
  const route = Object.keys(ROUTES).find((name) => ROUTES[name] === hash);
  return route || DEFAULT_ROUTE;
}

/** @param {string} route @returns {string} hash for the route */
export function getHashForRoute(route) {
  return ROUTES[route] || ROUTES[DEFAULT_ROUTE];
}

/**
 * Subscribe to route changes.
 * @param {(route: string) => void} callback
 * @returns {() => void} unsubscribe
 */
export function onRouteChange(callback) {
  const listener = () => callback(getRouteFromHash(window.location.hash));
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

/** Navigate to a route. */
export function navigate(route) {
  window.location.hash = getHashForRoute(route);
}

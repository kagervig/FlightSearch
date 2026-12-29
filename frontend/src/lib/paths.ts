/** Where each screen lives, so links to it change in one place. */

export const HOME_PATH = "/";
export const MULTI_CITY_PATH = "/multi-city";
export const ROUTE_BUILDER_PATH = "/routebuilder";
export const ROUTE_MAP_PATH = "/route-map";

/** Names a type of trip in the route builder's address, which opens it without asking for one. */
export const TRIP_TYPE_PARAM = "trip";

export const tripTypePath = (id: string) => `${ROUTE_BUILDER_PATH}?${TRIP_TYPE_PARAM}=${id}`;

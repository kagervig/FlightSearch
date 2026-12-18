package com.kristian.flightsearch.models;

import java.util.List;

/** A single route option for flying home — either a direct leg or a time-validated sequence of connecting legs. */
public record FlyHomeOption(boolean direct, List<RouteSearchResult> legs, int totalPrice, int totalDurationMinutes) {}

package com.kristian.flightsearch.models;

import java.util.List;

/** Response for the fly-home endpoint: one or more route options (direct and/or connecting), sorted cheapest first. */
public record FlyHomeResult(List<FlyHomeOption> options) {}

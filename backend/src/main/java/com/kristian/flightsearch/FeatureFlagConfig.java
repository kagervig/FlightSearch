package com.kristian.flightsearch;

/** Reads SERPAPI_ENABLED and ROUTESTACK_ENABLED from env vars once at startup.
 *  Both default to false when absent or set to any value other than "true". */
public class FeatureFlagConfig {

    public final boolean serpApiEnabled;
    public final boolean routeStackEnabled;

    private FeatureFlagConfig() {
        this.serpApiEnabled   = "true".equalsIgnoreCase(System.getenv("SERPAPI_ENABLED"));
        this.routeStackEnabled = "true".equalsIgnoreCase(System.getenv("ROUTESTACK_ENABLED"));
    }

    private static final FeatureFlagConfig INSTANCE = new FeatureFlagConfig();

    public static FeatureFlagConfig get() {
        return INSTANCE;
    }
}

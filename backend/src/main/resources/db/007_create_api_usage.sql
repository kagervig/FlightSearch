-- Searches made with paid flight APIs, counted here because RouteStack doesn't report what is left.
CREATE TABLE IF NOT EXISTS api_usage (
    provider   TEXT     NOT NULL,
    month      DATE     NOT NULL,
    used       INTEGER  NOT NULL  CHECK (used >= 0),
    PRIMARY KEY (provider, month)
);

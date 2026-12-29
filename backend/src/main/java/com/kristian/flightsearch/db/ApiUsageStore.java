package com.kristian.flightsearch.db;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;

import javax.sql.DataSource;

/** Counts one provider's paid searches per calendar month and refuses any that would pass the limit. */
public class ApiUsageStore {

    private final DataSource dataSource;
    private final String provider;
    private final int monthlyLimit;

    public ApiUsageStore(DataSource dataSource, String provider, int monthlyLimit) {
        this.dataSource = dataSource;
        this.provider = provider;
        this.monthlyLimit = monthlyLimit;
    }

    public int getMonthlyLimit() {
        return monthlyLimit;
    }

    /** Counts the searches before they are made. Returns false, counting nothing, if they don't all fit. */
    public boolean reserve(int searches, LocalDate today) throws SQLException {
        if (searches > monthlyLimit) return false;
        // One statement, so two searches at the same time can't both take the last of the allowance
        String sql = "INSERT INTO api_usage (provider, month, used) VALUES (?, ?, ?) "
                + "ON CONFLICT (provider, month) DO UPDATE SET used = api_usage.used + EXCLUDED.used "
                + "WHERE api_usage.used + EXCLUDED.used <= ?";
        try (Connection conn = dataSource.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, provider);
            pstmt.setDate(2, monthOf(today));
            pstmt.setInt(3, searches);
            pstmt.setInt(4, monthlyLimit);
            return pstmt.executeUpdate() == 1;
        }
    }

    /** Gives back searches that were counted but never made. */
    public void release(int searches, LocalDate today) throws SQLException {
        String sql = "UPDATE api_usage SET used = GREATEST(0, used - ?) WHERE provider = ? AND month = ?";
        try (Connection conn = dataSource.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, searches);
            pstmt.setString(2, provider);
            pstmt.setDate(3, monthOf(today));
            pstmt.executeUpdate();
        }
    }

    public int remaining(LocalDate today) throws SQLException {
        String sql = "SELECT used FROM api_usage WHERE provider = ? AND month = ?";
        try (Connection conn = dataSource.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, provider);
            pstmt.setDate(2, monthOf(today));
            try (ResultSet rs = pstmt.executeQuery()) {
                return rs.next() ? monthlyLimit - rs.getInt("used") : monthlyLimit;
            }
        }
    }

    private static Date monthOf(LocalDate day) {
        return Date.valueOf(day.withDayOfMonth(1));
    }
}

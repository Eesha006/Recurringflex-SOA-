package com.recurringflex.subscription.entity;

/**
 * Lifecycle states required by the problem statement: ACTIVE, EXPIRED, CANCELLED.
 * PENDING is a short-lived internal state that exists only between "row created"
 * and "payment authorization returned". A subscription never stays PENDING after
 * the activate call finishes.
 */
public enum SubscriptionStatus {
    PENDING,
    ACTIVE,
    EXPIRED,
    CANCELLED
}

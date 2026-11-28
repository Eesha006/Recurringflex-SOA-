package com.recurringflex.subscription.dto;

import com.recurringflex.subscription.entity.Subscription;

import java.time.LocalDateTime;

public class SubscriptionResponse {

    private Long id;
    private Long userId;
    private Long planId;
    private String planName;
    private LocalDateTime startDate;
    private LocalDateTime expiryDate;
    private String status;
    private Long lastPaymentId;
    private String message;

    public static SubscriptionResponse from(Subscription s, String planName, String message) {
        SubscriptionResponse r = new SubscriptionResponse();
        r.id = s.getId();
        r.userId = s.getUserId();
        r.planId = s.getPlanId();
        r.planName = planName;
        r.startDate = s.getStartDate();
        r.expiryDate = s.getExpiryDate();
        r.status = s.getStatus().name();
        r.lastPaymentId = s.getLastPaymentId();
        r.message = message;
        return r;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getPlanId() {
        return planId;
    }

    public String getPlanName() {
        return planName;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public LocalDateTime getExpiryDate() {
        return expiryDate;
    }

    public String getStatus() {
        return status;
    }

    public Long getLastPaymentId() {
        return lastPaymentId;
    }

    public String getMessage() {
        return message;
    }
}

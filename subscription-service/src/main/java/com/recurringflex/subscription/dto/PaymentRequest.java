package com.recurringflex.subscription.dto;

import java.math.BigDecimal;

/** Payload sent from SUBSCRIPTION-SERVICE to PAYMENT-SERVICE. */
public class PaymentRequest {

    private Long subscriptionId;
    private BigDecimal amount;

    public PaymentRequest() {
    }

    public PaymentRequest(Long subscriptionId, BigDecimal amount) {
        this.subscriptionId = subscriptionId;
        this.amount = amount;
    }

    public Long getSubscriptionId() {
        return subscriptionId;
    }

    public void setSubscriptionId(Long subscriptionId) {
        this.subscriptionId = subscriptionId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}

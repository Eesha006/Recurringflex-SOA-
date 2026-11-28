package com.recurringflex.subscription.dto;

import java.math.BigDecimal;

/** Payload received back from PAYMENT-SERVICE. */
public class PaymentResponse {

    private Long paymentId;
    private Long subscriptionId;
    private BigDecimal amount;
    private String status;
    private String message;

    public boolean isAuthorized() {
        return "AUTHORIZED".equalsIgnoreCase(status);
    }

    public Long getPaymentId() {
        return paymentId;
    }

    public void setPaymentId(Long paymentId) {
        this.paymentId = paymentId;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

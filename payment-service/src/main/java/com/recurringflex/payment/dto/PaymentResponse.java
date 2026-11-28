package com.recurringflex.payment.dto;

import com.recurringflex.payment.entity.Payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentResponse {

    private Long paymentId;
    private Long subscriptionId;
    private BigDecimal amount;
    private String status;
    private LocalDateTime paymentDate;
    private String message;

    public PaymentResponse() {
    }

    public static PaymentResponse from(Payment payment, String message) {
        PaymentResponse r = new PaymentResponse();
        r.paymentId = payment.getId();
        r.subscriptionId = payment.getSubscriptionId();
        r.amount = payment.getAmount();
        r.status = payment.getStatus().name();
        r.paymentDate = payment.getPaymentDate();
        r.message = message;
        return r;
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

    public LocalDateTime getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDateTime paymentDate) {
        this.paymentDate = paymentDate;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

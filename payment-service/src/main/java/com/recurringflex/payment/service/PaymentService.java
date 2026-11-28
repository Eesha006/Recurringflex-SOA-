package com.recurringflex.payment.service;

import com.recurringflex.payment.dto.PaymentRequest;
import com.recurringflex.payment.dto.PaymentResponse;
import com.recurringflex.payment.entity.Payment;
import com.recurringflex.payment.entity.PaymentStatus;
import com.recurringflex.payment.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

/**
 * MOCK payment engine. No Razorpay / Stripe / real gateway.
 *
 * Deterministic rule so the demo never surprises you:
 *   amount  > 0  -> AUTHORIZED
 *   amount <= 0  -> FAILED
 *
 * That gives you an easy way to demonstrate the failure path to your faculty:
 * create a plan with price 0 and try to activate it — the subscription will NOT become ACTIVE.
 */
@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public PaymentResponse authorize(PaymentRequest request) {
        BigDecimal amount = request.getAmount();

        boolean approved = amount != null && amount.compareTo(BigDecimal.ZERO) > 0;
        PaymentStatus status = approved ? PaymentStatus.AUTHORIZED : PaymentStatus.FAILED;

        Payment payment = new Payment(request.getSubscriptionId(), amount, status);
        payment = paymentRepository.save(payment);

        String message = approved
                ? "Mock payment authorized successfully"
                : "Mock payment failed: amount must be greater than 0";

        System.out.println("[PAYMENT-SERVICE] subscriptionId=" + request.getSubscriptionId()
                + " amount=" + amount + " -> " + status);

        return PaymentResponse.from(payment, message);
    }

    public List<PaymentResponse> findAll() {
        return paymentRepository.findAll().stream()
                .map(p -> PaymentResponse.from(p, "OK"))
                .toList();
    }

    public List<PaymentResponse> findBySubscriptionId(Long subscriptionId) {
        return paymentRepository.findBySubscriptionId(subscriptionId).stream()
                .map(p -> PaymentResponse.from(p, "OK"))
                .toList();
    }
}

package com.recurringflex.payment.controller;

import com.recurringflex.payment.dto.PaymentRequest;
import com.recurringflex.payment.dto.PaymentResponse;
import com.recurringflex.payment.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    /** Called by SUBSCRIPTION-SERVICE during activate/renew, and directly from Postman for testing. */
    @PostMapping("/authorize")
    public ResponseEntity<PaymentResponse> authorize(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(paymentService.authorize(request));
    }

    @GetMapping
    public ResponseEntity<List<PaymentResponse>> all() {
        return ResponseEntity.ok(paymentService.findAll());
    }

    @GetMapping("/subscription/{subscriptionId}")
    public ResponseEntity<List<PaymentResponse>> bySubscription(@PathVariable Long subscriptionId) {
        return ResponseEntity.ok(paymentService.findBySubscriptionId(subscriptionId));
    }
}

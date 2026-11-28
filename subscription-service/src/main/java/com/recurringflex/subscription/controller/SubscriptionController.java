package com.recurringflex.subscription.controller;

import com.recurringflex.subscription.dto.ActivateRequest;
import com.recurringflex.subscription.dto.PlanRequest;
import com.recurringflex.subscription.dto.SubscriptionResponse;
import com.recurringflex.subscription.entity.SubscriptionPlan;
import com.recurringflex.subscription.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * All of these endpoints sit behind the API Gateway's JWT filter,
 * so every call needs: Authorization: Bearer <token>
 */
@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    // ---------------- PLANS ----------------

    @PostMapping("/plans")
    public ResponseEntity<SubscriptionPlan> createPlan(@Valid @RequestBody PlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subscriptionService.createPlan(request));
    }

    @GetMapping("/plans")
    public ResponseEntity<List<SubscriptionPlan>> getPlans() {
        return ResponseEntity.ok(subscriptionService.getAllPlans());
    }

    @GetMapping("/plans/{id}")
    public ResponseEntity<SubscriptionPlan> getPlan(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.getPlan(id));
    }

    // ---------------- LIFECYCLE ----------------

    @PostMapping("/activate")
    public ResponseEntity<SubscriptionResponse> activate(@Valid @RequestBody ActivateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subscriptionService.activate(request));
    }

    @PostMapping("/{id}/renew")
    public ResponseEntity<SubscriptionResponse> renew(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.renew(id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<SubscriptionResponse> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.cancel(id));
    }

    // ---------------- READS ----------------

    @GetMapping("/{id}")
    public ResponseEntity<SubscriptionResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(subscriptionService.getById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SubscriptionResponse>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(subscriptionService.getByUserId(userId));
    }

    @GetMapping
    public ResponseEntity<List<SubscriptionResponse>> getAll() {
        return ResponseEntity.ok(subscriptionService.getAll());
    }
}

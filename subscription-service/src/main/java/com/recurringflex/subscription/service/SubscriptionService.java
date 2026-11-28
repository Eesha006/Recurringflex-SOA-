package com.recurringflex.subscription.service;

import com.recurringflex.subscription.client.PaymentClient;
import com.recurringflex.subscription.dto.*;
import com.recurringflex.subscription.entity.Subscription;
import com.recurringflex.subscription.entity.SubscriptionPlan;
import com.recurringflex.subscription.entity.SubscriptionStatus;
import com.recurringflex.subscription.exception.ApiException;
import com.recurringflex.subscription.repository.SubscriptionPlanRepository;
import com.recurringflex.subscription.repository.SubscriptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final PaymentClient paymentClient;

    public SubscriptionService(SubscriptionRepository subscriptionRepository,
                               SubscriptionPlanRepository planRepository,
                               PaymentClient paymentClient) {
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
        this.paymentClient = paymentClient;
    }

    // ---------------------------------------------------------------- PLANS

    public SubscriptionPlan createPlan(PlanRequest request) {
        if (planRepository.existsByName(request.getName())) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "A plan already exists with name: " + request.getName());
        }
        return planRepository.save(new SubscriptionPlan(
                request.getName(), request.getPrice(), request.getDurationInDays()));
    }

    public List<SubscriptionPlan> getAllPlans() {
        return planRepository.findAll();
    }

    public SubscriptionPlan getPlan(Long id) {
        return planRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Plan not found with id: " + id));
    }

    // -------------------------------------------------- ACTIVATE (with payment)

    /**
     * ACTIVATION FLOW
     * 1. Look up the plan (gives us price + duration).
     * 2. Persist the subscription as PENDING so we have a real subscriptionId.
     * 3. Call PAYMENT-SERVICE over HTTP through Eureka to authorize plan.price.
     * 4. AUTHORIZED -> status ACTIVE, expiryDate = now + durationInDays.
     *    FAILED     -> status CANCELLED and a 402 is returned. It never becomes ACTIVE.
     */
    @Transactional(noRollbackFor = ApiException.class)
    public SubscriptionResponse activate(ActivateRequest request) {
        SubscriptionPlan plan = getPlan(request.getPlanId());

        LocalDateTime now = LocalDateTime.now();

        Subscription subscription = new Subscription(
                request.getUserId(),
                plan.getId(),
                now,
                now.plusDays(plan.getDurationInDays()),
                SubscriptionStatus.PENDING
        );
        subscription = subscriptionRepository.save(subscription);

        PaymentResponse payment;
        try {
            payment = paymentClient.authorizePayment(subscription.getId(), plan.getPrice());
        } catch (ApiException e) {
            // payment-service unreachable: never leave a PENDING row behind
            subscription.setStatus(SubscriptionStatus.CANCELLED);
            subscriptionRepository.save(subscription);
            throw e;
        }
        subscription.setLastPaymentId(payment.getPaymentId());

        if (!payment.isAuthorized()) {
            subscription.setStatus(SubscriptionStatus.CANCELLED);
            subscriptionRepository.save(subscription);
            throw new ApiException(HttpStatus.PAYMENT_REQUIRED,
                    "Payment " + payment.getStatus() + " (paymentId=" + payment.getPaymentId()
                            + "). Subscription " + subscription.getId() + " was NOT activated.");
        }

        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription = subscriptionRepository.save(subscription);

        return SubscriptionResponse.from(subscription, plan.getName(),
                "Subscription ACTIVE. Payment authorized by PAYMENT-SERVICE (paymentId="
                        + payment.getPaymentId() + ")");
    }

    // ------------------------------------------------------------------ RENEW

    /**
     * Renewal also goes through PAYMENT-SERVICE.
     * If the subscription has not expired yet, the new expiry is stacked on top of
     * the current expiry. If it already expired, the new period starts from now.
     */
    @Transactional(noRollbackFor = ApiException.class)
    public SubscriptionResponse renew(Long subscriptionId) {
        Subscription subscription = getEntity(subscriptionId);

        if (subscription.getStatus() == SubscriptionStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Subscription " + subscriptionId + " is CANCELLED and cannot be renewed.");
        }

        SubscriptionPlan plan = getPlan(subscription.getPlanId());

        PaymentResponse payment = paymentClient.authorizePayment(subscription.getId(), plan.getPrice());
        subscription.setLastPaymentId(payment.getPaymentId());

        if (!payment.isAuthorized()) {
            subscriptionRepository.save(subscription);
            throw new ApiException(HttpStatus.PAYMENT_REQUIRED,
                    "Payment " + payment.getStatus() + ". Subscription " + subscriptionId + " was NOT renewed.");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime base = subscription.getExpiryDate().isAfter(now) ? subscription.getExpiryDate() : now;

        subscription.setExpiryDate(base.plusDays(plan.getDurationInDays()));
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription = subscriptionRepository.save(subscription);

        return SubscriptionResponse.from(subscription, plan.getName(),
                "Subscription renewed for " + plan.getDurationInDays()
                        + " more days (paymentId=" + payment.getPaymentId() + ")");
    }

    // ----------------------------------------------------------------- CANCEL

    @Transactional
    public SubscriptionResponse cancel(Long subscriptionId) {
        Subscription subscription = getEntity(subscriptionId);

        if (subscription.getStatus() == SubscriptionStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Subscription " + subscriptionId + " is already CANCELLED.");
        }

        subscription.setStatus(SubscriptionStatus.CANCELLED);
        subscription = subscriptionRepository.save(subscription);

        return SubscriptionResponse.from(subscription, planNameOf(subscription),
                "Subscription cancelled successfully");
    }

    // ------------------------------------------------------------------ READS

    public SubscriptionResponse getById(Long id) {
        Subscription subscription = refreshExpiry(getEntity(id));
        return SubscriptionResponse.from(subscription, planNameOf(subscription), "OK");
    }

    public List<SubscriptionResponse> getByUserId(Long userId) {
        return subscriptionRepository.findByUserId(userId).stream()
                .map(this::refreshExpiry)
                .map(s -> SubscriptionResponse.from(s, planNameOf(s), "OK"))
                .toList();
    }

    public List<SubscriptionResponse> getAll() {
        return subscriptionRepository.findAll().stream()
                .map(this::refreshExpiry)
                .map(s -> SubscriptionResponse.from(s, planNameOf(s), "OK"))
                .toList();
    }

    // --------------------------------------------------------------- INTERNAL

    private Subscription getEntity(Long id) {
        return subscriptionRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Subscription not found with id: " + id));
    }

    private String planNameOf(Subscription s) {
        return planRepository.findById(s.getPlanId())
                .map(SubscriptionPlan::getName)
                .orElse("UNKNOWN");
    }

    /** Lazily flips ACTIVE -> EXPIRED when the expiry date has passed. */
    private Subscription refreshExpiry(Subscription s) {
        if (s.getStatus() == SubscriptionStatus.ACTIVE
                && s.getExpiryDate().isBefore(LocalDateTime.now())) {
            s.setStatus(SubscriptionStatus.EXPIRED);
            return subscriptionRepository.save(s);
        }
        return s;
    }

    /** Bulk expiry sweep, used by the scheduled job. */
    @Transactional
    public int expireOverdueSubscriptions() {
        List<Subscription> overdue = subscriptionRepository
                .findByStatusAndExpiryDateBefore(SubscriptionStatus.ACTIVE, LocalDateTime.now());
        overdue.forEach(s -> s.setStatus(SubscriptionStatus.EXPIRED));
        subscriptionRepository.saveAll(overdue);
        return overdue.size();
    }
}

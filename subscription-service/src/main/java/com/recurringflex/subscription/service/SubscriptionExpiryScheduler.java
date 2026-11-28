package com.recurringflex.subscription.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Automated lifecycle tracking: every 60 seconds any ACTIVE subscription whose
 * expiryDate has passed is moved to EXPIRED.
 */
@Component
public class SubscriptionExpiryScheduler {

    private final SubscriptionService subscriptionService;

    public SubscriptionExpiryScheduler(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @Scheduled(fixedRateString = "${subscription.expiry-check-ms:60000}")
    public void expireSubscriptions() {
        int count = subscriptionService.expireOverdueSubscriptions();
        if (count > 0) {
            System.out.println("[SUBSCRIPTION-SERVICE] Expiry sweep: moved " + count
                    + " subscription(s) to EXPIRED");
        }
    }
}

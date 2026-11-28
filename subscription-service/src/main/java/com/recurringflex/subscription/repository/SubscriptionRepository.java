package com.recurringflex.subscription.repository;

import com.recurringflex.subscription.entity.Subscription;
import com.recurringflex.subscription.entity.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    List<Subscription> findByUserId(Long userId);

    List<Subscription> findByStatusAndExpiryDateBefore(SubscriptionStatus status, LocalDateTime dateTime);
}

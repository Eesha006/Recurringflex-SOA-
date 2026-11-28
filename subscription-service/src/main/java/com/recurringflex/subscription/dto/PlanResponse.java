package com.recurringflex.subscription.dto;

import com.recurringflex.subscription.entity.SubscriptionPlan;

import java.math.BigDecimal;

public class PlanResponse {

    private Long id;
    private String name;
    private BigDecimal price;
    private Integer durationInDays;

    public PlanResponse(SubscriptionPlan plan) {
        this.id = plan.getId();
        this.name = plan.getName();
        this.price = plan.getPrice();
        this.durationInDays = plan.getDurationInDays();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public Integer getDurationInDays() {
        return durationInDays;
    }
}

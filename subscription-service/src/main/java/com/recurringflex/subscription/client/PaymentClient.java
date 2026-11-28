package com.recurringflex.subscription.client;

import com.recurringflex.subscription.dto.PaymentRequest;
import com.recurringflex.subscription.dto.PaymentResponse;
import com.recurringflex.subscription.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;

/**
 * SERVICE-TO-SERVICE COMMUNICATION
 * --------------------------------
 * SUBSCRIPTION-SERVICE  --HTTP POST-->  PAYMENT-SERVICE /api/payments/authorize
 *
 * The URL is "http://PAYMENT-SERVICE/api/payments/authorize" — note there is NO
 * host or port. "PAYMENT-SERVICE" is the logical name that payment-service
 * registered under in Eureka. The @LoadBalanced RestTemplate asks Eureka for a
 * live instance of that service and rewrites the URL to the real host:port
 * (localhost:8083) at call time. If you ever run two copies of payment-service,
 * the calls are load balanced between them automatically.
 */
@Component
public class PaymentClient {

    private final RestTemplate restTemplate;

    @Value("${payment.service.name:PAYMENT-SERVICE}")
    private String paymentServiceName;

    public PaymentClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public PaymentResponse authorizePayment(Long subscriptionId, BigDecimal amount) {
        String url = "http://" + paymentServiceName + "/api/payments/authorize";

        System.out.println("[SUBSCRIPTION-SERVICE] Calling PAYMENT-SERVICE at " + url
                + " for subscriptionId=" + subscriptionId + ", amount=" + amount);

        try {
            PaymentResponse response =
                    restTemplate.postForObject(url, new PaymentRequest(subscriptionId, amount), PaymentResponse.class);

            if (response == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Empty response from PAYMENT-SERVICE");
            }

            System.out.println("[SUBSCRIPTION-SERVICE] PAYMENT-SERVICE responded: " + response.getStatus());
            return response;

        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Could not reach PAYMENT-SERVICE. Is it running and registered in Eureka? Cause: "
                            + e.getMessage());
        }
    }
}

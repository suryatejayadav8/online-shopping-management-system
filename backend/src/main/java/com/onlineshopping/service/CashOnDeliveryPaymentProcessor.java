package com.onlineshopping.service;

import com.onlineshopping.entity.Order;
import com.onlineshopping.entity.PaymentMethod;
import com.onlineshopping.entity.PaymentStatus;
import org.springframework.stereotype.Component;

@Component
public class CashOnDeliveryPaymentProcessor implements PaymentProcessor {

    @Override
    public PaymentMethod supportedMethod() {
        return PaymentMethod.CASH_ON_DELIVERY;
    }

    @Override
    public PaymentStatus initiatePayment(Order order) {
        // Payment is collected upon physical delivery; no card data is collected or stored.
        return PaymentStatus.PENDING;
    }
}

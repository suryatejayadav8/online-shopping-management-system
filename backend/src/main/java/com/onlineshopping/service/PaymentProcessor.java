package com.onlineshopping.service;

import com.onlineshopping.entity.Order;
import com.onlineshopping.entity.PaymentMethod;
import com.onlineshopping.entity.PaymentStatus;

public interface PaymentProcessor {
    PaymentMethod supportedMethod();
    PaymentStatus initiatePayment(Order order);
}

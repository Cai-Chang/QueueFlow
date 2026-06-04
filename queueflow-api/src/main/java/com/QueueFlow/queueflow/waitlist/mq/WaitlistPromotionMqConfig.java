package com.QueueFlow.queueflow.waitlist.mq;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class WaitlistPromotionMqConfig {

    public static final String EXCHANGE = "queueflow.waitlist.exchange";
    public static final String QUEUE = "queueflow.waitlist.promotion.queue";
    public static final String ROUTING_KEY = "waitlist.promotion";

    @Bean
    public DirectExchange waitlistExchange() {
        return new DirectExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue waitlistPromotionQueue() {
        return new Queue(QUEUE, true);
    }

    @Bean
    public Binding waitlistPromotionBinding() {
        return BindingBuilder.bind(waitlistPromotionQueue())
                .to(waitlistExchange())
                .with(ROUTING_KEY);
    }

    @Bean
    public MessageConverter jacksonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}

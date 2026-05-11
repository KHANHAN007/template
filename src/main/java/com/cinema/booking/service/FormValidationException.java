package com.cinema.booking.service;

public class FormValidationException extends RuntimeException {

    private final String field;

    public FormValidationException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}

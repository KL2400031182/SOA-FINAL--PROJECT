package com.precisionauto.booking.dto;

public class CollisionResponse {
    private String message;
    private boolean available;

    public CollisionResponse() {
    }

    public CollisionResponse(String message, boolean available) {
        this.message = message;
        this.available = available;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }
}

package com.precisionauto.auth.dto;

public class RefreshRequest {
    private String token;

    public RefreshRequest() {}

    public RefreshRequest(String token) {
        this.token = token;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}

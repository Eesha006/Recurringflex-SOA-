package com.recurringflex.user.dto;

public class ApiMessage {

    private String message;
    private Object data;

    public ApiMessage(String message) {
        this.message = message;
    }

    public ApiMessage(String message, Object data) {
        this.message = message;
        this.data = data;
    }

    public String getMessage() {
        return message;
    }

    public Object getData() {
        return data;
    }
}

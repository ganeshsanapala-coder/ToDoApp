package com.example.ToDoApp.exceptions;

public class TaskNotFoundException extends RuntimeException{
    public TaskNotFoundException(String Message){
        super(Message);
    }
}

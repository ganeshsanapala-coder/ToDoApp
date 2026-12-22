package com.example.ToDoApp.dto;

import com.example.ToDoApp.enums.TaskPriority;
import com.example.ToDoApp.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class TaskRequestDTO {
    @NotBlank(message = "Title cannot be Blank ,Please Enter a Valid Title")
    private String title;

    @NotBlank(message = "Description cannot be Blank ,Please Enter a Valid Description")
    private String description;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    @NotNull(message = "Task Priority cannot be Blank ,Please Assign a Priority")
    private TaskPriority priority;

    @NotNull(message = "Task Status cannot be Blank ,Please Enter a Valid Task Status")
    private TaskStatus status;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public TaskPriority getPriority() {
        return priority;
    }

    public void setPriority(TaskPriority priority) {
        this.priority = priority;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

}

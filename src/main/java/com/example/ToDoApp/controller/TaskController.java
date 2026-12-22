package com.example.ToDoApp.controller;

import com.example.ToDoApp.dto.TaskRequestDTO;
import com.example.ToDoApp.dto.TaskResponseDTO;
import com.example.ToDoApp.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/tasks")
public class TaskController {

    public TaskService taskService;
    public TaskController(TaskService taskService){
        this.taskService = taskService;
    }

    //POST Task
    @PostMapping("/create")
    public ResponseEntity<TaskResponseDTO> createTask(@Valid @RequestBody TaskRequestDTO dto){
        TaskResponseDTO response = taskService.createTask(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    //GET Task by ID
    @GetMapping("/getTask/{id}")
    public ResponseEntity<TaskResponseDTO> getTaskByID(@PathVariable("id")Long id){
        TaskResponseDTO getTask =  taskService.getTaskById(id);
        return ResponseEntity.status(HttpStatus.OK)
                .body(getTask);
    }

    //GET all Tasks by ID
    @GetMapping("/getallTasks")
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks(){
        List <TaskResponseDTO> getAllTasks = taskService.getAllTasks();
        return ResponseEntity.status(HttpStatus.OK)
                .body(getAllTasks);
    }

    //PUT Task
    @PutMapping("/updateTask/{id}")
    public ResponseEntity<TaskResponseDTO> updateTask(@PathVariable("id")Long id,
                                                      @RequestBody TaskRequestDTO requestDTO){
        TaskResponseDTO response = taskService.updateTask(id,requestDTO);
        return ResponseEntity.status(HttpStatus.OK)
                .body(response);
    }

    //Delete Task
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteTask(@PathVariable("id")Long id){
        taskService.deleteTask(id);
        return ResponseEntity.status(HttpStatus.OK).body("Task with ID: "+id+" has been deleted Successfully!");
    }

}

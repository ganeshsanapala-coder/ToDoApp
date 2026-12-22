package com.example.ToDoApp.service;

import com.example.ToDoApp.dto.TaskRequestDTO;
import com.example.ToDoApp.dto.TaskResponseDTO;
import com.example.ToDoApp.entity.Task;
import com.example.ToDoApp.enums.TaskPriority;
import com.example.ToDoApp.enums.TaskStatus;
import com.example.ToDoApp.exceptions.TaskNotFoundException;
import com.example.ToDoApp.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;

@Service
public class TaskService {

    public TaskRepository taskRepository;
    //Pass flow to Repository Layer
    TaskService(TaskRepository taskRepository){
        this.taskRepository = taskRepository;
    }
    //Create Task
    public TaskResponseDTO createTask(TaskRequestDTO requestDTO){
       //Convert DTO to Entity
        Task task = new Task();
        task.setTitle(requestDTO.getTitle());
        task.setDescription(requestDTO.getDescription());
        task.setDueDate(requestDTO.getDueDate());
        task.setPriority(requestDTO.getPriority());
        task.setStatus(requestDTO.getStatus());
        task.setCreatedAt(LocalDateTime.now());

        Task createdTask = taskRepository.save(task);

        //Convert Entity to DTO
        TaskResponseDTO responseDTO = new TaskResponseDTO();
        responseDTO.setId(createdTask.getId());
        responseDTO.setTitle(createdTask.getTitle());
        responseDTO.setDescription(createdTask.getDescription());
        responseDTO.setDueDate(createdTask.getDueDate());
        responseDTO.setPriority(createdTask.getPriority());
        responseDTO.setStatus(createdTask.getStatus());
        responseDTO.setCreatedAt(createdTask.getCreatedAt());

        return responseDTO;
    }

    //Get Task by ID
    public TaskResponseDTO getTaskById(Long id){
        Task findTask = taskRepository.findById(id).orElseThrow(()-> new TaskNotFoundException("Task not found with ID: " + id));

        TaskResponseDTO response = new TaskResponseDTO();
        response.setId(findTask.getId());
        response.setTitle(findTask.getTitle());
        response.setDescription(findTask.getDescription());
        response.setDueDate(findTask.getDueDate());
        response.setPriority(findTask.getPriority());
        response.setStatus(findTask.getStatus());
        response.setCreatedAt(findTask.getCreatedAt());
        response.setUpdatedAt(findTask.getUpdatedAt());

        return response;
    }

    // GET all Tasks
    public List<TaskResponseDTO> getAllTasks() {
        List<Task> tasks = taskRepository.findAll();
        List<TaskResponseDTO> responseList = new ArrayList<>();

        for (Task task : tasks) {
            TaskResponseDTO response = new TaskResponseDTO();
            response.setId(task.getId());
            response.setTitle(task.getTitle());
            response.setDescription(task.getDescription());
            response.setDueDate(task.getDueDate());
            response.setPriority(task.getPriority());
            response.setStatus(task.getStatus());
            response.setCreatedAt(task.getCreatedAt());
            response.setUpdatedAt(task.getUpdatedAt());

            responseList.add(response);
        }

        return responseList;
    }

    //UPDATE Task
    public TaskResponseDTO updateTask(Long id , TaskRequestDTO requestDTO){
      Task findTask = taskRepository.findById(id).orElse(null);
      if(findTask == null){
          return null;
      }
      //Convert DTO to Entity
        findTask.setTitle(requestDTO.getTitle());
        findTask.setDescription(requestDTO.getDescription());
        findTask.setDueDate(requestDTO.getDueDate());
        findTask.setPriority(requestDTO.getPriority());
        findTask.setStatus(requestDTO.getStatus());
        findTask.setUpdatedAt(LocalDateTime.now());

        Task updatedTask = taskRepository.save(findTask);

      //Convert Entity to DTO
        TaskResponseDTO response = new TaskResponseDTO();
        response.setId(updatedTask.getId());
        response.setTitle(updatedTask.getTitle());
        response.setDescription(updatedTask.getDescription());
        response.setDueDate(updatedTask.getDueDate());
        response.setPriority(updatedTask.getPriority());
        response.setStatus(updatedTask.getStatus());
        response.setCreatedAt(updatedTask.getCreatedAt());
        response.setUpdatedAt(updatedTask.getUpdatedAt());

        return response;
    }

    //Delete Task
    public Boolean deleteTask(Long id){
       Task findTask = taskRepository.findById(id).orElse(null);
       if(findTask == null){
           return null;
       }
       taskRepository.deleteById(id);
       return true;
    }

}

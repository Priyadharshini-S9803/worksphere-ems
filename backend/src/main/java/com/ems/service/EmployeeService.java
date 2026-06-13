package com.ems.service;

import com.ems.model.ActivityLog;
import com.ems.model.Employee;
import com.ems.repository.ActivityLogRepository;
import com.ems.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private ActivityLogRepository activityLogRepository;

    // Get currently logged-in user's email
    private String getCurrentUser() {
        try {
            return SecurityContextHolder.getContext()
                    .getAuthentication().getName();
        } catch (Exception e) {
            return "System";
        }
    }

    // Log activity helper
    private void logActivity(String action, String employeeName, String department) {
        ActivityLog log = new ActivityLog();
        log.setAction(action);
        log.setEmployeeName(employeeName);
        log.setDepartment(department);
        log.setTimestamp(LocalDateTime.now());
        log.setPerformedBy(getCurrentUser());
        activityLogRepository.save(log);
    }

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }

    public Employee addEmployee(Employee employee) {
        Employee saved = employeeRepository.save(employee);
        logActivity("ADDED", saved.getEmployeeName(), saved.getDepartment());
        return saved;
    }

    public Employee updateEmployee(Long id, Employee updatedEmployee) {
        Employee existing = getEmployeeById(id);
        existing.setEmployeeName(updatedEmployee.getEmployeeName());
        existing.setDepartment(updatedEmployee.getDepartment());
        existing.setSalary(updatedEmployee.getSalary());
        existing.setJoiningDate(updatedEmployee.getJoiningDate());
        existing.setStatus(updatedEmployee.getStatus());
        Employee saved = employeeRepository.save(existing);
        logActivity("UPDATED", saved.getEmployeeName(), saved.getDepartment());
        return saved;
    }

    public void deleteEmployee(Long id) {
        Employee emp = getEmployeeById(id);
        logActivity("DELETED", emp.getEmployeeName(), emp.getDepartment());
        employeeRepository.deleteById(id);
    }

    public List<Employee> searchEmployees(String name) {
        return employeeRepository.findByEmployeeNameContainingIgnoreCase(name);
    }

    public long getActiveCount() {
        return employeeRepository.countByStatus("ACTIVE");
    }

    public long getTotalCount() {
        return employeeRepository.count();
    }
}
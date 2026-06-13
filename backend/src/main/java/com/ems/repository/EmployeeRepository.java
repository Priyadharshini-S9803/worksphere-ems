package com.ems.repository;

import com.ems.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

// JpaRepository gives free CRUD — we add custom search methods below
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Search employees by name (used in search feature)
    List<Employee> findByEmployeeNameContainingIgnoreCase(String name);

    // Get employees by department
    List<Employee> findByDepartment(String department);

    // Get only active employees
    List<Employee> findByStatus(String status);

    // Count active employees (used in dashboard)
    long countByStatus(String status);

    // Count employees by department (used in dashboard)
    long countByDepartment(String department);
}
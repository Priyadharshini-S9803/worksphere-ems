package com.ems.controller;

import com.ems.model.ActivityLog;
import com.ems.model.Employee;
import com.ems.repository.ActivityLogRepository;
import com.ems.repository.EmployeeRepository;
import com.ems.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private ActivityLogRepository activityLogRepository;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        List<Employee> allEmployees = employeeService.getAllEmployees();
        LocalDate today = LocalDate.now();

        // ── Basic Stats ────────────────────────────────
        stats.put("totalEmployees", employeeService.getTotalCount());
        stats.put("activeEmployees", employeeService.getActiveCount());

        // Recently joined
        LocalDate thirtyDaysAgo = today.minusDays(30);
        List<Employee> recentlyJoined = allEmployees.stream()
                .filter(e -> e.getJoiningDate().isAfter(thirtyDaysAgo))
                .collect(Collectors.toList());
        stats.put("recentlyJoined", recentlyJoined);
        stats.put("recentlyJoinedCount", recentlyJoined.size());

        // Department count
        long deptCount = allEmployees.stream()
                .map(Employee::getDepartment).distinct().count();
        stats.put("departmentCount", deptCount);

        // Most active department
        allEmployees.stream()
                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()))
                .entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .ifPresent(e -> stats.put("mostActiveDepartment", e.getKey()));

        stats.put("insightJoined",
                recentlyJoined.size() + " employees joined in the last 30 days");

        // ── Activity Feed ──────────────────────────────
        List<ActivityLog> recentLogs = activityLogRepository
                .findTop10ByOrderByTimestampDesc();
        List<Map<String, String>> activityFeed = recentLogs.stream().map(log -> {
            Map<String, String> item = new HashMap<>();
            item.put("action", log.getAction());
            item.put("employeeName", log.getEmployeeName());
            item.put("department", log.getDepartment());
            item.put("performedBy", log.getPerformedBy());
            item.put("timestamp", log.getTimestamp().toString());
            return item;
        }).collect(Collectors.toList());
        stats.put("activityFeed", activityFeed);

        // ── Work Anniversaries ─────────────────────────
        LocalDate weekEnd = today.plusDays(7);
        List<Map<String, String>> anniversaries = allEmployees.stream()
                .filter(e -> {
                    LocalDate joining = e.getJoiningDate();
                    LocalDate thisYearAnniversary = joining.withYear(today.getYear());
                    return !thisYearAnniversary.isBefore(today)
                            && thisYearAnniversary.isBefore(weekEnd)
                            && joining.isBefore(today);
                })
                .map(e -> {
                    Map<String, String> item = new HashMap<>();
                    item.put("employeeName", e.getEmployeeName());
                    item.put("department", e.getDepartment());
                    int years = today.getYear() - e.getJoiningDate().getYear();
                    item.put("years", String.valueOf(years));
                    return item;
                }).collect(Collectors.toList());
        stats.put("anniversaries", anniversaries);

        // ── SALARY COST CALCULATOR ─────────────────────
        // Total monthly payroll
        double totalMonthlyCost = allEmployees.stream()
                .filter(e -> "ACTIVE".equals(e.getStatus()))
                .mapToDouble(Employee::getSalary)
                .sum();
        stats.put("totalMonthlyCost", totalMonthlyCost);
        stats.put("totalAnnualCost", totalMonthlyCost * 12);

        // Per department monthly cost
        Map<String, Double> deptMonthlyCost = allEmployees.stream()
                .filter(e -> "ACTIVE".equals(e.getStatus()))
                .collect(Collectors.groupingBy(
                        Employee::getDepartment,
                        Collectors.summingDouble(Employee::getSalary)
                ));
        stats.put("deptMonthlyCost", deptMonthlyCost);

        // Highest cost department
        deptMonthlyCost.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .ifPresent(e -> stats.put("highestCostDept", e.getKey()));

        // ── ATTRITION RISK PREDICTOR ───────────────────
        // Calculate dept average salaries
        Map<String, Double> deptAvgSalary = allEmployees.stream()
                .collect(Collectors.groupingBy(
                        Employee::getDepartment,
                        Collectors.averagingDouble(Employee::getSalary)
                ));

        List<Map<String, Object>> riskEmployees = allEmployees.stream()
                .filter(e -> "ACTIVE".equals(e.getStatus()))
                .map(e -> {
                    Map<String, Object> risk = new HashMap<>();
                    risk.put("id", e.getId());
                    risk.put("employeeName", e.getEmployeeName());
                    risk.put("department", e.getDepartment());
                    risk.put("salary", e.getSalary());
                    risk.put("joiningDate", e.getJoiningDate().toString());

                    double avgSalary = deptAvgSalary.getOrDefault(e.getDepartment(), e.getSalary());
                    long tenureMonths = java.time.temporal.ChronoUnit.MONTHS.between(
                            e.getJoiningDate(), today);

                    // Risk scoring logic
                    int riskScore = 0;

                    // Salary below dept average → risk
                    if (e.getSalary() < avgSalary * 0.85) riskScore += 40;
                    else if (e.getSalary() < avgSalary * 0.95) riskScore += 20;

                    // Long tenure with no salary growth signal → risk
                    if (tenureMonths > 36) riskScore += 30;
                    else if (tenureMonths > 24) riskScore += 15;
                    else if (tenureMonths > 12) riskScore += 5;

                    // Salary far below 50k → basic pay risk
                    if (e.getSalary() < 30000) riskScore += 20;
                    else if (e.getSalary() < 50000) riskScore += 10;

                    // Determine risk level
                    String riskLevel;
                    String riskColor;
                    if (riskScore >= 60) {
                        riskLevel = "HIGH";
                        riskColor = "red";
                    } else if (riskScore >= 30) {
                        riskLevel = "MEDIUM";
                        riskColor = "yellow";
                    } else {
                        riskLevel = "LOW";
                        riskColor = "green";
                    }

                    risk.put("riskLevel", riskLevel);
                    risk.put("riskColor", riskColor);
                    risk.put("riskScore", riskScore);
                    risk.put("deptAvgSalary", Math.round(avgSalary));
                    risk.put("salaryVsAvg",
                            e.getSalary() >= avgSalary ? "above" : "below");
                    risk.put("tenureMonths", tenureMonths);

                    return risk;
                })
                .sorted((a, b) -> (int) b.get("riskScore") - (int) a.get("riskScore"))
                .collect(Collectors.toList());

        stats.put("attritionRisk", riskEmployees);

        // Risk summary counts
        long highRisk = riskEmployees.stream()
                .filter(r -> "HIGH".equals(r.get("riskLevel"))).count();
        long mediumRisk = riskEmployees.stream()
                .filter(r -> "MEDIUM".equals(r.get("riskLevel"))).count();
        long lowRisk = riskEmployees.stream()
                .filter(r -> "LOW".equals(r.get("riskLevel"))).count();

        stats.put("highRiskCount", highRisk);
        stats.put("mediumRiskCount", mediumRisk);
        stats.put("lowRiskCount", lowRisk);

        return ResponseEntity.ok(stats);
    }

    // ── HEADCOUNT PLANNING API ─────────────────────────
    @PostMapping("/headcount")
    public ResponseEntity<Map<String, Object>> getHeadcountAnalysis(
            @RequestBody Map<String, Object> targets) {

        List<Employee> allEmployees = employeeService.getAllEmployees();

        // Current count per department
        Map<String, Long> currentCount = allEmployees.stream()
                .filter(e -> "ACTIVE".equals(e.getStatus()))
                .collect(Collectors.groupingBy(
                        Employee::getDepartment, Collectors.counting()));

        // Build analysis
        List<Map<String, Object>> analysis = new ArrayList<>();

        Set<String> allDepts = new HashSet<>();
        allDepts.addAll(currentCount.keySet());
        allDepts.addAll(targets.keySet());

        for (String dept : allDepts) {
            Map<String, Object> deptData = new HashMap<>();
            long current = currentCount.getOrDefault(dept, 0L);

            // Safely parse target value — handles both Integer and String
            int target = 0;
            Object targetVal = targets.get(dept);
            if (targetVal != null) {
                if (targetVal instanceof Integer) {
                    target = (Integer) targetVal;
                } else if (targetVal instanceof Number) {
                    target = ((Number) targetVal).intValue();
                } else {
                    try {
                        target = Integer.parseInt(targetVal.toString());
                    } catch (Exception e) {
                        target = 0;
                    }
                }
            }

            long gap = target - current;

            deptData.put("department", dept);
            deptData.put("current", current);
            deptData.put("target", target);
            deptData.put("gap", gap);

            if (gap > 0) deptData.put("status", "UNDERSTAFFED");
            else if (gap < 0) deptData.put("status", "OVERSTAFFED");
            else deptData.put("status", "OPTIMAL");

            analysis.add(deptData);
        }

        // Sort by absolute gap descending
        analysis.sort((a, b) -> {
            long gapA = Math.abs((long) a.get("gap"));
            long gapB = Math.abs((long) b.get("gap"));
            return Long.compare(gapB, gapA);
        });

        // Total calculations
        long totalTarget = targets.values().stream()
                .mapToLong(v -> {
                    if (v instanceof Number) return ((Number) v).longValue();
                    try { return Long.parseLong(v.toString()); }
                    catch (Exception e) { return 0L; }
                }).sum();

        long totalCurrent = currentCount.values().stream()
                .mapToLong(Long::longValue).sum();

        Map<String, Object> result = new HashMap<>();
        result.put("analysis", analysis);
        result.put("totalTarget", totalTarget);
        result.put("totalCurrent", totalCurrent);

        return ResponseEntity.ok(result);
    }
}
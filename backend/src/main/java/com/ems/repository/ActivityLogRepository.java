package com.ems.repository;

import com.ems.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    // Get latest 10 activities for the feed
    List<ActivityLog> findTop10ByOrderByTimestampDesc();
}
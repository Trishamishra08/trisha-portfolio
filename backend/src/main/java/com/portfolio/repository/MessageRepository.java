package com.portfolio.repository;

import com.portfolio.model.Message;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageRepository extends JpaRepository<Message, Long> {
  List<Message> findTop500ByOrderByIdDesc();

  List<Message> findTop500ByStatusOrderByIdDesc(String status);
}

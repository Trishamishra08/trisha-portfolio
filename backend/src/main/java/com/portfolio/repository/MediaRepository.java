package com.portfolio.repository;

import com.portfolio.model.Media;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaRepository extends JpaRepository<Media, Long> {
  List<Media> findAllByOrderByIdDesc();
}

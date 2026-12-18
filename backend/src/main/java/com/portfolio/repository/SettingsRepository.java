package com.portfolio.repository;

import com.portfolio.model.Settings;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SettingsRepository extends JpaRepository<Settings, Long> {
  Optional<Settings> findFirstByOrderByIdAsc();

  @Query("select count(s) > 0 from Settings s where s.resume = :id or s.ogImage = :id")
  boolean usesMedia(@Param("id") Long id);
}

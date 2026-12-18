package com.portfolio.repository;

import com.portfolio.model.Section;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SectionRepository extends JpaRepository<Section, Long> {
  Optional<Section> findByKey(String key);

  List<Section> findAllByOrderBySortOrderAscIdAsc();

  List<Section> findByEnabledTrueOrderBySortOrderAscIdAsc();

  @Query("select s from Section s where s.images.portrait = :id or s.images.banner = :id")
  List<Section> usingMedia(@Param("id") Long id);
}

package com.portfolio.repository;

import com.portfolio.model.ListItem;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

/** Queries shared by all six list collections. */
@NoRepositoryBean
public interface ListRepository<E extends ListItem> extends JpaRepository<E, Long> {
  List<E> findAllByOrderBySortOrderAscIdAsc();

  List<E> findByPublishedTrueOrderBySortOrderAscIdAsc();

  Optional<E> findFirstByOrderBySortOrderDesc();
}

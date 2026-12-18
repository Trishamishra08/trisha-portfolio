package com.portfolio.repository;

import com.portfolio.model.Snapshot;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnapshotRepository extends JpaRepository<Snapshot, Long> {
  Optional<Snapshot> findFirstByOrderByIdDesc();

  /** Everything but the (large) site data, for the revision list. */
  interface Summary {
    Long getId();

    Instant getCreatedAt();

    Long getPublishedBy();

    String getNote();
  }

  List<Summary> findTop30ByOrderByIdDesc();
}

package com.portfolio.repository;

import com.portfolio.model.Project;
import java.util.List;

public interface ProjectRepository extends ListRepository<Project> {
  List<Project> findByCover(Long cover);
}

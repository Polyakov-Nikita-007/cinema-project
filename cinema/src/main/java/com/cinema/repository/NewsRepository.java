package com.cinema.repository;
import com.cinema.entity.News;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Репозиторий для управления сущностями новостей (News).
 */
public interface NewsRepository extends JpaRepository<News, Long> {
}
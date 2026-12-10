package com.cinema.repository;

import com.cinema.entity.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Репозиторий для управления сеансами (историей входов) пользователей.
 */
public interface SessionRepository extends JpaRepository<Session, Long> {
    
    /**
     * Находит все сеансы пользователя, отсортированные по времени входа 
     * (сначала новые).
     * @param userId ID пользователя.
     * @return Список сеансов.
     */
    List<Session> findByUserIdOrderByLoginTimeDesc(Long userId);
}
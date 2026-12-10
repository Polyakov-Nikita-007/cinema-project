package com.cinema.repository;

import com.cinema.entity.MovieList;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;
import java.util.List;
import java.util.Optional;

/**
 * Репозиторий для управления списками фильмов пользователя (MovieList).
 */
@Repository
public interface MovieListRepository extends JpaRepository<MovieList, Long> {
    
    /**
     * Находит все списки фильмов конкретного пользователя.
     * @param userId ID пользователя.
     * @return Список записей.
     */
    List<MovieList> findByUserId(Long userId);

    /**
     * Ищет конкретную запись фильма в списке пользователя.
     * @param userId ID пользователя.
     * @param movieId ID фильма.
     * @param type Тип списка (WATCHED, WATCH_LATER, LIKED).
     * @return Optional с найденной записью.
     */
    Optional<MovieList> findByUserIdAndMovieIdAndType(Long userId, 
            Long movieId, String type);

    /**
     * Удаляет фильм из конкретного списка пользователя.
     * @param userId ID пользователя.
     * @param movieId ID фильма.
     * @param type Тип списка.
     */
    @Transactional
    void deleteByUserIdAndMovieIdAndType(Long userId, 
            Long movieId, String type);
}
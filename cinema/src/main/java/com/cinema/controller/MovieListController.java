package com.cinema.controller;

import com.cinema.entity.MovieList;
import com.cinema.repository.MovieListRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Контроллер для управления личными списками фильмов.
 */
@RestController
@RequestMapping("/api/lists")
@CrossOrigin(origins = "*")
public class MovieListController {

    /** Репозиторий для работы со списками. */
    private final MovieListRepository listRepository;

    /**
     * Конструктор для внедрения репозитория.
     * @param listRepository Репозиторий списков.
     */
    public MovieListController(MovieListRepository listRepository) {
        this.listRepository = listRepository;
    }

    /**
     * Возвращает все списки фильмов конкретного пользователя.
     * @param userId ID пользователя.
     * @return Список записей.
     */
    @GetMapping("/user/{userId}")
    public List<MovieList> getUserLists(@PathVariable Long userId) {
        return listRepository.findByUserId(userId);
    }

    /**
     * Добавляет фильм в определенный список пользователя.
     * @param listItem Объект связи.
     * @return Сохраненная запись или ошибка при дублировании.
     */
    @PostMapping
    public ResponseEntity<?> addToList(@RequestBody MovieList listItem) {
        Optional<MovieList> existing = listRepository.
                findByUserIdAndMovieIdAndType(
                listItem.getUserId(), listItem.getMovieId(), 
                        listItem.getType());

        if (existing.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", 
                    "Фильм уже есть в этом списке"));
        }

        return ResponseEntity.ok(listRepository.save(listItem));
    }

    /**
     * Удаляет фильм из списка.
     * @param userId ID пользователя.
     * @param movieId ID фильма.
     * @param type Тип списка.
     * @return Сообщение об успехе.
     */
    @DeleteMapping("/{userId}/{movieId}/{type}")
    public ResponseEntity<?> removeFromList(
            @PathVariable Long userId,
            @PathVariable Long movieId,
            @PathVariable String type) {
        
        listRepository.deleteByUserIdAndMovieIdAndType(userId, movieId, type);
        return ResponseEntity.ok(Map.of("message", "Удалено из списка"));
    }
}
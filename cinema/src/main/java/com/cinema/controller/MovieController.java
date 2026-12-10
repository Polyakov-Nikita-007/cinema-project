package com.cinema.controller;

import com.cinema.entity.Movie;
import com.cinema.repository.MovieRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Map;
import java.util.List;

/**
 * Контроллер для управления фильмами.
 */
@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = "*")
public class MovieController {

    /** Репозиторий для работы с фильмами. */
    private final MovieRepository movieRepository;

    /**
     * Конструктор для внедрения репозитория.
     * @param movieRepository Репозиторий фильмов.
     */
    public MovieController(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    /**
     * Получает список всех фильмов.
     * @return Список фильмов.
     */
    @GetMapping
    public List<Movie> getAllMovies() {
        return movieRepository.findAll();
    }

    /**
     * Добавляет новый фильм в базу.
     * @param movie Объект фильма.
     * @return Сохраненный фильм.
     */
    @PostMapping
    public Movie addMovie(@RequestBody Movie movie) {
        return movieRepository.save(movie);
    }
    
    /**
     * Получает фильм по его ID.
     * @param id ID фильма.
     * @return Фильм или ошибка 404.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getMovieById(@PathVariable Long id) {
        return movieRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).
                        body(Map.of("message", "Фильм не найден")));
    }

    /**
     * Обновляет данные существующего фильма.
     * @param id ID обновляемого фильма.
     * @param updatedMovie Новые данные.
     * @return Обновленный фильм.
     */
    @PutMapping("/{id}")
    public Movie updateMovie(@PathVariable Long id, 
            @RequestBody Movie updatedMovie) {
        return movieRepository.findById(id).map(movie -> {
            movie.setTitle(updatedMovie.getTitle());
            movie.setYear(updatedMovie.getYear());
            movie.setPosterUrl(updatedMovie.getPosterUrl());
            movie.setGenre(updatedMovie.getGenre());
            movie.setDescription(updatedMovie.getDescription());
            movie.setTrailerUrl(updatedMovie.getTrailerUrl());
            return movieRepository.save(movie);
        }).orElseThrow(() -> new RuntimeException("Фильм не найден"));
    }

    /**
     * Удаляет фильм по ID.
     * @param id ID фильма.
     */
    @DeleteMapping("/{id}")
    public void deleteMovie(@PathVariable Long id) {
        movieRepository.deleteById(id);
    }
}
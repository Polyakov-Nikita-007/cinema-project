package com.cinema.entity;

import jakarta.persistence.*;

/**
 * Сущность для хранения связей "пользователь - фильм - список".
 * Используется для добавления фильмов в категории (Избранное, Просмотренные).
 */
@Entity
@Table(name = "movie_lists")
public class MovieList {
    
    /** Уникальный идентификатор записи. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** ID пользователя, которому принадлежит запись. */
    private Long userId;
    
    /** ID фильма, добавленного в список. */
    private Long movieId;
    
    /** Тип списка: WATCHED, WATCH_LATER, LIKED. */
    private String type; 

    /** 
     * Конструктор по умолчанию. 
     * Обязателен для JPA.
     */
    public MovieList() {
    }

    /** 
     * Конструктор со всеми параметрами.
     * @param id Уникальный идентификатор.
     * @param userId ID пользователя.
     * @param movieId ID фильма.
     * @param type Тип списка.
     */
    public MovieList(Long id, Long userId, Long movieId, String type) {
        this.id = id;
        this.userId = userId;
        this.movieId = movieId;
        this.type = type;
    }

    /** 
     * Возвращает ID записи.
     * @return ID записи.
     */
    public Long getId() { return id; }

    /** 
     * Устанавливает ID записи.
     * @param id ID записи.
     */
    public void setId(Long id) { this.id = id; }

    /** 
     * Возвращает ID пользователя.
     * @return ID пользователя.
     */
    public Long getUserId() { return userId; }

    /** 
     * Устанавливает ID пользователя.
     * @param userId ID пользователя.
     */
    public void setUserId(Long userId) { this.userId = userId; }

    /** 
     * Возвращает ID фильма.
     * @return ID фильма.
     */
    public Long getMovieId() { return movieId; }

    /** 
     * Устанавливает ID фильма.
     * @param movieId ID фильма.
     */
    public void setMovieId(Long movieId) { this.movieId = movieId; }

    /** 
     * Возвращает тип списка.
     * @return Тип списка (WATCHED, WATCH_LATER, LIKED).
     */
    public String getType() { return type; }

    /** 
     * Устанавливает тип списка.
     * @param type Тип списка.
     */
    public void setType(String type) { this.type = type; }
}
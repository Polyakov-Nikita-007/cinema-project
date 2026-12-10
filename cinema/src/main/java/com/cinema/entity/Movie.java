package com.cinema.entity;

import jakarta.persistence.*;

/**
 * Сущность, представляющая фильм в базе данных.
 * Содержит основную информацию о фильме, ссылки на медиафайлы.
 */
@Entity
public class Movie {
    
    /** Уникальный идентификатор фильма (генерируется автоматически). */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /** Название фильма. */
    private String title;
    
    /** Год выпуска фильма. */
    private int year;
    
    /** Относительный URL-путь к файлу постера. */
    private String posterUrl; 
    
    /** Жанр фильма (например, "Боевик", "Драма"). */
    private String genre;
    
    /** Полное описание сюжета фильма (хранится как тип TEXT в БД). */
    @Column(columnDefinition = "TEXT")
    private String description;
    
    /** Относительный URL-путь к файлу с видео-трейлером. */
    private String trailerUrl;

    /** 
     * Конструктор по умолчанию. 
     * Обязателен для корректной работы JPA / Hibernate.
     */
    public Movie() {
    }

    /** 
     * Конструктор со всеми параметрами для быстрого создания объекта.
     * @param id Уникальный идентификатор.
     * @param title Название фильма.
     * @param year Год выпуска.
     * @param posterUrl Ссылка на постер.
     * @param genre Жанр.
     * @param description Описание.
     * @param trailerUrl Ссылка на трейлер.
     */
    public Movie(Long id, String title, int year, 
            String posterUrl, String genre, 
            String description, String trailerUrl) {
        this.id = id;
        this.title = title;
        this.year = year;
        this.posterUrl = posterUrl;
        this.genre = genre;
        this.description = description;
        this.trailerUrl = trailerUrl;
    }

    /** 
     * Возвращает уникальный идентификатор фильма.
     * @return ID фильма.
     */
    public Long getId() { return id; }

    /** 
     * Устанавливает уникальный идентификатор фильма.
     * @param id ID фильма.
     */
    public void setId(Long id) { this.id = id; }

    /** 
     * Возвращает название фильма.
     * @return Название.
     */
    public String getTitle() { return title; }

    /** 
     * Устанавливает название фильма.
     * @param title Название.
     */
    public void setTitle(String title) { this.title = title; }

    /** 
     * Возвращает год выпуска фильма.
     * @return Год выпуска.
     */
    public int getYear() { return year; }

    /** 
     * Устанавливает год выпуска фильма.
     * @param year Год выпуска.
     */
    public void setYear(int year) { this.year = year; }

    /** 
     * Возвращает URL-путь к постеру.
     * @return Ссылка на постер.
     */
    public String getPosterUrl() { return posterUrl; }

    /** 
     * Устанавливает URL-путь к постеру.
     * @param posterUrl Ссылка на постер.
     */
    public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }

    /** 
     * Возвращает жанр фильма.
     * @return Жанр.
     */
    public String getGenre() { return genre; }

    /** 
     * Устанавливает жанр фильма.
     * @param genre Жанр.
     */
    public void setGenre(String genre) { this.genre = genre; }

    /** 
     * Возвращает описание сюжета.
     * @return Текст описания.
     */
    public String getDescription() { return description; }

    /** 
     * Устанавливает описание сюжета.
     * @param description Текст описания.
     */
    public void setDescription(String description) { 
        this.description = description; 
    }

    /** 
     * Возвращает URL-путь к трейлеру.
     * @return Ссылка на трейлер.
     */
    public String getTrailerUrl() { return trailerUrl; }

    /** 
     * Устанавливает URL-путь к трейлеру.
     * @param trailerUrl Ссылка на трейлер.
     */
    public void setTrailerUrl(String trailerUrl) { 
        this.trailerUrl = trailerUrl; 
    }
}
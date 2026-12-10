package com.cinema.entity;

import jakarta.persistence.*;

/**
 * Сущность, представляющая новость кинотеатра.
 */
@Entity
public class News {
    
    /** Уникальный идентификатор новости. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /** Заголовок новости. */
    private String title;
    
    /** Полный текст новости (хранится как тип TEXT). */
    @Column(columnDefinition = "TEXT")
    private String content;
    
    /** URL-путь к картинке новости. */
    private String posterUrl;
    
    /** Год публикации новости. */
    private int date;

    /** 
     * Конструктор по умолчанию. 
     * Обязателен для JPA.
     */
    public News() {
    }

    /** 
     * Конструктор со всеми параметрами.
     * @param id Уникальный идентификатор.
     * @param title Заголовок.
     * @param content Текст.
     * @param posterUrl Ссылка на картинку.
     * @param date Год публикации.
     */
    public News(Long id, String title, String content, 
            String posterUrl, int date) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.posterUrl = posterUrl;
        this.date = date;
    }

    /** 
     * Возвращает ID новости.
     * @return ID новости.
     */
    public Long getId() { return id; }

    /** 
     * Устанавливает ID новости.
     * @param id ID новости.
     */
    public void setId(Long id) { this.id = id; }

    /** 
     * Возвращает заголовок.
     * @return Заголовок.
     */
    public String getTitle() { return title; }

    /** 
     * Устанавливает заголовок.
     * @param title Заголовок.
     */
    public void setTitle(String title) { this.title = title; }

    /** 
     * Возвращает текст новости.
     * @return Текст.
     */
    public String getContent() { return content; }

    /** 
     * Устанавливает текст новости.
     * @param content Текст.
     */
    public void setContent(String content) { this.content = content; }

    /** 
     * Возвращает URL картинки.
     * @return Ссылка на картинку.
     */
    public String getPosterUrl() { return posterUrl; }

    /** 
     * Устанавливает URL картинки.
     * @param posterUrl Ссылка на картинку.
     */
    public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }

    /** 
     * Возвращает год публикации.
     * @return Год.
     */
    public int getDate() { return date; }

    /** 
     * Устанавливает год публикации.
     * @param date Год.
     */
    public void setDate(int date) { this.date = date; }
}
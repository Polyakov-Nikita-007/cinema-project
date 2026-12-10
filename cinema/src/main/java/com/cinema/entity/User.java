package com.cinema.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
   
/**
 * Сущность пользователя системы.
 */
@Entity
@Table(name = "users")
public class User {
    
    /** Уникальный идентификатор пользователя. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /** Email пользователя (логин). */
    private String email;
    
    /** Хэшированный пароль. */
    private String password;
    
    /** Отображаемое имя пользователя. */
    private String name;
    
    /** Роль пользователя (USER, MODERATOR, ADMIN, ROOT_ADMIN). */
    private String role = "USER";
    
    /** URL-путь к аватару. */
    private String avatarUrl;
    
    /** Статус блокировки (бан). */
    @JsonProperty("isBanned")
    private Boolean isBanned = false;

    /** 
     * Конструктор по умолчанию. 
     * Обязателен для JPA.
     */
    public User() {
    }

    /** 
     * Конструктор со всеми параметрами.
     * @param id Уникальный идентификатор.
     * @param email Email.
     * @param password Хэш пароля.
     * @param name Имя.
     * @param role Роль.
     * @param avatarUrl Ссылка на аватар.
     * @param isBanned Статус бана.
     */
    public User(Long id, String email, String password, String name, 
            String role, String avatarUrl, boolean isBanned) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.name = name;
        this.role = role;
        this.avatarUrl = avatarUrl;
        this.isBanned = isBanned;
    }

    /** 
     * Возвращает ID пользователя.
     * @return ID.
     */
    public Long getId() { return id; }

    /** 
     * Устанавливает ID пользователя.
     * @param id ID.
     */
    public void setId(Long id) { this.id = id; }

    /** 
     * Возвращает Email.
     * @return Email.
     */
    public String getEmail() { return email; }

    /** 
     * Устанавливает Email.
     * @param email Email.
     */
    public void setEmail(String email) { this.email = email; }

    /** 
     * Возвращает хэш пароля.
     * @return Хэш пароля.
     */
    public String getPassword() { return password; }

    /** 
     * Устанавливает хэш пароля.
     * @param password Хэш пароля.
     */
    public void setPassword(String password) { this.password = password; }

    /** 
     * Возвращает имя пользователя.
     * @return Имя.
     */
    public String getName() { return name; }

    /** 
     * Устанавливает имя пользователя.
     * @param name Имя.
     */
    public void setName(String name) { this.name = name; }

    /** 
     * Возвращает роль пользователя.
     * @return Роль.
     */
    public String getRole() { return role; }

    /** 
     * Устанавливает роль пользователя.
     * @param role Роль.
     */
    public void setRole(String role) { this.role = role; }

    /** 
     * Возвращает ссылку на аватар.
     * @return URL аватара.
     */
    public String getAvatarUrl() { return avatarUrl; }

    /** 
     * Устанавливает ссылку на аватар.
     * @param avatarUrl URL аватара.
     */
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    /** 
     * Проверяет, забанен ли пользователь.
     * @return true, если забанен.
     */
    public Boolean isBanned() { return isBanned; }

    /** 
     * Устанавливает статус бана.
     * @param banned Статус бана.
     */
    public void setBanned(Boolean banned) { isBanned = banned; }
}
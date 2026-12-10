package com.cinema.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Сущность сеанса (запись о времени входа пользователя в систему).
 */
@Entity
@Table(name = "sessions")
public class Session {
    
    /** Уникальный идентификатор сеанса. */
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /** ID пользователя, совершившего вход. */
    private Long userId;
    
    /** Дата и время входа. */
    private LocalDateTime loginTime;

    /** 
     * Конструктор по умолчанию. 
     * Обязателен для JPA.
     */
    public Session() {
    }

    /** 
     * Конструктор со всеми параметрами.
     * @param id Уникальный идентификатор.
     * @param userId ID пользователя.
     * @param loginTime Время входа.
     */
    public Session(Long id, Long userId, LocalDateTime loginTime) {
        this.id = id;
        this.userId = userId;
        this.loginTime = loginTime;
    }

    /** 
     * Возвращает ID сеанса.
     * @return ID сеанса.
     */
    public Long getId() { return id; }

    /** 
     * Устанавливает ID сеанса.
     * @param id ID сеанса.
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
     * Возвращает время входа.
     * @return Время входа.
     */
    public LocalDateTime getLoginTime() { return loginTime; }

    /** 
     * Устанавливает время входа.
     * @param loginTime Время входа.
     */
    public void setLoginTime(LocalDateTime loginTime) { 
        this.loginTime = loginTime; 
    }
}
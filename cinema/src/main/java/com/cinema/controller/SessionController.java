package com.cinema.controller;

import com.cinema.entity.Session;
import com.cinema.repository.SessionRepository;
import com.cinema.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Контроллер для работы с историей входов (сеансами).
 */
@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "*")
public class SessionController {

    /** Репозиторий для работы с сеансами. */
    private final SessionRepository sessionRepository;
    
    /** Репозиторий для проверки прав доступа. */
    private final UserRepository userRepository;

    /**
     * Конструктор для внедрения зависимостей.
     * @param s Репозиторий сеансов.
     * @param u Репозиторий пользователей.
     */
    public SessionController(SessionRepository s, UserRepository u) {
        this.sessionRepository = s;
        this.userRepository = u;
    }

    /**
     * Получает историю входов пользователя.
     * @param userId ID пользователя.
     * @param requesterId ID того, кто запрашивает (из заголовка).
     * @return Список сеансов или ошибка доступа.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserSessions(
            @PathVariable Long userId,
            @RequestHeader(value = "X-User-Id", 
                    required = false) Long requesterId) {

        if (requesterId == null)
            return ResponseEntity.status(401).body(Map.
                    of("message", "Требуется авторизация"));

        var requester = userRepository.findById(requesterId).orElse(null);
        boolean admin = requester != null &&
                ("ADMIN".equals(requester.getRole()) || 
                "ROOT_ADMIN".equals(requester.getRole()));

        if (!userId.equals(requesterId) && !admin)
            return ResponseEntity.status(403).
                    body(Map.of("message", "Доступ запрещён"));

        return ResponseEntity.
                ok(sessionRepository.findByUserIdOrderByLoginTimeDesc(userId));
    }
}
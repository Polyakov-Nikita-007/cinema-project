package com.cinema.controller;

import com.cinema.entity.User;
import com.cinema.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Контроллер для административного управления пользователями.
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class UserController {
    
    /** Репозиторий для работы с пользователями. */
    private final UserRepository userRepository;
    
    /** Компонент для хэширования паролей. */
    private final PasswordEncoder passwordEncoder;

    /**
     * Конструктор для внедрения зависимостей.
     * @param userRepository Репозиторий пользователей.
     * @param passwordEncoder Кодировщик паролей.
     */
    public UserController(UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Получает список всех пользователей (только для админов).
     * @param rid ID запрашивающего.
     * @return Список пользователей.
     */
    @GetMapping
    public ResponseEntity<?> getAllUsers(@RequestHeader(value = "X-User-Id", 
            required = false) Long rid) {
        User req = find(rid);
        if (!isAdmin(req)) return forbidden("Доступ запрещён");
        List<User> all = userRepository.findAll();
        all.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(all);
    }

    /**
     * Создает нового пользователя.
     * @param body Данные пользователя.
     * @param rid ID создателя.
     * @return Данные созданного пользователя.
     */
    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody User body,
                                         @RequestHeader(value = "X-User-Id", 
                                                 required = false) Long rid) {
        User req = find(rid);
        if (!isAdmin(req)) return forbidden("Доступ запрещён");

        if (body.getEmail() == null || body.getEmail().isBlank())
            return ResponseEntity.badRequest().
                    body(Map.of("message", "Email обязателен"));
        if (userRepository.findByEmail(body.getEmail()).isPresent())
            return ResponseEntity.badRequest().
                    body(Map.of("message", "Email уже занят"));

        String role = body.getRole() == null || body.getRole().
                isBlank() ? "USER" : body.getRole();
        
        if ("ROOT_ADMIN".equals(role))
            return forbidden("Создание ROOT_ADMIN через сайт запрещено.");

        if ("ADMIN".equals(role) && !isRootAdmin(req))
            return forbidden(
                    "Только ROOT ADMIN может создавать администраторов.");

        body.setId(null);
        body.setRole(role);
        if (body.getEmail() != null) {
            body.setEmail(body.getEmail().trim().toLowerCase());
        }
        if (body.getPassword() == null || body.getPassword().isBlank()) {
            body.setPassword(passwordEncoder.encode("changeme123"));
        } else {
            body.setPassword(passwordEncoder.encode(body.getPassword()));
        }

        User saved = userRepository.save(body);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }

    /**
     * Обновляет данные пользователя.
     * @param id ID пользователя.
     * @param updated Новые данные.
     * @param rid ID того, кто изменяет.
     * @return Обновленные данные.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id,
                                         @RequestBody User updated,
                                         @RequestHeader(value = "X-User-Id", 
                                                 required = false) Long rid) {
        User req = find(rid);
        if (req == null) return ResponseEntity.status(401).
                body(Map.of("message", "Требуется авторизация"));

        User target = userRepository.findById(id).orElse(null);
        if (target == null) return ResponseEntity.status(404).
                body(Map.of("message", "Пользователь не найден"));

        boolean self = req.getId().equals(target.getId());
        boolean admin = isAdmin(req);
        boolean root = isRootAdmin(req);

        if ("ROOT_ADMIN".equals(target.getRole()) && !root) {
            return forbidden(
                    "Изменять ROOT_ADMIN может только сам ROOT_ADMIN.");
        }
        
        if (!self && !admin) return forbidden("Нет прав на изменение");

        Boolean updatedBanned = updated.isBanned();
        Boolean targetBanned = target.isBanned();
        
        if (!java.util.Objects.equals(updatedBanned, targetBanned)) {
            if (!admin || "ROOT_ADMIN".equals(target.getRole())) {
                return forbidden("Нет прав на изменение статуса бана");
            }
            target.setBanned(updatedBanned);
        }

        if (updated.getEmail() != null && !updated.getEmail().isBlank()
                && !updated.getEmail().equals(target.getEmail())) {
            updated.setEmail(updated.getEmail().trim().toLowerCase());
            Optional<User> byEmail = userRepository.findByEmail(updated.
                    getEmail());
            if (byEmail.isPresent() && !byEmail.get().getId().equals(id))
                return ResponseEntity.badRequest().body(Map.
                        of("message", "Email уже занят"));
            target.setEmail(updated.getEmail());
        }
        if (updated.getName() != null) target.setName(updated.getName());
        if (updated.getAvatarUrl() != null) target.setAvatarUrl(updated.
                getAvatarUrl());
        if (updated.getPassword() != null && !updated.getPassword().isBlank()){
            target.setPassword(passwordEncoder.encode(updated.getPassword()));
        }

        if (updated.getRole() != null && !updated.getRole().
                equals(target.getRole())) {
            if ("ROOT_ADMIN".equals(updated.getRole())) {
                return forbidden("Назначать ROOT_ADMIN через сайт запрещено.");
            }
            if ("ROOT_ADMIN".equals(target.getRole())) {
                return forbidden("Нельзя изменить роль ROOT_ADMIN.");
            }
            if ("ADMIN".equals(updated.getRole()) && !root) {
                return forbidden(
                        "Только ROOT ADMIN может назначать администраторов.");
            }
            target.setRole(updated.getRole());
        }

        User saved = userRepository.save(target);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }

    /**
     * Удаляет пользователя.
     * @param id ID удаляемого.
     * @param rid ID того, кто удаляет.
     * @return Сообщение об успехе.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id,
                                         @RequestHeader(value = "X-User-Id", 
                                                 required = false) Long rid) {
        User req = find(rid);
        if (req == null) return ResponseEntity.status(401).
                body(Map.of("message", "Требуется авторизация"));

        User target = userRepository.findById(id).orElse(null);
        if (target == null) return ResponseEntity.status(404).
                body(Map.of("message", "Пользователь не найден"));

        if ("ROOT_ADMIN".equals(target.getRole()))
            return forbidden("Нельзя удалить ROOT ADMIN.");

        boolean self = req.getId().equals(target.getId());
        boolean admin = isAdmin(req);

        if (!self && !admin) return forbidden("Доступ запрещён");

        if (!self && "ADMIN".equals(target.getRole()) && !isRootAdmin(req))
            return forbidden("Удалять ADMIN может только ROOT ADMIN.");

        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Пользователь удалён"));
    }

    /**
     * Вспомогательный метод для поиска пользователя по ID.
     * @param id ID пользователя.
     * @return Объект User или null.
     */
    private User find(Long id) { return id != null ? userRepository.
            findById(id).orElse(null) : null; }

    /**
     * Проверяет, является ли пользователь администратором.
     * @param u Объект пользователя.
     * @return true, если роль ADMIN или ROOT_ADMIN.
     */
    private boolean isAdmin(User u) { return u != null && ("ADMIN".
            equals(u.getRole()) || "ROOT_ADMIN".equals(u.getRole())); }

    /**
     * Проверяет, является ли пользователь главным администратором.
     * @param u Объект пользователя.
     * @return true, если роль ROOT_ADMIN.
     */
    private boolean isRootAdmin(User u) { return u != null && "ROOT_ADMIN".
            equals(u.getRole()); }

    /**
     * Возвращает стандартный ответ 403 Forbidden с сообщением.
     * @param m Текст сообщения.
     * @return ResponseEntity с ошибкой.
     */
    private ResponseEntity<?> forbidden(String m) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).
                body(Map.of("message", m));
    }
}
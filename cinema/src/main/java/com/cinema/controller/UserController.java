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
 * Предоставляет API для получения списка, создания, обновления и 
 * удаления пользователей, 
 * а также управления их ролями и статусом блокировки.
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class UserController {
    
    /** Репозиторий для работы с данными пользователей в базе данных. */
    private final UserRepository userRepository;
    
    /** Компонент для безопасного хеширования и проверки паролей. */
    private final PasswordEncoder passwordEncoder;

    /**
     * Конструктор для внедрения зависимостей.
     * 
     * @param userRepository Репозиторий пользователей.
     * @param passwordEncoder Кодировщик паролей.
     */
    public UserController(UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Получает список всех пользователей.
     * Доступно только администраторам (ADMIN) и 
     * главным администраторам (ROOT_ADMIN).
     * Пароли пользователей перед отправкой обнуляются в целях безопасности.
     * 
     * @param rid ID запрашивающего пользователя
     * (передается в заголовке X-User-Id).
     * @return ResponseEntity со списком пользователей или ошибкой 403.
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
     * Включает проверку уникальности email, проверку прав 
     * на создание администраторов, 
     * а также хеширование пароля.
     * 
     * @param body Данные нового пользователя 
     * (email, пароль, имя, роль, аватар).
     * @param rid ID создателя (передается в заголовке X-User-Id).
     * @return ResponseEntity с данными созданного пользователя или ошибкой 
     * (400/403).
     */
    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, Object> body,
                                         @RequestHeader(value = "X-User-Id", 
                                                 required = false) Long rid) {
        User req = find(rid);
        if (!isAdmin(req)) return forbidden("Доступ запрещён");

        String email = (String) body.get("email");
        String password = (String) body.get("password");
        String name = (String) body.get("name");
        String role = (String) body.get("role");
        String avatarUrl = (String) body.get("avatarUrl");

        if (email == null || email.isBlank())
            return ResponseEntity.badRequest().
                    body(Map.of("message", "Email обязателен"));
        
        email = email.trim().toLowerCase();
        if (userRepository.findByEmail(email).isPresent())
            return ResponseEntity.badRequest().
                    body(Map.of("message", "Email уже занят"));

        if (role == null || role.isBlank()) role = "USER";
        
        if ("ROOT_ADMIN".equals(role))
            return forbidden("Создание ROOT_ADMIN через сайт запрещено.");

        if ("ADMIN".equals(role) && !isRootAdmin(req))
            return forbidden("Только ROOT ADMIN может создавать администраторов.");

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setName(name);
        newUser.setRole(role);
        newUser.setAvatarUrl(avatarUrl);
        newUser.setBanned(false);

        if (password == null || password.isBlank()) {
            newUser.setPassword(passwordEncoder.encode("changeme123"));
        } else {
            newUser.setPassword(passwordEncoder.encode(password));
        }

        User saved = userRepository.save(newUser);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }

    /**
     * Обновляет данные существующего пользователя.
     * Включает проверки на права доступа (пользователь 
     * может менять только себя, 
     * администратор — других, ROOT_ADMIN — всех), а 
     * также логику смены email, пароля, 
     * статуса бана и роли.
     * 
     * @param id ID пользователя, данные которого нужно обновить.
     * @param body Объект с обновляемыми полями.
     * @param rid ID того, кто вносит изменения 
     * (передается в заголовке X-User-Id).
     * @return ResponseEntity с обновленными данными пользователя или
     * ошибкой (400/403/404).
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id,
                                         @RequestBody Map<String, Object> body,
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
            return forbidden("Изменять ROOT_ADMIN может только сам ROOT_ADMIN.");
        }
        
        if (!self && !admin) return forbidden("Нет прав на изменение");

        String name = (String) body.get("name");
        String email = (String) body.get("email");
        String avatarUrl = (String) body.get("avatarUrl");
        String password = (String) body.get("password");
        String role = (String) body.get("role");
        Boolean isBanned = body.containsKey("isBanned") && body.
                get("isBanned") != null ? (Boolean) body.get("isBanned") : null;

        if (isBanned != null && !isBanned.equals(target.isBanned())) {
            if (!admin || "ROOT_ADMIN".equals(target.getRole())) {
                return forbidden("Нет прав на изменение статуса бана");
            }
            target.setBanned(isBanned);
        }

        if (email != null && !email.isBlank() && !email.
                equals(target.getEmail())) {
            email = email.trim().toLowerCase();
            Optional<User> byEmail = userRepository.findByEmail(email);
            if (byEmail.isPresent() && !byEmail.get().getId().equals(id))
                return ResponseEntity.badRequest().body(Map.of("message",
                        "Email уже занят"));
            target.setEmail(email);
        }

        if (name != null) target.setName(name);
        if (avatarUrl != null) target.setAvatarUrl(avatarUrl);
        
        if (password != null && !password.isBlank()) {
            target.setPassword(passwordEncoder.encode(password));
        }

        if (role != null && !role.equals(target.getRole())) {
            if ("ROOT_ADMIN".equals(role)) 
                return forbidden("Назначать ROOT_ADMIN через сайт запрещено.");
            if ("ROOT_ADMIN".equals(target.getRole())) 
                return forbidden("Нельзя изменить роль ROOT_ADMIN.");
            if ("ADMIN".equals(role) && !root) 
                return forbidden("Только ROOT ADMIN может назначать администраторов.");
            target.setRole(role);
        }

        User saved = userRepository.save(target);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }

    /**
     * Удаляет пользователя по ID.
     * Запрещает удаление ROOT_ADMIN. Обычные администраторы 
     * не могут удалять других ADMIN.
     * 
     * @param id ID удаляемого пользователя.
     * @param rid ID того, кто выполняет удаление 
     * (передается в заголовке X-User-Id).
     * @return ResponseEntity с сообщением об успехе или ошибкой (403/404).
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
     * 
     * @param id ID пользователя.
     * @return Объект User, если найден, иначе null.
     */
    private User find(Long id) { 
        return id != null ? userRepository.findById(id).orElse(null) : null; 
    }

    /**
     * Проверяет, обладает ли пользователь правами администратора.
     * 
     * @param u Объект пользователя.
     * @return true, если роль пользователя ADMIN или ROOT_ADMIN, иначе false.
     */
    private boolean isAdmin(User u) { 
        return u != null && ("ADMIN".equals(u.getRole()) || 
                "ROOT_ADMIN".equals(u.getRole())); 
    }

    /**
     * Проверяет, является ли пользователь главным администратором.
     * 
     * @param u Объект пользователя.
     * @return true, если роль пользователя ROOT_ADMIN, иначе false.
     */
    private boolean isRootAdmin(User u) { 
        return u != null && "ROOT_ADMIN".equals(u.getRole()); 
    }

    /**
     * Возвращает стандартизированный HTTP-ответ с ошибкой 403 Forbidden.
     * 
     * @param m Текст сообщения об ошибке.
     * @return ResponseEntity со статусом 403 и JSON-объектом, 
     * содержащим сообщение.
     */
    private ResponseEntity<?> forbidden(String m) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).
                body(Map.of("message", m));
    }
}
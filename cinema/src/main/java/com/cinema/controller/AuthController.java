package com.cinema.controller;

import com.cinema.entity.Session;
import com.cinema.entity.User;
import com.cinema.repository.SessionRepository;
import com.cinema.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, SessionRepository sessionRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        String name = body.get("name");
        String avatarUrl = body.get("avatarUrl");

        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email и пароль обязательны"));
        }

        email = email.trim().toLowerCase();

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Пользователь с таким email уже существует"));
        }

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setPassword(passwordEncoder.encode(password));
        newUser.setName(name);
        newUser.setAvatarUrl(avatarUrl);
        newUser.setRole("USER");
        newUser.setBanned(false);

        User saved = userRepository.save(newUser);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Неверный email или пароль"));
        }

        email = email.trim().toLowerCase();
        Optional<User> foundUser = userRepository.findByEmail(email);
        
        if (foundUser.isPresent() && passwordEncoder.matches(password, foundUser.get().getPassword())) {
            User u = foundUser.get();

            // Безопасная проверка на бан
            if (Boolean.TRUE.equals(u.isBanned())) {
                return ResponseEntity.status(403).body(Map.of(
                    "banned", true,
                    "message", "Ваш аккаунт заблокирован администратором."
                ));
            }

            try {
                Session s = new Session();
                s.setUserId(u.getId());
                s.setLoginTime(LocalDateTime.now());
                sessionRepository.save(s);
            } catch (Exception e) {
                System.out.println("Ошибка сохранения сеанса: " + e.getMessage());
            }

            u.setPassword(null);
            return ResponseEntity.ok(u);
        }
        
        return ResponseEntity.status(401).body(Map.of("message", "Неверный email или пароль"));
    }
}
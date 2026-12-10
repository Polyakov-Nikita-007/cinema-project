package com.cinema.controller;

import org.springframework.web.bind.annotation.*;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;

/**
 * Контроллер для получения информации о сервере.
 */
@RestController
@RequestMapping("/api/server")
@CrossOrigin(origins = "*")
public class ServerController {

    /** Время запуска сервера (статическая переменная). */
    private static final LocalDateTime START = LocalDateTime.now();

    /**
     * Возвращает аптайм сервера.
     * @return Map с датой запуска и прошедшими секундами.
     */
    @GetMapping("/uptime")
    public Map<String, Object> uptime() {
        Duration d = Duration.between(START, LocalDateTime.now());
        return Map.of(
                "startedAt", START.toString(),
                "totalSeconds", d.getSeconds()
        );
    }
}
package com.cinema.controller;

import com.cinema.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/**
 * Контроллер для загрузки медиафайлов на сервер.
 */
@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "*")
public class FileController {

    /** Сервис для сохранения файлов. */
    private final FileStorageService storage;

    /**
     * Конструктор для внедрения сервиса.
     * @param storage Сервис хранения файлов.
     */
    public FileController(FileStorageService storage) {
        this.storage = storage;
    }

    /**
     * Принимает и сохраняет файл в нужную папку.
     * @param type Тип файла (films, news, avas, trailers).
     * @param file Сам файл.
     * @return URL-путь к сохраненному файлу.
     */
    @PostMapping("/{type}")
    public ResponseEntity<?> upload(@PathVariable String type,
                                     @RequestParam("file") MultipartFile file) {
        try {
            return ResponseEntity.ok(Map.of("url", storage.store(file, type)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", 
                    e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", 
                    "Не удалось сохранить файл"));
        }
    }
}
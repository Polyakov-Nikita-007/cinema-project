package com.cinema.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

/**
 * Сервис для работы с файловой системой.
 * Отвечает за сохранение загруженных файлов в папку uploads.
 */
@Service
public class FileStorageService {

    /** Разрешенные подпапки для сохранения файлов. */
    private static final Set<String> ALLOWED = 
            Set.of("films", "news", "avas", "trailers");
    
    /** Корневой путь к папке uploads (на уровень выше бэкенда). */
    private final Path root = Paths.get("../uploads").
            toAbsolutePath().normalize();

    /**
     * Сохраняет загруженный файл в указанную папку.
     * 
     * @param file Загружаемый файл.
     * @param type Тип файла (films, news, avas, trailers).
     * @return Относительный URL-путь к сохраненному файлу.
     * @throws IOException Если произошла ошибка при сохранении.
     * @throws IllegalArgumentException Если тип файла не разрешен или файл пуст
     */
    public String store(MultipartFile file, String type) throws IOException {
        if (!ALLOWED.contains(type)) {
            throw new IllegalArgumentException("Недопустимый тип файла: " + 
                    type);
        }
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Файл пуст");
        }
        
        String orig = file.getOriginalFilename() == null ? "file" : 
                file.getOriginalFilename();
        String ext = "";
        int dot = orig.lastIndexOf('.');
        if (dot >= 0) ext = orig.substring(dot);

        String filename = UUID.randomUUID() + ext;
        Path dir = root.resolve(type);
        Files.createDirectories(dir);
        Files.copy(file.getInputStream(), dir.resolve(filename), 
                StandardCopyOption.REPLACE_EXISTING);

        return "/uploads/" + type + "/" + filename;
    }
}
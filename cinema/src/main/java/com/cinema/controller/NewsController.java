package com.cinema.controller;

import com.cinema.entity.News;
import com.cinema.repository.NewsRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.http.ResponseEntity;
import java.util.Map;

/**
 * Контроллер для управления новостями.
 */
@RestController
@RequestMapping("/api/news")
@CrossOrigin(origins = "*")
public class NewsController {
    
    /** Репозиторий для работы с новостями. */
    private final NewsRepository newsRepository;

    /**
     * Конструктор для внедрения репозитория.
     * @param newsRepository Репозиторий новостей.
     */
    public NewsController(NewsRepository newsRepository) {
        this.newsRepository = newsRepository;
    }

    /**
     * Получает список всех новостей.
     * @return Список новостей.
     */
    @GetMapping
    public List<News> getAllNews() {
        return newsRepository.findAll();
    }

    /**
     * Создает новую новость.
     * @param news Объект новости.
     * @return Сохраненная новость.
     */
    @PostMapping
    public News addNews(@RequestBody News news) {
        return newsRepository.save(news);
    }
    
    /**
     * Обновляет существующую новость.
     * @param id ID новости.
     * @param updatedNews Новые данные.
     * @return Обновленная новость.
     */
    @PutMapping("/{id}")
    public News updateNews(@PathVariable Long id, 
            @RequestBody News updatedNews) {
        return newsRepository.findById(id).map(news -> {
            news.setTitle(updatedNews.getTitle());
            news.setContent(updatedNews.getContent());
            news.setDate(updatedNews.getDate());
            news.setPosterUrl(updatedNews.getPosterUrl());
            return newsRepository.save(news);
        }).orElseThrow(() -> new RuntimeException("Новость не найдена"));
    }

    /**
     * Удаляет новость.
     * @param id ID новости.
     */
    @DeleteMapping("/{id}")
    public void deleteNews(@PathVariable Long id) {
        newsRepository.deleteById(id);
    }
    
    /**
     * Получает новость по ID.
     * @param id ID новости.
     * @return Новость или ошибка 404.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getNewsById(@PathVariable Long id) {
        return newsRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404)
                        .body(Map.of("message", 
                                "Новость не найдена или была удалена")));
    }
}
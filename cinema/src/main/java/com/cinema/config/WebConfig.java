package com.cinema.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Конфигурационный класс для настройки Spring MVC.
 * Отвечает за раздачу статических файлов (например, картинок, 
 * видео и аватаров),
 * которые хранятся за пределами стандартной директории 
 * ресурсов (в папке uploads).
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * Настраивает обработчики для статических ресурсов.
     * Позволяет фронтенду получать доступ к файлам по URL-адресу `/uploads/**`,
     * перенаправляя запросы к локальной папке `../uploads/` на сервере.
     * 
     * @param registry Реестр, в который добавляются правила обработки ресурсов.
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:../uploads/");
    }
}
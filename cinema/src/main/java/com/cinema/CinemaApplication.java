package com.cinema;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Главный класс приложения Spring Boot.
 * Запускает сервер и инициализирует контекст приложения.
 */
@SpringBootApplication
public class CinemaApplication {

        /**
        * Точка входа в приложение.
        * @param args Аргументы командной строки.
        */
	public static void main(String[] args) {
		SpringApplication.run(CinemaApplication.class, args);
	}

}

package com.cinema.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Конфигурационный класс для настройки Spring Security.
 * Включает поддержку Web Security, определяет бин для хэширования паролей
 * и настраивает цепочку фильтров безопасности.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /**
     * Создает и возвращает бин для хэширования паролей.
     * Использует алгоритм BCrypt, который автоматически добавляет "соль"
     * и безопасно хранит пароли в базе данных.
     * 
     * @return Экземпляр {@link PasswordEncoder} (BCrypt).
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Настраивает цепочку фильтров безопасности (Security Filter Chain).
     * Отключает защиту от CSRF и CORS, а также разрешает выполнение 
     * всех HTTP-запросов без предварительной авторизации.
     * Это необходимо, чтобы стандартная защита Spring Security не блокировала
     * запросы от React-приложения, которое использует собственный механизм 
     * авторизации (через заголовки).
     * 
     * @param http Объект для конфигурации HTTP-безопасности.
     * @return Настроенная цепочка фильтров.
     * @throws Exception Если при конфигурации возникла ошибка.
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }
}
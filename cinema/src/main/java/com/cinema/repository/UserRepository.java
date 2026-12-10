package com.cinema.repository;
import com.cinema.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * Репозиторий для управления пользователями.
 */
public interface UserRepository extends JpaRepository<User, Long> {
    
    /**
     * Находит пользователя по email.
     * @param email Email пользователя.
     * @return Optional с найденным пользователем.
     */
    Optional<User> findByEmail(String email);
}
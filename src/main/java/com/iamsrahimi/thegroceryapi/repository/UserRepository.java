package com.iamsrahimi.thegroceryapi.repository;

import com.iamsrahimi.thegroceryapi.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.Optional;


@Repository
public interface UserRepository extends JpaRepository<User, Integer>
{
    // BUG FIX: Lock the user row to coordinate concurrent cart and checkout operations.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findUserById(int id);

    User findByUsername(String username);

    boolean existsByUsername(String username);
}

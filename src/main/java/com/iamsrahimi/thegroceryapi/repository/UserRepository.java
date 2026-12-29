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
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findUserById(int id);

    User findByUsername(String username);

    boolean existsByUsername(String username);
}

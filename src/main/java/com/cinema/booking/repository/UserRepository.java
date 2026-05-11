package com.cinema.booking.repository;

import com.cinema.booking.domain.AppUser;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<AppUser, Long> {

    Optional<AppUser> findByEmailIgnoreCase(String email);

    Optional<AppUser> findByUsernameIgnoreCase(String username);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUsernameIgnoreCase(String username);

    @Query("""
        select u from AppUser u
        where (:query is null
               or lower(u.username) like lower(concat('%', :query, '%'))
               or lower(u.email) like lower(concat('%', :query, '%'))
               or lower(u.fullName) like lower(concat('%', :query, '%'))
               or lower(u.phone) like lower(concat('%', :query, '%')))
          and (:role is null or u.role = :role)
          and (:status is null or u.status = :status)
          and (:membershipLevel is null or lower(u.membershipLevel) = lower(:membershipLevel))
        order by u.id desc
    """)
    List<AppUser> searchAdmin(
        @Param("query") String query,
        @Param("role") String role,
        @Param("status") String status,
        @Param("membershipLevel") String membershipLevel
    );
}

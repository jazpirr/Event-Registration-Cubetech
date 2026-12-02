package com.cubetech.events.registration;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    interface StatusCount {
        Long getEventId();

        RegistrationStatus getStatus();

        Long getTotal();
    }

    @Query("""
            select r.event.id as eventId, r.status as status, count(r) as total
            from Registration r where r.event.id in :eventIds
            group by r.event.id, r.status
            """)
    List<StatusCount> countByEventAndStatus(Collection<Long> eventIds);

    long countByEventIdAndStatusIn(Long eventId, Collection<RegistrationStatus> statuses);

    @Query("""
            select count(r) > 0 from Registration r
            where r.event.id = :eventId and lower(r.email) = lower(:email)
              and r.status <> com.cubetech.events.registration.RegistrationStatus.CANCELLED
            """)
    boolean hasActiveRegistration(Long eventId, String email);

    boolean existsByTicketCode(String ticketCode);

    @Query("select r from Registration r join fetch r.event where r.ticketCode = :code")
    Optional<Registration> findByTicketCode(String code);

    @Query("""
            select r from Registration r join fetch r.event e
            where lower(r.email) = :email and e.endsAt > :now
              and r.status <> com.cubetech.events.registration.RegistrationStatus.CANCELLED
            order by e.startsAt
            """)
    List<Registration> findActiveByEmail(String email, Instant now);

    long countByEventIdAndStatusAndIdLessThan(Long eventId, RegistrationStatus status, Long id);

    Optional<Registration> findFirstByEventIdAndStatusOrderByIdAsc(Long eventId, RegistrationStatus status);

    @Query("""
            select r from Registration r
            left join fetch r.checkedInBy left join fetch r.checkInUndoneBy
            where r.event.id = :eventId
              and (:q = '' or lower(r.fullName) like concat('%', :q, '%')
                           or lower(r.ticketCode) like concat('%', :q, '%'))
            order by r.id
            """)
    List<Registration> search(Long eventId, String q);
}

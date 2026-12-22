package br.com.protagoniza.meta;

import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface RepositorioMeta extends JpaRepository<Meta, Long> {

    Slice<Meta> findByUser_IdOrderByIdDesc(long userId, Pageable pageable);

    Optional<Meta> findByIdAndUser_Id(long goalId, long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select goal from Meta goal
            where goal.id = :goalId and goal.user.id = :userId and goal.developmentPlan is null
            """)
    Optional<Meta> buscarMetaPessoalParaAtualizacao(@Param("goalId") long goalId, @Param("userId") long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select goal from Meta goal where goal.id = :goalId and goal.user.id = :userId")
    Optional<Meta> buscarMetaParaConclusao(@Param("goalId") long goalId, @Param("userId") long userId);

    @Query("""
            select count(goal.id) as total, count(goal.completedAt) as completed
            from Meta goal where goal.user.id = :userId
            """)
    ContagemMetas contarProgresso(@Param("userId") long userId);

    interface ContagemMetas {
        long getTotal();

        long getCompleted();
    }
}

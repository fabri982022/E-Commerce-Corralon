package e.commerce.digital.repository;

import e.commerce.digital.models.Resena;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResenaRepository extends JpaRepository<Resena, Long> {
    List<Resena> findByProducto_IdProductoOrderByFechaCreacionDesc(Long idProducto);
}

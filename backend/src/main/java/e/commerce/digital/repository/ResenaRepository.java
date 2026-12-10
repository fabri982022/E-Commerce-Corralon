package e.commerce.digital.repository;

import e.commerce.digital.dto.vendedor.VendedorCalificadoResponse;
import e.commerce.digital.dto.vendedor.VendedorCalificacionResponse;
import e.commerce.digital.models.Resena;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ResenaRepository extends JpaRepository<Resena, Long> {
    List<Resena> findByProducto_IdProductoOrderByFechaCreacionDesc(Long idProducto);

    @Query("""
            SELECT AVG(r.calificacion)
            FROM Resena r
            JOIN r.producto p
            JOIN p.subcategoria s
            JOIN s.categoria c
            WHERE p.vendedor.idUsuario = :idVendedor
              AND p.activo = true
              AND s.activo = true
              AND c.activo = true
            """)
    Double promedioPublicoPorVendedor(@Param("idVendedor") Long idVendedor);

    @Query("""
            SELECT COUNT(r.idResena)
            FROM Resena r
            JOIN r.producto p
            JOIN p.subcategoria s
            JOIN s.categoria c
            WHERE p.vendedor.idUsuario = :idVendedor
              AND p.activo = true
              AND s.activo = true
              AND c.activo = true
            """)
    Long contarResenasPublicasPorVendedor(@Param("idVendedor") Long idVendedor);

    @Query("""
            SELECT new e.commerce.digital.dto.vendedor.VendedorCalificacionResponse(
                v.idUsuario,
                AVG(r.calificacion),
                COUNT(r.idResena),
                COUNT(DISTINCT p.idProducto)
            )
            FROM Resena r
            JOIN r.producto p
            JOIN p.vendedor v
            JOIN p.subcategoria s
            JOIN s.categoria c
            WHERE v.idUsuario IN :idsVendedores
              AND v.activo = true
              AND p.activo = true
              AND s.activo = true
              AND c.activo = true
            GROUP BY v.idUsuario
            """)
    List<VendedorCalificacionResponse> calificacionesPublicasPorVendedores(
            @Param("idsVendedores") List<Long> idsVendedores);

    @Query("""
            SELECT new e.commerce.digital.dto.vendedor.VendedorCalificadoResponse(
                v.idUsuario,
                v.nombre,
                v.apellido,
                v.fotoUrl,
                AVG(r.calificacion),
                COUNT(r.idResena),
                COUNT(DISTINCT p.idProducto)
            )
            FROM Resena r
            JOIN r.producto p
            JOIN p.vendedor v
            JOIN p.subcategoria s
            JOIN s.categoria c
            WHERE v.activo = true
              AND p.activo = true
              AND s.activo = true
              AND c.activo = true
            GROUP BY v.idUsuario, v.nombre, v.apellido, v.fotoUrl
            ORDER BY AVG(r.calificacion) DESC, COUNT(r.idResena) DESC, v.apellido ASC, v.nombre ASC
            """)
    List<VendedorCalificadoResponse> listarMejoresVendedores(Pageable pageable);
}

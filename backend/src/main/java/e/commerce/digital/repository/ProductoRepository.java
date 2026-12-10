package e.commerce.digital.repository;

import e.commerce.digital.models.Producto;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    /**
     * Búsqueda paginada con filtros opcionales (texto, categoría, subcategoría y precio).
     * soloActivos = true  -> catálogo público: producto, subcategoría y categoría activos.
     * soloActivos = false -> panel administrativo: incluye inactivos.
     */
    @Query("""
            SELECT p FROM Producto p
            JOIN p.subcategoria s
            JOIN s.categoria c
            WHERE (:soloActivos = false
                   OR (p.activo = true AND s.activo = true AND c.activo = true
                       AND (p.vendedor IS NULL OR p.vendedor.activo = true)))
              AND (:texto IS NULL
                   OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :texto, '%'))
                   OR LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :texto, '%')))
              AND (:idCategoria IS NULL OR c.idCategoria = :idCategoria)
              AND (:idSubcategoria IS NULL OR s.idSubcategoria = :idSubcategoria)
              AND (:precioMinimo IS NULL OR p.precio >= :precioMinimo)
              AND (:precioMaximo IS NULL OR p.precio <= :precioMaximo)
            """)
    @EntityGraph(attributePaths = {"subcategoria", "subcategoria.categoria", "vendedor"})
    Page<Producto> buscar(@Param("texto") String texto,
                          @Param("idCategoria") Long idCategoria,
                          @Param("idSubcategoria") Long idSubcategoria,
                          @Param("precioMinimo") BigDecimal precioMinimo,
                          @Param("precioMaximo") BigDecimal precioMaximo,
                          @Param("soloActivos") boolean soloActivos,
                          Pageable pageable);

    // Para impedir borrar o desactivar subcategorías con productos asociados
    boolean existsBySubcategoria_IdSubcategoria(Long idSubcategoria);

    List<Producto> findByVendedor_IdUsuarioOrderByIdProductoDesc(Long idUsuario);

    @Query("""
            SELECT p FROM Producto p
            JOIN FETCH p.subcategoria s
            JOIN FETCH s.categoria c
            JOIN FETCH p.vendedor v
            WHERE v.idUsuario = :idVendedor
              AND v.activo = true
              AND p.activo = true
              AND s.activo = true
              AND c.activo = true
            ORDER BY p.idProducto DESC
            """)
    List<Producto> buscarPublicosDeVendedor(@Param("idVendedor") Long idVendedor);

    @Query("""
            SELECT v.idUsuario AS idVendedor, p.nombre AS nombreProducto
            FROM Producto p
            JOIN p.vendedor v
            JOIN p.subcategoria s
            JOIN s.categoria c
            WHERE v.idUsuario IN :idsVendedores
              AND v.activo = true
              AND p.activo = true
              AND s.activo = true
              AND c.activo = true
            ORDER BY v.idUsuario, p.idProducto DESC
            """)
    List<NombreProductoVendedor> nombresPublicosDeVendedores(
            @Param("idsVendedores") Collection<Long> idsVendedores);

    interface NombreProductoVendedor {
        Long getIdVendedor();

        String getNombreProducto();
    }

    Optional<Producto> findByIdProductoAndVendedor_Email(Long idProducto, String email);

    /**
     * Opción A para stock (NO usada por PedidoService): bloqueo pesimista.
     * Riesgo: si el producto ya estaba cargado en la sesión, Hibernate conserva el stock viejo
     * aunque se obtenga el bloqueo; por eso el pedido usa descontarStock (opción B).
     * Debe llamarse dentro de una transacción.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Producto p WHERE p.idProducto IN :ids ORDER BY p.idProducto")
    List<Producto> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Producto p WHERE p.idProducto = :id")
    Optional<Producto> findByIdForUpdate(@Param("id") Long id);

    /**
     * Opción B para stock (la que usa PedidoService): descuento atómico en una sola sentencia.
     * No limpia el contexto de persistencia (clearAutomatically=false) para no desvincular el carrito
     * ni el pedido en construcción; el stock de las entidades ya cargadas queda desactualizado,
     * pero no se escribe de vuelta porque esas entidades no se modifican.
     * Devuelve 1 si había stock suficiente y 0 si no (el service lanza StockInsuficienteException).
     */
    @Modifying(flushAutomatically = true)
    @Query("""
            UPDATE Producto p SET p.stock = p.stock - :cantidad
            WHERE p.idProducto = :id AND p.stock >= :cantidad AND p.activo = true
            """)
    int descontarStock(@Param("id") Long id, @Param("cantidad") int cantidad);

    // Reposición al cancelar un pedido
    @Modifying(flushAutomatically = true)
    @Query("UPDATE Producto p SET p.stock = p.stock + :cantidad WHERE p.idProducto = :id")
    int reponerStock(@Param("id") Long id, @Param("cantidad") int cantidad);
}

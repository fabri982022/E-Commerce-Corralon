package e.commerce.digital.dto.producto;

import java.math.BigDecimal;

// Parámetros de búsqueda del catálogo (query params); todos opcionales
public record ProductoFiltroRequest(
        String texto,
        Long idCategoria,
        Long idSubcategoria,
        BigDecimal precioMinimo,
        BigDecimal precioMaximo
) {
}

package e.commerce.digital.dto.vendedor;

public record VendedorCalificacionResponse(
        Long idUsuario,
        Double reputacionPromedio,
        Long totalCalificaciones,
        Long totalProductos
) {
}

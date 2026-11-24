package e.commerce.digital.dto.vendedor;

public record VendedorCalificadoResponse(
        Long idUsuario,
        String nombre,
        String apellido,
        String fotoUrl,
        Double reputacionPromedio,
        Long totalCalificaciones,
        Long totalProductos
) {
}

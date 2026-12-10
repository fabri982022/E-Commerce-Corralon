package e.commerce.digital.dto.vendedor;

public record VendedorCercanoResponse(
        Long idUsuario,
        String nombre,
        String apellido,
        String fotoUrl,
        Double reputacionPromedio,
        Long totalCalificaciones,
        Long totalProductos,
        Double distanciaKm
) {
}

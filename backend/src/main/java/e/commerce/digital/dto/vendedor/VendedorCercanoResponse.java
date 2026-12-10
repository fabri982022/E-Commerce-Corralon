package e.commerce.digital.dto.vendedor;

import java.util.List;

public record VendedorCercanoResponse(
        Long idUsuario,
        String nombre,
        String apellido,
        String fotoUrl,
        Double reputacionPromedio,
        Long totalCalificaciones,
        Long totalProductos,
        Double distanciaKm,
        Double latitud,
        Double longitud,
        List<String> productos
) {
}

package e.commerce.digital.dto.vendedor;

public record VendedorFrecuenteResponse(
        Long idUsuario,
        String nombre,
        String apellido,
        String fotoUrl,
        Long pedidos
) {
}

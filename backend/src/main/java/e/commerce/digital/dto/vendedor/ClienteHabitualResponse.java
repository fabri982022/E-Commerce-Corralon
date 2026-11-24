package e.commerce.digital.dto.vendedor;

public record ClienteHabitualResponse(
        Long idUsuario,
        String nombre,
        String apellido,
        String fotoUrl,
        Long pedidos
) {
}

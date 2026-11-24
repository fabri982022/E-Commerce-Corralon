package e.commerce.digital.dto.producto;

import e.commerce.digital.models.Resena;

import java.time.LocalDateTime;

public record ResenaResponse(
        Long idResena,
        String nombre,
        String apellido,
        String comentario,
        Integer calificacion,
        LocalDateTime fechaCreacion
) {
    public static ResenaResponse desde(Resena resena) {
        return new ResenaResponse(
                resena.getIdResena(),
                resena.getNombre(),
                resena.getApellido(),
                resena.getComentario(),
                resena.getCalificacion(),
                resena.getFechaCreacion());
    }
}

package e.commerce.digital.dto.producto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ResenaRequest(
        @NotBlank @Size(max = 50) String nombre,
        @NotBlank @Size(max = 50) String apellido,
        @NotBlank @Email @Size(max = 50) String correo,
        @NotBlank @Size(min = 10, max = 1000) String comentario,
        @NotNull @Min(1) @Max(5) Integer calificacion
) {
}

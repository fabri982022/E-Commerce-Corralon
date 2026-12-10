package e.commerce.digital.dto.usuario;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;

// El cliente edita su propio perfil; email, rol y activo no se modifican desde acá
public record UsuarioUpdateRequest(
        @NotBlank @Size(max = 50) String nombre,
        @NotBlank @Size(max = 50) String apellido,
        @Size(max = 20) String telefono,
        @Size(max = 255) String direccion,
        @DecimalMin("-90.0") @DecimalMax("90.0") Double latitud,
        @DecimalMin("-180.0") @DecimalMax("180.0") Double longitud
) {
    public UsuarioUpdateRequest(String nombre, String apellido, String telefono, String direccion) {
        this(nombre, apellido, telefono, direccion, null, null);
    }

    @AssertTrue(message = "La latitud y la longitud deben enviarse juntas")
    public boolean isUbicacionCompleta() {
        return (latitud == null) == (longitud == null);
    }
}

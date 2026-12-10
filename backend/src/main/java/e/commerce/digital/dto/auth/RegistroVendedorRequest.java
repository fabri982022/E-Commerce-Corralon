package e.commerce.digital.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistroVendedorRequest(
        @NotBlank @Size(max = 50) String nombre,
        @NotBlank @Size(max = 50) String apellido,
        @NotBlank @Email @Size(max = 50) String email,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank @Size(max = 20)
        @Pattern(regexp = "^(?=(?:\\D*\\d){8,15}\\D*$)\\+?[0-9 ()-]{8,20}$") String telefono,
        @Size(max = 255) String direccion,
        @DecimalMin("-90.0") @DecimalMax("90.0") Double latitud,
        @DecimalMin("-180.0") @DecimalMax("180.0") Double longitud
) {
    public RegistroVendedorRequest(String nombre, String apellido, String email, String password,
                                   String telefono, String direccion) {
        this(nombre, apellido, email, password, telefono, direccion, null, null);
    }

    @AssertTrue(message = "La latitud y la longitud deben enviarse juntas")
    public boolean isUbicacionCompleta() {
        return (latitud == null) == (longitud == null);
    }
}

package e.commerce.digital.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistroVendedorGoogleRequest(
        @NotBlank @Size(max = 8192) String credential,
        @NotBlank @Size(max = 20)
        @Pattern(regexp = "^(?=(?:\\D*\\d){8,15}\\D*$)\\+?[0-9 ()-]{8,20}$") String telefono,
        @NotBlank @Size(max = 255) String direccion
) {
}

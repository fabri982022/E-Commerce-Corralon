package e.commerce.digital.dto.vendedor;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record VendedorCercanoRequest(
        @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitud,
        @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitud,
        @NotNull @DecimalMin("0.1") @DecimalMax("10.0") Double radioKm,
        String orden
) {
}

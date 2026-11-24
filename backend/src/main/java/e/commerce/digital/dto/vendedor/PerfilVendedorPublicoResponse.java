package e.commerce.digital.dto.vendedor;

import e.commerce.digital.dto.producto.ProductoResponse;

import java.util.List;

public record PerfilVendedorPublicoResponse(
        VendedorCalificadoResponse vendedor,
        List<ProductoResponse> productos
) {
}

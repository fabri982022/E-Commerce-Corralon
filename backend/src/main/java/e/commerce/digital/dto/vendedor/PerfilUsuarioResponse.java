package e.commerce.digital.dto.vendedor;

import e.commerce.digital.dto.producto.ProductoResponse;
import e.commerce.digital.dto.usuario.UsuarioResponse;

import java.util.List;

public record PerfilUsuarioResponse(
        UsuarioResponse usuario,
        VendedorCalificadoResponse reputacion,
        List<ProductoResponse> productos,
        List<ClienteHabitualResponse> clientesHabituales,
        List<VendedorFrecuenteResponse> vendedoresFrecuentes
) {
}

package e.commerce.digital.controller;

import e.commerce.digital.dto.vendedor.PerfilVendedorPublicoResponse;
import e.commerce.digital.dto.vendedor.VendedorCalificadoResponse;
import e.commerce.digital.dto.vendedor.VendedorCercanoResponse;
import e.commerce.digital.dto.vendedor.VendedorCercanoRequest;
import e.commerce.digital.service.PerfilUsuarioService;
import e.commerce.digital.service.VendedorCercanoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vendedores")
@RequiredArgsConstructor
public class VendedorPerfilController {

    private final PerfilUsuarioService perfilUsuarioService;
    private final VendedorCercanoService vendedorCercanoService;

    @GetMapping("/recomendados")
    public List<VendedorCalificadoResponse> listarRecomendados() {
        return perfilUsuarioService.listarVendedoresRecomendados();
    }

    @PostMapping("/cercanos")
    public List<VendedorCercanoResponse> listarCercanos(
            @Valid @RequestBody VendedorCercanoRequest request) {
        return vendedorCercanoService.buscar(
                request.latitud(), request.longitud(), request.radioKm(),
                request.orden() == null ? "distancia" : request.orden());
    }

    @GetMapping("/{idVendedor}")
    public PerfilVendedorPublicoResponse obtenerPerfil(@PathVariable Long idVendedor) {
        return perfilUsuarioService.obtenerPerfilPublicoVendedor(idVendedor);
    }
}

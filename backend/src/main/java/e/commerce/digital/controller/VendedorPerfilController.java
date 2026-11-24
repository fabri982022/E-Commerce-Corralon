package e.commerce.digital.controller;

import e.commerce.digital.dto.vendedor.PerfilVendedorPublicoResponse;
import e.commerce.digital.dto.vendedor.VendedorCalificadoResponse;
import e.commerce.digital.service.PerfilUsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vendedores")
@RequiredArgsConstructor
public class VendedorPerfilController {

    private final PerfilUsuarioService perfilUsuarioService;

    @GetMapping("/recomendados")
    public List<VendedorCalificadoResponse> listarRecomendados() {
        return perfilUsuarioService.listarVendedoresRecomendados();
    }

    @GetMapping("/{idVendedor}")
    public PerfilVendedorPublicoResponse obtenerPerfil(@PathVariable Long idVendedor) {
        return perfilUsuarioService.obtenerPerfilPublicoVendedor(idVendedor);
    }
}

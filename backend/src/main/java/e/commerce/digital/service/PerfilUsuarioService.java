package e.commerce.digital.service;

import e.commerce.digital.dto.producto.ProductoResponse;
import e.commerce.digital.dto.usuario.UsuarioResponse;
import e.commerce.digital.dto.vendedor.ClienteHabitualResponse;
import e.commerce.digital.dto.vendedor.PerfilUsuarioResponse;
import e.commerce.digital.dto.vendedor.PerfilVendedorPublicoResponse;
import e.commerce.digital.dto.vendedor.VendedorCalificadoResponse;
import e.commerce.digital.dto.vendedor.VendedorFrecuenteResponse;
import e.commerce.digital.exception.RecursoNoEncontradoException;
import e.commerce.digital.mapper.ProductoMapper;
import e.commerce.digital.mapper.UsuarioMapper;
import e.commerce.digital.models.Usuario;
import e.commerce.digital.models.UsuarioCliente;
import e.commerce.digital.models.UsuarioVendedor;
import e.commerce.digital.repository.PedidoRepository;
import e.commerce.digital.repository.ProductoRepository;
import e.commerce.digital.repository.ResenaRepository;
import e.commerce.digital.repository.UsuarioRepository;
import e.commerce.digital.util.enumerated.EstadoPedido;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PerfilUsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final ResenaRepository resenaRepository;
    private final PedidoRepository pedidoRepository;
    private final UsuarioMapper usuarioMapper;
    private final ProductoMapper productoMapper;

    public PerfilUsuarioResponse obtenerPerfil(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));

        if (usuario instanceof UsuarioVendedor vendedor) {
            List<ProductoResponse> productos = productosPublicos(vendedor.getIdUsuario());
            return new PerfilUsuarioResponse(
                    usuarioMapper.toResponse(usuario),
                    reputacion(vendedor, productos.size()),
                    productos,
                    pedidoRepository.listarClientesHabituales(vendedor.getIdUsuario(), EstadoPedido.CANCELADO),
                    List.of());
        }

        if (usuario instanceof UsuarioCliente cliente) {
            List<VendedorFrecuenteResponse> vendedoresFrecuentes =
                    pedidoRepository.listarVendedoresFrecuentes(cliente.getIdUsuario(), EstadoPedido.CANCELADO);
            return new PerfilUsuarioResponse(
                    usuarioMapper.toResponse(usuario), null, List.of(), List.of(), vendedoresFrecuentes);
        }

        return new PerfilUsuarioResponse(usuarioMapper.toResponse(usuario), null, List.of(), List.of(), List.of());
    }

    public PerfilVendedorPublicoResponse obtenerPerfilPublicoVendedor(Long idVendedor) {
        Usuario usuario = usuarioRepository.findById(idVendedor)
                .filter(UsuarioVendedor.class::isInstance)
                .orElseThrow(() -> new RecursoNoEncontradoException("Perfil de vendedor no encontrado"));
        UsuarioVendedor vendedor = (UsuarioVendedor) usuario;
        if (!Boolean.TRUE.equals(vendedor.getActivo())) {
            throw new RecursoNoEncontradoException("Perfil de vendedor no encontrado");
        }
        List<ProductoResponse> productos = productosPublicos(vendedor.getIdUsuario());
        return new PerfilVendedorPublicoResponse(reputacion(vendedor, productos.size()), productos);
    }

    public List<VendedorCalificadoResponse> listarVendedoresRecomendados() {
        return resenaRepository.listarMejoresVendedores(PageRequest.of(0, 10));
    }

    private List<ProductoResponse> productosPublicos(Long idVendedor) {
        return productoRepository.buscarPublicosDeVendedor(idVendedor).stream()
                .map(productoMapper::toResponse)
                .toList();
    }

    private VendedorCalificadoResponse reputacion(UsuarioVendedor vendedor, long totalProductos) {
        Double promedio = resenaRepository.promedioPublicoPorVendedor(vendedor.getIdUsuario());
        Long totalResenas = resenaRepository.contarResenasPublicasPorVendedor(vendedor.getIdUsuario());
        return new VendedorCalificadoResponse(
                vendedor.getIdUsuario(),
                vendedor.getNombre(),
                vendedor.getApellido(),
                vendedor.getFotoUrl(),
                promedio == null ? 0.0 : promedio,
                totalResenas == null ? 0L : totalResenas,
                totalProductos);
    }
}

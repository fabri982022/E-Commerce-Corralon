package e.commerce.digital.service;

import e.commerce.digital.dto.vendedor.ClienteHabitualResponse;
import e.commerce.digital.dto.vendedor.VendedorFrecuenteResponse;
import e.commerce.digital.mapper.ProductoMapper;
import e.commerce.digital.mapper.UsuarioMapper;
import e.commerce.digital.models.UsuarioCliente;
import e.commerce.digital.models.UsuarioVendedor;
import e.commerce.digital.repository.PedidoRepository;
import e.commerce.digital.repository.ProductoRepository;
import e.commerce.digital.repository.ResenaRepository;
import e.commerce.digital.repository.UsuarioRepository;
import e.commerce.digital.util.enumerated.EstadoPedido;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PerfilUsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private ProductoRepository productoRepository;
    @Mock
    private ResenaRepository resenaRepository;
    @Mock
    private PedidoRepository pedidoRepository;

    private PerfilUsuarioService service;

    @BeforeEach
    void setUp() {
        service = new PerfilUsuarioService(
                usuarioRepository,
                productoRepository,
                resenaRepository,
                pedidoRepository,
                new UsuarioMapper(),
                new ProductoMapper());
    }

    @Test
    void perfilVendedorIncluyeReputacionProductosYClientesHabitualesSinCorreos() {
        UsuarioVendedor vendedor = vendedor();
        ClienteHabitualResponse cliente = new ClienteHabitualResponse(4L, "Ana", "Pérez", null, 3L);
        when(usuarioRepository.findByEmail(vendedor.getEmail())).thenReturn(Optional.of(vendedor));
        when(productoRepository.buscarPublicosDeVendedor(vendedor.getIdUsuario())).thenReturn(List.of());
        when(resenaRepository.promedioPublicoPorVendedor(vendedor.getIdUsuario())).thenReturn(4.5);
        when(resenaRepository.contarResenasPublicasPorVendedor(vendedor.getIdUsuario())).thenReturn(8L);
        when(pedidoRepository.listarClientesHabituales(vendedor.getIdUsuario(), EstadoPedido.CANCELADO))
                .thenReturn(List.of(cliente));

        var profile = service.obtenerPerfil(vendedor.getEmail());

        assertThat(profile.reputacion().reputacionPromedio()).isEqualTo(4.5);
        assertThat(profile.reputacion().totalCalificaciones()).isEqualTo(8L);
        assertThat(profile.clientesHabituales()).containsExactly(cliente);
        assertThat(profile.vendedoresFrecuentes()).isEmpty();
        verify(pedidoRepository).listarClientesHabituales(vendedor.getIdUsuario(), EstadoPedido.CANCELADO);
    }

    @Test
    void perfilClienteIncluyeVendedoresFrecuentesYNoConsultaDatosDeVendedorPropio() {
        UsuarioCliente cliente = cliente();
        VendedorFrecuenteResponse vendedorFrecuente =
                new VendedorFrecuenteResponse(7L, "Luis", "Gómez", null, 2L);
        when(usuarioRepository.findByEmail(cliente.getEmail())).thenReturn(Optional.of(cliente));
        when(pedidoRepository.listarVendedoresFrecuentes(cliente.getIdUsuario(), EstadoPedido.CANCELADO))
                .thenReturn(List.of(vendedorFrecuente));

        var profile = service.obtenerPerfil(cliente.getEmail());

        assertThat(profile.reputacion()).isNull();
        assertThat(profile.productos()).isEmpty();
        assertThat(profile.clientesHabituales()).isEmpty();
        assertThat(profile.vendedoresFrecuentes()).containsExactly(vendedorFrecuente);
    }

    private UsuarioVendedor vendedor() {
        UsuarioVendedor vendedor = new UsuarioVendedor();
        vendedor.setIdUsuario(7L);
        vendedor.setNombre("Luis");
        vendedor.setApellido("Gómez");
        vendedor.setEmail("seller@example.com");
        vendedor.setActivo(true);
        return vendedor;
    }

    private UsuarioCliente cliente() {
        UsuarioCliente cliente = new UsuarioCliente();
        cliente.setIdUsuario(4L);
        cliente.setNombre("Ana");
        cliente.setApellido("Pérez");
        cliente.setEmail("customer@example.com");
        cliente.setActivo(true);
        return cliente;
    }
}

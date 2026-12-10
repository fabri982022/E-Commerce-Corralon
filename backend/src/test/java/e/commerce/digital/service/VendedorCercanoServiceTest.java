package e.commerce.digital.service;

import e.commerce.digital.dto.vendedor.VendedorCalificacionResponse;
import e.commerce.digital.exception.OperacionInvalidaException;
import e.commerce.digital.models.UsuarioVendedor;
import e.commerce.digital.repository.ProductoRepository;
import e.commerce.digital.repository.ResenaRepository;
import e.commerce.digital.repository.UsuarioRepository;
import e.commerce.digital.util.enumerated.Rol;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VendedorCercanoServiceTest {

    private static final double ORIGEN_LATITUD = -34.6037;
    private static final double ORIGEN_LONGITUD = -58.3816;

    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private ResenaRepository resenaRepository;
    @Mock
    private ProductoRepository productoRepository;

    private VendedorCercanoService service;

    @BeforeEach
    void setUp() {
        service = new VendedorCercanoService(usuarioRepository, resenaRepository, productoRepository);
    }

    @Test
    void buscarOrdenaPorDistanciaYDescartaVendedoresFueraDelRadio() {
        UsuarioVendedor cercano = vendedor(1L, "Cercano", -34.61, -58.3816);
        UsuarioVendedor lejano = vendedor(2L, "Lejano", -34.68, -58.3816);
        when(usuarioRepository.findByRolAndActivoTrueAndLatitudBetweenAndLongitudBetween(
                org.mockito.ArgumentMatchers.eq(Rol.VENDEDOR),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble()))
                .thenReturn(List.of(lejano, cercano));
        when(resenaRepository.calificacionesPublicasPorVendedores(List.of(1L)))
                .thenReturn(List.of(new VendedorCalificacionResponse(1L, 4.5, 8L, 3L)));

        var result = service.buscar(ORIGEN_LATITUD, ORIGEN_LONGITUD, 5, "distancia");

        assertThat(result).extracting("idUsuario").containsExactly(1L);
        assertThat(result.get(0).distanciaKm()).isBetween(0.5, 1.0);
    }

    @Test
    void buscarOrdenaPorCalificacionYDesempataConDistancia() {
        UsuarioVendedor cercano = vendedor(1L, "Cercano", -34.61, -58.3816);
        UsuarioVendedor lejano = vendedor(2L, "Lejano", -34.64, -58.3816);
        when(usuarioRepository.findByRolAndActivoTrueAndLatitudBetweenAndLongitudBetween(
                org.mockito.ArgumentMatchers.eq(Rol.VENDEDOR),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble()))
                .thenReturn(List.of(cercano, lejano));
        when(resenaRepository.calificacionesPublicasPorVendedores(List.of(1L, 2L)))
                .thenReturn(List.of(
                        new VendedorCalificacionResponse(1L, 4.5, 5L, 1L),
                        new VendedorCalificacionResponse(2L, 4.9, 2L, 1L)));

        var result = service.buscar(ORIGEN_LATITUD, ORIGEN_LONGITUD, 10, "calificacion");

        assertThat(result).extracting("idUsuario").containsExactly(2L, 1L);
        assertThat(result.get(0).reputacionPromedio()).isEqualTo(4.9);
    }

    @Test
    void buscarDevuelveTodasLasUbicacionesYProductosPublicosDeCadaVendedor() {
        UsuarioVendedor cercano = vendedor(1L, "Cercano", -34.61, -58.3816);
        UsuarioVendedor segundo = vendedor(2L, "Segundo", -34.62, -58.3816);
        when(usuarioRepository.findByRolAndActivoTrueAndLatitudBetweenAndLongitudBetween(
                org.mockito.ArgumentMatchers.eq(Rol.VENDEDOR),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble(),
                org.mockito.ArgumentMatchers.anyDouble()))
                .thenReturn(List.of(cercano, segundo));
        when(productoRepository.nombresPublicosDeVendedores(List.of(1L, 2L))).thenReturn(List.of(
                producto(1L, "Cemento"),
                producto(1L, "Arena"),
                producto(2L, "Ladrillos")));

        var result = service.buscar(ORIGEN_LATITUD, ORIGEN_LONGITUD, 5, "distancia");

        assertThat(result).hasSize(2);
        assertThat(result.get(0).latitud()).isEqualTo(cercano.getLatitud());
        assertThat(result.get(0).longitud()).isEqualTo(cercano.getLongitud());
        assertThat(result.get(0).productos()).containsExactly("Cemento", "Arena");
        assertThat(result.get(0).totalProductos()).isEqualTo(2L);
        assertThat(result.get(1).productos()).containsExactly("Ladrillos");
    }

    @Test
    void buscarRechazaRadiosMayoresAlMaximoDeDiezKilometros() {
        assertThatThrownBy(() -> service.buscar(ORIGEN_LATITUD, ORIGEN_LONGITUD, 10.1, "distancia"))
                .isInstanceOf(OperacionInvalidaException.class)
                .hasMessageContaining("10 km");

        verifyNoInteractions(usuarioRepository, resenaRepository);
    }

    @Test
    void buscarRechazaCoordenadasFueraDeRango() {
        assertThatThrownBy(() -> service.buscar(91, ORIGEN_LONGITUD, 10, "distancia"))
                .isInstanceOf(OperacionInvalidaException.class)
                .hasMessageContaining("coordenadas válidas");

        verifyNoInteractions(usuarioRepository, resenaRepository);
    }

    private UsuarioVendedor vendedor(Long id, String nombre, double latitud, double longitud) {
        UsuarioVendedor vendedor = new UsuarioVendedor();
        vendedor.setIdUsuario(id);
        vendedor.setNombre(nombre);
        vendedor.setApellido("Vendedor");
        vendedor.setActivo(true);
        vendedor.setLatitud(latitud);
        vendedor.setLongitud(longitud);
        return vendedor;
    }

    private ProductoRepository.NombreProductoVendedor producto(Long idVendedor, String nombreProducto) {
        return new ProductoRepository.NombreProductoVendedor() {
            @Override
            public Long getIdVendedor() {
                return idVendedor;
            }

            @Override
            public String getNombreProducto() {
                return nombreProducto;
            }
        };
    }
}

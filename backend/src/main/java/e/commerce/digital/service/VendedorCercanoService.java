package e.commerce.digital.service;

import e.commerce.digital.dto.vendedor.VendedorCalificacionResponse;
import e.commerce.digital.dto.vendedor.VendedorCercanoResponse;
import e.commerce.digital.exception.OperacionInvalidaException;
import e.commerce.digital.models.Usuario;
import e.commerce.digital.repository.ProductoRepository;
import e.commerce.digital.repository.ResenaRepository;
import e.commerce.digital.repository.UsuarioRepository;
import e.commerce.digital.util.enumerated.Rol;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VendedorCercanoService {

    private static final double RADIO_MAXIMO_KM = 10.0;
    private static final double KM_POR_GRADO_LATITUD = 110.574;
    private static final double KM_POR_GRADO_LONGITUD = 111.320;

    private final UsuarioRepository usuarioRepository;
    private final ResenaRepository resenaRepository;
    private final ProductoRepository productoRepository;

    public List<VendedorCercanoResponse> buscar(
            double latitud, double longitud, double radioKm, String orden) {
        validarParametros(latitud, longitud, radioKm, orden);

        double deltaLatitud = radioKm / KM_POR_GRADO_LATITUD;
        double minLatitud = Math.max(-90, latitud - deltaLatitud);
        double maxLatitud = Math.min(90, latitud + deltaLatitud);
        double latitudMasCercanaAlEcuador = minLatitud > 0
                ? minLatitud
                : maxLatitud < 0 ? maxLatitud : 0;
        double cosLatitud = Math.cos(Math.toRadians(latitudMasCercanaAlEcuador));
        double deltaLongitud = cosLatitud < 0.000001
                ? 180
                : Math.min(180, radioKm / (KM_POR_GRADO_LONGITUD * cosLatitud));
        double minLongitud = Math.max(-180, longitud - deltaLongitud);
        double maxLongitud = Math.min(180, longitud + deltaLongitud);

        List<Usuario> candidatos = usuarioRepository.findByRolAndActivoTrueAndLatitudBetweenAndLongitudBetween(
                Rol.VENDEDOR, minLatitud, maxLatitud, minLongitud, maxLongitud);
        if (candidatos.isEmpty()) {
            return List.of();
        }

        List<Usuario> cercanos = candidatos.stream()
                .filter(vendedor -> distanciaKm(
                        latitud, longitud, vendedor.getLatitud(), vendedor.getLongitud()) <= radioKm)
                .toList();
        if (cercanos.isEmpty()) {
            return List.of();
        }

        List<Long> idsVendedores = cercanos.stream().map(Usuario::getIdUsuario).toList();
        Map<Long, VendedorCalificacionResponse> calificaciones =
                resenaRepository.calificacionesPublicasPorVendedores(idsVendedores).stream()
                        .collect(Collectors.toMap(
                                VendedorCalificacionResponse::idUsuario, Function.identity()));
        Map<Long, List<String>> productos = productoRepository.nombresPublicosDeVendedores(idsVendedores).stream()
                .collect(Collectors.groupingBy(
                        ProductoRepository.NombreProductoVendedor::getIdVendedor,
                        Collectors.mapping(ProductoRepository.NombreProductoVendedor::getNombreProducto, Collectors.toList())));

        Comparator<VendedorCercanoResponse> comparator = comparator(orden);
        return cercanos.stream()
                .map(vendedor -> crearRespuesta(
                        vendedor,
                        calificaciones.get(vendedor.getIdUsuario()),
                        productos.getOrDefault(vendedor.getIdUsuario(), List.of()),
                        latitud,
                        longitud))
                .sorted(comparator)
                .toList();
    }

    private void validarParametros(double latitud, double longitud, double radioKm, String orden) {
        if (!Double.isFinite(latitud) || latitud < -90 || latitud > 90
                || !Double.isFinite(longitud) || longitud < -180 || longitud > 180) {
            throw new OperacionInvalidaException("La ubicación de búsqueda debe tener coordenadas válidas");
        }
        if (!Double.isFinite(radioKm) || radioKm <= 0 || radioKm > RADIO_MAXIMO_KM) {
            throw new OperacionInvalidaException("El radio de búsqueda debe estar entre 0 y 10 km");
        }
        if (!"distancia".equalsIgnoreCase(orden) && !"calificacion".equalsIgnoreCase(orden)) {
            throw new OperacionInvalidaException("El orden debe ser distancia o calificacion");
        }
    }

    private VendedorCercanoResponse crearRespuesta(
            Usuario vendedor,
            VendedorCalificacionResponse calificacion,
            List<String> productos,
            double latitud,
            double longitud) {
        double distancia = distanciaKm(latitud, longitud, vendedor.getLatitud(), vendedor.getLongitud());
        return new VendedorCercanoResponse(
                vendedor.getIdUsuario(),
                vendedor.getNombre(),
                vendedor.getApellido(),
                vendedor.getFotoUrl(),
                calificacion == null ? 0.0 : calificacion.reputacionPromedio(),
                calificacion == null ? 0L : calificacion.totalCalificaciones(),
                (long) productos.size(),
                distancia,
                vendedor.getLatitud(),
                vendedor.getLongitud(),
                productos);
    }

    private Comparator<VendedorCercanoResponse> comparator(String orden) {
        Comparator<VendedorCercanoResponse> byDistance = Comparator.comparingDouble(
                VendedorCercanoResponse::distanciaKm);
        Comparator<VendedorCercanoResponse> byRating = Comparator
                .comparingDouble(VendedorCercanoResponse::reputacionPromedio).reversed()
                .thenComparing(Comparator.comparingLong(VendedorCercanoResponse::totalCalificaciones).reversed())
                .thenComparing(byDistance);
        return ("calificacion".equalsIgnoreCase(orden) ? byRating : byDistance)
                .thenComparing(VendedorCercanoResponse::apellido, String.CASE_INSENSITIVE_ORDER)
                .thenComparing(VendedorCercanoResponse::nombre, String.CASE_INSENSITIVE_ORDER);
    }

    private double distanciaKm(double latitudOrigen, double longitudOrigen, double latitudDestino, double longitudDestino) {
        double diferenciaLatitud = Math.toRadians(latitudDestino - latitudOrigen);
        double diferenciaLongitud = Math.toRadians(longitudDestino - longitudOrigen);
        double a = Math.sin(diferenciaLatitud / 2) * Math.sin(diferenciaLatitud / 2)
                + Math.cos(Math.toRadians(latitudOrigen)) * Math.cos(Math.toRadians(latitudDestino))
                * Math.sin(diferenciaLongitud / 2) * Math.sin(diferenciaLongitud / 2);
        double angulo = 2 * Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(Math.max(0, 1 - a)));
        return 6371.0088 * angulo;
    }
}

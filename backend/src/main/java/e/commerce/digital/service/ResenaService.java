package e.commerce.digital.service;

import e.commerce.digital.dto.producto.ResenaRequest;
import e.commerce.digital.dto.producto.ResenaResponse;
import e.commerce.digital.exception.ConflictoException;
import e.commerce.digital.exception.RecursoNoEncontradoException;
import e.commerce.digital.models.Producto;
import e.commerce.digital.models.Resena;
import e.commerce.digital.repository.ProductoRepository;
import e.commerce.digital.repository.ResenaRepository;
import e.commerce.digital.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ResenaService {

    private static final String CORREO_EXISTENTE =
            "el correo con el que intenta dejar el comentario, ya existe dentro de la plataforma";

    private final ResenaRepository resenaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public List<ResenaResponse> listar(Long idProducto) {
        verificarProductoDisponible(idProducto);
        return resenaRepository.findByProducto_IdProductoOrderByFechaCreacionDesc(idProducto)
                .stream()
                .map(ResenaResponse::desde)
                .toList();
    }

    @Transactional
    public ResenaResponse crear(Long idProducto, ResenaRequest request) {
        var producto = verificarProductoDisponible(idProducto);
        validarCorreo(request.correo());
        String correo = request.correo().trim().toLowerCase(Locale.ROOT);

        Resena resena = new Resena();
        resena.setProducto(producto);
        resena.setNombre(request.nombre().trim());
        resena.setApellido(request.apellido().trim());
        resena.setEmail(correo);
        resena.setComentario(request.comentario().trim());
        resena.setCalificacion(request.calificacion());
        return ResenaResponse.desde(resenaRepository.save(resena));
    }

    private Producto verificarProductoDisponible(Long idProducto) {
        return productoRepository.findById(idProducto)
                .filter(Producto::estaDisponible)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado"));
    }

    private void validarCorreo(String correo) {
        String normalizado = correo.trim().toLowerCase(Locale.ROOT);
        if (usuarioRepository.existsByEmailIgnoreCase(normalizado)) {
            throw new ConflictoException(CORREO_EXISTENTE);
        }
    }
}

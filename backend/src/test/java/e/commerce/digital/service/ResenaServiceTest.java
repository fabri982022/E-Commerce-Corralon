package e.commerce.digital.service;

import e.commerce.digital.dto.producto.ResenaRequest;
import e.commerce.digital.exception.ConflictoException;
import e.commerce.digital.models.Resena;
import e.commerce.digital.repository.ProductoRepository;
import e.commerce.digital.repository.ResenaRepository;
import e.commerce.digital.repository.UsuarioRepository;
import e.commerce.digital.testutil.DatosDePrueba;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResenaServiceTest {

    @Mock
    private ResenaRepository resenaRepository;
    @Mock
    private ProductoRepository productoRepository;
    @Mock
    private UsuarioRepository usuarioRepository;

    private ResenaService service;

    @BeforeEach
    void setUp() {
        service = new ResenaService(resenaRepository, productoRepository, usuarioRepository);
    }

    @Test
    void crear_rechazaCorreoDeUsuarioRegistradoSinGuardar() {
        when(productoRepository.findById(3L)).thenReturn(Optional.of(DatosDePrueba.producto(3L, "Taladro", "20.00", 4)));
        when(usuarioRepository.existsByEmailIgnoreCase("cliente@mail.com")).thenReturn(true);

        assertThatThrownBy(() -> service.crear(3L,
                new ResenaRequest("Ana", "Pérez", " Cliente@mail.com ", "Buen producto para casa", 5)))
                .isInstanceOf(ConflictoException.class)
                .hasMessage("el correo con el que intenta dejar el comentario, ya existe dentro de la plataforma");

        verify(resenaRepository, never()).save(any(Resena.class));
    }

    @Test
    void crear_guardaLaResenaAnonimaConCorreoNormalizado() {
        when(productoRepository.findById(3L)).thenReturn(Optional.of(DatosDePrueba.producto(3L, "Taladro", "20.00", 4)));
        when(usuarioRepository.existsByEmailIgnoreCase("cliente@mail.com")).thenReturn(false);
        when(resenaRepository.save(any(Resena.class))).thenAnswer(invocation -> invocation.getArgument(0));

        service.crear(3L, new ResenaRequest(" Ana ", " Pérez ", " Cliente@mail.com ",
                "Buen producto para casa", 5));

        ArgumentCaptor<Resena> captor = ArgumentCaptor.forClass(Resena.class);
        verify(resenaRepository).save(captor.capture());
        assertThat(captor.getValue().getEmail()).isEqualTo("cliente@mail.com");
        assertThat(captor.getValue().getNombre()).isEqualTo("Ana");
        assertThat(captor.getValue().getProducto().getIdProducto()).isEqualTo(3L);
    }
}

package e.commerce.digital.controller;

import e.commerce.digital.dto.producto.ResenaRequest;
import e.commerce.digital.dto.producto.ResenaResponse;
import e.commerce.digital.service.ResenaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/productos/{idProducto}/resenas")
@RequiredArgsConstructor
public class ResenaController {

    private final ResenaService resenaService;

    @GetMapping
    public List<ResenaResponse> listar(@PathVariable Long idProducto) {
        return resenaService.listar(idProducto);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResenaResponse crear(@PathVariable Long idProducto, @Valid @RequestBody ResenaRequest request) {
        return resenaService.crear(idProducto, request);
    }
}

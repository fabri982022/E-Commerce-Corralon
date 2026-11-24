package e.commerce.digital.dto.producto;

import e.commerce.digital.models.Producto;

import java.math.BigDecimal;

public record ProductoResponse(
        Long idProducto,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Integer stock,
        String imagenUrl,
        Boolean activo,
        boolean publicadoPorVendedor,
        Long idVendedor,
        String nombreVendedor,
        String apellidoVendedor,
        String telefonoVendedor,
        Long idSubcategoria,
        String nombreSubcategoria,
        Long idCategoria,
        String nombreCategoria
) {
    public static ProductoResponse desde(Producto p) {
        var sub = p.getSubcategoria();
        var cat = sub.getCategoria();
        return new ProductoResponse(
                p.getIdProducto(),
                p.getNombre(),
                p.getDescripcion(),
                p.getPrecio(),
                p.getStock(),
                p.getImagenUrl(),
                p.getActivo(),
                p.getVendedor() != null,
                p.getVendedor() == null ? null : p.getVendedor().getIdUsuario(),
                p.getVendedor() == null ? null : p.getVendedor().getNombre(),
                p.getVendedor() == null ? null : p.getVendedor().getApellido(),
                p.getVendedor() == null ? null : p.getVendedor().getTelefono(),
                sub.getIdSubcategoria(),
                sub.getNombre(),
                cat.getIdCategoria(),
                cat.getNombre());
    }
}

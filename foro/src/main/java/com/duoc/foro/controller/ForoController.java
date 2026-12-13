package com.duoc.foro.controller;

import com.duoc.foro.model.Categoria;
import com.duoc.foro.model.Comentario;
import com.duoc.foro.model.Publicacion;
import com.duoc.foro.service.ForoService;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/foro")
public class ForoController {

    private final ForoService foroService;

    ForoController(ForoService foroService) {
        this.foroService = foroService;
    }

    @GetMapping("/categorias")
    public List<Categoria> obtenerCategorias() {
        return foroService.listarCategorias();
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping("/categorias")
    public Categoria crearCategoria(@Valid @RequestBody Categoria categoria) {
        return foroService.crearCategoria(categoria);
    }

    @GetMapping("/publicaciones")
    public List<Publicacion> obtenerPublicaciones() {
        return foroService.listarPublicaciones();
    }

    @GetMapping("/publicaciones/{id}")
    public ResponseEntity<Publicacion> obtenerPublicacionPorId(@PathVariable Long id) {
        return foroService.obtenerPublicacionPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/publicaciones/categoria/{idCategoria}")
    public List<Publicacion> buscarPorCategoria(@PathVariable Long idCategoria) {
        return foroService.buscarPorCategoria(idCategoria);
    }

    @GetMapping("/publicaciones/buscar")
    public List<Publicacion> buscarPorTitulo(@RequestParam String q) {
        return foroService.buscarPorTitulo(q);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR', 'USUARIO')")
    @PostMapping("/publicaciones")
    public Publicacion crearPublicacion(@Valid @RequestBody Publicacion publicacion) {
        return foroService.crearPublicacion(publicacion);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR', 'USUARIO')")
    @PutMapping("/publicaciones/{id}")
    public ResponseEntity<Publicacion> actualizarPublicacion(@PathVariable Long id, @Valid @RequestBody Publicacion publicacion) {
        Publicacion actualizada = foroService.actualizarPublicacion(id, publicacion);
        return actualizada != null ? ResponseEntity.ok(actualizada) : ResponseEntity.notFound().build();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR')")
    @DeleteMapping("/publicaciones/{id}")
    public ResponseEntity<Void> eliminarPublicacion(@PathVariable Long id) {
        foroService.eliminarPublicacion(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/comentarios/publicacion/{idPublicacion}")
    public List<Comentario> obtenerComentariosPorPublicacion(@PathVariable Long idPublicacion) {
        return foroService.listarComentariosPorPublicacion(idPublicacion);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR', 'USUARIO')")
    @PostMapping("/comentarios")
    public Comentario crearComentario(@Valid @RequestBody Comentario comentario) {
        return foroService.crearComentario(comentario);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR', 'USUARIO')")
    @PutMapping("/comentarios/{id}")
    public ResponseEntity<Comentario> actualizarComentario(@PathVariable Long id, @Valid @RequestBody Comentario comentario) {
        Comentario actualizado = foroService.actualizarComentario(id, comentario);
        return actualizado != null ? ResponseEntity.ok(actualizado) : ResponseEntity.notFound().build();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR')")
    @DeleteMapping("/comentarios/{id}")
    public ResponseEntity<Void> eliminarComentario(@PathVariable Long id) {
        foroService.eliminarComentario(id);
        return ResponseEntity.noContent().build();
    }
}
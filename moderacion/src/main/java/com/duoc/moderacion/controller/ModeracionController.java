package com.duoc.moderacion.controller;

import com.duoc.moderacion.model.ComentarioModeracion;
import com.duoc.moderacion.model.EstadoModeracion;
import com.duoc.moderacion.model.PublicacionModeracion;
import com.duoc.moderacion.service.ModeracionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/moderacion")
public class ModeracionController {

    private final ModeracionService moderacionService;

    ModeracionController(ModeracionService moderacionService) {
        this.moderacionService = moderacionService;
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR')")
    @PutMapping("/publicaciones/{id}/estado")
    public ResponseEntity<PublicacionModeracion> actualizarEstadoPublicacion(
        @PathVariable Long id,
        @RequestParam EstadoModeracion estado
    ) {
        return moderacionService.actualizarEstadoPublicacion(id, estado)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'MODERADOR')")
    @PutMapping("/comentarios/{id}/estado")
    public ResponseEntity<ComentarioModeracion> actualizarEstadoComentario(
        @PathVariable Long id,
        @RequestParam EstadoModeracion estado
    ) {
        return moderacionService.actualizarEstadoComentario(id, estado)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}

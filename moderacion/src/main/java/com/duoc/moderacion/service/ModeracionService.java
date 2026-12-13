package com.duoc.moderacion.service;

import com.duoc.moderacion.model.ComentarioModeracion;
import com.duoc.moderacion.model.EstadoModeracion;
import com.duoc.moderacion.model.PublicacionModeracion;
import com.duoc.moderacion.repository.ComentarioModeracionRepository;
import com.duoc.moderacion.repository.PublicacionModeracionRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ModeracionService {

    private final PublicacionModeracionRepository publicacionRepository;
    private final ComentarioModeracionRepository comentarioRepository;

    ModeracionService(
        PublicacionModeracionRepository publicacionRepository,
        ComentarioModeracionRepository comentarioRepository
    ) {
        this.publicacionRepository = publicacionRepository;
        this.comentarioRepository = comentarioRepository;
    }

    public Optional<PublicacionModeracion> actualizarEstadoPublicacion(Long id, EstadoModeracion estado) {
        return publicacionRepository.findById(id).map(publicacion -> {
            publicacion.setEstado(estado.name());
            return publicacionRepository.save(publicacion);
        });
    }

    public Optional<ComentarioModeracion> actualizarEstadoComentario(Long id, EstadoModeracion estado) {
        return comentarioRepository.findById(id).map(comentario -> {
            comentario.setEstado(estado.name());
            return comentarioRepository.save(comentario);
        });
    }
}

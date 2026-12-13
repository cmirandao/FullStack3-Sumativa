package com.duoc.moderacion.service;

import com.duoc.moderacion.model.ComentarioModeracion;
import com.duoc.moderacion.model.EstadoModeracion;
import com.duoc.moderacion.model.PublicacionModeracion;
import com.duoc.moderacion.repository.ComentarioModeracionRepository;
import com.duoc.moderacion.repository.PublicacionModeracionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ModeracionServiceTest {

    @Mock
    private PublicacionModeracionRepository publicacionRepository;

    @Mock
    private ComentarioModeracionRepository comentarioRepository;

    @InjectMocks
    private ModeracionService moderacionService;

    @Test
    void actualizaEstadoDePublicacion() {
        PublicacionModeracion publicacion = new PublicacionModeracion();
        publicacion.setIdPublicacion(2L);
        publicacion.setEstado("ACTIVO");
        when(publicacionRepository.findById(2L)).thenReturn(Optional.of(publicacion));
        when(publicacionRepository.save(publicacion)).thenReturn(publicacion);

        Optional<PublicacionModeracion> resultado =
            moderacionService.actualizarEstadoPublicacion(2L, EstadoModeracion.BANEADO);

        assertTrue(resultado.isPresent());
        assertEquals("BANEADO", resultado.orElseThrow().getEstado());
        verify(publicacionRepository).save(publicacion);
    }

    @Test
    void retornaVacioSiLaPublicacionNoExiste() {
        when(publicacionRepository.findById(9L)).thenReturn(Optional.empty());

        assertTrue(moderacionService.actualizarEstadoPublicacion(9L, EstadoModeracion.BANEADO).isEmpty());
    }

    @Test
    void actualizaEstadoDeComentario() {
        ComentarioModeracion comentario = new ComentarioModeracion();
        comentario.setIdComentario(3L);
        comentario.setEstado("BANEADO");
        when(comentarioRepository.findById(3L)).thenReturn(Optional.of(comentario));
        when(comentarioRepository.save(comentario)).thenReturn(comentario);

        Optional<ComentarioModeracion> resultado =
            moderacionService.actualizarEstadoComentario(3L, EstadoModeracion.ACTIVO);

        assertTrue(resultado.isPresent());
        assertEquals("ACTIVO", resultado.orElseThrow().getEstado());
        verify(comentarioRepository).save(comentario);
    }

    @Test
    void retornaVacioSiElComentarioNoExiste() {
        when(comentarioRepository.findById(9L)).thenReturn(Optional.empty());

        assertTrue(moderacionService.actualizarEstadoComentario(9L, EstadoModeracion.ACTIVO).isEmpty());
    }
}

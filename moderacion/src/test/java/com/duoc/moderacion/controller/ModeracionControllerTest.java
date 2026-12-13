package com.duoc.moderacion.controller;

import com.duoc.moderacion.config.SecurityConfig;
import com.duoc.moderacion.model.ComentarioModeracion;
import com.duoc.moderacion.model.EstadoModeracion;
import com.duoc.moderacion.model.PublicacionModeracion;
import com.duoc.moderacion.service.ModeracionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ModeracionController.class)
@Import(SecurityConfig.class)
class ModeracionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ModeracionService moderacionService;

    @MockBean
    private JdbcTemplate jdbcTemplate;

    @Test
    @WithMockUser(authorities = "MODERADOR")
    void moderadorPuedeBanearUnaPublicacion() throws Exception {
        PublicacionModeracion publicacion = new PublicacionModeracion();
        publicacion.setIdPublicacion(4L);
        publicacion.setEstado("BANEADO");
        when(moderacionService.actualizarEstadoPublicacion(4L, EstadoModeracion.BANEADO))
            .thenReturn(Optional.of(publicacion));

        mockMvc.perform(put("/api/moderacion/publicaciones/4/estado").param("estado", "BANEADO"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.estado").value("BANEADO"));
    }

    @Test
    @WithMockUser(authorities = "ADMIN")
    void administradorPuedeRestaurarUnComentario() throws Exception {
        ComentarioModeracion comentario = new ComentarioModeracion();
        comentario.setIdComentario(6L);
        comentario.setEstado("ACTIVO");
        when(moderacionService.actualizarEstadoComentario(6L, EstadoModeracion.ACTIVO))
            .thenReturn(Optional.of(comentario));

        mockMvc.perform(put("/api/moderacion/comentarios/6/estado").param("estado", "ACTIVO"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.estado").value("ACTIVO"));
    }

    @Test
    @WithMockUser(authorities = "USUARIO")
    void usuarioNoPuedeModerar() throws Exception {
        mockMvc.perform(put("/api/moderacion/publicaciones/4/estado").param("estado", "BANEADO"))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(authorities = "ADMIN")
    void devuelve404SiNoExisteLaPublicacion() throws Exception {
        when(moderacionService.actualizarEstadoPublicacion(99L, EstadoModeracion.ACTIVO))
            .thenReturn(Optional.empty());

        mockMvc.perform(put("/api/moderacion/publicaciones/99/estado").param("estado", "ACTIVO"))
            .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(authorities = "MODERADOR")
    void rechazaEstadosNoPermitidos() throws Exception {
        mockMvc.perform(put("/api/moderacion/comentarios/3/estado").param("estado", "OCULTO"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void requiereAutenticacionParaModerar() throws Exception {
        mockMvc.perform(put("/api/moderacion/comentarios/3/estado").param("estado", "BANEADO"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void permiteCorsPreflightDesdeAngular() throws Exception {
        mockMvc.perform(options("/api/moderacion/publicaciones/4/estado")
                .header("Origin", "http://localhost:4200")
                .header("Access-Control-Request-Method", "PUT")
                .header("Access-Control-Request-Headers", "authorization,content-type"))
            .andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                .string("Access-Control-Allow-Origin", "http://localhost:4200"));
    }
}

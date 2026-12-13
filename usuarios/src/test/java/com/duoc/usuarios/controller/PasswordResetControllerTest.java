package com.duoc.usuarios.controller;

import com.duoc.usuarios.config.SecurityConfig;
import com.duoc.usuarios.service.PasswordResetService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import com.duoc.usuarios.repository.UsuarioRepository;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PasswordResetController.class)
@Import(SecurityConfig.class)
class PasswordResetControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PasswordResetService passwordResetService;

    @MockBean
    private UsuarioRepository usuarioRepository;

    @Test
    void aceptaSolicitudParaUnCorreoRegistrado() throws Exception {
        mockMvc.perform(post("/api/usuarios/password-reset/request")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"persona@example.com\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.mensaje").value(org.hamcrest.Matchers.containsString(
                "Esta demostración no envía correos reales."
            )));

        verify(passwordResetService).verificarCorreoRegistrado("persona@example.com");
    }

    @Test
    void rechazaSolicitudParaUnCorreoNoRegistrado() throws Exception {
        doThrow(new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "El correo ingresado no está registrado."
        )).when(passwordResetService).verificarCorreoRegistrado("desconocido@example.com");
        mockMvc.perform(post("/api/usuarios/password-reset/request")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"desconocido@example.com\"}"))
            .andExpect(status().isNotFound());

        verify(passwordResetService).verificarCorreoRegistrado("desconocido@example.com");
    }

    @Test
    void validaFormatoDelCorreo() throws Exception {
        mockMvc.perform(post("/api/usuarios/password-reset/request")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"invalido\"}"))
            .andExpect(status().isBadRequest());
    }
}

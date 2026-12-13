package com.duoc.usuarios.service;

import com.duoc.usuarios.model.Usuario;
import com.duoc.usuarios.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Test
    void aceptaCorreoRegistrado() {
        when(usuarioRepository.findByEmail("persona@example.com")).thenReturn(Optional.of(new Usuario()));
        PasswordResetService passwordResetService = new PasswordResetService(usuarioRepository);

        passwordResetService.verificarCorreoRegistrado("persona@example.com");

        verify(usuarioRepository).findByEmail("persona@example.com");
    }

    @Test
    void rechazaCorreoNoRegistrado() {
        when(usuarioRepository.findByEmail("desconocido@example.com")).thenReturn(Optional.empty());
        PasswordResetService passwordResetService = new PasswordResetService(usuarioRepository);
        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> passwordResetService.verificarCorreoRegistrado("desconocido@example.com")
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }
}

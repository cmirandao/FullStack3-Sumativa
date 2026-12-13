package com.duoc.usuarios.service;

import com.duoc.usuarios.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PasswordResetService {

    private final UsuarioRepository usuarioRepository;

    PasswordResetService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public void verificarCorreoRegistrado(String email) {
        if (usuarioRepository.findByEmail(email).isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "El correo ingresado no está registrado."
            );
        }
    }
}

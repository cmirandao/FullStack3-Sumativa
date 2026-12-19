package com.duoc.usuarios.controller;

import com.duoc.usuarios.dto.ApiResponse;
import com.duoc.usuarios.dto.PasswordResetRequest;
import com.duoc.usuarios.service.PasswordResetService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/usuarios/password-reset")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<Void>> solicitar(@Valid @RequestBody PasswordResetRequest request) {
        try {
            passwordResetService.verificarCorreoRegistrado(request.email());
            return ResponseEntity.ok(new ApiResponse.Builder<Void>()
                    .exito(true)
                    .mensaje("Se ha enviado un correo de recuperación. Por favor, revisa tu bandeja de entrada.")
                    .datos(null)
                    .build());
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(new ApiResponse.Builder<Void>()
                    .exito(false)
                    .mensaje(ex.getReason())
                    .datos(null)
                    .build());
        }
    }
}

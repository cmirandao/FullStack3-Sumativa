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

@RestController
@RequestMapping("/api/usuarios/password-reset")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<Void>> solicitar(@Valid @RequestBody PasswordResetRequest request) {
        passwordResetService.verificarCorreoRegistrado(request.email());
        return ResponseEntity.ok(new ApiResponse.Builder<Void>()
            .exito(true)
            .mensaje("Se ha enviado un correo de recuperación. Esta demostración no envía correos reales.")
            .datos(null)
            .build());
    }
}

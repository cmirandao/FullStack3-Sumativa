package com.duoc.usuarios.service;

import com.duoc.usuarios.model.Rol;
import com.duoc.usuarios.model.Usuario;
import com.duoc.usuarios.repository.RolRepository;
import com.duoc.usuarios.repository.UsuarioRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Slf4j
@Service
public class UsuarioServiceImpl implements UsuarioService {

    private final UsuarioRepository usuarioRepository;

    private final RolRepository rolRepository;

    private final PasswordEncoder passwordEncoder;

    UsuarioServiceImpl(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public List<Rol> listarRoles() {
        log.info("Obteniendo listado de roles");
        return rolRepository.findAll();
    }

    @Override
    public Rol crearRol(Rol rol) {
        log.info("Creando nuevo rol: {}", rol.getNombre());
        return rolRepository.save(rol);
    }

    @Override
    public List<Usuario> listarUsuarios() {
        log.info("Listando todos los usuarios");
        return usuarioRepository.findAll();
    }

    @Override
    public Optional<Usuario> obtenerPorId(Long id) {
        log.debug("Buscando usuario con ID: {}", id);
        return usuarioRepository.findById(Objects.requireNonNull(id, "id must not be null"));
    }

    @Override
    public List<Usuario> listarPorRol(Long idRol) {
        log.info("Buscando usuarios con ID de rol: {}", idRol);
        return usuarioRepository.findByRolIdRol(idRol);
    }

    @Override
    public Usuario crearUsuario(Usuario usuario) {
        log.info("Registrando nuevo usuario: {}", usuario.getUsername());
        usuario.setRol(rolRepository.findByNombre("USUARIO")
                .orElseThrow(() -> new IllegalStateException("El rol USUARIO no está configurado")));
        usuario.setActivo(1);
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        return usuarioRepository.save(usuario);
    }

    @Override
    public Usuario actualizarUsuario(Long id, Usuario usuario) {
        Long usuarioId = Objects.requireNonNull(id, "id must not be null");
        return usuarioRepository.findById(usuarioId).map(existente -> {
            log.info("Actualizando datos del usuario ID: {}", usuarioId);
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            boolean esUsuario = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(authority -> "USUARIO".equals(authority.getAuthority()));
            if (esUsuario && !existente.getUsername().equals(authentication.getName())) {
                throw new AccessDeniedException("No puedes modificar el perfil de otro usuario");
            }
            if (!esUsuario && usuario.getUsername() != null) {
                existente.setUsername(usuario.getUsername());
            }
            existente.setEmail(usuario.getEmail());
            if (usuario.getPassword() != null && !usuario.getPassword().isBlank()) {
                existente.setPassword(passwordEncoder.encode(usuario.getPassword()));
            }
            if (!esUsuario) {
                if (usuario.getActivo() != null) {
                    existente.setActivo(usuario.getActivo());
                }
                if (usuario.getRol() != null) {
                    existente.setRol(usuario.getRol());
                }
            }
            return usuarioRepository.save(existente);
        }).orElse(null);
    }

    @Override
    public void eliminarUsuario(Long id) {
        Long usuarioId = Objects.requireNonNull(id, "id must not be null");
        log.warn("Eliminando usuario ID: {}", usuarioId);
        usuarioRepository.deleteById(usuarioId);
    }

    @Override
    public Optional<Usuario> login(String username, String password) {
        log.info("Intento de inicio de sesión para el usuario: {}", username);
        return usuarioRepository.findByUsername(username)
                .or(() -> usuarioRepository.findByEmail(username))
                .filter(usuario -> usuario.getActivo() == 1)
                .filter(usuario -> passwordEncoder.matches(password, usuario.getPassword()));
    }
}
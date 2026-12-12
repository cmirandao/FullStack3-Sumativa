package com.duoc.foro.controller;

import com.duoc.foro.config.SecurityConfig;
import com.duoc.foro.model.Categoria;
import com.duoc.foro.service.ForoService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Objects;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ForoController.class)
@Import(SecurityConfig.class)
public class ForoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ForoService foroService;

    @MockBean
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void testObtenerCategorias() throws Exception {
        Categoria cat1 = new Categoria();
        cat1.setIdCategoria(1L);
        cat1.setNombre("Arquitectura y Microservicios");
        cat1.setDescripcion("Pruebas de microservicios");

        given(foroService.listarCategorias()).willReturn(Arrays.asList(cat1));

        mockMvc.perform(get("/api/foro/categorias")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre").value("Arquitectura y Microservicios"));
    }

    @Test
    public void testCorsPreflightDesdeFrontend() throws Exception {
        mockMvc.perform(options("/api/foro/categorias")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"))
                .andExpect(header().exists("Access-Control-Allow-Headers"))
                .andExpect(header().exists("Access-Control-Allow-Methods"));
    }

    @Test
    @WithMockUser(authorities = "ADMIN")
    public void testCrearCategoriaComoAdmin() throws Exception {
        Categoria cat = new Categoria();
        cat.setIdCategoria(1L);
        cat.setNombre("DevOps");
        cat.setDescripcion("CI/CD y Contenedores");

        given(foroService.crearCategoria(any(Categoria.class))).willReturn(cat);

        mockMvc.perform(post("/api/foro/categorias")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(cat))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("DevOps"));
    }

    @Test
    @WithMockUser(authorities = "USUARIO")
    public void testCrearCategoriaSinPermisoDenegado() throws Exception {
        Categoria cat = new Categoria();
        cat.setNombre("DevOps");
        cat.setDescripcion("CI/CD y Contenedores");

        mockMvc.perform(post("/api/foro/categorias")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(cat))))
                .andExpect(status().isForbidden());
    }
}
package com.duoc.moderacion.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "COMENTARIO")
public class ComentarioModeracion {

    @Id
    @Column(name = "ID_COMENTARIO")
    private Long idComentario;

    @Column(name = "ESTADO", nullable = false)
    private String estado;

    public Long getIdComentario() {
        return idComentario;
    }

    public void setIdComentario(Long idComentario) {
        this.idComentario = idComentario;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}

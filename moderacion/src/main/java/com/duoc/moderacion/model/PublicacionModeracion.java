package com.duoc.moderacion.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "PUBLICACION")
public class PublicacionModeracion {

    @Id
    @Column(name = "ID_PUBLICACION")
    private Long idPublicacion;

    @Column(name = "ESTADO", nullable = false)
    private String estado;

    public Long getIdPublicacion() {
        return idPublicacion;
    }

    public void setIdPublicacion(Long idPublicacion) {
        this.idPublicacion = idPublicacion;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}

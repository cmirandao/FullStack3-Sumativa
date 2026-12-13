package com.duoc.moderacion.repository;

import com.duoc.moderacion.model.ComentarioModeracion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComentarioModeracionRepository extends JpaRepository<ComentarioModeracion, Long> {
}

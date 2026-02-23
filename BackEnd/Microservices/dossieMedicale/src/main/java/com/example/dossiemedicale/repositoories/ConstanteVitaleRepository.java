package com.example.dossiemedicale.repositoories;

import com.example.dossiemedicale.entities.ConstanteVitale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConstanteVitaleRepository extends JpaRepository<ConstanteVitale, Long> {

    List<ConstanteVitale> findByDossierIdDossierAndTypeOrderByDateMesureAsc(
            Long idDossier,
            String type
    );



}

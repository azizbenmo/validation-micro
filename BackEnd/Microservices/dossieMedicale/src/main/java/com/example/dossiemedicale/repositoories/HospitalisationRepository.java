package com.example.dossiemedicale.repositoories;

import com.example.dossiemedicale.entities.Hospitalisation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HospitalisationRepository extends JpaRepository<Hospitalisation, Long> {
}

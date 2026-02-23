package com.example.dossiemedicale.services;

import com.example.dossiemedicale.entities.Examen;
import com.example.dossiemedicale.repositoories.ExamenRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class ExamenService {

    @Autowired
    private ExamenRepository examenRepository;

    public Examen ajouterExamen(Examen examen) {
        examen.setIdExamen(null);
        return examenRepository.save(examen);
    }

    public Examen modifierExamen(Examen examen) {
        return examenRepository.save(examen);
    }

    public void supprimerExamen(Long id) {
        examenRepository.deleteById(id);
    }

    public Examen getExamenById(Long id) {
        return examenRepository.findById(id).orElse(null);
    }

    public List<Examen> getAllExamens() {
        return examenRepository.findAll();
    }
}

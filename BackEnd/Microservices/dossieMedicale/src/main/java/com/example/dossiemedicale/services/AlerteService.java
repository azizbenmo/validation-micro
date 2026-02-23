package com.example.dossiemedicale.services;

import com.example.dossiemedicale.entities.Alerte;
import com.example.dossiemedicale.repositoories.AlerteRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class AlerteService {

    @Autowired
    private AlerteRepository alerteRepository;

    public Alerte ajouterAlerte(Alerte alerte) {
        alerte.setIdAlerte(null);
        return alerteRepository.save(alerte);
    }

    public Alerte modifierAlerte(Alerte alerte) {
        return alerteRepository.save(alerte);
    }

    public void supprimerAlerte(Long id) {
        alerteRepository.deleteById(id);
    }

    public Alerte getAlerteById(Long id) {
        return alerteRepository.findById(id).orElse(null);
    }

    public List<Alerte> getAllAlertes() {
        return alerteRepository.findAll();
    }
}

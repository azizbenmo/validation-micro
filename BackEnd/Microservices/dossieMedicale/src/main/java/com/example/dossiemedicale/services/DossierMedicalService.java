package com.example.dossiemedicale.services;

import com.example.dossiemedicale.entities.DossierMedical;
import com.example.dossiemedicale.repositoories.DossierMedicalRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class DossierMedicalService {

    @Autowired
    private DossierMedicalRepository dossierMedicalRepository;

    public DossierMedical ajouterDossierMedical(DossierMedical dossierMedical) {
        dossierMedical.setIdDossier(null);
        return dossierMedicalRepository.save(dossierMedical);
    }

    public DossierMedical modifierDossierMedical(DossierMedical dossierMedical) {
        return dossierMedicalRepository.save(dossierMedical);
    }

    public void supprimerDossierMedical(Long id) {
        dossierMedicalRepository.deleteById(id);
    }

    public DossierMedical getDossierMedicalById(Long id) {
        return dossierMedicalRepository.findById(id).orElse(null);
    }

    public List<DossierMedical> getAllDossiersMedicaux() {
        return dossierMedicalRepository.findAll();
    }
}

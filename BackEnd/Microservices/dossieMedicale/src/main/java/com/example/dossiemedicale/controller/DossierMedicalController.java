package com.example.dossiemedicale.controller;

import com.example.dossiemedicale.entities.DossierMedical;
import com.example.dossiemedicale.services.DossierMedicalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dossiers-medicaux")
public class DossierMedicalController {

    @Autowired
    private DossierMedicalService dossierMedicalService;

    @PostMapping("/ajouter")
    public DossierMedical ajouterDossierMedical(@RequestBody DossierMedical dossierMedical) {
        return dossierMedicalService.ajouterDossierMedical(dossierMedical);
    }

    @PutMapping("/modifier")
    public DossierMedical modifierDossierMedical(@RequestBody DossierMedical dossierMedical) {
        return dossierMedicalService.modifierDossierMedical(dossierMedical);
    }

    @DeleteMapping("/supprimer/{id}")
    public void supprimerDossierMedical(@PathVariable Long id) {
        dossierMedicalService.supprimerDossierMedical(id);
    }

    @GetMapping("/{id}")
    public DossierMedical getDossierMedicalById(@PathVariable Long id) {
        return dossierMedicalService.getDossierMedicalById(id);
    }

    @GetMapping("/all")
    public List<DossierMedical> getAllDossiersMedicaux() {
        return dossierMedicalService.getAllDossiersMedicaux();
    }
}

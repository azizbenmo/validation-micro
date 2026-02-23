package com.example.dossiemedicale.controller;

import com.example.dossiemedicale.entities.ConstantePrediction;
import com.example.dossiemedicale.entities.ConstanteVitale;
import com.example.dossiemedicale.services.ConstanteVitaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/constantes-vitales")
@CrossOrigin(origins = "http://localhost:4200")
public class ConstanteVitaleController {

    @Autowired
    private ConstanteVitaleService constanteVitaleService;

    @PostMapping("/ajouter")
    public ConstanteVitale ajouterConstanteVitale(
            @RequestBody ConstanteVitale constanteVitale) {
        return constanteVitaleService.ajouterConstanteVitale(constanteVitale);
    }

    @PutMapping("/modifier/{id}")
    public ConstanteVitale modifierConstanteVitale(
            @PathVariable Long id,
            @RequestBody ConstanteVitale constanteVitale) {

        return constanteVitaleService.modifierConstanteVitale(id, constanteVitale);
    }


    @DeleteMapping("/supprimer/{id}")
    public void supprimerConstanteVitale(@PathVariable Long id) {
        constanteVitaleService.supprimerConstanteVitale(id);
    }

    // ⚠ éviter conflit URL
    @GetMapping("/id/{id}")
    public ConstanteVitale getConstanteVitaleById(@PathVariable Long id) {
        return constanteVitaleService.getConstanteVitaleById(id);
    }

    @GetMapping("/all")
    public List<ConstanteVitale> getAllConstantesVitales() {
        return constanteVitaleService.getAllConstantesVitales();
    }

    // 🔵 Toutes les prédictions
    @GetMapping("/predictions/{idDossier}")
    public List<ConstantePrediction> getPredictions(
            @PathVariable Long idDossier) {

        return constanteVitaleService.getPredictionsByDossier(idDossier);
    }

    // 🔵 Prédictions par type
    @GetMapping("/predictions/{idDossier}/{type}")
    public List<ConstantePrediction> getPredictionsByType(
            @PathVariable Long idDossier,
            @PathVariable String type) {

        return constanteVitaleService
                .getPredictionsByDossierAndType(idDossier, type);
    }
}

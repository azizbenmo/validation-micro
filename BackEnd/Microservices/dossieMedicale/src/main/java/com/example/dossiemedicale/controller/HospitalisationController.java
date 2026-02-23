package com.example.dossiemedicale.controller;

import com.example.dossiemedicale.entities.Hospitalisation;
import com.example.dossiemedicale.services.HospitalisationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/hospitalisations")
public class HospitalisationController {

    @Autowired
    private HospitalisationService hospitalisationService;

    @PostMapping("/ajouter")
    public Hospitalisation ajouterHospitalisation(@RequestBody Hospitalisation hospitalisation) {
        return hospitalisationService.ajouterHospitalisation(hospitalisation);
    }

    @PutMapping("/modifier")
    public Hospitalisation modifierHospitalisation(@RequestBody Hospitalisation hospitalisation) {
        return hospitalisationService.modifierHospitalisation(hospitalisation);
    }

    @DeleteMapping("/supprimer/{id}")
    public void supprimerHospitalisation(@PathVariable Long id) {
        hospitalisationService.supprimerHospitalisation(id);
    }

    @GetMapping("/{id}")
    public Hospitalisation getHospitalisationById(@PathVariable Long id) {
        return hospitalisationService.getHospitalisationById(id);
    }

    @GetMapping("/all")
    public List<Hospitalisation> getAllHospitalisations() {
        return hospitalisationService.getAllHospitalisations();
    }
}

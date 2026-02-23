package com.example.dossiemedicale.controller;

import com.example.dossiemedicale.entities.Alerte;
import com.example.dossiemedicale.services.AlerteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alertes")
public class AlerteController {

    @Autowired
    private AlerteService alerteService;

    @PostMapping("/ajouter")
    public Alerte ajouterAlerte(@RequestBody Alerte alerte) {
        return alerteService.ajouterAlerte(alerte);
    }

    @PutMapping("/modifier")
    public Alerte modifierAlerte(@RequestBody Alerte alerte) {
        return alerteService.modifierAlerte(alerte);
    }

    @DeleteMapping("/supprimer/{id}")
    public void supprimerAlerte(@PathVariable Long id) {
        alerteService.supprimerAlerte(id);
    }

    @GetMapping("/{id}")
    public Alerte getAlerteById(@PathVariable Long id) {
        return alerteService.getAlerteById(id);
    }

    @GetMapping("/all")
    public List<Alerte> getAllAlertes() {
        return alerteService.getAllAlertes();
    }
}

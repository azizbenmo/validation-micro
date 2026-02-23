package com.example.dossiemedicale.controller;

import com.example.dossiemedicale.entities.Examen;
import com.example.dossiemedicale.services.ExamenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/examens")
public class ExamenController {

    @Autowired
    private ExamenService examenService;

    @PostMapping("/ajouter")
    public Examen ajouterExamen(@RequestBody Examen examen) {
        return examenService.ajouterExamen(examen);
    }

    @PutMapping("/modifier")
    public Examen modifierExamen(@RequestBody Examen examen) {
        return examenService.modifierExamen(examen);
    }

    @DeleteMapping("/supprimer/{id}")
    public void supprimerExamen(@PathVariable Long id) {
        examenService.supprimerExamen(id);
    }

    @GetMapping("/{id}")
    public Examen getExamenById(@PathVariable Long id) {
        return examenService.getExamenById(id);
    }

    @GetMapping("/all")
    public List<Examen> getAllExamens() {
        return examenService.getAllExamens();
    }
}

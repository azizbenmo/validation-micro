package com.example.dossiemedicale.controller;

import com.example.dossiemedicale.entities.ImagerieMedicale;
import com.example.dossiemedicale.services.ImagerieMedicaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/imageries-medicales")
public class ImagerieMedicaleController {

    @Autowired
    private ImagerieMedicaleService service;


    @PostMapping("/analyser/{dossierId}")
    public ResponseEntity<ImagerieMedicale> analyser(
            @RequestParam("file") MultipartFile file,
            @PathVariable Long dossierId) {

        return ResponseEntity.ok(
                service.analyserEtSauvegarder(file, dossierId)
        );
    }

    @GetMapping("/all")
    public List<ImagerieMedicale> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ImagerieMedicale getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @DeleteMapping("/delete/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @PutMapping("/update/{id}")
    public ImagerieMedicale update(@PathVariable Long id,
                                   @RequestBody ImagerieMedicale imagerie) {
        return service.update(id, imagerie);
    }


}

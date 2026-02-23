package com.example.dossiemedicale.services;

import com.example.dossiemedicale.entities.DossierMedical;
import com.example.dossiemedicale.entities.ImagerieMedicale;
import com.example.dossiemedicale.repositoories.DossierMedicalRepository;
import com.example.dossiemedicale.repositoories.ImagerieMedicaleRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.Date;
import java.util.List;

@Service
@Slf4j
public class ImagerieMedicaleService {

    @Autowired
    private ImagerieMedicaleRepository repository;

    @Autowired
    private DossierMedicalRepository dossierRepository;

    @Autowired
    private RestTemplate restTemplate;


    public ImagerieMedicale analyserEtSauvegarder(MultipartFile file, Long dossierId) {
        String fastApiUrl = "http://localhost:8000/prediction_type_fichier";

        try {
            DossierMedical dossier = dossierRepository.findById(dossierId)
                    .orElseThrow(() -> new RuntimeException("Dossier introuvable"));

            // Créer un fichier temporaire à partir du MultipartFile
            File tempFile = File.createTempFile("upload-", file.getOriginalFilename());
            file.transferTo(tempFile);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new FileSystemResource(tempFile));

            HttpEntity<MultiValueMap<String, Object>> requestEntity =
                    new HttpEntity<>(body, headers);

            ResponseEntity<String> response =
                    restTemplate.postForEntity(fastApiUrl, requestEntity, String.class);

            // Supprimer le fichier temporaire après l'upload
            tempFile.delete();

            String json = response.getBody();
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(json);

            String type = root.has("type") ? root.get("type").asText() : "Inconnu";
            String description = root.has("description") ? root.get("description").asText() : json;

            ImagerieMedicale imagerie = new ImagerieMedicale();
            imagerie.setCheminFichier(file.getOriginalFilename());
            imagerie.setType(type);
            imagerie.setDescription(description);
            imagerie.setDateExamen(new Date());
            imagerie.setDossier(dossier);

            log.info("Imagerie ajoutée avec IA - Type détecté : {}", type);

            return repository.save(imagerie);

        } catch (IOException e) {
            throw new RuntimeException("Erreur analyse IA : " + e.getMessage());
        } catch (Exception e) {
            log.error("Erreur appel FastAPI", e);
            throw new RuntimeException("Erreur FastAPI : " + e.getMessage());
        }
    }


    public List<ImagerieMedicale> getAll() {
        return repository.findAll();
    }


    public ImagerieMedicale getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Imagerie non trouvée"));
    }



    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Imagerie non trouvée");
        }
        repository.deleteById(id);
        log.info("Imagerie supprimée avec ID : {}", id);
    }


    public ImagerieMedicale update(Long id, ImagerieMedicale newData) {

        ImagerieMedicale imagerie = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Imagerie non trouvée"));

        imagerie.setType(newData.getType());
        imagerie.setDescription(newData.getDescription());
        imagerie.setDateExamen(newData.getDateExamen());
        imagerie.setCheminFichier(newData.getCheminFichier());

        return repository.save(imagerie);
    }
}

package com.example.dossiemedicale.services;

import com.example.dossiemedicale.DTOPrediction.PredictionRequest;
import com.example.dossiemedicale.DTOPrediction.PredictionResponse;
import com.example.dossiemedicale.entities.ConstantePrediction;
import com.example.dossiemedicale.entities.ConstanteVitale;
import com.example.dossiemedicale.repositoories.ConstantePredictionRepository;
import com.example.dossiemedicale.repositoories.ConstanteVitaleRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ConstanteVitaleService {

    @Autowired
    private RestTemplate restTemplate;

    private final String FASTAPI_URL = "http://localhost:8000/predict_constante";

    @Autowired
    private ConstantePredictionRepository constantePredictionRepository;

    @Autowired
    private ConstanteVitaleRepository constanteVitaleRepository;

    // ==============================
    // AJOUTER CONSTANTE + PREDICTION
    // ==============================
    public ConstanteVitale ajouterConstanteVitale(ConstanteVitale constanteVitale) {

        constanteVitale.setIdConstante(null);

        // 1️⃣ Sauvegarder constante réelle
        ConstanteVitale savedConstante =
                constanteVitaleRepository.save(constanteVitale);

        // 2️⃣ Récupérer historique
        List<ConstanteVitale> historiques =
                constanteVitaleRepository
                        .findByDossierIdDossierAndTypeOrderByDateMesureAsc(
                                savedConstante.getDossier().getIdDossier(),
                                savedConstante.getType()
                        );

        List<Double> valeurs = historiques.stream()
                .map(ConstanteVitale::getValeur)
                .collect(Collectors.toList());

        // 3️⃣ Appel IA seulement si historique suffisant
        if (valeurs.size() >= 5) {

            try {

                PredictionRequest request =
                        new PredictionRequest(valeurs);

                PredictionResponse response =
                        restTemplate.postForObject(
                                FASTAPI_URL,
                                request,
                                PredictionResponse.class
                        );

                // 4️⃣ Sauvegarder prédiction
                if (response != null && response.getNext_value() != null) {

                    ConstantePrediction prediction =
                            new ConstantePrediction();

                    prediction.setType(savedConstante.getType());
                    prediction.setValeurPredite(response.getNext_value());
                    prediction.setDatePrediction(new Date());
                    prediction.setDossier(savedConstante.getDossier());
                    prediction.setConstanteSource(savedConstante);

                    constantePredictionRepository.save(prediction);

                    log.info("✅ Prédiction enregistrée");
                }

            } catch (Exception e) {
                log.error("❌ Erreur appel FastAPI : " + e.getMessage());
            }
        }

        return savedConstante;
    }

    // ==============================

    public ConstanteVitale modifierConstanteVitale(
            Long id,
            ConstanteVitale constanteVitale) {

        ConstanteVitale existante =
                constanteVitaleRepository.findById(id).orElse(null);

        if (existante == null) {
            return null; // ou throw new RuntimeException("Constante non trouvée")
        }

        // garder le même ID
        constanteVitale.setIdConstante(id);

        return constanteVitaleRepository.save(constanteVitale);
    }

    public void supprimerConstanteVitale(Long id) {
        constanteVitaleRepository.deleteById(id);
    }

    public ConstanteVitale getConstanteVitaleById(Long id) {
        return constanteVitaleRepository.findById(id).orElse(null);
    }

    public List<ConstanteVitale> getAllConstantesVitales() {
        return constanteVitaleRepository.findAll();
    }

    // ==============================
    // VOIR PREDICTIONS
    // ==============================
    public List<ConstantePrediction> getPredictionsByDossier(Long idDossier) {
        return constantePredictionRepository
                .findByDossierIdDossierOrderByDatePredictionAsc(idDossier);
    }

    public List<ConstantePrediction> getPredictionsByDossierAndType(
            Long idDossier,
            String type) {

        return constantePredictionRepository
                .findByDossierIdDossierAndTypeOrderByDatePredictionAsc(
                        idDossier,
                        type
                );
    }
}

package com.example.dossiemedicale.services;

import com.example.dossiemedicale.entities.Hospitalisation;
import com.example.dossiemedicale.repositoories.HospitalisationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class HospitalisationService {

    @Autowired
    private HospitalisationRepository hospitalisationRepository;

    public Hospitalisation ajouterHospitalisation(Hospitalisation hospitalisation) {
        hospitalisation.setIdHospitalisation(null);
        return hospitalisationRepository.save(hospitalisation);
    }

    public Hospitalisation modifierHospitalisation(Hospitalisation hospitalisation) {
        return hospitalisationRepository.save(hospitalisation);
    }

    public void supprimerHospitalisation(Long id) {
        hospitalisationRepository.deleteById(id);
    }

    public Hospitalisation getHospitalisationById(Long id) {
        return hospitalisationRepository.findById(id).orElse(null);
    }

    public List<Hospitalisation> getAllHospitalisations() {
        return hospitalisationRepository.findAll();
    }
}

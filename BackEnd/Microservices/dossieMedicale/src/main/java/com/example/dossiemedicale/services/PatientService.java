package com.example.dossiemedicale.services;

import com.example.dossiemedicale.entities.Patient;
import com.example.dossiemedicale.repositoories.PatientRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class PatientService {

    @Autowired
    private PatientRepository patientRepository;

    public Patient ajouterPatient(Patient patient) {
        patient.setIdPatient(null);
        return patientRepository.save(patient);
    }

    public Patient modifierPatient(Patient patient) {
        return patientRepository.save(patient);
    }

    public void supprimerPatient(Long id) {
        patientRepository.deleteById(id);
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id).orElse(null);
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }
}

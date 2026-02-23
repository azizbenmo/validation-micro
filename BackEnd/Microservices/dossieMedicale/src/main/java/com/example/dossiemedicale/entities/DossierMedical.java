package com.example.dossiemedicale.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.Date;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "dossier_medical")
@ToString
public class DossierMedical {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_dossier")
    private Long idDossier;

    @Temporal(TemporalType.DATE)
    @Column(name = "date_creation")
    private Date dateCreation;

    @OneToOne
    @JoinColumn(name = "patient_id", unique = true)
    private Patient patient;

    @OneToMany(mappedBy = "dossier", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<ConstanteVitale> constantesVitales;

    @OneToMany(mappedBy = "dossier", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Examen> examens;

    @OneToMany(mappedBy = "dossier", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<ImagerieMedicale> imageriesMedicales;
}

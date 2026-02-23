package com.example.dossiemedicale.entities;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "examen")
@ToString
public class Examen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_examen")
    private Long idExamen;

    @Column(name = "type")
    private String type;

    @Column(name = "resultat", columnDefinition = "TEXT")
    private String resultat;

    @Temporal(TemporalType.DATE)
    @Column(name = "date_examen")
    private Date dateExamen;

    @Column(name = "consultation_id")
    private Long consultationId;

    @ManyToOne
    @JoinColumn(name = "dossier_id")
    private DossierMedical dossier;
}

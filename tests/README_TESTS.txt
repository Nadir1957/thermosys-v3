THERMOSYS - TESTS DE NON-REGRESSION DU MODULE "ESTIMATION HORAIRE"
==================================================================

A quoi ca sert
--------------
Verifier, en une commande, que le module horaire donne toujours les memes resultats
qu'au 23/11/2026 et qu'il reste proche d'EnergyPlus (logiciel de reference du
ministere americain de l'energie). Si une modification future degrade le calcul,
le test echoue AVANT le deploiement.

Comment l'utiliser
------------------
1) Placer les fichiers meteo (.epw, deja decompresses) dans le dossier  tests\meteo\ :
     - Alger      (DZA_AL_Algiers...TMYx...epw)
     - Ghardaia   (DZA_GR_Ghardaia-Noumerat-Zakaria...TMYx...epw)
     - Ouargla    (DZA_OG_Ouargla...TMYx...epw)
     - Denver     (USA_CO_Denver.Intl.AP.725650_TMY3.epw)
   Source : Climate.OneBuilding.Org. Les noms doivent contenir : Algiers, Ghardaia, Ouargla, Denver.
   Ces fichiers ne sont pas enregistres dans git (ils sont lourds).
2) Depuis le dossier files :
     node tests\hourly_regression.js
   (ou, pour tester un autre fichier :  node tests\hourly_regression.js chemin\index.html)

Ce qui est controle
-------------------
A) ASHRAE 140, cas 600 et 900 (Denver) : 8 resultats dans les fourchettes de reference.
B) 12 maisons types (3 variantes x 4 villes) :
   - les valeurs de l'application n'ont pas change de plus de 1 % ;
   - les ecarts avec EnergyPlus restent dans les fourchettes affichees dans l'application
     (chauffage +2 a +12 %, froid -3 a +6 %, pointe de chauffage -15 a +5 %, pointe de froid +2 a +14 %).
   Les cas ou EnergyPlus donne moins de 1000 kWh/an ne sont pas juges en pourcentage.

Codes de sortie : 0 = tout conforme ; 1 = au moins un echec ; 2 = fichier illisible ;
3 = meteo manquante (verification incomplete).

Quand mettre a jour les valeurs
-------------------------------
Si vous CHANGEZ volontairement le calcul (par exemple en ajoutant la convection interieure),
le test echouera : c'est normal. Il faut alors (1) comprendre l'ecart, (2) recalculer
EnergyPlus si besoin, (3) mettre a jour les tableaux dans hourly_regression.js ET l'avertissement
de l'application. Ne jamais modifier les valeurs juste pour faire passer le test.

Origine des chiffres EnergyPlus
-------------------------------
EnergyPlus 23.2, calcule le 23/11/2026, maison 10 x 8 x 2,7 m, memes donnees d'entree que l'application
(murs, toit, sol, fenetres, infiltration 0,5 vol/h, apports internes, regulation operative,
chauffage 20 C avec reduit 16 C de 23 h a 6 h, refroidissement 26 C).
Reglages d'EnergyPlus : convection exterieure DOE-2 (avec vent) sur murs et toit, rugosite moyenne,
terrain de type banlieue, sans indicateurs de pluie ; fenetres et convection interieure a coefficient fixe
(comme dans l'application). Avec les options par defaut d'EnergyPlus (convection interieure et des fenetres
calculee), le froid de l'application est plus eleve de 14 % dans un cas teste (Denver).
EnergyPlus n'est pas une mesure reelle : ce sont des comparaisons entre deux programmes.
Le fichier EnergyPlus a ete ecrit par nous et peut contenir des erreurs.

Les outils utilises sont dans  tests\energyplus\  (generateur de fichier EnergyPlus, lanceur Linux,
extraction des resultats). Ils servent a l'audit et ne sont pas necessaires pour lancer le test.
Exemple : python3 mkidf.py c.idf fixed=inwin epw_mean=<temperature moyenne annuelle du fichier meteo>
  variantes : wins=8 rins=10 (isolee) ; aw=3,8,3,3 wabs=0.3 rabs=0.3 (fenetres ouest, murs clairs)

Limites
-------
Ces tests ne remplacent pas une comparaison avec des mesures reelles en climat algerien.

=== MODULES ELECTRICITE ET CHAUFFAGE (23/11/2026) ===
Tests :   node tests\electricity_regression.js     (37 verifications : tables IEC 60364-5-52, facteurs, cas calcules a la main, formules)
          node tests\heating_regression.js         (22 verifications : formules EN 12831-1 methode simplifiee, sol EN ISO 13370)
Statut des references (rien n'est cache) :
 - Electricite : les tables PVC sont comparees a des reproductions publiques de l'IEC 60364-5-52 (Schneider, ecalpro) ; les tables PR/XLPE
   viennent de deux fabricants concordants (Prysmian, EUPEN). Le texte officiel de la norme (payant) n'a pas pu etre consulte.
 - Cas sans table sourcee (valeurs prudentes, signalees a l'ecran et dans la note imprimable) : aluminium PR/XLPE en modes A1 et A2 ;
   circuits monophases en PR/XLPE.
 - Facteur B.52.18, 16 circuits a 0,5 m : 0,68 (Prysmian). Schneider imprime 0,38 (faute de frappe evidente).
 - Chauffage : aucun exemple chiffre officiel EN 12831-1 gratuit trouve ; les tests recalculent les formules a la main (detection de derive,
   pas preuve de conformite).

=== RESEAU HYDRAULIQUE : COEFFICIENTS K (23/11/2026) ===
Test :  node tests\network_k_regression.js     (47 verifications : K par accessoire, f_T selon le diametre, perte de charge lineaire)
Reference : methode Crane TP-410 (K = n x f_T) reproduite par SimuPipe ; plausibilite contre Cengel & Cimbala (Purdue) et Neutrium.
Le texte de Crane TP-410 lui-meme n'a pas ete consulte. Ancien comportement : K fixes 0,9 (coude), 1,0 (te), 0,2 (vanne).
Constat : un K unique de 0,2 par vanne n'est valable que pour une vanne a opercule ou a boisseau ouverte ; une vanne globe vaut environ 6 a 10,
un clapet a battant environ 2. Limites connues non corrigees : viscosite et masse volumique fixes a 20 C ; vannes d'equilibrage/regulation,
filtres et echangeurs : saisir le K du fabricant (champ « K supplementaire »).

=== RESEAU HYDRAULIQUE : TEMPERATURE DU FLUIDE (23/11/2026) ===
Test :  node tests\network_k_regression.js     (maintenant 72 verifications : K, perte de charge lineaire, proprietes de l'eau selon la temperature)
Eau : masse volumique et viscosite selon la temperature, 0 a 100 C (tables au pas de 10 C de London South Bank University, Anton Paar d'apres
IAPWS 2008 et EngineersEdge, concordantes a 1,5 % pres ; interpolation lineaire pour rho, logarithmique pour mu).
Glycol : proprietes toujours fixees a 20 C (non corrigees) ; la base de calcul du pourcentage (masse ou volume) n'est pas precisee dans l'application
et reste a verifier ; les valeurs de viscosite actuelles (2,8 et 3,8 mPa.s a 20 C) semblent superieures a celles d'Engineering ToolBox (cote prudent).


[THERMOSYS_TEST_CYCLE_V1]
CYCLE FRIGORIFIQUE : node tests\cycle_regression.js
Compare 10 cas (R134a, R32, R290, R717, R1234yf, R410A, R404A, R407C, R600a) a des valeurs CoolProp 8.0.0 figees (tolerance 0,05 %),
verifie les identites du cycle (q0, travail, debit, COP), le glissement et le sens des variations.
Limite : les tables du module viennent de CoolProp ; ce test detecte les erreurs de transcription ou de formule, ce n'est pas une validation physique independante.


[THERMOSYS_TEST_REFRIGPIPE_V1]
TUYAUTERIE FRIGORIFIQUE : node tests\refrig_pipe_regression.js
Proprietes des 5 fluides comparees a CoolProp 8.0.0 ; epaisseurs ACR comparees a ASTM B280 (1/4 a 4-1/8 pouce) ; plages de vitesse comparees a McQuay, DuPont, Lennox, Opteon ;
160 cas recalcules (tube, vitesse, perte de charge par Colebrook-White). Non verifie : ASHRAE (non consulte), manuel Copeland (acces refuse).


[THERMOSYS_TEST_VASE_POMPE_V1]
VASE D'EXPANSION et POMPE / HMT : node tests\vase_pompe_regression.js
Densite de l'eau comparee a IAPWS-95 (CoolProp), dilatation comparee a Reflex/Flamco, formule du vase comparee a Reflex/Caleffi/Flamco, 120 cas recalcules, puissance de pompe exacte.
Non couvert : eau glycolee (le module suppose de l'eau pure), texte de la norme EN 12828 (non consulte).


[THERMOSYS_TEST_VASE_GLYCOL_V1]
VASE : eau glycolee ajoutee au test (node tests\vase_pompe_regression.js) : densites Melinder comparees a EngineeringToolBox (1-2 %), dilatation comparee a Reflex, cas de reference, limites de temperature.


[THERMOSYS_TEST_PDC_GLYCOL_V1]
EAU GLYCOLEE dans « Pertes de charge » et « Reseau » (node tests\glycol_pdc_regression.js) : interpolation comparee a CoolProp (viscosite <= 2 %), point de congelation, domaines, recalcul independant de la perte de charge (9 fluides x 4 temperatures x 3 cas), anciennes options inchangees. Un seul point publie independant (DOWCAL) ; propylene-glycol non compare a DOWFROST/ASHRAE ; les sources de viscosite different de 5 a 25 pour cent.


[THERMOSYS_TEST_MESH_V1]
RESEAU MAILLE (node tests\mesh_regression.js) : solveur compare a Hagen-Poiseuille (laminaire), a Swamee-Jain (turbulent), a un 2e solveur nodal independant sur 40 reseaux aleatoires, bilans de debit, fermeture des mailles, vitesse de convergence. Zone de transition 2000-4000 : continuite seulement (loi non verifiee). Proprietes du fluide fixes (non testees en temperature).


[THERMOSYS_TEST_MESH_GLYCOL_V1]
RESEAU MAILLE : choix du fluide selon la temperature ajoute au test (node tests\mesh_regression.js) : proprietes = tables Melinder / IAPWS, refus hors domaine, anciennes options g30/g40 inchangees, perte de charge du solveur comparee a Swamee-Jain. Memes limites que le test des pertes de charge (un seul point publie independant, propylene-glycol non compare a DOWFROST/ASHRAE).


[THERMOSYS_TEST_PSYCHRO_V1]
PSYCHROMETRIE (node tests\psychro_regression.js) : 140 etats compares a CoolProp (4 pressions, -10 a 50 C), psat (liquide : IAPWS ; glace : Murphy-Koop), pression selon l'altitude (atmosphere standard), coherence des modes de saisie, procedes (batterie, humidification, melange, vapeur), copies du moteur dans traitement d'air / calcul horaire / chambre froide. ECARTS CONNUS NON CORRIGES : gaz parfaits (teneur en eau 0,3 a 0,6 % trop basse, enthalpie jusqu'a 1,6 kJ/kg trop basse a 50 C sature) ; chambre froide : sous 0 C le point de rosee est un point de givre (calcule sur la glace, comme CoolProp ; ecart <= 0,01 K controle de -30 a 5 C ; l'ancienne mention de 3,7 K etait perimee).

tewi_regression.js : calcul TEWI (formule EN 378, 200 cas, 6 mutations), liste des PRG (AR4 / Reglement UE 517/2014, melanges recalcules), seuils F-gas 5/50/500 t. Les facteurs d'emission par pays ne sont PAS verifies (coherence seulement).
  Lancer : node tests\tewi_regression.js

heating_regression.js v2 : chauffage EN 12831 (methode classique 2003) : 53 verifications, 2e implementation independante, 300 locaux aleatoires, 14 mutations. Coefficients e et epsilon confrontes a l'implementation AixLib (tiers). Aucun exemple officiel de la norme n'a pu etre consulte ; l'edition 2017 n'est pas verifiee.
  Lancer : node tests\heating_regression.js

coldroom_regression.js : chambre froide (bilan frigorifique CR_ENGINE) : psychrometrie vs CoolProp, tableaux de renouvellement d'air ASHRAE (via Krack), chaleur du produit (Siebel), modele de porte, 2e implementation sur 200 chambres, 16 mutations. Non verifie : donnees des 40 produits, interface, cycle/tuyauterie/charge.
  Lancer : node tests\coldroom_regression.js

chargepro_regression.js : CHARGE PRO (moteur CLE) : conduction comparee a la solution analytique EN ISO 13786, geometrie solaire, ciel clair de Hottel, psychrometrie (CoolProp), conservation de l'energie en enceinte adiabatique, 18 mutations ; CHARGE (estimation rapide) recalculee a la main. NON verifie : comparaison avec un logiciel de reference (ASHRAE RTS/CLTD, EnergyPlus) ou un exemple publie, bibliotheques de materiaux et de vitrages, interface.
  Lancer : node tests\chargepro_regression.js

gaines_regression.js : gaines d'air (dimensionnement par la vitesse, diametre equivalent de Huebscher) : 73 verifications dont 25 mutations. Commande : node tests\gaines_regression.js

airtreat_regression.js : traitement d'air (moteur) : psychrometrie contre CoolProp (390 points), batterie / humidification / recuperateur / roue (bilans), debits EN 16798-1, cascade de pression, donnees ISO 14644-1 / EN 1822 / EN 13053, fichier EPW, energie annuelle : 124 verifications dont 37 mutations. Commande : node tests\airtreat_regression.js

scop_regression.js : SCOP / COP (estimation du SCOP, eta s, classe a 35 C du reglement 811/2013, energie, CO2, rentabilite PAC/gaz) : 90 verifications dont 35 mutations. Commande : node tests\scop_regression.js

vannes_regression.js : VANNES (Kvs, calculateur dP / debit, lecture du Kvs, avertissements du catalogue) : 133 verifications dont 35 mutations. Commande : node tests\vannes_regression.js

vannes_dh_regression.js : Confort ete / degres-heures (DH, seuils indicatifs, limites EN 16798-1) : 70 verifications dont 26 mutations. Commande : node tests\vannes_dh_regression.js

re2020_regression.js : RE2020 (seuils moyens Ic / Cep,nr, verification, rapport d'audit, debit Carrier, adresse CCN, volume R290) : 122 verifications dont 38 mutations. Commande : node tests\re2020_regression.js

acoustique_regression.js : calcul acoustique (niveau sonore a distance) : 31 verifications dont 21 mutations. Commande : node tests\acoustique_regression.js

validation_regression.js : page Validation et references (contenu, trois langues, absence de chiffre non mesure) : verifications automatiques. Commande : node tests\validation_regression.js

gaines_ef_regression.js : gaines a frottement constant (Colebrook, rugosite 0,0003 pi, air standard) : 2e implementation sur 400 cas, formule d ajustement usuelle, Huebscher, singularites, validations, rendu FR/EN/ES, 5 valeurs publiees du manuel ASHRAE Fundamentals (ecart de -1,0 a +3,5 %) ; 24 mutations. Commande : node tests\gaines_ef_regression.js

tewi_grid_regression.js : facteurs d emission du reseau par pays (50 pays contre le tableau AIE 2025, 21 contre Ember 2022-2025 pour 22 pays (cycle de vie). Commande : node tests\tewi_grid_regression.js

isolation_regression.js : calcul d epaisseur d isolant anti-condensation (point de rosee CoolProp, convection naturelle Churchill-Chu, bilan thermique, 2e methode) : suite complete et 26 mutations. Commande : node tests\isolation_regression.js

cop_lois_regression.js : lois de COP (pompe a chaleur air-air en chauffage, groupe froid en refroidissement) comparees aux tableaux publies de deux familles de rooftops Carrier (taille 36) et, pour l air-eau, a Wolf FHA et Stiebel Eltron WPL 25 : suite complete et 15 mutations (chauffage, froid, charge partielle). Commande : node tests\cop_lois_regression.js

heating_exemples_regression.js : chauffage EN 12831, exemples numeriques publies (326 W, 640 W, 305 W, 1507 W), rapport de logiciel DIN/TS 12831-1:2020 (ventilation du batiment 790 W pour 1580 W de locaux), tables e, epsilon, nmin (Univ. de Trieste), formules 2003 (SBZ), sol EN ISO 13370 : 42 verifications et 17 mutations. Commande : node tests\\heating_exemples_regression.js
heating_regression.js v3 : total du batiment avec la regle de zone 2017 (ventilation naturelle comptee a moitie des qu il y a plusieurs locaux), 60 batiments aleatoires, 18 mutations. Commande : node tests\\heating_regression.js

servomoteurs_regression.js : catalogue des servomoteurs, 15 fiches comparees aux fiches des fabricants (Belimo, Siemens, Danfoss, Honeywell), accessoire retire, 5 references non confirmees masquees, tableau Danfoss integre corrige : 198 verifications, 134 mutations tuees. Lancer : node tests\servomoteurs_regression.js

vannes_fiches_regression.js : catalogue des vannes, 31 vannes comparees aux fiches des fabricants (Danfoss, Belimo, Honeywell, IMI, Siemens), 3 corrections de references et de valeurs, 2 doublons retires, 22 vannes sans fiche masquees : 549 verifications, 160 mutations tuees. Lancer : node tests\vannes_fiches_regression.js

glycol_dow_regression.js : tableau eau glycolee compare a cinq sources publiees (guides Dow DOWFROST et DOWTHERM SR-1, fiche Tyfocor L, correlations MEGlobal, ajustements ASHRAE de CoolProp), viscosite et densite, avec ecarts maximaux admis : 114 verifications, 16 mutations tuees. Lancer : node tests\glycol_dow_regression.js

validation_cas_regression.js : page Validation, 10 cas de reference eau et eau glycolee (eau IAPWS, MEGlobal, Melinder) rejoues sur les moteurs, valeurs figees, mutations du tableau glycol : lancer node tests\validation_cas_regression.js

pdc_materiaux_regression.js : pertes de charge, 6 materiaux (rugosite DIN 1988-300, Moody, Buderus), Ø interieurs acier EN 10255, Colebrook-White exact contre un solveur independant, zone critique 2300-4000, 11 cas de reference rejoues, texte de calcPDC FR/EN, mutations : lancer node tests\pdc_materiaux_regression.js

coldroom_resp_regression.js : chambre froide, chaleur de respiration des produits (courbes du tableau 1 du USDA Handbook 66), mise a l'echelle, loi Q10 sans courbe, 7 cas de reference, calcul complet, mutations : lancer node tests\coldroom_resp_regression.js

gwp_source_regression.js : source des PRG (reglement UE 2024/573, annexe I) dans les textes FR/EN/ES et dans le dictionnaire espagnol ; plus aucune citation du 517/2014 comme source des valeurs.

scop_calibrage_regression.js : estimation du SCOP (facteur de climat compare a 7 fiches EN 14825 / Keymark, heures equivalentes du reglement 811/2013, classes energetiques, textes FR/EN/ES).

cop_tout_ou_rien_regression.js : groupe froid tout-ou-rien (formule EN 14825, Cc = 0,9) compare a deux groupes mesures (Schibuola et al., IBPSA 2013), branchement dans le calcul annuel, selecteur et textes FR/EN/ES ; 17 mutations. Commande : node tests\cop_tout_ou_rien_regression.js

airtreat_affichage_regression.js : traitement d air, refroidissement sensible d hiver calcule par le moteur et affiche, colonnes des etats de l air, etiquette du selecteur de COP, dictionnaire espagnol ; 10 mutations. Commande : node tests\airtreat_affichage_regression.js

airtreat_note_regression.js : note de dimensionnement du traitement d air, refroidissement sensible d hiver present en section 4 et dans le dictionnaire espagnol, bloc compile ; 4 mutations. Commande : node tests\airtreat_note_regression.js

print_header_regression.js : en-tete d impression (THERMOSYS, titre du module, date, adresse) en FR et EN, cache a l ecran, visible a l impression ; 8 mutations. Commande : node tests\print_header_regression.js

print_coldroom_regression.js : impression de la chambre froide, panneaux coupables entre deux pages (premiere page non vide) sans changer les autres modules ; 5 mutations. Commande : node tests\print_coldroom_regression.js
journal_init_en_regression.js : traduction anglaise du message de demarrage du journal, independante des chiffres (6 controles).
actionneurs_fiche_regression.js : fiches actionneurs, unite N/Nm correcte et plus de tirets ni pastilles vides sur les fiches masquees (10 controles).
aide_traitement_air_regression.js : AIDE rubrique 17, groupe froid selon la charge, refroidissement hiver et en-tete d'impression en FR/EN/ES (12 controles).
coldroom_ail_regression.js : chambre froide, ail a -2,7 C et pomme de terre a -1,7 C confirmes par des mesures publiees, texte de limites FR/EN/ES (9 controles).
prg_melanges_regression.js : PRG des melanges recalcules a partir des composants (annexe I, AR4), ecart avec les valeurs HFO du reglement, texte de limites FR/EN/ES.
voix_air_regression.js : lecture vocale du RAPPORT, module traitement d'air (COP selon la charge, refroidissement en hiver) en FR/EN/ES (8 controles).
accueil_comparaisons_regression.js : page d'accueil, section comparaisons de reference et limites du calcul horaire en FR/EN/ES, chiffres identiques a la page VALIDATION (32 controles).
climats_textes_regression.js : textes des six climats supplementaires (Paris, Madrid, Oslo, Singapour, Shanghai, Toluca ; 18 maisons) dans l'aide, la page VALIDATION et l'accueil, FR/EN/ES.
hourly_climats_regression.js : calcul horaire sur ces six climats, derive et ecart avec EnergyPlus 23.2 (fichiers meteo a placer dans tests\meteo ; exit 3 si absents).
ocr_modele_regression.js : OCR, modele Gemini reglable depuis Vercel (GEMINI_MODEL, GEMINI_API_VERSION), valeurs par defaut inchangees.
ocr_troncature_regression.js : OCR, reponses coupees : plafond de longueur releve, reflexion interne desactivee pour 2.5 Flash, avertissement visible si la reponse est coupee (GEMINI_MAX_TOKENS, GEMINI_THINKING).
ocr_version_regression.js : OCR, version d'API par defaut v1beta ; reflexion interne desactivee seulement sur v1beta (evite l'erreur 400 sur v1).
ocr_repetitions_regression.js : OCR, suppression des blocs repetes par l'IA (valeurs vides) + consigne anti-repetition dans le prompt.
ocr_repetitions2_regression.js : OCR, consigne anti-repetition retiree (prompt d'origine) ; suppression renforcee des lignes repetees par l'IA.
ocr_repetitions3_regression.js : OCR, nettoyage des repetitions v3 : titres de section vides, lignes a valeur vide, phrase d'introduction de l'IA.
ocr_nom_modele_regression.js : le modele OCR n'est plus nomme en dur ("Gemini" sans version) dans les textes FR/EN/ES, la barre d'etat, le pied de page et la voix.
projets_compte_regression.js : ACCUEIL, section Mes projets (compte) : liste devis/reseaux/favoris, ouverture, suppression en 2 clics, export JSON, textes FR/EN/ES, noms echappes.
aide_projets_regression.js : AIDE, bloc 30 Mes projets (compte), FR/EN/ES.
ecran_langues_regression.js : selecteur FR/EN/ES sur les ecrans de bienvenue et de connexion, mention trilingue.
projets_noms_regression.js : Mes projets (compte), client et heure affiches, repli si la lecture du client echoue.
projet_compte_regression.js : PROJET > Enregistrer dans mon compte ; Mes projets > Projets complets (liste, ouverture, export), aide et ES.
mot_de_passe_oublie_regression.js : connexion, lien Mot de passe oublie (e-mail de reinitialisation), FR/EN/ES.
hourly_projet_regression.js : ESTIMATION HORAIRE dans PROJET (liste, impression, aide FR/EN/ES).
node tests\traduction_audit_regression.js   (traductions complementaires FR/EN/ES : pays, DESENFUMAGE, normes, validation, PDF)
ocr_langue_regression.js : OCR-IA en FR/EN/ES (prompts Gemini, nettoyage, client).
ocr_langue_v2_regression.js : OCR-IA v2 (accents FR, entete d'impression ES, nettoyage de la reponse).
ocr_langue_v3_regression.js : OCR-IA v3 (phrase d'introduction de l'IA retiree, test sur la vraie fonction).
aide_ocr_langue_regression.js : AIDE (bloc OCR) et voix RAPPORT OCR en FR/EN/ES.
catalogue_cv02_tecs2_regression.js : fiche catalogue cv02 Climaveneta TECS2-G05 (remplace VDOF-Z 2802 non confirmee), traductions FR/EN/ES.
catalogue_retrait_ci02_sy01_regression.js : retrait des fiches non verifiables ci02/sy01 ; compteurs 78 equipements / 37 constructeurs.
accueil_compteurs_regression.js : tuiles Equipements/Constructeurs de l'accueil = 78/37.
catalogue_hi02_rcue_regression.js : fiche catalogue hi02 Hitachi RCUE-AG1 (remplace RCUE300AG non confirmee), traductions FR/EN/ES.
domaine_thermosys_app_regression.js : domaine thermosys.app (CORS de l'OCR, mot de passe oublie, pieds de page PDF, QR certificat).
30/11/2026 : tests print_header et ocr_nom_modele mis a jour (domaine thermosys.app + compteurs 78/37).
03/12/2026 : inscription_confirmation_regression.js (ecran "Consultez votre boite mail" apres inscription avec confirmation e-mail).
04/12/2026 : mdp_min8_regression.js - mot de passe 8 caracteres minimum FR/EN/ES + Resend dans la politique de confidentialite (7 mutations)
04/12/2026 : profil_pays_regression.js - profil pays (devise, tarif kWh, reseau TEWI, modules climat, note RE2020) (8 mutations)
04/12/2026 : profil_pays_regression.js v2 - le pays n'est plus devine par la langue du navigateur (9 mutations)
04/12/2026 : menu_poles_regression.js - navigation en 4 poles, 27 modules classes, boutons d'origine conserves (10 mutations)
04/12/2026 : aide_navigation_regression.js - panneau AIDE navigation/pays/compte FR/EN/ES (9 mutations)

(04/12) facteurs_reseau_v1 : valeurs Ember verifiees dans le fichier officiel (22 pays) + references nationales (RTE, ADEME, UBA, EPA) : tests tewi_grid_regression.js et tewi_regression.js mis a jour.
(04/12) facteurs_reseau_v2 : note de sources unique, ecart Ember/AIE corrige (-25 % a +40 %), tests tewi mis a jour.
(04/12) perimetre_pays_v1 : bandeaux d'information par pays (Etats-Unis, Canada, Japon, Chine, Inde) sur les modules a regle europeenne : tests/perimetre_pays_regression.js.
(04/12) pays_liste_contraste_v1 : liste des pays lisible en theme sombre (options sur fond du theme) : tests/pays_liste_contraste_regression.js.
(04/12) pays_mobile_v1 : liste des pays assez large sur telephone (74 px) : tests/pays_mobile_regression.js.
(04/12) detection_pays_v1 : detection du pays par fuseau horaire etendue a ~190 pays (fuseaux partages entre plusieurs pays exclus) et reseau TEWI pilote pour 72 pays : tests/detection_pays_regression.js.
(04/12) monaco_mongolie_v1 : le profil pays envoie MC (Monaco) et MN (Mongolie) aux modules climat, dont les codes different de ceux du profil : tests/monaco_mongolie_regression.js.
(04/12) charge_latente_v1 : le module Charge simplifie annonce qu'il ne calcule pas la charge latente et renvoie vers CHARGE PRO : tests/charge_latente_regression.js.
(04/12) charge_latente_v2 : texte corrige : le calcul principal est sensible seul, la charge latente de l'air neuf se calcule dans le cadre AIR NEUF (non ajoutee a la recommandation), occupants non calcules : test charge_latente_regression.js mis a jour.
(04/12) charge_latente_v3 : texte corrige : le total comprend la charge latente des occupants (55 W par personne) mais pas celle de l'air neuf, calculee dans le cadre AIR NEUF (non ajoutee a la recommandation) : test charge_latente_regression.js mis a jour.
(04/12) charge_calcul_v4 : CHARGE simplifie : surface vitree et renouvellement d'air saisis enfin lus, champ Orientation retire, champ humidite exterieure simultanee, charge latente de l'air neuf (meme debit que Renouvellement) dans le total et la recommandation si l'humidite est renseignee ; tests charge_calcul_regression.js (16 mutations) et charge_latente_regression.js (11 mutations) ; ancienne copie : charge_latente_regression.v3.old.txt
(04/12) charge_impression_v1 : cadre Resultats du module CHARGE sans hauteur maximale (le texte n'est plus coupe a l'impression / en PDF) ; test charge_impression_regression.js (4 mutations)
(04/12) charge_climat_humide_v1 : avertissements humidite/charge latente (CHARGE PRO : saisie manuelle et fichier meteo ; CHARGE simplifie : note) FR/EN/ES, aucun calcul modifie ; tests charge_climat_humide_regression.js (10 mutations) et charge_latente_regression.js (12 mutations) ; ancienne copie : charge_latente_regression.v4.old.txt
(05/12) charge_climat_humide_v2 : correction des valeurs ASHRAE citees (36,0/22,7 Mumbai ; 33,2/26,3 Changi ; 34 %, 52 %, 32 %) ; test charge_climat_humide_regression.js mis a jour ; ancienne copie : charge_climat_humide_regression.v1.old.txt
(05/12) domaine_emploi_v1 : note FR/EN/ES sous le titre de CHARGE et CHARGE PRO (zone unique, simulation pour batiments complexes), aucun calcul modifie ; test charge_domaine_emploi_regression.js (10 mutations)
(05/12) desenfumage_reglementations_v1 : note FR/EN/ES sous les boutons de mode du DESENFUMAGE (un mode = une reglementation, non cumulatifs), aucun calcul modifie ; test desenfumage_reglementations_regression.js (11 mutations)
(05/12) charge_second_point_v1 : CHARGE PRO, second point de calcul facultatif (climat chaud et humide), puissance retenue = plus grand des deux points, FR/EN/ES ; test charge_second_point_regression.js (moteur reel, 18 mutations)
(05/12) airtraitement_notes_v1 : notes du module Traitement d'air (silencieux sans acoustique ; verification de la loi a capacite variable), FR/EN/ES ; test airtraitement_notes_regression.js (10 mutations)
(05/12) module_limites_v1 : notes de limites des modules ELECTRICITE (TN seul, pas de cables en parallele) et CHAMBRE FROIDE (pas de CO2 transcritique), FR/EN/ES, aucun calcul modifie ; test module_limites_regression.js (12 mutations)
(05/12) ashrae_2025_v1 : valeurs de Mumbai/Changi passees de ASHRAE 2021 a ASHRAE 2025 (fiches officielles lues), note de CHARGE PRO, avertissement du fichier meteo et note imprimable de CHARGE, FR/EN/ES ; test charge_climat_humide_regression.js mis a jour (ancien : charge_climat_humide_regression.v2.old.txt)
(05/12) desenfumage_dtr_v1 : reference "DTR C3-41 (Algerie)" retiree (aucune source officielle trouvee) ; Mode 1 = France (IT 246) ; carte et avertissement Algerie "a confirmer aupres de la Protection civile", liste de normes du PDF et liste de controle corrigees, FR/EN/ES ; test desenfumage_reglementations_regression.js mis a jour (14 mutations ; ancien : desenfumage_reglementations_regression.v1.old.txt)
(05/12) desenfumage_it246_v1 : Mode 1 aligne sur l'IT 246 (locaux accessibles au public : 12 renouvellements/h, minimum 1,5 m3/s par local, amenee d'air 0,6), calcul et verification imprimable, FR/EN/ES ; test desenfumage_it246_regression.js (14 mutations, fonctions reelles)
(05/12) hebergement_local_v1 : jsPDF, html2canvas, supabase-js et generateur de QR code heberges dans dist/vendor (plus de Cloudflare, jsDelivr ni qrserver) ; test hebergement_local_regression.js

(05/12) politique_stockage_local_v1 : politique de confidentialite FR/EN/ES, phrase sur le stockage sur l'appareil, date du 5 decembre 2026 ; test politique_stockage_local_regression.js

(08/12) tests_obsoletes_v1 : 8 tests remis a jour sur le comportement actuel (coldroom : valeurs tabulees USDA ; glycol_pdc, vannes, network_k : diametre interieur EN 10255 et Colebrook exact ; ocr_repetitions 1 a 3 et ocr_troncature : nouvelle structure de api/ocr.js) ; anciens fichiers dans _archive\tests_avant_08dec2026

(08/12) textes_coldroom_nfpa_regression.js : textes chambre froide (valeurs tabulees / Siebel) et aide NFPA 92 (+0,0018 Qc), FR/EN/ES, 8 mutations.

(09/12) fromage_ashrae2002_regression.js : fromage affine type Emmental (ASHRAE Refrigeration 2002, tableau 3 : 2,78 / 2,88 / 124), noms FR/EN/ES, 7 mutations.

(09/12) chargepro_ashrae_rts_regression.js : CHARGE PRO compare a l'exemple publie d'ASHRAE (RTS, bureau d'Atlanta, 15 h) avec eclairement ASHRAE (ecart -2,3 %) et avec le ciel de Hottel (ecart connu d'environ -10 %), diffus du ciel par rapport Y, 9 mutations. chargepro_regression.js : 2 formules adaptees au diffus ASHRAE.

(09/12) maturite_regression.js : etiquette de maturite par module (A / B / C), niveaux figes, affichage sur 12 pages et dans le bloc Validation de l'Aide, FR/EN/ES, 9 mutations.

(10/12) sw_regression.js : service worker (dist\sw.js), installation, activation, hors ligne, pages inconnues, reponses partielles, 10 mutations. Simulation minimale ; l'essai complet hors ligne se fait dans un navigateur.

(10/12) icones_regression.js : icones de l'application installable (manifest.json, vercel.json, apple-touch-icon dans index.html). Verifie presence, taille reelle des PNG, publication Vercel.

(10/12) favicon_regression.js : dist\favicon.ico (en-tete ICO, tailles 16/32/48) et publication par dist\vercel.json.

(10/12) chargepro_tau_regression.js : ciel clair ASHRAE « tau » facultatif de CHARGE PRO. 60 irradiances de midi de 5 fiches de stations ASHRAE (ecarts max 4,1 W/m2 direct, 1,3 W/m2 diffus), lecture de la saisie, calcul complet, interface, note imprimable, textes FR/EN/ES, 20 mutations. Ne compare pas la charge complete a une reference.

(10/12) aide_chargepro_ciel_regression.js : ligne « Ciel clair » de la fiche d'Aide 19 (CHARGE PRO) en FR/EN/ES, sans promesse de validation ; 6 mutations. Ne verifie pas le rendu a l'ecran.

(11/12) chargepro_vitrage_rayonne_regression.js : part rayonnee du gain solaire du vitrage sans store (ASHRAE : transmis 100 %, absorbe 63 %), comparee a EnergyPlus 26.2.0 sur 4 configurations d'une piece ; ancienne regle conservee avec store. 21 verifications, 5 mutations.

(12/12) chargepro_vitrage_store_regression.js : part rayonnee 0,54 du gain solaire d'un vitrage avec store (ASHRAE), independante de la transmission du verre ; vitrage sans store inchange (15 verifications, 6 mutations).

(12/12) chargepro_note_protection_regression.js : note « Protection interieure » (ecran, Aide, FR/EN/ES) et verification chiffree de ses affirmations sur le moteur reel ; 9 mutations. Ne verifie pas le rendu a l'ecran.

(12/12) catalogue_compteurs_regression.js : les compteurs d'equipements et de constructeurs annonces (accueil, titre du catalogue, pied de page, messages ; FR/EN/ES) sont identiques (78 / 37) et les « plus de N » ne les depassent pas ; valeurs de reference comptees le 12/12/2026 dans l'application, a mettre a jour si le catalogue change.

(12/12) accueil_internet_regression.js : le texte d'accueil annonce les trois usages d'internet (connexion, enregistrement sur le compte a la demande, OCR) en FR/EN/ES ; aucune promesse « ne quitte jamais l'ordinateur », « air-gap » ou « hors ligne ».

(12/12) accueil_conception_regression.js : « concue pour les professionnels » (et non « par et pour ») en FR/EN/ES. catalogue_compteurs_regression.js mis a jour : les « plus de 75 » de l'accueil et du texte vocal sont remplaces par le nombre exact (78), 9 phrases a nombre exact exigees.

(13/12) normatif_r290_regression.js : R290 (bandeau et recharge renvoient a la notice et a l'EN 378-1, plus de « 8 g/m3 » mis en avant), designation EN 378-1:2016+A1:2020, titre du protocole R290 sans annee, FR/EN/ES. 10 verifications, 9 mutations.

(13/12) normatif_r290_protocole_regression.js : protocole R290 sans valeurs non fondees (EPI, ventilation, pompage, registre, pression, manifold, temperature bouteille), calculateur de charge maximale retire et remplace par une note (notice, EN 378-1, IEC 60335-2-40), FR/EN/ES. 89 verifications, 54 mutations.

(13/12) etiquettes_datees_regression.js : plus de « 2024-2025 » ni de « F-Gas 2025 » dans les libelles generaux (FR/EN/ES) ; element de checklist F-Gas 2025 (GWP <= 750) conserve. 16 verifications, 17 mutations.

(15/12) degres_heures_regression.js : calculateur de degres-heures, libelles sans « EN 15251 », seuils de DH indicatifs (FR/EN/ES). 21 verifications, 21 mutations.

(15/12) note_tn_regression.js : encadre « schema TN uniquement » du module ELECTRICITE plus visible, texte inchange. 5 verifications, 5 mutations.

(15/12) en10255_dimensions_regression.js : tableau des diametres interieurs EN 10255 serie moyenne (epaisseurs de l'EN 10255, plus celles de la DIN 2440), 13 DN, 28 mutations. Tests glycol_pdc, pdc_materiaux et vannes mis a jour.

(15/12) version_validation_regression.js : la ligne Version de la page VALIDATION (FR/EN/ES) porte la date du 15/12/2026, les trois langues identiques.

(16/12) langue_correctifs_regression.js : liste des pays TEWI en FR/EN/ES, selection du pays du profil par data-en, Debit total accentue, balise Vase traduite, 10 mutations.

(16/12) langue_correctifs_regression.js v2 : la liste des pays TEWI suit aussi le bouton de langue FR/EN, 11 mutations.

(16/12) langue_correctifs_regression.js v3 : la liste des pays TEWI suit le bouton de langue de la barre (clic reel), 13 mutations.

(18/12) fluides_table_langue_regression.js : la table des refrigerants, les huiles et le F-Gas gardent leur contenu a jour en FR/EN/ES apres un changement de page ; point decimal en anglais, 9 mutations.

(18/12) fluides_impression_regression.js : a l impression, les tableaux de la page FLUIDES ne sont plus coupes a droite ; titre de la table des refrigerants dans la langue choisie sans annee, 11 mutations.

(18/12) langues_es_v5_regression.js : corrections de langue (ACCUEIL, VALIDATION, RT2025, DESENFUMAGE, CODES, VANNES en espagnol ; phrase HYDRAULIQUE selon la langue), 9 mutations.

(18/12) pays_defaut_regression.js : liste des devises complete, liste TEWI sans confusion entre pays de meme facteur, montants du devis dans la devise du pays.

(18/12) fgas_titre_regression.js : le titre du panneau F-Gas ne porte plus l'annee 2025 (FR, EN, ES), le reglement (UE) 2024/573 reste cite, l'element de checklist F-Gas 2025 (GWP <= 750) est conserve.
(18/12) catalogue_fgas_annee_regression.js : plus d'allegation F-Gas 2025 conforme dans les caracteristiques du catalogue (le fait R32 GWP 675 est conserve), la regle ne touche pas a la checklist.
(19/12) codes_supabase_regression.js : la liste des codes de defaut du fichier est vide, les codes sont lus dans Supabase apres la connexion (module protected-data-v1).
(19/12) codes_libelles_fr_regression.js : page CODES, le bouton Tous et le champ de recherche sont en francais des l ouverture.

(21/12) maint_protection_regression.js : la ligne de protection electrique de la liste MAINT ne porte plus la formule In = In_moteur x 1.25 (FR/EN/ES).

(21/12) re2020_libelles_en_regression.js : page RE2020, ligne EPI/PPE et quatre lignes du protocole 8 etapes / MES hydraulique correctement traduites (EN/ES).

(21/12) re2020_vibration_es_regression.js : onglet MES hydraulique, ligne vibrations traduite en espagnol.

(22/12) compte_suppression_regression.js : bouton COMPTE et suppression du compte par l utilisateur (mot de passe, fonction supprimer_mon_compte, FR/EN/ES).

(22/12) compte_email_regression.js : bouton COMPTE, changement d adresse e-mail (mot de passe, confirmation par e-mail, FR/EN/ES) sans casser la suppression de compte.

(25/12) desenfumage_libelles_regression.js : page DESENFUMAGE, presentation sans doublon, bouton CALCULER, legende NFPA 92 et alerte dans une seule langue.

(25/12) desenfumage_doublons_regression.js : page DESENFUMAGE, fiches equipements sans description en double (FR/EN), en-tete du resultat dans une seule langue, traductions ES conservees.

(25/12) entete_impression_regression.js : en-tete d impression avec le nom du module (FR/EN/ES).

(25/12) desenfumage_titres_regression.js : bouton Reset, symbole du bouton de verification, titres AIDE et MAINTENANCE dans les trois langues.

(25/12) attente_approbation_regression.js : ecran Compte en attente d approbation : bouton de verification et controle automatique du statut toutes les 30 secondes (FR/EN/ES).

(25/12) codes_impression_regression.js : page CODES : le tableau des codes defaut s imprime en entier, sans texte coupe a droite (retour a la ligne, colonnes Cause/Action et Equipement visibles).

(25/12) obd_bluetooth_retrait_regression.js : pages OBD et Bluetooth et fonctions OBD/BLE retires du fichier (boutons de menu masques conserves)

(25/12) codes_aucun_resultat_regression.js : message aucun code trouve traduit en FR, EN et ES

(26/12) ocr_quota_regression.js : OCR : quota journalier persistant par compte (administrateurs exemptes, echec ferme), corps de requete verifie, erreurs generiques sans message interne, messages 400/500/503 affiches par la page, api\ocr.js et dist\api\ocr.js identiques.

(25/12) desenfumage_algerie_regression.js : titre de la boite Algerie a confirmer traduit en EN (data-en) sans toucher FR ni ES.

(26/12) vercel_en_tetes_regression.js : dist\vercel.json : Permissions-Policy sans Bluetooth, Content-Security-Policy prudente (frame-ancestors, base-uri, object-src, form-action), routes et build OCR inchanges.

(25/12) textes_comparaisons_regression.js : les textes ASHRAE 140 et PSYCHRO disent ce qui a ete mesure (27 sur 28 dans la fourchette ; 0,7 pour cent au plus).

(27/12) mesh_epanet_regression.js : le solveur du reseau maille est compare a EPANET (20 reseaux boucles, debits EPANET figes) ; ecart sur les debits inferieur a 0,001 pour cent du debit maximum ; le test echoue si le calcul est modifie.

(25/12) aide_textes_regression.js : l Aide dit que les erreurs volontaires montrent (et non prouvent) que les tests detectent les fautes ; accent de Verification corrige en FR.

(27/12) holzkirchen_textes_regression.js : texte Holzkirchen sans chiffres non reproductibles, texte vocal horaire corrige, source des donnees citee (DOI, CC BY 4.0); accueil_comparaisons_regression.js mis a jour

(28/12) air_loi_9groupes_regression.js : texte loi a capacite variable sans moyenne non tracable (9 groupes), FR EN ES; airtraitement_notes_regression.js mis a jour

(28/12) airtreat_ecart_texte_regression.js : ecart psychrometrie 0,7 % (reel 0,617 %) dans le tableau des sources du module TRAITEMENT D AIR, FR EN ES

(01/01) impression_pieds_regression.js : impression des notes : pied de page numerote et en-tete definis par l application (10 modules), sans bandeau du navigateur

(01/01) airtreat_pages_regression.js : note imprimable traitement d air : saisons non coupees, reserve et signatures ensemble

(01/01) horaire_note_pages_regression.js : note imprimable horaire : graphique mensuel avec etiquette kWh, note plus compacte

(01/01) horaire_note_lignes_regression.js : note imprimable horaire : tableau plus serre, graphique en page 1

(01/01) airtreat_etiquettes_regression.js : traitement d air : etiquettes du diagramme sans chevauchement

(01/01) notes_pages_regression.js : notes imprimables : reserve et signatures ensemble, sous-titres non isoles

(01/01) airtreat_gkg_regression.js : etiquette g/kg du diagramme psychrometrique (traitement d air)

(01/01) ashrae_textes_regression.js : textes ASHRAE 140 limites aux cas 600 et 900 reproductibles (27 sur 28 retire)

(01/01) zp54_textes_regression.js : textes Copeland ZP54 sans chiffres non reproductibles

(01/01) groupes_textes_regression.js : textes groupes froids sans la comparaison a 9 groupes non tracable

(01/01) carrier_ecart_regression.js : ecart de la loi de COP a charge partielle face a la fiche du Carrier 50VR-A36 (-8 % a +2 %), recalcule par le test

(01/01) ocr_format_regression.js : OCR : le contenu recu doit etre un PDF ou une image reconnue par sa signature (JPEG, PNG, GIF, WEBP, HEIC/HEIF, PDF), controle avant le quota, type annonce par le navigateur non utilise

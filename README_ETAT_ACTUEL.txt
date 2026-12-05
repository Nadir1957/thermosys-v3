====================================================================
THERMOSYS v3 — ETAT DE REFERENCE OFFICIEL
====================================================================
Date de cette note : 29 novembre 2026

REFERENCE OFFICIELLE ACTUELLE :
 dist\index.html sur le PC = GitHub github.com/Nadir1957/thermosys-v3
 (dernier commit : 47bd2a9) = Vercel (production) thermosys-v3.vercel.app
 Sauvegarde complete a 5 emplacements : a faire seulement a la fin du projet.

Changements depuis le 24 octobre 2026 (resume) :
 - Espagnol public depuis le 14 novembre (bouton FR > EN > ES).
 - Nouveaux modules : ESTIMATION HORAIRE, CYCLE FRIGORIFIQUE, RESEAUX,
   page VALIDATION, tests de non-regression dans tests\ (README_TESTS.txt).
 - Verification ESTIMATION HORAIRE : ASHRAE 140, EnergyPlus 23.2 sur 30 maisons
   (Alger, Ghardaia, Ouargla, Denver, Paris, Madrid, Oslo, Singapour, Shanghai, Toluca),
   mesures de Holzkirchen.
 - 27 novembre : journal d'initialisation traduit en anglais ; fiches
   d'actionneurs (unites, plus de valeurs vides) ; AIDE section 17 ; points de
   congelation ail -2,7 C et pomme de terre -1,7 C ; PRG des melanges (annexe VI
   du reglement UE 2024/573) ; facteurs d'emission du reseau (22 pays, Ember,
   cycle de vie) ; lecture vocale du RAPPORT pour le traitement d'air.
 - 28 novembre : page d'ACCUEIL, section « Comparaisons de reference et limites du calcul horaire » ;
   validation internationale de l'estimation horaire (6 climats de plus : Paris, Madrid, Oslo, Singapour,
   Shanghai, Toluca ; 30 cas, 10 climats ; fichiers meteo dans tests\meteo) ; OCR : modele Gemini reglable
   depuis Vercel (variables GEMINI_MODEL = gemini-3.5-flash-lite, GEMINI_API_VERSION = v1beta par defaut,
   GEMINI_MAX_TOKENS, GEMINI_THINKING), reponses plus coupees, blocs repetes supprimes, textes de
   l'application sans numero de version (« Gemini »). Modele precedent gemini-2.5-flash : retrait annonce
   le 1er decembre 2026 (source secondaire, page officielle Google non verifiee). Resultats OCR a toujours
   verifier par le technicien (une ligne peut manquer d'un passage a l'autre).
 - Documents a jour : Manuel fonctionnel v3.5, annexe ONDA (mise a jour du
   27 novembre 2026), README.md du depot.
 - A faire ensuite : section d'accueil des comparaisons de reference, puis
   "Mes projets (compte)".

Le texte ci-dessous est l'etat du 24 octobre 2026, conserve comme historique.

====================================================================
THERMOSYS v3 — ETAT DE REFERENCE OFFICIEL
====================================================================
Date de cette note : 24 octobre 2026

REFERENCE OFFICIELLE ACTUELLE :
 index_MASTER_24octobre2026_etape27.html (copie sur PC, disque G: et dossier maitre ; sur Drive : index.html)
 = copie exacte de dist\index.html sur le PC
 = GitHub : github.com/Nadir1957/thermosys-v3 (commit 3ed67b9)
 = Vercel (production) : thermosys-v3.vercel.app
 = api/ocr.js : synchronise avec dist/api/ocr.js (a verifier a chaque modification)

Contenu de cette version (sessions du 19 au 23/10/2026) :
 - Onglets OBD et BLUETOOTH masques sur le site (code conserve, non valides
   sur materiel reel).
 - NOUVEAU MODULE CHAMBRE FROIDE (etapes 1 a 8) : produit et conservation,
   construction, ambiance exterieure (pays puis ville, etape 31), portes et
   infiltration, charges internes, systeme frigorifique mono ou bi-etage,
   fluides R134a/R22/R290/R404A/R448A/R449A/R452A/R507A/R717, charge en
   fluide et securite EN 378, energie et cout, isolation et condensation,
   second produit, note PDF.
 - NOUVEAU MODULE TRAITEMENT D'AIR (etapes 9 a 12) : CTA, rooftop, salles
   propres et pharmaceutiques ; psychrometrie ASHRAE ; recuperation EN 13053 ;
   air neuf EN 16798-1 ; filtres EN 1822 ; ISO 14644-1 et BPF Annexe 1 ;
   cascade de pressions entre locaux et sas (etape 10) ; energie annuelle sur
   8760 h a partir d'un fichier meteo EPW de n'importe quelle ville, avec
   boutons d'acces a climate.onebuilding.org (etape 11) ; salles tres seches
   avec roue dessiccante et consigne en point de rosee ; charge partielle
   fine : profils horaires, VAV, air neuf selon occupation, COP variable
   (etape 12). Titres de saison adaptes a la roue dessiccante (12b).
 - ONGLET AIDE mis a jour (etape 13) : modules Chambre froide, Traitement
   d'air, Desenfumage ; bloc Bluetooth retire ; question FAQ sur le fichier
   meteo.
 - NOUVEAUX MODULES DU 23/10/2026 (etapes 14 a 21) :
   * CHARGE PRO (etape 15) : charge de refroidissement horaire avec inertie des
     parois, vitrages, ciel clair, meteo EPW, note imprimable.
   * PSYCHRO (etape 16) : air humide ASHRAE (verifie avec CoolProp), procedes,
     melange, diagramme, note imprimable.
   * CHAUFFAGE (etape 17) : deperditions EN 12831 local par local, sol ISO 13370,
     ventilation avec recuperation, note imprimable.
   * ELECTRICITE (etape 18) : cables et protections IEC 60364 circuit par
     circuit (courant admissible, chute de tension, tenue thermique, court-circuit
     minimal, PE et neutre, demarrage moteur), note imprimable.
   * PROJET (etape 19) : dossier commun et PDF combine des notes (garde, sommaire),
     enregistrer / ouvrir un projet (.json). MECATRONIQUE ajoute au PDF (etape 21).
   * UNITES (etape 19b) : interrupteur SI / Imperial (double affichage, AWG).
   * MECATRONIQUE (etape 20) : signaux 0-10 V / 4-20 mA, sondes Pt100 / Pt1000 /
     CTN, moteur et variateur, lois des ventilateurs, vibrations ISO 10816-3,
     couple de servomoteur de volet, logique de securite (simulation et code
     d'exemple), depannage guide, note imprimable.
   * ONGLET AIDE mis a jour (etape 21) : 7 nouveaux blocs et une question FAQ.
 - Documents a jour (hors code) :
   * Thermosys_v3_Manuel_Fonctionnel_Modules_v3 (.docx et .pdf) — manuel
     bilingue version 3.0 (octobre 2026)
   * THERMOSYS_v3_Annexe_technique_ONDA_octobre2026 (.docx et .pdf) — annexe au
     dossier technique ONDA (chambre froide, traitement d'air et modules du
     23/10/2026). Dossier ONDA n° 51004824 deja depose : l'annexe le complete.
 - Tout le contenu anterieur reste inclus (authentification, hyd7 a hyd12,
   refonte DEVIS, ecran de connexion anglais fixe, Refnet, auto-approbation,
   compteur de connexions, privacy policy, page d'accueil, etc.)

--------------------------------------------------------------------
JALONS UTILES (copies datees conservees) :
--------------------------------------------------------------------
 index_MASTER_09octobre2026.html        -> avant le module chambre froide
 index_MASTER_21octobre2026_etape8.html -> chambre froide terminee
 index_MASTER_22octobre2026_etape10.html-> traitement d'air + cascade
 index_MASTER_23octobre2026_etape13.html-> aide + manuel v2
 index_MASTER_23octobre2026_etape24.html-> avant visuels et unites imperiales
 index_MASTER_24octobre2026_etape27.html-> ETAT ACTUEL (reference)

--------------------------------------------------------------------
METHODE DE DEPLOIEMENT (rappel) :
--------------------------------------------------------------------
 cd /d "D:\Froid et climatisation\Thermosys\Thermosys v3\files"
 sauvegarde : copy dist\index.html "..\..\BACKUPS_SECURITE\anciens_dist\index_avant_etapeN.html"
 node add_xxx.js dist\index.html -> controle FIN OK -> node verify_js_syntax.js
 (76 blocs a l'etape 22) -> node protect_add.cjs -> copy dist\index.html index.html
 -> git add index.html dist/index.html (jamais git add .) -> git commit -> git push
 -> cd dist -> vercel --prod -> test en ligne (Ctrl+F5)
 Une seule commande a la fois dans cmd.

METHODE DE DEBOGAGE ETABLIE (code obfusque) :
 Le fichier utilise plusieurs alias locaux pour la meme fonction de
 decodage a0_0x264b, parfois imbriques. Un script de decodage robuste doit
 detecter TOUS les alias recursivement.

--------------------------------------------------------------------
SAUVEGARDES REDONDANTES — ETAT ACTUEL :
--------------------------------------------------------------------
 1. PC local (dist\index.html + BACKUPS_SECURITE)      [A JOUR - etape27]
 2. GitHub (github.com/Nadir1957/thermosys-v3)         [A JOUR - 3ed67b9]
 3. Google Drive - ce dossier                          [A JOUR - etape27]
 4. Disque externe G:\Thermosys_Backup\                [A JOUR - etape27]
 5. Dossier maitre D:\Thermosys_CODE_SOURCE_MASTER\    [A JOUR - etape27]

ETAPE 22 - SECURITE (commit 4641410, 76 blocs) :
 - add_secu1.js : echappe les textes saisis (DEVIS ecran+impression, reseau
   hydraulique, resultats, journal) ; module secu1-module = garde-fou sur les
   champs texte (< > " remplaces par ‹ › ”) + journal et toasts securises.
 - check_rls.js : test lecture seule Supabase en visiteur anonyme (projects,
   profiles = acces refuse 401, OK le 23/10/2026).
 - A FAIRE avant lancement payant : tester avec 2 comptes qu'un utilisateur
   ne lit pas les projets d'un autre ; en-tetes de securite vercel.json ;
   remplacer les alert() par des messages internes.
 - test: xss_test.cjs (53 -> 0 scripts executes).

ETAPE 23 (commit 10b7c22) : dist\vercel.json avec en-tetes de securite
 (nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy
 camera/micro/bluetooth = self). Verifie par curl -I.
ETAPE 24 (commit 3172ab9, 76 blocs) : ELECTRICITE - schema unifilaire SVG
 (ecran + note + PDF combine, SI/imperial) ; noms de circuits non convertis
 en imperial (zero-width space). Mise a jour : node add_elec.js dist\index.html

ETAPE 25 (commits a4fd2fd, bb7cb88) : CHAMBRE FROIDE - visuels SVG
 (repartition des apports, coupe de la chambre + condensation), ecran et note,
 SI/imperial. Mise a jour : node add_cr_vis.js dist\index.html (marqueur CR-VIS-2).

ETAPE 26 : UNITES - controle minutieux de l'affichage imperial. Series de valeurs
 convertir toutes (10.0 x 8.0 x 5.0 m ; 0.22 / 0.19 / 0.20 W/m2K ; -1.5/50 C), U et flux
 (W/m2K, W/m2, W/m3, W/t), bar/psi, kg/lb, t/lb, m3/ft3, mm/in, K et C par jour en ecarts
 (x1,8 sans +32), section d'orifice en in2 (AWG seulement en ELECTRICITE).
 CHAMBRE FROIDE et TRAITEMENT D'AIR ajoutes au bouton SI/Imperial (ecran + saisie).
 Mise a jour : node add_units.js dist\index.html puis node add_cr_vis.js dist\index.html
 (marqueur CR-VIS-3).

ETAPE 26b : ELECTRICITE - audit minutieux. Tables CEI 60364-5-52 verifiees. Corrections :
 PE et neutre arrondis a la section normalisee superieure ; Icc minimale avec m = S/S_PE
 reel (et reactance des sections >= 150 mm2) ; regroupement des cables enterres
 (n entre deux valeurs = valeur prudente) ; mention neutre reduit (sans harmoniques).
 Mise a jour : node add_elec.js dist\index.html (script d'audit : audit.cjs).

ETAPE 26c : CHAUFFAGE audite (moteur EN 12831 / ISO 13370 correct, aucune correction).
 UNITES : W/K (UA) et W convertis en imperial, y compris dans la fiche de chaque paroi.
 Mise a jour : node add_units.js dist\index.html

ETAPE 27 (commit 3ed67b9) : RAPPORT - lecture vocale (voiceReport) : textes FR/EN ajoutes pour CHAMBRE FROIDE,
 TRAITEMENT D'AIR, CHARGE PRO, PSYCHRO, CHAUFFAGE, ELECTRICITE, MECATRONIQUE, PROJET ; texte de
 presentation complete. Mise a jour : node add_audio2.js dist\index.html (marqueur THERMOSYS-AUDIO-V2).
 A refaire a chaque nouveau module : ajouter son texte dans voiceReport.

ETAPE 28 (commit 26dc408) : audit minutieux de PSYCHRO, CHARGE PRO, MECATRONIQUE, CHAMBRE FROIDE, TRAITEMENT D'AIR
 (comparaison CoolProp, formules et normes relues) : aucune erreur de calcul. PROJET : CHAMBRE FROIDE
 et TRAITEMENT D'AIR ajoutes au PDF combine (si utilises pendant la session ; non enregistres dans le
 fichier .json). Mise a jour : node add_proj.js dist\index.html puis node add_aide6.js dist\index.html
 (marqueur THERMOSYS-AIDE-V7).

ETAPE 29 : controle des anciens modules (30 fonctions relues, tests CoolProp). 7 calculs corriges :
 VASE D'EXPANSION (dilatation interpolee, reserve d'eau 0,5 % min 3 L, marge soupape, serie commerciale),
 POMPE (arbre / electrique / moteur serie IEC, NPSH a verifier), R290 charge max (limite 0,008 kg/m3 et
 25 % LFL, plus de bonus ventilation), DEGRES-HEURES (puissance clim en kW coherente, EN 16798-1),
 CHARGE rapide (majoration 20 % appliquee, latent occupants), TEWI (controles etancheite 5/50/500 tCO2e,
 Reglement UE 2024/573), SCOP (classes UE 811/2013 a 35 et 55 C, ligne EER supprimee, CO2 par pays).
 Page d'accueil : texte FR/EN mis a jour (nouveaux modules), compteur Sections 15 -> 28.
 Module : bloc <script id="audit29-module"> (surcharge les fonctions globales ; 77 blocs).
 Mise a jour : node add_audit29.js dist\index.html
 ETAPE 29b : onglet protocoles R290 : texte "charge max legale 500 g" remplace (selon le local, ~8 g/m3,
 EN 378-1) ; "selon F-Gas" retire du test d'etancheite. Mise a jour : node add_audit29b.js dist\index.html
 Relus sans correction : calcRefnet (references constructeur = donnees catalogue, non verifiables),
 calcSegmentPDC (viscosite fixee a 20 C), computeCriticalPath, fonctions conv* (cos phi 0,85 fixe).

ETAPE 30 : PROJET - CHAMBRE FROIDE (108 champs) et TRAITEMENT D'AIR (186 champs) enregistres dans le fichier
 projet .json (instantane des champs par identifiant) et restaures a l'ouverture (apres rechargement, via
 cle temporaire thermosys_pjpend_*). Seul le fichier meteo EPW n'est pas enregistre. Test aller-retour :
 293 champs et resultats identiques. Mise a jour : node add_proj.js dist\index.html puis
 node add_aide8.js dist\index.html (marqueur THERMOSYS-AIDE-V9).
 
ETAPE 31 : SITES INTERNATIONAUX - CHAMBRE FROIDE (T° moyennes mensuelles) et CHARGE PRO (latitude, altitude) :
 choix du PAYS puis de la VILLE (181 pays, 1 237 villes ; 1 233 avec 12 temperatures ; Israel retire a la demande, etape 31b). Donnees : normales
 1991-2020 calculees par build_cities.js (fichier lance sur le PC) depuis NOAA GHCN-Monthly v4 (domaine public),
 station la plus proche (rayon 25 km, 20 annees minimum par mois), station et distance affichees. Valeurs
 algeriennes deja verifiees conservees. Pays sans station fiable : saisie manuelle des 12 valeurs.
 Module : bloc <script id="cities31-module"> (+144 Ko ; surcharge crCityChange et cpCity ; 78 blocs).
 Textes mis a jour (accueil, aide, note imprimable) ; compteur Sections 28 -> 26.
 Mise a jour : node add_cities31.js dist\index.html (le catalogue est inclus dans l'installateur).
 ETAPE 31b : Israel retire du catalogue ; compteurs mis a jour. Mise a jour : node add_cities31b.js dist\index.html
 (add_cities31.js corrige integre deja ce retrait pour une installation neuve).
 Sources du catalogue : cities_data.json produit par node build_cities.js.

ETAPE 32 : TRAITEMENT D'AIR - complements (guide Word) : type de flux simple/double (simple flux : pas de
 recuperation), pompe a chaleur reversible rooftop (COP = COP nominal x (1+0,025(T-7)), borne 0,4-1,5, min 1 ;
 degivrage NON modelise), humidification adiabatique (enthalpie constante, rendement requis, alerte hygiene
 salle propre), filtres G4-F9 (100/120/140/180/210/240 Pa indicatifs), silencieux (perte de charge SEULE,
 acoustique non calculee), free-cooling modulant (air neuf min a 100 %, enthalpie ou temperature, 8760 h).
 Defauts inchanges (resultats identiques). Module <script id="airtreat-module"> remplace en place (78 blocs).
 Mise a jour : node add_airtreat32.js dist\index.html puis node add_aide32.js dist\index.html
 ETAPE 32b : note annuelle - free-cooling indique 'desactive (salle pharmaceutique / point de rosee / sans recyclage)' au lieu de 0 h ;
 reserve ajoutee : rechauffage d'ete compte avec le COP de la PAC (en realite recuperation condenseur) -> chaud annuel optimiste.
 Test Alger TMYx (confort) : free-cooling 5 337 h, -22 %. Mise a jour : node add_airtreat32b.js dist\index.html

ETAPE 33 : MESSAGES INTEGRES - 17 alert() et 7 confirm() du navigateur remplaces par des messages/confirmations
 integres (module <script id="dialogs33-module">, 79 blocs ; alert surchargee globalement ; confirm remplace dans
 cpGen, cpReset, pyReset, htReset, elReset, mcReset, pjImport). Echap = annuler. Aucun prompt() reel (faux positif :
 deferredPrompt.prompt() du bouton d'installation PWA). Mise a jour : node add_dialogs33.js dist\index.html
 ETAPE 34 (securite, 28/10/2026) : AUCUNE modification du code, verifications seulement.
 - check_rls.js (visiteur non connecte) : projects et profiles refuses (401). BON.
 - test_rls2.js (2 comptes de test, supprimes ensuite) : 10 controles sur 10 reussis (isolation des lignes, pas de
   lecture/modification/suppression/usurpation, pas de profils etrangers, pas d'auto-promotion admin, statut propre
   non modifiable). Tables couvertes : projects, profiles (a retester si une table est ajoutee).
 - api/ocr.js : connexion Supabase requise + statut approved/admin, origine thermosys-v3*.vercel.app, 40 demandes
   par 10 min et par utilisateur (compteur en memoire, indicatif), image max 8 Mo. Cle Gemini en forfait GRATUIT :
   pas de facture possible (a revoir si une carte bancaire est liee).
   (28/11 : modele OCR = gemini-3.5-flash-lite via la variable Vercel GEMINI_MODEL ; politique de confidentialite a faire revoir par l'avocat si l'offre payante est utilisee.)
 (28/11 : page ACCUEIL > MES PROJETS (COMPTE) : liste, ouverture, suppression a 2 clics, export JSON des devis, reseaux et favoris ; commits c3364c7 et eb34a64 ; AIDE bloc 30 ; tests projets_compte (25) et aide_projets (8). Reste a faire : test d'isolation avec un 2e compte ; enregistrement dans le compte pour CHAMBRE FROIDE, ESTIMATION HORAIRE, CYCLE FRIGORIFIQUE.)
 (28/11 : test d'isolation entre 2 comptes REUSSI pour Mes projets (chaque compte ne voit que ses devis, dans les deux sens). Ecrans de bienvenue et de connexion : selecteur FR/EN/ES + mention 'trilingue' (commit 1985ec9, test ecran_langues 8 OK). Rappel : la fenetre privee demarre en francais, langue par defaut. Bluetooth/OBD : toujours masques ; iOS ne les permet pas dans Safari (Bluefy ou application native a tester plus tard, adaptateurs BLE seulement).)
 (28/11 soir : Mes projets affiche client et heure (1419aa1) ; projet complet enregistrable dans le compte depuis PROJET > Enregistrer dans mon compte, liste Projets complets dans Mes projets, isolation verifiee (3556d00) ; lien Mot de passe oublie sur la connexion (e10d4c5), e-mail de reinitialisation recu sur l'adresse du proprietaire. A VERIFIER : envoi des e-mails Supabase vers des adresses exterieures (sinon SMTP dedie) avec un compte alias +test1. A FAIRE : ESTIMATION HORAIRE dans PROJET ; supprimer les 4 devis et le projet de test ; module OCR-IA : les resultats ne sont pas traduits selon la langue (a verifier et corriger).)
 (29/11 : ESTIMATION HORAIRE incluse dans les projets complets (47bd2a9) : reglages + meteo EPW compressee (gzip, environ 130 Ko par projet) enregistres dans le fichier et dans le compte, recalcul automatique a l'ouverture de la page, note de calcul dans le PDF combine ; verifie en ligne (Madrid : 8351 / 4026 kWh avant et apres reouverture). Test hourly_projet (11 OK). Donnees de test supprimees du compte principal (3 projets Test Cloud) ; RESTE : 4 devis de test du 2e compte. Documents CNERIB recus (description de la maison prototype, articles) : cas de validation possible ; attente reponse CNERIB (surface 90 ou 65 m2, fenetres nord/est, renouvellement d'air, mesures). A FAIRE ensuite : audit FR/EN/ES de tous les modules et resultats, traduction des resultats OCR-IA, test d'envoi des e-mails Supabase (alias Gmail +test1).)
 (30/11 : TRADUCTION FR/EN/ES COMPLETE (865e883) : module lang-audit-fix en fin de dist/index.html (page DESENFUMAGE, listes, pays/villes, PDF RE2020/SCOP/TEWI/devis/reseau/LOTO, notes imprimables, dates par langue, accents LOTO en FR), test tests/traduction_audit_regression.js. OCR en 3 langues : prompts Gemini ES, nettoyage de la reponse (bloc code, phrase d'introduction, Etiqueta/Valor), messages serveur FR/EN/ES, page OCR (63ff2ff, fcdcece, bb99fab ; tests ocr_langue_regression, ocr_langue_v2_regression, ocr_langue_v3_regression). AIDE bloc 3 + voix RAPPORT OCR en 3 langues (7b1542c, test aide_ocr_langue_regression). api/ocr.js = dist/api/ocr.js (identiques). Les 7 codes d'affichage des regulateurs restent tels que les appareils les affichent. Documents : manuel 3.6, annexe ONDA 30/11. Navigateur : apres un deploiement du client, actualiser deux fois (copie PWA).)
 - A NOTER : l'inscription est OUVERTE (tout nouveau compte est 'approved' automatiquement, approved_at vide).
   A revoir au lancement de l'offre payante. Mention a prevoir dans la politique de confidentialite : forfait
   gratuit Gemini = images possiblement utilisees par Google pour ameliorer ses services.

ETAPE 35 : DESENFUMAGE - audit des 3 modes (IT 246, EN 12101, NFPA 92). Formules du panache libre CORRECTES (debit
 massique 0,071 Qc^1/3 z^5/3 + 0,0018 Qc, hauteur de flamme 0,166 Qc^0,4, zone flamme 0,032 Qc^0,6 z, T, rho = 353/T).
 CORRECTIONS : (1) panache de paroi et de coin etaient calcules A L'ENVERS (debit superieur au panache libre : 31,3
 contre 22,1 kg/s pour Q = 5 MW, z = 5 m) ; methode des images : paroi = 1/2 x panache libre de 2Qc, coin = 1/4 x
 panache libre de 4Qc (resultats 16,2 et 12,3 kg/s) ; (2) panache de balcon : W et H sont maintenant SAISIS
 (avant : W = racine(S), H = hauteur du local), formule 0,36 (Q W^2)^1/3 (zb + 0,25 H), zb = z - H ; (3) libelle :
 la puissance saisie est la puissance TOTALE (70 % convectif applique ensuite). A CONFIRMER dans les textes en
 vigueur : fraction convective 70 %, formule du balcon (Q total ou convectif), regles IT 246 / DTR C3-41 (N, K, Cd).
 Module : bloc <script id="desen35-module"> (80 blocs). Mise a jour : node add_desen35.js dist\index.html

ETAPE 36 : VANNES - audit. Kv = Q racine(rho / (10 dP)) (Q m3/h, dP kPa, rho kg/m3) CORRECT ; autorite
 a = dPv / (dPv + dPreseau) CORRECTE. CORRECTIONS : (1) calcKvs : marge forfaitaire +30 % supprimee (un
 surdimensionnement degrade l'autorite) ; affichage du Kvs normalise superieur (serie R5), de la dP pleine ouverture
 et du rappel a >= 0,3 (0,5 recommande) ; (2) onglet PICV : "Conforme EN 215" retire (EN 215 = robinets thermostatiques
 de radiateurs, ne definit pas l'autorite), "PICV obligatoire RE2020" -> "recommande (equilibrage hydraulique)",
 "COP chute de 20-30 %" -> "le COP peut se degrader", "RT2025" retire des titres de l'onglet (cette appellation
 n'existe pas ; reste a nettoyer ailleurs dans l'application : autres occurrences, a verifier). Catalogue de vannes (Kvs, DN, PN)
 = donnees constructeur NON verifiables ici. Module : bloc <script id="vannes36-module"> (81 blocs).
 Mise a jour : node add_vannes36.js dist\index.html
 ETAPE 37 : VANNES - "RT2025" retire du titre, du sous-titre et du bouton PICV du module (le correctif de l'etape 36 ne
 couvrait que l'onglet Diagnostic). Bloc <script id="vannes37-module"> (82 blocs). Mise a jour : node add_vannes37.js dist\index.html
 ETAPE 38 : FLUIDES - audit. (1) colonne "T crit." contenait en fait les temperatures d'ebullition : corrigee (R32 78,1 C ;
 R134a 101,1 C ; R290 96,7 C ; R717 132,4 C ; R744 31,0 C) + colonne "T eb. 1 atm" ajoutee ; Pcrit des corps purs deja exactes ;
 (2) melanges (R410A, R407C, R404A, R454B, R448A) recalcules avec CoolProp, marques "~" (R454B reprenait les valeurs du R32) ;
 (3) statuts F-Gas et onglet F-Gas 2025 reecrits d'apres l'annexe IV du reglement UE 2024/573 (dates 2025 a 2035, 2050) :
 anciennes dates fausses retirees (R22 "2025", "2032 R32 seul autorise", "quotas -85 %", "R134a interdit neuf 2022") ;
 source = deux sites de synthese concordants, texte EUR-Lex NON consulte -> A CONFIRMER sur le texte officiel ;
 (4) huiles : Suniso 3GS = huile minerale naphtenique ISO 32 (pas alkylbenzene, pas pour les HFC) ; "SHR 46 BITZER" retire
 (inexistant au catalogue BITZER) ; colonne "T max" retiree (non verifiable) ; (5) GWP = valeurs AR4 (note ajoutee).
 Non verifie : compatibilites huile/fluide exactes (voir fiche du constructeur). Bloc <script id="fluides38-module"> (83 blocs).
 Mise a jour : node add_fluides38.js dist\index.html
 ETAPE 39 : CODES DEFAUT - audit partiel (845 codes, 37 marques). Entrees FAUSSES corrigees : Daikin A5, C9 (sonde air de
 reprise), L3 (echauffement coffret electrique, et non phase manquante) ; Mitsubishi E3/E4 (telecommande), P4 (sonde de condensats),
 U1/U2/U3 (haute pression, T refoulement, sonde refoulement : pas des defauts d'alimentation) ; LG CH03, CH04, CH05, CH06, CH07,
 CH10 (ventilateur interieur bloque), CH21 (DC peak/IPM), CH53, CH67 (ventilateur exterieur bloque) ; Panasonic H15, H16, H33, H38,
 F11, F17, F90. Sources : liste LG officielle (lg.com), listes Daikin/Mitsubishi de pickhvac.com (recoupees avec le manuel de
 service connu) ; Panasonic corrige d'apres les connaissances du manuel de service, NON recoupe en ligne. Bandeau de prudence
 ajoute sur la page. NON VERIFIE : toutes les autres marques (dont Condor, 72 codes, a faire verifier par M. Mouissat avec les
 manuels d'usine) et les series numeriques. Bloc <script id="codes39-module"> (84 blocs). Mise a jour : node add_codes39.js dist\index.html
 ETAPE 40 : CONVERTISSEUR - controle complet des 24 champs (temperature, puissance, pression, debit, electrique, dimensions) :
 TOUTES les conversions etaient exactes (1 kW = 3,412 kBTU/h ; 1 TR = 3,517 kW = 12 kBTU/h ; 1 HP = 745,7 W ; 1 bar = 14,5038 PSI ;
 GPM = gallon US). Ecart mineur corrige : facteurs de debit GPM/CFM rendus exacts (3,785411784 L ; 0,028316846592 m3).
 Point faible corrige : la section ELECTRIQUE supposait un cos phi de 0,85 sans le dire ; champ "cos phi" ajoute (defaut 0,85,
 valeur invalide ignoree) + notes de definition des unites sous les panneaux (cos phi, HP mecanique, TR, GPM/CFM, PSI rel/abs).
 Intensite = puissance / (racine(3) x 400 V x cos phi) en triphase, puissance / (230 V x cos phi) en monophase, sans rendement.
 Bloc <script id="convert40-module"> (85 blocs). Mise a jour : node add_convert40.js dist\index.html
 ETAPE 41 : LOTO (consignation) - audit du contenu technique. CORRECTIONS : (1) etape D4 : "L1-N, L2-N, L3-N (380-415 V)" etait faux
 (phase-neutre = 230 V) -> tensions entre phases 400 V +/-10 % et phase-neutre 230 V +/-10 % ; (2) VAT : "multimetre CAT III 1000 V
 (ex. Fluke 115)" faux (le Fluke 115 est CAT III 600 V) -> verificateur d'absence de tension (EN 61243-3) ou multimetre de
 categorie adaptee, test de l'appareil AVANT et APRES, mesure aussi entre phases ; (3) EPI froid : "gants EN ISO 11612" (chaleur/
 flamme) -> gants contre le froid EN 511 ; (4) "Minimum legal < 0,1 bar" et "duree de validite max 8 h" (non fondes) -> formules
 neutres (procedure du constructeur EN 378-4 ; duree fixee par le permis de travail) ; (5) essai d'etancheite : azote sec,
 jamais d'oxygene ni d'air comprime ; tirage au vide : valeur du constructeur (250 a 500 micron Hg typiquement) ; (6) fluides
 inflammables A2L/A3 (R32, R290) : consigne d'ignition/ventilation ajoutee a la recuperation ; (7) decharge variateur : delai
 indique sur l'appareil (5 a 15 min) ; (8) numeros de paragraphes de normes non verifiables retires (EN 60204-1 5.3.3/5.3.4,
 ISO 14118 5.2/5.3/6/7, NF C18-510 B.5) ; references EN 50110-1 / NF C18-510 ajoutees pour VAT, MALT/CC et deconsignation.
 NON VERIFIE : millesime "EN 378:2021" (utilise dans toute l'application, a verifier), texte integral de NF C18-510 (norme payante).
 La procedure est une AIDE : elle ne remplace pas les procedures de l'exploitant ni l'habilitation electrique du personnel.
 Bloc <script id="loto41-module"> (86 blocs). Mise a jour : node add_loto41.js dist\index.html
 ETAPE 42 : MAINTENANCE - audit des 7 listes de controle (split, VRF, chiller, rooftop, PAC, CTA, mise en service).
 CORRECTIONS : (1) "filtres EU4" (classe de l'ancienne EN 779, retiree) -> "G4 / ISO Coarse ou classe prevue" ; (2) CTA "remplacer
 filtres si dP>100 Pa" (seuil unique faux) -> perte de charge finale du fabricant (souvent 150-250 Pa en G4, 300-450 Pa en F7-F9) ;
 (3) "serpentin condenseur HP eau" (risque de coucher les ailettes) -> eau basse pression, sans plier les ailettes, hors tension ;
 (4) pressions seules -> pression + surchauffe + sous-refroidissement ; charge : pas d'appoint sans recherche de fuite ; mise en
 service : charge pesee puis surchauffe/sous-refroidissement ; (5) test d'etancheite : inscription au registre de l'equipement ;
 AJOUTS : section SECURITE (consignation LOTO + VAT) en tete des 6 listes de maintenance ; essai azote sec + tirage au vide en mise
 en service ; protection antigel (glycol, controleur de debit) sur chiller et PAC. DEFAUT CORRIGE : apres un changement de langue,
 le menu "Systeme" perdait l'option "Mise en service" (fonction de langue reconstruisant 6 systemes sur 7) - option restauree.
 Les listes sont des modeles generiques : les intervalles et valeurs limites du constructeur priment. Les textes de la liste
 restent sans accents dans les anciennes lignes (donnees d'origine). Bloc <script id="maint42-module"> (87 blocs).
 Mise a jour : node add_maint42.js dist\index.html
 ETAPE 43 : RE2020 - audit du module (9 onglets). CORRECTIONS : (1) seuils Ic construction 2025-2027 : collectif 490 -> 650,
 enseignement 560 -> 770 (maison 530 et bureaux 810 exacts), + paliers 2028 (475/580/710/680) et 2031 (415/490/600/590) ;
 Cep,nr moyen maison 55 / collectif 70 / bureaux 75 / enseignement 65 (63 secondaire) ; (2) colonnes "COP min PAC" et "SCOP min H1"
 et lignes "SCOP >= 4,0 / 3,8" retirees : la RE2020 ne fixe aucun SCOP/COP minimum ; "GWP < 750" retire (pas de limite de PRG dans
 la RE2020, voir F-Gas 2024/573) ; (3) type "Sante / Hopital" : pas de seuil moyen publie -> pas de verdict ; (4) "Verifier RE2020"
 et "Rapport audit" recalcules sur Ic et Cep,nr seulement (SCOP et GWP en information) ; (5) CALCULATEUR DEBIT CARRIER faux d'un
 facteur 3,6 : Q(m3/h) = P x 3,6 / (4,186 x dT) (100 kW, dT 5 K = 17,2 m3/h, et non 4,78) ; (6) CCN : terminaison 120 ohm selon la
 position physique sur le bus, pas selon l'adresse ; (7) test IPM/IGBT : diodes hautes (U/V/W vers P) et basses (N vers U/V/W),
 sens inverse en OL ; seuils UV/OT/PFC renvoyes a la fiche du module ; (8) normes : EN 15232 -> EN ISO 52120-1, ISO 10816 ->
 ISO 20816-3, "EN 14336:2019" et "EN 378:2021" sans millesime ; (9) listes d'audit reformulees (F-Gas, terre, variateur, Fernox).
 Fiches Carrier / CCN / IPM : bandeau "indicatif, a confirmer avec la notice du constructeur" (alarmes, points CCN, sondes NTC,
 pressostat non verifiables). Seuils RE2020 = valeurs moyennes (le seuil reel du projet est module). Bloc <script id="re2020-43-module">
 (88 blocs). Mise a jour : node add_re2020_43.js dist\index.html
 ETAPE 44 : NORMES - audit des 29 fiches. CORRECTIONS : editions (EN 14825:2023 -> 2022 ; EN 378-3 -> A1:2021 ; EN 378-4 -> A1:2019 ;
 ISO 14118:2000 -> EN ISO 14118:2018 ; EN 12263:1998 sans A1:2018 ; NF C 15-100 sans millesime) ; EN 15232-1 -> EN ISO 52120-1:2022 ;
 EN 1037 signalee remplacee ; "NF EN 15623:2020" (inexistante, niveaux P1-P4 inventes) -> EN 13306:2017 ; F-Gas 517/2014 signale abroge,
 2024/573 avec echeances annexe IV (source : sites secondaires + EUR-Lex pour l'entree en vigueur 11/03/2024 ; A CONFIRMER sur EUR-Lex) ;
 machines 2006/42/CE -> reglement 2023/1230 (20/01/2027) ; ErP 2016/2281 reformule (206/2012 et 813/2013 pour les petits appareils) ;
 RE2020 : seuils etape 43. AFFIRMATIONS RETIREES : zones climatiques A-D (EN 14825 : moyen/froid/chaud), etiquette 2015/1095 (reference
 professionnelle), recuperation obligatoire >80 g, tarage HP 90 % PS, "8 etapes obligatoires" ISO 14118, ISO 9001 "certifie par les
 fabricants", GTB classe B >1000 m2 (EPBD : 70 kW en 2029), DTR C3-4 hors sujet, SONAHESS. LIBELLES sans valeur reglementaire simplifies :
 "RE2020 S.2025", "RE2020 Seuil 2025" (barre d'etat, pied de page, bouton d'accueil), "F-Gas 2025" (pastille et onglet FLUIDES),
 "EN 378:2021" -> "EN 378" (partout, y compris LOTO). Codes de normes traduits en anglais. Bloc <script id="normes-44-module"> (89 blocs).
 Mise a jour : node add_normes44.js dist\index.html
 RESTE A TRAITER : mentions "RT2025" (identifiant de page, commentaire), textes "RE2020 Seuil 2025" des fiches du CATALOGUE (a traiter dans
 l'audit Catalogue), audits Catalogue et Devis, codes defaut Condor (72) a comparer aux manuels d'usine, confirmation F-Gas sur EUR-Lex,
 villes (Nigeria, Irak, Afghanistan, Yemen).
 ETAPE 45 (27/10/2026) - CATALOGUE (audit) : 70 produits sur 80 avaient, dans le resume "Specifications techniques", des valeurs qui
 contredisaient le tableau "Donnees etendues" (poids, niveau sonore, dimensions, fluide/charge, EER/COP/SCOP, T° ambiante...). 227 lignes
 contradictoires du resume sont retirees (le detail est conserve). Allegations retirees : "RE2020 Seuil 2025 compatible", "MaPrimeRenov",
 etiquette RE2020 ; classes de filtre EU4/EN 779 converties en G4 (ISO Coarse)/M5/F7. Chaque fiche produit affiche un bandeau FR/EN
 "Donnees indicatives - a confirmer avec la fiche technique officielle du constructeur". Bloc <script id="catalogue-45-module"> (90 blocs).
 Mise a jour : node add_catalogue45.js dist\index.html
 RESTE A TRAITER (Catalogue) : valeurs des 12 produits Condor (co01-co12) a verifier avec les fiches techniques d'usine ; mentions
 "Fabrique en Algerie / IANOR / MCRE / SAV 48 wilayas" a confirmer ; donnees des autres marques a verifier avec les catalogues officiels.
 ETAPE 46 (28/10/2026) - DEVIS (audit) : (1) montants arrondis a l'entier pour toutes les devises : faux pour EUR/USD... (centimes) et
 KWD/BHD/OMR (3 decimales) ; decimales selon la devise (0 : DA, JPY, KRW ; 3 : KWD, BHD, OMR ; 2 : autres), arrondis coherents
 (HT, remise, TVA, TTC) a l'ecran et dans le PDF ; format de nombre FR/EN, espace avant le symbole (89,50 EUR). (2) remise et TVA bornees
 0-100, quantite >= 1, prix >= 0. (3) PDF : un devis de plus de ~25 lignes etait tronque (une seule page) -> PDF multi-pages, coupures
 entre les lignes. (4) nom du client/projet/site/reference echappes dans le PDF ; date affichee jj/mm/aaaa en FR.
 Bloc <script id="devis-46-module"> (91 blocs). Mise a jour : node add_devis46.js dist\index.html
 ETAPE 47 (29/10/2026) - SCOP / ENERGIE (audit). (1) TARIFS ALGERIE FAUX : "5,25 DA/kWh - tranche 0-125 kWh" ; le tarif CREG (decision
 D/22-15/CD, tarif 54 M, HT) est 1,78 / 4,18 / 4,81 / 5,48 DA/kWh ; defaut = tranche 3 (4,81). Prix du gaz de la rentabilite PAC/chaudiere : 2,2
 DA/kWh etait 6 fois trop eleve ; CREG 0,4025 DA/thermie (tranche 3) = 0,35 DA/kWh. (2) SCOP : le facteur de climat etait INVERSE (climat froid =
 SCOP plus eleve : 0,83 a Dubai, 0,99 a Reykjavik) ; corrige : facteur = 1 - 0,10 x (HDD-2900)/1000 (borne 0,80-1,25), estimation +-15 %,
 champ optionnel "SCOP fiche (EN 14825)" ajoute. (3) classe energetique : plus de classe a 55 C (calculee avec le SCOP a 35 C) ; classe a 35 C seule.
 (4) ROI PAC/gaz : un gain annuel negatif donnait "investissement rentable" ; corrige (message, devise du pays, prix du gaz et couts d'installation a
 saisir hors Algerie). (5) entrees controlees (COP 1,5-8, capacite > 0, EER 1-12, heures 1-8760). Bloc <script id="scop-47-module"> (92 blocs).
 Mise a jour : node add_scop47.js dist\index.html
 RESTE A TRAITER (SCOP) : facteurs CO2 (Algerie 0,587 et France 0,084 kg/kWh) a sourcer ; tarifs de ~190 pays a verifier (une soixantaine sont
 une moyenne internationale 0,15 USD) ; methode des bins EN 14825 complete a envisager.
 ETAPE 48 (29/10/2026) - RESEAUX HVAC (audit, 1re partie). VERIFIE JUSTE : debit/diametre (Q = P/(4186 dT)), pertes de charge (Swamee-Jain, 64/Re),
 collecteur, acoustique (Lp = Lw - 20 log r - 11 ou - 8), point de rosee (recalcule independamment : 6,3 mm), diametre equivalent des gaines
 rectangulaires, proprietes des 5 fluides frigorigenes (comparees a CoolProp : masses volumiques de vapeur, viscosites et pentes de saturation
 exactes ; chaleur massique utile et masse volumique liquide correspondent a un liquide sous-refroidi de 5 a 8 K). CORRIGE : (1) SEPARATEUR : le
 "volume min (temps de sejour >= 3 s)" etait faux (60 L = 10,8 s a 20 m3/h) ; maintenant volume reel du corps (diametre x 3 diametres) et temps de
 sejour, DN normalises ; (2) GAINES : la plage de vitesse etait testee sur la vitesse saisie, pas sur la vitesse reelle avec le diametre
 normalise ; (3) PERTES DE CHARGE : regime 2300-4000 etiquete "laminaire" -> "transitoire" ; hypotheses affichees (acier lisse, 20 C, sans singularites) ;
 (4) DEBIT / SEPARATEUR / COLLECTEUR : DN normalises (le collecteur arrondissait par 25 mm), au-dela de DN1000 message ; (5) frigo : sous-refroidissement
 indique ; (6) point de rosee : rappel de la marge de securite. Bloc <script id="hydraulique-48-module"> (93 blocs).
 Mise a jour : node add_hydraulique48.js dist\index.html
 RESTE A TRAITER (RESEAUX HVAC) : Refnet (distribution Daikin/..), Calcul reseau (cloud, SVG), Guide de prereglage (deja audite etape 36), tubes ACR
 hors dimensions (DN > 104,78 mm), singularites dans les pertes de charge.
 ETAPE 49 (30/10/2026) - RESEAUX HVAC (audit, fin) : REFNET : tables par marque avec sources documentees dans l'outil ; seuils Daikin (VRV IV) et
 Mitsubishi (City Multi Y) conformes a ma connaissance, autres marques non verifiables sans les documents constructeur (avertissement deja
 affiche) -> AUCUNE modification. CALCUL RESEAU : chemin critique (somme maximale racine-feuille) verifie par recalcul independant (A+C+D = 182 725 Pa,
 HMT 18,63 m, +10 % = 20,49 m) ; corrections : (1) HMT calculee avec la masse volumique du fluide (elle utilisait 1000 kg/m3 pour tous) ; (2) hypotheses
 affichees (K coude 0,9 / te 1,0 / vanne 0,2, 20 C, reseau a saisir aller ET retour, equipements exclus). Bloc <script id="reseau-49-module">
 (94 blocs). Mise a jour : node add_reseau49.js dist\index.html
 ETAPE 50 (30/10/2026) - CHARGE (audit) : estimation rapide de charge frigorifique. Agregation et air neuf verifies (justes). Corrections : apports
 solaires recalibres (50/150/250/400 W par m2 de vitrage, ancien 0/30/60/90 : sous-estimation) ; champ "Equipements + eclairage" ; latent des
 personnes (55 W) ajoute ; ratio W/m2 affiche avec alerte si anormalement bas en climat chaud ; hypotheses affichees (vitrage 15 %, +/-30 %).
 Exemple 100 m2 : 7,33 kW (73 W/m2) au lieu de ~3,9 kW (39 W/m2). Bloc <script id="charge-50-module"> (95 blocs). Mise a jour : node add_charge50.js dist\index.html
 RESTE A TRAITER : vitrage 15 % fixe (a rendre saisissable), bilan complet = CHARGE PRO.
 ETAPE 51 (30/10/2026) - CHARGE PRO et CHAUFFAGE (audit, AUCUNE modification de code) : CHARGE PRO : moteur testes par cas physiques (paroi en regime
 permanent, conservation de l'energie des gains internes, air neuf sensible et latent = valeurs theoriques a 0,5 %, ciel clair ~815 W/m2 direct a midi en juillet
 a 36,7 N, profil horaire ASHRAE) -> justes. CHAUFFAGE (EN 12831 simplifiee) : transmission, ponts thermiques, sol EN ISO 13370 (f_g1 1,45), infiltration
 2.V.n50.e.eps, rho.cp 0,34, ventilation double flux recalcules a la main -> justes. Pas d'installateur, pas de nouveau bloc (95).
 RESTE A TRAITER : temperatures de base et annexe nationale a verifier par pays (deja signale dans l'outil).
 ETAPE 52 (30/10/2026) - PSYCHRO, ELECTRICITE, MECATRONIQUE (audit, AUCUNE modification de code) : PSYCHRO : proprietes de l'air humide comparees a CoolProp
 sur 28 etats (-10 a 45 C, 10 a 80 % HR) : ecart max W 0,56 %, h 0,63 kJ/kg, v 0,07 %, point de rosee 0,015 K, temp. humide 0,024 K ; bilan chaleur/eau des procedes
 correct. ELECTRICITE : tables IEC 60364-5-52 (PVC cuivre/alu) verifiees, chute de tension, court-circuit (k), Isc mini TN (UTE C 15-105), PE et neutre corrects ;
 isolant XLPE derive des tables PVC (rapport 1,22, prudent, deja signale). MECATRONIQUE : Pt100 IEC 60751, zones ISO 10816-3, NAMUR NE43, lois des ventilateurs,
 vibrations (deplacement/acceleration -> vitesse efficace) corrects. Pas d'installateur, pas de nouveau bloc (95).
 RESTE A TRAITER : couples de servomoteurs de volets (valeurs guides, a confirmer avec le constructeur), XLPE a remplacer par la table B.52.5 si disponible.
 ETAPE 53 (30/10/2026) - ACCUEIL (audit) : compteurs verifies (80 equipements, 50 constructeurs du lecteur de codes, 29 normes, 28 sections) ; phrase inexacte
 corrigee : "toutes vos donnees sont traitees localement / aucune connexion internet permanente" -> les calculs sont locaux ; seules la connexion au compte
 (Supabase) et l'OCR (image envoyee a un service d'IA) utilisent internet ; renvoi a la politique de confidentialite (FR/EN). Remplacement de texte dans la page,
 pas de nouveau bloc (95). Mise a jour : node add_accueil53.js dist\index.html
 RESTE A TRAITER : modules OBD, Bluetooth, OCR, Historique, Aide, Contact ; codes defauts (72 Condor et autres marques).
 ETAPE 54 (30/10/2026) - CODES DEFAUTS (audit partiel) : base de 845 codes, 37 marques, 72 Condor. Gree : H3, H4, H5, H7 (split) contredisaient la plateforme Gree
 utilisee dans les entrees Condor (pressostats au lieu de surcharge compresseur / IPM / decrochage) -> corriges ; liste des marques revues (note orange) : Daikin,
 Mitsubishi, LG, Panasonic, Gree (en partie). Modification du bloc <script id="codes39-module"> (95 blocs). Mise a jour : node add_codes54.js dist\index.html
 A CONFIRMER PAR NADIR (Condor) : les mentions "technologie Hisense partenaire depuis 2022", "OEM TICA confirme", "plateforme Gree" des 72 entrees Condor ; codes marques
 "non confirme" (P0, P1, P2, P5). RESTE A TRAITER : Midea, Hisense, Samsung, Toshiba, Hitachi, Carrier, Trane... a verifier avec les manuels de service.
 ETAPE 55 (30/10/2026) - AIDE et CONTACT (audit) : Contact conforme (adresse e-mail, site). Aide : 5 affirmations inexactes corrigees (FR/EN) : "38 normes actives" -> 29 ;
 "80 equipements de 50 constructeurs" -> 38 constructeurs dans le catalogue ; "F-Gas 517/2014 revision 2024" -> reglement (UE) 2024/573 ; "codes defaut sources et verifies
 contre la documentation constructeur officielle" (faux) -> base indicative sur 37 marques, a confirmer avec le manuel de service ; "calcul des deperditions" (module CHARGE)
 -> renvoi au module CHAUFFAGE. Remplacement de texte dans la page, pas de nouveau bloc (95). Mise a jour : node add_aide55.js dist\index.html
 RESTE A TRAITER : OBD, Bluetooth, OCR, Historique (modules d'accompagnement) ; codes defaut des autres marques ; "Gemini 2.5 Flash" a confirmer cote serveur (API_PROXY).
 ETAPE 56 (30/10/2026) - AUDIT DES MODULES D'ACCOMPAGNEMENT + PAGE VALIDATION. OBD et Bluetooth : pages masquees (materiel requis), rien a corriger ; OCR et
 Historique : conformes (mention "WEBP" de la zone de depot absente de l'aide : mineur). NOUVEAU : onglet VALIDATION (page pg-validation, bloc <script id="validation-56-module">,
 96 blocs) : 26 cas de reference rejoues a chaque ouverture sur les moteurs PSY, HEAT, ELEC, MECH, CLE ; sources independantes : CoolProp 8.0, IEC 60751, IEC 60364-5-52/-5-54,
 ISO 2533, calculs manuels EN 12831 ; tolerance et ecart affiches, ligne rouge si ecart, bilingue. Fonction window.valResults() (essais automatisables).
 Mise a jour : node add_validation56.js dist\index.html (verify_js_syntax : 96 blocs).
 PROCHAINE ETAPE : notes de calcul (hypotheses, formules, normes, limites, version) par module ; puis ouverture internationale (ASHRAE, unites imperiales partout, langues).
 RESTE A TRAITER : ajouter des cas de reference pour les modules DOM (CHARGE rapide, RESEAUX, SCOP, FLUIDES, CHAMBRE FROIDE, TRAITEMENT D'AIR).
 ETAPE 57 (30/10/2026) - VALIDATION (correction anglais) : en EN, les rubriques CHAUFFAGE / ELECTRICITE / MECATRONIQUE, les sources (Calcul manuel, Formule, Lineaire...),
 l'unite "mm/s eff." et la ligne de version restaient en francais -> traduits (HEATING, ELECTRICAL, MECHATRONICS, Manual calculation, rms, step 56). Le bloc
 validation-56-module est remplace (96 blocs). Mise a jour : node add_validation57.js dist\index.html
 ETAPE 58 (30/10/2026) - NOTES DE CALCUL : bouton "Note de calcul" ajoute sous le resultat de 16 calculateurs rapides qui n'avaient pas de note : CHARGE (rapide, air neuf),
 FLUIDES (TEWI), SCOP (SCOP, cout, ROI), VANNES (Kvs), RESEAUX (debit, pertes de charge, pompe, vase, separateur, collecteur, gaines, frigorifique), DESENFUMAGE. La note
 s'ouvre dans une fenetre imprimable/PDF : projet, client, site, auteur (onglet PROJET), date, version ; 1 donnees d'entree (libelles et valeurs lus a l'ecran) ; 2 resultats ;
 3 methode et formules ; 4 normes et references ; 5 limites et hypotheses ; avertissement de pre-dimensionnement. Bilingue FR/EN. Bloc <script id="notes-58-module"> (97 blocs).
 Mise a jour : node add_notes58.js dist\index.html (verify_js_syntax : 97 blocs).
 DEJA AVEC NOTE : CHARGE PRO, PSYCHRO, CHAUFFAGE, ELECTRICITE, MECATRONIQUE, CHAMBRE FROIDE, TRAITEMENT D'AIR, DEVIS, LOTO, MAINTENANCE, RESEAU RAMIFIE, PROJET (PDF combine).
 RESTE A TRAITER : inclure ces nouvelles notes dans le PDF combine du module PROJET ; notes pour RE2020, repartiteur Refnet, point de rosee / isolation.
 PROCHAINE ETAPE : ouverture internationale (referentiel ASHRAE 90.1/62.1/15, unites imperiales partout, langues es/ar/pt).
 ETAPE 59 (30/10/2026) - OUVERTURE INTERNATIONALE (1/3) : NORMES. 21 references americaines et internationales ajoutees a la page NORMES (29 -> 50) : ASHRAE 62.1, 55, 169, 52.2 ;
 NFPA 70 (NEC), 90A, 92 ; UL 60335-2-40 ; AHRI 210/240 (SEER2/HSPF2), 550/590 ; ISO 817, 7730, 14644-1, 16890-1, 20816-3 ; IEC 60751 ; EN 16798-1, 12831-1, 12828 ;
 AIM Act (USA, reduction HFC de 85 % en 2036, base 2011-2013) ; Amendement de Kigali (calendrier par groupe de pays, a verifier pays par pays). Editions des normes
 americaines a confirmer selon la juridiction. Compteur de l'Accueil et de l'Aide passes a 50. Bloc <script id="normes-59-module"> (98 blocs). Mise a jour : node add_normes59.js dist\index.html
 (verify_js_syntax : 98 blocs).
 ETAPE 60 (30/10/2026) - OUVERTURE INTERNATIONALE (2/3) : AIM ACT dans FLUIDES. Nouveau panneau "AIM ACT (USA)" sous le F-Gas (onglet F-GAS de la page FLUIDES), FR/EN :
 calendrier de reduction des HFC (90 % 2022-2023, 60 % 2024-2028, 30 % 2029-2033, 20 % 2034-2035, 15 % des 2036, base 2011-2013, GWP AR4), regle EPA des transitions
 technologiques (splits/PAC residentiels et petit commercial : GWP < 700, fabrication 2025 / installation 2026 ; VRF : 2026 / 2027), verificateur rapide de fluide (R410A,
 R32, R454B, R290, R134a, R407C, R404A, R1234yf), rappel reparation des fuites (seuil ~15 lb). Indicatif hors USA ; echeances a confirmer sur les textes EPA.
 ETAPE 60 (suite) - CORRECTIFS ANGLAIS : menu du haut (ACCUEIL, CATALOGUE, DEVIS, JOURNAL, FLUIDES, VANNES, RESEAUX, NORMES, CHAUFFAGE, ELECTRICITE,
 MECATRONIQUE, PROJET, AIDE...) traduit en mode EN et restaure en FR ; libelles de formulaire (CHAUFFAGE, MECATRONIQUE) rebascules apres redessin ; etiquettes des normes
 et titres FR en EN ; 124 causes de codes de defaut traduites ; compteur 29 -> 50 dans le journal ; quelques libelles (placeholder, free-cooling, orientation Sud).
 Blocs <script id="aim-60-module"> et <script id="i18n-60-module"> (100 blocs). Mise a jour : node add_aim60.js dist\index.html (verify_js_syntax : 100 blocs).
 ETAPE 61 (30/10/2026) - CHAUFFAGE : les noms de pieces par defaut (Sejour/salon, Chambre, Salle de bains...) suivent la langue (FR/EN), y compris l'exemple;
 un nom saisi par l'utilisateur n'est jamais modifie. Pas de nouveau bloc (100 blocs). Mise a jour : node add_heat61.js dist\index.html.
 ETAPE 62 (30/10/2026) - OUVERTURE INTERNATIONALE (3/3, partie 1) : UNITES IMPERIALES dans FLUIDES et CHARGE (bouton SI / Imperial, calculs inchanges en SI).
 CHARGE : champs de saisie avec conversion (ft2, ft, Btu/h, degF), resultats en Btu/h (valeur dupliquee du calcul retiree en imperial), air neuf en CFM.
 FLUIDES : capacite (Btu/h et TR), charge (lb), tableau des refrigerants avec T crit. et T eb. en degF et P crit. en psia. Les masses de CO2eq du TEWI restent en kg/t (usage international).
 Correctif : boucle de rafraichissement infinie du tableau des refrigerants (ancienne etape 38, ~1500 mises a jour/s) supprimee; en-tete 'Use' en anglais.
 Bloc <script id="units-62-module"> (101 blocs). Mise a jour : node add_units62.js dist\index.html (verify_js_syntax : 101 blocs).
 ETAPE 63 (30/10/2026) - FLUIDES (correctif de l'etape 62) : le tableau des refrigerants ne defile plus en interne en imperial (premiere ligne R410A cachee sous l'en-tete),
 valeurs converties sur une seule ligne ; l'onglet F-GAS n'est plus converti en imperial (ses textes etaient reecrits en continu). Pas de nouveau bloc (101 blocs). Mise a jour : node add_units63.js dist\index.html.
 ETAPE 64 (30/10/2026) - OUVERTURE INTERNATIONALE (3/3, partie 2) : UNITES IMPERIALES dans RESEAUX (bouton SI / Imperial, calculs inchanges en SI).
 Conversions propres a l'hydraulique : debits d'eau en gpm (m3/h x 4,403 ; L/s x 15,85), vitesses en ft/s, pertes de charge en psi et psi/ft, HMT en ft.wg,
 volumes en gal, Kv -> Cv (x 1,156), DN -> NPS, puissances de pompe en hp; air des gaines en CFM / fpm / in.wg; delta de temperature x 1,8 (sans decalage de 32).
 Bulles de conversion a cote des champs de saisie et resultats de tous les onglets (debit, pertes de charge, pompe, vase, separateur, collecteur, prereglage,
 gaines, tuyauterie frigo, calcul reseau, acoustique, point de rosee). Bloc <script id="units-64-module"> (102 blocs).
 Mise a jour : node add_units64.js dist\index.html (verify_js_syntax : 102 blocs).
 ETAPE 65 (30/10/2026) - OUVERTURE INTERNATIONALE (3/3, partie 3) : UNITES IMPERIALES dans SCOP/COP et VANNES (bouton SI / Imperial, calculs inchanges en SI).
 SCOP/COP : capacite en Btu/h et TR, COP -> EER en Btu/Wh (COP x 3,412), ligne d'equivalents US sous le resultat (EER, SCOP en Btu/Wh, capacite, T_ext_base en degF).
 Precision affichee : conversion d'unites uniquement, ce n'est pas un SEER2 / HSPF2 certifie (AHRI 210/240 utilise d'autres conditions d'essai).
 VANNES : Kvs -> Cv (x 1,156) sur les cartes, fiches de vannes et calculateur Kvs/deltaP (gpm, psi, lb/ft3); DN -> NPS, PN -> psi, degC -> degF, kg -> lb;
 couples des actionneurs en lbf.in (Nm x 8,851). Correctif : doublon 'Nm Nm' des actionneurs.
 Correctif : boucle de rafraichissement cachee du module d'unites (bulles recreees en continu sur les pages masquees en imperial) supprimee.
 Bloc <script id="units-65-module"> (103 blocs). Mise a jour : node add_units65.js dist\index.html (verify_js_syntax : 103 blocs).
 ETAPE 66 (30/10/2026) - OUVERTURE INTERNATIONALE (referentiel de calcul, partie 1) : AIR NEUF selectionnable Europe / ASHRAE 62.1.
 Selecteur 'Referentiel' dans le panneau AIR NEUF (memorise dans le navigateur : thermosys_ref_v1). Mode Europe : calcul inchange (EN 16798-1).
 Mode ASHRAE 62.1 : procedure de debit de ventilation Vbz = Rp x Pz + Ra x Az (Rp en L/s par personne, Ra en L/s par m2, Ez = 1,0), champ 'Surface du local',
 8 types de locaux (bureaux 2,5+0,3 ; commerce 3,8+0,6 ; residentiel 2,5+0,3 ; restaurant 3,8+0,9 ; reunion 2,5+0,3 ; hopital 5,0+0,6 ; hotel 2,5+0,3 ; sport 10+0,9).
 Valeurs Rp/Ra a confirmer sur le texte officiel ASHRAE 62.1 (indique dans le resultat). Charges sensible/latente recalculees sur le debit ASHRAE; CFM en imperial.
 Aucune autre formule modifiee (pas de selecteur de facade). Bloc <script id="ref-66-module"> (104 blocs). Mise a jour : node add_ref66.js dist\index.html (verify_js_syntax : 104 blocs).
 ETAPE 66b (30/10/2026) - correctif : le resultat AIR NEUF est recalcule quand on change de langue (il restait en francais). Bloc ref-66-module mis a jour (104 blocs). node add_ref66b.js dist\index.html.
 ETAPE 67 (30/10/2026) - LANGUES (1/n) : ESPAGNOL, moteur de traduction a 3 langues + lot 1.
 Le bouton globe fait defiler FR > EN > ES (choix memorise : thermosys_lang3). En ES le noyau reste en anglais (langue pivot) et une couche de traduction
 (window.I18N3, bloc <script id="lang-i18n3-module">) remplace les textes anglais par l'espagnol, y compris apres chaque redessin, et restaure l'anglais/le francais a la sortie.
 Dictionnaires dans des blocs de donnees <script id="lang-es-data-N"> : lot 1 = en-tete, menu, pied de page, accueil, DEVIS, REGISTRE, OBD, OCR, BLUETOOTH, CONV., PROJET, CONTACT, MAINT.
 Les modules non encore traduits restent en anglais en ES. Lots suivants : un lot par groupe de modules (FLUIDES, SCOP, RESEAUX, VANNES, CHARGE, CHAUFFAGE...), puis portugais et arabe (droite a gauche).
 Correctif d'accompagnement : les notes du convertisseur ne sont plus rebasculees en anglais. Blocs : 106. Mise a jour : node add_lang67.js dist\index.html (verify_js_syntax : 106 blocs).
 ETAPE 68 (31/10/2026) - LANGUES (2/n) : ESPAGNOL, lot 2 = FLUIDES (refrigerants, huiles, F-Gas, AIM Act, TEWI), SCOP/COP (pays, villes), RESEAUX (tous les onglets),
 VANNES (cartes, actionneurs), CHARGE (zones climatiques, air neuf, agregation), PSYCHRO. Bloc de donnees <script id="lang-es-data-2"> (environ 800 textes).
 Moteur ameliore (lang-i18n3-module) : traduction par segments ('Marque — Type — 5 Nm'), suffixes entre parentheses ('Algerie (0.587)'), fonction window.I18N3.x(texte) pour les modules qui reecrivent eux-memes leurs textes.
 Correctifs d'accompagnement : le module FLUIDES ne reecrit plus son tableau en boucle en espagnol (L() et put() adaptes). Les resultats de calcul generes (messages avec chiffres) restent en anglais en ES : lots suivants.
 Blocs : 107. Mise a jour : node add_lang68.js dist\index.html (verify_js_syntax : 107 blocs).
 ETAPE 68b (31/10/2026) - CORRECTIF ESPAGNOL (moteur : traduction immediate, boutons 'Export PDF' / 'Note de calcul' ecrivant directement l'espagnol).
 Installe puis ESPAGNOL DESACTIVE (voir ci-dessous) : l'instabilite constatee chez l'utilisateur venait d'une boucle (voir 68c), pas du clignotement seul.
 ETAPE 68c (01/11/2026) - CAUSE DE L'INSTABILITE ESPAGNOLE (identifiee, correctif PRET mais NON INSTALLE : add_lang68c.js).
 Le module i18n-60 (trLeaf, sweepMenu) remettait en anglais les textes espagnols (ex. OCR-IA <-> OCR-AI, 800+ ecritures en 4 s), le moteur les retraduisait : boucle.
 Correctif : trLeaf/sweepMenu passent par I18N3.x() quand l'espagnol est actif (reduction de 1744 a 82 ecritures en 4 s, plus aucune boucle sur 20 modules testes).
 A installer AVANT de reactiver l'espagnol : node add_lang68c.js dist\index.html (idempotent).
 ESPAGNOL DESACTIVE TEMPORAIREMENT (01/11/2026) : add_lang_off.js remplace ORDER=['fr','en','es','pt','ar'] par ORDER=['fr','en'] dans le moteur (lang-i18n3-module).
 Les dictionnaires espagnols (lang-es-data-1 et -2) restent dans le fichier, inactifs. Pour reactiver : remettre ORDER=['fr','en','es'] (decision : seulement FR/EN/ES, ni arabe ni portugais).
 Correctifs de demarrage (01/11/2026) : add_toast_off.js supprime le message 'Thermosys v3 pret / ready - N equipements / items' ;
 add_lang_quiet.js supprime les messages 'Langue : ...' repetes au rechargement (bascules automatiques de fix-lang-init) ; la confirmation au clic sur le globe est conservee.
 Blocs : 107. Commits : 4d3b6cb (68b), 946fc35 (espagnol desactive), 2523f4d (toast), db46627 (messages de langue).
 ETAPE 69 (01/11/2026) - TEXTES FRANCAIS RESTANTS EN MODE ANGLAIS (add_enfix69.js, puis add_enfix69b.js).
 Messages 'Langue : ...' au changement de langue supprimes (add_toast_lang_off.js, bloc toast-lang-off, commit 206dd66).
 Blocs en-fix-data-1 (dictionnaire FR->EN), en-fix-module (moteur ENFIX : actif seulement si lang=en et espagnol inactif ; dictionnaire exact, segments ' - ', plages '2 a 5' -> '2 to 5', regles de mots, libelles doubles 'FR / EN' coupes seulement dans DESENFUMAGE, CHARGE, AIDE, CONTACT),
 fileinput-module (bouton 'Choisir un fichier / Aucun fichier choisi' traduit : Choose file / No file chosen ; FR/EN/ES). Correctif FLUIDES : put() ne reecrit plus le tableau quand ENFIX l'a modifie.
 Corriges : QUOTE (Marque...), SCOP/COP (Cost result, SCOP result, Enter the data and calculate), VALVES Kvs (Kvs result), CHARGE PRO / HEATING / TRAITEMENT D'AIR (boutons fichier), DESENFUMAGE, huile POE.
 Etape 69b (add_enfix69b.js, bloc en-fix-data-2) : 'Resultat SCOP', 'Verification RE2020', 'Alkylbenzene AB', phrase des heures de CHARGE PRO. Cause : ancienne routine du module SCOP (scop-results-trad2) non fiable.
 Blocs : 112. Commits : 206dd66, baf6515 (69), 3a1e02c (69b). Valide par l'utilisateur sur le site le 01/11/2026.
 RESTE EN FRANCAIS EN MODE ANGLAIS (volontaire ou a traiter) : noms de villes accentues, references 'Arrete ...' (textes legaux), fiches detaillees VANNES (VALVES/ACTUATORS), CATALOGUE (descriptions), AIDE, causes des CODES erreur, quelques paragraphes DESENFUMAGE.
 ETAPE 69c (01/11/2026) - FICHES VANNES : add_enfix69c.js, bloc en-fix-data-3 (~280 textes : vannes et actionneurs, libelles, matieres, applications). Commit 89df4ce. 113 blocs.
 Donnee a corriger un jour (francais) : Danfoss AB-QM DN10, 'T° fluide max' ecrit '120°C min / -10°C max' (min/max inverses).
 ETAPE 69d - CATALOGUE : add_enfix69d.js, bloc en-fix-data-4 (~350 textes : sous-titres, noms, etiquettes, libelles et valeurs de fiches ; textes tronques a 30 caracteres + '...' traduits aussi ; plages '-5°C à 52°C' -> 'to'). Commit aa03a8c. 114 blocs.
 ETAPE 69e - AIDE : add_aide69e.js, bloc aide-lang-module. Chaque rubrique contenait le francais puis l'anglais en italique : une seule langue est maintenant affichee (classes ai-fr / ai-en, attribut data-ail sur <html>) ; titres 'FR / EN' coupes, noms de modules comme dans le menu. Commit 02b55ba. 115 blocs.
 ETAPE 69f - DESENFUMAGE : add_enfix69f.js, bloc en-fix-data-5 (libelles restants). Les references legales 'Arrete ...' et deux titres de normes en portugais/espagnol restent volontairement tels quels. Commit eba972d. 116 blocs.
 ETAPE 69g - CODES : add_codes69g.js (patch du module codes39 : causes de 28 entrees corrigees traduites, table FZ ; bloc en-fix-data-6 : types d'equipements). Les 845 codes avaient deja leurs textes anglais. Codes affiches en francais par certains appareils (Danfoss) conserves. Commit 9c595d2. 117 blocs.
 ETAPE 69h - MECATRONIQUE : add_mecha69h.js (patch du module mecha : exemples de code C++ / ST / pseudo-code generes en anglais, table CODE_EN, choix selon window.lang). Section 6 du module. Commit b229eda. 117 blocs (aucun bloc ajoute). Audit final des 30 modules en anglais fait le 01/11/2026 : plus de francais hors noms propres, references legales et codes affiches par les appareils.
 Note de test : toggleLang() appele par script laisse le libelle langLbl a 'FR' et l'ancien module costResult retraduit en francais ; avec le vrai clic sur le globe tout est correct.
 Installeurs 69b a 69g a ranger dans _archive apres installation. Pour tout nouveau texte francais en anglais : ajouter une entree au dictionnaire ENFIX (bloc en-fix-data-N) avec la cle = texte exact du noeud.
 RESTE EN FRANCAIS EN MODE ANGLAIS : noms de villes accentues, references 'Arrete ...', quelques autres modules non encore audites en profondeur (resultats dynamiques de calcul d'autres modules).
 PROCHAINE ETAPE : installer add_lang68c.js et reactiver l'espagnol (ORDER=['fr','en','es']), le tester chez l'utilisateur, puis traduire les modules espagnols restants.
 DEPLOIEMENT : toujours depuis le dossier dist (cd dist puis vercel --prod). Ne jamais lancer vercel --prod depuis files (envoie 237 Mo, depasse la limite de 100 Mo).
 Apres un 'vercel rollback', les nouveaux deploiements ne sont plus mis en ligne automatiquement : faire vercel ls puis vercel promote <adresse> (une fois suffit, ensuite c'est automatique).
 PROCHAINES ETAPES : installer add_lang68c.js, reactiver l'espagnol et le tester chez l'utilisateur ; puis espagnol lots 3 et suivants (CHAUFFAGE, ELEC, MECA, CHARGE PRO, CHAMBRE FROIDE, TRAITEMENT D'AIR, NORMES, CODES, AIDE...) et resultats de calcul. Langues retenues : FR, EN, ES uniquement (referentiel ASHRAE pour CHAUFFAGE/SCOP : non fait, tables a verifier).
 A FAIRE ENSUITE : amelioration de l'interface (resultats toujours visibles, hierarchie des chiffres, graphiques, PDF),
 puis paiement/TVA/CGV, nom de domaine, marque INAPI ; sauvegardes completes a la fin du projet.

 (30/11 : CATALOGUE : fiche cv02 (VDOF-Z 2802, reference introuvable) remplacee par Climaveneta TECS2-G05 (218-1313 kW, R513A, brochure 02-2019, valeurs par taille renvoyees a la fiche officielle) (1c0b6f5) ; fiches ci02 (CIAT CAIB-10000) et sy01 (Systemair TM 12000) retirees faute de source (c28c9b5) ; compteurs 78 equipements / 37 constructeurs partout, accueil compris (86f2b8e) ; hi02 (Hitachi) reste signalee "non confirmee" ; test : catalogue_cv02_tecs2, catalogue_retrait_ci02_sy01, accueil_compteurs)

 (04/12 : DOMAINE ET E-MAILS : nom de domaine www.thermosys.app (Namecheap, double authentification, renouvellement automatique) raccorde a Vercel (enregistrement A @ 216.198.79.1 et CNAME www ; thermosys.app redirige vers www) ; l'ancienne adresse thermosys-v3.vercel.app reste active en secours ; elle reste acceptee par api/ocr.js et par Mot de passe oublie (73405a5). Supabase : Site URL = https://www.thermosys.app, liste de redirection = les deux adresses. E-mails : service Resend (domaine thermosys.app verifie, region Irlande, cles DKIM / SPF / DMARC chez Namecheap, cle API limitee a l'envoi) branche sur Supabase en SMTP personnalise (smtp.resend.com, port 465, utilisateur resend, expediteur no-reply@thermosys.app) ; offre gratuite : 100 messages par jour, 3000 par mois. Modeles FR/EN/ES installes dans Supabase (Authentication > Emails > Templates) : Reset password, Confirm sign up, Change email address (fichiers 1_, 2_, 3_ ..._v2.html dans files). Confirm email ACTIVE dans Supabase (Authentication > Sign In / Providers) ; ecran Consultez votre boite mail apres l'inscription (b1ccf72, test inscription_confirmation_regression). Verifie par envois reels. Tests : anciens tests print_header et ocr_nom_modele mis a jour. ECHECS ANCIENS NON LIES (a traiter) : Siebel pomme, pdcMatOf, RESEAU_N (Repere introuvable), ocr_repetitions 1-3, lang is not defined (ocr_troncature), pdcInnerD (vannes). A FAIRE : mot de passe minimal 8 caracteres (application + reglage Supabase), AJOUTER Resend (envoi des e-mails) a la liste des prestataires de la politique de confidentialite (a faire relire par un juriste), fonction de changement d'adresse e-mail (modele pret), compte de confirmation a surveiller (limite Resend 100/jour). Documents : manuel 3.8, annexe ONDA du 4 decembre.)
 (04/12 (SUITE) : MOT DE PASSE, PAYS, MENU, AIDE : (1) mot de passe 8 caracteres minimum (application FR/EN/ES + reglage Supabase "Minimum password length" = 8) ; Resend (envoi d'e-mails, societe americaine, serveurs d'envoi en Irlande) ajoute a la liste des prestataires de la politique de confidentialite FR/EN/ES (a faire relire par un juriste) ; test mdp_min8_regression.js (7 mutations). (2) PROFIL PAYS : liste de pays dans la barre du haut (script country-profile) qui regle d'un coup scopCountry, costCountry, cr_country, cp_country, la devise (dvDevise) et le reseau electrique TEWI (16 pays seulement : DZ FR MA TN SA AE QA TR DE IT ES GB US CA CN JP) ; choix memorise sur l'appareil (cle thermosys_pays_v1) ; pays propose d'apres le FUSEAU HORAIRE uniquement (jamais d'apres la langue du navigateur : v2 corrige ce defaut) ; fuseau non reconnu = Algerie conservee ; saisies existantes jamais modifiees ; aucun module masque (IT 246 et DTR C3-41 servent aussi en Algerie) ; note RE2020 hors de France ; test profil_pays_regression.js (9 mutations). (3) MENU EN 4 POLES (script nav-poles) : THERMIQUE & AIR, RESEAUX & FLUIDES, DIAGNOSTIC & TERRAIN, GESTION & NORMES ; 27 modules classes ; Accueil, Aide, Contact en acces direct ; ordinateur = menu deroulant, telephone (largeur 700 px ou moins) = barre fixe en bas ; les boutons d'origine ne sont ni supprimes ni recrees (classe pm-o, clic par programme) ; ES/FR/EN ; test menu_poles_regression.js (10 mutations) ; verifie dans un navigateur de test (27 modules ouverts, ordinateur et telephone) et par l'utilisateur. (4) AIDE : panneau Navigation, pays et compte (script aide-nav-pays, texte FR/EN/ES pilote par la langue) ; test aide_navigation_regression.js (9 mutations). (5) VERIFICATION DES FACTEURS DU RESEAU ELECTRIQUE (TEWI) : l'application annonce deja 2 bases (AIE 2025 combustion pour 50 pays, Ember cycle de vie pour 22 pays) ; relevé publié : France RTE 2025 = 0,0196 kgCO2/kWh direct (0,0290 cycle de vie), ADEME Base Empreinte 2024 = 0,0519, Ember 2025 = 0,0414 (la valeur 0,041 de l'application est donc la valeur Ember) ; Allemagne UBA 2025 = 0,344 ; Etats-Unis EPA eGRID 2023 = 0,348 ; Algerie Ember 2024 = 0,633 (application : 0,500, source non retrouvee) ; tableaux AIE non consultables, valeurs Ember relevees sur un agregateur. A FAIRE : patch facteurs reseau (base unique ou base indiquee par ligne, references officielles ADEME/UBA/EPA, annee et source par pays, fichier Ember officiel) ; liste de pays trop etroite sur telephone (n'affiche que la premiere lettre) ; detection automatique etendue aux 72 pays de la liste TEWI ; manuel v3.9 et annexe ONDA a mettre a jour ; fonction de changement d'adresse e-mail ; limite Resend gratuite 100 e-mails par jour ; anciens tests en echec (10 lignes) ; Supabase Pro avant de vrais utilisateurs.)
 (04/12 (SUITE 2) : FACTEURS RESEAU, PERIMETRE PAR PAYS, LISTE DES PAYS : (1) CORRECTION DE L'ENTREE PRECEDENTE : l'Algerie (0,500) et la France (0,041) viennent du tableau AIE 2025 (CO2 de la combustion, reproduit par ABB), pas d'Ember, et sont donc sourcees ; la phrase "source non retrouvee" etait fausse. (2) FACTEURS RESEAU TEWI (commits 964f24b et 04953a6) : les 22 valeurs Ember (cycle de vie, derniere annee publiee 2022 a 2025) ont ete remplacees par celles du fichier officiel Ember (licence CC BY 4.0, publie le 21/04/2026, verifie le 04/12/2026) : Maroc 0,596 ; Tunisie 0,560 ; Libye 0,827 ; Koweit 0,635 ; Bahrein 0,902 ; Oman 0,544 ; Jordanie 0,530 ; Liban 0,390 ; Irak 0,683 ; Iran 0,660 ; Syrie 0,706 ; Yemen 0,592 ; Kenya 0,095 ; Ghana 0,469 ; Ethiopie 0,023 ; Tanzanie 0,345 ; Cameroun 0,226 ; Senegal 0,540 ; Cote d'Ivoire 0,405 ; Ukraine 0,250 (donnee 2022) ; Pakistan 0,347 ; Bangladesh 0,696. Les 50 valeurs AIE ne sont pas modifiees. Liste statique (16 pays) mise a jour (Maroc, Tunisie). Note de sources unique FR/EN/ES (l'ancienne note est masquee) : references nationales pour comparaison, non reprises dans la liste : France RTE 2025 = 0,0196 kgCO2/kWh direct et 0,0290 cycle de vie ; France ADEME 2024 = 0,0519 ; Allemagne UBA 2025 = 0,344 ; Etats-Unis EPA eGRID 2023 = 0,348 (CO2). Ecart mesure entre Ember et AIE : de -25 % a +40 % pour les 34 reseaux au-dessus de 0,2 kgCO2/kWh, plus grand en relatif pour les reseaux tres peu carbones (l'ancienne mention "jusqu'a 25 %" etait inexacte et a ete retiree). Tests tewi_grid_regression.js (74 mutations) et tewi_regression.js (345 verifications) adaptes ; anciennes copies *.old.txt et *.v1.old.txt. (3) PERIMETRE PAR PAYS (commit 7359548, script country-scope) : reponse a un audit externe (NEC, ACCA, OSHA, JIS, GB). Pour Etats-Unis, Canada, Japon, Chine et Inde, un bandeau d'information apparait sous le titre de 7 modules (Electricite, Chauffage, les deux modules de Charge, LOTO, Desenfumage, Fluides) : norme appliquee par le module, reference locale qui prevaut (NEC NFPA 70, ACCA Manual J et N, OSHA 29 CFR 1910.147, NFPA 92, EPA AIM Act ; CSA C22.1, F280, Z460 ; Denki Setsubi Gijutsu Kijun, JIS, SHASE, High Pressure Gas Safety Act ; GB 50054, GB 50736, GB 51251, GB/T 9237 ; BIS SP 30, NBC 2016, ECSBC 2024), reseau usuel (tension, frequence 50/60 Hz) dans le module Electricite, rappel de la charge latente en climat de mousson (Inde) ; aucun calcul n'est modifie ; la tension n'est PAS remplie automatiquement (le calcul reste en IEC, sections en mm2 : une tension americaine donnerait un resultat d'apparence americaine mais faux). Decision : Thermosys ne devient pas un calculateur NEC, Manual J ou GB (normes payantes et protegees ; un permis americain exige souvent un logiciel approuve par l'ACCA). Test perimetre_pays_regression.js (9 mutations). (4) LISTE DES PAYS : lisible en theme sombre (options sur le fond du theme, contraste calcule superieur a 7, commit 53944c2, test pays_liste_contraste_regression.js, 6 mutations) et sur telephone (largeur 74 px, commit 8f04f6d, test pays_mobile_regression.js, 8 mutations) ; verifie par l'utilisateur. A FAIRE : detection automatique du pays etendue aux 72 pays (aujourd'hui 16) ; verifier la charge latente tropicale sur un cas reel (Mumbai, Singapour) avant toute promesse ; manuel et annexe ONDA a completer pour ces correctifs ; fonction de changement d'adresse e-mail ; limite Resend gratuite 100 e-mails par jour ; anciens tests en echec (10 lignes) ; Supabase Pro avant de vrais utilisateurs ; cle Gemini payante avec plafond Google Cloud et clause de confidentialite relue par un juriste ; CGU en espagnol ; archivage des anciens documents et installateurs ; sauvegarde complete a 5 emplacements en toute fin.)
 (04/12 (SUITE 3) : DETECTION DU PAYS, MONACO/MONGOLIE, CHARGE LATENTE : (1) DETECTION DU PAYS (commit b4a816f, script country-profile, test detection_pays_regression.js, 10 mutations) : la detection par fuseau horaire passe de 30 a environ 190 pays (table TZ generee depuis la base IANA zone.tab + anciens noms de fuseaux, dont Asia/Calcutta) ; le reseau electrique TEWI est pilote pour les 72 pays de la liste (avant : 16). Environ 25 fuseaux PARTAGES entre plusieurs pays sont volontairement exclus (Africa/Lagos, Africa/Nairobi, Africa/Johannesburg, Asia/Bangkok, Asia/Singapore, Europe/Warsaw, Europe/Budapest, Europe/Bucharest, Atlantic/Reykjavik, America/Bogota, etc.) : sous Windows, le fuseau "W. Central Africa" est declare Africa/Lagos pour l'Algerie, le Nigeria, le Cameroun et d'autres pays (l'ordinateur de l'auteur le declare ainsi) ; deviner le pays aurait propose par exemple le Nigeria avec la devise Naira a un utilisateur algerien. Pour ces pays (Nigeria, Afrique du Sud, Kenya, Pologne, Hongrie, Roumanie, Singapour, Thailande, Vietnam, Colombie, etc.), l'utilisateur choisit son pays dans la liste ; piste a etudier plus tard : lever l'ambiguite avec la region de la langue du navigateur, uniquement entre les pays du meme fuseau. (2) MONACO / MONGOLIE (meme commit, test monaco_mongolie_regression.js, 6 mutations) : les codes sont incoherents entre modules : le profil, le SCOP et le tarif electrique (scopCountry, countryElec) utilisent MN = Monaco et MN2 = Mongolie, alors que les modules climat (cr_country, cp_country) et la table meteo utilisent MC = Monaco et MN = Mongolie ; choisir Monaco envoyait le climat d'Oulan-Bator aux modules climat. Correction dans le profil : table de conversion CL = {MN:'MC', MN2:'MN'} (le profil envoie le code climat aux modules climat, le code du profil au SCOP et au cout) ; test profil_pays adapte (ancienne copie profil_pays_regression.old.txt). A FAIRE (etape dediee, avec test sur de vrais calculs) : harmoniser les codes a la racine (au moins 6 tables, dont du code obfusque) : Monaco = MC, Mongolie = MN partout ; la Mongolie n'a pas d'entree dans countryElec (pas de tarif). (3) CHARGE LATENTE TROPICALE (commit 070ecd2, script charge-latent-note, test charge_latente_regression.js, 7 mutations) : verification de la remarque d'un audit externe. CHARGE PRO calcule la charge latente heure par heure (air neuf, infiltration, occupants, equipements) : comparaison avec un calcul a la main dans 3 climats (33 C / 28 C humide, 32 / 27, 34 / 22 ; interieur 24 C et 50 %) = resultats identiques au watt pres. Le module CHARGE simplifie (fonction calcCharge, code obfusque) (CORRECTION 04/12 (SUITE 4) : l'affirmation ne calcule QUE la charge sensible etait FAUSSE ; le total du module CHARGE inclut deja la charge latente des occupants, 55 W par personne, via le wrapper audit29-module, et la recommandation s'appuie dessus ; seule la charge latente de l'AIR NEUF est exclue du total et de la recommandation, elle est calculee a part dans le cadre AIR NEUF ; note corrigee par charge_latente_v3, commit 3eee319) calcule la charge sensible et celle des occupants, sans la latente de l'air neuf : exemple air neuf 300 m3/h a 33 C et 28 C humide, interieur 24 C et 50 % : latent environ 3,1 kW contre 0,9 kW sensible (rapport 3,5 ; conditions illustratives, pas les valeurs officielles d'une ville). Calcul non modifie : bandeau d'avertissement FR/EN/ES en haut du module CHARGE (tous pays) qui annonce la limite et renvoie vers CHARGE PRO. FAIT (suite 5) : charge latente de l'air neuf ajoutee au module simplifie, voir ci-dessous ; comparer CHARGE PRO avec les conditions de calcul officielles ASHRAE de Mumbai et de Singapour. A FAIRE general : manuel et annexe ONDA a completer pour les correctifs du 04/12 (suite 2 et 3) ; fonction de changement d'adresse e-mail ; limite Resend gratuite 100 e-mails par jour ; anciens tests en echec (10 lignes) ; Supabase Pro avant de vrais utilisateurs ; cle Gemini payante avec plafond et clause de confidentialite relue par un juriste ; CGU en espagnol ; archivage des anciens documents et installateurs ; sauvegarde complete a 5 emplacements en toute fin.)
 (04/12 (SUITE 5) : MODULE CHARGE SIMPLIFIE, CHAMPS ET CHARGE LATENTE DE L'AIR NEUF (commits 8e06b38 et f4571a9, tests charge_calcul_regression.js 16 mutations, charge_latente_regression.js 11 mutations, charge_impression_regression.js 4 mutations) : (1) CORRECTION D'IDENTIFICATION : le calcul actif du module CHARGE simplifie est celui du script charge-50-module (il remplace window.calcCharge) ; le wrapper de la section 5 du script audit29-module, cite a tort en suite 4, n'est pas le calcul actif. (2) DEFAUT TROUVE : trois champs affiches (Surface vitree, Renouvellement air vol/h, Orientation) n'avaient aucun effet sur le resultat (le calcul utilisait 15 % de la surface, un renouvellement fixe par type de local : bureau 1,5 vol/h, commerce 2, industrie 2, logement 0,5, et ignorait l'orientation). (3) CORRECTION : surface vitree et renouvellement saisis sont maintenant lus (repli sur l'ancienne valeur si le champ est absent) ; champ Orientation retire de la page et du PDF (double emploi avec Ensoleillement) ; nouveau champ Humidite exterieure simultanee (vide par defaut) : renseigne, il ajoute la charge latente de l'air neuf au total et a la recommandation (debit = surface x hauteur x vol/h, le meme que le terme Renouvellement ; humidite interieure 50 % ; rho 1,2 ; hfg 2501 kJ/kg ; humidite absolue par Bolton, pression atmospherique du niveau de la mer) ; vide, le message invite a le renseigner et le resultat reste sans latente air neuf. L'humidite utilisee est affichee dans le resultat et le PDF. Traductions espagnoles et note affichee (charge-latent-note) mises a jour. (4) VERIFICATION : formule latente conforme a ASHRAE Fundamentals ch. 18 (Cl = 4840 en IP, 3010 en SI ; ecart de 0,3 % sur la constante SI du code) ; humidite absolue de Bolton comparee a Hyland-Wexler (ASHRAE ch. 1) : ecart de -0,08 % a +0,43 % sur la pression de vapeur entre 20 et 50 C, environ 1 % ou moins sur la charge latente (6 cas types) ; ASHRAE 62.1 bureau 2,5 L/s par personne + 0,3 L/s par m2 = environ 0,53 vol/h pour 4 personnes dans 100 m2, coherent avec le champ par defaut 0,5 (l'ancien calcul cache utilisait 1,5 vol/h, environ 2,8 fois la norme) ; occupants 75 W sensible + 55 W latent dans la fourchette des sources (ASHRAE exemple metrique 70/45 ; Engineering ToolBox 70/60 a 24 C). NON VERIFIE : constante SI exacte d'ASHRAE (equations non affichees par la source), tableau officiel de chaleur des occupants (colonnes illisibles), part de la latente de l'air neuf en climat chaud et humide, correction d'altitude (le calcul suppose le niveau de la mer ; la constante sensible 1,2 x 1006 est environ 2 % sous le 1,23 d'ASHRAE). (5) IMPRESSION : le cadre Resultats avait une hauteur maximale de 300 px avec defilement, qui coupait les dernieres lignes a l'impression et en PDF ; hauteur maximale supprimee. EFFET SUR LES RESULTATS : pour un bureau de 100 m2 avec 0,5 vol/h, le terme Renouvellement passe d'environ 1 494 W a environ 498 W (35 C exterieur, 24 C interieur) : les exemples chiffres du manuel et de l'annexe ONDA qui utilisent le module CHARGE doivent etre recalcules. LIMITE : l'humidite saisie doit etre l'humidite simultanee a la temperature maximale (pas l'humidite maximale) ; le cadre AIR NEUF garde son propre calcul (personnes x debit par personne, humidite par defaut 60 %). FAIT (suite 6) : comparaison CHARGE PRO / ASHRAE faite, voir ci-dessous ; nom de sauvegarde du test de la note (v1.old.txt reutilise par les patchs v1 a v3) a nettoyer.)
 (05/12 (SUITE 6) : COMPARAISON CHARGE PRO / ASHRAE (MUMBAI, SINGAPOUR-CHANGI) ET AVERTISSEMENTS CLIMAT HUMIDE (commit b4e3dfa, tests charge_climat_humide_regression.js 10 mutations, charge_latente_regression.js 12 mutations ; aucun calcul modifie) : (1) METHODE : pour chaque ville, conditions officielles ASHRAE (outil ashrae-meteo.info, avec 'Show all station' coche, PDF fournis) comparees aux conditions que CHARGE PRO deduit des fichiers TMYx (ASHRAE 2025) : Tmax = 0,4 % sec, humide simultane = moyenne de l'humidite dans +/- 0,6 K ; local d'essai de 20 m2, 4 personnes. (2) RESULTATS : Mumbai : ASHRAE point chaud 0,4 % = 36,0 C sec / 22,7 C humide (humidite environ 32 %), point d'enthalpie 0,4 % = 31,5 C, 90,2 kJ/kg (humidite environ 77 %) ; la puissance necessaire a ce point est environ 34 % au-dessus de celle du point chaud (28 % au point de deshumidification ; valeurs recalculees le 05/12 avec les valeurs officielles). Fichier TMYx Mumbai : 35,0 C / 27,1 C humide, puissance a installer environ 52 % au-dessus du point chaud ASHRAE officiel (autre ecart : amplitude journaliere deduite du fichier 12,1 K contre 5,0 K dans le tableau ASHRAE, pointe en avril au lieu de juillet). Singapour-Changi : fichier 33,0 C / 27,2 C humide contre ASHRAE officiel 33,2 C / 26,3 C, puissance environ 32 % au-dessus du point chaud ASHRAE (3 % au point de deshumidification, 7 % au point d'enthalpie). (3) CONCLUSION : la condition 'chaud 0,4 %' donne la charge SENSIBLE maximale, pas la latente maximale ; en climat chaud et humide la charge totale maximale se produit a une temperature plus basse et une humidite plus haute. ASHRAE Fundamentals ch. 14 : le bulbe sec 0,4 % sert au dimensionnement des equipements, l'enthalpie aux charges de ventilation et d'infiltration, le point de deshumidification a la maitrise de l'humidite, le concepteur choisit ; les applications a grand debit d'air neuf peuvent avoir leur maximum en conditions humides. (4) DECISION (expert) : ne pas changer les calculs ; ajouter des avertissements en FR/EN/ES : note CHARGE PRO en saisie manuelle (calculer aussi au point d'enthalpie et retenir le plus grand resultat), note CHARGE PRO quand un fichier meteo est actif (conditions deduites du fichier parfois tres differentes d'ASHRAE ; prudent pour la latente), phrase finale de la note du module CHARGE simplifie. (5) NON VERIFIE / LIMITES : pourquoi l'humidite simultanee TMYx est plus elevee que celle d'ASHRAE (periode de donnees, methode de calcul : non determine) ; CORRIGE le 05/12 (patch climat_humide v2, commit 405e67c) : les valeurs 36,1/22,3 (Mumbai) et 33,4/26,1 (Changi), d'abord citees comme ASHRAE dans la note du fichier, venaient du fichier .stat de TMYx ; elles ont ete remplacees par les valeurs officielles des PDF ASHRAE (36,0/22,7 et 33,2/26,3), pourcentages recalcules (34 %, 52 %, 32 %) ; la cause de l'ecart entre le .stat et le tableau officiel n'est pas determinee ; constantes SI exactes d'ASHRAE (1,23 / 3010), tableau officiel des occupants, correction d'altitude, part du latent en climat chaud et humide : toujours non verifies ; resultats valables pour le local d'essai, a ne pas generaliser. A FAIRE : mettre a jour le manuel (v3.11) et l'annexe ONDA (v4) avec les valeurs officielles ; reformuler le paragraphe 7.1 du manuel ('l'humidite a saisir est celle qui accompagne la temperature maximale') ; etudier une fonction a deux points de calcul dans CHARGE PRO ; nettoyer les sauvegardes charge_latente_regression.v1.old.txt.)
 (05/12 (SUITE 7) : REMARQUES RECUES ET REPONSES (aucun calcul modifie) : (1) MODELE A ZONE UNIQUE A TEMPERATURE UNIFORME (CHARGE / CHARGE PRO) : limite reconnue ; l'application fait du pre-dimensionnement piece par piece (agregation multi-pieces avec foisonnement dans CHARGE) et ne remplace pas une simulation dynamique pour un batiment tertiaire complexe. Reponse livree : note 'Domaine d'emploi' en FR/EN/ES en haut des pages CHARGE et CHARGE PRO (patch domaine_emploi_v1, commit 1e320e3, script zone-scope-note, test charge_domaine_emploi_regression.js 10 mutations). (2) RE2020 / DTR C3-41 : ce sont des reglementations de pays differents. RE2020 : une phrase d'information s'affiche deja hors de France (script country-profile). DESENFUMAGE : note sous les boutons de mode (Mode 1 = France IT 246 et Algerie DTR C3-41 ; Mode 2 = Europe EN 12101 ; Mode 3 = Etats-Unis NFPA 92 ; non cumulatifs ; reglementation locale prevaut) en FR/EN/ES (patch desenfumage_reglementations_v1, commit 8dc34bf, script dsf-scope-note, test desenfumage_reglementations_regression.js 11 mutations). NON VERIFIE : les coefficients du Mode 1 (renouvellements d'air par type de local) n'ont pas pu etre compares au texte de la DTR C3-41 (document non librement accessible) ; a comparer si le texte est obtenu. (3) BLUETOOTH BLE / OBD SUR IPHONE : a ma connaissance Safari et les navigateurs iPhone (meme moteur) ne permettent pas la connexion Bluetooth depuis une page web ; fonctionne sur Android (Chrome) et ordinateur (Chrome, Edge). CORRECTION (verifie dans le code le 05/12) : les modules OBD et Bluetooth sont retires de l'interface (boutons de menu caches, pages masquees, voir manuel) ; la remarque ne concerne que du code inactif, donc aucun message iPhone n'est necessaire tant que ces modules restent retires. A FAIRE (optionnel, faible priorite) : supprimer ce code inactif (la page OBD contient des resultats de demonstration simules, par exemple HP 28,5 bar) pour eviter toute mauvaise lecture par un relecteur externe ; ne reactiver que si une vraie connexion materielle est developpee et testee ; application native seulement si la demande reelle le justifie. (4) HEBERGEMENT HORS D'ALGERIE (Supabase Irlande, Vercel et Google Etats-Unis) : risque de conformite reel ; a ma connaissance la loi algerienne 18-07 encadre les transferts de donnees personnelles vers l'etranger (autorisation ANPDP selon le pays) ; je ne suis pas juriste. A FAIRE avant l'arrivee de vrais utilisateurs : collecter le minimum de donnees, consentement clair, lieu de stockage dans la politique de confidentialite, clause relue par un juriste (deja dans la liste). Etat au 05/12 : commits 1e320e3 et 8dc34bf deployes sur www.thermosys.app ; manuel v3.11 et annexe v4 livres ; verification en ligne FR/EN/ES faite par Nadir pour les notes de CHARGE, CHARGE PRO, domaine d'emploi et DESENFUMAGE.)
 (05/12 (SUITE 8) : (1) CHARGE PRO, SECOND POINT DE CALCUL (commit 48fe0db, deploye, verifie par Nadir avec PDF) : deux champs facultatifs sous le point 1 (temperature seche et temperature humide concomitante du point 2, par exemple le point d'enthalpie ASHRAE en climat chaud et humide) ; tableau comparatif ; puissance a installer retenue = plus grand des deux points (carte, note imprimable, FR/EN/ES). Sans second point : aucun changement. LIMITES : meme mois et meme ensoleillement pour les deux points ; le detail a l'heure de pointe et le graphique montrent le point 1 ; second point ignore si un fichier meteo (EPW) est actif ; humide limite a la seche. Test charge_second_point_regression.js (moteur reel, 18 mutations). (2) TRAITEMENT D'AIR, DEUX NOTES (commit f1bc165, deploye, verifie par Nadir en FR/EN/ES ; aucun calcul modifie ; test airtraitement_notes_regression.js, 10 mutations) : section 6, sous la ligne 'Perte de charge : silencieux, pieges a son (Pa)' : avertissement orange, seule la perte de charge est prise en compte, l'attenuation acoustique n'est pas calculee, verifier le bruit avec les donnees du constructeur ; section 9, sous 'COP du groupe froid / charge' : note grise de verification de la loi a capacite variable (comparee a 9 groupes froids de constructeurs : prudente d'environ 6 % ; comparee a une unite a deux etages Carrier 50VR-A36 : ecart de -7 % a +1 % ; NON VERIFIEE sous 25 % de charge ; energie annuelle = estimation de pre-dimensionnement, a ne pas utiliser seule pour une rentabilite). PRECISION : le module Traitement d'air ne calcule aucun retour sur investissement ; seul le module SCOP en calcule un (PAC contre chaudiere gaz, SCOP saisi par l'utilisateur) ; une fourchette sur le retour n'est donc pas necessaire dans Traitement d'air. (3) REMARQUES RECUES, 2e LOT : (a) loi a capacite variable : reponse = note ci-dessus ; (b) acoustique aeraulique absente : reponse = avertissement ci-dessus ; un calcul acoustique (attenuation des silencieux, bruit des ventilateurs et des reseaux) n'est PAS implemente ; A FAIRE seulement si la demande reelle le justifie, avec sources normalisees a verifier ; (c) caracteres speciaux : l'application remplace les signes < > et " par des signes visuellement proches pour se proteger de l'injection de code ; DECISION : conserver pour l'instant ; si des utilisateurs s'en plaignent, memoriser le texte exact et ne neutraliser qu'a l'affichage (non verifie, non fait). Etat au 05/12 : commits 48fe0db et f1bc165 deployes sur www.thermosys.app. RESTE A FAIRE (liste inchangee) : ecart d'humidite TMYx / ASHRAE a comprendre ; coefficients Mode 1 du desenfumage a comparer a la DTR C3-41 si le texte est obtenu ; constantes SI ASHRAE, correction d'altitude, tableau des occupants ; conformite des donnees (loi 18-07, ANPDP) avant de vrais utilisateurs ; sauvegarde complete 5 emplacements a la toute fin.)
 (05/12 (SUITE 9) : (1) ECART D'HUMIDITE TMYx / ASHRAE : EXPLIQUE (remplace 'cause non determinee' des suites 6 et 8, et corrige ma phrase 'les valeurs du .stat ne sont pas des tables officielles', trop forte). Les fichiers .stat et .ddy de TMYx affichent 'Displaying Design Conditions from 2025 ASHRAE Handbook Fundamentals Chapter 14' (periode 99-23) ; le site climate.onebuilding.org indique que tous les fichiers ont ete rafraichis en mars 2026 avec les conditions ASHRAE 2025 'quand elles existent'. Les PDF ASHRAE fournis par Nadir (et donc le manuel et l'application) sont l'edition 2021 (periode 94-19). L'ecart est donc un ECART D'EDITION, pas une erreur de methode : Mumbai 0,4 % sec/humide concomitant 36,0/22,7 (2021) contre 36,1/22,3 (2025) ; humide d'evaporation 28,0 contre 28,4 ; humidite de deshumidification 22,9 contre 23,3 g/kg ; la temperature de chauffage 99,6 % a bouge aussi (17,2 contre 18,1 C) ; Changi 33,2/26,3 contre 33,4/26,1. Sources : addendum a a ASHRAE 169-2021 (donnees 2025, periode 1999-2023, 12 424 stations contre 9 237), ASHRAE Journal (reechantillonnage tous les 4 ans, rechauffement), Weather Data Viewer FAQ (mise a jour tous les 4 ans), EnergyPlus (le convertisseur reprend les valeurs ASHRAE stockees si la station est reconnue), forums Unmet Hours et EnergyPlus (prendre les conditions de calcul dans les donnees ASHRAE, pas dans les pointes du fichier annuel). Methode ASHRAE (chapitre 14) : humidite absolue calculee a partir du point de rosee et de la pression standard a l'altitude de la station ; temperature humide et enthalpie calculees (psychrometrie), non mesurees ; humide concomitante = moyenne ; le concepteur choisit la condition et le niveau de probabilite ; enthalpie pour les charges d'air neuf et d'infiltration, point de rosee pour la deshumidification. Consequences : les valeurs du manuel et de l'application restent exactes car etiquetees ASHRAE 2021 ; les valeurs 2025 sont un peu plus humides en deshumidification, donc le choix du second point reste justifie. NON VERIFIE : la table officielle ASHRAE 2025 de Mumbai n'a pas ete lue (le site officiel a refuse l'adresse) ; les valeurs 2025 citees viennent des fichiers TMYx ; a controler en ouvrant la fiche WMO 430030 en edition 2025 sur le site ASHRAE des PDF. A FAIRE (optionnel) : phrase dans le manuel (les valeurs sont ASHRAE 2021, ASHRAE met a jour ses tables tous les 4 ans). (2) REMARQUES RECUES, 3e LOT : ELECTRICITE : limitee au schema TN (TT et IT non traites) et sans cables en parallele ; CHAMBRE FROIDE : pas de modelisation des cycles transcritiques (CO2 R744 pur) ; la mention de 1 237 villes est exacte. Verifie dans le code : le calcul du court-circuit minimal suppose un schema TN ; les cables en parallele ne sont pas traites (deja ecrit dans une note) ; R744 n'apparait que dans le selecteur du module des gaz fluores (GWP 1) et dans un tableau d'information, sans calcul de cycle. Reponse livree : notes de limites en haut des deux modules en FR/EN/ES (patch module_limites_v1, commit 937526e, script module-limits-note, test module_limites_regression.js 12 mutations ; deploye et verifie par Nadir en FR/EN/ES). Un cycle CO2 transcritique n'est PAS implemente : ce serait un module a part (tables de proprietes, validation) ; a faire seulement si la demande reelle le justifie. Etat au 05/12 : commit 937526e deploye sur www.thermosys.app. RESTE A FAIRE (liste inchangee) : coefficients Mode 1 du desenfumage a comparer a la DTR C3-41 si le texte est obtenu ; constantes SI ASHRAE (1,23 / 3010), correction d'altitude, tableau des occupants ; conformite des donnees (loi 18-07, ANPDP) avant de vrais utilisateurs ; sauvegarde complete 5 emplacements a la toute fin.)
 (05/12 (SUITE 10) : (1) FICHES ASHRAE 2025 LUES ET VERIFIEES (PDF fournis par Nadir depuis le site ASHRAE des conditions de calcul, onglet 2025, periode 1999-2023, qualite A, unites SI) : Mumbai (WMO 430030) et Singapore Changi (WMO 486980). Elles correspondent EXACTEMENT aux valeurs des fichiers .stat de TMYx. Mumbai 2025 : 0,4 % 36,1/22,3 ; 1 % 35,1/22,6 ; 2 % 34,3/23,1 ; humide d'evaporation 28,4 ; point de rosee 27,4, humidite 23,3 g/kg ; enthalpie 90,3 kJ/kg a 31,6 C. Changi 2025 : 33,4/26,1 ; humide 28,0 ; point de rosee 27,2, humidite 23,0 g/kg ; enthalpie 88,0 kJ/kg a 31,1 C. L'ecart TMYx / ASHRAE 2021 est donc bien un ecart d'edition (point clos). Mon outil ne peut pas lire le site ASHRAE (tableaux charges par JavaScript) : seul Nadir peut ouvrir les fiches. (2) VALEURS DE L'APPLICATION PASSEES DE 2021 A 2025 (patch ashrae_2025_v1, commit 0b4342a, deploye et verifie par Nadir en FR/EN/ES ; aucun calcul modifie ; test charge_climat_humide_regression.js mis a jour, ancien conserve en .v2.old.txt) : note de CHARGE PRO (Mumbai 36,1/22,3 ; enthalpie 31,6 C / 90,3 kJ/kg ; environ 38 % de puissance en plus), avertissement du fichier meteo (TMYx : +55 % Mumbai et +34 % Changi par rapport au point chaud ASHRAE 2025), note imprimable de CHARGE (77 % et 30 % d'humidite). Pourcentages recalcules avec le vrai moteur de CHARGE PRO (methode qui retrouve exactement les anciens chiffres 2021 : 34 %, 7 %, 3 %, 52 %, 32 %). Avec l'edition 2025 : point d'enthalpie +38 % (Mumbai, second point saisi avec WB 28,1) ou +37 % (point saisi seul, WB 28,13) ; Changi +8 % au point d'enthalpie et +5 % au point de deshumidification. Le chiffre 38 % est celui obtenu avec la fonction second point (celle que l'utilisateur emploie). (3) DOCUMENTS : manuel fonctionnel v3.12 et annexe technique v5 (5 decembre 2026) livres en Word et PDF : valeurs 2025, second point de calcul, notes du Traitement d'air (silencieux sans acoustique ; loi a capacite variable verifiee sur 9 groupes froids, prudente d'environ 6 %, unite a deux etages Carrier 50VR-A36 de -7 % a +1 %, non verifiee sous 25 % de charge), limites Electricite (TN seul, TT et IT non traites, pas de cables en parallele) et Chambre froide (pas de cycle transcritique CO2 R744 pur). Incoherence corrigee : le manuel disait 1 233 villes, l'application et l'annexe disent 1 237 ; harmonise a 1 237 d'apres l'application (non recompte dans les donnees). Nadir archive lui-meme l'ancien manuel v3.11 et l'ancienne annexe v4. Etat au 05/12 : commit 0b4342a deploye sur www.thermosys.app. RESTE A FAIRE (liste inchangee, sauf l'ecart TMYx/ASHRAE qui est clos) : coefficients Mode 1 du desenfumage a comparer a la DTR C3-41 si le texte est obtenu ; constantes SI ASHRAE (1,23 / 3010), correction d'altitude, tableau des occupants ; conformite des donnees (loi 18-07, ANPDP) avant de vrais utilisateurs ; sauvegarde complete 5 emplacements a la toute fin.)
 (05/12 (SUITE 11) : VERIFICATION DES CONSTANTES SI DE VENTILATION (1,23 / 3010) : AUCUN CHANGEMENT DE CODE. Moteur de CHARGE PRO : il n'utilise pas les constantes simplifiees ; air neuf et infiltration = debit massique x 1006 J/kg.K x ecart de temperature (sensible) et debit massique x 2 501 000 J/kg x ecart d'humidite absolue (latent) ; densite de l'air = P / (287,042 x T) avec la pression de l'altitude (formule normalisee de la pression selon l'altitude) et la temperature interieure ; humidite deduite de la temperature humide par les equations 33 et 35 d'ASHRAE. Comparaison avec les constantes simplifiees d'ASHRAE (SI : sensible 1,23 x Q en L/s x dT ; latent 3010 x Q en L/s x dW, en W) sur un exemple calcule : Mumbai, point d'enthalpie 31,6 C et 22,9 g/kg, interieur 24 C et 50 %, 150 m3/h, pression 101,19 kPa (densite 1,186) : moteur 378 W sensible + 1 680 W latent = 2 058 W ; constantes ASHRAE 390 W + 1 705 W = 2 095 W ; ecarts -3,0 % (sensible), -1,5 % (latent), -1,8 % (total ventilation), soit moins de 1 % sur la puissance a installer du local d'essai. Cause : densite reelle (1,186) au lieu de 1,2 et chaleur massique de l'air sec (le 1,23 correspond a 1,2 x la chaleur massique de l'air humide, environ 1,025) ; ecart prudent dans le mauvais sens (le moteur donne un peu moins) mais negligeable. La correction d'altitude est faite physiquement (la densite baisse avec la pression) ; le cadre AIR NEUF du module CHARGE simplifie suppose le niveau de la mer (limite deja ecrite dans le manuel). SOURCES : EngineeringToolbox (densite 1,202 kg/m3, chaleur massique 1,006 kJ/kg.K, chaleur latente 2494 - 2,2 t), forum Autodesk (3010 = 1,20 x 2500, sensible 1,23 ou 1210), forum Eng-Tips (densite 1,20, chaleur massique 1,005, 1,206). NON VERIFIE : le texte officiel du chapitre 18 d'ASHRAE Fundamentals (les pages ASHRAE refusent la lecture automatique) : l'origine exacte de 1,23 et 3010 est donc connue par des sources secondaires ; le tableau officiel des occupants d'ASHRAE reste non verifie (il faut le texte du chapitre 18). Note : mon message du 05/12 annoncait environ 2 % d'ecart en sensible ; le calcul exact donne 3,0 %. RESTE A FAIRE : coefficients Mode 1 du desenfumage a comparer a la DTR C3-41 si le texte est obtenu ; tableau des occupants ASHRAE (chapitre 18 a obtenir) ; conformite des donnees (loi 18-07, ANPDP) avant de vrais utilisateurs ; sauvegarde complete 5 emplacements a la toute fin.)
 (05/12 (SUITE 12) : (1) DESENFUMAGE, REFERENCE "DTR C3-41 (ALGERIE)" RETIREE (patch desenfumage_dtr_v1, commit 1b610a2, deploye, verifie par Nadir en FR/EN/ES ; test desenfumage_reglementations_regression.js, 14 mutations). Raison : aucune source officielle ne confirme ce document. Bon de commande officiel du CNERIB : seul DTR de ventilation = C 3.31 (ventilation naturelle des logements) ; recherches dans les theses et cours universitaires algeriens : seuls DTR C 3-2, C 3-4, C 3.31 cites ; aucun DTR de desenfumage trouve. Mode 1 = France (IT 246) ; la carte et la note disent pour l'Algerie : a confirmer aupres de la Protection civile et d'un bureau d'etudes agree ; liste de normes du PDF et liste de controle corrigees. Le manuel v3.12 et l'annexe v5 ne citent pas la DTR C3-41 : aucun changement dans les documents. (2) TEXTES ALGERIENS TROUVES (lus en ligne, aucun ne donne de methode de calcul du desenfumage) : loi 19-02 du 17/07/2019 (JORA 46) : art. 2 (toute etude/construction doit assurer la protection contre l'incendie), art. 5 (verifications periodiques des installations de detection, de DESENFUMAGE et de ventilation), art. 14, 16 et 17 (types d'etablissements, IGH, habitation : mesures fixees par voie reglementaire), art. 20 (la demande de permis de construire comprend une notice de securite etablie par un bureau d'etudes specialise), art. 22 (plans de prevention approuves par le wali apres avis de la Protection civile), art. 46 (la loi abroge l'ordonnance 76-04 mais ses textes d'application restent en vigueur jusqu'aux nouveaux textes) ; textes d'application encore en vigueur : decrets 76-34, 76-35 (IGH), 76-36 (ERP) du 20/02/1976 et arrete 007/DGPC/SDSR du 13/03/1977 (reglement de securite des ERP : contenu non lu). La loi 24-04 du 26/02/2024 (risques de catastrophes) ne traite pas du desenfumage. Aucun decret d'application posterieur a 2019 n'a ete trouve (non verifie sur le Journal officiel complet). La Protection civile ne repond pas aux demandes : pistes retenues : mail au CNERIB, bureau de controle technique, versions officielles du Journal officiel. (3) TABLEAU DES OCCUPANTS : sources lues : DTR C 3-4 (CNERIB 1998, Climatisation, tableau 5.3) : assis travail tres leger 63 W sensible / 69 W latent a 26 C, 71 / 60 a 24 C ; ASHRAE Fundamentals 2009 chapitre 18 tableau 1 (page SlideShare fournie par Nadir) : bureau 245 Btu/h sensible / 155 Btu/h latent soit environ 72 / 45 W, travail leger d'etabli 275 / 475 Btu/h soit environ 81 / 139 W ; EngineeringToolbox : bureau 63 / 54 W a 25,6 C. L'application utilise 75 / 55 W (bureau) et 90 / 140 W (atelier leger), modifiables : dans la fourchette, cote prudent pour le latent. NON VERIFIE : editions ASHRAE 2017 et 2025 non lues ; un telechargement propose depuis pdfcoffee.com a ete refuse (source non fiable, copie probablement illicite). Aucun changement de code. RESTE A FAIRE : coefficients Mode 1 du desenfumage a comparer au texte de l'IT 246 (texte francais accessible en ligne) puisque la DTR C3-41 n'est pas confirmee ; obtenir le texte algerien (CNERIB, bureau de controle) ; ASHRAE chapitre 18 edition recente (facultatif) ; conformite des donnees (loi 18-07, ANPDP) avant de vrais utilisateurs ; sauvegarde complete 5 emplacements a la toute fin.)
 (05/12 (SUITE 13) : DESENFUMAGE MODE 1 ALIGNE SUR L'IT 246 (patch desenfumage_it246_v1, commit a532809, deploye sur www.thermosys.app, verifie par Nadir : options a 12 vol/h, essai bureaux 100 m2 x 3 m = 5400 m3/h et amenee 3240 m3/h ; test desenfumage_it246_regression.js, 14 mutations, fonctions reelles). Constat : l'application utilisait 6 renouvellements/h (8 pour les magasins) et une amenee d'air de 50 % pour les locaux de type ERP, alors que l'IT 246 (annexe de l'arrete du 22/03/2004, §7.2.3) impose pour les locaux accessibles au public au moins 12 fois le volume du canton par heure, jamais moins de 1,5 m3/s par local, et que les amenees d'air mecaniques valent environ 0,6 fois le debit extrait (§4.6.1) : sous-dimensionnement possible jusqu'a la moitie. Corrige pour bureaux, ERP M/L/R/W et hopital : 12 vol/h, minimum 1,5 m3/s (5400 m3/h) par local, amenee 0,6, dans le calcul, la verification imprimable, la liste de controle et la note FR/EN/ES ; autres types inchanges (couloir, IGH, parking, industriel, atrium, escalier) avec une note 'a verifier'. SOURCES (concordantes) : texte officiel Legifrance (JORFARTI000001474775), brochure INRS TI ED 6061 (exemple hall 1500 m2 x 4,5 m = 81000 m3/h), guide France Air DCO desenfumage ERP, SiteSecurite IT 246 §7, resume Batiss. NON CONFIRME / NON MODIFIE : (a) plafond '3 m3/s par 100 m2' (certaines sources disent par 100 m3) : non applique, cote prudent ; (b) vitesse de gaine 8 m/s 'recommande IT 246' : introuvable dans les sources lues ; (c) ventilateurs 400 C / 2 h : l'IT 246 dit 400 C pendant 1 h (F400 90), l'application est plus severe ; (d) surface libre d'amenee d'air a 0,5 m/s attribuee a l'IT 246 : non confirmee ; (e) sens de la surface saisie : le calcul principal la traite comme celle d'un canton, la verification imprimable la divise par le nombre de cantons : a clarifier ; (f) couloirs (0,5 m3/s par unite de passage, plafond 8 m3/s), escaliers (mise en surpression 20 a 80 Pa), parkings, IGH, lieux de travail (Code du travail : 1 m3/s par 100 m2 + 20 %) : regles propres, non implementees ; (g) texte algerien du desenfumage toujours a obtenir (mail envoye au CNERIB le 05/12). Le texte officiel IT 246 n'a pas ete lu en entier : lecture de la page Legifrance de l'annexe et de sources concordantes. RESTE A FAIRE : points (a) a (g) ; reponse du CNERIB ; ASHRAE chapitre 18 edition recente (facultatif) ; corrections de la politique de confidentialite apres validation de l'avocat (stockage local, services tiers jsDelivr/cdnjs/qrserver ; point 3 donnees de tiers valide par l'avocat) ; test d'isolement entre deux comptes ; sauvegarde complete 5 emplacements a la toute fin.)
 (05/12 (SUITE 14) : BIBLIOTHEQUES ET QR CODE HEBERGES PAR THERMOSYS - PLUS AUCUN SERVICE TIERS (patch hebergement_local_v1, commits 371ecbb et 4166ecb, deploye sur www.thermosys.app, verifie par Nadir : connexion, PDF du bilan de charge, certificat avec QR code lu par telephone vers www.thermosys.app/?cert=..., journal reseau du navigateur sans cdnjs, jsdelivr ni qrserver ; test hebergement_local_regression.js, 13 mutations). Suppression de 3 services externes : Cloudflare cdnjs (jsPDF, html2canvas et qrcodejs), jsDelivr (supabase-js), api.qrserver.com (QR du certificat : l'adresse du certificat et l'adresse IP de l'utilisateur lui etaient transmises). Les bibliotheques sont copiees dans dist/vendor et declarees dans dist/vercel.json (builds) : jsPDF 2.5.1, html2canvas 1.4.1, supabase-js 2.120.0, qrcode-generator 2.0.4 (licences MIT, voir dist/vendor/LICENSES.txt) ; versions FIGEES : a revoir de temps en temps (correctifs de securite). Le QR code est genere dans la page (couleur 1A3A5A, correction d'erreur H, marge 2 modules). Les fichiers de vendor sont proteges contre la conversion des fins de ligne (.gitattributes : dist/vendor/* -text) car le test en controle l'empreinte SHA256. Controle fait : validation.html, sw.js et manifest.json ne contiennent aucune adresse cdnjs, jsdelivr, qrserver ni googleapis. Il reste des appels externes legitimes : Supabase (compte, projets), climate.onebuilding.org (donnees climatiques), service d'OCR par intelligence artificielle (image envoyee, deja indiquee a l'utilisateur). RESTE A FAIRE : reponse de l'avocat sur le point 2 (la fiche 'services tiers' a lui donner doit etre corrigee : ces trois services sont supprimes) puis mise a jour de la politique de confidentialite (ne plus citer Cloudflare, jsDelivr ni qrserver ; phrase sur le stockage local : thermosys_lang3, thermosys_es, thermosys_landing_seen, thermosys_journal_v4) ; nettoyage des fichiers parasites du dossier files (cd, certutil, curl, git, node, dist/git, dist/main) ; les autres points de la suite 13 restent valables.)
 (05/12 (SUITE 15) : POLITIQUE DE CONFIDENTIALITE ET REGISTRE DES TRAITEMENTS (patch politique_stockage_local_v1, commit 094e169, deploye sur www.thermosys.app, verifie par Nadir en FR/EN/ES ; test politique_stockage_local_regression.js, 12 mutations). L'avocat a donne son accord sur l'avis rendu (formule generale 'prestataires techniques' conservee, services supprimes non cites, aucune demarche pour le passe, phrase de stockage local suffisante). Ajout d'une ligne 'Stockage sur votre appareil' dans la liste des donnees collectees (FR/EN/ES) et date de mise a jour de la politique passee au 5 decembre 2026 (les conditions generales gardent le 9 octobre 2026). CORRECTION DE L'INVENTAIRE : le stockage local ne contient pas seulement 4 cles (langue, accueil, journal) mais aussi les preferences (pays, unites, referentiel) et les saisies de tous les modules de calcul (cles thermosys_*_v1 : air, chpro, cold, cycle, elec, heat, hourly, mecha, proj, psy, ref, units, pays, pjpend_) ainsi que le jeton de connexion cree par la bibliotheque du compte (comportement par defaut de supabase-js, non regle dans le code) ; aucun cookie, aucun sessionStorage, aucun indexedDB (verifie dans le code). Un test controle ces affirmations. Documents remis a l'avocat : fiche services tiers mise a jour (3 services supprimes) ; PROJET de registre des traitements version 2 (loi 25-11 : registre exige) avec les cases 'a verifier / completer' : durees de conservation chez Supabase, Vercel et Resend, adresse de contact, base juridique de chaque traitement (a fixer avec l'avocat). Avis rendu sur la loi 18-07 : texte complet non lu (resumes Gide et DLA Piper), notification des violations sous 5 jours a confirmer. Proposition de publication LinkedIn/TikTok FR/EN redigee et verifiee contre l'application (affirmations corrigees : pas de 'confidentialite totale', trois langues, 'aide a verifier' et non 'conformite'). RESTE A FAIRE : retour de l'avocat sur le registre ; compléter les durees de conservation (reglages Supabase/Vercel/Resend) ; test d'isolement entre deux comptes ; suppression de compte en libre-service ; nettoyage des fichiers parasites du dossier files ; reponse du CNERIB ; les autres points des suites 13 et 14 restent valables.)
 (05/12 (SUITE 16) : TEST D'ISOLEMENT ENTRE DEUX COMPTES REUSSI (fait par Nadir, en navigation privee, sur www.thermosys.app, avec deux comptes de test crees a partir de sa boite : adresses avec le suffixe +testa et +testb). Compte A : devis 'TEST-A-SECRET' sauvegarde (message 'Devis sauvegarde'), 2 lignes visibles dans 'Mes projets (compte)'. Compte B (neuf) : aucun devis visible a l'ecran ; requete directe sans filtre depuis la console du navigateur : projects = 0 ligne vue, profiles = 1 ligne vue (son propre profil). Conclusion : les regles de securite de la base (RLS de Supabase) isolent bien la lecture des tables projects et profiles. NON TESTE : modification et suppression croisees ; liste des regles dans le tableau de bord Supabase non relue ; table des favoris (module dv_favoris) non testee separement. Constats : le devis prend pour nom la case Reference (ou, a defaut, la case Nom du client) ; le nom ne se saisit pas ailleurs ; la confirmation d'un compte exige de cliquer sur le lien de l'e-mail ; une adresse deja inscrite recoit le meme message de succes sans nouvel e-mail (comportement voulu du service). A FAIRE : supprimer les deux comptes de test et leurs devis dans le tableau de bord Supabase (Authentication, Users). STRIPE ET GEMINI PAYANT : Stripe ne liste pas l'Algerie parmi les pays ou l'on peut ouvrir un compte (page stripe.com/en-fr/global lue le 05/12/2026) ; la France y figure. Ouvrir un compte en France suppose un statut d'activite en France : question juridique et fiscale a poser a l'avocat et a un comptable avant tout code de paiement ; solutions de type 'marchand d'enregistrement' (ex. Polar) a verifier, non confirmees pour l'Algerie. Gemini payant : cle payante a creer par Nadir lui-meme (carte saisie par lui seul) avec budget et alerte plafonnes dans Google Cloud ; ensuite remplacer dans la politique la phrase sur la version gratuite (apres verification des conditions Google du moment) ; quota OCR deja en place. ORDRE PROPOSE : 1) Gemini payant avant l'ouverture au public ; 2) Supabase Pro avant de vrais utilisateurs ; 3) Stripe seulement apres clarification du statut. RESTE A FAIRE : en plus de la suite 15, les points ci-dessus.)
A CHAQUE MISE A JOUR IMPORTANTE :
 - Refaire une copie datee ici
 - Mettre a jour ce README
 - Bien verifier la date du jour avant de nommer les fichiers
 - Rappel : compteur de connexions et auto-approbation = cote Supabase,
   pas dans ce fichier HTML.

A FAIRE AVANT TOUTE ANNONCE PUBLIQUE : depot de la marque THERMOSYS a l'INAPI
(classe 42).
====================================================================

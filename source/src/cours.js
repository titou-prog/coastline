/* Thèmes : quota dans un examen blanc (format actuel q, formule 2027 q27) */
const THEMES=[
 {id:'bal',n:'Balisage',q:6,q27:5,d:'Latérales, cardinales, danger isolé, feux'},
 {id:'plage',n:'Plages et 300 mètres',q:3,q27:3,d:'Chenaux, pictogrammes, drapeaux'},
 {id:'barre',n:'Règles de barre et de route',q:5,q27:5,d:'Qui s’écarte, chenaux, brume'},
 {id:'feux',n:'Feux et marques des navires',q:4,q27:3,d:'Reconnaître un navire de jour et de nuit'},
 {id:'sons',n:'Signaux sonores, port et détresse',q:4,q27:3,d:'Sons, feux de port, signaux de détresse'},
 {id:'vhf',n:'VHF et secours',q:6,q27:6,d:'Canal 16, MAYDAY, homme à la mer'},
 {id:'secu',n:'Matériel et sécurité',q:4,q27:4,d:'Division 240, moteur, mouillage'},
 {id:'regl',n:'Réglementation et chef de bord',q:3,q27:4,d:'Permis, responsabilité, alcool, loisirs'},
 {id:'meteo',n:'Météo',q:2,q27:2,d:'Beaufort, bulletins, décision'},
 {id:'carte',n:'Carte et marées',q:2,q27:2,d:'Milles, sondes, hauteur d’eau'},
 {id:'env',n:'Environnement et pêche',q:1,q27:3,d:'Herbiers, déchets, pêche de loisir'}
];
const TH=Object.fromEntries(THEMES.map(t=>[t.id,t]));
/* {{spec|légende|spec|légende}} insère des figures */
const COURS={
bal:{min:'12 min',h:`
<h3>Le sens conventionnel</h3>
<p>On balise pour le navire qui <b>vient du large et rentre au port</b>. En sortant, tout s’inverse. La France métropolitaine est en <b>région A</b>.</p>
<h3>Marques latérales : les bords du chenal</h3>
{{m:bab|Bâbord : cylindre rouge, numéro pair|m:tri|Tribord : cône vert, numéro impair}}
<p class="mem"><b>Bacyrouge, Tricovert.</b> BÂbord CYlindre ROUGE. TRIbord COne VERT.</p>
<p>En <b>région B</b> (Amériques, Antilles, Guyane, Japon, Corée, Philippines), seules les couleurs latérales s’inversent. Les formes ne changent pas : cylindre à bâbord, cône à tribord.</p>
<h3>Bifurcation : le chenal préféré</h3>
{{m:prefT|Rouge à bande verte : chenal principal à tribord|m:prefB|Vert à bande rouge : chenal principal à bâbord}}
<p>Lisez la <b>couleur dominante</b> comme une latérale ordinaire : vous resterez dans le chenal principal.</p>
<h3>Marques cardinales : de quel côté passer</h3>
{{m:N|Nord : passer au nord|m:E|Est : passer à l’est|m:S|Sud : passer au sud|m:W|Ouest : passer à l’ouest}}
<ul><li>Une cardinale porte le nom du <b>côté sain</b>. Le danger est du côté opposé.</li><li>Les cônes <b>pointent vers le noir</b> du corps de la marque.</li><li>Nord : pointes en haut. Sud : pointes en bas. Est : forme d’œuf. Ouest : forme de verre à vin (<i>West, wine</i>).</li></ul>
<h3>La nuit : le cadran de la montre</h3>
{{r:N|Nord : scintillant continu|r:E|Est, 3 h : 3 scintillements|r:S|Sud, 6 h : 6 + 1 éclat long|r:W|Ouest, 9 h : 9 scintillements}}
<h3>Les autres marques</h3>
{{m:dan|Danger isolé : feu blanc à 2 éclats|m:sai|Eaux saines : milieu de chenal, atterrissage|m:spe|Spéciale : voir la carte|m:epa|Épave nouvelle : feu bleu et jaune}}
<div class="piege"><b>Pièges fréquents</b><ul><li>En <b>sortant</b> du port, le vert est à bâbord.</li><li>« Danger isolé » se contourne de tous côtés, alors qu’une cardinale impose un côté.</li><li>Les cardinales sont identiques en régions A et B.</li></ul></div>`},
plage:{min:'6 min',h:`
<h3>La bande des 300 mètres</h3>
<p>Sur tout le littoral, balisée ou non, la vitesse est limitée à <b>5 nœuds</b> (environ 9 km/h) à moins de 300 m du bord, sauf règle locale différente. On ralentit <b>avant</b> d’y entrer.</p>
<h3>Le balisage des plages est jaune</h3>
{{m:pbab|Cylindre : bâbord du chenal|m:ptri|Cône : tribord du chenal|m:psph|Sphère : limite de zone ou des 300 m}}
<ul><li>Le côté se lit <b>en venant du large vers la plage</b>.</li><li>Dans un <b>chenal traversier</b>, on passe sans s’arrêter, sans mouiller et sans se baigner.</li><li>Dans une <b>zone réservée uniquement à la baignade</b> (ZRUB), aucun bateau n’entre, même au ralenti.</li><li>Départ et arrivée du ski nautique : dans un chenal qui l’autorise.</li></ul>
<h3>Panneaux</h3>
{{p:v5|Vitesse maximale en nœuds|p:nomot|Interdit aux bateaux à moteur|p:noanc|Mouillage interdit|p:nobain|Baignade interdite}}
<h3>Drapeaux du poste de secours</h3>
{{d:vert|Baignade surveillée, sans danger apparent|d:jaune|Surveillée, danger limité ou marqué|d:rouge|Baignade interdite|d:violet|Pollution ou espèces dangereuses|d:rj|Limites de la zone de bain surveillée}}
<div class="piege"><b>Pièges fréquents</b><ul><li>Pas de bouée ne veut pas dire pas de limite : les 300 m existent toujours.</li><li>5 nœuds ≠ 5 km/h.</li><li>Dans les ports, c’est le règlement local qui s’applique, souvent 3 nœuds.</li></ul></div>`},
barre:{min:'12 min',h:`
<h3>Le bon réflexe : dans quel ordre raisonner</h3>
<ol><li><b>Est-ce que l’un rattrape l’autre ?</b> Le rattrapant s’écarte, toujours, même à la voile.</li><li><b>Les navires sont-ils de types différents ?</b> Le plus manœuvrant s’écarte.</li><li><b>Deux navires à moteur ?</b> Celui qui voit l’autre sur sa droite s’écarte.</li></ol>
<h3>La hiérarchie des navires</h3>
<p>Chacun s’écarte de tous ceux qui le précèdent dans la liste :</p>
<ol><li>Non maître de sa manœuvre, ou capacité de manœuvre restreinte</li><li>Handicapé par son tirant d’eau (on évite de le gêner)</li><li>En train de pêcher</li><li>À voile, sans moteur</li><li>À moteur (jet-skis compris)</li></ol>
<p>Voiles hissées <b>et</b> moteur embrayé : c’est un navire à moteur.</p>
<h3>Entre deux navires à moteur</h3>
{{c:MMD|Il vient de ma droite : je m’écarte|c:MMG|Il vient de ma gauche : je maintiens|c:MMF|De face : chacun vient sur tribord|c:RAT|Je rattrape : je m’écarte}}
<h3>Entre deux voiliers</h3>
{{c:VVA|Amures différentes : bâbord amures (à gauche) s’écarte}}
<p>Même amure : celui qui est <b>au vent</b> s’écarte. Bâbord amures signifie que le vent arrive par bâbord.</p>
<h3>Risque d’abordage et manœuvre</h3>
<ul><li><b>Relèvement constant + distance qui diminue = collision.</b></li><li>La manœuvre est franche, assez tôt, et visible.</li><li>Le navire privilégié maintient cap et vitesse, mais il <b>doit manœuvrer</b> si l’autre ne fait rien et que la collision devient inévitable autrement.</li></ul>
<h3>Chenaux, rails et brume</h3>
<ul><li>Chenal étroit : serrer à <b>droite</b>, ne pas mouiller. Moins de 20 m, voiliers et pêcheurs ne gênent pas les navires qui ne peuvent naviguer que là.</li><li>Séparation du trafic : couper à <b>angle droit</b>.</li><li>Brume, navires hors de vue : <b>plus aucun privilégié</b>. Vitesse de sécurité, signaux, veille renforcée.</li><li>Veille visuelle et auditive permanente. Vitesse adaptée à la visibilité, au trafic, à la mer et aux dangers.</li></ul>
<div class="piege"><b>Pièges fréquents</b><ul><li>Un voilier qui rattrape un bateau à moteur s’écarte.</li><li>Aucune priorité n’autorise à provoquer une collision.</li><li>On ne passe jamais devant quand on peut passer derrière.</li></ul></div>`},
feux:{min:'10 min',h:`
<h3>Les feux de base</h3>
<div class="tw"><table><thead><tr><th>Feu</th><th>Couleur</th><th>Secteur</th></tr></thead><tbody><tr><td>Tête de mât</td><td>Blanc</td><td>225° vers l’avant</td></tr><tr><td>Bâbord</td><td>Rouge</td><td>112,5°</td></tr><tr><td>Tribord</td><td>Vert</td><td>112,5°</td></tr><tr><td>Poupe</td><td>Blanc</td><td>135° vers l’arrière</td></tr></tbody></table></div>
<p>Allumés <b>du coucher au lever du soleil</b> et de jour par visibilité réduite.</p>
{{n:mf|Moteur vu de face|n:mb|Je vois rouge : son bâbord|n:mt|Je vois vert : son tribord|n:p|Blanc seul : poupe ou mouillage|n:vf|Pas de feu de mât : voilier|n:g50|Plus de 50 m : deux feux de mât}}
<p class="mem"><b>Je vois rouge, je bouge ; je vois vert, je maintiens.</b> Il s’agit d’un navire à moteur qui croise ma route : s’il me montre son feu rouge, il vient de ma droite et je m’écarte.</p>
<h3>Les feux particuliers (de haut en bas)</h3>
{{n:ch|Vert sur blanc : chalutier|n:pe|Rouge sur blanc : autre pêche|n:pi|Blanc sur rouge : pilote|n:nm|2 rouges : non maître|n:rm|Rouge-blanc-rouge : capacité restreinte|n:te|3 rouges : tirant d’eau|n:rq|2 blancs superposés : remorquage}}
<h3>Les marques de jour</h3>
{{s:b|Au mouillage|s:b,b|Non maître de sa manœuvre|s:b,b,b|Échoué|s:b,l,b|Capacité restreinte|s:cy|Handicapé par son tirant d’eau|s:ct,cb|En pêche|s:cb|Voile et moteur}}
<h3>Et mon bateau ?</h3>
<ul><li>Moins de 12 m à moteur : un feu blanc sur tout l’horizon + feux de côté.</li><li>Moins de 7 m et 7 nœuds au plus : un feu blanc sur tout l’horizon peut suffire.</li><li>Au mouillage : un feu blanc sur tout l’horizon la nuit, une boule noire le jour.</li></ul>
<h3>Plongeurs</h3>
{{d:A|Pavillon Alpha : plongeur immergé}}
<div class="piege"><b>Pièges fréquents</b><ul><li>Trois feux rouges : navire en route = tirant d’eau ; à l’entrée d’un port = passage interdit.</li><li>2 boules = non maître, 3 boules = échoué.</li></ul></div>`},
sons:{min:'8 min',h:`
<h3>Manœuvre, navires en vue</h3>
<p>Bref : environ 1 s. Prolongé : 4 à 6 s.</p>
{{o:c|Je viens sur tribord|o:c c|Je viens sur bâbord|o:c c c|Mes machines battent en arrière|o:c c c c c|Doute : je ne vous comprends pas|o:l|Coude masqué : j’arrive}}
<h3>Dans la brume (au moins toutes les 2 minutes)</h3>
{{o:l|Moteur, avec erre|o:l l|Moteur, stoppé|o:l c c|Voile, pêche, remorqueur, non maître…}}
<p>Au mouillage : cloche rapide 5 s, chaque minute au plus. Moins de 12 m : un moyen sonore efficace suffit.</p>
<h3>Rattraper dans un chenal étroit</h3>
<p>2 longs + 1 bref : je vous rattrape par tribord. 2 longs + 2 brefs : par bâbord. Accord : long, bref, long, bref.</p>
<h3>Feux de trafic portuaire</h3>
{{t:RRR|Interdiction de passer|t:rrr|Danger grave : arrêt|t:VVV|Passage à sens unique|t:VVB|Passage à double sens|t:VBV|Seulement sur instruction}}
<h3>Signaux de détresse</h3>
<ul><li>MAYDAY à la radio, alerte ASN, SOS, balise de détresse</li><li>Feu rouge à main, fusée rouge à parachute, fumée orange</li><li>Bras étendus, levés et abaissés lentement</li><li>Pavillons N et C, son continu de corne de brume</li></ul>
{{d:NC|N au-dessus de C : détresse}}
<p>Feu à main : bras tendu, <b>sous le vent</b>, hors du bateau, et seulement quand quelqu’un peut le voir. Voir un signal de détresse <b>oblige</b> à alerter et à porter assistance, sans mettre son équipage en danger.</p>
<div class="piege"><b>Piège fréquent</b><ul><li>3 brefs : les machines battent en arrière, mais le navire avance peut-être encore.</li></ul></div>`},
vhf:{min:'10 min',h:`
<h3>Les canaux à connaître</h3>
<div class="tw"><table><thead><tr><th>Canal</th><th>Usage</th></tr></thead><tbody><tr><td><b>16</b></td><td>Détresse, urgence, sécurité et appel</td></tr><tr><td><b>70</b></td><td>Appel numérique (ASN), jamais à la voix</td></tr><tr><td><b>6, 8, 72, 77</b></td><td>De navire à navire</td></tr><tr><td><b>9</b></td><td>Ports de plaisance, le plus souvent</td></tr><tr><td><b>12</b></td><td>Ports de commerce, le plus souvent</td></tr></tbody></table></div>
<p>Tout navire équipé d’une VHF <b>veille le 16</b> en mer. On appelle brièvement sur le 16, puis on change de canal.</p>
<h3>Trois niveaux de priorité</h3>
<ol><li><b>MAYDAY</b> : danger grave et imminent, assistance immédiate.</li><li><b>PAN PAN</b> : urgence, sans danger grave et imminent.</li><li><b>SÉCURITÉ</b> : avis important pour la navigation ou la météo.</li></ol>
<h3>Lancer un MAYDAY</h3>
<ol><li>Alerte ASN : soulever le capot, appuyer plusieurs secondes sur DISTRESS.</li><li>Canal 16, puissance 25 W.</li><li>« MAYDAY, MAYDAY, MAYDAY, ici [nom du navire] trois fois ».</li><li>« MAYDAY, [nom, indicatif, MMSI] ».</li><li><b>Position.</b></li><li>Nature de la détresse et aide demandée.</li><li>Nombre de personnes à bord, autres renseignements.</li><li>« À vous », puis rester à l’écoute.</li></ol>
<h3>Qui coordonne ? Le CROSS</h3>
<p>Par VHF sur le <b>16</b>, par téléphone au <b>196</b>. Le téléphone ne remplace pas la VHF. Le sauvetage des personnes est gratuit ; celui des biens peut être payant.</p>
<h3>Ai-je le droit d’émettre ?</h3>
<ul><li>Eaux territoriales françaises : le <b>permis plaisance suffit</b>, VHF fixe ou ASN comprise. Une portative sans ASN de 6 W au plus n’exige aucun titre.</li><li>Eaux internationales ou étrangères : <b>CRR</b> obligatoire.</li><li>L’<b>ANFR</b> délivre la licence radio et le <b>MMSI</b> (9 chiffres).</li></ul>
<h3>Homme à la mer</h3>
<ol><li>Crier, lancer une bouée, désigner quelqu’un qui le montre du doigt en permanence.</li><li>Barre <b>du côté de la chute</b> et débrayer, pour éloigner l’hélice.</li><li>Appuyer sur MOB, alerter sur le 16.</li><li>Revenir lentement, <b>moteur coupé</b> pour le remonter.</li></ol>
<div class="piege"><b>Pièges fréquents</b><ul><li>Une panne par temps calme : PAN PAN, pas MAYDAY.</li><li>Fausse alerte : on l’annule sur le 16, on ne se tait pas.</li><li>Hélitreuillage : on n’attache jamais le câble au bateau.</li></ul></div>`},
secu:{min:'10 min',h:`
<h3>Division 240 : le matériel selon la distance d’un abri</h3>
<div class="tw"><table><thead><tr><th>Zone</th><th>Distance</th><th>S’ajoute au matériel précédent</th></tr></thead><tbody>
<tr><td><b>Basique</b></td><td>0 à 2 milles</td><td>Flottabilité 50 N par personne, dispositif lumineux, extincteur, assèchement, remorquage, mouillage (selon le bateau), horaires de marée, coupe-circuit si concerné</td></tr>
<tr><td><b>Côtier</b></td><td>2 à 6 milles</td><td>Flottabilité 100 N, bouée de repérage et d’assistance, 3 feux rouges à main, compas magnétique, cartes à jour, RIPAM, description du balisage</td></tr>
<tr><td><b>Semi-hauturier</b></td><td>6 à 60 milles</td><td>Flottabilité 150 N, VHF fixe, radeau, harnais et longe, moyen de faire le point, livre des feux, journal de bord, météo, trousse de secours, projecteur</td></tr>
<tr><td><b>Hauturier</b></td><td>Plus de 60 milles</td><td>Balise de détresse, VHF portative étanche</td></tr></tbody></table></div>
<p><b>Abri</b> : endroit où le bateau et l’équipage peuvent se mettre en sécurité et repartir sans assistance, compte tenu de la météo du moment.</p>
<ul><li>Enfant de <b>30 kg ou moins : 100 N</b>, quelle que soit la distance.</li><li><b>Coupe-circuit</b> relié au poignet, à la jambe ou au gilet dès que le moteur tourne ; un second accessible à bord.</li></ul>
<h3>Catégories de conception</h3>
<div class="tw"><table><thead><tr><th></th><th>Vent</th><th>Vagues</th></tr></thead><tbody><tr><td><b>A</b></td><td>Au-delà de force 8</td><td>Au-delà de 4 m</td></tr><tr><td><b>B</b></td><td>Jusqu’à force 8</td><td>Jusqu’à 4 m</td></tr><tr><td><b>C</b></td><td>Jusqu’à force 6</td><td>Jusqu’à 2 m</td></tr><tr><td><b>D</b></td><td>Jusqu’à force 4</td><td>Jusqu’à 0,30 m</td></tr></tbody></table></div>
<p>La plaque du constructeur fixe le nombre de personnes et la charge <b>à ne jamais dépasser</b>.</p>
<h3>Carburant et incendie</h3>
<ul><li>Règle des tiers : 1/3 aller, 1/3 retour, 1/3 réserve.</li><li>Plein : moteur arrêté, passagers à quai, pas de flamme. Puis on aère.</li><li>Moteur in-bord essence : <b>ventiler avant de démarrer</b>.</li><li>Feu moteur : couper moteur et carburant, ouvrir le moins possible, attaquer à l’extincteur.</li></ul>
<h3>Mouiller</h3>
<ul><li>Au moins <b>3 fois la hauteur d’eau</b> par calme, 5 fois ou plus si ça souffle.</li><li>Calculer la hauteur à basse mer, vérifier le cercle d’évitage, prendre des repères à terre.</li></ul>
<div class="piege"><b>Pièges fréquents</b><ul><li>Un GPS ne dispense pas du compas magnétique.</li><li>La VHF fixe n’est obligatoire qu’au-delà de 6 milles, mais elle est vivement conseillée.</li><li>Moteur <b>arrêté</b>, pas seulement débrayé, quand des nageurs remontent.</li></ul></div>`},
regl:{min:'8 min',h:`
<h3>Le permis</h3>
<ul><li>Obligatoire au-delà de <b>4,5 kW (6 ch)</b>, dès <b>16 ans</b>.</li><li>Option côtière : <b>6 milles d’un abri</b> (environ 11 km), sans limite de puissance ni de taille. Au-delà : extension hauturière.</li></ul>
<h3>Le chef de bord</h3>
<p>Il est responsable de la sécurité, du bateau, du matériel et des passagers, même s’il ne tient pas la barre. Avant de partir, il :</p>
<ul><li>consulte la météo et les marées, et sait renoncer ;</li><li>vérifie matériel, carburant et nombre de personnes ;</li><li>montre les gilets, l’extincteur, la VHF et le coupe-circuit ;</li><li>prévient quelqu’un à terre de son programme.</li></ul>
<h3>Alcool et stupéfiants : règles durcies en 2026</h3>
<ul><li>Depuis juin 2026 : ivresse manifeste et défaut de maîtrise de la vitesse sanctionnés.</li><li>Depuis le 20 août 2026 : délit dès <b>0,80 g/L de sang</b>, ou après usage de stupéfiants. Jusqu’à 3 ans d’emprisonnement et 9 000 € d’amende, davantage en cas de cumul.</li></ul>
<h3>Loisirs</h3>
<div class="tw"><table><thead><tr><th>Activité</th><th>Règle</th></tr></thead><tbody><tr><td>Ski et bouée tractée</td><td>2 personnes à bord : pilote et surveillant. Flottabilité de couleur vive</td></tr><tr><td>Jet-ski 1 place</td><td>2 milles d’un abri, de jour</td></tr><tr><td>Jet-ski 2 places et plus</td><td>6 milles d’un abri, de jour</td></tr><tr><td>Engin de plage</td><td>300 m, de jour</td></tr><tr><td>Près d’un plongeur</td><td>S’écarter d’au moins 100 m, ralentir</td></tr></tbody></table></div>
<h3>Documents</h3>
<p>Permis, certificat d’enregistrement du navire, licence radio si une VHF est à bord. Objet archéologique trouvé : ne pas y toucher, <b>déclarer sous 48 h</b>.</p>
<h3>GPS et applications</h3>
<p>Ils aident, ils ne décident pas. Carte périmée, détails masqués au dézoom, batterie vide, route tracée sur un haut-fond : on garde une carte, un compas et ses yeux.</p>
<h3>Écluses</h3>
<p>Rouge : on attend. Vert : on entre. Dans le sas, moteur arrêté, gilets portés, amarres tenues à la main et ajustées, jamais bloquées.</p>
<div class="piege"><b>Piège fréquent</b><ul><li>Bateau loué : en mer, le responsable est le chef de bord, pas le loueur.</li></ul></div>`},
meteo:{min:'6 min',h:`
<h3>L’échelle de Beaufort</h3>
<div class="tw"><table><thead><tr><th>Force</th><th>Nœuds</th><th>Pour un petit bateau</th></tr></thead><tbody><tr><td>3</td><td>7 à 10</td><td>Confortable</td></tr><tr><td><b>4</b></td><td>11 à 16</td><td>Moutons, prudence</td></tr><tr><td><b>5</b></td><td>17 à 21</td><td>Difficile</td></tr><tr><td><b>6</b></td><td>22 à 27</td><td>On reste à quai</td></tr><tr><td><b>7</b></td><td>28 à 33</td><td>Avis de grand frais (BMS côte)</td></tr><tr><td><b>8</b></td><td>34 à 40</td><td>Coup de vent</td></tr></tbody></table></div>
<h3>Lire les signes</h3>
<ul><li>Le vent porte le nom de l’endroit <b>d’où il vient</b>.</li><li>Baromètre qui chute vite : ça se dégrade.</li><li>Brise de mer l’après-midi, brise de terre la nuit.</li><li>Cumulonimbus en enclume : orage, rafales, foudre. On rentre.</li><li><b>Vent contre courant</b> : mer courte et creuse.</li><li><b>Vent de terre</b> : mer plate au bord, mais il pousse au large.</li></ul>
<h3>Où s’informer</h3>
<p>Météo-France, affichage en capitainerie, bulletins des CROSS annoncés sur le 16. Avant <b>et</b> pendant la sortie.</p>
<h3>Brume et brouillard</h3>
<p>Brouillard : visibilité inférieure à 1 km. Feux allumés, vitesse réduite, signaux sonores, veille renforcée.</p>
<div class="piege"><b>Piège fréquent</b><ul><li>Le ciel bleu ne contredit pas un BMS : c’est le bulletin qui compte, avec les limites du bateau.</li></ul></div>`},
carte:{min:'7 min',h:`
<h3>Les unités</h3>
<ul><li>1 mille nautique = <b>1 852 m</b> = 1 minute de <b>latitude</b>.</li><li>1 nœud = 1 mille par heure = 1,852 km/h. Astuce : doubler et retirer 10 %.</li><li>Les distances se mesurent sur l’échelle des <b>latitudes</b>, sur le côté de la carte.</li><li>Temps = distance ÷ vitesse.</li></ul>
<h3>Les profondeurs</h3>
{{g:sonde|Sonde : 7,5 m sous le zéro des cartes|g:dec|Soulignée : découvre de 2,1 m}}
<ul><li>Hauteur d’eau = <b>sonde + marée</b>.</li><li>Sur un fond qui découvre : <b>marée − valeur soulignée</b>.</li></ul>
<h3>Les marées</h3>
<ul><li>Environ 6 h entre pleine mer et basse mer.</li><li><b>Marnage</b> : différence de hauteur entre les deux.</li><li>Coefficients de 20 (morte-eau) à 120 (vive-eau).</li><li><b>Règle des douzièmes</b> : l’eau varie de 1, 2, 3, 3, 2, 1 douzièmes du marnage à chaque heure de marée. Le courant est le plus fort au milieu.</li></ul>
<div class="piege"><b>Pièges fréquents</b><ul><li>Ne jamais mesurer sur l’échelle des longitudes.</li><li>Il y a 3 m d’eau maintenant… mais combien à basse mer ?</li></ul></div>`},
env:{min:'6 min',h:`
<h3>Mouiller sans détruire</h3>
<ul><li><b>Posidonie</b> en Méditerranée, <b>zostère</b> en Manche et en Atlantique : on ne jette pas l’ancre dessus.</li><li>Tache claire = sable, tache sombre = herbier ou roche.</li><li>Tout le <b>cercle d’évitage</b> doit être sur le sable, pas seulement l’ancre.</li><li>S’il y a des bouées de mouillage, on les utilise. Jamais une marque de balisage.</li><li>Pour relever l’ancre : se placer à l’aplomb, remonter à la verticale.</li></ul>
<h3>Zéro rejet</h3>
<ul><li>Déchets gardés à bord et triés à terre.</li><li>Pas de toilettes vidées dans un port.</li><li>Essence renversée : absorbant et capitainerie, jamais de détergent.</li><li>Carénage uniquement sur une aire équipée.</li></ul>
<h3>Animaux marins</h3>
<p>Rester à plus de <b>100 m</b> des mammifères marins, ralentir, ne jamais les poursuivre ni leur couper la route.</p>
<h3>Pêche de loisir</h3>
<ul><li>Tailles minimales, quotas, <b>vente interdite</b>.</li><li>Marquage des espèces concernées : couper la partie <b>inférieure de la nageoire caudale</b>.</li><li>Depuis le 12 février 2026 : enregistrement <b>RecFishing</b> dès 16 ans pour les espèces sensibles.</li><li>Chasse sous-marine : en apnée, de jour, dès 16 ans, avec assurance et bouée.</li></ul>
<div class="piege"><b>À noter pour 2027</b><ul><li>La formule d’avril 2027 insiste davantage sur les herbiers et le choix du mouillage.</li></ul></div>`}
};
/* Cartes mentales : [branche, [feuilles]] */
const MENTALES={
bal:[['Latérales (région A)',['Bâbord : cylindre rouge, pair','Tribord : cône vert, impair','On lit en venant du large']],['Cardinales',['Nord : cônes en haut','Sud : cônes en bas','Est : œuf','Ouest : verre à vin']],['Cardinales la nuit',['Nord : continu','Est : 3','Sud : 6 + 1 long','Ouest : 9']],['Danger isolé',['Noir et rouge','2 boules noires','2 éclats blancs']],['Eaux saines',['Rouge et blanc verticaux','Boule rouge','Milieu de chenal']],['Autres',['Spéciale : jaune, X','Épave : bleu et jaune, +','Région B : couleurs latérales inversées']]],
plage:[['300 mètres',['5 nœuds maximum','Toute l’année','Même sans bouées']],['Bouées jaunes',['Cylindre : bâbord','Cône : tribord','Sphère : limite']],['Chenal traversier',['Ni arrêt ni mouillage','Pas de baignade','Départ du ski nautique']],['ZRUB',['Baignade seulement','Aucun bateau']],['Drapeaux',['Vert : surveillée','Jaune : danger marqué','Rouge : interdite','Rouge et jaune : zone de bain']]],
barre:[['1. Rattrapant ?',['Il s’écarte toujours','Plus de 22,5° sur l’arrière du travers']],['2. Types différents',['Non maître, restreint','Pêche','Voile','Moteur']],['3. Deux moteurs',['À droite : je m’écarte','À gauche : je maintiens','De face : tous à tribord']],['Deux voiliers',['Bâbord amures s’écarte','Même amure : au vent s’écarte']],['Abordage',['Relèvement constant = danger','Manœuvre franche et tôt','Passer derrière']],['Lieux',['Chenal : serrer à droite','Rail : angle droit','Brume : aucun privilégié']]],
feux:[['Base',['Mât : blanc 225°','Côtés : rouge, vert 112,5°','Poupe : blanc 135°']],['Lire la nuit',['Rouge visible : son bâbord','Vert visible : son tribord','Les deux : de face','Blanc seul : poupe ou mouillage']],['Superposés',['Vert sur blanc : chalut','Rouge sur blanc : pêche','Blanc sur rouge : pilote','2 rouges : non maître','R-B-R : restreint','3 rouges : tirant d’eau']],['De jour',['1 boule : mouillage','2 boules : non maître','3 boules : échoué','Cylindre : tirant d’eau','Sablier : pêche','Cône en bas : voile et moteur']],['Mouillage',['Nuit : 1 feu blanc','Jour : 1 boule']]],
sons:[['En vue',['1 bref : tribord','2 brefs : bâbord','3 brefs : arrière','5 brefs : doute']],['Brume',['1 long : moteur','2 longs : moteur stoppé','1 long 2 brefs : voile, pêche…','Cloche : mouillage']],['Feux du port',['3 rouges : interdit','3 rouges à éclats : danger grave','3 verts : sens unique','V-V-B : double sens','V-B-V : sur instruction']],['Détresse',['MAYDAY, SOS','Feu rouge, fumée orange','Bras levés et abaissés','Pavillons N et C']],['Feu à main',['Sous le vent','Hors du bateau','Si quelqu’un peut voir']]],
vhf:[['Canaux',['16 : détresse et appel','70 : ASN','6, 8, 72, 77 : navires','9 : ports de plaisance']],['Messages',['MAYDAY : danger imminent','PAN PAN : urgence','SÉCURITÉ : avis']],['MAYDAY',['DISTRESS puis 16','Nom','Position','Nature, aide demandée','Nombre de personnes']],['CROSS',['VHF 16','Téléphone 196','Coordonne le sauvetage']],['Droits',['France : permis suffit','Étranger : CRR','ANFR : licence, MMSI']],['Homme à la mer',['Crier, lancer, montrer','Barre du côté de la chute','Moteur coupé pour remonter']]],
secu:[['Zones',['Basique : 2 milles','Côtier : 6 milles','Semi-hauturier : 60 milles']],['Gilets',['50 N : 2 milles','100 N : 6 milles','150 N : partout','Enfant 30 kg ou moins : 100 N']],['Côtier en plus',['3 feux rouges','Compas','Cartes, RIPAM, balisage','Bouée de repérage']],['Moteur',['Coupe-circuit accroché','Ventiler si essence','Règle des tiers']],['Feu à bord',['Couper moteur et carburant','Ouvrir peu','Extincteur']],['Mouillage',['3 fois la hauteur d’eau','Repères à terre','Penser à basse mer']]],
regl:[['Permis',['Plus de 6 ch','16 ans','6 milles d’un abri']],['Chef de bord',['Responsable de tous','Informe ses passagers','Sait renoncer']],['Alcool, drogues',['0,80 g/L : délit','Stupéfiants : délit','Ivresse manifeste sanctionnée']],['Loisirs',['Ski : 2 à bord','Jet-ski : de jour','Engin de plage : 300 m','Plongeur : 100 m']],['Numérique',['Vérifier les cartes','Zoomer sur la route','Garder un secours']]],
meteo:[['Beaufort',['4 : 11 à 16 nœuds','6 : 22 à 27 nœuds','7 : BMS côte']],['Signes',['Baromètre qui chute','Nuage en enclume','Vent qui forcit']],['Pièges',['Vent contre courant','Vent de terre','Ciel bleu trompeur']],['Brises',['Jour : de mer','Nuit : de terre']],['Infos',['Météo-France','Capitainerie','CROSS, VHF 16']]],
carte:[['Mille',['1 852 m','1 minute de latitude']],['Vitesse',['1 nœud = 1 mille/h','Environ 2 × moins 10 % en km/h']],['Profondeur',['Sonde + marée','Soulignée : marée − valeur']],['Marée',['6 h environ','Marnage = PM − BM','Coefficient 20 à 120']],['Douzièmes',['1, 2, 3','3, 2, 1']]],
env:[['Herbiers',['Posidonie : Méditerranée','Zostère : Manche, Atlantique','Mouiller sur le sable']],['Rejets',['Déchets à terre','Pas de détergent','Carénage sur aire']],['Animaux',['100 m des mammifères','Cap et vitesse réguliers']],['Pêche',['Taille et quota','Marquage de la queue','RecFishing dès 16 ans','Vente interdite']],['Chasse sous-marine',['Apnée, de jour','Dès 16 ans','Bouée et assurance']]]
};
/* Cartes mémo : [thème, recto, figure, verso] */
const MEMO=[];
Object.entries(MARQUES).filter(([k])=>k!=='triB'&&k!=='babB').forEach(([k,m])=>MEMO.push([k[0]==='p'&&k!=='prefT'&&k!=='prefB'?'plage':'bal','Quelle est cette marque ?','m:'+k,`<b>${m.n}</b><br>${m.cote}${m.ry?'<br>Feu : '+m.ry.toLowerCase():''}`]));
['N','E','S','W','dan','sai','epa'].forEach(k=>MEMO.push(['bal','Quelle marque porte ce feu ?','r:'+k,`<b>${MARQUES[k].n}</b><br>${MARQUES[k].ry}`]));
Object.entries(NAVIRES).filter(([k])=>k!=='rouge'&&k!=='vert').forEach(([k,n])=>MEMO.push(['feux','Quel navire porte ces feux ?','n:'+k,`<b>${n.n}</b>`]));
[['b','Au mouillage'],['b,b','Non maître de sa manœuvre'],['b,b,b','Échoué'],['b,l,b','Capacité de manœuvre restreinte'],['cy','Handicapé par son tirant d’eau'],['ct,cb','En train de pêcher'],['cb','À la voile et au moteur']].forEach(([s,t])=>MEMO.push(['feux','De jour, que signale ce navire ?','s:'+s,`<b>${t}</b>`]));
[['c','Je viens sur tribord'],['c c','Je viens sur bâbord'],['c c c','Mes machines battent en arrière'],['c c c c c','Doute sur vos intentions'],['l','Coude masqué, ou navire à moteur avec erre dans la brume'],['l l','Brume : navire à moteur stoppé'],['l c c','Brume : voile, pêche, remorqueur, non maître, restreint']].forEach(([s,t])=>MEMO.push(['sons','Que signifie ce signal ?','o:'+s,`<b>${t}</b>`]));
[['RRR','Passage interdit'],['rrr','Danger grave, arrêt'],['VVV','Passage à sens unique'],['VVB','Passage à double sens'],['VBV','Passage sur instruction seulement']].forEach(([s,t])=>MEMO.push(['sons','Que signifient ces feux de port ?','t:'+s,`<b>${t}</b>`]));
[['vhf','Canal de détresse et d’appel ?','16'],['vhf','Canal de l’appel numérique (ASN) ?','70'],['vhf','Canaux de navire à navire ?','6, 8, 72, 77'],['vhf','Numéro de téléphone du CROSS ?','196'],['vhf','MAYDAY, PAN PAN, SÉCURITÉ : dans quel cas ?','Danger grave et imminent, urgence, avis de navigation ou météo'],['vhf','Certificat pour utiliser la VHF à l’étranger ?','Le CRR'],['plage','Vitesse dans les 300 mètres ?','5 nœuds, environ 9 km/h'],['secu','Distances des zones basique, côtière et semi-hauturière ?','2, 6 et 60 milles d’un abri'],['secu','Flottabilité minimale d’un enfant de 30 kg ou moins ?','100 newtons, à toute distance'],['secu','Combien de feux rouges à main en zone côtière ?','3'],['secu','Limites de la catégorie de conception C ?','Force 6 et vagues de 2 m'],['secu','Longueur minimale de mouillage par calme ?','3 fois la hauteur d’eau'],['regl','Puissance à partir de laquelle le permis est obligatoire ?','Plus de 4,5 kW (6 ch)'],['regl','Limite de l’option côtière ?','6 milles d’un abri, environ 11 km'],['regl','Taux d’alcool constituant un délit en mer ?','0,80 g/L de sang, depuis août 2026'],['regl','Distance à garder d’un plongeur ?','Au moins 100 m'],['regl','Combien de personnes à bord pour tracter un skieur ?','2 : pilote et surveillant'],['meteo','Force 4 en nœuds ?','11 à 16 nœuds'],['meteo','À partir de quelle force un BMS côtier ?','Force 7'],['carte','Un mille nautique ?','1 852 m, 1 minute de latitude'],['carte','Règle des douzièmes ?','1, 2, 3, 3, 2, 1'],['carte','Hauteur d’eau sur une sonde ?','Sonde + hauteur de marée'],['env','Herbiers à protéger : Méditerranée, puis Manche et Atlantique ?','Posidonie, puis zostère'],['env','Distance à garder des dauphins ?','Au moins 100 m'],['barre','Relèvement constant et distance qui diminue ?','Route de collision'],['barre','Deux voiliers, amures différentes ?','Bâbord amures s’écarte']].forEach(([t,q,r])=>MEMO.push([t,q,null,`<b>${r}</b>`]));

// P2 · Expedició pel cos — 4 estacions + cas integrador (spec REQ-30 a REQ-34).
// Fitxes: resum dels continguts que han sortit a les proves RA1-RA2, RA3 i RA4 i a les presentacions de classe.

export const STATIONS = [
  /* =============================================================== RA1 */
  {
    id: 'ra1', ra: 'RA1', title: 'La cèl·lula i els teixits', short: 'Cèl·lula', icon: 'cell',
    video: { src: 'capsula-ra1', title: 'De la molècula a l\'organisme' },
    fitxa: [
      { h: "Nivells d'organització", p: 'Molècula → cèl·lula → teixit → òrgan → aparell o sistema → organisme. La cèl·lula és la unitat anatòmica i funcional bàsica.' },
      { h: 'Orgànuls i funcions', table: [['Membrana plasmàtica', 'Regula el pas de substàncies'], ['Nucli', "Conté l'ADN i dirigeix la cèl·lula"], ['Mitocondri', 'Respiració cel·lular: ATP'], ['Ribosoma', 'Síntesi de proteïnes (sense membrana)'], ['RER', 'Proteïnes (té ribosomes)'], ['REL', 'Lípids i destoxicació'], ['Golgi', 'Modifica i empaqueta proteïnes'], ['Lisosoma', 'Digestió intracel·lular']] },
      { h: 'Els quatre teixits', table: [['Epitelial', 'Recobreix i forma glàndules; sense vasos'], ['Connectiu', 'Molta matriu; uneix i sosté (os, cartílag, greix, sang)'], ['Muscular', 'Es contrau: esquelètic, cardíac i llis'], ['Nerviós', 'Neurones i glia: rep i transmet informació']] },
      { h: 'Biomolècules', p: "Inorgàniques: aigua i sals minerals (també en éssers no vius). Orgàniques: glúcids, lípids, proteïnes i àcids nucleics. Bioelements primaris: C, H, O, N." },
      { h: 'Glàndules', p: 'Exocrines: aboquen per un conducte a l\'exterior o a una cavitat (sudorípares, salivals). Endocrines: aboquen hormones a la sang (tiroide).' },
    ],
    tasks: [
      { engine: 'label', plate: 'cell', prompt: 'Arrossega cada nom a la seva estructura de la cèl·lula eucariota animal.', parts: ['membrana', 'nucli', 'nucleol', 'mitocondri', 'rer', 'rel', 'golgi', 'lisosoma'], ca: '1b' },
      { engine: 'match', prompt: 'Relaciona cada orgànul amb la seva funció.', ca: '1c', pairs: [
        ['Mitocondri', 'Respiració cel·lular i ATP'], ['Ribosoma', 'Síntesi de proteïnes'], ['Aparell de Golgi', 'Modifica, empaqueta i distribueix proteïnes'],
        ['Lisosoma', 'Digestió intracel·lular'], ['REL', 'Síntesi de lípids i destoxicació'], ['Membrana plasmàtica', 'Regula el pas de substàncies']] },
      { engine: 'order', prompt: "Ordena els nivells d'organització de menor a major complexitat.", ca: '1a', items: ['Molècula', 'Cèl·lula', 'Teixit', 'Òrgan', 'Aparell o sistema', 'Organisme'] },
      { engine: 'bins', prompt: 'Classifica cada exemple en el seu tipus de teixit.', ca: '1d', bins: ['Epitelial', 'Connectiu', 'Muscular', 'Nerviós'],
        items: [['Epidermis', 0], ['Glàndula sudorípara', 0], ['Sang', 1], ['Os', 1], ['Greix (adipós)', 1], ['Miocardi', 2], ['Paret de l\'estómac (llis)', 2], ['Neurona', 3], ['Retina (fotoreceptors)', 3]] },
      { engine: 'quiz', ca: '1e', items: [
        { q: 'El teixit muscular cardíac és:', options: ['Estriat i involuntari', 'Llis i involuntari', 'Estriat i voluntari', 'Llis i voluntari'], answer: 0, why: 'Té estries com l\'esquelètic, però no el controlem voluntàriament.' },
        { q: 'Quina biomolècula és inorgànica?', options: ["L'aigua", 'La glucosa', 'El colesterol', "L'hemoglobina"], answer: 0, ca: '1c', why: "L'aigua és present també en la matèria no viva." },
        { q: 'El teixit amb abundant matriu extracel·lular i poques cèl·lules, que uneix i sosté, és el:', options: ['Connectiu', 'Epitelial', 'Muscular', 'Nerviós'], answer: 0 },
        { q: 'Són bioelements primaris:', options: ['C, H, O i N', 'Fe, Zn i I', 'Na, K i Cl', 'Mg, Ca i Na'], answer: 0, ca: '1c' },
        { q: 'El cor, les artèries i les venes formen:', options: ['L\'aparell cardiovascular (circulatori)', 'Un teixit', 'Un òrgan', 'Una cèl·lula'], answer: 0, ca: '1f', why: 'Un aparell o sistema és un conjunt d\'òrgans que treballen per a una funció.' },
      ] },
      { engine: 'open', ca: '1e', prompt: 'Defineix teixit i òrgan, posa un exemple de cadascun i explica per què la sang es considera un teixit connectiu.',
        concepts: [['cèl·lules semblants', 'conjunt de cèl·lules', 'cèl·lules iguals', 'mateixa funció'], ['diversos teixits', 'varis teixits', 'diferents teixits'], ['exemple', 'cor', 'estómac', 'pell', 'fetge', 'epitelial', 'muscular'], ['matriu', 'plasma', 'líquid']],
        model: "Un teixit és un conjunt de cèl·lules semblants que fan la mateixa funció (p. ex., el teixit muscular). Un òrgan és una estructura formada per diversos teixits que fa una funció concreta (p. ex., l'estómac o el cor). La sang és un teixit connectiu perquè té cèl·lules separades dins d'una matriu extracel·lular abundant, que en aquest cas és líquida: el plasma.",
        checklist: ['Defineixo teixit i òrgan', 'Poso un exemple de cadascun', 'Justifico la sang amb la matriu (plasma)'] },
    ],
  },

  /* =============================================================== RA2 */
  {
    id: 'ra2', ra: 'RA2', title: 'Topografia corporal', short: 'Topografia', icon: 'body',
    video: { src: 'capsula-ra2', title: 'Orientar-se en el cos humà' },
    fitxa: [
      { h: 'Posició anatòmica', p: 'Dret, cara i mirada endavant, braços al costat del cos amb els palmells endavant, peus junts i plans. Serveix de referència comuna per descriure qualsevol estructura.' },
      { h: 'Plans', table: [['Sagital', 'Dreta / esquerra'], ['Frontal (coronal)', 'Anterior / posterior'], ['Transversal', 'Superior / inferior']] },
      { h: 'Termes de direcció', table: [['Superior / inferior', 'Cap al cap / cap als peus'], ['Anterior / posterior', 'Davant / darrere'], ['Medial / lateral', 'A prop / lluny de la línia mitjana'], ['Proximal / distal', "A prop / lluny de l'arrel de l'extremitat"]] },
      { h: 'Posicions', p: 'Decúbit supí (panxa amunt), decúbit pron (panxa avall), decúbit lateral (de costat), Trendelenburg (cap més baix que els peus).' },
      { h: 'Cavitats', p: 'Dorsal: cranial i vertebral. Ventral: toràcica (cor i pulmons), abdominal i pelviana, separades pel diafragma.' },
      { h: 'Abdomen en 9 regions', p: "Fila superior: hipocondri dret, epigastri, hipocondri esquerre. Mitjana: flanc dret, mesogastri, flanc esquerre. Inferior: fossa ilíaca dreta, hipogastri, fossa ilíaca esquerra. La dreta és sempre la del pacient." },
    ],
    tasks: [
      { engine: 'label', plate: 'front', prompt: 'Arrossega cada nom a la seva regió corporal.', parts: ['frontal', 'orbitaria', 'cervical', 'deltoidal', 'pectoral', 'antebraquial', 'femoral', 'patellar'], ca: '2d' },
      { engine: 'label', plate: 'abdomen', prompt: "Arrossega cada nom a la seva regió abdominal (la dreta és la del pacient).", parts: ['hcd', 'epigastri', 'hce', 'flancd', 'mesogastri', 'flance', 'fid', 'hipogastri', 'fie'], ca: '2d' },
      { engine: 'cloze', prompt: 'Completa amb el terme de direcció adequat.', ca: '2c',
        text: "El colze és {proximal} respecte al canell. L'orella és {lateral} respecte a l'ull. El pit és {anterior} respecte a l'esquena. El nas és {superior} respecte a la boca. El canell és {distal} respecte a l'espatlla.", bank: ['medial', 'posterior', 'inferior'] },
      { engine: 'quiz', ca: '2b', items: [
        { q: 'El pla que divideix el cos en una meitat dreta i una d\'esquerra és el:', options: ['Sagital', 'Frontal', 'Transversal', 'Horitzontal'], answer: 0 },
        { q: 'Un TAC fa talls que separen la part superior de la inferior. Quin pla és?', options: ['Transversal', 'Sagital', 'Frontal', 'Coronal'], answer: 0 },
        { q: 'Un pacient estirat panxa avall està en:', options: ['Decúbit pron', 'Decúbit supí', 'Decúbit lateral', 'Trendelenburg'], answer: 0, ca: '2a' },
        { q: 'En posició anatòmica, els palmells de les mans miren:', options: ['Endavant', 'Endarrere', 'Cap al cos', 'Cap amunt'], answer: 0, ca: '2a' },
        { q: 'La posició amb el cap més baix que els peus és la de:', options: ['Trendelenburg', 'Fowler', 'Decúbit pron', 'Decúbit lateral'], answer: 0, ca: '2a' },
      ] },
      { engine: 'bins', prompt: 'A quina cavitat pertany cada òrgan?', ca: '2e', bins: ['Cranial', 'Vertebral', 'Toràcica', 'Abdominal', 'Pelviana'],
        items: [['Encèfal', 0], ['Medul·la espinal', 1], ['Cor', 2], ['Pulmons', 2], ['Fetge', 3], ['Estómac', 3], ['Bufeta urinària', 4], ['Úter', 4]] },
      { engine: 'region', figure: 'back', prompt: 'Toca la regió poplítia i la regió glútia.', answer: ['poplitia', 'glutia'], ca: '2d', why: 'La poplítia és darrere el genoll; la glútia, la natja.' },
      { engine: 'open', ca: '2a', prompt: 'Descriu la posició anatòmica de referència (com a mínim tres característiques) i explica per a què serveix.',
        concepts: [['dret', 'dempeus', 'bipedestació'], ['palmell', 'mans'], ['cara', 'mirada', 'endavant'], ['referència', 'descriure', 'comuna', 'mateix llenguatge', 'confusions']],
        model: "La persona és dreta, amb la cara i la mirada endavant, els braços al costat del cos amb els palmells de les mans endavant, i els peus junts. Serveix de referència comuna perquè tots els professionals descriguin la situació de les estructures de la mateixa manera, sigui quina sigui la postura real del pacient.",
        checklist: ['Dono almenys tres característiques', 'Explico que és una referència comuna', 'Faig servir els termes correctes'] },
    ],
  },

  /* =============================================================== RA3 */
  {
    id: 'ra3', ra: 'RA3', title: 'La malaltia', short: 'Malaltia', icon: 'pulse',
    video: { src: 'capsula-ra3', title: 'La història natural de la malaltia' },
    fitxa: [
      { h: 'Salut i malaltia', p: "La salut és un estat dinàmic de benestar físic, mental i social. La malaltia és una alteració amb una causa (etiologia), un mecanisme (patogènia) i unes manifestacions." },
      { h: 'Manifestacions', table: [['Signe', 'Objectiu: es veu o es mesura (febre mesurada, vòmit)'], ['Símptoma', 'Subjectiu: ho explica el pacient (dolor, nàusees)'], ['Síndrome', 'Conjunt de signes i símptomes que apareixen junts']] },
      { h: 'Fases', p: 'Prepatogènica (factors de risc) → patogènica (incubació en infeccions, latència en processos lents) → llindar clínic → clínica (pròdroms i període d\'estat) → resolució: curació, curació amb seqüeles, cronicitat o mort.' },
      { h: 'Incidències', table: [['Complicació', 'Nou problema que agreuja el curs'], ['Recaiguda', 'Tornen les manifestacions abans de curar-se'], ['Recidiva', 'Torna després de la curació'], ['Seqüela', 'Alteració que queda en curar-se']] },
      { h: 'Activitats clíniques', p: 'Diagnòstic: anamnesi → exploració → hipòtesi → proves complementàries → diagnòstic definitiu. Pronòstic: lleu, greu, reservat. Tractament: curatiu, simptomàtic, pal·liatiu; local o sistèmic.' },
      { h: 'Terminologia', table: [['-itis', 'Inflamació'], ['-àlgia', 'Dolor'], ['-ectomia', 'Extirpació'], ['-rrea / -rràgia', 'Flux / sagnat'], ['taqui- / bradi-', 'Ràpid / lent'], ['hiper- / hipo-', 'Excés / defecte']] },
    ],
    tasks: [
      { engine: 'order', prompt: 'Ordena la història natural de la malaltia.', ca: '3d',
        items: ['Fase prepatogènica (factors de risc)', 'Fase patogènica (incubació o latència)', 'Llindar clínic', 'Pròdroms', "Període d'estat", 'Resolució (curació, seqüela, cronicitat o mort)'] },
      { engine: 'bins', prompt: 'Classifica cada manifestació.', ca: '3c', bins: ['Signe', 'Símptoma'],
        items: [['Febre de 39 °C mesurada', 0], ['Erupció a la pell', 0], ['Pressió arterial alta mesurada', 0], ['Vòmit', 0], ['Mal de cap', 1], ['Nàusees', 1], ['Mareig', 1], ['Dispnea (sensació de falta d\'aire)', 1]] },
      { engine: 'match', prompt: 'Relaciona cada terme amb el seu significat.', ca: '3g', pairs: [
        ['Taquicàrdia', 'Ritme cardíac ràpid'], ['Cefalàlgia', 'Dolor de cap'], ['Gastritis', "Inflamació de l'estómac"], ['Nefrectomia', 'Extirpació del ronyó'],
        ['Hematúria', "Sang a l'orina"], ['Rinorrea', 'Flux abundant pel nas']] },
      { engine: 'bins', prompt: 'Classifica cada malaltia segons la seva etiopatogènia.', ca: '3c', bins: ['Infecciosa', 'Traumàtica', 'Vascular', 'Neoplàsia', 'Immunitària'],
        items: [['Grip', 0], ['Conjuntivitis bacteriana', 0], ['Fractura de canell', 1], ['Ictus', 2], ['Infart', 2], ['Melanoma', 3], ['Al·lèrgia al pol·len', 4]] },
      { engine: 'quiz', ca: '3e', items: [
        { q: "Una persona es cura d'una otitis, però al cap d'un mes torna a tenir-ne una. És una:", options: ['Recidiva', 'Recaiguda', 'Seqüela', 'Complicació'], answer: 0, why: 'Torna després de curar-se.' },
        { q: 'Un pronòstic «reservat» vol dir que:', options: ['No hi ha prou dades per preveure el curs', 'Es preveu la curació', 'Hi ha risc alt de mort', 'Els signes són estables'], answer: 0, ca: '3f' },
        { q: 'Quina prova d\'imatge utilitza ultrasons i no radiació ionitzant?', options: ['Ecografia', 'Radiografia', 'TC', 'Mamografia'], answer: 0, ca: '3f' },
        { q: 'El paracetamol per a la febre d\'una grip és un tractament:', options: ['Simptomàtic i sistèmic', 'Curatiu i local', 'Pal·liatiu i local', 'Curatiu i sistèmic'], answer: 0, ca: '3f', why: 'Alleuja manifestacions sense actuar sobre el virus i arriba a tot el cos per la sang.' },
        { q: 'La salut és:', options: ['Un estat dinàmic de benestar físic, mental i social', "L'absència de malaltia", 'Un estat fix que no canvia', 'Només el benestar físic'], answer: 0, ca: '3a' },
      ] },
      { engine: 'tf', ca: '3b', items: [
        ['La incubació és pròpia de les malalties infeccioses.', true, "És el temps entre l'entrada del microbi i les primeres manifestacions."],
        ['Un factor de risc garanteix que la malaltia aparegui.', false, "Només n'augmenta la probabilitat.", '3c'],
        ['Una malaltia crònica és la que comença de cop i dura pocs dies.', false, 'Aquesta és l\'aguda; la crònica persisteix molt temps.'],
        ['La semiologia estudia els signes i els símptomes.', true, '', '3g'],
      ] },
      { engine: 'open', ca: '3c', prompt: 'Explica la diferència entre una causa i un factor de risc i posa un exemple de factor de risc modificable.',
        concepts: [['produeix', 'provoca', 'origina'], ['probabilitat', 'augmenta', 'risc'], ['no garanteix', 'no sempre', 'pot no'], ['tabac', 'alimentació', 'sedentarisme', 'sol', 'alcohol', 'exercici', 'hàbit']],
        model: "La causa és el que produeix la malaltia (per exemple, el virus de la grip). Un factor de risc només n'augmenta la probabilitat, però no garanteix que aparegui. Un factor de risc modificable és el tabac, perquè la persona pot deixar de fumar.",
        checklist: ['Defineixo la causa', 'Defineixo el factor de risc', 'Poso un exemple modificable'] },
    ],
  },

  /* =============================================================== RA4 */
  {
    id: 'ra4', ra: 'RA4', title: 'Els sentits i la pell', short: 'Sentits', icon: 'eye',
    video: { src: 'vista-ca', title: 'Com veu l\'ull', extra: [['oida-ca', "L'oïda"], ['olfacte-ca', "L'olfacte"], ['gust-ca', 'El gust'], ['pell-ca', 'El tacte i la pell']] },
    fitxa: [
      { h: 'Com funciona un sentit', p: 'Receptor (capta l\'estímul) → nervi sensitiu (transmet l\'impuls) → centre nerviós (processa i genera la sensació) → resposta.' },
      { h: 'Receptors', table: [['Fotoreceptors', 'Llum (cons i bastons de la retina)'], ['Mecanoreceptors', 'Pressió, vibració i so (cèl·lules ciliades)'], ['Quimioreceptors', 'Substàncies químiques (gust i olfacte)'], ['Termoreceptors', 'Temperatura'], ['Nociceptors', 'Dolor']] },
      { h: 'Vista', p: 'Llum → còrnia → humor aquós → pupil·la → cristal·lí → humor vitri → retina (cons: color i detall a la fòvea; bastons: poca llum) → nervi òptic.' },
      { h: 'Oïda i equilibri', p: 'So → pavelló → conducte → timpà → martell, enclusa i estrep → finestra oval → còclea → nervi auditiu. Equilibri: vestíbul i canals semicirculars.' },
      { h: 'Olfacte i gust', p: "L'epiteli olfactori és a la part alta de les fosses nasals. La llengua detecta dolç, salat, àcid, amarg i umami. Sabor = gust + olfacte." },
      { h: 'Pell', p: 'Epidermis (epiteli queratinitzat, melanòcits, sense vasos) · dermis (connectiu, vasos, receptors, glàndules) · hipodermis (greix). Meissner: tacte fi; Pacini: pressió i vibració.' },
      { h: 'Patologies clau', table: [['Vista', 'Miopia, presbícia, cataracta, glaucoma, conjuntivitis'], ['Oïda', 'Otitis, tap de cerumen, hipoacúsia, acúfens, vertigen'], ['Olfacte i gust', 'Anòsmia, paròsmia, agèusia'], ['Pell', 'Cremades, psoriasi, acne, melanoma']] },
    ],
    tasks: [
      { engine: 'label', plate: 'ull', prompt: "Arrossega cada nom a la seva estructura de l'ull.", parts: ['cornia', 'iris', 'cristal', 'sclera', 'coroide', 'retina', 'fovea', 'nervi'], ca: '4c' },
      { engine: 'label', plate: 'orella', prompt: "Arrossega cada nom a la seva estructura de l'orella.", parts: ['pavello', 'conducte', 'timpa', 'martell', 'enclusa', 'estrep', 'canals', 'coclea'], ca: '4c' },
      { engine: 'label', plate: 'pell', prompt: 'Arrossega cada nom a la seva estructura de la pell.', parts: ['epidermis', 'dermis', 'hipodermis', 'meissner', 'pacini', 'sebacia', 'sudoripara', 'pel'], ca: '4m' },
      { engine: 'bins', prompt: 'Quin sentit afecta cada patologia?', ca: '4d', bins: ['Vista', 'Oïda', 'Olfacte i gust', 'Tacte i pell'],
        items: [['Cataracta', 0], ['Glaucoma', 0], ['Otitis externa', 1], ['Acúfens', 1], ['Vertigen (VPPB)', 1], ['Anòsmia', 2], ['Agèusia', 2], ['Psoriasi', 3], ['Melanoma', 3]] },
      { engine: 'order', prompt: 'Ordena el camí del so fins al cervell.', ca: '4b',
        items: ['Ona sonora', 'Pavelló auricular', 'Conducte auditiu extern', 'Timpà', 'Martell, enclusa i estrep', 'Finestra oval', 'Còclea (cèl·lules ciliades)', 'Nervi auditiu i escorça cerebral'] },
      { engine: 'match', prompt: 'Relaciona cada receptor amb el seu estímul.', ca: '4b', pairs: [
        ['Fotoreceptors', 'Llum'], ['Mecanoreceptors', 'Pressió, vibració i so'], ['Quimioreceptors', 'Substàncies químiques'], ['Termoreceptors', 'Temperatura'], ['Nociceptors', 'Dolor']] },
      { engine: 'open', ca: '4d', prompt: "Explica la diferència entre una hipoacúsia de transmissió i una de neurosensorial i posa una causa de cadascuna.",
        concepts: [['transmissió', 'conducció'], ['neurosensorial', 'percepció'], ['tap', 'cerumen', 'otitis', 'perforació', 'otosclerosi'], ['cèl·lules ciliades', 'còclea', 'nervi', 'soroll', 'presbiacúsia', 'edat', 'ototòxic']],
        model: "A la hipoacúsia de transmissió el so no arriba bé a l'orella interna perquè hi ha un problema a l'orella externa o mitjana, per exemple un tap de cerumen o una otitis. A la neurosensorial el so arriba, però hi ha una lesió de les cèl·lules ciliades de la còclea o del nervi auditiu, per exemple pel soroll (trauma acústic) o per l'edat (presbiacúsia).",
        checklist: ['Explico la de transmissió', 'Explico la neurosensorial', 'Dono una causa de cadascuna'] },
    ],
  },
];

/* =============================================================== Cas integrador */
export const BOSS = {
  id: 'boss', title: 'Cas integrador · El peu de la Dolors', icon: 'cross', unlock: 3,
  story: [
    "La Dolors té 61 anys i diabetis des de fa quinze. Arriba a la farmàcia i explica que fa dues setmanes es va fer una ferida a la planta del peu dret amb una sandàlia i que «no es cura».",
    "Diu que no li fa gaire mal i que per això no hi havia donat importància. A la ferida hi veus la vora vermella i una mica de supuració, i el termòmetre marca 37,9 °C.",
  ],
  tasks: [
    { engine: 'region', figure: 'front', prompt: 'On és el problema de la Dolors? Toca la regió del peu.', answer: ['pedia'], ca: '2d', why: 'En aquesta vista es veu el dors del peu (regió pèdia); la ferida és a la planta, la cara inferior del mateix peu.' },
    { engine: 'bins', prompt: 'Classifica les manifestacions de la Dolors.', ca: '3c', bins: ['Signe', 'Símptoma'],
      items: [['Vora vermella de la ferida', 0], ['Supuració', 0], ['37,9 °C mesurats', 0], ['Poc dolor', 1]] },
    { engine: 'quiz', ca: '4b', items: [
      { q: 'La Dolors gairebé no nota dolor. Quina és l\'explicació més probable en una persona diabètica?', options: ['Lesió dels nervis i dels receptors de la pell (neuropatia)', 'Que la ferida és molt superficial', 'Que la dermis no té receptors', 'Que el dolor és un signe'], answer: 0,
        why: 'La diabetis pot lesionar els nervis perifèrics: les terminacions lliures (nociceptors) no avisen del dolor.' },
      { q: 'La infecció de la ferida en una persona amb diabetis és, respecte a la diabetis, una:', options: ['Complicació', 'Seqüela', 'Recidiva', 'Pròdrom'], answer: 0, ca: '3e' },
      { q: 'Si la ferida arriba a la dermis, quin tipus de teixit està afectat?', options: ['Connectiu', 'Epitelial', 'Muscular', 'Nerviós'], answer: 0, ca: '1d' },
      { q: 'La diabetis de la Dolors, segons el temps d\'evolució, és una malaltia:', options: ['Crònica', 'Aguda', 'Subaguda', 'Resolta'], answer: 0, ca: '3b' },
    ] },
    { engine: 'label', plate: 'pell', prompt: 'Quins receptors haurien d\'avisar del dolor i del tacte? Arrossega els noms.', parts: ['lliures', 'meissner', 'epidermis', 'dermis'], ca: '4m' },
    { engine: 'decide', ca: '3f', prompt: 'Què fas amb la Dolors?', options: [
      { t: "Li dic que l'ha de veure avui el metge o la infermera del CAP (o urgències si no pot ser avui), sense posar-hi res pel seu compte, i que no camini descalça.", v: 'best',
        why: "Correcte: ferida infectada amb febre en una persona diabètica. El peu diabètic s'ha de valorar el mateix dia." },
      { t: "Li venc una pomada antibiòtica i que torni d'aquí a una setmana.", v: 'danger', why: "Una ferida infectada amb febre en un diabètic no pot esperar." },
      { t: 'Li dic que és normal que costi de curar i que esperi.', v: 'bad', why: 'Esperar pot fer que la infecció avanci.' },
      { t: 'La passo al farmacèutic perquè li faci una cura i ja està.', v: 'ok', why: 'El farmacèutic la pot orientar, però cal una valoració mèdica avui.' },
    ] },
    { engine: 'open', ca: '4m', prompt: "Explica a la Dolors per què la seva ferida és més perillosa que la d'una persona sense diabetis i què ha de fer cada dia per cuidar-se els peus.",
      concepts: [['sensibilitat', 'no nota', 'nervis', 'dolor'], ['infecció', 'infecta', 'curar', 'cicatritz'], ['mirar', 'revisar', 'inspeccionar', 'mirall'], ['calçat', 'descalça', 'mitjons', 'eixugar', 'sec', 'hidrat']],
      model: "Amb la diabetis els nervis del peu poden perdre sensibilitat, i per això no nota el dolor que avisa d'una ferida; a més, les ferides es curen pitjor i s'infecten més. Cada dia s'ha de mirar els peus (amb un mirall si cal), rentar-los i eixugar-los bé entre els dits, hidratar-los, no caminar mai descalça i portar calçat còmode i mitjons sense costures.",
      checklist: ['Explico la pèrdua de sensibilitat', 'Explico el risc d\'infecció i la mala cicatrització', 'Dono almenys dos consells diaris'] },
  ],
};

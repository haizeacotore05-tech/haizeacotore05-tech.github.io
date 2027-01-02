const {useState,useEffect,useRef,useMemo,useCallback} = React;

/* ============ NOVEDADES SEMANALES ============
   Viven en semanas/AAAA-MM-DD.json; construir.mjs las junta en novedades.js */
const SEMANAS = Array.isArray(window.MIRADERO_NOVEDADES) ? window.MIRADERO_NOVEDADES : [];
function sumar(tipo, lista){
  for(const s of SEMANAS){
    for(const x of (s[tipo]||[])) if(!lista.some(y=>y.id===x.id)) lista.push(x);
    const c=(s.CORRECCIONES||{})[tipo]||{};
    for(const id in c){ const y=lista.find(z=>z.id===id); if(y) Object.assign(y,c[id]); }
  }
}

/* ============ CONTENIDO REAL ============ */
const ENTRIES = [
 {id:"cornisa",term:"cornisa",cat:"arq",sub:"Remates y molduras",em:"📐",
  short:"Moldura horizontal que corona y remata la parte alta de un muro o edificio, sobresaliendo para desviar el agua de lluvia.",
  tech:"En el orden clásico es la parte superior del entablamento, situada sobre el friso; vuela sobre el plano de fachada mediante ménsulas o modillones.",
  reg:"culto · técnico",
  ex:["La cornisa proyecta una sombra que dibuja la línea del edificio contra el cielo.","Una cornisa muy volada protege mejor la fachada."],
  syn:["cornisamento","remate"],ant:[],rel:["moldura","alero","imposta","friso","ménsula"],
  etim:"Del italiano «cornice», y este del latín «coronis» (remate, coronación).",
  conf:[{t:"alero",n:"El alero pertenece al tejado (madera/teja y vuela con la cubierta); la cornisa es de obra o piedra y remata el muro."},{t:"imposta",n:"La imposta separa pisos a media altura; la cornisa remata arriba del todo."},{t:"moldura",n:"«Moldura» es cualquier perfil saliente; la cornisa es una moldura concreta de coronación."}],
  bilbao:"En la Gran Vía, las cornisas marcan con una sombra nítida el remate de cada edificio del Ensanche."},

 {id:"alero",term:"alero",cat:"arq",sub:"Cubiertas",em:"🏠",
  short:"Parte inferior del tejado que sobresale de la pared para alejar el agua de lluvia de la fachada.",
  tech:"Vuelo de la cubierta más allá del muro; su cara inferior puede quedar vista (con canecillos) o cerrarse con un sofito.",
  reg:"cotidiano · técnico",ex:["Nos guarecimos bajo el alero mientras escampaba."],
  syn:["vuelo del tejado"],ant:[],rel:["cornisa","canalón","canecillo","tejado"],
  etim:"De «ala», por semejanza con el vuelo del ala.",
  conf:[{t:"cornisa",n:"El alero es del tejado; la cornisa remata el muro y suele ser de piedra u obra."}],
  bilbao:"Los caseríos vascos tienen aleros muy salientes, pensados para un clima de mucha lluvia."},

 {id:"dintel",term:"dintel",cat:"arq",sub:"Vanos",em:"🚪",
  short:"Elemento horizontal que cubre la parte superior de un vano (puerta o ventana) y transmite su carga a las jambas.",
  tech:"Salva el hueco por flexión, a diferencia del arco, que trabaja por compresión; puede ser de piedra, madera, hierro u hormigón.",
  reg:"técnico",ex:["El dintel de piedra lleva grabada la fecha de la casa."],
  syn:["cargadero"],ant:[],rel:["jamba","vano","arco","umbral"],
  etim:"Del latín vulgar «limitāre», de «limes» (límite, umbral).",
  conf:[{t:"arco",n:"El arco salva el vano curvándose; el dintel lo hace con una pieza recta."},{t:"umbral",n:"El umbral es la parte baja del vano (el suelo de la puerta); el dintel, la de arriba."}],
  bilbao:"En el Casco Viejo abundan portadas con dinteles de piedra labrada sobre las puertas antiguas."},

 {id:"jamba",term:"jamba",cat:"arq",sub:"Vanos",em:"🚪",
  short:"Cada uno de los dos elementos verticales que sostienen el dintel o el arco a los lados de un vano.",
  tech:"Delimita lateralmente el hueco; su cara interior puede llevar derrame para dar más luz.",
  reg:"técnico",ex:["Las jambas de mármol enmarcan la entrada principal."],
  syn:[],ant:[],rel:["dintel","vano","quicio","mainel"],
  etim:"Del francés «jambe» (pierna).",
  conf:[{t:"quicio",n:"El quicio es la parte donde gira la puerta; la jamba es el lateral fijo del vano."}],
  bilbao:""},

 {id:"mensula",term:"ménsula",cat:"arq",sub:"Apoyos y voladizos",em:"🪜",
  short:"Elemento saliente empotrado en un muro que sirve de apoyo a una cornisa, un balcón, una estatua o una viga.",
  tech:"Voladizo estructural que traslada al muro la carga de lo que sostiene; suele decorarse en su cara vista.",
  reg:"técnico · culto",ex:["El balcón descansa sobre dos ménsulas de piedra."],
  syn:["repisa","cartela"],ant:[],rel:["voladizo","modillón","canecillo","balcón"],
  etim:"Del latín «mensula», diminutivo de «mensa» (mesa).",
  conf:[{t:"canecillo",n:"El canecillo es una ménsula pequeña, a menudo bajo el alero y típica del románico."},{t:"modillón",n:"El modillón es una ménsula ornamental que sostiene la cornisa, en serie."}],
  bilbao:"Muchos miradores del Ensanche se apoyan en ménsulas de piedra o de hierro fundido."},

 {id:"voladizo",term:"voladizo",cat:"arq",sub:"Apoyos y voladizos",em:"➡️",
  short:"Parte de una construcción que sobresale del plano de la fachada sin apoyo vertical debajo.",
  tech:"Trabaja en ménsula: se sostiene por empotramiento y no por columnas o muros bajo su borde.",
  reg:"técnico",ex:["El voladizo protege la entrada de la lluvia."],
  syn:["saliente","vuelo"],ant:["entrante","retranqueo"],rel:["ménsula","balcón","mirador","cornisa"],
  etim:"De «volar», por la sensación de estar «en el aire».",
  conf:[{t:"balcón",n:"El balcón es un tipo concreto de voladizo transitable con antepecho."}],
  bilbao:""},

 {id:"mirador",term:"mirador",cat:"arq",sub:"Vanos",em:"🪟",
  short:"Galería o balcón cerrado y acristalado que sobresale de la fachada y permite mirar la calle a resguardo.",
  tech:"Cuerpo volado y acristalado (a menudo en hierro y vidrio) que amplía la estancia y capta luz en climas lluviosos.",
  reg:"cotidiano · técnico",ex:["Desde el mirador se ve toda la calle sin salir de casa."],
  syn:["cierre acristalado","galería"],ant:[],rel:["balcón","voladizo","galería","ménsula"],
  etim:"De «mirar» + sufijo de lugar «-dor».",
  conf:[{t:"balcón",n:"El balcón está abierto al exterior; el mirador va cerrado con cristales."},{t:"galería",n:"La galería es un mirador largo y corrido, normalmente en la parte trasera."}],
  bilbao:"El mirador acristalado es una seña de identidad de Bilbao: nace del clima húmedo del Cantábrico y de las ganas de luz."},

 {id:"vano",term:"vano",cat:"arq",sub:"Vanos",em:"⬜",
  short:"Hueco o abertura practicada en un muro: una puerta, una ventana o un arco.",
  tech:"Interrupción del muro para paso o luz; su anchura libre se llama «luz» del vano.",
  reg:"técnico",ex:["La fachada ordena sus vanos en ejes verticales."],
  syn:["hueco","abertura"],ant:["macizo","paño","lienzo"],rel:["dintel","jamba","alféizar","luz"],
  etim:"Del latín «vanus» (vacío).",
  conf:[{t:"hueco",n:"«Hueco» es más coloquial y general; «vano» es el término técnico en arquitectura."},{t:"macizo",n:"El macizo es la parte llena del muro, lo contrario del vano."}],
  bilbao:"En la Gran Vía, la repetición rítmica de vanos da orden y elegancia a las fachadas."},

 {id:"silleria",term:"sillería",cat:"arq",sub:"Materiales y fábricas",em:"🧱",
  short:"Fábrica construida con sillares: piedras labradas en forma de bloque y colocadas en hiladas regulares con juntas finas.",
  tech:"Aparejo de piezas escuadradas asentadas por hiladas; expresa nobleza y solidez.",
  reg:"técnico",ex:["El zócalo es de sillería y las plantas altas, de ladrillo."],
  syn:[],ant:["mampostería"],rel:["sillar","mampostería","almohadillado","hilada"],
  etim:"De «sillar», y este del latín «sella».",
  conf:[{t:"mampostería",n:"La mampostería usa piedra sin labrar o poco labrada; la sillería, bloques bien escuadrados."},{t:"sillarejo",n:"El sillarejo son sillares pequeños e irregulares, menos noble que la sillería."}],
  bilbao:"La Diputación Foral luce una sillería noble de piedra caliza en toda su fachada."},

 {id:"sillar",term:"sillar",cat:"arq",sub:"Materiales y fábricas",em:"🪨",
  short:"Cada una de las piedras labradas en forma de bloque que forman la sillería.",
  tech:"Bloque escuadrado con caras planas, asentado por hiladas; puede ir liso o almohadillado.",
  reg:"técnico",ex:["Cada sillar lleva la marca del cantero que lo talló."],
  syn:[],ant:[],rel:["sillería","almohadillado","hilada","cantería"],
  etim:"Del latín «sella».",conf:[],bilbao:""},

 {id:"mamposteria",term:"mampostería",cat:"arq",sub:"Materiales y fábricas",em:"🪨",
  short:"Obra hecha con piedras sin labrar o toscamente labradas, unidas con mortero y colocadas sin hiladas regulares.",
  tech:"Fábrica de mampuestos; la careada muestra la cara vista, la ordinaria queda tosca o para revestir.",
  reg:"técnico",ex:["Los muros del caserío son de mampostería, con las esquinas de sillar."],
  syn:[],ant:["sillería"],rel:["sillería","mampuesto","mortero"],
  etim:"De «mampuesto» (lo puesto a mano).",
  conf:[{t:"sillería",n:"La sillería usa bloques labrados y regulares; la mampostería, piedra irregular."}],
  bilbao:"En la arquitectura popular vasca es común el muro de mampostería con las esquinas reforzadas de sillería."},

 {id:"almohadillado",term:"almohadillado",cat:"arq",sub:"Materiales y fábricas",em:"🧱",
  short:"Labra de los sillares en que la cara se resalta y las juntas se rehúnden, dando aspecto robusto.",
  tech:"Tratamiento de la piedra que marca las juntas con biseles o rebajes; frecuente en plantas bajas y esquinas.",
  reg:"técnico",ex:["El almohadillado da peso visual a la planta baja."],
  syn:[],ant:[],rel:["sillar","zócalo","rústico"],
  etim:"De «almohadilla», por el aspecto acolchado de cada piedra.",
  conf:[],bilbao:"En varios palacios del Ensanche el almohadillado de la planta baja transmite solidez frente a la ligereza de los pisos altos."},

 {id:"zocalo",term:"zócalo",cat:"arq",sub:"Basamentos",em:"📏",
  short:"Franja inferior de un muro o fachada, tratada de forma diferenciada y a menudo más resistente, sobre la que se asienta el resto.",
  tech:"Base corrida del edificio o del paramento; protege la parte baja de la humedad y los golpes.",
  reg:"cotidiano · técnico",ex:["El zócalo de granito resiste bien las salpicaduras."],
  syn:["basamento"],ant:["coronación"],rel:["basa","plinto","almohadillado"],
  etim:"Del italiano «zoccolo» (zueco, base).",
  conf:[{t:"plinto",n:"El plinto es la base cuadrada de una columna o pilastra; el zócalo recorre todo el muro."},{t:"basamento",n:"«Basamento» es la base completa de un edificio; el zócalo es su franja más baja y visible."}],
  bilbao:""},

 {id:"capitel",term:"capitel",cat:"arq",sub:"Órdenes y soportes",em:"🏛️",
  short:"Parte superior de una columna o pilastra que corona el fuste y recibe el peso; suele ir decorada.",
  tech:"Su forma define el orden: dórico (sobrio), jónico (volutas), corintio (hojas de acanto).",
  reg:"técnico",ex:["El capitel corintio se reconoce por sus hojas de acanto."],
  syn:[],ant:["basa"],rel:["fuste","basa","columna","ábaco","orden"],
  etim:"Del latín «capitellum», diminutivo de «caput» (cabeza).",
  conf:[{t:"ábaco",n:"El ábaco es la placa superior del propio capitel, sobre la que apoya el entablamento."}],
  bilbao:""},

 {id:"fuste",term:"fuste",cat:"arq",sub:"Órdenes y soportes",em:"🏛️",
  short:"Cuerpo o tronco de la columna, entre la basa y el capitel.",
  tech:"Puede ser liso o estriado; su leve ensanchamiento central se llama éntasis.",
  reg:"técnico",ex:["El fuste estriado juega con la luz al recorrerlo la sombra."],
  syn:["caña"],ant:[],rel:["capitel","basa","columna","éntasis"],
  etim:"Del latín «fustis» (palo, tronco).",conf:[],bilbao:""},

 {id:"pilastra",term:"pilastra",cat:"arq",sub:"Órdenes y soportes",em:"🏛️",
  short:"Pilar de sección rectangular adosado al muro, con función estructural o decorativa, que imita a una columna.",
  tech:"Sobresale ligeramente del paramento; suele tener basa y capitel como la columna a la que remeda.",
  reg:"técnico",ex:["Las pilastras dividen la fachada en tramos verticales."],
  syn:[],ant:[],rel:["columna","pilar","capitel"],
  etim:"Del italiano «pilastro».",
  conf:[{t:"columna",n:"La columna es exenta y de sección circular; la pilastra va pegada al muro y es rectangular."},{t:"pilar",n:"El pilar es un soporte de sección variable sin las partes del orden clásico."}],
  bilbao:""},

 {id:"arcomediopunto",term:"arco de medio punto",cat:"arq",sub:"Arcos y bóvedas",em:"🌉",
  short:"Arco con forma de media circunferencia, cuyo centro está en la línea de arranque.",
  tech:"Semicírculo perfecto; propio de lo románico y lo clásico, transmite empujes laterales al muro.",
  reg:"técnico",ex:["Los soportales se abren con arcos de medio punto."],
  syn:[],ant:[],rel:["dovela","clave","arco apuntado","enjuta"],
  etim:"«Medio punto» = media vuelta de compás.",
  conf:[{t:"arco apuntado",n:"El apuntado (gótico) se forma con dos arcos que se cortan en punta arriba."},{t:"arco de herradura",n:"El de herradura cierra más de medio círculo; es característico de lo islámico."}],
  bilbao:"La Plaza Nueva del Casco Viejo se rodea de soportales con arcos de medio punto."},

 {id:"dovela",term:"dovela",cat:"arq",sub:"Arcos y bóvedas",em:"🧩",
  short:"Cada una de las piezas en forma de cuña que, dispuestas en hilera, forman un arco o una bóveda.",
  tech:"Su geometría de cuña convierte el peso en empuje entre piezas; la del centro es la clave.",
  reg:"técnico",ex:["La clave es la última dovela que se coloca y cierra el arco."],
  syn:[],ant:[],rel:["clave","salmer","arco de medio punto"],
  etim:"Del francés «douelle».",
  conf:[{t:"clave",n:"La clave es la dovela central y más alta del arco."},{t:"salmer",n:"El salmer es la dovela de arranque, apoyada sobre la jamba o el pilar."}],
  bilbao:""},

 {id:"fronton",term:"frontón",cat:"arq",sub:"Remates y molduras",em:"🔺",
  short:"Remate triangular o curvo que corona una fachada, un pórtico o un vano, enmarcado por cornisas.",
  tech:"El paño interior del frontón se llama tímpano y suele albergar relieves.",
  reg:"técnico",ex:["Un frontón triangular corona la portada del templo."],
  syn:["frontispicio"],ant:[],rel:["tímpano","cornisa","portada"],
  etim:"Del francés «fronton», del latín «frons» (frente).",
  conf:[{t:"tímpano",n:"El tímpano es la superficie interior del frontón, donde va la decoración."}],
  bilbao:""},

 {id:"moldura",term:"moldura",cat:"arq",sub:"Remates y molduras",em:"〰️",
  short:"Perfil o resalte continuo, saliente o rehundido, que decora o subraya las líneas de un muro, un vano o una cornisa.",
  tech:"Elemento lineal (baquetón, gola, escocia, listel…) que crea juegos de luz y sombra.",
  reg:"técnico",ex:["Una fina moldura recorre el contorno de la ventana."],
  syn:["resalte"],ant:[],rel:["cornisa","imposta","friso","baquetón"],
  etim:"Del catalán «motlura», del latín «modulus».",
  conf:[{t:"cornisa",n:"La cornisa es una moldura concreta de coronación; «moldura» es el término genérico."}],
  bilbao:""},

 {id:"imposta",term:"imposta",cat:"arq",sub:"Remates y molduras",em:"➖",
  short:"Moldura horizontal que recorre la fachada marcando la separación entre pisos, o el punto de arranque de un arco.",
  tech:"Faja resaltada que ordena la lectura horizontal del edificio.",
  reg:"técnico",ex:["La imposta separa visualmente la planta noble de las superiores."],
  syn:["faja"],ant:[],rel:["cornisa","moldura"],
  etim:"Del italiano «imposta».",
  conf:[{t:"cornisa",n:"La imposta marca pisos a media altura; la cornisa remata la parte superior."}],
  bilbao:""},

 {id:"balaustrada",term:"balaustrada",cat:"arq",sub:"Cerramientos",em:"🏛️",
  short:"Barandilla formada por una serie de balaustres —pequeños pilares torneados— rematada por un pasamanos.",
  tech:"Antepecho calado que protege balcones, terrazas o escaleras dejando pasar la luz.",
  reg:"técnico",ex:["Una balaustrada de piedra corona la azotea."],
  syn:[],ant:[],rel:["balaustre","antepecho","barandilla"],
  etim:"Del italiano «balaustrata», de «balaustro».",
  conf:[{t:"antepecho",n:"El antepecho puede ser un muro ciego; la balaustrada es siempre calada, con balaustres."}],
  bilbao:""},

 {id:"ornamentacion",term:"ornamentación",cat:"arq",sub:"Decoración",em:"✨",
  short:"Conjunto de elementos decorativos que adornan una construcción o un objeto.",
  tech:"Repertorio ornamental (molduras, relieves, motivos vegetales, esculturas) aplicado sobre la estructura.",
  reg:"culto",ex:["La ornamentación se concentra en la portada."],
  syn:["ornato","decoración"],ant:["desnudez","sobriedad"],rel:["moldura","relieve","filigrana"],
  etim:"Del latín «ornamentum» (adorno).",
  conf:[{t:"ornato",n:"«Ornato» es sinónimo culto y algo más literario de ornamentación."}],
  bilbao:"El Palacio Chávarri despliega una ornamentación exuberante y deliberadamente asimétrica."},

 {id:"eclecticismo",term:"eclecticismo",cat:"arq",sub:"Estilos",em:"🎨",
  short:"Estilo que combina elementos de distintas épocas históricas en una misma obra; muy propio de la arquitectura burguesa del siglo XIX.",
  tech:"Selección libre de repertorios (clásico, gótico, renacentista…) según el gusto del arquitecto y del cliente.",
  reg:"culto · técnico",ex:["El eclecticismo permitía a cada burgués elegir el «traje» de su casa."],
  syn:[],ant:[],rel:["historicismo","modernismo","ornamentación"],
  etim:"Del griego «eklektikós» (que escoge).",
  conf:[{t:"historicismo",n:"El historicismo imita un solo estilo del pasado; el eclecticismo mezcla varios."}],
  bilbao:"Buena parte del Ensanche bilbaíno es de gusto ecléctico, fruto de la riqueza industrial de finales del XIX."},

 {id:"frondoso",term:"frondoso",cat:"nat",sub:"Adjetivos del paisaje",em:"🌳",
  short:"Que tiene muchas hojas y ramas; dicho de un lugar, cubierto de vegetación densa y abundante.",
  tech:"",reg:"culto · cotidiano",
  ex:["Un hayedo frondoso filtra la luz en verano.","El jardín, frondoso tras las lluvias, parecía otro."],
  syn:["exuberante","tupido","espeso","umbroso"],ant:["ralo","raquítico","yermo"],rel:["fronda","follaje","verdor"],
  etim:"Del latín «frondosus», de «frons, frondis» (follaje, fronda).",
  conf:[{t:"tupido",n:"«Tupido» insiste en lo denso y cerrado; «frondoso» añade idea de abundancia y lozanía."}],
  bilbao:"Los montes que rodean Bilbao, como el Pagasarri, se cubren de bosques frondosos."},

 {id:"anoso",term:"añoso",cat:"nat",sub:"Adjetivos del paisaje",em:"🌲",
  short:"Que tiene muchos años; se dice sobre todo de los árboles.",
  tech:"",reg:"culto · literario",
  ex:["Bajo el roble añoso se reunía todo el pueblo."],
  syn:["vetusto","centenario","longevo"],ant:["joven","nuevo"],rel:["añejo","secular"],
  etim:"De «año» + sufijo «-oso».",
  conf:[{t:"anciano",n:"«Anciano» se aplica a personas; para árboles y cosas viejas se prefiere «añoso» o «vetusto»."}],
  bilbao:"El Árbol de Gernika, un roble añoso, es símbolo de las libertades vascas."},

 {id:"petreo",term:"pétreo",cat:"nat",sub:"Adjetivos del paisaje",em:"🪨",
  short:"De piedra, o semejante a ella por su dureza y frialdad.",
  tech:"",reg:"culto · literario",
  ex:["El paisaje pétreo del monte se suaviza con el musgo."],
  syn:["rocoso","mineral","duro"],ant:["blando","mullido"],rel:["roca","sillería","cantería"],
  etim:"Del latín «petreus», de «petra» (piedra).",conf:[],bilbao:""},

 {id:"umbrio",term:"umbrío",cat:"nat",sub:"Adjetivos del paisaje",em:"🌑",
  short:"Dicho de un lugar: donde da poco el sol y suele haber sombra y humedad.",
  tech:"",reg:"culto",
  ex:["La ladera umbría se cubre de helechos y musgo."],
  syn:["sombrío","umbroso"],ant:["soleado","solano"],rel:["umbría","solana","fronda"],
  etim:"De «umbra» (sombra), del latín.",
  conf:[{t:"sombrío",n:"«Sombrío» puede describir también el ánimo (triste); «umbrío» es solo del lugar en sombra."}],
  bilbao:"En Euskadi, las laderas umbrías del norte guardan hayedos; las solanas, encinares."},

 {id:"escarpado",term:"escarpado",cat:"nat",sub:"Adjetivos del paisaje",em:"⛰️",
  short:"Dicho de una pendiente: muy inclinada, abrupta y de difícil acceso.",
  tech:"",reg:"cotidiano · culto",
  ex:["El sendero escarpado obliga a trepar los últimos metros."],
  syn:["abrupto","escabroso","empinado"],ant:["llano","suave","tendido"],rel:["risco","acantilado","talud"],
  etim:"De «escarpa», del italiano «scarpa».",conf:[],
  bilbao:"La costa vasca alterna playas con acantilados escarpados sobre el Cantábrico."},

 {id:"sinuoso",term:"sinuoso",cat:"nat",sub:"Adjetivos del paisaje",em:"🌊",
  short:"Que tiene ondulaciones, curvas o recodos; que no va en línea recta.",
  tech:"",reg:"culto",
  ex:["El río sigue un curso sinuoso entre los montes."],
  syn:["serpenteante","tortuoso","ondulante"],ant:["recto","rectilíneo"],rel:["meandro","recodo"],
  etim:"Del latín «sinuosus», de «sinus» (curva, seno).",
  conf:[{t:"tortuoso",n:"«Tortuoso» sugiere curvas difíciles o retorcidas; «sinuoso» es más neutro y elegante."}],
  bilbao:"La ría del Nervión dibuja un trazado sinuoso a su paso por Bilbao."},

 {id:"recio",term:"recio",cat:"nat",sub:"Adjetivos del paisaje",em:"💪",
  short:"Fuerte, robusto, vigoroso; resistente.",
  tech:"",reg:"culto · literario",
  ex:["Los recios muros de la basílica han resistido siglos.","Un viento recio barría la ría."],
  syn:["robusto","macizo","vigoroso","fornido"],ant:["endeble","débil","frágil"],rel:["firme","sólido"],
  etim:"Del latín «rigidus» (rígido).",conf:[],bilbao:""},

 {id:"patina",term:"pátina",cat:"nat",sub:"Materia y tiempo",em:"🥉",
  short:"Capa que el tiempo o el uso dejan sobre piedras, metales o muebles, y que se aprecia como signo de antigüedad.",
  tech:"En el bronce, capa verdosa de óxido; por extensión, huella estética del paso del tiempo.",
  reg:"culto",
  ex:["La estatua ha tomado una hermosa pátina verde."],
  syn:["herrumbre (en metal)","cardenillo"],ant:[],rel:["óxido","herrumbre","desgaste"],
  etim:"Del italiano «patina».",
  conf:[{t:"herrumbre",n:"La herrumbre es el óxido rojizo del hierro (deterioro); la pátina puede ser un valor estético."}],
  bilbao:"El hierro del Puente de Vizcaya ha ganado una pátina que cuenta su siglo largo sobre la ría."},

 {id:"hojarasca",term:"hojarasca",cat:"nat",sub:"Materia y tiempo",em:"🍂",
  short:"Conjunto de hojas secas caídas de los árboles.",
  tech:"En ecología, capa de restos vegetales que, al descomponerse, forma el mantillo del suelo.",
  reg:"cotidiano · culto",
  ex:["Los pasos crujían sobre la hojarasca del hayedo."],
  syn:["fronda seca"],ant:[],rel:["mantillo","fronda","otoño"],
  etim:"De «hoja» + sufijo «-arasca».",conf:[],
  bilbao:"En otoño, los hayedos de Euskadi cubren el suelo de una hojarasca cobriza."},

 {id:"lozano",term:"lozano",cat:"nat",sub:"Adjetivos del paisaje",em:"🌿",
  short:"Verde y vigoroso; lleno de frescura y vida (dicho de plantas, y también de personas).",
  tech:"",reg:"culto",
  ex:["La huerta luce lozana tras la lluvia."],
  syn:["fresco","vigoroso","exuberante"],ant:["mustio","marchito","ajado"],rel:["verdor","lozanía"],
  etim:"Quizá del latín «lautianus», de «lautus» (espléndido).",
  conf:[{t:"mustio",n:"«Mustio» es su antónimo: planta o ánimo decaído y sin frescura."}],bilbao:""},

 /* ====== VOCABULARIO COTIDIANO Y EXPRESIVO ====== */
 {id:"deambular",term:"deambular",cat:"vida",sub:"Verbos precisos",em:"🚶",
  short:"Andar de un lado a otro sin rumbo ni propósito fijo.",
  tech:"Sugiere movimiento pausado y algo errante, no un simple caminar.",reg:"culto · cotidiano",
  ex:["Deambulamos por el Casco Viejo sin plan, dejándonos llevar."],
  syn:["vagar","callejear","errar","merodear"],ant:["dirigirse","encaminarse"],rel:["pasear","vagar"],
  etim:"Del latín «deambulare» (pasear).",
  conf:[{t:"pasear",n:"Pasear se hace por gusto y a menudo con un rumbo; deambular es más sin dirección."}],
  conv:"Úsala cuando quieras contar que anduviste sin rumbo: «estuve deambulando un rato» suena mucho más rico que «andando por ahí»."},

 {id:"vislumbrar",term:"vislumbrar",cat:"vida",sub:"Verbos precisos",em:"👁️",
  short:"Ver algo de forma tenue o confusa; también, empezar a intuir algo.",
  tech:"Vale tanto para la vista (ver apenas) como para la mente (barruntar una idea).",reg:"culto",
  ex:["Entre la niebla se vislumbraba la ría.","Empiezo a vislumbrar una solución."],
  syn:["entrever","atisbar","intuir","barruntar"],ant:["distinguir","ver con claridad"],rel:["atisbar","nitido"],
  etim:"De «vislumbre», de «lumbre» (luz).",
  conf:[{t:"ver",n:"«Ver» es claro y directo; «vislumbrar» es percibir a medias, apenas."}],
  conv:"Perfecta para lo que se ve o se entiende a medias, sin afirmar del todo."},

 {id:"percatarse",term:"percatarse",cat:"vida",sub:"Verbos precisos",em:"💡",
  short:"Darse cuenta de algo, advertirlo.",
  tech:"Registro algo más cuidado que «darse cuenta», sin llegar a sonar solemne.",reg:"culto · cotidiano",
  ex:["No me percaté de que ya era tan tarde."],
  syn:["advertir","reparar en","notar","caer en la cuenta"],ant:["pasar por alto","ignorar"],rel:["advertir"],
  etim:"De «cata», mirar o probar.",
  conf:[{t:"darse cuenta",n:"Significan casi lo mismo; «percatarse» eleva un poco el registro."}],
  conv:"Alterna «me di cuenta» con «me percaté» para no repetir siempre lo mismo."},

 {id:"demorarse",term:"demorarse",cat:"vida",sub:"Verbos precisos",em:"⏳",
  short:"Tardar más de lo esperado; retrasarse o entretenerse.",
  tech:"Añade el matiz de retraso o dilación que «tardar» no siempre lleva.",reg:"culto · cotidiano",
  ex:["El tren se demoró y perdimos la conexión."],
  syn:["retrasarse","rezagarse","dilatarse","entretenerse"],ant:["apresurarse","adelantarse"],rel:["paulatino"],
  etim:"Del latín «demorari» (detenerse).",
  conf:[{t:"tardar",n:"«Tardar» es neutro; «demorarse» sugiere que el retraso es notable o molesto."}],
  conv:"«Perdona la demora» es una forma elegante y habitual de disculparse por un retraso."},

 {id:"rehuir",term:"rehuir",cat:"vida",sub:"Verbos precisos",em:"🙈",
  short:"Evitar a propósito algo o a alguien, apartarse de ello.",
  tech:"Lleva la idea de esquivar con reparo, no solo de evitar.",reg:"culto",
  ex:["Rehúye siempre las discusiones."],
  syn:["eludir","esquivar","evitar","escurrir el bulto"],ant:["afrontar","encarar","buscar"],rel:["sereno"],
  etim:"Del latín «refugere» (huir de).",
  conf:[{t:"evitar",n:"«Evitar» es más general; «rehuir» subraya que se esquiva deliberadamente."}],
  conv:"Útil para hablar de actitudes: «rehúye el conflicto», «no rehúyas el tema»."},

 {id:"hilvanar",term:"hilvanar",cat:"vida",sub:"Verbos precisos",em:"🧵",
  short:"Enlazar ideas o palabras con cierto orden; en costura, coser con puntadas provisionales.",
  tech:"Metáfora preciosa: unir por encima, de forma provisional pero con hilo conductor.",reg:"culto",
  ex:["Apenas pudo hilvanar dos frases de los nervios."],
  syn:["enlazar","ligar","encadenar","enhebrar"],ant:["deshilvanar","desconectar"],rel:["matizar"],
  etim:"De «hilván», costura provisional, de «hilo».",
  conf:[{t:"redactar",n:"«Hilvanar» sugiere unir sobre la marcha; «redactar» es escribir con cuidado y forma."}],
  conv:"«Hilvanar ideas» o «hilvanar un discurso» dan una imagen muy elegante de ir enlazando lo que dices."},

 {id:"matizar",term:"matizar",cat:"vida",sub:"Verbos precisos",em:"🎨",
  short:"Precisar o suavizar lo dicho añadiendo un detalle que afina el sentido.",
  tech:"Del color: introducir tonos intermedios. En el habla, evitar afirmaciones tajantes.",reg:"culto · cotidiano",
  ex:["Estoy de acuerdo, pero déjame matizar una cosa."],
  syn:["precisar","puntualizar","atenuar","afinar"],ant:["generalizar","exagerar"],rel:["hilvanar"],
  etim:"De «matiz», del francés antiguo «matiz».",
  conf:[{t:"corregir",n:"Matizar no niega lo dicho: lo afina. Corregir sí lo enmienda."}],
  conv:"«Yo lo matizaría» es una forma muy fina de discrepar a medias sin llevar la contraria del todo."},

 {id:"ameno",term:"ameno",cat:"vida",sub:"Adjetivos con carácter",em:"☺️",
  short:"Agradable, que entretiene y se disfruta sin esfuerzo.",
  tech:"Se aplica a charlas, lugares, lecturas o personas gratas.",reg:"culto · cotidiano",
  ex:["Fue una sobremesa muy amena."],
  syn:["agradable","entretenido","placentero","grato"],ant:["aburrido","tedioso","árido"],rel:["entranable","sobremesa"],
  etim:"Del latín «amoenus» (agradable).",
  conf:[{t:"divertido",n:"«Divertido» tira a la risa; «ameno» es un agrado más tranquilo y sostenido."}],
  conv:"Ideal para elogiar una conversación o una persona: «qué charla tan amena»."},

 {id:"entranable",term:"entrañable",cat:"vida",sub:"Adjetivos con carácter",em:"🤍",
  short:"Que despierta un afecto profundo y sincero.",
  tech:"Viene de «entrañas»: lo que se quiere desde muy dentro.",reg:"cotidiano · culto",
  ex:["Guardo un recuerdo entrañable de aquellos veranos."],
  syn:["querido","afectuoso","cercano","tierno"],ant:["frío","distante"],rel:["ameno","anoranza"],
  etim:"De «entrañas», del latín «interanea».",
  conf:[{t:"agradable",n:"Lo agradable gusta; lo entrañable, además, emociona y toca el afecto."}],
  conv:"Para personas, recuerdos o gestos que te llegan al corazón."},

 {id:"sobrio",term:"sobrio",cat:"vida",sub:"Adjetivos con carácter",em:"🖤",
  short:"Sencillo y sin excesos; moderado, contenido.",
  tech:"Elogio de la elegancia discreta, tanto en objetos como en el trato.",reg:"culto · cotidiano",
  ex:["Viste de forma sobria y elegante."],
  syn:["sencillo","moderado","austero","comedido"],ant:["recargado","excesivo","ostentoso"],rel:["templado"],
  etim:"Del latín «sobrius».",
  conf:[{t:"soso",n:"«Sobrio» es una elegancia sin adornos; «soso» es falta de gracia o sabor. No los confundas."}],
  conv:"Sirve para alabar lo que gusta precisamente por no recargarse."},

 {id:"genuino",term:"genuino",cat:"vida",sub:"Adjetivos con carácter",em:"✅",
  short:"Auténtico, verdadero, no imitado ni fingido.",
  tech:"Se dice de cosas y de personas: lo que es de verdad lo que parece.",reg:"culto · cotidiano",
  ex:["Su alegría era genuina, se le notaba."],
  syn:["auténtico","legítimo","puro","verdadero"],ant:["falso","artificial","impostado"],rel:["nitido"],
  etim:"Del latín «genuinus» (natural, propio).",
  conf:[{t:"original",n:"«Original» es que no es copia; «genuino» insiste en que es sincero y auténtico."}],
  conv:"Muy útil para elogiar la sinceridad de alguien: «una persona genuina»."},

 {id:"efimero",term:"efímero",cat:"vida",sub:"Adjetivos con carácter",em:"🌸",
  short:"Que dura muy poco tiempo, pasajero.",
  tech:"Del griego: literalmente, «de un solo día».",reg:"culto · literario",
  ex:["La belleza de los cerezos en flor es efímera."],
  syn:["fugaz","pasajero","breve","perecedero"],ant:["duradero","perenne","eterno"],rel:["anoranza","paulatino"],
  etim:"Del griego «ephḗmeros» (que dura un día).",
  conf:[{t:"breve",n:"«Breve» solo dice que es corto; «efímero» añade delicadeza y cierta melancolía."}],
  conv:"Da un tono poético al hablar de momentos que pasan rápido."},

 {id:"campechano",term:"campechano",cat:"vida",sub:"Adjetivos con carácter",em:"🤝",
  short:"Llano y afable en el trato, sin darse importancia.",
  tech:"Elogio de quien, pudiendo ser distante, es cercano y sencillo.",reg:"cotidiano",
  ex:["El jefe es muy campechano, se puede hablar con él de todo."],
  syn:["llano","afable","cercano","sencillo"],ant:["estirado","engreído","distante"],rel:["entranable"],
  etim:"Quizá de «Campeche», o de «campo» (gente llana).",
  conf:[{t:"simpático",n:"Simpático cae bien; campechano es, además, sencillo y sin aires pese a su posición."}],
  conv:"Muy español y muy útil para describir a alguien accesible y sin pretensiones."},

 {id:"taciturno",term:"taciturno",cat:"vida",sub:"Adjetivos con carácter",em:"🌫️",
  short:"Callado, de pocas palabras, con un aire algo triste o reconcentrado.",
  tech:"No es solo silencioso: sugiere un silencio melancólico.",reg:"culto",
  ex:["Estuvo taciturno toda la tarde, algo le rondaba."],
  syn:["silencioso","reservado","hosco","melancólico"],ant:["locuaz","parlanchín","expansivo"],rel:["melancolia","abatido"],
  etim:"Del latín «taciturnus», de «tacere» (callar).",
  conf:[{t:"tímido",n:"El tímido calla por apuro; el taciturno, por temperamento y con cierta sombra."}],
  conv:"Perfecta para describir un estado de ánimo cerrado y silencioso."},

 {id:"nitido",term:"nítido",cat:"vida",sub:"Adjetivos con carácter",em:"🔎",
  short:"Claro, limpio y bien definido; que se percibe sin confusión.",
  tech:"Vale para imágenes, sonidos, ideas o recuerdos.",reg:"culto · cotidiano",
  ex:["Guardo un recuerdo nítido de aquel día."],
  syn:["claro","diáfano","preciso","limpio"],ant:["borroso","confuso","difuso"],rel:["vislumbrar","genuino"],
  etim:"Del latín «nitidus» (brillante, limpio).",
  conf:[{t:"claro",n:"«Nítido» es un «claro» más fino: sugiere nitidez casi visual, sin ninguna borrosidad."}],
  conv:"Da precisión al hablar de recuerdos, ideas o explicaciones."},

 {id:"melancolia",term:"melancolía",cat:"vida",sub:"Estados de ánimo",em:"🌧️",
  short:"Tristeza suave y serena, a menudo por algo que se recuerda o se ha perdido.",
  tech:"No es dolor agudo: es una pena tranquila, casi dulce.",reg:"culto · cotidiano",
  ex:["El otoño le dejaba una melancolía agradable."],
  syn:["nostalgia","añoranza","morriña","tristeza serena"],ant:["euforia","alegría"],rel:["anoranza","taciturno"],
  etim:"Del griego «melankholía» (bilis negra), según la vieja teoría de los humores.",
  conf:[{t:"depresión",n:"La melancolía es un estado de ánimo pasajero; la depresión es una condición clínica. No son lo mismo."}],
  conv:"Palabra hermosa para nombrar esa tristeza tranquila que a veces no sabemos cómo llamar."},

 {id:"euforia",term:"euforia",cat:"vida",sub:"Estados de ánimo",em:"🎉",
  short:"Alegría intensa y exaltada, a veces desbordante.",
  tech:"Sensación de bienestar y entusiasmo por encima de lo normal.",reg:"culto · cotidiano",
  ex:["La ciudad vivió la victoria con euforia."],
  syn:["júbilo","exaltación","regocijo","entusiasmo"],ant:["abatimiento","desazón","apatía"],rel:["entusiasmo","abatido"],
  etim:"Del griego «euphoría» (capacidad de soportar bien; luego, bienestar).",
  conf:[{t:"alegría",n:"La alegría es serena y sostenible; la euforia es más intensa y suele durar poco."}],
  conv:"Para momentos de celebración fuera de lo común."},

 {id:"abatido",term:"abatido",cat:"vida",sub:"Estados de ánimo",em:"😔",
  short:"Desanimado y sin fuerzas anímicas; con la moral por los suelos.",
  tech:"Imagen de algo «derribado»: el ánimo caído.",reg:"culto · cotidiano",
  ex:["Tras la noticia se quedó abatido."],
  syn:["desanimado","decaído","alicaído","desmoralizado"],ant:["animado","pletórico","eufórico"],rel:["desazon","melancolia"],
  etim:"De «abatir», derribar.",
  conf:[{t:"triste",n:"La tristeza es una emoción; «abatido» añade que además faltan fuerzas y ánimo."}],
  conv:"Más expresivo que «triste» cuando alguien está hundido y sin energía."},

 {id:"sereno",term:"sereno",cat:"vida",sub:"Estados de ánimo",em:"🌊",
  short:"Tranquilo y en calma, sin agitación ni nervios.",
  tech:"También describe un cielo despejado y, como sustantivo antiguo, al vigilante nocturno.",reg:"culto · cotidiano",
  ex:["Mantuvo la calma, sereno, mientras todos se ponían nerviosos."],
  syn:["calmado","apacible","sosegado","templado"],ant:["agitado","inquieto","alterado"],rel:["templado","rehuir"],
  etim:"Del latín «serenus» (despejado, claro).",
  conf:[{t:"tranquilo",n:"Casi sinónimos; «sereno» sugiere una calma más honda, incluso ante la dificultad."}],
  conv:"Un elogio bonito: «mantener la serenidad» o «estar sereno» ante los problemas."},

 {id:"desazon",term:"desazón",cat:"vida",sub:"Estados de ánimo",em:"😟",
  short:"Inquietud o malestar interior difícil de precisar.",
  tech:"Ese desasosiego vago cuando algo no va bien pero no sabes qué.",reg:"culto",
  ex:["Sentía una desazón que no sabía explicar."],
  syn:["inquietud","zozobra","desasosiego","congoja"],ant:["sosiego","calma","serenidad"],rel:["abatido","sereno"],
  etim:"De «des-» + «sazón» (punto, buen estado): estar «fuera de sazón».",
  conf:[{t:"miedo",n:"El miedo tiene un objeto claro; la desazón es difusa, un malestar sin causa precisa."}],
  conv:"Muy útil para ese desasosiego que cuesta nombrar."},

 {id:"anoranza",term:"añoranza",cat:"vida",sub:"Estados de ánimo",em:"🕰️",
  short:"Pena o nostalgia por la ausencia de algo o alguien querido.",
  tech:"Es la emoción de «añorar»: echar de menos con cierta tristeza dulce.",reg:"culto · cotidiano",
  ex:["Le entró la añoranza de su pueblo."],
  syn:["nostalgia","morriña","melancolía"],ant:["olvido","indiferencia"],rel:["melancolia","entranable"],
  etim:"Del catalán «enyorança», del latín «ignorare» (no saber de alguien).",
  conf:[{t:"nostalgia",n:"Casi sinónimas; «morriña» es su versión más popular y del norte, muy usada por la tierra."}],
  conv:"Para hablar con delicadeza de lo que echas de menos."},

 {id:"hastio",term:"hastío",cat:"vida",sub:"Estados de ánimo",em:"😮‍💨",
  short:"Cansancio o aburrimiento profundo; hartazgo de algo repetido.",
  tech:"Más fuerte que el aburrimiento: es un rechazo por saturación.",reg:"culto",
  ex:["La rutina le producía un hastío insoportable."],
  syn:["tedio","aburrimiento","hartazgo","desgana"],ant:["entusiasmo","interés","ilusión"],rel:["euforia","entusiasmo"],
  etim:"Del latín «fastidium» (asco, disgusto).",
  conf:[{t:"aburrimiento",n:"El aburrimiento es pasajero; el hastío es hondo y viene de estar harto de algo."}],
  conv:"Cuando el simple «aburrimiento» se queda corto."},

 {id:"entusiasmo",term:"entusiasmo",cat:"vida",sub:"Estados de ánimo",em:"🔥",
  short:"Pasión, ilusión y ganas intensas ante algo.",
  tech:"En su origen griego, era una «inspiración divina».",reg:"cotidiano · culto",
  ex:["Habla de su proyecto con un entusiasmo contagioso."],
  syn:["ilusión","ardor","fervor","ganas"],ant:["apatía","desgana","hastío"],rel:["euforia","hastio"],
  etim:"Del griego «enthousiasmós» (inspiración, tener un dios dentro).",
  conf:[{t:"interés",n:"El interés es tranquilo; el entusiasmo es interés encendido, con energía y emoción."}],
  conv:"Contar algo «con entusiasmo» transmite mucho más que hacerlo «con ganas»."},

 {id:"apenas",term:"apenas",cat:"vida",sub:"Matices y tiempo",em:"⚖️",
  short:"Casi no, con dificultad o en muy poca cantidad; también, «justo cuando».",
  tech:"Adverbio finísimo para expresar lo escaso, y conjunción para lo inmediato.",reg:"cotidiano · culto",
  ex:["Apenas dormí anoche.","Apenas llegó, se puso a trabajar."],
  syn:["escasamente","casi no","difícilmente"],ant:["sobradamente","de sobra"],rel:["amenudo","paulatino"],
  etim:"De «a» + «penas» (con penas, con dificultad).",
  conf:[{t:"casi",n:"«Casi» apunta a lo que falta poco para lograrse; «apenas» subraya lo escaso o lo justo."}],
  conv:"Sustituye a «casi no» y suena más cuidado: «apenas comí», «apenas nos vemos»."},

 {id:"paulatino",term:"paulatino",cat:"vida",sub:"Matices y tiempo",em:"🐢",
  short:"Que ocurre poco a poco, de forma lenta y gradual.",
  tech:"Su adverbio, «paulatinamente», es muy útil en explicaciones.",reg:"culto",
  ex:["La mejora fue paulatina, casi imperceptible."],
  syn:["gradual","progresivo","pausado","escalonado"],ant:["brusco","repentino","súbito"],rel:["demorarse","desopeton"],
  etim:"Del latín «paulatim» (poco a poco).",
  conf:[{t:"lento",n:"«Lento» solo dice despacio; «paulatino» añade que avanza por grados, paso a paso."}],
  conv:"Ideal para describir cambios que suceden sin que apenas se noten."},

 {id:"desopeton",term:"de sopetón",cat:"vida",sub:"Matices y tiempo",em:"⚡",
  short:"De golpe, de forma brusca e inesperada.",
  tech:"Locución muy expresiva para lo repentino.",reg:"cotidiano",
  ex:["Me lo soltó de sopetón, sin avisar."],
  syn:["de repente","de golpe","súbitamente","sin previo aviso"],ant:["paulatinamente","poco a poco"],rel:["paulatino"],
  etim:"De «sopetón», golpe fuerte y repentino.",
  conf:[{t:"de repente",n:"Casi iguales; «de sopetón» es más coloquial y subraya lo brusco del momento."}],
  conv:"Da viveza a lo que pasa sin aviso: «apareció de sopetón»."},

 {id:"amenudo",term:"a menudo",cat:"vida",sub:"Matices y tiempo",em:"🔁",
  short:"Con frecuencia, muchas veces.",
  tech:"Locución adverbial que suena más natural que «frecuentemente».",reg:"cotidiano · culto",
  ex:["A menudo paseo por la ría al atardecer."],
  syn:["frecuentemente","con frecuencia","muchas veces"],ant:["rara vez","de vez en cuando","casi nunca"],rel:["apenas","paulatino"],
  etim:"De «menudo» (pequeño, repetido).",
  conf:[{t:"siempre",n:"«A menudo» es muchas veces, no todas; «siempre» no admite excepción."}],
  conv:"Escríbela en dos palabras («a menudo»), nunca junta. Enriquece cualquier relato cotidiano."},

 {id:"alapostre",term:"a la postre",cat:"vida",sub:"Matices y tiempo",em:"🏁",
  short:"Al final, a fin de cuentas, cuando todo se resuelve.",
  tech:"Locución elegante para cerrar una idea o un relato.",reg:"culto",
  ex:["Discutimos mucho, pero a la postre nos pusimos de acuerdo."],
  syn:["al final","en definitiva","al fin y al cabo","a fin de cuentas"],ant:["de entrada","en un principio"],rel:["afindecuentas","noobstante"],
  etim:"De «postre», lo último (de «postrero»).",
  conf:[{t:"al final",n:"Significan lo mismo; «a la postre» es más culto y da un cierre más literario."}],
  conv:"Buen recambio de «al final» para no repetirlo siempre."},

 {id:"noobstante",term:"no obstante",cat:"vida",sub:"Conectores al hablar",em:"↩️",
  short:"Sin embargo, a pesar de lo dicho.",
  tech:"Conector adversativo culto para contraponer con elegancia.",reg:"culto",
  ex:["Llovía a mares; no obstante, salimos a caminar."],
  syn:["sin embargo","con todo","aun así","empero"],ant:["por tanto","por eso"],rel:["encambio","porconsiguiente"],
  etim:"De «obstar» (impedir): «sin que eso lo impida».",
  conf:[{t:"sin embargo",n:"Equivalen; «no obstante» sube el registro y suena más formal."}],
  conv:"Perfecta para escritos y para hablar con más soltura al contraponer ideas."},

 {id:"porconsiguiente",term:"por consiguiente",cat:"vida",sub:"Conectores al hablar",em:"➡️",
  short:"Como consecuencia de lo anterior, por lo tanto.",
  tech:"Conector consecutivo para encadenar causa y efecto.",reg:"culto",
  ex:["No estudió; por consiguiente, suspendió."],
  syn:["por (lo) tanto","así pues","en consecuencia","de ahí que"],ant:["no obstante","sin embargo"],rel:["noobstante","dehecho"],
  etim:"De «consiguiente», lo que sigue de algo.",
  conf:[{t:"porque",n:"«Porque» introduce la causa; «por consiguiente» introduce la consecuencia. Van al revés."}],
  conv:"Da orden lógico a lo que explicas: útil para argumentar."},

 {id:"dehecho",term:"de hecho",cat:"vida",sub:"Conectores al hablar",em:"✔️",
  short:"En realidad; se usa para reforzar o confirmar lo que se dice, a veces añadiendo algo más fuerte.",
  tech:"Marcador que aporta énfasis y da naturalidad al discurso.",reg:"cotidiano · culto",
  ex:["No me molesta; de hecho, me alegra."],
  syn:["en realidad","en efecto","es más"],ant:[],rel:["porconsiguiente","encambio"],
  etim:"Calco del latín «de facto» (en la práctica).",
  conf:[{t:"en cambio",n:"«De hecho» refuerza; «en cambio» contrapone. No son intercambiables."}],
  conv:"Muy usado al hablar: hace que suenes fluido y natural."},

 {id:"encambio",term:"en cambio",cat:"vida",sub:"Conectores al hablar",em:"⇄",
  short:"Por el contrario; introduce una idea que contrasta con la anterior.",
  tech:"Conector de contraste muy natural en la conversación.",reg:"cotidiano · culto",
  ex:["A mí me gusta el mar; ella, en cambio, prefiere la montaña."],
  syn:["por el contrario","sin embargo","mientras que"],ant:["igualmente","del mismo modo"],rel:["noobstante","dehecho"],
  etim:"De «cambio», del latín tardío «cambium».",
  conf:[{t:"además",n:"«Además» suma en la misma línea; «en cambio» opone dos cosas distintas."}],
  conv:"Comodísimo para comparar gustos, opiniones o situaciones."},

 {id:"afindecuentas",term:"a fin de cuentas",cat:"vida",sub:"Conectores al hablar",em:"🧮",
  short:"Después de todo, considerándolo bien; al final de la reflexión.",
  tech:"Marcador para cerrar un razonamiento poniendo las cosas en perspectiva.",reg:"cotidiano · culto",
  ex:["A fin de cuentas, lo importante es que estáis bien."],
  syn:["al fin y al cabo","después de todo","a la postre","en definitiva"],ant:["de entrada","para empezar"],rel:["alapostre","noobstante"],
  etim:"De «cuenta», hacer balance al final.",
  conf:[{t:"por cierto",n:"«Por cierto» cambia de tema; «a fin de cuentas» concluye y resume. Opuestos en función."}],
  conv:"Da un cierre reflexivo y relativiza: muy útil para consolar o quitar hierro."},

 {id:"dichoseadepaso",term:"dicho sea de paso",cat:"vida",sub:"Conectores al hablar",em:"💬",
  short:"Se usa para introducir un comentario secundario, sin darle demasiada importancia.",
  tech:"Marcador para deslizar un apunte incidental con elegancia.",reg:"culto · cotidiano",
  ex:["El plan salió bien; dicho sea de paso, gracias a ti."],
  syn:["por cierto","entre paréntesis","a todo esto"],ant:[],rel:["afindecuentas","dehecho"],
  etim:"Literalmente, «dicho al pasar».",
  conf:[{t:"a fin de cuentas",n:"Este añade un inciso al margen; «a fin de cuentas» concluye el razonamiento."}],
  conv:"Perfecta para colar un cumplido o un apunte sin solemnidad."},

 {id:"sobremesa",term:"sobremesa",cat:"vida",sub:"Palabras con sabor",em:"☕",
  short:"Rato de charla que se pasa a la mesa después de comer, sin levantarse.",
  tech:"Una costumbre —y una palabra— muy española, sin equivalente exacto en otros idiomas.",reg:"cotidiano",
  ex:["Se nos hizo de noche en la sobremesa."],
  syn:["tertulia (tras la comida)"],ant:[],rel:["ameno","cotidiano"],
  etim:"De «sobre» + «mesa» (sobre la mesa).",
  conf:[{t:"merienda",n:"La merienda es una comida ligera; la sobremesa es la conversación tras comer."}],
  conv:"Una joya del español cotidiano: nombra algo que en otras lenguas hay que explicar con una frase entera."},

 {id:"friolero",term:"friolero",cat:"vida",sub:"Palabras con sabor",em:"🧣",
  short:"Que es muy sensible al frío y lo siente enseguida.",
  tech:"Adjetivo cotidiano para quien siempre tiene frío.",reg:"cotidiano",
  ex:["Soy muy friolera: en cuanto refresca, saco la manta."],
  syn:["friolento (Am.)"],ant:["caluroso"],rel:["templado","acurrucarse"],
  etim:"De «frío».",
  conf:[{t:"caluroso",n:"El caluroso sufre el calor; el friolero, el frío. Son opuestos."}],
  conv:"Palabra utilísima del día a día que mucha gente sustituye por rodeos como «me da mucho el frío»."},

 {id:"madrugar",term:"madrugar",cat:"vida",sub:"Palabras con sabor",em:"🌅",
  short:"Levantarse muy temprano, al amanecer o antes.",
  tech:"Tiene refrán propio: «A quien madruga, Dios le ayuda».",reg:"cotidiano",
  ex:["Mañana toca madrugar para coger el tren."],
  syn:["levantarse temprano"],ant:["dormir hasta tarde","remolonear"],rel:["cotidiano","apenas"],
  etim:"De «madrugada», del latín «maturicare» (apresurar).",
  conf:[{t:"amanecer",n:"«Amanecer» lo hace el día; «madrugar» lo hace la persona que se levanta pronto."}],
  conv:"Un solo verbo dice lo que en otros idiomas son varias palabras: aprovecha esa economía."},

 {id:"antojo",term:"antojo",cat:"vida",sub:"Palabras con sabor",em:"🍫",
  short:"Deseo pasajero y caprichoso de algo, sobre todo de comer.",
  tech:"También, esos deseos repentinos del embarazo.",reg:"cotidiano",
  ex:["Me ha entrado el antojo de un chocolate."],
  syn:["capricho","gana","apetencia"],ant:["desgana"],rel:["cotidiano","euforia"],
  etim:"De «ante ojo», lo que se pone delante de los ojos.",
  conf:[{t:"necesidad",n:"El antojo es un capricho pasajero; la necesidad es algo que de verdad hace falta."}],
  conv:"«Se me ha antojado…» es una forma coloquial y expresiva de decir que te apetece algo de repente."},

 {id:"acurrucarse",term:"acurrucarse",cat:"vida",sub:"Palabras con sabor",em:"🫂",
  short:"Encogerse y recogerse sobre uno mismo, buscando calor o cobijo.",
  tech:"Gesto tierno: hacerse un ovillo pegado a algo o a alguien.",reg:"cotidiano",
  ex:["Se acurrucó bajo la manta con un libro."],
  syn:["arrebujarse","ovillarse","apretujarse"],ant:["estirarse","desperezarse"],rel:["friolero","templado"],
  etim:"De origen expresivo, emparentado con «cuclillas».",
  conf:[{t:"esconderse",n:"Esconderse es no dejarse ver; acurrucarse es recogerse buscando abrigo o cariño."}],
  conv:"Una palabra con mucha ternura para escenas de invierno, cariño o descanso."},

 {id:"templado",term:"templado",cat:"vida",sub:"Palabras con sabor",em:"🌤️",
  short:"Ni frío ni caliente; y, dicho de una persona, sereno y con dominio de sí.",
  tech:"Doble uso precioso: temperatura suave y carácter equilibrado.",reg:"cotidiano · culto",
  ex:["El agua está templada, se puede uno bañar.","Es un tipo templado, no se altera por nada."],
  syn:["tibio (temperatura)","sereno","ecuánime"],ant:["gélido","hirviendo","impulsivo"],rel:["sereno","sobrio"],
  etim:"De «templar», del latín «temperare» (moderar).",
  conf:[{t:"tibio",n:"Para temperatura son casi iguales; solo «templado» sirve además para el carácter sereno."}],
  conv:"Aprovecha su doble sentido: se puede decir de una tarde y de una persona."},

 {id:"cotidiano",term:"cotidiano",cat:"vida",sub:"Palabras con sabor",em:"📅",
  short:"De todos los días, habitual, propio de la vida diaria.",
  tech:"Da un tono cuidado a lo que, si no, llamaríamos «de siempre».",reg:"culto · cotidiano",
  ex:["Encuentra belleza en las cosas cotidianas."],
  syn:["diario","habitual","ordinario","rutinario"],ant:["extraordinario","excepcional","insólito"],rel:["sobremesa","ameno"],
  etim:"Del latín «quotidianus», de «quotidie» (cada día).",
  conf:[{t:"rutinario",n:"«Cotidiano» es neutro (de cada día); «rutinario» añade cierto matiz de monotonía."}],
  conv:"Eleva el registro al hablar de la vida diaria: «lo cotidiano» suena mejor que «lo de siempre»."},

 /* ====== MÁS ARQUITECTURA ====== */
 {id:"contrafuerte",term:"contrafuerte",cat:"arq",sub:"Apoyos y voladizos",em:"🧱",
  short:"Refuerzo de obra adosado por fuera a un muro para contrarrestar los empujes que recibe, sobre todo los de las bóvedas.",
  tech:"Machón saliente que estabiliza el muro; en el gótico evoluciona hacia el arbotante, que traslada el empuje a distancia.",
  reg:"técnico",ex:["Los contrafuertes sostienen el muro de la iglesia."],
  syn:["estribo","machón"],ant:[],rel:["arcomediopunto","dovela","silleria"],
  etim:"De «contra» + «fuerte».",
  conf:[{t:"pilastra",n:"La pilastra es sobre todo decorativa y va en fachada; el contrafuerte es estructural y contrarresta empujes."}],
  bilbao:"En la Basílica de Begoña puedes observar cómo los muros se refuerzan para aguantar el peso de las bóvedas."},

 {id:"arquitrabe",term:"arquitrabe",cat:"arq",sub:"Órdenes y soportes",em:"🏛️",
  short:"Parte inferior del entablamento clásico: la viga que descansa directamente sobre los capiteles de las columnas.",
  tech:"Es el elemento que salva el vano entre columnas; sobre él van el friso y la cornisa.",
  reg:"técnico",ex:["El arquitrabe une las columnas del pórtico."],
  syn:["epistilo"],ant:[],rel:["friso","cornisa","capitel","fuste"],
  etim:"Del italiano «architrave» (viga maestra).",
  conf:[{t:"dintel",n:"El dintel cubre un vano en un muro; el arquitrabe es el dintel del orden clásico, apoyado en columnas."}],
  bilbao:""},

 {id:"friso",term:"friso",cat:"arq",sub:"Remates y molduras",em:"➖",
  short:"Franja horizontal, a menudo decorada, situada entre el arquitrabe y la cornisa; por extensión, cualquier banda ornamental corrida.",
  tech:"En el orden clásico acoge relieves (metopas y triglifos en el dórico).",
  reg:"técnico",ex:["Un friso de relieves recorre toda la fachada."],
  syn:["cenefa","banda"],ant:[],rel:["arquitrabe","cornisa","moldura","ornamentacion"],
  etim:"Del francés «frise».",
  conf:[{t:"cenefa",n:"La cenefa es una banda decorativa menor; el friso es más ancho y arquitectónico."}],
  bilbao:""},

 {id:"roseton",term:"rosetón",cat:"arq",sub:"Vanos",em:"🌹",
  short:"Ventana circular grande, calada con tracería de piedra, típica de las fachadas góticas.",
  tech:"Vano circular que ilumina la nave; su tracería forma un dibujo radial como una rosa.",
  reg:"técnico",ex:["El rosetón tiñe de colores el interior al atardecer."],
  syn:["roseta"],ant:[],rel:["vano","ornamentacion","celosia"],
  etim:"Aumentativo de «roseta», por su forma de rosa.",
  conf:[{t:"óculo",n:"El óculo es un vano circular simple y pequeño; el rosetón es grande y con tracería."}],
  bilbao:""},

 {id:"gargola",term:"gárgola",cat:"arq",sub:"Cubiertas",em:"🐉",
  short:"Caño saliente, a menudo tallado con figura de animal o monstruo, que expulsa lejos del muro el agua de lluvia del tejado.",
  tech:"Desagüe volado que evita que el agua resbale por la fachada y la deteriore.",
  reg:"técnico · cotidiano",ex:["Las gárgolas escupen el agua a varios metros del muro."],
  syn:[],ant:[],rel:["canalon","alero","ornamentacion"],
  etim:"Del francés «gargouille», relacionado con «garganta».",
  conf:[{t:"canalón",n:"El canalón recoge el agua a lo largo del alero; la gárgola la expulsa por un punto, lejos del muro."}],
  bilbao:""},

 {id:"celosia",term:"celosía",cat:"arq",sub:"Cerramientos",em:"🪟",
  short:"Enrejado o entramado que cierra un vano permitiendo ver sin ser visto y tamizando la luz y el aire.",
  tech:"Cierre calado (de madera, piedra o metal) que controla luz, ventilación e intimidad.",
  reg:"técnico · cotidiano",ex:["La celosía deja pasar la brisa y la luz filtrada."],
  syn:["enrejado","mashrabiya (árabe)"],ant:[],rel:["vano","balaustrada","roseton"],
  etim:"De «celos»: se miraba tras ella sin ser visto.",
  conf:[{t:"persiana",n:"La persiana es móvil y moderna; la celosía es un cerramiento fijo y calado."}],
  bilbao:""},

 {id:"marquesina",term:"marquesina",cat:"arq",sub:"Cubiertas",em:"☂️",
  short:"Cubierta ligera que vuela sobre una entrada, un andén o una acera para proteger de la lluvia y el sol.",
  tech:"Voladizo de protección, a menudo de hierro y vidrio, sin apoyos que estorben el paso.",
  reg:"cotidiano · técnico",ex:["Esperamos el autobús bajo la marquesina."],
  syn:["visera","voladizo de acceso"],ant:[],rel:["voladizo","alero","vano"],
  etim:"Del francés «marquise».",
  conf:[{t:"alero",n:"El alero es el vuelo del propio tejado; la marquesina es una cubierta añadida sobre un acceso o andén."}],
  bilbao:"Las estaciones históricas de Bilbao conservan marquesinas de hierro y vidrio sobre los andenes."},

 {id:"abside",term:"ábside",cat:"arq",sub:"Arcos y bóvedas",em:"⛪",
  short:"Parte del templo, normalmente semicircular y abovedada, situada en la cabecera, detrás del altar.",
  tech:"Remata la nave principal; suele cubrirse con una bóveda de cuarto de esfera (de horno).",
  reg:"técnico",ex:["El ábside románico se decora con arquerías ciegas."],
  syn:[],ant:[],rel:["arcomediopunto","dovela","contrafuerte"],
  etim:"Del griego «hapsís» (bóveda, arco).",
  conf:[{t:"nave",n:"La nave es el espacio alargado por donde se camina; el ábside es su remate curvo en la cabecera."}],
  bilbao:""},

 /* ====== MÁS VOCABULARIO ====== */
 {id:"cerciorarse",term:"cerciorarse",cat:"vida",sub:"Verbos precisos",em:"🔒",
  short:"Asegurarse de algo con certeza, comprobándolo.",
  tech:"Va un paso más allá de «mirar»: es confirmar hasta quedar seguro.",reg:"culto",
  ex:["Se cercioró de que la puerta quedaba cerrada."],
  syn:["asegurarse","verificar","confirmar","constatar"],ant:["dudar","suponer"],rel:["percatarse","nitido"],
  etim:"Del latín «certiorare», de «certus» (cierto).",
  conf:[{t:"enterarse",n:"«Enterarse» es llegar a saber algo; «cerciorarse» es comprobarlo hasta estar seguro."}],
  conv:"Útil cuando quieres decir que no te fías de la primera impresión y lo compruebas."},

 {id:"atenuar",term:"atenuar",cat:"vida",sub:"Verbos precisos",em:"🔅",
  short:"Suavizar o disminuir la intensidad de algo.",
  tech:"Sirve para luz, dolor, sonidos, tensiones o palabras.",reg:"culto · cotidiano",
  ex:["Las cortinas atenúan la luz de la tarde."],
  syn:["suavizar","mitigar","aminorar","amortiguar"],ant:["intensificar","acentuar","agravar"],rel:["matizar","sutil"],
  etim:"Del latín «attenuare» (adelgazar).",
  conf:[{t:"eliminar",n:"Atenuar rebaja, no quita del todo; eliminar hace desaparecer."}],
  conv:"Muy preciso para hablar de rebajar algo sin suprimirlo: «atenuar el golpe», «atenuar una crítica»."},

 {id:"conciso",term:"conciso",cat:"vida",sub:"Adjetivos con carácter",em:"✂️",
  short:"Que dice mucho con pocas palabras: breve y preciso.",
  tech:"Elogio del que no se enreda y va al grano sin perder contenido.",reg:"culto · cotidiano",
  ex:["Dio una respuesta concisa y clara."],
  syn:["escueto","sucinto","lacónico","parco"],ant:["prolijo","farragoso","enrevesado"],rel:["nitido","sobrio"],
  etim:"Del latín «concisus» (cortado).",
  conf:[{t:"escueto",n:"«Escueto» a veces suena a seco o insuficiente; «conciso» siempre es un elogio: breve pero completo."}],
  conv:"Perfecta para valorar a quien se explica bien sin irse por las ramas."},

 {id:"diafano",term:"diáfano",cat:"vida",sub:"Adjetivos con carácter",em:"💧",
  short:"Muy claro y transparente; dicho de un espacio, luminoso y despejado.",
  tech:"Vale para el aire, el agua, una idea o una estancia sin tabiques.",reg:"culto",
  ex:["El cielo estaba diáfano tras la tormenta.","Un loft diáfano, sin apenas paredes."],
  syn:["transparente","cristalino","nítido","despejado"],ant:["opaco","turbio","confuso"],rel:["nitido","sutil"],
  etim:"Del griego «diaphanḗs» (que deja pasar la luz).",
  conf:[{t:"claro",n:"«Diáfano» es un «claro» más intenso: sugiere transparencia total, sin ninguna sombra."}],
  conv:"Se usa mucho en arquitectura («espacio diáfano») y para ideas muy nítidas."},

 {id:"ecuanime",term:"ecuánime",cat:"vida",sub:"Adjetivos con carácter",em:"⚖️",
  short:"Justo y equilibrado al juzgar, sin dejarse llevar por preferencias.",
  tech:"De ánimo igual: ni se inclina por interés ni pierde la calma.",reg:"culto",
  ex:["Fue un árbitro ecuánime, imparcial con los dos equipos."],
  syn:["imparcial","justo","equilibrado","sereno"],ant:["parcial","arbitrario","sesgado"],rel:["sereno","templado"],
  etim:"Del latín «aequanimis» (de ánimo igual).",
  conf:[{t:"indiferente",n:"El indiferente no se implica; el ecuánime sí juzga, pero con equilibrio y justicia."}],
  conv:"Un elogio serio para quien mantiene la justicia y la calma al decidir."},

 {id:"elocuente",term:"elocuente",cat:"vida",sub:"Adjetivos con carácter",em:"🗣️",
  short:"Que habla con fuerza y convicción; también, algo tan expresivo que habla por sí solo.",
  tech:"Se dice de personas y también de gestos, silencios o datos muy reveladores.",reg:"culto",
  ex:["Fue un discurso elocuente.","Su silencio fue de lo más elocuente."],
  syn:["expresivo","persuasivo","convincente","revelador"],ant:["inexpresivo","soso"],rel:["conciso","genuino"],
  etim:"Del latín «eloquens», de «eloqui» (hablar bien).",
  conf:[{t:"hablador",n:"El hablador dice mucho; el elocuente convence y emociona con lo que dice."}],
  conv:"Sirve tanto para un buen orador como para un gesto que «lo dice todo»."},

 {id:"insolito",term:"insólito",cat:"vida",sub:"Adjetivos con carácter",em:"❗",
  short:"Raro y poco frecuente; que sorprende por salirse de lo habitual.",
  tech:"Literalmente, «no acostumbrado».",reg:"culto · cotidiano",
  ex:["Un calor insólito para estar en noviembre."],
  syn:["inusual","inusitado","inaudito","extraordinario"],ant:["común","corriente","habitual"],rel:["cotidiano","nitido"],
  etim:"Del latín «insolitus» (no acostumbrado).",
  conf:[{t:"raro",n:"«Raro» puede sonar a extraño o defectuoso; «insólito» subraya que es sorprendente por poco frecuente."}],
  conv:"Da un tono más culto que «rarísimo» al comentar algo fuera de lo común."},

 {id:"sutil",term:"sutil",cat:"vida",sub:"Adjetivos con carácter",em:"🕸️",
  short:"Fino, delicado, difícil de percibir o de captar.",
  tech:"Vale para aromas, matices, ironías o diferencias muy pequeñas.",reg:"culto · cotidiano",
  ex:["Hay una diferencia sutil entre las dos palabras."],
  syn:["delicado","tenue","fino","imperceptible"],ant:["burdo","tosco","evidente"],rel:["atenuar","matizar"],
  etim:"Del latín «subtilis» (fino, tejido fino).",
  conf:[{t:"leve",n:"«Leve» es simplemente pequeño; «sutil» añade delicadeza y cierta agudeza."}],
  conv:"Ideal para elogiar la finura de un detalle, una ironía o un matiz."},

 {id:"vehemente",term:"vehemente",cat:"vida",sub:"Estados de ánimo",em:"💨",
  short:"Apasionado e intenso, que actúa o habla con mucha fuerza y emoción.",
  tech:"Puede ser virtud (pasión) o exceso (arrebato), según el contexto.",reg:"culto",
  ex:["Defendió su idea de forma vehemente."],
  syn:["apasionado","ardiente","fogoso","impetuoso"],ant:["frío","indiferente","flemático"],rel:["entusiasmo","euforia"],
  etim:"Del latín «vehemens» (impetuoso).",
  conf:[{t:"entusiasta",n:"El entusiasta tiene ilusión; el vehemente pone además arrebato e intensidad, a veces excesiva."}],
  conv:"Para quien defiende algo con pasión encendida."},

 {id:"inefable",term:"inefable",cat:"vida",sub:"Palabras con sabor",em:"🌌",
  short:"Tan grande o hermoso que no se puede expresar con palabras.",
  tech:"Se reserva para emociones o experiencias que desbordan el lenguaje.",reg:"culto · literario",
  ex:["Sintió una alegría inefable al verlos de nuevo."],
  syn:["indescriptible","indecible","inenarrable"],ant:["banal","corriente"],rel:["entranable","genuino"],
  etim:"Del latín «ineffabilis» (que no se puede decir).",
  conf:[{t:"increíble",n:"«Increíble» es que cuesta creer; «inefable» es que no hay palabras para expresarlo."}],
  conv:"Una palabra preciosa para lo que se siente pero no se sabe explicar."},

 {id:"ademan",term:"ademán",cat:"vida",sub:"Palabras con sabor",em:"🙋",
  short:"Gesto o movimiento del cuerpo con que se expresa algo; también, actitud de ir a hacer algo.",
  tech:"Nombra ese lenguaje corporal que acompaña o sustituye a las palabras.",reg:"culto · cotidiano",
  ex:["Hizo un ademán de despedida.","Con ademán de marcharse, cogió el abrigo."],
  syn:["gesto","seña","movimiento"],ant:[],rel:["elocuente","sutil"],
  etim:"De origen incierto, quizá del árabe.",
  conf:[{t:"además",n:"¡Ojo! «Ademán» es un gesto; «además» significa «también». Se parecen pero no tienen nada que ver."}],
  conv:"Da precisión a la hora de describir gestos y movimientos de la gente."},

 {id:"acaso",term:"acaso",cat:"vida",sub:"Matices y tiempo",em:"❓",
  short:"Quizá, tal vez; en preguntas, sirve para reforzarlas o darles cierto reproche.",
  tech:"Como adverbio expresa duda; en la locución «por si acaso», previsión.",reg:"culto · cotidiano",
  ex:["Acaso llueva esta tarde.","¿Acaso no te lo advertí?"],
  syn:["quizá","tal vez","posiblemente"],ant:["seguramente","sin duda"],rel:["apenas","insolito"],
  etim:"De «a» + «caso» (por casualidad).",
  conf:[{t:"a caso",n:"Va siempre junto: «acaso» (quizá). Nada que ver con «hacer caso»."}],
  conv:"«Por si acaso» es utilísima; y «¿acaso…?» da fuerza a una pregunta retórica."},

 {id:"abocajarro",term:"a bocajarro",cat:"vida",sub:"Matices y tiempo",em:"🎯",
  short:"De forma directa y sin rodeos, o a muy corta distancia.",
  tech:"Nació del disparo a quemarropa; hoy se usa sobre todo para lo dicho de repente y sin preparar.",reg:"cotidiano · culto",
  ex:["Me preguntó a bocajarro si pensaba dejarlo."],
  syn:["a quemarropa","sin rodeos","de sopetón","directamente"],ant:["con rodeos","con tacto"],rel:["desopeton","conciso"],
  etim:"De «boca» (del arma) + «jarro».",
  conf:[{t:"con franqueza",n:"«Con franqueza» es sincero pero amable; «a bocajarro» añade que es brusco e inesperado."}],
  conv:"Para cuando alguien te suelta algo de golpe, sin preámbulos."},

 /* ====== MÁS ARQUITECTURA ====== */
 {id:"arbotante",term:"arbotante",cat:"arq",sub:"Arcos y bóvedas",em:"🌉",
  short:"Arco exterior, característico del gótico, que transmite el empuje de la bóveda hasta un contrafuerte separado del muro.",
  tech:"Permite abrir grandes ventanales al descargar el muro de parte de los empujes.",
  reg:"técnico",ex:["Los arbotantes sostienen la catedral desde fuera, como brazos de piedra."],
  syn:[],ant:[],rel:["contrafuerte","abside","dovela"],
  etim:"Del francés «arc-boutant» (arco que apuntala).",
  conf:[{t:"contrafuerte",n:"El contrafuerte está pegado al muro; el arbotante es el arco que lleva hasta él el empuje, a distancia."}],
  bilbao:""},

 {id:"traceria",term:"tracería",cat:"arq",sub:"Decoración",em:"❈",
  short:"Decoración calada de líneas de piedra entrelazadas que rellena ventanas, rosetones y antepechos góticos.",
  tech:"Dibujo geométrico o vegetal recortado en la piedra, que sostiene además las vidrieras.",
  reg:"técnico",ex:["La tracería del rosetón forma una flor de piedra."],
  syn:[],ant:[],rel:["roseton","vano","ornamentacion","celosia"],
  etim:"De «trazar», del latín «tractiare».",
  conf:[{t:"celosía",n:"La celosía es un enrejado para tamizar la luz; la tracería es decoración calada, sobre todo gótica."}],
  bilbao:"La Catedral de Santiago, en el Casco Viejo, conserva tracería gótica en sus ventanales."},

 {id:"pinaculo",term:"pináculo",cat:"arq",sub:"Remates y molduras",em:"🔺",
  short:"Remate vertical y apuntado que corona contrafuertes, pilares o torres, típico del gótico.",
  tech:"Además de adornar, añade peso que estabiliza el contrafuerte que corona.",
  reg:"técnico",ex:["Los pináculos erizan la silueta de la catedral."],
  syn:["aguja","chapitel"],ant:[],rel:["contrafuerte","fronton","gargola"],
  etim:"Del latín «pinnaculum» (almena, punta).",
  conf:[{t:"gablete",n:"El gablete es un frontón muy agudo que remata un vano; el pináculo es una punta vertical aislada."}],
  bilbao:""},

 {id:"enjuta",term:"enjuta",cat:"arq",sub:"Arcos y bóvedas",em:"◺",
  short:"Cada uno de los espacios más o menos triangulares que quedan entre la curva de un arco y el marco que lo encuadra.",
  tech:"Superficie entre el trasdós del arco y las líneas horizontal y vertical que lo enmarcan; suele decorarse.",
  reg:"técnico",ex:["Las enjutas del arco llevan medallones tallados."],
  syn:["albanega"],ant:[],rel:["arcomediopunto","dovela","ornamentacion"],
  etim:"Del latín «exsuctus» (enjuto, seco).",
  conf:[{t:"tímpano",n:"El tímpano es el espacio interior de un frontón o sobre una puerta; la enjuta queda a los lados del arco."}],
  bilbao:""},

 {id:"zaguan",term:"zaguán",cat:"arq",sub:"Vanos",em:"🚪",
  short:"Espacio cubierto nada más entrar en una casa, entre la puerta de la calle y el interior o el patio.",
  tech:"Zona de transición y distribución; en los caseríos y palacios, a veces amplia y con usos propios.",
  reg:"cotidiano · técnico",ex:["Dejaron los paraguas en el zaguán."],
  syn:["portal","vestíbulo"],ant:[],rel:["vano","jamba","dintel"],
  etim:"Del árabe hispánico «istawán».",
  conf:[{t:"portal",n:"El portal es la entrada del edificio y suele tener portero o buzones; el zaguán es el espacio cubierto justo tras la puerta de una casa."}],
  bilbao:""},

 {id:"oculo",term:"óculo",cat:"arq",sub:"Vanos",em:"⊙",
  short:"Vano circular pequeño, sin tracería, que sirve para iluminar o ventilar.",
  tech:"Ojo de buey en muros, frontones o cúpulas; el del Panteón de Roma es el más célebre.",
  reg:"técnico",ex:["Un óculo ilumina el desván."],
  syn:["ojo de buey"],ant:[],rel:["roseton","vano","traceria"],
  etim:"Del latín «oculus» (ojo).",
  conf:[{t:"rosetón",n:"El rosetón es grande y con tracería; el óculo es un simple círculo, más pequeño y desnudo."}],
  bilbao:""}
];
sumar("ENTRIES",ENTRIES);

const BUILDINGS = [
 {id:"guggenheim",name:"Museo Guggenheim Bilbao",zone:"Abandoibarra",em:"🏛️",
  location:"Abandoibarra, junto a la ría",year:"1997",architect:"Frank Gehry",style:"Deconstructivismo",
  orig:"Museo de arte contemporáneo",now:"Museo de arte contemporáneo",
  history:"Se levantó sobre suelos industriales y portuarios en decadencia. Su éxito fue tan grande que se acuñó la expresión «efecto Guggenheim» para nombrar cómo un edificio icónico puede transformar la economía y la imagen de una ciudad entera.",
  look:["Cómo el titanio cambia de color con la luz y, sobre todo, con la lluvia: nunca lo ves igual dos días.","La ausencia de líneas rectas: son formas curvas y alabeadas que parecen en movimiento.","Cómo se refleja en la lámina de agua y dialoga con la ría.","El «Puppy» de Jeff Koons a la entrada y «Maman», la araña, junto al agua.","El contraste de escala cuando pasa por debajo el puente de La Salve.","La diferencia con las fachadas ordenadas y simétricas del Ensanche que tiene detrás."],
  terms:["voladizo","ornamentacion"]},

 {id:"arriaga",name:"Teatro Arriaga",zone:"Casco Viejo",em:"🎭",
  location:"El Arenal, entre el Casco Viejo y la ría",year:"1890",architect:"Joaquín Rucoba",style:"Neobarroco · ecléctico",
  orig:"Teatro de ópera",now:"Teatro municipal",
  history:"Inspirado en la Ópera Garnier de París, encarnó el orgullo de la burguesía bilbaína del XIX. Un incendio lo devastó en 1914 y hubo que reconstruirlo. Lleva el nombre de Juan Crisóstomo de Arriaga, el «Mozart vasco».",
  look:["La fachada curva y monumental que se despliega hacia el Arenal.","Las esculturas alegóricas y los grupos que coronan el edificio.","La riqueza de la ornamentación neobarroca frente a la sobriedad de hoy.","Cómo se sitúa como bisagra entre el Casco Viejo medieval y el Ensanche.","La cubierta y el remate del cuerpo central."],
  terms:["ornamentacion","cornisa","fronton","eclecticismo"]},

 {id:"chavarri",name:"Palacio Chávarri",zone:"Ensanche",em:"🏰",
  location:"Plaza Moyúa (plaza Elíptica)",year:"1894",architect:"Paul Hankar",style:"Eclecticismo",
  orig:"Vivienda del industrial Víctor Chávarri",now:"Subdelegación del Gobierno",
  history:"Lo proyectó un arquitecto belga para uno de los grandes industriales de Bizkaia. Es célebre un detalle: se dice que no hay dos ventanas iguales en toda la fachada.",
  look:["Fíjate en los vanos: cada ventana tiene forma, tamaño o remate distintos.","La cubierta de pizarra empinada, de aire flamenco, poco habitual aquí.","La mezcla de materiales y colores en la fachada.","La ornamentación abundante y asimétrica, muy libre.","Su posición dominante en la plaza Elíptica."],
  terms:["vano","eclecticismo","ornamentacion","mirador"]},

 {id:"diputacion",name:"Palacio de la Diputación Foral de Bizkaia",zone:"Gran Vía",em:"🏛️",
  location:"Gran Vía Diego López de Haro",year:"1900",architect:"Luis Aladrén",style:"Ecléctico monumentalista",
  orig:"Sede del gobierno provincial",now:"Sede de la Diputación",
  history:"Símbolo del poder institucional de Bizkaia en pleno auge industrial. Su interior, con una gran escalera imperial y salones decorados, buscaba impresionar tanto como su fachada.",
  look:["La sillería noble de piedra caliza en toda la fachada.","Las esculturas alegóricas que coronan el edificio.","El almohadillado y el tratamiento de la planta baja.","La simetría rigurosa, opuesta a la libertad del Palacio Chávarri.","La escalera imperial del interior (si puedes visitarlo)."],
  terms:["silleria","almohadillado","cornisa","fronton","ornamentacion"]},

 {id:"azkuna",name:"Azkuna Zentroa (antigua Alhóndiga)",zone:"Indautxu",em:"🍷",
  location:"Plaza Arriquíbar, Indautxu",year:"1909 · rehab. 2010",architect:"Ricardo Bastida · Philippe Starck",
  style:"Almacén modernista rehabilitado",
  orig:"Almacén municipal de vinos (alhóndiga)",now:"Centro cultural y de ocio",
  history:"Nació como almacén de vinos. Cuando quedó en desuso, Philippe Starck lo rehabilitó conservando las tres fachadas originales y vaciando el interior, que hoy se sostiene sobre 43 columnas, todas distintas.",
  look:["Las 43 columnas del vestíbulo: cada una tiene un diseño y una cultura diferentes.","El suelo de cristal de la piscina de la azotea, visible desde abajo.","El contraste entre las fachadas históricas conservadas y el interior nuevo.","Cómo se ha vaciado el edificio para crear plazas cubiertas dentro."],
  terms:["pilastra","capitel","fuste","ornamentacion"]},

 {id:"begona",name:"Basílica de Begoña",zone:"Begoña",em:"⛪",
  location:"Begoña, en alto sobre el Casco Viejo",year:"siglo XVI",architect:"—",style:"Gótico (torre posterior)",
  orig:"Santuario mariano",now:"Basílica",
  history:"Alberga a la Amatxu de Begoña, patrona de Bizkaia. Se sube a ella por las escaleras de Mallona desde el Casco Viejo, o en el ascensor de Begoña.",
  look:["La portada gótica de acceso.","La torre, añadida siglos después de la iglesia.","La nave y sus bóvedas en el interior.","Las vistas de Bilbao desde el atrio.","El recorrido de subida por las calzadas de Mallona."],
  terms:["arcomediopunto","dovela","fronton","silleria"]},

 {id:"puentevizcaya",name:"Puente de Vizcaya (Puente Colgante)",zone:"Ría",em:"🌉",
  location:"Entre Portugalete y Getxo",year:"1893",architect:"Alberto Palacio",style:"Arquitectura del hierro",
  orig:"Puente transbordador",now:"Puente transbordador (Patrimonio de la Humanidad)",
  history:"Fue el primer puente transbordador del mundo: en lugar de un tablero fijo, una barquilla colgada de cables cruza la ría con personas y coches. Es Patrimonio de la Humanidad.",
  look:["La estructura de hierro roblonado, ligera y transparente.","La barquilla que se desliza colgada sobre el agua.","La pasarela superior, para cruzar a pie por lo alto.","La pátina del hierro tras más de un siglo sobre la ría.","La escala industrial, herencia del Bilbao del acero."],
  terms:["patina","voladizo"]},

 {id:"ribera",name:"Mercado de la Ribera",zone:"Casco Viejo",em:"🐟",
  location:"Junto a la ría, en el Casco Viejo",year:"1929",architect:"Pedro Ispizua",style:"Art déco · racionalista",
  orig:"Mercado de abastos",now:"Mercado y espacio gastronómico",
  history:"Uno de los mayores mercados cubiertos de Europa. Su forma alargada, casi de barco varado junto a la ría, y sus vidrieras lo hacen inconfundible.",
  look:["Las vidrieras de colores que tamizan la luz interior.","La silueta alargada, como una embarcación junto al agua.","La escala del espacio cubierto sin apoyos que estorben.","El diálogo con las casas del Casco Viejo a su espalda."],
  terms:["vano","ornamentacion"]},

 {id:"deusto",name:"Universidad de Deusto",zone:"Deusto",em:"🎓",
  location:"Ribera de Deusto, frente a la ría",year:"1886",architect:"Francisco de Cubas",style:"Historicista",
  orig:"Universidad",now:"Universidad",
  history:"Uno de los edificios académicos más emblemáticos de la ciudad, situado al otro lado de la ría, frente a lo que hoy es Abandoibarra y el Guggenheim.",
  look:["La fachada simétrica y ordenada de aire historicista.","La sillería y el tratamiento monumental del acceso.","Cómo se enfrenta al Guggenheim a través de la ría: dos épocas cara a cara.","El ritmo regular de sus vanos."],
  terms:["silleria","vano","cornisa","pilastra"]},

 {id:"torreiberdrola",name:"Torre Iberdrola",zone:"Abandoibarra",em:"🏢",
  location:"Abandoibarra, junto al parque de Doña Casilda",year:"2012",architect:"César Pelli",style:"Arquitectura contemporánea",
  orig:"Torre de oficinas",now:"Torre de oficinas",
  history:"Con unos 165 metros, es el edificio más alto del País Vasco. Cierra el nuevo skyline de Abandoibarra, el Bilbao regenerado que nació con el Guggenheim.",
  look:["La planta triangular de esquinas suavizadas, que cambia de aspecto según desde dónde la mires.","El muro cortina de vidrio, que refleja el cielo cambiante de Bilbao.","Cómo remata en punta, afinándose hacia arriba.","El contraste de su altura con el Ensanche de baja altura que la rodea.","Su diálogo a distancia con el titanio del Guggenheim."],
  terms:["vano","voladizo"]},

 {id:"concordia",name:"Estación de la Concordia",zone:"Bilbao",em:"🚉",
  location:"Calle Bailén, junto a la ría",year:"1902",architect:"Severino Achúcarro · Valentín Gorbeña",style:"Modernismo (Art Nouveau)",
  orig:"Estación de ferrocarril",now:"Estación de ferrocarril",
  history:"Una de las estaciones más bellas de España. Su fachada modernista de hierro, vidrio y cerámica es una joya del Bilbao de principios del siglo XX.",
  look:["La fachada modernista de líneas curvas y ornamentación vegetal.","La estructura de hierro vista, orgullo de la arquitectura industrial.","Las vidrieras y la cerámica de colores.","La marquesina metálica sobre los andenes.","Su emplazamiento asomada a la ría."],
  terms:["ornamentacion","marquesina","vano","eclecticismo"]},

 {id:"catedralsantiago",name:"Catedral de Santiago",zone:"Casco Viejo",em:"⛪",
  location:"Corazón del Casco Viejo, entre las Siete Calles",year:"siglos XIV–XV",architect:"—",style:"Gótico",
  orig:"Iglesia (parada del Camino de Santiago)",now:"Catedral de Bilbao",
  history:"Fue iglesia de peregrinos del Camino de Santiago antes de ser catedral. Es el templo gótico más importante de la villa y el núcleo religioso del viejo Bilbao.",
  look:["El pórtico gótico y la portada principal.","La tracería de los ventanales y el rosetón.","Las bóvedas de crucería del interior.","El claustro, recogido y silencioso.","Cómo se esconde entre las calles estrechas, sin apenas distancia para mirarla de frente."],
  terms:["arcomediopunto","dovela","roseton","traceria","abside","contrafuerte"]},

 {id:"euskalduna",name:"Palacio Euskalduna",zone:"Abandoibarra",em:"🚢",
  location:"Abandoibarra, junto a la ría",year:"1999",architect:"Federico Soriano · Dolores Palacios",style:"Arquitectura contemporánea",
  orig:"Palacio de congresos y de la música",now:"Palacio de congresos y de la música",
  history:"Se levanta donde estuvieron los astilleros Euskalduna. Su forma evoca deliberadamente un gran barco en construcción, homenaje al último buque botado allí: memoria del Bilbao industrial.",
  look:["La imagen de casco de barco varado, con planchas de acero oxidado.","La pátina rojiza del acero, que recuerda al hierro de los astilleros.","El contraste con el titanio brillante del Guggenheim, muy cerca.","Cómo se asoma a la ría, mirando al agua como un barco a punto de partir."],
  terms:["patina","voladizo","recio"]}
];
sumar("BUILDINGS",BUILDINGS);

const ZONES = [
 {id:"cascoviejo",name:"Casco Viejo",em:"🏘️",
  intro:"El Bilbao medieval: las Siete Calles, la Plaza Nueva y el Mercado de la Ribera. Calles estrechas, portadas de piedra y soportales.",
  look:"Mira a tu alrededor: busca dinteles de piedra sobre las puertas antiguas, arcos de medio punto en los soportales de la Plaza Nueva y las fachadas estrechas y verticales de las casas gremiales.",
  terms:["dintel","arcomediopunto","jamba","vano","silleria"],buildings:["catedralsantiago","arriaga","ribera"]},
 {id:"ensanche",name:"Ensanche · Abando",em:"🏙️",
  intro:"El Bilbao burgués de finales del XIX y principios del XX, trazado en cuadrícula alrededor de la plaza Moyúa. Aquí manda el eclecticismo.",
  look:"Mira a tu alrededor: fíjate en los miradores acristalados, en las cornisas que rematan cada edificio, en el almohadillado de las plantas bajas y en la ornamentación de los balcones.",
  terms:["mirador","cornisa","almohadillado","balaustrada","ornamentacion","eclecticismo"],buildings:["chavarri"]},
 {id:"granvia",name:"Gran Vía",em:"🛣️",
  intro:"La gran avenida comercial e institucional, eje del Ensanche entre la plaza Circular y la plaza Moyúa.",
  look:"Mira a tu alrededor: observa cómo la repetición de vanos crea ritmo, cómo la sillería noble viste los edificios de poder y cómo las cornisas ordenan la línea del cielo.",
  terms:["vano","silleria","cornisa","pilastra","imposta"],buildings:["diputacion"]},
 {id:"abandoibarra",name:"Abandoibarra",em:"🌆",
  intro:"El Bilbao regenerado: antiguos muelles y suelos industriales convertidos en el paseo de la ría, con el Guggenheim como estrella.",
  look:"Mira a tu alrededor: aquí la arquitectura rompe la línea recta. Compara las formas libres y curvas de hoy con el orden clásico que dejas atrás en el Ensanche.",
  terms:["voladizo","ornamentacion"],buildings:["guggenheim","euskalduna","torreiberdrola"]},
 {id:"indautxu",name:"Indautxu",em:"🌳",
  intro:"Barrio residencial y comercial del Ensanche sur, con la plaza de Indautxu y Azkuna Zentroa.",
  look:"Mira a tu alrededor: entra en Azkuna Zentroa y observa las columnas; en la calle, busca pilastras y capiteles en las fachadas de principios del XX.",
  terms:["pilastra","capitel","fuste","mirador"],buildings:["azkuna"]},
 {id:"begonabarrio",name:"Begoña",em:"⛪",
  intro:"El alto sobre el Casco Viejo, con la basílica de la patrona de Bizkaia y buenas vistas de la ciudad.",
  look:"Mira a tu alrededor: sube por las escaleras de Mallona y fíjate en la portada gótica, los arcos y la sillería de la basílica.",
  terms:["arcomediopunto","dovela","silleria","fronton"],buildings:["begona"]}
];

const SPECIES = [
 {id:"haya",common:"Haya",sci:"Fagus sylvatica",eus:"Pago",cat:"Árbol",em:"🌳",
  desc:"Árbol majestuoso de los montes frescos y húmedos, que forma bosques densos y sombríos llamados hayedos.",
  leaf:"Hojas ovaladas, de borde ligeramente ondulado (no lobuladas), verde brillante y algo peludas de jóvenes.",
  bark:"Lisa y gris plateada, casi como piel; se mantiene lisa aun en ejemplares muy viejos.",
  flower:"Flores poco vistosas, en primavera, junto a las hojas nuevas.",
  fruit:"Hayucos: frutos triangulares encerrados de dos en dos en una cúpula erizada de púas blandas.",
  bloom:"Primavera (abril–mayo)",
  habitat:"Laderas umbrías y frescas de montaña; necesita humedad. Es la reina de los bosques del norte.",
  curio:"En otoño sus hojas viran a un cobre encendido espectacular. El monte Pagasarri de Bilbao debe su nombre al haya («pago» en euskera).",
  uses:"Madera apreciada para muebles y suelos; antes, leña y carbón.",
  ecology:"Su sombra densa deja el suelo casi limpio; da cobijo y hayucos a muchos animales.",
  similar:["Carpe (Carpinus betulus): parecido, pero con hoja de borde dentado en sierra y corteza acanalada."]},

 {id:"roble",common:"Roble común · carballo",sci:"Quercus robur",eus:"Haritz",cat:"Árbol",em:"🌳",
  desc:"El árbol emblemático del País Vasco, robusto y longevo, protagonista de bosques y de la historia.",
  leaf:"Hojas lobuladas (bordes con ondas redondeadas), casi sin rabillo y con dos orejetas en la base.",
  bark:"Gruesa, agrietada, de color pardo grisáceo.",
  flower:"Amentos colgantes amarillentos en primavera.",
  fruit:"Bellotas sostenidas por un pedúnculo largo (rabillo).",
  bloom:"Primavera",
  habitat:"Suelos profundos y frescos de valles y laderas; forma robledales.",
  curio:"El Árbol de Gernika, símbolo de las libertades vascas, es un roble. Bajo robles se juraban antiguamente los fueros.",
  uses:"Madera durísima para vigas, barcos y toneles; las bellotas, para el ganado.",
  ecology:"Un solo roble viejo puede albergar cientos de especies: es un bosque en sí mismo.",
  similar:["Roble albar (Quercus petraea): bellota casi sin pedúnculo y hoja con rabillo más largo."]},

 {id:"encina",common:"Encina",sci:"Quercus ilex",eus:"Arte · Artea",cat:"Árbol",em:"🌳",
  desc:"Árbol de hoja perenne, duro y resistente a la sequía, propio de las zonas más soleadas y calizas.",
  leaf:"Perenne, pequeña, coriácea (dura como cuero); el envés es blanquecino y en ejemplares jóvenes el borde puede tener pinchos, como el acebo.",
  bark:"Oscura, agrietada en cuadraditos.",
  flower:"Amentos amarillentos en primavera.",
  fruit:"Bellotas dulces, más cortas que las del roble.",
  bloom:"Primavera",
  habitat:"Solanas secas y suelos calizos; los encinares cantábricos crecen sobre roca caliza junto al mar.",
  curio:"Aguanta el frío, el calor y la sequía: por eso vive donde el roble o el haya no llegan.",
  uses:"Leña y carbón excelentes; bellota para el ganado.",
  ecology:"Refugio clave en zonas secas; su hoja dura resiste la falta de agua.",
  similar:["Acebo (de joven): también pincha, pero el acebo tiene bayas rojas y hoja más brillante y ondulada."]},

 {id:"castano",common:"Castaño",sci:"Castanea sativa",eus:"Gaztaina",cat:"Árbol",em:"🌰",
  desc:"Árbol de gran porte, ligado a la cultura rural vasca por su fruto y su madera.",
  leaf:"Grandes, lanceoladas (alargadas), con el borde dentado en sierra bien marcado.",
  bark:"Pardo grisácea, que se agrieta en espiral con la edad.",
  flower:"Amentos largos y cremosos, de olor fuerte, a inicios del verano.",
  fruit:"Castañas, de una a tres dentro de un erizo espinoso.",
  bloom:"Junio–julio",
  habitat:"Suelos ácidos y frescos; a menudo en castañares plantados junto a los caseríos.",
  curio:"El «magosto» o asado de castañas es una fiesta tradicional del otoño.",
  uses:"Fruto comestible; madera resistente para vigas y muebles.",
  ecology:"Sus castañas alimentan a jabalíes, ardillas y aves.",
  similar:["No confundir la hoja dentada del castaño con la del haya, que es ovalada y de borde solo ondulado."]},

 {id:"aliso",common:"Aliso",sci:"Alnus glutinosa",eus:"Haltza",cat:"Árbol de ribera",em:"🌲",
  desc:"Árbol de las orillas: crece siempre con los pies casi en el agua, junto a ríos y regatas.",
  leaf:"Redondeadas, con el ápice como cortado o hundido (escotado), algo pegajosas de jóvenes.",
  bark:"Oscura, agrietada.",
  flower:"Amentos colgantes en invierno–primavera.",
  fruit:"Pequeñas «piñas» leñosas que quedan en el árbol tras soltar la semilla.",
  bloom:"Invierno–primavera",
  habitat:"Riberas de ríos y arroyos; forma las alisedas que sujetan las orillas.",
  curio:"Su madera, al cortarse, se tiñe de un naranja rojizo. Fija nitrógeno en el suelo, como si abonara la ribera.",
  uses:"Madera que resiste sumergida; se usó para pilotes.",
  ecology:"Sujeta las orillas, da sombra al agua y refresca los ríos de trucha.",
  similar:["Sauce (Salix): también de ribera, pero con hojas estrechas y alargadas, no redondeadas."]},

 {id:"fresno",common:"Fresno",sci:"Fraxinus excelsior",eus:"Lizar",cat:"Árbol",em:"🌳",
  desc:"Árbol elegante de madera flexible y fuerte, muy presente en la campiña vasca.",
  leaf:"Compuestas: cada hoja se divide en varios foliolos alargados enfrentados, como una pluma.",
  bark:"Grisácea, lisa de joven y algo agrietada de vieja; yemas negras muy características en invierno.",
  flower:"Discretas, antes que las hojas.",
  fruit:"Sámaras: semillas con un ala, que giran al caer.",
  bloom:"Primavera",
  habitat:"Suelos frescos, setos y riberas.",
  curio:"Sus yemas negras en invierno permiten reconocerlo aun sin hojas. Su madera flexible se usó para herramientas.",
  uses:"Mangos de herramientas, aros, y madera de calidad.",
  ecology:"Sus hojas, muy nutritivas, se descomponen rápido y enriquecen el suelo.",
  similar:["Serbal y saúco también tienen hoja compuesta; el fresno se delata por sus yemas negras."]},

 {id:"pinoradiata",common:"Pino radiata · insigne",sci:"Pinus radiata",eus:"Intsinis pinua",cat:"Conífera",em:"🌲",
  desc:"El pino de las repoblaciones: no es autóctono, pero cubre hoy muchísimas laderas de Euskadi.",
  leaf:"Acículas (hojas de aguja) largas y de un verde vivo, agrupadas de tres en tres.",
  bark:"Pardo rojiza, gruesa y muy agrietada.",
  flower:"—",
  fruit:"Piñas asimétricas y algo apuntadas, que pueden quedar años en el árbol.",
  bloom:"Primavera",
  habitat:"Plantaciones forestales en laderas; crece muy rápido.",
  curio:"Es originario de California. Se plantó masivamente por su rápido crecimiento para madera y papel.",
  uses:"Madera y celulosa; base de buena parte de la industria forestal vasca.",
  ecology:"Las plantaciones muy densas dan poca vida bajo ellas, a diferencia del bosque autóctono.",
  similar:["Pino silvestre (Pinus sylvestris): acículas de dos en dos y corteza anaranjada en lo alto."]},

 {id:"acebo",common:"Acebo",sci:"Ilex aquifolium",eus:"Gorosti",cat:"Arbusto o arbolillo",em:"🌿",
  desc:"Arbusto de hoja perenne, brillante y espinosa, con bayas rojas en invierno.",
  leaf:"Perennes, coriáceas, muy brillantes, con el borde ondulado y pinchos (más pinchudas abajo, más lisas arriba).",
  bark:"Lisa, grisácea.",
  flower:"Blancas, pequeñas, en primavera.",
  fruit:"Bayas de un rojo intenso en otoño–invierno (tóxicas para las personas).",
  bloom:"Primavera",
  habitat:"Sotobosque de hayedos y robledales frescos.",
  curio:"Está protegido: no se puede cortar para adornos. Sus frutos son un banquete para los pájaros en invierno.",
  uses:"Ornamental (con protección); la madera, muy blanca, para taracea.",
  ecology:"Alimento clave para aves en el invierno, cuando escasea todo.",
  similar:["Encina joven: también pincha, pero no tiene las bayas rojas ni el brillo del acebo."]},

 {id:"argoma",common:"Argoma · tojo",sci:"Ulex europaeus",eus:"Ote · Ota",cat:"Arbusto",em:"🌼",
  desc:"Arbusto espinoso que tiñe de amarillo las laderas del monte vasco; incómodo al tacto, hermoso a la vista.",
  leaf:"Reducidas a espinas verdes: la planta entera pincha.",
  bark:"—",
  flower:"Amarillas, abundantes, con olor a coco; puede florecer casi todo el año.",
  fruit:"Legumbres pequeñas y peludas que estallan al secarse.",
  bloom:"Casi todo el año, con máximo en primavera",
  habitat:"Laderas, brezales y terrenos pobres; coloniza el monte tras el fuego o el abandono.",
  curio:"Antiguamente se machacaba para alimento del ganado. Arde con mucha facilidad.",
  uses:"Cama para el ganado, forraje machacado, seto defensivo.",
  ecology:"Fija nitrógeno y prepara el suelo; refugio de insectos y pájaros.",
  similar:["Retama y genista también son amarillas, pero no tienen las espinas duras de la argoma."]},

 {id:"brezo",common:"Brezo",sci:"Erica · Calluna",eus:"Ainarra · Txilar",cat:"Mata",em:"🌸",
  desc:"Mata baja de florecillas diminutas que cubre los montes formando brezales de color malva.",
  leaf:"Muy pequeñas, en forma de aguja o escama, apretadas al tallo.",
  bark:"—",
  flower:"Diminutas, rosadas o malvas, en gran número; tiñen laderas enteras al final del verano.",
  fruit:"Cápsulas menudas.",
  bloom:"Verano–otoño (según especie)",
  habitat:"Laderas pobres y ácidas, junto a la argoma, en los brezales de altura.",
  curio:"De su raíz (la de algunas especies) se hacían las cazoletas de pipa. Excelente planta melífera.",
  uses:"Miel de brezo; antaño, escobas y camas de ganado.",
  ecology:"Néctar clave para las abejas; los brezales son un paisaje singular que conviene conservar.",
  similar:["Argoma: comparte laderas, pero es amarilla y pincha; el brezo es malva y blando."]},

 {id:"helecho",common:"Helecho común",sci:"Pteridium aquilinum",eus:"Iratze · Garo",cat:"Helecho",em:"🌿",
  desc:"Planta sin flores ni semillas que tapiza claros y laderas con sus grandes frondes recortados.",
  leaf:"Frondes grandes, muy divididos (como plumas de plumas), que brotan enrollados en «báculo» y se despliegan al crecer.",
  bark:"—",
  flower:"No tiene: se reproduce por esporas, en el envés de los frondes.",
  fruit:"—",
  bloom:"—",
  habitat:"Claros de bosque, laderas y terrenos removidos; forma helechales extensos.",
  curio:"El «garo» se segaba para hacer cama al ganado en el caserío; luego, mezclado con estiércol, abonaba la huerta.",
  uses:"Cama de ganado y abono verde en la tradición rural.",
  ecology:"Coloniza rápido los claros; en exceso puede ahogar a otras plantas.",
  similar:["Otros helechos son más pequeños y quedan en rincones húmedos; este forma masas al sol."]},

 {id:"laurel",common:"Laurel",sci:"Laurus nobilis",eus:"Erramu",cat:"Arbusto o arbolillo",em:"🌿",
  desc:"Arbusto aromático de hoja perenne, presente en jardines y setos, y muy ligado a la cocina y a la tradición.",
  leaf:"Perennes, coriáceas, lanceoladas, muy aromáticas al estrujarlas.",
  bark:"Lisa, oscura.",
  flower:"Pequeñas, amarillentas, en primavera.",
  fruit:"Bayas negras y brillantes.",
  bloom:"Primavera",
  habitat:"Setos, jardines y zonas resguardadas de clima suave.",
  curio:"En euskera «erramu» da nombre al Domingo de Ramos, cuando se bendicen sus ramas.",
  uses:"Hoja de laurel en guisos; ramas en fiestas y tradiciones.",
  ecology:"Sus bayas alimentan a los pájaros, que dispersan la semilla.",
  similar:["Adelfa: parecida de lejos, pero muy tóxica y con flores grandes y vistosas. No confundir."]},

 {id:"madrono",common:"Madroño",sci:"Arbutus unedo",eus:"Gurbitz",cat:"Arbusto o arbolillo",em:"🍓",
  desc:"Arbusto siempre verde que en otoño luce a la vez flores blancas y frutos rojos rugosos.",
  leaf:"Perennes, brillantes, con el borde finamente dentado.",
  bark:"Pardo rojiza, que se desprende en tiras.",
  flower:"Blancas, en forma de campanilla o farolillo, en otoño.",
  fruit:"Rojos, redondos y rugosos, comestibles cuando maduran del todo.",
  bloom:"Otoño",
  habitat:"Laderas soleadas, encinares y matorrales de clima suave.",
  curio:"Su nombre científico «unedo» significaría «como uno» (come solo uno), porque en exceso el fruto muy maduro sienta pesado.",
  uses:"Fruto para mermeladas y licores.",
  ecology:"Florece cuando casi nada florece: néctar valioso para insectos de otoño.",
  similar:["Sus frutos rojos rugosos son inconfundibles; ningún otro arbusto local los tiene así."]},

 {id:"abedul",common:"Abedul",sci:"Betula",eus:"Urki",cat:"Árbol",em:"🌳",
  desc:"Árbol esbelto y luminoso, inconfundible por su corteza blanca; pionero que coloniza claros y laderas.",
  leaf:"Pequeñas, triangulares o romboidales, con el borde doblemente dentado, de un verde claro que tiembla con la brisa.",
  bark:"Blanca y papelosa, que se desprende en tiras horizontales; con la edad, negruzca y agrietada en la base.",
  flower:"Amentos colgantes en primavera.",
  fruit:"Amentos que se deshacen en semillas diminutas y aladas.",
  bloom:"Primavera",
  habitat:"Laderas frescas, claros y suelos pobres; es de las primeras especies que repueblan un terreno.",
  curio:"Su nombre da apellido a muchos lugares vascos («Urki-»). De su savia se hace una bebida tradicional.",
  uses:"Madera clara para contrachapado; antaño, la corteza para escribir y encender fuego.",
  ecology:"Especie pionera: prepara el terreno y da paso a hayas y robles.",
  similar:["Ningún otro árbol local tiene esa corteza blanca papelosa: es su seña inconfundible."]},

 {id:"tejo",common:"Tejo",sci:"Taxus baccata",eus:"Hagin",cat:"Conífera",em:"🌲",
  desc:"Conífera longeva y sagrada para la cultura vasca, de crecimiento lentísimo y madera durísima.",
  leaf:"Acículas planas, blandas y de un verde muy oscuro, dispuestas en dos filas a los lados de la ramita.",
  bark:"Rojiza y escamosa, que se desprende en placas.",
  flower:"Discretas; hay pies macho y pies hembra.",
  fruit:"Arilo rojo, carnoso y abierto por un extremo, que envuelve una semilla. ¡Todo el árbol es muy tóxico salvo la pulpa roja!",
  bloom:"Primavera",
  habitat:"Barrancos umbríos y frescos, a menudo aislado; vive siglos.",
  curio:"Árbol sagrado de los vascos: bajo tejos se celebraban asambleas. Puede vivir más de mil años.",
  uses:"Madera para arcos y tallas; hoy, uso ornamental y medicinal (con precaución).",
  ecology:"Sus arilos alimentan a los pájaros, que dispersan la semilla; el resto es venenoso.",
  similar:["Sus acículas planas y blandas y el arilo rojo lo distinguen de pinos y abetos."]},

 {id:"avellano",common:"Avellano",sci:"Corylus avellana",eus:"Hurritz",cat:"Arbusto o arbolillo",em:"🌰",
  desc:"Arbusto de varios troncos que crece en setos y riberas, ligado a la vida rural por sus avellanas.",
  leaf:"Redondeadas, casi acorazonadas, con el borde dentado y ápice en punta; ásperas al tacto.",
  bark:"Lisa, pardo grisácea, con lenticelas.",
  flower:"Amentos amarillos colgantes muy tempranos, en pleno invierno, antes que las hojas.",
  fruit:"Avellanas, envueltas en una cubierta de hojas recortadas.",
  bloom:"Invierno (enero–marzo)",
  habitat:"Setos, orillas y bosques de ribera frescos.",
  curio:"Es de los primeros en florecer: sus amentos anuncian el fin del invierno. Sus varas flexibles se usaban para cestería.",
  uses:"Avellanas comestibles; varas para cestos y aros.",
  ecology:"Sus amentos tempranos dan polen a los insectos cuando casi nada florece.",
  similar:["Sus amentos amarillos en pleno invierno y las avellanas lo hacen fácil de reconocer."]}
];
sumar("SPECIES",SPECIES);

/* ============ MITOLOGÍA VASCA ============ */
const MYTHOLOGY = [
 {id:"mari",name:"Mari",group:"Deidades",em:"⛈️",
  desc:"La gran señora de la mitología vasca: personificación de la naturaleza y dueña de sus fuerzas, sobre todo de la tormenta y el rayo.",
  domain:"Rige el tiempo atmosférico y el equilibrio del monte; castiga la mentira, la avaricia y la soberbia, y protege a quien respeta la naturaleza.",
  lugar:"Vive en cuevas de las cumbres —Anboto, Txindoki, Aketegi, Mugarra, Oiz— y se traslada de una a otra cruzando el cielo, a menudo como una bola de fuego.",
  legend:"Se cuenta que cuando Mari deja una cueva para visitar otra, se levanta viento y tormenta; los pastores decían «Mari va de viaje» al ver una nube alargada cruzar de un monte a otro.",
  curio:"Se la representa como una mujer de gran belleza, a veces con cuernos o pies de ave; su consorte es Sugaar, con quien se reúne solo algunas noches del año.",
  rel:["sugaar","eguzkiilargi"],lugares:["Anboto","Txindoki","Oiz"]},

 {id:"sugaar",name:"Sugaar",group:"Deidades",em:"🐍",
  desc:"Genio masculino asociado a la serpiente y al dragón, consorte de Mari en el panteón vasco precristiano.",
  domain:"Vinculado a las tempestades: su unión con Mari, en ciertas noches, se relacionaba con el origen del granizo y las tormentas más violentas.",
  lugar:"Cuevas y simas de montaña, y también se le atribuye el vuelo por el cielo en forma de gran serpiente de fuego.",
  legend:"Algunas versiones lo llaman también Sugoi o Maju; su nombre combina «sugar» (fuego) o «suge» (serpiente), reflejo de su doble naturaleza ígnea y reptiliana.",
  curio:"Es una de las pocas figuras masculinas centrales del panteón vasco, en un sistema mitológico donde Mari ocupa el lugar principal.",
  rel:["mari","herensuge"],lugares:["Cuevas de montaña"]},

 {id:"basajaun",name:"Basajaun",group:"Genios y guardianes del monte",em:"🌲",
  desc:"El «señor del bosque»: un gigante peludo, fuerte y de gran estatura que vive en lo profundo del monte.",
  domain:"Protector de los rebaños y de los bosques; según la leyenda, enseñó a los pastores el cultivo del trigo, la forja del hierro y el manejo de la sierra.",
  lugar:"Bosques espesos y montañas boscosas, siempre lejos de los caseríos.",
  legend:"Se decía que avisaba con silbidos a los pastores cuando se acercaba una tormenta o un lobo, para que pusieran a salvo el ganado.",
  curio:"Su compañera es Basandere, «la señora del bosque». Su figura recuerda a otros «hombres salvajes» europeos, pero con un papel protector muy propio del mundo pastoril vasco.",
  rel:["lamiak","sanmartintxiki"],lugares:["Bosques de montaña"]},

 {id:"lamiak",name:"Lamiak",group:"Criaturas",em:"💧",
  desc:"Seres femeninos que habitan junto a fuentes, ríos y manantiales; de gran belleza, con largos cabellos dorados.",
  domain:"Ligadas al agua; en muchas leyendas ayudan a la gente, y se les atribuye la construcción, en una sola noche, de puentes, ermitas o caseríos.",
  lugar:"Fuentes, ríos, pozos y cuevas cercanas al agua.",
  legend:"Cuentan que peinaban su cabello con peines de oro sentadas junto al agua, y que quien conseguía uno de esos peines podía pedirles un deseo.",
  curio:"En muchas versiones tienen pies de pato o de cabra, que ocultan bajo largos vestidos; ese detalle las delata ante quien las observa con atención.",
  rel:["basajaun","mari"],lugares:["Fuentes y riberas"]},

 {id:"tartalo",name:"Tartalo",group:"Criaturas",em:"👁️",
  desc:"Gigante con un solo ojo en mitad de la frente —el cíclope de la tradición vasca—, temido por devorar ganado y, en los cuentos, también personas.",
  domain:"Habitante de cuevas de montaña; personifica el peligro salvaje que acecha fuera del caserío.",
  lugar:"Cuevas apartadas en zonas altas del monte.",
  legend:"En el cuento popular más conocido, el protagonista queda atrapado en su cueva y logra escapar cegando al gigante y escondiéndose entre el rebaño, disfrazado con una piel.",
  curio:"El paralelismo con Polifemo, el cíclope griego, es enorme, aunque Tartalo pertenece a una tradición oral propia y bien documentada en los cuentos populares vascos.",
  rel:["basajaun"],lugares:["Cuevas de montaña"]},

 {id:"jentilak",name:"Jentilak",group:"Criaturas",em:"🗿",
  desc:"Raza de gigantes que, según la tradición, habitó el país antes de la llegada del cristianismo.",
  domain:"Se les atribuye la construcción de dólmenes y monumentos megalíticos, llamados por eso «jentilarri» (piedra de gentiles).",
  lugar:"Zonas de montaña con restos megalíticos —dólmenes, túmulos, alineaciones de piedra.",
  legend:"Cuenta la leyenda que los jentiles vieron una nube con forma de cruz de luz cruzar el cielo, anuncio del nacimiento de Cristo, y temerosos de la nueva era se retiraron o desaparecieron en las cumbres, dejando solo a uno de ellos entre los humanos.",
  curio:"Ese último jentil que se quedó a vivir entre la gente es, según la tradición, el origen de Olentzero.",
  rel:["olentzero","basajaun"],lugares:["Dólmenes y megalitos"]},

 {id:"olentzero",name:"Olentzero",group:"Figuras populares",em:"🎄",
  desc:"Figura de un carbonero que baja del monte en la Nochebuena para traer regalos, muy querida en toda la cultura vasca.",
  domain:"Personaje navideño, equivalente vasco de otras figuras que reparten regalos en estas fechas.",
  lugar:"Baja de las montañas hasta los pueblos y ciudades cada 24 de diciembre.",
  legend:"La tradición lo presenta como el último de los jentiles, que decidió quedarse a vivir entre los hombres tras el anuncio del nacimiento de Cristo, y desde entonces baja cada año a celebrarlo.",
  curio:"Se le representa como un carbonero rollizo, con boina y pipa, y hoy protagoniza cabalgatas y fiestas en toda Euskadi los días previos a Navidad.",
  rel:["jentilak"],lugares:["De la montaña al pueblo"]},

 {id:"galtzagorriak",name:"Galtzagorriak",group:"Criaturas",em:"🔴",
  desc:"Espíritus diminutos y serviciales —su nombre significa «los del calzón rojo»— que ayudan en las tareas de la casa o del caserío.",
  domain:"Trabajadores incansables: cuanta más faena les da su dueño, más contentos están.",
  lugar:"Se instalan en la casa de quien los invoca o los adopta, normalmente sin que nadie más los vea.",
  legend:"Se contaba que, si se quedaban sin tareas que hacer, podían volverse traviesos o incluso peligrosos; por eso su dueño debía inventarles encargos constantemente, hasta agotadores, para mantenerlos ocupados.",
  curio:"Son parientes cercanos de los duendes domésticos de otras culturas europeas, aunque con ese nombre tan concreto y vasco por su vestimenta.",
  rel:["gaueko"],lugares:["El caserío"]},

 {id:"gaueko",name:"Gaueko",group:"Genios y guardianes del monte",em:"🌑",
  desc:"El «señor de la noche», genio que rige las horas de oscuridad y advierte de no trabajar ni andar fuera de casa una vez caído el sol.",
  domain:"Guardián del descanso nocturno: recuerda que la noche pertenece a otros seres y no conviene desafiarla.",
  lugar:"Se manifiesta al anochecer, en cualquier lugar donde alguien siga trabajando o caminando fuera de casa.",
  legend:"Una fórmula tradicional recogida por los folcloristas dice, en su honor, algo parecido a «de día soy tuyo, de noche soy de Gaueko»: un recordatorio de que, tras el anochecer, tocaba recogerse.",
  curio:"Su culto refleja una idea muy extendida en las culturas rurales: el respeto al ritmo de la noche y del descanso.",
  rel:["galtzagorriak","mari"],lugares:["El anochecer"]},

 {id:"herensuge",name:"Herensuge",group:"Criaturas",em:"🐉",
  desc:"Gran serpiente o dragón, a menudo de siete cabezas, la criatura más temible de las leyendas vascas.",
  domain:"Encarna el peligro y el caos; en leyendas posteriores, cristianizadas, aparece como enemigo derrotado por algún santo.",
  lugar:"Cuevas, simas y lugares agrestes; en algunas leyendas, custodia tesoros.",
  legend:"Es protagonista de relatos de tradición oral en los que un héroe o un santo consigue vencerla, a menudo con ayuda o astucia más que por la fuerza.",
  curio:"Comparte con Sugaar el vínculo entre serpiente, fuego y montaña, dos figuras que probablemente beben de una misma raíz mitológica antigua.",
  rel:["sugaar"],lugares:["Cuevas y simas"]},

 {id:"akerbeltz",name:"Akerbeltz",group:"Genios y guardianes del monte",em:"🐐",
  desc:"El «macho cabrío negro», genio protector de los rebaños de cabras y ovejas.",
  domain:"Se le atribuía el poder de curar y proteger al ganado de enfermedades y de otros peligros del monte.",
  lugar:"Ligado a los rebaños y a los pastos de montaña.",
  legend:"Su origen es el de un espíritu protector pastoril; con el tiempo, la tradición popular y ciertos relatos sobre reuniones nocturnas en el monte terminaron asociándolo también a figuras de leyenda menos amables, aunque su papel más antiguo es el de guardián del ganado.",
  curio:"El culto al macho cabrío como protector del rebaño es muy antiguo en las culturas pastoriles de toda la cordillera pirenaica.",
  rel:["basajaun"],lugares:["Pastos de montaña"]},

 {id:"eguzkiilargi",name:"Eguzki eta Ilargi",group:"Deidades",em:"☀️",
  desc:"El Sol (Eguzki) y la Luna (Ilargi), personificados y venerados como fuerzas benéficas y purificadoras.",
  domain:"Eguzki, a menudo llamada «Eguzki Amandre» (Madre Sol), se consideraba protectora frente a los espíritus maléficos; Ilargi regía la noche junto a otros genios.",
  lugar:"El cielo; su presencia se invocaba también dentro de casa, en el hogar y en la puerta.",
  legend:"De ahí viene la costumbre, aún viva en los caseríos vascos, de colgar en la puerta un «eguzkilore» —una flor de cardo con forma de sol— para proteger el hogar de las malas influencias nocturnas.",
  curio:"El eguzkilore (literalmente «flor de sol») es hoy un símbolo muy popular de la cultura vasca, presente en artesanía y decoración.",
  rel:["mari","gaueko"],lugares:["El hogar y sus puertas"]},

 {id:"sanmartintxiki",name:"San Martín Txiki",group:"Figuras populares",em:"🔨",
  desc:"Héroe popular y astuto de los cuentos vascos, capaz de engañar a genios y gigantes para beneficio de los humanos.",
  domain:"Según los relatos, robó a los jentiles o al propio diablo los secretos de técnicas humanas como la sierra, el arado o la forja del hierro.",
  lugar:"Protagonista de cuentos ambientados en bosques y caseríos de toda Euskadi.",
  legend:"En uno de los relatos más conocidos, engaña a los gigantes para que le enseñen a serrar la madera, un secreto que hasta entonces solo ellos conocían, y así lo trae a la gente del pueblo.",
  curio:"Es una figura de «héroe cultural»: como Prometeo en la mitología griega, trae a los humanos un conocimiento que antes les estaba vedado.",
  rel:["basajaun","jentilak"],lugares:["Bosques y caseríos"]}
];
sumar("MYTHOLOGY",MYTHOLOGY);
const MYTH_BY_ID = Object.fromEntries(MYTHOLOGY.map(m=>[m.id,m]));
const MYTH_GROUPS = ["Deidades","Genios y guardianes del monte","Criaturas","Figuras populares"];

/* ============ CULTURA Y COSTUMBRES VASCAS ============ */
const CULTURE = [
 {id:"txoko",name:"Txoko",group:"Gastronomía y sociabilidad",em:"🍲",
  desc:"Sociedad gastronómica privada donde un grupo de socios se reúne a cocinar y comer juntos, típicamente entre amigos.",
  quees:"Un local propio, con cocina y comedor, que mantiene un grupo de socios para cocinar y comer en compañía, al margen de bares y restaurantes.",
  donde:"Muy extendidos por todo el País Vasco, en especial en Donostia-San Sebastián, aunque Bilbao conserva también buena tradición de txokos.",
  como:"Los socios se turnan para cocinar y suele haber normas internas sobre quién compra, quién cocina y quién friega; antiguamente la cocina era terreno casi exclusivo de los hombres, aunque hoy la mayoría de txokos han abierto sus puertas a mujeres y familias.",
  curio:"La palabra «txoko» significa literalmente «rincón» en euskera; de ahí pasó a nombrar ese rincón propio para comer entre amigos.",
  rel:["marmitako","pintxopote"]},

 {id:"pintxopote",name:"Txikiteo y pintxo-poteo",group:"Gastronomía y sociabilidad",em:"🍷",
  desc:"La costumbre de ir de bar en bar tomando un pintxo y un vino o una caña en cada uno, charlando de pie.",
  quees:"Una forma social de comer y beber: pequeñas raciones (pintxos) y bebidas cortas, repartidas entre varios bares a lo largo de una tarde o una noche.",
  donde:"Muy arraigado en el Casco Viejo de Bilbao, sobre todo en la calle Santa María y alrededores.",
  como:"Se entra en un bar, se toma un pintxo y un «txikito» (vaso pequeño de vino tinto), y se sigue camino hacia el siguiente bar; el plan puede alargarse toda la tarde sin llegar a sentarse nunca.",
  curio:"«Txikiteo» viene de «txikito», el vaso pequeño de vino que tradicionalmente acompaña cada parada.",
  rel:["txoko"]},

 {id:"txotx",name:"Sidrería y el grito de «Txotx!»",group:"Gastronomía y sociabilidad",em:"🍏",
  desc:"La temporada de la sidra nueva, cuando se abren las kupelas (toneles) de las sidrerías y todo el mundo bebe directamente del chorro.",
  quees:"Tradición ligada a las sagardotegis (sidrerías), donde entre enero y abril se cata la sidra nueva recién hecha, directamente del tonel.",
  donde:"Sobre todo en Gipuzkoa, aunque muchas cuadrillas de Bilbao se acercan en estas fechas a las sidrerías de Astigarraga y alrededores.",
  como:"Cuando alguien grita «¡Txotx!», los comensales dejan su vaso y corren hacia el tonel para llenarlo con el chorro de sidra que mana directamente de la kupela, antes de volver a la mesa a seguir comiendo.",
  curio:"La cena tradicional de sidrería tiene un menú casi fijo: tortilla de bacalao, bacalao frito, chuletón, y queso con membrillo y nueces de postre.",
  rel:["marmitako"]},

 {id:"pelotavasca",name:"Pelota vasca",group:"Deporte y fuerza vasca",em:"🎾",
  desc:"Familia de deportes de pelota y pala jugados contra un frontón, el deporte tradicional vasco por excelencia.",
  quees:"Un juego en el que uno o dos jugadores golpean una pelota contra un frontón (pared), a mano desnuda, con pala, con cesta (cesta punta) o con otros utensilios, según la modalidad.",
  donde:"Casi todos los pueblos y barrios vascos tienen su propio frontón, a menudo en la plaza mayor; Bilbao conserva varios frontones históricos.",
  como:"En la modalidad más tradicional, a mano, los jugadores golpean la pelota con la palma desnuda; la cesta punta, la más espectacular, usa una cesta alargada de mimbre que lanza la pelota a gran velocidad.",
  curio:"La cesta punta, exportada a América bajo el nombre de «jai alai», llegó a jugarse en frontones de Estados Unidos, Cuba y Filipinas.",
  rel:["herrikirolak"]},

 {id:"trainera",name:"Traineras",group:"Deporte y fuerza vasca",em:"🚣",
  desc:"Regatas de remo con embarcaciones tradicionales de pesca, muy populares a lo largo de toda la costa vasca en verano.",
  quees:"Competiciones de remo entre traineras, antiguas barcas de pesca a remo adaptadas a la competición, tripuladas por trece remeros y un timonel.",
  donde:"Toda la costa vasca, con grandes regatas en Getxo, Bermeo y otras localidades costeras de Bizkaia.",
  como:"Las tripulaciones entrenan buena parte del año para las regatas de verano, que convocan a pueblos enteros en la bahía para animar a su trainera.",
  curio:"Las traineras eran en origen barcas de pesca de bajura; al volver a puerto competían de forma informal por llegar primero, y de ahí nació la competición deportiva.",
  rel:["herrikirolak"]},

 {id:"herrikirolak",name:"Herri kirolak (deportes rurales)",group:"Deporte y fuerza vasca",em:"🪵",
  desc:"Conjunto de deportes de fuerza nacidos de las tareas del caserío: cortar troncos, levantar piedras, segar hierba o tirar de una cuerda.",
  quees:"Pruebas de fuerza y destreza con origen en las faenas agrícolas y ganaderas tradicionales, convertidas con el tiempo en competiciones deportivas.",
  donde:"Se practican en plazas de pueblo y en exhibiciones por todo el País Vasco; Bilbao las programa a menudo durante la Aste Nagusia.",
  como:"Entre las pruebas más conocidas están la aizkolaritza (cortar troncos a hacha), la harri-jasotzea (levantamiento de piedra) y la sokatira (tira y afloja).",
  curio:"Los aizkolaris compiten cortando troncos de dimensiones y madera fijadas de antemano, cronometrados al segundo; algunas piedras de harri-jasotzea superan los 300 kilos.",
  rel:["pelotavasca","trainera"]},

 {id:"bertsolaritza",name:"Bertsolaritza",group:"Fiestas y arte popular",em:"🎤",
  desc:"Arte de improvisar versos cantados, con métrica y melodía fijas, sobre un tema que se propone al bertsolari en el momento.",
  quees:"Una forma de poesía oral improvisada: el bertsolari construye, sobre la marcha, versos con rima y métrica, cantados, a partir de un tema que recibe segundos antes.",
  donde:"Se practica en todo el País Vasco; cada cierto número de años se celebra el Campeonato de Bertsolaris, que llena pabellones enteros.",
  como:"Uno o varios bertsolaris reciben un tema («gai») y responden improvisando, a menudo en forma de diálogo o discusión en verso con otro bertsolari.",
  curio:"La final del campeonato de bertsolaris (Bertsolari Txapelketa Nagusia) puede reunir a más de 10.000 personas para escuchar poesía improvisada en directo.",
  rel:["korrika"]},

 {id:"korrika",name:"Korrika",group:"Fiestas y arte popular",em:"🏃",
  desc:"Carrera popular e ininterrumpida, de día y de noche, que recorre el País Vasco de punta a punta para apoyar al euskera.",
  quees:"Una carrera de relevos no competitiva, organizada por AEK, que recorre cientos de kilómetros sin detenerse.",
  donde:"Cambia de recorrido en cada edición, pero siempre cruza pueblos y ciudades de toda Euskal Herria, Bilbao incluido.",
  como:"Un testigo pasa de mano en mano, kilómetro a kilómetro, día y noche sin interrupción durante unos once días seguidos; cualquiera puede apuntarse a correr su tramo.",
  curio:"Se celebra cada dos años desde 1980, y miles de personas se inscriben para correr su kilómetro, aunque sea de forma simbólica.",
  rel:["bertsolaritza"]},

 {id:"auzolan",name:"Auzolan",group:"Vida rural y comunidad",em:"🤝",
  desc:"Tradición de trabajo comunitario y vecinal: un pueblo entero se reúne para sacar adelante una tarea que beneficia a todos.",
  quees:"Jornada de trabajo colectivo y no remunerado en la que los vecinos de un barrio o pueblo colaboran en una tarea común: arreglar un camino, levantar un frontón, limpiar un monte.",
  donde:"Muy vivo todavía en caseríos y pueblos pequeños, y recuperado también en algunos barrios urbanos para proyectos comunitarios.",
  como:"Se convoca a los vecinos para un día concreto; cada uno aporta su trabajo, y a veces herramientas o maquinaria, sin cobrar nada a cambio, por el bien común.",
  curio:"La palabra combina «auzo» (vecindario) y «lan» (trabajo): literalmente, «trabajo de vecindad».",
  rel:["caserio"]},

 {id:"caserio",name:"El caserío (baserria)",group:"Vida rural y comunidad",em:"🏡",
  desc:"La casa-granja tradicional vasca, unidad básica de la vida rural, donde convivían la familia, el ganado y las labores del campo bajo un mismo techo.",
  quees:"Una construcción agrícola y ganadera que fue, durante siglos, el centro de la economía y la vida familiar en el campo vasco.",
  donde:"Salpican todo el paisaje rural de Bizkaia y del resto de Euskadi; muchos siguen habitados y en activo.",
  como:"Bajo un mismo tejado a dos aguas, muy inclinado, se organizaban la vivienda, el establo y el pajar; cada caserío tenía su propio nombre, que a menudo pasaba a la familia que lo habitaba.",
  curio:"El apellido de muchas familias vascas procede precisamente del nombre del caserío donde vivieron sus antepasados.",
  rel:["auzolan"]},

 {id:"astenagusia",name:"Aste Nagusia",group:"Fiestas y arte popular",em:"🎆",
  desc:"La Semana Grande de Bilbao, nueve días de fiesta en pleno agosto que arrancan y terminan con el cohete de Marijaia.",
  quees:"Las fiestas mayores de Bilbao: conciertos, fuegos artificiales, txosnas (casetas populares), teatro de calle y gastronomía durante más de una semana.",
  donde:"Por toda la ciudad, con el Arenal y el Casco Viejo como corazón de la fiesta.",
  como:"Un cohete lanzado desde el balcón del Ayuntamiento abre la fiesta con la aparición de Marijaia, el muñeco gigante que la preside; otro cohete, nueve días después, la cierra.",
  curio:"Marijaia, la figura que simboliza la alegría de la fiesta, se diseñó en 1978 y es hoy el icono más reconocible de las fiestas bilbaínas.",
  rel:["dantza"]},

 {id:"dantza",name:"Dantzak (danzas tradicionales)",group:"Fiestas y arte popular",em:"💃",
  desc:"Conjunto de danzas tradicionales vascas, desde el solemne aurresku hasta las espadas del ezpatadantza, presentes en fiestas y romerías.",
  quees:"Bailes populares transmitidos de generación en generación, muchos ligados a una fiesta, un oficio o un rito concreto.",
  donde:"En romerías y fiestas patronales de todo el País Vasco, y también en actos institucionales, donde el aurresku se baila como gesto de bienvenida solemne.",
  como:"El aurresku lo abre un solo danzante, que baila primero en solitario y luego dirige al resto de la cuadrilla; el ezpatadantza se baila con espadas entrelazadas sobre las que llega a alzarse a un niño.",
  curio:"El aurresku se sigue bailando hoy como gesto de honor a una autoridad que visita un pueblo, o a los novios el día de su boda.",
  rel:["astenagusia"]},

 {id:"marmitako",name:"Marmitako",group:"Gastronomía y sociabilidad",em:"🐟",
  desc:"Guiso marinero de bonito y patata, nacido en los barcos de pesca, hoy plato estrella del verano vasco.",
  quees:"Un guiso humilde y contundente de patata, bonito del norte, pimientos y cebolla, pensado en origen para alimentar a la tripulación en alta mar.",
  donde:"Se cocina en toda la costa vasca y protagoniza numerosos concursos populares durante la temporada del bonito, en verano.",
  como:"Se prepara en una sola olla —la «marmita» que le da nombre— cociendo la patata «cascada» (rota con el cuchillo, no cortada) para que suelte almidón y espese el caldo.",
  curio:"El nombre viene precisamente de «marmita», la olla de hierro en la que los pescadores lo cocinaban a bordo.",
  rel:["txoko","txotx"]}
];
sumar("CULTURE",CULTURE);
const CULTURE_BY_ID = Object.fromEntries(CULTURE.map(c=>[c.id,c]));
const CULTURE_GROUPS = ["Gastronomía y sociabilidad","Deporte y fuerza vasca","Fiestas y arte popular","Vida rural y comunidad"];

/* ============ MITOLOGÍA — ampliación ============ */
MYTHOLOGY.push(
 {id:"eate",name:"Eate (Aidegaxto)",group:"Genios y guardianes del monte",em:"⚡",
  desc:"Genio de la tormenta y el granizo, temido por los caseríos porque podía arruinar la cosecha en un instante.",
  domain:"Personifica el granizo y las tempestades repentinas; se le atribuían los pedriscos que echaban a perder huertas y maizales.",
  lugar:"Se manifiesta en el cielo, en las nubes de tormenta que llegan de pronto sobre el valle.",
  legend:"Para ahuyentarlo, se tocaba la campana de la ermita o se sacaban al exterior objetos bendecidos; algunos caseríos guardaban ramas bendecidas el día de Santa Águeda precisamente para este fin.",
  curio:"Su otro nombre, Aidegaxto, significa literalmente «mal aire» o «aire maligno».",
  rel:["mari"],lugares:["El cielo de tormenta"]},

 {id:"mairuak",name:"Mairuak",group:"Criaturas",em:"⛰️",
  desc:"Seres legendarios, a veces confundidos con los jentiles, a los que la tradición atribuye la construcción de dólmenes y calzadas antiguas en una sola noche.",
  domain:"Constructores sobrehumanos: se decía que levantaban grandes piedras y caminos con una facilidad que ningún humano podría igualar.",
  lugar:"Zonas de megalitos y de calzadas o puentes muy antiguos, de origen incierto para quien los mira hoy.",
  legend:"Cuentan que se pasaban las piedras de mano en mano, de monte en monte, para no tener que cargarlas largo trecho, y que por eso aparecen allí donde ningún humano podría haberlas llevado.",
  curio:"Su nombre recuerda al de los «moros» de otras leyendas ibéricas, aunque en la tradición vasca no tiene relación histórica real con el islam medieval; es, sencillamente, el nombre que recibió lo más antiguo e inexplicable.",
  rel:["jentilak"],lugares:["Dólmenes y calzadas"]},

 {id:"lehoinabar",name:"Los lobos del escudo",group:"Figuras populares",em:"🐺",
  desc:"Los dos lobos negros que aparecen en el escudo de Bilbao, junto al puente y la iglesia de San Antón.",
  domain:"No son criaturas de cueva ni de bosque, sino un símbolo: vienen de las armas de la casa de Haro, los señores de Bizkaia que fundaron la villa.",
  lugar:"En el escudo oficial de Bilbao y en los edificios públicos que lo llevan.",
  legend:"El escudo cuenta Bilbao en tres trazos: el puente viejo, la iglesia que se levantó a su lado y los lobos de quien fundó la villa.",
  curio:"El apellido Haro lleva sus lobos en el escudo. Don Diego López V de Haro dio la carta fundacional a Bilbao en el año 1300, y por eso la Gran Vía lleva su nombre.",
  rel:[],lugares:["El escudo de Bilbao"]}
);
Object.assign(MYTH_BY_ID, Object.fromEntries(MYTHOLOGY.slice(-3).map(m=>[m.id,m])));

/* ============ CULTURA — ampliación ============ */
CULTURE.push(
 {id:"erromeria",name:"Erromería",group:"Fiestas y arte popular",em:"⛪",
  desc:"Fiesta popular en torno a una ermita, con romero, baile y comida al aire libre, muy ligada al calendario de los pueblos.",
  quees:"Una celebración que combina lo religioso (la visita a una ermita en su día grande) con lo social: comida compartida, baile y encuentro entre vecinos y cuadrillas.",
  donde:"En ermitas y santuarios de todo el entorno rural de Bizkaia, a menudo en lo alto de un monte.",
  como:"Se sube a la ermita en procesión o por cuadrillas, se come al aire libre, y suele haber un grupo de txistu y tamboril o una txaranga que anima el baile durante toda la tarde.",
  curio:"Muchas romerías coinciden con el santoral local: cada ermita tiene su día grande, que marca el calendario festivo de la comarca.",
  rel:["dantza","astenagusia"]},

 {id:"mus",name:"El mus",group:"Gastronomía y sociabilidad",em:"🃏",
  desc:"Juego de cartas por parejas, con señas y órdago, muy arraigado en bares y txokos de todo el País Vasco.",
  quees:"Un juego de envite entre dos parejas, en el que cada jugador se comunica en secreto con su compañero mediante gestos (señas) sin que la pareja rival lo note.",
  donde:"En cualquier bar, txoko o sobremesa; hay campeonatos populares de mus en pueblos y barrios durante todo el año.",
  como:"Se juega a cuatro «envites» (grande, chica, pares y juego) y el órdago —apostarlo todo a una sola mano— es el momento más tenso de la partida.",
  curio:"Las señas del mus son todo un lenguaje no verbal: cada gesto (morder el labio, guiñar un ojo, sacar la lengua) significa una carta o una jugada concreta.",
  rel:["txoko"]},

 {id:"arrantza",name:"La tradición pesquera",group:"Vida rural y comunidad",em:"🎣",
  desc:"La pesca de bajura ha marcado durante siglos la vida de los pueblos costeros de Bizkaia, de donde salen platos como el marmitako.",
  quees:"Una forma de vida ligada al mar: generaciones de familias que han vivido de la pesca del bonito, la anchoa o el bacalao en la costa cantábrica.",
  donde:"Puertos pesqueros de toda la costa vizcaína, especialmente Bermeo, Ondarroa y Lekeitio.",
  como:"Las cofradías de pescadores organizan la lonja, la subasta del pescado al bajar las barcas; los santos patronos del mar (como el Carmen) se celebran con procesiones marítimas.",
  curio:"Bermeo conserva una fuerte tradición ballenera medieval, de cuando los balleneros vascos llegaban a faenar hasta Terranova.",
  rel:["marmitako","trainera"]},

 {id:"eguzkilorea",name:"El eguzkilore en la puerta",group:"Vida rural y comunidad",em:"🌼",
  desc:"La costumbre de colgar una flor de cardo seca en la puerta del caserío para protegerlo, viva todavía hoy en muchos hogares vascos.",
  quees:"Una flor de cardo corredor (parecida a un pequeño sol) que se seca y se cuelga sobre la puerta de entrada como amuleto protector del hogar.",
  donde:"En caseríos y también en casas urbanas que mantienen la costumbre, sobre todo en Bizkaia y Gipuzkoa.",
  como:"Se recoge la flor abierta, se deja secar boca abajo y se fija sobre el dintel de la puerta principal, donde puede durar años.",
  curio:"Su nombre significa «flor de sol» en euskera; la tradición decía que ahuyentaba a Gaueko y a otros espíritus de la noche, que no se atrevían a entrar donde «brillaba» un sol en la puerta.",
  rel:["gaueko","eguzkiilargi"]}
);
const CULTURE_BY_ID_2 = Object.fromEntries(CULTURE.map(c=>[c.id,c]));
Object.assign(CULTURE_BY_ID, CULTURE_BY_ID_2);

/* ============ EUSKERA: PALABRAS Y FRASES ============ */
const EUSKERA_GROUPS = ["Saludos y cortesía","Números","Palabras cotidianas"];
const EUSKERA = [
 {id:"kaixo",eu:"Kaixo",es:"Hola",group:"Saludos y cortesía",
  nota:"El saludo más extendido y el primero que aprende cualquiera. Vale a cualquier hora del día.",
  ejemplo:"Kaixo, zer moduz? — Hola, ¿qué tal?"},
 {id:"agur",eu:"Agur",es:"Adiós",group:"Saludos y cortesía",
  nota:"Despedida general; también da nombre a la ikurriña como símbolo de identidad en algunas canciones populares.",
  ejemplo:"Agur eta ondo ibili — Adiós y que te vaya bien."},
 {id:"eskerrikasko",eu:"Eskerrik asko",es:"Muchas gracias",group:"Saludos y cortesía",
  nota:"Literalmente «gracias mucho»; para un «gracias» más corto se usa simplemente «Eskerrik».",
  ejemplo:"Eskerrik asko laguntzeagatik — Gracias por ayudar."},
 {id:"mesedez",eu:"Mesedez",es:"Por favor",group:"Saludos y cortesía",
  nota:"Se coloca al final de la frase, no al principio como en castellano.",
  ejemplo:"Ura, mesedez — Agua, por favor."},
 {id:"egunon",eu:"Egun on",es:"Buenos días",group:"Saludos y cortesía",
  nota:"«Egun» es día y «on» es bueno: literalmente, «buen día».",
  ejemplo:"Egun on guztioi! — ¡Buenos días a todos!"},
 {id:"gabon",eu:"Gabon",es:"Buenas noches",group:"Saludos y cortesía",
  nota:"La misma palabra, con mayúscula y en diciembre, también se usa para «Nochebuena» y «Navidad».",
  ejemplo:"Gabon, bihar arte — Buenas noches, hasta mañana."},
 {id:"barkatu",eu:"Barkatu",es:"Perdón, disculpa",group:"Saludos y cortesía",
  nota:"Sirve tanto para pedir perdón como para llamar la atención de alguien educadamente, como «oiga, perdone».",
  ejemplo:"Barkatu, non dago komuna? — Perdone, ¿dónde está el baño?"},
 {id:"baiez",eu:"Bai / Ez",es:"Sí / No",group:"Saludos y cortesía",
  nota:"Las dos palabras más cortas y más útiles de todo el idioma.",
  ejemplo:"Bai, mesedez / Ez, eskerrik asko — Sí, por favor / No, gracias."},
 {id:"zenbat1",eu:"Bat, bi, hiru",es:"Uno, dos, tres",group:"Números",
  nota:"Los tres primeros números; a partir de aquí todo se construye combinando estas raíces.",
  ejemplo:"Bat, bi, hiru… lau! — Uno, dos, tres… ¡cuatro!"},
 {id:"zenbat2",eu:"Lau, bost, sei",es:"Cuatro, cinco, seis",group:"Números",
  nota:"«Bost» (cinco) se reconoce fácilmente en «bostekoa», el gesto de chocar la mano.",
  ejemplo:"Lau, bost, sei lagun gara — Somos cuatro, cinco, seis amigos."},
 {id:"zenbat3",eu:"Zazpi, zortzi, bederatzi, hamar",es:"Siete, ocho, nueve, diez",group:"Números",
  nota:"«Zazpi» (siete) es la palabra que da nombre a las Zazpi Kaleak, las Siete Calles del Casco Viejo.",
  ejemplo:"Zazpi Kaleak — Las Siete Calles (el Casco Viejo de Bilbao)."},
 {id:"etxe",eu:"Etxe",es:"Casa",group:"Palabras cotidianas",
  nota:"Raíz presente en muchísimos apellidos vascos: Etxeberria (casa nueva), Etxaniz…",
  ejemplo:"Etxera noa — Me voy a casa."},
 {id:"ur",eu:"Ur",es:"Agua",group:"Palabras cotidianas",
  nota:"Palabra cortísima y muy presente en topónimos relacionados con ríos y fuentes.",
  ejemplo:"Ur bat, mesedez — Un agua, por favor."},
 {id:"maitezaitut",eu:"Maite zaitut",es:"Te quiero",group:"Palabras cotidianas",
  nota:"«Maite» es querido/amado; la frase completa es de las más buscadas por cualquiera que empieza con el idioma.",
  ejemplo:"Maite zaitut asko — Te quiero mucho."},
 {id:"ondoetorri",eu:"Ongi etorri",es:"Bienvenido",group:"Palabras cotidianas",
  nota:"Se ve escrito a la entrada de muchos pueblos y comercios vascos.",
  ejemplo:"Ongi etorri Bilbora! — ¡Bienvenido a Bilbao!"}
];
sumar("EUSKERA",EUSKERA);
const EUSKERA_BY_ID = Object.fromEntries(EUSKERA.map(e=>[e.id,e]));

/* ============ TOPÓNIMOS: QUÉ SIGNIFICAN LOS NOMBRES ============ */
const TOPONYMS = [
 {id:"top-bilbao",name:"Bilbao / Bilbo",
  significado:"Un origen genuinamente discutido entre los lingüistas, sin una única respuesta cerrada.",
  teorias:"Sabino Arana popularizó la idea de «bi-albo» (dos lados, por las dos márgenes de la ría), aunque los especialistas la consideran una etimología popular poco fiable. Otra hipótesis ve un origen romance, a partir de un nombre personal latino como «Vilbius», con el sufijo «-ano» de posesión. Una tercera vincula el final del nombre con «aho» (boca).",
  curio:"El nombre aparece documentado ya en el siglo XVI en «Los refranes» de Garibay, y en inglés antiguo las espadas bilbaínas dieron nombre a los «bilbos», por el prestigio de su acero."},
 {id:"top-zazpikaleak",name:"Zazpi Kaleak (Casco Viejo)",
  significado:"«Las siete calles»: nombre vasco oficial del Casco Viejo de Bilbao, recomendado por Euskaltzaindia (la Real Academia de la Lengua Vasca).",
  teorias:"Es una traducción literal y sin misterio: Bilbao se fundó y creció en torno a siete calles originales, y ese número quedó para siempre en su nombre.",
  curio:"Es de los pocos topónimos bilbaínos donde el significado es completamente transparente y no admite discusión."},
 {id:"top-begona",name:"Begoña",
  significado:"«El pie de abajo»: una referencia a su posición en las faldas del monte Artxanda.",
  teorias:"Se forma de «beko» (de abajo) y «oin» (pie); el nombre describiría su situación en la ladera baja del monte, a las puertas de lo que hoy es Bilbao.",
  curio:"Nada tiene que ver, pese a la coincidencia, con la advocación mariana de la Virgen de Begoña: el topónimo es anterior y geográfico, no religioso."},
 {id:"top-ibaizabal",name:"Ibaizabal",
  significado:"«Río ancho»: el nombre del río que, al unirse al Nervión, da la ría de Bilbao.",
  teorias:"Compuesto claro de «ibai» (río) y «zabal» (ancho, abierto); uno de los topónimos fluviales más transparentes de Bizkaia.",
  curio:"El Nervión y el Ibaizabal se juntan a la altura de Basauri; de ahí hacia el mar, el curso de agua se conoce ya como ría de Bilbao."},
 {id:"top-bizkaia",name:"Bizkaia / Vizcaya",
  significado:"Otro nombre de origen discutido, documentado desde muy antiguo.",
  teorias:"Aparece ya en 1141 en un texto referido al monte Igueldo donostiarra, como «Iheldo Bizchaya» («cima de Igueldo»), lo que sugiere un significado ligado a «alto» o «cumbre», aunque no hay consenso cerrado entre los especialistas.",
  curio:"El territorio se gobernó durante siglos como un señorío propio, con fueros particulares, antes de integrarse en la provincia que conocemos hoy."},
 {id:"top-botxo",name:"El Botxo (apodo de Bilbao)",
  significado:"«El hoyo» o «el agujero»: el apodo cariñoso con el que se conoce a Bilbao entre sus vecinos.",
  teorias:"Viene de «botxo», hoyo o agujero en el suelo; alude a la posición de la villa, encajada entre montes en el fondo de un valle.",
  curio:"Aunque hoy suene a cariño bilbaíno de toda la vida, el apodo se popularizó sobre todo a partir del siglo XX."},
 {id:"top-euskadi",name:"Euskadi",
  significado:"Nombre creado para designar el conjunto de los territorios vascos, no una palabra tradicional antigua.",
  teorias:"Fue acuñado por Sabino Arana, fundador del nacionalismo vasco, a finales del siglo XIX, a partir de «euskal-» (vasco) con un sufijo de lugar.",
  curio:"Antes de Arana no existía esta palabra: es una de las pocas en este cuaderno cuyo origen exacto, autor y fecha se conocen con precisión."}
];
sumar("TOPONYMS",TOPONYMS);
const TOPONYM_BY_ID = Object.fromEntries(TOPONYMS.map(t=>[t.id,t]));



/* ============ ALMACENAMIENTO (capacidad "db" · localStorage · memoria) ============ */
// Dentro de Claude, el progreso se guarda en la capacidad "db", en el documento
// privado del propio usuario (data/users/<id>/progreso). Fuera de Claude —por
// ejemplo, publicado en Netlify, GitHub Pages o cualquier otro sitio— esa capacidad
// no existe, así que el progreso se guarda en el propio navegador (localStorage),
// y solo si tampoco hay localStorage se queda en memoria para esa sesión.
const LS_PROGRESS_KEY = "miradero_progreso_v1";
function lsGetProgress(){
  try{ const raw = localStorage.getItem(LS_PROGRESS_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
function lsSetProgress(obj){
  try{ localStorage.setItem(LS_PROGRESS_KEY, JSON.stringify(obj)); }catch(e){ /* navegador sin localStorage disponible */ }
}
const mem = { srs:{}, fav:[], streak:{last:null,count:0} };
let dbDocRef = null; // se resuelve en App al montar, solo existe dentro de Claude
async function loadProgress(){
  if(dbDocRef){
    try{
      const snap = await dbDocRef.get();
      if(snap.exists){
        const d = snap.data()||{};
        return { srs:d.srs||{}, fav:d.fav||[], streak:d.streak||{last:null,count:0} };
      }
    }catch(e){ /* sigue probando con localStorage */ }
  }
  const ls = lsGetProgress();
  if(ls) return { srs:ls.srs||{}, fav:ls.fav||[], streak:ls.streak||{last:null,count:0} };
  return { srs:{...mem.srs}, fav:[...mem.fav], streak:{...mem.streak} };
}
async function saveProgress(partial){
  Object.assign(mem, partial);
  if(dbDocRef){
    try{ await dbDocRef.set({ srs:mem.srs, fav:mem.fav, streak:mem.streak }); return; }catch(e){ /* sigue guardando también en localStorage */ }
  }
  lsSetProgress({ srs:mem.srs, fav:mem.fav, streak:mem.streak });
}

/* ============ REPETICIÓN ESPACIADA (tipo SM-2 simplificado) ============ */
function todayStr(){ return new Date().toISOString().slice(0,10); }
function nextState(prev, grade){
  // grade: 0 = fallo, 1 = regular, 2 = bien
  let s = prev || {ease:2.4, interval:0, reps:0, lapses:0};
  s = {...s};
  if(grade===0){ s.reps=0; s.interval=1; s.lapses+=1; s.ease=Math.max(1.6, s.ease-0.2); }
  else{
    s.reps+=1;
    if(grade===1){ s.ease=Math.max(1.6, s.ease-0.05); s.interval = s.reps<=1?1:Math.round(s.interval*1.2||1); }
    else{ s.ease=Math.min(3.0, s.ease+0.1); s.interval = s.reps<=1?2 : s.reps===2?5 : Math.round(s.interval*s.ease); }
  }
  const due = new Date(); due.setDate(due.getDate()+s.interval);
  s.due = due.toISOString().slice(0,10);
  s.last = todayStr();
  s.grade = grade;
  return s;
}
function statusOf(s){
  if(!s) return "nuevo";
  if(s.lapses>0 && s.grade===0) return "falla";
  if(s.reps>=3 && s.ease>=2.4) return "aprendida";
  return "estudiando";
}

/* ============ IA (capacidad "sample", con degradado elegante) ============ */
// En una página publicada no se puede hacer fetch a la API de Anthropic: se pide
// a Claude a través de la capacidad "sample", con el consentimiento y el coste
// corriendo de cuenta de quien mira la página, nunca de Claude ni de Haizea como autora.
function aiErrorMessage(code){
  const map = {
    not_granted: "Esta vista no tiene permiso para preguntar a Claude.",
    sampling_disabled: "Esta función de IA no está disponible para esta cuenta.",
    not_declared: "Esta función de IA no está disponible aquí.",
    capability_disabled: "Esta función de IA no está disponible en esta vista.",
    capability_removed: "Esta función de IA no está disponible en esta vista.",
    images_unavailable: "Esta vista no admite subir fotos para analizarlas.",
    image_rejected: "No he podido leer esa imagen. Prueba con otra foto.",
    rate_limited: "Se ha hecho un uso intenso ahora mismo. Prueba de nuevo en un momento.",
    session_expired: "Hay que volver a iniciar sesión para usar esto.",
    refused: "No he podido responder a esto. Prueba a reformularlo.",
    empty_completion: "No ha llegado respuesta. Prueba a pedir algo más sencillo.",
    invalid_json: "La respuesta no ha llegado en el formato esperado. Inténtalo de nuevo.",
    cancelled: "",
  };
  return map[code] || "No he podido conectar. Inténtalo de nuevo en un momento.";
}

/* ============ ÍNDICES Y UTILIDADES ============ */
const ENTRY_BY_ID = Object.fromEntries(ENTRIES.map(e=>[e.id,e]));
const CAT_LABEL = {arq:"Arquitectura", nat:"Naturaleza y paisaje", vida:"Vocabulario para hablar"};
function norm(s){ return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); }
function pickDaily(arr, salt){
  const d=new Date(); const seed=(d.getFullYear()*1000 + (d.getMonth()+1)*40 + d.getDate() + salt);
  return arr[seed % arr.length];
}

/* ============ SONIDO (tonos breves, con preferencia guardada) ============ */
const SoundPref = { on: (function(){ try{ return localStorage.getItem("miradero_sound")!=="off"; }catch(e){ return true; } })() };
function toggleSoundPref(){
  SoundPref.on = !SoundPref.on;
  try{ localStorage.setItem("miradero_sound", SoundPref.on?"on":"off"); }catch(e){}
  return SoundPref.on;
}
let _actx=null;
function playTone(freq, dur, type, vol){
  if(!SoundPref.on) return;
  try{
    if(!_actx) _actx = new (window.AudioContext||window.webkitAudioContext)();
    if(_actx.state==="suspended") _actx.resume();
    const osc=_actx.createOscillator(), gain=_actx.createGain();
    osc.type=type||"sine"; osc.frequency.value=freq||440;
    gain.gain.value=vol||0.05;
    osc.connect(gain); gain.connect(_actx.destination);
    const t=_actx.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.0001, t+(dur||0.09));
    osc.start(t); osc.stop(t+(dur||0.09)+0.02);
  }catch(e){}
}
const soundOk=()=>playTone(880,0.07,"triangle",0.05);
const soundBad=()=>playTone(160,0.16,"sawtooth",0.04);
const soundTap=()=>playTone(640,0.045,"sine",0.03);

/* ============ ICONOS DE LÍNEA (monocromos) ============ */
function Burst({color}){
  const lines=[0,45,90,135,180,225,270,315];
  return (
    <svg viewBox="0 0 80 80" width="64" height="64" style={{display:"block",margin:"0 auto"}} aria-hidden="true">
      <circle cx="40" cy="40" r="13" fill="none" stroke={color||"var(--laton)"} strokeWidth="2"/>
      {lines.map((deg,i)=>{
        const r1=20, r2= i%2===0?33:28;
        const rad=deg*Math.PI/180;
        return <line key={i} x1={40+r1*Math.cos(rad)} y1={40+r1*Math.sin(rad)} x2={40+r2*Math.cos(rad)} y2={40+r2*Math.sin(rad)}
          stroke={color||"var(--laton)"} strokeWidth="2.2" strokeLinecap="round"/>;
      })}
    </svg>
  );
}
function Mirador(){
  return (
    <div className="escena" aria-hidden="true">
      <svg className="esc-fondo" viewBox="0 0 400 440">
      <rect width="400" height="440" fill="#4A5B50"/>
      <circle cx="292" cy="246" r="22" fill="#E3D3A8"/>
      </svg>
      <img className="esc-montes" src="montes.webp" alt="" decoding="async"/>
      <svg className="esc-puente" viewBox="0 0 400 440">
      <rect x="-5" y="378" width="410" height="70" fill="#2F4A42"/>
      <g fill="none" stroke="#F3EBD8" strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="2.4" d="M62 384L70 262M86 384L78 262M314 384L322 262M338 384L330 262"/>
        <path strokeWidth="1" d="M63 366L84 346 65 326 82 306 68 286 79 268M85 366L64 346 83 326 66 306 80 286 69 268M315 366L336 346 317 326 334 306 320 286 331 268M337 366L316 346 335 326 318 306 332 286 321 268"/>
        <path strokeWidth="2" d="M54 272H346M54 282H346"/>
        <path strokeWidth=".9" d="M74 272l9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10"/>
        <path strokeWidth="1" d="M74 262L4 340M326 262L396 340"/>
      </g>
    </svg>
      <svg className="ola ola1" viewBox="0 0 480 16" preserveAspectRatio="none"><path d="M0 8q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#A9BDB0" strokeWidth="1.3" strokeLinecap="round"/></svg>
      <svg className="ola ola2" viewBox="0 0 480 16" preserveAspectRatio="none"><path d="M0 8q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#A9BDB0" strokeWidth="1.3" strokeLinecap="round"/></svg>
      <svg className="barquilla" viewBox="-25 280 50 96.8" fill="none" stroke="#F3EBD8" strokeLinecap="round"><path strokeWidth=".9" d="M-14 282L-18 366M-5 282L-7 366M5 282L7 366M14 282L18 366"/><rect x="-25" y="364" width="50" height="11" rx="2" fill="#F3EBD8" stroke="none"/></svg>
    </div>
  );
}
function TreeSwayAnim(){
  return (
    <svg viewBox="0 0 300 86" className="tree-anim" aria-hidden="true" preserveAspectRatio="none">
      <line x1="150" y1="86" x2="150" y2="48" stroke="currentColor" strokeWidth="2.4"/>
      <g className="branch-l">
        <path d="M150 52 C122 48 98 36 82 14" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        <path d="M112 44 L106 37 M99 40 L93 32 M88 35 L83 26" stroke="currentColor" strokeWidth="1.1"/>
      </g>
      <g className="branch-r">
        <path d="M150 52 C178 48 202 36 218 14" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        <path d="M188 44 L194 37 M201 40 L207 32 M212 35 L217 26" stroke="currentColor" strokeWidth="1.1"/>
      </g>
      <g className="branch-l2">
        <path d="M150 62 C132 60 116 54 104 42" stroke="currentColor" strokeWidth="1.3" fill="none"/>
      </g>
      <g className="branch-r2">
        <path d="M150 62 C168 60 184 54 196 42" stroke="currentColor" strokeWidth="1.3" fill="none"/>
      </g>
    </svg>
  );
}
function Icon({name}){
  const p={fill:"none",stroke:"currentColor",strokeWidth:1.5,strokeLinecap:"round",strokeLinejoin:"round"};
  const paths={
    home:<><path {...p} d="M4 11 L12 4 L20 11"/><path {...p} d="M6 10 V20 H18 V10"/></>,
    // pluma de escribir, para el vocabulario
    voc:<><path {...p} d="M19 3 C13 5 7 11 4.5 19.5"/><path {...p} d="M19 3 C16.5 7 14 9.5 10.5 12"/><path {...p} d="M19 3 C15 4.3 12.3 6.6 10.5 12"/><path {...p} d="M4.5 19.5 L7.3 17.6"/></>,
    // capitel y fuste de columna, con basa — un detalle arquitectónico, no barras repetidas
    arq:<><path {...p} d="M7 6 C7 4 9 3.3 12 3.3 C15 3.3 17 4 17 6"/><path {...p} d="M6 6 H18"/><path {...p} d="M9.3 6 V18"/><path {...p} d="M14.7 6 V18"/><path {...p} d="M5.5 18 H18.5"/><path {...p} d="M4.5 21 H19.5"/></>,
    // hoja de roble, con nervios — dibujada, no genérica
    nat:<><path {...p} d="M12 3 C8 6 6 9 6.5 13 C7 17 9.5 20 12 21 C14.5 20 17 17 17.5 13 C18 9 16 6 12 3Z"/><path {...p} d="M12 5 V19"/><path {...p} d="M12 9 C10.3 9.6 9.2 10.6 8.7 12"/><path {...p} d="M12 13 C10.3 13.6 9.2 14.6 8.8 16"/><path {...p} d="M12 9 C13.7 9.6 14.8 10.6 15.3 12"/></>,
    // el puente colgante de Bizkaia: torres y la barquilla
    bil:<><path {...p} d="M4 9.5 V20"/><path {...p} d="M20 9.5 V20"/><path {...p} d="M4 9.5 H20"/><path {...p} d="M4 4 V9.5"/><path {...p} d="M20 4 V9.5"/><path {...p} d="M2.5 4 H5.5 M18.5 4 H21.5"/><path {...p} d="M8 9.5 V15 H16 V9.5"/><path {...p} d="M4 20 H20"/></>,
    rep:<><path {...p} d="M7 3 H17"/><path {...p} d="M7 21 H17"/><path {...p} d="M8 3 C8 8 11 9.5 12 11 C13 9.5 16 8 16 3"/><path {...p} d="M8 21 C8 16 11 14.5 12 13 C13 14.5 16 16 16 21"/></>,
    search:<><circle {...p} cx="11" cy="11" r="6.2"/><path {...p} d="M15.8 15.8 L20 20"/></>,
    speaker:<><path {...p} d="M4 9.5 H7.5 L12.5 5.5 V18.5 L7.5 14.5 H4 Z"/><path {...p} d="M16 8.5 C18 10.3 18 13.7 16 15.5"/></>,
    speakerOff:<><path {...p} d="M4 9.5 H7.5 L12.5 5.5 V18.5 L7.5 14.5 H4 Z"/><path {...p} d="M16 9 L20.5 15 M20.5 9 L16 15"/></>,
    // serpiente enroscada — Sugaar/Herensuge, para mitología
    myth:<><path {...p} d="M12 21 C8 21 6 19 6 16.5 C6 14.3 7.8 13 10 13 C11.7 13 13 14 13 15.4 C13 16.5 12.2 17.1 11.3 17.1 C10.6 17.1 10.1 16.7 10.1 16"/><path {...p} d="M12 21 C16.5 20.3 18 16.8 18 13 C18 8.5 14.8 5 10.3 5 C7.6 5 5.7 6.5 5.7 8.6"/><path {...p} d="M5.7 8.6 L4.3 7.6 M5.7 8.6 L5.1 10.2"/></>,
    // txalaparta: dos mazas cruzadas — fiesta y percusión popular
    culture:<><path {...p} d="M4.5 19.5 L15 4.5"/><path {...p} d="M3.3 18 L5.8 20.8"/><path {...p} d="M19.5 19.5 L9 4.5"/><path {...p} d="M20.7 18 L18.2 20.8"/></>,
    euskera:<><path {...p} d="M12 2C7 2 4 5.2 4 9.4C4 14.5 12 22 12 22C12 22 20 14.5 20 9.4C20 5.2 17 2 12 2Z"/><path {...p} d="M8.5 8.6H15.5M8.5 11.4H12.8"/></>,
    // lupa sobre una hoja — observar e identificar
    camera:<><path {...p} d="M9 14 C6 12.5 5.5 9 7.3 6.8 C9.5 4.2 13.5 4.6 15 7.7 C16.2 10.2 15 12.8 12.6 13.7"/><path {...p} d="M9.8 10.2 C9.6 8.6 10.4 7.3 11.8 6.8"/><path {...p} d="M12.6 13.7 L19.5 20.3"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

/* ============ BUSCADOR GLOBAL ============ */
function SearchOverlay({onClose, openEntry, openSpecies, openBuilding, openZone, openMyth, openCulture, openEuskera, openToponym}){
  const [q,setQ]=useState("");
  const inRef=useRef();
  useEffect(()=>{ document.body.style.overflow="hidden"; setTimeout(()=>inRef.current&&inRef.current.focus(),80); return ()=>{document.body.style.overflow="";}; },[]);
  const n=norm(q);
  const res=useMemo(()=>{
    if(!n) return null;
    const words=ENTRIES.filter(e=>norm(e.term).includes(n)||norm(e.short).includes(n)||(e.syn||[]).some(s=>norm(s).includes(n))||norm(e.sub).includes(n)).slice(0,8);
    const sp=SPECIES.filter(s=>norm(s.common).includes(n)||norm(s.sci).includes(n)||norm(s.eus).includes(n)).slice(0,6);
    const bl=BUILDINGS.filter(b=>norm(b.name).includes(n)||norm(b.style).includes(n)||norm(b.zone).includes(n)).slice(0,6);
    const zo=ZONES.filter(z=>norm(z.name).includes(n)||norm(z.intro).includes(n)).slice(0,5);
    const my=MYTHOLOGY.filter(m=>norm(m.name).includes(n)||norm(m.desc).includes(n)||norm(m.domain).includes(n)||norm(m.group).includes(n)).slice(0,6);
    const cu=CULTURE.filter(c=>norm(c.name).includes(n)||norm(c.desc).includes(n)||norm(c.quees).includes(n)||norm(c.group).includes(n)).slice(0,6);
    const eu=EUSKERA.filter(e=>norm(e.eu).includes(n)||norm(e.es).includes(n)).slice(0,6);
    const to=TOPONYMS.filter(t=>norm(t.name).includes(n)||norm(t.significado).includes(n)).slice(0,5);
    return {words,sp,bl,zo,my,cu,eu,to,total:words.length+sp.length+bl.length+zo.length+my.length+cu.length+eu.length+to.length};
  },[n]);
  function pick(fn,item){ onClose(); setTimeout(()=>fn(item),10); }
  return (
    <div className="scrim" onClick={onClose} style={{alignItems:"flex-start"}}>
      <div className="sheet" onClick={e=>e.stopPropagation()} style={{maxHeight:"100vh",borderRadius:0,minHeight:"100vh"}}>
        <div className="sheet-hd" style={{gap:"10px"}}>
          <span style={{color:"var(--verde)",display:"flex"}}><Icon name="search"/></span>
          <input ref={inRef} value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar en todo el cuaderno…"
            style={{border:"none",background:"none",width:"100%",fontSize:"16.5px",color:"var(--ink)",outline:"none",fontFamily:"EB Garamond,Georgia,serif"}}/>
          <button className="x" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>
        <div className="sheet-bd" style={{paddingTop:"16px"}}>
          {!n && <div className="empty"><p style={{maxWidth:"32ch",margin:"0 auto"}}>Escribe una palabra, una especie, un edificio, un barrio, una costumbre o un ser mitológico. Busca a la vez en todo Miradero.</p></div>}
          {res && res.total===0 && <div className="empty"><p>No hay coincidencias. Prueba con otra palabra, o describe lo que ves en «Analizar → No sé cómo se llama».</p></div>}
          {res && res.words.length>0 && <ResultGroup label="Vocabulario">
            {res.words.map(e=><ResRow key={e.id} sub={CAT_LABEL[e.cat]+" · "+e.sub} title={e.term} onClick={()=>pick(openEntry,e)}/>)}
          </ResultGroup>}
          {res && res.bl.length>0 && <ResultGroup label="Bilbao · edificios">
            {res.bl.map(b=><ResRow key={b.id} sub={b.style+" · "+b.year} title={b.name} onClick={()=>pick(openBuilding,b)}/>)}
          </ResultGroup>}
          {res && res.zo.length>0 && <ResultGroup label="Paseos">
            {res.zo.map(z=><ResRow key={z.id} sub="Barrio para pasear" title={z.name} onClick={()=>pick(openZone,z)}/>)}
          </ResultGroup>}
          {res && res.cu.length>0 && <ResultGroup label="Cultura y costumbres">
            {res.cu.map(c=><ResRow key={c.id} sub={c.group} title={c.name} onClick={()=>pick(openCulture,c)}/>)}
          </ResultGroup>}
          {res && res.eu.length>0 && <ResultGroup label="Euskera">
            {res.eu.map(e=><ResRow key={e.id} sub={e.es} title={e.eu} onClick={()=>pick(openEuskera,e)}/>)}
          </ResultGroup>}
          {res && res.to.length>0 && <ResultGroup label="Topónimos">
            {res.to.map(t=><ResRow key={t.id} sub="Qué significa el nombre" title={t.name} onClick={()=>pick(openToponym,t)}/>)}
          </ResultGroup>}
          {res && res.my.length>0 && <ResultGroup label="Mitología vasca">
            {res.my.map(m=><ResRow key={m.id} sub={m.group} title={m.name} onClick={()=>pick(openMyth,m)}/>)}
          </ResultGroup>}
          {res && res.sp.length>0 && <ResultGroup label="Naturaleza">
            {res.sp.map(s=><ResRow key={s.id} sub={s.sci+" · "+s.eus} title={s.common} onClick={()=>pick(openSpecies,s)}/>)}
          </ResultGroup>}
        </div>
      </div>
    </div>
  );
}
function ResultGroup({label,children}){
  return <div style={{marginBottom:"18px"}}><div className="eyebrow" style={{marginBottom:"8px"}}>{label}</div><div className="list-flat">{children}</div></div>;
}
function ResRow({title,sub,onClick}){
  return <button className="entry" onClick={onClick}>
    <span style={{minWidth:0}}><div className="term" style={{fontSize:"16px"}}>{title}</div><div className="gloss">{sub}</div></span>
    <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
  </button>;
}

/* ============ REVEAL (animación de aparición al hacer scroll) ============ */
function Reveal({children}){ return <div className="reveal">{children}</div>; }

/* ============ COMPONENTES COMPARTIDOS ============ */
/* ---- Fotos: viven en fotos.json (y en FOTOS de cada entrega); construir.mjs las junta en fotos.js ---- */
const FOTOS = window.MIRADERO_FOTOS || {};
const COMMONS = "https://commons.wikimedia.org";
const fotoUrl=(x,w)=>{ const n=encodeURIComponent(x.f.replace(/ /g,"_"));
  return "https://upload.wikimedia.org/wikipedia/commons/thumb/"+x.h+"/"+n+"/"+w+"px-"+n+(/\.svg$/i.test(x.f)?".png":""); };
/* si falla la grande se prueba la mediana, y luego el archivo tal cual (originales pequeños) */
const fotoSrc=(x,i)=> i===0?fotoUrl(x,960): i===1?fotoUrl(x,500): COMMONS+"/wiki/Special:FilePath/"+encodeURIComponent(x.f)+"?width=960";
const fotoPag=f=>COMMONS+"/wiki/File:"+encodeURIComponent(f.replace(/ /g,"_"));
const CREDITOS = {};
function Credito({f}){
  const [c,setC]=useState(CREDITOS[f]||"");
  useEffect(()=>{
    if(CREDITOS[f]){ setC(CREDITOS[f]); return; }
    let vivo=true;
    fetch(COMMONS+"/w/api.php?origin=*&action=query&format=json&formatversion=2&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles="+encodeURIComponent("File:"+f))
      .then(r=>r.json()).then(j=>{
        const m=j.query.pages[0].imageinfo[0].extmetadata;
        const a=new DOMParser().parseFromString((m.Artist||{}).value||"","text/html").body.textContent.replace(/\s+/g," ").trim().slice(0,60);
        const t=[a,(m.LicenseShortName||{}).value].filter(Boolean).join(" · ");
        if(t){ CREDITOS[f]=t; if(vivo) setC(t); }
      }).catch(()=>{});
    return ()=>{vivo=false;};
  },[f]);
  return <a className="foto-cr" href={fotoPag(f)} target="_blank" rel="noopener">{c?"Foto: "+c:"Foto: Wikimedia Commons"}</a>;
}
function Foto({x, nombre}){
  const [mal,setMal]=useState(0);
  const [ver,setVer]=useState(false);
  useEffect(()=>{
    if(!ver) return;
    const k=e=>{ if(e.key==="Escape") setVer(false); };
    window.addEventListener("keydown",k); return ()=>window.removeEventListener("keydown",k);
  },[ver]);
  if(mal>2) return null;
  const alt=x.p||nombre;
  return (
    <figure className="foto">
      <button className="foto-b" onClick={()=>setVer(true)} aria-label={"Ampliar la foto de "+nombre}>
        <img src={fotoSrc(x,mal)} alt={alt} loading="lazy" onError={()=>setMal(m=>m+1)}/>
      </button>
      <figcaption>{x.p && <span>{x.p}</span>}<Credito f={x.f}/></figcaption>
      {ver && ReactDOM.createPortal(<div className="foto-g" role="dialog" aria-label={nombre} onClick={()=>setVer(false)}>
        <img src={fotoSrc(x,mal)} alt={alt}/>
        <button aria-label="Cerrar la foto">✕</button>
      </div>, document.body)}
    </figure>
  );
}
function Fotos({id, nombre}){
  const l=FOTOS[id]; if(!l) return null;
  return <div className={"fotos"+(l.length>1?" varias":"")}>{l.map(x=><Foto key={x.f} x={x} nombre={nombre}/>)}</div>;
}
function Sheet({title, onClose, children, badge, foto}){
  useEffect(()=>{ document.body.style.overflow="hidden"; return ()=>{document.body.style.overflow="";}; },[]);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" onClick={e=>e.stopPropagation()}>
        <div className="grip"></div>
        <div className="sheet-hd">
          <span className="eyebrow">{badge||"Ficha"}</span>
          <button className="x" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>
        <div className="sheet-bd">
          <h2 className="display" style={{fontSize:"27px",fontWeight:600,margin:"0 0 2px",letterSpacing:"-.01em"}}>{title}</h2>
          {foto && <Fotos key={foto} id={foto} nombre={title}/>}
          {children}
        </div>
      </div>
    </div>
  );
}
function Star({on,onClick}){
  return <button className={"star"+(on?" on":"")} onClick={e=>{e.stopPropagation();onClick&&onClick();}} aria-label="Favorito">{on?"★":"☆"}</button>;
}

function EntryDetail({entry, onClose, fav, toggleFav}){
  const e=entry;
  return (
    <Sheet title={e.term} foto={e.id} onClose={onClose} badge={CAT_LABEL[e.cat]+(e.sub?" · "+e.sub:"")}>
      <div className="wrap" style={{margin:"8px 0 4px"}}>
        {e.reg && <span className="tag reg">{e.reg}</span>}
        <button className="chip ghost" onClick={()=>toggleFav(e.id)} style={{padding:"4px 11px",fontSize:"13px"}}>
          {fav.includes(e.id)?"★ Guardada":"☆ Guardar"}
        </button>
      </div>

      <div className="def-block">
        <div className="def-label">Definición</div>
        <p>{e.short}</p>
      </div>
      {e.tech && <div className="def-block">
        <div className="def-label">Con más precisión</div>
        <p style={{color:"var(--ink2)"}}>{e.tech}</p>
      </div>}

      {e.ex && e.ex.length>0 && <div className="def-block">
        <div className="def-label">En una frase</div>
        {e.ex.map((x,i)=><p key={i} className="ex-q">«{x}»</p>)}
      </div>}

      {e.conf && e.conf.length>0 && <div className="def-block">
        <div className="def-label">No lo confundas con…</div>
        {e.conf.map((c,i)=><div key={i} className="confuse"><b>{c.t}.</b> {c.n}</div>)}
      </div>}

      <div className="dotline"></div>
      <dl className="kv">
        {e.syn && e.syn.length>0 && <><dt>Sinónimos</dt><dd>{e.syn.join(", ")}</dd></>}
        {e.ant && e.ant.length>0 && <><dt>Antónimos</dt><dd>{e.ant.join(", ")}</dd></>}
        {e.rel && e.rel.length>0 && <><dt>Relacionadas</dt><dd className="wrap" style={{gap:"6px"}}>
          {e.rel.map(r=>{ const t=ENTRY_BY_ID[r]; return <span key={r} className="pill">{t?t.term:r}</span>; })}
        </dd></>}
        {e.etim && <><dt>Etimología</dt><dd style={{color:"var(--ink2)"}}>{e.etim}</dd></>}
      </dl>

      {e.bilbao && <div className="bilbao-note">
        <div className="eyebrow" style={{marginBottom:"5px"}}>En Bilbao</div>
        {e.bilbao}
      </div>}

      {e.conv && <div className="bilbao-note">
        <div className="eyebrow" style={{marginBottom:"5px",color:"var(--verde3)"}}>Para tu conversación</div>
        {e.conv}
      </div>}
    </Sheet>
  );
}

/* ---- Lámina anotada: FACHADA (elemento firma) ---- */
const FACADE_PARTS = [
 {id:"cornisa", x:150, y:34, lx:150, ly:20, def:"Moldura que corona y remata la parte alta del edificio."},
 {id:"mirador", x:96, y:150, lx:40, ly:150, def:"Cuerpo acristalado que sobresale de la fachada."},
 {id:"balaustrada", x:150, y:205, lx:150, ly:250, def:"Barandilla calada de balaustres, aquí en el balcón."},
 {id:"dintel", x:205, y:120, lx:262, ly:110, def:"Pieza horizontal sobre el vano de la ventana."},
 {id:"jamba", x:224, y:150, lx:280, ly:158, def:"Lateral vertical que enmarca la ventana."},
 {id:"vano", x:205, y:205, lx:262, ly:210, def:"El hueco de la ventana o la puerta."},
 {id:"almohadillado", x:150, y:300, lx:150, ly:330, def:"Sillares resaltados con juntas marcadas en la planta baja."},
 {id:"zocalo", x:60, y:345, lx:36, ly:360, def:"Franja baja y resistente sobre la que asienta el muro."}
];
function FacadePlate({onPick, activeId}){
  return (
    <svg viewBox="0 0 320 380" width="100%" style={{display:"block"}} role="img" aria-label="Lámina de una fachada">
      <rect x="40" y="24" width="220" height="332" fill="#e9e3d5" stroke="#b9b3a3" strokeWidth="1.5"/>
      {/* cornisa */}
      <rect x="34" y="26" width="232" height="12" fill="#ded7c6" stroke="#b9b3a3"/>
      {/* imposta lines */}
      <line x1="40" y1="96" x2="260" y2="96" stroke="#c3bcac"/>
      <line x1="40" y1="180" x2="260" y2="180" stroke="#c3bcac"/>
      <line x1="40" y1="264" x2="260" y2="264" stroke="#c3bcac"/>
      {/* planta baja almohadillado */}
      <g stroke="#c3bcac" strokeWidth="1">
        {[290,316,342].map((y,i)=><line key={i} x1="40" y1={y} x2="260" y2={y}/>)}
        {[80,120,160,200,240].map((x,i)=><line key={i} x1={x} y1="264" x2={x} y2="356"/>)}
      </g>
      {/* mirador (izq) */}
      <rect x="60" y="104" width="52" height="150" fill="#dfe6e0" stroke="#8fa596" strokeWidth="1.5"/>
      <g stroke="#8fa596"><line x1="86" y1="104" x2="86" y2="254"/><line x1="60" y1="150" x2="112" y2="150"/><line x1="60" y1="200" x2="112" y2="200"/></g>
      {/* ventanas der con balcon */}
      {[120,204].map((y,i)=>(<g key={i}>
        <rect x="186" y={y} width="44" height="52" fill="#dfe6e0" stroke="#9a9484"/>
        <line x1={186} y1={y+12} x2={230} y2={y+12} stroke="#9a9484"/>
      </g>))}
      {/* balcon balaustrada */}
      <rect x="180" y="196" width="56" height="10" fill="#ded7c6" stroke="#b9b3a3"/>
      {[186,196,206,212,222,230].map((x,i)=><line key={i} x1={x} y1="206" x2={x} y2="220" stroke="#b9b3a3"/>)}
      {/* zocalo */}
      <rect x="40" y="348" width="220" height="10" fill="#cfc8b6" stroke="#b9b3a3"/>
      {/* pins + leaders */}
      {FACADE_PARTS.map((p,i)=>(
        <g key={p.id} className="hot" onClick={()=>onPick(p.id)}>
          <line className="lead" x1={p.x} y1={p.y} x2={p.lx} y2={p.ly}/>
          <circle className={"pin"+(activeId===p.id?" act":"")} cx={p.lx} cy={p.ly} r="11"/>
          <text className={"pinnum"+(activeId===p.id?" act":"")} x={p.lx} y={p.ly}>{i+1}</text>
        </g>
      ))}
    </svg>
  );
}

/* ---- Lámina anotada: HOJA / ÁRBOL ---- */
const LEAF_PARTS = [
 {id:"limbo", x:150, y:120, lx:250, ly:80, name:"Limbo", def:"La parte ancha y plana de la hoja."},
 {id:"nervio", x:150, y:150, lx:255, ly:150, name:"Nervio central", def:"La vena principal que recorre la hoja."},
 {id:"borde", x:96, y:96, lx:40, ly:70, name:"Borde", def:"El contorno: liso, dentado, ondulado o lobulado. Es clave para identificar."},
 {id:"peciolo", x:150, y:236, lx:250, ly:255, name:"Peciolo", def:"El rabillo que une la hoja a la rama."},
 {id:"lobulo", x:104, y:150, lx:40, ly:160, name:"Lóbulo", def:"Los salientes redondeados del borde (p. ej., en el roble)."}
];
function LeafPlate({onPick, activeId}){
  return (
    <svg viewBox="0 0 320 300" width="100%" style={{display:"block"}} role="img" aria-label="Lámina de una hoja">
      <path d="M150 40 C90 70 78 150 100 210 C118 250 150 240 150 240 C150 240 182 250 200 210 C222 150 210 70 150 40 Z"
            fill="#dfe6d8" stroke="#6f8a63" strokeWidth="2"/>
      <line x1="150" y1="60" x2="150" y2="238" stroke="#6f8a63" strokeWidth="1.5"/>
      {[80,110,140,170].map((y,i)=>(<g key={i} stroke="#8aa07e" strokeWidth="1">
        <line x1="150" y1={y} x2={150-38+ i*4} y2={y-16}/>
        <line x1="150" y1={y} x2={150+38- i*4} y2={y-16}/>
      </g>))}
      <line x1="150" y1="238" x2="150" y2="262" stroke="#7a5b3a" strokeWidth="3"/>
      {LEAF_PARTS.map((p,i)=>(
        <g key={p.id} className="hot" onClick={()=>onPick(p.id)}>
          <line className="lead" x1={p.x} y1={p.y} x2={p.lx} y2={p.ly}/>
          <circle className={"pin"+(activeId===p.id?" act":"")} cx={p.lx} cy={p.ly} r="11"/>
          <text className={"pinnum"+(activeId===p.id?" act":"")} x={p.lx} y={p.ly}>{i+1}</text>
        </g>
      ))}
    </svg>
  );
}

/* ============ INICIO ============ */
/* ============ LO NUEVO DE LA SEMANA ============ */
function Novedades({abrir}){
  const [todas,setTodas]=useState(false);
  if(!SEMANAS.length) return null;
  const T=[["ENTRIES","Palabra","term"],["BUILDINGS","Edificio","name"],["SPECIES","Naturaleza","common"],["MYTHOLOGY","Mitología","name"],["CULTURE","Cultura","name"],["EUSKERA","Euskera","eu"],["TOPONYMS","Topónimo","name"]];
  const fecha=f=>new Date(f+"T12:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
  const orden=SEMANAS.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const ver=todas?orden:orden.slice(0,1);
  return <div className="nov">
    <div className="eyebrow">Nuevo en el cuaderno</div>
    {ver.map(s=><section key={s.fecha}>
      <h3>{s.titulo}</h3>
      <p>{s.texto}</p>
      <div className="nov-l">{T.flatMap(([k,l,c])=>(s[k]||[]).map(x=>
        <button key={k+x.id} onClick={()=>abrir[k](x)}><span>{x[c]}</span><small>{l}</small></button>))}</div>
      <div className="nov-f">{fecha(s.fecha)}</div>
    </section>)}
    {orden.length>1 && <button className="nov-m" onClick={()=>setTodas(!todas)}>{todas?"Ver solo lo último":"Ver semanas anteriores"}</button>}
  </div>;
}

function Home({go, openEntry, openSpecies, openBuilding, openMyth, openCulture, openEuskera, openToponym, streak}){
  const word = pickDaily(ENTRIES, 0);
  const arch = pickDaily(ENTRIES.filter(e=>e.cat==="arq"), 3);
  const sp = pickDaily(SPECIES, 7);
  const bld = pickDaily(BUILDINGS, 11);
  const myth = pickDaily(MYTHOLOGY, 17);
  const cult = pickDaily(CULTURE, 23);
  const eusk = pickDaily(EUSKERA, 29);
  const daily = [
    {s:"Arquitectura", t:arch.term, go:()=>openEntry(arch)},
    {s:"Naturaleza", t:sp.common, go:()=>openSpecies(sp)},
    {s:"Edificio", t:bld.name, go:()=>openBuilding(bld)},
    {s:"Mitología", t:myth.name, go:()=>openMyth(myth)},
    {s:"Cultura", t:cult.name, go:()=>openCulture(cult)},
    {s:"Euskera", t:eusk.eu, go:()=>openEuskera(eusk)},
  ];
  const sections = [
    {id:"arq", ic:"arq", nm:"Arquitectura", ds:"Elementos, materiales y estilos"},
    {id:"nat", ic:"nat", nm:"Naturaleza", ds:"Árboles y plantas de Euskadi"},
    {id:"voc", ic:"voc", nm:"Vocabulario", ds:"Para hablar con más matiz"},
    {id:"bil", ic:"bil", nm:"Bilbao", ds:"Edificios y paseos comentados"},
    {id:"mito", ic:"myth", nm:"Mitología", ds:"Diosas, genios y criaturas"},
    {id:"cultura", ic:"culture", nm:"Cultura", ds:"Fiestas, gastronomía y vida social"},
    {id:"euskera", ic:"euskera", nm:"Euskera", ds:"Primeras palabras y qué significan los topónimos"},
    {id:"rep", ic:"rep", nm:"Repasar", ds:"Fichas y test con repetición espaciada"},
    {id:"ia", ic:"camera", nm:"Analizar y preguntar", ds:"Foto · «no sé cómo se llama» · «háblame mejor»"},
  ];
  return (
    <div className="section-pad">
      <div className="hero">
        <Mirador/>
        <div className="hero-t">
          <h2>Aprende a nombrar lo que ves</h2>
          <p>De «esa cosa que sobresale del edificio» a «eso es una ménsula».</p>
        </div>
      </div>

      <div className="hoy">
        <div className="eyebrow">La palabra de hoy{streak && streak.count>1 ? " · llevas "+streak.count+" días seguidos" : ""}</div>
        <h3>{word.term}</h3>
        <p>{word.short}</p>
        <button className="entrar" onClick={()=>openEntry(word)}>Entrar</button>
      </div>

      <div className="linea">{daily.map((d,i)=><button key={i} onClick={d.go}><span>{d.t}</span><small>{d.s}</small></button>)}</div>

      <Novedades abrir={{ENTRIES:openEntry,BUILDINGS:openBuilding,SPECIES:openSpecies,MYTHOLOGY:openMyth,CULTURE:openCulture,EUSKERA:openEuskera,TOPONYMS:openToponym}}/>

      <h3 className="manos">El cuaderno</h3>
      <div className="panel-list">
        {sections.map((sec,i)=>(
          <Reveal key={sec.id} delay={i*50}>
            <button className="panel-row" onClick={()=>go(sec.id)}>
              <span className="ic"><Icon name={sec.ic}/></span>
              <span className="tx"><div className="nm">{sec.nm}</div><div className="ds">{sec.ds}</div></span>
            </button>
          </Reveal>
        ))}
      </div>
      <div className="foot">Miradero · aprende a mirar Bilbao con nombre propio</div>
    </div>
  );
}

/* ============ LISTA DE VOCABULARIO (Arquitectura / Naturaleza / Vocabulario) ============ */
const ORDEN = new Intl.Collator("es"); // uno para todos: crearlo en cada comparación era lento
function VocabList({cat, title, lede, openEntry, fav, toggleFav}){
  /* primero lo que cabe en pantalla; el resto, en cuanto la pestaña ya se ve */
  const [tope,setTope]=useState(14);
  useEffect(()=>{ const t=setTimeout(()=>React.startTransition(()=>setTope(999)),140); return ()=>clearTimeout(t); },[]);
  const [q,setQ]=useState("");
  const [sub,setSub]=useState("Todo");
  const pool = ENTRIES.filter(e=>cat==="voc"? e.cat==="vida" : e.cat===cat);
  const subs = ["Todo", ...Array.from(new Set(pool.map(e=>e.sub)))];
  const list = pool.filter(e=>{
    if(sub!=="Todo" && e.sub!==sub) return false;
    if(!q) return true;
    const n=norm(q);
    return norm(e.term).includes(n) || norm(e.short).includes(n) || (e.syn||[]).some(s=>norm(s).includes(n));
  }).sort((a,b)=>ORDEN.compare(a.term,b.term));
  return (
    <div className="section-pad">
      <div className="eyebrow">Explorar</div>
      <h1 className="page">{title}</h1>
      <p className="lede">{lede}</p>
      <div className="searchbar"><span style={{color:"var(--ink3)",display:"flex"}}><Icon name="search"/></span><input placeholder="Buscar palabra…" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <div className="wrap" style={{margin:"14px 0"}}>
        {subs.map(s=><button key={s} className={"chip"+(sub===s?" on":"")} onClick={()=>setSub(s)}>{s}</button>)}
      </div>
      <div className="list-flat">
        {list.slice(0,tope).map((e,i)=>(
          <Reveal key={e.id} delay={Math.min(i,8)*35}>
            <div className="entry" role="button" tabIndex={0}
                 onClick={()=>openEntry(e)}
                 onKeyDown={ev=>{ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); openEntry(e); } }}>
              <span style={{minWidth:0}}><div className="term">{e.term}</div><div className="gloss">{e.short}</div></span>
              <Star on={fav.includes(e.id)} onClick={()=>toggleFav(e.id)}/>
            </div>
          </Reveal>
        ))}
        {list.length===0 && <div className="empty"><p>No hay palabras que encajen con esa búsqueda. Prueba en «Analizar y preguntar» → «No sé cómo se llama».</p></div>}
      </div>
    </div>
  );
}

/* ============ NATURALEZA (especies + lámina de hoja) ============ */
function NaturePage({openSpecies, go}){
  const [q,setQ]=useState("");
  const [leafPart,setLeafPart]=useState(null);
  const list = SPECIES.filter(s=>{
    if(!q) return true; const n=norm(q);
    return norm(s.common).includes(n)||norm(s.sci).includes(n)||norm(s.eus).includes(n)||norm(s.cat).includes(n);
  });
  const lp = LEAF_PARTS.find(p=>p.id===leafPart);
  return (
    <div className="section-pad">
      <div className="eyebrow">Explorar</div>
      <h1 className="page">Naturaleza vasca</h1>
      <p className="lede">Aprende a reconocer los árboles y plantas de Euskadi por su hoja, su corteza y su fruto. Toca la lámina para ver las partes de una hoja.</p>

      <TreeSwayAnim/>

      <div className="plate-wrap">
        <LeafPlate onPick={setLeafPart} activeId={leafPart}/>
        <div className="plate-cap">Anatomía de una hoja · toca un número</div>
      </div>
      {lp && <div className="miniresult"><div className="def-label">{lp.name}</div><p style={{margin:0}}>{lp.def}</p></div>}

      <div className="dotline"></div>
      <div className="searchbar"><span style={{color:"var(--ink3)",display:"flex"}}><Icon name="search"/></span><input placeholder="Buscar especie (castellano, euskera o científico)…" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <div className="list-flat" style={{marginTop:"14px"}}>
        {list.map((s,i)=>(
          <Reveal key={s.id} delay={Math.min(i,8)*35}><button className="entry" onClick={()=>openSpecies(s)}>
            <span style={{minWidth:0}}>
              <div className="term">{s.common}</div>
              <div className="gloss"><i>{s.sci}</i> · {s.eus}</div>
            </span>
            <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
          </button></Reveal>
        ))}
      </div>
    </div>
  );
}
function SpeciesDetail({sp, onClose}){
  return (
    <Sheet title={sp.common} foto={sp.id} onClose={onClose} badge={"Naturaleza · "+sp.cat}>
      <div className="wrap" style={{margin:"6px 0"}}>
        <span className="tag" style={{fontStyle:"italic",textTransform:"none",letterSpacing:0}}>{sp.sci}</span>
        <span className="tag reg">euskera: {sp.eus}</span>
      </div>
      <p style={{marginTop:"6px"}}>{sp.desc}</p>

      <div className="def-block">
        <div className="def-label">Cómo reconocerla</div>
        <dl className="kv">
          {sp.leaf && <><dt>Hoja</dt><dd>{sp.leaf}</dd></>}
          {sp.bark && sp.bark!=="—" && <><dt>Corteza</dt><dd>{sp.bark}</dd></>}
          {sp.flower && sp.flower!=="—" && <><dt>Flor</dt><dd>{sp.flower}</dd></>}
          {sp.fruit && sp.fruit!=="—" && <><dt>Fruto</dt><dd>{sp.fruit}</dd></>}
          {sp.bloom && sp.bloom!=="—" && <><dt>Floración</dt><dd>{sp.bloom}</dd></>}
          <dt>Hábitat</dt><dd>{sp.habitat}</dd>
        </dl>
      </div>

      {sp.similar && sp.similar.length>0 && <div className="def-block">
        <div className="def-label">No la confundas con…</div>
        {sp.similar.map((c,i)=><div key={i} className="confuse">{c}</div>)}
      </div>}

      <div className="dotline"></div>
      <dl className="kv">
        <dt>Curiosidad</dt><dd>{sp.curio}</dd>
        <dt>Usos</dt><dd>{sp.uses}</dd>
        <dt>Ecología</dt><dd>{sp.ecology}</dd>
      </dl>
    </Sheet>
  );
}

/* ============ MITOLOGÍA VASCA (página + ficha) ============ */
function MythologyPage({openMyth}){
  const [q,setQ]=useState("");
  const [grp,setGrp]=useState("Todo");
  const groups=["Todo",...MYTH_GROUPS];
  const list = MYTHOLOGY.filter(m=>{
    if(grp!=="Todo" && m.group!==grp) return false;
    if(!q) return true;
    const n=norm(q);
    return norm(m.name).includes(n)||norm(m.desc).includes(n)||norm(m.domain).includes(n);
  });
  return (
    <div className="section-pad">
      <div className="eyebrow">Explorar</div>
      <h1 className="page">Mitología vasca</h1>
      <p className="lede">Antes de las iglesias y los edificios, el país ya tenía sus propios relatos: diosas del monte, genios del bosque, criaturas de cueva y figuras que aún se celebran cada invierno.</p>
      <div className="searchbar"><span style={{color:"var(--ink3)",display:"flex"}}><Icon name="search"/></span><input placeholder="Buscar un ser o figura…" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <div className="wrap" style={{margin:"14px 0"}}>
        {groups.map(g=><button key={g} className={"chip"+(grp===g?" on":"")} onClick={()=>setGrp(g)}>{g}</button>)}
      </div>
      <div className="list-flat">
        {list.map((m,i)=>(
          <Reveal key={m.id} delay={Math.min(i,8)*35}><button className="entry" onClick={()=>openMyth(m)}>
            <span style={{minWidth:0}}>
              <div className="term">{m.name}</div>
              <div className="gloss">{m.desc}</div>
            </span>
            <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
          </button></Reveal>
        ))}
        {list.length===0 && <div className="empty"><p>No hay ninguna figura que encaje con esa búsqueda.</p></div>}
      </div>
      <div className="foot">Tradición oral vasca · relatos transmitidos de generación en generación</div>
    </div>
  );
}
function MythDetail({m, onClose, openMyth}){
  return (
    <Sheet title={m.name} foto={m.id} onClose={onClose} badge={"Mitología · "+m.group}>
      <p style={{marginTop:"6px"}}>{m.desc}</p>

      <div className="def-block">
        <div className="def-label">Qué representa</div>
        <p style={{margin:0}}>{m.domain}</p>
      </div>

      <div className="def-block">
        <div className="def-label">Dónde se le sitúa</div>
        <p style={{margin:0}}>{m.lugar}</p>
      </div>

      <div className="def-block">
        <div className="def-label">Cuentan que…</div>
        <p className="ex-q">{m.legend}</p>
      </div>

      <div className="dotline"></div>
      <dl className="kv">
        <dt>Curiosidad</dt><dd>{m.curio}</dd>
      </dl>

      {m.rel && m.rel.length>0 && <div className="def-block">
        <div className="def-label">Figuras relacionadas</div>
        <div className="wrap">
          {m.rel.map(r=>{ const o=MYTH_BY_ID[r]; if(!o) return null;
            return <button key={r} className="chip" onClick={()=>openMyth(o)}>{o.name}</button>; })}
        </div>
      </div>}
    </Sheet>
  );
}

/* ============ CULTURA Y COSTUMBRES ============ */
function CulturePage({openCulture}){
  const [q,setQ]=useState("");
  const [grp,setGrp]=useState("Todo");
  const groups=["Todo",...CULTURE_GROUPS];
  const list = CULTURE.filter(c=>{
    if(grp!=="Todo" && c.group!==grp) return false;
    if(!q) return true;
    const n=norm(q);
    return norm(c.name).includes(n)||norm(c.desc).includes(n)||norm(c.quees).includes(n);
  });
  return (
    <div className="section-pad">
      <div className="eyebrow">Explorar</div>
      <h1 className="page">Cultura y costumbres</h1>
      <p className="lede">La vida vasca también se aprende en la mesa, en la plaza y en el monte: gastronomía, fiestas, deportes de fuerza y la vida de siempre del caserío.</p>
      <div className="searchbar"><span style={{color:"var(--ink3)",display:"flex"}}><Icon name="search"/></span><input placeholder="Buscar una costumbre…" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <div className="wrap" style={{margin:"14px 0"}}>
        {groups.map(g=><button key={g} className={"chip"+(grp===g?" on":"")} onClick={()=>setGrp(g)}>{g}</button>)}
      </div>
      <div className="list-flat">
        {list.map((c,i)=>(
          <Reveal key={c.id} delay={Math.min(i,8)*35}><button className="entry" onClick={()=>openCulture(c)}>
            <span style={{minWidth:0}}>
              <div className="term">{c.name}</div>
              <div className="gloss">{c.desc}</div>
            </span>
            <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
          </button></Reveal>
        ))}
        {list.length===0 && <div className="empty"><p>No hay ninguna costumbre que encaje con esa búsqueda.</p></div>}
      </div>
      <div className="foot">Costumbres vivas del País Vasco · tradición y vida cotidiana</div>
    </div>
  );
}
function CultureDetail({c, onClose, openCulture}){
  return (
    <Sheet title={c.name} foto={c.id} onClose={onClose} badge={"Cultura · "+c.group}>
      <p style={{marginTop:"6px"}}>{c.desc}</p>

      <div className="def-block">
        <div className="def-label">Qué es</div>
        <p style={{margin:0}}>{c.quees}</p>
      </div>

      <div className="def-block">
        <div className="def-label">Dónde se vive</div>
        <p style={{margin:0}}>{c.donde}</p>
      </div>

      <div className="def-block">
        <div className="def-label">Cómo se hace</div>
        <p style={{margin:0}}>{c.como}</p>
      </div>

      <div className="dotline"></div>
      <dl className="kv">
        <dt>Curiosidad</dt><dd>{c.curio}</dd>
      </dl>

      {c.rel && c.rel.length>0 && <div className="def-block">
        <div className="def-label">Costumbres relacionadas</div>
        <div className="wrap">
          {c.rel.map(r=>{ const o=CULTURE_BY_ID[r]; if(!o) return null;
            return <button key={r} className="chip" onClick={()=>openCulture(o)}>{o.name}</button>; })}
        </div>
      </div>}
    </Sheet>
  );
}

/* ============ EUSKERA Y TOPÓNIMOS ============ */
function EuskeraPage({openEuskera, openToponym}){
  const [tab,setTab]=useState("palabras");
  const [grp,setGrp]=useState("Todo");
  const groups=["Todo",...EUSKERA_GROUPS];
  const words = EUSKERA.filter(e=>grp==="Todo"||e.group===grp);
  return (
    <div className="section-pad">
      <div className="eyebrow">Explorar</div>
      <h1 className="page">Euskera y topónimos</h1>
      <p className="lede">Las primeras palabras para defenderte en euskera, y qué significan de verdad los nombres que ya usas cada día sin saberlo.</p>

      <div className="wrap" style={{marginBottom:"16px"}}>
        <button className={"chip"+(tab==="palabras"?" on":"")} onClick={()=>setTab("palabras")}>Palabras y frases</button>
        <button className={"chip"+(tab==="toponimos"?" on":"")} onClick={()=>setTab("toponimos")}>Topónimos</button>
      </div>

      {tab==="palabras" && <>
        <div className="wrap" style={{marginBottom:"14px"}}>
          {groups.map(g=><button key={g} className={"chip"+(grp===g?" on":"")} onClick={()=>setGrp(g)}>{g}</button>)}
        </div>
        <div className="list-flat">
          {words.map((e,i)=>(
            <Reveal key={e.id} delay={Math.min(i,8)*35}>
              <button className="entry" onClick={()=>openEuskera(e)}>
                <span style={{minWidth:0}}>
                  <div className="term">{e.eu}</div>
                  <div className="gloss">{e.es}</div>
                </span>
                <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
              </button>
            </Reveal>
          ))}
        </div>
      </>}

      {tab==="toponimos" && <div className="list-flat">
        {TOPONYMS.map((t,i)=>(
          <Reveal key={t.id} delay={Math.min(i,8)*35}>
            <button className="entry" onClick={()=>openToponym(t)}>
              <span style={{minWidth:0}}>
                <div className="term">{t.name}</div>
                <div className="gloss">{t.significado}</div>
              </span>
              <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
            </button>
          </Reveal>
        ))}
      </div>}
      <div className="foot">El euskera es la lengua viva más antigua de Europa occidental</div>
    </div>
  );
}
function EuskeraDetail({e, onClose}){
  return (
    <Sheet title={e.eu} foto={e.id} onClose={onClose} badge={"Euskera · "+e.group}>
      <p style={{marginTop:"6px",fontSize:"20px"}} className="display">{e.es}</p>
      <div className="def-block">
        <div className="def-label">Para fijarlo</div>
        <p style={{margin:0}}>{e.nota}</p>
      </div>
      <div className="dotline"></div>
      <div className="ex-q">«{e.ejemplo}»</div>
    </Sheet>
  );
}
function ToponymDetail({t, onClose}){
  return (
    <Sheet title={t.name} foto={t.id} onClose={onClose} badge="Topónimo">
      <div className="def-block">
        <div className="def-label">Qué significa</div>
        <p style={{margin:0}}>{t.significado}</p>
      </div>
      <div className="def-block">
        <div className="def-label">Las teorías</div>
        <p style={{margin:0,color:"var(--ink2)"}}>{t.teorias}</p>
      </div>
      <div className="dotline"></div>
      <dl className="kv">
        <dt>Curiosidad</dt><dd>{t.curio}</dd>
      </dl>
    </Sheet>
  );
}

/* ============ BILBAO ============ */
function BilbaoPage({openBuilding, openZone, openEntry}){
  const [tab,setTab]=useState("edificios");
  const [facePart,setFacePart]=useState(null);
  const fp = FACADE_PARTS.find(p=>p.id===facePart);
  const fpEntry = fp ? ENTRY_BY_ID[fp.id] : null;
  return (
    <div className="section-pad">
      <div className="eyebrow">Explorar</div>
      <h1 className="page">Bilbao</h1>
      <p className="lede">Estudia edificios reales, aprende qué mirar cuando estés delante y sal a pasear por sus barrios con la vista entrenada.</p>

      <div className="wrap" style={{marginBottom:"14px"}}>
        <button className={"chip"+(tab==="edificios"?" on":"")} onClick={()=>setTab("edificios")}>Edificios</button>
        <button className={"chip"+(tab==="fachada"?" on":"")} onClick={()=>setTab("fachada")}>Anatomía de una fachada</button>
        <button className={"chip"+(tab==="paseo"?" on":"")} onClick={()=>setTab("paseo")}>Paseo por Bilbao</button>
      </div>

      {tab==="edificios" && <div className="list-flat">
        {BUILDINGS.map((b,i)=>(
          <Reveal key={b.id} delay={Math.min(i,8)*35}><button className="entry" onClick={()=>openBuilding(b)}>
            <span style={{minWidth:0}}>
              <div className="term" style={{fontSize:"16px"}}>{b.name}</div>
              <div className="gloss">{b.style} · {b.year} · {b.architect}</div>
            </span>
            <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
          </button></Reveal>
        ))}
      </div>}

      {tab==="fachada" && <div>
        <div className="plate-wrap">
          <FacadePlate onPick={setFacePart} activeId={facePart}/>
          <div className="plate-cap">Fachada tipo del Ensanche · toca un número para nombrar cada parte</div>
        </div>
        <div className="plate-legend">
          {FACADE_PARTS.map((p,i)=>{ const e=ENTRY_BY_ID[p.id]; const on=facePart===p.id;
            return (
              <button key={p.id} className={"leg"+(on?" act":"")} onClick={()=>setFacePart(p.id)}>
                <span className="n">{i+1}</span>
                <span><span className="nm">{e?e.term:p.id}</span><div className="ds">{p.def}</div>
                  {on && e && <div style={{marginTop:"6px"}}><span className="chip ghost" onClick={(ev)=>{ev.stopPropagation();openEntry(e);}} style={{padding:"4px 10px",fontSize:"12.5px"}}>Ver ficha completa →</span></div>}
                </span>
              </button>
            );
          })}
        </div>
      </div>}

      {tab==="paseo" && <div className="list-flat">
        {ZONES.map((z,i)=>(
          <Reveal key={z.id} delay={Math.min(i,8)*35}><button className="entry" onClick={()=>openZone(z)}>
            <span style={{minWidth:0}}>
              <div className="term" style={{fontSize:"16px"}}>{z.name}</div>
              <div className="gloss">{z.intro}</div>
            </span>
            <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
          </button></Reveal>
        ))}
      </div>}
    </div>
  );
}

function BuildingDetail({b, onClose, openEntry}){
  return (
    <Sheet title={b.name} foto={b.id} onClose={onClose} badge={"Bilbao · "+b.zone}>
      <div className="wrap" style={{margin:"6px 0 10px"}}>
        <span className="tag">{b.style}</span>
        <span className="pill">{b.year}</span>
      </div>
      <dl className="kv">
        <dt>Ubicación</dt><dd>{b.location}</dd>
        <dt>Arquitecto</dt><dd>{b.architect}</dd>
        <dt>Función</dt><dd>{b.orig}{b.now && b.now!==b.orig? " → "+b.now : ""}</dd>
      </dl>

      <div className="def-block">
        <div className="def-label">Historia</div>
        <p>{b.history}</p>
      </div>

      <div className="def-block">
        <div className="def-label">Cuando estés delante, fíjate en…</div>
        <div className="look-list">
          {b.look.map((l,i)=><div key={i} className="look"><span className="lk-n"></span><span>{l}</span></div>)}
        </div>
      </div>

      {b.terms && b.terms.length>0 && <div className="def-block">
        <div className="def-label">Palabras para este edificio</div>
        <div className="wrap">
          {b.terms.map(t=>{ const e=ENTRY_BY_ID[t]; if(!e) return null;
            return <button key={t} className="chip" onClick={()=>openEntry(e)}>{e.term}</button>; })}
        </div>
      </div>}
    </Sheet>
  );
}

function ZoneDetail({z, onClose, openEntry, openBuilding}){
  return (
    <Sheet title={z.name} foto={z.id} onClose={onClose} badge="Paseo por Bilbao">
      <p style={{marginTop:"6px"}}>{z.intro}</p>
      <div className="bilbao-note" style={{marginTop:"12px"}}>
        <div className="eyebrow" style={{marginBottom:"5px"}}>Mira a tu alrededor</div>
        {z.look}
      </div>
      <div className="def-block">
        <div className="def-label">Palabras que buscar aquí</div>
        <div className="wrap">
          {z.terms.map(t=>{ const e=ENTRY_BY_ID[t]; if(!e) return null;
            return <button key={t} className="chip" onClick={()=>openEntry(e)}>{e.term}</button>; })}
        </div>
      </div>
      {z.buildings && z.buildings.length>0 && <div className="def-block">
        <div className="def-label">Edificios de esta zona</div>
        <div className="list-flat">
          {z.buildings.map(bid=>{ const b=BUILDINGS.find(x=>x.id===bid); if(!b) return null;
            return <button key={bid} className="entry" onClick={()=>openBuilding(b)}>
              <span style={{minWidth:0}}><div className="term" style={{fontSize:"15.5px"}}>{b.name}</div><div className="gloss">{b.style} · {b.year}</div></span>
              <span className="arr" style={{marginLeft:"auto",color:"var(--ink3)"}}>→</span>
            </button>; })}
        </div>
      </div>}
    </Sheet>
  );
}

/* ============ REPASAR ============ */
function allCards(){
  const c=[];
  ENTRIES.forEach(e=>c.push({id:"e:"+e.id, kind:"entry", em:e.em, front:e.term, back:e.short, cat:CAT_LABEL[e.cat], ref:e}));
  SPECIES.forEach(s=>c.push({id:"s:"+s.id, kind:"species", em:s.em, front:s.common, back:s.desc+" ("+s.sci+")", cat:"Naturaleza", ref:s}));
  MYTHOLOGY.forEach(m=>c.push({id:"m:"+m.id, kind:"myth", em:m.em, front:m.name, back:m.desc, cat:"Mitología · "+m.group, ref:m}));
  CULTURE.forEach(cu=>c.push({id:"c:"+cu.id, kind:"culture", em:cu.em, front:cu.name, back:cu.desc, cat:"Cultura · "+cu.group, ref:cu}));
  EUSKERA.forEach(eu=>c.push({id:"eu:"+eu.id, kind:"euskera", em:"", front:eu.eu, back:eu.es, cat:"Euskera · "+eu.group, ref:eu}));
  return c;
}
function buildQueue(cards, srs){
  const t=todayStr();
  const due=[], nw=[], later=[];
  cards.forEach(c=>{ const s=srs[c.id];
    if(!s) nw.push(c);
    else if(s.due<=t) due.push(c);
    else later.push(c);
  });
  due.sort((a,b)=> (srs[a.id].grade||0)-(srs[b.id].grade||0));
  return [...due, ...nw, ...later];
}

function ReviewPage({srs, grade, openEntry, openSpecies, openMyth, openCulture, openEuskera}){
  const [mode,setMode]=useState("menu");
  const cards=useMemo(allCards,[]);
  const stats=useMemo(()=>{
    let a=0,e=0,f=0,n=0;
    cards.forEach(c=>{ const st=statusOf(srs[c.id]);
      if(st==="aprendida")a++; else if(st==="estudiando")e++; else if(st==="falla")f++; else n++; });
    return {a,e,f,n,total:cards.length};
  },[srs,cards]);

  if(mode==="cards") return <Flashcards cards={buildQueue(cards,srs)} srs={srs} grade={grade} back={()=>setMode("menu")}/>;
  if(mode==="quiz") return <Quiz cards={cards} srs={srs} grade={grade} back={()=>setMode("menu")}/>;
  if(mode==="memo") return <MemoryGame back={()=>setMode("menu")}/>;
  if(mode==="list") return <LearnedList cards={cards} srs={srs} openEntry={openEntry} openSpecies={openSpecies} openMyth={openMyth} openCulture={openCulture} openEuskera={openEuskera} back={()=>setMode("menu")}/>;

  const dueCount = buildQueue(cards,srs).filter(c=>{const s=srs[c.id]; return !s || s.due<=todayStr();}).length;
  return (
    <div className="section-pad">
      <div className="eyebrow">Memoria</div>
      <h1 className="page">Repasar</h1>
      <p className="lede">La repetición espaciada te muestra más a menudo lo que fallas y va espaciando lo que dominas. Un poco cada día basta.</p>

      <div className="grid2" style={{marginBottom:"12px"}}>
        <div className="stat"><div className="num" style={{color:"var(--verde)"}}>{stats.a}</div><div className="lb">Aprendidas</div></div>
        <div className="stat"><div className="num" style={{color:"var(--laton)"}}>{stats.e}</div><div className="lb">Estudiando</div></div>
        <div className="stat"><div className="num" style={{color:"var(--rojo)"}}>{stats.f}</div><div className="lb">Se te resisten</div></div>
        <div className="stat"><div className="num" style={{color:"var(--ink3)"}}>{stats.n}</div><div className="lb">Nuevas</div></div>
      </div>
      <div className="card pad" style={{marginBottom:"16px"}}>
        <div className="row" style={{justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
          <span style={{fontSize:"14px"}}>Progreso general</span>
          <span className="pill">{stats.a}/{stats.total}</span>
        </div>
        <div className="bar"><i style={{width:(stats.total? Math.round(stats.a/stats.total*100):0)+"%"}}></i></div>
      </div>

      <div className="grid1">
        <button className="btn block" onClick={()=>setMode("cards")}>Fichas {dueCount>0? "· "+dueCount+" para hoy":""}</button>
        <button className="btn block ghost" onClick={()=>setMode("quiz")}>Test de opción múltiple</button>
        <button className="btn block ghost" onClick={()=>setMode("memo")}>Memorama</button>
        <button className="btn block dark" onClick={()=>setMode("list")}>Mi vocabulario</button>
      </div>
    </div>
  );
}

const SESSION_LEN=10;
function Flashcards({cards, srs, grade, back}){
  const [i,setI]=useState(0);
  const [flip,setFlip]=useState(false);
  const [tally,setTally]=useState({0:0,1:0,2:0});
  const [reverse,setReverse]=useState(false);
  const total=Math.min(SESSION_LEN, cards.length);
  useEffect(()=>{ setReverse(Math.random()<0.4); },[i]);
  if(cards.length===0) return <div className="section-pad"><Back back={back}/><div className="empty"><p>Aún no hay tarjetas. Explora algunas palabras primero.</p></div></div>;
  if(i>=total){
    const good=tally[2], mid=tally[1], bad=tally[0];
    return (
      <div className="section-pad">
        <Back back={back} label="Resumen"/>
        <div className="celebrate">
          <div className="celebrate-em"><Burst color="var(--verde3)"/></div>
          <h2 className="display">¡Sesión completada!</h2>
          <p style={{color:"var(--ink2)",margin:"6px 0 18px"}}>Has repasado {total} fichas.</p>
          <div className="grid2" style={{marginBottom:"20px"}}>
            <div className="stat"><div className="num" style={{color:"var(--c-nat)"}}>{good}</div><div className="lb">¡La sabía!</div></div>
            <div className="stat"><div className="num" style={{color:"var(--laton)"}}>{mid}</div><div className="lb">Regular</div></div>
          </div>
          <button className="btn block" onClick={()=>{setI(0);setTally({0:0,1:0,2:0});}}>Repasar otra tanda</button>
          <button className="btn block ghost" style={{marginTop:"10px"}} onClick={back}>Volver</button>
        </div>
      </div>
    );
  }
  const c=cards[i%cards.length];
  const fcRef=useRef(null); const goodRef=useRef(null); const badRef=useRef(null);
  const dragState=useRef({startX:0,dragging:false,justDragged:false});
  function onGrade(g){
    grade(c.id,g); setTally(t=>({...t,[g]:t[g]+1}));
    if(g===2) soundOk(); else if(g===0) soundBad(); else soundTap();
    setFlip(false);
    setTimeout(()=>setI(x=>x+1),180);
  }
  function resetCard(){
    const el=fcRef.current; if(!el) return;
    el.style.transition="transform .3s cubic-bezier(.2,.8,.2,1.2)";
    el.style.transform="";
    if(goodRef.current) goodRef.current.style.opacity=0;
    if(badRef.current) badRef.current.style.opacity=0;
    setTimeout(()=>{ if(el) el.style.transition=""; },300);
  }
  function onPointerDown(e){
    if(!flip) return;
    dragState.current={startX:e.clientX, dragging:true, justDragged:false};
    try{ e.currentTarget.setPointerCapture(e.pointerId); }catch(err){}
  }
  function onPointerMove(e){
    if(!dragState.current.dragging) return;
    const dx=e.clientX-dragState.current.startX;
    if(Math.abs(dx)>6) dragState.current.justDragged=true;
    const el=fcRef.current; if(!el) return;
    el.style.transform="translateX("+dx+"px) rotate("+(dx/18)+"deg)";
    const pct=Math.max(0,Math.min(1,Math.abs(dx)/90));
    if(dx>0){ if(goodRef.current) goodRef.current.style.opacity=pct; if(badRef.current) badRef.current.style.opacity=0; }
    else{ if(badRef.current) badRef.current.style.opacity=pct; if(goodRef.current) goodRef.current.style.opacity=0; }
  }
  function onPointerUp(e){
    if(!dragState.current.dragging) return;
    dragState.current.dragging=false;
    const dx=e.clientX-dragState.current.startX;
    const el=fcRef.current;
    if(dx>90){
      el.style.transition="transform .3s ease"; el.style.transform="translateX(640px) rotate(22deg)";
      setTimeout(()=>onGrade(2),220);
    } else if(dx<-90){
      el.style.transition="transform .3s ease"; el.style.transform="translateX(-640px) rotate(-22deg)";
      setTimeout(()=>onGrade(0),220);
    } else resetCard();
  }
  function onCardClick(){
    if(dragState.current.justDragged){ dragState.current.justDragged=false; return; }
    setFlip(f=>!f);
  }
  return (
    <div className="section-pad">
      <Back back={back} label={"Ficha "+(i+1)+" de "+total}/>
      <div className="progress-dots">
        {Array.from({length:total}).map((_,k)=><span key={k} className={"dot2"+(k<i?" done":k===i?" now":"")}/>)}
      </div>
      <div ref={fcRef} className={"fc"+(flip?" flip":"")} onClick={onCardClick}
           onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
           style={{marginTop:"14px",touchAction:flip?"pan-y":"auto"}}>
        <span ref={goodRef} className="swipe-stamp good">¡LA SABÍA!</span>
        <span ref={badRef} className="swipe-stamp bad">A REPASAR</span>
        <div className="fc-inner">
          <div className="fc-face">
            <div className="cue">{reverse? "¿Qué significa?" : "¿Cómo se llama?"}</div>
            <div className="big">{reverse? c.front : c.back.length>90? c.back.slice(0,88)+"…" : c.back}</div>
            <div style={{marginTop:"16px",color:"var(--ink3)",fontSize:"13px"}}>Toca para girar</div>
          </div>
          <div className="fc-face fc-back">
            <div className="cue">{reverse? "Es…" : "Significa"}</div>
            <div className="big" style={{marginBottom:"8px"}}>{reverse? c.front : c.front}</div>
            {FOTOS[c.ref.id] && <img className="fc-foto" src={fotoUrl(FOTOS[c.ref.id][0],500)} alt="" onError={e=>{e.currentTarget.style.display="none";}}/>}
            <div className="def">{reverse? c.back : c.back}</div>
          </div>
        </div>
      </div>
      {flip && <p style={{textAlign:"center",color:"var(--ink3)",fontSize:"12.5px",marginTop:"12px"}}>Desliza la ficha a un lado, o usa los botones</p>}
      {flip && <div className="grade">
        <button className="g-bad" onClick={()=>onGrade(0)}>No la sabía</button>
        <button className="g-mid" onClick={()=>onGrade(1)}>Regular</button>
        <button className="g-good" onClick={()=>onGrade(2)}>¡La sabía!</button>
      </div>}
      {!flip && <p style={{textAlign:"center",color:"var(--ink3)",fontSize:"13px",marginTop:"14px"}}>Piensa tu respuesta y luego gírala.</p>}
    </div>
  );
}

function Quiz({cards, srs, grade, back}){
  const QUIZ_LEN=10;
  const pool = useMemo(()=>buildQueue(cards,srs).slice(0,QUIZ_LEN),[]);
  const [i,setI]=useState(0);
  const [picked,setPicked]=useState(null);
  const [hits,setHits]=useState(0);
  const total=pool.length;
  const q = i<total ? pool[i] : null;
  // Los hooks se llaman siempre, en el mismo orden, antes de cualquier "return" condicional.
  const options=useMemo(()=>{
    if(!q) return [];
    const others=cards.filter(c=>c.id!==q.id).sort(()=>Math.random()-0.5).slice(0,3);
    return [q,...others].sort(()=>Math.random()-0.5);
  },[i,q]);
  if(total===0) return <div className="section-pad"><Back back={back}/><div className="empty"><p>No hay preguntas.</p></div></div>;
  if(i>=total){
    const pct=Math.round(hits/total*100);
    return (
      <div className="section-pad">
        <Back back={back} label="Resultado"/>
        <div className="celebrate">
          <div className="celebrate-em"><Burst color={pct>=80?"var(--laton)":pct>=50?"var(--verde3)":"var(--ink3)"}/></div>
          <h2 className="display">{hits} de {total} aciertos</h2>
          <p style={{color:"var(--ink2)",margin:"6px 0 18px"}}>{pct>=80?"¡Dominas esto!":pct>=50?"Vas cogiendo el truco.":"Repasa un poco más y lo clavas."}</p>
          <div className="bar" style={{marginBottom:"20px"}}><i style={{width:pct+"%",background:"var(--c-nat)"}}></i></div>
          <button className="btn block" onClick={()=>{setI(0);setHits(0);setPicked(null);}}>Otra ronda</button>
          <button className="btn block ghost" style={{marginTop:"10px"}} onClick={back}>Volver</button>
        </div>
      </div>
    );
  }
  const [flicker,setFlicker]=useState(false);
  const sparkDirs = useMemo(()=> Array.from({length:7}).map(()=>({
    dx:Math.round((Math.random()-0.5)*100), dy:Math.round((Math.random()-0.5)*70-16), r:Math.round((Math.random()-0.5)*180)
  })), [i]);
  function choose(o){
    if(picked) return;
    setPicked(o.id);
    const ok=o.id===q.id;
    if(ok){ setHits(h=>h+1); soundOk(); } else { soundBad(); }
    grade(q.id, ok?2:0);
  }
  function advance(){
    setFlicker(true);
    soundTap();
    setTimeout(()=>{ setI(x=>x+1); setFlicker(false); }, 160);
  }
  return (
    <div className="section-pad">
      <Back back={back} label={"Pregunta "+(i+1)+" de "+total}/>
      <div className="progress-dots">
        {Array.from({length:total}).map((_,k)=><span key={k} className={"dot2"+(k<i?" done":k===i?" now":"")}/>)}
      </div>
      <div className={"card pad"+(flicker?" flick":"")} style={{textAlign:"center",margin:"14px 0 16px"}}>
        <div className="eyebrow" style={{margin:"8px 0"}}>¿Qué es esto?</div>
        <p style={{margin:0,color:"var(--ink2)"}}>{q.back}</p>
      </div>
      {options.map((o,k)=>{
        let cls="opt";
        if(picked){ if(o.id===q.id) cls+=" correct"; else if(o.id===picked) cls+=" wrong"; }
        return <button key={o.id} className={cls} onClick={()=>choose(o)}>
          <span className="lt">{"ABCD"[k]}</span><span>{o.front}</span>
          {picked && o.id===q.id && <span className="spark-layer">
            {sparkDirs.map((sp,idx)=><span key={idx} className="spark" style={{"--dx":sp.dx+"px","--dy":sp.dy+"px","--r":sp.r+"deg"}}/>)}
          </span>}
        </button>;
      })}
      {picked && <button className="btn block" style={{marginTop:"10px"}} onClick={advance}>{i+1<total?"Siguiente →":"Ver resultado"}</button>}
    </div>
  );
}

function MemoryGame({back}){
  const PAIRS=6;
  const [round,setRound]=useState(0);
  const [flipped,setFlipped]=useState([]);
  const [moves,setMoves]=useState(0);
  const [busy,setBusy]=useState(false);
  const [cards,setCards]=useState([]);
  const pool = useMemo(()=>{
    const items=[...ENTRIES.filter(e=>e.cat==="vida"), ...MYTHOLOGY, ...CULTURE];
    return [...items].sort(()=>Math.random()-0.5).slice(0,PAIRS);
  }, [round]);
  useEffect(()=>{
    const arr=[];
    pool.forEach((item,idx)=>{
      const term=item.term||item.name;
      const def=item.short||item.desc;
      arr.push({id:idx+"a",pairId:idx,text:term,matched:false});
      arr.push({id:idx+"b",pairId:idx,text:def,matched:false});
    });
    setCards(arr.sort(()=>Math.random()-0.5));
    setFlipped([]); setMoves(0); setBusy(false);
  }, [pool]);
  const done = cards.length>0 && cards.every(c=>c.matched);

  function tap(card){
    if(busy || card.matched || flipped.includes(card.id)) return;
    soundTap();
    if(flipped.length===0){ setFlipped([card.id]); return; }
    const first = cards.find(c=>c.id===flipped[0]);
    setFlipped([flipped[0], card.id]);
    setMoves(m=>m+1);
    setBusy(true);
    if(first.pairId===card.pairId){
      setTimeout(()=>{
        soundOk();
        setCards(cs=>cs.map(c=> (c.id===first.id||c.id===card.id) ? {...c,matched:true} : c));
        setFlipped([]); setBusy(false);
      }, 420);
    } else {
      setTimeout(()=>{ soundBad(); setFlipped([]); setBusy(false); }, 760);
    }
  }

  if(done){
    return (
      <div className="section-pad">
        <Back back={back} label="Memorama"/>
        <div className="celebrate">
          <div className="celebrate-em"><Burst color="var(--verde3)"/></div>
          <h2 className="display">¡Las has emparejado todas!</h2>
          <p style={{color:"var(--ink2)",margin:"6px 0 18px"}}>Lo has conseguido en {moves} intentos.</p>
          <button className="btn block" onClick={()=>setRound(r=>r+1)}>Jugar otra ronda</button>
          <button className="btn block ghost" style={{marginTop:"10px"}} onClick={back}>Volver</button>
        </div>
      </div>
    );
  }
  return (
    <div className="section-pad">
      <Back back={back} label={"Memorama · "+moves+" intentos"}/>
      <p className="lede" style={{margin:"10px 0 4px",fontSize:"14px"}}>Empareja cada palabra con su significado.</p>
      <div className="memo-grid">
        {cards.map(c=>{
          const isFlipped = flipped.includes(c.id) || c.matched;
          return (
            <button key={c.id} className={"memo-card"+(isFlipped?" flip":"")+(c.matched?" matched":"")} onClick={()=>tap(c)}>
              <div className="memo-inner">
                <div className="memo-face memo-front"><Icon name="nat"/></div>
                <div className="memo-face memo-back">{c.text}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LearnedList({cards, srs, openEntry, openSpecies, openMyth, openCulture, openEuskera, back}){
  const [f,setF]=useState("todo");
  const filt = cards.filter(c=>{ const st=statusOf(srs[c.id]);
    if(f==="todo") return srs[c.id];
    if(f==="aprendida") return st==="aprendida";
    if(f==="estudiando") return st==="estudiando";
    if(f==="falla") return st==="falla";
    return false;
  });
  const labels={todo:"Vistas",aprendida:"Aprendidas",estudiando:"Estudiando",falla:"Se resisten"};
  return (
    <div className="section-pad">
      <Back back={back} label="Mi vocabulario"/>
      <div className="wrap" style={{margin:"8px 0 14px"}}>
        {Object.keys(labels).map(k=><button key={k} className={"chip"+(f===k?" on":"")} onClick={()=>setF(k)}>{labels[k]}</button>)}
      </div>
      <div className="list-flat">
        {filt.map(c=>(
          <button key={c.id} className="entry" onClick={()=>c.kind==="entry"?openEntry(c.ref):c.kind==="myth"?openMyth(c.ref):c.kind==="culture"?openCulture(c.ref):c.kind==="euskera"?openEuskera(c.ref):openSpecies(c.ref)}>
            <span style={{minWidth:0}}><div className="term" style={{fontSize:"16px"}}>{c.front}</div><div className="gloss">{c.cat}</div></span>
            <span className="pill" style={{marginLeft:"auto"}}>{statusOf(srs[c.id])}</span>
          </button>
        ))}
        {filt.length===0 && <div className="empty"><p>Todavía nada aquí. Haz unas cuantas fichas y empezará a llenarse.</p></div>}
      </div>
    </div>
  );
}
function Back({back,label}){
  return <button onClick={back} style={{display:"inline-flex",alignItems:"center",gap:"7px",color:"var(--ink2)",fontSize:"14px",padding:"6px 0"}}>← <span className="eyebrow" style={{color:"var(--ink2)"}}>{label||"Volver"}</span></button>;
}

/* ============ ANALIZAR Y PREGUNTAR (IA) ============ */
function AIPage({openEntry, sample}){
  const [tab,setTab]=useState("foto");
  return (
    <div className="section-pad">
      <div className="eyebrow">Con ayuda de Claude</div>
      <h1 className="page">Analizar y preguntar</h1>
      <p className="lede">Tres ayudas para cuando sabes lo que ves pero no cómo nombrarlo.</p>
      <div className="wrap" style={{marginBottom:"16px"}}>
        <button className={"chip"+(tab==="foto"?" on":"")} onClick={()=>setTab("foto")}>Analizar foto</button>
        <button className={"chip"+(tab==="busca"?" on":"")} onClick={()=>setTab("busca")}>No sé cómo se llama</button>
        <button className={"chip"+(tab==="mejor"?" on":"")} onClick={()=>setTab("mejor")}>Háblame mejor</button>
      </div>
      {!sample && <div className="confuse" style={{marginBottom:"14px"}}><b>Aviso.</b> Estas ayudas con IA no están disponibles en esta vista.</div>}
      {tab==="foto" && <PhotoTool openEntry={openEntry} sample={sample}/>}
      {tab==="busca" && <NameTool openEntry={openEntry} sample={sample}/>}
      {tab==="mejor" && <BetterTool sample={sample}/>}
    </div>
  );
}
function Thinking({label}){ return <div className="think"><span className="dot"></span><span className="dot"></span><span className="dot"></span> {label||"Pensando…"}</div>; }
function AIError({msg}){ return <div className="confuse" style={{borderLeftColor:"var(--rojo)"}}>{msg||"No he podido conectar. Inténtalo de nuevo en un momento."}</div>; }

function PhotoTool({openEntry, sample}){
  const [img,setImg]=useState(null);
  const [file,setFile]=useState(null);
  const [loading,setLoading]=useState(false);
  const [items,setItems]=useState(null);
  const [err,setErr]=useState(null);
  const fileRef=useRef();
  function onFile(ev){
    const f=ev.target.files[0]; if(!f) return;
    setErr(null); setItems(null); setFile(f);
    const r=new FileReader();
    r.onload=()=>{ setImg(r.result); };
    r.readAsDataURL(f);
  }
  async function analyze(){
    if(!file) return;
    if(!sample){ setErr("Analizar fotos no está disponible en esta vista."); return; }
    setLoading(true); setErr(null); setItems(null);
    try{
      const prompt="Eres un guía experto en arquitectura y en naturaleza del País Vasco. Analiza la foto adjunta, hecha en Bilbao o alrededores. Identifica entre 3 y 6 elementos concretos que se vean (elementos arquitectónicos como cornisa, mirador, dintel, ménsula, zócalo, arco... o elementos naturales como tipo de árbol, hoja, corteza). Para cada uno da su nombre exacto en español, una definición muy breve (máx 18 palabras) y una pista de por qué lo identificas, más su posición aproximada en la imagen en porcentaje (x,y de 0 a 100). Responde ÚNICAMENTE con un JSON con esta forma exacta, sin texto adicional: {\"tipo\":\"arquitectura|naturaleza\",\"elementos\":[{\"nombre\":\"\",\"definicion\":\"\",\"pista\":\"\",\"x\":50,\"y\":50}]}";
      const data = await sample.json(prompt, {images:file, modelTier:"default"});
      setItems((data&&data.elementos)||[]);
    }catch(e){ setErr(aiErrorMessage(e&&e.code)); }
    setLoading(false);
  }
  return (
    <div>
      <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{display:"none"}}/>
      {!img && <button className="upzone" onClick={()=>fileRef.current.click()} style={{width:"100%"}}>
        <div style={{width:"38px",height:"38px",margin:"0 auto",color:"var(--verde)"}}><Icon name="camera"/></div>
        <div className="display" style={{fontWeight:600,fontSize:"17px",marginTop:"6px"}}>Sube o haz una foto</div>
        <div style={{color:"var(--ink3)",fontSize:"13.5px",marginTop:"4px"}}>Una fachada, una ventana, un árbol, una hoja… y te digo cómo se llama cada parte.</div>
      </button>}
      {img && <div>
        <div style={{position:"relative"}}>
          <img src={img} className="imgprev" alt="Tu foto"/>
          {items && items.map((it,i)=> (it.x!=null && it.y!=null) &&
            <span key={i} className="detected" style={{left:it.x+"%", top:it.y+"%"}}>{i+1}</span>)}
        </div>
        <div className="row" style={{marginTop:"10px",gap:"8px"}}>
          <button className="btn" style={{flex:1}} onClick={analyze} disabled={loading}>{loading?"Analizando…":"Analizar"}</button>
          <button className="btn ghost" onClick={()=>{setImg(null);setFile(null);setItems(null);setErr(null);}}>Otra</button>
        </div>
      </div>}
      {loading && <Thinking label="Mirando tu foto con lupa…"/>}
      {err && <AIError msg={err}/>}
      {items && items.length>0 && <div style={{marginTop:"12px"}}>
        <div className="ai-badge" style={{marginBottom:"8px"}}>✦ Identificado por Claude</div>
        {items.map((it,i)=>{
          const local = ENTRIES.find(e=>norm(e.term)===norm(it.nombre));
          return <div key={i} className="miniresult">
            <div className="row" style={{gap:"10px",alignItems:"flex-start"}}>
              <span className="leg" style={{padding:0,border:"none",background:"none"}}><span className="n" style={{background:"var(--verde2)",color:"var(--paper)",borderColor:"var(--verde)"}}>{i+1}</span></span>
              <div style={{minWidth:0}}>
                <div className="display" style={{fontWeight:600,fontSize:"16px"}}>{it.nombre}</div>
                <div style={{fontSize:"14px"}}>{it.definicion}</div>
                {it.pista && <div style={{fontSize:"13px",color:"var(--ink3)",marginTop:"3px"}}>Por qué: {it.pista}</div>}
                {local && <button className="chip ghost" style={{marginTop:"7px",padding:"4px 10px",fontSize:"12.5px"}} onClick={()=>openEntry(local)}>Ver ficha completa →</button>}
              </div>
            </div>
          </div>;
        })}
      </div>}
      {items && items.length===0 && <div className="empty" style={{padding:"20px"}}><p>No he sabido reconocer elementos claros aquí. Prueba con una foto más cercana de una fachada o una hoja.</p></div>}
    </div>
  );
}

function NameTool({openEntry, sample}){
  const [q,setQ]=useState("");
  const [loading,setLoading]=useState(false);
  const [res,setRes]=useState(null);
  const [err,setErr]=useState(null);
  function localGuess(text){
    const n=norm(text);
    const scored=ENTRIES.map(e=>{
      let s=0; const hay=norm(e.term+" "+e.short+" "+(e.syn||[]).join(" ")+" "+(e.tech||""));
      n.split(/\s+/).filter(w=>w.length>3).forEach(w=>{ if(hay.includes(w)) s++; });
      return {e,s};
    }).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3);
    return scored.map(x=>x.e);
  }
  async function ask(){
    if(!q.trim()) return;
    setLoading(true); setErr(null); setRes(null);
    if(!sample){
      const guesses=localGuess(q);
      if(guesses.length) setRes({_local:true, mejor:{palabra:guesses[0].term, porque:"Coincide con lo que describes.", definicion:guesses[0].short}, alternativas:guesses.slice(1).map(g=>({palabra:g.term,nota:g.short}))});
      else setErr("Esta ayuda con IA no está disponible aquí, y tampoco encontré nada parecido en el cuaderno.");
      setLoading(false); return;
    }
    try{
      const prompt="El usuario describe con sus palabras algo que ve (en arquitectura o naturaleza, contexto País Vasco / Bilbao) pero no sabe cómo se llama. Adivina la palabra exacta en español que busca. Descripción: \""+q+"\". Responde ÚNICAMENTE con un JSON con esta forma exacta: {\"mejor\":{\"palabra\":\"\",\"porque\":\"\",\"definicion\":\"\"},\"alternativas\":[{\"palabra\":\"\",\"nota\":\"\"}]}. Da 1 mejor apuesta y hasta 3 alternativas. Sé preciso y didáctico.";
      const data = await sample.json(prompt, {modelTier:"quick"});
      setRes(data);
    }catch(e){
      const guesses=localGuess(q);
      if(guesses.length) setRes({_local:true, mejor:{palabra:guesses[0].term, porque:"Coincide con lo que describes.", definicion:guesses[0].short}, alternativas:guesses.slice(1).map(g=>({palabra:g.term,nota:g.short}))});
      else setErr(aiErrorMessage(e&&e.code));
    }
    setLoading(false);
  }
  const examples=["¿Cómo se llama la parte del edificio que sobresale y remata arriba?","¿Cómo se llama la ventana cerrada con cristales que sobresale de la fachada?","¿Cómo se llama el conjunto de hojas secas del suelo?"];
  return (
    <div>
      <textarea className="field" rows="3" placeholder="Descríbelo con tus palabras: «esa cosa que sobresale del edificio…»" value={q} onChange={e=>setQ(e.target.value)}/>
      <div className="wrap" style={{margin:"8px 0"}}>
        {examples.map((ex,i)=><button key={i} className="chip ghost" style={{fontSize:"12px",textAlign:"left"}} onClick={()=>setQ(ex)}>{ex.length>42?ex.slice(0,40)+"…":ex}</button>)}
      </div>
      <button className="btn block" onClick={ask} disabled={loading}>{loading?"Buscando la palabra…":"Encontrar la palabra"}</button>
      {loading && <Thinking label="Buscando la palabra exacta…"/>}
      {err && <AIError msg={err}/>}
      {res && <div style={{marginTop:"14px"}}>
        <div className="ai-badge" style={{marginBottom:"8px"}}>{res._local?"✦ Sugerencia del cuaderno":"✦ Sugerido por Claude"}</div>
        <div className="miniresult" style={{borderLeft:"3px solid var(--verde)"}}>
          <div className="def-label" style={{color:"var(--verde)"}}>Creo que buscas…</div>
          <div className="display" style={{fontWeight:600,fontSize:"22px"}}>{res.mejor.palabra}</div>
          {res.mejor.definicion && <p style={{margin:"4px 0"}}>{res.mejor.definicion}</p>}
          {res.mejor.porque && <p style={{margin:"4px 0",color:"var(--ink2)",fontSize:"14px"}}>{res.mejor.porque}</p>}
          {(()=>{ const local=ENTRIES.find(e=>norm(e.term)===norm(res.mejor.palabra));
            return local? <button className="chip ghost" style={{marginTop:"6px",padding:"5px 11px"}} onClick={()=>openEntry(local)}>Ver ficha completa →</button>:null; })()}
        </div>
        {res.alternativas && res.alternativas.length>0 && <div style={{marginTop:"10px"}}>
          <div className="def-label">También podría ser…</div>
          {res.alternativas.map((a,i)=><div key={i} className="confuse"><b>{a.palabra}.</b> {a.nota}</div>)}
        </div>}
      </div>}
    </div>
  );
}

function BetterTool({sample}){
  const [q,setQ]=useState("");
  const [loading,setLoading]=useState(false);
  const [res,setRes]=useState(null);
  const [err,setErr]=useState(null);
  async function ask(){
    if(!q.trim()) return;
    setLoading(true); setErr(null); setRes(null);
    if(!sample){ setErr("Esta ayuda con IA no está disponible en esta vista."); setLoading(false); return; }
    try{
      const prompt="Eres un profesor de español cálido y didáctico. El usuario escribe una frase sencilla y quiere aprender a expresarla con más precisión y riqueza (sin sonar artificial). No corrijas sin más: enséñale. Frase del usuario: «"+q+"». Responde ÚNICAMENTE con un JSON con esta forma exacta: {\"mejor\":\"(la frase reescrita, más precisa)\",\"palabras\":[{\"palabra\":\"\",\"significado\":\"\"}],\"porque\":\"(por qué es más precisa)\",\"cuando\":\"(en qué contexto o registro usarla)\"}. Incluye en 'palabras' entre 2 y 4 términos nuevos de la frase mejorada con su significado breve.";
      const data = await sample.json(prompt, {modelTier:"default"});
      setRes(data);
    }catch(e){ setErr(aiErrorMessage(e&&e.code)); }
    setLoading(false);
  }
  return (
    <div>
      <textarea className="field" rows="3" placeholder="Escribe una frase tuya. P. ej.: «Ese edificio tiene muchas cosas alrededor de las ventanas.»" value={q} onChange={e=>setQ(e.target.value)}/>
      <button className="btn block" style={{marginTop:"8px"}} onClick={ask} disabled={loading}>{loading?"Puliendo tu frase…":"Dímelo mejor"}</button>
      {loading && <Thinking label="Buscando una forma más precisa…"/>}
      {err && <AIError msg={err}/>}
      {res && <div style={{marginTop:"14px"}}>
        <div className="ai-badge" style={{marginBottom:"8px"}}>✦ Con Claude</div>
        <div className="bilbao-note">
          <div className="eyebrow" style={{color:"var(--verde3)",marginBottom:"5px"}}>Podrías decir</div>
          <p style={{margin:0,fontSize:"16.5px"}} className="display">«{res.mejor}»</p>
        </div>
        {res.palabras && res.palabras.length>0 && <div className="def-block">
          <div className="def-label">Palabras nuevas</div>
          <dl className="kv">{res.palabras.map((p,i)=><React.Fragment key={i}><dt style={{textTransform:"none",letterSpacing:0,fontSize:"13px",color:"var(--verde3)",fontWeight:600,paddingTop:"2px"}}>{p.palabra}</dt><dd>{p.significado}</dd></React.Fragment>)}</dl>
        </div>}
        {res.porque && <div className="def-block"><div className="def-label">Por qué es más precisa</div><p style={{margin:0,color:"var(--ink2)"}}>{res.porque}</p></div>}
        {res.cuando && <div className="confuse"><b>Cuándo usarla.</b> {res.cuando}</div>}
      </div>}
    </div>
  );
}

/* ============ APP ============ */
const SECTION_COLOR={arq:"var(--c-arq)",nat:"var(--c-nat)",voc:"var(--c-voc)",bil:"var(--c-bil)",mito:"var(--c-myth)",cultura:"var(--c-cultura)",rep:"var(--verde)",ia:"var(--laton)"};
const TABS=[
  {id:"home",ic:"⌂",lb:"Inicio"},
  {id:"voc",ic:"📚",lb:"Vocab."},
  {id:"arq",ic:"🏛",lb:"Arquit."},
  {id:"nat",ic:"🌿",lb:"Natura"},
  {id:"bil",ic:"📍",lb:"Bilbao"},
  {id:"rep",ic:"🧠",lb:"Repasar"}
];
function App(){
  const [tab,setTab]=useState("home");
  const [entry,setEntry]=useState(null);
  const [species,setSpecies]=useState(null);
  const [building,setBuilding]=useState(null);
  const [zone,setZone]=useState(null);
  const [myth,setMyth]=useState(null);
  const [culture,setCulture]=useState(null);
  const [euskWord,setEuskWord]=useState(null);
  const [toponym,setToponym]=useState(null);
  const [srs,setSrs]=useState({});
  const [fav,setFav]=useState([]);
  const [ready,setReady]=useState(false);
  const [searchOpen,setSearchOpen]=useState(false);
  const [sample,setSample]=useState(null);
  const [streak,setStreak]=useState({last:null,count:0});
  const [soundOn,setSoundOn]=useState(SoundPref.on);

  useEffect(()=>{ (async()=>{
    let dbCap=null, userCap=null, sampleCap=null;
    try{
      if(typeof window!=="undefined" && window.claude && typeof window.claude.use==="function"){
        [dbCap, userCap, sampleCap] = await Promise.all([
          window.claude.use("db").catch(()=>null),
          window.claude.use("user").catch(()=>null),
          window.claude.use("sample").catch(()=>null),
        ]);
      }
    }catch(e){}
    setSample(()=>sampleCap);
    if(dbCap && userCap){
      try{ const uid = await userCap.id(); if(uid) dbDocRef = dbCap.doc("data/users/"+uid+"/progreso"); }catch(e){}
    }
    const prog = await loadProgress();
    setSrs(prog.srs); setFav(prog.fav); setReady(true);
    // racha
    const st = prog.streak || {last:null,count:0};
    const t=todayStr();
    if(st.last!==t){ const y=new Date(Date.now()-864e5).toISOString().slice(0,10);
      st.count=(st.last===y)?st.count+1:1; st.last=t; await saveProgress({streak:st}); }
    setStreak(st);
  })(); },[]);

  const grade=useCallback((cardId,g)=>{
    setSrs(prev=>{ const ns={...prev,[cardId]:nextState(prev[cardId],g)}; saveProgress({srs:ns}); return ns; });
  },[]);
  const toggleFav=useCallback((id)=>{
    setFav(prev=>{ const ns=prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]; saveProgress({fav:ns}); return ns; });
  },[]);

  function go(t){ setTab(t); }
  React.useLayoutEffect(()=>{ window.scrollTo(0,0); },[tab]);
  const openEntry=(e)=>setEntry(e);
  const openSpecies=(s)=>setSpecies(s);
  const openBuilding=(b)=>setBuilding(b);
  const openZone=(z)=>setZone(z);
  const openMyth=(m)=>setMyth(m);
  const openCulture=(c)=>setCulture(c);
  const openEuskera=(e)=>setEuskWord(e);
  const openToponym=(t)=>setToponym(t);

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">
          <span className="mark">Miradero</span>
          <span className="sub">el nombre de las cosas</span>
        </div>
        <div style={{display:"flex",gap:"8px"}}>
          <button className="iconbtn" onClick={()=>setSoundOn(toggleSoundPref())} aria-label={soundOn?"Silenciar sonido":"Activar sonido"}><Icon name={soundOn?"speaker":"speakerOff"}/></button>
          <button className="iconbtn" onClick={()=>setSearchOpen(true)} aria-label="Buscar"><Icon name="search"/></button>
          <button className="iconbtn" onClick={()=>go("ia")} aria-label="Analizar una foto"><Icon name="camera"/></button>
        </div>
      </div>

      {!ready && <div style={{paddingTop:"40px"}}>
        {[1,2,3].map(i=><div key={i} className="skl" style={{height:"64px",marginBottom:"12px"}}></div>)}
      </div>}

      {ready && <div key={tab} className="page-fade">
        {tab==="home" && <Home go={go} openEntry={openEntry} openSpecies={openSpecies} openBuilding={openBuilding} openMyth={openMyth} openCulture={openCulture} openEuskera={openEuskera} openToponym={openToponym} streak={streak}/>}
        {tab==="arq" && <VocabList cat="arq" title="Arquitectura" lede="Aprende a leer los edificios: elementos, materiales, molduras y estilos, con sus matices." openEntry={openEntry} fav={fav} toggleFav={toggleFav}/>}
        {tab==="nat" && <NaturePage openSpecies={openSpecies} go={go}/>}
        {tab==="voc" && <VocabList cat="voc" title="Vocabulario para hablar" lede="Palabras del día a día para expresarte con más matiz y menos plano: verbos precisos, adjetivos con carácter, estados de ánimo y conectores para hablar con soltura." openEntry={openEntry} fav={fav} toggleFav={toggleFav}/>}
        {tab==="bil" && <BilbaoPage openBuilding={openBuilding} openZone={openZone} openEntry={openEntry}/>}
        {tab==="mito" && <MythologyPage openMyth={openMyth}/>}
        {tab==="cultura" && <CulturePage openCulture={openCulture}/>}
        {tab==="euskera" && <EuskeraPage openEuskera={openEuskera} openToponym={openToponym}/>}
        {tab==="rep" && <ReviewPage srs={srs} grade={grade} openEntry={openEntry} openSpecies={openSpecies} openMyth={openMyth} openCulture={openCulture} openEuskera={openEuskera}/>}
        {tab==="ia" && <AIPage openEntry={openEntry} sample={sample}/>}
      </div>}

      {entry && <EntryDetail entry={entry} onClose={()=>setEntry(null)} fav={fav} toggleFav={toggleFav}/>}
      {species && <SpeciesDetail sp={species} onClose={()=>setSpecies(null)}/>}
      {building && <BuildingDetail b={building} onClose={()=>setBuilding(null)} openEntry={(e)=>{setBuilding(null);setEntry(e);}}/>}
      {zone && <ZoneDetail z={zone} onClose={()=>setZone(null)} openEntry={(e)=>{setZone(null);setEntry(e);}} openBuilding={(b)=>{setZone(null);setBuilding(b);}}/>}
      {myth && <MythDetail m={myth} onClose={()=>setMyth(null)} openMyth={openMyth}/>}
      {culture && <CultureDetail c={culture} onClose={()=>setCulture(null)} openCulture={openCulture}/>}
      {euskWord && <EuskeraDetail e={euskWord} onClose={()=>setEuskWord(null)}/>}
      {toponym && <ToponymDetail t={toponym} onClose={()=>setToponym(null)}/>}
      {searchOpen && <SearchOverlay onClose={()=>setSearchOpen(false)} openEntry={openEntry} openSpecies={openSpecies} openBuilding={openBuilding} openZone={openZone} openMyth={openMyth} openCulture={openCulture} openEuskera={openEuskera} openToponym={openToponym}/>}

      <div className="tabbar">
        {TABS.map(t=>(
          <button key={t.id} className={"tab"+(tab===t.id?" active":"")} onClick={()=>go(t.id)}>
            <span className="ic"><Icon name={t.id}/></span><span className="lb">{t.lb}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(<App/>);

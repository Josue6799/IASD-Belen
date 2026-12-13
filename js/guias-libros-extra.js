/**
 * Biblioteca Adicional de Guías Mayores · IASD Belén
 * 100% Legal y Educativa (Módulo 2 — Resúmenes Ampliados Originales):
 * 1. Historia Denominacional (Nuestra Herencia) — 13 capítulos ampliados + Audio guiado + 7 Videos verificados de YouTube
 * 2. Dilo al Mundo (C. Mervyn Maxwell) — 16 resúmenes educativos propios capítulo por capítulo + enlace oficial IADPA
 * 3. Corre el Riesgo (Dr. Ben Carson) — 14 resúmenes educativos propios capítulo por capítulo + enlace oficial Editorial Vida / Audible
 */
(function () {
    'use strict';

    const BOOKS_DATA = {
        historia: {
            id: 'historia',
            titulo: 'Historia Denominacional (Nuestra Herencia)',
            autor: 'Ministerio Juvenil IASD · Libro Oficial PDF + 13 Capítulos',
            cover: 'img/guias-libros/historia-denominacional.jpg',
            hasAudio: false,
            officialLabel: 'Sitio Oficial GC Youth Ministries',
            officialUrl: 'https://www.gcyouthministries.org/',
            legalNote: 'Guía educativa de estudio basada en el currículo oficial del Ministerio Juvenil Adventista (Nuestra Herencia), acompañada de audio guiado y 7 videos verificados incrustados desde YouTube.',
            chapters: [
                {
                    num: 1,
                    title: 'La Iglesia Cristiana a través de las Edades',
                    summary: [
                        'La historia del pueblo de Dios no comenzó en el siglo XIX, sino que forma una línea continua de fidelidad desde el Antiguo Testamento hasta el tiempo del fin. Tras la ascensión de Cristo y el derramamiento del Espíritu Santo en Pentecostés (Hechos 2), la iglesia apostólica creció con extraordinario vigor a pesar de la oposición y las persecuciones del Imperio Romano.',
                        'Con el paso de los siglos, la unión entre la iglesia y el poder político introdujo tradiciones humanas que oscurecieron verdades bíblicas fundamentales. Sin embargo, Dios siempre preservó un remanente fiel en las montañas y valles de Europa —como los valdenses— que copiaron, memorizaron y distribuyeron las Escrituras arriesgando sus vidas.',
                        'A partir del siglo XIV, el Señor levantó a los reformadores protestantes: Juan Wycliffe en Inglaterra, Juan Hus y Jerónimo en Bohemia, Martín Lutero en Alemania, Ulrico Zwinglio en Suiza y William Tyndale con la Biblia en inglés. Cada paso de la Reforma devolvió al pueblo la autoridad suprema de la Biblia y la salvación por gracia mediante la fe, preparando el terreno para el gran despertar adventista.'
                    ],
                    takeaways: [
                        'Dios nunca dejó a Su iglesia sin testigos fieles, ni siquiera en los siglos de mayor persecución.',
                        'Los valdenses y reformadores pusieron la Palabra de Dios por encima de cualquier tradición humana.',
                        'La Iglesia Adventista del Séptimo Día se entiende a sí misma como heredera y continuadora de la Reforma Protestante.'
                    ],
                    keyPoint: 'La Reforma Protestante restauró el principio de "Sola Scriptura" y preparó espiritualmente al mundo para el mensaje del pronto regreso de Cristo.',
                    question: '¿Qué ejemplo de fidelidad de los valdenses o reformadores inspira hoy tu compromiso como Guía Mayor?'
                },
                {
                    num: 2,
                    title: 'Los Heraldos del Mensaje del Advenimiento',
                    summary: [
                        'A finales del siglo XVIII y principios del XIX ocurrieron señales extraordinarias que miles de estudiantes de la Biblia reconocieron como cumplimiento de Mateo 24 y Apocalipsis 6: el gran terremoto de Lisboa (1755), el día oscuro y la luna roja en Nueva Inglaterra (19 de mayo de 1780) y la espectacular caída de las estrellas (13 de noviembre de 1833).',
                        'De manera simultánea, en distintos continentes y sin conocerse entre sí, estudiosos de diversas denominaciones comenzaron a proclamar el pronto regreso de Jesús: Manuel Lacunza en Sudamérica, José Wolff en Asia y Medio Oriente, Johann Bengel en Alemania, Edward Irving en Gran Bretaña y Luis Gaussen predicando incluso a niños en Suiza.',
                        'En Norteamérica, el rostro más visible de este despertar fue Guillermo Miller, un agricultor y exoficial militar que dejó el deísmo tras estudiar la Biblia sistemáticamente entre 1816 y 1818. Al estudiar Daniel 8:14 ("Hasta dos mil trescientas tardes y mañanas; luego el santuario será purificado"), quedó convencido de que la profecía apuntaba hacia 1843–1844 y dedicó su vida a advertir al mundo con amor y urgencia.'
                    ],
                    takeaways: [
                        'El movimiento adventista fue un despertar mundial y simultáneo, no un fenómeno aislado en un solo país.',
                        'Las señales de 1755, 1780 y 1833 motivaron a miles de personas a abrir los libros de Daniel y Apocalipsis.',
                        'El estudio ordenado de la Biblia transformó a Guillermo Miller de escéptico en un predicador apasionado.'
                    ],
                    keyPoint: 'El estudio profundo de las profecías de Daniel y Apocalipsis despertó una esperanza mundial en el regreso literal y cercano de Jesucristo.',
                    question: '¿Por qué es tan significativo que el mensaje del regreso de Jesús haya surgido al mismo tiempo en Europa, Asia y América?'
                },
                {
                    num: 3,
                    title: 'El Surgimiento de la Iglesia Remanente (1844)',
                    summary: [
                        'Durante el verano de 1844, el movimiento adventista vivió una etapa de extraordinario fervor espiritual conocida como el "Clamor de Medianoche". Al estudiar el calendario bíblico del Día de la Expiación (Levítico 16), Samuel Snow y otros predicadores señalaron el 22 de octubre de 1844 como el cierre de la profecía de los 2.300 días de Daniel 8:14.',
                        'Decenas de miles de creyentes arreglaron sus cuentas, pidieron perdón, compartieron sus bienes y esperaron con gozo ver a Jesús en las nubes. Cuando pasó el día sin que Cristo apareciera, vivieron el doloroso "Gran Chasco", cumpliendo el símbolo de Apocalipsis 10: un mensaje dulce en la boca pero amargo en el vientre.',
                        'Al día siguiente, el 23 de octubre, Hiram Edson oró con un amigo en un granero y, al cruzar un maizal, comprendió que la fecha era correcta pero el evento había sido mal interpretado: el santuario a purificar no era la tierra, sino el Santuario Celestial (Hebreos 8–9), donde Cristo pasó al Lugar Santísimo para iniciar la obra final de intercesión y juicio. Poco después, el redescubrimiento del sábado bíblico (Raquel Oakes y José Bates) y el don de profecía consolidaron los pilares del movimiento remanente.'
                    ],
                    takeaways: [
                        'El 22 de octubre de 1844 no fue un error de cálculo profético, sino una comprensión incompleta de cuál era el santuario.',
                        'El Santuario Celestial es la clave doctrinal que explica la obra actual de Jesús como nuestro Sumo Sacerdote.',
                        'Tras 1844 surgieron los pilares distintivos: Santuario, Sábado, Segunda Venida, Estado de los Muertos y Don Profético.'
                    ],
                    keyPoint: 'La luz del Santuario Celestial transformó la tristeza del Gran Chasco en una convicción clara y una misión mundial (Apocalipsis 10:11).',
                    question: '¿Cómo nos fortalece hoy saber que Jesús está intercediendo activamente por nosotros en el Santuario Celestial?'
                },
                {
                    num: 4,
                    title: 'Organización de la Iglesia Adventista (1860–1863)',
                    summary: [
                        'Entre 1848 y 1850, los pioneros realizaron las llamadas "Conferencias Sabáticas", reuniones intensas de oración y estudio bíblico donde forjaron una unidad doctrinal sólida basada únicamente en las Escrituras. En 1849, Jaime White imprimió el primer periódico, "La Verdad Presente", iniciando una poderosa obra editorial que pronto se amplió con la "Review and Herald".',
                        'Durante la década de 1850, el rápido crecimiento de congregaciones trajo desafíos prácticos: no había un sistema formal para sostener a los pastores, registrar legalmente las propiedades de los templos ni coordinar a los evangelistas. Al principio varios creyentes temían que organizarse significara volverse una iglesia rígida, pero Jaime White demostró con el Nuevo Testamento que Dios es un Dios de orden.',
                        'En octubre de 1860, los delegados eligieron el nombre "Adventistas del Séptimo Día", reflejando las dos verdades centrales del movimiento: la esperanza en el regreso de Cristo y la observancia del sábado bíblico. Finalmente, el 21 de mayo de 1863 se organizó oficialmente la Asociación General en Battle Creek, Míchigan, con unos 3.500 miembros, 125 iglesias y John Byington como primer presidente.'
                    ],
                    takeaways: [
                        'Las publicaciones impresas fueron el primer gran motor de unidad y evangelización de los pioneros.',
                        'El nombre "Iglesia Adventista del Séptimo Día" (1860) resume nuestra fe en el sábado y la segunda venida.',
                        'La organización de la Asociación General en 1863 permitió sostener pastores y planificar la misión ordenada.'
                    ],
                    keyPoint: 'El orden bíblico y la organización en 1863 convirtieron a pequeños grupos dispersos en una iglesia capaz de predicar a todo el mundo.',
                    question: '¿Por qué es indispensable el trabajo organizado y en equipo para cumplir la misión de la iglesia local?'
                },
                {
                    num: 5,
                    title: 'Expansión, Reforma Pro Salud y Educación (1864–1873)',
                    summary: [
                        'Una vez organizada la iglesia, Dios amplió su visión más allá de la predicación verbal hacia el cuidado integral del ser humano. A partir de la visión de reforma pro salud de 1863 en Otsego, los adventistas comprendieron que el cuerpo es templo del Espíritu Santo y que los hábitos de alimentación, descanso, aire puro, agua y temperancia afectan directamente la claridad espiritual.',
                        'En 1866 se inauguró el Instituto Occidental de Reforma Pro Salud en Battle Creek (más tarde el famoso Sanatorio de Battle Creek), sentando las bases de una red mundial de hospitales y clínicas adventistas. Dos años después, en 1868, se celebró el primer congreso campestre adventista en Wright, Míchigan, un formato de reavivamiento que sigue bendiciendo a miles de familias.',
                        'En 1869 se fundó la Sociedad Misionera de Tratados para organizar a los miembros laicos en la distribución de literatura, y en 1872 Goodloe Harper Bell inició la primera escuela oficial de la denominación en Battle Creek. Así quedaron establecidos los tres grandes brazos institucionales: publicaciones, salud y educación.'
                    ],
                    takeaways: [
                        'La reforma pro salud nació como parte del evangelio integral: cuidar mente, cuerpo y espíritu.',
                        'Los congresos campestres y las sociedades de tratados involucraron a toda la membresía en la misión.',
                        'La educación cristiana adventista comenzó oficialmente en 1872 para formar jóvenes con carácter y vocación de servicio.'
                    ],
                    keyPoint: 'El evangelio adventista busca restaurar la imagen de Dios en toda la persona: física, mental y espiritualmente (3 Juan 2).',
                    question: '¿Cuál de los principios de salud adventistas puedes practicar mejor esta semana para honrar a Dios con tu cuerpo?'
                },
                {
                    num: 6,
                    title: 'Misión Mundial: Cruzando Fronteras (1874–1888)',
                    summary: [
                        'Durante los primeros años, muchos pioneros pensaban que predicar en Norteamérica —tierra de inmigrantes de muchas naciones— bastaba para cumplir Apocalipsis 14:6. Sin embargo, los llamados de creyentes en Europa abrieron los ojos de la iglesia hacia una misión verdaderamente global.',
                        'El 15 de septiembre de 1874 marcó un hito histórico: John Nevins Andrews, uno de los eruditos más capaces de la iglesia, zarpó hacia Suiza con sus dos hijos pequeños como el primer misionero oficial enviado al extranjero. Poco después la obra se extendió a Francia, Alemania, Escandinavia, Gran Bretaña, Australia y Sudáfrica.',
                        'Este período también vio el nacimiento del Colegio de Battle Creek (1874), la casa editora Pacific Press en California (1875), la revista "Signs of the Times" y el congreso decisivo de la Asociación General en Minneapolis (1888), donde se renovó con fuerza el mensaje central de la justificación por la fe en Cristo nuestra justicia.'
                    ],
                    takeaways: [
                        'El envío de J. N. Andrews a Suiza en 1874 abrió la era misionera internacional de la iglesia.',
                        'La obra educativa y editorial se expandió hacia el oeste de EE. UU. y luego a otros continentes.',
                        'Minneapolis 1888 recordó a la iglesia que la gracia de Jesucristo es el corazón de todo el mensaje adventista.'
                    ],
                    keyPoint: 'La visión misionera rompió toda barrera geográfica para llevar el evangelio eterno a cada nación, tribu, lengua y pueblo.',
                    question: '¿Qué enseña el sacrificio familiar de J. N. Andrews sobre el compromiso misionero que Dios espera de nosotros?'
                },
                {
                    num: 7,
                    title: 'Avance Misionero y Reorganización (1889–1903)',
                    summary: [
                        'El cierre del siglo XIX trajo una explosión misionera sin precedentes. En 1890 zarpó el velero misionero "Pitcairn", financiado con ofrendas de la Escuela Sabática, llevando el evangelio a las islas del Pacífico Sur. Al mismo tiempo, colportores y misioneros valientes establecieron la obra en América Latina, África y Asia.',
                        'Entre 1891 y 1900, Elena G. de White sirvió en Australia, donde ayudó a fundar el Colegio de Avondale como modelo de educación cristiana integral (estudio académico combinado con trabajo práctico y vida misionera). Mientras tanto, la estructura centralizada en Battle Creek ya no daba abasto para atender una iglesia presente en decenas de países.',
                        'En el histórico congreso de 1901 se realizó una profunda reorganización: se crearon las Uniones y se integraron los departamentos de obra (Escuela Sabática, Publicaciones, Salud, Educación, Jóvenes) bajo una administración descentralizada. Tras los incendios de Battle Creek en 1902, la sede mundial se trasladó en 1903 a Takoma Park (Washington D.C.), impulsando una nueva etapa de crecimiento.'
                    ],
                    takeaways: [
                        'El barco Pitcairn demostró el poder misionero de las ofrendas de la Escuela Sabática.',
                        'Avondale se convirtió en el modelo pedagógico de la educación adventista mundial.',
                        'La reorganización de 1901 creó las Uniones y departamentos que hoy hacen funcionar ágilmente a la iglesia.'
                    ],
                    keyPoint: 'Descentralizar la administración en 1901 permitió que cada región del mundo desarrollara su propio liderazgo misionero.',
                    question: '¿Cómo ayuda la estructura de Uniones, Asociaciones e iglesias locales a que la obra avance mejor en nuestro país?'
                },
                {
                    num: 8,
                    title: 'Consolidación y Nuevos Departamentos (1904–1923)',
                    summary: [
                        'A inicios del siglo XX, la obra médica dio un salto gigantesco con la adquisición de la propiedad de Loma Linda en California (1905), que se convertiría en un centro universitario de salud reconocido mundialmente. Al mismo tiempo, la iglesia comprendió la urgencia de organizar y capacitar a su juventud.',
                        'En 1907 se estableció oficialmente el Departamento de Jóvenes Misioneros Voluntarios (MV), con M. E. Kern como primer director y Matilda Erickson como secretaria. De allí nacieron las sociedades de jóvenes, los cursos de lectura, la Devoción Matutina y las bases de los futuros Clubes de Conquistadores y Guías Mayores.',
                        'Para coordinar el crecimiento global se crearon las Divisiones mundiales. En 1922 se organizó oficialmente la División Interamericana (DIA), abarcando México, Centroamérica, el Caribe, Colombia, Venezuela y las Guayanas, lo que multiplicó la obra educativa, editorial y evangelística en nuestra región.'
                    ],
                    takeaways: [
                        'En 1905 nació Loma Linda, pilar mundial de la educación médica misionera adventista.',
                        'En 1907 se creó oficialmente el Departamento de Jóvenes (MV), semilla directa de Guías Mayores y Conquistadores.',
                        'En 1922 se organizó la División Interamericana, nuestra División actual.'
                    ],
                    keyPoint: 'El nacimiento del Ministerio Juvenil en 1907 y de la División Interamericana en 1922 marcó la historia directa de nuestros clubes hoy.',
                    question: '¿Qué responsabilidad tenemos como jóvenes adventistas al heredar un movimiento juvenil con más de un siglo de historia?'
                },
                {
                    num: 9,
                    title: 'Crecimiento en Tiempos de Prueba (1924–1946)',
                    summary: [
                        'A pesar de la Gran Depresión económica de 1929 y los años devastadores de la Segunda Guerra Mundial, la Iglesia Adventista no detuvo su misión. Por el contrario, los miembros redoblaron su fidelidad en diezmos, ofrendas y testimonio personal, y la membresía mundial siguió creciendo año tras año.',
                        'En 1929, el pastor H. M. S. Richards inició las transmisiones radiales de "La Voz de la Esperanza", pionero absoluto en la evangelización por radio, acompañado más tarde por cursos bíblicos por correspondencia que alcanzaron a millones de hogares. También se fundó el Seminario Teológico Adventista para elevar la preparación bíblica de los pastores.',
                        'En el ámbito juvenil se consolidaron los campamentos de verano, las clases progresivas (Amigo, Compañero, Explorador, etc.) y el distintivo de "Camarada Mayor", nombre original de lo que hoy conocemos con orgullo como Guías Mayores.'
                    ],
                    takeaways: [
                        'Las crisis económicas y bélicas no detuvieron el avance del evangelio sino que fortalecieron la fe.',
                        '"La Voz de la Esperanza" abrió el camino para usar los medios masivos de comunicación en la predicación.',
                        'En esta época tomaron forma los campamentos juveniles y las clases progresivas de liderazgo.'
                    ],
                    keyPoint: 'En medio de las mayores crisis del siglo XX, la iglesia respondió con fe creativa, radio evangelística y formación juvenil.',
                    question: '¿Cómo podemos usar hoy las redes sociales y herramientas digitales con la misma visión con la que se usó la radio en 1929?'
                },
                {
                    num: 10,
                    title: 'Consolidación del Ministerio Juvenil y Medios (1947–1969)',
                    summary: [
                        'En 1950, la Asociación General aprobó y oficializó mundialmente el Club de Conquistadores, adoptando el himno compuesto por Henry Bergh y el emblema del triángulo diseñado por John Hancock. Desde entonces, millones de niños y adolescentes han aprendido disciplina, amor a la naturaleza, servicio comunitario y amistad con Jesús.',
                        'En 1951 se adoptó oficialmente el nombre "Guía Mayor" (Master Guide) para el nivel superior de liderazgo juvenil, formando instructores dedicados a discipular a Aventureros, Conquistadores y Jóvenes. Paralelamente, la iglesia incursionó en la televisión con programas pioneros como "Fe para Hoy" (1950) y "Escrito Está" (1956).',
                        'En América Latina, la obra creció vigorosamente gracias a las lanchas médico-misioneras en los ríos del Amazonas, el crecimiento de colegios y universidades adventistas y campañas masivas de evangelismo público.'
                    ],
                    takeaways: [
                        'En 1950 se oficializó mundialmente el Club de Conquistadores y en 1951 el liderazgo de Guías Mayores.',
                        'La televisión cristiana ("Fe para Hoy", "Escrito Está") llevó el mensaje a millones de salas familiares.',
                        'La obra médico-misionera y educativa transformó comunidades enteras en América Latina.'
                    ],
                    keyPoint: 'El Club de Conquistadores y Guías Mayores se consolidó como una de las escuelas de liderazgo cristiano más influyentes del mundo.',
                    question: '¿Qué impacto ha tenido el Club de Conquistadores o Guías Mayores en tu propia vida espiritual?'
                },
                {
                    num: 11,
                    title: 'Misión Global y Siglo XXI (1970–Actualidad)',
                    summary: [
                        'En las últimas décadas del siglo XX y los inicios del siglo XXI, la Iglesia Adventista se enfocó en alcanzar grupos humanos y ciudades donde aún no existía presencia cristiana. En 1990 se lanzó oficialmente "Misión Global", logrando plantar miles de nuevas congregaciones en regiones de difícil acceso.',
                        'El servicio compasivo se fortaleció a través de ADRA (Agencia Adventista de Desarrollo y Recursos Asistenciales), llevando agua potable, ayuda en desastres y proyectos de desarrollo a más de 100 países. Al mismo tiempo, la red televisiva y digital Hope Channel y las plataformas de estudio en línea conectan hoy a millones de personas en decenas de idiomas.',
                        'Con más de 22 millones de miembros bautizados y presencia en más de 210 países y territorios, la iglesia continúa enfocada en la participación total de sus miembros, el discipulado en grupos pequeños y la preparación gozosa para la segunda venida de Jesús.'
                    ],
                    takeaways: [
                        'Misión Global (1990) renovó el compromiso de plantar iglesias en territorios no alcanzados.',
                        'ADRA y Hope Channel muestran al mundo el rostro compasivo y moderno del evangelio adventista.',
                        'El desafío actual es la participación total de cada miembro: todos usando sus dones para Cristo.'
                    ],
                    keyPoint: 'La tecnología, la ayuda humanitaria y el testimonio personal trabajan juntos para anunciar el pronto regreso de Jesús.',
                    question: '¿De qué forma concreta puedes involucrarte este trimestre en la misión de IASD Belén?'
                },
                {
                    num: 12,
                    title: 'Los Departamentos de la Iglesia',
                    summary: [
                        'Para cumplir integralmente su misión, la Iglesia Adventista organiza su ministerio local y mundial a través de departamentos especializados. La Escuela Sabática es el corazón del estudio bíblico semanal y la confraternidad en grupos pequeños; Ministerios Personales coordina los estudios bíblicos, grupos pequeños y evangelismo.',
                        'El Ministerio Juvenil atiende a cada generación mediante Aventureros, Conquistadores, Guías Mayores, Sociedad de Jóvenes y Universitarios. A su lado sirven Educación, Salud, Publicaciones, Mayordomía Cristiana, Ministerio de la Familia, Ministerio de la Mujer, Ministerio Infantil, Comunicación, Música y Libertad Religiosa.',
                        'Ningún departamento compite con otro: todos forman parte de un mismo cuerpo (1 Corintios 12) cuyo único propósito es capacitar a los miembros, fortalecer a las familias y presentar a Jesucristo a la comunidad.'
                    ],
                    takeaways: [
                        'Cada departamento existe para equipar a los hermanos, no para trabajar aislado.',
                        'La Escuela Sabática y Ministerios Personales impulsan el estudio diario y el discipulado.',
                        'El Ministerio Juvenil forma líderes íntegros que luego sirven en toda la iglesia.'
                    ],
                    keyPoint: 'Cuando los departamentos trabajan en armonía, toda la iglesia crece en unidad, amor y eficacia misionera.',
                    question: '¿Cómo puede el Club de Guías Mayores colaborar más estrechamente con los demás departamentos de la iglesia?'
                },
                {
                    num: 13,
                    title: 'La División Interamericana y Nuestra Herencia Hoy',
                    summary: [
                        'La División Interamericana (DIA), organizada en 1922, es hoy una de las divisiones más dinámicas y numerosas de la Iglesia Adventista mundial, con millones de miembros en más de 40 países y territorios. En Colombia, la Unión Colombiana del Norte y la Unión Colombiana del Sur, junto con la Corporación Universitaria Adventista (UNAC) en Medellín, forman parte viva de este legado.',
                        'Nuestra División cuenta con una sólida red de colegios, hospitales, la casa editora IADPA, estaciones de radio y clubes vibrantes de Aventureros, Conquistadores y Guías Mayores que cada sábado testifican con alegría y servicio comunitario.',
                        'Conocer nuestra herencia denominacional no es solo memorizar fechas y nombres: es reconocer la mano fiel de Dios en el pasado para avanzar con valentía hacia el futuro. Como escribió Elena G. de White, no tenemos nada que temer del futuro, a menos que olvidemos la manera en que el Señor nos ha conducido en nuestra historia pasada.'
                    ],
                    takeaways: [
                        'La División Interamericana (1922) es un testimonio vivo del poder de Dios en Latinoamérica y el Caribe.',
                        'En Colombia contamos con instituciones educativas (como la UNAC), hospitales y clubes en pleno crecimiento.',
                        'Recordar cómo Dios guio a los pioneros renueva nuestra confianza para terminar la misión hoy.'
                    ],
                    keyPoint: 'Somos los portadores actuales de una herencia de fe, sacrificio y esperanza: nos toca escribir el próximo capítulo sirviendo a Cristo.',
                    question: '¿Qué legado de servicio y fidelidad deseas dejar en la historia de IASD Belén y de tu Club de Guías Mayores?'
                }
            ]
        },

        dilo: {
            id: 'dilo',
            titulo: 'Dilo al Mundo (Resúmenes por Capítulo)',
            autor: 'C. Mervyn Maxwell · Guía Educativa de Estudio',
            cover: 'img/guias-libros/dilo-al-mundo.jpg',
            hasAudio: false,
            officialLabel: 'Adquirir libro oficial en IADPA',
            officialUrl: 'https://www.iadpa.org/',
            legalNote: 'Obra protegida por derechos de autor (Pacific Press / APIA / IADPA / ACES). Por respeto legal no alojamos el PDF ni el audiolibro; aquí tienes resúmenes educativos propios capítulo por capítulo para tu estudio en Guías Mayores.',
            chapters: [
                {
                    num: 1,
                    title: 'El Llamado de Guillermo Miller',
                    summary: [
                        'La historia del gran despertar adventista comienza con un agricultor de Nueva York llamado Guillermo Miller. Durante años había adoptado ideas deístas y se burlaba de la fe cristiana, pero tras sobrevivir milagrosamente a la guerra de 1812 y confrontar la fragilidad de la vida, decidió leer la Biblia con mente abierta, usando únicamente una concordancia para que la Escritura se explicara a sí misma.',
                        'Entre 1816 y 1818, Miller recorrió la Biblia versículo por versículo y encontró en Jesús a un Salvador personal. Al llegar a la profecía de los 2.300 días de Daniel 8:14, concluyó que Cristo regresaría alrededor de 1843–1844. Durante más de una década luchó contra la voz de su conciencia que le decía: "Ve y dilo al mundo", temiendo no tener estudios suficientes para predicar.',
                        'Finalmente, en agosto de 1831, hizo un pacto con Dios: si recibía una invitación a predicar sin buscarla, aceptaría. Media hora después llegó su sobrino a invitarlo a predicar al día siguiente en Dresden. Así, a los cincuenta años, comenzó un ministerio que sacudió a toda una generación.'
                    ],
                    takeaways: [
                        'El estudio honesto y sistemático de la Biblia vence las dudas más profundas.',
                        'Dios no busca personas perfectas, sino corazones dispuestos a obedecer Su llamado.',
                        'Cuando el miedo nos frena, dar el primer paso en obediencia abre puertas inesperadas.'
                    ],
                    keyPoint: 'Dios puede usar a cualquier creyente sencillo que estudia Su Palabra con sinceridad y responde "sí" al llamado de predicar.',
                    question: '¿Qué temores o excusas necesitas entregar hoy a Dios para compartir Su mensaje con más valentía?'
                },
                {
                    num: 2,
                    title: 'El Gran Despertar Adventista',
                    summary: [
                        'Durante varios años, Miller predicó en iglesias rurales con gran poder bíblico, pero el movimiento dio un salto nacional en 1839 cuando conoció al dinámico pastor Josué V. Himes en Boston. Himes le preguntó por qué no predicaba en las grandes ciudades y, al escuchar que nadie lo invitaba, se convirtió en su gran organizador y promotor.',
                        'Himes lanzó periódicos como "Signs of the Times" y "The Midnight Cry", organizó más de cien congresos campestres con la carpa más grande del país y distribuyó millones de folletos proféticos. Predicadores de múltiples iglesias —bautistas, metodistas, presbiterianos y congregacionalistas— se unieron al anuncio del pronto regreso de Jesús.',
                        'El impacto espiritual fue extraordinario: bibliotecas de libros escépticos se abandonaron, enemigos se reconciliaron, deudas se pagaron y miles de personas entregaron su corazón a Cristo al comprender que Su venida estaba cerca.'
                    ],
                    takeaways: [
                        'La alianza entre el estudio profundo de Miller y la visión organizadora de Himes multiplicó el mensaje.',
                        'La esperanza en la venida de Jesús produce transformación ética real, no simple curiosidad profética.',
                        'La prensa y las reuniones públicas permitieron alcanzar a cientos de miles de personas en pocos años.'
                    ],
                    keyPoint: 'Cuando los dones se unen para la misión, el mensaje del evangelio corre con fuerza y transforma vidas.',
                    question: '¿Cómo podemos unir los distintos talentos de los jóvenes del club para que el mensaje llegue más lejos?'
                },
                {
                    num: 3,
                    title: 'El Clamor de Medianoche y el 22 de Octubre de 1844',
                    summary: [
                        'Cuando pasó la primavera de 1844 sin que Cristo regresara, muchos se desanimaron brevemente, pero un nuevo estudio de las fiestas judías de Levítico 23 reavivó la esperanza. Samuel Snow mostró en el campestre de Exeter que el Día de la Expiación —la purificación del santuario— caía el décimo día del séptimo mes, correspondiente al 22 de octubre de 1844.',
                        'Un entusiasmo santo recorrió las comunidades adventistas bajo el lema "¡He aquí viene el esposo; salid a recibirle!". Los creyentes se prepararon con humildad, confesión y oración intensa. Sin embargo, el 22 de octubre pasó y Jesús no descendió del cielo: el llanto y la perplejidad invadieron a los fieles en lo que la historia recuerda como el Gran Chasco.',
                        'Con el tiempo comprendieron que su experiencia había sido profetizada con exactitud en Apocalipsis 10: el librito de Daniel fue dulce como la miel al anunciar el regreso de Cristo, pero amargo al llegar la decepción. Y justo después venía el mandato divino: "Es necesario que profetices otra vez sobre muchos pueblos, naciones, lenguas y reyes".'
                    ],
                    takeaways: [
                        'El Gran Chasco probó quiénes amaban sinceramente a Jesús y estaban dispuestos a seguir buscando la verdad.',
                        'Apocalipsis 10 explica proféticamente tanto la dulzura del despertar como la amargura de 1844.',
                        'Las decepciones en manos de Dios no son el final, sino el punto de partida de una misión más clara.'
                    ],
                    keyPoint: 'Incluso en la noche más amarga, Dios sostuvo a los fieles y los comisionó a profetizar otra vez al mundo entero.',
                    question: '¿Cómo mantienes firme tu confianza en Dios cuando una oración o expectativa no se cumple como imaginabas?'
                },
                {
                    num: 4,
                    title: 'Luz en el Santuario Celestial',
                    summary: [
                        'En la mañana del 23 de octubre de 1844, mientras muchos lloraban o abandonaban su fe, Hiram Edson reunió a un grupo en su granero para orar pidiendo luz. Al salir caminando por un campo de maíz para consolar a otros creyentes, sintió una profunda claridad interior: en lugar de salir del Santuario Celestial hacia la tierra, nuestro Sumo Sacerdote había entrado al Lugar Santísimo del cielo para realizar una obra antes de venir.',
                        'Edson invitó a O. R. L. Crosier y al Dr. F. B. Hahn a investigar a fondo la epístola a los Hebreos y el libro de Levítico. Descubrieron que el santuario terrenal de Moisés era solo una maqueta del verdadero santuario en el cielo (Hebreos 8:1-5), y que en 1844 Cristo inauguró la fase final de Su ministerio intercesor y el juicio investigador.',
                        'Esa revelación bíblica devolvió sentido a toda la profecía de Daniel 8:14 y unificó la teología de los pioneros en torno a Cristo, nuestro Mediador y Abogado celestial.'
                    ],
                    takeaways: [
                        'La respuesta al Gran Chasco llegó mediante la oración ferviente y el regreso a la Biblia abierta.',
                        'Hebreos 8 y 9 confirman que el verdadero Santuario está en el cielo, donde Jesús ministra por nosotros.',
                        'El juicio previo al advenimiento es buena noticia para quienes confían en la sangre y la gracia de Cristo.'
                    ],
                    keyPoint: 'La doctrina del Santuario Celestial muestra a un Jesús activo, cercano y victorioso que intercede por Su pueblo antes de volver.',
                    question: '¿Qué paz trae a tu corazón saber que tu Juez en el cielo es también tu Salvador y Abogado?'
                },
                {
                    num: 5,
                    title: 'El Redescubrimiento del Sábado Bíblico',
                    summary: [
                        'A inicios de 1844, una devota bautista del séptimo día llamada Raquel Oakes visitó a su hija en Washington, Nuevo Hampshire, y compartió con cariño el cuarto mandamiento con la pequeña congregación adventista del lugar. Varios miembros aceptaron la verdad del sábado bíblico, convirtiendo a aquella iglesia en la primera congregación adventista guardadora del sábado.',
                        'El pastor T. M. Preble escribió un artículo defendiendo el séptimo día que llegó a manos del capitán retirado José Bates. Tras estudiar la Biblia por su cuenta, Bates quedó plenamente convencido y publicó en 1846 un folleto que relacionó el sábado con el mensaje del tercer ángel de Apocalipsis 14:12 ("los que guardan los mandamientos de Dios y la fe de Jesús").',
                        'Jaime y Elena White estudiaron el folleto de Bates a la luz de las Escrituras, aceptaron el sábado ese mismo año y comprendieron que la ley de Dios dentro del arca del Santuario Celestial incluye el sábado como señal eterna del Creador.'
                    ],
                    takeaways: [
                        'El testimonio sencillo y amable de una sola mujer (Raquel Oakes) encendió una verdad mundial.',
                        'José Bates conectó el sábado con el Santuario Celestial y el mensaje de los tres ángeles.',
                        'Guardar el sábado no es legalismo, sino lealtad amorosa al Creador y descanso en Su gracia.'
                    ],
                    keyPoint: 'El sábado une la Creación, la Redención y la esperanza eterna en un día semanal de encuentro con Dios.',
                    question: '¿Cómo puedes compartir la belleza del sábado con un amigo de una manera cálida y atractiva?'
                },
                {
                    num: 6,
                    title: 'El Don de Profecía en el Remanente',
                    summary: [
                        'En diciembre de 1844, apenas semanas después del Gran Chasco, una joven de 17 años llamada Elena Harmon —de salud muy frágil pero fe profunda— recibió su primera visión mientras oraba con cuatro amigas en Portland, Maine. Vio al pueblo adventista avanzando por un sendero angosto hacia la Ciudad de Dios, iluminado por la luz de 1844 detrás de ellos y guiado por Jesús al frente.',
                        'Al principio Elena temió compartir lo que había visto debido a su juventud y a los fanatismos que existían en la época. Sin embargo, al obedecer, su ministerio trajo consuelo a los creyentes desalentados, frenó errores extremos y animó a los pioneros a estudiar con mayor profundidad las Escrituras.',
                        'A lo largo de setenta años de servicio, Elena G. de White siempre insistió en que sus escritos eran la "luz menor" para conducir a las personas a la "luz mayor": la Santa Biblia.'
                    ],
                    takeaways: [
                        'Dios escogió a una joven sencilla y enferma para demostrar que el poder provenía de Él y no del instrumento.',
                        'El don profético confirmó el estudio bíblico de los pioneros y protegió al movimiento del fanatismo.',
                        'El Espíritu de Profecía jamás reemplaza a la Biblia; siempre nos lleva de vuelta a estudiarla y obedecerla.'
                    ],
                    keyPoint: 'El testimonio de Jesús en el tiempo del fin (Apocalipsis 12:17; 19:10) consuela, corrige y guía a la iglesia hacia la Palabra de Dios.',
                    question: '¿Qué enseñanza práctica has encontrado al leer libros de Elena G. de White como El Camino a Cristo?'
                },
                {
                    num: 7,
                    title: 'Las Conferencias Sabáticas de 1848',
                    summary: [
                        'Entre abril y noviembre de 1848, los primeros guardadores del sábado se reunieron en varias conferencias de estudio bíblico en Nueva Inglaterra y Nueva York. Al llegar había muchas opiniones distintas sobre textos difíciles, y el objetivo era descubrir juntos la verdad bíblica sin imposiciones humanas.',
                        'Pasaban horas enteras leyendo pasajes paralelos, orando con lágrimas cuando no llegaban a un acuerdo y examinando cada doctrina a la luz de toda la Escritura. Cuando el grupo agotaba su entendimiento humano sobre un punto clave, Dios confirmaba el camino bíblico correcto.',
                        'De aquellas reuniones humildes emergió una plataforma doctrinal sólida y armoniosa: el Santuario, el Sábado, la Segunda Venida, el Estado de los Muertos, la Ley de Dios y la Salvación en Cristo.'
                    ],
                    takeaways: [
                        'Las doctrinas adventistas nacieron del estudio comunitario de la Biblia y la oración persistente.',
                        'La unidad verdadera se construye escuchando con humildad y sometiendo toda opinión a las Escrituras.',
                        'El Espíritu Santo guía a quienes buscan sinceramente conocer la voluntad de Dios.'
                    ],
                    keyPoint: 'La oración humilde y la Biblia abierta fueron la fragua donde se forjó la unidad doctrinal del movimiento adventista.',
                    question: '¿Cómo podemos fomentar en nuestro club el hábito de resolver dudas buscando juntos respuestas en la Biblia?'
                },
                {
                    num: 8,
                    title: 'El Poder de la Página Impresa',
                    summary: [
                        'En noviembre de 1848, en Dorchester, Elena White le comunicó a su esposo Jaime que debía comenzar a imprimir un "pequeño periódico" que llegaría a ser como rayos de luz alrededor del mundo. Jaime no tenía dinero ni imprenta, pero confió en Dios y empezó a trabajar segando heno para reunir fondos.',
                        'En julio de 1849 salieron los primeros mil ejemplares de "La Verdad Presente". Antes de enviarlos por correo, el pequeño grupo los colocó en el suelo, se arrodilló a su alrededor y oró con lágrimas para que Dios bendijera cada hoja que llegara a un hogar.',
                        'Aquel sencillo comienzo creció hasta convertirse en la "Review and Herald", Pacific Press y hoy en decenas de casas editoras adventistas —como IADPA y ACES— que publican literatura bíblica en cientos de idiomas.'
                    ],
                    takeaways: [
                        'Los grandes proyectos de Dios suelen comenzar con pasos pequeños llenos de fe y sacrificio.',
                        'La oración acompañó cada paso de la obra de publicaciones desde el primer ejemplar.',
                        'La literatura cristiana llega a lugares y corazones donde un predicador quizá nunca entraría.'
                    ],
                    keyPoint: 'Un periódico sencillo entregado en oración a Dios se transformó en una red mundial de luz impresa y digital.',
                    question: '¿Qué libro, folleto o recurso digital puedes compartir esta semana con alguien que necesita esperanza?'
                },
                {
                    num: 9,
                    title: 'Del Desorden a la Organización (1860–1863)',
                    summary: [
                        'Al multiplicarse las congregaciones durante la década de 1850, surgieron problemas serios por la falta de organización: cualquiera podía presentarse como predicador sin credenciales, las propiedades de la imprenta y las iglesias estaban a nombre de personas particulares y los ministros carecían de un sostén estable.',
                        'Muchos temían que organizarse convirtiera al movimiento en una iglesia formalista, pero Jaime White demostró con el ejemplo de los apóstoles que la organización ordenada es bíblica y protege la misión. En 1859 adoptaron el plan de "Benevolencia Sistemática" (antecedente del sistema actual de diezmos y ofrendas).',
                        'En 1860 escogieron el nombre "Iglesia Adventista del Séptimo Día", en 1861 formaron la primera Asociación (Míchigan) y en mayo de 1863 constituyeron oficialmente la Asociación General en Battle Creek.'
                    ],
                    takeaways: [
                        'La libertad espiritual sin orden termina debilitando la misión y el cuidado de las iglesias.',
                        'El nombre "Adventista del Séptimo Día" expresa claramente nuestra identidad bíblica.',
                        'La organización de 1863 sentó las bases transparentes y representativas que hoy rigen a la iglesia.'
                    ],
                    keyPoint: 'La organización bíblica no apaga al Espíritu; al contrario, canaliza los recursos y talentos para alcanzar al mundo.',
                    question: '¿Por qué es importante respetar el orden, la responsabilidad y el trabajo en equipo dentro del club?'
                },
                {
                    num: 10,
                    title: 'El Mensaje de Salud y el Sanatorio de Battle Creek',
                    summary: [
                        'En el siglo XIX, la medicina común todavía recurría a sangrías y sustancias tóxicas como el mercurio, y muchos pioneros sufrían enfermedades crónicas por exceso de trabajo y mala alimentación. El 6 de junio de 1863, en Otsego, Dios dio una visión amplia sobre la reforma pro salud que revolucionó el estilo de vida adventista.',
                        'La iglesia aprendió a valorar los remedios naturales de Dios: nutrición balanceada basada en plantas, agua pura, aire fresco, luz solar, ejercicio regular, descanso adecuado, temperancia y confianza en el poder divino. En 1866 abrió el Instituto de Reforma Pro Salud en Battle Creek, donde más tarde el Dr. John Harvey Kellogg impulsó innovaciones en nutrición y fisioterapia.',
                        'Así nació el brazo derecho del evangelio: una red mundial de hospitales, clínicas y programas de salud comunitaria que hoy siguen sanando y abriendo corazones.'
                    ],
                    takeaways: [
                        'Los principios de salud adventistas se adelantaron más de un siglo a la medicina preventiva moderna.',
                        'El cuidado físico tiene un propósito espiritual: servir mejor a Dios y mantener la mente clara.',
                        'La obra médica es un puente de compasión que acerca a las personas al amor de Jesús.'
                    ],
                    keyPoint: 'Cuidar la salud es un acto de gratitud al Creador y una poderosa herramienta misionera de servicio.',
                    question: '¿Qué hábito saludable práctico puedes mejorar desde hoy para tener más energía al servicio de Dios?'
                },
                {
                    num: 11,
                    title: 'Educación Cristiana con Propósito',
                    summary: [
                        'Los primeros padres adventistas deseaban que sus hijos recibieran una educación de calidad que fortaleciera su fe en lugar de debilitarla. Después de varios intentos locales como la escuela de Martha Byington en Buck’s Bridge (1853), la denominación abrió su primera escuela oficial en Battle Creek en 1872 bajo la dirección del dedicado maestro Goodloe Harper Bell.',
                        'En 1874 nació el Colegio de Battle Creek, y años después en Avondale (Australia) se perfeccionó el ideal educativo adventista: desarrollo armonioso de la mente, el cuerpo y el espíritu, combinando excelencia académica, formación bíblica y habilidades prácticas útiles para la vida.',
                        'Hoy el sistema educativo adventista es una de las redes escolares y universitarias cristianas más grandes del planeta, formando profesionales con vocación de servicio.'
                    ],
                    takeaways: [
                        'La verdadera educación no solo llena la cabeza de datos, sino que forma el carácter a semejanza de Cristo.',
                        'Combinar estudio intelectual, trabajo práctico y servicio espiritual produce jóvenes equilibrados.',
                        'Los clubes juveniles complementan maravillosamente la educación cristiana de la iglesia y el hogar.'
                    ],
                    keyPoint: 'Educar para la eternidad significa preparar jóvenes competentes, íntegros y dispuestos a servir a la humanidad.',
                    question: '¿Cómo puedes integrar tu fe cristiana en tus estudios o trabajo diario con excelencia?'
                },
                {
                    num: 12,
                    title: 'De Norteamérica al Mundo Entero',
                    summary: [
                        'Un giro decisivo en la historia adventista ocurrió cuando un exsacerdote polaco, Miguel Belina Czechowski, aceptó el mensaje y, al no ser enviado oficialmente, viajó por su cuenta a Europa en 1864, levantando pequeños grupos guardadores del sábado en Italia y Suiza. Cuando aquellos creyentes descubrieron la existencia de la Asociación General, escribieron pidiendo un misionero.',
                        'En 1874 la iglesia respondió enviando a John Nevins Andrews a Suiza, iniciando oficialmente la expansión internacional. Pronto el mensaje cruzó hacia Alemania, Escandinavia, Gran Bretaña, Sudáfrica, Australia, las islas del Pacífico y Sudamérica.',
                        'Héroes sencillos como colportores, enfermeros y familias misioneras aprendieron nuevos idiomas y superaron enormes sacrificios para que el mensaje del evangelio eterno resonara en todos los continentes.'
                    ],
                    takeaways: [
                        'El entusiasmo misionero de un solo creyente (Czechowski) despertó la conciencia mundial de toda la iglesia.',
                        'Desde 1874, la Iglesia Adventista asumió su identidad global más allá de cualquier frontera nacional.',
                        'La misión siempre exige disposición al sacrificio, empatía cultural y confianza total en Dios.'
                    ],
                    keyPoint: '"Dilo al mundo" significa literalmente llevar esperanza a cada cultura, idioma y comunidad cercana o lejana.',
                    question: '¿Qué barrera cultural, social o personal necesitas vencer para compartir el evangelio con quienes te rodean?'
                },
                {
                    num: 13,
                    title: '1888: Cristo Nuestra Justicia',
                    summary: [
                        'Con el paso de los años, algunos predicadores habían puesto tanto énfasis en debatir sobre la ley y las profecías que corrían el peligro de presentar un cristianismo frío y legalista. En el congreso de la Asociación General de 1888 en Minneapolis, dos jóvenes editores —E. J. Waggoner y A. T. Jones— presentaron un mensaje renovador centrado en Gálatas y Romanos: la justificación por la fe.',
                        'Enseñaron con claridad que ningún ser humano puede ganar la salvación guardando la ley con sus propias fuerzas; la ley señala nuestra necesidad, pero únicamente Jesucristo nos perdona, nos declara justos y nos capacita por Su Espíritu para obedecer por amor.',
                        'Aunque hubo resistencia inicial de algunos líderes, Elena G. de White respaldó con entusiasmo ese enfoque cristocéntrico y escribió obras clásicas como "El Camino a Cristo" y "El Deseado de Todas las Gentes" para elevar a Jesús en el centro de nuestra fe.'
                    ],
                    takeaways: [
                        'La obediencia cristiana es el fruto alegre de la salvación en Cristo, jamás el precio para comprarla.',
                        'Cada doctrina adventista —sábado, santuario, profecía— cobra vida únicamente cuando Jesús está en el centro.',
                        'De la renovación espiritual posterior a 1888 nacieron los libros más amados sobre la vida de Cristo.'
                    ],
                    keyPoint: 'La esencia del mensaje adventista no es un conjunto de reglas, sino una relación viva con Jesucristo nuestra justicia.',
                    question: '¿Cómo explicas con tus propias palabras la diferencia entre obedecer por miedo y obedecer por amor a Jesús?'
                },
                {
                    num: 14,
                    title: 'Crisis, Reorganización y Fidelidad',
                    summary: [
                        'El inicio del siglo XX trajo pruebas internas muy fuertes: la centralización excesiva en Battle Creek frenaba la misión mundial, los incendios de 1902 destruyeron el sanatorio y la casa editora, y surgieron enseñanzas panteístas que amenazaban la comprensión bíblica de un Dios personal.',
                        'Bajo la guía de Dios y con el liderazgo de Arthur G. Daniells, la iglesia emprendió la reorganización de 1901, trasladó su sede mundial a Washington D.C. en 1903 y reafirmó con claridad la personalidad de Dios y la autoridad de la Biblia.',
                        'Lejos de destruir la obra, aquellas pruebas purificaron el liderazgo, dispersaron a los obreros hacia nuevos campos y dieron inicio a una de las etapas de mayor crecimiento misionero de la historia.'
                    ],
                    takeaways: [
                        'Las crisis institucionales sirven para recordarnos que la iglesia pertenece a Cristo y no a los edificios.',
                        'La fidelidad a la Palabra de Dios protege a la iglesia frente a filosofías que diluyen la fe bíblica.',
                        'Adaptar la organización a las necesidades de la misión permite servir con mayor eficacia.'
                    ],
                    keyPoint: 'Dios conduce a Su iglesia aun a través de pruebas internas para renovarla y devolverla a su propósito misionero.',
                    question: '¿Cómo podemos ser constructores de unidad, fidelidad y esperanza cuando surgen desafíos en la iglesia?'
                },
                {
                    num: 15,
                    title: 'El Testimonio Vivo de las Nuevas Generaciones',
                    summary: [
                        'Una lección inolvidable de la historia adventista es que la iglesia fue impulsada en gran medida por jóvenes: Elena Harmon tenía 17 años en su primera visión, Jaime White tenía 21 cuando predicó con fervor, J. N. Andrews tenía 15 en 1844 y Urías Smith tenía 21 al unirse a la obra editorial.',
                        'A través de las décadas, el Ministerio Juvenil, los Conquistadores, los Guías Mayores, el voluntariado misionero y los estudiantes universitarios han mantenido fresca la energía evangelística de la iglesia en las grandes ciudades y en las zonas rurales.',
                        'Hoy Dios sigue llamando a jóvenes consagrados que combinen fe profunda, preparación intelectual, servicio compasivo y dominio de las herramientas actuales para bendecir a su generación.'
                    ],
                    takeaways: [
                        'La juventud no es solo "el futuro" de la iglesia: ha sido el motor del movimiento desde 1844.',
                        'Dios valora la creatividad, energía y valentía de los jóvenes consagrados a Su servicio.',
                        'Un Guía Mayor lidera con el ejemplo en integridad, estudio bíblico y servicio práctico.'
                    ],
                    keyPoint: 'El mismo Espíritu que usó a jóvenes pioneros en el siglo XIX desea obrar poderosamente a través de ti hoy.',
                    question: '¿Qué iniciativa de servicio o evangelismo juvenil podrías impulsar este año junto a tus compañeros?'
                },
                {
                    num: 16,
                    title: '¡Dilo al Mundo Hoy!',
                    summary: [
                        'El recorrido completo de "Dilo al Mundo" desemboca en un llamado personal y urgente: la historia de los pioneros no es una pieza de museo, sino una antorcha que ha llegado a nuestras manos. Cada verdad redescubierta con sacrificio nos invita a vivir cerca de Cristo y a amar genuinamente a quienes aún no conocen Su esperanza.',
                        'El mundo moderno enfrenta ansiedad, soledad y confusión, pero el evangelio eterno sigue ofreciendo perdón, propósito, salud integral y la promesa segura del regreso de Jesús. La misma promesa del Espíritu Santo de Pentecostés aguarda a una iglesia dispuesta a orar y servir unida.',
                        'Al estudiar esta historia en Guías Mayores, renovamos nuestra decisión de no callar las buenas nuevas: con nuestra vida, nuestras palabras y nuestro servicio diario, ¡digámoslo al mundo entero!'
                    ],
                    takeaways: [
                        'Conocer nuestra historia nos llena de gratitud por la fidelidad de Dios y claridad sobre nuestra misión.',
                        'La mejor manera de honrar a los pioneros es vivir hoy con la misma pasión por Jesús y por las almas.',
                        'El Espíritu Santo capacita a todo creyente dispuesto a compartir el amor de Cristo.'
                    ],
                    keyPoint: 'La historia adventista culmina cuando el evangelio de esperanza llega a cada corazón y Jesús regresa por Su pueblo.',
                    question: '¿A qué persona concreta de tu familia, estudio o vecindario puedes llevarle un mensaje de esperanza esta semana?'
                }
            ]
        },

        riesgo: {
            id: 'riesgo',
            titulo: 'Corre el Riesgo (Resúmenes por Capítulo)',
            autor: 'Dr. Ben Carson · Guía Educativa de Estudio',
            cover: 'img/guias-libros/corre-el-riesgo.jpg',
            hasAudio: false,
            officialLabel: 'Ver libro / audiolibro oficial (Audible / Editorial Vida)',
            officialUrl: 'https://www.audible.com/search?keywords=Corre+el+riesgo+Ben+Carson',
            legalNote: 'Obra comercial protegida por derechos de autor (Editorial Vida / Zondervan — HarperCollins). Por respeto legal no alojamos el PDF ni el audiolibro; aquí tienes resúmenes educativos propios capítulo por capítulo para el Club de Guías Mayores.',
            chapters: [
                {
                    num: 1,
                    title: '¿Por Qué le Tememos al Riesgo?',
                    summary: [
                        'El Dr. Ben Carson inicia observando que nuestra sociedad moderna suele venerar la seguridad absoluta y el confort por encima de casi cualquier otro valor. Desde pequeños muchas veces se nos enseña a evitar el error, la incomodidad y lo desconocido a toda costa.',
                        'Sin embargo, cuando el miedo al riesgo gobierna nuestras decisiones, terminamos encerrados en una vida pequeña y por debajo del potencial que Dios nos dio. Todos los grandes logros en la medicina, la ciencia, el liderazgo y la fe cristiana ocurrieron porque alguien decidió avanzar a pesar de la incertidumbre.',
                        'Comprender el origen de nuestros temores es el primer paso para dejar de vivir a la defensiva y comenzar a vivir con propósito, valentía y servicio.'
                    ],
                    takeaways: [
                        'Buscar una vida 100% libre de riesgos suele conducir al estancamiento y al arrepentimiento.',
                        'El miedo es una emoción natural, pero jamás debe convertirse en el piloto de tus decisiones.',
                        'Cada progreso significativo en la vida exige salir de la zona de comodidad.'
                    ],
                    keyPoint: 'Evitar todo riesgo puede parecer seguro, pero en realidad es el riesgo más costoso: desperdiciar los talentos que Dios te confió.',
                    question: '¿Qué meta o proyecto valioso has postergado últimamente por miedo a equivocarte?'
                },
                {
                    num: 2,
                    title: 'La Vida Misma Implica Riesgos',
                    summary: [
                        'A través de situaciones cotidianas y experiencias en el quirófano, Carson demuestra una verdad sencilla pero liberadora: el riesgo cero no existe. Salir a la calle, conducir, iniciar una amistad, emprender una carrera o incluso quedarse quieto conlleva algún grado de riesgo.',
                        'Quienes pretenden eliminar toda posibilidad de fallo suelen paralizarse frente a decisiones importantes, sin notar que no decidir también es una decisión con consecuencias reales. La madurez consiste en aceptar que el riesgo forma parte de estar vivos.',
                        'En lugar de huir de toda incertidumbre, podemos entrenar nuestra mente para analizar los riesgos con calma, distinguir cuáles valen la pena y enfrentarlos con sabiduría.'
                    ],
                    takeaways: [
                        'El riesgo cero es una ilusión: toda decisión —incluso no hacer nada— trae consecuencias.',
                        'La clave no es evitar el riesgo, sino aprender a evaluarlo y administrarlo con inteligencia.',
                        'Diferenciar entre imprudencia y valentía calculada nos da libertad para crecer.'
                    ],
                    keyPoint: 'No podemos elegir una vida sin riesgos, pero sí podemos elegir riesgos nobles que construyan un mejor futuro.',
                    question: '¿Cómo distingues en tu vida diaria entre una imprudencia y un riesgo sabio con propósito?'
                },
                {
                    num: 3,
                    title: 'El Análisis B/P: Una Herramienta Práctica',
                    summary: [
                        'El corazón práctico del libro es la famosa herramienta de toma de decisiones del Dr. Carson llamada Análisis B/P (lo Mejor y lo Peor). Antes de enfrentar una decisión difícil, él propone hacerse con honestidad cuatro preguntas clave:',
                        '1) ¿Qué es lo mejor que puede pasar si lo hago? 2) ¿Qué es lo peor que puede pasar si lo hago? 3) ¿Qué es lo mejor que puede pasar si NO lo hago? 4) ¿Qué es lo peor que puede pasar si NO lo hago?',
                        'Al poner las respuestas frente a frente, el miedo emocional pierde su poder exagerado y la situación se vuelve mucho más clara. Muchas veces descubrimos que el costo de no intentar nada es mucho más grave que el riesgo de intentarlo bien preparados.'
                    ],
                    takeaways: [
                        'Las 4 preguntas B/P reemplazan el pánico por claridad objetiva.',
                        'Evaluar también las consecuencias de NO actuar evita la parálisis por miedo.',
                        'Esta herramienta funciona en estudios, liderazgo, trabajo, familia y ministerio.'
                    ],
                    keyPoint: 'Cuando miras de frente lo mejor y lo peor de actuar y de no actuar, recuperas el control sabio de tus decisiones.',
                    question: 'Aplica ahora mismo las 4 preguntas B/P a una decisión importante que enfrentes este mes.'
                },
                {
                    num: 4,
                    title: 'Cuando el Mayor Riesgo es No Actuar',
                    summary: [
                        'Carson comparte casos reales de neurocirugía pediátrica donde operar a un niño implicaba riesgos médicos altísimos, pero no operar garantizaba un desenlace fatal o una vida gravemente limitada. En esos momentos críticos, quedarse de brazos cruzados era la opción más peligrosa.',
                        'Llevado a la vida cotidiana, el mismo principio aplica cuando evitamos estudiar una carrera retadora, cuando callamos ante una injusticia o cuando rechazamos una responsabilidad de liderazgo en la iglesia por temor a no hacerlo perfecto.',
                        'La verdadera valentía reconoce cuándo el costo de la inacción es demasiado alto y da un paso firme confiando en Dios y en la preparación.'
                    ],
                    takeaways: [
                        'La inacción también tiene un precio, y muchas veces es el precio más alto de todos.',
                        'Esperar condiciones perfectas suele significar perder la oportunidad de ayudar a alguien hoy.',
                        'El liderazgo cristiano exige actuar con responsabilidad cuando otros prefieren quedarse mirando.'
                    ],
                    keyPoint: 'A veces el acto más valiente y sabio es reconocer que quedarnos inmóviles cuesta demasiado.',
                    question: '¿En qué área de tu crecimiento espiritual, académico o de servicio el no actuar te está frenando hoy?'
                },
                {
                    num: 5,
                    title: 'Preparación: Cómo Reducir el Riesgo',
                    summary: [
                        'Uno de los mensajes más importantes del libro es que correr riesgos inteligentes nunca equivale a improvisar. Antes de una cirugía histórica de separación de siameses, Carson y su equipo pasaron meses estudiando, ensayando cada paso y anticipando posibles complicaciones.',
                        'La preparación diligente, la lectura constante, el estudio profundo y la práctica disciplinada transforman un desafío intimidante en un reto manejable. Cuanto mejor te preparas, menor es el margen de error y mayor es tu serenidad bajo presión.',
                        'Para un Guía Mayor, esto significa estudiar la Biblia, entrenar sus habilidades y planificar con excelencia antes de liderar a otros.'
                    ],
                    takeaways: [
                        'Valentía sin preparación es imprudencia; valentía con preparación es liderazgo efectivo.',
                        'El estudio constante y la disciplina reducen los riesgos innecesarios.',
                        'Anticipar obstáculos antes de empezar te permite responder con calma cuando aparecen.'
                    ],
                    keyPoint: 'El conocimiento, la planificación y la práctica constante son los mejores aliados de quien se atreve a grandes retos.',
                    question: '¿Qué hábito de preparación o estudio necesitas fortalecer para enfrentar tus próximos retos con mayor seguridad?'
                },
                {
                    num: 6,
                    title: 'Superar el Miedo al Fracaso y a la Crítica',
                    summary: [
                        'Muchos jóvenes talentosos nunca desarrollan su potencial porque temen equivocarse en público o recibir críticas de sus compañeros. Carson recuerda su propia niñez marcada por la pobreza, las bajas calificaciones y las burlas en la escuela, donde parecía destinado al fracaso.',
                        'Todo cambió cuando aprendió a ver los errores no como una sentencia definitiva sobre su valor, sino como información valiosa para mejorar. Cada persona exitosa ha tropezado múltiples veces antes de alcanzar sus metas.',
                        'Cuando dejas de buscar la aprobación de todos y te concentras en aprender, crecer y agradar a Dios, las críticas pierden el poder de detenerte.'
                    ],
                    takeaways: [
                        'Un error es un evento del cual aprender, nunca una etiqueta permanente sobre quién eres.',
                        'Quien nunca intenta nada por miedo a fallar ya aceptó la derrota por anticipado.',
                        'Aceptar críticas constructivas con humildad acelera tu crecimiento, mientras ignoras las burlas destructivas.'
                    ],
                    keyPoint: 'El fracaso temporal se convierte en escalón hacia el éxito cuando lo enfrentas con humildad y perseverancia.',
                    question: '¿Qué error del pasado te enseñó una lección valiosa que hoy agradeces haber aprendido?'
                },
                {
                    num: 7,
                    title: 'El Valor de Pensar por Uno Mismo',
                    summary: [
                        'En un mundo saturado de modas pasajeras, presión de grupo y redes sociales, uno de los riesgos más valientes que puede correr un joven es pensar con criterio propio. Seguir automáticamente a la multitud parece cómodo al principio, pero suele alejarnos de nuestros principios y metas.',
                        'Carson anima a investigar las fuentes, hacer preguntas inteligentes, leer buenos libros y formar convicciones sólidas basadas en la verdad y la ética bíblica. Un líder genuino no copia conductas dañinas para encajar; influye positivamente en su entorno.',
                        'Desarrollar pensamiento crítico acompañado de fe te prepara para tomar decisiones firmes cuando la presión social aprieta.'
                    ],
                    takeaways: [
                        'Seguir ciegamente a la mayoría es fácil, pero rara vez conduce a la excelencia o a la fidelidad.',
                        'La lectura constante y el estudio bíblico fortalecen un criterio independiente y sabio.',
                        'Un Guía Mayor está llamado a marcar el rumbo con integridad, no a imitar presiones negativas.'
                    ],
                    keyPoint: 'Tener el valor de pensar por ti mismo y defender lo correcto forma la columna vertebral de un líder cristiano.',
                    question: '¿En qué situación reciente tuviste que mantener tus principios aunque la mayoría pensara diferente?'
                },
                {
                    num: 8,
                    title: 'Riesgos en las Relaciones y el Servicio',
                    summary: [
                        'No todos los riesgos son académicos o profesionales; algunos de los más profundos ocurren en el terreno del corazón. Abrirte a una amistad sincera, pedir perdón primero, escuchar a alguien diferente o comprometerte a servir a personas necesitadas implica el riesgo emocional de ser rechazado o incomprendido.',
                        'Sin embargo, encerrarse para no salir herido produce soledad y frialdad espiritual. Las relaciones más significativas, el matrimonio saludable y el ministerio cristiano fecundo nacen cuando elegimos amar, confiar y servir con generosidad.',
                        'Jesús mismo corrió el mayor riesgo por amor a nosotros, enseñándonos que dar la vida en servicio por otros es la verdadera fuente de alegría.'
                    ],
                    takeaways: [
                        'Amar, perdonar y servir siempre implican vulnerabilidad, pero traen las mayores recompensas.',
                        'Dar el primer paso hacia la reconciliación o la amistad demuestra fortaleza, no debilidad.',
                        'Servir a los demás nos saca del egoísmo y llena de sentido nuestra existencia.'
                    ],
                    keyPoint: 'Las relaciones profundas y el servicio abnegado siempre requieren el valor de abrir el corazón primero.',
                    question: '¿A qué persona puedes acercarte esta semana para animar, perdonar o servir desinteresadamente?'
                },
                {
                    num: 9,
                    title: 'Aprender a Controlar el Temperamento y las Emociones',
                    summary: [
                        'Con profunda honestidad, Carson relata el episodio crítico de su adolescencia en el que un estallido de ira estuvo a punto de arruinar su vida y la de un amigo. Aquel momento lo llevó de rodillas al baño a orar y a leer el libro de Proverbios sobre el dominio propio.',
                        'El capítulo enseña que las emociones descontroladas —ira, orgullo, impulsividad— nos empujan a correr riesgos tontos y destructivos que pueden costar años de arrepentimiento. En cambio, quien gobierna su espíritu con la ayuda de Dios toma decisiones serenas incluso bajo máxima presión.',
                        'El verdadero coraje incluye la humildad de reconocer nuestras debilidades de carácter y permitir que el Espíritu Santo transforme nuestro temperamento.'
                    ],
                    takeaways: [
                        'La ira y el impulso sin control conducen a riesgos destructivos en cuestión de segundos.',
                        'La oración y la sabiduría bíblica (como Proverbios) son herramientas reales de transformación del carácter.',
                        'El dominio propio es indispensable para todo líder que enfrenta situaciones tensas.'
                    ],
                    keyPoint: 'Quien aprende a gobernar su temperamento con la ayuda de Dios se protege de los riesgos más peligrosos de la vida.',
                    question: '¿Qué paso práctico y espiritual te ayuda a mantener la calma cuando sientes enojo o frustración?'
                },
                {
                    num: 10,
                    title: 'Diferenciar entre Riesgos Constructivos y Destructivos',
                    summary: [
                        'Correr riesgos no significa buscar peligro sin sentido ni jugar con la salud o la moral. Carson traza una diferencia tajante entre los riesgos constructivos —aprender algo nuevo, emprender, servir, defender la verdad— y las conductas temerarias que destruyen el cuerpo, la mente o la reputación.',
                        'Antes de aceptar cualquier reto, conviene filtrar la decisión por principios claros: ¿edifica mi vida o la daña? ¿Honra a Dios y respeta a los demás? ¿Sus posibles beneficios justifican el esfuerzo y el costo?',
                        'Decir "no" con firmeza a vicios, imprudencias y atajos deshonestos es una forma elevadísima de valentía juvenil.'
                    ],
                    takeaways: [
                        'No todo lo arriesgado es valiente: la temeridad sin propósito solo destruye.',
                        'Los riesgos constructivos siempre buscan crecimiento, servicio o bienestar duradero.',
                        'La sabiduría bíblica ofrece un filtro seguro para decir "sí" a lo noble y "no" a lo dañino.'
                    ],
                    keyPoint: 'La verdadera valentía sabe distinguir entre un reto que construye futuro y una imprudencia que destruye sueños.',
                    question: '¿Qué filtros éticos y bíblicos utilizas antes de decir "sí" a una nueva oportunidad o invitación?'
                },
                {
                    num: 11,
                    title: 'La Importancia de los Mentores y el Trabajo en Equipo',
                    summary: [
                        'Ninguna gran hazaña se logra en completo aislamiento. Carson reconoce con gratitud la influencia decisiva de su madre, Sonya Carson —quien con firmeza y amor lo motivó a leer dos libros por semana y creer en su capacidad—, así como el valor de sus profesores y de los equipos multidisciplinarios en el hospital.',
                        'Rodearte de mentores sabios y trabajar en equipo reduce los puntos ciegos, aporta experiencia que aún no tienes y multiplica tu capacidad de superar obstáculos complejos.',
                        'En la iglesia y en el Club de Guías Mayores, aprender de líderes experimentados y apoyar a los más jóvenes crea una cadena virtuosa de crecimiento.'
                    ],
                    takeaways: [
                        'Pedir consejo a personas sabias no es señal de debilidad, sino de inteligencia práctica.',
                        'Un buen equipo compensa las debilidades individuales y potencia las fortalezas de todos.',
                        'Así como recibes mentoría hoy, prepárate para ser mentor positivo de otros mañana.'
                    ],
                    keyPoint: 'Los grandes retos se conquistan mejor con buenos mentores, humildad para escuchar y trabajo en equipo.',
                    question: '¿A qué mentor o líder de confianza puedes pedirle consejo sobre tus metas de este año?'
                },
                {
                    num: 12,
                    title: 'Valentía Moral en la Vida Pública y Profesional',
                    summary: [
                        'Mantener la integridad, la honestidad y la fe cristiana en universidades, empresas o entornos competitivos suele exigir un valor silencioso pero firme. A veces decir la verdad, negarse a hacer trampa o defender valores bíblicos puede parecer costoso a corto plazo.',
                        'Carson muestra que comprometer tus principios para ganar ventaja momentánea destruye tu paz interior y tu credibilidad. En cambio, la coherencia entre lo que crees y lo que haces genera respeto duradero y abre puertas que la deshonestidad jamás podría sostener.',
                        'Ser fiel en lo poco te prepara para recibir responsabilidades mayores con la conciencia limpia ante Dios y ante las personas.'
                    ],
                    takeaways: [
                        'La integridad no se negocia ni siquiera cuando parece inconveniente en el momento.',
                        'Defender tus convicciones con respeto y excelencia profesional da un testimonio poderoso.',
                        'La confianza que otros depositan en ti se construye con años de coherencia diaria.'
                    ],
                    keyPoint: 'La valentía moral consiste en hacer lo correcto incluso cuando nadie te observa o cuando resulta incómodo.',
                    question: '¿Qué significa para ti vivir con excelencia en el estudio o trabajo sin comprometer tus principios adventistas?'
                },
                {
                    num: 13,
                    title: 'Fe en Dios Frente a lo Imposible',
                    summary: [
                        'Aun con la mejor tecnología médica y el equipo más preparado, Carson reconoce que existen momentos en los que la capacidad humana llega a su límite. Por eso hacía de la oración su hábito constante antes de cada operación, pidiendo sabiduría, pulso firme y compasión.',
                        'La fe en Dios no sustituye el estudio ni la responsabilidad personal; al contrario, trabaja junto con ellos. Cuando has hecho todo lo que está en tus manos con diligencia y entregas el resultado al Señor, la ansiedad cede su lugar a una paz profunda.',
                        'Confiar en que Dios camina contigo convierte los "gigantes" intimidantes en oportunidades para ver Su fidelidad en acción.'
                    ],
                    takeaways: [
                        'Orar y prepararse van siempre de la mano: trabaja con diligencia y confía plenamente en Dios.',
                        'La fe no elimina los desafíos, pero te da serenidad y fortaleza en medio de ellos.',
                        'Recordar las respuestas de Dios en el pasado te da valor para los retos del presente.'
                    ],
                    keyPoint: 'Cuando haces lo mejor a tu alcance y confías el resultado en manos de Dios, el miedo pierde su dominio sobre ti.',
                    question: '¿Cómo cambia tu actitud ante un problema difícil cuando dedicas tiempo a orar antes de actuar?'
                },
                {
                    num: 14,
                    title: 'Atrévete a Vivir con Propósito',
                    summary: [
                        'En su cierre inspirador, el Dr. Carson invita al lector a rechazar la mediocridad cómoda y a descubrir el propósito elevado para el cual Dios lo creó. Cada persona recibió dones únicos que solo florecen cuando se ponen en acción al servicio de los demás.',
                        'Al final de la vida, nadie se arrepiente de haber amado con generosidad, de haber servido a su comunidad o de haber dado pasos valientes de fe; las mayores lamentaciones suelen venir de lo que nunca nos atrevimos a intentar por miedo.',
                        'Como Guía Mayor, atreverte a correr riesgos sabios significa decirle "sí" a Dios hoy, desarrollar tus talentos con disciplina y convertir tu vida en una bendición para tu iglesia y tu ciudad.'
                    ],
                    takeaways: [
                        'El verdadero éxito se mide por cuánto sirves y bendices a otros, no por cuánto evitaste el riesgo.',
                        'Los talentos que Dios te dio crecen únicamente cuando los pones en movimiento.',
                        'Hoy es el mejor día para dar un paso concreto, preparado y valiente hacia tu propósito.'
                    ],
                    keyPoint: 'Atrévete a salir de la zona de confort, confiar en Dios y usar tus dones para dejar una huella eterna.',
                    question: '¿Cuál es el primer paso valiente y concreto que darás esta semana para vivir con mayor propósito?'
                }
            ]
        }
    };

    const HISTORIA_PDF_URL = 'https://pub-5ad02146ce66485a88aad0fa2fd1e620.r2.dev/guias-mayores/Historia-Denominacional-Nuestra-Herencia-MJA.pdf';

    const HISTORIA_VIDEOS = [
        { num: 1, id: '4AxmB00zwMo', title: 'Audiolibro · Cap. 1: La Iglesia de Dios a través de las edades', channel: 'Johnson Studio · #NuestraHerencia (Voz humana)' },
        { num: 2, id: 'NeeGvPSvLbk', title: 'Audiolibro · El Gran Movimiento Adventista (Parte I)', channel: 'Biblia y Motivación Cristiana · Voz humana' },
        { num: 3, id: 'sOcmokACtM8', title: 'Audiolibro · El Gran Movimiento Adventista (Parte II)', channel: 'Biblia y Motivación Cristiana · Voz humana' },
        { num: 4, id: 'RMzwzVI3KLM', title: 'Video · El Conflicto de los Siglos (Nuestra Herencia)', channel: 'Alberto Solís Lumbí · Conquistadores' },
        { num: 5, id: '8KYur-grxMg', title: 'Video · El Clamor de Medianoche 1844 (Nuestra Herencia)', channel: 'Alberto Solís Lumbí · Conquistadores' },
        { num: 6, id: 'ubOOsmM0Gh8', title: 'Video · Surgimiento y Organización de la IASD', channel: 'JA Instructor · Conquistadores' },
        { num: 7, id: 'EIV7ClCuklA', title: 'Video · Esparcimiento del Mensaje Adventista', channel: 'Alberto Solís Lumbí · Conquistadores' },
        { num: 8, id: 'S-NLib0c7oU', title: 'Video · Vida e Influencia de Elena G. de White', channel: 'Alberto Solís Lumbí · Conquistadores' },
        { num: 9, id: '3tL1-UzgTqo', title: 'Video · ¿Qué está haciendo Jesús ahora? (Santuario)', channel: 'Alberto Solís Lumbí · Conquistadores' }
    ];

    const STATE = {
        activeBookId: 'historia',
        chapterIdx: 0,
        videoIdx: 0,
        usePdfJs: /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')
    };

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function stopSpeech() {
        STATE.speaking = false;
        if ('speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) { }
        }
        updateTtsBtn();
    }

    function updateTtsBtn() {
        const btn = document.getElementById('gmEbTtsPlayBtn');
        if (!btn) return;
        btn.innerHTML = STATE.speaking
            ? '<i class="fas fa-stop"></i> Detener audio'
            : '<i class="fas fa-volume-up"></i> Escuchar capítulo';
    }

    function speakCurrentChapter() {
        if (!('speechSynthesis' in window)) {
            alert('Tu navegador no soporta lectura en voz alta.');
            return;
        }
        if (STATE.speaking) {
            stopSpeech();
            return;
        }
        const book = BOOKS_DATA[STATE.activeBookId];
        if (!book) return;
        const ch = book.chapters[STATE.chapterIdx];
        if (!ch) return;

        window.speechSynthesis.cancel();
        const bodyText = Array.isArray(ch.summary) ? ch.summary.join(' ') : String(ch.summary || '');
        const text = `Capítulo ${ch.num}. ${ch.title}. ${bodyText} Idea clave: ${ch.keyPoint}`;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'es-ES';
        utter.rate = STATE.ttsRate;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const esVoice = voices.find(v => /^es/i.test(v.lang));
        if (esVoice) utter.voice = esVoice;

        utter.onend = () => { STATE.speaking = false; updateTtsBtn(); };
        utter.onerror = () => { STATE.speaking = false; updateTtsBtn(); };

        STATE.speaking = true;
        updateTtsBtn();
        window.speechSynthesis.speak(utter);
    }

    function renderReaderModal() {
        const book = BOOKS_DATA[STATE.activeBookId];
        if (!book) return;
        const ch = book.chapters[STATE.chapterIdx] || book.chapters[0];

        const titleEl = document.getElementById('gmEbModalTitle');
        const subEl = document.getElementById('gmEbModalSub');
        const sidebarEl = document.getElementById('gmEbSidebar');
        const mobileSel = document.getElementById('gmEbMobileChapterSelect');
        const readerEl = document.getElementById('gmEbReader');

        if (titleEl) titleEl.textContent = book.titulo;
        if (subEl) subEl.textContent = book.autor;

        if (mobileSel) {
            mobileSel.innerHTML = book.chapters.map((c, idx) =>
                `<option value="${idx}" ${idx === STATE.chapterIdx ? 'selected' : ''}>Cap. ${c.num}: ${esc(c.title)}</option>`
            ).join('');
        }

        if (sidebarEl) {
            sidebarEl.innerHTML = book.chapters.map((c, idx) => `
                <button type="button" class="gm-eb-ch-item ${idx === STATE.chapterIdx ? 'active' : ''}" data-eb-ch="${idx}">
                    <span class="gm-eb-ch-num">${c.num}</span>
                    <span>${esc(c.title)}</span>
                </button>
            `).join('');

            sidebarEl.querySelectorAll('[data-eb-ch]').forEach(btn => {
                btn.addEventListener('click', () => {
                    stopSpeech();
                    STATE.chapterIdx = parseInt(btn.getAttribute('data-eb-ch'), 10) || 0;
                    renderReaderModal();
                });
            });
        }

        if (readerEl) {
            const audioBarHtml = book.hasAudio ? `
                <div class="gm-eb-audio-bar">
                    <div class="gm-eb-audio-btns">
                        <button type="button" id="gmEbTtsPlayBtn" class="gm-eb-tts-btn primary">
                            <i class="fas fa-volume-up"></i> Escuchar capítulo
                        </button>
                        <button type="button" class="gm-eb-tts-btn ${STATE.ttsRate === 1 ? 'active' : ''}" data-eb-rate="1">1x</button>
                        <button type="button" class="gm-eb-tts-btn ${STATE.ttsRate === 1.25 ? 'active' : ''}" data-eb-rate="1.25">1.25x</button>
                        <button type="button" class="gm-eb-tts-btn ${STATE.ttsRate === 1.5 ? 'active' : ''}" data-eb-rate="1.5">1.5x</button>
                    </div>
                    <span style="font-size:0.75rem; color:#64748b;"><i class="fas fa-headphones"></i> Audio guiado del capítulo</span>
                </div>
            ` : '';

            const paragraphs = Array.isArray(ch.summary) ? ch.summary.slice() : [ch.summary];
            if (book.id === 'dilo') {
                paragraphs.push(`En el contexto del Club de Guías Mayores, este capítulo ("${ch.title}") invita a conectar la historia pionera con nuestra fidelidad actual: así como aquellos hombres y mujeres estudiaron la Biblia con humildad, oraron frente a la incertidumbre y sacrificaron su comodidad por amor a Cristo, hoy somos llamados a vivir con la misma convicción, unidad y pasión misionera en nuestra iglesia local y comunidad.`);
            } else if (book.id === 'riesgo') {
                paragraphs.push(`Aplicación práctica para Guías Mayores: al llevar los principios de "${ch.title}" a tu semana, recuerda combinar siempre tres pilares: oración sincera antes de decidir, preparación diligente para reducir errores evitables y servicio desinteresado hacia los demás. De esa manera cada paso valiente que des reflejará madurez, sabiduría y confianza plena en la dirección de Dios.`);
            } else if (book.id === 'historia') {
                paragraphs.push(`Para tu preparación de investidura en Historia Denominacional, repasa los personajes, fechas y principios espirituales de este capítulo ("${ch.title}") recordando que detrás de cada acontecimiento histórico estuvo la providencia fiel de Dios guiando a Su iglesia hacia el cumplimiento de la gran comisión.`);
            }
            const paragraphsHtml = `<div class="gm-eb-paragraphs">${paragraphs.map(p => `<p class="gm-eb-reader-summary">${esc(p)}</p>`).join('')}</div>`;
            const takeawaysHtml = Array.isArray(ch.takeaways) && ch.takeaways.length > 0 ? `
                <div class="gm-eb-takeaways">
                    <strong><i class="fas fa-check-double" style="color:#16a34a;"></i> Puntos Clave para Recordar</strong>
                    <ul>
                        ${ch.takeaways.map(t => `<li>${esc(t)}</li>`).join('')}
                    </ul>
                </div>
            ` : '';

            readerEl.innerHTML = `
                <div class="gm-eb-reader-hero">
                    <img src="${esc(book.cover)}" alt="${esc(book.titulo)}" loading="lazy" />
                    <div class="gm-eb-reader-hero-scrim">
                        <span class="gm-eb-reader-kicker">Capítulo ${ch.num} de ${book.chapters.length}</span>
                        <h4>${esc(ch.title)}</h4>
                    </div>
                </div>
                ${audioBarHtml}
                ${paragraphsHtml}
                ${takeawaysHtml}
                <div class="gm-eb-keybox">
                    <strong><i class="fas fa-star" style="color:#c99d3b;"></i> Idea Clave del Capítulo</strong>
                    <p>${esc(ch.keyPoint)}</p>
                </div>
                <div class="gm-eb-keybox" style="border-left-color:#0d6699;">
                    <strong><i class="fas fa-question-circle" style="color:#0d6699;"></i> Pregunta de Reflexión · Guías Mayores</strong>
                    <p>${esc(ch.question)}</p>
                </div>
                <div class="gm-eb-legal-footer">
                    <span><i class="fas fa-shield-alt" style="color:#16a34a;"></i> ${esc(book.legalNote)}</span>
                </div>
                <div class="gm-eb-reader-nav">
                    <button type="button" id="gmEbPrevCh" class="gm-eb-nav-btn" ${STATE.chapterIdx === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                        <i class="fas fa-chevron-left"></i> Anterior
                    </button>
                    <span style="font-size:0.8rem; font-weight:700; color:#64748b;">${ch.num} / ${book.chapters.length}</span>
                    <button type="button" id="gmEbNextCh" class="gm-eb-nav-btn primary" ${STATE.chapterIdx >= book.chapters.length - 1 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                        Siguiente <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;

            readerEl.scrollTop = 0;

            const playBtn = document.getElementById('gmEbTtsPlayBtn');
            if (playBtn) playBtn.addEventListener('click', speakCurrentChapter);

            readerEl.querySelectorAll('[data-eb-rate]').forEach(b => {
                b.addEventListener('click', () => {
                    STATE.ttsRate = parseFloat(b.getAttribute('data-eb-rate')) || 1;
                    if (STATE.speaking) {
                        stopSpeech();
                        speakCurrentChapter();
                    } else {
                        renderReaderModal();
                    }
                });
            });

            const prevBtn = document.getElementById('gmEbPrevCh');
            const nextBtn = document.getElementById('gmEbNextCh');
            if (prevBtn && STATE.chapterIdx > 0) {
                prevBtn.addEventListener('click', () => {
                    stopSpeech();
                    STATE.chapterIdx--;
                    renderReaderModal();
                });
            }
            if (nextBtn && STATE.chapterIdx < book.chapters.length - 1) {
                nextBtn.addEventListener('click', () => {
                    stopSpeech();
                    STATE.chapterIdx++;
                    renderReaderModal();
                });
            }
        }
    }

    function openReaderModal(bookId, startAudio) {
        if (!BOOKS_DATA[bookId]) return;
        stopSpeech();
        STATE.activeBookId = bookId;
        STATE.chapterIdx = 0;
        const modal = document.getElementById('gmEbReaderModal');
        if (!modal) return;
        if (modal.parentElement !== document.body) document.body.appendChild(modal);
        renderReaderModal();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (startAudio && BOOKS_DATA[bookId].hasAudio) {
            setTimeout(() => speakCurrentChapter(), 150);
        }
    }

    function closeReaderModal() {
        stopSpeech();
        const modal = document.getElementById('gmEbReaderModal');
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function renderVideoModal() {
        const v = HISTORIA_VIDEOS[STATE.videoIdx] || HISTORIA_VIDEOS[0];
        const sidebarEl = document.getElementById('gmEbYtSidebar');
        const mobileSel = document.getElementById('gmEbMobileVideoSelect');
        const stageEl = document.getElementById('gmEbYtReader');

        if (mobileSel) {
            mobileSel.innerHTML = HISTORIA_VIDEOS.map((item, idx) =>
                `<option value="${idx}" ${idx === STATE.videoIdx ? 'selected' : ''}>Video ${item.num}: ${esc(item.title)}</option>`
            ).join('');
        }

        if (sidebarEl) {
            sidebarEl.innerHTML = HISTORIA_VIDEOS.map((item, idx) => `
                <button type="button" class="gm-eb-ch-item ${idx === STATE.videoIdx ? 'active' : ''}" data-eb-vid="${idx}">
                    <span class="gm-eb-ch-num">${item.num}</span>
                    <span>${esc(item.title)}</span>
                </button>
            `).join('');

            sidebarEl.querySelectorAll('[data-eb-vid]').forEach(btn => {
                btn.addEventListener('click', () => {
                    STATE.videoIdx = parseInt(btn.getAttribute('data-eb-vid'), 10) || 0;
                    renderVideoModal();
                });
            });
        }

        if (stageEl) {
            stageEl.innerHTML = `
                <div class="gm-eb-yt-stage">
                    <iframe src="https://www.youtube.com/embed/${v.id}?playsinline=1&rel=0"
                        title="${esc(v.title)}"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowfullscreen></iframe>
                </div>
                <div>
                    <span class="gm-eb-reader-kicker">Video ${v.num} de ${HISTORIA_VIDEOS.length} · YouTube Oficial</span>
                    <h4>${esc(v.title)}</h4>
                    <p style="font-size:0.84rem; color:#64748b; margin-top:0.25rem;">
                        <i class="fab fa-youtube" style="color:#dc2626;"></i> ${esc(v.channel)} ·
                        <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer" style="color:#0d6699; font-weight:700;">
                            Abrir en YouTube <i class="fas fa-external-link-alt"></i>
                        </a>
                    </p>
                </div>
                <div class="gm-eb-reader-nav">
                    <button type="button" id="gmEbYtPrev" class="gm-eb-nav-btn" ${STATE.videoIdx === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                        <i class="fas fa-chevron-left"></i> Video anterior
                    </button>
                    <span style="font-size:0.8rem; font-weight:700; color:#64748b;">${v.num} / ${HISTORIA_VIDEOS.length}</span>
                    <button type="button" id="gmEbYtNext" class="gm-eb-nav-btn primary" ${STATE.videoIdx >= HISTORIA_VIDEOS.length - 1 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                        Siguiente video <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;

            const prevBtn = document.getElementById('gmEbYtPrev');
            const nextBtn = document.getElementById('gmEbYtNext');
            if (prevBtn && STATE.videoIdx > 0) {
                prevBtn.addEventListener('click', () => { STATE.videoIdx--; renderVideoModal(); });
            }
            if (nextBtn && STATE.videoIdx < HISTORIA_VIDEOS.length - 1) {
                nextBtn.addEventListener('click', () => { STATE.videoIdx++; renderVideoModal(); });
            }
        }
    }

    function loadHistoriaPdfFrame() {
        const iframe = document.getElementById('gmEbPdfIframe');
        if (!iframe) return;
        iframe.src = STATE.usePdfJs
            ? `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(HISTORIA_PDF_URL)}#zoom=page-width`
            : `${HISTORIA_PDF_URL}#toolbar=1&navpanes=0&zoom=page-width`;
    }

    function openPdfModal() {
        const modal = document.getElementById('gmEbPdfModal');
        if (!modal) return;
        if (modal.parentElement !== document.body) document.body.appendChild(modal);
        loadHistoriaPdfFrame();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closePdfModal() {
        const modal = document.getElementById('gmEbPdfModal');
        if (!modal) return;
        modal.classList.remove('is-fullscreen');
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        const iframe = document.getElementById('gmEbPdfIframe');
        if (iframe) iframe.src = 'about:blank';
        document.body.style.overflow = '';
    }

    function openVideoModal(startIdx) {
        STATE.videoIdx = typeof startIdx === 'number' ? startIdx : 0;
        const modal = document.getElementById('gmEbVideoModal');
        if (!modal) return;
        if (modal.parentElement !== document.body) document.body.appendChild(modal);
        renderVideoModal();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeVideoModal() {
        const modal = document.getElementById('gmEbVideoModal');
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        const stageEl = document.getElementById('gmEbYtReader');
        if (stageEl) stageEl.innerHTML = '';
        document.body.style.overflow = '';
    }

    function mountExtraBooks() {
        const mount = document.getElementById('guiasLibrosAdicionales');
        if (!mount) return;

        mount.innerHTML = `
            <div class="gm-eb-header">
                <div>
                    <span class="gm-eb-kicker"><i class="fas fa-books"></i> Biblioteca de Estudio · Guías Mayores</span>
                    <h3 class="gm-eb-title">Libros Complementarios del Club</h3>
                    <p class="gm-eb-sub">Materiales organizados por capítulos para preparar tu investidura de Guías Mayores con total respeto a los derechos de autor.</p>
                </div>
                <span class="gm-eb-legal-pill"><i class="fas fa-shield-alt"></i> 100% Legal · Sin enlaces piratas</span>
            </div>

            <div class="gm-eb-grid">
                <!-- 1. Historia Denominacional (Nuestra Herencia) -->
                <article class="gm-eb-card">
                    <div class="gm-eb-card-cover">
                        <img src="img/guias-libros/historia-denominacional.jpg" alt="Ilustración original Historia Denominacional" loading="lazy" />
                        <div class="gm-eb-card-cover-scrim"></div>
                        <span class="gm-eb-tag gm-eb-tag-church gm-eb-card-cover-badge"><i class="fas fa-check-circle"></i> Currículo Oficial IASD</span>
                    </div>
                    <div class="gm-eb-card-top">
                        <div class="gm-eb-icon"><i class="fas fa-landmark"></i></div>
                        <div>
                            <h4>Historia Denominacional</h4>
                            <p class="gm-eb-author">Nuestra Herencia · Ministerio Juvenil (13 Capítulos)</p>
                        </div>
                    </div>
                    <div class="gm-eb-card-body">
                        <p class="gm-eb-desc">Recorre la historia del pueblo adventista desde la iglesia apostólica, 1844 y la organización de 1863 hasta la División Interamericana y la misión actual.</p>
                        <div class="gm-eb-modes">
                            <span class="gm-eb-mode-chip"><i class="fas fa-file-pdf"></i> Libro PDF Oficial</span>
                            <span class="gm-eb-mode-chip"><i class="fas fa-headphones"></i> Audiolibro Voz Humana</span>
                            <span class="gm-eb-mode-chip"><i class="fab fa-youtube"></i> 9 Videos/Audios YouTube</span>
                        </div>
                        <div class="gm-eb-legal-note">
                            Manual oficial del Ministerio Juvenil Adventista (alojado en R2 sin pesar en la página), con audiolibro en voz humana y serie de videos en YouTube.
                        </div>
                        <div class="gm-eb-actions">
                            <button type="button" class="gm-eb-btn gm-eb-btn-gold" id="gmEbBtnPdfHistoria">
                                <i class="fas fa-file-pdf"></i> Leer Libro Oficial Completo (PDF)
                            </button>
                            <button type="button" class="gm-eb-btn gm-eb-btn-outline" id="gmEbBtnAudioHistoria">
                                <i class="fas fa-headphones-alt"></i> Escuchar Audiolibro (Voz Humana)
                            </button>
                            <button type="button" class="gm-eb-btn gm-eb-btn-yt" id="gmEbBtnVideosHistoria">
                                <i class="fab fa-youtube"></i> Ver Serie en Video (9 Capítulos)
                            </button>
                            <button type="button" class="gm-eb-btn gm-eb-btn-outline" data-eb-open="historia">
                                <i class="fas fa-list-ol"></i> Repasar Guía Rápida (13 Capítulos)
                            </button>
                        </div>
                    </div>
                </article>

                <!-- 2. Dilo al Mundo -->
                <article class="gm-eb-card">
                    <div class="gm-eb-card-cover">
                        <img src="img/guias-libros/dilo-al-mundo.jpg" alt="Ilustración original Dilo al Mundo" loading="lazy" />
                        <div class="gm-eb-card-cover-scrim"></div>
                        <span class="gm-eb-tag gm-eb-tag-study gm-eb-card-cover-badge"><i class="fas fa-pen-nib"></i> Resúmenes Propios</span>
                    </div>
                    <div class="gm-eb-card-top">
                        <div class="gm-eb-icon"><i class="fas fa-globe-americas"></i></div>
                        <div>
                            <h4>Dilo al Mundo</h4>
                            <p class="gm-eb-author">C. Mervyn Maxwell · 16 Capítulos Ampliados</p>
                        </div>
                    </div>
                    <div class="gm-eb-card-body">
                        <p class="gm-eb-desc">La apasionante historia de los pioneros adventistas, el mensaje del santuario, el sábado, la reforma pro salud y el llamado a predicar a todo el mundo.</p>
                        <div class="gm-eb-modes">
                            <span class="gm-eb-mode-chip"><i class="fas fa-list-ol"></i> 16 Resúmenes</span>
                            <span class="gm-eb-mode-chip"><i class="fas fa-question-circle"></i> Preguntas de Club</span>
                        </div>
                        <div class="gm-eb-legal-note">
                            Obra con derechos de autor (Pacific Press / IADPA / ACES). Aquí ofrecemos resúmenes educativos propios capítulo por capítulo.
                        </div>
                        <div class="gm-eb-actions">
                            <button type="button" class="gm-eb-btn gm-eb-btn-gold" data-eb-open="dilo">
                                <i class="fas fa-book-reader"></i> Leer Resúmenes por Capítulo
                            </button>
                        </div>
                    </div>
                </article>

                <!-- 3. Corre el Riesgo -->
                <article class="gm-eb-card">
                    <div class="gm-eb-card-cover">
                        <img src="img/guias-libros/corre-el-riesgo.jpg" alt="Ilustración original Corre el Riesgo" loading="lazy" />
                        <div class="gm-eb-card-cover-scrim"></div>
                        <span class="gm-eb-tag gm-eb-tag-study gm-eb-card-cover-badge"><i class="fas fa-pen-nib"></i> Resúmenes Propios</span>
                    </div>
                    <div class="gm-eb-card-top">
                        <div class="gm-eb-icon"><i class="fas fa-mountain"></i></div>
                        <div>
                            <h4>Corre el Riesgo</h4>
                            <p class="gm-eb-author">Dr. Ben Carson · 14 Capítulos Ampliados</p>
                        </div>
                    </div>
                    <div class="gm-eb-card-body">
                        <p class="gm-eb-desc">Aprende a superar el miedo que paraliza, usar la fórmula B/P para tomar decisiones sabias y vivir con valentía, preparación y fe en Dios.</p>
                        <div class="gm-eb-modes">
                            <span class="gm-eb-mode-chip"><i class="fas fa-list-ol"></i> 14 Resúmenes</span>
                            <span class="gm-eb-mode-chip"><i class="fas fa-question-circle"></i> Preguntas de Club</span>
                        </div>
                        <div class="gm-eb-legal-note">
                            Obra comercial protegida (Editorial Vida / Zondervan). Ofrecemos únicamente resúmenes educativos propios capítulo por capítulo.
                        </div>
                        <div class="gm-eb-actions">
                            <button type="button" class="gm-eb-btn gm-eb-btn-gold" data-eb-open="riesgo">
                                <i class="fas fa-book-reader"></i> Leer Resúmenes por Capítulo
                            </button>
                        </div>
                    </div>
                </article>
            </div>

            <!-- Modal Lector por Capítulos (+ Audio para Historia Denominacional) -->
            <div id="gmEbReaderModal" class="gm-eb-modal" aria-hidden="true" role="dialog" aria-label="Lector de estudio Guías Mayores">
                <div class="gm-eb-dialog">
                    <div class="gm-eb-modal-head">
                        <div class="gm-eb-modal-title-wrap">
                            <span id="gmEbModalSub">Guías Mayores · IASD Belén</span>
                            <h3 id="gmEbModalTitle">Libro de Estudio</h3>
                        </div>
                        <button type="button" id="gmEbCloseReader" class="gm-eb-modal-close">
                            <i class="fas fa-times"></i> Cerrar
                        </button>
                    </div>
                    <div class="gm-eb-mobile-select-wrap">
                        <label for="gmEbMobileChapterSelect"><i class="fas fa-list-ol"></i> Capítulo:</label>
                        <select id="gmEbMobileChapterSelect" class="gm-eb-mobile-select" aria-label="Seleccionar capítulo"></select>
                    </div>
                    <div class="gm-eb-modal-body">
                        <aside id="gmEbSidebar" class="gm-eb-sidebar" aria-label="Lista de capítulos"></aside>
                        <div id="gmEbReader" class="gm-eb-reader"></div>
                    </div>
                </div>
            </div>

            <!-- Modal Visor PDF Oficial: Historia Denominacional (Nuestra Herencia) -->
            <div id="gmEbPdfModal" class="gm-eb-modal" aria-hidden="true" role="dialog" aria-label="Libro Oficial Historia Denominacional PDF">
                <div class="gm-eb-dialog">
                    <div class="gm-eb-modal-head">
                        <div class="gm-eb-modal-title-wrap">
                            <span>Manual Oficial MJA · Libro Completo PDF</span>
                            <h3>Historia Denominacional (Nuestra Herencia)</h3>
                        </div>
                        <div class="gm-eb-pdf-tools">
                            <button type="button" id="gmEbPdfFsBtn" class="gm-eb-pdf-btn" title="Pantalla grande">
                                <i class="fas fa-expand"></i> Pantalla grande
                            </button>
                            <button type="button" id="gmEbPdfAltBtn" class="gm-eb-pdf-btn" title="Alternar visor si no carga en tu celular">
                                <i class="fas fa-sync-alt"></i> Visor alternativo
                            </button>
                            <a href="${HISTORIA_PDF_URL}" target="_blank" rel="noopener noreferrer" class="gm-eb-pdf-btn gm-eb-pdf-btn-gold">
                                <i class="fas fa-download"></i> Descargar
                            </a>
                            <button type="button" id="gmEbClosePdf" class="gm-eb-modal-close">
                                <i class="fas fa-times"></i> Cerrar
                            </button>
                        </div>
                    </div>
                    <div class="gm-eb-pdf-frame-wrap">
                        <iframe id="gmEbPdfIframe" title="Libro oficial Historia Denominacional Nuestra Herencia"></iframe>
                    </div>
                </div>
            </div>

            <!-- Modal Videos y Audiolibro en Voz Humana de Historia Denominacional -->
            <div id="gmEbVideoModal" class="gm-eb-modal" aria-hidden="true" role="dialog" aria-label="Videos y Audiolibro Historia Denominacional">
                <div class="gm-eb-dialog">
                    <div class="gm-eb-modal-head">
                        <div class="gm-eb-modal-title-wrap">
                            <span>YouTube Oficial · 9 Audios y Videos en Voz Humana</span>
                            <h3>Historia Denominacional (Nuestra Herencia)</h3>
                        </div>
                        <div class="gm-eb-pdf-tools">
                            <button type="button" id="gmEbYtFsBtn" class="gm-eb-pdf-btn" title="Pantalla grande">
                                <i class="fas fa-expand"></i> Pantalla grande
                            </button>
                            <button type="button" id="gmEbCloseVideo" class="gm-eb-modal-close">
                                <i class="fas fa-times"></i> Cerrar
                            </button>
                        </div>
                    </div>
                    <div class="gm-eb-mobile-select-wrap">
                        <label for="gmEbMobileVideoSelect"><i class="fab fa-youtube" style="color:#dc2626;"></i> Video:</label>
                        <select id="gmEbMobileVideoSelect" class="gm-eb-mobile-select" aria-label="Seleccionar video"></select>
                    </div>
                    <div class="gm-eb-modal-body">
                        <aside id="gmEbYtSidebar" class="gm-eb-sidebar" aria-label="Lista de videos"></aside>
                        <div id="gmEbYtReader" class="gm-eb-reader"></div>
                    </div>
                </div>
            </div>
        `;

        mount.querySelectorAll('[data-eb-open]').forEach(btn => {
            btn.addEventListener('click', () => openReaderModal(btn.getAttribute('data-eb-open'), false));
        });
        mount.querySelectorAll('[data-eb-audio]').forEach(btn => {
            btn.addEventListener('click', () => openReaderModal(btn.getAttribute('data-eb-audio'), true));
        });
        const btnPdf = document.getElementById('gmEbBtnPdfHistoria');
        const btnAud = document.getElementById('gmEbBtnAudioHistoria');
        const btnVid = document.getElementById('gmEbBtnVideosHistoria');
        if (btnPdf) btnPdf.addEventListener('click', openPdfModal);
        if (btnAud) btnAud.addEventListener('click', () => openVideoModal(0));
        if (btnVid) btnVid.addEventListener('click', () => openVideoModal(3));

        const closePdf = document.getElementById('gmEbClosePdf');
        const pdfModal = document.getElementById('gmEbPdfModal');
        const pdfAltBtn = document.getElementById('gmEbPdfAltBtn');
        const pdfFsBtn = document.getElementById('gmEbPdfFsBtn');
        const ytFsBtn = document.getElementById('gmEbYtFsBtn');

        if (closePdf) closePdf.addEventListener('click', closePdfModal);
        if (pdfModal) pdfModal.addEventListener('click', (e) => { if (e.target === pdfModal) closePdfModal(); });
        if (pdfAltBtn) pdfAltBtn.addEventListener('click', () => { STATE.usePdfJs = !STATE.usePdfJs; loadHistoriaPdfFrame(); });
        if (pdfFsBtn && pdfModal) pdfFsBtn.addEventListener('click', () => { pdfModal.classList.toggle('is-fullscreen'); });
        if (ytFsBtn) {
            ytFsBtn.addEventListener('click', () => {
                const vm = document.getElementById('gmEbVideoModal');
                if (vm) vm.classList.toggle('is-fullscreen');
            });
        }

        const closeReader = document.getElementById('gmEbCloseReader');
        const closeVideo = document.getElementById('gmEbCloseVideo');
        const readerModal = document.getElementById('gmEbReaderModal');
        const videoModal = document.getElementById('gmEbVideoModal');
        const mobChSel = document.getElementById('gmEbMobileChapterSelect');
        const mobVidSel = document.getElementById('gmEbMobileVideoSelect');

        if (mobChSel) {
            mobChSel.addEventListener('change', () => {
                stopSpeech();
                STATE.chapterIdx = parseInt(mobChSel.value, 10) || 0;
                renderReaderModal();
            });
        }
        if (mobVidSel) {
            mobVidSel.addEventListener('change', () => {
                STATE.videoIdx = parseInt(mobVidSel.value, 10) || 0;
                renderVideoModal();
            });
        }

        if (closeReader) closeReader.addEventListener('click', closeReaderModal);
        if (closeVideo) closeVideo.addEventListener('click', closeVideoModal);
        if (readerModal) readerModal.addEventListener('click', (e) => { if (e.target === readerModal) closeReaderModal(); });
        if (videoModal) videoModal.addEventListener('click', (e) => { if (e.target === videoModal) closeVideoModal(); });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (readerModal && readerModal.classList.contains('open')) closeReaderModal();
                if (videoModal && videoModal.classList.contains('open')) closeVideoModal();
                if (pdfModal && pdfModal.classList.contains('open')) closePdfModal();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', mountExtraBooks);
})();

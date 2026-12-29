/* Portada de la Biblioteca (ordenador): contenido que cambia cada dos semanas.
   Hay 26 de cada bloque: un año entero sin repetir. Cada línea es una quincena, en orden. */
const RETOS_INICIO = Date.UTC(2026, 11, 28);   // lunes en que empieza la primera quincena

// [parte del cuerpo, consejo]
const CUERPO = [
  ['manos', 'El guante anticorte va en la mano que sujeta la pieza.'],
  ['espalda', 'Para levantar una caja, flexiona las rodillas y pega la carga al cuerpo.'],
  ['oidos', 'Los protectores auditivos se llevan puestos todo el tiempo que estés en la zona ruidosa.'],
  ['pies', 'Si ves el suelo mojado o con grasa, límpialo o señalízalo enseguida.'],
  ['mente', 'Si algo del trabajo te está superando, coméntalo pronto con tu responsable o con Prevención.'],
  ['manos', 'Un cuchillo bien afilado obliga a hacer menos fuerza. Si no corta, repásalo.'],
  ['espalda', 'Empuja la transpaleta en lugar de tirar de ella siempre que puedas.'],
  ['pies', 'Usa el calzado de seguridad bien abrochado y cámbialo si la suela está gastada.'],
  ['oidos', 'Comprueba que los tapones u orejeras ajustan bien antes de entrar en la zona de ruido.'],
  ['manos', 'El cuchillo que no usas, en su funda o soporte. Nunca suelto sobre la mesa.'],
  ['mente', 'Haz las pausas que te correspondan: descansar también previene errores.'],
  ['espalda', 'No gires el tronco cargando peso: mueve los pies.'],
  ['pies', 'No dejes cajas, palés ni mangueras en las zonas de paso.'],
  ['manos', 'Antes de limpiar o desatascar una máquina, párala y asegúrate de que no pueda arrancar.'],
  ['oidos', 'Si notas pitidos en los oídos al terminar, avisa a Prevención.'],
  ['espalda', 'Si la carga pesa mucho o es voluminosa, pide ayuda o usa un medio mecánico.'],
  ['mente', 'Preguntar una duda antes de empezar es parte de trabajar bien.'],
  ['manos', 'Nunca intentes coger al vuelo un cuchillo que se cae. Apártate.'],
  ['pies', 'En las escaleras, sube y baja sin correr y sujetándote a la barandilla.'],
  ['espalda', 'Alterna posturas y estira cuello, espalda y brazos en las pausas.'],
  ['oidos', 'Guarda tus protectores limpios y pide otros si están dañados.'],
  ['manos', 'No uses anillos ni pulseras cerca de máquinas con partes en movimiento.'],
  ['mente', 'Al terminar la jornada, desconecta: el descanso es parte de la prevención.'],
  ['pies', 'Mira por dónde pisas al entrar y salir de las cámaras: puede haber hielo.'],
  ['espalda', 'Coloca lo más pesado a la altura entre las rodillas y los hombros.'],
  ['manos', 'Corta siempre hacia fuera del cuerpo y sin cruzar la otra mano por delante.']
];
const PARTES = {   // nombre y fichas de cada parte
  manos: ['🖐️ Manos', ['cuchillos', 'cuter', 'herramientas-manuales', 'sierra-cinta', 'cortadora-fiambre', 'guillotina']],
  espalda: ['🧍 Espalda', ['almacenamiento', 'transpaleta', 'postura', 'ejercicios']],
  oidos: ['👂 Oídos', ['ruido', 'protectores-auditivos']],
  mente: ['🧠 Mente', ['psicosociales', 'carga-mental', 'tecnoestres-prevencion', 'ejercicios']],
  pies: ['🦶 Pies', ['orden-limpieza', 'escaleras-medidas', 'carretillas-accidentes']]
};

// [frase, ¿es verdad?, explicación]
const MITOS = [
  ['Un cuchillo sin filo es más seguro que uno afilado.', false, 'Con un cuchillo sin filo haces más fuerza y es más fácil que resbale.'],
  ['Un accidente sin baja también hay que comunicarlo.', true, 'Comunicarlo permite investigar la causa y evitar que se repita.'],
  ['Para apagar un fuego eléctrico se puede usar agua.', false, 'El agua conduce la electricidad. Usa un extintor apto, como el de CO₂, si es un conato y sabes usarlo.'],
  ['Mezclar lejía con otros productos limpia mejor.', false, 'Puede desprender gases tóxicos. No mezcles productos químicos.'],
  ['Los equipos de protección son el último recurso, después de eliminar o reducir el riesgo.', true, 'Primero se actúa sobre el origen y las protecciones colectivas; el EPI protege del riesgo que queda.'],
  ['Si llevas guante anticorte ya no te puedes cortar.', false, 'Reduce el riesgo, pero no lo elimina. Sigue cortando con cuidado.'],
  ['Para levantar peso hay que flexionar las rodillas y no la espalda.', true, 'Las piernas son más fuertes y así proteges la columna.'],
  ['Si conoces bien la máquina, puedes quitar la protección para ir más rápido.', false, 'Nunca se anulan ni se retiran las protecciones.'],
  ['Las salidas de emergencia pueden usarse un momento para dejar palés.', false, 'Tienen que estar libres siempre.'],
  ['Antes de usar un producto químico conviene leer su etiqueta y su ficha de seguridad.', true, 'Ahí están los peligros, la protección necesaria y qué hacer si hay contacto.'],
  ['Si te salpica un producto en los ojos, lo mejor es frotarlos.', false, 'Lávalos con agua abundante durante al menos 15 minutos y pide atención médica.'],
  ['Cualquiera puede conducir la carretilla si es un trayecto corto.', false, 'Solo personas formadas y autorizadas.'],
  ['Los casi accidentes avisan de un riesgo real.', true, 'Hoy ha sido un susto; la próxima vez puede haber lesión.'],
  ['Sobre una quemadura se puede poner pasta de dientes.', false, 'Enfríala con agua corriente y no apliques remedios caseros.'],
  ['Antes de reparar un equipo eléctrico hay que dejarlo sin tensión y asegurar que no se conecte.', true, 'Y ese trabajo lo hace personal autorizado.'],
  ['El ruido solo molesta, no hace daño.', false, 'La exposición continuada puede causar pérdida de audición que no se recupera.'],
  ['Se puede fumar en un descanso dentro del centro si no hay nadie cerca.', false, 'En los centros de trabajo no se puede fumar en espacios cerrados.'],
  ['Si alguien se electrocuta, lo primero es cortar la corriente antes de tocarlo.', true, 'Si lo tocas con corriente, puedes ser otra víctima. Llama al 112.'],
  ['En un incendio con humo conviene avanzar agachado.', true, 'El humo sube y cerca del suelo se respira y se ve mejor.'],
  ['En una evacuación se puede usar el ascensor si hay prisa.', false, 'Usa las escaleras y ve al punto de reunión.'],
  ['Las gafas de ver sirven como gafas de protección.', false, 'No están hechas para parar impactos ni salpicaduras.'],
  ['Puedes negarte a continuar un trabajo si hay un riesgo grave e inminente.', true, 'Lo recoge el artículo 21 de la Ley de Prevención. Avisa de inmediato a tu responsable.'],
  ['Trasvasar un producto a una botella de agua es seguro si te acuerdas de lo que es.', false, 'Otra persona puede confundirlo y beberlo. Usa envases adecuados y etiquetados.'],
  ['Subirse a una caja para alcanzar algo es aceptable si es poco rato.', false, 'Usa una escalera o un medio adecuado.'],
  ['La formación en prevención también se aplica cuando cambias de puesto o de equipo.', true, 'La Ley de Prevención exige formación adaptada al puesto y a sus cambios.'],
  ['En una hemorragia abundante hay que presionar sobre la herida.', true, 'Presiona con un paño limpio, no retires objetos clavados y llama al 112.']
];

// [código ISO 7010, significado, qué hacer]
const SENALES = [
  ['w011', 'Peligro: suelo resbaladizo', 'Camina despacio, sin correr, y avisa si hay un derrame.'],
  ['m009', 'Uso obligatorio de guantes de protección', 'Ponte los guantes adecuados antes de empezar la tarea.'],
  ['e007', 'Punto de reunión', 'En una evacuación, ve allí y espera a que te cuenten.'],
  ['f001', 'Extintor', 'Aprende dónde está el más cercano y no lo tapes.'],
  ['w012', 'Peligro: electricidad', 'No toques ni abras cuadros si no tienes autorización.'],
  ['m003', 'Uso obligatorio de protección auditiva', 'Colócate los tapones u orejeras antes de entrar.'],
  ['p003', 'Prohibido encender llamas abiertas', 'Ni mecheros ni cerillas ni fuentes de ignición.'],
  ['w014', 'Peligro: carretillas y vehículos de manutención', 'Mira antes de cruzar y usa los pasos de peatones.'],
  ['e010', 'Desfibrilador (DEA)', 'Ante una parada, llama al 112 y sigue las instrucciones del aparato.'],
  ['m008', 'Uso obligatorio de calzado de seguridad', 'No entres en la zona sin él.'],
  ['w022', 'Peligro: objetos punzantes', 'Cuidado al meter la mano; usa la protección que corresponda.'],
  ['f005', 'Pulsador de alarma de incendio', 'Si ves fuego, púlsalo y avisa.'],
  ['w010', 'Peligro: bajas temperaturas', 'Usa la ropa de abrigo y limita el tiempo dentro.'],
  ['m004', 'Uso obligatorio de protección ocular', 'Ponte las gafas antes de empezar.'],
  ['e001', 'Salida de emergencia', 'Sigue esa dirección y mantén el paso libre.'],
  ['w024', 'Peligro: aplastamiento de manos', 'No metas las manos entre partes móviles.'],
  ['p004', 'Prohibido el paso a peatones', 'Busca el recorrido señalizado para ir a pie.'],
  ['w017', 'Peligro: superficie caliente', 'No toques sin protección y deja que enfríe.'],
  ['e011', 'Lavaojos de emergencia', 'Si te salpica un producto, lava los ojos al menos 15 minutos.'],
  ['m014', 'Uso obligatorio de casco', 'Póntelo antes de entrar en la zona.'],
  ['w023', 'Peligro: sustancias corrosivas', 'Usa guantes y protección ocular; lee la ficha de seguridad.'],
  ['p002', 'Prohibido fumar', 'No fumes ni vapees en esa zona.'],
  ['w015', 'Peligro: cargas suspendidas', 'No te coloques ni pases por debajo.'],
  ['m011', 'Obligatorio lavarse las manos', 'Lávatelas antes de seguir trabajando.'],
  ['w007', 'Peligro: obstáculos a nivel del suelo', 'Mira dónde pisas y retira lo que se pueda.'],
  ['e012', 'Ducha de seguridad', 'Si te cae un producto encima, úsala y quítate la ropa contaminada.']
];

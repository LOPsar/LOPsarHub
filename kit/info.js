/* Todo lo que explica una app: etapa (e), para qué sirve paso a paso (u) y con qué apps comparte datos (c). También los roles y los colores de cinta de cada área. */
export const ETAPAS=[['prep','Preparar','Antes de rodar: guion, planos, gente y lugares.'],['rodar','Rodar','En el set: llamado, tomas, luz, sonido y tarjetas.'],['fin','Terminar','Montaje, color, entregas y estrenos.'],['neg','Cuentas','Cotizar, pagar, cobrar y firmar.']];
export const CINTA={'Producción':'#e9e4d4','Dirección':'#f2c12e','Cámara':'#e4573d','Iluminación':'#5b9bea','Sonido':'#5cbf7a','Arte':'#ea86b0','Actuación':'#f2924a','Postproducción':'#a68bea','Distribución':'#46bdb5','Extra':'#9a9fa8'};
export const AREA={'Producción':'Aquí nace el proyecto. Crea el rodaje una vez, con su gente, sus días y sus escenas, y el resto de las apps ya lo conoce.','Dirección':'Para imaginar cada plano, contarle al equipo lo que buscas y saber en el set qué ya quedó y qué falta.','Cámara':'Encuadre, foco y exposición antes de grabar, y el material a salvo después.','Iluminación':'Diseña la luz, calcula si la corriente aguanta y maneja los focos desde el teléfono.','Sonido':'Escucha el lugar antes de rodar y deja cada archivo bien anotado para el editor.','Arte':'Todo lo que se ve en cuadro: objetos, ropa, color y lugares, escena por escena.','Actuación':'Elegir a quién interpreta cada personaje y ayudarle a llegar con el texto aprendido.','Postproducción':'Del primer corte a la entrega: notas, subtítulos, color y formatos.','Distribución':'Que la obra llegue a festivales y a las redes, con sus fechas claras.','Extra':'Para la hora de comida.'};
export const INFO={
rodajes:{e:['prep','rodar'],u:['Crea el proyecto con su crew, elenco, días y escenas', 'Trae las escenas directo de Guionista', 'Reparte las escenas entre los días en el plan de rodaje', 'Compártelo con el equipo por correo'],c:['script','llamado','planos','casting']},
llamado:{e:['rodar'],u:['Arma la hoja del día con hora por persona', 'Consulta clima y sol del lugar', 'Envía el PDF o un WhatsApp a cada quien', 'Marca quién ya confirmó'],c:['rodajes','locaciones','sol']},
script:{e:['prep'],u:['Escribe el guion con formato profesional','Haz el desglose y el plan de rodaje','Calcula el presupuesto'],c:['rodajes','ensayo','planos']},
gear:{e:['prep','rodar'],u:['Lleva el inventario de tu equipo','Arma kits y registra préstamos','Revisa que salga y regrese completo'],c:['gaffer','cotizador']},
cotizador:{e:['neg'],u:['Elige qué vas a cotizar y ajusta los precios','Mira cuánto te queda de verdad por día','Envía el enlace: el cliente la acepta por WhatsApp','Al aprobarla se crean el rodaje y el cobro'],c:['rodajes','cobros','gear']},
gastos:{e:['rodar','neg'],u:['Toma foto de la factura y anota el monto', 'Compara contra el presupuesto', 'Lleva la caja chica y mira a quién reembolsar', 'Entrega la liquidación en PDF con las facturas'],c:['rodajes','arte','horas']},
horas:{e:['rodar','neg'],u:['Marca entrada, comida y salida', 'La app calcula las horas extra', 'Mira la jornada de todos en una línea', 'Cada persona firma su jornada con el dedo'],c:['rodajes','gastos']},
cesiones:{e:['prep','neg'],u:['Mira quién del elenco falta por firmar', 'Elige el documento: imagen, menor, locación o música', 'La persona firma con el dedo', 'Guarda el PDF'],c:['rodajes','casting','locaciones']},
cobros:{e:['neg'],u:['Registra cada trabajo con su fecha de pago', 'Divídelo en cuotas y da recibo de cada pago', 'Cobra con un mensaje amable, firme o de último aviso', 'Mira cuánto recibes cada mes'],c:['cotizador','rodajes']},
planos:{e:['prep','rodar'],u:['Escribe la lista de planos por escena', 'Dibuja o sube el storyboard y míralo como animática', 'Dibuja la planta con cámaras, luces y personas', 'En el set, marca lo que ya rodaste'],c:['rodajes','continuidad','visor']},
continuidad:{e:['rodar'],u:['Cronometra cada toma', 'Califica buena, reserva o mala', 'Calza la escena con la foto anterior sobre la cámara', 'Saca el reporte del día'],c:['pizarra','planos','rodajes']},
escaleta:{e:['prep','rodar'],u:['Arma los bloques del programa', 'Sal al aire con reloj grande', 'Pon la pantalla de estudio para quien conduce', 'Mira si vas tarde y a qué hora terminas'],c:['prompter']},
prompter:{e:['rodar'],u:['Pega el texto o tráelo de Guionista', 'Ajusta velocidad, letra y espejo', 'Deja que siga tu voz, o usa teclado, clicker o toque'],c:['script','escaleta']},
visor:{e:['prep','rodar'],u:['Elige tu cámara, lente y adaptador','Mira el encuadre real con el teléfono','Guarda la foto para el storyboard'],c:['planos','optica']},
optica:{e:['rodar'],u:['Calcula qué queda en foco', 'Compara el encuadre y el fondo con cada lente', 'Compensa la exposición y los ND', 'Evita el parpadeo de las luces'],c:['visor','gaffer']},
pizarra:{e:['rodar'],u:['Muestra escena, plano, toma y timecode', 'Da el golpe con destello y pitido', 'La toma queda anotada sola en Continuidad', 'Abre las cartas de color, foco y gris'],c:['continuidad','sonido','rodajes']},
dit:{e:['rodar','fin'],u:['Calcula cuánto cabe en la tarjeta', 'Lleva la bitácora de copias', 'Compara original y respaldo byte por byte', 'Crea las carpetas del proyecto en tu disco'],c:['rodajes','color']},
luminaria:{e:['prep'],u:['Monta el set en 3D','Coloca luces y cámaras reales','Guarda el esquema de cada escena'],c:['rodajes','gaffer','luces']},
gaffer:{e:['prep','rodar'],u:['Reparte las luces entre los circuitos', 'Revisa el cable y la caída de voltaje', 'Calcula distancia y geles', 'Mira el contraste sobre un rostro'],c:['gear','luminaria','luces']},
sol:{e:['prep','rodar'],u:['Mira por dónde sale y se pone el sol', 'Encuentra la hora dorada y la azul de cada día de rodaje', 'Compara la luz de todo el año', 'Usa la brújula en el lugar'],c:['locaciones','llamado']},
luces:{e:['rodar'],u:['Conecta Neewer, Nanlite, Aputure y amaran','Mira sobre un rostro cómo queda cada luz y efecto','Programa cambios en una línea de tiempo'],c:['gaffer','luminaria']},
sonido:{e:['rodar'],u:['Anota cada archivo con sus pistas', 'Mide el ruido y guárdalo en la ficha de la locación', 'Graba una prueba corta y escúchala', 'Saca tono y calcula el retardo'],c:['pizarra','rodajes','locaciones']},
arte:{e:['prep','rodar'],u:['Desglosa utilería, vestuario y maquillaje', 'Sigue el estado de cada elemento', 'Mira qué falta conseguir y qué hay que devolver', 'Pasa los costos a Gastos'],c:['rodajes','gastos','paleta']},
paleta:{e:['prep'],u:['Sube fotogramas o fotos', 'Saca los colores de cada imagen', 'Arma el tablero y expórtalo', 'Mira el color de toda la obra, escena por escena'],c:['arte','color']},
locaciones:{e:['prep'],u:['Haz la ficha con fotos, contacto y mapa', 'Califica luz, ruido, electricidad y acceso', 'Compáralas, elige y úsala en un día de rodaje'],c:['llamado','sol','cesiones']},
casting:{e:['prep'],u:['Registra candidatos y cita audiciones por WhatsApp', 'Califica con los mismos criterios', 'Compara hasta tres personas lado a lado', 'Los elegidos pasan solos al elenco'],c:['rodajes','cesiones','ensayo']},
ensayo:{e:['prep'],u:['Trae tu escena de Guionista', 'La app lee a los demás personajes', 'Esconde tu línea y ve memorizando', 'Graba tu prueba con la cámara frontal'],c:['script']},
editsar:{e:['fin'],u:['Edita con otra persona a la vez','Los videos se quedan en tu computadora','Comparte la misma línea de tiempo'],c:['revision','subtitulos']},
subtitulos:{e:['fin'],u:['Pega la transcripción y se parte sola', 'Marca entrada y salida con el teclado', 'Ajusta los tiempos sobre la onda de audio', 'Descarga SRT o VTT'],c:['revision','formatos']},
revision:{e:['fin'],u:['Abre el corte y escribe notas con timecode', 'Sepáralas en corte, sonido, color y gráfica', 'Dibuja sobre el cuadro', 'Lleva las notas a Premiere o Resolve'],c:['editsar','subtitulos','color']},
color:{e:['fin'],u:['Prueba un LUT sobre tus fotogramas', 'Empieza desde un estilo ya armado', 'Ajusta la imagen', 'Descarga un .cube nuevo'],c:['paleta','dit']},
formatos:{e:['fin'],u:['Mira qué tapa cada red social', 'Reencuadra a vertical y copia escala y posición', 'Calcula el peso del archivo', 'Suma timecode y revisa entregas'],c:['contenido','subtitulos']},
festivales:{e:['fin'],u:['Anota convocatorias con fecha límite', 'Mira el año completo en una línea', 'Revisa los requisitos', 'Sigue el resultado de cada envío'],c:['subtitulos','formatos']},
contenido:{e:['fin'],u:['Planea el mes y arrastra para mover', 'Escribe el texto con conteo', 'Mira qué está atrasado', 'Sigue cada una hasta publicarla'],c:['formatos','prompter']},
claqueta2:{e:[],u:['Abre tu estudio y consigue clientes','Rueda en primera persona','Descubre qué pasó en el callejón'],c:[]},
claqueta:{e:[],u:['Abre tu estudio y consigue clientes','Rueda en primera persona','Descubre qué pasó en el callejón'],c:[]}};
/* rol → apps, en orden de importancia */
export const ROL=[
['prod','Producción','Producción','rodajes llamado gastos horas cesiones locaciones cotizador cobros script gear'],
['ad','Asistencia de dirección','Producción','rodajes llamado script planos horas escaleta'],
['free','Trabajo por mi cuenta','Producción','cotizador cobros rodajes gear gastos cesiones contenido'],
['guion','Guion','Dirección','script rodajes ensayo paleta planos'],
['dir','Dirección','Dirección','planos rodajes script visor casting locaciones paleta revision ensayo'],
['script','Script y continuidad','Dirección','continuidad pizarra planos script rodajes'],
['vivo','Televisión en vivo','Dirección','escaleta prompter llamado rodajes'],
['dp','Dirección de fotografía','Cámara','planos visor optica luminaria sol gaffer luces paleta color gear'],
['cam','Cámara y foco','Cámara','optica pizarra visor dit gear llamado'],
['dit','DIT','Cámara','dit color formatos gear'],
['gaf','Gaffer y eléctricos','Iluminación','luces gaffer luminaria sol gear llamado'],
['son','Sonido','Sonido','sonido pizarra llamado locaciones'],
['arte','Arte y utilería','Arte','arte paleta locaciones gastos rodajes'],
['vest','Vestuario y maquillaje','Arte','arte continuidad paleta llamado'],
['loc','Locaciones','Arte','locaciones sol cesiones llamado'],
['cast','Casting','Actuación','casting cesiones rodajes ensayo'],
['act','Actuación','Actuación','ensayo llamado prompter'],
['edi','Edición','Postproducción','editsar revision subtitulos formatos color dit'],
['col','Color','Postproducción','color paleta formatos revision'],
['redes','Redes y contenido','Distribución','contenido prompter formatos subtitulos visor'],
['dist','Distribución','Distribución','festivales contenido formatos subtitulos']];
export const deRoles=rs=>{const L=ROL.filter(r=>rs.includes(r[0])).map(r=>r[3].split(' ')),o=[];for(let i=0;i<12;i++)for(const l of L)if(l[i]&&!o.includes(l[i]))o.push(l[i]);return o};

/* La portada: una sola manera de encontrar cada app, según el momento del trabajo. [id, para qué, en pocas palabras] */
export const MOMENTOS=[
['Preparar','Antes de rodar',[['rodajes','El proyecto: gente, días y escenas'],['script','Escribir el guion y sacar sus escenas'],['planos','Lista de planos y storyboard'],['casting','Elegir a quién actúa'],['ensayo','Aprenderse el texto'],['locaciones','Comparar y elegir lugares'],['arte','Utilería, vestuario y maquillaje'],['paleta','Colores y referencias'],['luminaria','Plano de luz en 3D'],['cesiones','Permisos y firmas'],['gear','Tu equipo y los préstamos']]],
['Rodar','En el set',[['llamado','Quién llega, a qué hora y dónde'],['pizarra','Claqueta con reloj'],['continuidad','Anotar tomas y fotos'],['visor','Encuadrar con el teléfono'],['optica','Qué queda enfocado y cuánta luz entra'],['luces','Control de luces desde el teléfono'],['gaffer','Corriente, cables y filtros de luz'],['sol','Dónde y cuándo da el sol'],['sonido','Reporte y medidor de ruido'],['dit','Copias seguras de las tarjetas'],['prompter','Leer mirando a cámara'],['escaleta','Orden y tiempos de un programa en vivo']]],
['Terminar','Después de rodar',[['editsar','Editar en equipo'],['revision','Notas sobre el corte'],['color','Probar y crear estilos de color (LUT)'],['subtitulos','Escribir, poner tiempos y descargar'],['formatos','Medidas para cada red'],['contenido','Calendario de publicaciones'],['festivales','Convocatorias y envíos']]],
['Cobrar','La plata',[['cotizador','Cotizaciones y contratos'],['gastos','Facturas y efectivo repartido'],['horas','Jornadas y horas extra'],['cobros','Quién te debe y cuánto']]]];

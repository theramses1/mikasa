// Banco de preguntas. Los puntos son estimados a ojo, no de una encuesta real.
// Formato: "categoría|pregunta" seguido de "respuesta=puntos=sinónimo,sinónimo" (de mayor a menor).
const CATS = { sin: "Sinaloa", nav: "Nochebuena", fam: "Familia", mex: "De todo" };
const BANCO = `
sin|Menciona un platillo que no puede faltar en una carreta de mariscos
Aguachile=34=aguachiles,camaron en aguachile
Ceviche=24=tostada de ceviche,cebiche
Coctel de camarón=17=cocteles,camarones,campechana
Callo de hacha=11=callos,callo
Ostiones=7=ostion
Pulpo=4=tostada de pulpo

sin|¿A qué playa del norte de Sinaloa se va la familia en Semana Santa?
El Maviri=43=maviri
Las Glorias=27=glorias
Topolobampo=15=topo
Mazatlán=8=
Altata=4=

sin|Menciona un municipio o ciudad del norte de Sinaloa
Los Mochis=34=ahome,mochis
Guasave=26=
El Fuerte=16=
Choix=10=
Juan José Ríos=7=jjr
Sinaloa de Leyva=5=

sin|Menciona algo que se siembra en el valle del Fuerte
Maíz=36=mais,elote
Papa=20=papas
Frijol=15=frijoles
Caña=12=caña de azucar
Tomate=9=tomates
Trigo=5=

sin|Dime una palabra que solo decimos los sinaloenses (o casi)
Plebe=31=plebes,plebada
Arre=21=
Fierro=16=fierro pariente
Bichi=13=bichi (encuerado),encuerado
Chilo=11=bien chilo
Mitote=5=mitotero

sin|Menciona una banda o grupo que no falta en la fiesta
Banda MS=31=ms,la ms
El Recodo=25=recodo,banda el recodo
La Adictiva=14=adictiva
Los Recoditos=12=recoditos
Calibre 50=9=calibre
Los Tigres del Norte=6=tigres del norte,los tigres

sin|Menciona un sinaloense famoso
Pedro Infante=29=
Julio César Chávez=27=chavez
Chalino Sánchez=16=chalino
Ariel Camacho=11=
Ana Gabriel=8=
Lola Beltrán=5=

sin|Menciona un equipo de la Liga Mexicana del Pacífico
Cañeros de Los Mochis=36=cañeros,mochis
Tomateros de Culiacán=24=tomateros,culiacan
Algodoneros de Guasave=16=algodoneros,guasave
Naranjeros de Hermosillo=9=naranjeros,hermosillo
Venados de Mazatlán=8=venados,mazatlan
Yaquis de Obregón=5=yaquis,obregon

sin|¿De qué pides los tamales aquí en el norte de Sinaloa?
Puerco=33=cochi,carne de puerco,colorados,carne,chile colorado
Elote=24=tamales de elote
Res=14=carne de res
Pollo=11=
Rajas con queso=9=rajas,queso
Dulce=6=piña,de piña,pasas

sin|¿Qué hace un sinaloense cuando el calor pasa de 40 grados?
Prende el aire=38=clima,cooler,aire acondicionado,refrigeracion,abanico
Se toma una cheve=21=cerveza,cheves,ballena
Se baña=14=bañarse,se mete a bañar
Se va a la playa o al canal=12=playa,canal,alberca,nadar,rio
Se queja=9=quejarse
Compra un raspado=4=raspado,nieve

sin|¿Qué lleva la carne asada para que quede bien?
Tortillas=26=tortillas de harina,tortillas de maiz
Salsa=21=salsas,chile
Guacamole=17=aguacate
Cebollitas=13=cebolla,cebolla asada
Frijoles=11=frijoles puercos,frijol
Cheves=9=cerveza,cervezas,hielera

sin|¿Qué comida se lleva de regreso el pariente que vive en Estados Unidos?
Machaca=27=carne seca
Queso fresco=22=queso,quesos
Chilorio=18=
Tortillas de harina=14=tortillas
Camarón=11=camarones,camaron seco
Tacuarines=6=tacoarines,coricos,pan

sin|Menciona una parada del tren Chepe
El Fuerte=30=fuerte
Creel=26=
Los Mochis=17=mochis
Divisadero=13=barrancas,barrancas del cobre
Chihuahua=8=
Bahuichivo=4=

sin|Menciona un lugar donde la raza pasea en Los Mochis
Plazuela 27 de Septiembre=26=plazuela,la plazuela,27 de septiembre
Jardín Botánico=23=botanico,parque sinaloa
Plaza comercial=20=plaza,la plaza,paseo los mochis,punto las palmas
Cerro de la Memoria=16=cerro,el cerro
Estadio de los Cañeros=9=estadio,emilio ibarra,beis
La Leyva=4=obregon,boulevard,el centro

sin|Menciona un animal que te puedes topar en el monte de por acá
Víbora=29=vibora de cascabel,serpiente,culebra,cascabel
Coyote=22=coyotes
Venado=16=
Liebre o conejo=13=liebre,conejo
Iguana=9=cachora,cachoron
Tacuache=7=tlacuache

sin|¿Qué le pones a un ceviche o aguachile?
Limón=33=limones
Cebolla morada=21=cebolla
Pepino=17=
Chile=15=chiltepin,serrano,chile verde
Cilantro=7=
Aguacate=5=

sin|¿Qué se te antoja comprar en una carreta en la tarde-noche?
Tacos de asada=33=tacos,taco,tacos de carne asada
Dogos=22=dogo,hot dogs,hot dog
Elote en vaso=15=elote,elotes,esquite,esquites
Papas asadas=12=papa asada,papa loca,papas locas
Churros=9=
Tostilocos=5=duros,duritos,tostitos

sin|Menciona algo que siempre trae la troca de un señor de rancho
Hielera=26=hielo
Pala=18=palas
Herramienta=17=herramientas,llaves,gato
Lazo o soga=14=soga,lazo,reata,mecate
Perro=12=el perro,perros
Garrafón de agua=8=garrafon,agua,galon,termo

sin|¿Qué se escucha un domingo en cualquier colonia de Mochis o Guasave?
Banda=35=musica de banda,tambora,musica
El del gas=17=gas,el gas
Perros ladrando=15=perros
El que vende tortillas o pan=12=pan,panadero,tortillas,vendedor
Los gallos=10=gallo,gallos
Las campanas de la iglesia=6=campanas,iglesia

sin|¿Qué instrumento no puede faltar en la banda sinaloense?
Tuba=35=la tuba
Tambora=27=tambor
Trompeta=15=trompetas
Clarinete=11=clarinetes
Trombón=6=trombones
Tarola=4=

sin|Menciona una marca de cerveza que haya en la hielera
Pacífico=36=ballena,pacifico light
Tecate=25=tecate roja,tecate light
Modelo=14=modelo especial,negra modelo
Corona=9=
Victoria=6=
Ultra=5=michelob

sin|¿Qué desayunas un domingo en la mañana en Sinaloa?
Menudo=32=
Machaca=20=machaca con huevo,machaca con verdura
Barbacoa=15=birria,tacos de barbacoa
Chilaquiles=13=
Chilorio con huevo=9=chilorio
Tamales=6=tamal

sin|¿Qué cosa típica verías en una fiesta yoreme (mayo)?
Danza del venado=38=venado,danzante de venado
Pascolas=20=pascola,danza de pascola
Tambor y flauta=13=tambor,flauta,musica,violin,arpa
Cohetes=11=cuetes
Judíos o fariseos=9=judios,fariseos
Guacavaqui=5=wakabaki,cocido,comida

sin|¿A dónde va la gente de aquí cuando quiere salir de vacaciones cerca?
Mazatlán=37=
Las Barrancas del Cobre=18=barrancas,creel,chihuahua,sierra
Culiacán=13=
San Carlos=11=guaymas
La Paz=10=los cabos,baja california,cabo
Álamos=5=sonora,navojoa

sin|¿Qué dice tu tía cuando llegas de visita?
¿Ya comiste?=36=ya comiste,comer,comida,sientate a comer
¡Qué flaco (o gordo) estás!=22=gordo,flaco,que gordo,que flaco
¡Qué milagro!=17=milagro
¿Y el novio o la novia?=13=novio,novia,cuando te casas
¡Cómo has crecido!=8=crecido,que grande

nav|¿Qué se cena en Nochebuena en una casa sinaloense?
Tamales=33=tamal
Pavo=18=
Pierna de puerco=16=pierna,puerco,lomo
Pozole=13=
Espagueti=8=espagueti verde,sopa fria
Ensalada de manzana=7=ensalada

nav|¿Qué regalo de intercambio nadie quiere recibir?
Calcetines=28=calcetas
Taza=23=tazas
Un cuadro para fotos=13=marco,cuadro,portarretratos
Velas=12=vela
Trastes=10=tupper,toper
Colonia o crema=9=crema,perfume,colonia,loción

nav|¿Quién es el primero que se queda dormido en Nochebuena?
El abuelo=31=abuelo,tata,abuelito
Los niños=25=niño,plebes,niños
El tío que tomó de más=20=tio,el borracho,borracho
La abuela=12=nana,abuelita
El papá=8=papa,mi apa

nav|¿Qué se hace justo a las 12 de la noche en Nochebuena?
Abrazarse=35=abrazos,abrazo,dar el abrazo
Abrir regalos=24=regalos
Brindar=14=brindis
Acostar al niño Dios=11=niño dios,rezar,orar
Tronar cuetes=9=cohetes,cuetes
Cenar=5=comer

nav|Menciona algo que lleva un nacimiento
Niño Dios=30=jesus,niño jesus,el niño
María y José=22=maria,jose,virgen
Reyes Magos=16=reyes
Borreguitos=12=borregos,ovejas,animales
Estrella=9=
Pastores=7=pastor
Zacate=3=heno,paja,musgo

nav|¿Qué le pides a Santa ahora que ya estás grande?
Dinero=37=feria,lana,billetes
Salud=20=
Un carro=14=carro,troca,camioneta
Trabajo=9=chamba
Un celular=9=celular,telefono,iphone
Amor=7=novio,novia,pareja

nav|¿Qué siempre se termina antes de tiempo en la fiesta de Navidad?
El hielo=30=hielo
La cerveza=27=cheve,cheves,cervezas
Las sodas=14=coca,soda,refresco,refrescos
Los tamales=13=tamal
Los platos desechables=8=platos,vasos
Las tortillas=5=tortilla

nav|¿Qué se le echa al ponche?
Caña=24=
Tejocote=21=tejocotes
Guayaba=19=guayabas
Canela=13=
Manzana=11=
Tequila=8=piquete,alcohol,ron

nav|Menciona un pretexto para no lavar los trastes en Nochebuena
"Me duele algo"=24=me duele,dolor,estoy malo,estoy enfermo,enfermo
"Yo cociné"=22=cocine,yo hice la comida
"Estoy cansado"=18=cansado,tengo sueño,sueño
"Traigo uñas"=14=uñas,me pinte las uñas
"Al rato los lavo"=11=al rato,mañana,ahorita
"Ya me voy"=7=me voy,ya es tarde

nav|¿Qué se le pone al pino de Navidad?
Esferas=35=bolas,esfera
Foquitos=29=luces,foquitos de colores,serie,luces navideñas
Estrella=16=
Moños=8=listones,moño
Bastones de dulce=5=bastones,dulces,baston
Monitos=4=figuras,adornos,muñequitos,santa,angelitos

nav|Menciona una canción que siempre se oye en estas fechas
Noche de Paz=24=
El Burrito Sabanero=22=burrito,burrito sabanero,mi burrito
Los Peces en el Río=17=peces en el rio,peces
Feliz Navidad=13=
All I Want for Christmas (Mariah)=12=mariah,mariah carey,mariah carei
Rodolfo el Reno=7=rodolfo

nav|¿Qué hace el tío borracho en la fiesta de Navidad?
Bailar=25=baila
Cantar=22=canta,karaoke
Llorar=18=llora
Dormirse=13=se duerme,dormir
Pelear o alegar=11=pelear,discutir,alegar,pelea
Decir que te quiere mucho=7=te quiero,abrazar,abraza

nav|¿Qué se recalienta el 25 de diciembre?
Tamales=39=tamal
Pavo=17=
Pozole=15=
Pierna=12=puerco,lomo
Frijoles=8=frijoles puercos,frijol
Espagueti=5=sopa

nav|¿Qué regalo pedían los plebes de antes en Navidad?
Bicicleta=33=bici,baica
Muñeca=21=barbie,muñecas
Pelota=17=balon,bola
Carrito=12=carritos,carro de control,hot wheels
Patines=8=patineta
Videojuego=5=nintendo,atari,xbox

nav|¿Qué truena o prende la plebada en Nochebuena?
Palomas=28=paloma
Luces de bengala=24=bengalas,estrellitas,luces
Cohetones=15=coheton,cuetones,cueton
Cuetes=14=cohetes,cuete,cohete
Lumbrada=9=lumbre,fogata,la leña
Volcancitos=6=volcan,volcanes

nav|¿Por qué se pelea la familia en Navidad?
Por política=22=politica
Por dinero o herencia=21=dinero,herencia,terreno
Por el alcohol=19=borrachos,alcohol,cerveza,tomar
Por quién lava o limpia=14=lavar,trastes,limpiar,recoger
Por los chismes=13=chisme,mitote
Por el juego o la baraja=7=juego,baraja,loteria,jugar

nav|Menciona un propósito de Año Nuevo que nunca se cumple
Bajar de peso=38=dieta,adelgazar,enflacar
Ir al gimnasio=21=ejercicio,gym,gimnasio
Ahorrar=16=dinero
Dejar de tomar=11=tomar,alcohol
Dejar de fumar=8=fumar,cigarro
Leer más=2=leer,libros,estudiar

nav|¿Qué juego se arma en la reunión familiar?
Lotería=32=
Baraja=23=cartas,conquian,poker
Dominó=15=
Uno=12=
Karaoke=9=cantar
Basta=5=stop

nav|¿Qué preguntan los tíos en la cena de Navidad?
¿Y el novio o novia?=33=novio,novia
¿Cuándo te casas?=22=casas,boda,casar
¿Cómo vas en la escuela?=17=escuela,calificaciones
¿Y para cuándo los hijos?=13=hijos,bebe,niños
¿Ya estás trabajando?=9=trabajo,trabajando,chamba

nav|¿Qué personaje sale en una pastorela?
Diablo=31=demonio,satanas
Ángel=21=angel gabriel,arcangel
Pastor=17=pastores
Virgen María=13=maria,virgen
José=8=san jose
Reyes Magos=6=reyes,rey mago

fam|¿Qué guarda tu mamá en el bote de galletas?
Hilos y agujas=41=hilo,costura,agujas,hilos
Botones=20=
Galletas=12=
Dinero=11=feria
Medicinas=8=pastillas
Papeles o recibos=5=papeles,recibos

fam|¿Con qué te pegaba tu mamá?
La chancla=44=chancla,guarache,huarache
El cinto=25=cinto,cinturon,faja
La mano=11=mano,cachetada
La cuchara=8=cuchara,cucharon
Un cable=6=cable
La escoba=4=escoba

fam|¿Qué frase dice toda mamá mexicana?
"Porque lo digo yo"=22=porque yo digo,porque lo digo yo
"¿Y si voy y lo encuentro?"=21=si lo encuentro,si voy y lo encuentro
"Te lo dije"=17=te dije
"Ponte un suéter"=14=sueter,tapate
"No somos ricos"=12=dinero,crees que soy rica
"En la casa hay comida"=10=hay comida,hay frijoles

fam|¿Qué pierden siempre los señores en la casa?
Las llaves=33=llaves
La cartera=20=cartera
El control=18=control de la tele
Los lentes=13=lentes
El celular=10=celular,telefono
Los calcetines=4=calcetines

fam|¿Para qué usan las señoras la bolsa del mandado vieja?
Para la basura=43=basura
Para guardar más bolsas=26=bolsas,guardar bolsas,mas bolsas
Para mandar comida=12=comida,lonche
Para la ropa sucia o mojada=9=ropa
Para envolver zapatos=6=zapatos

fam|¿Qué hace una suegra que desespera a la nuera?
Meterse en todo=30=meterse,metiche,opinar
Criticar la comida=23=comida,criticar
Consentir a su hijo=17=consentir,hijo
Llegar sin avisar=14=visitar,llegar
Decir cómo criar a los hijos=11=criar,niños,hijos

fam|Menciona un remedio de la nana para todo mal
Vick VapoRub=33=vaporub,vick,vaporu
Té=23=te de manzanilla,manzanilla,te de canela
Sobada=13=sobar
Limón con miel=11=miel,limon
Alcohol=9=alcohol con hierbas
Caldo de pollo=6=caldo

fam|¿Qué excusa das cuando llegas tarde?
Había tráfico=29=trafico,el tren,tren
Me quedé dormido=24=dormido
Se me ponchó la llanta=17=llanta,carro,se descompuso el carro
No sonó la alarma=12=alarma,despertador
Los niños=8=niños,hijos
"Ya voy llegando"=6=ya voy,ya casi llego

fam|¿Qué siempre hay en el refri de tu casa?
Huevos=22=huevo
Agua=19=
Leche=17=
Queso=14=
Salsa o chile=12=salsa,chile
Un tóper de frijoles=11=frijoles,toper,sobras,frijol

fam|¿Qué se roba la gente de las fiestas y bodas?
El centro de mesa=42=centros de mesa,florero,flores
Comida=20=pastel,platillo
Vasos o copas=13=vasos,copas,vaso
Cervezas=11=cheves,botella,cerveza,alcohol
Dulces=8=dulce,mesa de dulces

fam|¿Qué manda la tía al grupo familiar de WhatsApp?
Buenos días con imagen=36=buenos dias,piolin,imagenes
Cadenas=21=cadena,oraciones,oracion
Chismes=14=chisme,noticias,noticias falsas
Stickers=11=sticker,memes
Audios largos=9=audio,audios
Fotos de los nietos=6=fotos,foto

fam|¿Qué haces cuando se va la luz en pleno agosto?
Salirte para afuera=27=salir,afuera,salirse,patio,banqueta
Echarte aire con un cartón=21=carton,abanicarse,echarse aire
Llamar a la CFE=18=cfe,comision,reportar
Mentar madres=13=maldecir,quejarse,enojarse,groserias
Irte a otra casa=9=casa de un pariente,irse
Bañarte=8=bañarse

mex|¿Qué haces cuando te encuentras un billete de 500 tirado?
Guardármelo=43=quedarmelo,agarrarlo,recogerlo,guardarlo
Gastarlo=20=comprar algo,comprar
Voltear a ver si alguien me ve=15=voltear,ver si alguien,pisarlo
Preguntar de quién es=11=buscar al dueño,preguntar,regresarlo
Invitar las cheves=6=cheves,cerveza

mex|Menciona algo que la gente hace en el semáforo
Ver el celular=36=celular,telefono
Pitar=17=tocar el claxon,claxon
Maquillarse=14=pintarse
Picarse la nariz=13=nariz,sacarse los mocos,mocos
Cantar=9=oir musica
Comprar algo=6=comprar,dar dinero

mex|Menciona algo que siempre pides fiado o prestado
Dinero=37=feria,lana
Azúcar=16=
Herramienta=14=taladro,pinzas
Cargador=12=cargador del celular
Ropa=9=
Carro=7=troca

mex|¿Qué animal le da más miedo a la gente?
Víbora=31=serpiente,culebra
Cucaracha voladora=22=cucaracha,cucarachas
Alacrán=15=
Rata=13=raton,ratas
Araña=10=arañas,tarantula
Tiburón=4=cocodrilo

mex|Menciona algo que no puede faltar en un taco
Salsa=31=chile
Carne=23=
Limón=17=
Cebolla=12=
Cilantro=8=
Tortilla=6=tortillas

mex|Menciona un personaje de El Chavo del 8
El Chavo=28=chavo
Quico=22=kiko
Don Ramón=20=ramon,ron damon
La Chilindrina=15=chilindrina
Doña Florinda=7=florinda
El señor Barriga=4=señor barriga,barriga,ñoño

mex|¿Qué hace la gente cuando no se sabe la canción?
Nomás hace "mmm"=28=mmm,tararear,tararea
Inventar la letra=26=inventar,inventarsela
Mover la boca=19=hacer como que canta,fingir
Cantar solo el coro=14=coro
Bailar=7=aplaudir
Gritar=3=echar gritos

mex|Menciona algo que la gente hace en el baño además de lo obvio
Ver el celular=46=celular,telefono,facebook,tiktok
Cantar=18=
Leer el champú=12=leer,revista
Fumar=8=cigarro
Llorar=7=
Esconderse de los niños=6=esconderse,descansar

mex|Dime algo que se cae y duele perder
El celular=34=celular,telefono
Un diente=19=diente,dientes
El pelo=18=pelo,cabello
Un taco=14=taco,comida
La cheve=9=cerveza,cheve

mex|¿Por qué motivo se corta el cabello una mujer?
Terminó con el novio=36=novio,ruptura,la dejaron,cortaron
Por el calor=20=calor
Cambio de look=18=look,cambio,moda
Lo trae maltratado=13=maltratado,orzuela
Un evento o fiesta=7=fiesta,boda

mex|Menciona algo que la gente dice cuando ya se va, pero no se va
"Bueno, ya me voy"=30=ya me voy,bueno
"Ahora sí, vámonos"=22=ahora si,vamonos
"Mañana hay que madrugar"=16=mañana trabajo,madrugar
"La última y nos vamos"=16=la ultima,la caminera
"Ya es bien tarde"=10=tarde,ya es tarde

mex|¿Qué superhéroe o luchador se sabe todo mexicano?
El Santo=29=santo
Chapulín Colorado=23=chapulin
Superman=15=
Batman=13=
Blue Demon=9=
Spider-Man=8=hombre araña,spiderman

mex|Menciona algo que compras en la tienda de la esquina
Soda=31=coca,sodas,refresco,refrescos
Papitas=21=sabritas,papas
Cerveza=14=cheve,cheves
Pan=12=pan dulce,bimbo
Huevos=10=huevo
Tortillas=8=

mex|Menciona algo que haces a escondidas
Comer=30=comer dulces,comida
Fumar=19=cigarro
Tomar=14=cerveza,beber
Revisar el celular de la pareja=14=celular,revisar celular
Comprar cosas=10=comprar,gastar
Llorar=6=
`;

// Dinero rápido: mismas reglas, preguntas cortas.
const BANCO_FINAL = `
r|Mariscos: ¿cuál es tu favorito?
Camarón=39=
Pescado=17=
Callo=14=
Ostión=11=
Pulpo=10=
Jaiba=5=

r|Un pueblo o ciudad de Sinaloa
Los Mochis=31=
Culiacán=24=
Mazatlán=18=
Guasave=13=
Guamúchil=6=
El Fuerte=5=

r|Un número del 1 al 10
7=33=
5=17=
10=14=
8=12=
3=10=
1=7=

r|Algo que huele a Navidad
Pino=30=
Canela=22=
Ponche=17=
Tamales=16=
Pavo=8=

r|Algo que se come con tortilla de harina
Carne asada=29=
Frijoles=26=
Machaca=17=
Queso=13=
Chilorio=10=

r|A qué hora termina una buena fiesta
Al amanecer=29=
3 de la mañana=24=
2 de la mañana=18=
5 de la mañana=13=
Hasta que se acabe la cheve=11=

r|Algo que siempre trae una mamá en la bolsa
Papel del baño=27=
Dinero=21=
Dulces=16=
Llaves=14=
Labial=12=
Pastillas=7=

r|Un sabor de raspado
Tamarindo=27=
Fresa=22=
Ciruela=16=
Vainilla=13=
Limón=11=
Piña=6=

r|Parte del cuerpo que duele al día siguiente de la fiesta
La cabeza=45=
Los pies=20=
La panza=17=
La espalda=9=
Las rodillas=6=

r|Algo que se guarda en la cochera
Carro=33=
Herramienta=24=
Bicicleta=15=
Cosas de Navidad=13=
Cajas=8=

r|Una mascota
Perro=45=
Gato=27=
Perico=10=
Pez=7=
Tortuga=5=

r|Deporte favorito de los sinaloenses
Béisbol=44=
Futbol=22=
Boxeo=19=
Voleibol=6=
Básquet=4=

r|Una bebida para el calor
Agua=25=
Cerveza=24=
Agua de jamaica=18=
Coca=16=
Cebada=8=
Suero=5=

r|Un pariente que siempre llega tarde
El tío=29=
El primo=23=
La tía=17=
El hermano=14=
El cuñado=12=

r|Algo que se hace en la playa
Nadar=33=
Comer mariscos=20=
Tomar cheve=18=
Asolearse=15=
Jugar=8=

r|Un color de esfera de Navidad
Roja=39=
Dorada=26=
Verde=13=
Plateada=11=
Azul=8=

r|Algo que se le unta al pan
Mantequilla=33=
Mermelada=22=
Mayonesa=18=
Frijoles=14=
Cajeta=8=

r|Un animal de rancho
Vaca=32=
Caballo=22=
Gallina=17=
Puerco=13=
Chivo=9=

r|Algo que siempre se te olvida
Las llaves=26=
Los cumpleaños=22=
El celular=18=
Las contraseñas=17=
La cartera=11=

r|Con quién bailas primero en la fiesta
Mi pareja=36=
Mi mamá=24=
Mi tía=14=
Mi prima o primo=12=
Solo=8=

r|Algo que se quema en la cocina
Los frijoles=30=
Las tortillas=25=
El arroz=20=
La mano=12=
La leche=7=

r|Marca de carro o troca que más se ve aquí
Nissan=28=
Ford=25=
Chevrolet=20=
Toyota=14=
Honda=8=

r|Qué haces al despertar
Ver el celular=37=
Ir al baño=24=
Tomar café=15=
Volverme a dormir=11=
Bañarme=8=

r|Un ingrediente del pozole
Maíz=33=
Carne=22=
Repollo=15=
Rábano=11=
Orégano=9=
Limón=5=
`;

function leerBanco(txt) {
  return txt.trim().split(/\n\s*\n/).map(b => {
    const [cab, ...r] = b.trim().split("\n"), p = cab.indexOf("|");
    return { c: cab.slice(0, p), t: cab.slice(p + 1), a: r.map(l => {
      const [x, n, s] = l.split("=");
      return { x, n: +n, s: s ? s.split(",") : [] };
    }) };
  });
}
const PREGUNTAS = leerBanco(BANCO), FINALES = leerBanco(BANCO_FINAL);
const CASTIGOS = ["lavan los trastes", "recogen el tiradero", "van por el hielo", "bailan una de banda completa", "cantan un villancico a grito pelado", "sirven la siguiente ronda", "calientan los tamales"];

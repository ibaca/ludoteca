export const pigStory={
  id:'tres-cerditos',screen:'tres-cerditos',saveKey:'pigStory',series:'clasicos',
  kind:'illustrated',level:2,title:'Los tres cerditos',icon:'🐷',
  description:'Tres hermanos hacen sus casas en un claro. Un lobo llega con ganas de soplar.',
  action:'Leer el cuento',featured:true,artWidth:512,artHeight:512,optionalQuestions:true,
  endTitle:'¡Una casa para los tres!',endText:'Los tres hermanos se quedaron en el claro, pero ahora vivían juntos.',
  chapters:[
    {id:'casas',title:'Tres casas',image:'01',alt:'Tres hermanos construyen tres casas en el mismo claro del bosque: de paja, de madera y de ladrillo.',
      text:'Tres cerditos hacen sus casas en un claro. Uno usa paja, otro madera y otro ladrillo.',
      question:'¿Dónde hacen sus casas?',options:['En un claro','En una cueva','Junto al mar'],correct:0},
    {id:'paja',title:'Vuela la paja',image:'02',alt:'El lobo sopla la casa de paja y un cerdito corre hacia la segunda casa.',
      text:'El lobo sopla y la casa de paja se desarma.\n\nEl cerdito corre a la casa de madera.',
      question:'¿A qué casa corre el cerdito?',options:['A la de ladrillo','A la de madera','A la de paja'],correct:1},
    {id:'madera',title:'Cruje la madera',image:'03',alt:'Las tablas de la casa de madera se sueltan y los dos cerditos corren juntos.',
      text:'El lobo sopla y caen las tablas.\n\nLos dos cerditos corren a la casa de ladrillo.',
      question:'¿Cuántos cerditos corren ahora?',options:['Tres','Uno','Dos'],correct:2},
    {id:'ladrillo',title:'Una casa firme',image:'04',alt:'El lobo sopla frente a la casa de ladrillo. Los tres cerditos se refugian dentro.',
      text:'Los tres se meten en la casa de ladrillo.\n\nEl lobo sopla, pero la casa no se cae.',
      question:'¿Qué casa no se cae?',options:['La de madera','La de ladrillo','La de paja'],correct:1},
    {id:'chimenea',title:'Humo en el tejado',image:'05',alt:'En el tejado, el lobo se aparta de la chimenea de la que sale humo.',
      text:'El lobo sube al tejado y mira por la chimenea. Sale humo y el lobo se va.',
      question:'¿Qué sale de la chimenea?',options:['Agua','Paja','Humo'],correct:2},
    {id:'final',title:'Sitio para todos',image:'06',alt:'En el claro, los tres cerditos trabajan juntos en una casa nueva de ladrillo.',
      text:'Los tres hacen juntos una casa nueva. La hacen de ladrillo, con sitio para todos.',
      question:'¿De qué hacen la casa nueva?',options:['De ladrillo','De paja','De madera'],correct:0}
  ],
  readAloud:{
    casas:'Había una vez tres cerditos que querían vivir cerca, en un claro del bosque. El primero ató la paja y acabó tan pronto que pudo sentarse a oír a los mirlos. El segundo clavó unas tablas. El tercero puso un ladrillo, luego otro y luego otro, hasta que se hizo de noche. Las tres casas quedaban cerca. Desde cada puerta se veían las otras dos.',
    paja:'Un lobo cruzó el claro y llamó a la puerta de paja. El cerdito no abrió. «¡Soplaré y soplaré, y tu casa derribaré!». El lobo tomó aire. La paja voló. Un manojo fue a parar a lo alto de un árbol. Mientras el lobo se sacudía las briznas del hocico, el cerdito corrió a la casa de madera.',
    madera:'En la casa de madera, el segundo hermano abrió al oír los pasos. El lobo volvió a llamar: «¡Soplaré y soplaré, y tu casa derribaré!». Las tablas se soltaron una a una: primero una arriba, después otra junto a la puerta. Los dos hermanos corrieron juntos. El tercero ya los esperaba en la puerta de ladrillo.',
    ladrillo:'El tercer hermano abrió la puerta. En cuanto entraron los otros dos, la cerró. Fuera se oyó al lobo: «¡Soplaré y soplaré, y tu casa derribaré!». Sopló y las hojas volaron por todo el claro. La casa no se movió. Los tres se quedaron muy quietos. Ya no se oía el viento. Entonces, encima de sus cabezas: tac, tac, tac. ¿Qué hacía el lobo en el tejado?',
    chimenea:'El lobo se asomó a la chimenea. Por allí quizá cabría. Antes de meter siquiera una pata, le subió el humo hasta la nariz. Tosió una vez. Tosió otra. El lobo cambió de idea. Bajó del tejado y se fue por donde había venido. Los cerditos esperaron dentro hasta que dejaron de oír sus pasos.',
    final:'Al día siguiente, los tres hermanos volvieron juntos al claro. Uno traía los ladrillos, otro los ponía en fila y el tercero enderezaba los que quedaban torcidos. Al cabo de unos días tenían una casa más grande. Había sitio para los tres. Se sentaron junto a la puerta. ¿Oís? En el mismo árbol cantaban los mismos mirlos.'
  },
  sharedLines:{casas:'Las tres casas quedaban cerca.',paja:'La paja voló.',madera:'Los dos hermanos corrieron juntos.',
    ladrillo:'La casa no se movió.',chimenea:'El lobo cambió de idea.',final:'Había sitio para los tres.'}
};

export const pigBackground={
  purpose:'¿Qué cambia cuando cada uno deja de pensar solo en su casa? Los tres hermanos ganan seguridad cuando se abren la puerta y vuelven a construir juntos.',
  world:'Las casas están a pocos pasos unas de otras en un claro. El viento del lobo desarma la paja y las tablas, pero no mueve la casa de ladrillo. Al final los hermanos usan ladrillos de nuevo.',
  depth:'El primer hermano disfruta de terminar pronto; el segundo construye con un material que parece más firme; el tercero tarda más en terminar. Cada elección tiene una consecuencia, pero ningún hermano se ríe ni da una lección a los demás. Cuando el otro llama, abre la puerta.\n\nLa amenaza se repite y permite anticipar el siguiente soplido. La tercera repetición cambia el resultado, no las palabras. Desde el tejado el lobo considera otra salida y acaba desistiendo sin que nadie tenga que hacerle daño. Al final todos aportan algo a la casa que comparten.',
  cast:[['Los dos primeros cerditos','Construyen con paja y madera. Al perder sus casas, se ayudan a llegar a un refugio.'],['El tercer cerdito','Levanta la casa de ladrillo y hace sitio para sus hermanos.'],['El lobo','Prueba a entrar por la fuerza y, cuando no le sale, se marcha.']],
  before:'Los hermanos han elegido vivir cerca, aunque cada uno quiere hacer su propia casa.',
  beats:['Los tres eligen materiales distintos en el mismo claro.','El lobo derriba las casas de paja y madera, pero no la de ladrillo, donde se reúnen los tres.','El humo disuade al lobo. Los hermanos hacen juntos una casa de ladrillo con sitio para todos.'],
  after:'Quedan en el mismo claro. La casa nueva pertenece a los tres.',
  art:'Acuarela de cuaderno. Diferenciar paja, tablas y ladrillos antes de los soplidos. La chimenea humea sin llamas ni golpes. En el final se ven los tres hermanos construyendo.',
  talk:'¿Qué se repite cuando llama el lobo? ¿Qué cambia en la tercera casa? ¿Cuándo empiezan los hermanos a trabajar juntos?'
};

export const hoodStory={
  id:'caperucita',screen:'caperucita',saveKey:'hoodStory',series:'clasicos',
  kind:'illustrated',level:2,title:'Caperucita Roja',icon:'🧺',
  description:'Una cesta para la abuela, un sendero en el bosque y un lobo que se adelanta.',
  action:'Leer el cuento',featured:true,artWidth:512,artHeight:512,optionalQuestions:true,
  endTitle:'¡Merienda con la abuela!',endText:'Caperucita y su abuela abrieron la cesta. Por fin pudieron merendar juntas.',
  chapters:[
    {id:'cesta',title:'La cesta de la abuela',image:'01',alt:'Caperucita lleva su capa roja y recibe una cesta. Su madre señala el sendero al bosque.',
      text:'Caperucita lleva una cesta para su abuela. Su madre le señala el sendero.',
      question:'¿Para quién es la cesta?',options:['Para su madre','Para su abuela','Para el lobo'],correct:1},
    {id:'bosque',title:'Un lobo en el camino',image:'02',alt:'Un lobo gris habla con Caperucita en el sendero del bosque antes de adelantarse.',
      text:'Un lobo gris le pregunta adónde va. Ella dice que va a casa de su abuela.\n\nEl lobo se adelanta.',
      question:'¿Quién se adelanta?',options:['Su abuela','Caperucita','El lobo'],correct:2},
    {id:'ventana',title:'El armario',image:'03',alt:'Por la ventana de la casa se ve que llega el lobo. La abuela se esconde en un armario.',
      text:'El lobo llega antes a casa de la abuela. La abuela lo ve y se esconde en el armario.',
      question:'¿Dónde se esconde la abuela?',options:['En el armario','En el jardín','Bajo la cama'],correct:0},
    {id:'cama',title:'¡Qué orejas!',image:'04',alt:'Caperucita mira las orejas del lobo, que lleva un gorro de dormir y está en la cama.',
      text:'El lobo se pone el gorro de la abuela y se mete en la cama.\n\nCaperucita dice: «¡Qué orejas tan grandes!».',
      question:'¿Qué se pone el lobo?',options:['La capa roja','El gorro de la abuela','Las botas de su madre'],correct:1},
    {id:'ayuda',title:'Una llamada',image:'05',alt:'Caperucita pide ayuda, llega un guardabosques y el lobo sale por la puerta.',
      text:'Caperucita pide ayuda.\n\nLlega un guardabosques y el lobo huye por la puerta.',
      question:'¿Quién llega cuando pide ayuda?',options:['El lobo','Su madre','Un guardabosques'],correct:2},
    {id:'merienda',title:'La merienda',image:'06',alt:'La abuela ha salido del armario y comparte la merienda de la cesta con Caperucita.',
      text:'La abuela sale del armario. Caperucita abre la cesta y meriendan juntas.',
      question:'¿Qué hacen la abuela y Caperucita?',options:['Meriendan','Se esconden','Van al bosque'],correct:0}
  ],
  readAloud:{
    cesta:'Había una vez una niña que llevaba siempre una capa roja. Por eso la llamaban Caperucita. Una tarde su madre le dio una cesta con pan y un tarrito de miel. La cesta era para la abuela. «Por ese sendero», le recordó su madre. Caperucita cambió la cesta de mano y se metió entre los árboles.',
    bosque:'A mitad del camino apareció un lobo gris. «¿Adónde vas?», preguntó. «A llevarle la merienda a mi abuela», dijo Caperucita. El lobo se adelantó. Al principio iba despacio, como quien da un paseo. Pero, en cuanto ella dejó de verlo, echó a correr por un atajo. Lo último que vio Caperucita fue la punta de su cola.',
    ventana:'El lobo llegó primero a la casa. Se acercó a la ventana y la abuela lo vio desde dentro. No era su nieta. Antes de que el lobo entrara, la abuela abrió un armario y se escondió allí. Cerró la puerta despacio, sin hacer ruido. En la cama dejó su gorro de dormir, como todas las mañanas.',
    cama:'Cuando llegó Caperucita, el lobo ya estaba en la cama, con el gorro de la abuela puesto. Se había tapado hasta el hocico. «¡Qué orejas tan grandes!», dijo Caperucita. «Son para oírte mejor». «¿Y esa voz tan ronca?». El lobo se aclaró la garganta, pero le salió igual de ronca. Caperucita dejó la cesta en el suelo y dio un paso atrás.',
    ayuda:'«¡Ayuda!», gritó Caperucita. Un guardabosques que pasaba cerca la oyó y entró. En cuanto lo vio, el lobo saltó de la cama. Se le cayó el gorro. El lobo huyó por la puerta. El guardabosques se quedó junto a Caperucita hasta que ya no se oyó ni una pisada.',
    merienda:'Cuando todo quedó en calma, se abrió el armario. Salió la abuela, todavía con su chal en la mano. Caperucita corrió a abrazarla. Después acercaron dos sillas a la mesa. La cesta seguía allí, con el pan y el tarrito de miel. Merendaron juntas. Y esta vez pudieron oír hasta el ruido del pan al partirse.'
  },
  sharedLines:{cesta:'La cesta era para la abuela.',bosque:'El lobo se adelantó.',ventana:'No era su nieta.',cama:'¡Qué orejas tan grandes!',
    ayuda:'El lobo huyó por la puerta.',merienda:'Merendaron juntas.'}
};

export const hoodBackground={
  purpose:'¿Qué hacemos cuando algo que debería resultarnos familiar deja de encajar? Caperucita presta atención a detalles y pide ayuda cuando nota que algo no va bien.',
  world:'El sendero conduce de la casa de Caperucita a la de la abuela. El lobo conoce un camino más corto. La casa tiene una ventana, un armario y una puerta por la que se escapa.',
  depth:'El lector sabe antes que Caperucita que la abuela está en el armario. Así puede seguir el engaño con menos miedo y reconocer la pista de las orejas al mismo tiempo que la niña. Caperucita nota la voz extraña y se aparta antes de pedir ayuda.\n\nLa abuela se protege escondiéndose; Caperucita se protege al llamar. El guardabosques oye la llamada, no trae armas y no persigue al lobo. La merienda vuelve a unir la última imagen con la primera: la cesta sigue ahí, y el motivo de aquel paseo no se pierde.',
  cast:[['Caperucita','Niña de capa roja. Quiere llevar la merienda y reconoce que algo no encaja en casa de su abuela.'],['La abuela','Ve al lobo primero y se pone a salvo en el armario.'],['El lobo gris','Conoce el atajo y se hace pasar por la abuela. Se marcha cuando llega ayuda.'],['La madre y el guardabosques','Una muestra el sendero; el otro acude a la llamada.']],
  before:'La merienda ya está preparada en la cesta. La madre indica el camino que lleva a la casa de la abuela.',
  beats:['Caperucita sale con la cesta y el lobo se adelanta por un atajo.','La abuela se esconde y el lobo ocupa su cama, pero sus orejas y su voz lo delatan.','Caperucita pide ayuda, el lobo sale por la puerta y la abuela vuelve a la mesa con su nieta.'],
  after:'Abuela y nieta comparten el pan y la miel.',
  art:'Acuarela de cuaderno. Conservar la capa roja, la cesta y el gorro de dormir. Mostrar el armario junto a la ventana sin escenas de daño; la puerta es la salida del lobo.',
  talk:'¿En qué momento supiste tú que no era la abuela? ¿Qué fue lo primero que hizo Caperucita cuando le pareció extraño?'
};

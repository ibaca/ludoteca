import {artAsset} from './art-assets.js';

// Canon común. Las fichas de cada cuento cuentan qué cambia en ese episodio.
const worlds={
  alba:{
    premise:'Alba explora el mundo desde el palacio con su unicornio. Se toma en serio una voz pequeña, incluso cuando todos miran otra cosa.',
    places:'El palacio tiene un patio, una cocina y un jardín tras el muro. Su amiga, la nube blanca, conoce las islas que flotan sobre él.',
    rules:'Cada lugar tiene su propia regla. Alba la descubre al observar: no hace falta que alguien la explique de antemano ni que el unicornio resuelva el problema por arte de magia.',
    cast:[['Alba','Princesa curiosa. Lleva corona dorada, capa amarilla y botas verdes.'],['El unicornio','Blanco, con melena lila. Acompaña a Alba y puede actuar por su cuenta.'],['La nube blanca','Amiga del primer cuento y guía de las islas. No es la nubecita lila.']],
    art:'Acuarela suave sobre papel con grano visible. Mantener el pelo oscuro, la corona pequeña, la capa amarilla y las botas verdes de Alba; el unicornio blanco tiene melena lila y cuerno dorado. Bruna pertenece al jardín y Pipo a la cocina.',
    artReference:{
      src:artAsset('./art/referencias/alba-acuarela-original.webp'),width:1024,height:1182,
      alt:'Collage de las primeras cuatro páginas de Alba y el arcoíris perdido: lluvia, charco, nube triste y paraguas.',
      caption:'Las primeras cuatro ilustraciones de Alba y el arcoíris perdido, sin redibujar.'
    }
  },
  rulo:{
    premise:'En el pueblo de Rulo y Luma, algo conocido cambia según cómo se escuche o desde dónde se mire. Los dos aprenden a dejar sitio a lo que otros hacen a su manera.',
    places:'Los faroles marcan la plaza. Un sendero sale de allí hacia el bosque y sus claros. Los objetos que se arreglan vuelven al pueblo, no aparecen resueltos por sorpresa.',
    rules:'Un ruido dice que algo ha pasado, no quién lo hizo ni por qué. La luz ayuda a ver el camino, pero demasiada puede esconder una señal más pequeña.',
    cast:[['Rulo','Robot turquesa, con manos naranjas y antena roja. A veces se adelanta a los hechos; le ayuda pararse y seguir paso a paso.'],['Luma','Unicornio blanco de crin lila, cuerno dorado y cascos morados. Combina juego y observación. Puede ayudar con su cuerno, pero no arregla todo con magia.'],['El robot pequeño','Robot naranja y músico del tambor azul de cuerdas amarillas. Aprendió a tocar con compañía; sigue teniendo ideas propias.']],
    art:'Animación de cuento con movimiento dibujado, faroles cálidos y azules de bosque. Mantener el diseño de Rulo, Luma y el pequeño músico de las primeras escenas del tambor.'
  },
  mara:{
    premise:'Mara, Lía y Ñico viven junto al río. Cuando se apresuran a decidir lo que siente alguien, el juego o la magia pueden cambiar de rumbo.',
    places:'Desde la calle del pueblo se baja al árbol donde duerme Ñico, al puente de piedra y a la orilla rocosa. Los sonidos, sombras y reflejos no siempre vienen del lugar que parece.',
    rules:'La capa de Mara es oscura por fuera y tiene un forro de color. Puede guardar color y devolverlo como luz. La magia cambia lo que se ve, no lo que sienten los demás. Cuando una escena cobra otro sentido, debe haber una pista visible o audible desde antes.',
    cast:[['Mara','Madre y bruja de silueta espigada. Sabe mucha magia; también se equivoca y puede reparar lo que hace.'],['Lía','Hija y payasa. Lleva una nariz roja y suele hacer reír a Ñico.'],['Ñico','Murciélago pequeño y juguetón que imita las muecas de Lía. Busca un camino seguro cuando no ve bien la orilla.']],
    art:'Carboncillo visible sobre papel, con aguadas de acuarela. La lámina conserva la nariz y la barbilla en punta de Mara, su mirada dulce, la coleta central de Lía y el tamaño de Ñico. Sin emojis dentro del dibujo.',
    artReference:{
      src:artAsset('./art/referencias/mara-carboncillo-original.webp'),width:1920,height:1074,
      alt:'Collage de las páginas 1, 2, 3, 4, 8 y 10 del primer cuento de Mara: paseo, chapuzón, trueno, casita, puente de luz y charcos.',
      caption:'Seis escenas del primer cuento. La coleta de Lía se ha unificado solo en la referencia, no en las páginas del cuento.'
    }
  },
  teo:{
    premise:'Teo recorre un mar de islas con la capitana Vega. En sus mapas caben los caminos nuevos y también las cosas que no se podían ver al pasar deprisa.',
    places:'El barco guarda los mapas para quien venga después. Las islas tienen canales, playas y rutas que cambian; cada animal tiene sus propios pasos y refugios.',
    rules:'Un mapa recoge lo que alguien vio en un momento: puede estar bien dibujado y necesitar una corrección. Vega pone límites seguros y Teo observa a los dinosaurios antes de acercarse.',
    cast:[['Teo','Grumete de pelo rizado, chaleco verde azulado y pañuelo coral. Le gusta dibujar mapas. Aprende a corregirlos sin que eso le quite valor a su primera idea.'],['Vega','Capitana de casaca azul con borde dorado. Conoce el barco y deja a Teo mirar y decidir dentro de límites seguros.'],['El pequeño triceratops','Tiene motas doradas. Vive con su manada; puede cruzarse con Teo, pero no es su mascota.']],
    art:'3D estilizado con trazos de manga para marcar un movimiento, una pista o una reacción. Conservar a Teo, a Vega, el barco y las motas doradas. Sin emojis dentro del dibujo.'
  }
};
export const storySeriesWorld=id=>worlds[id];

// Cada instrucción corresponde a un único gesto. Coordenadas de un papel 420 × 380.
const step=(instruction,d,x,y)=>({instruction,d,x,y});
const color=(name,hex)=>({name,hex});
export const drawings=[
  {id:'unicornio',title:'Unicornio',
    palette:[color('Rosa','#F6A8D0'),color('Rosa oscuro','#CE679C'),color('Lila','#BAA0EF'),color('Morado','#7760BB'),color('Azul cielo','#8BC9F4'),color('Turquesa','#55C9CB'),color('Amarillo','#F9D56A'),color('Melocotón','#F7BFA6')],
    sketch:{until:10,paths:['M151 140 C151 79 183 57 224 80 C263 102 259 169 221 193 C183 217 151 194 151 140 Z','M146 130 Q201 116 252 137'],hint:'Fíjate en el óvalo y la rayita: ayudan a colocar el ojo.'},
    shadeHint:'Prueba el rosa claro en la melena y un rosa más oscuro en un lado.',
    steps:[
    step('Haz una curva para la frente.','M239 80 Q195 51 171 99 Q155 124 136 137',239,80),
    step('Dibuja el hocico redondito.','M136 137 Q112 147 91 149 Q75 169 89 190 Q99 205 119 204',136,137),
    step('Dibuja la mandíbula con una curva.','M119 204 Q153 210 187 205',119,204),
    step('Dibuja una oreja como una hoja.','M239 80 Q242 33 277 42 Q281 77 259 99',239,80),
    step('Ahora el cuerno, como un triángulo largo.','M186 77 L180 22 L216 68',186,77),
    step('Haz una rayita en el cuerno.','M183 43 L195 41',183,43),
    step('Haz otra rayita un poquito más abajo.','M185 60 L207 54',185,60),
    step('Haz una curva para el ojo.','M163 119 Q176 105 190 118',163,119),
    step('Dibuja una naricita.','M101 165 Q107 159 113 165',101,165),
    step('Una curva pequeña para la sonrisa.','M97 185 Q111 193 124 184',97,185),
    step('Baja con una curva para el cuello.','M187 205 Q196 247 165 295',187,205),
    step('Dibuja el otro lado del cuello.','M274 100 Q315 160 294 207 Q279 244 322 295',274,100),
    step('Dibuja una melena con ondas grandes.','M259 99 Q322 89 335 128 Q348 159 327 178 Q353 207 333 236 Q363 263 336 291',259,99),
    step('Añade otra onda dentro de la melena.','M280 120 Q306 147 304 176 Q304 208 319 230',280,120),
    step('Une la parte de abajo del cuello.','M165 295 Q237 328 336 291',165,295),
    step('¡Haz una estrella mágica a su lado!','M76 236 L82 253 L100 253 L86 264 L91 281 L76 271 L61 281 L66 264 L52 253 L70 253 Z',76,236)
  ]},
  {id:'sirena',title:'Sirena',
    palette:[color('Menta','#9DE3BC'),color('Verde mar','#369B92'),color('Turquesa','#56C8D6'),color('Azul océano','#4E83CE'),color('Coral','#F18D91'),color('Rosa','#EEB1D0'),color('Piel clara','#F6C5A8'),color('Castaño','#A86E57'),color('Amarillo','#F6D46A')],
    sketch:{until:7,paths:['M150 91 C150 56 246 56 246 91 C257 133 225 156 200 156 C174 156 140 133 150 91 Z','M200 65 L200 155','M151 110 L245 110'],hint:'Mira la rayita de los ojos: así quedan a la misma altura.'},
    shadeHint:'Pinta la cola con menta y añade un poquito de verde mar por un lado.',
    steps:[
    step('Haz una curva redonda para la cara.','M153 75 Q135 111 157 137 Q181 165 210 151 Q245 137 245 91',153,75),
    step('Dibuja el pelo de arriba.','M153 75 Q161 26 208 34 Q250 33 261 78 Q237 92 213 72 Q194 101 153 75',153,75),
    step('Baja el pelo con una onda larga.','M150 76 Q114 108 122 151 Q130 181 110 203 Q151 224 170 168',150,76),
    step('Dibuja el pelo del otro lado.','M261 78 Q280 126 263 151 Q254 175 289 204 Q249 224 234 164',261,78),
    step('Haz una curva pequeña para un ojo.','M167 111 Q178 100 189 111',167,111),
    step('Haz lo mismo para el otro ojo.','M210 111 Q221 100 232 111',210,111),
    step('Haz una sonrisa.','M189 133 Q200 143 211 133',189,133),
    step('Dibuja un brazo hacia fuera.','M176 155 Q154 164 129 158 L92 135 Q85 128 81 135 Q78 143 90 151 L135 180 L167 177',176,155),
    step('Ahora el otro brazo.','M225 155 Q249 164 270 150 L306 126 Q315 121 319 130 Q323 138 310 146 L270 174 L236 177',225,155),
    step('Dibuja el cuerpo hasta la cintura.','M167 177 Q174 206 171 217 Q201 230 232 217 Q227 195 236 177',167,177),
    step('Haz dos curvas para la parte de arriba.','M170 186 Q182 171 200 191 Q218 171 233 186',170,186),
    step('Baja la cola con una curva grande.','M171 217 Q137 252 177 287 Q216 318 264 301',171,217),
    step('Dibuja el otro lado de la cola.','M232 217 Q219 259 264 286',232,217),
    step('Haz una aleta como dos hojas.','M264 286 Q276 247 310 250 Q320 276 280 296 Q327 293 329 325 Q288 338 264 301',264,286),
    step('Dibuja una escama como una sonrisa.','M181 242 Q193 257 205 242',181,242),
    step('Añade otra escama debajo.','M190 262 Q202 277 214 262',190,262),
    step('Y una última escama.','M212 282 Q224 297 236 282',212,282),
    step('¡Dibuja una burbuja junto a la sirena!','M77 72 A12 12 0 0 1 77 96 A12 12 0 0 1 77 72',77,72)
  ]}
];
export const drawingGame={kind:'drawing',id:'aprendo-dibujar',screen:'dibujar',title:'Aprendo a dibujar',icon:'🎨',description:'Dibuja despacito, un trazo cada vez, con ayuda de la voz.',action:'Elegir dibujo',views:{catalogo:{restart:false},taller:{keys:drawings.map(d=>d.id),back:{view:'catalogo',label:'Elegir dibujo'},restart:false}}};

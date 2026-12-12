// Abstract paper-cut vignettes for adventures without raster illustrations.
const themes={
  forest:['#15203c','#33536b','#f4e3a8','#3a816f','#20413d'],
  elf:['#43283b','#a76458','#f7d8a4','#779078','#465345'],
  lantern:['#202844','#505879','#f8ca87','#7b8b92','#3c4259'],
  pizza:['#6d3029','#bb684e','#ffe0a6','#a8966a','#654733']
};
const tree='<path d="M56 2 15 83h23L6 139h100l-32-56h23L56 2zm-6 133h13v30H50z"/>';
const figures={
  moon:'<path d="M402 54a57 57 0 1 1-55 88 69 69 0 0 0 55-88z"/>',
  river:'<path d="M0 315c116 10 151-34 235-41 136-11 184 63 365-8v63c-167 47-241-17-357-11C140 323 113 352 0 364z"/>',
  bridge:'<path fill-rule="evenodd" d="M110 315v-43q190-222 380 0v43h-48c-65-139-219-139-284 0z"/>',
  cave:'<path fill-rule="evenodd" d="M117 329 176 174 294 100l102 61 87 168h-99l-22-99-70-34-68 42-15 91z"/>',
  chorus:'<path d="M215 236v-86l48-13v72c0 12-29 21-40 12-v12l28-7v-51l-24 6v68c0 14-34 25-41 13-6-12 13-21 29-20zm104-60v-62l54 14v13l-42-10v57c0 15-35 22-38 9-4-10 12-19 26-21z"/>',
  tree:'<path d="m300 94-87 105h31l-62 73h236l-62-73h31zm-13 169h26v59h-26z"/><path d="m300 65 9 22 24 2-18 15 6 22-21-12-21 12 6-22-18-15 24-2z"/>',
  star:'<path d="m300 100 19 43 47 4-36 29 11 46-41-25-41 25 11-46-36-29 47-4z"/>',
  house:'<path fill-rule="evenodd" d="M170 212 300 110l130 102h-35v99H205v-99zm65 36v38h37v-38zm58-19v82h38v-82zm52 19v38h32v-38z"/>',
  lantern:'<path fill-rule="evenodd" d="M276 130a24 24 0 0 1 48 0v14h-14v-14a10 10 0 0 0-20 0v14h-14zM240 151h120v18H240zm16 24h88l18 90H238zm21 18-9 52h63l-9-52zM232 270h136v16H232z"/>',
  tower:'<path fill-rule="evenodd" d="M244 159 300 82l56 77h-19l21 151H242l21-151zm41 27v33h30v-33z"/><path d="M294 97h12V44h-12z"/>',
  plate:'<ellipse cx="300" cy="254" rx="157" ry="38"/><path d="M184 232q116-164 232 0-116 61-232 0z"/>',
  oven:'<path fill-rule="evenodd" d="M196 310v-75a104 104 0 0 1 208 0v75zm44-26h120v-49a60 60 0 0 0-120 0z"/>',
  bowl:'<path d="M178 192h244q-14 102-122 102t-122-102zm52 109h140v15H230z"/>'
};
const motif={
  'elf-start':'house','elf-lounge':'star','elf-sofa':'star','elf-kitchen':'bowl','elf-cup':'bowl','elf-tree':'tree','elf-basket':'tree',
  'lantern-start':'house','lantern-river':'river','lantern-bridge':'bridge','lantern-garden':'tree','lantern-shed':'house',
  'lantern-workshop':'lantern','lantern-tower':'tower','lantern-plaza':'lantern',
  'pizza-1':'house','pizza-2':'bowl','pizza-3':'bowl','pizza-4':'plate','pizza-5':'oven','pizza-6':'plate'
};
export function familyBookArt(key) {
  const [theme,scene]=key.split('-');
  const [sky,horizon,light,hill,ground]=themes[theme]??themes.forest;
  const figure=figures[motif[key]??scene]??figures.star;
  return '<svg class="family-book-art" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
    '<path fill="'+sky+'" d="M0 0h600v400H0z"/><path fill="'+horizon+'" d="M0 187Q149 74 280 193q161-105 320 12v195H0z"/>'+
    '<circle fill="'+light+'" opacity=".22" cx="300" cy="171" r="115"/>'+
    '<path fill="'+hill+'" d="M0 306q154-103 293-30 138-48 307-35v159H0z"/>'+
    '<g fill="'+light+'">'+figure+'</g><g fill="'+ground+'"><g transform="translate(-19 228)">'+tree+'</g>'+
    '<g transform="translate(508 220) scale(1.05)">'+tree+'</g><path d="M0 354q168-32 303 4 136-26 297-18v60H0z"/></g></svg>';
}

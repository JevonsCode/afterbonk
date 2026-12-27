// Hand-built, independently destructible wooden models. All dimensions in tabletop units.
const red='#dc3823',scarlet='#fa5630',darkRed='#92231f',ink='#1e3849',teal='#197072',jade='#328e82'
const gold='#ffc552',paper='#fff0cc',cedar='#784036',bark='#552f32',cream='#ffdca0'
const stone='#908a85',granite='#b3a594'
const sphere={shape:'ball'}, round={shape:'cylinder'}, peak={shape:'pyramid'}, gable={shape:'roof'}
const pair=[-1,1]
const cube=(b,x,y,z,w,h,d,c,trim=[],opts={})=>b(x,y+h/2,z,w,h,d,c,{...opts,trim})
function ember(b,x,y,z,s=.76){
  cube(b,x,y,z,s,s,s,'#fb4b1e',[],{kind:'pop'})
}
// Rounded clusters of petals on joined lacquer branches
function cherry(b,x,z,k=1,hue=0){
 const blooms=[['#ef6484','#ff8ca5','#ffb9bd','#ffd2cb'],['#db4076','#fa6289','#ff8897','#ffacbc']][hue]
 const add=(a,y,c,w,h,d,color,opts={},trim=[])=>b(x+a*k,y*k,z+c*k,w*k,h*k,d*k,color,{
  ...opts,trim:trim.map(q=>[...q.slice(0,6).map(v=>v*k),...q.slice(6)])})
 add(0,.19,0,1.2,.38,1.08,'#63864e',round,[
   [.33,.03,.37,.55,.36,.44,'#91bd58',sphere],[-.32,.14,-.35,.45,.34,.41,'#99c963',sphere]
 ])
 add(0,.98,0,.38,1.2,.4,bark,round,[
  [-.29,.32,.09,.18,1.11,.17,cedar,{rz:.76}], [.39,.51,-.14,.18,1.29,.18,bark,{rz:-.93}],
  [.04,.67,.22,.14,.84,.15,cedar,{rx:.43}]
 ])
 add(0,1.69,0,1.85,.22,.64,bark,{},[[-.76,.22,0,.2,.53,.17,cedar,{rz:.5}],[.77,.26,0,.2,.6,.18,cedar,{rz:-.42}]])
 for(const [a,y,c,w,h,d,s] of [[-.67,2.24,.11,1.32,.9,1.39,1],[.66,2.33,-.07,1.31,1.06,1.38,0],[0,3.27,-.15,1.56,.82,1.42,2]]){
  add(a,y,c,w,h,d,blooms[s],sphere,[
    [.28*w,.12*h,.21*d,w*.65,h*.83,d*.62,blooms[Math.min(3,s+1)],sphere],
    [-.21*w,-.18*h,.3*d,w*.66,h*.74,d*.57,blooms[Math.max(0,s-1)],sphere],
    [-.25*w,.18*h,-.17*d,w*.57,h*.75,d*.8,blooms[Math.min(3,s+1)],sphere],

  ])
 }
}
function lamp(b,x,z,k=1){
 cube(b,x,0,z,.5*k,.23*k,.5*k,stone,[],round)
 cube(b,x,.23*k,z,.22*k,.55*k,.22*k,granite,[[0,.23*k,0,.51*k,.11*k,.51*k,stone]],round)
 cube(b,x,.78*k,z,.34*k,.36*k,.34*k,gold,pair.map(s=>[s*.17*k,0,.17*k,.045*k,.35*k,.05*k,cedar]))
 cube(b,x,1.14*k,z,.67*k,.28*k,.67*k,ink,[[0,.18*k,0,.16*k,.18*k,.16*k,granite,sphere]],peak)
}
function torii(b,x,z,k=1){
 for(const s of pair){
  cube(b,x+s*.66*k,0,z,.35*k,.36*k,.35*k,ink,[],round)
  cube(b,x+s*.66*k,.36*k,z,.23*k,1.12*k,.23*k,red,[[0,-.49*k,0,.25*k,.09*k,.25*k,gold,round]],round)
 }
 cube(b,x,1.48*k,z,1.86*k,.12*k,.21*k,scarlet)
 for(const s of pair)cube(b,x+s*.66*k,1.6*k,z,.22*k,.27*k,.21*k,red,[],round)
 cube(b,x,1.87*k,z,2.07*k,.15*k,.33*k,red,[[0,-.21*k,.03*k,.3*k,.42*k,.19*k,ink],[0,-.22*k,.14*k,.14*k,.22*k,.04*k,gold]])
 cube(b,x,2.02*k,z,2.26*k,.12*k,.42*k,ink,pair.map(s=>[s*1.14*k,.035*k,0,.35*k,.12*k,.42*k,ink,{rz:s*.21}]))
}
function eave(b,x,y,z,w,d,k=1){
 const trim=[
  [0,-.135*k,0,w*.91,.12*k,d*.91,scarlet],
  [0,-.076*k,0,w*.99,.045*k,d*.99,gold],
  [0,.11*k,0,w*.95,.1*k,d*.94,teal]
 ]
 for(const s of pair)for(const t of pair){
   trim.push([s*w*.46,.082*k,t*d*.45,w*.19,.16*k,d*.17,ink,{rz:s*.28,rx:-t*.21}])
   trim.push([s*w*.542,.21*k,t*d*.515,.14*k,.17*k,.14*k,gold,sphere])
 }
 cube(b,x,y,z,w,.17*k,d,ink,trim)
 cube(b,x,y+.17*k,z,w*.83,.16*k,d*.8,teal,[[0,.11*k,0,w*.71,.09*k,d*.73,jade]])
}
function pagoda(b){
 const z=-.28
 for(let i=-1;i<=1;i++)cube(b,i*1.44,0,z,1.44,.43,3.63,i?granite:stone)
 for(let j=0;j<3;j++)cube(b,0,0,1.7+j*.32,1.84-j*.06,.36-j*.12,.32,j%2?granite:stone)
 let y=.43
 for(let tier=0;tier<5;tier++){
   const k=1-tier*.085,w=4.71*k,d=3.95*k,h=[1.3,1.08,.95,.87,.78][tier]
   const coreW=2.62*k,coreD=2.08*k
   const trim=[]
   for(const s of pair){
     for(let i=-1;i<=1;i++){
       trim.push([coreW*i*.31,0,s*(coreD/2+.016),.53*k,h*.66,.04,ink])
       trim.push([coreW*i*.31,0,s*(coreD/2+.043),.41*k,h*.52,.027,tier%2?cream:gold])
       if(s>0)trim.push([coreW*i*.31,0,s*(coreD/2+.066),.061*k,h*.58,.033,cedar])
     }
     trim.push([s*(coreW/2+.01),0,0,.07,h*.57,coreD*.73,darkRed])
     for(const i of [-1,1])trim.push([s*(coreW/2+.052),0,i*.305*k,.035,h*.42,.45*k,cream])
   }
   cube(b,0,y,z,coreW,h,coreD,tier%2?'#fff3d1':paper,trim)
   for(const s of pair)for(const t of pair){
      cube(b,s*1.55*k,y,z+t*1.27*k,.27*k,h,.27*k,red,[
      [0,h*.35,0,.41*k,.135,.41*k,scarlet],
      [0,-h*.39,0,.3*k,.105,.3*k,gold]
     ],round)
   }
   if(tier===0){
    ember(b,0,y,1.18,.8)
    for(const s of pair)cube(b,s*.91,y,1.11,.36,.75,.36,darkRed,[
     [0,.15,.09,.36,.56,.38,scarlet,sphere],[0,.12,.096,.376,.155,.39,gold,round]
    ],round)
   }else{
    for(const t of pair)cube(b,0,y,z+t*1.32*k,2.82*k,.16,.16,red,[
     [0,.18,0,2.91*k,.08,.11,scarlet],...[-1,0,1].map(i=>[i*.91*k,.11,0,.074,.27,.077,red])
    ])
   }
   y+=h
   eave(b,0,y,z,w,d,k);y+=.33*k
 }
 cube(b,0,y,z,2.73,.61,2.3,ink,[[0,.01,0,2.12,.6,1.9,teal,peak]],peak)
 y+=.61
 cube(b,0,y,z,.15,.95,.15,gold,[...Array.from({length:5},(_,i)=>[0,-.34+.139*i,0,.49-i*.058,.067,.49-i*.058,gold,round]),
  [0,.499,0,.24,.29,.24,gold,sphere]],round)
 cherry(b,-3.99,-.63,1.12)
 cherry(b,3.93,-.88,1.24,1)
 torii(b,-3.38,1.79,1.08)
 lamp(b,2.07,2.16,1.12)
 lamp(b,4.68,1.56,.83)
 ember(b,3.44,0,1.57,.9)
}
export const landsA=[{name:'樱下五重塔',theme:'sakura',build:pagoda}]
// A shrine keeper in three porcelain courses, one paw raised.
const coin=(x,y,z,r,c)=>[x,y,z,r,.08,r,c,{shape:'cylinder',rx:Math.PI/2}]
const jewel=(x,y,z,w,c,h=w,d=w)=>[x,y,z,w,h,d,c,sphere]
function paperLight(b,x,y,z,s=1){
 cube(b,x,y,z,.51*s,.1*s,.51*s,ink,[],round)
 cube(b,x,y+.1*s,z,.65*s,.75*s,.65*s,scarlet,[
   [0,-.19*s,0,.594*s,.055*s,.594*s,gold,round],
   [0,.19*s,0,.594*s,.055*s,.594*s,gold,round],
   [0,0,.31*s,.17*s,.17*s,.055*s,paper,{rz:.785}]],sphere)
 cube(b,x,y+.85*s,z,.44*s,.1*s,.44*s,ink,[],round)
}
function fortune(b){
 const pearl='#fff5d8',white='#fff9ed',melon='#ed9150',plum='#ed4760'
 cube(b,-1.1,0,-.23,4.03,.4,3.65,ink)
 cube(b,-1.1,.4,-.23,3.85,.19,3.52,gold)
 for(let i=-1;i<=1;i++)cube(b,-1.1+i*1.24,.59,-.23,1.24,.46,3.47,i?red:darkRed,[
   [0,-.15,1.74,1.22,.065,.04,gold],...[-1,0,1].map(m=>coin(m*.38,0,1.76,.19,gold))])
 for(let s of pair)cube(b,-1.1+s*.91,1.05,.14,1.65,.71,2.65,white,
   [-1,0,1].map(i=>jewel(i*.39,0,1.14,.44,i===0?paper:pearl,.58,.49)))
 cube(b,-1.1,1.76,-.27,2.65,.89,2.41,pearl,[
   jewel(0,-.08,1.17,2.06,cream,1.26,.44),jewel(-1,-.36,-.93,.92,melon,.75,.93)
 ],round)
 cube(b,-1.1,2.65,-.27,2.43,.84,2.32,white,[
   jewel(-.96,.08,.9,1.11,pearl,1.59,.88),
   jewel(.98,-.15,.87,.84,pearl,1.19,.83),
   jewel(.48,-.38,1.31,1.11,'#ffb327',1.65,.22),
   jewel(.48,-.36,1.38,.93,gold,1.4,.19),
   [.48,-.34,1.497,.125,.93,.04,cedar],
   ...[-1,0,1].map(j=>[.48,-.34+j*.28,1.497,.56,.08,.04,cedar]),
 ],round)
 // The paw is supported on the edge of the cushion, separate from the head.
 cube(b,-3.15,1.05,.04,.61,.82,.71,melon,[],round)
 cube(b,-3.15,1.87,.04,.63,1.46,.74,pearl,[],round)
 cube(b,-3.15,3.33,.04,.64,.95,.7,white,[[0,.29,0,.71,.14,.77,red,round]],round)
 cube(b,-3.15,4.28,.04,.91,1.05,.92,pearl,[
    jewel(0,-.09,.42,.39,plum,.38,.1),
    ...[-1,0,1].map(i=>jewel(i*.216,.21-Math.abs(i)*.055,.411,.16,'#ff8c93',.166,.085))
 ],sphere)
 cube(b,-1.1,3.49,-.27,2.41,.32,2.42,red,[
   [0,.08,0,2.44,.053,2.45,gold,round],jewel(0,-.1,1.31,.52,gold),
   coin(0,-.18,1.56,.125,ink)
 ],round)
 // Eyes, snout and whiskers are inset into a broad rounded mask.
 const face=[jewel(0,.07,0,3.1,white,2.54,2.64),jewel(.46,.91,.53,1.19,melon,.74,1.21),
   jewel(-.01,-.195,1.362,.225,'#dc5058',.144,.1)]
 for(let s of pair){
   face.push(jewel(.63*s,.064,1.19,.31,bark,.432,.155),jewel(.63*s-.045,.14,1.266,.094,white),
     jewel(.91*s,-.288,1.035,.4,'#ff9495',.184,.144),
     jewel(.156*s,-.316,1.26,.378,bark,.295,.115),
     jewel(.156*s,-.28,1.278,.374,white,.27,.125))
   for(let j of [-1,1]) face.push([1.226*s,-.215+j*.111,.96,.406,.048,.064,bark,{rz:s*j*.24}])
 }
 cube(b,-1.1,3.81,-.27,2.59,2.19,2.23,pearl,face,sphere)
 for(let s of pair)cube(b,-1.1+s*.91,6,-.27,.96,.84,.86,s>0?ink:melon,[
   [0,-.11,.197,.69,.74,.61,pearl,peak],[0,-.17,.243,.516,.62,.57,plum,peak]
 ],peak)
 torii(b,2.83,-.99,1.89)
 for(let s of pair)paperLight(b,2.8+s*1.21,0,1.36,1.35)
 cube(b,2.79,0,1.39,1.35,.49,1.16,cedar,[-1,0,1].map(i=>[.41*i,0,.57,.11,.45,.1,gold]))
 ember(b,2.79,.49,1.39,.91)
 ember(b,-1.85,0,2.19,.75)
 lamp(b,-4.66,.77,1.13)
 lamp(b,4.97,.03,1.14)
 cherry(b,-4.22,-1.55,.85,1)
 for(let x of [-.48,.24])paperLight(b,x,0,2.15,.79)
}
landsA.push({name:'招财猫大社',theme:'sakura',build:fortune})

function lattice(w,h,d,c=cream){
 const rows=[]
 for(let s of pair){
  const z=s*d/2
  rows.push([0,0,z,w*.87,h*.76,.07,darkRed],[0,0,z+s*.042,w*.81,h*.62,.04,c])
  for(let i=-2;i<=2;i++) rows.push([w*i*.15,0,z+s*.076,.054,h*.71,.07,cedar])
  rows.push([0,0,z+s*.076,w*.84,.061,.04,red])
  rows.push([s*w/2,0,0,.07,h*.57,d*.64,cedar],[s*(w/2+.04),0,0,.058,h*.49,d*.5,c])
 }
 return rows
}
function bathhouse(b){
 const z=-.8
 // Uneven row of warm paper-lit buildings on one stone foundation.
 for(let i=-1;i<=1;i++){
   let x=-.79+2.56*i
   cube(b,x,0,z,2.56,.44,3.09,stone,[-1,1].map(j=>[j*.63,0,1.55,1.2,.36,.05,granite]))
   for(let j=0;j<2;j++){
    const y=.44+j*1.64
    cube(b,x,y,z,2.12,1.37,2.56,paper,lattice(2.12,1.37,2.56,j?'#ffb23e':gold))
    for(let s of pair)for(let t of pair) cube(b,x+s*1.16,y,z+t*1.33,.19,1.37,.19,red)
    cube(b,x,y+1.37,z,2.56,.27,3.15,cedar,[[0,.085,0,2.56,.06,3.22,gold]])
    if(j) cube(b,x,y,z+1.52,2.49,.19,.14,red,[
      [0,.32,0,2.49,.083,.13,scarlet],...[-1,0,1].map(k=>[.94*k,.16,0,.08,.39,.09,red])
    ])
   }
 }
 eave(b,-.79,3.72,z,8.23,3.91)
 cube(b,-.79,4.05,z,3.58,1.31,2.34,paper,lattice(3.58,1.31,2.34,gold))
 for(const s of pair){
   for(const t of pair) cube(b,-.79+s*1.92,4.05,z+t*1.27,.21,1.31,.21,red)
   cube(b,-.79+s*2.69,4.05,z,1.29,.96,2.16,teal,[],gable)
 }
 eave(b,-.79,5.36,z,4.81,3.75,.89)
 cube(b,-.79,5.654,z,3.95,.94,2.6,teal,[
   [0,.49,0,4.22,.21,.25,ink],[-1.95,.66,0,.28,.31,.29,gold,sphere],[1.95,.66,0,.28,.31,.29,gold,sphere],
   [0,-.07,1.31,2.54,.78,.1,scarlet,gable],coin(0,-.18,1.42,.4,gold)
 ],gable)
 // Smokestack, billowing steam and rooftop pipes.
 for(let i=0;i<8;i++){
   const size=1.37-i*.072
   cube(b,4.04,i*.89,-1.25,size,.89,size,i%2?'#be5140':'#df7052',
     [[0,.35,0,size+.04,.092,size+.04,i===7?gold:darkRed,round]],round)
 }
 cube(b,4.04,7.12,-1.25,1.08,.29,1.08,ink,[jewel(0,.5,0,.7,'#e9f7e5'),jewel(.44,.87,-.05,.89,'#fff6de')],round)
 for(let i=0;i<3;i++)cube(b,5.08,i*.74,-1.22,.36,.74,.36,'#c1804f',[[0,.31,0,.43,.1,.43,gold,round]],round)
 // Gate curtains and ember barrels.
 for(let s of pair)cube(b,-.79+s*1.28,0,z+2.11,.23,1.82,.23,cedar,[],round)
 cube(b,-.79,1.82,z+2.11,3.14,.19,.72,ink,[-1,0,1].flatMap(i=>[
   [i*.73,-.46,.23,.655,.82,.082,'#284878'],coin(i*.73,-.45,.3,.343,paper)
 ]))
 ember(b,-.79,0,1.46,.92)
 paperLight(b,-3.74,0,1.52,1.56)
 paperLight(b,1.51,0,1.52,1.48)
 // Outdoor bath emerges from its own staves.
 cube(b,3.85,0,1.94,2.58,.8,2.12,'#bb7043',[
   [0,.3,0,2.65,.13,2.19,cedar,round],[0,-.26,0,2.65,.13,2.19,cedar,round]
 ],round)
 cube(b,3.85,.8,1.94,2.38,.12,2.03,'#6ce7da',[jewel(-.6,.2,.23,.36,paper),jewel(-.26,.34,.47,.45,'#c6fff2'),jewel(.54,.6,-.05,.54,'#bcf4df')],{shape:'cylinder',kind:'glass'})
 ember(b,3.94,.92,1.95,.76)
 lamp(b,-4.97,1.85,1.06)
}
landsA.push({name:'山间汤屋',theme:'sakura',build:bathhouse})

// The night watch. Segmented indigo armour, gilt crescent, and a parade sword.
function battle(b){
 const lacquer='#272039',blue='#2b426a',steel='#a9d6ec',night='#102a42',warm='#ef9970'
 const bolts=(n,d,c=gold)=>Array.from({length:n},(_,i)=>jewel((i-(n-1)/2)*.32,0,d/2+.02,.09,c,.09,.073))
 for(let s of pair){
   cube(b,s*.91,0,.25,1.5,.43,1.88,night,[[0,-.09,0,1.57,.074,1.9,gold]])
   cube(b,s*.91,.43,0,1.14,.34,1.27,scarlet,bolts(3,1.27))
   for(let i=0;i<2;i++)cube(b,s*.91,.77+i*.34,0,1.23,.34,1.41,i?blue:night,[[0,.12,0,1.27,.055,1.44,red]])
   for(let i=0;i<3;i++)cube(b,s*.91,1.45+i*.295,0,1.78-i*.18,.295,1.8-i*.074,i%2?blue:night,[
    ...bolts(4,1.8-i*.074),[0,-.119,0,1.81-i*.18,.036,1.82-i*.074,red]
   ])
 }
 cube(b,0,2.335,0,3.16,.34,2.16,red,[[0,-.13,0,3.19,.065,2.2,gold],coin(0,0,1.1,.49,gold)])
 for(let i=0;i<3;i++){
   const w=2.84+.14*i
   cube(b,0,2.675+i*.35,-.261,w,.35,1.36,blue,[[0,-.119,0,w+.02,.06,1.4,night]])
   for(const s of pair)cube(b,s*.954,2.675+i*.35,.74,.92,.35,.64,night,[
    ...bolts(3,.64),[0,-.114,0,.91,.047,.687,i?red:gold]
   ])
 }
 ember(b,0,2.675,.75,.66)
 cube(b,0,3.725,0,4.12,.31,1.88,gold,[[0,-.04,.95,3.89,.16,.08,red]])
 for(let s of pair){
   const x=s*2.4
   // Short weapon stands keep the two removable arms grounded.
   cube(b,x,0,.18,1.13,.25,1.1,cedar)
   cube(b,x,.25,.18,.57,1.51,.52,darkRed,[[0,.64,0,.87,.1,.72,gold]])
   cube(b,x,1.76,.18,1.06,.63,1.12,ink,[[0,-.178,0,1.08,.08,1.15,gold]])
   cube(b,x,2.39,.18,.95,.72,.96,warm,[...[-1,0,1].map(i=>[i*.24,.01,.454,.211,.57,.22,cream])])
   cube(b,x,3.11,.18,1.04,.615,1.11,red,[[0,-.17,0,1.09,.1,1.21,night]])
   cube(b,x+s*.235,3.725,.18,1.14,.31,1.36,red,bolts(3,1.36))
   for(let i=0;i<2;i++)cube(b,s*(2.35-.07*i),4.035+.3*i,.13,1.61-i*.19,.30,1.86,night,[
    ...bolts(4,1.86),[0,-.109,0,1.62-i*.19,.06,1.88,i?red:gold]
   ])
 }
 cube(b,0,4.035,-.11,2.21,.48,1.78,red,[[0,-.166,0,2.25,.102,1.85,darkRed]])
 cube(b,0,4.515,0,2.52,1.49,2.05,night,[
   [0,-.289,1.034,1.68,.55,.16,red], [0,-.23,1.13,.98,.16,.102,ink],
   ...[-2,-1,0,1,2].map(i=>[i*.188,-.23,1.183,.074,.15,.037,paper]),
   [0,.072,1.035,.29,.48,.28,scarlet,peak],
   ...pair.flatMap(s=>[
     [s*.58,.245,1.056,.81,.384,.087,gold,{rz:s*.29}],
     [s*.56,.245,1.103,.19,.29,.074,ink],
     [s*.56,.47,1.14,1.126,.14,.15,red,{rz:s*.305}],
     [s*.78,-.228,1.206,.223,.496,.239,paper,{shape:'cone',rz:-s*.24}],
     [s*1.24,-.13,.06,.38,1.66,1.82,blue,{rz:s*.146}],
     [s*1.29,-.635,.02,.48,.12,1.99,gold]
   ])
 ])
 cube(b,0,6.005,0,3.77,.31,2.96,lacquer,[
  [0,-.104,0,3.81,.059,2.99,gold],[0,.089,0,3.88,.079,3.04,red],
  coin(0,.258,1.53,.68,gold),coin(0,.258,1.59,.431,scarlet),
  ...pair.flatMap(s=>[
   [s*.77,.37,1.586,1.31,.25,.175,gold,{rz:s*.269}],
   [s*1.57,.819,1.56,.936,.229,.176,gold,{rz:s*.85}],
   [s*2.001,1.529,1.562,.233,.984,.176,gold,{shape:'cone',rz:-s*.278}],
   [s*1.847,.24,0,.968,.215,2.76,lacquer,{rz:s*.48}]
  ])
 ])
 cube(b,0,6.315,0,3.15,.57,2.83,blue,[[0,.02,0,3.23,.072,2.91,night,round]],round)
 cube(b,0,6.885,0,2.65,.91,2.51,night,[[0,.265,0,1.85,.082,1.83,red,round]],{shape:'cone'})
 cube(b,0,7.795,0,.36,.37,.36,gold,[],sphere)
 // Steel blade and striped scabbard.
 cube(b,4.24,0,.64,1.31,.33,1.5,cedar)
 cube(b,4.24,.33,.64,.37,2.49,.4,red,Array.from({length:6},(_,i)=>[0,i*.35-1,0,.42,.116,.45,ink]))
 cube(b,4.24,2.82,.64,1.22,.23,.82,gold)
 for(let j=0;j<3;j++)cube(b,4.24,3.05+j*1.01,.64,.37,1.01,.235,steel,
    [[.141,0,.123,.091,1.01,.03,paper]],{kind:'metal'})
 cube(b,4.24,6.08,.64,.37,.73,.235,steel,[],peak)
 // Bamboo banners
 for(let j=0;j<4;j++)cube(b,-4.11,j*1.49,-.355,.21,1.49,.21,cedar,[[0,.62,0,.25,.117,.25,gold,round]],round)
 cube(b,-4.11,5.96,-.355,1.98,.17,.23,gold,[
   [0,-1.79,.23,1.61,3.61,.067,paper],coin(0,-1.3,.271,1.04,red),
   ...pair.map(s=>[.665*s,-1.85,.271,.089,3.46,.04,darkRed]),[0,-2.97,.271,1.42,.123,.045,darkRed]
 ])
 ember(b,-4.6,0,1.31,.83)
 paperLight(b,-3.61,0,1.35,1.05)
}
landsA.push({name:'月轮大将军',theme:'sakura',build:battle})

// The Aegean. Matte white plaster, outdoor blue shutters, glazed roof tiles.
const plaster='#fff4d8',chalk='#fffcf1',sunrock='#dac7a4',cobalt='#1959b1',azur='#2691e7',aqua='#32ced0'
const orange='#ed763e',oak='#ae6030',chestnut='#682f21',linen='#fff1be',bluegrey='#7799a1',navy='#172d4a'
const brass='#e2a644',coral='#ff644a',turq='#09868c',pine='#357354'
function shutters(w,h,d,paint=cobalt){
 const a=[]
 for(let s of pair){
   a.push([0,.03,s*d/2,w*.47,h*.68,.1,paint],
      [0,.03,s*(d/2+.064),w*.36,h*.54,.043,azur],
      [0,.03,s*(d/2+.089),.062,h*.56,.058,paper],
      [0,.03,s*(d/2+.089),w*.38,.06,.058,paper],
      [0,-.318*h,s*(d/2+.056),w*.58,.08,.24,paint],
      [s*w*.5,0,0,.11,h*.61,d*.46,paint],[s*(w*.5+.053),0,0,.043,h*.49,d*.34,aqua])
 }
 return a
}
function doors(w,h,d){
 const t=shutters(w,h,d)
 return [ ...t.slice(0,2),...t.slice(5,7),...t.slice(-2),
   [0,-h*.08,d*.51,w*.49,h*.84,.114,cobalt],[0,-h*.114,d*.51+.063,w*.352,h*.75,.073,turq],
   coin(.245,-.24,d*.51+.11,.107,gold),[0,.318*h,d*.51+.062,w*.62,.085,.22,cobalt]
 ]
}
function flowerBox(b,x,y,z,w=1,c='#f54f84'){
 cube(b,x,y,z,w,.37,.46,orange,[[0,.13,0,w+.08,.091,.55,oak],
  ...[-1,0,1].flatMap(i=>[
   jewel(i*w*.321,.216,.014,w*.489,pine,.41,.42),jewel(i*w*.35,.349,.095,w*.38,c,.31,.308),
   jewel(i*w*.277,.324,.204,.183,i?paper:gold)
  ])])
}
function dome(b,x,y,z,w,h=1.01,d=w,roofColor=cobalt){
 cube(b,x,y,z,w,.23,d,chalk,[[0,.0705,0,w+.039,.043,d+.04,azur]],round)
 cube(b,x,y+.23,z,w,h,d,roofColor,[
   [0,-.199*h,0,w*.951,.102,d*.951,azur,round],[0,.446*h,0,.34,.175,.34,gold,round],
    jewel(0,.591*h,0,.145,gold)
 ],sphere)
}
function flight(b,x,y,z,n=6,w=1,d=.33,step=.227){
 for(let i=0;i<n;i++){
   const h=step*(n-i)
   cube(b,x,y,z+i*d,w,h,d,plaster,[[0,h/2-.032,.041,w+.015,.072,d+.078,i%2?azur:cobalt]])
 }
}
function mill(b){
 const x=-2.34,z=-.42
 // Tapered body and bands on the cylindrical tower.
 for(let j=0;j<6;j++){
   const w=3.18-j*.126
   const trim=[[0,-.324,0,w+.04,.085,w+.04,j?sunrock:cobalt,round]]
   if(!j)trim.push([0,.1,w/2,.85,.99,.078,cobalt],[0,.047,w/2+.055,.642,.92,.055,azur])
   if(j===2||j===4)for(const s of pair)trim.push([0,0,s*w/2,.593,.665,.092,cobalt],[0,0,s*(w/2+.05),.436,.536,.065,aqua],[s*w/2,0,0,.092,.665,.593,cobalt])
   cube(b,x,.811*j,z,w,.811,w,j%2?chalk:plaster,trim,round)
 }
 // A single central axle carries eight pitched linen vanes.
 const vane=[]
 for(let i=0;i<8;i++){
   const a=Math.PI*i/4+.208
   const bar=(u,v,depth,len,w,d,col,extra=0)=>vane.push([
     Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,depth,len,w,d,col,{rz:a+extra}
   ])
   bar(1.355,0,1.794,2.71,.092,.11,oak)
   bar(1.704,.178,1.749,1.909,.276,.074,i%2?plaster:linen,.092)
   bar(2.118,.382,1.744,1.07,.276,.075,i%2?plaster:linen,.14)
   bar(2.609,.278,1.799,.087,.65,.09,i%2?cobalt:scarlet)
   bar(1.845,.107,1.782,.066,.429,.065,cedar)
 }
 cube(b,x,4.866,z,2.47,.37,2.47,cobalt,[
   ...vane,[0,0,1.315,.449,.894,.449,oak,{...round,rx:Math.PI/2}],
   coin(0,0,1.907,.64,cedar),coin(0,0,1.97,.42,gold),jewel(0,0,2.015,.23,red)
 ],round)
 cube(b,x,5.236,z,2.769,.245,2.769,cedar,[[0,.095,0,2.774,.058,2.774,gold,round]],round)
 cube(b,x,5.481,z,2.692,1.284,2.692,orange,[jewel(0,.645,0,.239,brass)],{shape:'cone'})
 // Three staggered, climbable terraces.
 for(let k=0;k<3;k++){
   const u=.435+k*1.69
   cube(b,u,0,-.918,1.69,.354,3.3,sunrock)
   cube(b,u,.354,-.918,1.69,1.439,3.3,plaster,k===2?doors(1.69,1.439,3.3):shutters(1.69,1.439,3.3))
   cube(b,u,1.793,-.918,1.69,.151,3.3,chalk,[[0,-.01,0,1.69,.053,3.39,cobalt]])
   cube(b,u,1.944,-1.331,1.69,1.439,2.426,chalk,k===1?doors(1.69,1.439,2.426):shutters(1.69,1.439,2.426,turq))
   cube(b,u,3.383,-1.331,1.69,.149,2.426,plaster)
 }
 cube(b,1.06,3.532,-1.33,2.438,1.574,2.426,plaster,shutters(2.438,1.574,2.426))
 dome(b,1.06,5.106,-1.328,2.43,1.709)
 dome(b,3.708,3.532,-1.438,1.647,1.245)
 flowerBox(b,.36,1.944,.371,1.184)
 flowerBox(b,3.76,1.944,.36,1.377)
 flowerBox(b,2.576,3.532,-.57,.565,'#ff71be')
 flight(b,2.125,0,.896,7,1.245,.327,.27771)
 for(const sx of [-4.71,-.955]){
   cube(b,sx,0,1.81,.56,.693,.56,orange,[[0,.276,0,.632,.102,.632,oak,round]],round)
   for(let j=0;j<2;j++)cube(b,sx,.693+.703*j,1.81,.377,.703,.377,pine,[jewel(0,0,0,.81,j?'#518f54':'#407b58',1.41,.81)],round)
   cube(b,sx,2.099,1.81,.677,.746,.677,'#619b54',[],{shape:'cone'})
 }
 ember(b,-2.674,0,1.74,.875)
 ember(b,3.96,0,1.508,.843)
 ember(b,2.295,1.944,.324,.787)
 flowerBox(b,-1.83,0,2.566,.935)
 barrel(b,-4.73,0,-1.693,.914)
 barrel(b,-4.59,0,-.617,.75)
}
landsA.push({name:'风车岛来信',theme:'sea',build:mill})
function barrel(b,x,y,z,k=1){
 cube(b,x,y,z,.749*k,.111*k,.749*k,ink,[],round)
 cube(b,x,y+.111*k,z,.82*k,.726*k,.82*k,oak,[
  ...pair.map(s=>[0,s*.204*k,0,.859*k,.09*k,.859*k,brass,round]),
  [0,0,.417*k,.236*k,.227*k,.037*k,linen,{rz:.785}]
 ],round)
 cube(b,x,y+.837*k,z,.757*k,.089*k,.757*k,chestnut,[[.18*k,.044*k,0,.14*k,.05*k,.14*k,gold,round]],round)
}
function pennant(b,x,y,z,h=1,color=coral,s=1){
 cube(b,x,y,z,.095,h,.095,brass,[
  [.424*s,h*.5-.249,0,.854,.409,.093,color],
  [.883*s,h*.5-.358,0,.373,.199,.086,color],
  jewel(0,h*.5,0,.178,gold)
 ],round)
}
function skull(x,y,z,k=1){
 const ivory='#fffcdf'
 const elts=[
   ...pair.map(s=>[x,y-.343*k,z,1.132*k,.086*k,.045,ivory,{rz:s*.497}]),
   coin(x,y+.105*k,z+.017,.739*k,ivory),
   [x,y-.17*k,z+.033,.47*k,.367*k,.071,ivory],
   ...pair.map(s=>coin(x+.168*k*s,y+.084*k,z+.078,.181*k,ink)),
   [x,y-.053*k,z+.084,.095*k,.095*k,.059,ink,{rz:.786}],
   ...[-1,0,1].map(i=>[x+i*.116*k,y-.293*k,z+.078,.039*k,.126*k,.046,ink]),
 ]
 return elts
}
function privateer(b){
 // A clinker-built hull with a flared forecastle, black powder portlights and gilt gunwales.
 const z=-.31
 for(let j=-3;j<=3;j++){
   const x=j*1.255,end=Math.abs(j)===3
   cube(b,x,0,z,1.255,.337,end?1.27:1.92,chestnut)
   cube(b,x,.337,z,1.255,.356,end?1.96:2.458,oak)
   const d=end?2.384:2.864
   cube(b,x,.693,z,1.255,.791,d,j%2?'#99502f':oak,pair.flatMap(s=>[
    [0,-.224,s*d*.5,1.244,.062,.067,brass],
    [0,.094,s*(d/2+.019),.603,.521,.071,cedar],
    [0,.094,s*(d/2+.067),.404,.163,.404,navy,{...round,rx:Math.PI/2}],
    [0,.094,s*(d/2+.283),.303,.376,.303,ink,{...round,rx:Math.PI/2}],
    [0,.094,s*(d/2+.443),.369,.096,.369,brass,{...round,rx:Math.PI/2}],
   ]))
   cube(b,x,1.484,z,1.255,.249,d+.169,red,[[0,.068,0,1.251,.076,d+.244,gold]])
   cube(b,x,1.733,z,1.255,.178,d+.166,'#e4a15a')
   if(!end)for(let s of pair){
    cube(b,x,1.911,z+s*1.38,1.255,.276,.138,cedar,[
      [0,.157,0,1.255,.063,.185,brass],...pair.map(t=>[t*.466,.064,0,.085,.385,.209,oak])
    ])
   }
 }
 for(const s of pair){
   cube(b,s*3.765,1.911,z,1.255,.787,2.489,chestnut,pair.flatMap(t=>[
    [0,0,t*1.265,1.136,.565,.09,gold],...[-1,0,1].map(i=>[i*.341,.024,t*1.322,.259,.428,.053,teal]),
     [s*.648,0,t*.514,.1,.546,.626,'#d18830'],[s*.694,0,t*.514,.059,.436,.511,navy]
   ]))
   cube(b,s*3.765,2.698,z,1.451,.199,2.725,brass)
   for(let t of pair) cube(b,s*3.765,2.897,z+t*1.221,1.419,.238,.146,cedar)
 }
 // Independent horizontal sail sections leave a mast, yards and ropes on impact.
 function sail(x,width,h,low,color,flag=false){
   cube(b,x,1.911,z,.218,low-1.911,.218,chestnut,[],round)
   cube(b,x,low,z,width+.324,.116,.146,cedar)
   const trims=[
      [0,0,-.225,.165,h,.17,oak],
      ...pair.flatMap(s=>[[s*(width*.5-.058),0,.091,.11,h,.06,brass],
      [s*(width*.5-.058),0,-.091,.11,h,.06,brass]])
   ]
   if(flag)trims.push(...skull(0,.064,.143,1.416))
   else for(let j=-1;j<=1;j++)trims.push([j*width*.353,0,.113,width*.133,h,.074,color===coral?cream:scarlet])
   cube(b,x,low+.116,z,width,h,.18,color,trims)
   cube(b,x,low+.116+h,z,width+.232,.123,.181,cedar,pair.map(s=>jewel(s*.5*width,0,0,.161,gold)))
   return low+.239+h
 }
 // Main mast
 let top=sail(0,3.186,2.106,2.898,navy,true)
 cube(b,0,top,z,.162,.321,.164,oak,[
   [-.811,-.063,0,1.82,.067,.144,brass,{rz:.278}],[.811,-.063,0,1.82,.067,.144,brass,{rz:-.278}]
 ])
 top+=.321
 cube(b,0,top,z,2.482,1.43,.173,linen,[
   ...[-2,-1,0,1,2].map(i=>[i*.51,0,.102,.204,1.439,.047,red]),
   [0,0,-.156,.141,1.432,.151,cedar]
 ])
 cube(b,0,top+1.43,z,2.732,.132,.192,oak)
 pennant(b,0,top+1.562,z,1.081,navy,1)
 for(let s of pair){
   let mast=sail(s*2.482,1.416,1.568,3.104,s<0?coral:linen)
   cube(b,s*2.482,mast,z,.142,.31,.144,oak)
   cube(b,s*2.482,mast+.31,z,1.279,.791,.141,linen,
      [...pair.map(t=>[t*.346,0,.084,.106,.793,.056,scarlet])])
   cube(b,s*2.482,mast+1.101,z,1.527,.106,.161,oak,[
       [s*.819,-1.529,0,.043,3.224,.043,chestnut,{rz:s*.403}]
   ])
   pennant(b,s*2.482,mast+1.207,z,.886,coral,s)
   ember(b,s*1.311,1.911,z+.736,.801)
   barrel(b,s*1.358,1.911,z-.793,.851)
   barrel(b,s*3.935,2.897,z+.39,.812)
 }
 // Bowsprit, flag and knots
 cube(b,-4.757,0,z,.72,.61,1.031,chestnut)
 cube(b,-4.757,.61,z,.728,1.302,1.396,oak,[[-.282,.31,0,.494,.554,.764,gold,peak]])
 cube(b,-4.757,1.912,z,.721,.48,1.47,cedar,[[-.193,.312,0,1.478,.163,.182,brass,{rz:-.5}]])
}
landsA.push({name:'骷髅湾号',theme:'sea',build:privateer})
function gull(dx=0,dy=0,dz=0,k=1){
 return [
  jewel(dx,dy,dz,.54*k,chalk,.34*k,.31*k),jewel(dx-.215*k,dy+.137*k,dz,.27*k,chalk),
  jewel(dx-.258*k,dy+.166*k,dz+.121*k,.084*k,navy),
  jewel(dx-.38*k,dy+.12*k,dz,.207*k,gold,.089*k,.106*k),
  [.159*k+dx,dy,dz+.113*k,.41*k,.104*k,.171*k,bluegrey,{rz:.21}]
 ]
}
function harbor(b){
 const x=1.894,z=-.689
 // Main beacon on a granite breakwater
 for(let j=-1;j<=1;j++)cube(b,x+j*1.222,0,z,1.222,.51,3.621,bluegrey,
   [-1,1].map(s=>[s*.298,.003,1.825,.554,.462,.119,j?granite:stone]))
 cube(b,x,.51,z,3.47,.327,3.43,navy,[],round)
 for(let j=0;j<7;j++){
   const d=3.089-.196*j
   const decor=[[0,-.306,0,d+.018,.046,d+.018,j%2?darkRed:sunrock,round]]
   if(j===0){
     decor.push([0,.13,d*.506,.89,1.09,.12,navy],[-.131,.13,d*.53,.53,1.053,.082,teal],coin(-.08,.095,d*.574,.124,gold))
   }else for(let s of pair)decor.push(coin(0,0,s*(d/2),.41,brass),coin(0,0,s*(d/2+.048),.297,navy),
     [s*d/2,0,0,.416,.108,.416,brass,{...round,rz:Math.PI/2}],[s*(d*.5+.075),0,0,.304,.072,.304,navy,{...round,rz:Math.PI/2}])
   cube(b,x,.837+j*.64,z,d,.64,d,j%2?red:chalk,decor,round)
 }
 const rail=[]
 for(let i=0;i<12;i++){
   const a=Math.PI*i/6
   rail.push([Math.sin(a)*1.4,.37,Math.cos(a)*1.4,.048,.56,.048,navy])
   rail.push([Math.sin(a+.262)*1.356,.636,Math.cos(a+.262)*1.356,.787,.072,.08,navy,{ry:a+.262}])
 }
 cube(b,x,5.317,z,3.011,.26,3.011,navy,rail,round)
 cube(b,x,5.577,z,1.789,.23,1.789,red,[[0,.083,0,1.826,.054,1.826,gold,round]],round)
 const bars=Array.from({length:8},(_,i)=>[Math.sin(i*.785)*.837,0,Math.cos(i*.785)*.837,.101,1.056,.117,ink])
 cube(b,x,5.807,z,1.498,1.053,1.498,'#ffce58',[...bars,[0,0,0,1.581,.08,1.58,cream,round]],{shape:'cylinder',kind:'glass'})
 cube(b,x,6.86,z,1.97,.171,1.97,navy,[],round)
 cube(b,x,7.031,z,2.223,.811,2.223,red,[[0,.41,0,.21,.36,.21,gold,round],jewel(0,.612,0,.22,gold)],{shape:'cone'})
 // Beacon keeper's cottage
 for(let i=-1;i<=1;i++){
    cube(b,-2.307+i*1.265,0,-.855,1.265,.34,2.995,sunrock)
    cube(b,-2.307+i*1.265,.34,-.855,1.265,1.867,2.995,plaster,i?shutters(1.265,1.867,2.995,cobalt):doors(1.265,1.867,2.995))
 }
 cube(b,-2.307,2.207,-.855,4.225,.177,3.41,cedar)
 cube(b,-2.307,2.384,-.855,4.272,1.439,3.49,coral,[...Array.from({length:12},(_,i)=>[-1.952+i*.355,.005,.874,.067,.101,2.334,orange,{rx:.69}]),
   [0,.709,0,4.363,.15,.222,orange]
 ],gable)
 cube(b,-3.507,3.823,-.901,.436,.797,.453,ink,[[0,-.393,0,.454,1.068,.48,cedar],[0,.346,0,.614,.16,.617,navy],...gull(0,.584,.047,1.33)])
 // Little tug with buoy and striped stack
 for(let j=-2;j<=2;j++){
   const d=1.295-(Math.abs(j)===2?.41:0)
   cube(b,-2.78+j*.918,0,1.854,.918,.426,d,navy,[[0,.126,0,.918,.123,d+.05,red]])
   cube(b,-2.78+j*.918,.426,1.854,.918,.213,d+.099,plaster)
 }
 cube(b,-2.831,.639,1.854,1.357,.821,1.13,orange,[
  ...pair.map(s=>[s*.312,.132,.581,.513,.374,.073,navy]),coin(0,-.372,.656,.584,red),coin(0,-.372,.71,.291,plaster)
 ])
 cube(b,-2.831,1.46,1.854,1.628,.142,1.265,turq)
 cube(b,-2.522,1.602,1.854,.388,.699,.381,navy,[[0,.131,0,.412,.131,.429,red,round],...gull(.083,.482,0,.842)],round)
 ember(b,-1.278,.639,1.854,.8)
 ember(b,1.847,0,1.797,.853)
 for(let i=0;i<3;i++)cube(b,4.431,i*.812,-1.426,.895,.812,.895,i%2?azur:oak,[...pair.map(s=>[0,.041,.454,1.098,.116,.097,linen,{rz:s*.736}])])
 barrel(b,4.583,0,.217,1.335)
 barrel(b,3.884,0,1.881,.94)
 barrel(b,-4.83,0,-.387,1.101)
 barrel(b,-4.233,.639,1.854,.767)
}
landsA.push({name:'灯塔和小拖轮',theme:'sea',build:harbor})
// A bridge as a playset for a wooden octopus. The four visible arms curl
// around the customs buildings, leaving the explosive powder stores exposed.
function kraken(b){
 const plum='#852078',berry='#cf3f89',rose='#ff5d86',blush='#ffb196'
 const z=-1.728
 // Stone piers and corbelled arch
 for(let s of pair){
   for(let j=0;j<4;j++){
    for(let t of pair){
     const w=1.145+(j>1?(j-1)*.161:0)
     cube(b,s*(4.789-(t>0?w/2+1.145:1.145/2)),j*.622,z,t===1?w:1.145,.622,1.792,j%2?plaster:sunrock,
      [[0,-.061,.89,w*.86,.44,.099,j%2?chalk:plaster]])
    }
   }
   for(let j=0;j<3;j++)cube(b,s*(3.361-.34*j),2.488+j*.414,z,3.788+.68*j,.414,1.83,j%2?sunrock:plaster,
   Array.from({length:4},(_,i)=>[i*.804-1.142,.005,.907,.735,.347,.069,j%2?plaster:sunrock]))
 }
 for(let j=-2;j<=2;j++)cube(b,j*2.03,3.73,z,2.03,.341,2.17,orange,[
   [0,-.083,0,2.03,.102,2.21,cedar],[0,.134,0,2.03,.065,2.22,gold]
 ])
 for(let s of pair){
  const x=s*3.874
  cube(b,x,4.071,z,1.946,.286,1.968,plaster)
  for(let i of pair)for(let k of pair){
    cube(b,x+i*.725,4.357,z+k*.742,.313,1.559,.318,plaster,[
     [0,-.681,0,.415,.161,.461,sunrock],[0,.692,0,.437,.177,.415,chalk]
    ],round)
  }
  cube(b,x,5.916,z,2.14,.261,2.133,orange,[
    [0,-.492,0,.694,.874,.694,gold,{shape:'cone'}],[0,-.887,0,.755,.164,.757,gold,round],
      jewel(0,-1.036,0,.216,brass)
  ])
  dome(b,x,6.177,z,1.994,1.424,1.954,s>0?turq:cobalt)
 }
 const X=.014,Z=.838
 for(let s of pair){
   // Outer coils beside the bridge
   cube(b,s*4.294,0,.64,1.071,.49,1.246,teal,[jewel(0,.108,.44,1.391,aqua,.463,.77)])
   for(let i=0;i<4;i++){
     const w=.978-i*.061
     cube(b,s*(4.294+.29*Math.sin(i*1.115)),.49+i*.676,.64,w,.676,w,i%2?berry:plum,[
        jewel(s*.031,0,0,w*1.12,i%2?berry:plum,.91,w*1.12),coin(0,0,w*.522,.326,blush),
        coin(0,0,w*.56,.201,rose)
     ],round)
   }
   cube(b,s*3.927,3.194,.64,.71,.615,.71,berry,[
     jewel(-s*.418,.186,0,.714,rose), jewel(-s*.83,.13,.088,.535,rose),
     jewel(-s*1.059,-.142,.128,.412,blush),coin(-s*.503,.069,.367,.201,blush)
   ],sphere)
   // Foreground arms curling around the treasure
   cube(b,s*2.609,0,1.398,1.52,.486,1.477,aqua,[[0,.083,0,1.55,.104,1.543,'#7ce6df',round]],round)
   cube(b,s*2.396,.486,1.398,1.15,.778,1.123,berry,[jewel(s*.448,-.039,.1,1.059,rose,.769,.923),
    jewel(-s*.526,.054,.065,1.081,plum,.833,1.078)],sphere)
   ember(b,s*2.576,1.264,1.422,.951)
   barrel(b,s*4.243,0,2.146,1.126)
   // Flat curled feet and inset suction cups
   cube(b,s*.927,0,1.484,1.65,1.136,1.459,plum,[
    jewel(0,.067,.124,1.937,berry,1.317,1.808),jewel(s*.165,-.051,.611,1.231,rose,.95,.887),
    ...[-1,1].map(j=>coin(j*.223,-.018,1.043,.354,blush))
   ],sphere)
   cube(b,s*.927,0,.105,1.65,1.136,1.299,berry,[],sphere)
 }
 cube(b,X,1.136,Z,2.94,.421,2.66,rose,[[0,.081,0,2.994,.114,2.711,blush,round]],round)
 const features=[]
 for(let s of pair) features.push(
    jewel(s*.729,.156,1.197,.845,plaster,.92,.428),
    jewel(s*.729,.171,1.392,.522,navy,.691,.199),
    jewel(s*.729-.091,.302,1.486,.204,plaster,.231,.133),
    jewel(s*1.124,-.271,1.026,.41,blush,.189,.24),
    [s*.777,.761,1.104,.695,.136,.244,plum,{rz:s*.244}],
    ...[-1,1].map(t=>coin(s*1.335,.342+t*.201,.834,.175,rose))
 )
 cube(b,X,1.557,Z,3.486,2.745,2.89,berry,[
   ...features, [0,-.427,1.392,.82,.581,.82,rose,{...round,rx:1.57}],
   coin(0,-.427,1.712,.824,blush),coin(0,-.427,1.751,.531,plum),coin(0,-.427,1.793,.318,ink)
 ],sphere)
 cube(b,X,4.302,Z,3.561,.31,2.733,navy,[
   [0,-.12,0,3.63,.078,2.783,brass],
   ...pair.map(s=>[s*1.816,.157,0,.686,.311,2.76,ink,{rz:s*.527}])
 ])
 cube(b,X,4.612,Z,2.436,1.241,2.175,navy,[...skull(0,.03,1.156,.927),
   [0,.523,0,2.481,.112,2.226,gold],[0,-.486,0,2.488,.203,2.223,red],...gull(-.536,.871,.02,1.451)
 ])
 pennant(b,X+.776,5.853,Z,1.361,scarlet)
 ember(b,1.84,4.071,z,.834)
 barrel(b,-1.74,4.071,z,.907)
}
landsA.push({name:'章鱼船长的海关',theme:'sea',build:kraken})
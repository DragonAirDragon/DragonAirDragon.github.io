// SVG silhouettes are drawn on a 32-unit grid, shared by the HUD and its small comparison view.
window.LunorisCompanionMarks=(()=>{
 // Use one bold silhouette per action so the marks still read at 17px.
 const line=d=>`<path d="${d}" stroke-width="4"/>`;
 const solid=d=>`<path d="${d}" stroke="none" fill="currentColor" fill-rule="evenodd"/>`;
 const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="none" fill="currentColor"/>`;
 const tracking=solid('M5 23C5 19 12 13 16 13S27 19 27 23C27 30 20 27 16 27S5 30 5 23Z')+
  dot(5.5,12,3.6)+dot(16,6.6,4.2)+dot(26.5,12,3.6);
 const marks={
  freddy:{
   'Following':tracking,
   'Found something':line('M23 13.5A9.5 9.5 0 1 1 4 13.5A9.5 9.5 0 1 1 23 13.5ZM21 21L28 28'),
   'This way':line('M4 16H28M18 6L28 16L18 26'),
   'On guard':solid('M3 28L7 16Q4 9 7 2L15 10L20 11L23 15L30 16Q29 23 22 23H18L17 28ZM20 16A2 2 0 1 1 16 16A2 2 0 1 1 20 16Z'),
   'Danger':solid('M13 5Q16 0 19 5L31 25Q32 29 28 29H4Q0 29 1 25ZM14 11H18L17.6 19H14.4ZM18 23A2 2 0 1 0 14 23A2 2 0 1 0 18 23Z'),
   'Defending':solid('M29 3L27 12L16 22L20 26L17 29L11 24L6 30L2 26L8 21L3 15L6 12L10 16L20 5Z'),
   'Chased off':line('M5 7L14 16L5 25M18 7L27 16L18 25'),
   'Protecting':solid('M16 2Q21 5 28 6V13Q28 24 16 30Q4 24 4 13V6Q11 5 16 2Z'),
   'Sitting':solid('M3 19Q4 24 9 23Q8 17 14 16L15 10Q11 9 14 4Q21 0 25 7L30 8Q30 14 23 13L22 25Q27 25 27 29H10Q0 29 3 19Z'),
   'Uneasy':solid('M21 2C21 9 27 17 24 24A10 10 0 0 1 6 16Q9 10 21 2Z')
  },
  fareeda:{
   'Soothing':solid('M16 29C13 26 2 19 2 11C2 4 11 1 16 8C21 1 30 4 30 11C30 19 19 26 16 29Z'),
   'Following':tracking,
   'Resting':solid('M14 2A14 14 0 1 0 30 19A13 13 0 0 1 14 2Z'),
   'Grooming':line('M3 20L20 3M5 18L13 26M10 13L18 21M15 8L23 16M20 3L28 11'),
   'Waking':solid('M6 25A10 10 0 0 1 26 25Z')+line('M16 5V9M4 10L7 13M28 10L25 13'),
   'Stretching':line('M3 16H29M10 9L3 16L10 23M22 9L29 16L22 23'),
   'Yawning':line('M3 7Q7 11 11 7M21 7Q25 11 29 7')+solid('M10 21C10 10 22 10 22 21S10 32 10 21'),
   'Scratching':solid('M10 4Q9 13 1 29Q11 23 15 4ZM18 4Q17 13 9 29Q19 23 23 4ZM26 4Q25 13 17 29Q27 23 31 4Z'),
   'Shaking':line('M6 6L2 12L6 19L2 25M30 7L26 13L30 20L26 26')+dot(16,16,6),
   'Getting up':line('M7 13L16 4L25 13M16 5V28'),
   'Watching':line('M2 16Q16-2 30 16Q16 34 2 16Z')+dot(16,16,4.5),
   'Looking':solid('M1 16C1 2 14 2 14 16S1 30 1 16ZM18 16C18 2 31 2 31 16S18 30 18 16ZM6 17C6 11 12 11 12 17S6 23 6 17ZM23 17C23 11 29 11 29 17S23 23 23 17Z')
  },
  kurtam:{
   'Glide ready':solid('M2 28L7 21C5 11 15 4 29 2Q29 12 22 16L26 15Q22 23 12 24L20 13L5 30Z'),
   'Gliding':solid('M1 6Q10 7 16 15Q22 7 31 6Q30 16 20 19L16 26L12 19Q2 16 1 6Z')
  },
  centric:{
   'Watching':solid('M1 18L6 6H14V11H18V6H26L31 18Q33 28 23 28Q17 28 16 22Q15 28 9 28Q-1 28 1 18ZM13 20A4 4 0 1 1 5 20A4 4 0 1 1 13 20ZM27 20A4 4 0 1 1 19 20A4 4 0 1 1 27 20Z'),
   'Perched':solid('M2 28L10 14C13 9 11 3 19 3Q24 3 25 8L30 11L24 12Q24 23 13 23L6 29Z'),
   'Marked 2':solid('M16 30Q4 19 4 13A12 11 0 1 1 28 13Q28 19 16 30ZM21 13A5 5 0 1 0 11 13A5 5 0 1 0 21 13Z')
  }
 };
 // Same left-facing, relaxed fingers and cuff as the articulated Petting hand.
 const pet=`<svg class="cp-icon cp-hand" viewBox="0 0 40 32" aria-hidden="true">
   <path fill="currentColor" stroke="none" d="M32 9C24 8 22 3 12 2C9 2 8 5 11 6L18 9L6 6C3 5 2 9 5 10L16 13L3 12C0 12 0 16 3 16L15 17L5 19C2 20 3 23 6 23L18 21Q20 21 17 23L13 26C11 29 14 31 17 29L26 24L32 23Q29 16 32 9Z"/>
   <path class="cp-cuff" d="M35 9Q32 16 35 23" stroke-width="3"/>
   <circle class="cp-cuff" cx="34" cy="16" r="2" fill="currentColor"/>
  </svg>`;
 const statuses=Object.fromEntries(Object.entries(marks).map(([id,list])=>[id,Object.keys(list)]));
 function status(id,text){
  return `<svg class="cp-icon" aria-hidden="true" viewBox="0 0 32 32">${marks[id][text]}</svg>`;
 }
 return {pet,status,statuses};
})();

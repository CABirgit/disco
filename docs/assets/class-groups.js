(() => {
  'use strict';
  const normalize=value=>{
    if(value==null||String(value).trim()==='')return null;
    const match=String(value).trim().toUpperCase().match(/^([5-8])\s*([A-Z]?)$/);
    return match?match[1]+match[2]:null;
  };
  const classOf=student=>normalize(student?.className)||([5,6,7,8].includes(Number(student?.grade))?String(student.grade):null);
  const nameOrder=(a,b)=>[a.lastName,a.firstName,a.username].filter(Boolean).join(' ').localeCompare([b.lastName,b.firstName,b.username].filter(Boolean).join(' '),'de-AT',{sensitivity:'base',numeric:true});
  function group(students){
    const grades=new Map();
    for(const student of students||[]){
      const className=classOf(student),grade=className?Number(className[0]):null;
      if(!grades.has(grade))grades.set(grade,{grade,title:grade?grade+'. Klasse':'Ohne Klassenzuordnung',students:[],classes:[]});
      grades.get(grade).students.push(student);
    }
    return [...grades.values()].sort((a,b)=>(a.grade||99)-(b.grade||99)).map(grade=>{
      const classes=new Map();
      grade.students.sort(nameOrder);
      for(const student of grade.students){const className=classOf(student);if(!classes.has(className))classes.set(className,[]);classes.get(className).push(student);}
      grade.classes=[...classes.entries()].sort(([a],[b])=>{
        const unknownA=!a||a.length===1,unknownB=!b||b.length===1;
        return Number(unknownA)-Number(unknownB)||String(a).localeCompare(String(b),'de-AT',{numeric:true});
      }).map(([className,students])=>({className,title:className?.length>1?className:grade.grade?'Parallelklasse noch offen':'Nicht zugeordnet',students}));
      return grade;
    });
  }
  function parseAssignments(value,users=[]){
    const rows=Array.isArray(value)?value:value?.assignments;
    if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error('Die Datei muss 1 bis 100 Klassenzuordnungen enthalten.');
    const seen=new Set();
    return rows.map(row=>{
      if(!row||typeof row!=='object'||Array.isArray(row)||!Object.hasOwn(row,'className')||(row.className!==null&&typeof row.className!=='string'))throw Error('Jede Zuordnung braucht ein Klassenfeld als Text oder null.');
      let id=typeof row?.id==='string'?row.id.trim():'';
      const username=typeof row?.username==='string'?row.username.trim():'';
      if(username){
        const matches=users.filter(user=>user.username===username);
        if(matches.length!==1||id&&id!==matches[0].id)throw Error('Ein Benutzername fehlt in der Lernkontenliste oder ist nicht eindeutig.');
        id=matches[0].id;
      }
      if(!id||seen.has(id))throw Error('Jedes Lernkonto braucht eine eindeutige Konto-ID.');
      seen.add(id);
      const className=normalize(row.className);
      if(row.className!=null&&String(row.className).trim()&&!className)throw Error('Bitte Klassen wie 5D, 6A oder 7 angeben.');
      return{id,className};
    });
  }
  window.DiscoClassGroups={normalize,classOf,group,parseAssignments};
})();


const STORAGE_KEY = "ct-rj-torneio-2024";
const { useEffect, useMemo, useState } = React;

function uid(){ return Math.random().toString(36).slice(2,9); }
function allPairs(teams){
  const matches=[];
  for(let i=0;i<teams.length;i++){
    for(let j=i+1;j<teams.length;j++){
      matches.push({id:uid(), t1:teams[i], t2:teams[j], s1:"", s2:""});
    }
  }
  return matches;
}
function readStore(){
  try{ const raw = localStorage.getItem(STORAGE_KEY); return raw? JSON.parse(raw): null; }catch{ return null; }
}
function writeStore(data){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }catch{} }
function normalizeNumber(v){ if(v===""||v==null) return null; const n=Number(v); return Number.isFinite(n)? n: null; }

function computeStandings(group){
  const table = group.teams.map((name)=>({name,J:0,V:0,D:0,PF:0,PC:0,S:0}));
  const idx = Object.fromEntries(table.map((r,i)=>[r.name,i]));
  group.matches.forEach((m)=>{
    const a=idx[m.t1], b=idx[m.t2];
    const s1=normalizeNumber(m.s1), s2=normalizeNumber(m.s2);
    if(a===undefined||b===undefined) return;
    if(s1===null||s2===null) return;
    const A=table[a], B=table[b];
    A.J++; B.J++;
    A.PF+=s1; A.PC+=s2; A.S=A.PF-A.PC;
    B.PF+=s2; B.PC+=s1; B.S=B.PF-B.PC;
    if(s1>s2){A.V++; B.D++;} else if(s2>s1){B.V++; A.D++;}
  });
  const sorted=[...table].sort((x,y)=>{
    if(y.V!==x.V) return y.V-x.V;
    if(y.S!==x.S) return y.S-x.S;
    if(y.PF!==x.PF) return y.PF-x.PF;
    return x.name.localeCompare(y.name);
  });
  return { table, sorted };
}

const DEFAULT_GROUPS = [
  { key:"A", teams:["Digão & Priscila","Tipóia & Vitória","Uanderson & Júlia","Ícaro & Camile"] },
  { key:"B", teams:["Quesia & Breno","Evernison & Rilare","Biel & Ana","Yuri & Mana"] },
  { key:"C", teams:["Tony & Jamile","Teló & Sofia","Dagoberto & Paula","Roger & Luiza"] },
  { key:"D", teams:["Sofia & Miguel","Enzo & Keila","Letícia & Gilmar","Roberto & Hanna"] },
].map(g=>({...g,id:uid(), matches:allPairs(g.teams)}));

const Card = ({children, className=""}) => (
  <div className={`rounded-2xl shadow-lg p-4 bg-white/90 backdrop-blur border border-slate-200 ${className}`}>{children}</div>
);
const Heading = ({children}) => (<h2 className="text-xl font-bold tracking-tight">{children}</h2>);
const Subtle = ({children}) => (<p className="text-slate-500 text-sm">{children}</p>);
const NumberInput = ({value,onChange,placeholder}) => (
  <input inputMode="numeric" className="w-16 rounded-lg border px-2 py-1 text-center focus:outline-none focus:ring focus:ring-emerald-300" value={value} onChange={(e)=>onChange(e.target.value.replace(/[^0-9]/g,''))} placeholder={placeholder}/>
);
const Badge = ({children}) => (<span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-xs font-medium">{children}</span>);

function GroupCard({group, onUpdate}){
  const { sorted } = React.useMemo(()=>computeStandings(group), [group]);
  const allDone = group.matches.every(m=> normalizeNumber(m.s1)!==null && normalizeNumber(m.s2)!==null);
  function setScore(id, field, value){
    const matches = group.matches.map(m=> m.id===id? {...m,[field]:value}: m);
    onUpdate({...group, matches});
  }
  function clearGroup(){
    const matches = group.matches.map(m=>({...m,s1:"",s2:""}));
    onUpdate({...group, matches});
  }
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <Heading>Grupo {group.key}</Heading>
        <div className="flex items-center gap-2">
          <Badge>{allDone? "Concluído":"Em andamento"}</Badge>
          <button className="text-xs underline" onClick={clearGroup}>Zerar placares</button>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {group.matches.map(m=> (
          <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl border p-3">
            <div className="flex-1">
              <div className="font-medium">{m.t1}</div>
              <div className="font-medium">{m.t2}</div>
            </div>
            <div className="flex items-center gap-2">
              <NumberInput value={m.s1} onChange={(v)=>setScore(m.id,'s1',v)} placeholder="0" />
              <span className="font-bold">×</span>
              <NumberInput value={m.s2} onChange={(v)=>setScore(m.id,'s2',v)} placeholder="0" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <Subtle>Tabela (critério: Vitórias → Saldo → Pontos Pró)</Subtle>
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-sm">
            <thead><tr className="text-left border-b">
              <th className="py-2">Col</th><th>Dupla</th>
              <th className="text-center">J</th><th className="text-center">V</th><th className="text-center">D</th>
              <th className="text-center">PF</th><th className="text-center">PC</th><th className="text-center">Saldo</th>
            </tr></thead>
            <tbody>
              {sorted.map((r,i)=> (
                <tr key={r.name} className="border-b last:border-0">
                  <td className="py-1 pr-2 font-semibold">{i+1}º</td>
                  <td className="py-1">{r.name}</td>
                  <td className="text-center">{r.J}</td>
                  <td className="text-center">{r.V}</td>
                  <td className="text-center">{r.D}</td>
                  <td className="text-center">{r.PF}</td>
                  <td className="text-center">{r.PC}</td>
                  <td className="text-center">{r.S}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}

function Knockout({ groups, bracket, setBracket }){
  const tops = React.useMemo(()=> {
    const picks={}; groups.forEach(g=>{ const {sorted}=computeStandings(g); picks[g.key]={first:sorted[0]?.name, second:sorted[1]?.name}; }); return picks;
  }, [groups]);

  const defaultBracket = React.useMemo(()=> ({
    qf1:{t1: tops.A?.first || "A1", t2: tops.B?.second || "B2", s1:"", s2:""},
    qf2:{t1: tops.B?.first || "B1", t2: tops.A?.second || "A2", s1:"", s2:""},
    qf3:{t1: tops.C?.first || "C1", t2: tops.D?.second || "D2", s1:"", s2:""},
    qf4:{t1: tops.D?.first || "D1", t2: tops.C?.second || "C2", s1:"", s2:""},
    sf1:{t1:"Vencedor QF1", t2:"Vencedor QF3", s1:"", s2:""},
    sf2:{t1:"Vencedor QF2", t2:"Vencedor QF4", s1:"", s2:""},
    ff:{t1:"Vencedor SF1", t2:"Vencedor SF2", s1:"", s2:""},
  }), [tops]);

  React.useEffect(()=>{ setBracket(prev=> ({...defaultBracket, ...(prev||{})})); }, [defaultBracket]);

  function setScore(key, field, value){ setBracket(b=> ({...b, [key]: {...b[key], [field]: value}})); }
  function winner(m){ const a=normalizeNumber(m?.s1), b=normalizeNumber(m?.s2); if(a===null||b===null||a===b) return null; return a>b? m.t1: m.t2; }

  React.useEffect(()=>{
    const qf1w = winner(bracket.qf1||{}), qf2w = winner(bracket.qf2||{}), qf3w = winner(bracket.qf3||{}), qf4w = winner(bracket.qf4||{});
    setBracket(b=> ({...b, sf1:{...b.sf1, t1: qf1w || defaultBracket.sf1.t1, t2: qf3w || defaultBracket.sf1.t2}, sf2:{...b.sf2, t1: qf2w || defaultBracket.sf2.t1, t2: qf4w || defaultBracket.sf2.t2}}));
  }, [bracket.qf1?.s1, bracket.qf1?.s2, bracket.qf2?.s1, bracket.qf2?.s2, bracket.qf3?.s1, bracket.qf3?.s2, bracket.qf4?.s1, bracket.qf4?.s2]);

  React.useEffect(()=>{
    const sf1w = winner(bracket.sf1||{}), sf2w = winner(bracket.sf2||{});
    setBracket(b=> ({...b, ff:{...b.ff, t1: sf1w || defaultBracket.ff.t1, t2: sf2w || defaultBracket.ff.t2}}));
  }, [bracket.sf1?.s1, bracket.sf1?.s2, bracket.sf2?.s1, bracket.sf2?.s2]);

  const MatchRow = ({code, m}) => (
    <div className="flex items-center justify-between gap-2 rounded-xl border p-3">
      <div className="w-24 text-xs font-semibold text-slate-500">{code.toUpperCase()}</div>
      <div className="flex-1"><div className="font-medium">{m.t1}</div><div className="font-medium">{m.t2}</div></div>
      <div className="flex items-center gap-2">
        <NumberInput value={m.s1||""} onChange={(v)=>setScore(code,'s1',v)}/>
        <span className="font-bold">×</span>
        <NumberInput value={m.s2||""} onChange={(v)=>setScore(code,'s2',v)}/>
      </div>
    </div>
  );

  return (
    <Card className="border-emerald-200">
      <div className="flex items-center justify-between mb-3">
        <Heading>Mata‑Mata</Heading>
        <div className="flex items-center gap-3">
          <Badge>A1×B2 • B1×A2 • C1×D2 • D1×C2</Badge>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <MatchRow code="qf1" m={bracket.qf1 || defaultBracket.qf1}/>
        <MatchRow code="qf2" m={bracket.qf2 || defaultBracket.qf2}/>
        <MatchRow code="qf3" m={bracket.qf3 || defaultBracket.qf3}/>
        <MatchRow code="qf4" m={bracket.qf4 || defaultBracket.qf4}/>
      </div>
      <div className="grid md:grid-cols-2 gap-3 mt-3">
        <MatchRow code="sf1" m={bracket.sf1 || defaultBracket.sf1}/>
        <MatchRow code="sf2" m={bracket.sf2 || defaultBracket.sf2}/>
      </div>
      <div className="grid gap-3 mt-3">
        <MatchRow code="ff" m={bracket.ff || defaultBracket.ff}/>
      </div>
    </Card>
  );
}

function App(){
  const persisted = readStore();
  const [groups, setGroups] = React.useState(persisted?.groups || DEFAULT_GROUPS);
  const [bracket, setBracket] = React.useState(persisted?.bracket || {});

  React.useEffect(()=>{ writeStore({groups, bracket}); }, [groups, bracket]);
  function updateGroup(next){ setGroups(gs => gs.map(g=> g.id===next.id? next: g)); }
  function resetAll(){
    if(!confirm("Zerar todos os placares (grupos + mata‑mata)?")) return;
    const fresh = DEFAULT_GROUPS.map(g=>({...g, id:uid(), matches:allPairs(g.teams)}));
    setGroups(fresh); setBracket({}); writeStore({groups:fresh, bracket:{}});
  }
  function winnerFinal(){
    const a=normalizeNumber(bracket.ff?.s1), b=normalizeNumber(bracket.ff?.s2);
    if(a===null||b===null||a===b) return null; return a>b? bracket.ff.t1: bracket.ff.t2;
  }

  return (
    <div>
      <header className="py-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">1º Torneio Misto CT Rodrigo Jesus</h1>
          <p className="text-sm text-slate-600">Arena da Praça da Mangueira – Vida Nova • 05/10 • a partir das 08h</p>
        </div>
        <button onClick={resetAll} className="rounded-xl bg-slate-800 text-white px-3 py-2 text-sm hover:opacity-90">Zerar tudo</button>
      </header>

      <main className="pb-20">
        <div className="grid md:grid-cols-2 gap-4">
          {groups.map((g)=> (<GroupCard key={g.id} group={g} onUpdate={updateGroup}/>))}
        </div>
        <div className="mt-6">
          <Knockout groups={groups} bracket={bracket} setBracket={setBracket}/>
        </div>
        <div className="mt-6">
          <Card className="text-center">
            <Heading>🏆 Campeões</Heading>
            <p className="mt-2 text-lg">{winnerFinal()? <span className="font-bold">{winnerFinal()}</span> : <span className="text-slate-500">aguardando resultado da final</span>}</p>
          </Card>
        </div>
      </main>
      <footer className="py-8 text-center text-sm text-slate-500">Unidos pelo vôlei e pela amizade • Dados salvos automaticamente no dispositivo (localStorage)</footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);

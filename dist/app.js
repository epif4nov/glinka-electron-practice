const elements = [
  ['H','Водород'],['He','Гелий'],['Li','Литий'],['Be','Бериллий'],['B','Бор'],['C','Углерод'],['N','Азот'],['O','Кислород'],['F','Фтор'],['Ne','Неон'],
  ['Na','Натрий'],['Mg','Магний'],['Al','Алюминий'],['Si','Кремний'],['P','Фосфор'],['S','Сера'],['Cl','Хлор'],['Ar','Аргон'],['K','Калий'],['Ca','Кальций'],
  ['Sc','Скандий'],['Ti','Титан'],['V','Ванадий'],['Cr','Хром'],['Mn','Марганец'],['Fe','Железо'],['Co','Кобальт'],['Ni','Никель'],['Cu','Медь'],['Zn','Цинк']
];
const order = [['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10]];
const periods = [2,10,18,30];
const $ = id => document.getElementById(id);
let z = 15, score = 0, attempts = 0, counted = false;

export function configuration(number) {
  if (!Number.isInteger(number) || number < 1 || number > 30) throw new RangeError('Доступны элементы H–Zn');
  let left = number;
  const config = order.map(([name,max]) => { const n = Math.min(left,max); left -= n; return [name,n]; }).filter(([,n]) => n);
  if (number === 24 || number === 29) { config.find(([name]) => name === '4s')[1] = 1; config.find(([name]) => name === '3d')[1] += 1; }
  return config;
}

export function parseAnswer(raw) {
  const superscripts = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'};
  const input = raw.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => superscripts[c]).replace(/\^/g,'').trim().toLowerCase();
  if (!input) return {error:'Сначала запиши конфигурацию.'};
  const parts = input.split(/[\s,;–—-]+/).filter(Boolean);
  const result = [], seen = new Set();
  for (const part of parts) {
    const match = /^([1-7][spdf])(\d{1,2})$/.exec(part);
    if (!match) return {error:`Не могу прочитать «${part}». Используй запись вроде 2p6.`};
    if (seen.has(match[1])) return {error:`Подуровень ${match[1]} указан дважды.`};
    seen.add(match[1]);
    const max = {s:2,p:6,d:10,f:14}[match[1].at(-1)];
    const count = Number(match[2]);
    if (count < 1 || count > max) return {error:`На ${match[1]} может быть от 1 до ${max} электронов.`};
    result.push([match[1],count]);
  }
  return {result};
}

export function checkAnswer(number, raw) {
  const parsed = parseAnswer(raw);
  if (parsed.error) return {correct:false,message:parsed.error};
  const expected = configuration(number), actual = parsed.result;
  const sum = actual.reduce((total,[,n]) => total+n,0);
  if (sum !== number) return {correct:false,message:`В ответе ${sum} электронов, а у нейтрального атома ${elements[number-1][1]} их ${number}. Проверь сумму показателей.`};
  for (let i=0;i<Math.max(expected.length,actual.length);i++) {
    if (!expected[i] || !actual[i] || expected[i][0]!==actual[i][0]) return {correct:false,message:`Проверь порядок заполнения. После ${i ? expected[i-1][0] : 'начала'} ожидается ${expected[i]?.[0] ?? 'конец конфигурации'}.`};
    if (expected[i][1]!==actual[i][1]) return {correct:false,message:`Подуровень ${expected[i][0]}: у тебя ${actual[i][1]}, проверь число электронов здесь.`};
  }
  return {correct:true,message:'Верно! Все электроны распределены по подуровням.'};
}

function formula(config) { return config.map(([name,n])=>`${name}${String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])}`).join(' '); }
function orbitalDiagram(config) {
  const container = document.createElement('div'); container.className='orbital-row';
  for (const [name,n] of config) {
    const group=document.createElement('div');group.className='orbital';
    const label=document.createElement('span');label.textContent=name;group.append(label);
    const cells={s:1,p:3,d:5,f:7}[name.at(-1)];
    for(let i=0;i<cells;i++){const cell=document.createElement('span');cell.className='box';cell.textContent=(i<n?'↑':'')+(i+cells<n?'↓':'');group.append(cell);}
    container.append(group);
  }
  return container;
}
function unpaired(config){return config.reduce((total,[name,n])=>{const cells={s:1,p:3,d:5,f:7}[name.at(-1)];return total+(n<=cells?n:2*cells-n);},0);}
function render(){
  const [symbol,name]=elements[z-1];$('atomic-number').textContent=z;$('symbol').textContent=symbol;$('element-name').textContent=name;$('electrons').textContent=z;
  $('period-chip').textContent=`${periods.findIndex(end=>z<=end)+1}-й период`;
  $('block-chip').textContent=`${configuration(z).at(-1)[0].at(-1)}-блок`;
  $('element-select').value=z;$('answer').value='';$('feedback').hidden=true;$('hint-panel').hidden=true;$('solution').hidden=true;counted=false;$('answer').focus();
}
function showFeedback(result){const panel=$('feedback');panel.hidden=false;panel.className='feedback '+(result.correct?'good':'bad');panel.textContent=result.message;}
function showSolution(){const config=configuration(z),panel=$('solution');panel.replaceChildren();
  const title=document.createElement('h2');title.textContent=`Решение: ${elements[z-1][1]} (${elements[z-1][0]})`;
  const line=document.createElement('div');line.className='formula';line.textContent=formula(config);
  const detail=document.createElement('p');detail.textContent=`Сумма показателей = ${z}. Неспаренных электронов: ${unpaired(config)}. В ячейках сначала ставим по одной стрелке, затем спариваем (правило Хунда).`;
  panel.append(title,line,orbitalDiagram(config),detail);
  if(z===24||z===29){const note=document.createElement('p');note.textContent=`${z===24?'Хром':'Медь'} — исключение: один электрон переходит с 4s на 3d, образуя более устойчивый ${z===24?'полузаполненный 3d⁵':'заполненный 3d¹⁰'} подуровень.`;panel.append(note);}
  panel.hidden=false;
}
const select=$('element-select');elements.forEach(([symbol,name],i)=>{const option=document.createElement('option');option.value=i+1;option.textContent=`${i+1} · ${symbol} — ${name}`;select.append(option);});
select.addEventListener('change',()=>{z=Number(select.value);render();});
$('answer-form').addEventListener('submit',event=>{event.preventDefault();const result=checkAnswer(z,$('answer').value);showFeedback(result);if(result.correct){showSolution();if(!counted){score++;attempts++;counted=true;}}else if(!counted){attempts++;counted=true;}$('score').textContent=`${score} / ${attempts}`;});
$('hint').addEventListener('click',()=>{const panel=$('hint-panel');const config=configuration(z);panel.textContent=z===24||z===29?'Это исключение: после обычного заполнения один электрон переходит из 4s в 3d.':`Заполняй по порядку: ${order.map(([name])=>name).join(' → ')}. Вместимость s — 2, p — 6, d — 10. Для этого атома последний занятый подуровень — ${config.at(-1)[0]}.`;panel.hidden=!panel.hidden;});
$('reveal').addEventListener('click',showSolution);
$('next').addEventListener('click',()=>{let next=z;while(next===z)next=1+Math.floor(Math.random()*30);z=next;render();});
render();


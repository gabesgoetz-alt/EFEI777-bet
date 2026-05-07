// ============================
// STATE
// ============================
let balance = 250;
let currentBet = { question:'', oddYes:1, oddNo:1, choice:'' };
let rouletteColor = '';
let rouletteAmount = 10;
let spinning = false;
let rouletteAngle = 0;
let pendingBets = [];
let histBalls = [];

// ============================
// NAV
// ============================
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  event.target.classList.add('active');
  if(id === 'roulette') initRouletteIfNeeded();
}

// ============================
// BALANCE
// ============================
function updateBalance() {
  const formatted = 'R$ ' + balance.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  document.getElementById('balance-display').textContent = formatted;
  document.getElementById('rbet-balance').textContent = formatted;
}

// ============================
// TOAST
// ============================
function showToast(msg, type='info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + type + ' show';
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ============================
// TICKER (últimas apostas)
// ============================
const tickerData = [
  { user:'MatheusR', action:'apostou SIM em "Vai ter peixe no RU?"', win:true, amt:'R$42,00' },
  { user:'JoãoBets', action:'apostou NÃO em "O Yepes vai xingar?"', win:false, amt:'-R$20,00' },
  { user:'Ana777', action:'apostou SIM em "EFEI ganha da EEL?"', win:true, amt:'R$87,50' },
  { user:'PedroV', action:'apostou NÃO em "Zé Henrique atraso?"', win:false, amt:'-R$15,00' },
  { user:'LucasF', action:'apostou SIM em "Vai ter peixe no RU?"', win:true, amt:'R$37,00' },
  { user:'Carol_RU', action:'apostou NÃO em "Plenária hoje?"', win:true, amt:'R$60,00' },
  { user:'GabrielS', action:'apostou SIM em "Lab abre no horário?"', win:false, amt:'-R$25,00' },
  { user:'Rafa_Eng', action:'apostou NÃO em "Aula de Cálculo terá lista?"', win:true, amt:'R$45,00' },
];

let tickerIdx = 0;
function addTickerItem() {
  const d = tickerData[tickerIdx % tickerData.length];
  tickerIdx++;
  const ticker = document.getElementById('ticker');
  const div = document.createElement('div');
  div.className = 'ticker-item ' + (d.win ? 'win' : 'loss');
  div.innerHTML = `<span class="ticker-user">${d.user}</span><span class="ticker-action">${d.action}</span><span class="${d.win ? 'ticker-win-amt' : 'ticker-loss-amt'}">${d.amt}</span>`;
  ticker.insertBefore(div, ticker.firstChild);
  if(ticker.children.length > 12) ticker.removeChild(ticker.lastChild);
}
addTickerItem();
setInterval(addTickerItem, 2200);

// ============================
// LIVE CHAT
// ============================
const chatMessages = [
  { user:'MatheusR', color:'#00d4ff', text:'VAI TER PEIXE HOJE, eu sinto 🐟' },
  { user:'Ana777', color:'#c060ff', text:'Apostei R$50 no sim kkk' },
  { user:'JoãoBets', color:'#ffd700', text:'Yepes tá nervoso hoje, cuidado' },
  { user:'Carol_RU', color:'#ffa500', text:'A fila tá gigante no RU' },
  { user:'PedroV', color:'#00ff88', text:'Zé vai atrasar 100% certeza' },
  { user:'LucasF', color:'#ff2b4e', text:'EFEI777 🔥🔥🔥' },
  { user:'GabrielS', color:'#00d4ff', text:'Roleta tá favorecendo vermelho hoje' },
  { user:'Rafa_Eng', color:'#c060ff', text:'Fui de peixe e perdi KKKK' },
  { user:'BrunoC', color:'#ffd700', text:'Vamos EFEI no futsal!' },
  { user:'Sistema', color:'#888', text:'🎉 MatheusR ganhou R$284,00!' },
];

let chatIdx = 0;
function addChatMsg(user, color, text) {
  const el = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg';
  div.innerHTML = `<span class="chat-user" style="color:${color}">${user}:</span><span class="chat-text"> ${text}</span>`;
  el.appendChild(div);
  el.scrollTop = el.scrollHeight;
  if(el.children.length > 30) el.removeChild(el.firstChild);
}

chatMessages.forEach(m => addChatMsg(m.user, m.color, m.text));
setInterval(() => {
  const m = chatMessages[chatIdx % chatMessages.length];
  chatIdx++;
  addChatMsg(m.user, m.color, m.text);
}, 3500);

function sendChat() {
  const input = document.getElementById('chat-input');
  const val = input.value.trim();
  if(!val) return;
  addChatMsg('Você', '#00ff88', val);
  input.value = '';
}

// ============================
// BETS PAGE
// ============================
const allBets = [
  { tag:'ru', tagClass:'tag-ru', label:'🍽️ RU', question:'Vai ter peixe no RU hoje?', yes:1.85, no:2.10, participants:142, vol:'R$2.840', prob:62, timeLeft:'Fecha em 4h' },
  { tag:'profs', tagClass:'tag-profs', label:'👨‍🏫 Professores', question:'O Yepes vai xingar alguém na aula de hoje?', yes:1.45, no:2.90, participants:287, vol:'R$5.210', prob:78, timeLeft:'Fecha em 2h' },
  { tag:'aula', tagClass:'tag-aula', label:'⏰ Pontualidade', question:'O Zé Henrique vai chegar atrasado?', yes:1.20, no:4.50, participants:412, vol:'R$7.640', prob:88, timeLeft:'Fecha em 1h' },
  { tag:'futsal', tagClass:'tag-futsal', label:'⚽ Futsal', question:'Futsal EFEI ganha da EEL este fim de semana?', yes:1.75, no:2.30, participants:198, vol:'R$3.920', prob:54, timeLeft:'Fecha em 48h' },
  { tag:'ru', tagClass:'tag-ru', label:'🍽️ RU', question:'Vai ter carne no RU amanhã?', yes:1.60, no:2.50, participants:89, vol:'R$1.340', prob:58, timeLeft:'Fecha em 20h' },
  { tag:'campus', tagClass:'tag-campus', label:'🏛️ Campus', question:'O estacionamento vai estar lotado na segunda?', yes:1.30, no:3.80, participants:156, vol:'R$2.100', prob:82, timeLeft:'Fecha em 72h' },
  { tag:'profs', tagClass:'tag-profs', label:'👨‍🏫 Professores', question:'O prof. de Cálculo vai passar lista hoje?', yes:1.55, no:2.60, participants:203, vol:'R$3.450', prob:65, timeLeft:'Fecha em 6h' },
  { tag:'aula', tagClass:'tag-aula', label:'📚 Aulas', question:'Vai ter prova surpresa em ED?', yes:2.20, no:1.65, participants:321, vol:'R$4.890', prob:35, timeLeft:'Fecha em 8h' },
  { tag:'campus', tagClass:'tag-campus', label:'🏛️ Campus', question:'A internet da EFEI vai cair hoje?', yes:1.40, no:2.95, participants:445, vol:'R$6.200', prob:74, timeLeft:'Fecha em 12h' },
  { tag:'futsal', tagClass:'tag-futsal', label:'⚽ Futsal', question:'EFEI bate Unifal no campeonato regional?', yes:1.90, no:2.00, participants:134, vol:'R$2.680', prob:50, timeLeft:'Fecha em 5d' },
  { tag:'profs', tagClass:'tag-profs', label:'👨‍🏫 Professores', question:'A Clarice vai adiar a prova de Física?', yes:1.75, no:2.30, participants:178, vol:'R$2.950', prob:55, timeLeft:'Fecha em 24h' },
  { tag:'aula', tagClass:'tag-aula', label:'📚 Aulas', question:'Vai ter monitoria cheia amanhã?', yes:1.50, no:2.70, participants:67, vol:'R$890', prob:60, timeLeft:'Fecha em 18h' },
];

function filterBets(btn, tag) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderBets(tag);
}

function renderBets(filter='all') {
  const grid = document.getElementById('bets-grid');
  const filtered = filter === 'all' ? allBets : allBets.filter(b => b.tag === filter);
  grid.innerHTML = filtered.map(b => `
    <div class="bet-full-card">
      <div class="bet-full-header">
        <span class="bet-tag ${b.tagClass}">${b.label}</span>
        <span class="bet-participants">👥 ${b.participants}</span>
      </div>
      <div class="bet-full-body">
        <div class="bet-full-question">${b.question}</div>
        <div class="bet-progress-bar">
          <div class="bet-progress-fill" style="width:${b.prob}%"></div>
        </div>
        <div class="bet-prob">
          <span class="bet-prob-yes">SIM ${b.prob}%</span>
          <span class="bet-prob-no">NÃO ${100-b.prob}%</span>
        </div>
        <div class="bet-actions">
          <button class="action-btn action-sim" onclick="openBetModal('${b.question.replace(/'/g,"\\'")}',${b.yes},${b.no},'SIM')">
            <span class="action-odds">${b.yes}x</span>
            <span class="action-label">SIM</span>
          </button>
          <button class="action-btn action-nao" onclick="openBetModal('${b.question.replace(/'/g,"\\'")}',${b.yes},${b.no},'NÃO')">
            <span class="action-odds">${b.no}x</span>
            <span class="action-label">NÃO</span>
          </button>
        </div>
      </div>
      <div class="bet-full-footer">
        <span>💰 ${b.vol} apostado</span>
        <span>⏱️ ${b.timeLeft}</span>
      </div>
    </div>
  `).join('');
}

renderBets();

// ============================
// BET MODAL
// ============================
function openBetModal(question, oddYes, oddNo, choice='') {
  currentBet = { question, oddYes, oddNo, choice };
  document.getElementById('modal-question').textContent = question;
  document.getElementById('modal-odd-yes').textContent = oddYes + 'x';
  document.getElementById('modal-odd-no').textContent = oddNo + 'x';
  if(choice) selectChoice(choice);
  document.getElementById('bet-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('bet-modal').classList.remove('open');
  currentBet.choice = '';
  document.getElementById('choice-yes').style.background = 'transparent';
  document.getElementById('choice-yes').style.color = 'var(--text-secondary)';
  document.getElementById('choice-no').style.background = 'transparent';
  document.getElementById('choice-no').style.color = 'var(--text-secondary)';
}

function selectChoice(c) {
  currentBet.choice = c;
  const yes = document.getElementById('choice-yes');
  const no = document.getElementById('choice-no');
  if(c === 'SIM') {
    yes.style.background = 'rgba(0,212,255,0.15)';
    yes.style.color = 'var(--neon-blue)';
    no.style.background = 'transparent';
    no.style.color = 'var(--text-secondary)';
  } else {
    no.style.background = 'rgba(255,43,78,0.15)';
    no.style.color = 'var(--neon-red)';
    yes.style.background = 'transparent';
    yes.style.color = 'var(--text-secondary)';
  }
}

function confirmBet() {
  if(!currentBet.choice) { showToast('⚠️ Escolha SIM ou NÃO!', 'loss'); return; }
  const amount = parseFloat(document.getElementById('modal-amount').value);
  if(!amount || amount < 1) { showToast('⚠️ Valor inválido!', 'loss'); return; }
  if(amount > balance) { showToast('❌ Saldo insuficiente!', 'loss'); return; }
  balance -= amount;
  updateBalance();
  const odd = currentBet.choice === 'SIM' ? currentBet.oddYes : currentBet.oddNo;
  const win = Math.random() < 0.5;
  closeModal();
  setTimeout(() => {
    if(win) {
      const ganho = amount * odd;
      balance += ganho;
      updateBalance();
      showToast(`🏆 Você ganhou R$${ganho.toFixed(2)}! (${currentBet.choice} em "${currentBet.question.substring(0,30)}...")`, 'win');
    } else {
      showToast(`💸 Você perdeu R$${amount.toFixed(2)}. Tente novamente!`, 'loss');
    }
  }, 500);
}

// ============================
// ROULETTE
// ============================
const ROULETTE_NUMBERS = [
  0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26
];

const RED_NUMS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

function getNumColor(n) {
  if(n === 0) return 'green';
  return RED_NUMS.includes(n) ? 'red' : 'black';
}

let rouletteInited = false;

function initRouletteIfNeeded() {
  if(rouletteInited) return;
  rouletteInited = true;
  drawWheel(0);
}

function drawWheel(angle) {
  const canvas = document.getElementById('roulette');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W/2, cy = H/2;
  const R = (W/2) - 4;
  const segments = ROULETTE_NUMBERS.length;
  const arc = (Math.PI * 2) / segments;

  ctx.clearRect(0,0,W,H);

  ctx.beginPath();
  ctx.arc(cx,cy,R+2,0,Math.PI*2);
  ctx.strokeStyle = 'rgba(0,212,255,0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();

  for(let i=0;i<segments;i++) {
    const startAngle = angle + i * arc;
    const endAngle = startAngle + arc;
    const num = ROULETTE_NUMBERS[i];
    const color = getNumColor(num);

    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,R,startAngle,endAngle);
    ctx.closePath();

    ctx.fillStyle = color === 'green' ? '#004422' : color === 'red' ? '#440011' : '#111111';
    ctx.fill();
    ctx.strokeStyle = '#1a3040';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(startAngle + arc/2);
    ctx.textAlign = 'right';
    ctx.fillStyle = color === 'green' ? '#00ff88' : color === 'red' ? '#ff6080' : '#aaaaaa';
    ctx.font = `bold ${segments < 20 ? 14 : 11}px 'Share Tech Mono', monospace`;
    ctx.fillText(num, R - 8, 4);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(cx,cy,24,0,Math.PI*2);
  ctx.fillStyle = '#020408';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,212,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = 'bold 11px Orbitron, monospace';
  ctx.fillStyle = '#00d4ff';
  ctx.textAlign = 'center';
  ctx.fillText('777', cx, cy+4);
}

function spinRoulette() {
  if(spinning) return;
  if(!rouletteColor) { showToast('⚠️ Selecione uma cor!', 'loss'); return; }
  const amount = parseFloat(document.getElementById('rbet-amount').value);
  if(!amount || amount < 1) { showToast('⚠️ Valor inválido!', 'loss'); return; }
  if(amount > balance) { showToast('❌ Saldo insuficiente!', 'loss'); return; }

  balance -= amount;
  updateBalance();
  spinning = true;

  const btn = document.getElementById('spin-btn');
  btn.disabled = true;
  btn.textContent = '⏳ GIRANDO...';

  const resultEl = document.getElementById('roulette-result');
  resultEl.innerHTML = '<div style="color:var(--text-muted);font-size:0.85rem;">🎰 Girando...</div>';

  const targetIdx = Math.floor(Math.random() * ROULETTE_NUMBERS.length);
  const targetNum = ROULETTE_NUMBERS[targetIdx];
  const segments = ROULETTE_NUMBERS.length;
  const arc = (Math.PI * 2) / segments;

  const spinRounds = 5 + Math.random() * 3;
  const targetAngle = -(targetIdx * arc + arc/2) + Math.PI/2;
  const totalSpin = spinRounds * Math.PI * 2 + targetAngle;

  const duration = 4000 + Math.random() * 1000;
  const start = performance.now();
  const startAngle = rouletteAngle;

  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

  function frame(now) {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    rouletteAngle = startAngle + totalSpin * easeOut(t);
    drawWheel(rouletteAngle);

    if(t < 1) {
      requestAnimationFrame(frame);
    } else {
      spinning = false;
      btn.disabled = false;
      btn.textContent = '⚡ GIRAR';

      const winColor = getNumColor(targetNum);
      const colorLabel = winColor === 'green' ? '🟢 VERDE' : winColor === 'red' ? '🔴 VERMELHO' : '⚫ PRETO';
      const colorStyle = winColor === 'green' ? 'var(--neon-green)' : winColor === 'red' ? 'var(--neon-red)' : '#aaa';

      resultEl.innerHTML = `
        <div>
          <div class="result-number" style="color:${colorStyle};text-shadow:0 0 20px ${colorStyle};">${targetNum}</div>
          <div class="result-color">${colorLabel}</div>
        </div>
      `;

      addHistBall(targetNum, winColor);

      const won = rouletteColor === winColor;
      const multiplier = winColor === 'green' ? 14 : 2;

      if(won) {
        const prize = amount * multiplier;
        balance += prize;
        updateBalance();
        showToast(`🏆 Ganhou! ${colorLabel} — +R$${prize.toFixed(2)}`, 'win');
        addChatMsg('Sistema', '#00ff88', `🎉 Vitória na roleta: ${colorLabel} ${targetNum}! +R$${prize.toFixed(2)}`);
      } else {
        showToast(`💸 Perdeu! Saiu ${colorLabel} (${targetNum}). Tente de novo!`, 'loss');
      }

      addMyBet(targetNum, winColor, amount, won, multiplier);
    }
  }

  requestAnimationFrame(frame);
}

function addHistBall(num, color) {
  histBalls.unshift({ num, color });
  if(histBalls.length > 20) histBalls.pop();
  const container = document.getElementById('hist-balls');
  container.innerHTML = histBalls.map(b => `<div class="hist-ball ${b.color}">${b.num}</div>`).join('');
}

function addMyBet(num, color, amount, won, multiplier) {
  const el = document.getElementById('my-bets-list');
  const div = document.createElement('div');
  const colorLabel = color === 'green' ? '🟢' : color === 'red' ? '🔴' : '⚫';
  div.style.cssText = 'display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-blue);font-size:0.8rem;';
  div.innerHTML = `
    <span>${colorLabel} ${num}</span>
    <span style="color:var(--text-muted)">R$${amount.toFixed(2)}</span>
    <span style="color:${won ? 'var(--neon-green)' : 'var(--neon-red)'}">${won ? '+R$'+(amount*multiplier).toFixed(2) : '-R$'+amount.toFixed(2)}</span>
  `;
  const placeholder = el.querySelector('div[style*="text-align:center"]');
  if(placeholder) el.innerHTML = '';
  el.insertBefore(div, el.firstChild);
}

function selectColor(color, btn) {
  rouletteColor = color;
  document.querySelectorAll('.rbet-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  const colorLabels = { red:'🔴 VERMELHO (2x)', black:'⚫ PRETO (2x)', green:'🟢 VERDE (14x)' };
  const multipliers = { red:2, black:2, green:14 };
  document.getElementById('sel-color-display').textContent = colorLabels[color];
  const amount = parseFloat(document.getElementById('rbet-amount').value) || 10;
  document.getElementById('potential-win').textContent = 'R$ ' + (amount * multipliers[color]).toFixed(2);
}

function setChip(val, btn) {
  document.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('rbet-amount').value = val;
  if(rouletteColor) {
    const multipliers = { red:2, black:2, green:14 };
    document.getElementById('potential-win').textContent = 'R$ ' + (val * multipliers[rouletteColor]).toFixed(2);
  }
}

function placeBet() { spinRoulette(); }

document.getElementById('rbet-amount').addEventListener('input', function() {
  if(rouletteColor) {
    const multipliers = { red:2, black:2, green:14 };
    const val = parseFloat(this.value) || 0;
    document.getElementById('potential-win').textContent = 'R$ ' + (val * multipliers[rouletteColor]).toFixed(2);
  }
});

// Init
updateBalance();
initRouletteIfNeeded();

let frames = 0;
setInterval(() => {
  frames++;
  if(frames % 150 === 0) {
    const el = document.getElementById('stat-online');
    if(el) el.textContent = 340 + Math.floor(Math.random() * 25);
  }
}, 100);
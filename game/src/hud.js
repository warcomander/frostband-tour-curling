// hud.js — scoreboard strip, shot-call rail, tour cards and the final
// scorecard. DOM over the 3D sheet; the strip is the whole HUD budget.

import { RINKS, DRILLS, skipByIndex } from './config-rinks.js';
import { SHOT_CALLS } from './shot-calls.js';
import { divisionForWins, promotionWatch, drillLadder } from './season-ladder.js';

const $ = id => document.getElementById(id);

export function buildRail(onCall, onThrow) {
  const rail = $('rail');
  rail.innerHTML = '';
  SHOT_CALLS.forEach(call => {
    const btn = document.createElement('button');
    btn.className = 'call' + (call.id === 'draw' ? ' on' : '');
    btn.dataset.call = call.id;
    btn.innerHTML = `<b><span class="callDot"></span>${call.key} ${call.name}</b><span>${call.hint}</span>`; btn.title = call.hint;
    btn.onclick = () => onCall(call.id);
    rail.appendChild(btn);
  });
  const weight = document.createElement('div');
  weight.id = 'weightBox';
  weight.innerHTML = `<label>WEIGHT</label><span id="weightVal">10.7</span>
    <div id="weightBar"><div id="weightPin"></div></div>`;
  rail.appendChild(weight);
  const throwBtn = document.createElement('button');
  throwBtn.id = 'throwBtn';
  throwBtn.textContent = 'THROW (SPACE)';
  throwBtn.onclick = onThrow;
  rail.appendChild(throwBtn);
}
export function markCall(callId) {
  document.querySelectorAll('.call').forEach(el =>
    el.classList.toggle('on', el.dataset.call === callId));
}
export function setWeight(weight) {
  const val = $('weightVal'), pin = $('weightPin');
  if (!val) return;
  val.textContent = weight.toFixed(1);
  pin.style.left = `${Math.min(96, Math.max(0, (weight - 8) / 8 * 100))}%`;
}
export function setScoreboard({ you, rival, end, stone, hammer, banner }) {
  $('ptsYou').textContent = you;
  $('ptsRival').textContent = rival;
  $('endLabel').textContent = `END ${end} / 10`;
  $('stoneLabel').textContent = `STONE ${stone} / 16`;
  $('hammerTag').style.visibility = hammer === 'you' ? 'visible' : 'hidden';
  if (banner) $('banner').textContent = banner;
}
export function setHint(html) { const h = $('hint'); h.innerHTML = html; h.style.display = html ? '' : 'none'; }

export function showTourPanel(rinkIndex, wins, onPick) {
  const panel = $('tourPanel');
  const skip = skipByIndex(wins * 2 + 1);
  panel.classList.remove('hidden');
  panel.innerHTML = `
    <h1>THE FROSTBAND <em>TOUR</em> — pick your ice</h1>
    <p>12 rinks, each with its own pace and curl. Beat a skip, take the
       next sheet. Ice quickens +1.2% and curls later every end.</p>
    <div id="rinkGrid">${RINKS.map((rink, i) => `
      <button class="rink${i === rinkIndex ? ' on' : ''}" data-rink="${i}"
        style="background:linear-gradient(150deg,#${rink.hue.toString(16).padStart(6, '0')},#081a38)">
        <span class="houseDot"></span><b>${rink.name}</b>
        <span>${rink.city}<br>pace ${rink.speed.toFixed(2)} · curl ${rink.curl.toFixed(2)} · ${rink.tempC}°C</span>
      </button>`).join('')}
    </div>
    <div id="tourFoot">
      <span class="chip">NEXT SKIP <em>${skip.name}</em> “${skip.title}”</span>
      <span class="chip">${divisionForWins(wins)} <em>${promotionWatch(wins, 1)}</em></span>
      <span class="chip">28 DRILLS <em>${drillLadder(13)}</em></span>
      <span class="chip">10 ENDS × 16 STONES <em>hammer flips</em></span>
      <button id="tourGo" style="margin-left:auto;background:linear-gradient(180deg,#ffd76a,#f5b921);
        border:0;border-radius:9px;font-size:17px;font-weight:900;padding:10px 22px;cursor:pointer">
        TO THE ICE ▶</button>
    </div>`;
  panel.querySelectorAll('.rink').forEach(el =>
    el.onclick = () => onPick(+el.dataset.rink));
  $('tourGo').onclick = () => hidePanels();
}

export function showFinalPanel(rows, note, ghostCm) {
  const panel = $('finalPanel');
  panel.classList.remove('hidden');
  const head = rows[0].ends.map((_, i) => `<th>${i + 1}</th>`).join('');
  panel.innerHTML = `
    <h1>END 10 — <em>HAMMER FALLS</em></h1>
    <table id="scoreTable"><tr><th></th>${head}<th>TOTAL</th></tr>
    ${rows.map(row => `<tr><td class="teamName">${row.name}</td>
      ${row.ends.map(v => `<td>${v}</td>`).join('')}
      <td class="total">${row.total}</td></tr>`).join('')}
    </table>
    <p>${note}</p>
    <p>Ghost replay: last stone <em>${ghostCm}cm</em> from the button ·
       debrief grade <em>A</em> · ${DRILLS.length} drills waiting on the tour.</p>`;
}
export function hidePanels() {
  $('tourPanel').classList.add('hidden');
  $('finalPanel').classList.add('hidden');
}

const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const menu = $('#menu'), dialog = $('dialog')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  $('nav').classList.toggle('open', open)
}
menu.onclick = () => toggleMenu(!$('nav').classList.contains('open'))
document.addEventListener('click', e => {
  all('nav details').forEach(d => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false })
  if (!e.target.closest('nav, #menu') || e.target.closest('a')) toggleMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    toggleMenu(false)
    all('nav details').forEach(d => d.open = false)
  }
})
all('.demo').forEach(button => button.onclick = () => {
  $('[role=status]').textContent = ''
  dialog.showModal()
})
$('#close').onclick = () => dialog.close()
$('form').onsubmit = e => {
  e.preventDefault()
  const {person,email,company} = Object.fromEntries(new FormData(e.target))
  $('[role=status]').textContent = 'Send the draft in your email app. If it didn’t open, email demo@appsflyerai.com directly.'
  location.href = 'mailto:demo@appsflyerai.com?subject=Demo%20request&body=' + encodeURIComponent(`Please arrange a demo for ${company}.\n${person}\n${email}`)
}
if ($('#explorer')) {
  const dollars = n => '$' + n.toLocaleString('en-US')
  function choice(selector, callback) {
    const buttons = all(selector+' button')
    buttons.forEach((b,i) => b.onclick = () => {
      buttons.forEach(x => x.setAttribute('aria-pressed', x === b))
      callback(i)
    })
    buttons[0].click()
  }
  let channel = 0, bars = 0
  function report() {
    const week = $('select').selectedIndex
    const [revenue,roas,cac,ltv,share] = [
      [248500,4.82,32,186,58],[112400,5.61,28,212,65],
      [87500,4.38,34,174,52],[48600,4.21,39,148,48]
    ][channel]
    const total = week ? Math.round(revenue*.24) : revenue
    const values = [dollars(total),(roas+week*.23).toFixed(2)+'×',dollars(cac-week*2),dollars(ltv+week*6)]
    $('#metrics').innerHTML = ['Revenue','ROAS','CAC','LTV'].map((name,i) => {
      const change = [18.4,12.6,8.2,14.3][i]-channel*1.7+week
      return `<div>${name}<div><strong>${values[i]}</strong><small>${i===2?'↓':'↑'} ${change.toFixed(1)}%</small></div></div>`
    }).join('')
    const data = Array.from({length:week?7:30},(_,i)=>22+i*(week?6:1.55)+10*Math.sin(i*1.3+channel)+7*Math.cos(i*2.7+channel))
    const sum = data.reduce((a,b)=>a+b)
    const points = data.map((v,i)=>[12+i*576/(data.length-1),180-v*2,Math.round(v*total/sum)])
    const path = 'M'+points.map(([x,y])=>x+','+y).join(' L')
    const marks = points.map(([x,y,v])=> (bars ? `<rect x="${x-6}" y="${y}" width="12" height="${180-y}" rx="3">` : `<circle cx="${x}" cy="${y}" r="3">`)+`<title>${dollars(v)}</title>`+(bars?'</rect>':'</circle>')).join('')
    $('#plot').innerHTML = `<svg viewBox="0 0 600 190" role="img" aria-label="Daily revenue, ${dollars(total)} total"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#7cbdff"/><stop offset="1" stop-color="#effaff"/></linearGradient></defs><path stroke="#e5e9ef" d="M0 30H600M0 80H600M0 130H600M0 180H600"/>${bars?'':`<path fill="url(#fade)" d="${path}V180H12Z"/><path d="${path}" fill="none" stroke="#286bfa" stroke-width="3"/>`}<g fill="#286bfa">${marks}</g></svg><div class="row"><small>Day 1</small><small>Day ${data.length}</small></div>`
    const a=share-week*3,b=27+channel
    $('#cohort').innerHTML = `<div class="ring" style="background:conic-gradient(#599aff ${a}%,#82e1cb 0 ${a+b}%,#c6acff 0)"></div><div><b></b>New · ${a}%<br> <b></b>Returning · ${b}%<br> <b></b>Reactivated · ${100-a-b}%</div>`
  }
  choice('.tabs',i=>{channel=i;report()})
  choice('#types',i=>{bars=i;report()})
  $('select').onchange=report
  const sliders=all('[type=range]')
  function calculate(){
    const [budget,r]=sliders.map(x=>+x.value)
    $('output').textContent=dollars(budget)
    all('output')[1].textContent=r.toFixed(1)+'×'
    $('.box strong').textContent=dollars(Math.round(budget*r))
    all('.box strong')[1].textContent=Math.round((r-1)*100)+'%'
  }
  sliders.forEach(s=>s.oninput=calculate)
  calculate()
  choice('.switch',annual=>{
    all('[data-price]').forEach(x=>x.textContent=dollars(x.dataset.price*(annual ? .8 : 1)))
    $('#billing').textContent=annual?'Monthly equivalent, billed annually in USD.':'Billed monthly in USD.'
  })
}

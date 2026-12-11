/* ============================================================
   СОСТОЯНИЕ
============================================================ */
const DB = {
  user: null,
  avatar: null,
  senior: {
    requests: [
      { id:'R-1042', icon:'🛒', title:'Продукты из магазина', address:'ул. Семафорная, 12', when:'Сегодня', status:'in_progress', volunteer:'Анна К.', volunteerPhone:'+7 (900) 000-11-22', comment:'Молоко, хлеб, яйца. 2 этаж, домофон 1234.' },
      { id:'R-1039', icon:'💊', title:'Лекарства из аптеки', address:'ул. Матросова, 4', when:'Вчера', status:'done', volunteer:'Игорь П.', volunteerPhone:'+7 (900) 000-33-44', comment:'Препараты от давления по рецепту.' }
    ],
    chat: [
      { from:'them', text:'Здравствуйте! Я Анна, ваш волонтёр. Уже выхожу за продуктами 🛒' },
      { from:'me', text:'Спасибо, Анна! Код домофона 1234, квартира 12.' },
      { from:'them', text:'Приняла. Буду через 20–25 минут.' }
    ]
  },
  volunteer: {
    myRequests: [
      { id:'R-1042', icon:'🛒', title:'Продукты из магазина', address:'ул. Семафорная, 12', senior:'Нина Петровна', seniorPhone:'+7 (900) 111-22-33', status:'in_progress', comment:'Молоко, хлеб, яйца. 2 этаж, домофон 1234.', lat:56.0184, lng:92.8672 }
    ],
    available: [
      { id:'R-1050', icon:'💊', title:'Лекарства из аптеки', address:'ул. Матросова, 4', senior:'Виктор Иванович', seniorPhone:'+7 (900) 222-33-44', dist:'0,9 км', comment:'Рецепт на руках, нужны препараты от давления.', lat:56.0139, lng:92.8623 },
      { id:'R-1051', icon:'🏥', title:'Сопровождение до поликлиники', address:'ул. Кольцевая, 5', senior:'Анатолий Фёдорович', seniorPhone:'+7 (900) 444-55-66', dist:'1,4 км', comment:'Запись на 10:00, к терапевту.', lat:56.0221, lng:92.8795 },
      { id:'R-1052', icon:'🛒', title:'Продукты из магазина', address:'ул. Гагарина, 3', senior:'Пётр Семёнович', seniorPhone:'+7 (900) 666-77-88', dist:'2,1 км', comment:'Картофель, морковь, капуста.', lat:56.0273, lng:92.8702 }
    ],
    chat: [
      { from:'them', text:'Здравствуйте! Я Анна, ваш волонтёр. Уже выхожу за продуктами 🛒' },
      { from:'me', text:'Спасибо, Анна! Код домофона 1234, квартира 12.' },
      { from:'them', text:'Приняла. Буду через 20–25 минут.' }
    ]
  },
  support: [
    { from:'them', text:'Здравствуйте! Это техподдержка ВнучОК. Чем можем помочь?' }
  ]
};

/* ============================================================
   УТИЛИТЫ
============================================================ */
// Находит первый элемент по CSS-селектору в указанной области поиска.
const $ = (s,r=document)=>r.querySelector(s);
// Возвращает массив элементов, совпавших с CSS-селектором.
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));

// Показывает краткое уведомление и убирает его через несколько секунд.
function toast(msg, type=''){
  const el=document.createElement('div');
  el.className='toast '+type; el.textContent=msg;
  $('#toastWrap').appendChild(el);
  setTimeout(()=>{el.style.opacity='0';el.style.transition='.25s';},2800);
  setTimeout(()=>el.remove(),3200);
}
// Заполняет и открывает диалог, привязывая действие кнопки подтверждения.
function openModal(title, sub, bodyHTML, onOk){
  $('#modalTitle').textContent=title;
  $('#modalSub').textContent=sub;
  $('#modalBody').innerHTML=bodyHTML;
  $('#modalOk').onclick=()=>{ if(onOk) onOk(); };
  $('#modalBack').classList.add('show');
}
// Закрывает открытый диалог.
function closeModal(){ $('#modalBack').classList.remove('show'); }
$('#modalBack').addEventListener('click',e=>{ if(e.target.id==='modalBack') closeModal(); });

// Возвращает HTML-метку для статуса заявки.
function badge(status){
  const map={new:['tag-blue','Новая'],in_progress:['tag-orange','В работе'],done:['tag-green','Выполнена'],rejected:['tag-red','Отклонена']};
  const [c,l]=map[status]||['tag-gray',status];
  return `<span class="tag ${c}">${l}</span>`;
}
// Экранирует специальные символы перед вставкой текста в HTML.
function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ============================================================
   ТЕЛЕФОН
============================================================ */
// Приводит российский номер к формату +7 или возвращает null.
function normalizePhone(raw){
  const d=(raw||'').replace(/\D/g,'');
  if(d.length===11 && d[0]==='7') return '+7 ('+d.slice(1,4)+') '+d.slice(4,7)+'-'+d.slice(7,9)+'-'+d.slice(9,11);
  if(d.length===10) return '+7 ('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6,8)+'-'+d.slice(8,10);
  return null;
}
// Проверяет количество цифр номера и допустимый код страны.
function isValidRuPhone(raw){
  const d=(raw||'').replace(/\D/g,'');
  return (d.length===11 && d[0]==='7') || d.length===10;
}

/* ============================================================
   АВАТАР
============================================================ */
// Выводит в заданном элементе фото или первую букву имени.
function renderAvatarInto(el){
  if(!el) return;
  if(DB.avatar) el.innerHTML=`<img src="${DB.avatar}" alt="avatar">`;
  else el.textContent = DB.user ? (DB.user.name[0]||'?') : '?';
}
// Обновляет фото в профиле, хедере и логотипе боковой панели.
function updateAvatars(){
  renderAvatarInto($('#miniAva'));
  renderAvatarInto($('#topAva'));
  renderAvatarInto($('#logoMark'));
}
// Асинхронно читает файл как URL с данными.
function readFileAsDataURL(file){
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); });
}
// Проверяет тип и размер изображения и обновляет аватар.
function handleAvatarFile(input, previewEl){
  const f=input.files && input.files[0]; if(!f) return;
  if(!f.type.startsWith('image/')){ toast('Выберите изображение','warn'); return; }
  if(f.size>3*1024*1024){ toast('Файл больше 3 МБ','warn'); return; }
  readFileAsDataURL(f).then(url=>{
    DB.avatar=url;
    if(previewEl) previewEl.innerHTML=`<img src="${url}" alt="avatar">`;
    updateAvatars(); toast('Фото загружено','success');
  });
}

/* ============================================================
   РЕГИСТРАЦИЯ
============================================================ */
let regState = { role:null, step:1, phone:'', smsCode:'', gosuslugi:false, name:'' };

// Скрывает выбор роли и показывает переданное содержимое формы.
function showAuthForm(html){ $('#auth-choice').classList.add('hidden'); $('#auth-form').classList.remove('hidden'); $('#auth-form-body').innerHTML=html; }
// Возвращает к выбору роли и сбрасывает состояние регистрации.
function backToChoice(){ $('#auth-form').classList.add('hidden'); $('#auth-choice').classList.remove('hidden'); regState={role:null,step:1,phone:'',smsCode:'',gosuslugi:false,name:''}; }
// Обновляет индикатор текущего и пройденных шагов регистрации.
function setSteps(a){ ['sd1','sd2','sd3'].forEach((id,i)=>{ $('#'+id).className='step-dot '+(i<a?'done':i===a?'cur':''); }); }

// Начинает регистрацию и открывает первую форму для выбранной роли.
function startRegistration(role){ regState.role=role; regState.step=1; if(role==='senior') renderSeniorRegStep1(); else renderVolunteerRegStep1(); }
// Открывает форму входа.
function startLogin(){ renderLoginForm(); }

// Показывает форму имени и телефона для пенсионера.
function renderSeniorRegStep1(){
  setSteps(0);
  showAuthForm(`
    <h2>Регистрация пенсионера</h2>
    <p class="lead">Введите данные и номер телефона. Мы отправим SMS с кодом.</p>
    <div class="avatar-upload">
      <div class="avatar-preview" id="regAvaPreview">👤</div>
      <div>
        <label class="btn btn-ghost btn-sm file-btn">📷 Загрузить фото<input type="file" accept="image/*" onchange="handleAvatarFile(this, document.getElementById('regAvaPreview'))"></label>
        <div class="hint">Необязательно. Можно добавить позже в ЛК.</div>
      </div>
    </div>
    <div class="field" id="fName"><label>Как вас зовут?</label><input id="rName" type="text" placeholder="Например, Нина Петровна"><div class="err">Введите имя</div></div>
    <div class="field" id="fPhone"><label>Номер телефона</label><input id="rPhone" type="tel" placeholder="+7 (___) ___-__-__"><div class="err">Номер должен начинаться с +7 и содержать 10 цифр</div></div>
    <button class="btn btn-primary btn-block" onclick="seniorSendSms()">Получить SMS-код</button>
    <div class="divider">или</div>
    <button class="btn btn-yandex btn-block" onclick="loginYandex('senior')">Войти через Яндекс ID</button>
    <div class="auth-switch"><a onclick="backToChoice()">← Назад</a></div>
  `);
}
// Проверяет данные пенсионера, генерирует демо-код и открывает ввод кода.
function seniorSendSms(){
  const name=$('#rName').value.trim(), phoneRaw=$('#rPhone').value.trim();
  let ok=true;
  if(name.length<2){ $('#fName').classList.add('invalid'); ok=false; } else $('#fName').classList.remove('invalid');
  if(!isValidRuPhone(phoneRaw)){ $('#fPhone').classList.add('invalid'); ok=false; } else $('#fPhone').classList.remove('invalid');
  if(!ok) return;
  regState.name=name; regState.phone=normalizePhone(phoneRaw);
  regState.smsCode=String(Math.floor(1000+Math.random()*9000));
  toast('SMS-код отправлен (демо: '+regState.smsCode+')','success');
  renderRegStep2('senior');
}

// Показывает форму имени и телефона для волонтёра.
function renderVolunteerRegStep1(){
  setSteps(0);
  showAuthForm(`
    <h2>Регистрация волонтёра</h2>
    <p class="lead">Введите данные и номер телефона. Далее — обязательная верификация через Госуслуги.</p>
    <div class="avatar-upload">
      <div class="avatar-preview" id="regAvaPreview">👤</div>
      <div>
        <label class="btn btn-ghost btn-sm file-btn">📷 Загрузить фото<input type="file" accept="image/*" onchange="handleAvatarFile(this, document.getElementById('regAvaPreview'))"></label>
        <div class="hint">Необязательно. Можно добавить позже в ЛК.</div>
      </div>
    </div>
    <div class="field" id="fName"><label>Имя и фамилия</label><input id="vName" type="text" placeholder="Например, Анна Ковалёва"><div class="err">Введите имя</div></div>
    <div class="field" id="fPhone"><label>Номер телефона</label><input id="vPhone" type="tel" placeholder="+7 (___) ___-__-__"><div class="err">Номер должен начинаться с +7 и содержать 10 цифр</div></div>
    <button class="btn btn-primary btn-block" onclick="volunteerSendSms()">Получить SMS-код</button>
    <div class="divider">или</div>
    <button class="btn btn-yandex btn-block" onclick="loginYandex('volunteer')">Войти через Яндекс ID</button>
    <div class="auth-switch"><a onclick="backToChoice()">← Назад</a></div>
  `);
}
// Проверяет данные волонтёра, генерирует демо-код и открывает ввод кода.
function volunteerSendSms(){
  const name=$('#vName').value.trim(), phoneRaw=$('#vPhone').value.trim();
  let ok=true;
  if(name.length<2){ $('#fName').classList.add('invalid'); ok=false; } else $('#fName').classList.remove('invalid');
  if(!isValidRuPhone(phoneRaw)){ $('#fPhone').classList.add('invalid'); ok=false; } else $('#fPhone').classList.remove('invalid');
  if(!ok) return;
  regState.name=name; regState.phone=normalizePhone(phoneRaw);
  regState.smsCode=String(Math.floor(1000+Math.random()*9000));
  toast('SMS-код отправлен (демо: '+regState.smsCode+')','success');
  renderRegStep2('volunteer');
}

// Показывает поля для ввода SMS-кода.
function renderRegStep2(role){
  setSteps(1);
  showAuthForm(`
    <h2>Подтвердите телефон</h2>
    <p class="lead">Код отправлен на <b>${regState.phone}</b>. Демо-код — в уведомлении.</p>
    <div class="sms-code">
      <input maxlength="1" inputmode="numeric" oninput="smsNext(this,0)">
      <input maxlength="1" inputmode="numeric" oninput="smsNext(this,1)">
      <input maxlength="1" inputmode="numeric" oninput="smsNext(this,2)">
      <input maxlength="1" inputmode="numeric" oninput="smsNext(this,3)">
    </div>
    <button class="btn btn-primary btn-block" onclick="verifySms('${role}')">Подтвердить</button>
    <div class="auth-switch"><a onclick="${role==='senior'?'seniorSendSms()':'volunteerSendSms()'}">Отправить код ещё раз</a> · <a onclick="backToChoice()">← Назад</a></div>
  `);
  setTimeout(()=>{ const i=$('.sms-code input'); if(i) i.focus(); },50);
}
// Оставляет в поле только цифры и переводит фокус между полями кода.
function smsNext(el,idx){
  el.value=el.value.replace(/\D/g,'');
  const inputs=$$('.sms-code input');
  if(el.value && idx<3) inputs[idx+1].focus();
  if(!el.value && idx>0) inputs[idx-1].focus();
}
// Проверяет демо-код и открывает следующий шаг для выбранной роли.
function verifySms(role){
  const code=$$('.sms-code input').map(i=>i.value).join('');
  if(code!==regState.smsCode){ toast('Неверный код. Демо-код: '+regState.smsCode,'error'); return; }
  if(role==='senior') renderSeniorRegStep3(); else renderVolunteerGosuslugi();
}

// Показывает заключительный шаг регистрации пенсионера.
function renderSeniorRegStep3(){
  setSteps(2);
  showAuthForm(`
    <h2>Готово!</h2>
    <p class="lead">Аккаунт пенсионера создан.</p>
    <div class="card registration-note">
      <div class="kv"><b>Имя</b><span>${regState.name}</span></div>
      <div class="kv"><b>Телефон</b><span>${regState.phone}</span></div>
      <div class="kv"><b>Роль</b><span>Пенсионер</span></div>
    </div>
    <button class="btn btn-accent btn-block" onclick="finishRegistration('senior')">Перейти в личный кабинет</button>
  `);
}

// Показывает способы подтверждения личности волонтёра.
function renderVolunteerGosuslugi(){
  setSteps(2);
  showAuthForm(`
    <h2>Верификация через Госуслуги</h2>
    <p class="lead">Чтобы принимать заявки, подтвердите личность.</p>
    <div class="field"><label>Серия и номер паспорта</label><input id="vPassport" type="text" placeholder="0000 000000"></div>
    <div class="field"><label>СНИЛС / ID Госуслуг</label><input id="vSnils" type="text" placeholder="000-000-000 00"></div>
    <div class="verification-actions">
      <button class="btn btn-yandex verification-action" onclick="gosuslugiAuth()">Войти через Госуслуги</button>
      <button class="btn btn-primary verification-action" onclick="volunteerVerifyDocs()">Отправить на проверку</button>
    </div>
    <div class="auth-switch"><a onclick="backToChoice()">← Назад</a></div>
  `);
}
// Имитирует подтверждение личности через Госуслуги.
function gosuslugiAuth(){ toast('Перенаправление на Госуслуги… (демо)',''); setTimeout(()=>{ regState.gosuslugi=true; toast('Личность подтверждена','success'); },800); }
// Проверяет наличие данных для подтверждения личности и завершает регистрацию.
function volunteerVerifyDocs(){
  const p=$('#vPassport')?.value.trim(), s=$('#vSnils')?.value.trim();
  if(!regState.gosuslugi && (!p || !s)){ toast('Подтвердите личность','warn'); return; }
  finishRegistration('volunteer');
}

// Имитирует вход через Яндекс ID с демо-профилем выбранной роли.
function loginYandex(role){
  toast('Вход через Яндекс ID… (демо)','');
  setTimeout(()=>{
    regState.role=role;
    regState.name = role==='senior' ? 'Нина Петровна' : 'Анна Ковалёва';
    regState.phone = role==='senior' ? '+7 (900) 123-45-67' : '+7 (900) 765-43-21';
    regState.gosuslugi = true;
    toast('Вы вошли через Яндекс ID','success');
    finishRegistration(role);
  },800);
}

// Показывает форму входа по номеру телефона с выбором роли.
function renderLoginForm(){
  showAuthForm(`
    <h2>Вход в аккаунт</h2>
    <div class="field" id="fPhone"><label>Номер телефона</label><input id="loginPhone" type="tel" placeholder="+7 (___) ___-__-__"><div class="err">Номер должен начинаться с +7</div></div>
    <div class="field"><label>Кто вы?</label><select id="loginRole"><option value="senior">Пенсионер</option><option value="volunteer">Волонтёр</option></select></div>
    <button class="btn btn-primary btn-block" onclick="doLogin()">Получить код</button>
    <div class="auth-switch"><a onclick="backToChoice()">← Назад</a></div>
  `);
}
// Проверяет телефон и запускает вход с демо-профилем.
function doLogin(){
  const raw=$('#loginPhone').value.trim(), role=$('#loginRole').value;
  if(!isValidRuPhone(raw)){ $('#fPhone').classList.add('invalid'); return; }
  regState.role=role; regState.phone=normalizePhone(raw);
  regState.name = role==='senior' ? 'Нина Петровна' : 'Анна Ковалёва';
  regState.gosuslugi = true;
  toast('Входим…','success');
  setTimeout(()=>finishRegistration(role),600);
}

// Создаёт профиль сеанса, открывает приложение и загружает главный экран роли.
function finishRegistration(role){
  DB.user = { role, name: regState.name || (role==='senior'?'Пенсионер':'Волонтёр'), phone: regState.phone || '+7 (900) 000-00-00' };
  $('#screen-auth').classList.add('hidden');
  $('#screen-app').style.display='block';
  buildNav(); updateUserMini(); updateAvatars();
  go(role==='senior'?'senior-home':'volunteer-home');
  if(role==='volunteer'){ initYandexMap(); scheduleNewRequestPopup(); }
  toast('Добро пожаловать, '+DB.user.name+'!','success');
}

/* ============================================================
   НАВИГАЦИЯ
============================================================ */
const NAV = {
  senior: [
    { id:'senior-home', icon:'🏠', label:'Главная' },
    { id:'senior-create', icon:'➕', label:'Оформить заявку' },
    { id:'senior-history', icon:'🧾', label:'История заявок' },
    { id:'senior-chat', icon:'💬', label:'Чат с волонтёром' },
    { id:'senior-support', icon:'🆘', label:'Техподдержка' },
    { id:'senior-settings', icon:'⚙️', label:'Настройки' }
  ],
  volunteer: [
    { id:'volunteer-home', icon:'🗺️', label:'Карта заявок' },
    { id:'volunteer-my', icon:'📋', label:'Мои заявки' },
    { id:'volunteer-chat', icon:'💬', label:'Чат с пенсионером' },
    { id:'volunteer-support', icon:'🆘', label:'Техподдержка' },
    { id:'volunteer-settings', icon:'⚙️', label:'Настройки' }
  ]
};
const TITLES = {
  'senior-home':['Главная','Чем помочь сегодня?'],
  'senior-create':['Оформить заявку','Опишите, что нужно сделать'],
  'senior-history':['История заявок','Все ваши заявки'],
  'senior-chat':['Чат с волонтёром','Общение по активной заявке'],
  'senior-support':['Техподдержка','Мы на связи 24/7'],
  'senior-settings':['Настройки','Профиль и личные данные'],
  'volunteer-home':['Карта заявок','Заявки рядом с вами'],
  'volunteer-my':['Мои заявки','Заявки, которые вы приняли'],
  'volunteer-chat':['Чат с пенсионером','Общение по заявке'],
  'volunteer-support':['Техподдержка','Помощь по сервису'],
  'volunteer-settings':['Настройки','Профиль и верификация']
};

// Заполняет боковую панель и мобильное меню разделами выбранной роли.
function buildNav(){
  const role=DB.user.role;
  const items = NAV[role].map(n=>`<button class="nav-item" data-page="${n.id}"><span class="nav-ico">${n.icon}</span> ${n.label}</button>`).join('');
  $('#nav').innerHTML = items;
  $('#mobileNav').innerHTML = items;
  $$('#nav .nav-item, #mobileNav .nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
  $('#sideRole').textContent = role==='senior'?'пенсионер':'волонтёр';
}
// Обновляет имя и подпись роли в боковой панели.
function updateUserMini(){
  $('#miniName').textContent=DB.user.name;
  $('#miniRole').textContent=DB.user.role==='senior'?'Пенсионер':'Волонтёр';
}
// Открывает главный экран текущей роли.
function goHome(){ if(DB.user) go(DB.user.role==='senior'?'senior-home':'volunteer-home'); }
// Открывает указанный раздел, обновляет заголовок и закрывает мобильное меню.
function go(page){
  const mobileMenu = $('#mobileMenu');
  if(mobileMenu.open && mobileMenu.contains(document.activeElement)) mobileMenu.querySelector('summary').focus();
  mobileMenu.open = false;
  $$('#nav .nav-item, #mobileNav .nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  const [t,s]=TITLES[page]||['',''];
  $('#pageTitle').textContent=t; $('#pageSub').textContent=s;
  const render=window['render_'+page.replace(/-/g,'_')];
  if(render) render(); else $('#content').innerHTML='<div class="empty">Раздел в разработке</div>';
  window.scrollTo({top:0,behavior:'smooth'});
}
// Переключает обычный и крупный шрифт.
function toggleFontSize(){
  document.body.classList.toggle('senior-mode');
  const on=document.body.classList.contains('senior-mode');
  $('#fontBtn').textContent = on ? '🔠 Обычный шрифт' : '🔠 Крупный шрифт';
  toast(on?'Крупный шрифт включён':'Обычный шрифт','');
}
// Завершает текущий сеанс и возвращает к экрану входа.
function logout(){
  DB.user=null; DB.avatar=null;
  $('#screen-app').style.display='none'; $('#screen-auth').classList.remove('hidden');
  backToChoice(); toast('Вы вышли из аккаунта','');
}

/* ============================================================
   ИИ-СОБЕСЕДНИК
============================================================ */
const AI = {
  rules: [
    { re:/(привет|здравствуй|добрый)/i, ans:'Здравствуйте! Чем могу помочь? Могу рассказать про заявки, безопасность или оплату.' },
    { re:/(заявк|заказ|помощ)/i, ans:'Заявку можно создать на главной: выберите категорию, адрес и удобное время. Волонтёр откликнется в среднем за 20 минут.' },
    { re:/(безопасн|мошен|довер)/i, ans:'Все волонтёры проверены через Госуслуги. Номер для связи генерируется автоматически — ваши данные защищены. Если что-то настораживает, звоните 8 800 555-35-35.' },
    { re:/(оплат|деньг|цена|стоим)/i, ans:'Сервис бесплатный для пенсионеров. Волонтёры помогают безвозмездно в рамках пилота.' },
    { re:/(волонт|исполнител)/i, ans:'Волонтёр — это проверенный человек рядом с вами. После принятия заявки вы увидите его имя и защищённый номер телефона в чате.' },
    { re:/(врач|лекарств|аптек|поликлин)/i, ans:'Для лекарств и поликлиники выбирайте категорию «Лекарства» или «Сопровождение». Волонтёр поможет дойти и подождать.' },
    { re:/(отмен|удал)/i, ans:'Заявку можно отменить в «Истории заявок», пока волонтёр её не принял. После принятия — напишите в чат.' },
    { re:/(оператор|человек|поддержк)/i, ans:'Соединяю с оператором техподдержки. Обычно отвечаем в течение 15 минут. Горячая линия: 8 800 555-35-35.' },
    { re:/(спасиб|благодар)/i, ans:'Пожалуйста! Рад помочь. Если появятся ещё вопросы — пишите.' },
    { re:/(пока|до свидан)/i, ans:'До свидания! Берегите себя и обращайтесь, если понадобится помощь.' }
  ],
  // Подбирает ответ по ключевым словам или выбирает общий ответ.
  reply(text){
    for(const r of this.rules){ if(r.re.test(text)) return r.ans; }
    const fb=[
      'Понял вас. Могу подсказать по заявкам, безопасности или оплате. Что уточнить?',
      'Спасибо за сообщение. Если нужен оператор — напишите «оператор».',
      'Я ещё учусь, но могу соединить с поддержкой: 8 800 555-35-35.'
    ];
    return fb[Math.floor(Math.random()*fb.length)];
  }
};

/* ============================================================
   УНИВЕРСАЛЬНЫЙ ЧАТ (настоящий)
   ============================================================ */
/**
 * Привязывает рабочий чат к DOM.
 * @param {object} opts
 *  - bodyId, formId, inputId — id элементов
 *  - messages — массив {from:'me'|'them', text, who?}
 *  - meLabel, themLabel — подписи
 *  - onSend(text) — вызывается после добавления сообщения пользователя
 */
function attachChat(opts){
  const body = document.getElementById(opts.bodyId);
  const form = document.getElementById(opts.formId);
  const input = document.getElementById(opts.inputId);
  if(!body || !form || !input) return;

  // Первичная отрисовка
  body.innerHTML = opts.messages.map(m=>renderMsg(m, opts)).join('');
  body.scrollTop = body.scrollHeight;

  // Отправка
  form.onsubmit = (e)=>{
    e.preventDefault();
    const text = input.value.trim();
    if(!text) return false;
    // сообщение пользователя
    const myMsg = { from:'me', text, who: opts.meLabel };
    opts.messages.push(myMsg);
    body.insertAdjacentHTML('beforeend', renderMsg(myMsg, opts));
    input.value='';
    body.scrollTop = body.scrollHeight;

    // индикатор
    const typing = document.createElement('div');
    typing.className='msg them typing';
    typing.innerHTML = `<div class="who">${escapeHtml(opts.themLabel)}</div>печатает…`;
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;

    // ответ
    const delay = 700 + Math.random()*700;
    setTimeout(()=>{
      typing.remove();
      const replyText = opts.reply ? opts.reply(text) : AI.reply(text);
      const themMsg = { from:'them', text: replyText, who: opts.themLabel };
      opts.messages.push(themMsg);
      body.insertAdjacentHTML('beforeend', renderMsg(themMsg, opts));
      body.scrollTop = body.scrollHeight;
    }, delay);
    return false;
  };

  // Enter
  input.addEventListener('keydown', (e)=>{
    if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit',{cancelable:true})); }
  });
  input.focus();
}
// Возвращает HTML одного сообщения с подписью отправителя.
function renderMsg(m, opts){
  const isMe = m.from==='me';
  const who = m.who || (isMe ? opts.meLabel : opts.themLabel);
  return `<div class="msg ${isMe?'me':'them'}"><div class="who">${escapeHtml(who)}</div>${escapeHtml(m.text)}</div>`;
}

/* ============================================================
   ПЕНСИОНЕР — экраны
============================================================ */
// Показывает основные действия пенсионера и заявки в работе.
function render_senior_home(){
  const active=DB.senior.requests.filter(r=>r.status==='in_progress');
  $('#content').innerHTML=`
    <div class="card welcome-card">
      <h2 class="welcome-title">Здравствуйте, ${DB.user.name}!</h2>
      <p class="welcome-description">Нужна помощь? Создайте заявку — волонтёры поблизости увидят её и откликнутся.</p>
    </div>
    <div class="action-grid">
      <div class="action-card" onclick="go('senior-create')"><div class="ic">➕</div><div><div class="t">Оформить заявку</div><div class="d">Продукты, лекарства, мусор, сопровождение</div></div></div>
      <div class="action-card" onclick="go('senior-history')"><div class="ic">🧾</div><div><div class="t">История заявок</div><div class="d">Все ваши заявки и их статусы</div></div></div>
      <div class="action-card" onclick="go('senior-chat')"><div class="ic">💬</div><div><div class="t">Чат с волонтёром</div><div class="d">${active.length?('Активная заявка: '+active[0].title):'Нет активной заявки'}</div></div></div>
      <div class="action-card" onclick="go('senior-support')"><div class="ic">🆘</div><div><div class="t">Техподдержка</div><div class="d">Поможем разобраться в сервисе</div></div></div>
    </div>
    <div class="card">
      <div class="card-head"><h2 class="card-title">Активные заявки</h2><button class="btn btn-ghost btn-sm" onclick="go('senior-history')">Все →</button></div>
      ${active.length?active.map(r=>`
        <div class="request-row request-summary-row">
          <div class="req-ico">${r.icon}</div>
          <div class="req-main"><div class="req-title">${r.title}</div><div class="req-meta"><span>📍 ${r.address}</span>${badge(r.status)}<span>Волонтёр: ${r.volunteer}</span></div></div>
        </div>`).join(''):'<div class="empty">Нет активных заявок. Создайте новую!</div>'}
    </div>`;
}

// Показывает форму новой заявки и обрабатывает её отправку.
function render_senior_create(){
  $('#content').innerHTML=`
    <div class="grid grid-2">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Новая заявка</h2></div>
        <form id="seniorCreateForm">
          <div class="field"><label>Что нужно сделать?</label>
            <select id="cCat" required>
              <option value="">Выберите категорию</option>
              <option>🛒 Продукты из магазина</option>
              <option>💊 Лекарства из аптеки</option>
              <option>🗑️ Вынести мусор</option>
              <option>🏥 Сопровождение до поликлиники</option>
              <option>💡 Оплатить услуги / ЖКХ</option>
              <option>📦 Другое</option>
            </select>
          </div>
          <div class="field"><label>Адрес</label><input id="cAddr" type="text" placeholder="г. Красноярск, ул. …, д. …" required></div>
          <div class="field"><label>Когда</label>
            <select id="cWhen"><option>Сегодня</option><option>Завтра</option><option>На этой неделе</option><option>Как можно скорее</option></select>
          </div>
          <div class="field"><label>Комментарий для волонтёра</label><textarea id="cComment" rows="3" placeholder="Например: 2 этаж, код домофона 1234"></textarea></div>
          <button class="btn btn-primary btn-block" type="submit">Отправить заявку волонтёрам</button>
        </form>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Что важно знать</h2></div>
        <div class="safety-features">
          <div class="feat safety-feature"><div class="ic safety-icon-blue">🛡️</div><div>Все волонтёры проходят проверку через Госуслуги</div></div>
          <div class="feat safety-feature"><div class="ic safety-icon-green">📞</div><div>Номер волонтёра генерируется автоматически</div></div>
          <div class="feat safety-feature"><div class="ic safety-icon-orange">⏱️</div><div>Среднее время отклика — до 30 минут</div></div>
          <div class="feat safety-feature"><div class="ic safety-icon-red">🆘</div><div>Горячая линия: 8 800 555-35-35</div></div>
        </div>
      </div>
    </div>`;
  $('#seniorCreateForm').addEventListener('submit',e=>{
    e.preventDefault();
    const cat=$('#cCat').value; if(!cat){ toast('Выберите категорию','warn'); return; }
    DB.senior.requests.unshift({
      id:'R-'+Math.floor(1000+Math.random()*9000),
      icon:cat.split(' ')[0], title:cat.replace(/^\S+\s/,''),
      address:$('#cAddr').value.trim(), when:$('#cWhen').value,
      status:'new', volunteer:'—', volunteerPhone:'—', comment:$('#cComment').value.trim()||'—'
    });
    toast('Заявка создана','success'); go('senior-history');
  });
}

// Показывает историю заявок пенсионера и их статусы.
function render_senior_history(){
  const list=DB.senior.requests;
  $('#content').innerHTML=`
    <div class="card">
      <div class="card-head"><h2 class="card-title">Все заявки</h2><span class="muted">${list.length} шт.</span></div>
      ${list.length?list.map(r=>`
        <div class="request-row request-summary-row">
          <div class="req-ico">${r.icon}</div>
          <div class="req-main">
            <div class="req-title">${r.title} <span class="muted request-id">· ${r.id}</span></div>
            <div class="req-meta"><span>📍 ${r.address}</span><span>⏱ ${r.when}</span>${badge(r.status)}</div>
          </div>
          <div class="request-tags">
            ${r.status==='in_progress'?`<button class="btn btn-ghost btn-sm" onclick="go('senior-chat')">Чат</button>`:''}
          </div>
        </div>`).join(''):'<div class="empty">Заявок пока нет</div>'}
    </div>`;
}

/* ---- ЧАТ ПЕНСИОНЕРА С ВОЛОНТЁРОМ ---- */
// Показывает чат пенсионера по активной заявке.
function render_senior_chat(){
  const active=DB.senior.requests.find(r=>r.status==='in_progress');
  if(!active){
    $('#content').innerHTML='<div class="card"><div class="empty">Чат появится, когда волонтёр возьмёт вашу заявку в работу.</div></div>';
    return;
  }
  $('#content').innerHTML=`
    <div class="grid grid-2-1">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Чат с волонтёром</h2><span class="tag tag-green">онлайн · ИИ</span></div>
        <div class="chat">
          <div class="chat-body" id="seniorChatBody"></div>
          <form class="chat-input" id="seniorChatForm">
            <input id="seniorChatInput" placeholder="Написать сообщение…" autocomplete="off">
            <button class="btn btn-primary" type="submit">Отправить</button>
          </form>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Заявка</h2></div>
        <div class="kv"><b>Цель</b><span>${active.title}</span></div>
        <div class="kv"><b>Адрес</b><span>${active.address}</span></div>
        <div class="kv"><b>Волонтёр</b><span>${active.volunteer}</span></div>
        <div class="kv"><b>Телефон волонтёра</b><span>${active.volunteerPhone}</span></div>
        <div class="kv"><b>Комментарий</b><span>${active.comment}</span></div>
        <button class="btn btn-ghost btn-block chat-action" onclick="go('senior-support')">🆘 Техподдержка</button>
      </div>
    </div>`;

  attachChat({
    bodyId:'seniorChatBody', formId:'seniorChatForm', inputId:'seniorChatInput',
    messages: DB.senior.chat,
    meLabel:'Вы',
    themLabel: active.volunteer,
    reply: (text)=>AI.reply(text)
  });
}

/* ---- ТЕХПОДДЕРЖКА (общая) ---- */
// Открывает общий чат техподдержки и показывает телефон горячей линии.
function render_senior_support(){
  $('#content').innerHTML=`
    <div class="grid grid-2-1">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Техподдержка</h2><span class="tag tag-green">онлайн · ИИ</span></div>
        <div class="chat">
          <div class="chat-body" id="supportBody"></div>
          <form class="chat-input" id="supportForm">
            <input id="supportInput" placeholder="Опишите проблему…" autocomplete="off">
            <button class="btn btn-primary" type="submit">Отправить</button>
          </form>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Контакты</h2></div>
        <div class="card support-card">
          <div class="muted">Горячая линия</div>
          <div class="support-phone">8 800 555-35-35</div>
          <div class="muted">Круглосуточно, бесплатно</div>
        </div>
        <div class="muted">Если вам угрожает опасность — звоните 112.</div>
      </div>
    </div>`;
  attachChat({
    bodyId:'supportBody', formId:'supportForm', inputId:'supportInput',
    messages: DB.support,
    meLabel:'Вы',
    themLabel:'Техподдержка',
    reply: (text)=>AI.reply(text)
  });
}

// Показывает профиль пенсионера и настройки аватара.
function render_senior_settings(){
  $('#content').innerHTML=`
    <div class="grid grid-2">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Профиль</h2></div>
        <div class="avatar-upload">
          <div class="avatar-preview" id="setAvaPreview"></div>
          <div>
            <label class="btn btn-ghost btn-sm file-btn">📷 Загрузить фото<input type="file" accept="image/*" onchange="handleAvatarFile(this, document.getElementById('setAvaPreview'))"></label>
            ${DB.avatar?'<button class="btn btn-danger btn-sm avatar-remove" onclick="removeAvatar()">Удалить</button>':''}
          </div>
        </div>
        <div class="kv"><b>Имя</b><span>${DB.user.name}</span></div>
        <div class="kv"><b>Телефон</b><span>${DB.user.phone}</span></div>
        <div class="kv"><b>Роль</b><span>Пенсионер</span></div>
        <div class="kv"><b>Статус</b><span><span class="tag tag-green">Подтверждён</span></span></div>
        <button class="btn btn-ghost btn-block profile-edit" onclick="editProfile()">Изменить личные данные</button>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Безопасность</h2></div>
        <div class="field"><label>Текущий пароль</label><input type="password" placeholder="••••••••"></div>
        <div class="field"><label>Новый пароль</label><input type="password" placeholder="••••••••"></div>
        <div class="field"><label>Повторите новый пароль</label><input type="password" placeholder="••••••••"></div>
        <button class="btn btn-primary btn-block" onclick="toast('Пароль изменён (демо)','success')">Сменить пароль</button>
      </div>
    </div>`;
  renderAvatarInto($('#setAvaPreview'));
}
// Удаляет фото и обновляет аватар и экран настроек.
function removeAvatar(){ DB.avatar=null; updateAvatars(); if(DB.user.role==='senior') render_senior_settings(); else render_volunteer_settings(); toast('Фото удалено',''); }
// Открывает диалог редактирования личных данных и сохраняет изменения.
function editProfile(){
  openModal('Личные данные','Измените имя и телефон',`
    <div class="field"><label>Имя</label><input id="epName" value="${DB.user.name}"></div>
    <div class="field"><label>Телефон</label><input id="epPhone" value="${DB.user.phone}"></div>
  `,()=>{
    DB.user.name=$('#epName').value.trim()||DB.user.name;
    DB.user.phone=$('#epPhone').value.trim()||DB.user.phone;
    updateUserMini(); updateAvatars(); closeModal(); toast('Данные сохранены','success');
    if(DB.user.role==='senior') render_senior_settings(); else render_volunteer_settings();
  });
}

/* ============================================================
   ЯНДЕКС.КАРТА
============================================================ */
let ymap=null, ymapPlacemarks=[], ymapRoute=null;
const KRASNOYARSK=[56.010563,92.852572];

// Дожидается API Яндекс Карт и инициализирует карту заявок.
function initYandexMap(){
  if(typeof ymaps==='undefined'){ setTimeout(initYandexMap,400); return; }
  ymaps.ready(()=>{
    const el=$('#yandexMap'); if(!el) return;
    if(ymap){ ymap.destroy(); ymap=null; }
    ymap=new ymaps.Map('yandexMap',{ center:KRASNOYARSK, zoom:13, controls:['zoomControl','fullscreenControl','geolocationControl'] });
    ymapPlacemarks=[];
    drawMapPlacemarks();
  });
}
// Обновляет на карте метки доступных и принятых заявок.
function drawMapPlacemarks(){
  if(!ymap) return;
  ymapPlacemarks.forEach(p=>{ try{ ymap.geoObjects.remove(p); }catch(e){} });
  ymapPlacemarks=[];
  DB.volunteer.available.forEach(r=>{
    const pm=new ymaps.Placemark([r.lat,r.lng],{
      hintContent:r.title,
      balloonContent:`<b>${r.title}</b><br>${r.address}<br>${r.senior}<br>${r.dist}`
    },{ preset:'islands#blueIcon' });
    pm.events.add('click',()=>showAvailable(r.id));
    ymap.geoObjects.add(pm); ymapPlacemarks.push(pm);
  });
  DB.volunteer.myRequests.forEach(r=>{
    const pm=new ymaps.Placemark([r.lat,r.lng],{
      hintContent:'В работе: '+r.title,
      balloonContent:`<b>В работе</b><br>${r.title}<br>${r.address}<br>${r.senior}<br>${r.seniorPhone}`
    },{ preset:'islands#greenIcon' });
    pm.events.add('click',()=>go('volunteer-my'));
    ymap.geoObjects.add(pm); ymapPlacemarks.push(pm);
  });
}
// Строит маршрут к адресу заявки и при ошибке показывает прямую линию.
function buildRouteTo(id){
  const r=[...DB.volunteer.available,...DB.volunteer.myRequests].find(x=>x.id===id);
  if(!r || !ymap) return;
  if(ymapRoute){ try{ ymap.geoObjects.remove(ymapRoute); }catch(e){} ymapRoute=null; }
  const start=[56.0130,92.8600], end=[r.lat,r.lng];
  try{
    ymaps.route([start,end],{ mapStateAutoApply:true }).then(route=>{
      route.getWayPoints().options.set('preset','islands#blueCircleIcon');
      route.getPaths().options.set({ strokeColor:'#2f6fed', strokeWidth:5, opacity:0.85 });
      ymap.geoObjects.add(route); ymapRoute=route;
      toast('Маршрут построен: ~'+(r.dist||'1,0 км'),'success');
    }).catch(()=>{
      const line=new ymaps.Polyline([start,end],{}, { strokeColor:'#2f6fed', strokeWidth:4, strokeStyle:'dash' });
      ymap.geoObjects.add(line); ymapRoute=line;
      toast('Показан прямой маршрут','warn');
    });
  }catch(e){
    const line=new ymaps.Polyline([start,end],{}, { strokeColor:'#2f6fed', strokeWidth:4, strokeStyle:'dash' });
    ymap.geoObjects.add(line); ymapRoute=line;
    toast('Показан прямой маршрут','warn');
  }
}

/* ============================================================
   ВОЛОНТЁР — экраны
============================================================ */
// Показывает карту, доступные заявки и заявки в работе.
function render_volunteer_home(){
  $('#content').innerHTML=`
    <div class="grid grid-2-1">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Карта заявок · Красноярск</h2><span class="muted">Радиус 3 км</span></div>
        <div class="map">
          <div id="yandexMap"></div>
          <div class="map-badge">🔔 ${DB.volunteer.available.length} новых</div>
          <div class="map-legend">
            <span><i class="lg-dot legend-new"></i> Новая заявка</span>
            <span><i class="lg-dot legend-in-progress"></i> В работе</span>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Новые заявки</h2><span class="muted">${DB.volunteer.available.length}</span></div>
        <div class="available-requests">
          ${DB.volunteer.available.length?DB.volunteer.available.map(r=>`
            <div class="request-row available-request" onclick="showAvailable('${r.id}')">
              <div class="req-ico">${r.icon}</div>
              <div class="req-main"><div class="req-title">${r.title}</div><div class="req-meta"><span>📍 ${r.dist}</span><span>${r.senior}</span></div></div>
            </div>`).join(''):'<div class="empty">Новых заявок нет</div>'}
        </div>
        <button class="btn btn-accent btn-block simulate-request" onclick="simulateNewRequest()">🔔 Симулировать новую заявку</button>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2 class="card-title">Мои активные заявки</h2><button class="btn btn-ghost btn-sm" onclick="go('volunteer-my')">Все →</button></div>
      ${DB.volunteer.myRequests.filter(r=>r.status==='in_progress').map(r=>`
        <div class="request-row request-summary-row">
          <div class="req-ico">${r.icon}</div>
          <div class="req-main"><div class="req-title">${r.title}</div><div class="req-meta"><span>📍 ${r.address}</span><span>${r.senior}</span><span>${r.seniorPhone}</span>${badge(r.status)}</div></div>
          <button class="btn btn-ghost btn-sm" onclick="buildRouteTo('${r.id}')">Маршрут</button>
        </div>`).join('')||'<div class="empty">Вы ещё не приняли ни одной заявки</div>'}
    </div>`;
  setTimeout(initYandexMap, 50);
}
// Открывает детали доступной заявки и предлагает её принять.
function showAvailable(id){
  const r=DB.volunteer.available.find(x=>x.id===id); if(!r) return;
  openModal('Заявка '+r.id, r.title, `
    <div class="kv"><b>Цель</b><span>${r.title}</span></div>
    <div class="kv"><b>Адрес</b><span>${r.address}</span></div>
    <div class="kv"><b>Расстояние</b><span>${r.dist}</span></div>
    <div class="kv"><b>Пенсионер</b><span>${r.senior}</span></div>
    <div class="kv"><b>Телефон (защищённый)</b><span>${r.seniorPhone}</span></div>
    <div class="kv"><b>Комментарий</b><span>${r.comment}</span></div>
    <div class="request-actions">
      <button class="btn btn-ghost btn-block" onclick="buildRouteTo('${r.id}');closeModal()">🗺️ Маршрут</button>
    </div>
  `,()=>{ acceptAvailable(id); });
  $('#modalOk').textContent='Принять заявку';
}
// Переносит доступную заявку в список принятых и обновляет экран.
function acceptAvailable(id){
  const idx=DB.volunteer.available.findIndex(x=>x.id===id); if(idx<0) return;
  const r=DB.volunteer.available.splice(idx,1)[0];
  r.status='in_progress'; DB.volunteer.myRequests.unshift(r);
  closeModal(); toast('Заявка принята','success'); render_volunteer_home();
}
// Показывает принятые заявки волонтёра и доступные действия.
function render_volunteer_my(){
  const list=DB.volunteer.myRequests;
  $('#content').innerHTML=`
    <div class="card">
      <div class="card-head"><h2 class="card-title">Мои заявки</h2><span class="muted">${list.length} шт.</span></div>
      ${list.length?list.map(r=>`
        <div class="request-row assigned-request">
          <div class="req-ico">${r.icon}</div>
          <div class="req-main">
            <div class="req-title">${r.title} <span class="muted request-id">· ${r.id}</span></div>
            <div class="req-meta"><span>📍 ${r.address}</span><span>👤 ${r.senior}</span><span>📞 ${r.seniorPhone}</span>${badge(r.status)}</div>
            <div class="muted request-comment">${r.comment}</div>
          </div>
          <div class="assigned-request-actions">
            ${r.status==='in_progress'?`
              <button class="btn btn-ghost btn-sm" onclick="buildRouteTo('${r.id}')">🗺️ Маршрут</button>
              <button class="btn btn-primary btn-sm" onclick="finishRequest('${r.id}')">Завершить</button>
              <button class="btn btn-ghost btn-sm" onclick="go('volunteer-chat')">Чат</button>
            `:''}
          </div>
        </div>`).join(''):'<div class="empty">Пока нет принятых заявок</div>'}
    </div>`;
}
// Помечает принятую заявку как выполненную и обновляет список.
function finishRequest(id){
  const r=DB.volunteer.myRequests.find(x=>x.id===id); if(!r) return;
  r.status='done'; toast('Заявка выполнена. Спасибо!','success'); render_volunteer_my();
}

/* ---- ЧАТ ВОЛОНТЁРА С ПЕНСИОНЕРОМ ---- */
// Показывает чат волонтёра по активной заявке.
function render_volunteer_chat(){
  const active=DB.volunteer.myRequests.find(r=>r.status==='in_progress');
  if(!active){
    $('#content').innerHTML='<div class="card"><div class="empty">Чат появится, когда вы примете заявку.</div></div>';
    return;
  }
  $('#content').innerHTML=`
    <div class="grid grid-2-1">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Чат с пенсионером</h2><span class="tag tag-green">онлайн · ИИ</span></div>
        <div class="chat">
          <div class="chat-body" id="volChatBody"></div>
          <form class="chat-input" id="volChatForm">
            <input id="volChatInput" placeholder="Написать сообщение…" autocomplete="off">
            <button class="btn btn-primary" type="submit">Отправить</button>
          </form>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Карточка заявки</h2></div>
        <div class="kv"><b>Цель заявки</b><span>${active.title}</span></div>
        <div class="kv"><b>Адрес</b><span>${active.address}</span></div>
        <div class="kv"><b>Пенсионер</b><span>${active.senior}</span></div>
        <div class="kv"><b>Телефон (защищённый)</b><span>${active.seniorPhone}</span></div>
        <div class="kv"><b>Комментарий</b><span>${active.comment}</span></div>
        <button class="btn btn-ghost btn-block chat-action" onclick="buildRouteTo('${active.id}')">🗺️ Построить маршрут</button>
      </div>
    </div>`;
  attachChat({
    bodyId:'volChatBody', formId:'volChatForm', inputId:'volChatInput',
    messages: DB.volunteer.chat,
    meLabel:'Вы',
    themLabel: active.senior,
    reply: (text)=>AI.reply(text)
  });
}

// Открывает общий экран техподдержки для волонтёра.
function render_volunteer_support(){ render_senior_support(); }

// Показывает профиль волонтёра, аватар и статус верификации.
function render_volunteer_settings(){
  $('#content').innerHTML=`
    <div class="grid grid-2">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Профиль волонтёра</h2></div>
        <div class="avatar-upload">
          <div class="avatar-preview" id="setAvaPreview2"></div>
          <div>
            <label class="btn btn-ghost btn-sm file-btn">📷 Загрузить фото<input type="file" accept="image/*" onchange="handleAvatarFile(this, document.getElementById('setAvaPreview2'))"></label>
            ${DB.avatar?'<button class="btn btn-danger btn-sm avatar-remove" onclick="removeAvatar()">Удалить</button>':''}
          </div>
        </div>
        <div class="kv"><b>Имя</b><span>${DB.user.name}</span></div>
        <div class="kv"><b>Телефон</b><span>${DB.user.phone}</span></div>
        <div class="kv"><b>Роль</b><span>Волонтёр</span></div>
        <div class="kv"><b>Верификация</b><span><span class="tag tag-green">Пройдена через Госуслуги</span></span></div>
        <div class="kv"><b>Рейтинг</b><span>★ 4.9</span></div>
        <button class="btn btn-ghost btn-block profile-edit" onclick="editProfile()">Изменить личные данные</button>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Безопасность</h2></div>
        <div class="field"><label>Текущий пароль</label><input type="password" placeholder="••••••••"></div>
        <div class="field"><label>Новый пароль</label><input type="password" placeholder="••••••••"></div>
        <div class="field"><label>Повторите новый пароль</label><input type="password" placeholder="••••••••"></div>
        <button class="btn btn-primary btn-block" onclick="toast('Пароль изменён (демо)','success')">Сменить пароль</button>
      </div>
    </div>`;
  renderAvatarInto($('#setAvaPreview2'));
}

/* ============================================================
   ПОПАП НОВОЙ ЗАЯВКИ
============================================================ */
let popupRequest=null;
// Запускает появление демонстрационной заявки через шесть секунд.
function scheduleNewRequestPopup(){ setTimeout(()=>simulateNewRequest(true), 6000); }
// Создаёт демонстрационную заявку и открывает окно с её деталями.
function simulateNewRequest(){
  const fresh={
    id:'R-'+Math.floor(1000+Math.random()*9000),
    icon:'🛒', title:'Продукты из магазина',
    address:'ул. Партизана Железняка, 18',
    senior:'Галина Ивановна',
    seniorPhone:'+7 (900) '+Math.floor(100+Math.random()*900)+'-'+Math.floor(10+Math.random()*90)+'-'+Math.floor(10+Math.random()*90),
    dist:'1,1 км',
    lat:56.0200+(Math.random()-0.5)*0.02,
    lng:92.8700+(Math.random()-0.5)*0.02,
    comment:'Нужны молоко, хлеб и яйца. 5 этаж, лифт работает.'
  };
  DB.volunteer.available.unshift(fresh);
  popupRequest=fresh;
  $('#popupDist').textContent=fresh.dist+' от вас · '+fresh.title;
  $('#popupBody').innerHTML=`
    <div class="row"><b>Цель</b><span>${fresh.title}</span></div>
    <div class="row"><b>Адрес</b><span>${fresh.address}</span></div>
    <div class="row"><b>Пенсионер</b><span>${fresh.senior}</span></div>
    <div class="row"><b>Телефон (защищённый)</b><span>${fresh.seniorPhone}</span></div>
    <div class="row"><b>Комментарий</b><span>${fresh.comment}</span></div>`;
  $('#popupBack').classList.add('show');
  if(DB.user && DB.user.role==='volunteer' && $('#pageTitle').textContent==='Карта заявок'){ render_volunteer_home(); }
}
// Принимает заявку из всплывающего окна и обновляет карту заявок.
function acceptPopup(){
  if(!popupRequest) return;
  const idx=DB.volunteer.available.findIndex(x=>x.id===popupRequest.id);
  if(idx>=0){ const r=DB.volunteer.available.splice(idx,1)[0]; r.status='in_progress'; DB.volunteer.myRequests.unshift(r); }
  $('#popupBack').classList.remove('show');
  toast('Заявка принята! Адрес появился на карте','success');
  if(DB.user.role==='volunteer'){ render_volunteer_home(); }
  popupRequest=null;
}
// Удаляет отклонённую заявку из доступных и закрывает окно.
function rejectPopup(){
  if(popupRequest){
    const idx=DB.volunteer.available.findIndex(x=>x.id===popupRequest.id);
    if(idx>=0) DB.volunteer.available.splice(idx,1);
  }
  $('#popupBack').classList.remove('show');
  toast('Заявка отклонена','');
  if(DB.user && DB.user.role==='volunteer'){ render_volunteer_home(); }
  popupRequest=null;
}

console.log('%cВнучОК — демо. Чаты работают в памяти.','color:#2f6fed;font-weight:bold');

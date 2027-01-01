/**
 * ═══════════════════════════════════════════════════════════════════════
 *  T-Olimpians — Kalendarz lekcji · backend (Google Apps Script)
 * ═══════════════════════════════════════════════════════════════════════
 *
 *  Źródłem prawdy jest Twój Kalendarz Google. Każda lekcja to zwykłe
 *  wydarzenie z ukrytymi metadanymi (extendedProperties.private: tol*),
 *  więc to, co przesuniesz / usuniesz w Kalendarzu Google, strona pokaże
 *  przy następnej synchronizacji (co ~20 s). Inne Twoje wydarzenia są
 *  pokazywane uczniom jako „Zajęte”, bez tytułu.
 *
 *  Wymaga usługi zaawansowanej „Google Calendar API” (identyfikator:
 *  Calendar). Instrukcja wdrożenia: INSTRUKCJA.md obok tego pliku.
 *
 *  W tym pliku NIE ma żadnych haseł — hasło panelu nauczyciela trzymasz
 *  we właściwości skryptu ADMIN_PASSWORD (Ustawienia projektu).
 * ═══════════════════════════════════════════════════════════════════════
 */

const CONFIG = {
  MAIN_TEACHER: { id: 'kacper', name: 'Kacper Ziemecki' },   // główny nauczyciel i administrator (kolejnych dodaje się w panelu admina)
  MAIN_CALENDAR_ID: 'primary',         // jego kalendarz: 'primary' = główny kalendarz konta, z którego wdrożono skrypt
  get CALENDAR_ID() { return teacher_().cal; },   // kalendarz nauczyciela, którego dotyczy zapytanie
  TIMEZONE: 'Europe/Warsaw',
  APP_URL: 'https://t-olimpians.com/kalendarz-app/kalendarz.html',

  NOTIFY_EMAILS: ['t.olympians.poland@gmail.com'],   // gdzie idą powiadomienia o zmianach (puste = konto skryptu)
  NOTIFY_ON_ADMIN_ACTIONS: true,       // maile i powiadomienia na telefon także wtedy, gdy zmiany robisz sam w panelu
  SEND_STUDENT_EMAILS: true,           // potwierdzenia i powiadomienia dla uczniów

  DAY_START: '10:00',                  // domyślne godziny rezerwacji każdego nauczyciela, codziennie — dopóki
  DAY_END: '22:00',                    // nie ustawi własnych w panelu („Godziny dostępności”)
  DURATIONS: [20, 45, 60],             // podpowiadane długości spotkań (minuty) — każdy może wpisać też własną
  DURATION_MIN: 5,                     // własna długość: od tylu…
  DURATION_MAX: 480,                   // …do tylu minut
  GROUP_MAX_PEOPLE: 12,                // spotkanie grupowe: najwięcej osób, gdy zakłada je nauczyciel
  GROUP_MAX_BY_STUDENT: 6,             // …i gdy zakłada je uczeń (razem z nim)
  INTRO_DURATIONS: [15, 20, 30],       // darmowe pierwsze spotkanie (poznawcze): podpowiadane długości
  INTRO_MAX_MIN: 30,                   // …i najdłuższe, jakie uczeń może sam zarezerwować
  SLOT_STEP_MIN: 5,                    // co ile minut może zaczynać się lekcja
  MIN_NOTICE_MIN: 30,                  // najpóźniej ile minut przed startem da się zarezerwować
  MAX_DAYS_AHEAD: 60,                  // jak daleko do przodu uczeń może zarezerwować (pierwszą) lekcję

  SERIES_WEEKS_OPTIONS: [4, 8, 12, 16, 0],   // opcje „co tydzień przez…”; 0 = do odwołania
  MAX_SERIES_WEEKS: 40,
  OPEN_SERIES_HORIZON_DAYS: 112,       // serie „do odwołania” są dopisywane na tyle dni do przodu (codziennie)

  PUBLIC_NAMES: 'short',               // jak inni widzą cudze lekcje: 'full' | 'short' (Jan K.) | 'hidden'
  ALL_DAY_BLOCKS: true,                // wydarzenia całodniowe blokują dzień (np. „Wyjazd”)
  EVENT_TITLE: 'Lekcja',
  BRAND: 'T-Olimpians',
  CACHE_SECONDS: 30,                   // tyle sekund backend pamięta gotowy tydzień (zmiany ze strony są widoczne od razu)

  PUSH_ENABLED: true,                  // powiadomienia na telefon (aplikacja zainstalowana z kalendarza)
  PUSH_SUBJECT: 'mailto:t.olympians.poland@gmail.com',
  REMINDERS: false,                    // przypomnienia dla nauczyciela (przed lekcją i plan dnia); wymagają zgody Google na wyzwalacze, patrz INSTRUKCJA.md
  REMIND_MIN: 30,                      // ile minut przed lekcją nauczyciel dostaje przypomnienie na telefon
  MORNING_AT: '08:00',                 // o której przychodzi „plan dnia rano” (tylko w dni z lekcjami)

  // Płatności za lekcje. Przelew działa od razu; karta / BLIK / Google Pay — po dodaniu właściwości
  // skryptu STRIPE_SECRET_KEY (instrukcja w INSTRUKCJA.md, krok 3a). Cenę bierzemy z panelu nauczyciela.
  // Konto osobiste (bez firmy): odbiorca = imię i nazwisko właściciela konta, tak jak w banku — banki
  // coraz częściej porównują nazwę odbiorcy z numerem konta. Na to samo konto wypłaca pieniądze Stripe.
  MAIN_PAY_ACCOUNT: '36109016230000000151997290',
  MAIN_PAY_RECIPIENT: 'Kacper Ziemecki',   // nazwa odbiorcy przelewu (do 20 znaków trafia też do kodu QR)
  // Inny nauczyciel może mieć własne konto (panel admina → Edytuj → Płatności); domyślnie płaci się na główne.
  get PAY_ACCOUNT() { return { main: this.MAIN_PAY_ACCOUNT, own: (teacher_().pay || {}).account, off: '' }[payMode_()] || ''; },
  get PAY_RECIPIENT() { return { main: this.MAIN_PAY_RECIPIENT, own: (teacher_().pay || {}).recipient, off: '' }[payMode_()] || ''; }
};

const PALETTE = ['1', '2', '3', '4', '5', '6', '7', '9', '10', '11'];   // kolory wydarzeń Google (bez grafitowego)

/* ═══════════════════════════════════════════════════════════════════════
   WEJŚCIE
   ═══════════════════════════════════════════════════════════════════════ */

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    useTeacher_(teacherFor_(p));
    if (p.action === 'busyWeek') return json_(legacyBusyWeek_(p.start));
    if (p.action === 'week') { maybeMaintenance_(); maybePaySync_(); return json_(actionWeek_({ from: p.from || p.start, to: p.to })); }
    return json_({ ok: true, service: 'kalendarz-lekcji', api: 2 });
  } catch (err) {
    return json_(fail_(err));
  }
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Nieprawidłowe dane zapytania.' });
  }
  try {
    const fn = ACTIONS[body.action];
    if (!fn) throw userError_('Nieznana akcja.');
    useTeacher_(teacherFor_(body));                    // od tej chwili wszystko dotyczy kalendarza tego nauczyciela
    if (body.action === 'week') { maybeMaintenance_(); maybePaySync_(); }
    return json_(fn(body));
  } catch (err) {
    return json_(fail_(err));
  }
}

const ACTIONS = {
  week: actionWeek_,
  book: actionBook_,
  move: actionMove_,
  cancel: actionCancel_,
  groupSave: actionGroupSave_,
  leave: actionLeave_,
  sendLink: actionSendLink_,
  loginCode: actionLoginCode_,
  pushSubscribe: actionPushSubscribe_,
  pushUnsubscribe: actionPushUnsubscribe_,
  pushPull: actionPushPull_,
  pushTest: actionPushTest_,
  pushPrefs: actionPushPrefs_,
  adminLogin: actionAdminLogin_,
  setAvailability: actionSetAvailability_,
  setPrice: actionSetPrice_,
  setDiscord: actionSetDiscord_,
  discordFeed: actionDiscordFeed_,
  payInfo: actionPayInfo_,
  payCard: actionPayCard_,
  payConfirm: actionPayConfirm_,
  setPaid: actionSetPaid_,
  // panel nauczyciela (panel.html): uczniowie, rozliczenia, wpłaty
  panel: actionPanel_,
  studentSave: actionStudentSave_,
  studentDelete: actionStudentDelete_,
  adjust: actionAdjust_,
  adjustDelete: actionAdjustDelete_,
  payLessons: actionPayLessons_,
  linkLessons: actionLinkLessons_,
  setLedgerFrom: actionSetLedgerFrom_,
  importStudents: actionImportStudents_,
  // nauczyciele: lista do wyboru, hasło nauczyciela, panel admina (admin.html)
  teachers: actionTeachers_,
  teacherPassword: actionTeacherPassword_,
  teacherPasswords: actionTeacherPasswords_,
  adminPanel: actionAdminPanel_,
  teacherSave: actionTeacherSave_,
  teacherInvite: actionTeacherInvite_,
  teacherState: actionTeacherState_,
  teacherPurge: actionTeacherPurge_,
  transferData: actionTransferData_,
  lessonsTransfer: actionLessonsTransfer_,
  busyWeek: (b) => legacyBusyWeek_(b.start)
};

/** Uruchom RAZ z edytora (▶ Uruchom → setup): nadaje uprawnienia, ustawia codzienne zadanie. */
function setup() {
  secret_();
  Logger.log('Konto skryptu (tu zapisują się lekcje): ' + Session.getEffectiveUser().getEmail());
  let noTriggers = false;
  try {
    ScriptApp.getProjectTriggers()
      .filter((t) => ['dailyMaintenance', 'paymentsTick', 'remindTick'].indexOf(t.getHandlerFunction()) >= 0)
      .forEach((t) => ScriptApp.deleteTrigger(t));
    ScriptApp.newTrigger('dailyMaintenance').timeBased().everyDays(1).atHour(3).create();
    Logger.log('Codzienne zadanie (3:00) ustawione.');
    props_().deleteProperty('REMIND_ON');
    ensureRemindTrigger_();
    Logger.log(props_().getProperty('REMIND_ON') ? 'Przypomnienia o lekcjach (sprawdzane co minutę) ustawione.' : 'Przypomnienia o lekcjach wyłączone.');
    if (stripeKey_()) {
      ScriptApp.newTrigger('paymentsTick').timeBased().everyMinutes(10).create();
      Logger.log('Sprawdzanie płatności kartą co 10 min ustawione.');
    }
  } catch (e) {
    // bez wyzwalacza też działa (poza przypomnieniami): porządki robi pierwsze odświeżenie strony danego dnia
    noTriggers = true;
    Logger.log('UWAGA: nie udało się ustawić codziennego zadania (' + e.message + '). Uruchom setup ponownie po nadaniu uprawnień.');
  }
  Calendar.Events.list(CONFIG.CALENDAR_ID, { maxResults: 1 });
  Logger.log('Pozostały dzienny limit maili: ' + MailApp.getRemainingDailyQuota());
  Logger.log('Powiadomienia będą wysyłane na: ' + notifyTo_());
  Logger.log(props_().getProperty('ADMIN_PASSWORD')
    ? 'Hasło panelu nauczyciela jest ustawione.'
    : 'UWAGA: dodaj właściwość skryptu ADMIN_PASSWORD (Ustawienia projektu → Właściwości skryptu).');
  migrateOldBookings();
  try {
    stripeStatus();                       // płatności kartą / BLIK / Google Pay: klucz i stan konta Stripe
  } catch (e) {
    Logger.log('UWAGA: Stripe nie przyjął klucza STRIPE_SECRET_KEY (' + e.message + '). Sprawdź, czy wkleiłeś cały „Secret key”.');
  }
  Logger.log(props_().getProperty('DISCORD_BOT_KEY')
    ? 'Bot Discord jest włączony (kolejka zmian działa).'
    : 'Bot Discord wyłączony — uruchom funkcję discordKey, żeby go włączyć.');
  if (CONFIG.PUSH_ENABLED) {
    Logger.log('Klucz powiadomień (VAPID): ' + vapidKeys_().pub.slice(0, 16) + '…');
    UrlFetchApp.getRequest('https://fcm.googleapis.com/');   // tylko po to, żeby Google poprosił o uprawnienie „połączenia zewnętrzne”
  }
  // brak zgody na wyzwalacze, a przypomnienia jej potrzebują: Google pokaże okno zgody (na końcu, bo ta metoda przerywa funkcję)
  if (noTriggers && CONFIG.REMINDERS) ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/script.scriptapp']);
}

/**
 * Zamienia rezerwacje ze starej wersji („Konsultacja indywidualna – Imię (T-Olimpians)”)
 * w lekcje nowego kalendarza: dostają imię, email, kolor i dają się przesuwać.
 * Uruchamia się w setup(); można ją też odpalić ręcznie — drugi raz niczego nie zdubluje.
 */
function migrateOldBookings() {
  const from = addDaysStr_(todayStr_(), -90);
  const to = addDaysStr_(todayStr_(), CONFIG.MAX_DAYS_AHEAD + 7);
  const items = listEvents_({
    timeMin: toDate_(from, '00:00').toISOString(),
    timeMax: toDate_(to, '00:00').toISOString(),
    q: 'Konsultacja indywidualna'
  });
  let done = 0;
  items.forEach((it) => {
    const p = (it.extendedProperties && it.extendedProperties.private) || {};
    if (p.tol || !it.start || !it.start.dateTime) return;
    const info = parseOldBooking_(it.summary, it.description);
    if (!info) return;
    const dur = Math.round((new Date(it.end.dateTime) - new Date(it.start.dateTime)) / 60000);
    info.seriesId = '';
    const st = ensureStudent_(info, true, '').st;
    info.color = st.color;
    const priv = { tol: 'lesson', tolName: info.name, tolStu: st.id };
    if (info.email) priv.tolEmail = info.email;
    if (info.phone) priv.tolPhone = info.phone;
    if (info.topic) priv.tolTopic = info.topic.slice(0, 600);
    journalUp_(Calendar.Events.patch({
      summary: title_(info.name, dur),
      description: calendarDescription_(info),
      colorId: info.color,
      extendedProperties: { private: priv }
    }, CONFIG.CALENDAR_ID, it.id, { sendUpdates: 'none' }));
    done++;
  });
  if (done) bumpVersion_();
  Logger.log('Przeniesione stare rezerwacje: ' + done);
  return done;
}

function parseOldBooking_(summary, description) {
  const m = /^Konsultacja indywidualna\s*[–-]\s*(.+?)\s*\(T-Olimpians\)\s*$/.exec(String(summary || ''));
  if (!m) return null;
  const text = String(description || '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
  const line = (label) => { const r = new RegExp('^' + label + ':\\s*(.*)$', 'm').exec(text); return r ? r[1].trim() : ''; };
  const topic = /Temat \/ uwagi:\s*\n([\s\S]*)$/.exec(text);
  const email = line('Email').toLowerCase();
  return {
    name: clean_(line('Imię i nazwisko \\/ nick') || m[1], 80),
    email: isEmail_(email) ? email : '',
    phone: clean_(line('Telefon'), 30),
    topic: topic ? clean_(topic[1], 600, true) : ''
  };
}

/** Codziennie (wyzwalacz z setup): dopisuje kolejne tygodnie serii „do odwołania”, sprząta stare dane. */
function dailyMaintenance() {
  props_().setProperty('MAINT_DAY', todayStr_());
  eachTeacher_(() => { try { extendOpenSeries_(); } catch (e) { console.error(e); } });   // błąd u jednego nie zatrzyma reszty
  dropOldSwaps_();
  cleanupCodes_();
  ensureRemindTrigger_();
  try { syncCardPayments_(); } catch (e) { console.error(e); }   // płatności, po których ktoś nie wrócił na stronę
}

/* ═══════════════════════════════════════════════════════════════════════
   AKCJE
   ═══════════════════════════════════════════════════════════════════════ */

function actionWeek_(body) {
  const ctx = auth_(body);
  let from = body.from;
  let to = body.to;
  if (!isDateStr_(from)) from = mondayOf_(todayStr_());
  if (!isDateStr_(to) || to <= from) to = addDaysStr_(from, 7);
  if (diffDays_(from, to) > 42) to = addDaysStr_(from, 42);

  // Goście (bez logowania) dostają tę samą odpowiedź — trzymamy ją gotową w pamięci podręcznej.
  const publicKey = ctx.role === 'public' && ctx.staff === null && !ctx.tokenInvalid && !ctx.adminInvalid
    ? 'w4:' + version_() + ':' + from + ':' + to : null;
  const cache = CacheService.getScriptCache();
  if (publicKey) {
    const hit = cache.get(publicKey);
    if (hit) return JSON.parse(hit);
  }

  const out = {
    ok: true,
    role: ctx.role,
    version: version_(),
    from: from,
    to: to,
    now: localIso_(new Date()),
    config: publicConfig_(),
    events: rangeModels_(from, to).map((m) => viewOf_(m, ctx)).filter(Boolean)
  };
  if (ctx.tokenInvalid) out.tokenInvalid = true;
  if (ctx.adminInvalid) out.adminInvalid = true;
  if (ctx.staff !== null) out.staff = staffView_(ctx);
  if (ctx.email) out.me = meInfo_(ctx);
  if (ctx.role === 'admin') {
    out.students = listStudents_();
    out.notifyTo = notifyTo_();
  }
  if (publicKey) {
    try { cache.put(publicKey, JSON.stringify(out), CONFIG.CACHE_SECONDS); } catch (e) { /* za duże — trudno */ }
  }
  return out;
}

/** type: '' (indywidualne) | 'group' (people = uczestnicy, title, price od osoby) | 'intro' (darmowe, poznawcze). */
function actionBook_(body) {
  const ctx = auth_(body);
  const isAdmin = ctx.role === 'admin';
  const type = body.type === 'group' || body.type === 'intro' ? body.type : '';
  const info = {
    name: clean_(body.name, 80),
    email: clean_(body.email, 120).toLowerCase(),
    phone: clean_(body.phone, 30),
    topic: clean_(body.topic, 600, true)
  };
  if (!(type === 'group' && isAdmin)) {                                // grupa od nauczyciela: osoby są tylko na liście
    if (!info.name) throw userError_('Podaj imię i nazwisko lub nick.', 'NAME');
    if (!(isAdmin && !info.email) && !isEmail_(info.email)) throw userError_('Podaj prawidłowy adres email.', 'EMAIL');
  }
  const group = type === 'group' ? groupInput_(body, isAdmin, isAdmin ? null : info) : null;

  if (!isAdmin && teacher_().state !== 'on') throw userError_(teacher_().name + ' nie przyjmuje teraz nowych zapisów. Wybierz innego nauczyciela.', 'TEACHER_OFF');

  const dur = Number(body.duration) || 60;
  validateSlot_(body.date, body.time, dur, isAdmin);
  if (type === 'intro' && !isAdmin && dur > CONFIG.INTRO_MAX_MIN) throw introTooLong_();

  const rep = body.repeat || {};
  const weekly = !!rep.weekly;
  if (weekly && type === 'intro') throw userError_('Darmowe spotkanie jest jednorazowe.', 'WEEKS');
  const weeks = weekly ? Math.floor(Number(rep.weeks) || 0) : 1;
  if (weekly && !(weeks === 0 || (weeks >= 2 && weeks <= CONFIG.MAX_SERIES_WEEKS))) {
    throw userError_('Nieprawidłowa liczba tygodni.', 'WEEKS');
  }
  const dates = seriesDates_(body.date, weeks);

  let after = null;
  const res = withLock_(() => {
    if (type === 'intro' && !isAdmin && hadLessons_(info.email)) {
      throw userError_('Darmowe spotkanie poznawcze jest tylko na start, a na ten adres email są już spotkania w kalendarzu. Wybierz zwykłe spotkanie.', 'INTRO_USED');
    }
    const slots = dates.map((d) => slot_(d, body.time, dur));
    const conflicts = findConflicts_(slots, []);
    const busyDates = conflicts.map((c) => c.slot.date);
    // limit godzin lekcji na dzień (ustawiany w panelu) — dni, które by go przekroczyły, traktujemy jak zajęte
    let limitMsg = '';
    if (!isAdmin && limitFor_(body.date) !== null) {
      const load = lessonLoad_(dates, []);
      slots.forEach((sl) => {
        if (busyDates.indexOf(sl.date) >= 0) return;
        if ((load[sl.date] || 0) + dur > limitFor_(sl.date)) {
          busyDates.push(sl.date);
          if (!limitMsg) limitMsg = limitMsg_(sl.date, load[sl.date] || 0);
        }
      });
      busyDates.sort();
    }
    if (busyDates.length && (!body.skipConflicts || busyDates.length === slots.length)) {
      if (slots.length === 1) {
        throw conflicts.length ? userError_('Ten termin jest już zajęty. Wybierz inny.', 'CONFLICT') : userError_(limitMsg, 'LIMIT');
      }
      throw userError_(
        busyDates.length === slots.length ? 'Wszystkie terminy z tej serii są zajęte albo przekraczają dzienny limit.' : 'Część terminów jest zajęta.',
        'CONFLICTS', { conflicts: busyDates, total: slots.length, limitNote: limitMsg });
    }
    const free = slots.filter((s) => busyDates.indexOf(s.date) < 0);

    // uczeń z panelu (nauczyciel wybrał go z listy), po emailu, po imieniu — albo nowy
    // rec = co zapisujemy w wydarzeniu; ens = kto rezerwuje (w grupie nauczyciela: pierwsza osoba z listy)
    let ens;
    let rec;
    if (group) {
      const g = ensurePeople_(group.people, isAdmin);
      ens = g.first;
      rec = { type: 'group', name: group.title, email: '', phone: '', topic: info.topic, people: g.people, price: group.price,
        org: isAdmin ? '' : g.people[0].s, sid: '', color: colorFor_('grp|' + group.title) };
    } else {
      ens = ensureStudent_(info, isAdmin, isAdmin ? clean_(body.studentId, 140) : '');
      rec = Object.assign({}, info, { type: type, sid: ens.st.id, color: ens.st.color });
    }
    rec.seriesId = '';
    if (weekly) {
      rec.seriesId = newId_('s');
      const s = {
        id: rec.seriesId, email: rec.email, name: rec.name, phone: rec.phone, topic: rec.topic, color: rec.color, stu: rec.sid,
        time: body.time, duration: dur, weekday: weekdayOf_(body.date), startDate: body.date,
        open: weeks === 0, endDate: weeks === 0 ? null : dates[dates.length - 1],
        generatedUntil: dates[dates.length - 1], created: new Date().toISOString()
      };
      if (group) { s.type = 'group'; s.people = rec.people; s.price = rec.price; s.org = rec.org; }
      saveSeries_(s);
    }
    const created = free.map((s, i) => modelOf_(insertLesson_(s, rec, i === 0)));
    expand_(created[0]).forEach((x) => discordQueue_(ctx, feedKey_(studentFor_(x), x.email), x.name, {
      type: 'booked', series: weekly, open: weekly && weeks === 0, count: created.length,
      lessons: created.slice(0, group ? 4 : 8).map(discordLite_), skipped: busyDates
    }));
    bumpVersion_();

    const out = {
      ok: true,
      created: created.map((m) => viewOf_(m, isAdmin ? { role: 'admin', email: '' } : { role: 'student', email: info.email })),
      skipped: busyDates,
      seriesId: rec.seriesId
    };
    if (info.email && !isAdmin && (ens.isNew || ctx.email === info.email)) out.token = studentToken_(info.email);
    after = () => mailBooked_(rec, created, busyDates, weekly ? weeks : 1, ctx);
    return out;
  });
  safeRun_(after);
  return res;
}

function actionMove_(body) {
  const ctx = auth_(body);
  const isAdmin = ctx.role === 'admin';
  const dur = Number(body.duration);
  validateSlot_(body.date, body.time, dur, isAdmin);

  let after = null;
  const res = withLock_(() => {
    const L = getLesson_(body.id);
    if (!L) throw goneError_();
    requireEdit_(ctx, L);
    if (!isAdmin && L.type === 'intro' && dur > Math.max(CONFIG.INTRO_MAX_MIN, L.duration)) throw introTooLong_();
    const following = body.scope === 'following' && !!L.seriesId;
    const targets = following ? seriesEvents_(L.seriesId, dateOf_(L)) : [L];
    const delta = diffDays_(dateOf_(L), body.date);
    const plan = targets.map((t) => ({ m: t, slot: slot_(addDaysStr_(dateOf_(t), delta), body.time, dur) }));
    if (!following && L.s === body.date + 'T' + body.time && L.duration === dur) return { ok: true, moved: 0 };

    const conflicts = findConflicts_(plan.map((p) => p.slot), targets.map((t) => t.id));
    if (conflicts.length) {
      throw userError_(conflictMsg_(conflicts, plan.length), 'CONFLICT', { conflicts: conflicts.map((c) => c.slot.date) });
    }
    if (!isAdmin) {
      const over = overLimit_(plan.map((p) => ({ m: p.m, date: p.slot.date, dur: p.slot.dur })));
      if (over) throw userError_(limitMsg_(over.date, over.used), 'LIMIT', { conflicts: [over.date] });
    }
    plan.forEach((p) => patchLesson_(p.m, p.slot));
    if (following) {
      updateSeries_(L.seriesId, (s) => {
        s.time = body.time;
        s.duration = dur;
        s.weekday = weekdayOf_(body.date);
        if (s.generatedUntil) s.generatedUntil = addDaysStr_(s.generatedUntil, delta);
        if (s.endDate) s.endDate = addDaysStr_(s.endDate, delta);
      });
    }
    const to = plan[0].slot;
    expand_(L).forEach((x) => discordQueue_(ctx, feedKey_(studentFor_(x), x.email), x.name, {
      type: 'moved', following: following, count: plan.length, from: discordLite_(L),
      to: { s: to.date + 'T' + to.time, e: localIso_(to.end), dur: to.dur }
    }));
    bumpVersion_();
    after = () => mailMoved_(L, plan, ctx, following);
    return { ok: true, moved: plan.length };
  });
  safeRun_(after);
  return res;
}

function actionCancel_(body) {
  const ctx = auth_(body);
  let after = null;
  let cancelledIds = [];
  const res = withLock_(() => {
    const L = getLesson_(body.id);
    if (!L) throw goneError_();
    requireEdit_(ctx, L);
    const following = body.scope === 'following' && !!L.seriesId;
    const targets = following ? seriesEvents_(L.seriesId, dateOf_(L)) : [L];
    targets.forEach((t) => {
      Calendar.Events.remove(CONFIG.CALENDAR_ID, t.id, { sendUpdates: 'none' });
      journalDel_(t.id);
    });
    if (following) {
      updateSeries_(L.seriesId, (s) => { s.open = false; s.ended = true; s.endDate = addDaysStr_(dateOf_(L), -1); });
    }
    const credited = creditCancelled_(expandAll_(targets).filter((t) => t.paid));
    expand_(L).forEach((x) => discordQueue_(ctx, feedKey_(studentFor_(x), x.email), x.name,
      { type: 'cancelled', following: following, count: targets.length, lesson: discordLite_(L) }));
    bumpVersion_();
    after = () => mailCancelled_(L, targets, ctx, following, credited);
    cancelledIds = expandAll_(targets).map((t) => t.id);
    return { ok: true, cancelled: targets.length };
  });
  safeRun_(after);
  safeRun_(() => closePendingPays_(cancelledIds));   // nikt już nie zapłaci kartą za odwołaną lekcję
  return res;
}

/* ─── spotkania grupowe i darmowe ───
   Grupa to JEDNO wydarzenie w Kalendarzu Google (tolType = 'group', tolName = nazwa grupy) z uczestnikami w polach
   tolP0, tolP1, … — każdy to { s: id ucznia, n, e, f (telefon), p: opłacone, t: kiedy, r: sesja Stripe }. Każdy płaci
   za siebie, więc rozliczenia, panel i bot widzą grupę jako osobne lekcje uczestników (expand_) o id „<wydarzenie>--<klucz
   ucznia>”. Cena od osoby (tolPrice) jest opcjonalna: bez niej każdy płaci swoją stawkę jak za lekcję indywidualną.
   tolOrg = uczeń, który założył grupę (puste = nauczyciel) — tylko on i nauczyciel zmieniają termin; reszta może się wypisać.
   Darmowe spotkanie poznawcze (tolType = 'intro') kosztuje 0 zł; uczeń sam zarezerwuje je tylko jako pierwsze. */

const REF_SEP = '--';                  // id wydarzeń Google nie zawierają myślników

function refOf_(id, sid) { return id + REF_SEP + studentKey_('id:' + sid); }
function splitRef_(ref) {
  const s = typeof ref === 'string' ? ref : '';
  const i = s.indexOf(REF_SEP);
  return i < 0 ? { id: s, key: '' } : { id: s.slice(0, i), key: s.slice(i + REF_SEP.length) };
}
function isFree_(m) { return !!m && (m.type === 'intro' || m.price === 0); }
function introTooLong_() { return userError_('Darmowe spotkanie poznawcze może trwać najwyżej ' + CONFIG.INTRO_MAX_MIN + ' minut.', 'DURATION'); }

/** Uczestnicy zapisani w ukrytych polach wydarzenia. */
function peopleOf_(p) {
  const out = [];
  for (let i = 0; i < 40; i++) {
    if (!p['tolP' + i]) continue;
    try {
      const x = JSON.parse(p['tolP' + i]);
      out.push({ s: x.s || '', n: x.n || '', e: x.e || '', f: x.f || '', paid: x.p || '', paidAt: x.t || '', ref: x.r || '' });
    } catch (e) { console.error(e); }
  }
  return out;
}
/** Uczestnicy → pola wydarzenia; was = ilu ich było (zwolnione miejsca czyścimy). */
function peopleProps_(people, was) {
  const out = {};
  people.forEach((x, i) => {
    const o = { s: x.s, n: x.n };
    if (x.e) o.e = x.e;
    if (x.f) o.f = x.f;
    if (x.paid) { o.p = x.paid; o.t = x.paidAt; }
    if (x.ref) o.r = x.ref;
    out['tolP' + i] = JSON.stringify(o);
  });
  for (let i = people.length; i < (was || 0); i++) out['tolP' + i] = '';
  return out;
}
// Imię i email bierzemy z panelu (mogły się zmienić od rezerwacji); zapisane w wydarzeniu — gdy ucznia już nie ma.
function personName_(x) { const st = studentById_(x.s); return (st && st.name) || x.n; }
function personEmail_(x) { const st = studentById_(x.s); return st ? st.email || '' : x.e; }

/** Lekcja → lekcje poszczególnych osób: zwykła zostaje sobą, grupa rozpada się na uczestników. */
function expand_(m) {
  if (!m.people) return [m];
  return m.people.map((x) => ({
    id: refOf_(m.id, x.s), kind: 'lesson', type: m.type, grp: m.name, allDay: m.allDay, s: m.s, e: m.e, duration: m.duration,
    color: m.color, name: personName_(x), email: personEmail_(x), phone: x.f, topic: m.topic, seriesId: m.seriesId,
    price: m.price, stu: x.s, paid: x.paid, paidAt: x.paidAt
  }));
}
function expandAll_(list) { return list.reduce((out, m) => out.concat(expand_(m)), []); }
/** Lekcja wskazana przez ref: zwykła albo część jednego uczestnika (null, gdy nie ma go w grupie). */
function oneOf_(m, ref) {
  if (!m || !m.people) return m;
  return expand_(m).filter((x) => x.id === ref)[0] || null;
}
/** Lekcja do zapłaty. Rzuca błąd, gdy przy grupie nie wiadomo, za kogo. */
function payLesson_(ref) {
  const r = splitRef_(ref);
  const m = getLesson_(r.id);
  if (!m) return null;
  const one = oneOf_(m, ref);
  if (!one && !r.key) throw userError_('To spotkanie grupowe — wybierz, za kogo płacisz.', 'WHO');
  return one;
}
/** Kto może zmieniać termin: właściciel lekcji, a w grupie uczeń, który ją założył. */
function ownerEmail_(m) {
  if (!m.people) return m.email;
  const o = m.org ? m.people.filter((x) => x.s === m.org)[0] : null;
  return o ? personEmail_(o) : '';
}

/** Dane grupy ze strony. me = uczeń, który ją zakłada (pierwszy na liście); nauczyciel podaje wszystkich sam. */
function groupInput_(body, isAdmin, me) {
  const list = (Array.isArray(body.people) ? body.people : []).slice(0, 40).map((x) => ({
    name: clean_(x && x.name, 80), email: clean_(x && x.email, 120).toLowerCase(), phone: clean_(x && x.phone, 30),
    sid: isAdmin ? clean_(x && x.studentId, 140) : ''
  })).filter((x) => x.name || x.email);
  const all = me ? [{ name: me.name, email: me.email, phone: me.phone, sid: '' }].concat(list) : list;
  const max = isAdmin ? CONFIG.GROUP_MAX_PEOPLE : CONFIG.GROUP_MAX_BY_STUDENT;
  if (all.length < (me ? 2 : 1)) throw userError_(me ? 'Dodaj przynajmniej jedną osobę oprócz siebie.' : 'Dodaj przynajmniej jedną osobę.', 'PEOPLE');
  if (all.length > max) throw userError_('W spotkaniu grupowym może być najwyżej ' + max + ' osób.', 'PEOPLE');
  const seen = {};
  all.forEach((x) => {
    if (!x.name) throw userError_('Podaj imię każdej osoby (' + x.email + ').', 'NAME');
    if (x.email ? !isEmail_(x.email) : !isAdmin) throw userError_('Podaj prawidłowy adres email: ' + x.name + '.', 'EMAIL');
    if (x.email && seen[x.email]) throw userError_('Ten email jest na liście dwa razy: ' + x.email + '.', 'PEOPLE');
    seen[x.email] = true;
  });
  return { title: clean_(body.title, 60) || 'Spotkanie grupowe', people: all,
    price: isAdmin ? moneyOrNull_(body.price, 'Nieprawidłowa cena od osoby.') : null };
}
/** Każdy uczestnik jest uczniem w panelu (istniejącym albo nowym). Wołaj pod blokadą. */
function ensurePeople_(list, isAdmin) {
  const people = [];
  let first = null;
  list.forEach((x) => {
    const ens = ensureStudent_({ name: x.name, email: x.email, phone: x.phone }, isAdmin, x.sid);
    if (!first) first = ens;
    if (people.some((y) => y.s === ens.st.id)) return;
    people.push({ s: ens.st.id, n: x.name, e: x.email || ens.st.email || '', f: x.phone || ens.st.phone || '' });
  });
  return { people: people, first: first };
}

/** Grupy z podanego czasu, w których jest osoba o tym emailu. */
function groupsWith_(email, from, to) {
  const keep = (m) => !!m && !!m.people && m.people.some((x) => personEmail_(x) === email);
  return applyJournal_(listEvents_({ timeMin: from.toISOString(), timeMax: to.toISOString(), privateExtendedProperty: 'tolType=group' })
    .map(modelOf_).filter(keep), localIso_(from), localIso_(to), keep);
}
/** Czy ten email miał już (albo ma zaplanowane) jakiekolwiek spotkanie? Odwołane się nie liczą. */
function hadLessons_(email) {
  const from = toDate_(addDaysStr_(todayStr_(), -730), '00:00');
  const to = toDate_(addDaysStr_(todayStr_(), 400), '00:00');
  const st = getStudent_(email);
  const keep = (m) => !!m && m.kind === 'lesson' && !m.people && (m.email === email || (!!st && m.stu === st.id));
  const find = (prop) => listEvents_({ timeMin: from.toISOString(), timeMax: to.toISOString(), privateExtendedProperty: prop }).map(modelOf_).filter(keep);
  const own = applyJournal_(find('tolEmail=' + email).concat(st ? find('tolStu=' + st.id) : []), localIso_(from), localIso_(to), keep);
  return own.length > 0 || groupsWith_(email, from, to).length > 0;
}

/** Zmienia skład grupy (i opcjonalnie nazwę oraz cenę: set) w tym terminie albo też w następnych z serii.
    next(uczestnicy) zwraca nowy skład. Pusta grupa znika z kalendarza. Wołaj pod blokadą.
    Zwraca lekcje osób, które wypadły (z ich wpłatami). */
function changeGroup_(L, following, next, set) {
  const targets = (following ? seriesEvents_(L.seriesId, dateOf_(L)) : [L]).filter((t) => t.people);
  let out = [];
  targets.forEach((t) => {
    const people = next(t.people);
    out = out.concat(expand_(t).filter((x) => !people.some((y) => y.s === x.stu)));
    if (!people.length) {
      Calendar.Events.remove(CONFIG.CALENDAR_ID, t.id, { sendUpdates: 'none' });
      journalDel_(t.id);
      return;
    }
    const m = Object.assign({}, t, { people: people }, set ? { name: set.title } : {});
    const priv = Object.assign(peopleProps_(people, t.people.length),
      set ? { tolName: set.title, tolPrice: set.price === null ? '' : String(set.price) } : {});
    journalUp_(Calendar.Events.patch({
      summary: titleOf_(m, m.duration), description: calendarDescription_(m), attendees: attendeesOf_(m),
      extendedProperties: { private: priv }
    }, CONFIG.CALENDAR_ID, t.id, { sendUpdates: 'none' }));
  });
  if (following) {
    updateSeries_(L.seriesId, (s) => {
      s.people = next(s.people || []).map((x) => ({ s: x.s, n: x.n, e: x.e, f: x.f }));
      if (set) { s.name = set.title; s.price = set.price; }
      if (!s.people.length) { s.open = false; s.ended = true; s.endDate = addDaysStr_(dateOf_(L), -1); }
    });
  }
  return out;
}

/** Po zmianie składu (pod blokadą): nadpłaty za opłacone miejsca, wiadomości bota. Zwraca kwotę nadpłat. */
function groupChanged_(ctx, L, following, added, out) {
  const evt = (type) => (type === 'booked'
    ? { type: type, series: false, open: false, count: 1, lessons: [discordLite_(L)], skipped: [] }
    : { type: type, following: following, count: 1, lesson: discordLite_(L) });
  const tell = (list, type) => list.forEach((x) => discordQueue_(ctx, feedKey_(studentFor_(x), x.email), x.name, evt(type)));
  tell(added, 'booked');
  tell(out.filter((x) => x.s === L.s), 'cancelled');
  const credited = creditCancelled_(out.filter((x) => x.paid));
  bumpVersion_();
  return credited;
}

/** Nauczyciel: uczestnicy, nazwa i cena od osoby istniejącej grupy. Kto zostaje, zachowuje swoją wpłatę. */
function actionGroupSave_(body) {
  const ctx = adminOnly_(body);
  const g = groupInput_(body, true, null);
  let after = null;
  let gone = [];
  const res = withLock_(() => {
    const L = getLesson_(body.id);
    if (!L || !L.people) throw goneError_();
    const following = body.scope === 'following' && !!L.seriesId;
    const list = ensurePeople_(g.people, true).people;
    const out = changeGroup_(L, following, (cur) => list.map((x) => {
      const old = cur.filter((y) => y.s === x.s)[0];
      return old ? Object.assign({}, old, { n: x.n, e: x.e, f: x.f || old.f }) : x;
    }), g);
    const M = Object.assign({}, L, { name: g.title, price: g.price === null ? undefined : g.price });
    const added = expand_(Object.assign({}, M, { people: list.filter((x) => !L.people.some((y) => y.s === x.s)) }));
    const credited = groupChanged_(ctx, M, following, added, out);
    gone = out.map((x) => x.id);
    after = () => mailGroup_(M, ctx, following, added, out, credited);
    return { ok: true, added: added.length, removed: out.filter((x) => x.s === L.s).length };
  });
  safeRun_(after);
  safeRun_(() => closePendingPays_(gone));
  return res;
}

/** Uczestnik wypisuje się z grupy (całe spotkanie odwołuje nauczyciel albo uczeń, który je założył). */
function actionLeave_(body) {
  const ctx = auth_(body);
  let after = null;
  let gone = [];
  const res = withLock_(() => {
    const L = getLesson_(body.id);
    if (!L || !L.people) throw goneError_();
    const me = ctx.email ? L.people.filter((x) => personEmail_(x) === ctx.email)[0] : null;
    if (!me) throw userError_('Nie ma Cię na liście tego spotkania.', 'FORBIDDEN');
    if (parseLocal_(L.s) < new Date()) throw userError_('To spotkanie już się odbyło lub właśnie trwa.', 'PAST');
    const following = body.scope === 'following' && !!L.seriesId;
    const out = changeGroup_(L, following, (cur) => cur.filter((x) => x.s !== me.s), null);
    const credited = groupChanged_(ctx, L, following, [], out);
    gone = out.map((x) => x.id);
    after = () => mailGroup_(L, ctx, following, [], out, credited);
    return { ok: true, left: out.length };
  });
  safeRun_(after);
  safeRun_(() => closePendingPays_(gone));
  return res;
}

function actionSendLink_(body) {
  const email = clean_(body.email, 120).toLowerCase();
  if (!isEmail_(email)) throw userError_('Podaj prawidłowy adres email.', 'EMAIL');
  const cache = CacheService.getScriptCache();
  if (cache.get('sl:' + email)) return { ok: true };
  cache.put('sl:' + email, '1', 600);
  const st = studentAnywhere_(email);
  if (st) {
    const code = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 900000 + 100000);
    props_().setProperties({
      ['tk_' + studentToken_(email)]: email,
      ['code_' + email]: JSON.stringify({ code: code, exp: Date.now() + 30 * 60000, tries: 0 })
    });
    const link = CONFIG.APP_URL + '?moje=' + studentToken_(email);
    sendMail_(email, '🔑 Kod ' + code + ' — Twój dostęp do kalendarza lekcji', 'Twój link i kod do kalendarza',
      'Cześć' + (st.name ? ' ' + firstName_(st.name) : '') + '! Otwórz kalendarz z linku poniżej — albo w aplikacji na telefonie wpisz kod.',
      [['Kod do aplikacji (ważny 30 min)', { html: '<span style="font-size:26px;letter-spacing:6px;font-weight:800;">' + code + '</span>' }]],
      [{ label: 'Otwórz moje lekcje', url: link }],
      'Link i kod dają dostęp do Twoich rezerwacji — nie przekazuj ich innym.');
  }
  return { ok: true };                                      // zawsze ta sama odpowiedź — nie zdradzamy, czy adres istnieje
}

/** Logowanie do panelu: główny nauczyciel (administrator) hasłem ze skryptu, inni — swoim. */
function actionAdminLogin_(body) {
  const given = String(body.password || '');
  const t = teacher_();
  if (teacherId_) {
    if (!t.pw) throw userError_('Hasło nie jest jeszcze ustawione — użyj linku z maila od administratora.', 'SETUP');
    checkPassword_(pwHash_(t.id, given) === t.pw);
    return { ok: true, adminToken: teacherToken_(t), teacher: t.id, name: t.name, admin: false };
  }
  const pw = props_().getProperty('ADMIN_PASSWORD');
  if (!pw) throw userError_('Hasło nauczyciela nie jest ustawione (właściwość skryptu ADMIN_PASSWORD).', 'SETUP');
  checkPassword_(given === pw);
  return { ok: true, adminToken: adminToken_(), teacher: t.id, name: t.name, admin: true };
}

/** Panel nauczyciela: godziny, w których uczniowie mogą rezerwować — osobno dla każdego dnia tygodnia. */
function actionSetAvailability_(body) {
  const ctx = auth_(body);
  if (ctx.role !== 'admin') throw userError_('Godziny dostępności może zmieniać tylko nauczyciel.', 'FORBIDDEN');
  const input = body.days && typeof body.days === 'object' ? body.days : null;
  if (!input) throw userError_('Brak godzin do zapisania.');
  const days = {};
  for (let d = 0; d < 7; d++) {
    const list = Array.isArray(input[d]) ? input[d] : [];
    if (list.length > 8) throw userError_('Za dużo przedziałów w jednym dniu (' + DAY_LONG[d] + ').');
    const ranges = list.map((r) => [String(r && r[0]), String(r && r[1])]);
    ranges.forEach((r) => {
      if (!isTimeStr_(r[0]) || !isTimeStr_(r[1])) throw userError_('Nieprawidłowa godzina (' + DAY_LONG[d] + ').');
      if (toMin_(r[0]) % CONFIG.SLOT_STEP_MIN || toMin_(r[1]) % CONFIG.SLOT_STEP_MIN) {
        throw userError_('Godziny muszą być wielokrotnością ' + CONFIG.SLOT_STEP_MIN + ' minut (' + DAY_LONG[d] + ').');
      }
      if (toMin_(r[0]) >= toMin_(r[1])) throw userError_('Początek musi być przed końcem (' + DAY_LONG[d] + ' ' + r[0] + '–' + r[1] + ').');
    });
    ranges.sort((x, y) => toMin_(x[0]) - toMin_(y[0]));
    for (let i = 1; i < ranges.length; i++) {
      if (toMin_(ranges[i][0]) < toMin_(ranges[i - 1][1])) throw userError_('Przedziały nachodzą na siebie (' + DAY_LONG[d] + ').');
    }
    days[d] = ranges;
  }
  // limity: minuty lekcji na dzień (null = bez limitu); starsza strona nie wysyła limitów — wtedy zostają dotychczasowe
  const limitsIn = body.limits && typeof body.limits === 'object' ? body.limits : (availability_().limits || {});
  const limits = {};
  for (let d = 0; d < 7; d++) {
    const v = limitsIn[d];
    if (v === null || v === undefined || v === '' || Number(v) === 0) { limits[d] = null; continue; }
    const n = Math.round(Number(v));
    if (!(n >= 5 && n <= 1440) || n % 5) throw userError_('Nieprawidłowy limit godzin (' + DAY_LONG[d] + ').');
    limits[d] = n;
  }
  props_().setProperty('AVAIL', JSON.stringify({ days: days, limits: limits, updated: new Date().toISOString() }));
  availMemo_ = null;
  bumpVersion_();
  return { ok: true, availability: days, limits: limits };
}

/** Panel nauczyciela: cena za lekcję dla ucznia (zł; null = nie ustawiona). Widzi ją tylko nauczyciel. */
function actionSetPrice_(body) {
  const ctx = auth_(body);
  if (ctx.role !== 'admin') throw userError_('Ceny może zmieniać tylko nauczyciel.', 'FORBIDDEN');
  const email = clean_(body.email, 120).toLowerCase();
  const v = body.price;
  let price = null;
  if (v !== null && v !== undefined && v !== '') {
    price = Math.round(Number(v) * 100) / 100;
    if (!(price >= 0 && price <= 100000)) throw userError_('Nieprawidłowa cena.', 'PRICE');
  }
  return withLock_(() => {
    const cur = getStudent_(email);
    if (!cur) throw userError_('Nie znaleziono ucznia.', 'NOT_FOUND');
    if (price === null) delete cur.price; else cur.price = price;
    saveStudentRec_(cur);
    return { ok: true, email: email, price: price };
  });
}

/** Panel nauczyciela: nick ucznia na Discordzie (bot T-Olimpians wysyła mu przypomnienia na jego kanał). */
function actionSetDiscord_(body) {
  const ctx = auth_(body);
  if (ctx.role !== 'admin') throw userError_('Nick na Discordzie może zmieniać tylko nauczyciel.', 'FORBIDDEN');
  const email = clean_(body.email, 120).toLowerCase();
  const discord = clean_(body.discord, 64).replace(/^@+/, '').trim();
  return withLock_(() => {
    const cur = getStudent_(email);
    if (!cur) throw userError_('Nie znaleziono ucznia.', 'NOT_FOUND');
    if (discord) cur.discord = discord; else delete cur.discord;
    saveStudentRec_(cur);
    return { ok: true, email: email, discord: discord };
  });
}

/* ─── płatności za lekcje ───
   Dane do przelewu widzi każdy, kto kliknie lekcję w kalendarzu. Kwotę (cena ucznia z panelu) i płatność kartą
   dostaje tylko uczeń z tej lekcji (zalogowany) i nauczyciel, który ją prowadzi: seesPrice_. Inaczej każdy, także
   inny nauczyciel, mógłby z cen i liczby lekcji policzyć cudze zarobki.
   Przelew: numer konta + tytuł („Lekcja Jan Kowalski 24.10.2026 17:00”) + kod QR dla aplikacji banku;
   nauczyciel oznacza lekcję jako opłaconą po zaksięgowaniu.
   Karta / BLIK / Google Pay: strona płatności Stripe (Checkout). Dane karty nie trafiają do kalendarza,
   a Stripe sam wypłaca pieniądze na konto bankowe podane w jego ustawieniach. Lekcja oznacza się jako
   opłacona sama: zaraz po powrocie ze Stripe, a gdy ktoś nie wrócił na stronę — przy najbliższym
   odświeżeniu kalendarza (najwyżej raz na minutę), z wyzwalacza co 10 min i przy codziennych porządkach.
   Otwarte płatności są we właściwości PAY_PENDING (lekcja → sesja Stripe): drugi „Zapłać” za tę samą
   lekcję (np. rodzic i uczeń naraz) trafia na tę samą stronę płatności, więc nie da się zapłacić dwa razy. */

const PAY_PENDING_KEY = 'PAY_PENDING';       // { idLekcji: { sid, t } } — otwarte strony płatności Stripe
const PAY_SEEN_KEY = 'PAY_SEEN';             // końcówki id sesji już zapisanych (żeby nic nie poszło dwa razy)
const PAY_SESSION_MIN = 60;                  // tyle minut ważna jest strona płatności (Stripe pozwala 30 min – 24 h)
const PAY_PROCESSING_MSG = 'Płatność za tę lekcję jest w toku — lekcja oznaczy się jako opłacona, gdy bank ją potwierdzi.';

function actionPayInfo_(body) {
  const ctx = auth_(body);
  let m = payLesson_(body.id);
  if (!m) throw goneError_();
  let pending = '';
  if (!m.paid && stripeKey_() && pendingPays_()[m.id]) {               // ktoś zaczął płacić kartą — co na to Stripe?
    const st = checkPendingPays_(m.id)[m.id];
    if (st && st.state === 'paid' && st.lesson) m = st.lesson;
    else if (st && st.state === 'processing') pending = 'processing';
  }
  const sees = seesPrice_(m, ctx);
  const price = sees ? priceFor_(m) : null;
  const name = payerName_(m, ctx);
  return {
    ok: true, id: m.id, s: m.s, e: m.e, duration: m.duration, name: name,
    title: payTitle_(name, m), price: price, hidden: !sees, paid: !!m.paid, pending: pending, free: isFree_(m),
    account: CONFIG.PAY_ACCOUNT, recipient: CONFIG.PAY_RECIPIENT,
    card: cardOn_() && price !== null && price >= 2, off: payMode_() === 'off'
  };
}

function actionPayCard_(body) {
  const ctx = auth_(body);
  if (!cardOn_()) throw userError_('Płatność kartą nie jest włączona — zapłać przelewem.', 'NO_CARD');
  const m = payLesson_(body.id);
  if (!m) throw goneError_();
  if (isFree_(m)) throw userError_('To spotkanie jest darmowe — nie trzeba za nie płacić.', 'FREE');
  if (m.paid) throw userError_('Ta lekcja jest już opłacona.', 'PAID');
  // strona Stripe pokazuje kwotę, więc link do niej też jest tylko dla ucznia i nauczyciela
  if (!seesPrice_(m, ctx)) throw userError_('Kartą zapłaci tylko uczeń z tej lekcji, po zalogowaniu w „Moje lekcje”. Możesz też zapłacić przelewem.', 'FORBIDDEN');
  const price = priceFor_(m);
  if (price === null || price < 2) throw userError_('Nauczyciel nie ustawił jeszcze ceny tej lekcji.', 'NO_PRICE');
  const amount = Math.round(price * 100);

  // Ta lekcja ma już otwartą płatność (np. rodzic i uczeń klikają naraz) → ta sama strona Stripe.
  const prev = pendingPays_()[m.id] ? checkPendingPays_(m.id)[m.id] : null;
  if (prev && prev.state === 'paid') throw userError_('Ta lekcja jest już opłacona.', 'PAID');
  if (prev && prev.state === 'processing') throw userError_(PAY_PROCESSING_MSG, 'PENDING');
  if (prev && prev.state === 'open') {
    if (prev.amount === amount && prev.exp - Date.now() > 10 * 60000) return { ok: true, url: prev.url };
    expireSession_(prev.sid);                                          // zmieniła się cena albo strona zaraz wygaśnie
  }

  const back = weekUrl_(dateOf_(m));
  const when = dateOf_(m) + ' ' + m.s.slice(11, 16);
  const session = stripe_('post', 'checkout/sessions', {
    mode: 'payment',
    locale: 'pl',
    submit_type: 'pay',
    expires_at: Math.floor(Date.now() / 1000) + PAY_SESSION_MIN * 60,
    'line_items[0][quantity]': 1,
    'line_items[0][price_data][currency]': 'pln',                     // w złotówkach Stripe pokazuje też BLIK
    'line_items[0][price_data][unit_amount]': amount,
    'line_items[0][price_data][product_data][name]': payTitle_(payerName_(m, ctx), m),
    'line_items[0][price_data][product_data][description]': CONFIG.BRAND + ' · lekcja ' + m.duration + ' min',
    'payment_intent_data[description]': payTitle_(m.name, m),          // pełne imię widzi tylko nauczyciel w panelu Stripe
    'payment_intent_data[metadata][lessonId]': m.id,
    'payment_intent_data[metadata][uczen]': m.name,
    'payment_intent_data[metadata][termin]': when,
    'metadata[lessonId]': m.id,
    'metadata[teacher]': teacher_().id,
    'metadata[uczen]': m.name,
    'metadata[termin]': when,
    client_reference_id: m.id,
    success_url: back + '&platnosc={CHECKOUT_SESSION_ID}',
    cancel_url: back
  });
  withLock_(() => {
    const map = pendingPays_();
    map[m.id] = { sid: session.id, t: Date.now() };
    savePendingPays_(map);
  });
  return { ok: true, url: session.url };
}

/** Powrót ze Stripe: sprawdzamy płatność u operatora (nie ufamy stronie) i oznaczamy lekcję. */
function actionPayConfirm_(body) {
  const sid = String(body.session || '');
  if (!/^cs_[A-Za-z0-9_]{8,200}$/.test(sid)) throw userError_('Nieprawidłowy identyfikator płatności.');
  const s = stripe_('get', 'checkout/sessions/' + sid);
  const paid = s.payment_status === 'paid';
  let m = null;
  if (paid) {
    m = withLock_(() => {
      const r = recordCardPayment_(s);
      const map = pendingPays_();
      const id = s.metadata && s.metadata.lessonId;
      if (id && map[id] && map[id].sid === s.id) { delete map[id]; savePendingPays_(map); }
      return r;
    });
  }
  return {
    ok: true, paid: paid, status: s.status,
    lesson: m ? { id: m.id, s: m.s, e: m.e, duration: m.duration } : null,
    amount: typeof s.amount_total === 'number' ? s.amount_total / 100 : null
  };
}

/** Panel nauczyciela: ręczne oznaczenie lekcji jako opłaconej (przelew, gotówka) albo cofnięcie. */
function actionSetPaid_(body) {
  const ctx = auth_(body);
  if (ctx.role !== 'admin') throw userError_('Status płatności może zmieniać tylko nauczyciel.', 'FORBIDDEN');
  return withLock_(() => {
    const it = lessonEvent_(splitRef_(body.id).id);
    if (!it || !payOf_(it, body.id)) throw goneError_();
    patchPaid_(it, body.paid ? 'manual' : '', undefined, body.id);     // tolPaidRef zostaje — Stripe nie cofnie Twojej decyzji
    return { ok: true, id: body.id, paid: !!body.paid };
  });
}

function priceFor_(m) { return lessonAmount_(m, studentFor_(m)); }
/** Kto widzi kwotę za lekcję: nauczyciel, który prowadzi ten kalendarz (i administrator), oraz uczeń z tej lekcji.
    m = lekcja jednej osoby (grupa po expand_), więc uczestnik nie widzi kwot pozostałych. */
function seesPrice_(m, ctx) { return ctx.role === 'admin' || !!(ctx.email && m.email && ctx.email === m.email); }

/** Kwota za lekcję: cena ucznia dotyczy lekcji o jego długości (pole length), więc lekcja krótsza
    albo dłuższa w kalendarzu kosztuje proporcjonalnie. Bez długości — ta sama cena za każdą lekcję. */
function lessonAmount_(m, st) {
  if (isFree_(m)) return 0;                                            // darmowe spotkanie poznawcze
  if (m && typeof m.price === 'number') return m.price;                // grupa: cena od osoby
  if (!st || typeof st.price !== 'number') return null;
  const len = Number(st.length) || 0;
  const dur = Number(m && m.duration) || 0;
  if (!len || !dur || dur === len) return st.price;
  return Math.round(st.price * dur / len * 100) / 100;
}

/** W tytule przelewu imię takie, jakie oglądający widzi w kalendarzu (inni widzą np. „Jan K.”). */
function payerName_(m, ctx) {
  if (ctx.role === 'admin' || (ctx.email && ctx.email === m.email)) return m.name;
  const n = publicName_(m.name);
  return n === 'Zajęte' ? '' : n;
}

/** „Lekcja Jan Kowalski 24.10.2026 17:00” — tytuł przelewu i opis płatności w Stripe. */
function payTitle_(name, m) {
  const p = ymd_(dateOf_(m));
  return 'Lekcja ' + (name ? name + ' ' : '') + pad_(p[2]) + '.' + pad_(p[1]) + '.' + p[0] + ' ' + m.s.slice(11, 16);
}

function lessonEvent_(id) {
  if (!id || typeof id !== 'string' || id.charAt(0) === 'x') return null;
  try {
    const it = Calendar.Events.get(CONFIG.CALENDAR_ID, id);
    const m = modelOf_(it);
    return m && m.kind === 'lesson' ? it : null;
  } catch (e) {
    return null;
  }
}

/** Jak lessonEvent_, ale błąd Kalendarza Google (np. chwilowy) rzuca wyjątek, zamiast udawać, że lekcji nie ma. */
function lessonEventStrict_(id) {
  if (!id || typeof id !== 'string' || id.charAt(0) === 'x') return null;
  let it;
  try {
    it = Calendar.Events.get(CONFIG.CALENDAR_ID, id);
  } catch (e) {
    if (/not ?found|deleted|\b40[04]\b|\b410\b/i.test(String(e && e.message))) return null;
    throw e;
  }
  const m = modelOf_(it);
  return m && m.kind === 'lesson' ? it : null;
}

/** Wpłata zapisana w wydarzeniu: { paid, ref (sesja Stripe) }; w grupie — uczestnika z lessonRef (null, gdy go nie ma). */
function payOf_(it, lessonRef) {
  const p = it.extendedProperties.private;
  if (p.tolType !== 'group') return { paid: p.tolPaid || '', ref: p.tolPaidRef || '' };
  const key = splitRef_(lessonRef).key;
  return peopleOf_(p).filter((x) => studentKey_('id:' + x.s) === key)[0] || null;
}

/** how: 'card' | 'manual' | '' (nieopłacona). Zapisujemy w ukrytych polach wydarzenia — przesunięcie lekcji ich nie gubi.
    ref (id sesji Stripe) podajemy tylko przy płatności kartą; bez niego zostaje poprzedni.
    lessonRef wskazuje uczestnika, gdy to spotkanie grupowe. */
function patchPaid_(it, how, ref, lessonRef) {
  const p = it.extendedProperties.private;
  const at = how ? new Date().toISOString() : '';                                 // kiedy zapisano wpłatę (statystyki panelu)
  let add;
  if (p.tolType === 'group') {
    const key = splitRef_(lessonRef).key;
    const people = peopleOf_(p);
    people.filter((x) => studentKey_('id:' + x.s) === key).forEach((x) => {
      x.paid = how;
      x.paidAt = at;
      if (ref !== undefined) x.ref = ref;
    });
    add = peopleProps_(people);
  } else {
    add = { tolPaid: how, tolPaidAt: at };
    if (ref !== undefined) add.tolPaidRef = ref;
  }
  const priv = Object.assign({}, p, add);
  const m = modelOf_(journalUp_(Calendar.Events.patch({ extendedProperties: { private: priv } }, CONFIG.CALENDAR_ID, it.id, { sendUpdates: 'none' })));
  bumpVersion_();
  return oneOf_(m, lessonRef);
}

/** Zapisuje opłaconą sesję Stripe w lekcji — raz na sesję, choćby sprawdzało ją kilka miejsc naraz.
    Wywołuj pod blokadą. Zwraca model lekcji (null, gdy lekcji już nie ma). */
function recordCardPayment_(s) {
  const owner = (s.metadata && s.metadata.teacher) || CONFIG.MAIN_TEACHER.id;      // czyja to lekcja (starsze sesje: główny nauczyciel)
  if (owner !== teacher_().id && teacherById_(owner)) return withTeacher_(owner, () => recordCardPayment_(s));
  const lref = s.metadata && s.metadata.lessonId;                      // w grupie: „<wydarzenie>--<uczestnik>”
  const it = lessonEventStrict_(splitRef_(lref).id);
  const m0 = it ? oneOf_(modelOf_(it), lref) : null;
  if (paySeen_(s.id)) return m0;                                       // już zapisane wcześniej
  const p = m0 ? payOf_(it, lref) : { paid: '', ref: '' };
  let m = m0;
  if (m0 && !p.paid && p.ref !== s.id) {
    m = patchPaid_(it, 'card', s.id, lref);
    safeRun_(() => mailPaid_(m, s));
  } else if (!m0 || p.ref !== s.id) {                                  // lekcję odwołano albo opłacono inaczej → do rozliczenia
    safeRun_(() => mailExtraPayment_(s, m0));
  }
  markPaySeen_(s.id);
  return m;
}

/** Codziennie: płatności z ostatnich 3 dni, których nie złapało nic wcześniej (np. Przelewy24 potwierdzone po czasie). */
function syncCardPayments_() {
  if (!stripeKey_()) return;
  const list = stripe_('get', 'checkout/sessions', {
    limit: 100, status: 'complete', 'created[gte]': Math.floor(Date.now() / 1000) - 3 * 86400
  });
  (list.data || []).forEach((s) => {
    if (s.payment_status === 'paid' && s.metadata && s.metadata.lessonId && !paySeen_(s.id)) {
      try { withLock_(() => recordCardPayment_(s)); } catch (e) { console.error(e); }
    }
  });
}

/* ─── otwarte płatności (PAY_PENDING) ─── */

function pendingPays_() {
  try { return JSON.parse(props_().getProperty(PAY_PENDING_KEY) || '{}') || {}; } catch (e) { return {}; }
}

function savePendingPays_(map) {
  const ids = Object.keys(map).sort((a, b) => map[b].t - map[a].t).slice(0, 60);   // ~120 B na wpis, limit właściwości 9 KB
  if (!ids.length) {
    if (props_().getProperty(PAY_PENDING_KEY) !== null) props_().deleteProperty(PAY_PENDING_KEY);
    return;
  }
  const out = {};
  ids.forEach((id) => { out[id] = map[id]; });
  props_().setProperty(PAY_PENDING_KEY, JSON.stringify(out));
}

/** Sprawdza u Stripe otwarte płatności (wszystkie albo jednej lekcji), zapisuje opłacone, zapomina zamknięte.
    Zwraca { idLekcji: { state: 'paid' | 'open' | 'processing' | 'closed', … } }. Nie wołaj pod blokadą. */
function checkPendingPays_(onlyId) {
  const map = pendingPays_();
  const ids = Object.keys(map).filter((id) => !onlyId || id === onlyId);
  if (!ids.length) return {};
  const got = stripeGetAll_(ids.map((id) => 'checkout/sessions/' + map[id].sid));   // równolegle, bez blokady
  return withLock_(() => {
    const cur = pendingPays_();
    const out = {};
    let dirty = false;
    ids.forEach((id, i) => {
      const s = got[i];
      const e = map[id];
      if (!s) return;                                                  // Stripe nie odpowiedział — spróbujemy później
      let st;
      try {
        if (s.missing) st = { state: 'closed' };                       // np. sesja testowa po zmianie klucza na produkcyjny
        else if (s.payment_status === 'paid') st = { state: 'paid', lesson: recordCardPayment_(s) };
        else if (s.status === 'open') st = { state: 'open', sid: s.id, url: s.url, amount: s.amount_total, exp: (s.expires_at || 0) * 1000 };
        else if (s.status === 'complete' && Date.now() - e.t < 3 * 86400000) st = { state: 'processing' };   // np. Przelewy24
        else st = { state: 'closed' };                                 // wygasła albo płatność się nie udała
      } catch (err) {
        console.error(err);
        return;
      }
      out[id] = st;
      if ((st.state === 'paid' || st.state === 'closed') && cur[id] && cur[id].sid === e.sid) {
        delete cur[id];
        dirty = true;
      }
    });
    if (dirty) savePendingPays_(cur);
    return out;
  });
}

/** Przy odświeżeniu kalendarza: najwyżej raz na minutę sprawdź otwarte płatności (jeśli jakieś są). */
function maybePaySync_() {
  if (!props_().getProperty(PAY_PENDING_KEY) || !stripeKey_()) return;
  const cache = CacheService.getScriptCache();
  if (cache.get('paysync')) return;
  cache.put('paysync', '1', 60);
  try { checkPendingPays_(); } catch (e) { console.error(e); }
}

/** Wyzwalacz co 10 min (ustawia go setup, gdy Stripe jest włączony): płatności, po których nikt nie wrócił na stronę. */
function paymentsTick() {
  if (!props_().getProperty(PAY_PENDING_KEY) || !stripeKey_()) return;
  checkPendingPays_();
}

/** Odwołane lekcje: zamknij ich otwarte strony płatności, żeby nikt nie zapłacił za odwołaną lekcję. */
function closePendingPays_(ids) {
  if (!stripeKey_()) return;
  const map = pendingPays_();
  const closed = ids.filter((id) => map[id] && expireSession_(map[id].sid));
  if (!closed.length) return;                     // niezamknięte (np. już opłacone) rozliczy checkPendingPays_
  withLock_(() => {
    const cur = pendingPays_();
    closed.forEach((id) => { if (cur[id] && cur[id].sid === map[id].sid) delete cur[id]; });
    savePendingPays_(cur);
  });
}

function expireSession_(sid) {
  try {
    stripe_('post', 'checkout/sessions/' + sid + '/expire');
    return true;
  } catch (e) {
    return false;                                 // już zakończona (opłacona albo wygasła)
  }
}

function paySeen_(sid) {
  return (props_().getProperty(PAY_SEEN_KEY) || '').split(',').indexOf(String(sid).slice(-24)) >= 0;
}
function markPaySeen_(sid) {
  const list = (props_().getProperty(PAY_SEEN_KEY) || '').split(',').filter(Boolean);
  const k = String(sid).slice(-24);
  if (list.indexOf(k) >= 0) return;
  list.push(k);
  props_().setProperty(PAY_SEEN_KEY, list.slice(-150).join(','));
}

/* ─── Stripe API ─── */

function stripeKey_() { return props_().getProperty('STRIPE_SECRET_KEY') || ''; }

function stripe_(method, path, params) {
  const key = stripeKey_();
  if (!key) throw userError_('Płatność kartą nie jest jeszcze włączona — zapłać przelewem.', 'NO_CARD');
  const qs = Object.keys(params || {}).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&');
  const opts = { method: method, headers: { Authorization: 'Bearer ' + key }, muteHttpExceptions: true };
  let url = 'https://api.stripe.com/v1/' + path;
  if (method === 'get') { if (qs) url += '?' + qs; } else { opts.contentType = 'application/x-www-form-urlencoded'; opts.payload = qs; }
  const res = UrlFetchApp.fetch(url, opts);
  let json = {};
  try { json = JSON.parse(res.getContentText() || '{}'); } catch (e) { /* zostaje pusty */ }
  if (res.getResponseCode() >= 300) {
    console.error('Stripe ' + path + ': ' + res.getContentText());
    throw userError_('Operator płatności odrzucił zapytanie' + (json.error && json.error.message ? ': ' + json.error.message : '.'), 'STRIPE');
  }
  return json;
}

/** Kilka zapytań GET naraz. Element: obiekt Stripe, { missing: true } (404) albo null (błąd — spróbuj później). */
function stripeGetAll_(paths) {
  const key = stripeKey_();
  if (!key || !paths.length) return paths.map(() => null);
  let res;
  try {
    res = UrlFetchApp.fetchAll(paths.map((p) => ({
      url: 'https://api.stripe.com/v1/' + p, method: 'get', headers: { Authorization: 'Bearer ' + key }, muteHttpExceptions: true
    })));
  } catch (e) {
    console.error(e);
    return paths.map(() => null);
  }
  return res.map((r, i) => {
    const code = r.getResponseCode();
    if (code === 404) return { missing: true };
    if (code >= 300) { console.error('Stripe ' + paths[i] + ': ' + r.getContentText()); return null; }
    try { return JSON.parse(r.getContentText()); } catch (e) { return null; }
  });
}

/** Uruchom z edytora po dodaniu STRIPE_SECRET_KEY (robi to też setup): sprawdza klucz i stan konta Stripe. */
function stripeStatus() {
  const key = stripeKey_();
  if (!key) {
    Logger.log('Płatności kartą wyłączone — dodaj właściwość skryptu STRIPE_SECRET_KEY (instrukcja: INSTRUKCJA.md, krok 3a).');
    return;
  }
  const a = stripe_('get', 'account');
  const caps = a.capabilities || {};
  const name = (a.settings && a.settings.dashboard && a.settings.dashboard.display_name) || (a.business_profile && a.business_profile.name) || a.id;
  Logger.log('Stripe: klucz ' + (/_live_/.test(key) ? 'PRODUKCYJNY — prawdziwe płatności' : 'TESTOWY — płatności na niby (karta 4242 4242 4242 4242)') + ', konto „' + name + '”.');
  Logger.log('Przyjmowanie płatności: ' + (a.charges_enabled ? 'tak' : 'NIE') + ' · wypłaty na konto bankowe: ' + (a.payouts_enabled ? 'tak' : 'NIE'));
  Logger.log('Karty i Google Pay: ' + (caps.card_payments || 'brak') + ' · BLIK: ' + (caps.blik_payments || 'brak — włącz w Settings → Payment methods'));
  const due = (a.requirements && a.requirements.currently_due) || [];
  if (due.length) Logger.log('Stripe czeka jeszcze na dane: ' + due.join(', ') + ' — dokończ je w panelu Stripe.');
}

/* ─── maile o płatnościach ─── */

function fmtPln_(grosze) { return (Number(grosze || 0) / 100).toFixed(2).replace('.', ',') + ' zł'; }

function mailPaid_(m, s) {
  const amount = fmtPln_(s.amount_total);
  const when = whenOf_(m);
  const rows = [['Uczeń', m.name], ['Lekcja', when], ['Kwota', amount], ['Metoda', 'karta / BLIK / Google Pay (Stripe)']];
  if (s.customer_details && s.customer_details.email) rows.push(['Płacący', s.customer_details.email]);
  if (teacherId_) {                                                    // pieniądze są na koncie administratora — nauczyciel dostaje samą informację
    rows.unshift(['Nauczyciel', teacher_().name]);
    sendMail_(teacher_().email, '💳 Opłacona lekcja: ' + m.name + ' — ' + when, 'Lekcja opłacona',
      'Ktoś zapłacił za lekcję przez stronę. Lekcja jest już oznaczona w kalendarzu jako opłacona.', rows.slice(1), [weekCta_(dateOf_(m))]);
  }
  sendMail_(ownerMail_(), '💳 Opłacona lekcja: ' + m.name + ' — ' + when, 'Lekcja opłacona',
    'Ktoś zapłacił za lekcję przez stronę. Lekcja jest już oznaczona w kalendarzu jako opłacona.', rows, [weekCta_(dateOf_(m))],
    'Stripe przeleje te pieniądze (minus prowizja) na Twoje konto z najbliższą wypłatą. Szczegóły: panel Stripe → Płatności.');
  pushTeacher_({ role: 'public' }, { c: 'platnosc', title: '💳 Opłacona lekcja: ' + m.name, body: when + ' · ' + amount, url: weekUrl_(dateOf_(m)), tag: 'paid-' + m.id });
}

/** Płatność kartą, której nie ma już do czego przypisać: lekcję odwołano albo była już opłacona. */
function mailExtraPayment_(s, m) {
  const md = s.metadata || {};
  const who = m ? m.name : (md.uczen || '—');
  const when = m ? whenOf_(m) : (md.termin || '—');
  const amount = fmtPln_(s.amount_total);
  const rows = [['Uczeń', who], ['Lekcja', when], ['Kwota', amount],
    ['Powód', m ? 'lekcja była już opłacona — to druga płatność za nią' : 'lekcji nie ma już w kalendarzu (odwołana)']];
  if (s.customer_details && s.customer_details.email) rows.push(['Płacący', s.customer_details.email]);
  if (teacherId_) rows.unshift(['Nauczyciel', teacher_().name]);
  sendMail_(ownerMail_(), '⚠️ Płatność do rozliczenia: ' + who + ' — ' + when, 'Płatność do rozliczenia',
    'Ktoś zapłacił kartą / BLIK-iem za lekcję, której nie da się już opłacić. Zwróć pieniądze w panelu Stripe ' +
    '(Płatności → ta płatność → Zwróć) albo zalicz je na inną lekcję i oznacz ją w kalendarzu jako opłaconą.',
    rows, m ? [weekCta_(dateOf_(m))] : []);
  pushTeacher_({ role: 'public' }, { c: 'platnosc', title: '⚠️ Płatność do rozliczenia: ' + who, body: when + ' · ' + amount, url: CONFIG.APP_URL, tag: 'payx-' + String(s.id).slice(-12) });
}

/** Zgodność ze starą wersją strony: zajęte pełne godziny w tygodniu. */
function legacyBusyWeek_(start) {
  if (!isDateStr_(start)) start = mondayOf_(todayStr_());
  const models = rangeModels_(start, addDaysStr_(start, 7));
  const h0 = Math.floor(toMin_(CONFIG.DAY_START) / 60);
  const h1 = Math.ceil(toMin_(CONFIG.DAY_END) / 60);
  const days = {};
  for (let i = 0; i < 7; i++) {
    const d = addDaysStr_(start, i);
    const busy = [];
    for (let h = h0; h < h1; h++) {
      const a = toDate_(d, pad_(h) + ':00');
      const b = new Date(a.getTime() + 3600000);
      const taken = models.some((m) => { const r = blockRange_(m); return r && r.start < b && a < r.end; });
      if (taken || !fitsAvailability_(d, pad_(h) + ':00', 60)) busy.push(pad_(h) + ':00');
    }
    days[d] = busy;
  }
  return { ok: true, days: days };
}

/* ═══════════════════════════════════════════════════════════════════════
   NAUCZYCIELE
   ═══════════════════════════════════════════════════════════════════════
   Każdy nauczyciel ma własny Kalendarz Google (na koncie skryptu), własnych uczniów, godziny, limity, ceny
   i rozliczenia. Główny nauczyciel (CONFIG.MAIN_TEACHER) jest też administratorem: loguje się hasłem
   ADMIN_PASSWORD, używa głównego kalendarza konta i nie da się go usunąć ani ukryć.

   Strona podaje nauczyciela w polu teacher każdego zapytania. doPost ustawia go na czas całego wykonania
   (useTeacher_), a reszta kodu nie musi o nim wiedzieć:
   - CONFIG.CALENDAR_ID, PAY_ACCOUNT i PAY_RECIPIENT są wartościami wybranego nauczyciela,
   - props_() sam dopisuje prefiks „T~<id>~” do kluczy z TENANT_KEYS (główny nauczyciel ma klucze bez prefiksu,
     czyli te same co przed dodaniem nauczycieli),
   - version_() ma w sobie nauczyciela, więc pamięć podręczna się nie miesza,
   - dziennik ostatnich zmian zapisuje, czyja to zmiana.

   Nauczyciel to właściwość tch_<id>: { name, about, email, cal, state, pw, inv, pay, shared, created }.
   state: 'on' (uczniowie mogą się zapisywać) | 'off' (ukryty: bez nowych zapisów) | 'gone' (usunięty, dane zostają, aż admin usunie go na stałe).
   Hasło ustawia sam nauczyciel z jednorazowego linku (inv). Do logowania służy skrót (pw), a czytelna kopia dla administratora
   leży osobno, we właściwości tpw_<id>: { text, at } — nie ma jej w rekordzie nauczyciela, więc żadna inna akcja jej nie odda. */

const TENANT_KEYS = /^(stu_|series_|AVAIL$|LEDGER_FROM$)/;
const TENANT = 'T~';
const INVITE_DAYS = 7;
let teacherId_ = '';                   // '' = główny nauczyciel
let tchMemo_ = null;

function nsPrefix_() { return teacherId_ ? TENANT + teacherId_ + '~' : ''; }
function nsKey_(k) { return teacherId_ && TENANT_KEYS.test(k) ? nsPrefix_() + k : k; }
/** Właściwości widziane przez wybranego nauczyciela: wspólne + jego własne (bez prefiksu). */
function nsView_(all) {
  const pre = nsPrefix_();
  const out = {};
  Object.keys(all).forEach((k) => {
    if (k.indexOf(TENANT) === 0) { if (pre && k.indexOf(pre) === 0) out[k.slice(pre.length)] = all[k]; }
    else if (!pre || !TENANT_KEYS.test(k)) out[k] = all[k];
  });
  return out;
}

function useTeacher_(id) {
  teacherId_ = !id || id === CONFIG.MAIN_TEACHER.id ? '' : id;
  availMemo_ = null;
  stuMemo_ = null;
}
function withTeacher_(id, fn) {
  const prev = teacherId_;
  useTeacher_(id);
  try { return fn(); } finally { useTeacher_(prev); }
}

/** Wszyscy nauczyciele (także usunięci), główny zawsze pierwszy, reszta wg imienia. */
function teachers_() {
  if (tchMemo_) return tchMemo_;
  const all = props_().getProperties();
  const main = { id: CONFIG.MAIN_TEACHER.id, name: CONFIG.MAIN_TEACHER.name, about: '', email: '', cal: CONFIG.MAIN_CALENDAR_ID, state: 'on', main: true };
  const rest = [];
  Object.keys(all).forEach((k) => {
    if (k.indexOf('tch_') !== 0) return;
    let r = null;
    try { r = JSON.parse(all[k]); } catch (e) { r = null; }
    if (!r || typeof r !== 'object') return;
    const id = k.slice(4);
    if (id === main.id) { if (r.name) main.name = r.name; main.about = r.about || ''; return; }   // głównego nie da się ukryć ani przepiąć
    if (r.cal) rest.push(Object.assign({}, r, { id: id }));
  });
  rest.sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  tchMemo_ = [main].concat(rest);
  return tchMemo_;
}
function teacherById_(id) { return teachers_().filter((t) => t.id === id)[0] || null; }
/** Nauczyciel, którego dotyczy bieżące zapytanie. */
function teacher_() { return (teacherId_ && teacherById_(teacherId_)) || teachers_()[0]; }
function liveTeachers_() { return teachers_().filter((t) => t.state !== 'gone'); }
function manyTeachers_() { return teachers_().filter((t) => t.state === 'on').length > 1; }
/** Wykonuje fn po kolei dla każdego nauczyciela (bez usuniętych) i zbiera wyniki. */
function eachTeacher_(fn) { return liveTeachers_().map((t) => withTeacher_(t.id, () => fn(t))); }

function saveTeacher_(t) {
  const out = {};
  ['name', 'about', 'email', 'cal', 'state', 'pw', 'inv', 'pay', 'shared', 'created'].forEach((k) => { if (t[k]) out[k] = t[k]; });
  props_().setProperty('tch_' + t.id, JSON.stringify(out));
  tchMemo_ = null;
}

/** Nauczyciel z zapytania strony. Bez pola teacher: zalogowany nauczyciel → on sam, wszyscy inni → główny. */
function teacherFor_(body) {
  const id = typeof body.teacher === 'string' ? body.teacher : '';
  if (!id) return (body.adminToken && staffOf_(body.adminToken)) || '';
  const t = teacherById_(id);
  if (!t || t.state === 'gone') throw userError_('Nie ma już tego nauczyciela — wybierz innego.', 'TEACHER');
  return t.id;
}

/** Kto się zalogował: '' = administrator (główny nauczyciel), id = nauczyciel, null = nieprawidłowy token. */
function staffOf_(token) {
  if (!token) return null;
  const at = adminToken_();
  if (at && token === at) return '';
  const t = liveTeachers_().filter((x) => x.pw && teacherToken_(x) === token)[0];
  return t ? t.id : null;
}
function teacherToken_(t) { return 't' + hmac_('teacher|' + t.id + '|' + t.pw, 32); }
function pwHash_(id, password) { return hmac_('tpw|' + id + '|' + password, 43); }
function staffView_(ctx) {
  if (ctx.staff === null) return null;
  const t = teacherById_(ctx.staff || CONFIG.MAIN_TEACHER.id);
  return { id: t.id, name: t.name, admin: ctx.owner };
}

function ownerOnly_(body) {
  const ctx = auth_(body);
  if (ctx.owner) return ctx;
  if (ctx.staff !== null) throw userError_('To konto nauczyciela — panel admina jest tylko dla administratora.', 'NOT_ADMIN');
  throw userError_('Zaloguj się do panelu admina.', 'AUTH');
}

/** Lista do wyboru nauczyciela (dla każdego). hours = czy ma ustawione jakiekolwiek godziny. */
function publicTeachers_() {
  return teachers_().filter((t) => t.state === 'on').map((t) => ({ id: t.id, name: t.name, about: t.about || '', hours: withTeacher_(t.id, hasHours_) }));
}
function hasHours_() {
  const days = availability_().days;
  return Object.keys(days).some((d) => days[d] && days[d].length > 0);
}
function actionTeachers_() { return { ok: true, teachers: publicTeachers_() }; }

/** Uczeń o tym emailu u bieżącego nauczyciela, a jak go nie ma — u dowolnego (jeden email = jedno konto ucznia). */
function studentAnywhere_(email) {
  if (!email) return null;
  const here = getStudent_(email);
  if (here) return here;
  const all = teachers_();
  for (let i = 0; i < all.length; i++) {
    const st = withTeacher_(all[i].id, () => getStudent_(email));
    if (st) return st;
  }
  return null;
}

/** Dopisek do linków w mailach i powiadomieniach: kalendarz właściwego nauczyciela. */
function teacherQuery_() { return teacherId_ || manyTeachers_() ? '&nauczyciel=' + teacher_().id : ''; }
function panelUrl_(id) { return CONFIG.APP_URL.replace(/[^/]*$/, 'panel.html') + '?nauczyciel=' + id; }

/** Dokąd idą pieniądze: 'main' (konto administratora: przelew i Stripe) | 'own' (konto nauczyciela, tylko przelew) | 'off'. */
function payMode_() { return teacherId_ ? (teacher_().pay || {}).mode || 'main' : 'main'; }
function cardOn_() { return payMode_() === 'main' && !!stripeKey_(); }

/* ─── panel admina (admin.html) ─── */

function teacherView_(t) {
  return {
    id: t.id, name: t.name, about: t.about || '', email: t.email || '', state: t.state || 'on', main: !!t.main,
    hasPassword: !!t.main || !!t.pw, invited: !!(t.inv && t.inv.exp > Date.now()), shared: !!t.shared,
    pay: t.main ? { mode: 'main' } : Object.assign({ mode: 'main', account: '', recipient: '' }, t.pay || {}), created: t.created || ''
  };
}

/** Nauczyciele ze statystykami i najbliższe lekcje wszystkich (4 tygodnie naprzód). */
function actionAdminPanel_(body) {
  ownerOnly_(body);
  const today = todayStr_();
  const now = localIso_(new Date());
  const month = today.slice(0, 7);
  const week = mondayOf_(today);
  const from = month + '-01' < week ? month + '-01' : week;
  const to = addDaysStr_(today, 28);
  const upcoming = [];
  const list = teachers_().map((t) => withTeacher_(t.id, () => {
    const v = teacherView_(t);
    if (t.state === 'gone') return v;
    v.students = Object.keys(stuIndex_().byId).length;
    v.hours = hasHours_();
    v.week = { count: 0, min: 0 };
    v.month = { count: 0, min: 0, sum: 0, paid: 0 };
    let models = [];
    try { models = lessonModels_(from, to); } catch (e) { console.error(e); v.error = 'Nie udało się odczytać Kalendarza Google tego nauczyciela.'; }
    models.forEach((m) => {
      const d = dateOf_(m);
      if (d >= week && d < addDaysStr_(week, 7)) { v.week.count++; v.week.min += m.duration; }
      if (d.slice(0, 7) === month && m.s <= now) {
        v.month.count++;
        v.month.min += m.duration;
        expand_(m).forEach((x) => {                                      // grupa: kwota od każdego uczestnika
          const amount = lessonAmount_(x, studentFor_(x)) || 0;
          v.month.sum = round2_(v.month.sum + amount);
          if (x.paid) v.month.paid = round2_(v.month.paid + amount);
        });
      }
      if (m.e > now) upcoming.push({ teacher: t.id, id: m.id, s: m.s, e: m.e, dur: m.duration, name: m.name, paid: !!m.paid, rec: !!m.seriesId });
    });
    return v;
  }));
  upcoming.sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : 0));
  return { ok: true, now: now, today: today, teachers: list, lessons: upcoming.slice(0, 300), payRecipient: CONFIG.MAIN_PAY_RECIPIENT };
}

/* ─── przenoszenie lekcji (panel admina) ───
   Administrator zmienia nauczyciela, termin albo jedno i drugie: jednej lekcji ('one'), jej i następnych z serii
   ('following') albo wszystkich lekcji ucznia ('student' — różne terminy, więc tylko nauczyciel).
   Ten sam nauczyciel: przesuwamy wydarzenia. Inny: każda lekcja powstaje w jego kalendarzu (razem z wpłatą), a potem
   znika ze starego — uczeń, seria i rozliczenia są osobne u każdego nauczyciela. Uczeń trafia do nowego nauczyciela ze
   swoimi danymi i stawką, chyba że ma tam już własną. Lekcje, których nowy termin jest zajęty, zostają bez zmian. */

const TRANSFER_DAYS = 400;

function transferTeacher_(id) {
  const t = teacherById_(String(id || ''));
  if (!t || t.state === 'gone') throw userError_('Nie ma już tego nauczyciela — odśwież panel.', 'NOT_FOUND');
  return t;
}

/** Lekcje bieżącego nauczyciela od dziś, prosto z Kalendarza Google (pełne dane, bez pamięci podręcznej). */
function lessonsAhead_() {
  const from = todayStr_();
  const to = addDaysStr_(from, TRANSFER_DAYS);
  const keep = (m) => !!m && m.kind === 'lesson' && !m.allDay;
  return applyJournal_(listEvents_({
    timeMin: toDate_(from, '00:00').toISOString(),
    timeMax: toDate_(to, '00:00').toISOString(),
    privateExtendedProperty: 'tol=lesson'
  }).map(modelOf_).filter(keep), from, to, keep);
}

function transferTargets_(L, scope, ahead) {
  if (scope === 'following' && L.seriesId) return ahead.filter((m) => m.seriesId === L.seriesId && m.s >= L.s);
  const st = scope === 'student' ? studentFor_(L) : null;
  if (!st) return [L];
  const now = localIso_(new Date());
  return ahead.filter((m) => m.s > now && (studentFor_(m) || {}).id === st.id);   // grupy zostają: są wspólne z innymi
}

/** Uczeń u bieżącego nauczyciela pasujący do osoby od innego — tak samo szuka ensureStudent_. */
function transferMatch_(name, email) { return (email && getStudent_(email)) || studentByName_(name, !!email); }

/** Zajęte terminy bieżącego nauczyciela od dziś, pocięte na dni. */
function transferBusy_(until) {
  const from = todayStr_();
  const out = [];
  rangeModels_(from, until).forEach((m) => {
    if (m.allDay && !CONFIG.ALL_DAY_BLOCKS) return;
    const s = m.allDay ? m.s + 'T00:00' : m.s;
    const e = m.allDay ? m.e + 'T00:00' : m.e;
    for (let d = s.slice(0, 10) < from ? from : s.slice(0, 10); d < until && d + 'T00:00' < e; d = addDaysStr_(d, 1)) {
      const next = addDaysStr_(d, 1) + 'T00:00';
      out.push({ id: m.id, s: s > d + 'T00:00' ? s : d + 'T00:00', e: e < next ? e : d + 'T24:00',
        name: m.kind === 'lesson' ? m.name : m.title, lesson: m.kind === 'lesson' });
    }
  });
  return out;
}

/** Wszystko do okna „Przenieś lekcję”: lekcje serii i ucznia, zajęte terminy, godziny i stawki każdego nauczyciela. */
function actionTransferData_(body) {
  ownerOnly_(body);
  const from = transferTeacher_(body.from);
  const src = withTeacher_(from.id, () => {
    const L = getLesson_(body.id);
    if (!L || L.allDay) throw goneError_();
    const ahead = lessonsAhead_();
    const open = {};
    const isOpen = (m) => {
      if (!m.seriesId) return false;
      if (!(m.seriesId in open)) { const s = getSeries_(m.seriesId); open[m.seriesId] = !!(s && s.open && !s.ended); }
      return open[m.seriesId];
    };
    const slim = (m) => ({ id: m.id, s: m.s, e: m.e, dur: m.duration, paid: expand_(m).some((x) => !!x.paid), open: isOpen(m) });
    const st = studentFor_(L);
    const now = localIso_(new Date());
    return {
      following: transferTargets_(L, 'following', ahead).map(slim),
      student: st ? transferTargets_(L, 'student', ahead).map(slim) : [],
      groups: st ? ahead.filter((m) => m.s > now && m.people && m.people.some((x) => x.s === st.id)).length : 0,
      kind: L.people ? 'group' : isFree_(L) ? 'free' : '',
      fixed: typeof L.price === 'number' ? L.price : null,
      people: expand_(L).map((x) => {
        const p = studentFor_(x) || {};
        return { name: x.name, email: x.email, price: typeof p.price === 'number' ? p.price : null, length: p.length || null };
      })
    };
  });
  const last = src.following.concat(src.student).reduce((d, m) => (m.s.slice(0, 10) > d ? m.s.slice(0, 10) : d), addDaysStr_(todayStr_(), CONFIG.OPEN_SERIES_HORIZON_DAYS));
  const until = addDaysStr_(last, 56);
  const out = { ok: true, following: src.following, student: src.student, groups: src.groups, kind: src.kind, fixed: src.fixed,
    price: src.people.length === 1 && src.kind === '' ? { price: src.people[0].price, length: src.people[0].length } : null,
    until: until, busy: {}, hours: {}, rates: {} };
  eachTeacher_((t) => {
    try {
      out.busy[t.id] = transferBusy_(until);
    } catch (e) {                                                      // nie znamy jego terminów — okno nie pokaże tego nauczyciela
      if (t.id === from.id) throw e;
      console.error(e);
      return;
    }
    out.hours[t.id] = availability_().days;
    // stawki, które uczeń ma już u tego nauczyciela, inne niż teraz
    out.rates[t.id] = t.id === from.id || src.kind === 'free' || src.fixed !== null ? [] : src.people.map((x) => {
      const st = transferMatch_(x.name, x.email);
      if (!st || typeof st.price !== 'number' || (st.price === x.price && (st.length || null) === x.length)) return null;
      return { name: x.name, price: st.price, length: st.length || null };
    }).filter(Boolean);
  });
  return out;
}

/** Uczeń od innego nauczyciela u bieżącego: istniejący albo nowy, z uzupełnionymi danymi i stawką. Wołaj pod blokadą. */
function transferStudent_(x, used) {
  const old = x.st || {};
  const hit = transferMatch_(x.name, x.email);
  let id;
  if (hit && used[hit.id]) {                                           // dwie osoby z grupy o tym samym imieniu to dwóch uczniów
    const now = new Date().toISOString();
    id = newId_('i');
    saveStudentRec_({ id: id, name: x.name, phone: x.phone, color: pickColor_(x.name), first: now, last: now });
  } else {
    id = ensureStudent_({ name: x.name, email: x.email, phone: x.phone }, true, hit ? hit.id : '').st.id;
  }
  used[id] = true;
  const r = Object.assign({}, studentById_(id));
  ['phone', 'phoneDad', 'phoneMom', 'discord'].forEach((k) => { if (!r[k] && old[k]) r[k] = old[k]; });
  if (typeof r.price !== 'number' && typeof old.price === 'number') {
    r.price = old.price;
    if (typeof old.length === 'number') r.length = old.length; else delete r.length;
  }
  saveStudentRec_(r);
  return studentById_(id);
}

function actionLessonsTransfer_(body) {
  const ctx = ownerOnly_(body);
  const from = transferTeacher_(body.from);
  const to = transferTeacher_(body.to);
  const same = from.id === to.id;
  const scope = ['following', 'student'].indexOf(body.scope) >= 0 ? body.scope : 'one';
  const fixed = scope === 'student' || !body.time;                     // bez nowego terminu każda lekcja zostaje o swojej porze
  if (same && fixed) throw userError_('Wybierz innego nauczyciela albo inny termin.', 'SAME');
  // wpłaty kartą, o których jeszcze nie wiemy, zapisujemy, zanim lekcja dostanie nowe id
  safeRun_(() => { if (stripeKey_() && Object.keys(pendingPays_()).length) checkPendingPays_(); });

  let after = null;
  let oldIds = [];
  const res = withLock_(() => {
    let L = null;
    let list = [];
    withTeacher_(from.id, () => {
      L = getLesson_(body.id);
      if (!L || L.allDay) throw goneError_();
      list = transferTargets_(L, scope, scope === 'one' ? [] : lessonsAhead_());
    });
    if (!list.length) throw goneError_();
    const date = fixed ? dateOf_(L) : body.date;
    if (!fixed) validateSlot_(date, body.time, L.duration, true);
    const delta = diffDays_(dateOf_(L), date);
    const plan = list.map((m) => ({ m: m, busy: false, slot: slot_(addDaysStr_(dateOf_(m), delta), fixed ? m.s.slice(11, 16) : body.time, m.duration) }));
    if (plan.some((p) => p.slot.start.getTime() <= Date.now())) throw userError_('Ten termin już minął, wybierz późniejszy.', 'PAST');

    const hits = withTeacher_(to.id, () => findConflicts_(plan.map((p) => p.slot), same ? list.map((m) => m.id) : []));
    plan.forEach((p) => { p.busy = hits.some((c) => c.slot === p.slot); });
    // lekcja, która zostaje na miejscu, też zajmuje termin — nie wejdzie na nią inna z tej samej serii
    for (let again = same; again;) {
      again = false;
      plan.forEach((p) => {
        if (!p.busy && plan.some((q) => q.busy && parseLocal_(q.m.s) < p.slot.end && p.slot.start < parseLocal_(q.m.e))) p.busy = again = true;
      });
    }
    const go = plan.filter((p) => !p.busy);
    const left = plan.filter((p) => p.busy);
    if (!go.length) throw userError_(plan.length === 1 ? 'Ten termin jest już zajęty. Wybierz inny.' : 'Wszystkie te terminy są zajęte. Wybierz inny.', 'CONFLICT');
    if (typeof body.expect === 'number' && body.expect !== go.length) {
      throw userError_('W międzyczasie coś się zmieniło w kalendarzu. Sprawdź terminy jeszcze raz.', 'CHANGED');
    }

    const job = { from: from, to: to, scope: scope, moved: !fixed, go: go, left: left };
    let stuck = 0;
    if (same) withTeacher_(from.id, () => transferShift_(L, go, scope, date, body.time, delta));
    else stuck = transferOver_(job, delta, fixed ? '' : body.time);
    if (!fixed) {
      withTeacher_(to.id, () => expand_(go[0].made || go[0].m).forEach((x) => discordQueue_(ctx, feedKey_(studentFor_(x), x.email), x.name, {
        type: 'moved', following: scope !== 'one', count: go.length, from: discordLite_(go[0].m),
        to: { s: go[0].slot.date + 'T' + go[0].slot.time, e: localIso_(go[0].slot.end), dur: go[0].slot.dur }
      })));
    }
    bumpVersion_();
    if (same) after = () => withTeacher_(from.id, () => mailMoved_(go[0].m, go, ctx, scope === 'following', left.map((p) => dateOf_(p.m))));
    else {
      after = () => mailTransferred_(ctx, job);
      oldIds = expandAll_(go.map((p) => p.m)).map((x) => x.id);
    }
    const out = { ok: true, moved: go.length, skipped: left.length };
    if (stuck) out.warning = 'Nie udało się usunąć starych lekcji (' + stuck + ') z kalendarza: ' + from.name + '. Odwołaj je tam ręcznie.';
    return out;
  });
  safeRun_(after);
  safeRun_(() => closePendingPays_(oldIds));                           // strony płatności dotyczą starych id lekcji
  return res;
}

/** Ten sam nauczyciel, nowy termin (jak actionMove_, ale zajęte tygodnie zostają na miejscu). */
function transferShift_(L, go, scope, date, time, delta) {
  go.forEach((p) => patchLesson_(p.m, p.slot));
  if (scope !== 'following') return;
  updateSeries_(L.seriesId, (s) => {
    s.time = time;
    s.weekday = weekdayOf_(date);
    if (s.generatedUntil) s.generatedUntil = addDaysStr_(s.generatedUntil, delta);
    if (s.endDate) s.endDate = addDaysStr_(s.endDate, delta);
  });
}

/** Inny nauczyciel. Najpierw powstają wszystkie nowe lekcje, dopiero potem znikają stare: błąd w połowie nic nie gubi.
    Zwraca, ilu starych lekcji nie udało się usunąć. */
function transferOver_(job, delta, time) {
  const go = job.go;
  const whole = job.scope !== 'one';                                   // seria przechodzi tylko razem ze swoimi lekcjami
  const who = (x, st) => ({ key: st ? st.id : x.s || normName_(x.n) + '|' + x.e, st: st, s: x.s, name: (st && st.name) || x.n,
    email: (st && st.email) || x.e || '', phone: x.f || (st && st.phone) || '' });
  const group = (people) => people.map((x) => who(x, studentById_(x.s)));
  const old = {};                                                      // id serii → jej zapis u dotychczasowego nauczyciela
  withTeacher_(job.from.id, () => {
    go.forEach((p) => {
      const m = p.m;
      p.who = m.people ? group(m.people) : [who({ s: m.stu, n: m.name, e: m.email, f: m.phone }, studentFor_(m))];
      if (whole && m.seriesId && !old[m.seriesId]) {
        const s = getSeries_(m.seriesId);
        old[m.seriesId] = { rec: s, who: s && s.people ? group(s.people) : p.who, id: newId_('s'), first: p };
      }
    });
  });

  withTeacher_(job.to.id, () => {
    const here = {};
    const used = {};
    const student = (x) => here[x.key] || (here[x.key] = transferStudent_(x, used));
    const people = (list, src) => list.map((x, i) => Object.assign({}, x, { s: student(src[i]).id }));
    const org = (id, list, src) => { const i = list.map((x) => x.s).indexOf(id); return id && i >= 0 ? student(src[i]).id : ''; };
    try {
      go.forEach((p, i) => {
        const m = p.m;
        const x = p.who[0];
        const info = { type: m.type, topic: m.topic, price: m.price, seriesId: whole && m.seriesId ? old[m.seriesId].id : '' };
        if (m.people) Object.assign(info, { name: m.name, email: '', phone: '', color: m.color, people: people(m.people, p.who), org: org(m.org, m.people, p.who) });
        else Object.assign(info, { name: x.name, email: x.email, phone: x.phone, sid: student(x).id, color: student(x).color, pay: m });
        p.made = modelOf_(insertLesson_(p.slot, info, i === 0));
      });
    } catch (e) {
      go.filter((p) => p.made).forEach((p) => {
        safeRun_(() => Calendar.Events.remove(CONFIG.CALENDAR_ID, p.made.id, { sendUpdates: 'none' }));
        journalDel_(p.made.id);
      });
      bumpVersion_();
      throw e;
    }
    Object.keys(old).forEach((sid) => {
      const o = old[sid];
      const s = o.rec;
      if (!s) return;
      const r = Object.assign({}, s, { id: o.id, time: time || s.time, weekday: time ? weekdayOf_(o.first.slot.date) : s.weekday,
        startDate: o.first.slot.date, created: new Date().toISOString() });
      if (s.generatedUntil) r.generatedUntil = addDaysStr_(s.generatedUntil, delta);
      if (s.endDate) r.endDate = addDaysStr_(s.endDate, delta);
      if (s.people) Object.assign(r, { people: people(s.people, o.who), org: org(s.org, s.people, o.who) });
      else { const st = student(o.who[0]); Object.assign(r, { stu: st.id, name: o.who[0].name, email: o.who[0].email, color: st.color }); }
      saveSeries_(r);
    });
  });

  let stuck = 0;
  withTeacher_(job.from.id, () => {
    go.forEach((p) => {
      try {
        Calendar.Events.remove(CONFIG.CALENDAR_ID, p.m.id, { sendUpdates: 'none' });
        journalDel_(p.m.id);
      } catch (e) {
        if (/not ?found|deleted|\b40[04]\b|\b410\b/i.test(String(e && e.message))) return;
        console.error(e);
        stuck++;
      }
    });
    Object.keys(old).forEach((sid) => updateSeries_(sid, (s) => { s.open = false; s.ended = true; s.endDate = addDaysStr_(dateOf_(old[sid].first.m), -1); }));
  });
  return stuck;
}

function teacherSlug_(name) {
  const pl = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' };
  const base = String(name).toLowerCase().replace(/[ąćęłńóśźż]/g, (c) => pl[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'nauczyciel';
  let id = base;
  for (let i = 2; teacherById_(id); i++) id = base + '-' + i;
  return id;
}

/** 26 cyfr z poprawną sumą kontrolną (literówka w numerze konta = pieniądze u kogoś obcego). */
function isNrb_(s) {
  if (!/^\d{26}$/.test(s)) return false;
  const x = s.slice(2) + '2521' + s.slice(0, 2);
  let r = 0;
  for (let i = 0; i < x.length; i++) r = (r * 10 + Number(x.charAt(i))) % 97;
  return r === 1;
}

function payInput_(p) {
  const mode = p && (p.mode === 'own' || p.mode === 'off') ? p.mode : 'main';
  if (mode !== 'own') return { mode: mode };
  const account = String(p.account || '').replace(/^\s*PL/i, '').replace(/[\s-]/g, '');
  const recipient = clean_(p.recipient, 60);
  if (!isNrb_(account)) throw userError_('Nieprawidłowy numer konta — sprawdź 26 cyfr.', 'ACCOUNT');
  if (!recipient) throw userError_('Podaj odbiorcę przelewu (właściciela konta).', 'RECIPIENT');
  return { mode: mode, account: account, recipient: recipient };
}

/** Dostęp nauczyciela do jego kalendarza w Google (może tam wpisywać swoje zajęte godziny). Zwraca '' albo opis błędu. */
function shareCalendar_(cal, email, on) {
  if (!email) return '';
  try {
    if (on) Calendar.Acl.insert({ role: 'writer', scope: { type: 'user', value: email } }, cal, { sendNotifications: true });
    else Calendar.Acl.remove(cal, 'user:' + email);
    return '';
  } catch (e) {
    console.error(e);
    return on ? 'Nie udało się udostępnić Kalendarza Google na adres ' + email + ' (to musi być konto Google). Kalendarz na stronie działa normalnie.' : '';
  }
}

/** Nowy jednorazowy link do ustawienia hasła. Zmienia rekord t (zapisuje go wywołujący). */
function newInvite_(t) {
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  t.inv = { h: hmac_('inv|' + t.id + '|' + token, 40), exp: Date.now() + INVITE_DAYS * 864e5 };
  return panelUrl_(t.id) + '#ustaw=' + token;             // po „#”, żeby token nie trafiał do logów serwera
}
function mailInvite_(t, link, isNew) {
  const own = withTeacher_(t.id, () => !!props_().getProperty('AVAIL'));   // godziny ustawione już w panelu (np. przez administratora)
  sendMail_(t.email, isNew ? '🎓 Twój kalendarz lekcji w ' + CONFIG.BRAND : '🔑 Ustaw nowe hasło do panelu nauczyciela',
    isNew ? 'Masz swój kalendarz lekcji' : 'Ustaw nowe hasło',
    'Cześć ' + firstName_(t.name) + '! ' + (isNew
      ? 'Uczniowie mogą już zapisywać się do Ciebie przez stronę' + (own ? '. Ustaw hasło, a potem sprawdź w panelu swoje godziny lekcji.'
        : ', codziennie od ' + CONFIG.DAY_START + ' do ' + CONFIG.DAY_END + '. Ustaw hasło, a jeśli wolisz inne godziny, zmień je potem w panelu.')
      : 'Kliknij przycisk i ustaw nowe hasło do swojego panelu.'),
    [['Panel nauczyciela', panelUrl_(t.id)], ['Twój kalendarz dla uczniów', CONFIG.APP_URL + '?nauczyciel=' + t.id]],
    [{ label: 'Ustaw hasło', url: link }],
    'Link działa raz i jest ważny ' + INVITE_DAYS + ' dni. Nie przekazuj go innym osobom.');
}

/** Panel admina: nowy nauczyciel (tworzy mu Kalendarz Google) albo zmiana danych. */
function actionTeacherSave_(body) {
  ownerOnly_(body);
  const x = body.data && typeof body.data === 'object' ? body.data : {};
  const name = clean_(x.name, 60);
  const about = clean_(x.about, 120);
  const email = clean_(x.email, 120).toLowerCase();
  if (!name) throw userError_('Podaj imię i nazwisko nauczyciela.', 'NAME');
  const cur = x.id ? teacherById_(String(x.id)) : null;
  if (x.id && (!cur || cur.state === 'gone')) throw userError_('Nie ma już tego nauczyciela — odśwież panel.', 'NOT_FOUND');
  if (cur && cur.main) {
    return withLock_(() => {
      saveTeacher_({ id: cur.id, name: name, about: about });
      bumpVersion_();
      return { ok: true, id: cur.id };
    });
  }
  if (!isEmail_(email)) throw userError_('Podaj prawidłowy adres email nauczyciela.', 'EMAIL');
  const pay = payInput_(x.pay);
  let invite = '';
  let saved = null;
  const res = withLock_(() => {
    const other = teachers_().filter((t) => t.email === email && (!cur || t.id !== cur.id))[0];
    if (other) {
      throw userError_(other.state === 'gone' ? 'Ten email ma usunięty nauczyciel: ' + other.name + '. Przywróć go z listy usuniętych albo usuń na stałe.'
        : 'Ten email ma już nauczyciel: ' + other.name + '.', 'EMAIL_TAKEN');
    }
    const t = cur ? Object.assign({}, teacherById_(cur.id)) : { id: teacherSlug_(name), state: 'on', created: new Date().toISOString() };
    let warning = '';
    const title = CONFIG.BRAND + ' — ' + name;
    if (!cur) {
      t.cal = Calendar.Calendars.insert({ summary: title, description: 'Lekcje: ' + name + '. Kalendarz prowadzi strona ' + CONFIG.APP_URL, timeZone: CONFIG.TIMEZONE }).id;
    } else if (cur.name !== name) {
      try { Calendar.Calendars.patch({ summary: title }, t.cal); } catch (e) { console.error(e); }
    }
    const share = !!x.share;
    if (cur && cur.shared && (!share || cur.email !== email)) { shareCalendar_(t.cal, cur.email, false); t.shared = false; }
    if (share && !t.shared) { warning = shareCalendar_(t.cal, email, true); t.shared = !warning; }
    t.name = name;
    t.about = about;
    t.email = email;
    t.pay = pay;
    if (!cur) invite = newInvite_(t);
    saveTeacher_(t);
    saved = t;
    bumpVersion_();
    return { ok: true, id: t.id, invite: invite, warning: warning };
  });
  if (invite) safeRun_(() => mailInvite_(saved, invite, true));
  return res;
}

/** Panel admina: nowy link do ustawienia hasła (np. zapomniane). Stare hasło działa, dopóki nauczyciel nie ustawi nowego. */
function actionTeacherInvite_(body) {
  ownerOnly_(body);
  let t = null;
  const link = withLock_(() => {
    const cur = teacherById_(String(body.id || ''));
    if (!cur || cur.main || cur.state === 'gone') throw userError_('Nie ma już tego nauczyciela — odśwież panel.', 'NOT_FOUND');
    t = Object.assign({}, cur);
    const url = newInvite_(t);
    saveTeacher_(t);
    return url;
  });
  safeRun_(() => mailInvite_(t, link, !t.pw));
  return { ok: true, invite: link, email: t.email };
}

/** Panel admina: usuwa na stałe nauczyciela z listy usuniętych, razem z Kalendarzem Google, uczniami, rozliczeniami i hasłem.
    Kalendarz idzie pierwszy: gdy Google odmówi, reszta danych zostaje i można spróbować jeszcze raz. */
function actionTeacherPurge_(body) {
  ownerOnly_(body);
  return withLock_(() => {
    const t = teacherById_(String(body.id || ''));
    if (!t) throw userError_('Nie ma już tego nauczyciela — odśwież panel.', 'NOT_FOUND');
    if (t.main || t.cal === CONFIG.MAIN_CALENDAR_ID) throw userError_('Głównego nauczyciela nie można usunąć.', 'MAIN');
    if (t.state !== 'gone') throw userError_('Na stałe można usunąć tylko nauczyciela z listy usuniętych.', 'NOT_GONE');
    try {
      Calendar.Calendars.remove(t.cal);
    } catch (e) {
      if (!/not ?found|\b404\b|\b410\b/i.test(String(e && e.message))) {       // skasowany wcześniej ręcznie = też dobrze
        console.error(e);
        throw userError_('Nie udało się usunąć Kalendarza Google, więc nic nie zostało usunięte. Spróbuj ponownie za chwilę.', 'CALENDAR');
      }
    }
    const all = props_().getProperties();
    Object.keys(all).filter((k) => k.indexOf('push_') === 0).forEach((k) => {
      const x = JSON.parse(all[k]);
      if (x.admin && x.t === t.id) props_().deleteProperty(k);                  // jego telefony: id może kiedyś dostać ktoś o tym samym nazwisku
    });
    withTeacher_(t.id, () => Object.keys(props_().getProperties()).filter((k) => TENANT_KEYS.test(k)).forEach((k) => props_().deleteProperty(k)));
    props_().deleteProperty('tpw_' + t.id);
    props_().deleteProperty('tch_' + t.id);                                     // na końcu: przerwane usuwanie da się dokończyć z listy
    tchMemo_ = null;
    bumpVersion_();
    return { ok: true, id: t.id };
  });
}

/** Panel admina: ukryj ('off'), pokaż albo przywróć ('on'), usuń ('gone'). Kalendarz Google i dane zostają; kasuje je dopiero teacherPurge. */
function actionTeacherState_(body) {
  ownerOnly_(body);
  const state = ['on', 'off', 'gone'].indexOf(body.state) >= 0 ? body.state : '';
  if (!state) throw userError_('Nieprawidłowy stan nauczyciela.');
  return withLock_(() => {
    const cur = teacherById_(String(body.id || ''));
    if (!cur) throw userError_('Nie ma już tego nauczyciela — odśwież panel.', 'NOT_FOUND');
    if (cur.main) throw userError_('Głównego nauczyciela nie można usunąć ani ukryć.', 'MAIN');
    const t = Object.assign({}, cur, { state: state });
    if (state === 'gone' && cur.state !== 'gone') {
      const now = localIso_(new Date());
      const left = withTeacher_(t.id, () => lessonModels_(todayStr_(), addDaysStr_(todayStr_(), 400)).filter((m) => m.e > now).length);
      if (left) {
        throw userError_(cur.name + ' ma jeszcze zaplanowane lekcje (' + left + '). Najpierw je odwołaj w kalendarzu albo tylko ukryj nauczyciela.', 'HAS_LESSONS', { left: left });
      }
      if (t.shared) shareCalendar_(t.cal, t.email, false);
    }
    if (cur.state === 'gone' && state !== 'gone' && t.shared) t.shared = !shareCalendar_(t.cal, t.email, true);
    saveTeacher_(t);
    bumpVersion_();
    return { ok: true, id: t.id, state: state };
  });
}

/** Nauczyciel ustawia hasło: z linku od administratora (invite) albo podając dotychczasowe (old). */
function actionTeacherPassword_(body) {
  if (!teacherId_) throw userError_('Hasło administratora zmienia się w Apps Script: właściwość skryptu ADMIN_PASSWORD.', 'MAIN');
  const pw = String(body.password || '');
  if (pw.length < 8 || pw.length > 200) throw userError_('Hasło musi mieć co najmniej 8 znaków.', 'WEAK');
  return withLock_(() => {
    const t = Object.assign({}, teacher_());
    if (body.invite) {
      if (!t.inv || t.inv.exp < Date.now() || t.inv.h !== hmac_('inv|' + t.id + '|' + body.invite, 40)) {
        throw userError_('Ten link wygasł albo był już użyty. Poproś administratora o nowy.', 'INVITE');
      }
    } else {
      checkPassword_(!!t.pw && pwHash_(t.id, String(body.old || '')) === t.pw);
    }
    t.pw = pwHash_(t.id, pw);
    t.inv = null;
    saveTeacher_(t);
    props_().setProperty('tpw_' + t.id, JSON.stringify({ text: pw, at: todayStr_() }));   // strona uprzedza nauczyciela, że administrator to widzi
    return { ok: true, adminToken: teacherToken_(t), teacher: t.id, name: t.name, admin: false };
  });
}

/** Panel admina: hasła nauczycieli. state: 'main' (administrator) | 'set' (text, at) | 'old' (ustawione przed zapisywaniem kopii) | 'none' (until = do kiedy działa link). */
function actionTeacherPasswords_(body) {
  ownerOnly_(body);
  const out = {};
  liveTeachers_().forEach((t) => {
    if (t.main) { out[t.id] = { state: 'main' }; return; }
    if (!t.pw) {
      const live = t.inv && t.inv.exp > Date.now();
      out[t.id] = { state: 'none', until: live ? localIso_(new Date(t.inv.exp)).slice(0, 10) : '' };
      return;
    }
    let c = null;
    try { c = JSON.parse(props_().getProperty('tpw_' + t.id) || 'null'); } catch (e) { c = null; }
    out[t.id] = c && pwHash_(t.id, c.text) === t.pw ? { state: 'set', text: c.text, at: c.at } : { state: 'old' };
  });
  return { ok: true, passwords: out };
}

/** Po 8 złych hasłach z rzędu — kwadrans przerwy (osobno dla każdego nauczyciela). */
function checkPassword_(good) {
  const cache = CacheService.getScriptCache();
  const key = 'adm_fail' + (teacherId_ ? ':' + teacherId_ : '');
  const fails = Number(cache.get(key) || 0);
  if (fails >= 8) throw userError_('Za dużo nieudanych prób. Spróbuj ponownie za 15 minut.', 'LOCKED');
  if (good) return;
  cache.put(key, String(fails + 1), 900);
  Utilities.sleep(700);
  throw userError_('Nieprawidłowe hasło.', 'BAD_PASSWORD');
}

/* ═══════════════════════════════════════════════════════════════════════
   UPRAWNIENIA I TOKENY
   ═══════════════════════════════════════════════════════════════════════ */

function auth_(body) {
  // dev = urządzenie (subskrypcja push), z którego przyszła zmiana — ono nie dostaje powiadomienia o niej
  // staff = zalogowany nauczyciel ('' = główny, null = nikt); owner = administrator. Rola 'admin' znaczy: prowadzi TEN kalendarz —
  // administrator prowadzi wszystkie, inny nauczyciel tylko swój, a cudzy widzi jak uczeń.
  const ctx = { role: 'public', email: '', name: '', staff: null, owner: false, dev: typeof body.dev === 'string' ? body.dev.slice(0, 40) : '' };
  if (body.adminToken) {
    ctx.staff = staffOf_(body.adminToken);
    ctx.owner = ctx.staff === '';
    if (ctx.staff === null) ctx.adminInvalid = true;
    else if (ctx.owner || ctx.staff === teacherId_) ctx.role = 'admin';
  }
  if (body.token) {
    const email = props_().getProperty('tk_' + body.token);
    if (email && studentToken_(email) === body.token) {
      if (ctx.role !== 'admin') ctx.role = 'student';
      ctx.email = email;
      const st = studentAnywhere_(email);
      ctx.name = st ? st.name : '';
    } else {
      ctx.tokenInvalid = true;
    }
  }
  return ctx;
}

function requireEdit_(ctx, L) {
  if (ctx.role === 'admin') return;
  const owner = ownerEmail_(L);
  if (ctx.role !== 'student' || !owner || owner !== ctx.email) {
    throw userError_(L.people ? 'Termin spotkania grupowego zmienia nauczyciel albo osoba, która je założyła.' : 'Możesz zmieniać tylko swoje lekcje.', 'FORBIDDEN');
  }
  if (parseLocal_(L.s) < new Date()) throw userError_('Ta lekcja już się odbyła lub właśnie trwa.', 'PAST');
}

let secretMemo_ = null;
function secret_() {
  if (secretMemo_) return secretMemo_;
  const p = props_();
  let s = p.getProperty('SECRET');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid();
    p.setProperty('SECRET', s);
  }
  secretMemo_ = s;
  return s;
}

function hmac_(text, len) {
  const raw = Utilities.computeHmacSha256Signature(String(text), secret_());
  return Utilities.base64EncodeWebSafe(raw).replace(/=+$/, '').slice(0, len || 24);
}

function studentToken_(email) { return 'u' + hmac_('student|' + email, 26); }
const keyMemo_ = {};
function studentKey_(emailOrName) {
  const s = String(emailOrName || '').toLowerCase();
  return keyMemo_[s] || (keyMemo_[s] = 'k' + hmac_('key|' + s, 10));
}
function adminToken_() {
  const pw = props_().getProperty('ADMIN_PASSWORD');
  return pw ? 'a' + hmac_('admin|' + pw, 32) : null;
}

function colorFor_(emailOrName) {
  const s = String(emailOrName || '').toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return PALETTE[h % PALETTE.length];
}

/** Kolor nowego ucznia: najrzadziej używany wśród uczniów (zaczynamy od koloru z hasza). */
function pickColor_(seed) {
  const used = {};
  PALETTE.forEach((c) => { used[c] = 0; });
  const ix = stuIndex_();
  Object.keys(ix.byId).forEach((id) => { const c = ix.byId[id].color; if (c in used) used[c]++; });
  const start = PALETTE.indexOf(colorFor_(seed));
  let best = null;
  for (let i = 0; i < PALETTE.length; i++) {
    const c = PALETTE[(start + i) % PALETTE.length];
    if (best === null || used[c] < used[best]) best = c;
  }
  return best;
}
function knownColor_(email, name) {
  const st = email ? getStudent_(email) : studentByName_(name, false);
  return (st && st.color) || colorFor_(email || name);
}

/* ═══════════════════════════════════════════════════════════════════════
   KALENDARZ
   ═══════════════════════════════════════════════════════════════════════ */

function listEvents_(params) {
  const out = [];
  let pageToken = null;
  let guard = 0;
  do {
    const args = { singleEvents: true, orderBy: 'startTime', maxResults: 2500, timeZone: CONFIG.TIMEZONE };
    Object.keys(params).forEach((k) => { args[k] = params[k]; });
    if (pageToken) args.pageToken = pageToken;
    const res = Calendar.Events.list(CONFIG.CALENDAR_ID, args);
    (res.items || []).forEach((it) => out.push(it));
    pageToken = res.nextPageToken;
  } while (pageToken && ++guard < 20);
  return out;
}

/** Wydarzenie z API → wewnętrzny model (albo null, jeśli nie blokuje czasu). */
function modelOf_(it) {
  if (!it || it.status === 'cancelled' || !it.start) return null;
  const p = (it.extendedProperties && it.extendedProperties.private) || {};
  const isLesson = p.tol === 'lesson';
  if (!isLesson) {
    const type = it.eventType || 'default';
    if (type === 'workingLocation' || type === 'birthday') return null;
    if (it.transparency === 'transparent') return null;               // „Dostępny” w Kalendarzu Google
    if ((it.attendees || []).some((a) => a.self && a.responseStatus === 'declined')) return null;
  }
  const m = { id: it.id, color: it.colorId || null };
  if (it.start.date) {
    m.allDay = true;
    m.s = it.start.date;
    m.e = it.end && it.end.date > it.start.date ? it.end.date : addDaysStr_(it.start.date, 1);
  } else {
    const s = new Date(it.start.dateTime);
    const e = new Date(it.end.dateTime);
    m.allDay = false;
    m.s = localIso_(s);
    m.e = localIso_(e);
    m.duration = Math.round((e.getTime() - s.getTime()) / 60000);
  }
  if (isLesson) {
    m.kind = 'lesson';
    m.name = p.tolName || it.summary || '';
    m.email = (p.tolEmail || '').toLowerCase();
    m.phone = p.tolPhone || '';
    m.topic = p.tolTopic || '';
    m.seriesId = p.tolSeries || '';
    m.paid = p.tolPaid || '';                                            // '' | 'card' | 'manual'
    m.paidAt = p.tolPaidAt || '';
    if (p.tolPaidRef) m.payRef = p.tolPaidRef;                           // sesja Stripe, którą opłacono lekcję
    m.stu = p.tolStu || '';                                              // id ucznia z panelu (starsze lekcje: brak)
    m.type = p.tolType || '';                                            // '' | 'group' | 'intro'
    if (p.tolPrice) m.price = Number(p.tolPrice);                        // grupa: cena od osoby
    if (m.type === 'group') { m.people = peopleOf_(p); m.org = p.tolOrg || ''; }
  } else {
    m.kind = 'busy';
    m.title = it.summary || '(bez tytułu)';
  }
  return m;
}

function rangeModels_(from, to) {
  const key = 'r3:' + version_() + ':' + from + ':' + to;
  const cache = CacheService.getScriptCache();
  const got = cache.getAll([key, JOURNAL_KEY]);
  journalMemo_ = parseJournal_(got[JOURNAL_KEY]);
  if (got[key]) return applyJournal_(JSON.parse(got[key]), from, to);
  const models = applyJournal_(listEvents_({
    timeMin: toDate_(from, '00:00').toISOString(),
    timeMax: toDate_(to, '00:00').toISOString()
  }).map(modelOf_).filter(Boolean), from, to);
  try { cache.put(key, JSON.stringify(models), CONFIG.CACHE_SECONDS); } catch (e) { /* za duże do cache — trudno */ }
  return models;
}

/* ─── dziennik ostatnich zmian ───
   Kalendarz Google tuż po zapisie potrafi jeszcze przez chwilę zwracać starą listę wydarzeń.
   Dlatego każdą zmianę zrobioną przez stronę zapisujemy na kilka minut w pamięci podręcznej
   i nakładamy na wyniki odczytu — nowa lekcja jest widoczna od razu (i od razu blokuje termin). */
const JOURNAL_KEY = 'journal2';
const JOURNAL_TTL = 300;
let journalMemo_ = null;
let journalBuf_ = [];
function parseJournal_(raw) {
  try { return raw ? JSON.parse(raw) : []; } catch (e) { return []; }
}
function journal_() {
  if (journalMemo_ === null) journalMemo_ = parseJournal_(CacheService.getScriptCache().get(JOURNAL_KEY));
  const now = Date.now();
  return journalMemo_.concat(journalBuf_).filter((j) => (j.t || '') === teacherId_ && now - j.at < JOURNAL_TTL * 1000);
}
function journalUp_(ev) {
  const m = modelOf_(ev);
  if (m) journalBuf_.push({ op: 'up', id: m.id, model: m, at: Date.now(), t: teacherId_ });
  return ev;
}
function journalDel_(id) { journalBuf_.push({ op: 'del', id: id, at: Date.now(), t: teacherId_ }); }
function journalFlush_() {
  if (!journalBuf_.length) return;
  const cache = CacheService.getScriptCache();
  const now = Date.now();
  const list = parseJournal_(cache.get(JOURNAL_KEY)).concat(journalBuf_).filter((j) => now - j.at < JOURNAL_TTL * 1000);
  while (list.length > 150) list.shift();
  try { cache.put(JOURNAL_KEY, JSON.stringify(list), JOURNAL_TTL); } catch (e) { /* trudno */ }
  journalMemo_ = list;
  journalBuf_ = [];
}
/** Nakłada ostatnie zmiany na listę wydarzeń z zakresu [from, to) (daty 'YYYY-MM-DD' albo pełne ISO). */
function applyJournal_(models, from, to, keep) {
  const list = journal_();
  if (!list.length) return models;
  const byId = {};
  models.forEach((m) => { byId[m.id] = m; });
  list.forEach((j) => {
    if (j.op === 'del' || !j.model) { delete byId[j.id]; return; }
    const m = j.model;
    const inRange = m.s < to && m.e > from;
    if (inRange && (!keep || keep(m))) byId[j.id] = m; else delete byId[j.id];
  });
  return Object.keys(byId).map((k) => byId[k]).sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : 0));
}

function getLesson_(id) {
  if (!id || typeof id !== 'string' || id.charAt(0) === 'x') return null;
  try {
    const m = modelOf_(Calendar.Events.get(CONFIG.CALENDAR_ID, id));
    return m && m.kind === 'lesson' ? m : null;
  } catch (e) {
    return null;
  }
}

function seriesEvents_(seriesId, fromDate) {
  const until = addDaysStr_(fromDate, 400);
  const keep = (m) => m && m.kind === 'lesson' && m.seriesId === seriesId && dateOf_(m) >= fromDate;
  return applyJournal_(listEvents_({
    timeMin: toDate_(fromDate, '00:00').toISOString(),
    timeMax: toDate_(until, '00:00').toISOString(),
    privateExtendedProperty: 'tolSeries=' + seriesId
  }).map(modelOf_).filter(keep), fromDate, until, keep);
}

function insertLesson_(slot, info, invite) {
  const priv = { tol: 'lesson', tolName: info.name };
  if (info.email) priv.tolEmail = info.email;
  if (info.phone) priv.tolPhone = info.phone;
  if (info.topic) priv.tolTopic = info.topic;
  if (info.seriesId) priv.tolSeries = info.seriesId;
  if (info.sid) priv.tolStu = info.sid;
  if (info.type) priv.tolType = info.type;
  if (typeof info.price === 'number') priv.tolPrice = String(info.price);
  if (info.people) Object.assign(priv, peopleProps_(info.people), info.org ? { tolOrg: info.org } : {});
  if (info.pay && info.pay.paid) {                                     // lekcja od innego nauczyciela zachowuje wpłatę
    Object.assign(priv, { tolPaid: info.pay.paid, tolPaidAt: info.pay.paidAt || '' });
  }
  if (info.pay && info.pay.payRef) priv.tolPaidRef = info.pay.payRef;
  const ev = {
    summary: titleOf_(info, slot.dur),
    description: calendarDescription_(info),
    start: { dateTime: rfcLocal_(slot.start), timeZone: CONFIG.TIMEZONE },
    end: { dateTime: rfcLocal_(slot.end), timeZone: CONFIG.TIMEZONE },
    colorId: info.color || knownColor_(info.email, info.name),
    extendedProperties: { private: priv }
  };
  const guests = attendeesOf_(info);
  if (guests.length) ev.attendees = guests;
  if (info.people) ev.guestsCanSeeOtherGuests = false;                 // uczestnicy nie widzą nawzajem swoich adresów
  return journalUp_(Calendar.Events.insert(ev, CONFIG.CALENDAR_ID, { sendUpdates: invite && guests.length ? 'all' : 'none' }));
}

/** Goście wydarzenia: uczeń albo wszyscy uczestnicy grupy, którzy mają email. */
function attendeesOf_(info) {
  if (!info.people) return info.email ? [{ email: info.email, displayName: info.name }] : [];
  return info.people.map((x) => ({ email: personEmail_(x), displayName: personName_(x) })).filter((x) => x.email);
}

function patchLesson_(m, slot) {
  const patch = {
    start: { dateTime: rfcLocal_(slot.start), timeZone: CONFIG.TIMEZONE },
    end: { dateTime: rfcLocal_(slot.end), timeZone: CONFIG.TIMEZONE }
  };
  if (slot.dur !== m.duration) patch.summary = titleOf_(m, slot.dur);
  journalUp_(Calendar.Events.patch(patch, CONFIG.CALENDAR_ID, m.id, { sendUpdates: 'none' }));
}

function title_(name, dur) { return CONFIG.EVENT_TITLE + ': ' + name + ' (' + dur + ' min)'; }
/** Tytuł wydarzenia wg rodzaju spotkania. */
function titleOf_(m, dur) {
  if (m.people) return 'Grupa: ' + m.name + ' (' + m.people.length + ' os., ' + dur + ' min)';
  if (m.type === 'intro') return 'Darmowe spotkanie: ' + m.name + ' (' + dur + ' min)';
  return title_(m.name, dur);
}

function calendarDescription_(info) {
  // opis widzą wszyscy zaproszeni, więc przy grupie są w nim tylko skrócone imiona — bez emaili i telefonów
  const lines = info.people
    ? ['Spotkanie grupowe: ' + info.name, 'Uczestnicy: ' + info.people.map((x) => publicName_(personName_(x))).filter((n) => n !== 'Zajęte').join(', ')]
    : ['Uczeń: ' + info.name];
  if (info.type === 'intro') lines.push('Darmowe spotkanie poznawcze (pierwsze)');
  if (info.email) lines.push('Email: ' + info.email);
  if (info.phone) lines.push('Telefon: ' + info.phone);
  if (info.topic) lines.push('Temat: ' + info.topic);
  if (info.seriesId) lines.push('Lekcja cykliczna (co tydzień)');
  lines.push('', 'Zarządzanie lekcjami: ' + CONFIG.APP_URL);
  return lines.join('\n');
}

function slot_(date, time, dur) {
  const start = toDate_(date, time);
  return { date: date, time: time, dur: dur, start: start, end: new Date(start.getTime() + dur * 60000) };
}

function blockRange_(m) {
  if (m.allDay) return CONFIG.ALL_DAY_BLOCKS ? { start: toDate_(m.s, '00:00'), end: toDate_(m.e, '00:00') } : null;
  return { start: parseLocal_(m.s), end: parseLocal_(m.e) };
}

/** Które z proponowanych terminów kolidują z czymś w kalendarzu (poza excludeIds)? */
function findConflicts_(slots, excludeIds) {
  if (!slots.length) return [];
  const min = new Date(Math.min.apply(null, slots.map((s) => s.start.getTime())));
  const max = new Date(Math.max.apply(null, slots.map((s) => s.end.getTime())));
  const blockers = applyJournal_(listEvents_({ timeMin: min.toISOString(), timeMax: max.toISOString() })
    .map(modelOf_).filter(Boolean), localIso_(min), localIso_(max))
    .filter((m) => excludeIds.indexOf(m.id) < 0)
    .map((m) => { const r = blockRange_(m); return r ? { m: m, start: r.start, end: r.end } : null; })
    .filter(Boolean);
  const out = [];
  slots.forEach((s) => {
    const hit = blockers.filter((b) => b.start < s.end && s.start < b.end)[0];
    if (hit) out.push({ slot: s, with: hit.m });
  });
  return out;
}

function conflictMsg_(conflicts, total) {
  const list = conflicts.slice(0, 4).map((c) => plShort_(c.slot.date) + ' ' + c.slot.time).join(', ');
  const more = conflicts.length > 4 ? ' i ' + (conflicts.length - 4) + ' innych' : '';
  return total === 1 ? 'Ten termin jest już zajęty.' : 'Zajęte terminy: ' + list + more + '.';
}

function validateSlot_(date, time, dur, isAdmin) {
  if (!isDateStr_(date) || !isTimeStr_(time)) throw userError_('Nieprawidłowa data lub godzina.', 'INVALID');
  if (!(dur >= CONFIG.DURATION_MIN && dur <= CONFIG.DURATION_MAX) || dur % 1) {
    throw userError_('Spotkanie może trwać od ' + CONFIG.DURATION_MIN + ' do ' + CONFIG.DURATION_MAX + ' minut (pełne minuty).', 'DURATION');
  }
  if (toMin_(time) + dur > 1440) throw userError_('Spotkanie musi skończyć się tego samego dnia.', 'INVALID');
  if (isAdmin) return;
  const st = toMin_(time);
  if (st % CONFIG.SLOT_STEP_MIN) throw userError_('Godzina rozpoczęcia musi być wielokrotnością ' + CONFIG.SLOT_STEP_MIN + ' minut.', 'INVALID');
  if (!fitsAvailability_(date, time, dur)) {
    const ranges = rangesFor_(date);
    const when = cap_(DAY_PLURAL_W[weekdayOf_(date)]);
    throw userError_(ranges.length
      ? when + ' lekcje są dostępne w godz. ' + ranges.map((r) => r[0] + '–' + r[1]).join(', ') + '.'
      : when + ' nie ma terminów na lekcje.', 'HOURS');
  }
  if (toDate_(date, time).getTime() < Date.now() + CONFIG.MIN_NOTICE_MIN * 60000) {
    throw userError_('Ten termin już minął albo jest zbyt blisko (min. ' + CONFIG.MIN_NOTICE_MIN + ' min wcześniej).', 'PAST');
  }
  if (diffDays_(todayStr_(), date) > CONFIG.MAX_DAYS_AHEAD) {
    throw userError_('Można rezerwować najwyżej ' + CONFIG.MAX_DAYS_AHEAD + ' dni do przodu.', 'TOO_FAR');
  }
}

function seriesDates_(date, weeks) {
  const out = [date];
  if (weeks === 1) return out;
  const horizon = addDaysStr_(todayStr_(), CONFIG.OPEN_SERIES_HORIZON_DAYS);
  const n = weeks > 0 ? Math.min(weeks, CONFIG.MAX_SERIES_WEEKS) : CONFIG.MAX_SERIES_WEEKS;
  for (let k = 1; k < n; k++) {
    const d = addDaysStr_(date, 7 * k);
    if (weeks === 0 && d > horizon && out.length >= 4) break;
    out.push(d);
  }
  return out;
}

/** Zamiana lekcji między uczniami została wyłączona — usuwamy prośby, które zostały ze starszej wersji. */
function dropOldSwaps_() {
  const all = props_().getProperties();
  Object.keys(all).filter((k) => k.indexOf('swap_') === 0).forEach((k) => props_().deleteProperty(k));
}

/* ─── serie ─── */

function saveSeries_(s) { props_().setProperty('series_' + s.id, JSON.stringify(s)); }
function getSeries_(id) {
  if (!id) return null;
  const raw = props_().getProperty('series_' + id);
  return raw ? JSON.parse(raw) : null;
}
function updateSeries_(id, fn) {
  const s = getSeries_(id);
  if (!s) return;
  fn(s);
  saveSeries_(s);
}

function extendOpenSeries_() {
  const all = props_().getProperties();
  const horizon = addDaysStr_(todayStr_(), CONFIG.OPEN_SERIES_HORIZON_DAYS);
  const report = [];
  let created = 0;
  Object.keys(all).filter((k) => k.indexOf('series_') === 0).forEach((k) => {
    const s = JSON.parse(all[k]);
    if (!s.open || s.ended || !s.generatedUntil) return;
    const dates = [];
    for (let d = addDaysStr_(s.generatedUntil, 7); d <= horizon; d = addDaysStr_(d, 7)) dates.push(d);
    if (!dates.length) return;
    const slots = dates.map((d) => slot_(d, s.time, s.duration));
    const busy = findConflicts_(slots, []).map((c) => c.slot.date);
    slots.filter((x) => busy.indexOf(x.date) < 0).forEach((x) => {
      const info = { name: s.name, email: s.email, phone: s.phone, topic: s.topic, seriesId: s.id, color: s.color, sid: s.stu || '' };
      if (s.type === 'group') Object.assign(info, { type: 'group', people: s.people || [], price: s.price, org: s.org || '' });
      insertLesson_(x, info, false);
      created++;
    });
    s.generatedUntil = dates[dates.length - 1];
    saveSeries_(s);
    if (busy.length) report.push(s.name + ' (' + DAY_LONG[s.weekday] + ' ' + s.time + '): ' + busy.map(plShort_).join(', '));
  });
  if (created) bumpVersion_();
  if (report.length) {
    sendMail_(notifyTo_(), '⚠️ Serie lekcji: pominięte zajęte terminy', 'Pominięte terminy w seriach',
      'Przy dopisywaniu kolejnych tygodni lekcji cyklicznych te terminy były już zajęte, więc je pominąłem:',
      report.map((r) => ['Seria', r]), [{ label: 'Otwórz kalendarz', url: CONFIG.APP_URL }]);
  }
}

function maybeMaintenance_() {
  const today = todayStr_();
  const cache = CacheService.getScriptCache();
  if (cache.get('maint') === today) return;
  const p = props_();
  if (p.getProperty('MAINT_DAY') !== today) {
    const release = acquireLock_(100);
    if (!release) return;
    try {
      if (p.getProperty('MAINT_DAY') !== today) dailyMaintenance();
    } catch (e) {
      console.error(e);
    } finally {
      release();
    }
  }
  cache.put('maint', today, 21600);
}

/* ─── uczniowie ───
   Uczeń to właściwość skryptu stu_<id>. Starsze wpisy mają za id adres email (stu_jan@x.pl), nowe — losowe id
   („i…”), bo uczeń nie musi mieć emaila (nauczyciel dodaje go w panelu). Email jest w polu email (w starych
   wpisach — tylko w kluczu). Lekcja wskazuje ucznia polem tolStu; starsze lekcje dopasowujemy po emailu,
   a lekcje bez emaila — po imieniu. Po zmianie emaila albo imienia w panelu stare wartości zostają jako
   aliasy, więc wcześniejsze lekcje dalej należą do tego samego ucznia.
   Pola: name, email, phone, phoneDad, phoneMom, discord, price (zł za lekcję), length (min — długość lekcji,
   za którą jest ta cena), from (od kiedy liczyć płatności; brak = LEDGER_FROM), adj (ręczne zmiany salda
   { i, t, a, n }: a > 0 dopisane do zapłaty, a < 0 wpłata bez wskazania lekcji albo rabat),
   color, first, last, alias (dawne emaile), aliasName (dawne imiona). */

const PANEL_AHEAD_DAYS = 120;          // panel: tyle dni do przodu widać lekcje (opłacone z góry, wybór terminów)
let stuMemo_ = null;

function normName_(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }
function round2_(x) { return Math.round(Number(x) * 100) / 100; }
function isRealDate_(s) { return isDateStr_(s) && addDaysStr_(s, 0) === s; }

/** Wszyscy uczniowie naraz (raz na wykonanie): po id, po emailu (z dawnymi) i po imieniu. */
function stuIndex_() {
  if (stuMemo_) return stuMemo_;
  const all = props_().getProperties();
  const byId = {};
  Object.keys(all).forEach((k) => {
    if (k.indexOf('stu_') !== 0) return;
    let r = null;
    try { r = JSON.parse(all[k]); } catch (e) { r = null; }
    if (!r || typeof r !== 'object') return;
    const id = k.slice(4);
    r.id = id;
    if (typeof r.email !== 'string') r.email = id.indexOf('@') > 0 ? id : '';
    if (typeof r.name !== 'string') r.name = '';
    byId[id] = r;
  });
  const ids = Object.keys(byId).sort();
  const byEmail = {};
  ids.forEach((id) => { const e = byId[id].email; if (e && !byEmail[e]) byEmail[e] = id; });
  ids.forEach((id) => (byId[id].alias || []).forEach((e) => { if (e && !byEmail[e]) byEmail[e] = id; }));
  const byName = {};
  const byOldName = {};
  const add = (map, n, id) => {
    if (!n) return;
    const list = map[n] || (map[n] = []);
    if (list.indexOf(id) < 0) list.push(id);
  };
  ids.forEach((id) => {
    add(byName, normName_(byId[id].name), id);
    (byId[id].aliasName || []).forEach((n) => add(byOldName, normName_(n), id));
  });
  stuMemo_ = { byId: byId, byEmail: byEmail, byName: byName, byOldName: byOldName };
  return stuMemo_;
}

function getStudent_(email) {
  if (!email) return null;
  const ix = stuIndex_();
  const id = ix.byEmail[String(email).toLowerCase()];
  return id ? ix.byId[id] : null;
}
function studentById_(id) { return (id && stuIndex_().byId[id]) || null; }

/** Jedyny uczeń o tym imieniu (noEmail: tylko spośród uczniów bez emaila); najpierw obecne imiona, potem dawne. */
function studentByName_(name, noEmail) {
  const ix = stuIndex_();
  const n = normName_(name);
  if (!n) return null;
  const pick = (ids) => {
    const list = (ids || []).map((id) => ix.byId[id]).filter((r) => !noEmail || !r.email);
    return list.length === 1 ? list[0] : null;
  };
  return ix.byName[n] ? pick(ix.byName[n]) : pick(ix.byOldName[n]);
}

/** Uczeń, do którego należy lekcja (albo null): wskazany w lekcji, po emailu, po imieniu. */
function studentFor_(m) {
  if (!m || m.kind !== 'lesson' || m.people) return null;              // grupa należy do uczestników (expand_)
  const byStu = m.stu ? studentById_(m.stu) : null;
  if (byStu) return byStu;
  const byEmail = m.email ? getStudent_(m.email) : null;
  return byEmail || studentByName_(m.name, !!m.email);
}

/** Zapis ucznia (pod blokadą). Za długa historia korekt: najstarsze wpisy łączymy w jeden (limit 9 kB). */
function saveStudentRec_(r) {
  const out = { name: r.name || '', email: r.email || '' };   // email zawsze jawnie — stary klucz bywa adresem
  ['phone', 'phoneDad', 'phoneMom', 'discord', 'color', 'first', 'last', 'from'].forEach((k) => { if (r[k]) out[k] = r[k]; });
  if (typeof r.price === 'number') out.price = r.price;
  if (typeof r.length === 'number') out.length = r.length;
  if (r.alias && r.alias.length) out.alias = r.alias.slice(-5);
  if (r.aliasName && r.aliasName.length) out.aliasName = r.aliasName.slice(-5);
  if (r.adj && r.adj.length) out.adj = r.adj.slice();
  let json = JSON.stringify(out);
  while (json.length > 8600 && out.adj && out.adj.length > 1) {
    out.adj = foldAdj_(out.adj);
    json = JSON.stringify(out);
  }
  props_().setProperty('stu_' + r.id, json);
  stuMemo_ = null;
}
function foldAdj_(list) {
  const sorted = list.slice().sort((x, y) => x.t - y.t);
  const k = Math.min(10, sorted.length);
  const old = sorted.slice(0, k);
  const sum = round2_(old.reduce((s, x) => s + Number(x.a || 0), 0));
  const merged = sum ? [{ i: newId_('a'), t: old[old.length - 1].t, a: sum, n: 'Starsze wpisy (' + old.length + ') razem' }] : [];
  return merged.concat(sorted.slice(k));
}

/** Uczeń dla rezerwacji: wskazany w panelu (sid), po emailu, po imieniu — albo nowy. Wołaj pod blokadą.
    Zwraca { st, isNew }; isNew = ten email pierwszy raz trafił do ucznia (wtedy uczeń dostaje token). */
function ensureStudent_(info, isAdmin, sid) {
  const now = new Date().toISOString();
  const email = info.email || '';
  const known = !!studentAnywhere_(email);                 // znany email (także u innego nauczyciela) nie dostaje tokenu bez logowania
  let st = sid ? studentById_(sid) : null;
  if (!st && email) st = getStudent_(email);
  if (!st) st = studentByName_(info.name, !!email);        // np. uczeń dodany w panelu bez emaila — dostanie ten email
  let isNew = false;
  let r;
  if (st) {
    r = Object.assign({}, st);
    if (email && !r.email && !getStudent_(email)) { r.email = email; isNew = !known; }
    if (!r.name) r.name = info.name || '';
    if (!r.phone && info.phone) r.phone = info.phone;
    if (!r.color) r.color = pickColor_(email || info.name);
    r.last = now;
  } else {
    r = { id: newId_('i'), name: info.name || '', email: email, phone: info.phone || '', color: pickColor_(email || info.name), first: now, last: now };
    isNew = !!email && !known;
  }
  saveStudentRec_(r);
  if (email) props_().setProperty('tk_' + studentToken_(email), email);
  return { st: studentById_(r.id), isNew: isNew };
}

function studentView_(r) {
  return {
    id: r.id, email: r.email || '', name: r.name || '', phone: r.phone || '',
    key: studentKey_('id:' + r.id), color: r.color || colorFor_(r.email || r.name),
    price: typeof r.price === 'number' ? r.price : null,
    length: typeof r.length === 'number' ? r.length : null,
    discord: r.discord || ''
  };
}
function listStudents_() {
  const ix = stuIndex_();
  return Object.keys(ix.byId).map((id) => studentView_(ix.byId[id])).sort((a, b) => a.name.localeCompare(b.name, 'pl'));
}
/** Klucz ucznia dla bota Discord (łączy lekcje z uczniami po polu email): email albo „id:…” dla ucznia bez emaila. */
function feedKey_(st, email) { return st ? (st.email || 'id:' + st.id) : (email || ''); }

/* ─── rozliczenia (panel nauczyciela) ───
   Saldo ucznia liczy panel: każda lekcja od początku rozliczeń dolicza swoją kwotę w chwili, gdy się zaczyna;
   opłacona lekcja (tolPaid) już nie wisi; do tego ręczne korekty adj. Lekcje sprzed LEDGER_FROM (albo sprzed
   daty „from” ucznia) są rozliczone — tak było przed panelem. LEDGER_FROM ustawia się sam przy pierwszym
   użyciu (dzień wdrożenia), a nauczyciel może go zmienić w panelu. */

function ledgerFrom_() {
  let d = props_().getProperty('LEDGER_FROM');
  if (!isRealDate_(d)) {
    d = todayStr_();
    try { props_().setProperty('LEDGER_FROM', d); } catch (e) { /* zapiszemy następnym razem */ }
  }
  return d;
}
function ledgerFromFor_(st) { return st && isRealDate_(st.from) ? st.from : ledgerFrom_(); }
function isSettled_(m, st) { return dateOf_(m) < ledgerFromFor_(st); }

function adminOnly_(body) {
  const ctx = auth_(body);
  if (ctx.role !== 'admin' && ctx.staff) throw userError_('To panel innego nauczyciela.', 'OTHER_TEACHER', { own: ctx.staff });
  if (ctx.role !== 'admin') throw userError_('Zaloguj się ponownie do panelu nauczyciela.', 'AUTH');
  return ctx;
}
function moneyOrNull_(v, msg) {
  if (v === null || v === undefined || v === '') return null;
  const n = round2_(String(v).replace(',', '.'));
  if (!(n >= 0 && n <= 100000)) throw userError_(msg || 'Nieprawidłowa kwota.', 'AMOUNT');
  return n;
}
function studentGone_() { return userError_('Nie ma już tego ucznia — odśwież panel.', 'NOT_FOUND'); }

function panelStudent_(r) {
  const v = studentView_(r);
  v.phoneDad = r.phoneDad || '';
  v.phoneMom = r.phoneMom || '';
  v.from = isRealDate_(r.from) ? r.from : '';
  v.adj = (r.adj || []).map((x) => ({ i: x.i, t: x.t, a: x.a, n: x.n || '' }));
  v.first = r.first || '';
  v.last = r.last || '';
  return v;
}
function panelLesson_(m) {
  const st = studentFor_(m);
  const v = {
    id: m.id, s: m.s, e: m.e, dur: m.duration, name: m.name, email: m.email || '', sid: st ? st.id : '',
    paid: m.paid || '', paidAt: m.paidAt || '', amount: lessonAmount_(m, st), rec: !!m.seriesId
  };
  if (m.grp) { v.grp = m.grp; v.gid = splitRef_(m.id).id; if (typeof m.price === 'number') v.fixed = true; }
  if (isFree_(m)) v.free = true;
  return v;
}

/** Same lekcje (bez innych wydarzeń) z zakresu dat — z pamięci podręcznej i dziennika ostatnich zmian. */
function lessonModels_(from, to) {
  const key = 'lm2:' + version_() + ':' + from + ':' + to;
  const cache = CacheService.getScriptCache();
  const got = cache.getAll([key, JOURNAL_KEY]);
  journalMemo_ = parseJournal_(got[JOURNAL_KEY]);
  const keep = (m) => !!m && m.kind === 'lesson' && !m.allDay;
  if (got[key]) return applyJournal_(JSON.parse(got[key]), from, to, keep);
  const models = applyJournal_(listEvents_({
    timeMin: toDate_(from, '00:00').toISOString(),
    timeMax: toDate_(to, '00:00').toISOString(),
    privateExtendedProperty: 'tol=lesson'
  }).map(modelOf_).filter(keep), from, to, keep);
  const slim = models.map((m) => ({ id: m.id, kind: m.kind, s: m.s, e: m.e, duration: m.duration, name: m.name,
    email: m.email, stu: m.stu, seriesId: m.seriesId, paid: m.paid, paidAt: m.paidAt, type: m.type, people: m.people, price: m.price }));
  try { cache.put(key, JSON.stringify(slim), CONFIG.CACHE_SECONDS); } catch (e) { /* za duże do cache — trudno */ }
  return models;
}

/** Panel nauczyciela: uczniowie z danymi i korektami + lekcje od początku rozliczeń (i z 6 miesięcy do wykresu)
    do PANEL_AHEAD_DAYS dni naprzód. Saldo i zarobki liczy strona. */
function actionPanel_(body) {
  const ctx = adminOnly_(body);
  const today = todayStr_();
  const ledger = ledgerFrom_();
  const ix = stuIndex_();
  const p = ymd_(today);
  let from = new Date(Date.UTC(p[0], p[1] - 6, 1)).toISOString().slice(0, 10);
  [ledger].concat(Object.keys(ix.byId).map((id) => ix.byId[id].from)).forEach((d) => { if (isRealDate_(d) && d < from) from = d; });
  if (diffDays_(from, today) > 800) from = addDaysStr_(today, -800);
  const to = addDaysStr_(today, PANEL_AHEAD_DAYS);
  return {
    ok: true, version: version_(), now: localIso_(new Date()), today: today, ledgerFrom: ledger, from: from, to: to,
    config: publicConfig_(), notifyTo: notifyTo_(), staff: staffView_(ctx),
    teachers: ctx.owner ? liveTeachers_().map((t) => ({ id: t.id, name: t.name, state: t.state })) : [],
    students: Object.keys(ix.byId).map((id) => panelStudent_(ix.byId[id])).sort((a, b) => a.name.localeCompare(b.name, 'pl')),
    lessons: expandAll_(lessonModels_(from, to)).map(panelLesson_)
  };
}

/** Panel: nowy uczeń albo zmiana danych (wszystkie pola poza imieniem są opcjonalne). */
function actionStudentSave_(body) {
  adminOnly_(body);
  const s = body.student && typeof body.student === 'object' ? body.student : {};
  const name = clean_(s.name, 80);
  if (!name) throw userError_('Podaj imię i nazwisko (albo nick) ucznia.', 'NAME');
  const email = clean_(s.email, 120).toLowerCase();
  if (email && !isEmail_(email)) throw userError_('Nieprawidłowy adres email.', 'EMAIL');
  const price = moneyOrNull_(s.price, 'Nieprawidłowa kwota za lekcję.');
  let length = null;
  if (s.length !== null && s.length !== undefined && s.length !== '') {
    length = Math.round(Number(s.length));
    if (!(length >= 5 && length <= 600)) throw userError_('Długość lekcji: od 5 do 600 minut.', 'LENGTH');
  }
  const from = s.from ? String(s.from) : '';
  if (from && (!isRealDate_(from) || diffDays_(todayStr_(), from) > 366)) throw userError_('Nieprawidłowa data początku rozliczeń.', 'DATE');
  const fields = {
    name: name, email: email,
    phone: clean_(s.phone, 30), phoneDad: clean_(s.phoneDad, 30), phoneMom: clean_(s.phoneMom, 30),
    discord: clean_(s.discord, 64).replace(/^@+/, '').trim()
  };
  const id = withLock_(() => {
    const cur = s.id ? studentById_(String(s.id)) : null;
    if (s.id && !cur) throw studentGone_();
    if (email) {
      const other = getStudent_(email);
      if (other && other.email === email && (!cur || other.id !== cur.id)) {
        throw userError_('Ten email ma już uczeń: ' + other.name + '.', 'EMAIL_TAKEN');
      }
    }
    const now = new Date().toISOString();
    const r = cur ? Object.assign({}, cur) : { id: newId_('i'), color: pickColor_(email || name), first: now, last: now };
    Object.keys(fields).forEach((k) => { r[k] = fields[k]; });
    if (price === null) delete r.price; else r.price = price;
    if (length === null) delete r.length; else r.length = length;
    if (from) r.from = from; else delete r.from;
    if (cur) {
      // dawne email i imię zostają jako aliasy: wcześniejsze lekcje dalej należą do tego ucznia
      const alias = (cur.alias || []).concat(cur.email && cur.email !== email ? [cur.email] : []);
      const aliasName = (cur.aliasName || []).concat(cur.name && normName_(cur.name) !== normName_(name) ? [cur.name] : []);
      r.alias = alias.filter((x, i) => x !== email && alias.indexOf(x) === i);
      r.aliasName = aliasName.filter((x, i) => normName_(x) !== normName_(name) && aliasName.indexOf(x) === i);
    }
    if (email) {                                                       // nowy email przestaje być aliasem innego ucznia
      const ix = stuIndex_();
      Object.keys(ix.byId).forEach((oid) => {
        const o = ix.byId[oid];
        if (oid !== r.id && (o.alias || []).indexOf(email) >= 0) saveStudentRec_(Object.assign({}, o, { alias: o.alias.filter((x) => x !== email) }));
      });
    }
    saveStudentRec_(r);
    if (cur && (cur.email !== email || cur.name !== name)) {
      syncStudentLessons_({ id: r.id, email: email, name: name, oldEmail: cur.email, oldName: cur.name });
    }
    bumpVersion_();
    return r.id;
  });
  return { ok: true, student: panelStudent_(studentById_(id)) };
}

/** Po zmianie emaila albo imienia w panelu: przyszłe lekcje i serie ucznia dostają nowe dane — maile o zmianach
    idą na nowy adres, a uczeń zalogowany nowym emailem widzi swoje lekcje. Wołaj pod blokadą. */
function syncStudentLessons_(x) {
  const today = todayStr_();
  const now = localIso_(new Date());
  let n = 0;
  lessonModels_(today, addDaysStr_(today, PANEL_AHEAD_DAYS)).forEach((m) => {
    if (n >= 60 || m.s < now) return;
    const st = studentFor_(m);
    if (!st || st.id !== x.id) return;
    const it = lessonEvent_(m.id);
    if (!it) return;
    const p = it.extendedProperties.private;
    if (p.tolStu === x.id && p.tolName === x.name && (p.tolEmail || '') === x.email) return;
    const patch = { extendedProperties: { private: Object.assign({}, p, { tolStu: x.id, tolName: x.name, tolEmail: x.email }) } };
    if (p.tolName !== x.name) patch.summary = titleOf_({ name: x.name, type: m.type }, m.duration);
    try {
      journalUp_(Calendar.Events.patch(patch, CONFIG.CALENDAR_ID, it.id, { sendUpdates: 'none' }));
      n++;
    } catch (e) {
      console.error(e);                                                // jedna lekcja nie zatrzyma zapisu ucznia
    }
  });
  const all = props_().getProperties();
  Object.keys(all).filter((k) => k.indexOf('series_') === 0).forEach((k) => {
    let s = null;
    try { s = JSON.parse(all[k]); } catch (e) { return; }
    if (s.type === 'group') return;                                    // uczestników grupy czytamy na bieżąco z panelu
    const mine = s.stu ? s.stu === x.id
      : (x.oldEmail ? s.email === x.oldEmail : !s.email && normName_(s.name) === normName_(x.oldName));
    if (!mine) return;
    s.stu = x.id;
    s.name = x.name;
    s.email = x.email;
    saveSeries_(s);
  });
  return n;
}

/** Panel: usuwa ucznia (lekcje w kalendarzu zostają — odwołuje się je w kalendarzu). */
function actionStudentDelete_(body) {
  adminOnly_(body);
  const id = String(body.id || '');
  return withLock_(() => {
    if (!studentById_(id)) throw studentGone_();
    props_().deleteProperty('stu_' + id);
    stuMemo_ = null;
    bumpVersion_();
    return { ok: true, id: id };
  });
}

/** Panel: ręczna zmiana salda — dopisanie kwoty do zapłaty (amount > 0) albo odjęcie (amount < 0). */
function actionAdjust_(body) {
  adminOnly_(body);
  const id = String(body.id || '');
  const a = round2_(String(body.amount).replace(',', '.'));
  if (!isFinite(a) || !a || Math.abs(a) > 100000) throw userError_('Nieprawidłowa kwota.', 'AMOUNT');
  const note = clean_(body.note, 80);
  let t = Date.now();
  if (isRealDate_(body.date) && body.date !== todayStr_()) t = toDate_(body.date, '12:00').getTime();
  return withLock_(() => {
    const cur = studentById_(id);
    if (!cur) throw studentGone_();
    saveStudentRec_(Object.assign({}, cur, { adj: (cur.adj || []).concat([{ i: newId_('a'), t: t, a: a, n: note }]) }));
    bumpVersion_();
    return { ok: true, student: panelStudent_(studentById_(id)) };
  });
}

function actionAdjustDelete_(body) {
  adminOnly_(body);
  const id = String(body.id || '');
  const adjId = String(body.adjId || '');
  return withLock_(() => {
    const cur = studentById_(id);
    if (!cur) throw studentGone_();
    const list = cur.adj || [];
    if (!list.some((x) => x.i === adjId)) throw userError_('Tego wpisu już nie ma — odśwież panel.', 'GONE');
    saveStudentRec_(Object.assign({}, cur, { adj: list.filter((x) => x.i !== adjId) }));
    bumpVersion_();
    return { ok: true, student: panelStudent_(studentById_(id)) };
  });
}

/** Panel: wpłata. Zaznaczone lekcje (konkretne terminy) stają się opłacone (paid: false — cofnięcie), a kwota
    credit to wpłata bez wskazania lekcji (np. zaliczka) — zapisana uczniowi jako ujemna korekta salda. */
function actionPayLessons_(body) {
  adminOnly_(body);
  const ids = (Array.isArray(body.ids) ? body.ids : []).filter((x) => typeof x === 'string' && x).slice(0, 40);
  const paid = body.paid !== false;
  const credit = body.credit ? round2_(String(body.credit).replace(',', '.')) : 0;
  if (!(credit >= 0 && credit <= 100000)) throw userError_('Nieprawidłowa kwota wpłaty.', 'AMOUNT');
  if (!ids.length && !credit) throw userError_('Zaznacz lekcje albo wpisz kwotę.', 'EMPTY');
  const sid = String(body.id || '');
  return withLock_(() => {
    const st = sid ? studentById_(sid) : null;
    if (credit && !st) throw studentGone_();
    const done = [];
    ids.forEach((id) => {
      const it = lessonEvent_(splitRef_(id).id);
      const cur = it && payOf_(it, id);
      if (!cur) return;
      if (!!cur.paid !== paid) patchPaid_(it, paid ? 'manual' : '', undefined, id);
      done.push(id);
    });
    if (credit) {
      saveStudentRec_(Object.assign({}, st, {
        adj: (st.adj || []).concat([{ i: newId_('a'), t: Date.now(), a: -credit, n: clean_(body.note, 80) || 'Wpłata' }])
      }));
      bumpVersion_();
    }
    return {
      ok: true, done: done, missing: ids.filter((x) => done.indexOf(x) < 0),
      student: st ? panelStudent_(studentById_(st.id)) : null
    };
  });
}

/** Panel: przypisanie lekcji (np. starszych, bez emaila) do ucznia. */
function actionLinkLessons_(body) {
  adminOnly_(body);
  const ids = (Array.isArray(body.ids) ? body.ids : []).filter((x) => typeof x === 'string' && x).slice(0, 60);
  const sid = String(body.id || '');
  if (!ids.length) throw userError_('Brak lekcji do przypisania.', 'EMPTY');
  return withLock_(() => {
    if (!studentById_(sid)) throw studentGone_();
    let n = 0;
    ids.forEach((id) => {
      const it = lessonEvent_(splitRef_(id).id);
      if (!it) return;
      const p = it.extendedProperties.private;
      let add = { tolStu: sid };
      if (p.tolType === 'group') {                                     // uczestnik, którego usunięto z panelu
        const people = peopleOf_(p);
        const x = people.filter((y) => studentKey_('id:' + y.s) === splitRef_(id).key)[0];
        if (!x || people.some((y) => y.s === sid)) return;
        x.s = sid;
        add = peopleProps_(people);
      }
      const priv = Object.assign({}, p, add);
      journalUp_(Calendar.Events.patch({ extendedProperties: { private: priv } }, CONFIG.CALENDAR_ID, it.id, { sendUpdates: 'none' }));
      n++;
    });
    bumpVersion_();
    return { ok: true, linked: n };
  });
}

/** Odwołana opłacona lekcja: jej kwota zostaje uczniowi jako nadpłata (ujemny wpis w panelu), żeby wpłata nie
    zniknęła razem z lekcją. Wołaj pod blokadą. Zwraca łączną kwotę w zł (0, gdy nic nie zapisano). */
function creditCancelled_(list) {
  const by = {};
  let total = 0;
  list.forEach((m) => {
    const st = studentFor_(m);
    if (!st || isSettled_(m, st)) return;
    const a = lessonAmount_(m, st);
    if (!a) return;
    const p = ymd_(dateOf_(m));
    (by[st.id] = by[st.id] || []).push({ i: newId_('a'), t: Date.now(), a: -a, n: 'Opłacona lekcja odwołana: ' + pad_(p[2]) + '.' + pad_(p[1]) + ' ' + m.s.slice(11, 16) });
    total += a;
  });
  Object.keys(by).forEach((id) => {
    const st = studentById_(id);
    if (st) saveStudentRec_(Object.assign({}, st, { adj: (st.adj || []).concat(by[id]) }));
  });
  return round2_(total);
}

/** Panel: od kiedy liczyć płatności (dla uczniów bez własnej daty). */
function actionSetLedgerFrom_(body) {
  adminOnly_(body);
  const d = String(body.date || '');
  if (!isRealDate_(d) || diffDays_(todayStr_(), d) > 366) throw userError_('Nieprawidłowa data.', 'DATE');
  return withLock_(() => {
    props_().setProperty('LEDGER_FROM', d);
    bumpVersion_();
    return { ok: true, ledgerFrom: d };
  });
}

/** Panel: przeniesienie uczniów i sald ze starej aplikacji Rejestr Lekcji (dane z przeglądarki nauczyciela).
    Wiersz: { id (istniejący uczeń albo '' = nowy), name, price, count (lekcje do zapłaty; < 0 = nadpłata) }. */
function actionImportStudents_(body) {
  adminOnly_(body);
  const rows = (Array.isArray(body.rows) ? body.rows : []).slice(0, 80).map((x) => ({
    id: typeof x.id === 'string' ? x.id.slice(0, 140) : '',
    name: clean_(x.name, 80),
    price: moneyOrNull_(x.price, 'Nieprawidłowa cena: ' + clean_(x.name, 40) + '.'),
    count: Math.max(-999, Math.min(999, Math.round(Number(x.count) || 0)))
  })).filter((x) => x.name);
  if (!rows.length) throw userError_('Brak danych do przeniesienia.', 'EMPTY');
  return withLock_(() => {
    let created = 0;
    let moved = 0;
    rows.forEach((x) => {
      const st = x.id ? studentById_(x.id) : null;
      const now = new Date().toISOString();
      const r = st ? Object.assign({}, st) : { id: newId_('i'), name: x.name, email: '', color: pickColor_(x.name), first: now, last: now };
      if (!st) created++;
      if (typeof r.price !== 'number' && x.price) r.price = x.price;
      const p = x.price || (typeof r.price === 'number' ? r.price : 0);
      if (x.count && p) {
        r.adj = (r.adj || []).concat([{
          i: newId_('a'), t: Date.now(), a: round2_(x.count * p),
          n: (x.count > 0 ? 'Zaległe z Rejestru Lekcji: ' : 'Nadpłata z Rejestru Lekcji: ') + Math.abs(x.count) + ' × ' + String(p).replace('.', ',') + ' zł'
        }]);
        moved++;
      }
      saveStudentRec_(r);
    });
    bumpVersion_();
    return { ok: true, created: created, moved: moved };
  });
}

function meInfo_(ctx) {
  const cache = CacheService.getScriptCache();
  const key = 'me3:' + version_() + ':' + ctx.email;
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  const now = new Date();
  const until = new Date(now.getTime() + 180 * 864e5);
  const keep = (m) => m && m.kind === 'lesson' && m.email === ctx.email;
  const lessonsHere = () => applyJournal_(listEvents_({
    timeMin: now.toISOString(),
    timeMax: until.toISOString(),
    privateExtendedProperty: 'tolEmail=' + ctx.email
  }).map(modelOf_).filter(keep), localIso_(now), localIso_(until), keep).concat(groupsWith_(ctx.email, now, until));
  // uczeń widzi razem lekcje u wszystkich swoich nauczycieli (i zawsze u oglądanego oraz głównego)
  const seen = teacher_().id;
  const upcoming = [].concat.apply([], eachTeacher_((t) => {
    if (t.id !== seen && !t.main && !getStudent_(ctx.email)) return [];
    const who = Object.assign({}, ctx, { role: ctx.owner || ctx.staff === teacherId_ ? 'admin' : 'student' });
    try {
      return lessonsHere().map((m) => Object.assign(viewOf_(m, who), { teacher: t.id }));
    } catch (e) {
      if (t.id === seen) throw e;
      console.error(e);                                                // kłopot z kalendarzem innego nauczyciela nie psuje tego
      return [];
    }
  })).sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : 0)).slice(0, 60);
  const me = { email: ctx.email, name: ctx.name, upcoming: upcoming };
  try { cache.put(key, JSON.stringify(me), CONFIG.CACHE_SECONDS); } catch (e) { /* trudno */ }
  return me;
}

/* ─── co kto widzi ─── */

/** Spotkanie grupowe: wszyscy widzą nazwę i skrócone imiona (rodzic musi móc wybrać, za kogo płaci),
    uczestnik — swoje pełne dane, nauczyciel — wszystko. */
function groupView_(m, ctx) {
  const admin = ctx.role === 'admin';
  const all = expand_(m);
  const me = ctx.email ? all.filter((x) => x.email === ctx.email)[0] || null : null;
  const who = 'grp|' + normName_(m.name);
  const v = {
    id: m.id, kind: 'lesson', type: 'group', s: m.s, e: m.e, duration: m.duration, count: all.length,
    color: m.color || colorFor_(who), key: studentKey_(who), recurring: !!m.seriesId,
    name: CONFIG.PUBLIC_NAMES === 'hidden' && !admin && !me ? 'Zajęte' : m.name
  };
  if (isFree_(m)) v.free = true;
  let sum = null;
  const settled = {};
  v.people = all.map((x, i) => {
    const st = studentFor_(x);
    const name = admin || x === me ? x.name : publicName_(x.name);
    const o = { ref: x.id, name: name === 'Zajęte' ? 'Uczestnik ' + (i + 1) : name };
    if (x.paid) o.paid = true;
    if (x === me) o.me = true;
    if (isSettled_(x, st)) settled[x.id] = o.settled = true;
    if (admin) {
      o.sid = x.stu;
      o.email = x.email;
      o.phone = x.phone || (st && st.phone) || '';
      o.amount = lessonAmount_(x, st);
      if (x.paid) o.paidVia = x.paid;
      if (o.amount !== null) sum = round2_((sum || 0) + o.amount);
    }
    return o;
  });
  const mineOrAll = me && !admin ? [me] : all;
  if (mineOrAll.length && mineOrAll.every((x) => x.paid)) v.paid = true;
  if (admin || me) {
    const owner = ownerEmail_(m);
    v.topic = m.topic;
    v.mine = !!me;
    v.canEdit = admin || owner === ctx.email;
    v.canLeave = !!me && !v.canEdit;
    if (mineOrAll.length && mineOrAll.every((x) => settled[x.id])) v.settled = true;
  }
  if (admin) {
    v.amount = sum;
    v.price = typeof m.price === 'number' ? m.price : null;
  }
  return v;
}

function viewOf_(m, ctx) {
  if (m.kind === 'lesson' && m.people) return groupView_(m, ctx);
  if (m.kind === 'lesson') {
    const st = studentFor_(m);
    const who = st ? 'id:' + st.id : (m.email || m.name);
    const v = {
      id: m.id, kind: 'lesson', s: m.s, e: m.e, duration: m.duration,
      color: m.color || colorFor_(who), key: studentKey_(who), recurring: !!m.seriesId
    };
    if (m.type) v.type = m.type;
    if (isFree_(m)) v.free = true;
    if (m.paid) v.paid = true;
    const mine = !!(ctx.email && m.email && m.email === ctx.email);
    if (ctx.role === 'admin' || mine) {
      v.name = m.name;
      v.email = m.email;
      v.phone = m.phone;
      v.topic = m.topic;
      v.mine = mine;
      v.canEdit = true;
      if (isSettled_(m, st)) v.settled = true;                         // sprzed początku rozliczeń w panelu
      if (ctx.role === 'admin') {
        if (m.paid) v.paidVia = m.paid;
        v.amount = lessonAmount_(m, st);
        if (st) {
          v.sid = st.id;
          if (st.name) v.name = st.name;                                 // imię poprawione w panelu
          if (!v.email && st.email) v.email = st.email;
          if (!v.phone && st.phone) v.phone = st.phone;
        }
      }
    } else {
      v.name = publicName_(m.name);
    }
    return v;
  }
  if (ctx.role === 'admin') {
    return { id: m.id, kind: 'busy', allDay: !!m.allDay, s: m.s, e: m.e, duration: m.duration, title: m.title, color: m.color };
  }
  if (m.allDay) {
    return CONFIG.ALL_DAY_BLOCKS ? { id: 'x' + hmac_(m.id + m.s, 8), kind: 'busy', allDay: true, s: m.s, e: m.e, title: 'Niedostępny' } : null;
  }
  const c = clipToHours_(m);
  return c ? { id: 'x' + hmac_(m.id + m.s, 8), kind: 'busy', s: c.s, e: c.e, duration: c.duration, title: 'Zajęte' } : null;
}

/** Uczniowie widzą cudze wydarzenia tylko w godzinach, w których danego dnia są lekcje. */
function clipToHours_(m) {
  const d = m.s.slice(0, 10);
  if (m.e.slice(0, 10) !== d) return { s: m.s, e: m.e, duration: m.duration };
  const ranges = rangesFor_(d);
  if (!ranges.length) return null;
  const lo = Math.min.apply(null, ranges.map((r) => toMin_(r[0])));
  const hi = Math.max.apply(null, ranges.map((r) => toMin_(r[1])));
  const a = Math.max(toMin_(m.s.slice(11, 16)), lo);
  const b = Math.min(toMin_(m.e.slice(11, 16)), hi);
  if (b <= a) return null;
  return { s: d + 'T' + fromMin_(a), e: d + 'T' + fromMin_(b), duration: b - a };
}

function publicName_(name) {
  const n = String(name || '').trim();
  if (CONFIG.PUBLIC_NAMES === 'full') return n;
  if (CONFIG.PUBLIC_NAMES === 'hidden' || !n) return 'Zajęte';
  const parts = n.split(/\s+/);
  return parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1].charAt(0).toUpperCase() + '.' : parts[0];
}

function firstName_(name) { return String(name || '').trim().split(/\s+/)[0]; }

function publicConfig_() {
  return {
    dayStart: CONFIG.DAY_START,
    dayEnd: CONFIG.DAY_END,
    durations: CONFIG.DURATIONS,
    custom: { min: CONFIG.DURATION_MIN, max: CONFIG.DURATION_MAX },      // strona pokazuje nowe opcje, gdy backend je zna
    group: { max: CONFIG.GROUP_MAX_BY_STUDENT, maxAdmin: CONFIG.GROUP_MAX_PEOPLE },
    intro: { durations: CONFIG.INTRO_DURATIONS, max: CONFIG.INTRO_MAX_MIN },
    slotStep: CONFIG.SLOT_STEP_MIN,
    minNoticeMin: CONFIG.MIN_NOTICE_MIN,
    maxDaysAhead: CONFIG.MAX_DAYS_AHEAD,
    seriesWeeks: CONFIG.SERIES_WEEKS_OPTIONS,
    maxSeriesWeeks: CONFIG.MAX_SERIES_WEEKS,
    publicNames: CONFIG.PUBLIC_NAMES,
    allDayBlocks: CONFIG.ALL_DAY_BLOCKS,
    vapidPublicKey: CONFIG.PUSH_ENABLED ? vapidPublicSafe_() : null,
    availability: availability_().days,
    limits: availability_().limits || {},
    pay: { account: CONFIG.PAY_ACCOUNT, recipient: CONFIG.PAY_RECIPIENT, card: cardOn_(), off: payMode_() === 'off' },
    teacher: { id: teacher_().id, name: teacher_().name, about: teacher_().about || '', open: teacher_().state === 'on' },
    teachers: publicTeachers_()
  };
}

/* ─── godziny dostępności ─── */

let availMemo_ = null;
function availability_() {
  if (availMemo_) return availMemo_;
  let a = null;
  try { a = JSON.parse(props_().getProperty('AVAIL') || 'null'); } catch (e) { a = null; }
  if (!a || !a.days) {
    a = { days: {} };
    // bez własnych godzin (także nowy nauczyciel): codziennie od DAY_START do DAY_END
    for (let d = 0; d < 7; d++) a.days[d] = [[CONFIG.DAY_START, CONFIG.DAY_END]];
  }
  availMemo_ = a;
  return a;
}
function rangesFor_(date) { return availability_().days[weekdayOf_(date)] || []; }
/** Limit minut lekcji w danym dniu (z panelu) albo null, gdy bez limitu. */
function limitFor_(date) {
  const v = (availability_().limits || {})[weekdayOf_(date)];
  return v ? Number(v) : null;
}
/** Suma minut lekcji w podanych dniach (bez lekcji o excludeIds). */
function lessonLoad_(dates, excludeIds) {
  const load = {};
  if (!dates.length) return load;
  const sorted = dates.slice().sort();
  rangeModels_(sorted[0], addDaysStr_(sorted[sorted.length - 1], 1)).forEach((m) => {
    if (m.kind !== 'lesson' || excludeIds.indexOf(m.id) >= 0) return;
    const d = dateOf_(m);
    load[d] = (load[d] || 0) + (m.duration || 0);
  });
  return load;
}
/** Czy przeniesienie lekcji (moves: {m, date, dur}) przekroczy limit któregoś dnia?
    Blokujemy tylko dni, w których suma rośnie ponad limit (dzień już przepełniony przez nauczyciela nie blokuje przesunięcia w obrębie dnia). */
function overLimit_(moves) {
  const after = {};
  const before = {};
  moves.forEach((x) => {
    after[x.date] = (after[x.date] || 0) + x.dur;
    const od = dateOf_(x.m);
    before[od] = (before[od] || 0) + x.m.duration;
  });
  const ds = Object.keys(after).filter((d) => limitFor_(d) !== null);
  if (!ds.length) return null;
  const load = lessonLoad_(ds, moves.map((x) => x.m.id));
  for (let i = 0; i < ds.length; i++) {
    const d = ds[i];
    const total = (load[d] || 0) + after[d];
    if (total > limitFor_(d) && total > (load[d] || 0) + (before[d] || 0)) return { date: d, used: load[d] || 0 };
  }
  return null;
}
function limitMsg_(date, used) {
  const lim = limitFor_(date);
  const left = Math.max(0, lim - used);
  return cap_(DAY_PLURAL_W[weekdayOf_(date)]) + ' można mieć najwyżej ' + hoursLabel_(lim) + ' lekcji dziennie — ' +
    (left ? 'w ' + plShort_(date) + ' zostało tylko ' + hoursLabel_(left) + '.' : plShort_(date) + ' jest już pełny.');
}
function hoursLabel_(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h && m ? h + ' h ' + m + ' min' : h ? h + ' h' : m + ' min';
}
function fitsAvailability_(date, time, dur) {
  const a = toMin_(time);
  return rangesFor_(date).some((r) => toMin_(r[0]) <= a && a + dur <= toMin_(r[1]));
}

/* ═══════════════════════════════════════════════════════════════════════
   MAILE
   ═══════════════════════════════════════════════════════════════════════ */

/** Powiadomienia o lekcjach: do nauczyciela, którego dotyczą (główny: NOTIFY_EMAILS). */
function notifyTo_() { return (teacherId_ && teacher_().email) || ownerMail_(); }
function ownerMail_() {
  return CONFIG.NOTIFY_EMAILS && CONFIG.NOTIFY_EMAILS.length
    ? CONFIG.NOTIFY_EMAILS.join(',')
    : Session.getEffectiveUser().getEmail();
}

function actorLabel_(ctx) {
  if (ctx.role === 'admin') return ctx.owner && teacherId_ ? 'administrator (panel)' : 'nauczyciel (panel)';
  return 'uczeń przez stronę';
}

function teacherMail_(ctx, subject, title, intro, rows, ctas) {
  if (ctx.role === 'admin' && !CONFIG.NOTIFY_ON_ADMIN_ACTIONS) return;
  sendMail_(notifyTo_(), subject, title, intro, rows.concat([['Zmianę zrobił(a)', actorLabel_(ctx)]]), ctas);
}

function studentMail_(email, subject, title, intro, rows, ctas, note) {
  if (!CONFIG.SEND_STUDENT_EMAILS || !email) return;
  if (notifyTo_().split(',').indexOf(email) >= 0) return;          // nauczyciel dostaje już swoją wersję
  const who = manyTeachers_() || teacherId_ ? [['Nauczyciel', teacher_().name]] : [];
  sendMail_(email, subject, title, intro, who.concat(rows), ctas, note);
}

function manageCta_(email) {
  return { label: 'Moje lekcje — zarządzaj', url: CONFIG.APP_URL + '?moje=' + studentToken_(email) + teacherQuery_() };
}
function weekCta_(date) {
  return { label: 'Otwórz kalendarz', url: weekUrl_(date) };
}

/** Napisy w mailach wg rodzaju spotkania. */
function kindText_(m) {
  if (m.people) return { ico: '👥', news: 'Nowe spotkanie grupowe', booked: 'Spotkanie grupowe zarezerwowane', who: 'Grupa', of: 'spotkania grupowego', yours: 'spotkanie grupowe „' + m.name + '” jest zapisane.' };
  if (m.type === 'intro') return { ico: '🎁', news: 'Nowe darmowe spotkanie', booked: 'Darmowe spotkanie zarezerwowane', who: 'Uczeń', of: 'spotkania', yours: 'darmowe spotkanie poznawcze jest zapisane.' };
  return { ico: '🆕', news: 'Nowa lekcja', booked: 'Lekcja zarezerwowana', who: 'Uczeń', of: 'lekcji', yours: '' };
}
function namesOf_(m, full) {
  return expand_(m).map((x) => (full ? x.name : publicName_(x.name))).filter((n) => n && n !== 'Zajęte').join(', ');
}

function mailBooked_(info, created, skipped, weeks, ctx) {
  if (!created.length) return;
  const k = kindText_(info);
  const people = expand_(created[0]);
  const first = created[0];
  const d = dateOf_(first);
  const t = first.s.slice(11, 16);
  const dur = first.duration;
  const series = weeks !== 1;
  const when = series
    ? 'co tydzień: ' + DAY_ACC[weekdayOf_(d)] + ', ' + t + ' (' + dur + ' min)'
    : plLong_(d) + ', ' + t + '–' + first.e.slice(11, 16) + ' (' + dur + ' min)';
  // same daty w jednej zawijanej linii (godzina jest w „Termin”) — na telefonie zamiast długiej kolumny
  const listHtml = { html: created.map((m) => '<span style="white-space:nowrap;">' + esc_(plShort_(dateOf_(m))) + '</span>').join(' · ') };
  const rows = [[k.who, info.name], ['Termin', when]];
  if (info.type === 'intro') rows.push(['Cena', 'bezpłatnie — pierwsze, poznawcze spotkanie']);
  if (series) {
    rows.push(['Liczba lekcji', created.length + (weeks === 0 ? ' (do odwołania — kolejne dopisują się same)' : '')]);
    rows.push(['Daty', listHtml]);
  }
  if (skipped.length) rows.push(['Pominięte (zajęte)', skipped.map(plShort_).join(', ')]);
  const contact = [];
  if (info.email) contact.push(['Email', info.email]);
  if (info.phone) contact.push(['Telefon', info.phone]);
  if (info.people) {
    contact.push(['Uczestnicy (' + people.length + ')', { html: people.map((x) => esc_(x.name + (x.email ? ' · ' + x.email : '') + (x.phone ? ' · ' + x.phone : ''))).join('<br>') }]);
    contact.push(['Cena od osoby', typeof info.price === 'number' ? fmtPln_(Math.round(info.price * 100))
      : 'nie ustawiona — każdy płaci swoją stawkę jak za lekcję indywidualną (zmienisz w kalendarzu: kliknij spotkanie → Uczestnicy)']);
  }
  if (info.topic) contact.push(['Temat', info.topic]);

  teacherMail_(ctx,
    (series ? '🔁 Nowa seria lekcji: ' : k.ico + ' ' + k.news + ': ') + info.name + ' — ' + (series ? DAY_SHORT[weekdayOf_(d)] + ' ' + t : plShort_(d) + ' ' + t) + ' (' + dur + ' min)',
    series ? 'Nowa seria lekcji' : k.news,
    info.people ? (series ? 'Spotkania grupowe co tydzień' : 'Spotkanie grupowe') + ' „' + info.name + '” w kalendarzu.'
      : info.name + (series ? ' zarezerwował(a) lekcje cykliczne.' : info.type === 'intro' ? ' zarezerwował(a) darmowe spotkanie poznawcze.' : ' zarezerwował(a) lekcję.'),
    rows.concat(contact), [weekCta_(d)]);

  const own = info.people ? [['Grupa', info.name]].concat(rows.slice(1), [['Uczestnicy', namesOf_(created[0], false)]]) : rows.slice(1);
  people.filter((x) => x.email).forEach((x) => {
    studentMail_(x.email,
      '✅ ' + (series ? 'Seria lekcji zarezerwowana — ' + DAY_SHORT[weekdayOf_(d)] + ' ' + t : k.booked + ' — ' + plShort_(d) + ' ' + t),
      series ? 'Lekcje zarezerwowane!' : k.booked + '!',
      'Cześć ' + firstName_(x.name) + '! ' + (k.yours && !series ? 'Twoje ' + k.yours : series ? 'Twoje lekcje cykliczne są zapisane.' : 'Twoja lekcja jest zapisana.') +
      ' Zaproszenie znajdziesz też w Kalendarzu Google.',
      own, [manageCta_(x.email)],
      info.people ? 'Z linku „Moje lekcje” zapłacisz za swoje miejsce albo wypiszesz się ze spotkania. Nie przekazuj go innym osobom.'
        : 'Z linku „Moje lekcje” możesz zmienić termin lekcji albo ją odwołać. Nie przekazuj go innym osobom.');
  });
  const at = pushAt_(d, t) + (series ? ', co tydzień' : '');
  const day = (series ? 'od ' : '') + pushDate_(d) + ', ' + dur + ' min';
  const what = (series ? 'Wpisane ' : info.people || info.type === 'intro' ? 'Wpisane ' : 'Wpisana ')
    + (info.people || info.type === 'intro' ? (series ? 'spotkania' : 'spotkanie') : series ? 'lekcje' : 'lekcja') + ': ' + at;
  const pic = { s: first.s, m: dur, w: series ? 1 : 0 };
  const own1 = { url: lessonUrl_(d, first.id), tag: 'book-' + first.id };
  pushTeacher_(ctx, Object.assign({ k: 'nrez', b: ['pokaz'], title: ctx.role === 'admin' ? what : 'Rezerwacja na ' + at,
    body: info.name + ', ' + day + '.', d: Object.assign({ kto: info.name }, pic) }, own1));
  people.forEach((x) => {
    if (ctx.email !== x.email && (ctx.role === 'admin' || info.people)) {
      pushStudent_(x.email, Object.assign({ k: 'nowa', b: info.people ? ['pokaz'] : ['pokaz', 'termin'], title: what,
        body: cap_(day) + ', ' + (info.people ? info.name + ', ' : '') + teacher_().name + '.', d: Object.assign({ kto: teacher_().name }, pic) }, own1));
    }
  });
}

/** Zmiana składu grupy: dodani i wypisani dostają maila, nauczyciel — podsumowanie. */
function mailGroup_(L, ctx, following, added, out, credited) {
  const when = whenOf_(L);
  const scope = following ? ' i następne' : '';
  const left = out.filter((x) => x.s === L.s);
  if (!added.length && !left.length) return;
  const rows = [['Grupa', L.name], ['Termin', when + scope]];
  const names = (list) => list.map((x) => x.name).join(', ');
  const what = [];
  if (added.length) what.push(['Dopisani', names(added)]);
  if (left.length) what.push(['Wypisani', names(left)]);
  if (credited) what.push(['Płatność', fmtPln_(Math.round(credited * 100)) + ' za opłacone miejsca zostało jako nadpłata (panel nauczyciela). Jeśli oddajesz pieniądze, usuń ten wpis w panelu.']);
  const title = (added.length ? '+ ' + names(added) : '') + (added.length && left.length ? ' · ' : '') + (left.length ? '− ' + names(left) : '');
  teacherMail_(ctx, '👥 ' + L.name + ': ' + title + ' — ' + when, 'Zmiana uczestników', 'Zmienił się skład spotkania grupowego.', rows.concat(what), [weekCta_(dateOf_(L))]);
  const tell = (kind, list, subject, head, text) => list.filter((x) => x.email).forEach((x) => {
    studentMail_(x.email, subject + when, head, 'Cześć ' + firstName_(x.name) + '! ' + text, rows, [manageCta_(x.email)]);
    if (ctx.email !== x.email) {
      pushStudent_(x.email, { k: kind, b: kind === 'nowa' ? ['pokaz'] : ['nowa'], title: (kind === 'nowa' ? 'Wpisane spotkanie: ' : 'Wypisanie ze spotkania: ') + pushAt_(dateOf_(L), L.s.slice(11, 16)),
        body: pushDate_(dateOf_(L)) + scope + ', ' + L.duration + ' min, ' + L.name + ', ' + teacher_().name + '.', d: { s: L.s, m: L.duration, kto: teacher_().name },
        url: lessonUrl_(dateOf_(L), L.id), tag: 'grp-' + L.id });
    }
  });
  tell('nowa', added, '👥 Spotkanie grupowe: ', 'Masz nowe spotkanie grupowe', 'Jesteś na liście spotkania grupowego.');
  tell('odwolana', left, '❌ Wypisano Cię ze spotkania: ', 'Wypisano Cię ze spotkania', 'Nie ma Cię już na liście tego spotkania grupowego.');
  pushTeacher_(ctx, { c: 'zmiana', title: L.name + ': ' + title, body: when + scope, url: lessonUrl_(dateOf_(L), L.id), tag: 'grp-' + L.id });
}

function mailMoved_(L, plan, ctx, following, left) {
  const first = plan[0];
  const oldWhen = plShort_(dateOf_(L)) + ' ' + L.s.slice(11, 16) + ' (' + L.duration + ' min)';
  const newWhen = plShort_(first.slot.date) + ' ' + first.slot.time + ' (' + first.slot.dur + ' min)';
  const more = following && plan.length > 1 ? ' + ' + (plan.length - 1) + ' kolejnych' : '';
  const k = kindText_(L);
  const rows = [[k.who, L.name], ['Było', oldWhen], ['Jest', newWhen + more]];
  if (following) rows.push(['Zakres', 'ta i wszystkie następne lekcje z serii']);
  if (left && left.length) rows.push(['Bez zmian (nowy termin zajęty)', left.map(plShort_).join(', ')]);
  teacherMail_(ctx, '✏️ Zmiana terminu: ' + L.name + ' — ' + oldWhen + ' → ' + newWhen + more,
    'Zmiana terminu lekcji', L.name + ' — lekcja ma nowy termin.', rows, [weekCta_(first.slot.date)]);
  const people = expand_(L);
  people.forEach((x) => studentMail_(x.email, '✏️ Nowy termin ' + k.of + ': ' + newWhen, 'Nowy termin ' + k.of,
    'Cześć ' + firstName_(x.name) + '! Termin ' + (L.people ? 'spotkania grupowego „' + L.name + '”' : 'Twojej lekcji') + ' został zmieniony.', rows.slice(1), [manageCta_(x.email)]));
  const was = 'Zamiast ' + pushDay_(dateOf_(L)) + ', ' + L.s.slice(11, 16) + (following && plan.length > 1 ? ', razem z następnymi' : '') + '. ';
  const pic = { s: first.slot.date + 'T' + first.slot.time, m: first.slot.dur, s0: L.s };
  const n = { k: 'zmiana', title: 'Zmiana: ' + pushAt_(first.slot.date, first.slot.time), url: lessonUrl_(first.slot.date, L.id), tag: 'move-' + L.id };
  people.forEach((x) => {
    if (ctx.email !== x.email) {
      pushStudent_(x.email, Object.assign({ b: L.people ? ['pokaz'] : ['pokaz', 'termin'], body: was + teacher_().name + ', ' + first.slot.dur + ' min.', d: Object.assign({ kto: teacher_().name }, pic) }, n));
    }
  });
  pushTeacher_(ctx, Object.assign({ b: ['pokaz'], body: was + L.name + ', ' + first.slot.dur + ' min.', d: Object.assign({ kto: L.name }, pic) }, n));
}

/** Terminy przeniesionych lekcji do maila: { short, rows }. list = [{ date, time, dur }] po kolei. */
function transferWhen_(list, label) {
  const a = list[0];
  const n = list.length;
  const even = list.every((x) => x.time === a.time && weekdayOf_(x.date) === weekdayOf_(a.date));
  const at = (x) => plShort_(x.date) + (even ? '' : ' ' + x.time);
  if (n === 1) return { short: plShort_(a.date) + ' ' + a.time, rows: [[label, plLong_(a.date) + ', ' + a.time + ' (' + a.dur + ' min)']] };
  return {
    short: even ? DAY_SHORT[weekdayOf_(a.date)] + ' ' + a.time + ', co tydzień' : 'od ' + plShort_(a.date) + ' ' + a.time,
    rows: [[label, even ? 'co tydzień: ' + DAY_ACC[weekdayOf_(a.date)] + ', ' + a.time + ' (' + a.dur + ' min)' : 'od ' + plLong_(a.date)],
      ['Daty (' + n + ')', { html: list.map((x) => '<span style="white-space:nowrap;">' + esc_(at(x)) + '</span>').join(' · ') }]]
  };
}

/** Lekcje przeszły do innego nauczyciela: mail dla ucznia i dla obu nauczycieli. */
function mailTransferred_(ctx, job) {
  const go = job.go;
  const L = go[0].m;
  const N = go[0].made;
  const k = kindText_(L);
  const many = go.length > 1;
  const was = transferWhen_(go.map((p) => ({ date: dateOf_(p.m), time: p.m.s.slice(11, 16), dur: p.m.duration })), 'Poprzednio');
  const now = transferWhen_(go.map((p) => p.slot), 'Termin');
  const left = (label) => (job.left.length ? [[label, job.left.map((p) => plShort_(dateOf_(p.m)) + ' ' + p.m.s.slice(11, 16)).join(', ')]] : []);
  const paid = expandAll_(go.map((p) => p.m)).filter((x) => x.paid).length;
  const free = isFree_(L);
  const what = L.people ? (many ? 'Spotkania grupowe' : 'Spotkanie grupowe') : many ? 'Lekcje' : 'Lekcja';
  const date = go[0].slot.date;
  const payee = (id) => withTeacher_(id, () => payMode_() + '|' + CONFIG.PAY_ACCOUNT);
  const newPay = !free && payee(job.from.id) !== payee(job.to.id);

  withTeacher_(job.from.id, () => {
    teacherMail_(ctx, '➡️ ' + what + ' u innego nauczyciela: ' + L.name + ' → ' + job.to.name, what + ' u innego nauczyciela',
      L.name + ': od teraz prowadzi ' + job.to.name + '.',
      [[k.who, L.name], ['Nowy nauczyciel', job.to.name]].concat(was.rows, left('Zostają u Ciebie')), [weekCta_(dateOf_(L))]);
    pushTeacher_(ctx, { k: 'nauczyciel', c: 'zmiana', b: ['pokaz'], title: 'Zmiana nauczyciela: ' + L.name, body: cap_((many ? 'od ' : '') + pushDay_(dateOf_(L))) + ', ' + L.s.slice(11, 16) + ' prowadzi ' + job.to.name + '.',
      d: { s: L.s, m: L.duration, kto: job.to.name, kto0: job.from.name }, url: weekUrl_(dateOf_(L)), tag: 'over-' + L.id });
  });
  withTeacher_(job.to.id, () => {
    const people = expand_(N);
    const rows = [[k.who, L.name], ['Poprzedni nauczyciel', job.from.name]].concat(now.rows, left('Zostają u poprzedniego nauczyciela'));
    if (L.people) rows.push(['Uczestnicy (' + people.length + ')', people.map((x) => x.name).join(', ')]);
    else {
      if (N.email) rows.push(['Email', N.email]);
      if (N.phone) rows.push(['Telefon', N.phone]);
    }
    if (L.topic) rows.push(['Temat', L.topic]);
    if (paid) rows.push(['Opłacone', paid + (newPay ? ' (wpłata poszła na wcześniejsze konto, rozlicza to administrator)' : '')]);
    teacherMail_(ctx, '🆕 ' + what + ' od innego nauczyciela: ' + L.name + ' — ' + now.short, 'Masz nowe lekcje',
      L.name + ': te lekcje prowadzisz teraz Ty.', rows, [weekCta_(date)]);
    const at = go[0].slot;
    pushTeacher_(ctx, { k: 'nrez', b: ['pokaz'], title: (many ? 'Nowe lekcje: ' : 'Nowa lekcja: ') + pushAt_(date, at.time), body: L.name + ', ' + (many ? 'od ' : '') + pushDate_(date) + ', ' + at.dur + ' min. Wcześniej: ' + job.from.name + '.',
      d: { s: date + 'T' + at.time, m: at.dur, kto: L.name }, url: lessonUrl_(date, N.id), tag: 'over-' + N.id });
    const own = (job.moved ? was.rows.slice(0, 1) : []).concat(now.rows, [['Poprzedni nauczyciel', job.from.name]], left('Bez zmian zostają'));
    if (newPay) {
      own.push(['Płatność', (payMode_() === 'off' ? 'sposób płatności ustal z nauczycielem' : 'zmieniło się konto do przelewu, aktualne dane są przy lekcji w kalendarzu')
        + (paid ? '. Opłacone lekcje zostają opłacone.' : '')]);
    }
    people.forEach((x) => {
      studentMail_(x.email, '🔄 Nowy nauczyciel: ' + job.to.name + ' — ' + now.short, 'Zmiana nauczyciela',
        'Cześć ' + firstName_(x.name) + '! ' + (L.people ? 'Spotkanie grupowe „' + L.name + '” prowadzi' : many ? 'Twoje lekcje prowadzi' : 'Twoją lekcję prowadzi') + ' teraz ' + job.to.name + '.'
        + (job.moved ? ' Zmienił się też termin.' : ''), own, [manageCta_(x.email)]);
      pushStudent_(x.email, { k: 'nauczyciel', b: ['pokaz'], title: 'Zmiana nauczyciela', body: job.to.name + ', ' + (many ? 'od ' : '') + pushDay_(date) + ', ' + at.time + '.',
        d: { s: date + 'T' + at.time, m: at.dur, kto: job.to.name, kto0: job.from.name }, url: lessonUrl_(date, N.id), tag: 'over-' + N.id });
    });
  });
}

function mailCancelled_(L, targets, ctx, following, credited) {
  const when = plShort_(dateOf_(L)) + ' ' + L.s.slice(11, 16) + ' (' + L.duration + ' min)';
  const people = expand_(L);
  const rows = [[kindText_(L).who, L.name], ['Termin', when]];
  if (following) rows.push(['Zakres', 'ta i wszystkie następne (' + targets.length + ' lekcji)']);
  const paid = expandAll_(targets).filter((t) => t.paid);             // targets = [L] albo L i następne z serii
  const card = paid.some((t) => t.paid === 'card');
  const payRow = !paid.length ? [] : [['Płatność',
    (following || L.people ? 'opłacone lekcje: ' + paid.length : L.paid === 'card' ? 'była opłacona kartą / BLIK-iem (Stripe)' : 'była oznaczona jako opłacona') +
    (credited
      ? ' — ' + fmtPln_(Math.round(credited * 100)) + ' zostało uczniowi jako nadpłata (panel nauczyciela) i zaliczy się na kolejne lekcje. ' +
        'Jeśli oddajesz pieniądze' + (card ? (teacherId_ ? ' (zwrot robi administrator w Stripe)' : ' (panel Stripe → Płatności → Zwróć)') : '') + ', usuń ten wpis w panelu.'
      : card ? ' — ' + (teacherId_ ? 'o zwrot poproś administratora (Stripe)' : 'zwróć pieniądze w panelu Stripe (Płatności → Zwróć)') + ' albo zalicz je na inną lekcję' : ' — zwróć pieniądze albo zalicz je na inną lekcję')]];
  teacherMail_(ctx, '❌ Odwołana lekcja: ' + L.name + ' — ' + when + (following ? ' i następne' : ''),
    following ? 'Odwołana seria lekcji' : 'Odwołana lekcja', L.name + ' — lekcja została odwołana.', rows.concat(payRow), [weekCta_(dateOf_(L))]);
  people.forEach((x) => studentMail_(x.email, '❌ ' + (L.people ? 'Spotkanie grupowe odwołane: ' : 'Lekcja odwołana: ') + when, L.people ? 'Spotkanie grupowe odwołane' : 'Lekcja odwołana',
    'Cześć ' + firstName_(x.name) + '! ' + (following ? 'Twoje lekcje (od tej daty) zostały odwołane.'
      : L.people ? 'Spotkanie grupowe „' + L.name + '” zostało odwołane.' : 'Twoja lekcja została odwołana.'),
    rows.slice(1), [manageCta_(x.email)]));
  const day = pushDate_(dateOf_(L)) + (following ? ' i wszystkie następne' : '') + ', ' + L.duration + ' min, ';
  const n = { k: 'odwolana', title: 'Odwołane: ' + pushAt_(dateOf_(L), L.s.slice(11, 16)), url: weekUrl_(dateOf_(L)), tag: 'cancel-' + L.id };
  const pic = { s: L.s, m: L.duration };
  people.forEach((x) => {
    if (ctx.email !== x.email) pushStudent_(x.email, Object.assign({ b: ['nowa'], body: day + teacher_().name + '.', d: Object.assign({ kto: teacher_().name }, pic) }, n));
  });
  pushTeacher_(ctx, Object.assign({ b: ['pokaz'], body: day + L.name + '.', d: Object.assign({ kto: L.name }, pic) }, n));
}

function whenOf_(m) { return plShort_(dateOf_(m)) + ' ' + m.s.slice(11, 16) + ' (' + m.duration + ' min)'; }

function sendMail_(to, subject, title, intro, rows, ctas, note) {
  if (!to) return;
  try {
    MailApp.sendEmail({
      to: to,
      subject: subject,
      name: CONFIG.BRAND + ' · Kalendarz',
      htmlBody: emailHtml_(title, intro, rows || [], ctas || [], note),
      body: [title, '', intro, ''].concat((rows || []).map((r) => r[0] + ': ' + (r[1] && r[1].html ? r[1].html.replace(/<br>/g, ', ').replace(/<[^>]+>/g, '') : r[1])))
        .concat((ctas || []).map((c) => c.label + ': ' + c.url)).join('\n')
    });
  } catch (e) {
    console.error('Nie wysłano maila do ' + to + ': ' + e);
  }
}

// Ciemny styl strony, ale zbudowany pod telefony: płynna szerokość (bez stałych 560 px, które telefon
// pomniejszał), większy tekst, przyciski na całą szerokość, jednolite kolory zamiast gradientów
// (Gmail w trybie ciemnym ich nie odwraca i napisy stawały się nieczytelne), zawijanie długich adresów.
function emailHtml_(title, intro, rows, ctas, note) {
  const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
  const C = { page: '#0a0a0f', card: '#111118', head: '#16161f', box: '#1a1a25', line: '#262634', text: '#f0f0f8', soft: '#b4b4c8', muted: '#80809a', accent: '#60a5fa', btn: '#3b82f6' };
  const rowHtml = rows.map((r, i) => {
    const val = r[1] && r[1].html ? r[1].html : esc_(r[1]).replace(/\n/g, '<br>');
    return '<tr><td style="' + FONT + 'padding:' + (i ? '12px' : '0') + ' 0 12px;' + (i ? 'border-top:1px solid ' + C.line + ';' : '') + '">' +
      '<div style="' + FONT + 'font-size:11px;line-height:16px;letter-spacing:0.06em;text-transform:uppercase;color:' + C.muted + ';">' + esc_(r[0]) + '</div>' +
      '<div style="' + FONT + 'font-size:15px;line-height:22px;font-weight:600;color:' + C.text + ';padding-top:3px;word-break:break-word;overflow-wrap:anywhere;">' + val + '</div>' +
      '</td></tr>';
  }).join('');
  const ctaHtml = ctas.map((c) =>
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;"><tr>' +
    '<td align="center" bgcolor="' + C.btn + '" style="border-radius:12px;background-color:' + C.btn + ';">' +
    '<a href="' + esc_(c.url) + '" target="_blank" style="' + FONT + 'display:block;padding:15px 18px;font-size:16px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;text-align:center;border-radius:12px;">' +
    esc_(c.label) + '</a></td></tr></table>').join('');
  return '<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light">' +
    '<title>' + esc_(title) + '</title>' +
    '<style>@media only screen and (max-width:600px){.pad{padding-left:18px!important;padding-right:18px!important}.outer{padding:10px 6px!important}.ttl{font-size:20px!important;line-height:26px!important}}</style>' +
    '</head><body style="margin:0;padding:0;background-color:' + C.page + ';-webkit-text-size-adjust:100%;" bgcolor="' + C.page + '">' +
    // podgląd w skrzynce (pierwsza linijka pod tematem)
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">' + esc_(intro) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + C.page + '" style="background-color:' + C.page + ';"><tr>' +
    '<td align="center" class="outer" style="padding:24px 12px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + C.card + '" style="width:100%;max-width:560px;background-color:' + C.card + ';border:1px solid ' + C.line + ';border-radius:16px;">' +
    // nagłówek
    '<tr><td class="pad" bgcolor="' + C.head + '" style="padding:22px 26px 18px;background-color:' + C.head + ';border-bottom:1px solid ' + C.line + ';border-radius:16px 16px 0 0;">' +
    '<div style="' + FONT + 'font-size:11px;line-height:16px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:' + C.accent + ';">' + esc_(CONFIG.BRAND) + ' · Kalendarz lekcji</div>' +
    '<div class="ttl" style="' + FONT + 'font-size:22px;line-height:28px;font-weight:800;color:' + C.text + ';padding-top:8px;">' + esc_(title) + '</div>' +
    '</td></tr>' +
    // treść
    '<tr><td class="pad" style="padding:20px 26px 6px;">' +
    '<div style="' + FONT + 'font-size:15px;line-height:23px;color:' + C.soft + ';padding-bottom:18px;">' + esc_(intro) + '</div>' +
    (rowHtml
      ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + C.box + '" style="background-color:' + C.box + ';border:1px solid ' + C.line + ';border-radius:12px;">' +
        '<tr><td style="padding:14px 16px 2px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rowHtml + '</table></td></tr></table>'
      : '') +
    (ctaHtml ? '<div style="height:6px;line-height:6px;font-size:6px;">&nbsp;</div>' + ctaHtml : '') +
    (note ? '<div style="' + FONT + 'font-size:13px;line-height:19px;color:' + C.muted + ';text-align:center;padding-top:16px;">' + esc_(note) + '</div>' : '') +
    '</td></tr>' +
    // stopka
    '<tr><td class="pad" style="padding:16px 26px 22px;">' +
    '<div style="' + FONT + 'font-size:12px;line-height:18px;color:' + C.muted + ';text-align:center;border-top:1px solid ' + C.line + ';padding-top:16px;">T-Olimpians Team Poland 🇵🇱 — do zobaczenia na lekcji!</div>' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>';
}

/* ═══════════════════════════════════════════════════════════════════════
   POWIADOMIENIA NA TELEFON (Web Push)
   ═══════════════════════════════════════════════════════════════════════
   Aplikacja (PWA) zapisuje „adres” swojego telefonu (subskrypcję). Gdy ktoś zmieni lekcje ucznia,
   dopisujemy powiadomienie do jego kolejki i budzimy telefon pustym pushem podpisanym kluczem VAPID.
   Service worker w telefonie pobiera wtedy treść (akcja pushPull) i pokazuje powiadomienie.
   Apps Script nie ma wbudowanego podpisu ECDSA P-256, więc liczymy go niżej (BigInt).        */

const PUSH_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//i;
const PUSH_MAX_DEVICES = 5;

function vapidPublicSafe_() {
  try { return vapidKeys_().pub; } catch (e) { console.error('VAPID: ' + e); return null; }
}
function pushId_(endpoint) { return 'p' + hmac_('push|' + endpoint, 20); }
function weekUrl_(date) { return CONFIG.APP_URL + '?data=' + date + teacherQuery_(); }
function lessonUrl_(date, id) { return weekUrl_(date) + '&lekcja=' + encodeURIComponent(id); }

/* Powiadomienie: { title, body, url, tag } + opcjonalnie
   k = rodzaj rysunku (kalendarz-app/powiadomienia.js), d = dane do niego: s/s0 = termin teraz/wcześniej, m = minuty, kto/kto0, w = co tydzień,
   b = guziki (nazwy z sw.js), c = wyłącznik w ustawieniach telefonu, gdy inny niż k. Telefon ze starszą wersją aplikacji pokaże sam tekst. */
const PUSH_SWITCHES = ['nowa', 'zmiana', 'odwolana', 'nauczyciel', 'n30', 'nrano', 'nrez', 'platnosc'];
function cleanOff_(list) { return PUSH_SWITCHES.filter((k) => Array.isArray(list) && list.indexOf(k) >= 0); }
function pushWants_(sub, kind) { return !kind || (sub.off || []).indexOf(kind) < 0; }
const DAY_PUSH = ['nd', 'pn', 'wt', 'śr', 'czw', 'pt', 'sob'];
const MONTH_PUSH = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
function pushAt_(date, time) { return DAY_PUSH[weekdayOf_(date)] + ' ' + time; }                                                   // pt 17:00
function pushDay_(date) { const p = ymd_(date); return DAY_PUSH[weekdayOf_(date)] + ' ' + p[2] + ' ' + MONTH_PUSH[p[1] - 1]; }        // pt 8 sty
function pushDate_(date) { const p = ymd_(date); return p[2] + ' ' + MONTH_GEN[p[1] - 1]; }                                          // 8 stycznia

function actionPushSubscribe_(body) {
  const ctx = auth_(body);
  if (ctx.role === 'public' && ctx.staff === null) throw userError_('Powiadomienia włączysz po zalogowaniu (kod lub link „Moje lekcje” z maila).', 'AUTH');
  const endpoint = String((body.subscription && body.subscription.endpoint) || '');
  if (!PUSH_HOSTS.test(endpoint)) throw userError_('Ta przeglądarka używa nieobsługiwanej usługi powiadomień.', 'PUSH');
  const admin = ctx.staff !== null;
  const t = ctx.staff || '';                        // telefon nauczyciela dostaje tylko zmiany z jego kalendarza (nie z oglądanego)
  const vapidPublicKey = vapidKeys_().pub;          // poza blokadą (vapidKeys_ sam ją bierze przy pierwszym użyciu)
  return withLock_(() => {
    const id = pushId_(endpoint);
    const all = props_().getProperties();
    const mine = Object.keys(all).filter((k) => k.indexOf('push_') === 0).map((k) => JSON.parse(all[k]))
      .filter((x) => x.id !== id && (admin ? x.admin && (x.t || '') === t : !x.admin && x.email === ctx.email))
      .sort((a, b) => (a.created < b.created ? -1 : 1));
    while (mine.length >= PUSH_MAX_DEVICES) props_().deleteProperty('push_' + mine.shift().id);
    const prev = all['push_' + id] ? JSON.parse(all['push_' + id]) : null;
    const same = prev && prev.admin === admin && (prev.t || '') === t && prev.email === (admin ? '' : ctx.email);
    const off = same ? cleanOff_(prev.off) : [];
    if (admin) { ensureRemindTrigger_(); CacheService.getScriptCache().remove(REMIND_KEY); }
    props_().setProperty('push_' + id, JSON.stringify({
      id: id, endpoint: endpoint, email: admin ? '' : ctx.email, admin: admin, t: t,
      created: (prev && prev.created) || new Date().toISOString(),
      off: off, pending: same ? prev.pending || [] : [], last: same ? prev.last || null : null    // codzienne odświeżenie nie gubi kolejki ani ustawień
    }));
    return { ok: true, vapidPublicKey: vapidPublicKey, id: id, off: off };
  });
}

function actionPushUnsubscribe_(body) {
  const endpoint = String((body.subscription && body.subscription.endpoint) || body.endpoint || '');
  if (endpoint) props_().deleteProperty('push_' + pushId_(endpoint));
  return { ok: true };
}

/** Ustawienia powiadomień tego telefonu: off = lista wyłączonych rodzajów. */
function actionPushPrefs_(body) {
  const key = 'push_' + pushId_(String(body.endpoint || ''));
  return withLock_(() => {
    const raw = props_().getProperty(key);
    if (!raw) throw userError_('Ten telefon nie ma jeszcze włączonych powiadomień.', 'PUSH');
    const sub = JSON.parse(raw);
    if (!Array.isArray(body.off)) return { ok: true, off: cleanOff_(sub.off) };                  // samo pytanie o ustawienia
    sub.off = cleanOff_(body.off);
    props_().setProperty(key, JSON.stringify(sub));
    CacheService.getScriptCache().remove(REMIND_KEY);
    return { ok: true, off: sub.off };
  });
}

/** Wywołuje service worker po przebudzeniu: oddaje WSZYSTKIE czekające powiadomienia tego urządzenia
    (a nie po jednym na push — inaczej jeden zgubiony push przesuwał kolejkę i telefon pokazywał stare zmiany).
    last = ostatnie pokazane — gdy kolejka jest już pusta, telefon pokazuje je ponownie, zamiast pustego komunikatu. */
function actionPushPull_(body) {
  const endpoint = String(body.endpoint || '');
  if (!endpoint) return { ok: true, n: null, items: [] };
  const key = 'push_' + pushId_(endpoint);
  return withLock_(() => {
    const raw = props_().getProperty(key);
    if (!raw) return { ok: true, n: null, items: [], gone: true };
    const sub = JSON.parse(raw);
    const fresh = Date.now() - 3 * 864e5;
    const items = (sub.pending || []).filter((x) => !x.at || x.at > fresh);
    if (items.length || (sub.pending || []).length) {
      sub.pending = [];
      if (items.length) sub.last = items[items.length - 1];
      props_().setProperty(key, JSON.stringify(sub));
    }
    return { ok: true, n: items[0] || null, items: items, last: sub.last || null };
  });
}

function actionPushTest_(body) {
  const ctx = auth_(body);
  if (ctx.role === 'public' && ctx.staff === null) throw userError_('Najpierw się zaloguj.', 'AUTH');
  const endpoint = String(body.endpoint || '');
  const id = pushId_(endpoint);
  pushTo_((x) => x.id === id, {
    title: '🔔 Powiadomienia działają',
    body: ctx.staff !== null
      ? 'Tak dostaniesz przypomnienie o lekcji i info o każdej rezerwacji, zmianie i odwołaniu.'
      : 'Tak dostaniesz info, gdy ktoś zmieni termin Twojej lekcji albo ją odwoła.',
    url: CONFIG.APP_URL, tag: 'test'
  });
  return { ok: true };
}

/** Dopisuje powiadomienie do kolejek pasujących urządzeń i budzi je. Nigdy nie przerywa głównej akcji. */
function pushTo_(match, n) {
  if (!CONFIG.PUSH_ENABLED) return;
  try {
    let subs = [];
    const release = acquireLock_(15000);                       // pod blokadą wywołującego (np. zapis płatności) — bez drugiej
    if (!release) return;
    try {
      props_().reload();
      const all = props_().getProperties();
      subs = Object.keys(all).filter((k) => k.indexOf('push_') === 0).map((k) => JSON.parse(all[k])).filter((x) => match(x) && pushWants_(x, n.c || n.k));
      const item = { title: n.title, body: n.body, url: n.url || CONFIG.APP_URL, tag: n.tag || 'kal-' + Date.now(), at: Date.now() };
      if (n.k) { item.k = n.k; item.d = n.d; }
      if (n.b) item.b = n.b;
      subs.forEach((x) => {
        x.pending = (x.pending || []).concat([item]).slice(-10);
        while (x.pending.length > 1 && JSON.stringify(x).length > 7500) x.pending.shift();      // właściwość skryptu mieści 9 kB
        props_().setProperty('push_' + x.id, JSON.stringify(x));
      });
    } finally {
      release();
    }
    if (subs.length) sendTickles_(subs);
  } catch (e) {
    console.error('Powiadomienie push nie wyszło: ' + e);
  }
}
function pushStudent_(email, n) {
  if (!email) return;
  pushTo_((x) => !x.admin && x.email === email, n);
}
/** Nauczyciel dostaje powiadomienie o każdej zmianie — także zrobionej przez siebie w panelu (gdy włączone
    NOTIFY_ON_ADMIN_ACTIONS), ale nie na to urządzenie, z którego właśnie ją zrobił. */
function pushTeacher_(ctx, n) {
  if (ctx && ctx.role === 'admin' && !CONFIG.NOTIFY_ON_ADMIN_ACTIONS) return;
  const dev = (ctx && ctx.dev) || '';
  const t = teacherId_;
  pushTo_((x) => x.admin && (x.t || '') === t && x.id !== dev, n);
}

function sendTickles_(subs) {
  const pub = vapidKeys_().pub;
  const reqs = subs.map((x) => ({
    url: x.endpoint,
    method: 'post',
    muteHttpExceptions: true,
    headers: { TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + vapidJwt_(originOf_(x.endpoint)) + ', k=' + pub }
  }));
  const res = UrlFetchApp.fetchAll(reqs);
  res.forEach((r, i) => {
    const code = r.getResponseCode();
    if (code === 404 || code === 410) props_().deleteProperty('push_' + subs[i].id);   // telefon wyrejestrowany
    else if (code >= 400) console.error('Push ' + code + ': ' + String(r.getContentText()).slice(0, 300));
  });
}
function originOf_(url) { return (String(url).match(/^https:\/\/[^/]+/) || [''])[0]; }

/* ─── przypomnienia nauczyciela: 30 min przed lekcją i plan dnia rano (włącza je CONFIG.REMINDERS) ───
   Wyzwalacz remindTick chodzi co minutę, więc musi być tani (Google daje wyzwalaczom 90 min pracy na dobę): plan
   najbliższych powiadomień leży 10 min w pamięci podręcznej i zwykle kończy się na jej odczytaniu. Kalendarze czytamy
   tylko przy układaniu planu i tuż przed wysłaniem. Każda zmiana lekcji na stronie kasuje plan (bumpVersion_), a zmiany
   zrobione wprost w Kalendarzu Google widać najpóźniej po tych 10 min. REMIND_SENT pamięta, co już wyszło. */

const REMIND_KEY = 'remind1';
const REMIND_PLAN_MS = 600000;
const REMIND_LATE_MS = 720000;          // spóźnione przypomnienie (lekcja wpisana w ostatniej chwili) jeszcze ma sens
const MORNING_LATE_MS = 1800000;

function ensureRemindTrigger_() {
  if (!CONFIG.PUSH_ENABLED || !CONFIG.REMINDERS || props_().getProperty('REMIND_ON')) return;
  try {
    if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === 'remindTick')) {
      ScriptApp.newTrigger('remindTick').timeBased().everyMinutes(1).create();
    }
    props_().setProperty('REMIND_ON', '1');
  } catch (e) {
    console.error('Przypomnienia o lekcjach: ' + e);            // bez uprawnień: ustawi je funkcja setup
  }
}

function remindTick() {
  if (!CONFIG.PUSH_ENABLED || !CONFIG.REMINDERS) return;
  const cache = CacheService.getScriptCache();
  const now = Date.now();
  let plan = null;
  try { plan = JSON.parse(cache.get(REMIND_KEY) || 'null'); } catch (e) { plan = null; }
  if (!plan || plan.until <= now) {
    plan = remindPlan_(now);
    cache.put(REMIND_KEY, JSON.stringify(plan), 900);
  }
  const due = plan.l.filter((x) => x.at <= now);
  if (!due.length) return;
  due.forEach((x) => withTeacher_(x.t, () => safeRun_(() => (x.k === 'n30' ? remindLesson_(x) : remindMorning_(x)))));
  plan.l = plan.l.filter((x) => x.at > now);
  cache.put(REMIND_KEY, JSON.stringify(plan), 900);
}

/** Powiadomienia do wysłania w najbliższych 10 minutach: { until, l: [{ t: nauczyciel, k, id, s, at }] }. */
function remindPlan_(now) {
  const until = now + REMIND_PLAN_MS;
  const today = todayStr_();
  const all = props_().getProperties();
  const subs = Object.keys(all).filter((k) => k.indexOf('push_') === 0).map((k) => JSON.parse(all[k])).filter((x) => x.admin);
  const sent = remindSent_();
  const list = [];
  const add = (x, late) => { if (x.at <= until && x.at > now - late && !sent[remindMark_(x)]) list.push(x); };
  liveTeachers_().forEach((t) => {
    const id = t.main ? '' : t.id;
    const wants = (k) => subs.some((x) => (x.t || '') === id && pushWants_(x, k));
    const soon = wants('n30');
    const morning = wants('nrano') ? toDate_(today, CONFIG.MORNING_AT).getTime() : 0;
    if (!soon && !morning) return;                                  // nikt nie czeka: nie czytamy jego kalendarza
    withTeacher_(t.id, () => {
      let models = [];
      try { models = remindLessons_(); } catch (e) { console.error(e); return; }
      // pół minuty zapasu: wyzwalacz przychodzi w dowolnej sekundzie minuty
      if (soon) models.forEach((m) => add({ t: id, k: 'n30', id: m.id, s: m.s, at: parseLocal_(m.s).getTime() - (CONFIG.REMIND_MIN + 0.5) * 60000 }, REMIND_LATE_MS));
      if (morning && models.some((m) => dateOf_(m) === today)) add({ t: id, k: 'nrano', s: today, at: morning }, MORNING_LATE_MS);
    });
  });
  return { until: until, l: list };
}
function remindLessons_() { const today = todayStr_(); return lessonModels_(today, addDaysStr_(today, 2)); }

function remindMark_(x) { return hmac_('remind|' + [x.t, x.k, x.id || '', x.s].join('|'), 10); }   // przesunięta lekcja dostaje nowe przypomnienie
function remindSent_() { try { return JSON.parse(props_().getProperty('REMIND_SENT') || '{}'); } catch (e) { return {}; } }
/** true, gdy tego powiadomienia jeszcze nie było (i od razu je zapisuje). */
function remindOnce_(x) {
  return withLock_(() => {
    const sent = remindSent_();
    const key = remindMark_(x);
    if (sent[key]) return false;
    const hour = Math.floor(Date.now() / 3600000);
    Object.keys(sent).forEach((k) => { if (sent[k] < hour - 36) delete sent[k]; });
    sent[key] = hour;
    props_().setProperty('REMIND_SENT', JSON.stringify(sent));
    return true;
  });
}

function remindLesson_(x) {
  const m = remindLessons_().filter((y) => y.id === x.id)[0];
  if (!m || m.s !== x.s) return;                                    // odwołana albo przesunięta w międzyczasie
  const left = Math.round((parseLocal_(m.s).getTime() - Date.now()) / 60000);
  if (left < 1 || !remindOnce_(x)) return;
  pushTeacher_(null, { k: 'n30', b: ['lekcja'], title: left === 30 ? 'Za pół godziny lekcja' : 'Za ' + left + ' min lekcja',
    body: m.s.slice(11, 16) + ', ' + m.duration + ' min. ' + (m.people ? 'Grupa: ' : 'Uczeń: ') + m.name + '.',
    d: { s: m.s, m: m.duration, kto: m.name, za: left }, url: lessonUrl_(dateOf_(m), m.id), tag: 'remind-' + m.id });
}

function remindMorning_(x) {
  const list = remindLessons_().filter((m) => dateOf_(m) === x.s && parseLocal_(m.s).getTime() > Date.now()).sort((a, b) => (a.s < b.s ? -1 : 1));
  if (!list.length || !remindOnce_(x)) return;
  const name = (m) => (m.people ? m.name : firstName_(m.name));
  const n = list.length;
  const names = list.slice(0, 6).map(name).join(', ') + (n > 6 ? ' i jeszcze ' + (n - 6) : '');
  const end = list.reduce((e, m) => (m.e > e ? m.e : e), '');
  pushTeacher_(null, { k: 'nrano', b: ['dzien'], title: 'Zaczynasz o ' + list[0].s.slice(11, 16),
    body: lessonsPl_(n) + ': ' + names + '.',
    d: { s: list[0].s, e: end, n: n, l: list.slice(0, 4).map((m) => [name(m).slice(0, 20), m.s.slice(11, 16), m.duration]) },
    url: weekUrl_(x.s), tag: 'rano-' + x.s });
}
function lessonsPl_(n) { return n + (n === 1 ? ' lekcja' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' lekcje' : ' lekcji'); }

/* ─── klucze VAPID i podpis ES256 ─── */

function vapidKeys_() {
  const p = props_();
  let d = p.getProperty('VAPID_D');
  let pub = p.getProperty('VAPID_PUB');
  if (d && pub) return { d: d, pub: pub };
  // pierwsze użycie: generujemy parę kluczy pod blokadą (dwa równoległe zapytania nie mogą zrobić dwóch różnych)
  const release = acquireLock_(20000);
  if (!release) throw new Error('VAPID: brak blokady');
  try {
    p.reload();
    d = p.getProperty('VAPID_D');
    pub = p.getProperty('VAPID_PUB');
    if (d && pub) return { d: d, pub: pub };
    const E = ec_();
    const seed = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      Utilities.getUuid() + Utilities.getUuid() + Date.now() + secret_(), Utilities.Charset.UTF_8);
    const k = bytesToBig_(seed) % (E.n - E.ONE) + E.ONE;
    const Q = ecAffine_(ecMul_(k, [E.gx, E.gy, E.ONE]));
    d = k.toString(16).padStart(64, '0');
    pub = b64urlBytes_([4].concat(bigToBytes_(Q[0]), bigToBytes_(Q[1])));
    p.setProperty('VAPID_D', d);
    p.setProperty('VAPID_PUB', pub);
    return { d: d, pub: pub };
  } finally {
    release();
  }
}

function vapidJwt_(aud) {
  const cache = CacheService.getScriptCache();
  const ck = 'vjwt2:' + aud;
  const hit = cache.get(ck);
  if (hit) return hit;
  const enc = (o) => Utilities.base64EncodeWebSafe(JSON.stringify(o), Utilities.Charset.UTF_8).replace(/=+$/, '');
  const input = enc({ typ: 'JWT', alg: 'ES256' }) + '.' +
    enc({ aud: aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: CONFIG.PUSH_SUBJECT });
  const jwt = input + '.' + b64urlBytes_(ecdsaSign_(input, BigInt('0x' + vapidKeys_().d)));
  try { cache.put(ck, jwt, 6 * 3600); } catch (e) { /* trudno */ }
  return jwt;
}

// Krzywa P-256 (secp256r1). BigInt tworzony przez BigInt('…'), bez literałów 123n.
let ecMemo_ = null;
function ec_() {
  if (ecMemo_) return ecMemo_;
  const B = (x) => BigInt(x);
  ecMemo_ = {
    p: B('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
    n: B('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
    gx: B('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
    gy: B('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'),
    ZERO: B(0), ONE: B(1), TWO: B(2), THREE: B(3), FOUR: B(4), EIGHT: B(8)
  };
  return ecMemo_;
}
function modp_(a, m) { const r = a % m; return r < ec_().ZERO ? r + m : r; }
function powmod_(b, e, m) {
  const E = ec_();
  let r = E.ONE;
  b = modp_(b, m);
  while (e > E.ZERO) {
    if (e & E.ONE) r = (r * b) % m;
    b = (b * b) % m;
    e = e >> E.ONE;
  }
  return r;
}
function invmod_(a, m) { return powmod_(a, m - ec_().TWO, m); }
// punkty w współrzędnych Jacobiego [X, Y, Z]; null = punkt w nieskończoności
function ecDbl_(P) {
  const E = ec_();
  const p = E.p;
  if (!P || P[1] === E.ZERO) return null;
  const X = P[0], Y = P[1], Z = P[2];
  const delta = Z * Z % p;
  const gamma = Y * Y % p;
  const beta = X * gamma % p;
  const alpha = E.THREE * modp_(X - delta, p) % p * ((X + delta) % p) % p;
  const X3 = modp_(alpha * alpha - E.EIGHT * beta, p);
  const Z3 = modp_((Y + Z) * (Y + Z) - gamma - delta, p);
  const Y3 = modp_(alpha * modp_(E.FOUR * beta - X3, p) - E.EIGHT * (gamma * gamma % p), p);
  return [X3, Y3, Z3];
}
function ecAdd_(P, Q) {
  if (!P) return Q;
  if (!Q) return P;
  const E = ec_();
  const p = E.p;
  const Z1Z1 = P[2] * P[2] % p;
  const Z2Z2 = Q[2] * Q[2] % p;
  const U1 = P[0] * Z2Z2 % p;
  const U2 = Q[0] * Z1Z1 % p;
  const S1 = P[1] * Q[2] % p * Z2Z2 % p;
  const S2 = Q[1] * P[2] % p * Z1Z1 % p;
  const H = modp_(U2 - U1, p);
  const r = modp_(E.TWO * (S2 - S1), p);
  if (H === E.ZERO) return r === E.ZERO ? ecDbl_(P) : null;
  const I = E.FOUR * H % p * H % p;
  const J = H * I % p;
  const V = U1 * I % p;
  const X3 = modp_(r * r - J - E.TWO * V, p);
  const Y3 = modp_(r * modp_(V - X3, p) - E.TWO * (S1 * J % p), p);
  const Z3 = modp_(((P[2] + Q[2]) * (P[2] + Q[2]) - Z1Z1 - Z2Z2) % p * H, p);
  return [X3, Y3, Z3];
}
function ecMul_(k, P) {
  let R = null;
  const bits = k.toString(2);
  for (let i = 0; i < bits.length; i++) {
    R = ecDbl_(R);
    if (bits.charAt(i) === '1') R = ecAdd_(R, P);
  }
  return R;
}
function ecAffine_(P) {
  const p = ec_().p;
  const zi = invmod_(P[2], p);
  const zi2 = zi * zi % p;
  return [P[0] * zi2 % p, P[1] * zi2 % p * zi % p];
}
/** Podpis ECDSA P-256 / SHA-256 → 64 bajty (r ‖ s), tak jak wymaga JWT ES256. */
function ecdsaSign_(message, d) {
  const E = ec_();
  const n = E.n;
  const z = bytesToBig_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, message, Utilities.Charset.UTF_8));
  for (let attempt = 0; attempt < 16; attempt++) {
    const kb = Utilities.computeHmacSha256Signature(Utilities.getUuid() + '|' + attempt + '|' + z.toString(16), d.toString(16));
    const k = bytesToBig_(kb) % (n - E.ONE) + E.ONE;
    const R = ecAffine_(ecMul_(k, [E.gx, E.gy, E.ONE]));
    const r = R[0] % n;
    if (r === E.ZERO) continue;
    const sig = invmod_(k, n) * ((z + r * d) % n) % n;
    if (sig === E.ZERO) continue;
    return bigToBytes_(r).concat(bigToBytes_(sig));
  }
  throw new Error('ECDSA: nie udało się podpisać');
}
function bytesToBig_(bytes) {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) hex += ((bytes[i] + 256) % 256).toString(16).padStart(2, '0');
  return BigInt('0x' + (hex || '0'));
}
function bigToBytes_(x) {
  const hex = x.toString(16).padStart(64, '0');
  const out = [];
  for (let i = 0; i < 64; i += 2) out.push(parseInt(hex.substr(i, 2), 16));
  return out;
}
function b64urlBytes_(arr) {
  return Utilities.base64EncodeWebSafe(arr.map((b) => (b > 127 ? b - 256 : b))).replace(/=+$/, '');
}

/* ═══════════════════════════════════════════════════════════════════════
   DISCORD (bot T-Olimpians)
   ═══════════════════════════════════════════════════════════════════════
   Bot działa osobno (folder t-olimpians-discord-bot) i co minutę pyta akcję discordFeed o lekcje
   z najbliższych godzin, nicki uczniów i nowe zmiany (rezerwacje, przesunięcia, odwołania).
   Zmiany zapisujemy w krótkiej kolejce we właściwości DISCORD_Q — bot pamięta, które już wysłał.
   Wszystko jest wyłączone, dopóki nie ma właściwości skryptu DISCORD_BOT_KEY (funkcja discordKey). */

const DISCORD_Q_KEY = 'DISCORD_Q';
const DISCORD_Q_DAYS = 7;

/** Uruchom RAZ z edytora: tworzy klucz bota (właściwość DISCORD_BOT_KEY) i wypisuje go w logu. */
function discordKey() {
  let key = props_().getProperty('DISCORD_BOT_KEY');
  if (!key) {
    key = 'tol_' + Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    props_().setProperty('DISCORD_BOT_KEY', key);
  }
  Logger.log('Klucz bota Discord (w pliku .env bota: CALENDAR_BOT_KEY): ' + key);
  // z edytora getUrl() potrafi zwrócić adres testowy …/dev, a bot potrzebuje publicznego …/exec
  const url = ScriptApp.getService().getUrl() || '';
  Logger.log('Adres backendu (w pliku .env bota: CALENDAR_API_URL): ' +
    (/\/exec$/.test(url) ? url : 'ten sam co APPS_SCRIPT_URL w kalendarz.html (kończy się na /exec)'));
}

function discordLite_(m) { return { s: m.s, e: m.e, dur: m.duration }; }

function discordQueueRead_() {
  try {
    const q = JSON.parse(props_().getProperty(DISCORD_Q_KEY) || 'null');
    if (q && Array.isArray(q.items)) return q;
  } catch (e) { /* zepsuta kolejka — zaczynamy od nowa */ }
  return { seq: 0, items: [] };
}

/** Dopisuje zmianę do kolejki dla bota (wołane pod blokadą, razem z samą zmianą). */
function discordQueue_(ctx, email, name, evt) {
  if (!email || !props_().getProperty('DISCORD_BOT_KEY')) return;
  try {
    const q = discordQueueRead_();
    const cutoff = Date.now() - DISCORD_Q_DAYS * 864e5;
    evt.seq = ++q.seq;
    evt.at = Date.now();
    evt.email = email;
    evt.name = name;
    evt.by = ctx.role === 'admin' ? 'teacher' : 'student';
    q.items = q.items.filter((x) => x.at > cutoff).concat([evt]);
    while (q.items.length > 1 && JSON.stringify(q).length > 8000) q.items.shift();   // limit właściwości: 9 kB
    props_().setProperty(DISCORD_Q_KEY, JSON.stringify(q));
  } catch (e) {
    console.error(e);                                         // Discord nie może zepsuć rezerwacji
  }
}

/** Dla bota: lekcje z najbliższych godzin, nicki uczniów i zmiany od numeru after. */
function actionDiscordFeed_(body) {
  const key = props_().getProperty('DISCORD_BOT_KEY');
  if (!key || String(body.botKey || '') !== key) {
    Utilities.sleep(500);
    throw userError_('Nieprawidłowy klucz bota (właściwość skryptu DISCORD_BOT_KEY).', 'FORBIDDEN');
  }
  const q = discordQueueRead_();
  const after = typeof body.after === 'number' ? body.after : null;
  // pierwsze połączenie (after = null) albo wyczyszczona kolejka — nie wysyłamy starych zmian, tylko numer
  const events = after !== null && after <= q.seq ? q.items.filter((x) => x.seq > after) : [];

  const hours = Math.min(168, Math.max(1, Number(body.hours) || 36));
  const now = Date.now();
  const until = now + hours * 3600000;
  // bot łączy lekcje z uczniami po polu email — uczeń bez emaila ma tam „id:…” (feedKey_)
  const lessons = [].concat.apply([], eachTeacher_(() => expandAll_(rangeModels_(todayStr_(), addDaysStr_(localIso_(new Date(until)).slice(0, 10), 1))
    .filter((m) => m.kind === 'lesson' && !m.allDay))                  // grupa: przypomnienie dla każdego uczestnika
    .map((m) => {
      const st = studentFor_(m);
      return { id: m.id, s: m.s, e: m.e, dur: m.duration, start: parseLocal_(m.s).getTime(), end: parseLocal_(m.e).getTime(),
        name: m.name, email: feedKey_(st, m.email), sid: st ? st.id : '', series: !!m.seriesId };
    })
    .filter((m) => m.end > now && m.start < until))).sort((a, b) => a.start - b.start);

  // uczeń kilku nauczycieli ma jeden wpis (bot rozpoznaje go po polu email) — wystarczy nick wpisany u jednego z nich
  const known = {};
  const students = [].concat.apply([], eachTeacher_(() => listStudents_().filter((s) => s.discord)
    .map((s) => ({ email: feedKey_(s, ''), id: s.id, name: s.name, discord: s.discord }))))
    .filter((s) => (known[s.email] ? false : (known[s.email] = true)));
  return { ok: true, now: now, seq: q.seq, events: events, lessons: lessons, students: students };
}

/* ─── logowanie kodem (w zainstalowanej aplikacji na iPhonie link z maila otwiera się w Safari) ─── */

function actionLoginCode_(body) {
  const email = clean_(body.email, 120).toLowerCase();
  const code = String(body.code || '').replace(/\D/g, '');
  if (!isEmail_(email) || code.length !== 6) throw userError_('Podaj adres email i 6-cyfrowy kod z maila.', 'CODE');
  return withLock_(() => {
    const key = 'code_' + email;
    const raw = props_().getProperty(key);
    if (!raw) throw userError_('Kod wygasł albo nie istnieje — wyślij nowy.', 'CODE');
    const c = JSON.parse(raw);
    if (Date.now() > c.exp || c.tries >= 5) {
      props_().deleteProperty(key);
      throw userError_('Kod wygasł — wyślij nowy.', 'CODE');
    }
    if (c.code !== code) {
      c.tries++;
      props_().setProperty(key, JSON.stringify(c));
      throw userError_('Nieprawidłowy kod.', 'CODE');
    }
    props_().deleteProperty(key);
    props_().setProperty('tk_' + studentToken_(email), email);
    return { ok: true, token: studentToken_(email) };
  });
}
function cleanupCodes_() {
  const all = props_().getProperties();
  Object.keys(all).filter((k) => k.indexOf('code_') === 0).forEach((k) => {
    try { if (Date.now() > JSON.parse(all[k]).exp) props_().deleteProperty(k); } catch (e) { props_().deleteProperty(k); }
  });
}

/* ═══════════════════════════════════════════════════════════════════════
   POMOCNICZE
   ═══════════════════════════════════════════════════════════════════════ */

const DAY_LONG = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const DAY_ACC = ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'];
const DAY_SHORT = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];
const DAY_PLURAL_W = ['w niedziele', 'w poniedziałki', 'we wtorki', 'w środy', 'w czwartki', 'w piątki', 'w soboty'];
const MONTH_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

// Właściwości skryptu czytamy RAZ na wykonanie (getProperties), zamiast osobnego zapytania na każdy klucz.
let propsMemo_ = null;
function props_() {
  if (propsMemo_) return propsMemo_;
  const real = PropertiesService.getScriptProperties();
  let all = null;
  const load = () => { if (!all) all = real.getProperties(); return all; };
  propsMemo_ = {
    getProperty: (k) => { const v = load()[nsKey_(k)]; return v === undefined ? null : v; },
    getProperties: () => nsView_(load()),
    setProperty: (k, v) => { real.setProperty(nsKey_(k), v); load()[nsKey_(k)] = String(v); return propsMemo_; },
    setProperties: (o) => {
      const named = {};
      Object.keys(o).forEach((k) => { named[nsKey_(k)] = String(o[k]); });
      real.setProperties(named);
      Object.assign(load(), named);
      return propsMemo_;
    },
    deleteProperty: (k) => { real.deleteProperty(nsKey_(k)); delete load()[nsKey_(k)]; return propsMemo_; },
    reload: () => { all = null; }
  };
  return propsMemo_;
}
function version_() { return (props_().getProperty('VER') || '1') + (teacherId_ ? '.' + teacherId_ : ''); }
function bumpVersion_() {
  journalFlush_();
  props_().setProperty('VER', String(Date.now()));
  CacheService.getScriptCache().remove(REMIND_KEY);          // przypomnienia ułożą się od nowa przy najbliższej minucie
}

// Blokada skryptu liczona w głąb. Apps Script nie obiecuje, co robi drugie tryLock w tym samym wykonaniu:
// albo czeka do limitu czasu, albo przechodzi — i wtedy wewnętrzne releaseLock zwalnia też zewnętrzną blokadę.
// Dlatego kod, który już ją trzyma (np. zapis płatności → mail → powiadomienie push), nie bierze jej drugi raz.
let lockDepth_ = 0;
function acquireLock_(timeoutMs) {
  if (lockDepth_ > 0) {
    lockDepth_++;
    return () => { lockDepth_--; };
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(timeoutMs)) return null;
  lockDepth_ = 1;
  return () => { lockDepth_ = 0; lock.releaseLock(); };
}

function withLock_(fn) {
  const nested = lockDepth_ > 0;
  const release = acquireLock_(25000);
  if (!release) throw userError_('Serwer jest teraz zajęty. Spróbuj ponownie za chwilę.', 'BUSY');
  try {
    if (!nested) {
      props_().reload();        // pod blokadą czytamy świeże dane (mogły się zmienić w innym wykonaniu)
      journalMemo_ = null;
      availMemo_ = null;
      stuMemo_ = null;
      tchMemo_ = null;
    }
    return fn();
  } finally {
    release();
  }
}

function safeRun_(fn) {
  if (!fn) return;
  try { fn(); } catch (e) { console.error(e); }
}

function userError_(message, code, extra) {
  const e = new Error(message);
  e.isUser = true;
  e.code = code || 'ERROR';
  e.extra = extra || null;
  return e;
}
function goneError_() {
  return userError_('Nie znaleziono tej lekcji — mogła zostać zmieniona. Odśwież kalendarz.', 'GONE');
}

function fail_(err) {
  if (err && err.isUser) {
    const out = { ok: false, error: err.message, code: err.code };
    if (err.extra) Object.keys(err.extra).forEach((k) => { out[k] = err.extra[k]; });
    return out;
  }
  const msg = String((err && err.message) || err);
  console.error((err && err.stack) || msg);
  if (/Calendar is not defined/.test(msg)) {
    return { ok: false, code: 'SETUP', error: 'Backend: włącz usługę „Google Calendar API” (Edytor → Usługi → +).' };
  }
  return { ok: false, code: 'SERVER', error: 'Błąd serwera: ' + msg };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max, multiline) {
  let s = String(v == null ? '' : v);
  s = multiline ? s.replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ') : s.replace(/[\u0000-\u001f]/g, ' ');
  return s.trim().slice(0, max);
}
function isEmail_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }
function isDateStr_(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function isTimeStr_(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
function newId_(prefix) { return prefix + Utilities.getUuid().replace(/-/g, '').slice(0, 12); }
function esc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pad_(n) { return (n < 10 ? '0' : '') + n; }
function cap_(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

function toDate_(dateStr, timeStr) { return Utilities.parseDate(dateStr + ' ' + timeStr, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm'); }
function parseLocal_(iso) { return toDate_(iso.slice(0, 10), iso.slice(11, 16) || '00:00'); }
function localIso_(d) { return Utilities.formatDate(d, CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm"); }
function rfcLocal_(d) { return Utilities.formatDate(d, CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss"); }
function todayStr_() { return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd'); }
function dateOf_(m) { return m.s.slice(0, 10); }

function ymd_(s) { return s.split('-').map(Number); }
function addDaysStr_(s, n) {
  const p = ymd_(s);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10);
}
function weekdayOf_(s) { const p = ymd_(s); return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(); }
function diffDays_(a, b) {
  const x = ymd_(a);
  const y = ymd_(b);
  return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 864e5);
}
function mondayOf_(s) { return addDaysStr_(s, -((weekdayOf_(s) + 6) % 7)); }
function toMin_(t) { const p = t.split(':').map(Number); return p[0] * 60 + p[1]; }
function fromMin_(m) { return pad_(Math.floor(m / 60)) + ':' + pad_(m % 60); }

function plShort_(s) { const p = ymd_(s); return DAY_SHORT[weekdayOf_(s)] + ' ' + p[2] + '.' + pad_(p[1]); }
function plLong_(s) { const p = ymd_(s); return DAY_LONG[weekdayOf_(s)] + ', ' + p[2] + ' ' + MONTH_GEN[p[1] - 1]; }

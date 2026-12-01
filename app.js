const vowels = "аеёиоуыэюя";
let solved = 0, ok = 0, iS = 0, iP = 0, iO = 0, iT = 0, locked = false;
let mistakes = JSON.parse(localStorage.getItem("ege_m")) || [];
let sec = 0;

setInterval(function() {
    sec++;
    document.getElementById("timerDisplay").innerText =
        String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
}, 1000);

function stat(isOk, title, rule) {
    solved++;
    if (isOk) ok++;
    else if (!mistakes.some(function(x) { return x.t === title; })) {
        mistakes.unshift({ t: title, r: rule });
        localStorage.setItem("ege_m", JSON.stringify(mistakes));
    }
    document.getElementById("solvedStat").innerText = solved;
    document.getElementById("accuracyStat").innerText = Math.round((ok / solved) * 100) + "%";
    document.getElementById("mistakesCount").innerText = mistakes.length;
}

function openTab(id, btn) {
    document.querySelectorAll(".panel").forEach(function(p) { p.classList.remove("active"); });
    document.querySelectorAll(".tab").forEach(function(t) { t.classList.remove("active"); });
    document.getElementById("tab-" + id).classList.add("active");
    btn.classList.add("active");
    if (id === "mistakes") renderMistakes();
}

function renderStress() {
    locked = false;
    const item = stressDB.at(iS);
    const box = document.getElementById("stressWordContainer");
    const hint = document.getElementById("stressHint");
    box.innerHTML = "";
    hint.classList.add("hidden");
    Array.from(item.w).forEach(function(ch, idx) {
        const d = document.createElement("div");
        d.className = "letter-box" + (vowels.includes(ch) ? " vowel" : "");
        d.innerText = ch;
        if (vowels.includes(ch)) d.onclick = function() {
            if (locked) return;
            locked = true;
            const all = Array.from(box.children);
            if (idx === item.s) {
                d.classList.add("correct");
                d.innerText = ch.toUpperCase();
                hint.innerHTML = "✅ Верно: <b>" + item.d + "</b>. " + item.r;
                stat(true);
            } else {
                d.classList.add("wrong");
                all.at(item.s).classList.add("correct");
                all.at(item.s).innerText = all.at(item.s).innerText.toUpperCase();
                hint.innerHTML = "❌ Ошибка. Правильно: <b>" + item.d + "</b>. " + item.r;
                stat(false, "Ударение: " + item.d, item.r);
            }
            hint.classList.remove("hidden");
        };
        box.appendChild(d);
    });
}
function nextStress() { iS = (iS + 1) % stressDB.length; renderStress(); }

function renderParonym() {
    locked = false;
    const item = paronymsDB.at(iP);
    document.getElementById("paronymSentence").innerText = item.s;
    const box = document.getElementById("paronymOptions");
    const hint = document.getElementById("paronymHint");
    box.innerHTML = "";
    hint.classList.add("hidden");
    item.o.forEach(function(opt) {
        const b = document.createElement("button");
        b.className = "choice-btn";
        b.innerText = opt;
        b.onclick = function() {
            if (locked) return;
            locked = true;
            if (opt === item.a) {
                b.classList.add("correct");
                hint.innerHTML = "✅ Верно! " + item.r;
                stat(true);
            } else {
                b.classList.add("wrong");
                Array.from(box.children).forEach(function(x) { if (x.innerText === item.a) x.classList.add("correct"); });
                hint.innerHTML = "❌ Ошибка. Правильно: <b>" + item.a + "</b>. " + item.r;
                stat(false, "Пароним: " + item.a, item.r);
            }
            hint.classList.remove("hidden");
        };
        box.appendChild(b);
    });
}
function nextParonym() { iP = (iP + 1) % paronymsDB.length; renderParonym(); }

function renderOrtho() {
    locked = false;
    const item = orthoDB.at(iO);
    document.getElementById("orthoWord").innerText = item.m;
    const box = document.getElementById("orthoLetters");
    const hint = document.getElementById("orthoHint");
    box.innerHTML = "";
    hint.classList.add("hidden");
    item.l.forEach(function(letChar) {
        const b = document.createElement("button");
        b.className = "letter-choice";
        b.innerText = letChar;
        b.onclick = function() {
            if (locked) return;
            locked = true;
            document.getElementById("orthoWord").innerText = item.f;
            if (letChar === item.a) {
                b.classList.add("correct");
                hint.innerHTML = "✅ Верно: <b>" + item.f + "</b>. " + item.r;
                stat(true);
            } else {
                b.classList.add("wrong");
                Array.from(box.children).forEach(function(x) { if (x.innerText === item.a) x.classList.add("correct"); });
                hint.innerHTML = "❌ Ошибка. Правильно: <b>" + item.f + "</b>. " + item.r;
                stat(false, "Орфография: " + item.f, item.r);
            }
            hint.classList.remove("hidden");
        };
        box.appendChild(b);
    });
}
function nextOrtho() { iO = (iO + 1) % orthoDB.length; renderOrtho(); }

function renderTropes() {
    locked = false;
    const item = tropesDB.at(iT);
    const box = document.getElementById("tropesContainer");
    const hint = document.getElementById("tropesHint");
    box.innerHTML = "";
    hint.classList.add("hidden");

    const letters = Array.of("А", "Б", "В", "Г", "Д");

    item.sentences.forEach(function(sent, idx) {
        const row = document.createElement("div");
        row.style.cssText = "background:#f4f6fb; padding:16px; border-radius:12px; margin-bottom:12px; border:2px solid #e2e8f0;";
        
        const p = document.createElement("p");
        p.style.cssText = "font-size:16px; margin-bottom:10px; line-height:1.5;";
        p.innerHTML = "<strong>" + letters.at(idx) + ")</strong> " + sent.text;

        const sel = document.createElement("select");
        sel.id = "tropeSel_" + idx;
        sel.style.cssText = "width:100%; padding:10px; border-radius:8px; border:1px solid #cbd5e1; font-size:15px; font-weight:600; background:#fff;";
        
        const defOpt = document.createElement("option");
        defOpt.value = "";
        defOpt.innerText = "— Выбери средство выразительности (1–9) —";
        sel.appendChild(defOpt);

        item.options.forEach(function(optName, optIdx) {
            const o = document.createElement("option");
            o.value = optName;
            o.innerText = (optIdx + 1) + ") " + optName;
            sel.appendChild(o);
        });

        row.appendChild(p);
        row.appendChild(sel);
        box.appendChild(row);
    });
}

function checkTropes() {
    if (locked) return;
    const item = tropesDB.at(iT);
    const selects = Array.of(0, 1, 2, 3, 4).map(function(i) { return document.getElementById("tropeSel_" + i); });

    if (selects.some(function(s) { return !s || !s.value; })) {
        alert("Выбери ответы для всех пяти предложений (А, Б, В, Г, Д)!");
        return;
    }

    locked = true;
    let allRight = true;

    item.sentences.forEach(function(sent, idx) {
        const sel = selects.at(idx);
        const card = sel.parentElement;
        sel.disabled = true;

        if (sel.value === sent.answer) {
            card.style.background = "#dcfce7";
            card.style.borderColor = "#16a34a";
        } else {
            allRight = false;
            card.style.background = "#fee2e2";
            card.style.borderColor = "#dc2626";
            const fix = document.createElement("div");
            fix.style.cssText = "color:#dc2626; font-weight:700; font-size:14px; margin-top:6px;";
            fix.innerText = "Правильно: " + sent.answer;
            card.appendChild(fix);
        }
    });

    const hint = document.getElementById("tropesHint");
    if (allRight) {
        hint.innerHTML = "✅ <strong>Идеально! Все 5 предложений определены верно.</strong><br>" + item.rule;
        stat(true);
    } else {
        hint.innerHTML = "❌ <strong>Есть ошибки. Разбор:</strong><br>" + item.rule;
        stat(false, "Задание 22 (ФИПИ 5×9)", item.rule);
    }
    hint.classList.remove("hidden");
}

function nextTropes() { iT = (iT + 1) % tropesDB.length; renderTropes(); }

function renderMistakes() {
    const list = document.getElementById("mistakesList");
    list.innerHTML = mistakes.length ? mistakes.map(function(m) {
        return "<div class='mistake-item'><b>" + m.t + "</b><p style='margin-top:4px;font-size:14px;'>" + m.r + "</p></div>";
    }).join("") : "<p style='text-align:center;color:#64748b;'>Ошибок пока нет!</p>";
}
function clearMistakes() { mistakes = []; localStorage.setItem("ege_m", "[]"); document.getElementById("mistakesCount").innerText = "0"; renderMistakes(); }

document.getElementById("mistakesCount").innerText = mistakes.length;
renderStress(); renderParonym(); renderOrtho(); renderTropes();



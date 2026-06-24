// =============================================
// 1. КАСТОМНЫЕ ВЫПАДАЮЩИЕ СПИСКИ (РАНГ, ДЕРЕВНЯ, КЛАН)
// =============================================
function initCustomSelects() {
    const wrappers = document.querySelectorAll('.custom-select-wrapper');

    wrappers.forEach(wrapper => {
        const display = wrapper.querySelector('.custom-select-display');
        const dropdown = wrapper.querySelector('.custom-select-dropdown');
        const hiddenInput = wrapper.querySelector('input[type="hidden"]');
        if (!display || !dropdown || !hiddenInput) return;

        display.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('open');
            document.querySelectorAll('.custom-select-dropdown.open').forEach(d => d.classList.remove('open'));
            document.querySelectorAll('.custom-select-display.open').forEach(d => d.classList.remove('open'));
            if (!isOpen) {
                dropdown.classList.add('open');
                display.classList.add('open');
            }
        });

        dropdown.querySelectorAll('.cs-option:not(.cs-group-label)').forEach(option => {
            option.addEventListener('click', () => {
                const value = option.dataset.value;
                const text = option.textContent.trim();
                hiddenInput.value = value;
                display.querySelector('.cs-value').textContent = text;
                dropdown.classList.remove('open');
                display.classList.remove('open');
                hiddenInput.dispatchEvent(new Event('change'));
            });
        });
    });

    // Закрытие всех меню при клике в пустое место
    document.addEventListener('click', (e) => {
        // Закрываем селекты
        document.querySelectorAll('.custom-select-dropdown.open').forEach(d => d.classList.remove('open'));
        document.querySelectorAll('.custom-select-display.open').forEach(d => d.classList.remove('open'));
        
        // Закрываем каталог техник, если кликнули мимо него
        const catalogWrapper = document.getElementById('jutsuCatalog');
        if (catalogWrapper && !catalogWrapper.contains(e.target)) {
            const ch = document.getElementById('jutsuCatalogBtn');
            const cb = document.getElementById('jutsuCatalogBody');
            if (ch) ch.classList.remove('open');
            if (cb) cb.classList.remove('open');
        }
    });
}

// =============================================
// 2. КАТАЛОГ ТЕГОВ СПЕЦИАЛИЗАЦИЙ
// =============================================
let selectedJutsus = [];
const tagsContainer = document.getElementById('selectedJutsuTags');

function initJutsuCatalog() {
    const catalogHeader = document.getElementById('jutsuCatalogBtn');
    const catalogBody = document.getElementById('jutsuCatalogBody');
    if (!catalogHeader || !catalogBody) return;

    catalogBody.innerHTML = ''; 

    // Проверка ошибок в jutsu.js
    if (typeof jutsuDB === 'undefined') {
        catalogBody.innerHTML = '<div style="padding: 15px; color: #ff5555; font-size: 0.9em; line-height: 1.4;">❌ <b>Ошибка загрузки:</b> Файл <i>jutsu.js</i> не найден, либо в нём синтаксическая ошибка (например, пропущена запятая или кавычка).</div>';
    } else if (Array.isArray(jutsuDB)) {
        catalogBody.innerHTML = '<div style="padding: 15px; color: #ff5555; font-size: 0.9em; line-height: 1.4;">❌ <b>Ошибка формата:</b> В файле <i>jutsu.js</i> остался старый код (в виде массива). Пожалуйста, скопируйте новый код (в виде объекта с категориями).</div>';
    } else {
        // Если ошибок нет, рисуем категории
        for (const [category, items] of Object.entries(jutsuDB)) {
            const catDiv = document.createElement('div');
            catDiv.className = 'jc-category';
            
            const titleDiv = document.createElement('div');
            titleDiv.className = 'jc-category-title';
            titleDiv.innerHTML = `<span>${category}</span> <span>+</span>`;
            
            const itemsDiv = document.createElement('div');
            itemsDiv.className = 'jc-items';
            
            items.forEach(jutsu => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'jc-item';
                itemDiv.textContent = jutsu;
                itemDiv.dataset.value = jutsu;
                
                itemDiv.addEventListener('click', () => toggleJutsu(jutsu, itemDiv));
                itemsDiv.appendChild(itemDiv);
            });
            
            titleDiv.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = itemsDiv.classList.contains('open');
                itemsDiv.classList.toggle('open');
                titleDiv.querySelector('span:last-child').textContent = isOpen ? '+' : '−';
            });
            
            catDiv.appendChild(titleDiv);
            catDiv.appendChild(itemsDiv);
            catalogBody.appendChild(catDiv);
        }
    }

    // Защита от двойного навешивания клика
    if (!catalogHeader.dataset.initialized) {
        catalogHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            catalogHeader.classList.toggle('open');
            catalogBody.classList.toggle('open');
        });
        catalogHeader.dataset.initialized = 'true';
    }
}

function toggleJutsu(jutsuName, element = null) {
    if (selectedJutsus.includes(jutsuName)) {
        removeJutsu(jutsuName);
    } else {
        selectedJutsus.push(jutsuName);
        if (element) element.classList.add('selected');
        renderJutsuTags();
    }
}

window.removeJutsu = function(jutsuName) {
    selectedJutsus = selectedJutsus.filter(j => j !== jutsuName);
    renderJutsuTags();
    
    document.querySelectorAll('.jc-item').forEach(item => {
        if (item.dataset.value === jutsuName) item.classList.remove('selected');
    });
}

function renderJutsuTags() {
    if (!tagsContainer) return;
    tagsContainer.innerHTML = '';
    selectedJutsus.forEach(jutsu => {
        const tag = document.createElement('div');
        tag.className = 'jutsu-tag';
        tag.innerHTML = `<span class="jutsu-tag-text">${jutsu}</span><span class="remove-tag" onclick="removeJutsu('${jutsu.replace(/'/g, "\\'")}')">×</span>`;
        tagsContainer.appendChild(tag);
    });
}

// Логика кастомной техники
const customInput = document.getElementById('customJutsuInput');
const addCustomBtn = document.getElementById('addCustomJutsuBtn');

function addCustomJutsu() {
    if (!customInput) return;
    const val = customInput.value.trim();
    if (val && !selectedJutsus.includes(val)) {
        selectedJutsus.push(val);
        renderJutsuTags();
    }
    customInput.value = '';
    customInput.focus();
}

if (addCustomBtn) addCustomBtn.addEventListener('click', addCustomJutsu);
if (customInput) {
    customInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addCustomJutsu();
        }
    });
}


// =============================================
// 3. СЧЁТЧИК МИССИЙ
// =============================================
function initMissionCounter() {
    const ranks = ['d', 'c', 'b', 'a', 's'];
    ranks.forEach(rank => {
        const input = document.getElementById(`mission${rank.toUpperCase()}`);
        const minusBtn = document.querySelector(`.mission-btn.minus[data-rank="${rank}"]`);
        const plusBtn = document.querySelector(`.mission-btn.plus[data-rank="${rank}"]`);
        if (!input || !minusBtn || !plusBtn) return;

        plusBtn.addEventListener('click', () => {
            input.value = Math.min(999, parseInt(input.value || 0) + 1);
            updateMissionTotal();
        });
        minusBtn.addEventListener('click', () => {
            input.value = Math.max(0, parseInt(input.value || 0) - 1);
            updateMissionTotal();
        });
        input.addEventListener('input', updateMissionTotal);
    });
    updateMissionTotal();
}

function updateMissionTotal() {
    const totalEl = document.getElementById('missionTotal');
    if (!totalEl) return;
    const ranks = ['D', 'C', 'B', 'A', 'S'];
    const total = ranks.reduce((sum, r) => {
        const input = document.getElementById(`mission${r}`);
        return sum + (input ? (parseInt(input.value) || 0) : 0);
    }, 0);
    totalEl.textContent = total;
}

function getMissions() {
    return {
        d: parseInt(document.getElementById('missionD')?.value) || 0,
        c: parseInt(document.getElementById('missionC')?.value) || 0,
        b: parseInt(document.getElementById('missionB')?.value) || 0,
        a: parseInt(document.getElementById('missionA')?.value) || 0,
        s: parseInt(document.getElementById('missionS')?.value) || 0,
    };
}

function resetMissions() {
    ['D','C','B','A','S'].forEach(r => { 
        const input = document.getElementById(`mission${r}`);
        if(input) input.value = 0; 
    });
    updateMissionTotal();
}


// =============================================
// 4. ГЕКСАГРАММА И СТАТЫ
// =============================================
const clanPresets = {
    custom:        [1, 1, 1, 1, 1, 1],
    uchiha:        [4, 3, 4.5, 3.5, 2.5, 3.5],
    hyuga:         [2, 4.5, 1, 3.5, 3, 4],
    uzumaki:       [3.5, 3, 1, 3, 4.5, 2.5],
    nara:          [3, 2, 2.5, 5, 1.5, 2.5],
    taijutsu:      [0, 5, 0, 2, 4, 5],
};

const statInputs = ['statNin', 'statTai', 'statGen', 'statInt', 'statStr', 'statSpd'];
const valSpans   = ['valNin', 'valTai', 'valGen', 'valInt', 'valStr', 'valSpd'];
let uploadedPhotoBase64 = "";
let radarChart;

function initChart() {
    const canvas = document.getElementById('statsRadarChart');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    radarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['НИН', 'ТАЙ', 'ГЕН', 'ИНТ', 'СИЛ', 'СКОР'],
            datasets: [{
                data: [1,1,1,1,1,1],
                backgroundColor: 'rgba(255, 85, 0, 0.25)',
                borderColor: '#ff5500',
                pointBackgroundColor: '#ff5500',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: { r: {
                angleLines: { color: 'rgba(255,255,255,0.1)' },
                grid: { color: 'rgba(255,255,255,0.1)' },
                pointLabels: { color: '#8e8e93', font: { size: 10, weight: 'bold' } },
                ticks: { display: false }, min: 0, max: 5
            }},
            plugins: { legend: { display: false } }
        }
    });
}

function updateChart() {
    if(!radarChart) return;
    let data = statInputs.map((id, index) => {
        const input = document.getElementById(id);
        if(!input) return 1;
        let val = input.value;
        const span = document.getElementById(valSpans[index]);
        if(span) span.innerText = val;
        return parseFloat(val);
    });
    radarChart.data.datasets[0].data = data;
    radarChart.update();
}

statInputs.forEach(id => {
    const input = document.getElementById(id);
    if(input) input.addEventListener('input', updateChart);
});

const charClanTemplate = document.getElementById('charClanTemplate');
if(charClanTemplate) {
    charClanTemplate.addEventListener('change', function() {
        let preset = clanPresets[this.value];
        if (preset) {
            statInputs.forEach((id, idx) => {
                const input = document.getElementById(id);
                if(input) input.value = preset[idx];
            });
            updateChart();
        }
    });
}

const charPhoto = document.getElementById('charPhoto');
if(charPhoto) {
    charPhoto.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => { uploadedPhotoBase64 = event.target.result; };
            reader.readAsDataURL(file);
        }
    });
}


// =============================================
// 5. СОХРАНЕНИЕ В БАЗУ И ОТРИСОВКА КАРТОЧЕК
// =============================================
let characters = JSON.parse(localStorage.getItem('narutoFullRP_V6')) || [];

function getProgressBarHTML(label, val) {
    return `<div class="mini-stat-row">
        <div class="mini-stat-label">${label}</div>
        <div class="mini-stat-bar-bg"><div class="mini-stat-bar-fill" style="width: ${(val/5)*100}%"></div></div>
        <div class="mini-stat-num">${val}</div>
    </div>`;
}

function getMissionBadgesHTML(missions) {
    if (!missions) return '';
    const rankColors = { d:'#888', c:'#3a9a50', b:'#2a7fd4', a:'#c04040', s:'#e6a800' };
    const badges = ['d','c','b','a','s'].map(r => {
        const count = missions[r] || 0;
        if (count === 0) return '';
        return `<span class="card-mission-badge" style="border-color:${rankColors[r]};color:${rankColors[r]}">
            <strong>${r.toUpperCase()}</strong>: ${count}
        </span>`;
    }).join('');
    const total = Object.values(missions).reduce((s, v) => s + v, 0);
    if (total === 0) return '<div style="font-size:0.85em;color:#777;">Миссии не зарегистрированы</div>';
    return `<div class="card-missions-row">${badges}<span class="card-mission-total">Всего: ${total}</span></div>`;
}

function renderCards() {
    const container = document.getElementById('cardsContainer');
    if(!container) return;
    container.innerHTML = characters.length === 0
        ? '<div class="empty-state"><div class="empty-icon">📜</div><div>Реестр пуст. Запишите первого шиноби.</div></div>'
        : '';

    characters.forEach((char, index) => {
        const card = document.createElement('div');
        card.className = 'character-card';

        let statsHtml = [
            getProgressBarHTML('Ниндзюцу', char.stats[0]),
            getProgressBarHTML('Тайдзюцу', char.stats[1]),
            getProgressBarHTML('Гендзюцу', char.stats[2]),
            getProgressBarHTML('Интеллект', char.stats[3]),
            getProgressBarHTML('Сила (Физ)', char.stats[4]),
            getProgressBarHTML('Скорость', char.stats[5])
        ].join('');

        let tagsHtml = char.jutsus && char.jutsus.length > 0
            ? `<div class="card-jutsu-list">${char.jutsus.map(j => `<span class="card-jutsu-pill">${j}</span>`).join('')}</div>`
            : `<div style="font-size:0.85em; color:#777;">Обобщенные теги не выбраны</div>`;

        const avatarSrc = char.photo
            ? char.photo
            : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="%23333"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5-4-8-4z"/></svg>';

        const missionsHtml = getMissionBadgesHTML(char.missions);

        card.innerHTML = `
            <button class="delete-btn" onclick="deleteCharacter(${index})">Удалить</button>
            <div class="card-header-block">
                <img src="${avatarSrc}" class="card-avatar" alt="Аватар">
                <div class="card-title-area">
                    <h3>${char.name}</h3>
                    <div class="card-meta">${char.rank || 'Ранг: не указан'}</div>
                    <div class="card-passport">
                        <div><strong>Родина:</strong> ${char.village || '—'}</div>
                        <div><strong>Клан/Пресет:</strong> ${char.clanName}</div>
                    </div>
                </div>
            </div>
            <div class="card-body-grid">
                <div>
                    <h4 class="card-section-title">Параметры силы</h4>
                    <div class="card-stats-box">${statsHtml}</div>
                    <h4 class="card-section-title" style="margin-top:12px;">Летопись Миссий</h4>
                    <div class="card-stats-box">${missionsHtml}</div>
                </div>
                <div>
                    <h4 class="card-section-title">Навыки и Техники</h4>
                    
                    <strong class="card-subsection">СТИХИИ И СПЕЦИАЛИЗАЦИИ (ТЕГИ):</strong>
                    ${tagsHtml}
                    
                    <strong class="card-subsection" style="margin-top:10px;">СПИСОК ИЗУЧЕННЫХ ДЗЮЦУ:</strong>
                    <p style="margin: 3px 0 0 0; white-space: pre-line; font-size:0.9em; padding: 8px; background: var(--input-bg); border-radius: 6px; border: 1px solid var(--border-color);">${char.customJutsus || 'Техники не вписаны'}</p>

                    <strong class="card-subsection" style="margin-top:10px;">БИОГРАФИЯ:</strong>
                    <p style="margin: 3px 0 0 0; white-space: pre-line; font-size:0.9em">${char.bio || 'Не указано'}</p>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// ОБРАБОТКА НАЖАТИЯ "ЗАПИСАТЬ"
const charForm = document.getElementById('characterForm');
if(charForm) {
    charForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const clanHidden = document.getElementById('charClanTemplate');
        const clanDisplay = document.getElementById('clanDisplay');
        const clanName = clanDisplay ? clanDisplay.querySelector('.cs-value').textContent.trim() : (clanHidden ? clanHidden.value : "Кастомный");

        const newChar = {
            name:         document.getElementById('charName')?.value || '',
            age:          document.getElementById('charAge')?.value || '',
            rank:         document.getElementById('charRank')?.value || '',
            village:      document.getElementById('charVillage')?.value || '',
            clanName:     clanName,
            stats:        statInputs.map(id => parseFloat(document.getElementById(id)?.value || 1)),
            jutsus:       [...selectedJutsus], 
            customJutsus: document.getElementById('customJutsuList')?.value || '', 
            missions:     getMissions(),
            bio:          document.getElementById('charBio')?.value || '',
            photo:        uploadedPhotoBase64
        };

        characters.unshift(newChar);
        localStorage.setItem('narutoFullRP_V6', JSON.stringify(characters));

        // Сброс формы после успешной записи
        this.reset();
        uploadedPhotoBase64 = "";
        selectedJutsus = [];
        renderJutsuTags();
        updateChart();
        resetMissions();

        document.querySelectorAll('.custom-select-display .cs-value').forEach((el, i) => {
            const defaults = ['Выберите ранг...', 'Выберите аффилиацию...', 'Свой путь (Вручную)'];
            el.textContent = defaults[i] || '—';
        });
        document.querySelectorAll('.custom-select-wrapper input[type="hidden"]').forEach(inp => {
            if (inp.id === 'charClanTemplate') inp.value = 'custom';
            else inp.value = '';
        });

        document.querySelectorAll('.jc-item.selected').forEach(el => el.classList.remove('selected'));

        renderCards();
    });
}

window.deleteCharacter = function(index) {
    if (confirm('Удалить эту карточку шиноби из свитка?')) {
        characters.splice(index, 1);
        localStorage.setItem('narutoFullRP_V6', JSON.stringify(characters));
        renderCards();
    }
}

// =============================================
// ЗАПУСК ВСЕХ ФУНКЦИЙ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
// =============================================
document.addEventListener('DOMContentLoaded', function() {
    initCustomSelects();
    initMissionCounter();
    initJutsuCatalog();
    initChart();
    renderCards();
    updateChart();
});
// ========== DONNÉES ==========
const SITES = {
    jeux: [
        { name: 'Agar.io', url: 'https://agar.io' },
        { name: 'Slither.io', url: 'https://slither.io' },
        { name: 'Wordle', url: 'https://wordle.com' },
        { name: 'Chrome Dino', url: 'https://chromedino.com' },
        { name: '2048', url: 'https://play2048.co' },
        { name: 'Skribbl.io', url: 'https://skribbl.io' },
    ],
    fun: [
        { name: 'Pointer Pointer', url: 'https://pointerpointer.com' },
        { name: 'Nyan Cat', url: 'https://nyan.cat' },
        { name: 'Useless Web', url: 'https://theuselessweb.com' },
        { name: 'Heeeeeeeey', url: 'https://heeeeeeeey.com' },
        { name: 'Bees', url: 'https://beees.net' },
        { name: 'Cat Bounce', url: 'https://cat-bounce.com' },
    ],
    musique: [
        { name: 'Incredibox', url: 'https://incredibox.com' },
        { name: 'Musiclab', url: 'https://musiclab.chromeexperiments.com' },
        { name: 'Spotify', url: 'https://spotify.com' },
        { name: 'Bandcamp', url: 'https://bandcamp.com' },
        { name: 'Soundtrap', url: 'https://www.soundtrap.com' },
        { name: 'Audiomatch', url: 'https://www.audiomatch.com' },
    ],
    tech: [
        { name: 'Can I Use', url: 'https://caniuse.com' },
        { name: 'CodePen', url: 'https://codepen.io' },
        { name: 'GitHub', url: 'https://github.com' },
        { name: 'Stack Overflow', url: 'https://stackoverflow.com' },
        { name: 'CSS Tricks', url: 'https://css-tricks.com' },
        { name: 'Dev.to', url: 'https://dev.to' },
    ],
    learning: [
        { name: 'FreeCodeCamp', url: 'https://freecodecamp.org' },
        { name: 'Khan Academy', url: 'https://khanacademy.org' },
        { name: 'Duolingo', url: 'https://duolingo.com' },
        { name: 'Coursera', url: 'https://coursera.org' },
        { name: 'Codecademy', url: 'https://codecademy.com' },
        { name: 'edX', url: 'https://edx.org' },
    ],
    wtf: [
        { name: 'Fart Scroll', url: 'https://fartscroll.com' },
        { name: 'Motherfucking Website', url: 'https://motherfuckingwebsite.com' },
        { name: 'Mario Kart Road Rash', url: 'https://marioroadrash.com' },
        { name: 'This Page Left Blank', url: 'https://thispageintentionallyleftblank.com' },
        { name: 'Erase All Kittens', url: 'https://eraseallkittens.com' },
        { name: 'Pointer Pointer 2', url: 'https://pointerpointer.com' },
    ],
    danger: [
        { name: 'Staggering Beauty', url: 'https://www.staggeringbeauty.com' },
        { name: 'My Boyfriend Came Back', url: 'https://www.myboyfriendcamebackfromthewar.com' },
        { name: 'Find Invisible Cow', url: 'https://findtheinvisiblecow.com' },
        { name: 'WebGL Water', url: 'https://www.madebyevan.com/webgl-water/' },
        { name: 'Cursor In Spiral', url: 'https://spiralcursor.com' },
        { name: 'Blinding Lights', url: 'https://www.blindinglightswebgl.com' },
        { name: 'Critters', url: 'https://www.critters.com' },
        { name: 'Erratic', url: 'https://www.erraticalc.com' },
        { name: 'Pimped Babies', url: 'https://pimpedbabies.com' },
        { name: 'Is It Down', url: 'https://isitdown.site' },
    ],
};

const SHOP = [
    { id: 'theme-neon', name: '🎆 Neon', price: 50, type: 'theme', value: 'theme-neon', exclusive: false },
    { id: 'theme-sunset', name: '🌅 Sunset', price: 50, type: 'theme', value: 'theme-sunset', exclusive: false },
    { id: 'theme-ocean', name: '🌊 Ocean', price: 50, type: 'theme', value: 'theme-ocean', exclusive: false },
    { id: 'theme-glitch', name: '🌪️ Glitch', price: 150, type: 'theme', value: 'theme-glitch', exclusive: true },
];

const BADGES = [
    { id: 'first', name: '👤', condition: s => s.sites >= 1 },
    { id: 'ten', name: '🧭', condition: s => s.sites >= 10 },
    { id: 'daredevil', name: '🔥', condition: s => s.danger >= 1 },
    { id: 'fearless', name: '⚡', condition: s => s.danger >= 10 },
];

// ========== STATE ==========
let state = {
    points: 0,
    sites: 0,
    danger: 0,
    purchased: [],
    theme: 'theme-neon',
    dangerEnabled: false,
    badges: [],
};

let lastUrl = '';
let pendingDanger = null;

// ========== STORAGE ==========
function loadState() {
    const saved = localStorage.getItem('explorer-state');
    if (saved) state = JSON.parse(saved);
}

function saveState() {
    localStorage.setItem('explorer-state', JSON.stringify(state));
}

// ========== MODALES ==========
function openModal(id) {
    document.getElementById(id).classList.add('active');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

function toggleDanger() {
    if (!state.dangerEnabled) {
        openModal('enableDangerModal');
    } else {
        state.dangerEnabled = false;
        saveState();
        updateUI();
        notify('🔒 Zone Danger désactivée');
    }
}

function confirmEnableDanger() {
    state.dangerEnabled = true;
    saveState();
    closeModal('enableDangerModal');
    updateUI();
    notify('🔓 Zone Danger activée !');
}

function confirmDanger() {
    if (pendingDanger) {
        doExplore(pendingDanger, true);
        closeModal('dangerWarningModal');
        pendingDanger = null;
    }
}

// ========== EXPLORER ==========
function explore() {
    const cats = getSelectedCats();
    if (cats.length === 0) {
        alert('⚠️ Sélectionne au moins une catégorie !');
        return;
    }

    let sites = [];
    cats.forEach(c => sites = sites.concat(SITES[c]));

    if (sites.length === 0) return;

    let site;
    do {
        site = sites[Math.floor(Math.random() * sites.length)];
    } while (site.url === lastUrl && sites.length > 1);

    lastUrl = site.url;

    const isDangerOnly = cats.length === 1 && cats[0] === 'danger';
    
    if (isDangerOnly) {
        pendingDanger = site;
        openModal('dangerWarningModal');
    } else {
        doExplore(site, false);
    }
}

function doExplore(site, isDanger) {
    const pts = isDanger ? 30 : 10;
    state.points += pts;
    state.sites++;
    if (isDanger) state.danger++;

    checkBadges();
    saveState();
    updateUI();

    const txt = isDanger ? `🔥 +${pts} pts! 🔥` : `+${pts} pts! 🚀`;
    notify(txt, isDanger);

    setTimeout(() => window.open(site.url, '_blank'), 600);
}

// ========== BOUTIQUE ==========
function renderShop() {
    const cont = document.getElementById('shopContainer');
    cont.innerHTML = '';

    SHOP.forEach(item => {
        const bought = state.purchased.includes(item.id);
        const canAfford = state.points >= item.price;
        const locked = item.exclusive && !state.dangerEnabled;

        const el = document.createElement('div');
        el.className = `shop-item ${bought ? 'bought' : ''} ${item.exclusive ? 'danger' : ''}`;
        el.innerHTML = `
            <div class="shop-item-info">
                <h4>${item.name}</h4>
                <div class="shop-item-price">${item.price} pts</div>
                ${bought ? '<div class="shop-item-badge">✓ Acheté</div>' : ''}
            </div>
            <button class="btn-buy" 
                    ${bought || locked || !canAfford ? 'disabled' : ''} 
                    onclick="buyItem('${item.id}')">
                ${bought ? '✓' : locked ? '🔒' : 'Acheter'}
            </button>
        `;
        cont.appendChild(el);
    });
}

function buyItem(id) {
    const item = SHOP.find(i => i.id === id);
    if (!item) return;

    if (item.exclusive && !state.dangerEnabled) {
        notify('🔒 Déverrouille Danger d\'abord');
        return;
    }

    if (state.points >= item.price) {
        state.points -= item.price;
        state.purchased.push(id);
        if (item.type === 'theme') {
            state.theme = item.value;
            applyTheme(item.value);
        }
        saveState();
        updateUI();
        notify(`🎉 ${item.name}`);
    } else {
        notify('❌ Pas assez de pts');
    }
}

// ========== BADGES ==========
function checkBadges() {
    BADGES.forEach(b => {
        if (b.condition(state) && !state.badges.includes(b.id)) {
            state.badges.push(b.id);
        }
    });
}

function renderBadges() {
    const cont = document.getElementById('badgesContainer');
    cont.innerHTML = '';
    BADGES.forEach(b => {
        const el = document.createElement('div');
        el.className = `badge ${state.badges.includes(b.id) ? 'unlocked' : ''}`;
        el.textContent = b.name;
        el.title = b.id;
        cont.appendChild(el);
    });
}

// ========== UI ==========
function getSelectedCats() {
    const checked = document.querySelectorAll('.category-check:checked');
    const cats = new Set();
    checked.forEach(c => cats.add(c.dataset.cat));
    return Array.from(cats);
}

function applyTheme(t) {
    // Thèmes peuvent être étendus ici
    console.log('Thème appliqué:', t);
}

function notify(txt, isDanger = false) {
    const el = document.createElement('div');
    el.className = `notification ${isDanger ? 'danger' : ''}`;
    el.textContent = txt;
    document.body.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translate(-50%, -50%) scale(0.8)';
        el.style.transition = 'all 0.3s';
        setTimeout(() => el.remove(), 300);
    }, 1200);
}

function updateUI() {
    document.getElementById('pointsVal').textContent = state.points;
    document.getElementById('sitesVal').textContent = state.sites;
    document.getElementById('shopPoints').textContent = state.points;

    const toggle = document.getElementById('dangerToggle');
    const group = document.getElementById('dangerGroup');
    const check = document.getElementById('cat-danger');

    if (state.dangerEnabled) {
        toggle.classList.add('active');
        group.classList.remove('disabled');
        check.disabled = false;
    } else {
        toggle.classList.remove('active');
        group.classList.add('disabled');
        check.disabled = true;
        check.checked = false;
    }

    const cats = getSelectedCats();
    const btn = document.getElementById('exploreBtn');
    if (cats.length === 1 && cats[0] === 'danger') {
        btn.classList.add('danger-mode');
    } else {
        btn.classList.remove('danger-mode');
    }

    renderShop();
    renderBadges();
}

function resetGame() {
    if (confirm('⚠️ Réinitialiser tout ? Irréversible !')) {
        state = {
            points: 0,
            sites: 0,
            danger: 0,
            purchased: [],
            theme: 'theme-neon',
            dangerEnabled: false,
            badges: [],
        };
        saveState();
        applyTheme('theme-neon');
        updateUI();
        notify('🔄 Réinitialisé !');
    }
}

// ========== INITIALIZATION ==========
loadState();
applyTheme(state.theme);
updateUI();

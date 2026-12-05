
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// تغییر حالت شب و روز
if (localStorage.getItem('nova-theme') === 'light') {
    document.body.classList.add('light');
}

function labelTheme() {
    const light = document.body.classList.contains('light');
    $('#themeToggle').firstChild.textContent = light ? '☾ ' : '☼ ';
    $('#themeText').textContent = light ? 'حالت شب' : 'حالت روز';
}

labelTheme();

$('#themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('light');

    localStorage.setItem(
        'nova-theme',
        document.body.classList.contains('light') ? 'light' : 'dark'
    );

    labelTheme();
});

// منوی موبایل
$('#menuToggle').addEventListener('click', () => {
    $('#nav').classList.toggle('open');
});

$$('#nav a').forEach(a => {
    a.addEventListener('click', () => {
        $('#nav').classList.remove('open');
    });
});

// نوار پیشرفت اسکرول
function progress() {
    const max = document.documentElement.scrollHeight - innerHeight;

    $('#progressBar').style.width =
        (max > 0 ? scrollY / max * 100 : 0) + '%';
}

addEventListener('scroll', progress, { passive: true });
progress();

// انیمیشن ظاهر شدن بخش‌ها هنگام اسکرول
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
        }
    });
}, { threshold: 0.12 });

$$('.reveal').forEach(el => observer.observe(el));

// حرکت گرافیکی بخش اصلی با اسکرول
addEventListener('scroll', () => {
    const v = $('.visual');

    if (innerWidth < 700) return;

    const rect = $('.hero').getBoundingClientRect();

    const p = Math.max(
        -1,
        Math.min(1, -rect.top / Math.max(1, $('.hero').offsetHeight))
    );

    v.style.transform =
        `translate3d(0,${p * 35}px,0) rotateY(${-p * 4}deg)`;

    v.style.opacity = String(Math.max(0.3, 1 - p * 0.65));

}, { passive: true });

// ابزارهای محیط هوش مصنوعی
const modes = {
    chat: {
        title: 'گفتگوی هوشمند',
        placeholder: 'هر سؤالی داری اینجا بنویس...',
        answer: 'این یک پیش‌نمایش تعاملی از فضای گفتگوست. برای دریافت پاسخ واقعی باید یک سرویس هوش مصنوعی از طریق بک‌اند امن به سایت متصل شود.'
    },

    write: {
        title: 'نوشتن متن',
        placeholder: 'چه متنی می‌خواهی بنویسی؟ موضوع و لحن را توضیح بده...',
        answer: 'برای ساخت متن بهتر، موضوع، مخاطب و لحن دلخواهت را مشخص کن. این بخش نمایشی است و هنوز به مدل تولید متن متصل نیست.'
    },

    code: {
        title: 'دستیار کدنویسی',
        placeholder: 'زبان برنامه‌نویسی و مشکلت را بنویس...',
        answer: 'در نسخه کامل می‌توان کد و پیام خطا را بررسی کرد. این نمونه فقط رابط کاربری است و هنوز تحلیل واقعی کد انجام نمی‌دهد.'
    },

    idea: {
        title: 'ایده‌پردازی',
        placeholder: 'برای چه موضوعی ایده می‌خواهی؟',
        answer: 'برای طوفان فکری، هدف و محدودیت‌ها را مشخص کن و چند مسیر متفاوت را بررسی کن. پاسخ این نسخه صرفاً نمایشی است.'
    }
};

let mode = 'chat';

const messages = $('#messages');
const input = $('#promptInput');

// تغییر ابزار انتخاب‌شده
function setMode(m) {
    mode = m;

    $$('.tab').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === m);
    });

    $('#modeTitle').textContent = modes[m].title;
    input.placeholder = modes[m].placeholder;

    messages.innerHTML = `
        <div class="welcome">
            <b>✳</b>
            <h3>${modes[m].title}</h3>
            <p>درخواستت را بنویس تا پیش‌نمایش این ابزار را ببینی.</p>
        </div>
    `;
}

$$('.tab').forEach(b => {
    b.addEventListener('click', () => {
        setMode(b.dataset.mode);
    });
});

// اضافه کردن پیام به صفحه
function add(text, kind) {
    const el = document.createElement('div');

    el.className = 'message ' + kind;
    el.textContent = text;

    messages.append(el);
    messages.scrollTop = messages.scrollHeight;
}

// ارسال پیام
function send(text) {
    text = text.trim();

    if (!text) return;

    $('.welcome', messages)?.remove();

    add(text, 'user');

    input.value = '';

    setTimeout(() => {
        add(modes[mode].answer, 'bot');
    }, 450);
}

// ارسال با دکمه
$('#promptForm').addEventListener('submit', e => {
    e.preventDefault();
    send(input.value);
});

// ارسال با Enter
input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        $('#promptForm').requestSubmit();
    }
});

// دکمه‌های پیشنهاد آماده
$$('.suggestions button').forEach(b => {
    b.addEventListener('click', () => {
        send(b.textContent);
    });
});

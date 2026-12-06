const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASS = process.env.ADMIN_PASS || "admin123";

app.use(express.json({ limit: "2mb" }));
app.use(express.static(__dirname));

const db = new sqlite3.Database(path.join(__dirname, "newspaper.db"));

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function initDb() {
  await runAsync(`
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      read_time TEXT NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      body TEXT NOT NULL,
      is_hero INTEGER DEFAULT 0
    )
  `);

  await runAsync(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT NOT NULL,
      read_time TEXT NOT NULL,
      author TEXT NOT NULL,
      title TEXT NOT NULL,
      lead TEXT NOT NULL,
      body TEXT NOT NULL
    )
  `);

  await runAsync(`
    CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      count_label TEXT NOT NULL,
      icon TEXT NOT NULL,
      gradient TEXT NOT NULL,
      description TEXT NOT NULL,
      slides_json TEXT NOT NULL
    )
  `);

  await runAsync(`
    CREATE TABLE IF NOT EXISTS pdf_issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number_label TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      file_name TEXT NOT NULL,
      note TEXT NOT NULL
    )
  `);

  await runAsync(`
    CREATE TABLE IF NOT EXISTS history_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year_label TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `);

  await runAsync(`
    CREATE TABLE IF NOT EXISTS tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_info TEXT NOT NULL,
      contact TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  const [{ cnt: newsCount }] = await allAsync("SELECT COUNT(*) AS cnt FROM news");
  if (newsCount === 0) {
    await runAsync(
      `INSERT INTO news (category, date, read_time, title, excerpt, body, is_hero) VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        "Экономика",
        "Сегодня, 10:30",
        "4 мин",
        "Развитие агропромышленного комплекса и поддержка фермерских хозяйств Калмыкии в новом сезоне",
        "В правительстве республики обсудили меры субсидирования животноводческих стоянок, обновление мелиоративных систем и подготовку к сезонным работам в районах.",
        "В правительстве Республики Калмыкия прошло совещание по развитию животноводства и растениеводства. Основные акценты сделаны на поддержке семейных ферм, развитии мелиорации и подготовке техники в районах."
      ]
    );

    const seedNews = [
      [
        "Общество",
        "Сегодня, 12:15",
        "2 мин",
        "В Элисте открыли обновлённый культурно-образовательный центр для молодёжи",
        "Новое пространство оснащено лекторием, коворкингом и студией для изучения калмыцкого языка и истории.",
        "В столице Калмыкии открылся обновлённый молодёжный центр. На площадке будут проходить лекции, мастер-классы, встречи с деятелями культуры и языковые клубы с упором на доступную среду и современное оснащение.",
        0
      ],
      [
        "Районы РК",
        "Сегодня, 09:40",
        "3 мин",
        "В Лаганском и Черноземельском районах завершают модернизацию водопроводных сетей",
        "Работы идут по региональной программе повышения надёжности коммунальной инфраструктуры.",
        "Специалисты завершают укладку новых магистральных труб и монтаж насосного оборудования. Обновление сетей повысит стабильность водоснабжения жителей прибрежных и степных посёлков.",
        0
      ],
      [
        "Политика",
        "Вчера, 17:20",
        "2 мин",
        "Депутаты Народного Хурала рассмотрели поправки в закон о поддержке малого бизнеса",
        "Предлагается продлить налоговые каникулы для начинающих предпринимателей в туризме и ремёслах.",
        "На заседании парламентского комитета обсудили поддержку локального предпринимательства. Льготный режим поможет запускать новые проекты в сфере внутреннего туризма и народных промыслов.",
        0
      ],
      [
        "Культура",
        "Вчера, 14:05",
        "2 мин",
        "Национальный оркестр Калмыкии представит праздничную программу в Большом зале",
        "В программе — традиционные домбровые наигрыши и сочинения современных композиторов.",
        "Концерт объединит классические степные мелодии и современные аранжировки. Билеты на вечернюю программу доступны в том числе по Пушкинской карте.",
        0
      ]
    ];

    for (const row of seedNews) {
      await runAsync(
        `INSERT INTO news (category, date, read_time, title, excerpt, body, is_hero) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        row
      );
    }
  }

  const [{ cnt: artCount }] = await allAsync("SELECT COUNT(*) AS cnt FROM articles");
  if (artCount === 0) {
    const seedArticles = [
      [
        "Экономика и село",
        "6 мин чтения",
        "Редакционный отдел",
        "Степной характер: как семейные фермы Калмыкии внедряют современные технологии животноводства",
        "Репортаж из животноводческих хозяйств республики о солнечных электростанциях на стоянках, племенной работе и поддержке молодых фермеров.",
        "Современная животноводческая стоянка в калмыцкой степи всё чаще сочетает многовековой опыт отгонного скотоводства с автономными солнечными панелями, спутниковой связью и современными системами водопоя."
      ],
      [
        "Культура и наследие",
        "5 мин чтения",
        "Отдел культуры",
        "Мелодия домбры и голос степи: как в школах Элисты возрождают интерес к народным инструментам",
        "Интервью с педагогами детских школ искусств о том, почему всё больше юных элистинцев выбирают национальную музыку.",
        "В музыкальных классах столицы республики сегодня звучат как старинные калмыцкие наигрыши, так и современные обработки для ансамблей домбристов."
      ],
      [
        "Городская среда",
        "4 мин чтения",
        "Обозреватель",
        "Зелёный каркас Элисты: какие общественные пространства обновят в ближайшем году",
        "Разбираем планы благоустройства скверов, пешеходных зон и дворовых территорий столицы республики.",
        "Комфортная городская среда начинается с небольших, но продуманных деталей: теневых навесов, поливочного водопровода для молодых саженцев, освещения и удобных пешеходных связей."
      ]
    ];
    for (const row of seedArticles) {
      await runAsync(
        `INSERT INTO articles (topic, read_time, author, title, lead, body) VALUES (?, ?, ?, ?, ?, ?)`,
        row
      );
    }
  }

  const [{ cnt: galCount }] = await allAsync("SELECT COUNT(*) AS cnt FROM gallery");
  if (galCount === 0) {
    const seedGallery = [
      [
        "Утренняя Элиста: архитектурные символы и обновлённые скверы столицы",
        "01.12.2026",
        "3 кадра",
        "🏛",
        "linear-gradient(135deg, #102a56, #255bb5)",
        "Фотопрогулка по центральным площадям, пагоде Семи Дней и благоустроенным аллеям Элисты.",
        JSON.stringify([
          { caption: "Кадр 1/3 • Утренний свет над центральными аллеями Элисты", badge: "Элиста" },
          { caption: "Кадр 2/3 • Обновлённые пешеходные зоны и озеленение", badge: "Благоустройство" },
          { caption: "Кадр 3/3 • Вечерняя подсветка городских пространств", badge: "Столица РК" }
        ])
      ],
      [
        "Трудовые будни районов: репортаж с животноводческих стоянок",
        "28.11.2026",
        "3 кадра",
        "🌾",
        "linear-gradient(135deg, #1e3c72, #8c6b27)",
        "Кадры из Черноземельского и Яшкульского районов — подготовка к зимовке скота и работа хозяйств.",
        JSON.stringify([
          { caption: "Кадр 1/3 • Подготовка кормов и техники перед сезоном", badge: "АПК РК" },
          { caption: "Кадр 2/3 • Автономное энергоснабжение на степной стоянке", badge: "Технологии" },
          { caption: "Кадр 3/3 • Работа животноводов в районах Калмыкии", badge: "Районы РК" }
        ])
      ]
    ];
    for (const row of seedGallery) {
      await runAsync(
        `INSERT INTO gallery (title, date, count_label, icon, gradient, description, slides_json) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        row
      );
    }
  }

  const [{ cnt: pdfCount }] = await allAsync("SELECT COUNT(*) AS cnt FROM pdf_issues");
  if (pdfCount === 0) {
    await runAsync(
      `INSERT INTO pdf_issues (number_label, issue_date, file_name, note) VALUES (?, ?, ?, ?)`,
      [
        "№ 29 (6171)",
        "01.12.2026",
        "issue-29-6171-2026-12-01.pdf",
        "Свежий выпуск газеты: ключевые новости республики, социальная поддержка и официальные материалы."
      ]
    );
    await runAsync(
      `INSERT INTO pdf_issues (number_label, issue_date, file_name, note) VALUES (?, ?, ?, ?)`,
      [
        "№ 28 (6170)",
        "28.11.2026",
        "issue-28-6170-2026-11-28.pdf",
        "Постановления о благоустройстве, районные репортажи и события недели."
      ]
    );
  }

  const [{ cnt: histCount }] = await allAsync("SELECT COUNT(*) AS cnt FROM history_items");
  if (histCount === 0) {
    const seedHistory = [
      ["1991 год — Основание издания", "Выход первых номеров республиканской газеты «Известия Калмыкии», формирование редакционного коллектива и сети районных корреспондентов."],
      ["2000-е годы — Развитие тематических рубрик", "Запуск специальных полос, посвящённых сельскому хозяйству, образованию, сохранению калмыцкого языка и национальных традиций."],
      ["2010-е годы — Переход к цифровой вёрстке", "Внедрение современных издательских стандартов и формирование электронного архива PDF-выпусков для подписчиков по всей России."],
      ["2026 год — Современный мультимедийный портал", "Обновление веб-платформы издания: оперативная лента новостей, авторские статьи, фоторепортажи и открытый онлайн-архив номеров."]
    ];
    for (const row of seedHistory) {
      await runAsync(`INSERT INTO history_items (year_label, description) VALUES (?, ?)`, row);
    }
  }
}

function requireAdmin(req, res, next) {
  const pass = req.header("x-admin-pass");
  if (pass && pass === ADMIN_PASS) return next();
  return res.status(401).json({ error: "Неверный пароль администратора" });
}

app.get("/api/portal", async (req, res) => {
  try {
    const news = await allAsync("SELECT * FROM news ORDER BY is_hero DESC, id DESC");
    const articles = await allAsync("SELECT * FROM articles ORDER BY id DESC");
    const galleryRows = await allAsync("SELECT * FROM gallery ORDER BY id DESC");
    const gallery = galleryRows.map(g => ({
      ...g,
      slides: JSON.parse(g.slides_json || "[]")
    }));
    const pdfIssues = await allAsync("SELECT * FROM pdf_issues ORDER BY id DESC");
    const history = await allAsync("SELECT * FROM history_items ORDER BY id ASC");
    res.json({ news, articles, gallery, pdfIssues, history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tips", async (req, res) => {
  const { author_info, contact, message } = req.body || {};
  if (!author_info || !contact || !message) {
    return res.status(400).json({ error: "Заполните все поля" });
  }
  try {
    await runAsync(
      `INSERT INTO tips (author_info, contact, message, created_at) VALUES (?, ?, ?, ?)`,
      [author_info.trim(), contact.trim(), message.trim(), new Date().toISOString()]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body || {};
  if (password === ADMIN_PASS) return res.json({ ok: true });
  return res.status(401).json({ error: "Неверный пароль" });
});

app.get("/api/admin/tips", requireAdmin, async (req, res) => {
  try {
    const tips = await allAsync("SELECT * FROM tips ORDER BY id DESC");
    res.json({ tips });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/news", requireAdmin, async (req, res) => {
  const { category, read_time, title, excerpt, body, is_hero } = req.body || {};
  if (!title || !excerpt || !body) return res.status(400).json({ error: "Заполните заголовок, лид и текст" });
  try {
    if (is_hero) await runAsync("UPDATE news SET is_hero = 0");
    const dateLabel = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
    const result = await runAsync(
      `INSERT INTO news (category, date, read_time, title, excerpt, body, is_hero) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category || "Общество", dateLabel, read_time || "2 мин", title.trim(), excerpt.trim(), body.trim(), is_hero ? 1 : 0]
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/news/:id", requireAdmin, async (req, res) => {
  try {
    await runAsync("DELETE FROM news WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/articles", requireAdmin, async (req, res) => {
  const { topic, read_time, author, title, lead, body } = req.body || {};
  if (!title || !lead || !body) return res.status(400).json({ error: "Заполните поля статьи" });
  try {
    const result = await runAsync(
      `INSERT INTO articles (topic, read_time, author, title, lead, body) VALUES (?, ?, ?, ?, ?, ?)`,
      [topic || "Общество", read_time || "5 мин чтения", author || "Редакция", title.trim(), lead.trim(), body.trim()]
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/gallery", requireAdmin, async (req, res) => {
  const { title, count_label, icon, description } = req.body || {};
  if (!title || !description) return res.status(400).json({ error: "Заполните название и описание репортажа" });
  try {
    const dateLabel = new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
    const slides = [
      { caption: `Кадр 1/2 • ${title.trim()}`, badge: "Репортаж" },
      { caption: `Кадр 2/2 • ${description.trim()}`, badge: "Архив редакции" }
    ];
    const result = await runAsync(
      `INSERT INTO gallery (title, date, count_label, icon, gradient, description, slides_json) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        dateLabel,
        count_label || "2 кадра",
        icon || "📸",
        "linear-gradient(135deg, #0d2752, #2359b0)",
        description.trim(),
        JSON.stringify(slides)
      ]
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/pdf", requireAdmin, async (req, res) => {
  const { number_label, issue_date, file_name, note } = req.body || {};
  if (!number_label || !issue_date || !file_name) return res.status(400).json({ error: "Укажите номер, дату и имя PDF-файла" });
  try {
    const result = await runAsync(
      `INSERT INTO pdf_issues (number_label, issue_date, file_name, note) VALUES (?, ?, ?, ?)`,
      [number_label.trim(), issue_date.trim(), file_name.trim(), (note || "Электронный выпуск газеты.").trim()]
    );
    res.status(201).json({ id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Сервер запущен: http://localhost:${PORT} (пароль админки: ${ADMIN_PASS})`);
    });
  })
  .catch(err => {
    console.error("Ошибка инициализации БД:", err);
    process.exit(1);
  });

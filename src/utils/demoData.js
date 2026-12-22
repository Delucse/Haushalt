// Sample data of a fictitious single household for the demo (/demo).
//
// The data is created as CSV files in exactly the format the app reads from
// Dropbox, Filen or a local ZIP folder, so that it passes through the same
// evaluation as real data. It is created relative to the current date: the
// last twelve months plus the current one, so the demo always looks current.
// The random numbers are seeded per month, so the past does not change from
// one call to the next.

import moment from 'moment';

import {
    calcDate,
    calcFeiertage,
} from '../actions/dataframeActions/wiederkehrenderUmsatz';

const MONTHS_OF_HISTORY = 12;

// [ID, Oberkategorie, Unterkategorie] (IDs 1 and 2 are reserved by the app)
const CATEGORIES = [
    [3, 'Wohnen', 'Miete'],
    [4, 'Wohnen', 'Nebenkosten'],
    [5, 'Wohnen', 'Einrichtung'],
    [6, 'Lebensmittel', 'Supermarkt'],
    [7, 'Lebensmittel', 'Bäcker'],
    [8, 'Lebensmittel', 'Gastronomie'],
    [10, 'Mobilität', 'ÖPNV'],
    [12, 'Mobilität', 'Fahrrad'],
    [13, 'Freizeit', 'Sport'],
    [14, 'Freizeit', 'Kultur'],
    [15, 'Freizeit', 'Streaming'],
    [16, 'Mobilität', 'Reise'],
    [17, 'Wohnen', 'Ferienunterkunft'],
    [18, 'Kleidung', ''],
    [19, 'Gesundheit', 'Apotheke'],
    [20, 'Drogerie', ''],
    [22, 'Versicherung'],
    [23, 'Kommunikation', 'Internet'],
    [24, 'Kommunikation', 'Mobilfunk'],
    [25, 'Rundfunkbeitrag', ''],
    [26, 'Gehalt', ''],
    [27, 'Sonstige Einnahmen', 'Erstattung'],
    [28, 'Sonstige Einnahmen', 'Weihnachtsgeld'],
];

// recurring items: [day, amount in cents, type, category, description,
// remark, tags]
const RECURRING = [
    [1, 78000, 'Ausgabe', 3, 'Kaltmiete', 'Wohnung', ''],
    [1, 5800, 'Ausgabe', 10, 'Deutschlandticket', '', ''],
    [3, 6200, 'Ausgabe', 4, 'Strom und Heizung', 'Abschlag', ''],
    [10, 3499, 'Ausgabe', 23, 'Internet', 'Glasfaser', ''],
    [12, 1499, 'Ausgabe', 24, 'Mobilfunk', 'Handytarif', ''],
    [15, 2990, 'Ausgabe', 13, 'Fitnessstudio', 'Mitgliedsbeitrag', 'Sport'],
    [15, 1836, 'Ausgabe', 25, 'Rundfunkbeitrag', '', ''],
    [18, 1299, 'Ausgabe', 15, 'Streaming', 'Filme und Serien', ''],
    [20, 650, 'Ausgabe', 22, 'Haftpflichtversicherung', '', ''],
    [28, 245000, 'Einnahme', 26, 'Gehalt', 'Nettogehalt', ''],
];

// monthly transfer to savings (not an expense, see "Umbuchung")
const SAVINGS_DAY = 3;
const SAVINGS_AMOUNT = 40000;

const OPENING_BALANCE = 234000;

// small seeded random number generator (mulberry32)
const createRandom = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const formatAmount = (cents) => (cents / 100).toFixed(2);

const pick = (random, list) => list[Math.floor(random() * list.length)];

// variable expenses of one month
const VARIABLE = [
    {
        category: 6,
        descriptions: ['REWE', 'Edeka', 'Aldi', 'Lidl', 'Netto', 'Kaufland'],
        remarks: ['', 'Wocheneinkauf'],
        range: [1200, 6800],
        count: [8, 11],
    },
    {
        category: 7,
        descriptions: ['Bäckerei Schmidt', 'Backshop am Bahnhof'],
        remarks: ['', 'Brötchen'],
        range: [300, 900],
        count: [3, 5],
    },
    {
        category: 20,
        descriptions: ['dm', 'Rossmann'],
        remarks: ['Hygieneartikel', 'Waschmittel', ''],
        range: [800, 2500],
        count: [1, 2],
    },
    {
        category: 8,
        descriptions: [
            'Pizzeria Roma',
            'Sushi Bar',
            'Burgerladen',
            'Italiener am Markt',
            'Café Central',
            'Lieferando',
            'Kaffee to go',
        ],
        remarks: ['', 'mit Freunden', 'Mittagessen'],
        range: [1800, 5200],
        count: [4, 8],
    },
    {
        category: 14,
        descriptions: ['Kino', 'Konzert', 'Museum', 'Theater'],
        remarks: ['', 'Wochenende'],
        range: [900, 4500],
        count: [1, 2],
    },
    {
        category: 10,
        descriptions: ['Deutsche Bahn'],
        remarks: ['', 'Besuch bei der Familie'],
        range: [800, 4500],
        count: [0, 2],
    },
    {
        category: 18,
        descriptions: ['Modehaus', 'Zalando', 'Sportgeschäft'],
        remarks: ['', 'Jacke', 'Schuhe'],
        range: [3000, 11000],
        count: [0, 1],
    },
    {
        category: 19,
        descriptions: ['Apotheke'],
        remarks: ['Erkältung', 'Vitamine', ''],
        range: [1200, 3500],
        count: [0, 1],
    },
    {
        category: 5,
        descriptions: ['IKEA', 'Baumarkt'],
        remarks: ['Regal', 'Lampe', 'Kleinkram'],
        range: [2000, 12000],
        count: [0, 1],
    },
    {
        category: 12,
        descriptions: ['Fahrradladen'],
        remarks: ['Reparatur', 'Licht', 'Schloss'],
        range: [1500, 6000],
        count: [0, 1],
    },
    {
        category: 18,
        descriptions: ['Modehaus', 'Zalando', 'Sportgeschäft'],
        remarks: ['Geburtstag', 'Einladung'],
        tags: 'Geschenk',
        range: [1500, 6000],
        count: [0, 1],
    },
];

// items that happen once a year: [month, day, cents, type, category,
// description, remark, tags]
const YEARLY = [
    [3, 14, 11840, 'Ausgabe', 4, 'Nebenkostenabrechnung', 'Nachzahlung', ''],
    [6, 20, 21460, 'Einnahme', 27, 'Steuererstattung', 'Einkommensteuer', ''],
    [8, 2, 38990, 'Ausgabe', 16, 'Flug', 'Hin- und Rückflug', 'Urlaub'],
    [8, 5, 64000, 'Ausgabe', 17, 'Hotel', 'eine Woche am Meer', 'Urlaub'],
    [8, 9, 3850, 'Ausgabe', 8, 'Restaurant', 'Abendessen', 'Urlaub'],
    [8, 11, 2740, 'Ausgabe', 8, 'Café', 'Eis und Kaffee', 'Urlaub'],
    [11, 24, 115000, 'Einnahme', 28, 'Weihnachtsgeld', '', ''],
    [12, 4, 3500, 'Ausgabe', 7, 'Weihnachten', 'Nachbarn', 'Geschenk'],
    [12, 10, 4800, 'Ausgabe', 21, 'Weihnachten', 'Eltern', 'Geschenk'],
    [12, 12, 2900, 'Ausgabe', 18, 'Weihnachten', 'Schwester', 'Geschenk'],
    [12, 15, 5500, 'Ausgabe', 17, 'Weihnachten', 'Partner:in', 'Geschenk'],
];

// Creates the rows of one month: fixed items (all of the month, like the app
// creates them) and variable ones (only up to `lastDay`).
const createMonth = (month, today) => {
    const year = month.year();
    const monthNumber = month.month() + 1;
    const random = createRandom(year * 100 + monthNumber);
    const isCurrent = month.isSame(today, 'month');
    const lastDay = isCurrent ? today.date() : month.daysInMonth();
    const rows = [];

    const add = (date, cents, art, type, category, description, remark, tags) =>
        rows.push({
            date,
            cents,
            art,
            type,
            category,
            description,
            remark,
            tags,
        });

    // fixed
    const holidays = calcFeiertage(year, monthNumber);
    RECURRING.forEach(
        ([day, cents, art, category, description, remark, tags]) =>
            add(
                calcDate(year, monthNumber, day, holidays),
                cents,
                art,
                'fix',
                category,
                description,
                remark,
                tags,
            ),
    );

    const randomDate = () =>
        moment([year, monthNumber - 1, 1 + Math.floor(random() * lastDay)]);
    const randomCents = (min, max) => Math.round(min + random() * (max - min));

    // variable
    VARIABLE.forEach(
        ({ category, descriptions, remarks, tags = '', range, count }) => {
            const times =
                count[0] + Math.floor(random() * (count[1] - count[0] + 1));
            for (let i = 0; i < times; i++) {
                add(
                    randomDate(),
                    randomCents(range[0], range[1]),
                    'Ausgabe',
                    'variabel',
                    category,
                    pick(random, descriptions),
                    pick(random, remarks),
                    tags,
                );
            }
        },
    );

    // once a year
    YEARLY.forEach((item) => {
        const [calendarMonth, day, cents, art, ...rest] = item;
        if (monthNumber === calendarMonth && day <= lastDay) {
            add(
                moment([year, monthNumber - 1, day]),
                cents,
                art,
                'variabel',
                ...rest,
            );
        }
    });

    // transfer to savings
    const savingsDate = moment([year, monthNumber - 1, SAVINGS_DAY]);
    const savings = savingsDate.isAfter(today, 'day')
        ? null
        : {
              date: savingsDate,
              cents: SAVINGS_AMOUNT,
              remark: 'Sparplan Tagesgeld',
          };

    // money that is spent but not noted down (shows as "nicht gelistet")
    const unlisted = random() < 0.7 ? randomCents(1200, 7000) : 0;

    return { rows, savings, unlisted, random };
};

const toLine = (fields) => fields.join(';');

const toFile = (name, lines) =>
    new File([lines.join('\n') + '\n'], name, { type: 'text/csv' });

export const createDemoFiles = (now = moment()) => {
    const today = moment(now).startOf('day');
    const currentMonth = today.clone().startOf('month');
    const firstMonth = currentMonth
        .clone()
        .subtract(MONTHS_OF_HISTORY, 'month');

    const umsatz = [];
    const umbuchung = [];
    const abschluss = [];

    // the opening balance is the closing balance of the month before
    const openingDate = firstMonth.clone().subtract(1, 'day');
    let balance = OPENING_BALANCE;
    const addAbschluss = (date, total, random) => {
        const cash = Math.round((4000 + random() * 5000) / 50) * 50;
        abschluss.push([
            date.format('DD.MM.YYYY'),
            formatAmount(total - cash),
            formatAmount(cash),
        ]);
    };
    addAbschluss(openingDate, balance, createRandom(1));

    for (
        let month = firstMonth.clone();
        !month.isAfter(currentMonth);
        month.add(1, 'month')
    ) {
        const { rows, savings, unlisted, random } = createMonth(month, today);
        rows.forEach((row) => umsatz.push(row));
        if (savings) {
            umbuchung.push(savings);
        }
        const isCurrent = month.isSame(currentMonth);
        // closing balance: last day of the month, for the current month
        // today; the share of the month that has already passed is relevant
        const closingDate = isCurrent ? today : month.clone().endOf('month');
        const signed = (row) =>
            row.art === 'Einnahme' ? row.cents : -row.cents;
        const bookedUntilClosing = rows
            .filter((row) => !row.date.isAfter(closingDate, 'day'))
            .reduce((sum, row) => sum + signed(row), 0);
        const transferred = savings ? savings.cents : 0;
        const unlistedUntilClosing = isCurrent
            ? Math.round((unlisted * today.date()) / month.daysInMonth())
            : unlisted;
        balance =
            balance + bookedUntilClosing - transferred - unlistedUntilClosing;
        addAbschluss(closingDate, balance, random);
    }

    umsatz.sort(
        (a, b) =>
            a.date.valueOf() - b.date.valueOf() ||
            a.description.localeCompare(b.description),
    );

    return {
        kategorien: toFile('Kategorien.csv', [
            'ID;Oberkategorie;Unterkategorie',
            ...CATEGORIES.map(toLine),
        ]),
        umsatz: toFile('Umsatz.csv', [
            'Datum;Betrag;Art;Typ;Kategorie;Beschreibung;Bemerkung;Tags',
            ...umsatz.map((row) =>
                toLine([
                    row.date.format('DD.MM.YYYY'),
                    formatAmount(row.cents),
                    row.art,
                    row.type,
                    row.category,
                    row.description,
                    row.remark,
                    row.tags,
                ]),
            ),
        ]),
        wiederkehrenderUmsatz: toFile('wiederkehrenderUmsatz.csv', [
            'Tag;Betrag;Art;Kategorie;Beschreibung;Bemerkung;Tags',
            ...RECURRING.map(
                ([day, cents, art, category, description, remark, tags]) =>
                    toLine([
                        day,
                        formatAmount(cents),
                        art,
                        category,
                        description,
                        remark,
                        tags,
                    ]),
            ),
        ]),
        umbuchung: toFile('Umbuchung.csv', [
            'Datum;Betrag;Bemerkung',
            ...umbuchung.map((row) =>
                toLine([
                    row.date.format('DD.MM.YYYY'),
                    formatAmount(row.cents),
                    row.remark,
                ]),
            ),
        ]),
        abschluss: toFile('Abschluss.csv', [
            'Datum;Konto;Bargeld',
            ...abschluss.map(toLine),
        ]),
    };
};

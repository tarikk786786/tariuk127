const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

let db;

async function initDB() {
    db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Users (
            phone_number TEXT PRIMARY KEY,
            name TEXT,
            city TEXT,
            budget TEXT,
            requirement TEXT,
            email TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS ChatHistory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            phone_number TEXT,
            role TEXT, -- 'user' or 'model'
            message TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (phone_number) REFERENCES Users(phone_number)
        );
    `);
    console.log('Database initialized.');
}

async function getOrCreateUser(phone_number) {
    let user = await db.get('SELECT * FROM Users WHERE phone_number = ?', [phone_number]);
    if (!user) {
        await db.run('INSERT INTO Users (phone_number) VALUES (?)', [phone_number]);
        user = { phone_number, name: null, city: null, budget: null, requirement: null, email: null };
    }
    return user;
}

async function getChatHistory(phone_number, limit = 20) {
    const history = await db.all(
        'SELECT role, message FROM ChatHistory WHERE phone_number = ? ORDER BY timestamp DESC LIMIT ?',
        [phone_number, limit]
    );
    return history.reverse().map(row => ({
        role: row.role,
        parts: [{ text: row.message }]
    }));
}

async function saveMessage(phone_number, role, message) {
    await db.run(
        'INSERT INTO ChatHistory (phone_number, role, message) VALUES (?, ?, ?)',
        [phone_number, role, message]
    );
}

module.exports = {
    initDB,
    getOrCreateUser,
    getChatHistory,
    saveMessage
};

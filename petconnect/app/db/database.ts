import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase;

export async function openDatabase() {
  if (!db) {
    db = await SQLite.openDatabaseAsync("petconnect.db");
  }
  return db;
}

export async function createTables() {
  const database = await openDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL
    );
  `);
}

export async function registerUser(email: string, senha: string) {
  const database = await openDatabase();
  await database.runAsync(
    "INSERT INTO usuarios (email, senha) VALUES (?, ?)",
    [email, senha]
  );
}

export async function getUser(email: string, senha: string) {
  const database = await openDatabase();
  const result = await database.getAllAsync(
    "SELECT * FROM usuarios WHERE email = ? AND senha = ?",
    [email, senha]
  );
  return result.length > 0 ? result[0] : null;
}

/**
 * Memory Manager - Handles persistent conversation memory
 * 
 * Uses SQLite for local storage with the following schema:
 * - sessions: Conversation sessions with metadata
 * - messages: Individual message history
 * - context: Session-specific context data
 */

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

class MemoryManager {
  constructor() {
    this.db = null;
    this.dbPath = path.resolve(process.cwd(), 'data', 'memory.db');
  }

  async initialize() {
    // Ensure data directory exists
    const dataDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Initialize database
    this.db = new Database(this.dbPath);
    
    // Create tables if they don't exist
    this.createTables();
    
    console.log('💾 Memory system initialized');
  }

  createTables() {
    // Sessions table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        context TEXT
      )
    `);

    // Messages table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES sessions (id)
      )
    `);

    // Create indexes for performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);
      CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages (session_id);
      CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages (timestamp);
    `);
  }

  async getSession(sessionId) {
    const sessionStmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?');
    const session = sessionStmt.get(sessionId);
    
    if (!session) return null;

    // Get session messages
    const messagesStmt = this.db.prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY timestamp ASC');
    const messages = messagesStmt.all(sessionId);

    return {
      ...session,
      context: session.context ? JSON.parse(session.context) : {},
      history: messages
    };
  }

  async saveSession(session) {
    const { id, userId, context, history } = session;
    const now = new Date().toISOString();

    // Save or update session
    const sessionStmt = this.db.prepare(`
      INSERT OR REPLACE INTO sessions (id, user_id, created_at, updated_at, context)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    sessionStmt.run(
      id,
      userId,
      session.createdAt || now,
      now,
      JSON.stringify(context)
    );

    // Save messages if provided
    if (history && history.length > 0) {
      const messageStmt = this.db.prepare(`
        INSERT OR REPLACE INTO messages (id, session_id, role, content, timestamp)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      const transaction = this.db.transaction((messages) => {
        for (const msg of messages) {
          messageStmt.run(msg.id, id, msg.role, msg.content, msg.timestamp);
        }
      });
      
      transaction(history);
    }
  }

  async getRecentSessions(userId, limit = 10) {
    const stmt = this.db.prepare(`
      SELECT * FROM sessions 
      WHERE user_id = ? 
      ORDER BY updated_at DESC 
      LIMIT ?
    `);
    
    const sessions = stmt.all(userId, limit);
    return sessions.map(session => ({
      ...session,
      context: session.context ? JSON.parse(session.context) : {}
    }));
  }

  async close() {
    if (this.db) {
      this.db.close();
    }
  }
}

module.exports = { MemoryManager };
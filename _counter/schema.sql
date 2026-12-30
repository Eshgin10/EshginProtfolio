CREATE TABLE IF NOT EXISTS posts(slug TEXT PRIMARY KEY, reads INTEGER DEFAULT 0, readers INTEGER DEFAULT 0);
INSERT OR IGNORE INTO posts(slug) VALUES ('how-ai-is-transforming-coding'), ('studying-at-rtu');

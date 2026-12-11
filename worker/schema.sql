CREATE TABLE IF NOT EXISTS visits (
  date TEXT NOT NULL,
  code TEXT NOT NULL,
  body TEXT NOT NULL,
  updated TEXT NOT NULL,
  PRIMARY KEY (date, code)
);
CREATE INDEX IF NOT EXISTS visits_code ON visits (code, date);

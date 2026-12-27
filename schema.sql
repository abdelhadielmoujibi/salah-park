CREATE TABLE IF NOT EXISTS visits (
 visitor text NOT NULL,
 day date NOT NULL,
 PRIMARY KEY (visitor,day)
);
CREATE INDEX IF NOT EXISTS visits_day ON visits(day);

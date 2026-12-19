-- A short clip of the live site and extra screens for each project's showcase.
ALTER TABLE projects ADD COLUMN clip_id BIGINT REFERENCES media (id) ON DELETE RESTRICT;
ALTER TABLE projects ADD COLUMN screens TEXT NOT NULL DEFAULT '[]';
ALTER TABLE projects ADD COLUMN screen_style VARCHAR(10) NOT NULL DEFAULT 'phone';

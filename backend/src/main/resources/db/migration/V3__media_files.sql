-- Uploaded files kept in the database itself (STORAGE=database, the default): one row per file.
-- `name` matches media.public_id; the API serves the bytes at /files/{name}.
CREATE TABLE media_files (
  name       VARCHAR(200) PRIMARY KEY,
  mime       VARCHAR(100) NOT NULL,
  data       BYTEA        NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

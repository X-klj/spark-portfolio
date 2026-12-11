USE spark_portfolio;

SET @owner_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'spark_portfolio'
    AND TABLE_NAME = 'works'
    AND COLUMN_NAME = 'uploaded_by'
);

SET @owner_sql = IF(
  @owner_column_exists = 0,
  'ALTER TABLE works ADD COLUMN uploaded_by BIGINT UNSIGNED NULL AFTER status, ADD KEY idx_works_uploaded_by (uploaded_by), ADD CONSTRAINT fk_works_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES users (id) ON DELETE SET NULL',
  'SELECT 1'
);

PREPARE owner_stmt FROM @owner_sql;
EXECUTE owner_stmt;
DEALLOCATE PREPARE owner_stmt;

UPDATE works SET uploaded_by = 4 WHERE id BETWEEN 52 AND 62 AND uploaded_by IS NULL;

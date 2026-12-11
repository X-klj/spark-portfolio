USE spark_portfolio;

SET @prompt_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'spark_portfolio'
    AND TABLE_NAME = 'works'
    AND COLUMN_NAME = 'prompt'
);

SET @prompt_sql = IF(
  @prompt_column_exists = 0,
  'ALTER TABLE works ADD COLUMN prompt TEXT NULL AFTER summary',
  'SELECT 1'
);

PREPARE prompt_stmt FROM @prompt_sql;
EXECUTE prompt_stmt;
DEALLOCATE PREPARE prompt_stmt;

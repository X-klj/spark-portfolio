USE spark_portfolio;

SET @avatar_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'spark_portfolio'
    AND TABLE_NAME = 'users'
    AND COLUMN_NAME = 'avatar_url'
);

SET @avatar_sql = IF(
  @avatar_column_exists = 0,
  'ALTER TABLE users ADD COLUMN avatar_url VARCHAR(255) NULL AFTER name',
  'SELECT 1'
);

PREPARE avatar_stmt FROM @avatar_sql;
EXECUTE avatar_stmt;
DEALLOCATE PREPARE avatar_stmt;

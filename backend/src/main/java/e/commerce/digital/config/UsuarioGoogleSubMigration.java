package e.commerce.digital.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class UsuarioGoogleSubMigration implements ApplicationRunner {

    private static final String COLUMN_QUERY = """
            SELECT COUNT(*)
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'usuarios'
              AND COLUMN_NAME = 'google_sub'
            """;
    private static final String UNIQUE_INDEX_QUERY = """
            SELECT COUNT(*)
            FROM information_schema.STATISTICS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'usuarios'
              AND COLUMN_NAME = 'google_sub'
              AND NON_UNIQUE = 0
            """;

    private final JdbcTemplate jdbcTemplate;

    public UsuarioGoogleSubMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (count(COLUMN_QUERY) == 0) {
            jdbcTemplate.execute("ALTER TABLE usuarios ADD COLUMN google_sub varchar(255) NULL");
            log.info("Added usuarios.google_sub for Google sign-in");
        }
        if (count(UNIQUE_INDEX_QUERY) == 0) {
            jdbcTemplate.execute("CREATE UNIQUE INDEX uk_usuarios_google_sub ON usuarios (google_sub)");
            log.info("Added unique index for usuarios.google_sub");
        }
    }

    private int count(String query) {
        Integer result = jdbcTemplate.queryForObject(query, Integer.class);
        return result == null ? 0 : result;
    }
}

package e.commerce.digital.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.ApplicationArguments;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class UsuarioGoogleSubMigrationTest {

    @Test
    void addsNullableColumnAndUniqueIndexWhenMissing() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class))).thenReturn(0);
        UsuarioGoogleSubMigration migration = new UsuarioGoogleSubMigration(jdbcTemplate);

        migration.run(mock(ApplicationArguments.class));

        verify(jdbcTemplate).execute("ALTER TABLE usuarios ADD COLUMN google_sub varchar(255) NULL");
        verify(jdbcTemplate).execute("CREATE UNIQUE INDEX uk_usuarios_google_sub ON usuarios (google_sub)");
    }

    @Test
    void leavesExistingColumnAndUniqueIndexUnchanged() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class))).thenReturn(1);
        UsuarioGoogleSubMigration migration = new UsuarioGoogleSubMigration(jdbcTemplate);

        migration.run(mock(ApplicationArguments.class));

        verify(jdbcTemplate, never()).execute(anyString());
    }
}

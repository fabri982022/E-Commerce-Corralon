package e.commerce.digital.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import static org.assertj.core.api.Assertions.assertThat;

class SecurityConfigCorsTest {

    @Test
    void allowsConfiguredFrontendOriginsWithCredentialsAndRejectsOthers() {
        String frontendOrigin = "https://e-commerce-corralon-frontend.onrender.com";
        String localOrigin = "http://localhost:3000";
        CorsConfigurationSource source = new SecurityConfig().corsConfigurationSource(
                localOrigin + ", http://localhost:5173, " + frontendOrigin);
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/auth/login");

        CorsConfiguration configuration = source.getCorsConfiguration(request);

        assertThat(configuration).isNotNull();
        assertThat(configuration.checkOrigin(localOrigin)).isEqualTo(localOrigin);
        assertThat(configuration.checkOrigin("http://localhost:5173")).isEqualTo("http://localhost:5173");
        assertThat(configuration.checkOrigin(frontendOrigin)).isEqualTo(frontendOrigin);
        assertThat(configuration.getAllowCredentials()).isTrue();
        assertThat(configuration.checkOrigin("https://other.example")).isNull();
    }
}

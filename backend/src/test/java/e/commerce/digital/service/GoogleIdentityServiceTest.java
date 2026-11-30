package e.commerce.digital.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GoogleIdentityServiceTest {

    @Mock
    private GoogleIdTokenVerifier verifier;
    @Mock
    private GoogleIdToken idToken;
    @Mock
    private GoogleIdToken.Payload payload;

    private GoogleIdentityService service;

    @BeforeEach
    void setUp() {
        service = new GoogleIdentityService(verifier);
    }

    @Test
    void verify_returnsVerifiedGoogleIdentity() throws Exception {
        when(verifier.verify("signed-token")).thenReturn(idToken);
        when(idToken.getPayload()).thenReturn(payload);
        when(payload.getSubject()).thenReturn("google-sub");
        when(payload.getEmail()).thenReturn("ana@mail.com");
        when(payload.getEmailVerified()).thenReturn(true);
        when(payload.get("given_name")).thenReturn("Ana");
        when(payload.get("family_name")).thenReturn("Pérez");

        GoogleIdentityService.GoogleIdentity identity = service.verify("signed-token");

        assertThat(identity.subject()).isEqualTo("google-sub");
        assertThat(identity.email()).isEqualTo("ana@mail.com");
        assertThat(identity.givenName()).isEqualTo("Ana");
        assertThat(identity.familyName()).isEqualTo("Pérez");
    }

    @Test
    void verify_rejectsUnverifiedEmail() throws Exception {
        when(verifier.verify("signed-token")).thenReturn(idToken);
        when(idToken.getPayload()).thenReturn(payload);
        when(payload.getSubject()).thenReturn("google-sub");
        when(payload.getEmail()).thenReturn("ana@mail.com");
        when(payload.getEmailVerified()).thenReturn(false);
        when(payload.get("given_name")).thenReturn("Ana");
        when(payload.get("family_name")).thenReturn("Pérez");

        assertThatThrownBy(() -> service.verify("signed-token"))
                .isInstanceOf(BadCredentialsException.class);
    }
}

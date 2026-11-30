package e.commerce.digital.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import e.commerce.digital.exception.GoogleIdentityProviderException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;

@Service
@RequiredArgsConstructor
public class GoogleIdentityService {

    private final GoogleIdTokenVerifier verifier;

    public GoogleIdentity verify(String credential) {
        if (credential == null || credential.isBlank()) {
            throw new BadCredentialsException("Credencial de Google inválida");
        }

        GoogleIdToken idToken;
        try {
            idToken = verifier.verify(credential);
        } catch (GeneralSecurityException ex) {
            throw new BadCredentialsException("Credencial de Google inválida", ex);
        } catch (IOException ex) {
            throw new GoogleIdentityProviderException(ex);
        }

        if (idToken == null) {
            throw new BadCredentialsException("Credencial de Google inválida");
        }

        GoogleIdToken.Payload payload = idToken.getPayload();
        String subject = payload.getSubject();
        String email = payload.getEmail();
        String givenName = stringClaim(payload, "given_name");
        String familyName = stringClaim(payload, "family_name");

        if (subject == null || subject.isBlank()
                || !Boolean.TRUE.equals(payload.getEmailVerified())
                || email == null || email.isBlank() || email.length() > 50
                || givenName == null || givenName.isBlank() || givenName.length() > 50
                || familyName == null || familyName.isBlank() || familyName.length() > 50) {
            throw new BadCredentialsException("La cuenta de Google no tiene un perfil válido");
        }

        return new GoogleIdentity(subject, email, givenName, familyName);
    }

    private String stringClaim(GoogleIdToken.Payload payload, String name) {
        Object value = payload.get(name);
        return value instanceof String text ? text.trim() : null;
    }

    public record GoogleIdentity(String subject, String email, String givenName, String familyName) {
    }
}

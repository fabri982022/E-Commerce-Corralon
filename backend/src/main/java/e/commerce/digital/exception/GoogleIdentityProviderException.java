package e.commerce.digital.exception;

public class GoogleIdentityProviderException extends RuntimeException {

    public GoogleIdentityProviderException(Throwable cause) {
        super("No se pudo verificar la identidad con Google", cause);
    }
}

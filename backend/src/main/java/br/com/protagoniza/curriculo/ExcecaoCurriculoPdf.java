package br.com.protagoniza.curriculo;

final class ExcecaoCurriculoPdf extends RuntimeException {

    enum Motivo {
        INVALID_PDF,
        LIMIT_EXCEEDED,
        NO_TEXT
    }

    private final Motivo reason;

    ExcecaoCurriculoPdf(Motivo reason) {
        super(reason.name());
        this.reason = reason;
    }

    Motivo motivo() {
        return reason;
    }
}

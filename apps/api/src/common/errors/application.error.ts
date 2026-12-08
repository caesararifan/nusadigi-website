export enum ApplicationErrorKind {
  VALIDATION = 'VALIDATION',
  UNAUTHENTICATED = 'UNAUTHENTICATED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  BUSINESS_RULE = 'BUSINESS_RULE',
}

export abstract class ApplicationError extends Error {
  abstract readonly kind: ApplicationErrorKind;

  protected constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);

    this.name = new.target.name;
  }
}

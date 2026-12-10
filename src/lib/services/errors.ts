export class CommerceError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "CommerceError";
    this.code = code;
  }
}

export class StockConflictError extends CommerceError {
  readonly sku: string;
  readonly available: number;

  constructor(sku: string, available: number) {
    super("STOCK_CONFLICT", `Not enough stock for ${sku} (available: ${available}).`);
    this.name = "StockConflictError";
    this.sku = sku;
    this.available = available;
  }
}

export class AuthenticationError extends CommerceError {
  constructor(message = "Invalid email or password.") {
    super("AUTH_INVALID", message);
    this.name = "AuthenticationError";
  }
}

export class EmailTakenError extends CommerceError {
  constructor() {
    super("EMAIL_TAKEN", "This email is already registered.");
    this.name = "EmailTakenError";
  }
}

export class ValidationError extends CommerceError {
  constructor(message: string) {
    super("VALIDATION", message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends CommerceError {
  constructor(message = "Not found.") {
    super("NOT_FOUND", message);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends CommerceError {
  constructor(message = "Forbidden.") {
    super("FORBIDDEN", message);
    this.name = "ForbiddenError";
  }
}

export class DemoDisabledError extends CommerceError {
  constructor() {
    super("DEMO_DISABLED", "Demo login is disabled.");
    this.name = "DemoDisabledError";
  }
}

export class InvalidTransitionError extends CommerceError {
  constructor(message: string) {
    super("INVALID_TRANSITION", message);
    this.name = "InvalidTransitionError";
  }
}

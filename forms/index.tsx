import { JSX } from "preact";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export abstract class Form<T> {
  public abstract render(values: T | null): JSX.Element;
  public abstract validate(form: FormData): T;
  protected readField(form: FormData, key: string): string {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  }
  protected readFieldDigits(form: FormData, key: string): string {
    const data = this.readField(form, key);
    return data.replace(/\D/g, "");
  }
}

/** Error HTTP con código de estado explícito para el middleware global. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

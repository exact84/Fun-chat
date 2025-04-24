type Subscriber = (message: string) => void;

export class ErrorObserver {
  private static instance: ErrorObserver;
  private subscribers: Subscriber[] = [];

  // private constructor() {}

  public static getInstance(): ErrorObserver {
    if (!ErrorObserver.instance) {
      ErrorObserver.instance = new ErrorObserver();
    }
    return ErrorObserver.instance;
  }

  public subscribe(fn: Subscriber): void {
    this.subscribers.push(fn);
  }

  public unsubscribe(fn: Subscriber): void {
    this.subscribers = this.subscribers.filter((sub) => sub !== fn);
  }

  public notify(message: string): void {
    for (const subscriber of this.subscribers) {
      subscriber(message);
    }
  }
}

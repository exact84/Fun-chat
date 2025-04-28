import { createLogin } from './login';
import { createAbout } from './about';
import { createChat } from './chat';
import { newElement } from './utils';
import { User } from './user';

const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  CHAT: '/chat',
  ABOUT: '/about',
  ERROR: '/error',
  HOME_ALIAS: '/fun-chat/',
} as const;

interface RouterGlobal {
  appRouter?: Router;
}

const routerGlobal: RouterGlobal = {};

export default class Router {
  private readonly routes: Record<string, () => void>;
  private readonly root: HTMLElement;
  private chatContainer: HTMLElement | undefined = undefined;
  private aboutContainer: HTMLElement | undefined = undefined;
  private loginContainer: HTMLElement | undefined = undefined;

  constructor(root: HTMLElement) {
    this.root = root;
    this.routes = {
      [ROUTES.HOME]: (): void => {
        this.renderHome();
      },
      [ROUTES.LOGIN]: (): void => {
        this.renderLogin();
      },
      [ROUTES.CHAT]: (): void => {
        this.renderChat();
      },
      [ROUTES.ABOUT]: (): void => {
        this.renderAbout();
      },
      [ROUTES.ERROR]: (): void => {
        this.renderErrorPage();
      },
    };

    routerGlobal.appRouter = this;

    globalThis.addEventListener('popstate', () => {
      this.handleRouteChange();
    });
    this.handleRouteChange();
  }

  public navigate(path: string): void {
    if (globalThis.location.pathname !== path) {
      globalThis.history.pushState({}, '', path);
      this.handleRouteChange();
    }
  }

  private handleRouteChange(): void {
    let path = globalThis.location.pathname;
    if (path === '' || path === ROUTES.HOME || path === ROUTES.HOME_ALIAS) {
      path = ROUTES.HOME;
    }

    this.root.replaceChildren();
    const routeHandler = this.routes[path];

    if (routeHandler) {
      routeHandler();
    } else {
      this.renderErrorPage();
    }
  }

  private renderHome(): void {
    if (User.instance && routerGlobal.appRouter) {
      routerGlobal.appRouter.navigate('/chat');
      return;
    }
    if (this.chatContainer) {
      this.chatContainer.style.display = 'none';
    } else {
      this.loginContainer = document.createElement('div');
      this.root.append(this.loginContainer);
      createLogin(this.loginContainer);
    }
  }

  private renderLogin(): void {
    if (User.instance && routerGlobal.appRouter) {
      routerGlobal.appRouter.navigate('/chat');
      return;
    }
    if (this.chatContainer) {
      this.chatContainer.style.display = 'none';
    }
    this.loginContainer = document.createElement('div');
    this.root.append(this.loginContainer);
    createLogin(this.loginContainer);
  }

  private renderChat(): void {
    if (!User.instance && routerGlobal.appRouter) {
      routerGlobal.appRouter.navigate('/login');
      return;
    }
    if (this.loginContainer) {
      this.loginContainer.style.display = 'none';
    }
    this.chatContainer = document.createElement('div');
    this.root.append(this.chatContainer);
    createChat(this.chatContainer);
  }

  private renderAbout(): void {
    if (this.chatContainer) {
      this.chatContainer.style.display = 'none';
    }
    if (this.loginContainer) {
      this.loginContainer.style.display = 'none';
    }
    this.aboutContainer = document.createElement('div');
    this.root.append(this.aboutContainer);
    createAbout(this.aboutContainer);
  }

  private renderErrorPage(): void {
    this.root.replaceChildren();

    newElement('h1', 'Error 404', this.root);
    newElement('h2', 'Page Not Found', this.root);
    newElement('p', 'The page you are looking for does not exist.', this.root);

    const backButton = newElement('button', 'Back to Home', this.root, [
      'back-button',
    ]);
    backButton.addEventListener('click', () => {
      this.navigate(ROUTES.HOME);
    });
  }
}

export { routerGlobal };

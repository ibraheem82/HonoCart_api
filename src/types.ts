import { Env } from './db/index';

export type Variables = {
    user: {
        sub: string;
        email: string;
        role: string;
    };
};

export type AppContext = {
    Bindings: Env;
    Variables: Variables;
};

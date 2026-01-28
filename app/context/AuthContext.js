import { createContext } from "react";

export const AuthContext = createContext({
    user: null,
    accessToken: null,
    setAccessToken: () => {},
    logout: async () => {}
})
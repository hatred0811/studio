'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';

type UserContextType = {
  username: string | null;
  setUsername: (name: string) => void;
};

export const UserContext = createContext<UserContextType>({
  username: null,
  setUsername: () => {},
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [username, setUsernameState] = useState<string | null>(null);

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUsernameState(storedUsername);
    }
  }, []);

  const setUsername = (name: string) => {
    localStorage.setItem('username', name);
    setUsernameState(name);
  };

  return (
    <UserContext.Provider value={{ username, setUsername }}>
      {children}
    </UserContext.Provider>
  );
};

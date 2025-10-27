// types.ts

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface Poll {
  id: string;
  title: string;
  description?: string;
  created_by: string;
  created_at: string;
  expires_at?: string;
  is_public: boolean;
  options?: Option[];
  likes_count?: number;
  votes?: Vote[];
  likes?: Like[];
  hasVoted?: boolean;
  hasLiked?: boolean;
}

export interface Option {
  id: string;
  poll_id: string;
  text: string;
  order?: number;
  created_at: string;
  votes?: Vote[];
  votes_count?: number;
}

export interface Vote {
  id: string;
  poll_id: string;
  option_id: string;
  user_id: string;
  created_at: string;
}

export interface Like {
  id: string;
  poll_id: string;
  user_id: string;
  created_at: string;
}

export interface NewPoll {
  title: string;
  description?: string;
  expires_at?: string | null;
  is_public?: boolean;
  options?: string[];
}

export interface NewOption {
  text: string;
  order?: number;
}

export enum UserRole {
  ATHLETE = "ATHLETE",
  COACH = "COACH",
  SCOUT = "SCOUT",
  TOURNAMENT_ORGANIZER = "TOURNAMENT_ORGANIZER",
}

export enum Sport {
  FOOTBALL = "FOOTBALL",
  BASKETBALL = "BASKETBALL",
  CRICKET = "CRICKET",
  TENNIS = "TENNIS",
  BASEBALL = "BASEBALL",
  HOCKEY = "HOCKEY",
  RUGBY = "RUGBY",
  GOLF = "GOLF",
  BOXING = "BOXING",
  MMA = "MMA",
  SWIMMING = "SWIMMING",
  ATHLETICS = "ATHLETICS",
  VOLLEYBALL = "VOLLEYBALL",
  BADMINTON = "BADMINTON",
  TABLE_TENNIS = "TABLE_TENNIS",
  OTHER = "OTHER",
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  bio: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  primarySport: Sport | null;
  location: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  badge?: number;
}

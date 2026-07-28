import type {
  User,
  Profile,
  Connection,
  Post,
  PostLike,
  Comment,
  CommentLike,
  Message,
  Conversation,
  ConversationParticipant,
  Job,
  JobApplication,
  Notification,
  Event,
  EventAttendee,
  SavedPost,
  Report,
  Tournament,
  Follow,
  SavedAthlete,
} from "@/generated/prisma";

export type {
  User,
  Profile,
  Connection,
  Post,
  PostLike,
  Comment,
  CommentLike,
  Message,
  Conversation,
  ConversationParticipant,
  Job,
  JobApplication,
  Notification,
  Event,
  EventAttendee,
  SavedPost,
  Report,
  Tournament,
  Follow,
  SavedAthlete,
};

export type UserRole = "ATHLETE" | "COACH" | "SCOUT" | "TOURNAMENT_ORGANIZER";

export type CreatePostInput = {
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  type?: Post["type"];
};

export type UpdateProfileInput = {
  headline?: string;
  summary?: string;
  experience?: ExperienceEntry[];
  education?: EducationEntry[];
  skills?: string[];
  achievements?: AchievementEntry[];
  stats?: Record<string, unknown>;
  certifications?: string[];
  languages?: string[];
  socialLinks?: SocialLinks;
  availability?: Profile["availability"];
  position?: string;
  height?: string;
  weight?: string;
  age?: number;
  experienceYears?: number;
  highlightVideos?: string[];
  coverImage?: string;
};

export type ExperienceEntry = {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  currentlyHere?: boolean;
};

export type EducationEntry = {
  school: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  description?: string;
};

export type AchievementEntry = {
  title: string;
  date: string;
  description?: string;
  organization?: string;
};

export type SocialLinks = {
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  tiktok?: string;
  website?: string;
};

export type ConnectionWithUser = Connection & {
  requester: Pick<User, "id" | "name" | "avatarUrl" | "role" | "sport" | "team">;
  receiver: Pick<User, "id" | "name" | "avatarUrl" | "role" | "sport" | "team">;
};

export type PostWithAuthor = Post & {
  author: Pick<
    User,
    "id" | "name" | "avatarUrl" | "role" | "sport" | "team"
  > & {
    _count?: { followers: number; following: number };
  };
  likes?: (PostLike & {
    user: Pick<User, "id" | "name" | "avatarUrl">;
  })[];
  comments?: CommentWithAuthor[];
  savedByMe?: boolean;
  likedByMe?: boolean;
};

export type CommentWithAuthor = Comment & {
  author: Pick<User, "id" | "name" | "avatarUrl" | "role">;
  replies?: CommentWithAuthor[];
};

export type ConversationWithParticipants = Conversation & {
  participants: (ConversationParticipant & {
    user: Pick<User, "id" | "name" | "avatarUrl" | "role">;
  })[];
  lastMessage?: MessageWithSender;
};

export type MessageWithSender = Message & {
  sender: Pick<User, "id" | "name" | "avatarUrl">;
};

export type JobWithPoster = Job & {
  poster: Pick<User, "id" | "name" | "avatarUrl" | "role" | "team">;
  _count?: {
    applications: number;
  };
};

export type JobApplicationWithJob = JobApplication & {
  job: Job & {
    poster: Pick<User, "id" | "name" | "avatarUrl">;
  };
};

export type NotificationWithRelations = Notification & {
  relatedUser?: Pick<User, "id" | "name" | "avatarUrl"> | null;
};

export type TournamentWithOrganizer = Tournament & {
  organizer: Pick<
    User,
    "id" | "name" | "avatarUrl" | "role"
  >;
  _count?: {
    registrations: number;
  };
};

export type UserWithProfile = User & {
  profile: Profile | null;
  _count?: {
    followers: number;
    following: number;
    posts: number;
  };
};

export type UserWithFollowInfo = Pick<
  User,
  "id" | "name" | "avatarUrl" | "role" | "sport" | "team" | "location"
> & {
  profile: Pick<Profile, "headline" | "skills"> | null;
  _count?: {
    followers: number;
    following: number;
  };
  isFollowing?: boolean;
};

export type SearchResult = {
  users: (User & { profile: Pick<Profile, "headline" | "skills"> | null })[];
  posts: PostWithAuthor[];
  jobs: JobWithPoster[];
  tournaments: TournamentWithOrganizer[];
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
};

export type FeedFilter = {
  type?: Post["type"];
  sport?: string;
  authorId?: string;
};

export type UserSearchParams = {
  query?: string;
  role?: User["role"];
  sport?: string;
  location?: string;
  availability?: Profile["availability"];
  page?: number;
  pageSize?: number;
};

export type JobSearchParams = {
  query?: string;
  type?: Job["type"];
  category?: Job["category"];
  sport?: string;
  location?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
};

export type TournamentSearchParams = {
  query?: string;
  sport?: string;
  location?: string;
  upcoming?: boolean;
  page?: number;
  pageSize?: number;
};

export type DashboardStats = {
  totalConnections: number;
  totalFollowers: number;
  totalFollowing: number;
  totalPosts: number;
  postLikesReceived: number;
  profileViews: number;
  recentActivity: string;
};

export type LandingPageProps = {
  user: User | null;
};

export type PricingPlan = {
  id: string;
  name: string;
  price: number;
  interval: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
};

export type NavItem = {
  label: string;
  href: string;
};

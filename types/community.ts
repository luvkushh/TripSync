export interface CommunityPhotoPost {
  id: string;
  /** Optional room code if uploaded from a private Squad Room */
  roomCode: string | null;
  isPublic: boolean;
  isShowcase?: boolean;
  squadName: string;
  authorName: string;
  authorAvatar: string;
  experienceId: string;
  experienceName: string;
  locationLabel: string;
  imageUrl: string;
  caption: string;
  roastTag: string;
  fearScore: number; // 1-10 honest fear score
  reactions: {
    fire: number;
    laugh: number;
    send: number;
  };
  createdAt: string;
}

import {
  DanceGLB,
  DancePoseWEBP,
  KungFuGLB,
  KungFuPoseWEBP,
  MusclorGLB,
  MusclorPoseWEBP,
  SittingGLB,
  SittingPoseWEBP,
  StandingGLB,
  StandingPoseWEBP,
  SupermanGLB,
  SupermanPoseWEBP,
} from "@/assets";

export type Pose = {
  name: string;
  thumbnail: string;
  url: string;
};

export const poses: Pose[] = [
  {
    name: "Kung Fu",
    thumbnail: KungFuPoseWEBP,
    url: KungFuGLB,
  },
  {
    name: "Dance",
    thumbnail: DancePoseWEBP,
    url: DanceGLB,
  },
  {
    name: "Musclor",
    thumbnail: MusclorPoseWEBP,
    url: MusclorGLB,
  },
  {
    name: "Sitting",
    thumbnail: SittingPoseWEBP,
    url: SittingGLB,
  },
  {
    name: "Standing",
    thumbnail: StandingPoseWEBP,
    url: StandingGLB,
  },
  {
    name: "Superman",
    thumbnail: SupermanPoseWEBP,
    url: SupermanGLB,
  },
];

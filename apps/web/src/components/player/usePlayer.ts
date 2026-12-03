"use client";

import { useSyncExternalStore } from "react";
import { playing, playingOnServer, subscribe } from "@/lib/player";

export const usePlayer = () =>
  useSyncExternalStore(subscribe, playing, playingOnServer);

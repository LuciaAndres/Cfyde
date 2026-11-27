import { createContext, useContext, useState, useEffect, ReactNode} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../firebaseConfig';

import {
    doc,
    getDoc,
    setDoc
} from 'firebase/firestore';

type PlayerContextType = {
    xp: number;
    level: number;
    addXp: (xp: number) => void;
};

type PlayerData = {
    xp: number;
    level: number;
};

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
    const [playerData, setPlayerData] = useState<PlayerData>({
        xp: 0,
        level: 1
    });

    const [isLoaded, setIsLoaded] = useState(false);
    const [canSave, setCanSave] = useState(false);

    // Identify whether the player is logged in
    const userId = auth.currentUser?.uid ?? null;

    // Load player data
    useEffect(() => {
        let active = true;

        const loadPlayerData = async () => {
            try {
                let savedData: PlayerData | null = null;

                if (userId) {
                    // Registered user: load from Firestore
                    const playerRef = doc(db, 'users', userId);
                    const playerSnapshot = await getDoc(playerRef);

                    if (playerSnapshot.exists()) {
                        savedData = playerSnapshot.data().playerData ?? null;
                    }
                } else {
                    // Guest: load from AsyncStorage
                    const storedData = await AsyncStorage.getItem('playerData');

                    if (storedData !== null) {
                        savedData = JSON.parse(storedData);
                    }
                }

                if (!active) return;

                if (
                    savedData &&
                    Number.isInteger(savedData.xp) &&
                    savedData.xp >= 0 &&
                    Number.isInteger(savedData.level) &&
                    savedData.level >= 1
                ) {
                    setPlayerData(savedData);
                }

                setCanSave(true);

            } catch (error) {
                console.log('Error loading player data:', error);
            } finally {
                if (active) {
                    setIsLoaded(true);
                }
            }
        };

        loadPlayerData();

        return () => {
            active = false;
        };
    }, [userId]);

    // Save player data
    useEffect(() => {
        if (!isLoaded || !canSave) return;

        const savePlayerData = async () => {
            try {
                if (userId) {
                    // Registered user: save to Firestore
                    const playerRef = doc(db, 'users', userId);

                    await setDoc(
                        playerRef,
                        { playerData },
                        { merge: true }
                    );
                } else {
                    // Guest: save to AsyncStorage
                    await AsyncStorage.setItem(
                        'playerData',
                        JSON.stringify(playerData)
                    );
                }
            } catch (error) {
                console.log('Error saving player data:', error);
            }
        };

        savePlayerData();

    }, [playerData, isLoaded, canSave, userId]);

    // Add XP and calculate level
    const addXp = (amount: number) => {
        setPlayerData(prev => {
            const newXp = prev.xp + amount;
            let newLevel = prev.level;

            while (newXp >= 100 * (newLevel * (newLevel + 1)) / 2) {
                newLevel++;
            }

            return {
                xp: newXp,
                level: newLevel
            };
        });
    };

    return (
        <PlayerContext.Provider
            value={{
                xp: playerData.xp,
                level: playerData.level,
                addXp
            }}
        >
            {isLoaded ? children : null}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const context = useContext(PlayerContext);

    if (!context) {
        throw new Error('usePlayer must be used inside PlayerProvider');
    }

    return context;
}

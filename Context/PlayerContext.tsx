
import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { auth, db } from '../firebaseConfig';

import { onAuthStateChanged } from 'firebase/auth';

import {
    doc,
    getDoc,
    setDoc
} from 'firebase/firestore';

type PlayerContextType = {
    xp: number;
    level: number;
    addXp: (amount: number) => void;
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

    const [userId, setUserId] = useState<string | null>(null);
    const [authReady, setAuthReady] = useState(false);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);

    // Detect Firebase authentication state
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUserId(user ? user.uid : null);
            setAuthReady(true);
        });

        return unsubscribe;
    }, []);

    const storageKey = userId ?? 'guest';

    // Load player data
    useEffect(() => {
        if (!authReady) return;

        let active = true;

        const loadPlayerData = async () => {
            setLoadedKey(null);

            try {
                let savedData: PlayerData | null = null;

                if (userId) {
                    // Registered user: load from Firestore
                    const playerRef = doc(db, 'users', userId);
                    const snapshot = await getDoc(playerRef);

                    if (snapshot.exists()) {
                        savedData = snapshot.data().playerData ?? null;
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
                } else {
                    setPlayerData({
                        xp: 0,
                        level: 1
                    });
                }

                setLoadedKey(storageKey);

            } catch (error) {
                console.log('Error loading player data:', error);
            }
        };

        loadPlayerData();

        return () => {
            active = false;
        };

    }, [authReady, userId]);

    // Save player data
    useEffect(() => {
        if (!authReady || loadedKey !== storageKey) return;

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

    }, [playerData, authReady, loadedKey, userId]);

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
            {loadedKey === storageKey ? children : null}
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
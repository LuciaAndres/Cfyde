
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

    // Load saved player data
    useEffect(() => {
        const loadPlayerData = async () => {
            try {
                const savedData = await AsyncStorage.getItem('playerData');

                if (savedData !== null) {
                    const data: PlayerData = JSON.parse(savedData);

                    if (
                        Number.isInteger(data.xp) &&
                        data.xp >= 0 &&
                        Number.isInteger(data.level) &&
                        data.level >= 1
                    ) {
                        setPlayerData(data);
                    }
                }
            } catch (error) {
                console.log('Error loading player data:', error);
            } finally {
                setIsLoaded(true);
            }
        };

        loadPlayerData();
    }, []);

    // Save player data
    useEffect(() => {
        if (!isLoaded) return;

        const savePlayerData = async () => {
            try {
                await AsyncStorage.setItem(
                    'playerData',
                    JSON.stringify(playerData)
                );
            } catch (error) {
                console.log('Error saving player data:', error);
            }
        };

        savePlayerData();
    }, [playerData, isLoaded]);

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

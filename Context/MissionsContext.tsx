
import { createContext, useContext, useState, useRef, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { missions } from '../Data/missions';
import { usePlayer } from './PlayerContext';
import { useInventory } from './InventoryContext';

type MissionsContextType = {
    progress: Record<string, number>;
    claimedMissions: string[];
    activeMissions: string[];
    recordCapture: (beastId: string, rarity: string) => void;
    recordExploration: (pointId: string) => void;
    claimReward: (missionId: string) => void;
};

type MissionsData = {
    progress: Record<string, number>;
    claimedMissions: string[];
    activeMissions: string[];
    capturedSpecies: string[];
    discoveredPoints: string[];
};

const MissionsContext = createContext<MissionsContextType | undefined>(undefined);

export function MissionsProvider({ children }: { children: ReactNode }) {
    const { addXp } = usePlayer();
    const { addItem } = useInventory();

    const [progress, setProgress] = useState<Record<string, number>>({});
    const [claimedMissions, setClaimedMissions] = useState<string[]>([]);

    const [activeMissions, setActiveMissions] = useState<string[]>([
        missions[0].id,
        missions[1].id,
    ]);

    const [capturedSpecies, setCapturedSpecies] = useState<string[]>([]);
    const [discoveredPoints, setDiscoveredPoints] = useState<string[]>([]);

    const [isLoaded, setIsLoaded] = useState(false);
    const claimingRef = useRef<string[]>([]);

    // Load saved missions data
    useEffect(() => {
        const loadMissionsData = async () => {
            try {
                const savedData = await AsyncStorage.getItem('missionsData');

                if (savedData !== null) {
                    const data: MissionsData = JSON.parse(savedData);

                    if (data.progress && typeof data.progress === 'object') {
                        setProgress(data.progress);
                    }

                    if (Array.isArray(data.claimedMissions)) {
                        setClaimedMissions(data.claimedMissions);
                    }

                    if (Array.isArray(data.activeMissions)) {
                        setActiveMissions(data.activeMissions);
                    }

                    if (Array.isArray(data.capturedSpecies)) {
                        setCapturedSpecies(data.capturedSpecies);
                    }

                    if (Array.isArray(data.discoveredPoints)) {
                        setDiscoveredPoints(data.discoveredPoints);
                    }
                }
            } catch (error) {
                console.log('Error loading missions data:', error);
            } finally {
                setIsLoaded(true);
            }
        };

        loadMissionsData();
    }, []);

    // Save missions data
    useEffect(() => {
        if (!isLoaded) return;

        const saveMissionsData = async () => {
            try {
                const data: MissionsData = {
                    progress,
                    claimedMissions,
                    activeMissions,
                    capturedSpecies,
                    discoveredPoints
                };

                await AsyncStorage.setItem(
                    'missionsData',
                    JSON.stringify(data)
                );
            } catch (error) {
                console.log('Error saving missions data:', error);
            }
        };

        saveMissionsData();
    }, [
        progress,
        claimedMissions,
        activeMissions,
        capturedSpecies,
        discoveredPoints,
        isLoaded
    ]);

    const recordCapture = (beastId: string, rarity: string) => {

        // First Encounter: count every successful capture.
        if (activeMissions.includes('first-encounter')) {
            setProgress(prev => ({
                ...prev,
                'first-encounter': (prev['first-encounter'] || 0) + 1,
            }));
        }

        // Creature Collector: count each species only once.
        if (
            activeMissions.includes('creature-collector') &&
            !capturedSpecies.includes(beastId)
        ) {
            const updatedSpecies = [...capturedSpecies, beastId];
            setCapturedSpecies(updatedSpecies);

            setProgress(prev => ({
                ...prev,
                'creature-collector': updatedSpecies.length,
            }));
        }

        // Rare Discovery: capture a Rare or Extra Rare creature.
        if (
            activeMissions.includes('rare-discovery') &&
            (rarity === 'Rare' || rarity === 'Extra Rare')
        ) {
            setProgress(prev => ({
                ...prev,
                'rare-discovery': 1,
            }));
        }
    };

    const recordExploration = (pointId: string) => {
        if (
            !activeMissions.includes('the-explorer') ||
            discoveredPoints.includes(pointId)
        ) {
            return;
        }

        const updatedPoints = [...discoveredPoints, pointId];
        setDiscoveredPoints(updatedPoints);

        setProgress(prev => ({
            ...prev,
            'the-explorer': updatedPoints.length,
        }));
    };

    const claimReward = (missionId: string) => {
        const mission = missions.find(item => item.id === missionId);

        if (!mission) return;
        if (!activeMissions.includes(missionId)) return;
        if (claimedMissions.includes(missionId)) return;
        if (claimingRef.current.includes(missionId)) return;

        const currentProgress = progress[missionId] || 0;

        if (currentProgress < mission.objective) return;

        // Prevent the reward from being claimed twice.
        claimingRef.current.push(missionId);

        addXp(mission.reward);

        mission.itemRewards?.forEach(item => {
            addItem(item.itemId, item.quantity);
        });

        setClaimedMissions(prev => [...prev, missionId]);

        // Remove the claimed mission and unlock the next one.
        setActiveMissions(prev => {
            const remainingMissions = prev.filter(id => id !== missionId);

            const nextMission = missions.find(
                item =>
                    !claimedMissions.includes(item.id) &&
                    item.id !== missionId &&
                    !remainingMissions.includes(item.id)
            );

            if (nextMission) {
                remainingMissions.push(nextMission.id);
            }

            return remainingMissions;
        });
    };

    return (
        <MissionsContext.Provider
            value={{
                progress,
                claimedMissions,
                activeMissions,
                recordCapture,
                recordExploration,
                claimReward,
            }}
        >
            {isLoaded ? children : null}
        </MissionsContext.Provider>
    );
}

export function useMissions() {
    const context = useContext(MissionsContext);

    if (!context) {
        throw new Error('useMissions must be used inside MissionsProvider');
    }

    return context;
}

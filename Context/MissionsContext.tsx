
import {
    createContext,
    useContext,
    useState,
    useRef,
    useEffect,
    ReactNode
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { missions } from '../Data/missions';
import { usePlayer } from './PlayerContext';
import { useInventory } from './InventoryContext';

import { auth, db } from '../firebaseConfig';

import { onAuthStateChanged } from 'firebase/auth';

import {
    doc,
    getDoc,
    setDoc
} from 'firebase/firestore';

type MissionsContextType = {
    progress: Record<string, number>;
    claimedMissions: string[];
    activeMissions: string[];
    completedPoints: string[];
    recordCapture: (beastId: string, rarity: string) => void;
    recordExploration: (pointId: string) => void;
    completeExplorationPoint: (pointId: string) => void;
    claimReward: (missionId: string) => void;
};

type MissionsData = {
    progress: Record<string, number>;
    claimedMissions: string[];
    activeMissions: string[];
    capturedSpecies: string[];
    discoveredPoints: string[];
    completedPoints: string[];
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
    const [completedPoints, setCompletedPoints] = useState<string[]>([]);

    const [userId, setUserId] = useState<string | null>(null);
    const [authReady, setAuthReady] = useState(false);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);

    const claimingRef = useRef<string[]>([]);

    // Detect Firebase authentication state
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUserId(user ? user.uid : null);
            setAuthReady(true);
        });

        return unsubscribe;
    }, []);

    const storageKey = userId ?? 'guest';

    // Load missions data
    useEffect(() => {
        if (!authReady) return;

        let active = true;

        const loadMissionsData = async () => {
            setLoadedKey(null);
            claimingRef.current = [];

            try {
                let savedData: MissionsData | null = null;

                if (userId) {
                    // Registered user: load from Firestore
                    const userRef = doc(db, 'users', userId);
                    const snapshot = await getDoc(userRef);

                    if (snapshot.exists()) {
                        savedData = snapshot.data().missionsData ?? null;
                    }

                } else {
                    // Guest: load from AsyncStorage
                    const storedData = await AsyncStorage.getItem('missionsData');

                    if (storedData !== null) {
                        savedData = JSON.parse(storedData);
                    }
                }

                if (!active) return;

                if (savedData && typeof savedData === 'object') {

                    setProgress(
                        savedData.progress &&
                        typeof savedData.progress === 'object'
                            ? savedData.progress
                            : {}
                    );

                    setClaimedMissions(
                        Array.isArray(savedData.claimedMissions)
                            ? savedData.claimedMissions
                            : []
                    );

                    setActiveMissions(
                        Array.isArray(savedData.activeMissions)
                            ? savedData.activeMissions
                            : [missions[0].id, missions[1].id]
                    );

                    setCapturedSpecies(
                        Array.isArray(savedData.capturedSpecies)
                            ? savedData.capturedSpecies
                            : []
                    );

                    setDiscoveredPoints(
                        Array.isArray(savedData.discoveredPoints)
                            ? savedData.discoveredPoints
                            : []
                    );

                    setCompletedPoints(
                        Array.isArray(savedData.completedPoints)
                            ? savedData.completedPoints
                            : []
                    );

                } else {
                    // No saved missions: initialize defaults
                    setProgress({});
                    setClaimedMissions([]);

                    setActiveMissions([
                        missions[0].id,
                        missions[1].id
                    ]);

                    setCapturedSpecies([]);
                    setDiscoveredPoints([]);
                    setCompletedPoints([]);
                }

                setLoadedKey(storageKey);

            } catch (error) {
                console.log('Error loading missions data:', error);
            }
        };

        loadMissionsData();

        return () => {
            active = false;
        };

    }, [authReady, userId]);

    // Save missions data
    useEffect(() => {
        if (!authReady || loadedKey !== storageKey) return;

        const saveMissionsData = async () => {
            try {
                const data: MissionsData = {
                    progress,
                    claimedMissions,
                    activeMissions,
                    capturedSpecies,
                    discoveredPoints,
                    completedPoints
                };

                if (userId) {
                    // Registered user: save to Firestore
                    const userRef = doc(db, 'users', userId);

                    await setDoc(
                        userRef,
                        { missionsData: data },
                        { merge: true }
                    );

                } else {
                    // Guest: save to AsyncStorage
                    await AsyncStorage.setItem(
                        'missionsData',
                        JSON.stringify(data)
                    );
                }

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
        completedPoints,
        authReady,
        loadedKey,
        userId
    ]);

    // Record a successful creature capture
    const recordCapture = (beastId: string, rarity: string) => {

        // First Encounter: count every successful capture
        if (activeMissions.includes('first-encounter')) {
            setProgress(prev => ({
                ...prev,
                'first-encounter': (prev['first-encounter'] || 0) + 1,
            }));
        }

        // Creature Collector: count each species only once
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

        // Rare Discovery: capture a Rare or Extra Rare creature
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

    // Record a newly discovered exploration point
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

    // Record an exploration point completed after a successful capture
    const completeExplorationPoint = (pointId: string) => {
        setCompletedPoints(prev => {
            if (prev.includes(pointId)) {
                return prev;
            }

            return [...prev, pointId];
        });
    };

    // Claim a mission reward
    const claimReward = (missionId: string) => {
        const mission = missions.find(item => item.id === missionId);

        if (!mission) return;
        if (!activeMissions.includes(missionId)) return;
        if (claimedMissions.includes(missionId)) return;
        if (claimingRef.current.includes(missionId)) return;

        const currentProgress = progress[missionId] || 0;

        if (currentProgress < mission.objective) return;

        // Prevent duplicate rewards
        claimingRef.current.push(missionId);

        addXp(mission.reward);

        mission.itemRewards?.forEach(item => {
            addItem(item.itemId, item.quantity);
        });

        setClaimedMissions(prev => [...prev, missionId]);

        // Remove the completed mission and unlock the next one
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
                completedPoints,
                recordCapture,
                recordExploration,
                completeExplorationPoint,
                claimReward,
            }}
        >
            {loadedKey === storageKey ? children : null}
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


import {
    createContext,
    useContext,
    useState,
    useRef,
    useEffect,
    ReactNode
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { missions, Mission } from '../Data/missions';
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
    rareCaptures: number;
};

const MissionsContext = createContext<MissionsContextType | undefined>(undefined);

export function MissionsProvider({ children }: { children: ReactNode }) {

    const { addXp } = usePlayer();
    const { addItem } = useInventory();

    const [progress, setProgress] = useState<Record<string, number>>({});
    const [claimedMissions, setClaimedMissions] = useState<string[]>([]);

    const [activeMissions, setActiveMissions] = useState<string[]>([
        'first-encounter',
        'the-explorer',
        'creature-collector',
        'rare-discovery',
    ]);

    const [capturedSpecies, setCapturedSpecies] = useState<string[]>([]);
    const [discoveredPoints, setDiscoveredPoints] = useState<string[]>([]);
    const [completedPoints, setCompletedPoints] = useState<string[]>([]);
    const [rareCaptures, setRareCaptures] = useState(0);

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

                    setRareCaptures(
                        typeof savedData.rareCaptures === 'number'
                            ? savedData.rareCaptures
                            : (savedData.progress?.['rare-discovery'] > 0 ? 1 : 0)
                    );

                    setProgress(
                        savedData.progress &&
                        typeof savedData.progress === 'object'
                            ? savedData.progress
                            : {}
                    );

                    const savedClaimed = Array.isArray(savedData.claimedMissions)
                        ? savedData.claimedMissions
                        : [];

                    setClaimedMissions(savedClaimed);

                    const savedActive = Array.isArray(savedData.activeMissions)
                        ? savedData.activeMissions
                        : [];

                    const updatedActive = [...savedActive];

                    const missionTypes: Mission['type'][] = [
                        'capture',
                        'explore',
                        'collect',
                        'rare',
                    ];

                    missionTypes.forEach(type => {
                        const chain = missions.filter(
                            mission => mission.type === type
                        );

                        const hasActiveMission = chain.some(
                            mission => updatedActive.includes(mission.id)
                        );

                        if (!hasActiveMission) {
                            const nextMission = chain.find(
                                mission => !savedClaimed.includes(mission.id)
                            );

                            if (nextMission) {
                                updatedActive.push(nextMission.id);
                            }
                        }
                    });

                    setActiveMissions(updatedActive);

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
                    setRareCaptures(0);

                    setActiveMissions([
                        'first-encounter',
                        'the-explorer',
                        'creature-collector',
                        'rare-discovery',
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
                    rareCaptures,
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
        // Normal creature capture missions
        if (rarity === 'Normal') {
            const captureMission = missions.find(
                mission =>
                    mission.type === 'capture' &&
                    activeMissions.includes(mission.id)
            );

            if (captureMission) {
                setProgress(prev => ({
                    ...prev,
                    [captureMission.id]: (prev[captureMission.id] || 0) + 1,
                }));
            }
        }

        // Different species collection missions
        if (!capturedSpecies.includes(beastId)) {
            const updatedSpecies = [...capturedSpecies, beastId];
            setCapturedSpecies(updatedSpecies);

            const collectMission = missions.find(
                mission =>
                    mission.type === 'collect' &&
                    activeMissions.includes(mission.id)
            );

            if (collectMission) {
                setProgress(prev => ({
                    ...prev,
                    [collectMission.id]: (prev[collectMission.id] || 0) + 1,
                }));
            }
        }

        // Rare and Extra Rare capture missions
        if (rarity === 'Rare' || rarity === 'Extra Rare') {
            const updatedRareCaptures = rareCaptures + 1;
            setRareCaptures(updatedRareCaptures);

            const rareMission = missions.find(
                mission =>
                    mission.type === 'rare' &&
                    activeMissions.includes(mission.id)
            );

            if (rareMission) {
                setProgress(prev => ({
                    ...prev,
                    [rareMission.id]: updatedRareCaptures,
                }));
            }
        }
    };

    const recordExploration = (pointId: string) => {
        if (discoveredPoints.includes(pointId)) {
            return;
        }

        const updatedPoints = [...discoveredPoints, pointId];
        setDiscoveredPoints(updatedPoints);

        const exploreMission = missions.find(
            mission =>
                mission.type === 'explore' &&
                activeMissions.includes(mission.id)
        );

        if (exploreMission) {
            setProgress(prev => ({
                ...prev,
                [exploreMission.id]: updatedPoints.length,
            }));
        }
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
        const mission = missions.find(m => m.id === missionId);

        if (
            !mission ||
            !activeMissions.includes(missionId) ||
            claimedMissions.includes(missionId) ||
            claimingRef.current.includes(missionId) ||
            (progress[missionId] || 0) < mission.objective
        ) {
            return;
        }

        claimingRef.current.push(missionId);

        // Give XP and item rewards
        addXp(mission.reward);

        mission.itemRewards?.forEach(reward => {
            addItem(reward.itemId, reward.quantity);
        });

        // Mark current mission as claimed
        setClaimedMissions(prev => [...prev, missionId]);

        // Remove current mission from active missions
        setActiveMissions(prev => {
            const updatedMissions = prev.filter(id => id !== missionId);

            // Unlock the next mission in this chain
            if (
                mission.nextMissionId &&
                !claimedMissions.includes(mission.nextMissionId) &&
                !updatedMissions.includes(mission.nextMissionId)
            ) {
                updatedMissions.push(mission.nextMissionId);
            }

            return updatedMissions;
        });

        // Initialize progress for the next mission
        if (mission.nextMissionId) {
            const nextMission = missions.find(
                m => m.id === mission.nextMissionId
            );

            if (nextMission) {
                let initialProgress = 0;

                if (nextMission.type === 'explore') {
                    initialProgress = discoveredPoints.length;
                } else if (nextMission.type === 'rare') {
                    initialProgress = rareCaptures;
                }

                setProgress(prev => ({
                    ...prev,
                    [nextMission.id]: initialProgress,
                }));
            }
        }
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

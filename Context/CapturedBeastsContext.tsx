
import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { CapturedBeast } from '../Data/beasts';
import { beasts } from '../Data/beasts';

import { auth, db } from '../firebaseConfig';

import { onAuthStateChanged } from 'firebase/auth';

import {
    doc,
    getDoc,
    setDoc
} from 'firebase/firestore';

type CapturedBeastsContextType = {
    capturedBeasts: CapturedBeast[];
    addCapturedBeast: (id: string) => void;
};

const CapturedBeastsContext = createContext<CapturedBeastsContextType | undefined>(undefined);

export function CapturedBeastsProvider({ children }: { children: ReactNode }) {

    const [capturedBeasts, setCapturedBeasts] = useState<CapturedBeast[]>(
        beasts.map(beast => ({
            id: beast.id,
            quantity: 0
        }))
    );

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

    // Load captured beasts
    useEffect(() => {
        if (!authReady) return;

        let active = true;

        const loadCapturedBeasts = async () => {
            setLoadedKey(null);

            try {
                let savedData: CapturedBeast[] | null = null;

                if (userId) {
                    // Registered user: load from Firestore
                    const userRef = doc(db, 'users', userId);
                    const snapshot = await getDoc(userRef);

                    if (snapshot.exists()) {
                        savedData = snapshot.data().capturedBeastsData ?? null;
                    }

                } else {
                    // Guest: load from AsyncStorage
                    const storedData = await AsyncStorage.getItem('capturedBeasts');

                    if (storedData !== null) {
                        savedData = JSON.parse(storedData);
                    }
                }

                if (!active) return;

                if (Array.isArray(savedData)) {
                    setCapturedBeasts(
                        beasts.map(beast => {
                            const savedBeast = savedData.find(
                                saved => saved.id === beast.id
                            );

                            return {
                                id: beast.id,
                                quantity:
                                    Number.isInteger(savedBeast?.quantity) &&
                                    savedBeast.quantity >= 0
                                        ? savedBeast.quantity
                                        : 0
                            };
                        })
                    );
                } else {
                    setCapturedBeasts(
                        beasts.map(beast => ({
                            id: beast.id,
                            quantity: 0
                        }))
                    );
                }

                setLoadedKey(storageKey);

            } catch (error) {
                console.log('Error loading captured beasts:', error);
            }
        };

        loadCapturedBeasts();

        return () => {
            active = false;
        };

    }, [authReady, userId]);

    // Save captured beasts
    useEffect(() => {
        if (!authReady || loadedKey !== storageKey) return;

        const saveCapturedBeasts = async () => {
            try {
                if (userId) {
                    // Registered user: save to Firestore
                    const userRef = doc(db, 'users', userId);

                    await setDoc(
                        userRef,
                        { capturedBeastsData: capturedBeasts },
                        { merge: true }
                    );

                } else {
                    // Guest: save to AsyncStorage
                    await AsyncStorage.setItem(
                        'capturedBeasts',
                        JSON.stringify(capturedBeasts)
                    );
                }

            } catch (error) {
                console.log('Error saving captured beasts:', error);
            }
        };

        saveCapturedBeasts();

    }, [capturedBeasts, authReady, loadedKey, userId]);

    // Add a captured beast
    const addCapturedBeast = (id: string) => {
        setCapturedBeasts(prev =>
            prev.map(beast =>
                beast.id === id
                    ? { ...beast, quantity: beast.quantity + 1 }
                    : beast
            )
        );
    };

    return (
        <CapturedBeastsContext.Provider
            value={{
                capturedBeasts,
                addCapturedBeast
            }}
        >
            {loadedKey === storageKey ? children : null}
        </CapturedBeastsContext.Provider>
    );
}

export function useCapturedBeasts() {
    const context = useContext(CapturedBeastsContext);

    if (!context) {
        throw new Error(
            'useCapturedBeasts must be used inside CapturedBeastsProvider'
        );
    }

    return context;
}

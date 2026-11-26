
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CapturedBeast } from '../Data/beasts';
import { beasts } from '../Data/beasts';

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

    const [isLoaded, setIsLoaded] = useState(false);

    // Load saved captured beasts
    useEffect(() => {
        const loadCapturedBeasts = async () => {
            try {
                const savedData = await AsyncStorage.getItem('capturedBeasts');

                if (savedData !== null) {
                    const data: CapturedBeast[] = JSON.parse(savedData);

                    if (Array.isArray(data)) {
                        setCapturedBeasts(
                            beasts.map(beast => {
                                const savedBeast = data.find(
                                    item => item.id === beast.id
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
                    }
                }
            } catch (error) {
                console.log('Error loading captured beasts:', error);
            } finally {
                setIsLoaded(true);
            }
        };

        loadCapturedBeasts();
    }, []);

    // Save captured beasts
    useEffect(() => {
        if (!isLoaded) return;

        const saveCapturedBeasts = async () => {
            try {
                await AsyncStorage.setItem(
                    'capturedBeasts',
                    JSON.stringify(capturedBeasts)
                );
            } catch (error) {
                console.log('Error saving captured beasts:', error);
            }
        };

        saveCapturedBeasts();
    }, [capturedBeasts, isLoaded]);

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
            value={{ capturedBeasts, addCapturedBeast }}
        >
            {isLoaded ? children : null}
        </CapturedBeastsContext.Provider>
    );
}

export function useCapturedBeasts() {
    const context = useContext(CapturedBeastsContext);

    if (!context) {
        throw new Error('useCapturedBeasts must be used inside CapturedBeastsProvider');
    }

    return context;
}

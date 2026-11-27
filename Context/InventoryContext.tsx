
import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { items, Item } from '../Data/items';

import { auth, db } from '../firebaseConfig';

import { onAuthStateChanged } from 'firebase/auth';

import {
    doc,
    getDoc,
    setDoc
} from 'firebase/firestore';

type InventoryContextType = {
    currentItems: Item[];
    consumeItem: (id: string) => void;
    addItem: (id: string, quantity: number) => void;
};

type SavedItem = {
    id: string;
    quantity: number;
};

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {

    const [currentItems, setCurrentItems] = useState<Item[]>(items);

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

    // Load inventory
    useEffect(() => {
        if (!authReady) return;

        let active = true;

        const loadInventory = async () => {
            setLoadedKey(null);

            try {
                let savedData: SavedItem[] | null = null;

                if (userId) {
                    // Registered user: load from Firestore
                    const inventoryRef = doc(db, 'users', userId);
                    const snapshot = await getDoc(inventoryRef);

                    if (snapshot.exists()) {
                        savedData = snapshot.data().inventoryData ?? null;
                    }

                } else {
                    // Guest: load from AsyncStorage
                    const storedData = await AsyncStorage.getItem('inventory');

                    if (storedData !== null) {
                        savedData = JSON.parse(storedData);
                    }
                }

                if (!active) return;

                if (Array.isArray(savedData)) {
                    setCurrentItems(
                        items.map(item => {
                            const savedItem = savedData.find(
                                saved => saved.id === item.id
                            );

                            return {
                                ...item,
                                quantity:
                                    Number.isInteger(savedItem?.quantity) &&
                                    savedItem.quantity >= 0
                                        ? savedItem.quantity
                                        : item.quantity
                            };
                        })
                    );
                } else {
                    setCurrentItems(items);
                }

                setLoadedKey(storageKey);

            } catch (error) {
                console.log('Error loading inventory:', error);
            }
        };

        loadInventory();

        return () => {
            active = false;
        };

    }, [authReady, userId]);

    // Save inventory
    useEffect(() => {
        if (!authReady || loadedKey !== storageKey) return;

        const saveInventory = async () => {
            try {
                // Only save IDs and quantities
                const inventoryData: SavedItem[] = currentItems.map(item => ({
                    id: item.id,
                    quantity: item.quantity
                }));

                if (userId) {
                    // Registered user: save to Firestore
                    const inventoryRef = doc(db, 'users', userId);

                    await setDoc(
                        inventoryRef,
                        { inventoryData },
                        { merge: true }
                    );

                } else {
                    // Guest: save to AsyncStorage
                    await AsyncStorage.setItem(
                        'inventory',
                        JSON.stringify(inventoryData)
                    );
                }

            } catch (error) {
                console.log('Error saving inventory:', error);
            }
        };

        saveInventory();

    }, [currentItems, authReady, loadedKey, userId]);

    // Consume an item
    const consumeItem = (id: string) => {
        setCurrentItems(prev =>
            prev.map(item =>
                item.id === id && item.quantity > 0
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            )
        );
    };

    // Add items
    const addItem = (id: string, quantity: number) => {
        if (!Number.isInteger(quantity) || quantity <= 0) return;

        setCurrentItems(prev =>
            prev.map(item =>
                item.id === id
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            )
        );
    };

    return (
        <InventoryContext.Provider
            value={{
                currentItems,
                consumeItem,
                addItem
            }}
        >
            {loadedKey === storageKey ? children : null}
        </InventoryContext.Provider>
    );
}

export function useInventory() {
    const context = useContext(InventoryContext);

    if (!context) {
        throw new Error('useInventory must be used inside InventoryProvider');
    }

    return context;
}

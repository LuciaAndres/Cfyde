
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { items, Item } from '../Data/items';

type InventoryContextType = {
    currentItems: Item[];
    consumeItem: (id: string) => void;
    addItem: (id: string, quantity: number) => void;
};

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {

    const [currentItems, setCurrentItems] = useState<Item[]>(items);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load saved inventory
    useEffect(() => {
        const loadInventory = async () => {
            try {
                const savedData = await AsyncStorage.getItem('inventory');

                if (savedData !== null) {
                    const data: Item[] = JSON.parse(savedData);

                    if (Array.isArray(data)) {
                        setCurrentItems(
                            items.map(item => {
                                const savedItem = data.find(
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
                    }
                }
            } catch (error) {
                console.log('Error loading inventory:', error);
            } finally {
                setIsLoaded(true);
            }
        };

        loadInventory();
    }, []);

    // Save inventory
    useEffect(() => {
        if (!isLoaded) return;

        const saveInventory = async () => {
            try {
                await AsyncStorage.setItem(
                    'inventory',
                    JSON.stringify(currentItems)
                );
            } catch (error) {
                console.log('Error saving inventory:', error);
            }
        };

        saveInventory();
    }, [currentItems, isLoaded]);

    const consumeItem = (id: string) => {
        setCurrentItems(prev =>
            prev.map(item =>
                item.id === id && item.quantity > 0
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            )
        );
    };

    const addItem = (id: string, quantity: number) => {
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
            value={{ currentItems, consumeItem, addItem }}
        >
            {isLoaded ? children : null}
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
